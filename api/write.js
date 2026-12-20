// POST /api/write — satu-satunya jalur menulis data tim ke Firebase.
// Body: { ops: [{ path, value }], note?: "teks log aktivitas" }
// Setiap op divalidasi: hak akses peran, tipe, ukuran, dan sanitasi URL.
import {
  allowMethods,
  send,
  readJsonBody,
  requireSession,
  fbGet,
  fbPatch,
  STATE_PATH,
  PRIVATE_PATH,
  SHEPHERD_PATH,
  redactShepherdNote,
  SECTION_KEYS,
  ROLE_LABELS,
  canEditSection,
  isLimitedRole,
  canEditCustomMenuState,
  sanitizeValue,
  validateSection,
  isSafeKey,
  newId,
  revokeMember,
  pruneRevoked
} from './_lib/core.js';
import { migrateTeamData, pruneTeamData, writePresence } from './_lib/team.js';
import { normPrayer, normInterestForm } from '../shared/forms.js';
import { msg, errMsg, ROLE_LABELS_EN } from './_lib/i18n.js';

// Bagian berkonfigurasi: disimpan dalam bentuk yang sudah dinormalisasi (sumber kebenaran sama dengan klien)
const SECTION_NORMALIZERS = { prayer: normPrayer, interestForm: normInterestForm };

const MAX_OPS = 25;

// Batas laju sederhana per anggota (per instance; cukup untuk mencegah spam tak sengaja)
const recent = new Map();
function rateLimited(memberKey) {
  const now = Date.now();
  const list = (recent.get(memberKey) || []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(memberKey, list);
  return list.length > 240;
}

function fail(status, message, en) {
  return Object.assign(new Error(message), { status, en });
}

async function housekeeping(secure) {
  try {
    await pruneRevoked(secure);
    await pruneTeamData();
  } catch {
    // tidak kritis
  }
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session, secure } = ctx;
    const isAdmin = session.r === 'koordinator';
    try {
      await migrateTeamData();
    } catch {
      // dicoba lagi pada permintaan berikutnya
    }
    if (rateLimited(session.mk)) return send(res, 429, { error: msg(req, 'Terlalu banyak perubahan dalam 1 menit. Tunggu sebentar.', 'Too many changes in 1 minute. Please wait a moment.') });

    const body = await readJsonBody(req);
    const ops = Array.isArray(body.ops) ? body.ops : [];
    if (!ops.length) return send(res, 400, { error: msg(req, 'Tidak ada perubahan.', 'No changes.') });
    if (ops.length > MAX_OPS) return send(res, 400, { error: msg(req, 'Terlalu banyak perubahan dalam satu kiriman.', 'Too many changes in one submission.') });

    const now = Date.now();
    const patch = {};
    let customMenusCache;
    let clearActivity = false;
    let contentChanged = false;
    const revokes = [];
    const privatePatch = {}; // path relatif terhadap node privat
    let teamChanged = false; // penanda publik meta/teamAt (tanpa isi data)
    let presenceOp = null;

    for (const op of ops) {
      const path = String(op?.path || '');

      // 0) Koordinator membersihkan seluruh log aktivitas
      if (path === 'activity') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat membersihkan log aktivitas.', 'Only the Coordinator can clear the activity log.');
        if (op.value !== null) throw fail(400, 'Log aktivitas hanya dapat dihapus.', 'Activity log entries can only be deleted.');
        clearActivity = true;
        continue;
      }

      // 1) Bagian utama (event, schedule, ministry/*, hymnsPpt, dll.)
      if (SECTION_KEYS.includes(path)) {
        if (!canEditSection(session.r, path)) {
          throw fail(403, `Peran ${ROLE_LABELS[session.r]} tidak berhak mengubah bagian ini.`, `The ${ROLE_LABELS_EN[session.r] || ROLE_LABELS[session.r]} role cannot change this section.`);
        }
        let value = sanitizeValue(op.value);
        if (SECTION_NORMALIZERS[path] && value && typeof value === 'object' && !Array.isArray(value)) value = SECTION_NORMALIZERS[path](value);
        validateSection(path, value);
        patch[path] = { v: value, at: now, by: session.n };
        contentChanged = true;
        continue;
      }

      const [root, key, ...rest] = path.split('/');
      if (rest.length || !isSafeKey(key)) throw fail(400, 'Path tidak valid.', 'Invalid path.');

      // 2) Log pendampingan pemuda (data pribadi pemuda) → disimpan di node PRIVAT.
      //    Tim pelayanan boleh menambah; ubah/hapus hanya pemilik/koordinator.
      if (root === 'shepherdingLogs') {
        if (isLimitedRole(session.r)) throw fail(403, 'Log pendampingan khusus tim pelayanan.', 'The shepherding log is only for the serving team.');
        const existing = await fbGet(`${SHEPHERD_PATH}/${key}`);
        if (op.value === null) {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Hanya pencatat atau Koordinator yang dapat menghapus log ini.', 'Only the person who wrote it or the Coordinator can delete this log.');
          }
          privatePatch[`shepherding/${key}`] = null;
        } else {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Log ini milik anggota lain.', 'This log belongs to another member.');
          }
          const v = sanitizeValue(op.value) || {};
          if (!String(v.name || '').trim()) throw fail(400, 'Nama pemuda wajib diisi.', 'Youth name is required.');
          privatePatch[`shepherding/${key}`] = {
            id: key,
            name: String(v.name || '').slice(0, 80),
            info: String(v.info || '').slice(0, 200),
            by: session.n,
            byKey: session.mk,
            roleId: session.r,
            at: existing?.at || now
          };
        }
        teamChanged = true;
        continue;
      }

      // 3) Status checklist tim pada menu kustom
      if (root === 'customState') {
        if (customMenusCache === undefined) {
          const wrapped = await fbGet(`${STATE_PATH}/customMenus`);
          customMenusCache = Array.isArray(wrapped?.v) ? wrapped.v : Object.values(wrapped?.v || {});
        }
        const menu = customMenusCache.find((m) => m && m.id === key);
        if (!menu) throw fail(404, 'Menu kustom tidak ditemukan.', 'Custom menu not found.');
        if (!canEditCustomMenuState(session.r, menu)) throw fail(403, 'Peran Anda tidak berhak mengisi checklist tim ini.', 'Your role cannot fill in this team checklist.');
        const v = sanitizeValue(op.value) || {};
        const clean = {};
        for (const [itemKey, checked] of Object.entries(v)) {
          if (isSafeKey(itemKey) && checked === true) clean[itemKey] = true;
        }
        patch[`customState/${key}`] = clean;
        contentChanged = true;
        continue;
      }

      // 4) Kehadiran (presence) — hanya untuk diri sendiri. value false = keluar (logout)
      if (root === 'presence') {
        if (key !== session.mk) throw fail(403, 'Presence hanya untuk sesi sendiri.', 'Presence is only for your own session.');
        if (isLimitedRole(session.r)) continue; // daftar anggota khusus tim
        presenceOp = op.value === false ? 'offline' : 'online';
        continue;
      }

      // 5) Hapus satu log aktivitas (Koordinator)
      if (root === 'activity') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat menghapus log aktivitas.', 'Only the Coordinator can delete activity logs.');
        if (op.value !== null) throw fail(400, 'Log aktivitas hanya dapat dihapus.', 'Activity log entries can only be deleted.');
        privatePatch[`activity/${key}`] = null;
        teamChanged = true;
        continue;
      }

      // 6) Hapus anggota terdaftar (Koordinator) + cabut sesinya
      if (root === 'members') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat menghapus anggota.', 'Only the Coordinator can remove members.');
        if (op.value !== null) throw fail(400, 'Anggota hanya dapat dihapus.', 'Members can only be removed.');
        if (key === session.mk) throw fail(400, 'Anda tidak dapat menghapus diri sendiri.', 'You cannot remove yourself.');
        privatePatch[`presence/${key}`] = null;
        revokes.push(key);
        teamChanged = true;
        continue;
      }

      throw fail(400, `Path "${path}" tidak dikenal.`, `Unknown path "${path}".`);
    }

    let noteEntry = null;
    if (typeof body.note === 'string' && body.note.trim()) {
      noteEntry = { id: newId(), at: now, user: session.n, roleId: session.r, action: redactShepherdNote(body.note).trim().slice(0, 240) };
    }
    if (clearActivity) {
      // Firebase menolak path induk & turunan dalam satu update: ganti seluruh node sekaligus
      for (const k of Object.keys(privatePatch)) if (k.startsWith('activity/')) delete privatePatch[k];
      privatePatch.activity = noteEntry ? { [noteEntry.id]: noteEntry } : null;
      teamChanged = true;
    } else if (noteEntry) {
      privatePatch[`activity/${noteEntry.id}`] = noteEntry;
      teamChanged = true;
    }
    if (presenceOp && (await writePresence(session, presenceOp === 'offline'))) teamChanged = true;
    const onlyPresence = presenceOp && !Object.keys(patch).length && !Object.keys(privatePatch).length && !revokes.length;
    if (!onlyPresence) patch['meta/updatedAt'] = now;
    if (teamChanged) patch['meta/teamAt'] = now;
    // Penanda ringan untuk peserta (sinkron hemat): hanya berubah bila konten berubah
    if (contentChanged) patch['meta/contentAt'] = now;

    // Cabut sesi dulu, baru hapus dari daftar (agar heartbeat anggota tsb. tidak menambahkannya lagi)
    for (const mk of revokes) await revokeMember(mk);
    if (Object.keys(privatePatch).length) await fbPatch(PRIVATE_PATH, privatePatch);
    if (Object.keys(patch).length) await fbPatch(STATE_PATH, patch);
    if (Math.random() < 0.12) await housekeeping(secure);
    return send(res, 200, { ok: true, at: now });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal menyimpan perubahan.', 'The server could not save the changes.') });
  }
}

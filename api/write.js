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
  SHEPHERD_PATH,
  redactShepherdNote,
  SECTION_KEYS,
  ROLE_LABELS,
  canEditSection,
  canEditCustomMenuState,
  sanitizeValue,
  validateSection,
  isSafeKey,
  newId,
  revokeMember,
  pruneRevoked
} from './_lib/core.js';
import { migratePublicLogs } from './_lib/shepherding.js';

const MAX_OPS = 25;
const ACTIVITY_KEEP = 80;
// Anggota terdaftar tetap tampil 30 hari sejak terakhir aktif (atau sampai dihapus Koordinator)
const PRESENCE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// Batas laju sederhana per anggota (per instance; cukup untuk mencegah spam tak sengaja)
const recent = new Map();
function rateLimited(memberKey) {
  const now = Date.now();
  const list = (recent.get(memberKey) || []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(memberKey, list);
  return list.length > 240;
}

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

async function housekeeping(secure) {
  try {
    await pruneRevoked(secure);
    const keys = await fbGet(`${STATE_PATH}/activity`, 'shallow=true');
    const list = Object.keys(keys || {}).sort();
    const patch = {};
    if (list.length > ACTIVITY_KEEP) {
      for (const k of list.slice(0, list.length - ACTIVITY_KEEP)) patch[`activity/${k}`] = null;
    }
    const presence = await fbGet(`${STATE_PATH}/presence`);
    for (const [k, v] of Object.entries(presence || {})) {
      if (!v || !v.lastSeen || Date.now() - v.lastSeen > PRESENCE_TTL_MS) patch[`presence/${k}`] = null;
    }
    if (Object.keys(patch).length) await fbPatch(STATE_PATH, patch);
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
      await migratePublicLogs();
    } catch {
      // dicoba lagi pada permintaan berikutnya
    }
    if (rateLimited(session.mk)) return send(res, 429, { error: 'Terlalu banyak perubahan dalam 1 menit. Tunggu sebentar.' });

    const body = await readJsonBody(req);
    const ops = Array.isArray(body.ops) ? body.ops : [];
    if (!ops.length) return send(res, 400, { error: 'Tidak ada perubahan.' });
    if (ops.length > MAX_OPS) return send(res, 400, { error: 'Terlalu banyak perubahan dalam satu kiriman.' });

    const now = Date.now();
    const patch = {};
    let customMenusCache;
    let clearActivity = false;
    let contentChanged = false;
    const revokes = [];
    const privatePatch = {};

    for (const op of ops) {
      const path = String(op?.path || '');

      // 0) Koordinator membersihkan seluruh log aktivitas
      if (path === 'activity') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat membersihkan log aktivitas.');
        if (op.value !== null) throw fail(400, 'Log aktivitas hanya dapat dihapus.');
        clearActivity = true;
        continue;
      }

      // 1) Bagian utama (event, schedule, ministry/*, hymnsPpt, dll.)
      if (SECTION_KEYS.includes(path)) {
        if (!canEditSection(session.r, path)) {
          throw fail(403, `Peran ${ROLE_LABELS[session.r]} tidak berhak mengubah bagian ini.`);
        }
        const value = sanitizeValue(op.value);
        validateSection(path, value);
        patch[path] = { v: value, at: now, by: session.n };
        contentChanged = true;
        continue;
      }

      const [root, key, ...rest] = path.split('/');
      if (rest.length || !isSafeKey(key)) throw fail(400, 'Path tidak valid.');

      // 2) Log pendampingan pemuda (data pribadi pemuda) → disimpan di node PRIVAT.
      //    Tim pelayanan boleh menambah; ubah/hapus hanya pemilik/koordinator.
      if (root === 'shepherdingLogs') {
        if (session.r === 'peserta') throw fail(403, 'Log pendampingan khusus tim pelayanan.');
        const existing = await fbGet(`${SHEPHERD_PATH}/${key}`);
        if (op.value === null) {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Hanya pencatat atau Koordinator yang dapat menghapus log ini.');
          }
          privatePatch[key] = null;
        } else {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Log ini milik anggota lain.');
          }
          const v = sanitizeValue(op.value) || {};
          if (!String(v.name || '').trim()) throw fail(400, 'Nama pemuda wajib diisi.');
          privatePatch[key] = {
            id: key,
            name: String(v.name || '').slice(0, 80),
            info: String(v.info || '').slice(0, 200),
            by: session.n,
            byKey: session.mk,
            roleId: session.r,
            at: existing?.at || now
          };
        }
        patch['meta/shepherdAt'] = now;
        continue;
      }

      // 3) Status checklist tim pada menu kustom
      if (root === 'customState') {
        if (customMenusCache === undefined) {
          const wrapped = await fbGet(`${STATE_PATH}/customMenus`);
          customMenusCache = Array.isArray(wrapped?.v) ? wrapped.v : Object.values(wrapped?.v || {});
        }
        const menu = customMenusCache.find((m) => m && m.id === key);
        if (!menu) throw fail(404, 'Menu kustom tidak ditemukan.');
        if (!canEditCustomMenuState(session.r, menu)) throw fail(403, 'Peran Anda tidak berhak mengisi checklist tim ini.');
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
        if (key !== session.mk) throw fail(403, 'Presence hanya untuk sesi sendiri.');
        patch[`presence/${key}`] = { name: session.n, roleId: session.r, lastSeen: now, ...(op.value === false ? { offline: true } : {}) };
        continue;
      }

      // 5) Hapus satu log aktivitas (Koordinator)
      if (root === 'activity') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat menghapus log aktivitas.');
        if (op.value !== null) throw fail(400, 'Log aktivitas hanya dapat dihapus.');
        patch[`activity/${key}`] = null;
        continue;
      }

      // 6) Hapus anggota terdaftar (Koordinator) + cabut sesinya
      if (root === 'members') {
        if (!isAdmin) throw fail(403, 'Hanya Koordinator yang dapat menghapus anggota.');
        if (op.value !== null) throw fail(400, 'Anggota hanya dapat dihapus.');
        if (key === session.mk) throw fail(400, 'Anda tidak dapat menghapus diri sendiri.');
        patch[`presence/${key}`] = null;
        revokes.push(key);
        continue;
      }

      throw fail(400, `Path "${path}" tidak dikenal.`);
    }

    let noteEntry = null;
    if (typeof body.note === 'string' && body.note.trim()) {
      noteEntry = { id: newId(), at: now, user: session.n, roleId: session.r, action: redactShepherdNote(body.note).trim().slice(0, 240) };
    }
    if (clearActivity) {
      // Firebase menolak path induk & turunan dalam satu update: ganti seluruh node sekaligus
      for (const k of Object.keys(patch)) if (k.startsWith('activity/')) delete patch[k];
      patch.activity = noteEntry ? { [noteEntry.id]: noteEntry } : null;
    } else if (noteEntry) {
      patch[`activity/${noteEntry.id}`] = noteEntry;
    }
    patch['meta/updatedAt'] = now;
    // Penanda ringan untuk peserta (sinkron hemat): hanya berubah bila konten berubah
    if (contentChanged) patch['meta/contentAt'] = now;

    // Cabut sesi dulu, baru hapus dari daftar (agar heartbeat anggota tsb. tidak menambahkannya lagi)
    for (const mk of revokes) await revokeMember(mk);
    if (Object.keys(privatePatch).length) await fbPatch(SHEPHERD_PATH, privatePatch);
    await fbPatch(STATE_PATH, patch);
    if (Math.random() < 0.12) await housekeeping(secure);
    return send(res, 200, { ok: true, at: now });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal menyimpan perubahan.' });
  }
}

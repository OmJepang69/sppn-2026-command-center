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
  SECTION_KEYS,
  ROLE_LABELS,
  canEditSection,
  canEditCustomMenuState,
  sanitizeValue,
  validateSection,
  isSafeKey,
  newId
} from './_lib/core.js';

const MAX_OPS = 25;
const ACTIVITY_KEEP = 80;
const PRESENCE_TTL_MS = 24 * 60 * 60 * 1000;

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

async function housekeeping() {
  try {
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
    const { session } = ctx;
    if (rateLimited(session.mk)) return send(res, 429, { error: 'Terlalu banyak perubahan dalam 1 menit. Tunggu sebentar.' });

    const body = await readJsonBody(req);
    const ops = Array.isArray(body.ops) ? body.ops : [];
    if (!ops.length) return send(res, 400, { error: 'Tidak ada perubahan.' });
    if (ops.length > MAX_OPS) return send(res, 400, { error: 'Terlalu banyak perubahan dalam satu kiriman.' });

    const now = Date.now();
    const patch = {};
    let customMenusCache;

    for (const op of ops) {
      const path = String(op?.path || '');

      // 1) Bagian utama (event, schedule, ministry/*, hymnsPpt, dll.)
      if (SECTION_KEYS.includes(path)) {
        if (!canEditSection(session.r, path)) {
          throw fail(403, `Peran ${ROLE_LABELS[session.r]} tidak berhak mengubah bagian ini.`);
        }
        const value = sanitizeValue(op.value);
        validateSection(path, value);
        patch[path] = { v: value, at: now, by: session.n };
        continue;
      }

      const [root, key, ...rest] = path.split('/');
      if (rest.length || !isSafeKey(key)) throw fail(400, 'Path tidak valid.');

      // 2) Log pendampingan pemuda: semua peran boleh menambah; hapus hanya pemilik/koordinator
      if (root === 'shepherdingLogs') {
        const existing = await fbGet(`${STATE_PATH}/shepherdingLogs/${key}`);
        if (op.value === null) {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Hanya pencatat atau Koordinator yang dapat menghapus log ini.');
          }
          patch[`shepherdingLogs/${key}`] = null;
        } else {
          if (existing && existing.byKey !== session.mk && session.r !== 'koordinator') {
            throw fail(403, 'Log ini milik anggota lain.');
          }
          const v = sanitizeValue(op.value) || {};
          patch[`shepherdingLogs/${key}`] = {
            id: key,
            name: String(v.name || '').slice(0, 80),
            info: String(v.info || '').slice(0, 200),
            by: session.n,
            byKey: session.mk,
            roleId: session.r,
            at: existing?.at || now
          };
        }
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
        continue;
      }

      // 4) Kehadiran (presence) — hanya untuk diri sendiri
      if (root === 'presence') {
        if (key !== session.mk) throw fail(403, 'Presence hanya untuk sesi sendiri.');
        patch[`presence/${key}`] = { name: session.n, roleId: session.r, lastSeen: now };
        continue;
      }

      throw fail(400, `Path "${path}" tidak dikenal.`);
    }

    if (typeof body.note === 'string' && body.note.trim()) {
      const id = newId();
      patch[`activity/${id}`] = {
        id,
        at: now,
        user: session.n,
        roleId: session.r,
        action: body.note.trim().slice(0, 240)
      };
    }
    patch['meta/updatedAt'] = now;

    await fbPatch(STATE_PATH, patch);
    if (Math.random() < 0.12) await housekeeping();
    return send(res, 200, { ok: true, at: now });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal menyimpan perubahan.' });
  }
}

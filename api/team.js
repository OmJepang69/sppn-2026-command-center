// /api/team — data internal tim yang PRIVAT (khusus tim pelayanan; peserta 403)
//   GET               : log aktivitas, anggota terdaftar/online, log pendampingan pemuda
//   POST {beat:true}  : detak kehadiran (presence) + kembalikan data yang sama
// Data ini tidak lagi tersimpan di node publik sehingga tidak bisa dibaca tanpa login.
import { allowMethods, send, readJsonBody, requireSession, fbPatch, STATE_PATH, isLimitedRole } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';
import { migrateTeamData, readTeamData, writePresence, pruneTeamData } from './_lib/team.js';

const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    if (isLimitedRole(session.r)) return send(res, 403, { error: msg(req, 'Data internal tim khusus tim pelayanan.', 'Internal team data is only for the serving team.') });
    if (limited(`mk:${session.mk}`, 60, 60_000)) return send(res, 429, { error: msg(req, 'Terlalu sering memuat. Tunggu sebentar.', 'Loading too often. Please wait a moment.') });
    await migrateTeamData();
    if (req.method === 'POST') {
      const body = await readJsonBody(req, 2_000);
      if (body.beat === true) {
        const changed = await writePresence(session, false);
        if (changed) await fbPatch(STATE_PATH, { 'meta/teamAt': Date.now() });
        if (Math.random() < 0.05) await pruneTeamData().catch(() => {});
      }
    }
    const data = await readTeamData();
    res.setHeader('Cache-Control', 'no-store');
    return send(res, 200, { ...data, at: Date.now() });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal memuat data tim.', 'The server could not load team data.') });
  }
}

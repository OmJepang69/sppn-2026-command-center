// GET /api/shepherding — daftar Log Pendampingan Pemuda untuk TIM PELAYANAN.
// Log berisi nama & keterangan pemuda (data pribadi) sehingga disimpan di node PRIVAT
// yang tidak bisa dibaca publik. Penulisan tetap lewat /api/write (antrean offline klien).
// Panggilan pertama sekaligus memindahkan log lama dari node publik & menyamarkan
// nama pemuda pada log aktivitas lama.
import { allowMethods, send, requireSession, fbGet, SHEPHERD_PATH } from './_lib/core.js';
import { migratePublicLogs } from './_lib/shepherding.js';

const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    if (session.r === 'peserta') return send(res, 403, { error: 'Log pendampingan khusus tim pelayanan.' });
    if (limited(`mk:${session.mk}`, 60, 60_000)) return send(res, 429, { error: 'Terlalu sering memuat. Tunggu sebentar.' });
    await migratePublicLogs();
    const all = (await fbGet(SHEPHERD_PATH)) || {};
    const items = Object.values(all)
      .filter((x) => x && x.id)
      .sort((a, b) => (b.at || 0) - (a.at || 0));
    res.setHeader('Cache-Control', 'no-store');
    return send(res, 200, { items });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal memuat log pendampingan.' });
  }
}

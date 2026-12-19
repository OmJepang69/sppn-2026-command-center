// GET /api/session — cek apakah token sesi masih berlaku.
import { allowMethods, send, requireSession } from './_lib/core.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    return send(res, 200, { ok: true, roleId: session.r, name: session.n, memberKey: session.mk, exp: session.exp });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal memeriksa sesi.' });
  }
}

// GET /api/session — cek apakah token sesi masih berlaku.
import { allowMethods, send, requireSession } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    return send(res, 200, { ok: true, roleId: session.r, name: session.n, memberKey: session.mk, wa: session.wa || '', exp: session.exp });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal memeriksa sesi.', 'The server could not check the session.') });
  }
}

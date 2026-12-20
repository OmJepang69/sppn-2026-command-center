// GET /api/config — memberi tahu aplikasi apakah mode Cloud Aman aktif.
import { allowMethods, send, serverStatus, loadSecure, publicRoleModes, DB_URL, ROOM, STATE_PATH } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  const status = serverStatus();
  if (!status.ready) {
    return send(res, 200, { secure: false, reason: msg(req, status.problems.join('; '), status.problemsEn.join('; ')) });
  }
  try {
    const secure = await loadSecure();
    return send(res, 200, {
      secure: true,
      dbUrl: DB_URL,
      room: ROOM,
      statePath: STATE_PATH,
      roles: publicRoleModes(secure)
    });
  } catch (err) {
    return send(res, 200, { secure: false, reason: errMsg(req, err) || msg(req, 'Server belum siap', 'Server is not ready yet') });
  }
}

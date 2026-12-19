// GET /api/config — memberi tahu aplikasi apakah mode Cloud Aman aktif.
import { allowMethods, send, serverStatus, loadSecure, publicRoleModes, DB_URL, ROOM, STATE_PATH } from './_lib/core.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET'])) return;
  const status = serverStatus();
  if (!status.ready) {
    return send(res, 200, { secure: false, reason: status.problems.join('; ') });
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
    return send(res, 200, { secure: false, reason: err.message || 'Server belum siap' });
  }
}

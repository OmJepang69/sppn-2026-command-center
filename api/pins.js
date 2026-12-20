// POST /api/pins — Koordinator mengatur PIN peran (disimpan sebagai hash).
// Body: { pins: { roleId: "PINBARU" | "__open__" | "__locked__" } }
import { allowMethods, send, readJsonBody, requireSession, updatePins, publicRoleModes, issueToken, fbPatch, STATE_PATH, ACTIVITY_PATH, newId } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    if (ctx.session.r !== 'koordinator') return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat mengatur PIN.', 'Only the Coordinator can set PINs.') });
    const body = await readJsonBody(req, 10_000);
    const secure = await updatePins(body.pins || {});
    const id = newId();
    const now = Date.now();
    // Log aktivitas disimpan privat; publik hanya menerima penanda waktu
    await fbPatch(ACTIVITY_PATH, {
      [id]: { id, at: now, user: ctx.session.n, roleId: 'koordinator', action: 'Memperbarui pengaturan PIN akses peran.' }
    });
    await fbPatch(STATE_PATH, { 'meta/teamAt': now });
    // Token baru bagi koordinator bila PIN koordinator ikut diganti
    const { token } = issueToken({
      roleId: 'koordinator',
      name: ctx.session.n,
      version: Number(secure.versions?.koordinator) || 1
    });
    return send(res, 200, { ok: true, roles: publicRoleModes(secure), token });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal menyimpan PIN.', 'The server could not save the PIN.') });
  }
}

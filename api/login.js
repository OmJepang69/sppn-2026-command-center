// POST /api/login — verifikasi PIN peran di server & terbitkan token sesi.
import {
  allowMethods,
  send,
  readJsonBody,
  clientIp,
  loadSecure,
  checkPin,
  checkLoginRate,
  recordLoginFailure,
  clearLoginFailures,
  issueToken,
  ROLE_IDS,
  ROLE_LABELS
} from './_lib/core.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  try {
    const body = await readJsonBody(req, 10_000);
    const roleId = String(body.roleId || '');
    const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const pin = String(body.pin || '').slice(0, 64);
    if (!ROLE_IDS.includes(roleId)) return send(res, 400, { error: 'Peran tidak dikenal.' });
    if (name.length < 2) return send(res, 400, { error: 'Nama minimal 2 huruf.' });

    const ip = clientIp(req);
    // Dua pembacaan sekaligus agar login lebih cepat
    const [rate, secure] = await Promise.all([checkLoginRate(ip, roleId), loadSecure()]);
    if (rate.blocked) {
      return send(res, 429, { error: `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${rate.waitMin} menit.` });
    }

    const result = checkPin(secure, roleId, pin);
    if (!result.ok) {
      if (result.reason === 'locked') {
        return send(res, 403, { error: `Peran ${ROLE_LABELS[roleId]} belum diaktifkan. Minta Koordinator mengatur PIN-nya.` });
      }
      await recordLoginFailure(ip, roleId);
      return send(res, 401, { error: `PIN ${ROLE_LABELS[roleId]} tidak sesuai.` });
    }
    if (rate.hasRecord) await clearLoginFailures(ip, roleId);
    const { token, payload } = issueToken({ roleId, name, version: Number(secure.versions?.[roleId]) || 1 });
    return send(res, 200, { token, roleId, name, memberKey: payload.mk, exp: payload.exp });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal memproses login.' });
  }
}

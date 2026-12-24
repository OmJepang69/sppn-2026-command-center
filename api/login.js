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
  normWa,
  isValidWa,
  ROLE_IDS,
  ROLE_LABELS
} from './_lib/core.js';
import { msg, errMsg, ROLE_LABELS_EN } from './_lib/i18n.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;
  try {
    const body = await readJsonBody(req, 10_000);
    const roleId = String(body.roleId || '');
    const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const pin = String(body.pin || '').slice(0, 64);
    if (!ROLE_IDS.includes(roleId)) return send(res, 400, { error: msg(req, 'Peran tidak dikenal.', 'Unknown role.') });
    if (name.length < 2) return send(res, 400, { error: msg(req, 'Nama minimal 2 huruf.', 'Name must be at least 2 letters.') });
    // Peserta: nomor WhatsApp wajib — pemisah peserta yang namanya sama
    const wa = roleId === 'peserta' ? normWa(body.wa) : '';
    if (roleId === 'peserta' && !isValidWa(wa)) {
      return send(res, 400, { error: msg(req, 'Tulis nomor WhatsApp yang aktif (contoh 0812 3456 7890).', 'Enter an active WhatsApp number (e.g. 0812 3456 7890).') });
    }

    const ip = clientIp(req);
    // Dua pembacaan sekaligus agar login lebih cepat
    const [rate, secure] = await Promise.all([checkLoginRate(ip, roleId), loadSecure()]);
    if (rate.blocked) {
      return send(res, 429, {
        error: msg(req, `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${rate.waitMin} menit.`, `Too many wrong PIN attempts. Try again in ${rate.waitMin} minutes.`)
      });
    }

    const result = checkPin(secure, roleId, pin);
    const roleEn = ROLE_LABELS_EN[roleId] || ROLE_LABELS[roleId];
    if (!result.ok) {
      if (result.reason === 'locked') {
        return send(res, 403, {
          error: msg(req, `Peran ${ROLE_LABELS[roleId]} belum diaktifkan. Minta Koordinator mengatur PIN-nya.`, `The ${roleEn} role is not active yet. Ask the Coordinator to set its PIN.`)
        });
      }
      await recordLoginFailure(ip, roleId);
      return send(res, 401, { error: msg(req, `PIN ${ROLE_LABELS[roleId]} tidak sesuai.`, `Incorrect PIN for ${roleEn}.`) });
    }
    if (rate.hasRecord) await clearLoginFailures(ip, roleId);
    const { token, payload } = issueToken({ roleId, name, wa, version: Number(secure.versions?.[roleId]) || 1 });
    return send(res, 200, { token, roleId, name, memberKey: payload.mk, wa: payload.wa || '', exp: payload.exp });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal memproses login.', 'The server could not process the sign-in.') });
  }
}

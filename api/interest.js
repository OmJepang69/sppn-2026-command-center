// /api/interest — Kartu Minat Persembahan Diri (Pelatihan Sepenuh Waktu / FTTI)
//   POST { data, id? }          : peserta/tim menyimpan atau memperbarui datanya sendiri
//   POST { action:'delete', id } : Koordinator menghapus satu data
//   GET                          : Koordinator mengambil seluruh data (rekap/CSV)
// Data pribadi disimpan di node PRIVAT (tidak bisa dibaca publik). Foto TIDAK dikirim ke server.
import { allowMethods, send, readJsonBody, requireSession, fbGet, fbPatch, fbPut, ROOM, STATE_PATH, isSafeKey, newId, clientIp } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';
import { validateInterest, normInterestForm } from '../shared/forms.js';

// Konfigurasi formulir (diatur Koordinator di Admin Studio) — cache singkat per instance
let formCache = { at: 0, form: null };
async function loadForm() {
  if (formCache.form && Date.now() - formCache.at < 20_000) return formCache.form;
  const wrapped = await fbGet(`${STATE_PATH}/interestForm`);
  const form = normInterestForm(wrapped && typeof wrapped === 'object' ? wrapped.v : undefined);
  formCache = { at: Date.now(), form };
  return form;
}

const PATH = `sppn_v3_private/${ROOM}/interest`;

// Batas laju sederhana per anggota & per IP (per instance)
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
    const isAdmin = session.r === 'koordinator';

    if (req.method === 'GET') {
      if (!isAdmin) return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat melihat rekap data minat.', 'Only the Coordinator can view the interest summary.') });
      const all = (await fbGet(PATH)) || {};
      const items = Object.values(all)
        .filter((x) => x && x.id)
        .map(({ mk, ...rest }) => rest)
        .sort((a, b) => (b.at || 0) - (a.at || 0));
      return send(res, 200, { items });
    }

    const body = await readJsonBody(req, 40_000);

    if (body.action === 'delete') {
      if (!isAdmin) return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat menghapus data minat.', 'Only the Coordinator can delete interest data.') });
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      await fbPut(`${PATH}/${body.id}`, null);
      return send(res, 200, { ok: true });
    }

    if (limited(`mk:${session.mk}`, 20, 60 * 60_000) || limited(`ip:${clientIp(req)}`, 40, 60 * 60_000)) {
      return send(res, 429, { error: msg(req, 'Terlalu banyak pengiriman. Coba lagi nanti.', 'Too many submissions. Please try again later.') });
    }

    const form = await loadForm();
    if (!form.enabled) return send(res, 403, { error: msg(req, 'Formulir minat sedang ditutup oleh panitia.', 'The interest form is currently closed by the committee.') });
    const data = validateInterest(body.data, form);
    let existing = null;
    if (body.id !== undefined && body.id !== null && body.id !== '') {
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      existing = await fbGet(`${PATH}/${body.id}`);
      if (existing && existing.mk !== session.mk) return send(res, 403, { error: msg(req, 'Data ini milik peserta lain.', 'This data belongs to another participant.') });
    }
    const id = existing ? existing.id : newId();
    const now = Date.now();
    const regYear = existing?.regYear || new Date().getFullYear();
    const item = {
      ...data,
      id,
      regYear,
      cardNo: `FTTI-${regYear}-${id.slice(-5).toUpperCase()}`,
      by: session.n,
      roleId: session.r,
      mk: session.mk,
      at: existing?.at || now,
      updatedAt: now
    };
    await fbPatch(PATH, { [id]: item });
    const { mk, ...publicItem } = item;
    return send(res, 200, { ok: true, item: publicItem });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal memproses data minat.', 'The server could not process the interest data.') });
  }
}

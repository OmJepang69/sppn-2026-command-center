// /api/interest — Kartu Minat Persembahan Diri (Pelatihan Sepenuh Waktu / FTTI)
//   POST { data, id? }          : peserta/tim menyimpan atau memperbarui datanya sendiri
//   POST { action:'delete', id } : Koordinator menghapus satu data
//   GET                          : Koordinator mengambil seluruh data (rekap/CSV)
// Data pribadi disimpan di node PRIVAT (tidak bisa dibaca publik). Foto TIDAK dikirim ke server.
import { allowMethods, send, readJsonBody, requireSession, fbGet, fbPatch, fbPut, ROOM, isSafeKey, newId, clientIp } from './_lib/core.js';

const PATH = `sppn_v3_private/${ROOM}/interest`;
const EDUCATION = ['smp', 'sma', 'kuliah', 'kerja', 'lainnya'];

// Batas laju sederhana per anggota & per IP (per instance)
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

const clean = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

function validate(input) {
  const d = input && typeof input === 'object' ? input : {};
  const year = new Date().getFullYear();
  const name = clean(d.name, 80);
  const local = clean(d.local, 80);
  const gender = d.gender === 'saudari' ? 'saudari' : d.gender === 'saudara' ? 'saudara' : '';
  const education = EDUCATION.includes(d.education) ? d.education : '';
  const trainingYear = Number.parseInt(d.trainingYear, 10);
  const wa = String(d.wa ?? '').replace(/\D/g, '').replace(/^0/, '62');
  const joinCO = education === 'sma' && d.joinCO === true;
  if (name.length < 2) throw fail(400, 'Nama lengkap minimal 2 huruf.');
  if (local.length < 2) throw fail(400, 'Asal lokal wajib diisi.');
  if (!gender) throw fail(400, 'Pilih Saudara atau Saudari.');
  if (!education) throw fail(400, 'Pilih jenjang pendidikan/pekerjaan.');
  if (!Number.isInteger(trainingYear) || trainingYear < year || trainingYear > year + 15) {
    throw fail(400, `Tahun masuk pelatihan harus antara ${year} dan ${year + 15}.`);
  }
  if (wa && (wa.length < 9 || wa.length > 15)) throw fail(400, 'Nomor WhatsApp tidak valid.');
  if (joinCO && !wa) throw fail(400, 'Nomor WhatsApp wajib diisi untuk bergabung dengan grup Consecrated Ones.');
  if (d.consent !== true) throw fail(400, 'Persetujuan pengiriman data wajib dicentang.');
  return { name, local, gender, education, trainingYear, wa, joinCO };
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    const isAdmin = session.r === 'koordinator';

    if (req.method === 'GET') {
      if (!isAdmin) return send(res, 403, { error: 'Hanya Koordinator yang dapat melihat rekap data minat.' });
      const all = (await fbGet(PATH)) || {};
      const items = Object.values(all)
        .filter((x) => x && x.id)
        .map(({ mk, ...rest }) => rest)
        .sort((a, b) => (b.at || 0) - (a.at || 0));
      return send(res, 200, { items });
    }

    const body = await readJsonBody(req, 20_000);

    if (body.action === 'delete') {
      if (!isAdmin) return send(res, 403, { error: 'Hanya Koordinator yang dapat menghapus data minat.' });
      if (!isSafeKey(body.id)) return send(res, 400, { error: 'ID tidak valid.' });
      await fbPut(`${PATH}/${body.id}`, null);
      return send(res, 200, { ok: true });
    }

    if (limited(`mk:${session.mk}`, 20, 60 * 60_000) || limited(`ip:${clientIp(req)}`, 40, 60 * 60_000)) {
      return send(res, 429, { error: 'Terlalu banyak pengiriman. Coba lagi nanti.' });
    }

    const data = validate(body.data);
    let existing = null;
    if (body.id !== undefined && body.id !== null && body.id !== '') {
      if (!isSafeKey(body.id)) return send(res, 400, { error: 'ID tidak valid.' });
      existing = await fbGet(`${PATH}/${body.id}`);
      if (existing && existing.mk !== session.mk) return send(res, 403, { error: 'Data ini milik peserta lain.' });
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
    return send(res, err.status || 500, { error: err.status ? err.message : 'Server gagal memproses data minat.' });
  }
}

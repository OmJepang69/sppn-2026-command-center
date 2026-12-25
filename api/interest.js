// /api/interest — Kartu Minat Persembahan Diri (Pelatihan Sepenuh Waktu / FTTI)
//   POST { data, id?, media? }        : peserta/tim menyimpan atau memperbarui datanya sendiri
//                                       media = { photo?, signature? } (data URL; null = hapus)
//   POST { action:'card', id, png }   : kirim e-card (PNG) ke Google Drive panitia (pemilik / Koordinator)
//   POST { action:'delete', id }      : Koordinator menghapus satu data
//   POST { action:'drive', ... }      : Koordinator mengatur sambungan Google Drive
//   GET                               : Koordinator mengambil seluruh data (rekap/CSV)
//   GET ?media=<id>                   : Koordinator mengambil foto & tanda tangan satu kartu
//   GET ?mine=1                       : peserta/tim mengambil data miliknya (untuk perangkat baru)
//   GET ?drive=1                      : Koordinator melihat status sambungan Drive
// Data pribadi, foto & tanda tangan disimpan di node PRIVAT (tidak bisa dibaca publik).
import crypto from 'node:crypto';
import {
  allowMethods,
  send,
  readJsonBody,
  requireSession,
  fbGet,
  fbPatch,
  fbPut,
  ROOM,
  STATE_PATH,
  SECURE_PATH,
  isSafeKey,
  newId,
  clientIp,
  memberKeyOf,
  normWa
} from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';
import { validateInterest, normInterestForm, cardFileName, cardFolder } from '../shared/forms.js';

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
const MEDIA_PATH = `sppn_v3_private/${ROOM}/interestMedia`;
const DRIVE_PATH = `${SECURE_PATH}/drive`;

// Batas laju sederhana per anggota & per IP (per instance)
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

const fail = (status, id, en) => Object.assign(new Error(id), { status, en });

// ---------------- Kepemilikan ----------------
// Peserta dikenali dari nama + nomor WhatsApp. Data yang dikirim sebelum login memakai WA
// (kunci tanpa tag) tetap bisa diakses bila nama DAN nomor WA di datanya cocok.
function owns(session, item) {
  if (!item) return false;
  if (item.mk === session.mk) return true;
  if (session.r !== 'peserta' || !session.wa) return false;
  return item.mk === memberKeyOf('peserta', session.n) && normWa(item.wa) === session.wa;
}

// Nomor WA pemilik kartu (nomor saat masuk; data lama: nomor di formulir) → jangkar kepemilikan:
// satu nomor WA = satu kartu, kecuali orang lain yang memakai nomor sama mengonfirmasi dirinya berbeda.
const ownerWa = (x) => x?.owa || normWa(x?.wa || '');
const waTakenBy = (all, session) =>
  Boolean(session.wa) && Object.values(all).some((x) => x && x.id && !owns(session, x) && ownerWa(x) === session.wa);

// ---------------- Media (foto & tanda tangan) ----------------
const MEDIA_RULES = {
  photo: { max: 450_000, types: ['image/jpeg', 'image/png', 'image/webp'] },
  signature: { max: 160_000, types: ['image/png'] }
};
const MAGIC = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/webp': (b) => b.slice(0, 4).toString('ascii') === 'RIFF' && b.slice(8, 12).toString('ascii') === 'WEBP'
};
function decodeDataUrl(value, allowed, max) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(value || ''));
  if (!m || !allowed.includes(m[1])) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > max || !MAGIC[m[1]](buf)) return null;
  return { mime: m[1], buf, url: `data:${m[1]};base64,${buf.toString('base64')}` };
}
// Kembalikan patch media: undefined = tidak diubah, null = hapus
function cleanMedia(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const [k, rule] of Object.entries(MEDIA_RULES)) {
    if (!(k in raw)) continue;
    if (raw[k] === null || raw[k] === '') {
      out[k] = null;
      continue;
    }
    const d = decodeDataUrl(raw[k], rule.types, rule.max);
    if (!d) throw fail(400, k === 'photo' ? 'Foto tidak valid atau terlalu besar.' : 'Gambar tanda tangan tidak valid atau terlalu besar.', k === 'photo' ? 'The photo is invalid or too large.' : 'The signature image is invalid or too large.');
    out[k] = d.url;
  }
  return out;
}

// ---------------- Google Drive (lewat Apps Script milik panitia) ----------------
const DRIVE_URL = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
const FOLDER_ID = /^[A-Za-z0-9_-]{10,80}$/;

function driveStatus(cfg, withSecret) {
  return {
    configured: Boolean(cfg?.url && cfg?.secret),
    on: Boolean(cfg?.on && cfg?.url && cfg?.secret),
    url: cfg?.url || '',
    rootId: cfg?.rootId || '',
    secret: withSecret ? cfg?.secret || '' : undefined,
    lastOkAt: cfg?.lastOkAt || 0,
    lastError: cfg?.lastError || '',
    scriptVersion: cfg?.scriptVersion || 0
  };
}

async function callDrive(cfg, payload) {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, secret: cfg.secret }),
    redirect: 'follow',
    signal: AbortSignal.timeout(28_000)
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  if (!res.ok || !json) throw fail(502, 'Google Drive tidak menjawab dengan benar. Periksa deploy Apps Script (akses: Siapa saja).', 'Google Drive did not answer correctly. Check the Apps Script deployment (access: Anyone).');
  if (!json.ok) throw fail(502, `Google Drive menolak: ${String(json.error || 'tidak diketahui').slice(0, 160)}`, `Google Drive refused: ${String(json.error || 'unknown').slice(0, 160)}`);
  return json;
}

async function uploadCard(cfg, item, pngUrl) {
  const d = decodeDataUrl(pngUrl, ['image/png'], 3_000_000);
  if (!d) throw fail(400, 'Gambar e-card tidak valid atau terlalu besar.', 'The e-card image is invalid or too large.');
  const out = await callDrive(cfg, {
    folder: cardFolder(item),
    cardNo: item.cardNo,
    fileName: cardFileName(item),
    mime: 'image/png',
    data: d.buf.toString('base64')
  });
  const drive = { ok: true, at: Date.now(), fileId: String(out.id || '').slice(0, 80), name: cardFileName(item), folder: cardFolder(item) };
  await fbPatch(`${PATH}/${item.id}`, { drive });
  return drive;
}

// Simpan perubahan media; kembalikan status ada/tidaknya foto & tanda tangan
async function saveMedia(id, media) {
  const old = (await fbGet(`${MEDIA_PATH}/${id}`)) || {};
  const next = { photo: old.photo || '', signature: old.signature || '' };
  for (const [k, v] of Object.entries(media)) next[k] = v || '';
  const hasPhoto = Boolean(next.photo);
  const hasSign = Boolean(next.signature);
  if (Object.keys(media).length) {
    await fbPut(`${MEDIA_PATH}/${id}`, hasPhoto || hasSign ? { ...(hasPhoto ? { photo: next.photo } : {}), ...(hasSign ? { signature: next.signature } : {}), at: Date.now() } : null);
  }
  return { hasPhoto, hasSign };
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session, secure } = ctx;
    const isAdmin = session.r === 'koordinator';
    const driveCfg = secure?.drive || null;
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'GET') {
      const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
      // Data milik sendiri (perangkat baru / setelah masuk ulang)
      if (q.mine) {
        if (limited(`mine:${session.mk}`, 30, 60_000)) throw fail(429, 'Terlalu sering memuat. Tunggu sebentar.', 'Loading too often. Please wait a moment.');
        const all = (await fbGet(PATH)) || {};
        const mine = Object.values(all)
          .filter((x) => x && x.id && owns(session, x))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
        if (!mine) return send(res, 200, { item: null, waTaken: waTakenBy(all, session) });
        const media = (await fbGet(`${MEDIA_PATH}/${mine.id}`)) || {};
        const { mk, ...item } = mine;
        return send(res, 200, { item, media: { photo: media.photo || '', signature: media.signature || '' } });
      }
      if (!isAdmin) return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat melihat rekap data minat.', 'Only the Coordinator can view the interest summary.') });
      if (q.drive) return send(res, 200, { drive: driveStatus(driveCfg, true) });
      if (q.media) {
        if (!isSafeKey(q.media)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
        const media = (await fbGet(`${MEDIA_PATH}/${q.media}`)) || {};
        return send(res, 200, { media: { photo: media.photo || '', signature: media.signature || '' } });
      }
      const all = (await fbGet(PATH)) || {};
      const items = Object.values(all)
        .filter((x) => x && x.id)
        .map(({ mk, ...rest }) => rest)
        .sort((a, b) => (b.at || 0) - (a.at || 0));
      return send(res, 200, { items, drive: driveStatus(driveCfg, false) });
    }

    const body = await readJsonBody(req, 4_200_000);

    if (body.action === 'delete') {
      if (!isAdmin) return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat menghapus data minat.', 'Only the Coordinator can delete interest data.') });
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      // E-card di Google Drive ikut dibuang (ke Sampah) — kegagalan Drive tidak menghalangi penghapusan data
      const item = await fbGet(`${PATH}/${body.id}`);
      let driveRemoved = null;
      let driveError = '';
      const card = String(item?.cardNo || '').replace(/[^A-Za-z0-9-]/g, '');
      if (card && driveCfg?.url && driveCfg?.secret) {
        try {
          // "remove" (bukan "cardNo") agar kode Apps Script versi lama menolak tanpa mengubah apa pun
          const out = await callDrive(driveCfg, { action: 'delete', remove: card });
          driveRemoved = Math.max(0, Math.min(50, Number(out.removed) || 0));
        } catch (e) {
          driveError = /nomor kartu kosong/.test(String(e.message))
            ? msg(req, 'Kode Apps Script masih versi lama: file di Drive belum terhapus. Perbarui kode lalu hapus file ini manual.', 'The Apps Script code is an old version: the Drive file was not deleted. Update the code and delete this file manually.')
            : String(e.message || e).slice(0, 200);
        }
      }
      await Promise.all([fbPut(`${PATH}/${body.id}`, null), fbPut(`${MEDIA_PATH}/${body.id}`, null)]);
      return send(res, 200, { ok: true, driveRemoved, driveError, driveFile: item?.drive?.ok ? `${item.drive.folder === 'sister' ? 'Sister' : 'Brother'}/${item.drive.name || ''}` : '' });
    }

    // Pengaturan sambungan Google Drive (khusus Koordinator)
    if (body.action === 'drive') {
      if (!isAdmin) return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat mengatur Google Drive.', 'Only the Coordinator can configure Google Drive.') });
      const next = { ...(driveCfg || {}) };
      if (!next.secret || body.regenerate) next.secret = crypto.randomBytes(24).toString('base64url');
      if (typeof body.url === 'string') {
        const url = body.url.trim();
        if (url && !DRIVE_URL.test(url)) return send(res, 400, { error: msg(req, 'Tautan harus berupa URL Web App Apps Script: https://script.google.com/macros/s/…/exec', 'The link must be an Apps Script Web App URL: https://script.google.com/macros/s/…/exec') });
        next.url = url;
      }
      if (typeof body.rootId === 'string') {
        const rootId = body.rootId.trim();
        if (rootId && !FOLDER_ID.test(rootId)) return send(res, 400, { error: msg(req, 'ID folder Drive tidak valid.', 'Invalid Drive folder ID.') });
        next.rootId = rootId;
      }
      if (typeof body.on === 'boolean') next.on = body.on;
      if (body.test) {
        if (!next.url) return send(res, 400, { error: msg(req, 'Isi URL Web App terlebih dahulu.', 'Fill in the Web App URL first.') });
        try {
          const out = await callDrive(next, { ping: true });
          next.lastOkAt = Date.now();
          next.lastError = '';
          next.scriptVersion = Math.max(0, Math.min(99, Number(out.version) || 1));
          await fbPut(DRIVE_PATH, next);
          return send(res, 200, { ok: true, drive: driveStatus(next, true), folders: Array.isArray(out.folders) ? out.folders.slice(0, 4).map((f) => String(f).slice(0, 80)) : [] });
        } catch (e) {
          next.lastError = String(e.message || e).slice(0, 200);
          next.on = false; // jangan kirim otomatis sebelum tes berhasil
          await fbPut(DRIVE_PATH, next);
          throw e;
        }
      }
      await fbPut(DRIVE_PATH, next);
      return send(res, 200, { ok: true, drive: driveStatus(next, true) });
    }

    // Kirim e-card ke Google Drive
    if (body.action === 'card') {
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      if (!driveCfg?.on || !driveCfg?.url || !driveCfg?.secret) return send(res, 200, { ok: true, skipped: true });
      if (limited(`card:${session.mk}`, isAdmin ? 400 : 10, 60 * 60_000)) throw fail(429, 'Terlalu banyak pengiriman. Coba lagi nanti.', 'Too many uploads. Please try again later.');
      const item = await fbGet(`${PATH}/${body.id}`);
      if (!item) return send(res, 404, { error: msg(req, 'Data tidak ditemukan.', 'Data not found.') });
      if (!isAdmin && !owns(session, item)) return send(res, 403, { error: msg(req, 'Data ini milik peserta lain.', 'This data belongs to another participant.') });
      try {
        const drive = await uploadCard(driveCfg, item, body.png);
        return send(res, 200, { ok: true, drive });
      } catch (e) {
        await fbPatch(`${PATH}/${item.id}`, { drive: { ok: false, at: Date.now(), error: String(e.message || e).slice(0, 200) } });
        throw e;
      }
    }

    // Ganti foto / tanda tangan saja (dari panel e-card, tanpa mengisi ulang formulir)
    if (body.action === 'media') {
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      if (limited(`media:${session.mk}`, 30, 60 * 60_000)) throw fail(429, 'Terlalu banyak perubahan. Coba lagi nanti.', 'Too many changes. Please try again later.');
      const item = await fbGet(`${PATH}/${body.id}`);
      if (!item) return send(res, 404, { error: msg(req, 'Data tidak ditemukan.', 'Data not found.') });
      if (!owns(session, item)) return send(res, 403, { error: msg(req, 'Data ini milik peserta lain.', 'This data belongs to another participant.') });
      const flags = await saveMedia(item.id, cleanMedia(body.media));
      const patch = { hasPhoto: flags.hasPhoto, pledge: flags.hasSign, updatedAt: Date.now() };
      await fbPatch(`${PATH}/${item.id}`, patch);
      const { mk, ...rest } = { ...item, ...patch };
      return send(res, 200, { ok: true, item: rest, drive: Boolean(driveCfg?.on && driveCfg?.url && driveCfg?.secret) });
    }

    if (limited(`mk:${session.mk}`, 20, 60 * 60_000) || limited(`ip:${clientIp(req)}`, 40, 60 * 60_000)) {
      return send(res, 429, { error: msg(req, 'Terlalu banyak pengiriman. Coba lagi nanti.', 'Too many submissions. Please try again later.') });
    }

    const form = await loadForm();
    if (!form.enabled) return send(res, 403, { error: msg(req, 'Formulir minat sedang ditutup oleh panitia.', 'The interest form is currently closed by the committee.') });
    const data = validateInterest(body.data, form);
    const media = cleanMedia(body.media);
    let existing = null;
    if (body.id !== undefined && body.id !== null && body.id !== '') {
      if (!isSafeKey(body.id)) return send(res, 400, { error: msg(req, 'ID tidak valid.', 'Invalid ID.') });
      existing = await fbGet(`${PATH}/${body.id}`);
      if (existing && !owns(session, existing)) return send(res, 403, { error: msg(req, 'Data ini milik peserta lain.', 'This data belongs to another participant.') });
    }
    // Perangkat baru / data lokal hilang: satu orang (nama + WA) tetap satu kartu — perbarui yang lama
    let merged = false;
    if (!existing) {
      const all = (await fbGet(PATH)) || {};
      existing = Object.values(all).filter((x) => x && x.id && owns(session, x)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
      merged = Boolean(existing);
      // Nomor WA sudah punya kartu atas nama lain → jangan diam-diam membuat kartu kedua
      if (!existing && body.confirmOther !== true && waTakenBy(all, session)) {
        return send(res, 409, {
          code: 'wa_taken',
          error: msg(
            req,
            'Nomor WhatsApp ini sudah terdaftar di Kartu Minat dengan nama lain. Bila itu Anda, keluar lalu masuk dengan nama persis seperti saat pertama mengisi agar kartu Anda bisa diperbarui.',
            'This WhatsApp number is already registered on an Interest Card under another name. If that is you, sign out and sign in with exactly the same name you used the first time so your card can be updated.'
          )
        });
      }
    }
    const id = existing ? existing.id : newId();
    const now = Date.now();
    const regYear = existing?.regYear || new Date().getFullYear();

    // Foto & tanda tangan → node privat terpisah (rekap tetap ringan)
    const { hasPhoto, hasSign } = await saveMedia(id, media);

    const item = {
      ...data,
      pledge: hasSign || (data.pledge && !('signature' in media)),
      hasPhoto,
      id,
      regYear,
      cardNo: `FTTI-${regYear}-${id.slice(-5).toUpperCase()}`,
      by: session.n,
      roleId: session.r,
      mk: session.mk,
      owa: existing?.owa || session.wa || '',
      at: existing?.at || now,
      updatedAt: now,
      drive: existing?.drive || null
    };
    await fbPatch(PATH, { [id]: item });
    const { mk, ...publicItem } = item;
    return send(res, 200, { ok: true, item: publicItem, merged, drive: Boolean(driveCfg?.on && driveCfg?.url && driveCfg?.secret) });
  } catch (err) {
    return send(res, err.status || 500, { error: err.status ? errMsg(req, err) : msg(req, 'Server gagal memproses data minat.', 'The server could not process the interest data.') });
  }
}

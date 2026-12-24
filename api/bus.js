// /api/bus — Pembagian Bus Rombongan Jakarta dari Google Spreadsheet panitia.
//   GET              : ringkasan bus (titik kumpul, rincian hall, PIC, keterangan) — tanpa data pribadi
//   GET ?q=nama      : cari nama (min. 3 huruf) → maks. 6 hasil { name, hall, bus }
//   GET ?roster=1    : [PIC Bus/Koordinator] daftar penumpang per bus + status sudah naik
//                      (berangkat & pulang) + rekap jumlah pilihan bus peserta (anonim)
//   POST {action:'check', leg, id, value} : [PIC Bus/Koordinator] centang penumpang sudah naik
//   POST {action:'reset', leg}            : [Koordinator] kosongkan absensi satu perjalanan
//   POST {action:'group', group}          : [semua sesi] kirim pilihan bus diri sendiri (anonim)
// Wajib login. Kolom nomor telepon di spreadsheet TIDAK pernah dibaca/dikirim.
// Absensi & pilihan disimpan di node PRIVAT (tidak dapat dibaca klien).
import crypto from 'node:crypto';
import { allowMethods, send, requireSession, readJsonBody, fbGet, fbPatch, fbPut, STATE_PATH, PRIVATE_PATH, clientIp, canBusCheck, anonKey, memberKeyOf } from './_lib/core.js';
import { msg, errMsg } from './_lib/i18n.js';
import { DEFAULT_BUS_SHEETS, sheetCsvUrl, parseCsv, parsePesertaSheet, parseRekapSheet, searchPeserta } from '../shared/bus.js';

const TTL_MS = 5 * 60_000; // data disegarkan dari spreadsheet tiap 5 menit
const MAX_BYTES = 2_000_000;
let cache = { at: 0, src: '', peserta: [], rekap: [], roster: [], ids: new Set() };
const CHECK_PATH = `${PRIVATE_PATH}/busCheck`;
const GROUP_PATH = `${PRIVATE_PATH}/busGroups`;
const LEGS = ['depart', 'return'];
const GROUPS = ['jakarta', 'depart', 'return', 'other'];
const MAX_GROUP_ENTRIES = 3000;
let inflight = null;

const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

async function fetchCsv(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { Accept: 'text/csv' } });
    if (!res.ok) throw Object.assign(new Error(`Spreadsheet HTTP ${res.status}`), { en: `Spreadsheet HTTP ${res.status}` });
    const type = res.headers.get('content-type') || '';
    if (!/csv|text\/plain/i.test(type)) {
      throw Object.assign(new Error('Spreadsheet tidak dapat dibaca (pastikan akses "Siapa saja yang memiliki link").'), {
        en: 'The spreadsheet cannot be read (make sure access is set to "Anyone with the link").'
      });
    }
    const text = await res.text();
    if (text.length > MAX_BYTES) throw Object.assign(new Error('Spreadsheet terlalu besar.'), { en: 'The spreadsheet is too large.' });
    return parseCsv(text);
  } finally {
    clearTimeout(t);
  }
}

// ID penumpang stabil dari nama (tetap sama bila PIC memindahkan peserta ke bus lain)
function buildRoster(peserta) {
  const seen = new Map();
  const byBus = new Map();
  const ids = new Set();
  for (const p of peserta) {
    const base = crypto.createHash('sha256').update(`sppn-bus:${p.key}`).digest('hex').slice(0, 12);
    const n = (seen.get(base) || 0) + 1;
    seen.set(base, n);
    const id = n > 1 ? `${base}-${n}` : base;
    ids.add(id);
    if (!byBus.has(p.bus)) byBus.set(p.bus, []);
    byBus.get(p.bus).push({ id, name: p.name, hall: p.hall });
  }
  const roster = [...byBus.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'id', { numeric: true }))
    .map(([bus, people]) => ({ bus, people }));
  return { roster, ids };
}

async function readChecks() {
  const raw = (await fbGet(CHECK_PATH)) || {};
  const out = {};
  for (const leg of LEGS) {
    out[leg] = {};
    for (const [id, v] of Object.entries(raw[leg] || {})) {
      if (v && typeof v === 'object') out[leg][id] = { at: Number(v.at) || 0, by: String(v.by || '').slice(0, 60) };
    }
  }
  return out;
}

async function readGroupCounts() {
  const raw = (await fbGet(GROUP_PATH)) || {};
  const counts = Object.fromEntries(GROUPS.map((g) => [g, 0]));
  let total = 0;
  for (const v of Object.values(raw)) {
    if (v && GROUPS.includes(v.g)) {
      counts[v.g] += 1;
      total += 1;
    }
  }
  return { counts, total };
}

async function sources() {
  const wrapped = await fbGet(`${STATE_PATH}/transport`).catch(() => null);
  const tr = wrapped && typeof wrapped === 'object' && wrapped.v && typeof wrapped.v === 'object' ? wrapped.v : {};
  return {
    peserta: sheetCsvUrl(tr.busSheetPeserta) || sheetCsvUrl(DEFAULT_BUS_SHEETS.peserta),
    rekap: sheetCsvUrl(tr.busSheetRekap) || sheetCsvUrl(DEFAULT_BUS_SHEETS.rekap)
  };
}

async function loadData() {
  const src = await sources();
  const key = `${src.peserta}|${src.rekap}`;
  if (cache.src === key && Date.now() - cache.at < TTL_MS) return cache;
  if (!inflight) {
    inflight = (async () => {
      try {
        const [p, r] = await Promise.all([fetchCsv(src.peserta), fetchCsv(src.rekap)]);
        const peserta = parsePesertaSheet(p);
        if (!peserta.length) throw Object.assign(new Error('Daftar peserta bus tidak ditemukan di spreadsheet.'), { en: 'The bus participant list was not found in the spreadsheet.' });
        cache = { at: Date.now(), src: key, peserta, rekap: parseRekapSheet(r), ...buildRoster(peserta) };
        return cache;
      } catch (err) {
        // Data lama tetap dipakai bila spreadsheet sesaat tidak dapat dihubungi
        if (cache.peserta.length && cache.src === key) return { ...cache, stale: true };
        throw err;
      } finally {
        inflight = null;
      }
    })();
  }
  return inflight;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    const ip = clientIp(req);
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'POST') {
      const body = await readJsonBody(req, 2_000);
      const action = String(body.action || '');

      // Pilihan bus peserta — disimpan anonim (kunci HMAC, tanpa nama) untuk rekap jumlah
      if (action === 'group') {
        if (limited(`g:${session.mk}`, 10, 60_000) || limited(`gip:${ip}`, 60, 60_000)) return send(res, 429, { error: msg(req, 'Terlalu sering. Tunggu sebentar.', 'Too many requests. Please wait a moment.') });
        const g = String(body.group || '');
        if (g && !GROUPS.includes(g)) return send(res, 400, { error: msg(req, 'Pilihan bus tidak dikenal.', 'Unknown bus choice.') });
        const key = anonKey(`busgroup:${session.mk}`);
        if (g) {
          const existing = await fbGet(`${GROUP_PATH}/${key}`);
          if (!existing) {
            const { total } = await readGroupCounts();
            if (total >= MAX_GROUP_ENTRIES) return send(res, 200, { ok: true, skipped: true });
          }
        }
        const patch = { [key]: g ? { g, at: Date.now() } : null };
        // Pilihan dari sesi lama (kunci tanpa nomor WA) diganti agar tidak terhitung dua kali
        if (session.r === 'peserta' && session.w) {
          const legacy = anonKey(`busgroup:${memberKeyOf('peserta', session.n)}`);
          if (legacy !== key) patch[legacy] = null;
        }
        await fbPatch(GROUP_PATH, patch);
        return send(res, 200, { ok: true });
      }

      if (!canBusCheck(session.r)) return send(res, 403, { error: msg(req, 'Absensi bus khusus PIC Bus & Koordinator.', 'Bus boarding check is only for the Bus PIC & Coordinator.') });
      if (limited(`pic:${session.mk}`, 240, 60_000)) return send(res, 429, { error: msg(req, 'Terlalu banyak perubahan. Tunggu sebentar.', 'Too many changes. Please wait a moment.') });
      const leg = String(body.leg || '');
      if (!LEGS.includes(leg)) return send(res, 400, { error: msg(req, 'Perjalanan harus berangkat/pulang.', 'Trip must be departure/return.') });

      if (action === 'reset') {
        if (session.r !== 'koordinator') return send(res, 403, { error: msg(req, 'Hanya Koordinator yang dapat mengosongkan absensi.', 'Only the Coordinator can clear the boarding check.') });
        await fbPut(`${CHECK_PATH}/${leg}`, null);
        return send(res, 200, { ok: true, checks: await readChecks() });
      }
      if (action === 'check') {
        const id = String(body.id || '');
        if (!/^[a-f0-9]{12}(-\d{1,3})?$/.test(id)) return send(res, 400, { error: msg(req, 'ID penumpang tidak valid.', 'Invalid passenger ID.') });
        const data = await loadData();
        if (!data.ids.has(id)) return send(res, 404, { error: msg(req, 'Penumpang tidak ada di daftar bus terbaru. Muat ulang daftar.', 'This passenger is not on the latest bus list. Reload the list.') });
        const rec = body.value ? { at: Date.now(), by: String(session.n || '').slice(0, 60) } : null;
        await fbPatch(`${CHECK_PATH}/${leg}`, { [id]: rec });
        return send(res, 200, { ok: true, id, leg, rec });
      }
      return send(res, 400, { error: msg(req, 'Aksi tidak dikenal.', 'Unknown action.') });
    }

    const url = new URL(req.url, 'http://x');
    if (url.searchParams.get('roster')) {
      if (!canBusCheck(session.r)) return send(res, 403, { error: msg(req, 'Daftar penumpang khusus PIC Bus & Koordinator.', 'The passenger list is only for the Bus PIC & Coordinator.') });
      if (limited(`pic:${session.mk}`, 240, 60_000)) return send(res, 429, { error: msg(req, 'Terlalu sering memuat. Tunggu sebentar.', 'Loading too often. Please wait a moment.') });
      const [data, checks, groups] = await Promise.all([loadData(), readChecks(), readGroupCounts()]);
      return send(res, 200, { buses: data.rekap, roster: data.roster, checks, groups, at: data.at, stale: Boolean(data.stale), now: Date.now() });
    }

    if (limited(`mk:${session.mk}`, 30, 60_000) || limited(`ip:${ip}`, 120, 60_000)) {
      return send(res, 429, { error: msg(req, 'Terlalu banyak pencarian. Tunggu sebentar.', 'Too many searches. Please wait a moment.') });
    }
    const q = String(url.searchParams.get('q') || '').slice(0, 80);
    const data = await loadData();
    const body = { buses: data.rekap, total: data.peserta.length, at: data.at, stale: Boolean(data.stale) };
    if (q) body.matches = searchPeserta(data.peserta, q, 6);
    return send(res, 200, body);
  } catch (err) {
    if (err?.status && err.status < 500) return send(res, err.status, { error: errMsg(req, err) });
    return send(res, 502, {
      error:
        err?.message?.startsWith('Spreadsheet') || err?.message?.startsWith('Daftar')
          ? errMsg(req, err)
          : msg(req, 'Data bus belum dapat dimuat. Coba lagi nanti.', 'Bus data cannot be loaded yet. Please try again later.')
    });
  }
}

// /api/bus — Pembagian Bus Rombongan Jakarta dari Google Spreadsheet panitia.
//   GET            : ringkasan bus (titik kumpul, rincian hall, PIC, keterangan) — tanpa data pribadi
//   GET ?q=nama    : cari nama (min. 3 huruf) → maks. 6 hasil { name, hall, bus }
// Wajib login (peserta/tim). Kolom nomor telepon di spreadsheet TIDAK pernah dibaca/dikirim.
import { allowMethods, send, requireSession, fbGet, STATE_PATH, clientIp } from './_lib/core.js';
import { DEFAULT_BUS_SHEETS, sheetCsvUrl, parseCsv, parsePesertaSheet, parseRekapSheet, searchPeserta } from '../shared/bus.js';

const TTL_MS = 5 * 60_000; // data disegarkan dari spreadsheet tiap 5 menit
const MAX_BYTES = 2_000_000;
let cache = { at: 0, src: '', peserta: [], rekap: [] };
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
    if (!res.ok) throw new Error(`Spreadsheet HTTP ${res.status}`);
    const type = res.headers.get('content-type') || '';
    if (!/csv|text\/plain/i.test(type)) throw new Error('Spreadsheet tidak dapat dibaca (pastikan akses "Siapa saja yang memiliki link").');
    const text = await res.text();
    if (text.length > MAX_BYTES) throw new Error('Spreadsheet terlalu besar.');
    return parseCsv(text);
  } finally {
    clearTimeout(t);
  }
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
        if (!peserta.length) throw new Error('Daftar peserta bus tidak ditemukan di spreadsheet.');
        cache = { at: Date.now(), src: key, peserta, rekap: parseRekapSheet(r) };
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
  if (!allowMethods(req, res, ['GET'])) return;
  try {
    const ctx = await requireSession(req, res);
    if (!ctx) return;
    const { session } = ctx;
    if (limited(`mk:${session.mk}`, 30, 60_000) || limited(`ip:${clientIp(req)}`, 120, 60_000)) {
      return send(res, 429, { error: 'Terlalu banyak pencarian. Tunggu sebentar.' });
    }
    const url = new URL(req.url, 'http://x');
    const q = String(url.searchParams.get('q') || '').slice(0, 80);
    const data = await loadData();
    const body = { buses: data.rekap, total: data.peserta.length, at: data.at, stale: Boolean(data.stale) };
    if (q) body.matches = searchPeserta(data.peserta, q, 6);
    return send(res, 200, body);
  } catch (err) {
    return send(res, 502, { error: err?.message?.startsWith('Spreadsheet') || err?.message?.startsWith('Daftar') ? err.message : 'Data bus belum dapat dimuat. Coba lagi nanti.' });
  }
}

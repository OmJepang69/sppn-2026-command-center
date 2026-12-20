// ============================================================================
// Dwibahasa Indonesia ⇄ English.
//  - L('teks Indonesia', 'English text')  → teks antarmuka (tombol, label, pesan).
//  - tr(teksKonten)                        → konten (jadwal, kidung, berita, dll.):
//      1) terjemahan dari Koordinator (Admin Studio → Bahasa / English)
//      2) terjemahan bawaan (src/data/content-en.js, dimuat hanya saat English dipilih)
//      3) bila belum ada: teks asli Indonesia (tidak pernah kosong).
// Bahasa disimpan per perangkat. Tautan ?lang=en membuka langsung dalam English.
// ============================================================================
import { useSyncExternalStore } from 'react';

const LS_LANG = 'sppn_v3_lang';
export const LANGS = ['id', 'en'];

function initialLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'id') {
      localStorage.setItem(LS_LANG, q);
      return q;
    }
    const saved = localStorage.getItem(LS_LANG);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    /* penyimpanan tidak tersedia */
  }
  return 'id';
}

let lang = typeof window === 'undefined' ? 'id' : initialLang();
let bundled = null; // peta { teksIndonesia: english } bawaan
let overrides = {}; // peta { teksIndonesia: english } dari Koordinator
let version = 0;
const listeners = new Set();

const emit = () => {
  version += 1;
  for (const fn of listeners) fn();
};

// Kunci pencocokan: rapikan spasi agar perbedaan spasi/baris tidak menggagalkan terjemahan
export const normText = (s) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();

// Kunci aman Firebase dari teks (FNV-1a 53-bit, base36)
export function textKey(s) {
  const t = normText(s);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return 't' + h1.toString(36) + (h2 & 0x1fffff).toString(36);
}

async function loadBundled() {
  if (bundled) return;
  try {
    const mod = await import('../data/content-en.js');
    const map = {};
    for (const [k, v] of Object.entries(mod.default || {})) map[normText(k)] = v;
    bundled = map;
    emit();
  } catch {
    /* offline & belum tersimpan: konten tetap tampil dalam bahasa Indonesia */
  }
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = lang;
  if (lang === 'en') loadBundled();
}

export const getLang = () => lang;
export const isEn = () => lang === 'en';

export function setLang(next) {
  if (next !== 'en' && next !== 'id') return;
  if (next === lang) return;
  lang = next;
  try {
    localStorage.setItem(LS_LANG, next);
  } catch {
    /* abaikan */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  if (next === 'en') loadBundled();
  emit();
}

// Terjemahan konten dari Koordinator: state.translations = { [textKey]: { s, e } }
export function setContentOverrides(translations) {
  const map = {};
  for (const v of Object.values(translations || {})) {
    if (v && typeof v.s === 'string' && typeof v.e === 'string' && v.e.trim()) map[normText(v.s)] = v.e;
  }
  overrides = map;
  emit();
}

export const L = (id, en) => (lang === 'en' && en !== undefined && en !== null && en !== '' ? en : id);

export function tr(text) {
  if (lang !== 'en' || typeof text !== 'string' || !text) return text;
  const k = normText(text);
  if (!k) return text;
  return overrides[k] || bundled?.[k] || text;
}

// Terjemahan bawaan (untuk Admin Studio: menampilkan usulan & status)
export const bundledEn = (text) => bundled?.[normText(text)] || '';
export const ensureBundled = () => loadBundled();

// Lokal untuk format tanggal/angka
export const locale = () => (lang === 'en' ? 'en-GB' : 'id-ID');

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Komponen yang memanggil hook ini ikut digambar ulang saat bahasa/terjemahan berubah
export function useLang() {
  useSyncExternalStore(subscribe, () => version, () => 0);
  return { lang, setLang, L, tr, isEn: lang === 'en' };
}

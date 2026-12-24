// ============================================================================
// Aturan Hak Akses (RBAC) — DIPAKAI BERSAMA oleh aplikasi (UI) dan server (/api).
// Server adalah penegak utama; UI hanya menyembunyikan tombol yang tidak berhak.
// ============================================================================

export const ROLE_IDS = ['koordinator', 'musik', 'gt', 'corner', 'kamera', 'kesaksian', 'bus', 'peserta'];

export const ROLE_LABELS = {
  koordinator: 'Koordinator / Admin',
  musik: 'Musik & Choir',
  gt: 'Tim GT',
  corner: 'FTT Corner & Piket',
  kamera: 'Kamera & Dokumentasi',
  kesaksian: 'Tim Kesaksian',
  bus: 'PIC Bus Rombongan',
  peserta: 'Peserta / Pemuda'
};

// Peran berakses terbatas: hanya melihat menu peserta (tanpa data internal tim).
// PIC Bus = peserta + menu "Absensi Bus" untuk mencentang penumpang yang sudah naik.
export const LIMITED_ROLES = ['peserta', 'bus'];
export const isLimitedRole = (roleId) => LIMITED_ROLES.includes(roleId);
export const canBusCheck = (roleId) => roleId === 'koordinator' || roleId === 'bus';

// Bagian data bersama (path di database) & peran yang boleh mengubahnya.
// Koordinator selalu boleh mengubah semua bagian.
export const SECTION_EDITORS = {
  event: [],
  schedule: [],
  packing: [],
  packingCats: [],
  prohibited: [],
  transport: [],
  location: [],
  contacts: [],
  rules: [],
  customMenus: [],
  'ministry/coordinator': [],
  'ministry/musicChoir': ['musik'],
  'ministry/gt': ['gt'],
  'ministry/fttCorner': ['corner'],
  'ministry/cornerRoster': ['corner'],
  'ministry/camera': ['kamera'],
  'ministry/testimonies': ['kesaksian'],
  hymnsPpt: ['musik'],
  prayer: [],
  interestForm: [],
  translations: []
};

export const SECTION_KEYS = Object.keys(SECTION_EDITORS);

// Tipe nilai setiap bagian (untuk validasi server & normalisasi klien)
export const SECTION_TYPES = {
  event: 'object',
  schedule: 'array',
  packing: 'array',
  packingCats: 'array',
  prohibited: 'array',
  transport: 'object',
  location: 'object',
  contacts: 'array',
  rules: 'array',
  customMenus: 'array',
  'ministry/coordinator': 'object',
  'ministry/musicChoir': 'object',
  'ministry/gt': 'object',
  'ministry/fttCorner': 'array',
  'ministry/cornerRoster': 'array',
  'ministry/camera': 'object',
  'ministry/testimonies': 'array',
  hymnsPpt: 'array',
  prayer: 'object',
  interestForm: 'object',
  translations: 'object'
};

// Batas ukuran per bagian (byte JSON) — mencegah penyalahgunaan kuota database
export const SECTION_MAX_BYTES = {
  hymnsPpt: 400_000,
  customMenus: 200_000,
  schedule: 120_000,
  translations: 450_000
};
export const DEFAULT_SECTION_MAX_BYTES = 60_000;

export function canEditSection(roleId, sectionKey) {
  if (!roleId) return false;
  if (roleId === 'koordinator') return true;
  const editors = SECTION_EDITORS[sectionKey];
  return Array.isArray(editors) && editors.includes(roleId);
}

// Menu kustom buatan Admin Studio: koordinator menentukan peran yang boleh mengisi checklist tim.
export function canEditCustomMenuState(roleId, menu) {
  if (!roleId) return false;
  if (roleId === 'koordinator') return true;
  return Array.isArray(menu?.editRoles) && menu.editRoles.includes(roleId);
}

// Kunci anggota (presence & kepemilikan data) — deterministik dari peran + nama.
// Peserta menambahkan `tag` (HMAC nomor WhatsApp) supaya dua peserta bernama sama tidak tertukar.
export function memberKeyOf(roleId, name, tag = '') {
  const clean = String(name || '')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
    .slice(0, 24);
  const t = String(tag || '').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 12);
  return `${roleId}_${clean || 'anon'}${t ? `_${t}` : ''}`;
}

// Nomor WhatsApp Indonesia → format 62xxxxxxxxxx (0812… / 812… / +62 812…)
export function normWa(value) {
  let d = String(value ?? '').replace(/\D/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  else if (d.startsWith('8')) d = `62${d}`;
  return d.slice(0, 16);
}
export function isValidWa(wa) {
  return /^62\d{8,13}$/.test(String(wa || ''));
}
// Tampilan: 0812-****-7890 (untuk membedakan nama sama tanpa membuka nomor penuh)
export function waHint(wa) {
  const d = normWa(wa);
  return d.length >= 8 ? `0${d.slice(2, 5)}…${d.slice(-4)}` : '';
}

// Hanya izinkan tautan yang aman (mencegah javascript:/data: XSS lewat tombol tautan)
export function isSafeUrl(url) {
  if (typeof url !== 'string') return false;
  const u = url.trim();
  if (!u) return false;
  if (u.length > 2000) return false;
  return /^(https:\/\/|http:\/\/|mailto:|tel:)/i.test(u);
}

// Kunci aman untuk Firebase (tanpa . # $ / [ ])
export function isSafeKey(key) {
  return typeof key === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(key);
}

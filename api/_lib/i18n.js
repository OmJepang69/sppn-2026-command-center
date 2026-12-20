// Bahasa pesan server (Indonesia ⇄ English).
// Klien mengirim header `X-Lang: en` bila tampilan berbahasa Inggris; tanpa header → Indonesia (bawaan).
// Kesalahan yang dilempar membawa teks Indonesia di `message` dan teks Inggris di properti `en`.

export const langOf = (req) => (String(req?.headers?.['x-lang'] || '').trim().toLowerCase() === 'en' ? 'en' : 'id');

// Pilih teks sesuai bahasa permintaan
export const msg = (req, id, en) => (langOf(req) === 'en' && en ? en : id);

// Pesan dari objek Error: `en` bila diminta & tersedia, selain itu `message` (Indonesia)
export const errMsg = (req, err) => (langOf(req) === 'en' && err?.en ? err.en : err?.message);

// Label peran dalam bahasa Inggris (padanan ROLE_LABELS di shared/permissions.js)
export const ROLE_LABELS_EN = {
  koordinator: 'Coordinator / Admin',
  musik: 'Music & Choir',
  gt: 'GT Team',
  corner: 'FTT Corner & Duty',
  kamera: 'Camera & Documentation',
  kesaksian: 'Testimony Team',
  bus: 'Group Bus PIC',
  peserta: 'Participant / Youth'
};

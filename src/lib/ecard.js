// E-Card "Kartu Minat Persembahan Pelatihan Sepenuh Waktu" — digambar di <canvas>
// sepenuhnya di perangkat (foto tidak pernah dikirim ke server).
// Tata letak & warna mengikuti Kartu Minat cetak FTTI (desain Canva panitia).
import { L, tr } from './i18n.js';
import { cardFieldsFor } from '../../shared/forms.js';

export const EDUCATION_LABELS = {
  smp: 'SMP',
  sma: 'SMA / SMK',
  kuliah: 'Mahasiswa',
  kerja: 'Bekerja',
  lainnya: 'Lainnya'
};

const ORANGE = '#E8692E';
const YELLOW = '#F7C74D'; // warna panel Kartu Minat cetak
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const CARD_W = 1750;
export const CARD_H = 1000;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth, startPx, minPx, weight = 900) {
  let px = startPx;
  do {
    ctx.font = `${weight} ${px}px ${FONT}`;
    if (ctx.measureText(text).width <= maxWidth) return px;
    px -= 2;
  } while (px > minPx);
  ctx.font = `${weight} ${minPx}px ${FONT}`;
  return minPx;
}

function ellipsize(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t}…`;
}

function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(L('Gambar tidak dapat dibaca.', 'The image cannot be read.')));
    img.src = src;
  });
}

// Potong tengah rasio 3:4 & perkecil → JPEG ringan (±60–120 KB) untuk disimpan lokal
export async function prepareFormalPhoto(file, outW = 600, outH = 800) {
  if (!file || !/^image\//.test(file.type)) throw new Error(L('Pilih file gambar (JPG/PNG).', 'Choose an image file (JPG/PNG).'));
  if (file.size > 15 * 1024 * 1024) throw new Error(L('Ukuran foto maksimal 15 MB.', 'Maximum photo size is 15 MB.'));
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const ratio = outW / outH;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    let sx = 0;
    let sy = 0;
    if (sw / sh > ratio) {
      const w = sh * ratio;
      sx = (sw - w) / 2;
      sw = w;
    } else {
      const h = sw / ratio;
      sy = Math.max(0, (sh - h) * 0.3); // sedikit ke atas: wajah biasanya di sepertiga atas
      sh = h;
    }
    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    return c.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Format tanggal lahir YYYY-MM-DD → "28 Februari 2008" / "28 February 2008"
export function formatBirthDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return dt.toLocaleDateString(L('id-ID', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// Nomor HP disamarkan di e-card (gambar mudah tersebar): 0812-****-5678
export function maskPhone(wa) {
  const d = String(wa || '').replace(/\D/g, '').replace(/^62/, '0');
  if (d.length < 8) return d;
  return `${d.slice(0, 4)}-${'*'.repeat(Math.min(4, d.length - 8))}-${d.slice(-4)}`.replace('--', '-');
}

export const genderLabel = (g) => (g === 'saudari' ? L('Perempuan (Saudari)', 'Female (Sister)') : g === 'saudara' ? L('Laki-laki (Saudara)', 'Male (Brother)') : '');

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width <= maxWidth || !cur) cur = t;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const keep = lines.slice(0, maxLines);
    keep[maxLines - 1] = ellipsize(ctx, `${keep[maxLines - 1]} ${lines.slice(maxLines).join(' ')}`, maxWidth);
    return keep;
  }
  return lines;
}

// Tata letak mengikuti Kartu Minat cetak FTTI (Canva): panel kuning kiri, isian di kanan.
export async function renderEcard(canvas, { item, photo, form }) {
  const lb = form?.labels || {};
  const lab = (k, fb) => tr(lb[k] || fb).toUpperCase();
  const title = tr(form?.cardTitle || 'KARTU MINAT').toUpperCase();
  const subtitle = tr(form?.cardSubtitle || 'FULL-TIME TRAINING INDONESIA').toUpperCase();
  const verse = tr(form?.cardVerse || '');
  const verseRef = tr(form?.cardVerseRef || '');
  const footer = tr(form?.cardFooter || '');
  const coTitle = tr(form?.co?.title || 'Consecrated Ones');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const PW = 600; // lebar panel kuning
  const BLACK = '#111111';
  const INK = '#1E3487';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, 0, PW, CARD_H);
  // Garis tipis pemisah panel
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  ctx.fillRect(PW, 0, 4, CARD_H);

  // --- Panel kiri ---
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = BLACK;
  fitText(ctx, title, PW - 80, 84, 44);
  ctx.fillText(ellipsize(ctx, title, PW - 80), PW / 2, 128);
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText(ellipsize(ctx, `CARD NUMBER : ${item.cardNo || ''}`, PW - 60), PW / 2, 182);

  // Foto formal (3:4) atau inisial
  const pw = 228;
  const ph = 304;
  const px = (PW - pw) / 2;
  const py = 226;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 26);
  ctx.fill();
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.clip();
  let drawn = false;
  if (photo) {
    try {
      ctx.drawImage(await loadImage(photo), px, py, pw, ph);
      drawn = true;
    } catch {
      drawn = false;
    }
  }
  if (!drawn) {
    ctx.fillStyle = '#FBE3A0';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = BLACK;
    ctx.font = `900 110px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(item.name), PW / 2, py + ph / 2);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();

  // Ayat
  if (verse) {
    ctx.fillStyle = BLACK;
    ctx.font = `600 29px ${FONT}`;
    const lines = wrapLines(ctx, verse, PW - 90, 3);
    let y = 620;
    lines.forEach((ln) => {
      ctx.fillText(ln, PW / 2, y);
      y += 40;
    });
    if (verseRef) {
      ctx.font = `800 29px ${FONT}`;
      ctx.fillText(ellipsize(ctx, verseRef, PW - 90), PW / 2, y + 4);
    }
  }

  // Lencana Consecrated Ones
  if (item.joinCO) {
    ctx.font = `800 26px ${FONT}`;
    const label = ellipsize(ctx, `★ ${coTitle}`, PW - 120);
    const tw = ctx.measureText(label).width + 44;
    ctx.fillStyle = BLACK;
    roundRect(ctx, (PW - tw) / 2, 790, tw, 48, 24);
    ctx.fill();
    ctx.fillStyle = YELLOW;
    ctx.fillText(label, PW / 2, 823);
  }

  // --- Panel kanan ---
  const RX = PW + 70;
  const RMAX = CARD_W - 60;
  ctx.fillStyle = BLACK;
  fitText(ctx, subtitle, RMAX - RX, 50, 30);
  ctx.textAlign = 'center';
  ctx.fillText(ellipsize(ctx, subtitle, RMAX - RX), (RX + RMAX) / 2, 104);
  ctx.textAlign = 'left';

  const show = cardFieldsFor(item.education);
  const dash = '—';
  const rows = [
    [lab('efataId', 'Efata ID'), item.efataId],
    [lab('name', 'Nama Lengkap'), item.name],
    [lab('gender', 'Jenis Kelamin'), genderLabel(item.gender)],
    [lab('birthDate', 'Tanggal Lahir'), formatBirthDate(item.birthDate)],
    [lab('local', 'Lokalitas'), item.local],
    [lab('hall', 'Hall'), item.hall],
    [lab('wa', 'Nomor HP'), maskPhone(item.wa)],
    [lab('school', 'Universitas / Sekolah'), show.school ? item.school : dash],
    [lab('major', 'Jurusan'), show.major ? item.major : dash],
    [lab('semester', 'Semester / Kelas'), show.semester ? item.semester : dash],
    [lab('entryYear', 'Tahun Masuk Kuliah'), show.entryYear && item.entryYear ? String(item.entryYear) : dash]
  ];
  const y0 = 196;
  const step = 63;
  const labelFont = `800 33px ${FONT}`;
  const valueFont = `600 33px ${FONT}`;
  rows.forEach(([label, value], i) => {
    const y = y0 + i * step;
    ctx.font = labelFont;
    ctx.fillStyle = BLACK;
    const lt = `${label} :`;
    ctx.fillText(lt, RX, y);
    const vx = RX + ctx.measureText(lt).width + 18;
    ctx.font = valueFont;
    const v = String(value || '').trim();
    ctx.fillStyle = v && v !== dash ? INK : '#9aa3b5';
    ctx.fillText(ellipsize(ctx, v || dash, RMAX - vx), vx, y);
  });

  // Perkiraan masuk FTTI: JAN / JUN (yang dipilih dilingkari) + tahun
  const yI = y0 + rows.length * step;
  ctx.font = labelFont;
  ctx.fillStyle = BLACK;
  const lt = `${lab('trainingYear', 'Perkiraan Masuk FTTI')} :`;
  ctx.fillText(lt, RX, yI);
  let x = RX + ctx.measureText(lt).width + 40;
  const opts = [
    ['jan', 'JAN'],
    ['jun', 'JUN']
  ];
  opts.forEach(([id, text], i) => {
    ctx.font = labelFont;
    ctx.fillStyle = BLACK;
    const w = ctx.measureText(text).width;
    ctx.fillText(text, x, yI);
    if (item.intake === id) {
      ctx.strokeStyle = ORANGE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(x + w / 2, yI - 12, w / 2 + 18, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    x += w;
    if (i === 0) {
      ctx.fillText('/', x + 30, yI);
      x += ctx.measureText('/').width + 60;
    }
  });
  ctx.font = valueFont;
  ctx.fillStyle = INK;
  ctx.fillText(String(item.trainingYear || ''), x + 40, yI);

  if (footer) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a93a6';
    ctx.font = `italic 600 24px ${FONT}`;
    ctx.fillText(ellipsize(ctx, `SPPN 2026 · ${footer}`, RMAX - RX), RMAX, CARD_H - 34);
  }
  ctx.textAlign = 'center';
  return canvas;
}

export function canvasToBlob(canvas, type = 'image/png') {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(L('Gagal membuat gambar.', 'Failed to create the image.')))), type));
}

export function ecardFileName(item) {
  const slug = String(item.name || 'peserta')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `kartu-minat-ftti-${slug || 'peserta'}.png`;
}

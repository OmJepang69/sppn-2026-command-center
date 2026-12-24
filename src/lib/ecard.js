// E-Card "Kartu Minat Persembahan Pelatihan Sepenuh Waktu" — digambar di <canvas>
// sepenuhnya di perangkat (foto tidak pernah dikirim ke server).
// Tata letak & warna mengikuti Kartu Minat cetak FTTI (desain Canva panitia).
import { L, tr } from './i18n.js';

export const EDUCATION_LABELS = {
  smp: 'SMP',
  sma: 'SMA / SMK',
  kuliah: 'Mahasiswa',
  kerja: 'Bekerja',
  lainnya: 'Lainnya'
};

// Warna Kartu Minat cetak (Canva, versi navy)
const NAVY = '#001639';
const YELLOW = '#F7C74D';
const PAPER = '#F4F4F4';
const INK = '#2456C7'; // warna isian (seperti tinta pulpen)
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

// Font Poppins (OFL) untuk e-card — mirip font kartu Canva; jatuh balik ke font sistem bila gagal
let fontsReady = null;
export function loadEcardFonts() {
  if (!fontsReady) {
    fontsReady = (async () => {
      if (typeof FontFace === 'undefined' || typeof document === 'undefined' || !document.fonts) return false;
      await Promise.all(
        [400, 600, 700, 800].map(async (w) => {
          const f = new FontFace('PoppinsCard', `url(/ecard/poppins-${w}.woff2) format("woff2")`, { weight: String(w) });
          await f.load();
          document.fonts.add(f);
        })
      );
      return true;
    })().catch(() => false);
  }
  return fontsReady;
}

let mapImg = null;
function loadMap() {
  if (!mapImg) mapImg = loadImage('/ecard/peta-indonesia.png').catch(() => null);
  return mapImg;
}

// Lebar huruf disamakan dengan kartu Canva: ukuran dipilih agar `ref` selebar `width` piksel
function sizeFor(ctx, ref, width, weight, family) {
  ctx.font = `${weight} 100px ${family}`;
  return Math.round((100 * width) / Math.max(1, ctx.measureText(ref).width));
}

// Tata letak, warna & ukuran huruf mengikuti Kartu Minat cetak FTTI (Canva, versi navy).
// Ukuran kanvas 1750×1000 = kartu 336×192 pt × ±5,2.
export async function renderEcard(canvas, { item, photo, signature, form }) {
  const fontOk = await loadEcardFonts();
  const F = fontOk ? `"PoppinsCard", ${FONT}` : FONT;
  const lb = form?.labels || {};
  const lab = (k, fb) => tr(lb[k] || fb).toUpperCase();
  const title = tr(form?.cardTitle || 'KARTU MINAT').toUpperCase();
  const subtitle = tr(form?.cardSubtitle || 'FULL-TIME TRAINING INDONESIA').toUpperCase();
  const verse = tr(form?.cardVerse || '');
  const verseRef = tr(form?.cardVerseRef || '');
  const pledge = tr(form?.cardPledge || '').toUpperCase();
  const coTitle = tr(form?.co?.title || 'Consecrated Ones');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const PW = 600; // panel navy kiri
  const RX = 660; // awal isi panel kanan (jarak 60 px dari panel navy)
  const RMAX = CARD_W - 60;
  const setSpacing = (px) => {
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
  };

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, PW, CARD_H);

  // Peta Indonesia di kaki panel
  const map = await loadMap();
  if (map) {
    const mh = (PW * map.naturalHeight) / map.naturalWidth;
    ctx.drawImage(map, 0, CARD_H - mh, PW, mh);
  }

  // --- Panel kiri ---
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.min(84, sizeFor(ctx, title, 470, 700, F))}px ${F}`;
  ctx.fillText(ellipsize(ctx, title, PW - 60), PW / 2, 124);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, 134, PW, 5);

  // CARD NUMBER : <nomor bergaris bawah>
  const cnLabel = 'CARD NUMBER :  ';
  const cnNo = String(item.cardNo || '');
  ctx.font = `400 ${Math.min(36, sizeFor(ctx, cnLabel + cnNo, 470, 400, F))}px ${F}`;
  const wl = ctx.measureText(cnLabel).width;
  const wn = ctx.measureText(cnNo).width;
  const cx0 = PW / 2 - (wl + wn) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(cnLabel, cx0, 191);
  ctx.fillText(cnNo, cx0 + wl, 191);
  ctx.fillRect(cx0 + wl, 197, wn, 2.5);
  ctx.textAlign = 'center';

  // Foto formal + lencana CO: satu kelompok, dipusatkan di ruang antara nomor kartu dan ayat
  const PH_W = 228;
  const PH_H = 304;
  const FRAME = 8;
  const BADGE_H = 42;
  const GAP = 22;
  const spaceTop = 210; // di bawah garis nomor kartu
  const spaceBot = 735 - 34 * 3 - 10; // di atas baris pertama ayat
  let img = null;
  if (photo) img = await loadImage(photo).catch(() => null);
  const groupH = (img ? PH_H + FRAME * 2 : 0) + (img && item.joinCO ? GAP : 0) + (item.joinCO ? BADGE_H : 0);
  let gy = Math.round(spaceTop + (spaceBot - spaceTop - groupH) / 2);
  if (img) {
    const px = (PW - PH_W) / 2;
    const py = gy + FRAME;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, px - FRAME, py - FRAME, PH_W + FRAME * 2, PH_H + FRAME * 2, 20);
    ctx.fill();
    ctx.save();
    roundRect(ctx, px, py, PH_W, PH_H, 14);
    ctx.clip();
    ctx.drawImage(img, px, py, PH_W, PH_H);
    ctx.restore();
    gy += PH_H + FRAME * 2 + GAP;
  }
  if (item.joinCO) {
    ctx.font = `700 24px ${F}`;
    const label = ellipsize(ctx, `★ ${coTitle}`, PW - 140);
    const tw = ctx.measureText(label).width + 40;
    ctx.fillStyle = YELLOW;
    roundRect(ctx, (PW - tw) / 2, gy, tw, BADGE_H, BADGE_H / 2);
    ctx.fill();
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.fillText(label, PW / 2, gy + 29);
  }

  // Ayat (dipotong di koma seperti kartu) + rujukan kuning
  if (verse) {
    ctx.fillStyle = '#ffffff';
    const ci = verse.indexOf(', ');
    // ukuran dikalibrasi dari kartu Canva: baris pertama ±485 px
    const first = ci > 0 ? verse.slice(0, ci + 1) : verse;
    ctx.font = `700 ${Math.max(20, Math.min(28, sizeFor(ctx, first, 485, 700, F)))}px ${F}`;
    let lines =
      ci > 0 && ctx.measureText(verse.slice(0, ci + 1)).width <= 548 && ctx.measureText(verse.slice(ci + 2)).width <= 548
        ? [verse.slice(0, ci + 1), verse.slice(ci + 2)]
        : wrapLines(ctx, verse, 500, 3);
    // rujukan ayat berada 265 px dari kaki kartu (seperti Canva)
    let y = 735 - lines.length * 34;
    lines.forEach((ln) => {
      ctx.fillText(ln, PW / 2, y);
      y += 34;
    });
    if (verseRef) {
      ctx.fillStyle = YELLOW;
      ctx.fillText(ellipsize(ctx, verseRef, 500), PW / 2, y);
    }
  }

  // --- Panel kanan: satu ukuran label & satu ukuran isian, jarak baris sama ---
  ctx.fillStyle = NAVY;
  ctx.textAlign = 'right';
  ctx.font = `700 ${Math.min(48, sizeFor(ctx, subtitle, RMAX - RX - 40, 700, F))}px ${F}`;
  ctx.fillText(ellipsize(ctx, subtitle, RMAX - RX), RMAX, 104);
  ctx.textAlign = 'left';

  const rows = [
    [lab('efataId', 'Efata ID'), item.efataId],
    [lab('name', 'Nama Lengkap'), item.name],
    [lab('gender', 'Jenis Kelamin'), genderLabel(item.gender)],
    [lab('birthDate', 'Tanggal Lahir'), formatBirthDate(item.birthDate)],
    [lab('local', 'Lokalitas'), item.local],
    [lab('hall', 'Hall'), item.hall],
    [lab('trainingYear', 'Perkiraan Masuk FTTI'), item.intake ? `${item.intake.toUpperCase()} ${item.trainingYear}` : String(item.trainingYear || '')],
    [lab('pledgeDate', 'Tanggal Mempersembahkan Diri'), formatBirthDate(isoDate(item.pledgeAt || item.at))]
  ];
  // ukuran dipilih agar label terpanjang + isian contoh muat dalam satu baris
  const longest = rows.reduce((m, [l]) => (l.length > m.length ? l : m), '');
  let fs = 36;
  for (; fs > 22; fs--) {
    ctx.font = `700 ${fs}px ${F}`;
    const lw = ctx.measureText(`${longest} :`).width;
    ctx.font = `600 ${fs}px ${F}`;
    if (lw + 16 + ctx.measureText('30 September 2026').width <= RMAX - RX) break;
  }
  const ROW_Y0 = 196;
  const ROW_STEP = 62;
  rows.forEach(([label, value], i) => {
    const y = ROW_Y0 + i * ROW_STEP;
    ctx.font = `700 ${fs}px ${F}`;
    ctx.fillStyle = NAVY;
    const lt = `${label} :`;
    ctx.fillText(lt, RX, y);
    const v = String(value || '').trim();
    if (!v) return;
    const vx = RX + ctx.measureText(lt).width + 16;
    ctx.font = `600 ${fs}px ${F}`;
    ctx.fillStyle = INK;
    ctx.fillText(ellipsize(ctx, v, RMAX - vx), vx, y);
  });

  // Tanda tangan — rata kanan dengan tepi isi
  const SX = RMAX - 130; // pusat kotak tanda tangan
  ctx.textAlign = 'center';
  ctx.fillStyle = NAVY;
  ctx.font = `700 ${Math.round(fs * 0.72)}px ${F}`;
  ctx.fillText(lab('signature', 'Tanda Tangan'), SX, 724);
  if (signature) {
    try {
      const sig = await loadImage(signature);
      const k = Math.min(220 / sig.naturalWidth, 90 / sig.naturalHeight);
      const w = sig.naturalWidth * k;
      const h = sig.naturalHeight * k;
      ctx.drawImage(sig, SX - w / 2, 838 - h, w, h);
    } catch {
      /* tanda tangan rusak: lewati */
    }
  }
  ctx.font = `400 34px ${F}`;
  ctx.fillText('(', SX - 118, 846);
  ctx.fillText(')', SX + 118, 846);
  ctx.fillRect(SX - 104, 846, 208, 2.5);

  // Pernyataan — di tengah panel kanan
  if (pledge) {
    ctx.font = `700 ${Math.round(fs * 0.72)}px ${F}`;
    setSpacing(1.2);
    const lines = wrapLines(ctx, pledge, RMAX - RX, 2);
    let y = lines.length > 1 ? 916 : 934;
    lines.forEach((ln) => {
      ctx.fillText(ln, (RX + RMAX) / 2, y);
      y += Math.round(fs * 0.72 * 1.3);
    });
    setSpacing(0);
  }
  ctx.textAlign = 'center';
  return canvas;
}

const isoDate = (ms) => {
  const t = Number(ms);
  if (!Number.isFinite(t) || t <= 0) return '';
  // tanggal kalender Waktu Indonesia Barat
  return new Date(t + 7 * 3600_000).toISOString().slice(0, 10);
};

// ---------------- Tanda tangan (tetap di perangkat) ----------------
const SIGN_INK = [11, 31, 77];

// Potong ke batas goresan + perkecil → PNG transparan ringan
export function trimSignature(src, maxW = 640, maxH = 260) {
  const ctx = src.getContext('2d');
  const { width: W, height: H } = src;
  const d = ctx.getImageData(0, 0, W, H).data;
  let x0 = W;
  let y0 = H;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return '';
  const pad = 6;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(W - 1, x1 + pad);
  y1 = Math.min(H - 1, y1 + pad);
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const k = Math.min(1, maxW / w, maxH / h);
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(w * k));
  out.height = Math.max(1, Math.round(h * k));
  out.getContext('2d').drawImage(src, x0, y0, w, h, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

// Foto tanda tangan di kertas → latar terang dibuat transparan, goresan diberi warna tinta
export async function prepareSignatureUpload(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error(L('Pilih file gambar (JPG/PNG).', 'Choose an image file (JPG/PNG).'));
  if (file.size > 15 * 1024 * 1024) throw new Error(L('Ukuran gambar maksimal 15 MB.', 'Maximum image size is 15 MB.'));
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const k = Math.min(1, 1200 / img.naturalWidth, 800 / img.naturalHeight);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const id = ctx.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    // ambang dari kecerahan latar (rata-rata tepi gambar)
    let sum = 0;
    let n = 0;
    for (let x = 0; x < c.width; x += 4) {
      for (const y of [0, c.height - 1]) {
        const j = (y * c.width + x) * 4;
        sum += (d[j] + d[j + 1] + d[j + 2]) / 3;
        n++;
      }
    }
    const bg = n ? sum / n : 230;
    for (let j = 0; j < d.length; j += 4) {
      const lum = (d[j] + d[j + 1] + d[j + 2]) / 3;
      const a = d[j + 3] < 10 ? 0 : Math.max(0, Math.min(1, (bg - 35 - lum) / 90));
      d[j] = SIGN_INK[0];
      d[j + 1] = SIGN_INK[1];
      d[j + 2] = SIGN_INK[2];
      d[j + 3] = Math.round(a * 255);
    }
    ctx.putImageData(id, 0, 0);
    const out = trimSignature(c);
    if (!out) throw new Error(L('Tanda tangan tidak terbaca. Pakai kertas putih dan tinta gelap.', 'Signature not readable. Use white paper and dark ink.'));
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const SIGN_STROKE = `rgb(${SIGN_INK.join(',')})`;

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

// E-Card "Kartu Minat Persembahan Pelatihan Sepenuh Waktu" — digambar di <canvas>
// sepenuhnya di perangkat (foto tidak pernah dikirim ke server).
// Palet mengikuti handout SPPN 2026: navy, oranye, krem.
import { L, tr } from './i18n.js';

export const EDUCATION_LABELS = {
  smp: 'SMP',
  sma: 'SMA / SMK',
  kuliah: 'Mahasiswa',
  kerja: 'Bekerja',
  lainnya: 'Lainnya'
};

const NAVY = '#13235B';
const NAVY_2 = '#1E3487';
const ORANGE = '#E8692E';
const CREAM = '#F6EEDF';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const CARD_W = 1080;
export const CARD_H = 1350;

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

export async function renderEcard(canvas, { item, photo, form }) {
  const title = tr(form?.cardTitle || 'KARTU MINAT PERSEMBAHAN');
  const subtitle = tr(form?.cardSubtitle || 'Pelatihan Sepenuh Waktu Indonesia');
  const footer = tr(form?.cardFooter || 'Saksi-Saksi Kristus yang Setia');
  const coTitle = tr(form?.co?.title || 'Consecrated Ones');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const W = CARD_W;

  // Latar krem + pola lingkaran lembut
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, CARD_H);
  ctx.fillStyle = 'rgba(232,105,46,0.07)';
  ctx.beginPath();
  ctx.arc(W - 60, 980, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(40, 1180, 180, 0, Math.PI * 2);
  ctx.fill();

  // Kepala navy
  const headH = 360;
  const g = ctx.createLinearGradient(0, 0, W, headH);
  g.addColorStop(0, NAVY);
  g.addColorStop(1, NAVY_2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, headH);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(W - 120, 40, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, headH, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, headH - 10, W, 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ORANGE;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText('S P P N   2 0 2 6', W / 2, 78);
  ctx.fillStyle = '#ffffff';
  fitText(ctx, title, W - 120, 62, 34);
  ctx.fillText(ellipsize(ctx, title, W - 120), W / 2, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  fitText(ctx, subtitle, W - 160, 34, 24, 600);
  ctx.fillText(ellipsize(ctx, subtitle, W - 160), W / 2, 200);

  // Bingkai foto formal (3:4)
  const pw = 400;
  const ph = 533;
  const px = (W - pw) / 2;
  const py = 236;
  ctx.save();
  ctx.shadowColor = 'rgba(19,35,91,0.35)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, px - 14, py - 14, pw + 28, ph + 28, 40);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 28);
  ctx.clip();
  if (photo) {
    try {
      const img = await loadImage(photo);
      ctx.drawImage(img, px, py, pw, ph);
    } catch {
      photo = null;
    }
  }
  if (!photo) {
    const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
    pg.addColorStop(0, '#dfe5f5');
    pg.addColorStop(1, '#c4cdea');
    ctx.fillStyle = pg;
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = NAVY;
    ctx.font = `900 150px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(item.name), W / 2, py + ph / 2);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();

  // Nama & lokal
  ctx.fillStyle = NAVY;
  const nameText = String(item.name || '').toUpperCase();
  fitText(ctx, nameText, W - 120, 64, 34);
  ctx.fillText(ellipsize(ctx, nameText, W - 120), W / 2, 880);
  ctx.fillStyle = ORANGE;
  ctx.font = `800 38px ${FONT}`;
  const genderLbl = item.gender === 'saudari' ? L('Saudari', 'Sister') : L('Saudara', 'Brother');
  ctx.fillText(ellipsize(ctx, L(`${genderLbl} • Lokal ${item.local}`, `${genderLbl} • Local church: ${item.local}`), W - 120), W / 2, 938);

  // Kotak info
  const boxes = [
    [L('TAHUN MENDAFTAR', 'YEAR REGISTERED'), String(item.regYear)],
    [L('TAHUN MASUK PELATIHAN', 'TRAINING START YEAR'), String(item.trainingYear)],
    [L('JENJANG', 'LEVEL'), tr(item.educationLabel || EDUCATION_LABELS[item.education] || '-')]
  ];
  const bw = 304;
  const gap = 24;
  const bx0 = (W - (bw * 3 + gap * 2)) / 2;
  const by = 990;
  boxes.forEach(([label, value], i) => {
    const x = bx0 + i * (bw + gap);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x, by, bw, 150, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(19,35,91,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(19,35,91,0.6)';
    fitText(ctx, label, bw - 30, 22, 16, 800);
    ctx.fillText(label, x + bw / 2, by + 48);
    ctx.fillStyle = i === 1 ? ORANGE : NAVY;
    fitText(ctx, value, bw - 30, 58, 30, 900);
    ctx.fillText(value, x + bw / 2, by + 115);
  });

  // Lencana Consecrated Ones
  if (item.joinCO) {
    ctx.font = `800 30px ${FONT}`;
    const label = ellipsize(ctx, L(`★ Calon Anggota ${coTitle}`, `★ Prospective member of ${coTitle}`), W - 180);
    const tw = ctx.measureText(label).width + 56;
    ctx.fillStyle = ORANGE;
    roundRect(ctx, (W - tw) / 2, 1162, tw, 54, 27);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, W / 2, 1200);
  }

  // Kaki navy
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, CARD_H - 104, W, 104);
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, CARD_H - 104, W, 8);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 32px ui-monospace, Menlo, Consolas, monospace`;
  ctx.fillText(item.cardNo || '', 56, CARD_H - 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `italic 600 28px ${FONT}`;
  ctx.fillText(ellipsize(ctx, footer, W - 460), W - 56, CARD_H - 42);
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

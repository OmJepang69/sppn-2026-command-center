// ============================================================================
// Pembagian Bus Rombongan Jakarta — dibaca dari Google Spreadsheet panitia.
// DIPAKAI BERSAMA oleh server (/api/bus) & uji. Kolom nomor telepon TIDAK PERNAH dibaca:
// yang dikembalikan hanya nama, hall/lokal, dan bus.
// ============================================================================

export const DEFAULT_BUS_SHEETS = {
  peserta: 'https://docs.google.com/spreadsheets/d/18SiQhUwv2Ysc3VK-EKJ0IcIqHNilgZNJSvQn1T26vXk/edit#gid=2122692023',
  rekap: 'https://docs.google.com/spreadsheets/d/18SiQhUwv2Ysc3VK-EKJ0IcIqHNilgZNJSvQn1T26vXk/edit#gid=303070862'
};

// Hanya tautan docs.google.com/spreadsheets yang diterima → URL ekspor CSV dibangun ulang
// dari ID & gid saja (mencegah server diarahkan ke host lain / SSRF).
export function sheetCsvUrl(url) {
  const s = String(url || '');
  if (!/^https:\/\/docs\.google\.com\/spreadsheets\/d\//.test(s)) return null;
  const id = s.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]{20,80})/)?.[1];
  if (!id) return null;
  const gid = s.match(/[#?&]gid=(\d{1,12})/)?.[1] || '0';
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

// Parser CSV (RFC 4180: kutip ganda, koma & baris baru di dalam kutip)
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const t = String(text || '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const clean = (v, max = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const normName = (v) =>
  String(v || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const busLabel = (v) => {
  const m = clean(v, 30).match(/^bus\s*([a-z0-9]{1,3})$/i);
  return m ? `Bus ${m[1].toUpperCase()}` : '';
};
export const hallLabel = (v) => {
  const h = clean(v, 40);
  return /^\d{1,3}$/.test(h) ? `Hall ${h}` : h;
};

// Tab "Peserta Transportasi Bus": cari baris judul (Nama … BUS), ambil kolom nama/hall/bus saja
export function parsePesertaSheet(rows) {
  const hi = rows.findIndex((r) => r.some((c) => /^nama/i.test(clean(c))) && r.some((c) => /^bus$/i.test(clean(c))));
  if (hi < 0) return [];
  const h = rows[hi].map((c) => clean(c));
  const iName = h.findIndex((c) => /^nama/i.test(c));
  const iBus = h.findIndex((c) => /^bus$/i.test(c));
  const iHall = h.findIndex((c) => /^(hall|lokal|asal)/i.test(c));
  const out = [];
  for (const r of rows.slice(hi + 1)) {
    const name = clean(r[iName], 80);
    const bus = busLabel(r[iBus]);
    if (name.length < 2 || !bus) continue;
    out.push({ name, hall: iHall >= 0 ? hallLabel(r[iHall]) : '', bus, key: normName(name) });
  }
  return out;
}

// Tab "Rekap Transportasi Bus": tabel Bus | Titik Kumpul | Terisi | Sisa | Rincian | PIC | Keterangan
export function parseRekapSheet(rows) {
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i].map((c) => clean(c));
    const iBus = r.findIndex((c) => /^bus$/i.test(c));
    const iPoint = r.findIndex((c) => /titik\s*kumpul/i.test(c));
    if (iBus < 0 || iPoint < 0) continue;
    const col = (re) => r.findIndex((c) => re.test(c));
    const iDetail = col(/^rincian/i);
    const iPic = col(/^pic/i);
    const iNote = col(/^ket/i);
    const iFilled = col(/^terisi/i);
    const out = [];
    for (const row of rows.slice(i + 1)) {
      const bus = busLabel(row[iBus]);
      if (!bus) {
        if (out.length) break;
        continue;
      }
      out.push({
        bus,
        point: clean(row[iPoint], 60),
        filled: iFilled >= 0 ? Number.parseInt(row[iFilled], 10) || 0 : 0,
        detail: iDetail >= 0 ? clean(row[iDetail], 300) : '',
        pic: iPic >= 0 ? clean(row[iPic], 120) : '',
        note: iNote >= 0 ? clean(row[iNote], 200) : ''
      });
    }
    return out;
  }
  return [];
}

// Pencarian nama: setiap kata yang diketik harus menjadi awal salah satu kata di nama
export function searchPeserta(list, query, limit = 6) {
  const q = normName(query);
  const tokens = q.split(' ').filter(Boolean);
  if (q.replace(/ /g, '').length < 3 || !tokens.length) return [];
  const scored = [];
  for (const p of list) {
    const words = p.key.split(' ');
    if (!tokens.every((t) => words.some((w) => w.startsWith(t)))) continue;
    const score = (p.key === q ? 0 : p.key.startsWith(q) ? 1 : 2) + words.length / 100;
    scored.push([score, p]);
  }
  return scored
    .sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
    .slice(0, limit)
    .map(([, p]) => ({ name: p.name, hall: p.hall, bus: p.bus }));
}

// Ekspor jadwal ke kalender HP: berkas .ics (iPhone/Apple Calendar, Samsung Calendar, Outlook,
// impor Google Calendar di komputer) dan tautan "Tambah ke Google Calendar" per agenda.
import { agendaWindow } from './audience.js';
import { L, tr } from './i18n.js';

const pad = (n) => String(n).padStart(2, '0');

// 20261224T030000Z (UTC)
export function icsUtc(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

// Tanggal lokal WIB (untuk acara seharian): 20261224
function icsDateWib(ms) {
  const d = new Date(ms + 7 * 3600_000);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
}

export function icsEscape(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
}

// Lipat baris > 75 oktet (RFC 5545), aman untuk karakter UTF-8 multi-byte
export function icsFold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length ? 74 : 75; // baris lanjutan diawali 1 spasi
    if (bytes + b > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.map((l, i) => (i ? ` ${l}` : l)).join('\r\n');
}

const hasClock = (item) => /\d{1,2}[.:]\d{2}/.test(String(item?.time || ''));
const isBus = (item) => item?.busOnly || item?.category === 'transport' || /\bbus\b/i.test(item?.title || '');

export function eventTimes(item, days) {
  const w = agendaWindow(item, days);
  if (!w.start) return null;
  if (!hasClock(item)) return { allDay: true, start: w.start };
  return { allDay: false, start: w.start, end: Math.max(w.end || 0, w.start + 15 * 60_000) };
}

function plainDetail(item) {
  return String(tr(item.detail) || '')
    .replace(/\*\*|__/g, '')
    .trim();
}

export function eventLocation(item, location) {
  if (item.busOnly && item.busLeg === 'depart') return L('Titik kumpul bus rombongan Jakarta (lihat menu Bus Saya)', 'Jakarta group bus meeting point (see the My Bus menu)');
  return [location?.name, location?.address].filter(Boolean).join(', ');
}

// reminderMin: 0 = tanpa pengingat; agenda bus mendapat pengingat lebih awal (min. 60 menit)
export function buildIcs(items, { days = [], location = null, calName = 'SPPN 2026', reminderMin = 15, appUrl = '' } = {}) {
  const now = icsUtc(Date.now());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SPPN 2026//Command Center//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calName)}`,
    'X-WR-TIMEZONE:Asia/Jakarta'
  ];
  let count = 0;
  for (const item of items) {
    const t = eventTimes(item, days);
    if (!t) continue;
    count += 1;
    const desc = [plainDetail(item), appUrl ? L(`Jadwal lengkap: ${appUrl}`, `Full schedule: ${appUrl}`) : ''].filter(Boolean).join('\n\n');
    lines.push('BEGIN:VEVENT', `UID:${String(item.id).replace(/[^A-Za-z0-9_-]/g, '')}@sppn2026`, `DTSTAMP:${now}`);
    if (t.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${icsDateWib(t.start)}`, `DTEND;VALUE=DATE:${icsDateWib(t.start + 24 * 3600_000)}`);
    } else {
      lines.push(`DTSTART:${icsUtc(t.start)}`, `DTEND:${icsUtc(t.end)}`);
    }
    lines.push(`SUMMARY:${icsEscape(`${tr(item.title)} — SPPN 2026`)}`);
    if (desc) lines.push(`DESCRIPTION:${icsEscape(desc)}`);
    const loc = eventLocation(item, location);
    if (loc) lines.push(`LOCATION:${icsEscape(loc)}`);
    const mins = reminderMin > 0 ? (isBus(item) ? Math.max(60, reminderMin) : reminderMin) : 0;
    if (mins && !t.allDay) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(tr(item.title))}`, `TRIGGER:-PT${mins}M`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return { ics: lines.map(icsFold).join('\r\n') + '\r\n', count };
}

// Tautan template Google Calendar (pengingat mengikuti pengaturan bawaan Google Calendar pengguna)
export function googleCalendarUrl(item, { days = [], location = null, appUrl = '' } = {}) {
  const t = eventTimes(item, days);
  if (!t) return '';
  const dates = t.allDay ? `${icsDateWib(t.start)}/${icsDateWib(t.start + 24 * 3600_000)}` : `${icsUtc(t.start)}/${icsUtc(t.end)}`;
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${tr(item.title)} — SPPN 2026`,
    dates,
    details: [plainDetail(item), appUrl ? L(`Jadwal lengkap: ${appUrl}`, `Full schedule: ${appUrl}`) : ''].filter(Boolean).join('\n\n'),
    location: eventLocation(item, location),
    ctz: 'Asia/Jakarta'
  });
  return `https://calendar.google.com/calendar/render?${p.toString().replace(/%2F/g, "/")}`;
}

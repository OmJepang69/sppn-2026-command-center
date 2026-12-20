// Penyaringan konten per peran. Peserta umum hanya menerima konten untuk "semua"
// atau versi khusus peserta; konten internal tim & data pribadi tim tidak ditampilkan.
import { PESERTA_COUNTDOWNS } from '../data/defaults.js';

export const isTeamRole = (roleId) => Boolean(roleId) && roleId !== 'peserta' && roleId !== 'bus';

// Jadwal: tim melihat 'all' + 'team'; peserta melihat 'all' + 'peserta'
export function scheduleFor(list, view) {
  return list.filter((s) => (view === 'peserta' ? s.audience !== 'team' : s.audience !== 'peserta'));
}

// Pilihan peserta terkait bus rombongan Jakarta. legs = perjalanan yang memakai bus panitia.
export const BUS_GROUPS = {
  jakarta: { label: 'Pergi & pulang dengan bus', short: 'Pergi & pulang', legs: ['depart', 'return'] },
  depart: { label: 'Hanya berangkat dengan bus', short: 'Hanya berangkat', legs: ['depart'] },
  return: { label: 'Hanya pulang dengan bus', short: 'Hanya pulang', legs: ['return'] },
  other: { label: 'Tidak ikut bus rombongan', short: 'Tidak ikut bus', legs: [] }
};
export const ridesBus = (g) => Boolean(BUS_GROUPS[g]?.legs.length);
export const busLegs = (g) => BUS_GROUPS[g]?.legs || ['depart', 'return'];

// Item bertanda busOnly hanya tampil bila perjalanannya (busLeg) dipakai peserta.
// busLeg 'both' = berlaku untuk berangkat & pulang. Belum memilih (busGroup '') = tampil semua.
export function busItemVisible(item, busGroup) {
  if (!item?.busOnly || !busGroup) return true;
  const legs = busLegs(busGroup);
  if (!legs.length) return false;
  return !item.busLeg || item.busLeg === 'both' || legs.includes(item.busLeg);
}

export function filterForPeserta(shared, { busGroup = '' } = {}) {
  const keepBus = (x) => busItemVisible(x, busGroup);
  const schedule = scheduleFor(shared.schedule, 'peserta').filter(keepBus);
  const usedDays = new Set(schedule.map((s) => s.day));
  const countdowns = shared.event.countdowns.filter((c) => c.audience !== 'team' && keepBus(c));
  const packing = shared.packing.filter((p) => p.audience !== 'team');
  const usedCats = new Set(packing.map((p) => p.cat));
  return {
    ...shared,
    event: {
      ...shared.event,
      days: shared.event.days.filter((d) => usedDays.has(d.id)),
      countdowns: countdowns.length ? countdowns : PESERTA_COUNTDOWNS.filter(keepBus)
    },
    schedule,
    packing,
    packingCats: shared.packingCats.filter((c) => usedCats.has(c)),
    transport: { ...shared.transport, kloters: shared.transport.kloters.filter((k) => k.audience !== 'team' && keepBus(k)) },
    customMenus: shared.customMenus.filter((m) => m.visibleTo !== 'team'),
    prayer: { ...shared.prayer, days: shared.prayer.days.filter((d) => d.audience !== 'team'), topics: shared.prayer.topics.filter((t) => t.audience !== 'team') },
    // data internal tim tidak ditampilkan ke peserta
    activity: [],
    presence: {},
    shepherdingLogs: []
  };
}

// Waktu mulai agenda (WIB) dari kolom hari & jam, mis. day '25' + '08.30–10.00'
const DAY_DATE = { pra: '2026-12-22', 24: '2026-12-24', 25: '2026-12-25', 26: '2026-12-26' };
export function agendaWindow(item, days = []) {
  const dayIdx = days.findIndex((d) => d.id === item.day);
  const iso = DAY_DATE[item.day] || (/^\d{1,2}$/.test(item.day) ? `2026-12-${String(item.day).padStart(2, '0')}` : null);
  if (!iso) return { start: null, end: null, order: dayIdx };
  const times = String(item.time).match(/(\d{1,2})[.:](\d{2})/g) || [];
  const toMs = (t) => {
    const [h, m] = t.split(/[.:]/).map(Number);
    return Date.parse(`${iso}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00+07:00`);
  };
  const start = times[0] ? toMs(times[0]) : Date.parse(`${iso}T00:00:00+07:00`);
  const end = times[1] ? toMs(times[1]) : start + 60 * 60_000;
  return { start, end, order: dayIdx };
}

// Agenda yang sedang/akan berlangsung berdasarkan jam saat ini
export function nextAgendaByTime(schedule, days, now = Date.now()) {
  let firstFuture = null;
  for (const item of schedule) {
    const w = agendaWindow(item, days);
    if (!w.start) continue;
    if (now >= w.start && now < w.end) return { item, live: true };
    if (w.start > now && (!firstFuture || w.start < firstFuture.start)) firstFuture = { item, start: w.start };
  }
  return firstFuture ? { item: firstFuture.item, live: false } : null;
}

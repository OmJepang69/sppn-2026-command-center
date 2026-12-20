// Mengubah dokumen database mentah (dibungkus {v, at, by}) menjadi state aplikasi yang
// bersih & aman dipakai UI. Firebase menghapus array/objek kosong dan dapat mengubah
// array menjadi objek, jadi setiap bagian dinormalisasi secara defensif.

import { DEFAULT_SHARED, DEFAULT_EVENT, DEFAULT_TRANSPORT, DEFAULT_LOCATION, DEFAULT_DAYS } from '../data/defaults.js';
import { isSafeUrl } from '../../shared/permissions.js';
import { toArray, str } from './utils.js';
import { normPrayer, normInterestForm } from '../../shared/forms.js';

// ---------- Operasi path pada objek bersarang (immutable) ----------

export function getIn(obj, parts) {
  let cur = obj;
  for (const p of parts) {
    if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return cur;
}

export function setIn(obj, parts, value) {
  if (!parts.length) return value;
  const [head, ...rest] = parts;
  const base = obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
  const next = { ...base };
  const child = setIn(base[head], rest, value);
  if (child === null || child === undefined) delete next[head];
  else next[head] = child;
  return next;
}

export const splitPath = (path) => String(path || '').split('/').filter(Boolean);

// ---------- Pembungkus nilai bagian ----------

function unwrap(wrapped, fallback, type) {
  if (wrapped && typeof wrapped === 'object' && 'at' in wrapped) {
    if (wrapped.v === undefined || wrapped.v === null) return type === 'array' ? [] : {};
    return wrapped.v;
  }
  return fallback;
}

const safeUrl = (u) => (isSafeUrl(u) ? u.trim() : '');

// 'all' | 'team' | 'peserta' — data lama tanpa field memakai tebakan aman (fallback)
function normAudience(v, fallback = 'all', allowPeserta = false) {
  if (v === 'all' || v === 'team') return v;
  if (allowPeserta && v === 'peserta') return v;
  return fallback;
}

// Perjalanan bus: 'depart' (berangkat) | 'return' (pulang) | 'both' (keduanya). Data lama tanpa nilai ditebak dari hari.
const normLeg = (v, fallback = 'both') => (v === 'depart' || v === 'return' || v === 'both' ? v : fallback);

// ---------- Normalisasi per bagian ----------

function normEvent(v) {
  const e = v && typeof v === 'object' ? v : {};
  const days = toArray(e.days).map((d, i) => ({ id: str(d.id, `d${i}`), label: str(d.label), sub: str(d.sub) }));
  const countdowns = toArray(e.countdowns).map((c, i) => ({
    id: str(c.id, `cd${i}`),
    label: str(c.label),
    date: str(c.date),
    info: str(c.info),
    audience: normAudience(c.audience, c.id === 'kloter1' || c.id === 'kloter2' || /ftti|kloter|hall 3/i.test(str(c.label)) ? 'team' : 'all'),
    // data lama tanpa penanda: countdown 'bus' = kumpul bus rombongan Jakarta
    busOnly: c.busOnly === undefined ? c.id === 'bus' : c.busOnly === true,
    busLeg: normLeg(c.busLeg, c.id === 'bus' ? 'depart' : 'both')
  }));
  const teams = toArray(e.sportHallTeams).map((t) => str(t)).filter(Boolean);
  return {
    ...DEFAULT_EVENT,
    appName: str(e.appName, DEFAULT_EVENT.appName) || DEFAULT_EVENT.appName,
    title: str(e.title, DEFAULT_EVENT.title),
    subtitle: str(e.subtitle, DEFAULT_EVENT.subtitle),
    theme: str(e.theme, DEFAULT_EVENT.theme),
    heartNote: str(e.heartNote, DEFAULT_EVENT.heartNote),
    banner: {
      enabled: Boolean(e.banner?.enabled),
      text: str(e.banner?.text),
      tone: str(e.banner?.tone, 'info')
    },
    countdowns: countdowns.length ? countdowns : DEFAULT_EVENT.countdowns,
    days: days.length ? days : DEFAULT_DAYS,
    sportHallTeams: teams.length ? teams : DEFAULT_EVENT.sportHallTeams
  };
}

const normTasks = (list) =>
  toArray(list).map((t, i) => ({ id: str(t.id, `t${i}`), text: str(t.text), done: Boolean(t.done) }));

function normMinistry(m, def) {
  const src = m && typeof m === 'object' ? m : {};
  const pick = (key, fallback, type) => unwrap(src[key], fallback, type);
  const coordinator = pick('coordinator', def.coordinator, 'object');
  const musicChoir = pick('musicChoir', def.musicChoir, 'object');
  const gt = pick('gt', def.gt, 'object');
  const camera = pick('camera', def.camera, 'object');
  return {
    coordinator: { pic: str(coordinator.pic), tasks: normTasks(coordinator.tasks) },
    musicChoir: {
      pics: str(musicChoir.pics),
      coordination: str(musicChoir.coordination),
      songs: toArray(musicChoir.songs).map((s, i) => ({
        id: str(s.id, `ms${i}`),
        hymnId: str(s.hymnId),
        title: str(s.title),
        detail: str(s.detail),
        status: ['belum', 'proses', 'hafal'].includes(s.status) ? s.status : 'belum'
      })),
      tasks: normTasks(musicChoir.tasks)
    },
    gt: {
      leader: str(gt.leader),
      coordination: str(gt.coordination),
      members: toArray(gt.members).map((x, i) => ({ id: str(x.id, `gt${i}`), name: str(x.name), ready: Boolean(x.ready) }))
    },
    fttCorner: toArray(pick('fttCorner', def.fttCorner, 'array')).map((c, i) => ({
      id: str(c.id, `fc${i}`),
      item: str(c.item),
      status: ['belum', 'draft', 'review', 'ready'].includes(c.status) ? c.status : 'belum',
      note: str(c.note)
    })),
    cornerRoster: toArray(pick('cornerRoster', def.cornerRoster, 'array')).map((r, i) => ({
      id: str(r.id, `r${i}`),
      slot: str(r.slot),
      pic: str(r.pic)
    })),
    camera: { pics: str(camera.pics), tasks: normTasks(camera.tasks) },
    testimonies: toArray(pick('testimonies', def.testimonies, 'array')).map((t, i) => ({
      id: str(t.id, `ts${i}`),
      gender: str(t.gender),
      name: str(t.name),
      topic: str(t.topic),
      status: t.status === 'ready' ? 'ready' : 'draft'
    }))
  };
}

function normHymns(list) {
  return toArray(list).map((h, i) => {
    const slides = toArray(h.slides).map((s, j) => ({
      label: str(s.label, `Slide ${j + 1}`),
      highlight: Boolean(s.highlight),
      text: str(s.text)
    }));
    return {
      id: str(h.id, `h${i}`),
      code: str(h.code, 'KIDUNG'),
      title: str(h.title, 'Tanpa Judul'),
      keySig: str(h.keySig, '-'),
      category: str(h.category, 'Tambahan'),
      note: str(h.note),
      slides: slides.length ? slides : [{ label: 'Bait 1', highlight: false, text: '(Belum ada lirik)' }]
    };
  });
}

function normCustomMenus(list) {
  return toArray(list).map((m, i) => ({
    id: str(m.id, `menu${i}`),
    name: str(m.name, 'Menu Baru'),
    icon: str(m.icon, 'LayoutGrid'),
    color: str(m.color, 'indigo'),
    description: str(m.description),
    editRoles: toArray(m.editRoles).map((r) => str(r)),
    visibleTo: m.visibleTo === 'team' ? 'team' : 'all',
    blocks: toArray(m.blocks).map((b, j) => ({
      id: str(b.id, `b${j}`),
      type: ['checklist', 'info', 'links'].includes(b.type) ? b.type : 'info',
      title: str(b.title),
      body: str(b.body),
      tone: str(b.tone, 'info'),
      scope: b.scope === 'team' ? 'team' : 'personal',
      items: toArray(b.items).map((it, k) => ({
        id: str(it.id, `i${k}`),
        text: str(it.text),
        label: str(it.label),
        url: safeUrl(it.url),
        style: str(it.style, 'primary')
      }))
    }))
  }));
}

// Terjemahan English dari Koordinator: { [kunci]: { s: teks Indonesia, e: English } }
function normTranslations(v) {
  const out = {};
  if (!v || typeof v !== 'object') return out;
  for (const [k, t] of Object.entries(v)) {
    if (!t || typeof t !== 'object') continue;
    const s = str(t.s);
    const e = str(t.e);
    if (s && e) out[k] = { s, e };
  }
  return out;
}

export function normalizeShared(doc) {
  const d = doc && typeof doc === 'object' ? doc : {};
  const transport = unwrap(d.transport, DEFAULT_TRANSPORT, 'object');
  const location = unwrap(d.location, DEFAULT_LOCATION, 'object');
  const cats = toArray(unwrap(d.packingCats, DEFAULT_SHARED.packingCats, 'array')).map((c) => str(c)).filter(Boolean);

  return {
    event: normEvent(unwrap(d.event, DEFAULT_EVENT, 'object')),
    schedule: toArray(unwrap(d.schedule, DEFAULT_SHARED.schedule, 'array')).map((s, i) => ({
      id: str(s.id, `s${i}`),
      day: str(s.day, 'pra'),
      time: str(s.time),
      title: str(s.title),
      category: str(s.category, 'general'),
      detail: str(s.detail),
      linkedBerita: Number(s.linkedBerita) || null,
      linkedHymns: toArray(s.linkedHymns).map((x) => str(x)),
      audience: normAudience(s.audience, str(s.day) === 'pra' ? 'team' : 'all', true),
      busOnly: s.busOnly === true,
      busLeg: normLeg(s.busLeg, s.busOnly === true && str(s.day) === '26' ? 'return' : s.busOnly === true && str(s.day) === '24' ? 'depart' : 'both')
    })),
    packing: toArray(unwrap(d.packing, DEFAULT_SHARED.packing, 'array')).map((p, i) => ({
      id: str(p.id, `p${i}`),
      cat: str(p.cat, 'Pribadi'),
      name: str(p.name),
      required: Boolean(p.required),
      audience: normAudience(p.audience, /ftti|tim pelayanan/i.test(str(p.cat)) ? 'team' : 'all')
    })),
    packingCats: cats.length ? cats : DEFAULT_SHARED.packingCats,
    prohibited: toArray(unwrap(d.prohibited, DEFAULT_SHARED.prohibited, 'array')).map((p, i) => ({
      id: str(p.id, `ban${i}`),
      name: str(p.name),
      desc: str(p.desc)
    })),
    transport: {
      busLink: safeUrl(transport.busLink),
      busLinkLabel: str(transport.busLinkLabel),
      busSheetPeserta: safeUrl(transport.busSheetPeserta),
      busSheetRekap: safeUrl(transport.busSheetRekap),
      note: str(transport.note),
      kloters: toArray(transport.kloters).map((k, i) => ({
        id: str(k.id, `k${i}`),
        title: str(k.title),
        tone: str(k.tone, 'sky'),
        audience: normAudience(k.audience, /ftti|kloter/i.test(str(k.title)) ? 'team' : 'all'),
        busOnly: k.busOnly === true,
        busLeg: normLeg(k.busLeg, 'both'),
        lines: toArray(k.lines).map((l) => str(l))
      }))
    },
    location: {
      name: str(location.name),
      address: str(location.address),
      mapsUrl: safeUrl(location.mapsUrl)
    },
    contacts: toArray(unwrap(d.contacts, DEFAULT_SHARED.contacts, 'array')).map((c, i) => ({
      id: str(c.id, `ct${i}`),
      name: str(c.name),
      phone: str(c.phone),
      wa: str(c.wa).replace(/\D/g, ''),
      role: str(c.role)
    })),
    rules: toArray(unwrap(d.rules, DEFAULT_SHARED.rules, 'array')).map((r, i) => ({
      id: str(r.id, `R${i}`),
      title: str(r.title),
      items: toArray(r.items).map((x) => str(x))
    })),
    customMenus: normCustomMenus(unwrap(d.customMenus, [], 'array')),
    ministry: normMinistry(d.ministry, DEFAULT_SHARED.ministry),
    hymnsPpt: normHymns(unwrap(d.hymnsPpt, DEFAULT_SHARED.hymnsPpt, 'array')),
    prayer: normPrayer(unwrap(d.prayer, undefined, 'object')),
    interestForm: normInterestForm(unwrap(d.interestForm, undefined, 'object')),
    translations: normTranslations(unwrap(d.translations, {}, 'object')),
    customState: d.customState && typeof d.customState === 'object' ? d.customState : {},
    shepherdingLogs: Object.values(d.shepherdingLogs || {})
      .filter((l) => l && l.id)
      .sort((a, b) => (b.at || 0) - (a.at || 0)),
    activity: Object.values(d.activity || {})
      .filter((a) => a && a.id)
      .sort((a, b) => (b.at || 0) - (a.at || 0)),
    presence: d.presence && typeof d.presence === 'object' ? d.presence : {},
    updatedAt: Number(d.meta?.updatedAt) || 0
  };
}

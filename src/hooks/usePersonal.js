// Data PRIBADI per perangkat (profil, centang packing, catatan, doa, status jadwal).
// Tidak pernah dikirim ke server. Otomatis memigrasi data dari Versi 2.
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_PERSONAL } from '../data/defaults.js';
import { readLocal, writeLocal } from '../lib/utils.js';

const LS_PERSONAL = 'sppn_v3_personal';
const LS_V2 = 'sppn_2026_planner_v2_data';

function migrateFromV2() {
  const v2 = readLocal(LS_V2, null);
  if (!v2 || typeof v2 !== 'object') return null;
  const scheduleStatus = {};
  const scheduleNotes = {};
  (Array.isArray(v2.schedule) ? v2.schedule : []).forEach((s) => {
    if (s?.id && s.status && s.status !== 'todo') scheduleStatus[s.id] = s.status;
    if (s?.id && s.note) scheduleNotes[s.id] = String(s.note);
  });
  const packed = {};
  const personalPacking = [];
  (Array.isArray(v2.packing) ? v2.packing : []).forEach((p) => {
    if (!p?.id) return;
    if (p.packed) packed[p.id] = true;
    if (p.custom) personalPacking.push({ id: p.id, cat: p.cat || 'Pribadi', name: String(p.name || '') });
  });
  return {
    ...DEFAULT_PERSONAL,
    darkMode: Boolean(v2.darkMode),
    profile: {
      ...DEFAULT_PERSONAL.profile,
      name: v2.profile?.name && v2.profile.name !== 'Pelayan FTTI / Peserta SPPN' ? String(v2.profile.name) : '',
      countdownId: v2.profile?.kloter === 'kloter2' ? 'kloter2' : 'kloter1',
      sportHallTeam: v2.profile?.sportHallTeam || 'Tim 1',
      roomNumber: v2.profile?.roomNumber || '',
      busNumber: v2.profile?.busNumber || ''
    },
    prayerDays: Array.isArray(v2.prayerDays) ? v2.prayerDays : DEFAULT_PERSONAL.prayerDays,
    customPrayers: Array.isArray(v2.customPrayers) ? v2.customPrayers : [],
    scheduleStatus,
    scheduleNotes,
    packed,
    personalPacking,
    prohibitedVerified: Boolean(v2.prohibitedVerified),
    beritaNotes: v2.beritaNotes && typeof v2.beritaNotes === 'object' ? v2.beritaNotes : {},
    beritaChecked: v2.beritaChecked && typeof v2.beritaChecked === 'object' ? v2.beritaChecked : {},
    roomCare: {
      day24: { ...DEFAULT_PERSONAL.roomCare.day24, ...(v2.roomCare?.day24 || {}) },
      day25: { ...DEFAULT_PERSONAL.roomCare.day25, ...(v2.roomCare?.day25 || {}) }
    }
  };
}

function load() {
  const saved = readLocal(LS_PERSONAL, null);
  const base = saved || migrateFromV2() || DEFAULT_PERSONAL;
  return {
    ...DEFAULT_PERSONAL,
    ...base,
    profile: { ...DEFAULT_PERSONAL.profile, ...(base.profile || {}) },
    roomCare: {
      day24: { ...DEFAULT_PERSONAL.roomCare.day24, ...(base.roomCare?.day24 || {}) },
      day25: { ...DEFAULT_PERSONAL.roomCare.day25, ...(base.roomCare?.day25 || {}) }
    }
  };
}

export function usePersonal() {
  const [personal, setPersonal] = useState(load);
  const timer = useRef(null);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => writeLocal(LS_PERSONAL, personal), 250);
    return () => clearTimeout(timer.current);
  }, [personal]);

  useEffect(() => {
    const flush = () => writeLocal(LS_PERSONAL, personal);
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [personal]);

  // update(fn) atau update('a.b', value)
  const update = useCallback((pathOrFn, value) => {
    if (typeof pathOrFn === 'function') {
      setPersonal((p) => pathOrFn(p));
      return;
    }
    const parts = String(pathOrFn).split('.');
    setPersonal((p) => {
      const next = { ...p };
      let cur = next;
      for (let i = 0; i < parts.length - 1; i++) {
        cur[parts[i]] = { ...(cur[parts[i]] || {}) };
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = typeof value === 'function' ? value(cur[parts[parts.length - 1]]) : value;
      return next;
    });
  }, []);

  const replace = useCallback((obj) => setPersonal({ ...DEFAULT_PERSONAL, ...obj }), []);

  return { personal, update, replace };
}

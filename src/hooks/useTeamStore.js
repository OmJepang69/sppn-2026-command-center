// ============================================================================
// MESIN DATA TIM (Real-Time)
// Mode "secure" (Vercel + Firebase):
//   - BACA  : langsung dari Firebase via Server-Sent Events (live < 1 detik).
//   - TULIS : lewat /api/write (server cek PIN/peran, validasi, lalu tulis).
//   - Perubahan offline diantrikan di perangkat & dikirim otomatis saat online.
// Mode "local" (tanpa server, mis. `npm run dev`):
//   - Data tersimpan di perangkat & sinkron antar-tab via BroadcastChannel.
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { normalizeShared, setIn, splitPath } from '../lib/normalize.js';
import { readLocal, writeLocal, removeLocal, uid } from '../lib/utils.js';
import { canEditSection, canEditCustomMenuState, memberKeyOf, isLimitedRole, normWa, isValidWa, ROLE_IDS, SECTION_KEYS } from '../../shared/permissions.js';
import { validateInterest } from '../../shared/forms.js';
import { DEFAULT_SHARED } from '../data/defaults.js';
import { L, getLang } from '../lib/i18n.js';

const LS_DOC = (mode) => `sppn_v3_doc_${mode}`;
const LS_PENDING = 'sppn_v3_pending';
const LS_SESSION = 'sppn_v3_session';
const LS_SERVER = 'sppn_v3_server_cfg';
const LS_LOCAL_PINS = 'sppn_v3_local_pins';
const LS_INTEREST = 'sppn_v3_interest_local';
const CHANNEL = 'sppn_v3_team_channel';
const FLUSH_DELAY = 700;
const EMPTY_TEAM = { shepherdingLogs: {}, activity: {}, presence: {} };
const TEAM_ROOTS = ['shepherdingLogs', 'activity', 'presence', 'members'];
const byId = (list) => {
  const map = {};
  for (const it of Array.isArray(list) ? list : []) if (it?.id) map[it.id] = it;
  return map;
};
const HEARTBEAT_MS = 120_000;

const DEFAULT_LOCAL_PINS = {
  koordinator: '2026',
  musik: '1111',
  gt: '2222',
  corner: '3333',
  kamera: '4444',
  kesaksian: '5555',
  bus: '6666'
};

async function sha256(text) {
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sppn-local:${text}`));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // jatuh ke fallback
  }
  let h = 0;
  for (const ch of `sppn-local:${text}`) h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
  return `fb${h >>> 0}`;
}

async function loadLocalPins() {
  const saved = readLocal(LS_LOCAL_PINS, null);
  if (saved && saved.koordinator) {
    // peran baru (mis. PIC Bus) ditambahkan ke data PIN lama
    let changed = false;
    for (const r of ROLE_IDS) {
      if (!saved[r]) {
        saved[r] = { mode: 'pin', hash: await sha256(DEFAULT_LOCAL_PINS[r] || '0000'), isDefault: true };
        changed = true;
      }
    }
    if (changed) writeLocal(LS_LOCAL_PINS, saved);
    return saved;
  }
  const pins = {};
  for (const r of ROLE_IDS) {
    if (r === 'peserta') pins[r] = { mode: 'open' };
    else pins[r] = { mode: 'pin', hash: await sha256(DEFAULT_LOCAL_PINS[r]), isDefault: true };
  }
  writeLocal(LS_LOCAL_PINS, pins);
  return pins;
}

function sectionWrapper(value, by) {
  return { v: value, at: Date.now(), by };
}

// Path tulis -> path di dokumen (untuk tampilan optimistis & mode lokal)
function docPathFor(path) {
  if (path.startsWith('members/')) return ['presence', path.slice(8)];
  return splitPath(path);
}

function storedValueFor(path, value, session) {
  if (SECTION_KEYS.includes(path)) return sectionWrapper(value, session?.name || '');
  if (path.startsWith('shepherdingLogs/')) {
    if (value === null) return null;
    return {
      ...value,
      id: path.split('/')[1],
      by: session?.name || '',
      byKey: session?.memberKey || '',
      roleId: session?.roleId || '',
      at: value.at || Date.now()
    };
  }
  return value;
}

export function useTeamStore({ notify }) {
  const [mode, setMode] = useState('detecting'); // detecting | local | secure
  const [reason, setReason] = useState('');
  const [serverInfo, setServerInfo] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | connecting | live | polling | offline | error | local
  const [statusDetail, setStatusDetail] = useState('');
  const [lastSyncAt, setLastSyncAt] = useState(0);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [doc, setDoc] = useState({});
  const [pendingVersion, setPendingVersion] = useState(0);
  const [session, setSession] = useState(() => readLocal(LS_SESSION, null));
  const [localPins, setLocalPins] = useState(null);
  // Data internal tim (mode secure) disimpan PRIVAT di server → diambil lewat /api/team:
  // log aktivitas, anggota terdaftar/online (presence), dan log pendampingan pemuda.
  const [teamPrivate, setTeamPrivate] = useState(EMPTY_TEAM);
  const [logsStatus, setLogsStatus] = useState('idle'); // idle | loading | ok | error

  const docRef = useRef({});
  const pendingRef = useRef(new Map());
  const notesRef = useRef([]);
  const flushTimer = useRef(null);
  const flushing = useRef(false);
  const retryDelay = useRef(2000);
  const sessionRef = useRef(session);
  const notifyRef = useRef(notify);
  const persistTimer = useRef(null);
  const channelRef = useRef(null);

  sessionRef.current = session;
  notifyRef.current = notify;

  const persistDoc = useCallback((m) => {
    clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => writeLocal(LS_DOC(m), docRef.current), 800);
  }, []);

  const replaceDoc = useCallback(
    (next, m) => {
      docRef.current = next && typeof next === 'object' ? next : {};
      setDoc(docRef.current);
      persistDoc(m);
    },
    [persistDoc]
  );

  const persistPending = useCallback(() => {
    writeLocal(LS_PENDING, { entries: [...pendingRef.current.values()], notes: notesRef.current });
  }, []);

  // ---------- 1. Deteksi server ----------
  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 8000);
    (async () => {
      let cfg = null;
      let networkFailed = false;
      try {
        const res = await fetch('/api/config', { cache: 'no-store', signal: ctrl.signal, headers: { 'X-Lang': getLang() } });
        const type = res.headers.get('content-type') || '';
        if (res.ok && type.includes('application/json')) cfg = await res.json();
      } catch {
        networkFailed = true;
      }
      clearTimeout(timeout);
      if (cancelled) return;
      if (!cfg && networkFailed) {
        const cached = readLocal(LS_SERVER, null);
        if (cached?.secure) cfg = { ...cached, offline: true };
      }
      if (cfg?.secure && /^https:\/\//.test(cfg.dbUrl || '') && cfg.statePath) {
        writeLocal(LS_SERVER, { secure: true, dbUrl: cfg.dbUrl, room: cfg.room, statePath: cfg.statePath, roles: cfg.roles });
        setServerInfo(cfg);
        const saved = readLocal(LS_PENDING, { entries: [], notes: [] });
        pendingRef.current = new Map((saved.entries || []).filter((e) => e && e.path).map((e) => [e.path, e]));
        notesRef.current = Array.isArray(saved.notes) ? saved.notes : [];
        docRef.current = readLocal(LS_DOC('secure'), {});
        setDoc(docRef.current);
        setPendingVersion((v) => v + 1);
        setMode('secure');
        if (cfg.offline) setStatus('offline');
      } else {
        setReason(cfg?.reason || L('Server API (/api) belum aktif — berjalan di Mode Lokal perangkat ini.', 'Server API (/api) is not active — running in Local mode on this device.'));
        docRef.current = readLocal(LS_DOC('local'), {});
        setDoc(docRef.current);
        setLocalPins(await loadLocalPins());
        setMode('local');
        setStatus('local');
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      ctrl.abort();
    };
  }, []);

  // ---------- 2. Validasi sesi sesuai mode ----------
  useEffect(() => {
    if (mode === 'detecting') return;
    const s = sessionRef.current;
    // Sesi tidak cocok mode, atau sesi peserta lama tanpa nomor WhatsApp → masuk ulang
    if (s && (s.mode !== mode || (s.roleId === 'peserta' && !s.wa))) {
      setSession(null);
      removeLocal(LS_SESSION);
      if (s.mode === mode) notifyRef.current?.(L('Panel peserta kini memakai nama + nomor WhatsApp agar peserta bernama sama tidak tertukar. Silakan masuk ulang.', 'The participant panel now uses name + WhatsApp number so participants with the same name are kept apart. Please sign in again.'));
      return;
    }
    if (mode === 'secure' && s?.token && navigator.onLine) {
      fetch('/api/session', { headers: { Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() }, cache: 'no-store' })
        .then(async (res) => {
          if (res.status === 401) {
            const j = await res.json().catch(() => ({}));
            setSession(null);
            removeLocal(LS_SESSION);
            notifyRef.current?.(j.error || L('Sesi berakhir atau PIN peran diganti. Silakan login ulang.', 'Your session ended or the role PIN was changed. Please sign in again.'));
          }
        })
        .catch(() => {});
    }
  }, [mode]);

  useEffect(() => {
    if (session) writeLocal(LS_SESSION, session);
    else removeLocal(LS_SESSION);
  }, [session]);

  // ---------- 3. Online / offline ----------
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // ---------- 4. Penarikan & streaming data (secure) ----------
  const stateUrl = serverInfo ? `${serverInfo.dbUrl}/${serverInfo.statePath}.json` : '';

  const pullSnapshot = useCallback(async () => {
    if (!stateUrl) return false;
    try {
      const res = await fetch(stateUrl, { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        setStatus('error');
        setStatusDetail(L('Rules Firebase belum mengizinkan baca. Pasang rules dari Admin Studio › Cloud & Keamanan.', 'Firebase Rules do not allow reading yet. Install the rules from Admin Studio › Cloud & Security.'));
        return false;
      }
      if (!res.ok) throw new Error(String(res.status));
      replaceDoc((await res.json()) || {}, 'secure');
      setLastSyncAt(Date.now());
      return true;
    } catch {
      return false;
    }
  }, [stateUrl, replaceDoc]);

  // Peserta & layar login memakai "sinkron hemat": tidak membuka koneksi streaming
  // (Firebase paket gratis membatasi ±100 koneksi serentak). Cukup cek penanda kecil
  // meta/contentAt tiap 2 menit; data lengkap ditarik hanya bila konten berubah.
  const liteSync = !session || isLimitedRole(session.roleId);

  useEffect(() => {
    if (mode !== 'secure' || !stateUrl || !liteSync) return undefined;
    if (!online) {
      setStatus('offline');
      return undefined;
    }
    let closed = false;
    let lastMarker;
    const markerUrl = stateUrl.replace(/\.json$/, '/meta/contentAt.json');
    const check = async (force = false) => {
      if (closed || document.visibilityState !== 'visible') return;
      try {
        const res = await fetch(markerUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error(String(res.status));
        const marker = await res.json();
        if (force || marker !== lastMarker) {
          const ok = await pullSnapshot();
          if (ok) lastMarker = marker;
        }
        if (!closed) {
          setStatus('polling');
          setStatusDetail('');
          setLastSyncAt(Date.now());
        }
      } catch {
        if (!closed) setStatus(navigator.onLine ? 'error' : 'offline');
      }
    };
    setStatus('connecting');
    check(true);
    const t = setInterval(() => check(), 120_000);
    const onVis = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      closed = true;
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode, stateUrl, online, liteSync, pullSnapshot]);

  useEffect(() => {
    if (mode !== 'secure' || !stateUrl || liteSync) return undefined;
    if (!online) {
      setStatus('offline');
      return undefined;
    }
    let closed = false;
    let es = null;
    let liveOk = false;
    setStatus('connecting');

    const applyEvent = (kind, raw) => {
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (!msg || typeof msg.path !== 'string') return;
      const base = splitPath(msg.path);
      let next = docRef.current;
      if (kind === 'put') {
        next = base.length ? setIn(next, base, msg.data) : msg.data || {};
      } else if (msg.data && typeof msg.data === 'object') {
        for (const [k, v] of Object.entries(msg.data)) next = setIn(next, [...base, ...splitPath(k)], v);
      }
      replaceDoc(next, 'secure');
      setLastSyncAt(Date.now());
    };

    if (typeof EventSource !== 'undefined') {
      es = new EventSource(stateUrl);
      es.addEventListener('open', () => {
        if (closed) return;
        liveOk = true;
        setStatus('live');
        setStatusDetail('');
      });
      es.addEventListener('put', (e) => applyEvent('put', e.data));
      es.addEventListener('patch', (e) => applyEvent('patch', e.data));
      es.addEventListener('cancel', () => {
        setStatus('error');
        setStatusDetail(L('Firebase menolak streaming (cek Rules baca untuk node state).', 'Firebase refused streaming (check the read Rules for the state node).'));
      });
      let lastFallbackPull = 0;
      es.addEventListener('error', () => {
        if (closed) return;
        liveOk = false;
        setStatus(navigator.onLine ? 'polling' : 'offline');
        // Tarik snapshot segera (maks. 1x per 10 detik) agar data tidak menunggu interval polling
        if (navigator.onLine && Date.now() - lastFallbackPull > 10_000) {
          lastFallbackPull = Date.now();
          pullSnapshot();
        }
      });
    } else {
      pullSnapshot().then((ok) => !closed && setStatus(ok ? 'polling' : 'error'));
    }

    const poll = setInterval(() => {
      if (!liveOk && document.visibilityState === 'visible') {
        pullSnapshot().then((ok) => {
          if (!closed && ok) setStatus((s) => (s === 'live' ? s : 'polling'));
        });
      }
    }, 15_000);

    return () => {
      closed = true;
      clearInterval(poll);
      if (es) es.close();
    };
  }, [mode, stateUrl, online, liteSync, pullSnapshot, replaceDoc]);

  // ---------- 4b. Data internal tim privat (khusus tim, mode secure) ----------
  // Disegarkan saat penanda publik meta/teamAt berubah (via stream) + detak kehadiran tiap 2 menit.
  const isTeamSession = Boolean(session) && !isLimitedRole(session.roleId);
  const teamAt = Number(doc?.meta?.teamAt) || 0;
  const loadLogs = useCallback(async (beat = false) => {
    const s = sessionRef.current;
    if (mode !== 'secure' || !s?.token || isLimitedRole(s.roleId)) return false;
    setLogsStatus((st) => (st === 'ok' ? st : 'loading'));
    try {
      const res = await fetch('/api/team', {
        method: beat ? 'POST' : 'GET',
        cache: 'no-store',
        keepalive: false,
        headers: { Authorization: `Bearer ${s.token}`, 'X-Lang': getLang(), ...(beat ? { 'Content-Type': 'application/json' } : {}) },
        body: beat ? JSON.stringify({ beat: true }) : undefined
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSession(null);
        notifyRef.current?.(body.error || L('Sesi berakhir. Silakan login ulang.', 'Your session has ended. Please sign in again.'));
        return false;
      }
      if (!res.ok) throw new Error(body.error || String(res.status));
      setTeamPrivate({
        shepherdingLogs: byId(body.logs),
        activity: byId(body.activity),
        presence: body.presence && typeof body.presence === 'object' ? body.presence : {}
      });
      setLogsStatus('ok');
      setLastSyncAt(Date.now());
      return true;
    } catch {
      setLogsStatus('error');
      return false;
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== 'secure' || !isTeamSession || !online) {
      if (!isTeamSession) {
        setTeamPrivate(EMPTY_TEAM);
        setLogsStatus('idle');
      }
      return undefined;
    }
    if (!teamAt) return undefined; // pemuatan awal ditangani detak kehadiran
    const t = setTimeout(() => loadLogs(false), 600);
    return () => clearTimeout(t);
  }, [mode, isTeamSession, online, teamAt, session?.token, loadLogs]);

  // ---------- 5. Pengiriman antrean perubahan (secure) ----------
  const flush = useCallback(async () => {
    const s = sessionRef.current;
    if (mode !== 'secure' || !s?.token || flushing.current) return;
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }
    const entries = [...pendingRef.current.values()].slice(0, 25);
    if (!entries.length) return;
    flushing.current = true;
    const notes = [...new Set(notesRef.current)].slice(-3);
    const note = notes.join(' • ').slice(0, 240);
    let retry = false;
    try {
      const res = await fetch('/api/write', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() },
        body: JSON.stringify({ ops: entries.map((e) => ({ path: e.path, value: e.value })), note })
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        entries.forEach((e) => {
          if (pendingRef.current.get(e.path) === e) pendingRef.current.delete(e.path);
        });
        // Data tim privat tidak kembali lewat stream publik: terapkan langsung (lalu disegarkan via /api/team)
        const teamEntries = entries.filter((e) => TEAM_ROOTS.includes(e.path.split('/')[0]));
        if (teamEntries.length) {
          setTeamPrivate((tp) => {
            let next = tp;
            for (const e of teamEntries) next = setIn(next, docPathFor(e.path), storedValueFor(e.path, e.value, s));
            return { ...EMPTY_TEAM, ...next };
          });
        }
        notesRef.current = notesRef.current.filter((n) => !notes.includes(n));
        retryDelay.current = 2000;
        setLastSyncAt(Date.now());
      } else if (res.status === 401) {
        pendingRef.current.clear();
        notesRef.current = [];
        setSession(null);
        notifyRef.current?.(body.error || L('Sesi berakhir. Silakan login ulang.', 'Your session has ended. Please sign in again.'));
      } else if ([400, 403, 404, 413].includes(res.status)) {
        entries.forEach((e) => pendingRef.current.delete(e.path));
        notesRef.current = [];
        notifyRef.current?.(body.error || L('Perubahan ditolak server.', 'The server rejected the change.'));
        pullSnapshot();
      } else {
        retry = true;
      }
    } catch {
      retry = true;
    }
    flushing.current = false;
    persistPending();
    setPendingVersion((v) => v + 1);
    if (retry) {
      setStatus(navigator.onLine ? 'error' : 'offline');
      setStatusDetail(L('Perubahan diantrikan & akan dikirim ulang otomatis.', 'Changes are queued & will be resent automatically.'));
      clearTimeout(flushTimer.current);
      flushTimer.current = setTimeout(() => flush(), retryDelay.current);
      retryDelay.current = Math.min(retryDelay.current * 2, 30_000);
    } else if (pendingRef.current.size) {
      clearTimeout(flushTimer.current);
      flushTimer.current = setTimeout(() => flush(), 50);
    }
  }, [mode, persistPending, pullSnapshot]);

  const scheduleFlush = useCallback(() => {
    clearTimeout(flushTimer.current);
    flushTimer.current = setTimeout(() => flush(), FLUSH_DELAY);
  }, [flush]);

  useEffect(() => {
    if (mode === 'secure' && online && session?.token && pendingRef.current.size) {
      retryDelay.current = 2000;
      scheduleFlush();
    }
  }, [mode, online, session, scheduleFlush]);

  useEffect(() => {
    const beforeUnload = (e) => {
      if (pendingRef.current.size && navigator.onLine) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, []);

  // ---------- 6. Mode lokal: sinkron antar-tab ----------
  useEffect(() => {
    if (mode !== 'local') return undefined;
    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL);
      channelRef.current = bc;
      bc.onmessage = (ev) => {
        if (ev.data?.type === 'doc' && ev.data.doc) {
          docRef.current = ev.data.doc;
          setDoc(ev.data.doc);
          setLastSyncAt(Date.now());
        }
        if (ev.data?.type === 'pins') loadLocalPins().then(setLocalPins);
      };
    } catch {
      // BroadcastChannel tidak didukung
    }
    const onStorage = (e) => {
      if (e.key === LS_DOC('local') && e.newValue) {
        try {
          docRef.current = JSON.parse(e.newValue);
          setDoc(docRef.current);
        } catch {
          // abaikan
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (bc) bc.close();
      channelRef.current = null;
    };
  }, [mode]);

  const writeLocalDoc = useCallback((next) => {
    docRef.current = next;
    setDoc(next);
    writeLocal(LS_DOC('local'), next);
    setLastSyncAt(Date.now());
    try {
      channelRef.current?.postMessage({ type: 'doc', doc: next });
    } catch {
      // abaikan
    }
  }, []);

  // ---------- 7. Kehadiran (presence) ----------
  useEffect(() => {
    // Peserta tidak mengirim kehadiran (privasi & hemat kuota); daftar Anggota Live khusus tim
    if (!session || mode === 'detecting' || isLimitedRole(session.roleId)) return undefined;
    const beat = () => {
      if (document.visibilityState !== 'visible') return;
      if (mode === 'secure' && session.token && navigator.onLine) {
        // Satu panggilan: catat kehadiran + ambil data tim privat terbaru
        loadLogs(true).then(() => {
          if (!sessionRef.current) {
            pendingRef.current.clear();
            notesRef.current = [];
          }
        });
      } else if (mode === 'local') {
        writeLocalDoc(
          setIn(docRef.current, ['presence', session.memberKey], { name: session.name, roleId: session.roleId, lastSeen: Date.now() })
        );
      }
    };
    beat();
    const t = setInterval(beat, HEARTBEAT_MS);
    document.addEventListener('visibilitychange', beat);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', beat);
    };
  }, [session, mode, writeLocalDoc, loadLogs]);

  // ---------- 8. API untuk UI ----------
  const canEdit = useCallback((sectionKey) => canEditSection(session?.roleId, sectionKey), [session]);
  const canEditMenu = useCallback((menu) => canEditCustomMenuState(session?.roleId, menu), [session]);

  const commitRaw = useCallback(
    (path, value, note) => {
      const s = sessionRef.current;
      if (!s) return false;
      if (mode === 'secure') {
        const entry = { path, value, at: Date.now() };
        pendingRef.current.set(path, entry);
        if (note) notesRef.current.push(note);
        persistPending();
        setPendingVersion((v) => v + 1);
        scheduleFlush();
        return true;
      }
      if (mode === 'local') {
        const now = Date.now();
        let next = setIn(docRef.current, docPathFor(path), storedValueFor(path, value, s));
        if (note) {
          const id = `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
          next = setIn(next, ['activity', id], { id, at: now, user: s.name, roleId: s.roleId, action: note });
          const ids = Object.keys(next.activity || {}).sort();
          ids.slice(0, Math.max(0, ids.length - 80)).forEach((k) => {
            next = setIn(next, ['activity', k], null);
          });
        }
        next = setIn(next, ['meta', 'updatedAt'], now);
        writeLocalDoc(next);
        return true;
      }
      return false;
    },
    [mode, persistPending, scheduleFlush, writeLocalDoc]
  );

  const commit = useCallback(
    (sectionKey, value, note) => {
      if (!canEditSection(sessionRef.current?.roleId, sectionKey)) {
        notifyRef.current?.(L('Mode Pantau: peran Anda tidak berhak mengubah bagian ini.', 'View only: your role cannot change this section.'));
        return false;
      }
      return commitRaw(sectionKey, value, note);
    },
    [commitRaw]
  );

  const commitLog = useCallback((id, value, note) => commitRaw(`shepherdingLogs/${id}`, value, note), [commitRaw]);

  const commitCustomState = useCallback(
    (menu, map, note) => {
      if (!canEditCustomMenuState(sessionRef.current?.roleId, menu)) {
        notifyRef.current?.(L('Checklist tim ini hanya dapat diisi peran yang ditunjuk Koordinator.', 'This team checklist can only be filled in by roles chosen by the Coordinator.'));
        return false;
      }
      return commitRaw(`customState/${menu.id}`, map, note);
    },
    [commitRaw]
  );

  // Dokumen + perubahan yang belum terkirim (optimistic UI)
  const shared = useMemo(() => {
    let view = doc;
    if (mode === 'secure') {
      view = { ...view, ...teamPrivate };
      for (const e of pendingRef.current.values()) {
        view = setIn(view, docPathFor(e.path), storedValueFor(e.path, e.value, sessionRef.current));
      }
    }
    return normalizeShared(view);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, pendingVersion, mode, teamPrivate]);

  const roleModes = useMemo(() => {
    if (mode === 'secure') return serverInfo?.roles || {};
    if (mode === 'local' && localPins) return Object.fromEntries(ROLE_IDS.map((r) => [r, localPins[r]?.mode || 'locked']));
    return {};
  }, [mode, serverInfo, localPins]);

  const login = useCallback(
    async ({ roleId, name, pin, wa }) => {
      const cleanName = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (cleanName.length < 2) return { ok: false, error: L('Nama minimal 2 huruf.', 'Name must be at least 2 letters.') };
      const waNorm = roleId === 'peserta' ? normWa(wa) : '';
      if (roleId === 'peserta' && !isValidWa(waNorm)) return { ok: false, error: L('Tulis nomor WhatsApp yang aktif (contoh 0812 3456 7890).', 'Enter an active WhatsApp number (e.g. 0812 3456 7890).') };
      if (mode === 'secure') {
        try {
          const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Lang': getLang() },
            body: JSON.stringify({ roleId, name: cleanName, pin, wa: waNorm || undefined })
          });
          const body = await res.json().catch(() => ({}));
          if (!res.ok) return { ok: false, error: body.error || L('Login gagal.', 'Sign-in failed.') };
          setSession({ mode: 'secure', roleId: body.roleId, name: body.name, memberKey: body.memberKey, wa: body.wa || '', token: body.token, exp: body.exp });
          return { ok: true };
        } catch {
          return { ok: false, error: L('Tidak dapat menghubungi server. Periksa koneksi internet.', 'Cannot reach the server. Check your internet connection.') };
        }
      }
      if (mode === 'local') {
        const pins = localPins || (await loadLocalPins());
        const rec = pins[roleId];
        if (!rec || rec.mode === 'locked') return { ok: false, error: L('Peran ini belum diaktifkan Koordinator.', 'The Coordinator has not activated this role yet.') };
        if (rec.mode === 'pin' && (await sha256(String(pin || ''))) !== rec.hash) return { ok: false, error: L('PIN tidak sesuai.', 'Incorrect PIN.') };
        const tag = waNorm ? (await sha256(`wa:${waNorm}`)).slice(0, 8) : '';
        setSession({ mode: 'local', roleId, name: cleanName, wa: waNorm, memberKey: memberKeyOf(roleId, cleanName, tag) });
        return { ok: true };
      }
      return { ok: false, error: L('Aplikasi masih memeriksa server, coba lagi sebentar.', 'The app is still checking the server, try again in a moment.') };
    },
    [mode, localPins]
  );

  const logout = useCallback(() => {
    const s = sessionRef.current;
    // Tandai "keluar" di daftar anggota (tanpa menunggu jawaban server)
    if (mode === 'secure' && s?.token && !isLimitedRole(s.roleId) && navigator.onLine) {
      fetch('/api/write', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() },
        body: JSON.stringify({ ops: [{ path: `presence/${s.memberKey}`, value: false }] })
      }).catch(() => {});
    } else if (mode === 'local' && s && !isLimitedRole(s.roleId)) {
      writeLocalDoc(setIn(docRef.current, ['presence', s.memberKey], { name: s.name, roleId: s.roleId, lastSeen: Date.now(), offline: true }));
    }
    // daftar penumpang bus (nama) tidak ditinggalkan di perangkat setelah keluar
    removeLocal('sppn_v3_buscheck_cache');
    removeLocal('sppn_v3_buscheck_pending');
    setSession(null);
  }, [mode, writeLocalDoc]);

  // ---------- Minat Persembahan Diri (FTTI) — data pribadi, tidak masuk node publik ----------
  const interestApi = useCallback(
    async (method, body, form, query = '') => {
      const s = sessionRef.current;
      if (!s) return { ok: false, error: L('Silakan login terlebih dahulu.', 'Please sign in first.') };
      if (mode === 'secure') {
        try {
          const res = await fetch(`/api/interest${query}`, {
            method,
            cache: 'no-store',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() },
            body: body ? JSON.stringify(body) : undefined
          });
          const json = await res.json().catch(() => ({}));
          if (res.status === 401) {
            setSession(null);
            notifyRef.current?.(json.error || L('Sesi berakhir. Silakan login ulang.', 'Your session has ended. Please sign in again.'));
          }
          return res.ok ? { ok: true, ...json } : { ok: false, code: json.code || '', error: json.error || L('Server menolak permintaan.', 'The server rejected the request.') };
        } catch {
          return { ok: false, error: L('Tidak dapat menghubungi server. Periksa koneksi internet.', 'Cannot reach the server. Check your internet connection.') };
        }
      }
      // Mode lokal: disimpan di perangkat (untuk uji coba) — tanpa media & Drive
      const all = readLocal(LS_INTEREST, {});
      if (query.includes('mine')) return { ok: true, item: null };
      if (query.includes('media')) return { ok: true, media: {} };
      if (query.includes('drive') || body?.action === 'drive') return { ok: true, drive: { configured: false, on: false } };
      if (body?.action === 'card' || body?.action === 'media') return { ok: true, skipped: true };
      if (method === 'GET') {
        if (s.roleId !== 'koordinator') return { ok: false, error: L('Hanya Koordinator.', 'Coordinator only.') };
        return { ok: true, items: Object.values(all).sort((a, b) => (b.at || 0) - (a.at || 0)) };
      }
      if (body?.action === 'delete') {
        if (s.roleId !== 'koordinator') return { ok: false, error: L('Hanya Koordinator.', 'Coordinator only.') };
        delete all[body.id];
        writeLocal(LS_INTEREST, all);
        return { ok: true };
      }
      const year = new Date().getFullYear();
      let data;
      try {
        if (form && !form.enabled) return { ok: false, error: L('Formulir minat sedang ditutup oleh panitia.', 'The interest form is currently closed by the committee.') };
        data = validateInterest(body.data, form, year);
      } catch (e) {
        return { ok: false, error: L(e.message, e.en) };
      }
      const existing = body?.id ? all[body.id] : null;
      const id = existing ? existing.id : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const regYear = existing?.regYear || year;
      const item = { ...data, id, regYear, cardNo: `FTTI-${regYear}-${id.slice(-5).toUpperCase()}`, by: s.name, roleId: s.roleId, at: existing?.at || Date.now(), updatedAt: Date.now() };
      all[id] = item;
      writeLocal(LS_INTEREST, all);
      return { ok: true, item };
    },
    [mode]
  );
  // Pembagian bus rombongan Jakarta (dibaca server dari spreadsheet panitia; tanpa nomor telepon)
  const fetchBus = useCallback(
    async (q = '') => {
      const s = sessionRef.current;
      if (!s) return { ok: false, error: L('Silakan login terlebih dahulu.', 'Please sign in first.') };
      if (mode !== 'secure') return { ok: false, error: L('Pencarian bus tersedia saat aplikasi tersambung ke server.', 'Bus search is available when the app is connected to the server.') };
      try {
        const res = await fetch(`/api/bus${q ? `?q=${encodeURIComponent(q)}` : ''}`, { cache: 'no-store', headers: { Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() } });
        const json = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setSession(null);
          notifyRef.current?.(json.error || L('Sesi berakhir. Silakan login ulang.', 'Your session has ended. Please sign in again.'));
        }
        return res.ok ? { ok: true, ...json } : { ok: false, error: json.error || L('Data bus belum dapat dimuat.', 'Bus data cannot be loaded yet.') };
      } catch {
        return { ok: false, offline: true, error: L('Tidak dapat menghubungi server. Periksa koneksi internet.', 'Cannot reach the server. Check your internet connection.') };
      }
    },
    [mode]
  );
  // Absensi naik bus (PIC Bus/Koordinator) & rekap pilihan bus anonim
  const busApi = useCallback(
    async (method, { query = '', body } = {}) => {
      const s = sessionRef.current;
      if (!s) return { ok: false, error: L('Silakan login terlebih dahulu.', 'Please sign in first.') };
      if (mode !== 'secure') return { ok: false, error: L('Fitur ini tersedia saat aplikasi tersambung ke server.', 'This feature is available when the app is connected to the server.') };
      try {
        const res = await fetch(`/api/bus${query}`, {
          method,
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() },
          body: body ? JSON.stringify(body) : undefined
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setSession(null);
          notifyRef.current?.(json.error || L('Sesi berakhir. Silakan login ulang.', 'Your session has ended. Please sign in again.'));
        }
        return res.ok ? { ok: true, ...json } : { ok: false, status: res.status, error: json.error || L('Server menolak permintaan.', 'The server rejected the request.') };
      } catch {
        return { ok: false, offline: true, error: L('Tidak dapat menghubungi server. Periksa koneksi internet.', 'Cannot reach the server. Check your internet connection.') };
      }
    },
    [mode]
  );
  const fetchBusRoster = useCallback(() => busApi('GET', { query: '?roster=1' }), [busApi]);
  const setBusCheck = useCallback((leg, id, value) => busApi('POST', { body: { action: 'check', leg, id, value: Boolean(value) } }), [busApi]);
  const resetBusChecks = useCallback((leg) => busApi('POST', { body: { action: 'reset', leg } }), [busApi]);
  const sendBusGroup = useCallback((group) => busApi('POST', { body: { action: 'group', group: group || '' } }), [busApi]);
  const submitInterest = useCallback((data, id, form, media, confirmOther = false) => interestApi('POST', { id: id || undefined, data, media, ...(confirmOther ? { confirmOther: true } : {}) }, form), [interestApi]);
  const submitMedia = useCallback((id, media) => interestApi('POST', { action: 'media', id, media }), [interestApi]);
  const fetchMyInterest = useCallback(() => interestApi('GET', null, null, '?mine=1'), [interestApi]);
  const fetchInterestMedia = useCallback((id) => interestApi('GET', null, null, `?media=${encodeURIComponent(id)}`), [interestApi]);
  const uploadInterestCard = useCallback((id, png) => interestApi('POST', { action: 'card', id, png }), [interestApi]);
  const getDriveConfig = useCallback(() => interestApi('GET', null, null, '?drive=1'), [interestApi]);
  const saveDriveConfig = useCallback((cfg) => interestApi('POST', { action: 'drive', ...cfg }), [interestApi]);
  const listInterest = useCallback(() => interestApi('GET'), [interestApi]);
  const deleteInterest = useCallback((id) => interestApi('POST', { action: 'delete', id }), [interestApi]);

  // ---------- Moderasi (khusus Koordinator) ----------
  const isAdminNow = () => sessionRef.current?.roleId === 'koordinator';
  const deleteActivity = useCallback(
    (id) => {
      if (!isAdminNow()) return false;
      return commitRaw(`activity/${id}`, null);
    },
    [commitRaw]
  );
  const clearActivity = useCallback(() => {
    if (!isAdminNow()) return false;
    for (const k of [...pendingRef.current.keys()]) if (k.startsWith('activity/')) pendingRef.current.delete(k);
    return commitRaw('activity', null, 'Membersihkan seluruh log aktivitas tim.');
  }, [commitRaw]);
  const removeMember = useCallback(
    (memberKey, name) => {
      if (!isAdminNow() || memberKey === sessionRef.current?.memberKey) return false;
      return commitRaw(`members/${memberKey}`, null, `Menghapus anggota ${name || memberKey} dari daftar tim.`);
    },
    [commitRaw]
  );

  const setPins = useCallback(
    async (changes) => {
      const s = sessionRef.current;
      if (s?.roleId !== 'koordinator') return { ok: false, error: L('Hanya Koordinator.', 'Coordinator only.') };
      if (mode === 'secure') {
        try {
          const res = await fetch('/api/pins', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}`, 'X-Lang': getLang() },
            body: JSON.stringify({ pins: changes })
          });
          const body = await res.json().catch(() => ({}));
          if (!res.ok) return { ok: false, error: body.error || L('Gagal menyimpan PIN.', 'Failed to save the PIN.') };
          setServerInfo((info) => ({ ...info, roles: body.roles }));
          if (body.token) setSession((cur) => ({ ...cur, token: body.token }));
          return { ok: true };
        } catch {
          return { ok: false, error: L('Tidak dapat menghubungi server.', 'Cannot reach the server.') };
        }
      }
      const pins = { ...(localPins || (await loadLocalPins())) };
      for (const [roleId, value] of Object.entries(changes)) {
        if (!ROLE_IDS.includes(roleId) || value === null || value === undefined) continue;
        if (value === '__open__' && roleId !== 'koordinator') pins[roleId] = { mode: 'open' };
        else if (value === '__locked__' && roleId !== 'koordinator') pins[roleId] = { mode: 'locked' };
        else if (/^[A-Za-z0-9]{4,32}$/.test(value)) pins[roleId] = { mode: 'pin', hash: await sha256(value) };
        else return { ok: false, error: L('PIN harus 4–32 karakter huruf/angka.', 'PIN must be 4–32 letters/numbers.') };
      }
      writeLocal(LS_LOCAL_PINS, pins);
      setLocalPins(pins);
      try {
        channelRef.current?.postMessage({ type: 'pins' });
      } catch {
        // abaikan
      }
      return { ok: true };
    },
    [mode, localPins]
  );

  const refresh = useCallback(async () => {
    if (mode === 'secure') {
      const ok = await pullSnapshot();
      if (pendingRef.current.size) flush();
      return ok;
    }
    docRef.current = readLocal(LS_DOC('local'), {});
    setDoc(docRef.current);
    return true;
  }, [mode, pullSnapshot, flush]);

  // Kembalikan seluruh data bersama ke bawaan (khusus koordinator)
  const resetSharedToDefaults = useCallback(() => {
    const sections = {
      event: DEFAULT_SHARED.event,
      schedule: DEFAULT_SHARED.schedule,
      packing: DEFAULT_SHARED.packing,
      packingCats: DEFAULT_SHARED.packingCats,
      prohibited: DEFAULT_SHARED.prohibited,
      transport: DEFAULT_SHARED.transport,
      location: DEFAULT_SHARED.location,
      contacts: DEFAULT_SHARED.contacts,
      rules: DEFAULT_SHARED.rules,
      'ministry/coordinator': DEFAULT_SHARED.ministry.coordinator,
      'ministry/musicChoir': DEFAULT_SHARED.ministry.musicChoir,
      'ministry/gt': DEFAULT_SHARED.ministry.gt,
      'ministry/fttCorner': DEFAULT_SHARED.ministry.fttCorner,
      'ministry/cornerRoster': DEFAULT_SHARED.ministry.cornerRoster,
      'ministry/camera': DEFAULT_SHARED.ministry.camera,
      'ministry/testimonies': DEFAULT_SHARED.ministry.testimonies,
      hymnsPpt: DEFAULT_SHARED.hymnsPpt
    };
    Object.entries(sections).forEach(([k, v], i) => commit(k, v, i === 0 ? 'Mengembalikan seluruh data tim ke bawaan.' : undefined));
  }, [commit]);

  // Pulihkan data bersama dari file backup (khusus koordinator)
  const importShared = useCallback(
    (backup) => {
      const s = normalizeShared({});
      const src = backup && typeof backup === 'object' ? backup : {};
      const fields = ['event', 'schedule', 'packing', 'packingCats', 'prohibited', 'transport', 'location', 'contacts', 'rules', 'customMenus', 'hymnsPpt'];
      let count = 0;
      fields.forEach((k) => {
        if (src[k] !== undefined && typeof src[k] === typeof s[k]) {
          commit(k, src[k], count === 0 ? 'Memulihkan data tim dari file backup.' : undefined);
          count += 1;
        }
      });
      if (src.ministry && typeof src.ministry === 'object') {
        ['coordinator', 'musicChoir', 'gt', 'fttCorner', 'cornerRoster', 'camera', 'testimonies'].forEach((k) => {
          if (src.ministry[k] !== undefined) {
            commit(`ministry/${k}`, src.ministry[k]);
            count += 1;
          }
        });
      }
      return count;
    },
    [commit]
  );

  return {
    mode,
    reason,
    serverInfo,
    status: mode === 'local' ? 'local' : status,
    statusDetail,
    lastSyncAt,
    online,
    pendingCount: pendingRef.current.size,
    shared,
    session,
    roleModes,
    localPinsAreDefault: mode === 'local' && Boolean(localPins?.koordinator?.isDefault),
    login,
    logout,
    commit,
    commitLog,
    logsStatus: mode === 'secure' ? logsStatus : 'ok',
    refreshLogs: loadLogs,
    commitCustomState,
    deleteActivity,
    clearActivity,
    removeMember,
    submitInterest,
    fetchMyInterest,
    submitMedia,
    fetchInterestMedia,
    uploadInterestCard,
    getDriveConfig,
    saveDriveConfig,
    fetchBus,
    fetchBusRoster,
    setBusCheck,
    resetBusChecks,
    sendBusGroup,
    listInterest,
    deleteInterest,
    canEdit,
    canEditMenu,
    setPins,
    refresh,
    resetSharedToDefaults,
    importShared,
    newId: uid
  };
}

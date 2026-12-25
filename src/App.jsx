// ============================================================================
// SPPN 2026 COMMAND CENTER — v3 (Neo-Glass • Admin Studio • Cloud Aman)
// Shell utama: navigasi sidebar, header, banner global, modal global.
// Setiap halaman ada di src/views/* agar file kecil & mudah dirawat.
// ============================================================================

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, CalendarDays, Users, Presentation, Backpack, Timer, BedDouble, BookOpen, LifeBuoy, ListChecks, Bus, ScrollText, Search, Sun, Moon,
  LogOut, Wand2, PanelLeftClose, PanelLeftOpen, Menu, X, Plus, Radio, Wifi, WifiOff, CloudOff, Loader2, Phone, Megaphone, Clock, RefreshCw,
  Activity, ChevronRight, Radar, HeartHandshake, Music4, ClipboardCheck, MessageSquareText
} from 'lucide-react';
import { AppContext } from './context.js';
import { useLang, setContentOverrides, L, tr, getLang } from './lib/i18n.js';
import LangToggle from './components/LangToggle.jsx';
import { useTeamStore } from './hooks/useTeamStore.js';
import { usePersonal } from './hooks/usePersonal.js';
import { ThemeContext, Glass, GradIcon, Btn, IconBtn, Modal, Segmented, Pill, Inset, EmptyState } from './components/ui.jsx';
import { iconByName, gradientOf } from './components/icons.js';
import { APP_THEMES, TEAM_ROLES, GROUP_STUDY_PHASES } from './data/defaults.js';
import { BERITA_DATA } from './data/berita.js';
import { computeMetrics } from './lib/metrics.js';
import { filterForPeserta, scheduleFor } from './lib/audience.js';
import { cx, formatTimer, playChime, relativeTime, readLocal, writeLocal } from './lib/utils.js';
import { ROLE_LABELS, isLimitedRole } from '../shared/permissions.js';
import HomeView from './views/HomeView.jsx';
import { ScheduleView, TimerView, RoomView } from './views/FlowViews.jsx';
import FttiView from './views/FttiView.jsx';
import { PackingView, TransportView, RulesView, ContactGrid } from './views/PrepViews.jsx';
import CustomMenuView from './views/CustomMenuView.jsx';
import MembersView, { countOnline } from './views/MembersView.jsx';
import ActivityFeed, { useTick } from './components/ActivityFeed.jsx';
import LoginScreen, { LS_ENTRY } from './views/LoginScreen.jsx';
import { useUpdateAvailable, applyUpdate } from './lib/pwa.js';
import PesertaHome from './views/PesertaHome.jsx';

const PptView = lazy(() => import('./views/PptViews.jsx').then((m) => ({ default: m.PptView })));
const BeritaView = lazy(() => import('./views/PptViews.jsx').then((m) => ({ default: m.BeritaView })));
const AdminStudio = lazy(() => import('./views/AdminStudio.jsx'));
const MinatView = lazy(() => import('./views/MinatView.jsx'));
const BusCheckView = lazy(() => import('./views/BusCheckView.jsx'));
const RedaksiView = lazy(() => import('./views/RedaksiView.jsx'));

// ---------------- Navigasi ----------------
const BASE_NAV = [
  { id: 'home', label: 'Beranda', en: 'Home', icon: LayoutDashboard, gradient: 'from-indigo-500 to-violet-600' },
  {
    id: 'flow',
    label: 'Jadwal & Lapangan',
    en: 'Schedule & Field',
    short: 'Jadwal',
    shortEn: 'Schedule',
    icon: CalendarDays,
    gradient: 'from-sky-400 to-blue-600',
    subs: [
      { id: 'schedule', label: 'Jadwal Harian', en: 'Daily Schedule', icon: CalendarDays },
      { id: 'timer', label: "Timer Group 45'", en: "Group Timer 45'", icon: Timer },
      { id: 'room', label: 'Kamar & Pemuda', en: 'Rooms & Youth', icon: BedDouble }
    ]
  },
  { id: 'ftti', label: 'Tim FTTI', en: 'FTTI Teams', short: 'FTTI', icon: Users, gradient: 'from-emerald-400 to-teal-600' },
  { id: 'team', label: 'Anggota Live', en: 'Live Members', short: 'Anggota', shortEn: 'Members', icon: Radar, gradient: 'from-lime-400 to-emerald-600', noBar: true },
  {
    id: 'ppt',
    label: 'PPT & Berita',
    en: 'PPT & Messages',
    short: 'PPT',
    icon: Presentation,
    gradient: 'from-fuchsia-500 to-purple-600',
    subs: [
      { id: 'presenter', label: 'PPT Kidung', en: 'Hymn PPT', icon: Presentation },
      { id: 'berita', label: '5 Berita & Catatan', en: '5 Messages & Notes', icon: BookOpen }
    ]
  },
  {
    id: 'prep',
    label: 'Persiapan',
    en: 'Preparation',
    short: 'Persiapan',
    shortEn: 'Prep',
    icon: Backpack,
    gradient: 'from-pink-500 to-rose-600',
    subs: [
      { id: 'packing', label: 'Packing', en: 'Packing list', icon: ListChecks },
      { id: 'transport', label: 'Bus, Lokasi & Kontak', en: 'Bus, Location & Contacts', icon: Bus },
      { id: 'rules', label: 'Tata Tertib', en: 'Rules', icon: ScrollText }
    ]
  }
];

// Peserta umum: akses terbatas & berorientasi lihat
const PESERTA_NAV = [
  { id: 'home', label: 'Beranda', en: 'Home', icon: LayoutDashboard, gradient: 'from-indigo-500 to-violet-600' },
  { id: 'flow', label: 'Jadwal SPPN', en: 'SPPN Schedule', short: 'Jadwal', shortEn: 'Schedule', icon: CalendarDays, gradient: 'from-sky-400 to-blue-600' },
  { id: 'ftti', label: 'Minat FTTI', en: 'FTTI Interest', short: 'FTTI', icon: HeartHandshake, gradient: 'from-amber-400 to-orange-600' },
  {
    id: 'ppt',
    label: 'Kidung & Materi',
    en: 'Hymns & Materials',
    short: 'Kidung',
    shortEn: 'Hymns',
    icon: Music4,
    gradient: 'from-fuchsia-500 to-purple-600',
    subs: [
      { id: 'presenter', label: 'Kidung', en: 'Hymns', icon: Presentation },
      { id: 'berita', label: 'Materi & Berita', en: 'Materials & Messages', icon: BookOpen }
    ]
  },
  {
    id: 'prep',
    label: 'Persiapan',
    en: 'Preparation',
    short: 'Persiapan',
    shortEn: 'Prep',
    icon: Backpack,
    gradient: 'from-pink-500 to-rose-600',
    subs: [
      { id: 'packing', label: 'Barang Bawaan', en: 'Packing list', icon: ListChecks },
      { id: 'transport', label: 'Bus & Lokasi', en: 'Bus & Location', icon: Bus },
      { id: 'rules', label: 'Tata Tertib', en: 'Rules', icon: ScrollText }
    ]
  }
];
const PESERTA_TABS = new Set(PESERTA_NAV.map((n) => n.id));

// Absensi naik bus: PIC Bus (menu peserta + Absensi Bus) & Koordinator (menu tambahan)
const BUSCHECK_NAV = { id: 'buscheck', label: 'Absensi Bus', en: 'Bus Boarding Check', short: 'Absensi', shortEn: 'Boarding', icon: ClipboardCheck, gradient: 'from-orange-400 to-amber-600' };
// Koordinator: katalog redaksi WhatsApp + unduhan berkas (menu samping saja)
const REDAKSI_NAV = { id: 'redaksi', label: 'Pesan & Berkas', en: 'Messages & Files', short: 'Pesan', shortEn: 'Messages', icon: MessageSquareText, gradient: 'from-fuchsia-500 to-rose-500', noBar: true };
const BUS_PIC_NAV = [PESERTA_NAV[0], BUSCHECK_NAV, ...PESERTA_NAV.slice(1).map((n) => (n.id === 'ftti' ? { ...n, noBar: true } : n))];
const BUS_PIC_TABS = new Set(BUS_PIC_NAV.map((n) => n.id));

const LS_GROUP_SENT = 'sppn_v3_busgroup_sent';

// Label menu diterjemahkan saat digambar (konstanta di atas tetap berbahasa Indonesia)
const navT = (n) => ({ ...n, label: L(n.label, n.en), short: n.short && L(n.short, n.shortEn), subs: n.subs?.map((s) => ({ ...s, label: L(s.label, s.en) })) });

function teamNav(isAdmin, onlineCount) {
  const list = BASE_NAV.map((n) => (n.id === 'team' ? { ...n, badge: onlineCount || null } : n));
  // Koordinator: pantau absensi bus (menu samping, tidak di bilah bawah HP)
  if (isAdmin) list.splice(list.findIndex((n) => n.id === 'team') + 1, 0, { ...BUSCHECK_NAV, noBar: true }, REDAKSI_NAV);
  return list;
}

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '');
  const [tab, sub] = raw.split('/').map((s) => decodeURIComponent(s || ''));
  // tautan panel masuk (#/peserta, #/p, #/tim) → Beranda setelah masuk
  return { tab: !tab || ['peserta', 'p', 'tim'].includes(tab) ? 'home' : tab, sub: sub || '' };
}

// ---------------- Timer 45' (global agar tetap jalan saat pindah halaman) ----------------
function useGroupTimer(toast) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GROUP_STUDY_PHASES[0].durationSec);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [memberCount, setMemberCount] = useState(5);
  const endAt = useRef(null);

  // Berbasis jam dinding: akurat walau tab di latar belakang / HP terkunci sebentar
  useEffect(() => {
    if (!running) {
      endAt.current = null;
      return undefined;
    }
    endAt.current = Date.now() + timeLeft * 1000;
    const t = setInterval(() => {
      const left = Math.round((endAt.current - Date.now()) / 1000);
      if (left > 0) {
        setTimeLeft(left);
        return;
      }
      playChime(soundEnabled);
      setPhaseIndex((idx) => {
        if (idx < GROUP_STUDY_PHASES.length - 1) {
          const n = idx + 1;
          toast(L(`Berpindah ke ${GROUP_STUDY_PHASES[n].title}`, `Moving to ${tr(GROUP_STUDY_PHASES[n].title)}`));
          setTimeLeft(GROUP_STUDY_PHASES[n].durationSec);
          endAt.current = Date.now() + GROUP_STUDY_PHASES[n].durationSec * 1000;
          return n;
        }
        setRunning(false);
        setTimeLeft(0);
        toast(L('Sesi Group Belajar 45 menit selesai! Puji Tuhan!', 'The 45-minute group study session is finished! Praise the Lord!'));
        return idx;
      });
    }, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, soundEnabled]);

  const jumpTo = (idx) => {
    setRunning(false);
    setPhaseIndex(idx);
    setTimeLeft(GROUP_STUDY_PHASES[idx].durationSec);
  };
  return {
    phaseIndex,
    timeLeft,
    running,
    setRunning,
    jumpTo,
    reset: () => jumpTo(0),
    soundEnabled,
    setSoundEnabled,
    memberCount,
    setMemberCount
  };
}

// ---------------- Status sinkron ----------------
function SyncPill({ store, onClick }) {
  const map = {
    live: { cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', icon: Wifi, label: 'Live' },
    polling: { cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300', icon: RefreshCw, label: L('Sinkron', 'Syncing') },
    connecting: { cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300', icon: Loader2, label: L('Menghubungkan', 'Connecting'), spin: true },
    offline: { cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', icon: WifiOff, label: 'Offline' },
    error: { cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300', icon: CloudOff, label: L('Gangguan', 'Connection issue') },
    local: { cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300', icon: Radio, label: L('Lokal', 'Local') },
    idle: { cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300', icon: Loader2, label: '...', spin: true }
  };
  const s = map[store.status] || map.idle;
  const Icon = s.icon;
  return (
    <button onClick={onClick} className={cx('inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-3 text-sm font-extrabold transition hover:brightness-95', s.cls)} title={L('Pusat Sinkron & Aktivitas', 'Sync & Activity Center')}>
      <Icon className={cx('h-4 w-4', s.spin && 'animate-spin')} />
      <span className="hidden sm:inline">{s.label}</span>
      {store.pendingCount > 0 && <span className="rounded-full bg-amber-500 px-1.5 text-[11px] text-white">{store.pendingCount}</span>}
    </button>
  );
}

// ---------------- Sidebar ----------------
function Sidebar({ nav, route, go, collapsed, isAdmin, onNewMenu, metrics, onClose, mobile, extra, isPeserta }) {
  const { theme } = React.useContext(ThemeContext);
  return (
    <nav className="flex h-full flex-col gap-1.5 overflow-y-auto p-3" aria-label={L('Menu utama', 'Main menu')}>
      {mobile && (
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-lg font-black text-slate-900 dark:text-white">Menu</span>
          <div className="flex items-center gap-1">
            {extra}
            <IconBtn icon={X} label={L('Tutup menu', 'Close menu')} tone="plain" onClick={onClose} />
          </div>
        </div>
      )}
      {nav.map((item) => {
        const active = route.tab === item.id;
        const Icon = item.icon;
        return (
          <div key={item.id}>
            <button
              onClick={() => go(item.id)}
              title={collapsed ? item.label : undefined}
              className={cx(
                'group flex min-h-12 w-full items-center gap-3 rounded-2xl px-2.5 text-left text-[15px] font-bold transition',
                active ? 'bg-white/90 text-slate-900 shadow-lg shadow-indigo-500/10 dark:bg-white/10 dark:text-white' : 'text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/5',
                collapsed && 'justify-center px-0'
              )}
            >
              <span className="relative shrink-0">
                <GradIcon icon={Icon} gradient={item.gradient} size="sm" className={cx(!active && 'opacity-85 group-hover:opacity-100')} />
                {collapsed && item.badge ? <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[11px] font-black text-white ring-2 ring-white dark:ring-slate-900">{item.badge}</span> : null}
              </span>
              {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
              {!collapsed && item.badge ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  {item.badge}
                </span>
              ) : null}
              {!collapsed && item.subs && <ChevronRight className={cx('h-4 w-4 shrink-0 transition', active && 'rotate-90')} />}
            </button>
            {!collapsed && active && item.subs && (
              <div className="ml-6 mt-1 space-y-0.5 border-l-2 border-indigo-500/20 pl-3">
                {item.subs.map((s) => {
                  const SubIcon = s.icon;
                  const subActive = (route.sub || item.subs[0].id) === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => go(item.id, s.id)}
                      className={cx(
                        'flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-sm font-bold transition',
                        subActive ? cx('bg-gradient-to-r text-white shadow', theme.primary) : 'text-slate-500 hover:bg-white/60 dark:text-slate-400 dark:hover:bg-white/5'
                      )}
                    >
                      <SubIcon className="h-4 w-4" /> {s.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      {isAdmin && (
        <button
          onClick={onNewMenu}
          title={L('Tambah Menu Baru', 'Add New Menu')}
          className={cx(
            'mt-1 flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-dashed border-indigo-400/40 px-2.5 text-[15px] font-bold text-indigo-600 transition hover:bg-indigo-500/10 dark:text-indigo-300',
            collapsed && 'justify-center px-0'
          )}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10">
            <Plus className="h-5 w-5" />
          </span>
          {!collapsed && L('Tambah Menu Baru', 'Add New Menu')}
        </button>
      )}
      <a
        href="/panduan"
        title={L('Panduan penggunaan', 'User guide')}
        className={cx(
          'mt-1 flex min-h-12 w-full items-center gap-3 rounded-2xl px-2.5 text-[15px] font-bold text-slate-600 transition hover:bg-slate-500/10 dark:text-slate-300',
          collapsed && 'justify-center px-0'
        )}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-300">
          <LifeBuoy className="h-5 w-5" />
        </span>
        {!collapsed && L('Panduan Penggunaan', 'User Guide')}
      </a>
      {!collapsed && (
        <Glass className="mt-auto space-y-3 p-4">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">{L('Ringkasan Cepat', 'Quick Summary')}</div>
          {(isPeserta
            ? [
                [L('Barang Bawaan', 'Packing list'), metrics.packingPct, 'from-emerald-400 to-teal-500'],
                [L('Doa Persiapan', 'Preparation prayer'), metrics.prayerPct, 'from-pink-400 to-rose-500']
              ]
            : [
                ['FTTI', metrics.ministryPct, 'from-amber-400 to-orange-500'],
                [L('Packing', 'Packing'), metrics.packingPct, 'from-emerald-400 to-teal-500'],
                [L('Doa', 'Prayer'), metrics.prayerPct, 'from-pink-400 to-rose-500']
              ]
          ).map(([lbl, v, g]) => (
            <div key={lbl}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">{lbl}</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-100">{v}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                <div className={cx('h-full rounded-full bg-gradient-to-r', g)} style={{ width: `${v}%` }} />
              </div>
            </div>
          ))}
        </Glass>
      )}
    </nav>
  );
}

// ---------------- Pencarian global ----------------
const SEARCH_TYPE_EN = { 'PPT Kidung': 'Hymn PPT', Berita: 'Message', Jadwal: 'Schedule', Packing: 'Packing', Menu: 'Menu' };

function SearchModal({ open, onClose, shared, go, openHymn, openBerita, isPeserta }) {
  const [q, setQ] = useState('');
  const lang = getLang();
  useEffect(() => {
    if (!open) setQ('');
  }, [open]);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out = [];
    shared.hymnsPpt.forEach((h) => {
      if ([h.title, tr(h.title), h.code, ...h.slides.map((x) => x.text)].some((t) => t.toLowerCase().includes(s))) out.push({ type: 'PPT Kidung', title: `${h.code} — ${tr(h.title)}`, sub: tr(h.note), run: () => openHymn(h.id) });
    });
    BERITA_DATA.forEach((b) => {
      if ([b.title, tr(b.title), b.fokus, b.verses].some((t) => t.toLowerCase().includes(s))) out.push({ type: 'Berita', title: tr(b.title), sub: tr(b.verses), run: () => openBerita(b.id) });
    });
    (isPeserta ? shared.schedule : scheduleFor(shared.schedule, 'team')).forEach((x) => {
      if ([x.title, tr(x.title), x.detail, x.time].some((t) => t.toLowerCase().includes(s))) out.push({ type: 'Jadwal', title: `${x.time} • ${tr(x.title)}`, sub: tr(x.detail), run: () => go('flow', 'schedule', { day: x.day }) });
    });
    shared.packing.forEach((p) => {
      if ([p.name, tr(p.name)].some((t) => t.toLowerCase().includes(s))) out.push({ type: 'Packing', title: tr(p.name), sub: tr(p.cat), run: () => go('prep', 'packing') });
    });
    shared.customMenus.forEach((m) => {
      if ([m.name, m.description, ...m.blocks.map((b) => `${b.title} ${b.body} ${b.items.map((i) => i.text || i.label).join(' ')}`)].some((t) => t.toLowerCase().includes(s)))
        out.push({ type: 'Menu', title: tr(m.name), sub: tr(m.description), run: () => go(`custom:${m.id}`) });
    });
    return out.slice(0, 14);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, shared, go, openHymn, openBerita, isPeserta, lang]);

  return (
    <Modal open={open} onClose={onClose} title={L('Pencarian Cepat', 'Quick Search')} icon={Search} gradient="from-indigo-500 to-violet-600">
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={L('Ketik: S. 603, Berita 3, Jas, Bus, Grouping...', 'Type: S. 603, Bus, Grouping...')}
        className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 text-base outline-none focus:ring-4 focus:ring-indigo-500/30 dark:border-white/10 dark:bg-slate-950/40 dark:text-white"
      />
      <div className="mt-4 space-y-2">
        {!q.trim() && <EmptyState>{L('Cari judul kidung, lirik, ayat, jadwal sesi, barang bawaan, atau menu kustom.', 'Search hymn titles, lyrics, verses, session schedule, packing items, or custom menus.')}</EmptyState>}
        {q.trim() && results.length === 0 && <EmptyState>{L(`Tidak ada hasil untuk "${q}".`, `No results for "${q}".`)}</EmptyState>}
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => {
              r.run();
              onClose();
            }}
            className="flex w-full items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/50 p-3 text-left transition hover:border-indigo-400 dark:border-white/10 dark:bg-white/5"
          >
            <Pill className="mt-0.5 shrink-0 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">{L(r.type, SEARCH_TYPE_EN[r.type])}</Pill>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-bold text-slate-900 dark:text-white">{r.title}</div>
              {r.sub && <div className="truncate text-sm text-slate-500 dark:text-slate-400">{r.sub}</div>}
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

// ---------------- Pusat sinkron & aktivitas ----------------
function SyncCenter({ open, onClose, store, shared, toast, isAdmin, openAdmin, go, isPeserta }) {
  const tick = useTick(20_000);
  const members = Object.entries(shared.presence)
    .filter(([, p]) => p && !p.offline && tick - (p.lastSeen || 0) < 5 * 60_000)
    .sort((a, b) => (b[1].lastSeen || 0) - (a[1].lastSeen || 0));
  const statusText = {
    live: L('Terhubung live (streaming < 1 detik)', 'Connected live (streaming < 1 second)'),
    polling: L('Terhubung (sinkron berkala)', 'Connected (periodic sync)'),
    connecting: L('Menghubungkan ke Cloud...', 'Connecting to the Cloud...'),
    offline: L('Perangkat offline — perubahan diantrikan', 'Device offline — changes are queued'),
    error: store.statusDetail || L('Gangguan koneksi', 'Connection issue'),
    local: L('Mode Lokal — sinkron antar-tab di perangkat ini', 'Local mode — syncs between tabs on this device'),
    idle: L('Memeriksa...', 'Checking...')
  }[store.status];

  return (
    <Modal open={open} onClose={onClose} size="lg" title={L('Pusat Sinkron & Aktivitas Live', 'Live Sync & Activity Center')} icon={Activity} gradient="from-emerald-400 to-cyan-600">
      <div className={cx('grid gap-4', !isPeserta && 'md:grid-cols-3')}>
        <Inset className={cx('p-4', !isPeserta && 'md:col-span-2')}>
          <div className="text-sm font-bold text-slate-500 dark:text-slate-400">{L('Status Koneksi', 'Connection Status')}</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{statusText}</div>
          <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {store.mode === 'secure' ? L(`Cloud aman • Ruang ${store.serverInfo?.room}`, `Secure cloud • Room ${store.serverInfo?.room}`) : store.reason}
            {store.lastSyncAt ? L(` • Sinkron terakhir ${relativeTime(store.lastSyncAt)}`, ` • Last sync ${relativeTime(store.lastSyncAt)}`) : ''}
            {store.pendingCount ? L(` • ${store.pendingCount} perubahan menunggu dikirim`, ` • ${store.pendingCount} changes waiting to be sent`) : ''}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn
              size="sm"
              variant="soft"
              icon={RefreshCw}
              onClick={async () => {
                const ok = await store.refresh();
                toast(ok ? L('Data terbaru berhasil ditarik.', 'Latest data loaded.') : L('Gagal menghubungi Cloud.', 'Could not reach the Cloud.'));
              }}
            >
              {L('Sinkron Sekarang', 'Sync Now')}
            </Btn>
            {isAdmin && (
              <Btn
                size="sm"
                variant="ghost"
                onClick={() => {
                  onClose();
                  openAdmin('cloud');
                }}
              >
                {L('Pengaturan Cloud', 'Cloud Settings')}
              </Btn>
            )}
          </div>
        </Inset>
        {!isPeserta && (
        <Inset className="flex flex-col p-4">
          <div className="text-sm font-bold text-slate-500 dark:text-slate-400">{L('Online Sekarang', 'Online Now')} ({members.length})</div>
          <div className="mt-2 flex-1 space-y-1.5">
            {members.length === 0 && <div className="text-sm text-slate-500">—</div>}
            {members.slice(0, 6).map(([k, p]) => (
              <div key={k} className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-500" />
                <span className="truncate font-bold text-slate-800 dark:text-slate-100">{p.name}</span>
                <span className="truncate text-xs text-slate-400">{tr(ROLE_LABELS[p.roleId])}</span>
              </div>
            ))}
          </div>
          <Btn
            size="sm"
            variant="ghost"
            icon={Radar}
            className="mt-3"
            onClick={() => {
              onClose();
              go('team');
            }}
          >
            {L('Lihat Anggota Live', 'View Live Members')}
          </Btn>
        </Inset>
        )}
      </div>
      {isPeserta ? (
        <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {L('Jadwal, pengumuman, dan materi diperbarui otomatis dari panitia. Tekan ', 'The schedule, announcements, and materials are updated automatically by the committee. Tap ')}
          <b>{L('Sinkron Sekarang', 'Sync Now')}</b>
          {L(' bila ingin memastikan data terbaru.', ' to make sure you have the latest data.')}
        </p>
      ) : (
        <>
          <div className="mb-2 mt-5 text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L('Log Aktivitas Tim', 'Team Activity Log')}</div>
          <ActivityFeed initial={15} step={30} />
        </>
      )}
    </Modal>
  );
}

const BANNER_TONES = {
  info: 'from-sky-500 to-indigo-600',
  success: 'from-emerald-500 to-teal-600',
  warning: 'from-amber-400 to-orange-500 text-slate-950',
  danger: 'from-rose-500 to-red-600'
};

// ============================================================================
export default function App() {
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(null);
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3400);
  }, []);

  const store = useTeamStore({ notify: toast });
  const { lang } = useLang(); // gambar ulang seluruh aplikasi saat bahasa diganti
  const translations = store.shared.translations;
  useEffect(() => setContentOverrides(translations), [translations]);
  const { personal, update, replace: replacePersonal } = usePersonal();
  // Peran terbatas (Peserta & PIC Bus) memakai tampilan peserta
  const isPeserta = isLimitedRole(store.session?.roleId);
  const isBusPic = store.session?.roleId === 'bus';
  const busGroup = personal.busGroup || (isBusPic ? 'jakarta' : '');
  const updateReady = useUpdateAvailable();
  // Ingat panel masuk terakhir di perangkat ini (tim ⇄ peserta) untuk saat logout berikutnya
  useEffect(() => {
    if (!store.session?.roleId) return;
    writeLocal(LS_ENTRY, store.session.roleId === 'peserta' ? 'peserta' : 'team');
    // tautan panel masuk (#/peserta, #/p, #/tim) dirapikan menjadi #/home setelah masuk
    if (/^#\/?(peserta|p|tim)(\/|$)/.test(window.location.hash)) window.history.replaceState(null, '', '#/home');
  }, [store.session?.roleId]);
  // Rekap jumlah pilihan bus (anonim): kirim pilihan peserta sekali per perubahan
  const sentGroupKey = store.session?.roleId === 'peserta' && store.mode === 'secure' && personal.busGroup ? `${store.session.memberKey}|${personal.busGroup}` : '';
  useEffect(() => {
    if (!sentGroupKey || readLocal(LS_GROUP_SENT, '') === sentGroupKey || !navigator.onLine) return undefined;
    const t = setTimeout(async () => {
      const res = await store.sendBusGroup(personal.busGroup);
      if (res.ok) writeLocal(LS_GROUP_SENT, sentGroupKey);
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentGroupKey, store.online]);
  // Peserta hanya menerima konten untuk semua/peserta — data internal tim disaring di sini
  const shared = useMemo(
    () => (isPeserta ? filterForPeserta(store.shared, { busGroup }) : store.shared),
    [isPeserta, store.shared, busGroup]
  );
  const theme = APP_THEMES[shared.event.theme] || APP_THEMES.aurora;
  const isDark = personal.darkMode;
  const timer = useGroupTimer(toast);

  const [route, setRoute] = useState(parseHash);
  const [routeParams, setRouteParams] = useState(null);
  // Dibuka dari QR Kartu Minat (#/ftti): peserta langsung ke formulir tanpa menu aplikasi
  const [minatFocus, setMinatFocus] = useState(() => /^#\/?ftti\/?$/.test(window.location.hash || ''));
  const [hymnSel, setHymnSel] = useState({ id: 's603', fullscreen: false });
  const [beritaSel, setBeritaSel] = useState(1);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [bannerHidden, setBannerHidden] = useState('');

  useEffect(() => {
    if (minatFocus && route.tab !== 'ftti') setMinatFocus(false);
  }, [minatFocus, route.tab]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0b1020' : '#eef2ff');
  }, [isDark]);

  useEffect(() => {
    document.title = `${shared.event.appName} — ${tr(shared.event.title)}`;
  }, [shared.event.appName, shared.event.title, lang]);

  const go = useCallback((tab, sub = '', params = null) => {
    setRouteParams(params);
    const hash = `#/${encodeURIComponent(tab)}${sub ? `/${encodeURIComponent(sub)}` : ''}`;
    if (window.location.hash !== hash) window.location.hash = hash;
    else setRoute(parseHash());
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openHymn = useCallback(
    (id, fullscreen = false) => {
      if (id) setHymnSel({ id, fullscreen });
      go('ppt', 'presenter');
    },
    [go]
  );
  const openBerita = useCallback(
    (id) => {
      setBeritaSel(id);
      go('ppt', 'berita');
    },
    [go]
  );
  const openAdmin = useCallback((tab = 'event', menuId = null) => go('admin', tab, menuId ? { menuId } : null), [go]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const metrics = useMemo(
    () => computeMetrics(isPeserta ? shared : { ...shared, schedule: scheduleFor(shared.schedule, 'team') }, personal),
    [shared, personal, isPeserta]
  );
  const role = TEAM_ROLES.find((r) => r.id === store.session?.roleId) || TEAM_ROLES[TEAM_ROLES.length - 1];
  const isAdmin = store.session?.roleId === 'koordinator';
  const navTick = useTick(30_000);
  const onlineCount = useMemo(() => countOnline(shared.presence, navTick), [shared.presence, navTick]);

  const nav = useMemo(
    () => [
      ...(isBusPic ? BUS_PIC_NAV : isPeserta ? PESERTA_NAV : teamNav(isAdmin, onlineCount)).map(navT),
      ...shared.customMenus.map((m) => ({ id: `custom:${m.id}`, label: tr(m.name), short: tr(m.name), icon: iconByName(m.icon), gradient: gradientOf(m.color) }))
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shared.customMenus, onlineCount, isPeserta, isBusPic, isAdmin, lang]
  );
  const barNav = (isBusPic ? BUS_PIC_NAV : isPeserta ? PESERTA_NAV : BASE_NAV).filter((t) => !t.noBar).map(navT);
  // Peserta: tab di luar akses dialihkan ke beranda (menu kustom yang terlihat tetap boleh)
  const allowedForPeserta =
    (isBusPic ? BUS_PIC_TABS : PESERTA_TABS).has(route.tab) || (route.tab.startsWith('custom:') && shared.customMenus.some((m) => `custom:${m.id}` === route.tab));
  const tab = isPeserta && !allowedForPeserta ? 'home' : route.tab;

  const currentNav = nav.find((n) => n.id === tab) || (tab === 'admin' ? null : nav[0]);
  const sub = currentNav?.subs ? route.sub || currentNav.subs[0].id : route.sub;

  const ctx = {
    store,
    shared,
    personal,
    update,
    replacePersonal,
    metrics,
    theme,
    isDark,
    role,
    isPeserta,
    go,
    route,
    routeParams,
    toast,
    timer,
    hymnSel,
    setHymnSel,
    beritaSel,
    setBeritaSel,
    openHymn,
    openBerita,
    openAdmin,
    openSync: () => setSyncOpen(true),
    openSearch: () => setSearchOpen(true),
    openEmergency: () => setEmergencyOpen(true)
  };

  const background = (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/60 to-rose-50/50 dark:from-[#070b1a] dark:via-[#0b1124] dark:to-[#140a1f]">
      <div className={cx('absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full blur-3xl', theme.blobA)} />
      <div className={cx('absolute -right-24 top-1/4 h-[26rem] w-[26rem] rounded-full blur-3xl', theme.blobB)} />
      <div className={cx('absolute -bottom-40 left-1/3 h-[30rem] w-[30rem] rounded-full blur-3xl', theme.blobC)} />
    </div>
  );

  const themeValue = useMemo(() => ({ theme, isDark }), [theme, isDark]);

  if (!store.session) {
    return (
      <ThemeContext.Provider value={themeValue}>
        {background}
        <LoginScreen store={store} event={shared.event} theme={theme} personal={personal} update={update} />
        {toastMsg && <Toast msg={toastMsg} />}
      </ThemeContext.Provider>
    );
  }

  // Tampilan fokus Kartu Minat: hanya formulir + e-card, tanpa sidebar, jadwal, atau pilihan bus
  if (isPeserta && minatFocus && tab === 'ftti') {
    return (
      <ThemeContext.Provider value={themeValue}>
        <AppContext.Provider value={ctx}>
          {background}
          <div className="min-h-[100dvh] text-slate-900 dark:text-slate-100">
            <header className="sticky top-0 z-40 border-b border-white/60 bg-white/70 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/60">
              <div className="mx-auto flex w-full max-w-4xl items-center gap-2 px-3 py-2.5 sm:px-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-[15px] font-black">{L('Kartu Minat FTTI', 'FTTI Interest Card')}</div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {L('Masuk sebagai', 'Signed in as')} <b className="text-slate-700 dark:text-slate-200">{store.session.name}</b>
                  </div>
                </div>
                <LangToggle />
                <Btn size="sm" variant="ghost" icon={LogOut} onClick={() => store.logout()} data-testid="minat-switch" title={L('Bukan Anda? Keluar & ganti orang', 'Not you? Sign out & switch person')} aria-label={L('Bukan Anda? Keluar & ganti orang', 'Not you? Sign out & switch person')}>
                  <span className="hidden sm:inline">{L('Bukan Anda?', 'Not you?')}</span>
                </Btn>
              </div>
            </header>
            <main className="mx-auto w-full max-w-4xl px-3 py-5 sm:px-5 sm:py-7">
              <Suspense fallback={<Glass className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> {L('Memuat...', 'Loading...')}</Glass>}>
                <MinatView />
              </Suspense>
              <div className="mt-8 border-t border-slate-200/70 pt-4 text-center dark:border-white/10">
                <button type="button" onClick={() => go('home')} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline dark:text-slate-400">
                  {L('Peserta SPPN? Buka aplikasi lengkap (jadwal, kidung, bus)', 'SPPN participant? Open the full app (schedule, hymns, bus)')} <ChevronRight className="h-4 w-4" />
                </button>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {L('Akun Anda = nama + nomor WhatsApp. Pindai QR ini lagi kapan saja, atau masuk dari HP lain dengan nama & nomor yang sama, untuk melihat dan memperbarui Kartu Minat Anda.', 'Your account = name + WhatsApp number. Scan this QR again anytime, or sign in from another phone with the same name & number, to view and update your Interest Card.')}
                </p>
              </div>
            </main>
          </div>
          {toastMsg && <Toast msg={toastMsg} />}
        </AppContext.Provider>
      </ThemeContext.Provider>
    );
  }

  const collapsed = personal.sidebarCollapsed;
  const banner = shared.event.banner;
  const showBanner = banner.enabled && banner.text && bannerHidden !== banner.text;

  let page;
  if (isPeserta) {
    if (tab.startsWith('custom:')) page = <CustomMenuView menuId={tab.slice(7)} />;
    else if (tab === 'flow') page = <ScheduleView />;
    else if (tab === 'buscheck') page = <BusCheckView />;
    else if (tab === 'ftti') page = <MinatView />;
    else if (tab === 'ppt') page = sub === 'berita' ? <BeritaView /> : <PptView />;
    else if (tab === 'prep') page = sub === 'transport' ? <TransportView /> : sub === 'rules' ? <RulesView /> : <PackingView />;
    else page = <PesertaHome />;
  } else if (route.tab === 'admin') page = <AdminStudio tab={route.sub} params={routeParams} />;
  else if (route.tab.startsWith('custom:')) page = <CustomMenuView menuId={route.tab.slice(7)} />;
  else if (route.tab === 'flow') page = sub === 'timer' ? <TimerView /> : sub === 'room' ? <RoomView /> : <ScheduleView />;
  else if (route.tab === 'ftti') page = sub === 'minat' ? <MinatView /> : <FttiView />;
  else if (route.tab === 'team') page = <MembersView />;
  else if (route.tab === 'buscheck' && isAdmin) page = <BusCheckView />;
  else if (route.tab === 'redaksi' && isAdmin) page = <RedaksiView />;
  else if (route.tab === 'ppt') page = sub === 'berita' ? <BeritaView /> : <PptView />;
  else if (route.tab === 'prep') page = sub === 'transport' ? <TransportView /> : sub === 'rules' ? <RulesView /> : <PackingView />;
  else page = <HomeView />;

  const sectionTitles = isPeserta
    ? {
        ppt: [L('Kidung & Materi', 'Hymns & Materials'), L('Lirik kidung, 5 berita, dan handout digital SPPN 2026.', 'Hymn lyrics, the 5 messages, and the SPPN 2026 digital handout.')],
        prep: [L('Persiapan Peserta', 'Participant Preparation'), L('Barang bawaan, larangan, bus, lokasi & tata tertib.', 'Packing list, prohibited items, bus, location & rules.')]
      }
    : {
        flow: [L('Aktivitas Lapangan', 'Field Activities'), L('Jadwal harian, Timer Group 45\', dan pendampingan kamar.', "Daily schedule, Group Timer 45', and room shepherding.")],
        ppt: [L('PPT Kidung & 5 Berita', 'Hymn PPT & 5 Messages'), L('Presentasi kidung siap proyektor + outline berita interaktif.', 'Projector-ready hymn slides + interactive message outlines.')],
        prep: [L('Persiapan & Info Penting', 'Preparation & Key Info'), L('Checklist tas, larangan, bus, lokasi, kontak & tata tertib.', 'Bag checklist, prohibited items, bus, location, contacts & rules.')]
      };

  return (
    <ThemeContext.Provider value={themeValue}>
      <AppContext.Provider value={ctx}>
        {background}
        <div className="min-h-[100dvh] text-slate-900 dark:text-slate-100">
          {/* HEADER */}
          <header className="sticky top-0 z-40 border-b border-white/60 bg-white/60 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/55">
            <div className="mx-auto flex w-full max-w-[1640px] items-center gap-2 px-3 py-2.5 sm:px-5 lg:px-8">
              <IconBtn
                icon={collapsed ? PanelLeftOpen : PanelLeftClose}
                label={collapsed ? L('Buka sidebar', 'Open sidebar') : L('Lipat sidebar', 'Collapse sidebar')}
                className="hidden md:inline-flex"
                onClick={() => update('sidebarCollapsed', !collapsed)}
              />
              <IconBtn icon={Menu} label={L('Buka menu', 'Open menu')} className="md:hidden" onClick={() => setDrawer(true)} />
              <button onClick={() => go('home')} className="flex min-w-0 items-center gap-2.5 text-left">
                <span className="hidden sm:inline-flex">
                  <GradIcon icon={LayoutDashboard} gradient={theme.primary} size="sm" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-base font-black tracking-tight">{shared.event.appName}</div>
                  <div className="max-w-[46vw] truncate text-xs font-semibold text-slate-500 dark:text-slate-400 sm:max-w-none">
                    {store.session.name} • {tr(role.label)}
                  </div>
                </div>
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                className="ml-auto hidden min-h-11 w-full max-w-sm items-center justify-between rounded-2xl border border-slate-200/80 bg-white/60 px-3.5 text-sm text-slate-500 transition hover:border-indigo-400 dark:border-white/10 dark:bg-white/5 lg:flex"
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="h-4 w-4" /> {L('Cari kidung, berita, jadwal...', 'Search hymns, messages, schedule...')}
                </span>
                <kbd className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-bold dark:bg-white/10">Ctrl K</kbd>
              </button>
              <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5 lg:ml-2">
                <IconBtn icon={Search} label={L('Cari', 'Search')} className="lg:hidden" onClick={() => setSearchOpen(true)} />
                <SyncPill store={store} onClick={() => setSyncOpen(true)} />
                {isAdmin && (
                  <Btn icon={Wand2} className="hidden sm:inline-flex" onClick={() => openAdmin(route.tab === 'admin' ? route.sub || 'event' : 'event')}>
                    <span className="hidden xl:inline">Admin Studio</span>
                    <span className="xl:hidden">Admin</span>
                  </Btn>
                )}
                {isAdmin && <IconBtn icon={Wand2} label="Admin Studio" className="sm:hidden" onClick={() => openAdmin('event')} />}
                {/* HP sempit: hanya tombol bahasa tujuan yang tampil (ID ⇄ EN) agar header tetap muat */}
                <LangToggle className={cx('max-sm:[&>[aria-pressed=true]]:hidden', isAdmin && 'hidden sm:inline-flex')} />
                <IconBtn icon={isDark ? Sun : Moon} label={L('Ganti tema terang/gelap', 'Switch light/dark theme')} className="hidden sm:inline-flex" onClick={() => update('darkMode', !isDark)} />
                <IconBtn
                  icon={LogOut}
                  label={L('Ganti peran / keluar', 'Switch role / sign out')}
                  onClick={() => {
                    if (store.pendingCount && !window.confirm(L('Masih ada perubahan yang belum terkirim. Tetap keluar?', 'Some changes have not been sent yet. Sign out anyway?'))) return;
                    store.logout();
                    toast(L('Anda telah keluar dari sesi peran.', 'You have signed out of your role session.'));
                  }}
                />
              </div>
            </div>
            {showBanner && (
              <div className={cx('bg-gradient-to-r text-white', BANNER_TONES[banner.tone] || BANNER_TONES.info)}>
                <div className="mx-auto flex w-full max-w-[1640px] items-center gap-3 px-3 py-2.5 sm:px-5 lg:px-8">
                  <Megaphone className="h-5 w-5 shrink-0" />
                  <p className="min-w-0 flex-1 text-[15px] font-bold leading-snug">{tr(banner.text)}</p>
                  <button aria-label={L('Sembunyikan pengumuman', 'Hide announcement')} onClick={() => setBannerHidden(banner.text)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl hover:bg-black/10">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
            {updateReady && (
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
                <div className="mx-auto flex w-full max-w-[1640px] items-center gap-3 px-3 py-2 sm:px-5 lg:px-8">
                  <RefreshCw className="h-5 w-5 shrink-0" />
                  <p className="min-w-0 flex-1 text-sm font-bold leading-snug">{L('Versi baru aplikasi tersedia.', 'A new version of the app is available.')}</p>
                  <button onClick={applyUpdate} className="min-h-9 shrink-0 rounded-xl bg-white/20 px-3 text-sm font-extrabold hover:bg-white/30">
                    {L('Muat ulang', 'Reload')}
                  </button>
                </div>
              </div>
            )}
          </header>

          <div className="mx-auto flex w-full max-w-[1640px] gap-5 px-3 pb-28 pt-5 sm:px-5 md:pb-10 lg:gap-7 lg:px-8">
            {/* SIDEBAR DESKTOP/TABLET */}
            <aside className={cx('hidden shrink-0 transition-[width] duration-300 md:block', collapsed ? 'w-[76px]' : 'w-64 xl:w-72')}>
              <div className="sticky top-24 h-[calc(100dvh-7rem)]">
                <Glass className="h-full overflow-hidden">
                  <Sidebar nav={nav} route={{ ...route, tab }} go={go} collapsed={collapsed} isAdmin={isAdmin} isPeserta={isPeserta} onNewMenu={() => openAdmin('menus')} metrics={metrics} />
                </Glass>
              </div>
            </aside>

            {/* KONTEN */}
            <main className="min-w-0 flex-1 space-y-5">
              {sectionTitles[tab] && currentNav?.subs && (
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center gap-3.5">
                    <GradIcon icon={currentNav.icon} gradient={currentNav.gradient} size="lg" />
                    <div>
                      <h1 className="text-2xl font-black tracking-tight sm:text-[28px]">{sectionTitles[tab][0]}</h1>
                      <p className="text-[15px] text-slate-500 dark:text-slate-400">{sectionTitles[tab][1]}</p>
                    </div>
                  </div>
                  <Segmented options={currentNav.subs} value={sub} onChange={(id) => go(route.tab, id)} />
                </div>
              )}
              <Suspense
                fallback={
                  <Glass className="flex items-center justify-center gap-2 p-10 text-slate-500">
                    <Loader2 className="h-5 w-5 animate-spin" /> {L('Memuat...', 'Loading...')}
                  </Glass>
                }
              >
                {page}
              </Suspense>
            </main>
          </div>

          {/* DRAWER HP */}
          {drawer && (
            <div className="fixed inset-0 z-[60] md:hidden">
              <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
              <div className="absolute inset-y-0 left-0 w-[86vw] max-w-sm border-r border-white/50 bg-white/90 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/95">
                <Sidebar nav={nav} route={{ ...route, tab }} go={go} collapsed={false} isAdmin={isAdmin} isPeserta={isPeserta} onNewMenu={() => openAdmin('menus')} metrics={metrics}
                  mobile
                  onClose={() => setDrawer(false)}
                  extra={
                    <>
                      {isAdmin && <LangToggle className="sm:hidden" />}
                      <IconBtn icon={isDark ? Sun : Moon} label={L('Ganti tema terang/gelap', 'Switch light/dark theme')} tone="plain" onClick={() => update('darkMode', !isDark)} />
                    </>
                  }
                />
              </div>
            </div>
          )}

          {/* NAVIGASI BAWAH HP */}
          <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/60 bg-white/80 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/85 md:hidden">
            <div className="grid grid-cols-5 gap-1">
              {barNav.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => go(t.id)}
                    className={cx('flex min-h-14 flex-col items-center justify-center rounded-2xl text-[11px] font-extrabold transition', active ? cx('bg-gradient-to-br text-white shadow-lg', t.gradient) : 'text-slate-500 dark:text-slate-400')}
                  >
                    <Icon className="mb-0.5 h-5 w-5" />
                    <span className="max-w-full truncate px-1">{t.short || t.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* MINI TIMER */}
          {!isPeserta && timer.running && !(route.tab === 'flow' && sub === 'timer') && (
            <button
              onClick={() => go('flow', 'timer')}
              className={cx('fixed bottom-24 right-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r px-4 text-sm font-bold text-white shadow-2xl md:bottom-6', theme.primary)}
            >
              <Clock className="h-4 w-4 animate-pulse" /> {tr(GROUP_STUDY_PHASES[timer.phaseIndex].short)}: <span className="font-mono font-black">{formatTimer(timer.timeLeft)}</span>
            </button>
          )}
        </div>

        <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} shared={shared} go={go} openHymn={openHymn} openBerita={openBerita} isPeserta={isPeserta} />
        <SyncCenter open={syncOpen} onClose={() => setSyncOpen(false)} store={store} shared={shared} toast={toast} isAdmin={isAdmin} openAdmin={openAdmin} go={go} isPeserta={isPeserta} />
        <Modal open={emergencyOpen} onClose={() => setEmergencyOpen(false)} title={L('Kontak Darurat Panitia', 'Committee Emergency Contacts')} icon={Phone} gradient="from-rose-500 to-red-600">
          <ContactGrid contacts={shared.contacts} />
        </Modal>
        {toastMsg && <Toast msg={toastMsg} />}
      </AppContext.Provider>
    </ThemeContext.Provider>
  );
}

function Toast({ msg }) {
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-3 bottom-24 z-[90] mx-auto max-w-md rounded-2xl bg-slate-900/95 px-4 py-3 text-center text-[15px] font-bold text-white shadow-2xl backdrop-blur md:bottom-6">
      {msg}
    </div>
  );
}

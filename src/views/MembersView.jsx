// ============================================================================
// ANGGOTA LIVE — siapa saja yang aktif (terlihat seluruh tim, real-time).
// Koordinator dapat menghapus anggota terdaftar (sesi anggota tsb. ikut dicabut).
// ============================================================================
import React, { useMemo, useState } from 'react';
import { Radar, Search, Trash2, UserX, Wifi, Clock, Users, ShieldCheck, Info } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Inset, Btn, IconBtn, PageHeader, Pill, TextInput, Segmented, EmptyState, Modal } from '../components/ui.jsx';
import { ROLE_META, useTick } from '../components/ActivityFeed.jsx';
import { cx, relativeTime } from '../lib/utils.js';
import { ROLE_IDS } from '../../shared/permissions.js';

export const ONLINE_MS = 5 * 60_000; // heartbeat tiap 2 menit → toleransi 5 menit
const RECENT_MS = 24 * 60 * 60_000;

export function memberStatus(p, now) {
  const age = now - (p?.lastSeen || 0);
  if (!p?.offline && age < ONLINE_MS) return 'online';
  if (age < RECENT_MS) return 'recent';
  return 'away';
}

export function countOnline(presence, now = Date.now()) {
  return Object.values(presence || {}).filter((p) => p && memberStatus(p, now) === 'online').length;
}

function initials(name) {
  const parts = String(name || '?')
    .replace(/^(sdra?|sdri)\.?\s+/i, '')
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

const STATUS_UI = {
  online: { dot: 'bg-emerald-500', ring: 'ring-emerald-400/60', pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', label: 'Online' },
  recent: { dot: 'bg-amber-400', ring: 'ring-amber-300/50', pill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', label: 'Hari ini' },
  away: { dot: 'bg-slate-400', ring: 'ring-slate-300/40', pill: 'bg-slate-500/10 text-slate-500 dark:text-slate-400', label: 'Tidak aktif' }
};

function StatCard({ icon: Icon, gradient, value, label, hint }) {
  return (
    <Glass className="flex flex-col items-start gap-2 p-3 sm:p-4 xl:flex-row xl:items-center xl:gap-4 xl:p-5">
      <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg sm:h-12 sm:w-12 sm:rounded-2xl', gradient)}>
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <div className="min-w-0">
        <div className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">{value}</div>
        <div className="text-xs font-bold leading-tight text-slate-700 dark:text-slate-200 sm:text-[15px]">{label}</div>
        {hint && <div className="hidden text-xs text-slate-500 dark:text-slate-400 xl:block">{hint}</div>}
      </div>
    </Glass>
  );
}

export default function MembersView() {
  const { shared, store, toast, role } = useApp();
  const isAdmin = role?.id === 'koordinator';
  const now = useTick(15_000);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toRemove, setToRemove] = useState(null);
  const myKey = store.session?.memberKey;

  const members = useMemo(
    () =>
      Object.entries(shared.presence)
        .filter(([, p]) => p && p.name)
        .map(([key, p]) => ({ key, ...p, status: memberStatus(p, now) }))
        .sort((a, b) => {
          const rank = { online: 0, recent: 1, away: 2 };
          return rank[a.status] - rank[b.status] || (b.lastSeen || 0) - (a.lastSeen || 0);
        }),
    [shared.presence, now]
  );

  const counts = useMemo(() => {
    const c = { online: 0, recent: 0, total: members.length, byRole: {} };
    for (const m of members) {
      if (m.status === 'online') c.online += 1;
      if (m.status !== 'away') c.recent += 1;
      c.byRole[m.roleId] = (c.byRole[m.roleId] || 0) + 1;
    }
    return c;
  }, [members]);

  const q = query.trim().toLowerCase();
  const filtered = members.filter(
    (m) =>
      (roleFilter === 'all' || m.roleId === roleFilter) &&
      (statusFilter === 'all' || (statusFilter === 'online' ? m.status === 'online' : m.status !== 'online')) &&
      (!q || m.name.toLowerCase().includes(q))
  );

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Radar}
        gradient="from-lime-400 to-emerald-600"
        title="Anggota Live"
        subtitle="Pantau siapa saja yang sedang aktif di aplikasi — terlihat oleh seluruh tim secara real-time."
      />

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <StatCard icon={Wifi} gradient="from-emerald-400 to-teal-600" value={counts.online} label="Online" hint="aktif ≤ 5 menit terakhir" />
        <StatCard icon={Clock} gradient="from-amber-400 to-orange-600" value={counts.recent} label="Aktif 24 jam" hint="termasuk yang online" />
        <StatCard icon={Users} gradient="from-indigo-500 to-violet-600" value={counts.total} label="Terdaftar" hint="pernah login (30 hari)" />
      </div>

      <Glass className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput className="pl-10" value={query} placeholder="Cari nama anggota..." onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Segmented
            options={[
              { id: 'all', label: `Semua (${counts.total})` },
              { id: 'online', label: `Online (${counts.online})` },
              { id: 'offline', label: 'Tidak online' }
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
        <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
          <button
            onClick={() => setRoleFilter('all')}
            className={cx('min-h-10 shrink-0 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition', roleFilter === 'all' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}
          >
            Semua Peran
          </button>
          {ROLE_IDS.map((rid) => {
            const meta = ROLE_META[rid];
            const active = roleFilter === rid;
            const Icon = meta?.Icon;
            return (
              <button
                key={rid}
                onClick={() => setRoleFilter(active ? 'all' : rid)}
                className={cx(
                  'inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-bold transition',
                  active ? cx('bg-gradient-to-r text-white shadow-lg', meta.gradient) : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                )}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {meta.label}
                <span className={cx('rounded-md px-1.5 text-xs', active ? 'bg-white/25' : 'bg-slate-500/10')}>{counts.byRole[rid] || 0}</span>
              </button>
            );
          })}
        </div>
      </Glass>

      {filtered.length === 0 ? (
        <EmptyState>{members.length ? 'Tidak ada anggota yang cocok dengan filter.' : 'Belum ada anggota yang login.'}</EmptyState>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((m) => {
            const meta = ROLE_META[m.roleId] || ROLE_META.peserta;
            const ui = STATUS_UI[m.status];
            const isMe = m.key === myKey;
            return (
              <Glass key={m.key} className={cx('flex items-center gap-3.5 p-4', isMe && 'ring-2 ring-indigo-400/60')}>
                <div className="relative shrink-0">
                  <span className={cx('flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-black text-white shadow-lg ring-4', meta.gradient, ui.ring)}>
                    {initials(m.name)}
                  </span>
                  <span className={cx('absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-[3px] border-white dark:border-slate-900', ui.dot)}>
                    {m.status === 'online' && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-base font-extrabold text-slate-900 dark:text-white">{m.name}</span>
                    {isMe && <Pill className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">Anda</Pill>}
                    {m.roleId === 'koordinator' && <ShieldCheck className="h-4 w-4 text-amber-500" aria-label="Koordinator" />}
                  </div>
                  <div className="truncate text-sm font-semibold text-slate-500 dark:text-slate-400">{meta.label}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Pill className={ui.pill}>{ui.label}</Pill>
                    <span className="text-xs font-semibold text-slate-400">
                      {m.status === 'online' ? `aktif ${relativeTime(m.lastSeen, now)}` : m.offline ? `keluar ${relativeTime(m.lastSeen, now)}` : `terakhir ${relativeTime(m.lastSeen, now)}`}
                    </span>
                  </div>
                </div>
                {isAdmin && !isMe && <IconBtn icon={Trash2} tone="danger" label={`Hapus ${m.name}`} onClick={() => setToRemove(m)} />}
              </Glass>
            );
          })}
        </div>
      )}

      <Inset className="flex items-start gap-3 p-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
        <span>
          Status diperbarui otomatis ±2 menit sekali selama aplikasi terbuka. Anggota yang menutup aplikasi akan berubah menjadi
          <b> Hari ini</b> setelah 5 menit. {isAdmin && 'Sebagai Koordinator, Anda dapat menghapus anggota dari daftar — sesi mereka langsung berakhir.'}
        </span>
      </Inset>

      <Modal open={Boolean(toRemove)} onClose={() => setToRemove(null)} title="Hapus anggota dari tim?" icon={UserX} gradient="from-rose-500 to-red-600">
        {toRemove && (
          <>
            <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              <b>{toRemove.name}</b> ({ROLE_META[toRemove.roleId]?.label}) akan dihapus dari daftar anggota dan <b>otomatis dikeluarkan</b> dari aplikasi
              dalam ±2 menit.
            </p>
            <p className="mt-3 rounded-2xl bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
              Ia masih bisa login lagi bila mengetahui PIN perannya{toRemove.roleId === 'peserta' ? ' (peran Peserta saat ini terbuka tanpa PIN)' : ''}. Untuk memblokir
              sepenuhnya, ganti PIN peran tersebut di Admin Studio › PIN & Akses.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Btn variant="ghost" onClick={() => setToRemove(null)}>
                Batal
              </Btn>
              <Btn
                variant="danger"
                icon={UserX}
                onClick={() => {
                  store.removeMember(toRemove.key, toRemove.name);
                  toast(`${toRemove.name} dihapus dari daftar anggota.`);
                  setToRemove(null);
                }}
              >
                Ya, Hapus
              </Btn>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

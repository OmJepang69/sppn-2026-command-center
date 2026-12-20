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
import { L, tr } from '../lib/i18n.js';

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
  online: { dot: 'bg-emerald-500', ring: 'ring-emerald-400/60', pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', label: 'Online', en: 'Online' },
  recent: { dot: 'bg-amber-400', ring: 'ring-amber-300/50', pill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', label: 'Hari ini', en: 'Today' },
  away: { dot: 'bg-slate-400', ring: 'ring-slate-300/40', pill: 'bg-slate-500/10 text-slate-500 dark:text-slate-400', label: 'Tidak aktif', en: 'Inactive' }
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
        title={L('Anggota Live', 'Live Members')}
        subtitle={L('Pantau siapa saja yang sedang aktif di aplikasi — terlihat oleh seluruh tim secara real-time.', 'See who is active in the app right now — visible to the whole team in real time.')}
      />

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <StatCard icon={Wifi} gradient="from-emerald-400 to-teal-600" value={counts.online} label="Online" hint={L('aktif ≤ 5 menit terakhir', 'active in the last ≤ 5 minutes')} />
        <StatCard icon={Clock} gradient="from-amber-400 to-orange-600" value={counts.recent} label={L('Aktif 24 jam', 'Active 24 h')} hint={L('termasuk yang online', 'including those online')} />
        <StatCard icon={Users} gradient="from-indigo-500 to-violet-600" value={counts.total} label={L('Terdaftar', 'Registered')} hint={L('pernah login (30 hari)', 'signed in before (30 days)')} />
      </div>

      <Glass className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput className="pl-10" value={query} placeholder={L('Cari nama anggota...', 'Search member name...')} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Segmented
            options={[
              { id: 'all', label: `${L('Semua', 'All')} (${counts.total})` },
              { id: 'online', label: `Online (${counts.online})` },
              { id: 'offline', label: L('Tidak online', 'Not online') }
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
            {L('Semua Peran', 'All roles')}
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
                {tr(meta.label)}
                <span className={cx('rounded-md px-1.5 text-xs', active ? 'bg-white/25' : 'bg-slate-500/10')}>{counts.byRole[rid] || 0}</span>
              </button>
            );
          })}
        </div>
      </Glass>

      {filtered.length === 0 ? (
        <EmptyState>{members.length ? L('Tidak ada anggota yang cocok dengan filter.', 'No members match the filter.') : L('Belum ada anggota yang login.', 'No members have signed in yet.')}</EmptyState>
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
                    {isMe && <Pill className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">{L('Anda', 'You')}</Pill>}
                    {m.roleId === 'koordinator' && <ShieldCheck className="h-4 w-4 text-amber-500" aria-label={L('Koordinator', 'Coordinator')} />}
                  </div>
                  <div className="truncate text-sm font-semibold text-slate-500 dark:text-slate-400">{tr(meta.label)}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Pill className={ui.pill}>{L(ui.label, ui.en)}</Pill>
                    <span className="text-xs font-semibold text-slate-400">
                      {m.status === 'online'
                        ? `${L('aktif', 'active')} ${relativeTime(m.lastSeen, now)}`
                        : m.offline
                        ? `${L('keluar', 'signed out')} ${relativeTime(m.lastSeen, now)}`
                        : `${L('terakhir', 'last seen')} ${relativeTime(m.lastSeen, now)}`}
                    </span>
                  </div>
                </div>
                {isAdmin && !isMe && <IconBtn icon={Trash2} tone="danger" label={L(`Hapus ${m.name}`, `Remove ${m.name}`)} onClick={() => setToRemove(m)} />}
              </Glass>
            );
          })}
        </div>
      )}

      <Inset className="flex items-start gap-3 p-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
        <span>
          {L(
            'Status diperbarui otomatis ±2 menit sekali selama aplikasi terbuka. Anggota yang menutup aplikasi akan berubah menjadi',
            'Status updates automatically about every 2 minutes while the app is open. Members who close the app change to'
          )}
          <b> {L('Hari ini', 'Today')}</b> {L('setelah 5 menit.', 'after 5 minutes.')}{' '}
          {isAdmin && L('Sebagai Koordinator, Anda dapat menghapus anggota dari daftar — sesi mereka langsung berakhir.', 'As Coordinator, you can remove members from the list — their session ends right away.')}
        </span>
      </Inset>

      <Modal open={Boolean(toRemove)} onClose={() => setToRemove(null)} title={L('Hapus anggota dari tim?', 'Remove member from the team?')} icon={UserX} gradient="from-rose-500 to-red-600">
        {toRemove && (
          <>
            <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              <b>{toRemove.name}</b> ({tr(ROLE_META[toRemove.roleId]?.label)}) {L('akan dihapus dari daftar anggota dan', 'will be removed from the member list and')}{' '}
              <b>{L('otomatis dikeluarkan', 'automatically signed out')}</b> {L('dari aplikasi dalam ±2 menit.', 'of the app within about 2 minutes.')}
            </p>
            <p className="mt-3 rounded-2xl bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
              {L('Ia masih bisa login lagi bila mengetahui PIN perannya', 'They can still sign in again if they know their role PIN')}
              {toRemove.roleId === 'peserta' ? L(' (peran Peserta saat ini terbuka tanpa PIN)', ' (the Participant role is currently open without a PIN)') : ''}
              {L('. Untuk memblokir sepenuhnya, ganti PIN peran tersebut di Admin Studio › PIN & Akses.', '. To block them completely, change that role’s PIN in Admin Studio › PIN & access.')}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Btn variant="ghost" onClick={() => setToRemove(null)}>
                {L('Batal', 'Cancel')}
              </Btn>
              <Btn
                variant="danger"
                icon={UserX}
                onClick={() => {
                  store.removeMember(toRemove.key, toRemove.name);
                  toast(L(`${toRemove.name} dihapus dari daftar anggota.`, `${toRemove.name} removed from the member list.`));
                  setToRemove(null);
                }}
              >
                {L('Ya, Hapus', 'Yes, remove')}
              </Btn>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

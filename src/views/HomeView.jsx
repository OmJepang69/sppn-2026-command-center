import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles, Flame, Presentation, Timer, Users, Backpack, Clock, ArrowRight, Compass, Phone, Bus, Heart, Activity, Radio, X, Check, Plus
} from 'lucide-react';
import { useApp } from '../context.js';
import InstallCard from '../components/InstallCard.jsx';
import { Glass, GradIcon, Btn, CardHeader, TextInput, Select, Field, Pill, Inset, EmptyState } from '../components/ui.jsx';
import { countdownTo, cx, relativeTime, uid } from '../lib/utils.js';
import { ROLE_LABELS } from '../../shared/permissions.js';
import { prayerChecked } from '../../shared/forms.js';
import ActivityFeed from '../components/ActivityFeed.jsx';
import { countOnline } from './MembersView.jsx';
import { L, tr } from '../lib/i18n.js';

export function Countdown({ event, personal, update }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const list = event.countdowns;
  const current = list.find((c) => c.id === personal.profile.countdownId) || list[0];
  if (!current) return null;
  const cd = countdownTo(current.date, now);
  const cycle = () => {
    const idx = list.findIndex((c) => c.id === current.id);
    update('profile.countdownId', list[(idx + 1) % list.length].id);
  };
  return (
    <div className="w-full rounded-3xl border border-white/25 bg-white/15 p-4 backdrop-blur-xl sm:w-auto sm:min-w-[300px]">
      <div className="flex items-center justify-between gap-2 text-sm font-bold text-white/90">
        <span className="truncate">{L(`Menuju ${current.label}`, `Countdown to ${tr(current.label)}`)}</span>
        {list.length > 1 && (
          <button onClick={cycle} className="min-h-9 shrink-0 rounded-xl bg-white/20 px-3 text-xs font-extrabold hover:bg-white/30">
            {L('Ganti ⇄', 'Switch ⇄')}
          </button>
        )}
      </div>
      {cd.passed ? (
        <div className="mt-3 text-xl font-black text-emerald-200">{L('Waktunya Berangkat / Berlangsung!', "It's time to go / It's happening!")}</div>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            [cd.days, L('Hari', 'Days')],
            [cd.hours, L('Jam', 'Hours')],
            [cd.mins, L('Menit', 'Mins')]
          ].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-white/15 py-2.5">
              <div className="text-3xl font-black tabular-nums text-white">{v}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/70">{l}</div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2 text-xs font-semibold text-white/75">
        {tr(current.info)}
        {current.busOnly &&
          L(
            ` • khusus rombongan bus Jakarta${current.busLeg === 'return' ? ' (pulang)' : current.busLeg === 'depart' ? ' (berangkat)' : ''}`,
            ` • Jakarta group bus only${current.busLeg === 'return' ? ' (return)' : current.busLeg === 'depart' ? ' (departure)' : ''}`
          )}
      </div>
    </div>
  );
}

export default function HomeView() {
  const { shared, personal, update, metrics, theme, go, openHymn, openEmergency, openSync, store } = useApp();
  const { event } = shared;

  const quick = [
    { icon: Presentation, gradient: 'from-indigo-500 to-violet-600', title: L('PPT Kidung', 'Hymn PPT'), sub: L(`${shared.hymnsPpt.length} deck siap tayang`, `${shared.hymnsPpt.length} decks ready to show`), onClick: () => openHymn(shared.hymnsPpt[0]?.id) },
    { icon: Timer, gradient: 'from-amber-400 to-orange-600', title: L("Timer Group 45'", "Group Timer 45'"), sub: L("10' • 15' • 10' • 10' otomatis", "10' • 15' • 10' • 10' automatic"), onClick: () => go('flow', 'timer') },
    { icon: Users, gradient: 'from-emerald-400 to-teal-600', title: L('Progres FTTI', 'FTTI Progress'), sub: L('Choir, GT, Corner, Kamera, Kesaksian', 'Choir, GT, Corner, Camera, Testimony'), badge: `${metrics.ministryPct}%`, onClick: () => go('ftti') },
    { icon: Backpack, gradient: 'from-pink-500 to-rose-600', title: L('Cek Tas & Bus', 'Bag & Bus Check'), sub: L(`${metrics.packedCount}/${metrics.totalPack} barang siap`, `${metrics.packedCount}/${metrics.totalPack} items ready`), badge: `${metrics.packingPct}%`, onClick: () => go('prep', 'packing') }
  ];

  const onlineCount = useMemo(() => countOnline(shared.presence), [shared.presence]);
  const next = metrics.nextAgenda;
  const nextStatus = next ? personal.scheduleStatus[next.id] : null;

  return (
    <div className="space-y-5 lg:space-y-6">
      <InstallCard />
      {/* HERO */}
      <section className={cx('relative overflow-hidden rounded-[2rem] bg-gradient-to-br p-6 text-white shadow-2xl sm:p-8', theme.hero)}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-black/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Pill className="bg-white/20 text-white">
                <Sparkles className="h-3.5 w-3.5" /> {event.appName}
              </Pill>
              <Pill className="bg-emerald-300/25 text-emerald-50">{L('Kesiapan Total:', 'Overall Readiness:')} {metrics.overallReadiness}%</Pill>
              {onlineCount > 0 && (
                <button onClick={() => go('team')} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-extrabold text-white transition hover:bg-white/25">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" /> {L(`${onlineCount} anggota online`, `${onlineCount} ${onlineCount === 1 ? 'member' : 'members'} online`)}
                </button>
              )}
            </div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl xl:text-5xl">{tr(event.title)}</h1>
            <p className="text-base text-white/85 sm:text-lg">{tr(event.subtitle)}</p>
          </div>
          <Countdown event={event} personal={personal} update={update} />
        </div>
        {event.heartNote && (
          <div className="relative z-10 mt-6 flex items-start gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3.5 text-[15px] leading-relaxed backdrop-blur-md">
            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
            <span>
              <strong>{L('Visi Pelayanan:', 'Service Vision:')}</strong> {tr(event.heartNote)}
            </span>
          </div>
        )}
      </section>

      {/* AKSI CEPAT */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {quick.map((q) => (
          <Glass
            as="button"
            key={q.title}
            onClick={q.onClick}
            className="group flex min-h-[150px] flex-col justify-between p-4 text-left transition hover:-translate-y-1 hover:shadow-2xl sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <GradIcon icon={q.icon} gradient={q.gradient} />
              {q.badge && <Pill className="bg-slate-900/5 text-slate-700 dark:bg-white/10 dark:text-slate-200">{q.badge}</Pill>}
            </div>
            <div className="mt-4">
              <div className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">{q.title}</div>
              <div className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{q.sub}</div>
            </div>
          </Glass>
        ))}
      </section>

      {/* AGENDA BERIKUTNYA */}
      {next && (
        <Glass className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-start gap-4">
            <GradIcon icon={Clock} gradient="from-sky-400 to-indigo-600" size="lg" />
            <div className="min-w-0">
              <div className={cx('text-sm font-extrabold uppercase tracking-wider', theme.text)}>
                {nextStatus === 'active' ? L('Sedang Berlangsung', 'Happening Now') : L('Agenda Selanjutnya', 'Up Next')} • {next.time}
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">{tr(next.title)}</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">{tr(next.detail)}</p>
            </div>
          </div>
          <Btn icon={ArrowRight} onClick={() => go('flow', 'schedule', { day: next.day })}>
            {L('Jadwal Lengkap', 'Full Schedule')}
          </Btn>
        </Glass>
      )}

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <ProfileCard className="lg:col-span-5" />
        <PrayerCard className="lg:col-span-7" />
      </div>

      {/* AKTIVITAS TIM */}
      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={Activity}
          gradient="from-emerald-400 to-cyan-600"
          title={L('Pantauan Aktivitas Tim (Real-Time)', 'Team Activity Monitor (Real-Time)')}
          subtitle={
            store.mode === 'secure'
              ? L(`Cloud aman • Ruang ${store.serverInfo?.room}`, `Secure cloud • Room ${store.serverInfo?.room}`)
              : L('Mode Lokal (perangkat ini)', 'Local mode (this device)')
          }
          right={
            <Btn variant="soft" size="sm" icon={Radio} onClick={openSync}>
              {L('Pusat Sinkron', 'Sync Center')}
            </Btn>
          }
        />
        <div className="mt-4">
          <ActivityFeed initial={6} step={12} columns />
        </div>
      </Glass>
    </div>
  );
}

// Kartu profil (dipakai Beranda tim & peserta). Teks judul dipakai uji e2e.
export function ProfileCard({ className = '' }) {
  const { shared, personal, update, go, openEmergency, store } = useApp();
  const { event } = shared;
  return (
      <Glass className={cx('p-5 sm:p-6', className)}>
        <CardHeader icon={Compass} gradient="from-indigo-500 to-blue-600" title={L('Kartu Identitas Peserta', 'Participant ID Card')} subtitle={L('Tersimpan di perangkat ini saja', 'Saved on this device only')} />
        <div className="mt-5 space-y-4">
          <Field label={L('Nama Lengkap', 'Full Name')}>
            <TextInput value={personal.profile.name} placeholder={store.session?.name} onChange={(e) => update('profile.name', e.target.value)} />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label={L('Tim Sport Hall', 'Sport Hall Team')}>
              <Select value={personal.profile.sportHallTeam} onChange={(e) => update('profile.sportHallTeam', e.target.value)}>
                {event.sportHallTeams.map((t) => (
                  <option key={t} value={t}>
                    {tr(t)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={L('No. Kamar', 'Room No.')}>
              <TextInput placeholder={L('cth: 204', 'e.g. 204')} value={personal.profile.roomNumber} onChange={(e) => update('profile.roomNumber', e.target.value)} />
            </Field>
            <Field
              label={L('No. Bus', 'Bus No.')}
              hint={personal.myBus?.bus && personal.profile.busNumber === personal.myBus.bus ? L('Terisi otomatis dari “Bus Saya”.', 'Filled in automatically from “My Bus”.') : undefined}
            >
              <TextInput placeholder={L('cth: Bus A', 'e.g. Bus A')} value={personal.profile.busNumber} onChange={(e) => update('profile.busNumber', e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Btn variant="danger" icon={Phone} onClick={openEmergency}>
              {L('Kontak Darurat', 'Emergency Contacts')}
            </Btn>
            {shared.transport.busLink ? (
              <a
                href={shared.transport.busLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 text-[15px] font-bold text-white shadow-lg shadow-sky-500/20 hover:brightness-110"
              >
                <Bus className="h-[18px] w-[18px]" /> {L('Link Bus', 'Bus Link')}
              </a>
            ) : (
              <Btn variant="sky" icon={Bus} onClick={() => go('prep', 'transport')}>
                {L('Info Bus', 'Bus Info')}
              </Btn>
            )}
          </div>
        </div>
      </Glass>
  );
}

export function PrayerCard({ className = '' }) {
  const { personal, update, metrics, shared, store, go } = useApp();
  const pr = shared.prayer;
  const isAdmin = store.session?.roleId === 'koordinator';
  const [newPrayer, setNewPrayer] = useState('');
  const toggle = (dayId, itemId) =>
    update('prayerChecks', (m) => {
      const cur = prayerChecked(personal, dayId, itemId);
      return { ...(m || {}), [dayId]: { ...(m?.[dayId] || {}), [itemId]: !cur } };
    });
  return (
      <Glass className={cx('p-5 sm:p-6', className)}>
        <CardHeader
          icon={Heart}
          gradient="from-pink-500 to-rose-600"
          title={tr(pr.title)}
          subtitle={tr(pr.subtitle)}
          right={
            <div className="flex items-center gap-1.5">
              {isAdmin && (
                <Btn size="sm" variant="ghost" onClick={() => go('admin', 'doa')}>
                  {L('Atur', 'Manage')}
                </Btn>
              )}
              <Pill className="bg-rose-500/15 text-rose-600 dark:text-rose-300">{metrics.prayerPct}%</Pill>
            </div>
          }
        />
        {pr.topics.length > 0 && (
          <div className="mt-4 space-y-1.5" aria-label={L('Beban doa bersama', 'Shared prayer burdens')}>
            {pr.topics.map((t) => {
              const done = Boolean(personal.prayedTopics?.[t.id]);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update('prayedTopics', (m) => ({ ...(m || {}), [t.id]: !done }))}
                  className={cx(
                    'flex w-full items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-[15px] leading-snug transition',
                    done
                      ? 'border-emerald-400/40 bg-emerald-500/10 text-slate-500 dark:text-slate-400'
                      : 'border-rose-300/50 bg-rose-500/5 text-slate-800 hover:bg-rose-500/10 dark:border-rose-400/20 dark:text-slate-100'
                  )}
                >
                  {done ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> : <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />}
                  <span className={done ? 'line-through' : ''}>{tr(t.text)}</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-4 space-y-2">
          {pr.days.map((d) => (
            <Inset key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
              <span className="text-[15px] font-bold text-slate-800 dark:text-slate-100">{tr(d.label)}</span>
              <div className="flex flex-wrap gap-2">
                {pr.items.map((it) => {
                  const on = prayerChecked(personal, d.id, it.id);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(d.id, it.id)}
                      className={cx(
                        'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition',
                        on
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                          : 'border border-slate-200 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                      )}
                    >
                      {on ? <Check className="h-4 w-4" /> : <span className="h-2 w-2 rounded-full bg-current opacity-40" />} {tr(it.label)}
                    </button>
                  );
                })}
              </div>
            </Inset>
          ))}
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPrayer.trim()) return;
            update('customPrayers', (list) => [...list, { id: uid('pr'), text: newPrayer.trim().slice(0, 200), prayed: false }]);
            setNewPrayer('');
          }}
        >
          <TextInput value={newPrayer} onChange={(e) => setNewPrayer(e.target.value)} placeholder={L('Tambah beban doa pribadi atau nama pemuda...', 'Add a personal prayer burden or a young person\'s name...')} />
          <Btn type="submit" variant="danger" icon={Plus}>
            {L('Doa', 'Prayer')}
          </Btn>
        </form>
        {personal.customPrayers.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {personal.customPrayers.map((p) => (
              <span key={p.id} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-slate-200 bg-white/70 pl-3.5 pr-1 text-sm dark:border-white/10 dark:bg-white/5">
                <button
                  onClick={() => update('customPrayers', (list) => list.map((x) => (x.id === p.id ? { ...x, prayed: !x.prayed } : x)))}
                  className={p.prayed ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}
                >
                  {p.prayed ? '✓ ' : '• '}
                  {p.text}
                </button>
                <button aria-label={L('Hapus doa', 'Delete prayer')} onClick={() => update('customPrayers', (list) => list.filter((x) => x.id !== p.id))} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-500/10 hover:text-rose-500">
                  <X className="h-4 w-4" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Glass>
  );
}

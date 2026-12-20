// Beranda khusus PESERTA UMUM — berorientasi informasi & persiapan pribadi.
// Tidak menampilkan progres pelayanan tim, anggota online, maupun log aktivitas.
import React, { useMemo } from 'react';
import {
  Sparkles, CalendarDays, HeartHandshake, Music4, Backpack, Clock, ArrowRight, Bus, MapPin, Phone, ShieldAlert, ScrollText, BadgeCheck, BookOpen
} from 'lucide-react';
import { useApp } from '../context.js';
import InstallCard from '../components/InstallCard.jsx';
import { Glass, GradIcon, Btn, CardHeader, Pill } from '../components/ui.jsx';
import RichText from '../components/RichText.jsx';
import BusFinder, { BusGroupAsk, BusGroupStatus } from '../components/BusFinder.jsx';
import { useTick } from '../components/ActivityFeed.jsx';
import { Countdown, ProfileCard, PrayerCard } from './HomeView.jsx';
import { nextAgendaByTime, BUS_GROUPS, busLegs, ridesBus } from '../lib/audience.js';
import { cx } from '../lib/utils.js';

const KEY_RULES = [
  'Wajib memakai name tag selama berada di area Balai Sidang.',
  'Hadir 5 menit sebelum sesi dimulai; handphone di-silent saat sesi.',
  'Tidak diperkenankan mengambil foto saat sesi berita berlangsung.',
  'Saudara dilarang masuk wilayah saudari, begitu juga sebaliknya.',
  'Dilarang meninggalkan Balai Sidang tanpa sepengetahuan yang melayani.'
];

export default function PesertaHome() {
  const { shared, personal, update, metrics, theme, go, openEmergency, openHymn } = useApp();
  const { event, transport, location } = shared;
  const now = useTick(60_000);
  const next = useMemo(() => nextAgendaByTime(shared.schedule, event.days, now), [shared.schedule, event.days, now]);
  const interest = personal.interest;
  const busGroup = personal.busGroup;
  const rides = ridesBus(busGroup);
  const arrive = shared.schedule.find((s) => /tiba di hall 1/i.test(s.title));

  const quick = [
    { icon: CalendarDays, gradient: 'from-sky-400 to-blue-600', title: 'Jadwal SPPN', sub: `${shared.schedule.length} agenda • 24–26 Des`, onClick: () => go('flow') },
    {
      icon: HeartHandshake,
      gradient: 'from-amber-400 to-orange-600',
      title: 'Minat FTTI',
      sub: interest?.item ? 'Kartu minat sudah dibuat' : 'Isi minat & unduh e-card',
      badge: interest?.item ? '✓' : 'Baru',
      onClick: () => go('ftti')
    },
    { icon: Music4, gradient: 'from-fuchsia-500 to-purple-600', title: 'Kidung & Materi', sub: `${shared.hymnsPpt.length} kidung • 5 berita`, onClick: () => openHymn(shared.hymnsPpt[0]?.id) },
    { icon: Backpack, gradient: 'from-pink-500 to-rose-600', title: 'Persiapan', sub: `${metrics.packedCount}/${metrics.totalPack} barang siap`, badge: `${metrics.packingPct}%`, onClick: () => go('prep', 'packing') }
  ];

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
                <Sparkles className="h-3.5 w-3.5" /> Peserta SPPN 2026
              </Pill>
              <Pill className="bg-white/15 text-white">Bandung • 24–26 Desember 2026</Pill>
            </div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl xl:text-5xl">{event.title}</h1>
            <p className="text-base text-white/85 sm:text-lg">{event.subtitle}</p>
          </div>
          <Countdown event={event} personal={personal} update={update} />
        </div>
      </section>

      {/* AKSI CEPAT */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {quick.map((q) => (
          <Glass
            as="button"
            key={q.title}
            onClick={q.onClick}
            className="group flex min-h-[140px] flex-col justify-between p-4 text-left transition hover:-translate-y-1 hover:shadow-2xl sm:p-5"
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

      {/* AGENDA (berdasarkan jam sekarang) */}
      {next && (
        <Glass className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-start gap-4">
            <GradIcon icon={Clock} gradient="from-sky-400 to-indigo-600" size="lg" />
            <div className="min-w-0">
              <div className={cx('text-sm font-extrabold uppercase tracking-wider', theme.text)}>
                {next.live ? 'Sedang Berlangsung' : 'Agenda Berikutnya'} • {event.days.find((d) => d.id === next.item.day)?.label} • {next.item.time}
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">{next.item.title}</h2>
              {next.item.detail && (
                <p className="mt-1 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
                  <RichText text={next.item.detail} />
                </p>
              )}
            </div>
          </div>
          <Btn icon={ArrowRight} className="shrink-0" onClick={() => go('flow', 'schedule', { day: next.item.day })}>
            Jadwal Lengkap
          </Btn>
        </Glass>
      )}

      {/* FTTI CTA */}
      <Glass className="relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <GradIcon icon={interest?.item ? BadgeCheck : HeartHandshake} gradient="from-amber-400 to-orange-600" size="lg" />
            <div className="min-w-0">
              <div className="text-sm font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">Pelatihan Sepenuh Waktu Indonesia</div>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
                {interest?.item ? `Kartu minat Anda: ${interest.item.cardNo}` : 'Terbeban mempersembahkan diri?'}
              </h2>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
                {interest?.item
                  ? 'Unduh ulang e-card atau perbarui data kapan saja.'
                  : 'Isi data minat persembahan diri dan unduh e-card Kartu Minat Anda. Siswa SMA dapat mendaftar grup Consecrated Ones.'}
              </p>
            </div>
          </div>
          <Btn variant="warning" icon={HeartHandshake} className="shrink-0" onClick={() => go('ftti')}>
            {interest?.item ? 'Lihat E-Card' : 'Isi Minat FTTI'}
          </Btn>
        </div>
      </Glass>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        {/* BUS & LOKASI */}
        <Glass className="p-5 sm:p-6 lg:col-span-7">
          <CardHeader
            icon={Bus}
            gradient="from-emerald-400 to-teal-600"
            title={rides ? 'Bus Saya & Lokasi' : 'Perjalanan & Lokasi'}
            subtitle={rides ? `Bus rombongan Jakarta • ${BUS_GROUPS[busGroup].short}` : 'Hall 1 Bandung • 24–26 Desember 2026'}
          />
          {rides ? (
            <>
              <BusFinder className="mt-4" />
              {!busLegs(busGroup).includes('depart') && (
                <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                  Berangkat mandiri: mohon tiba di Hall 1 Bandung <b>{arrive?.time || 's.d. 16.00'} WIB (24 Des)</b> untuk daftar ulang.
                </p>
              )}
              {transport.note && busLegs(busGroup).includes('depart') && (
                <div className="mt-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
                  <RichText text={transport.note} />
                </div>
              )}
              <BusGroupStatus className="mt-3" />
            </>
          ) : busGroup === 'other' ? (
            <div className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
              <p>
                Anda berangkat & pulang <b>mandiri</b>. Mohon tiba di Hall 1 Bandung <b>{arrive?.time || 's.d. 16.00'} WIB (24 Des)</b> untuk daftar ulang.
              </p>
              <BusGroupStatus />
            </div>
          ) : (
            <BusGroupAsk className="mt-4" />
          )}
          <div className="mt-4 flex items-start gap-2.5 text-[15px] text-slate-700 dark:text-slate-300">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
            <span>
              <b>{location.name}</b>
              <br />
              <span className="text-slate-500 dark:text-slate-400">{location.address}</span>
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {rides && transport.busLink && (
              <a
                href={transport.busLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 text-[15px] font-bold text-white shadow-lg shadow-sky-500/20 hover:brightness-110"
              >
                <Bus className="h-[18px] w-[18px]" /> Cek Bus
              </a>
            )}
            {location.mapsUrl && (
              <a
                href={location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-3 text-[15px] font-bold text-white shadow-lg shadow-emerald-500/20 hover:brightness-110"
              >
                <MapPin className="h-[18px] w-[18px]" /> Peta
              </a>
            )}
            <Btn variant="danger" icon={Phone} className="col-span-2 sm:col-span-1" onClick={openEmergency}>
              Kontak Darurat
            </Btn>
          </div>
        </Glass>

        {/* PENGINGAT PENTING */}
        <Glass className="p-5 sm:p-6 lg:col-span-5">
          <CardHeader icon={ScrollText} gradient="from-violet-500 to-indigo-600" title="Pengingat Penting" subtitle="Ringkasan tata tertib SPPN 2026" />
          <ol className="mt-4 space-y-2">
            {KEY_RULES.map((r, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-xs font-black text-indigo-700 dark:text-indigo-300">{i + 1}</span>
                <span>
                  <RichText text={r} />
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn size="sm" variant="soft" icon={ScrollText} onClick={() => go('prep', 'rules')}>
              Tata Tertib Lengkap
            </Btn>
            <Btn size="sm" variant="ghost" icon={ShieldAlert} onClick={() => go('prep', 'packing')}>
              Barang Terlarang
            </Btn>
            <Btn size="sm" variant="ghost" icon={BookOpen} onClick={() => go('ppt', 'berita')}>
              Handout Digital
            </Btn>
          </div>
        </Glass>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <ProfileCard className="lg:col-span-5" />
        <PrayerCard className="lg:col-span-7" />
      </div>
    </div>
  );
}

// "Bus Saya" — untuk peserta yang ikut ROMBONGAN BUS DARI JAKARTA.
// Cari nama di daftar pembagian bus panitia (spreadsheet, dibaca server) → tampilkan bus,
// titik kumpul, PIC, keterangan, serta jadwal berangkat (24 Des) & pulang (26 Des).
// Server hanya mengirim nama, hall & bus — nomor telepon tidak pernah dikirim.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bus, Search, Loader2, MapPin, UserRound, Clock, RefreshCw, ChevronDown, Info, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../context.js';
import { Btn, TextInput, Inset, Pill } from './ui.jsx';
import { cx, readLocal, writeLocal } from '../lib/utils.js';
import { BUS_GROUPS, busLegs } from '../lib/audience.js';
import { L, tr, locale } from '../lib/i18n.js';

const PHASES = [
  { leg: 'depart', label: 'Berangkat', en: 'Departure', sub: 'Jakarta → Bandung • 24 Des', subEn: 'Jakarta → Bandung • 24 Dec' },
  { leg: 'return', label: 'Pulang', en: 'Return', sub: 'Bandung → Jakarta • 26 Des', subEn: 'Bandung → Jakarta • 26 Dec' }
];

// Ringkasan bus (titik kumpul, PIC, keterangan — tanpa data pribadi) disimpan di perangkat
// agar "Bus Saya" tetap lengkap saat tidak ada sinyal.
const LS_BUS_CACHE = 'sppn_v3_bus_cache';

export const BUS_QUESTION = 'Apakah Anda ikut bus rombongan dari Jakarta (berangkat dan/atau pulang)?';
export const BUS_QUESTION_EN = 'Are you taking the group bus from Jakarta (departure and/or return)?';

// Label singkat pilihan bus (BUS_GROUPS[id].short) dalam bahasa aktif
const GROUP_SHORT_EN = { jakarta: 'Both ways', depart: 'Departure only', return: 'Return only', other: 'Not taking the bus' };
export const busGroupShort = (id) => (BUS_GROUPS[id] ? L(BUS_GROUPS[id].short, GROUP_SHORT_EN[id]) : '');

const CHOICES = [
  ['jakarta', 'Ya, pergi & pulang', 'Berangkat 24 Des dari Jakarta & pulang 26 Des dengan bus panitia.', Bus, 'Yes, both ways', 'Leave Jakarta on 24 Dec & return on 26 Dec by committee bus.'],
  ['depart', 'Hanya berangkat', 'Ke Bandung dengan bus panitia, pulang mandiri.', ArrowRight, 'Departure only', 'To Bandung by committee bus, return on your own.'],
  ['return', 'Hanya pulang', 'Datang mandiri, pulang dengan bus panitia ke Jakarta.', ArrowLeft, 'Return only', 'Come on your own, return to Jakarta by committee bus.'],
  ['other', 'Tidak ikut bus', 'Berangkat & pulang mandiri / dari kota lain. Info bus disembunyikan.', MapPin, 'Not taking the bus', 'Travel on your own / from another city. Bus info is hidden.']
];

// Pilihan 4 opsi — dipakai di panel masuk peserta, Beranda & menu Bus & Lokasi
export function BusGroupChoice({ value, onChange, compact = false }) {
  return (
    <div role="radiogroup" aria-label={L('Bus rombongan Jakarta', 'Jakarta group bus')} className="grid gap-2.5 sm:grid-cols-2">
      {CHOICES.map(([id, title, desc, Icon, titleEn, descEn]) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cx(
              'flex items-start gap-3 rounded-2xl border text-left transition',
              compact ? 'p-2.5' : 'p-3.5',
              active ? 'border-transparent bg-orange-500/10 ring-4 ring-orange-500/30' : 'border-slate-200/80 bg-white/50 hover:border-orange-300 dark:border-white/10 dark:bg-white/5'
            )}
          >
            <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', active ? 'bg-gradient-to-br from-amber-400 to-orange-600 text-white' : 'bg-slate-500/10 text-slate-500')}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-extrabold text-slate-900 dark:text-white">{L(title, titleEn)}</span>
              <span className="block text-sm leading-snug text-slate-500 dark:text-slate-400">{L(desc, descEn)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Pertanyaan bila peserta belum memilih (mis. masuk sebelum fitur ini ada)
export function BusGroupAsk({ className = '' }) {
  const { update } = useApp();
  return (
    <div className={cx('rounded-2xl border border-orange-400/40 bg-orange-500/5 p-4', className)}>
      <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{L(BUS_QUESTION, BUS_QUESTION_EN)}</div>
      <p className="mb-3 mt-0.5 text-sm text-slate-500 dark:text-slate-400">{L('Jawaban dipakai untuk menampilkan jadwal & pembagian bus yang sesuai.', 'Your answer is used to show the right schedule & bus assignment.')}</p>
      <BusGroupChoice compact value="" onChange={(v) => update('busGroup', v)} />
    </div>
  );
}

// Pilihan saat ini + tombol ubah
export function BusGroupStatus({ className = '' }) {
  const { personal, update } = useApp();
  const [open, setOpen] = useState(false);
  const g = BUS_GROUPS[personal.busGroup];
  if (!g) return <BusGroupAsk className={className} />;
  return (
    <div className={cx('space-y-2', className)}>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <span>{L('Pilihan Anda:', 'Your choice:')}</span>
        <Pill className="bg-orange-500/15 text-orange-700 dark:text-orange-300">{busGroupShort(personal.busGroup)}</Pill>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="font-bold text-orange-600 underline-offset-4 hover:underline dark:text-orange-300">
          {open ? L('Tutup', 'Close') : L('Ubah', 'Change')}
        </button>
      </div>
      {open && (
        <BusGroupChoice
          compact
          value={personal.busGroup}
          onChange={(v) => {
            update('busGroup', v);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default function BusFinder({ className = '' }) {
  const { store, shared, personal, update, isPeserta } = useApp();
  const legs = isPeserta ? busLegs(personal.busGroup) : ['depart', 'return'];
  const myBus = personal.myBus && personal.myBus.bus ? personal.myBus : null;
  const [q, setQ] = useState(() => personal.profile?.name || store.session?.name || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [matches, setMatches] = useState(null);
  const [buses, setBuses] = useState(() => {
    const c = readLocal(LS_BUS_CACHE, null);
    return c && Array.isArray(c.buses) ? c.buses : [];
  });
  const [cachedAt, setCachedAt] = useState(() => readLocal(LS_BUS_CACHE, null)?.at || 0);
  const [showAll, setShowAll] = useState(false);
  const autoRan = useRef(false);

  const run = useCallback(
    async (query) => {
      setBusy(true);
      setErr('');
      const res = await store.fetchBus(query);
      setBusy(false);
      if (!res.ok) {
        // Saat offline tetap tampilkan data tersimpan tanpa pesan galat yang menakutkan
        setErr(res.offline && readLocal(LS_BUS_CACHE, null)?.buses?.length ? '' : res.error);
        return;
      }
      setBuses(res.buses || []);
      setCachedAt(0);
      if (Array.isArray(res.buses) && res.buses.length) writeLocal(LS_BUS_CACHE, { buses: res.buses, at: Date.now() });
      if (query) setMatches(res.matches || []);
    },
    [store]
  );

  // Muat ringkasan bus; bila belum memilih bus, langsung cari dengan nama saat masuk
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const n = q.replace(/^(sdra?i?\.?|sdr\.?|saudara|saudari)\s+/i, '').trim();
    run(!myBus && n.length >= 3 ? n : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const info = myBus ? buses.find((b) => b.bus === myBus.bus) : null;

  // No. Bus di Kartu Identitas Peserta mengikuti "Bus Saya"
  useEffect(() => {
    if (myBus && !personal.profile?.busNumber) update('profile.busNumber', myBus.bus);
  }, [myBus, personal.profile?.busNumber, update]);
  const choose = (m) => {
    update('myBus', { name: m.name, hall: m.hall, bus: m.bus, at: Date.now() });
    update('profile.busNumber', m.bus);
  };
  const reset = () => {
    if (myBus && personal.profile?.busNumber === myBus.bus) update('profile.busNumber', '');
    update('myBus', null);
    setMatches(null);
  };
  const schedule = useMemo(() => shared.schedule.filter((s) => s.busOnly), [shared.schedule]);

  const search = (e) => {
    e.preventDefault();
    const n = q.trim();
    if (n.replace(/\s/g, '').length < 3) return setErr(L('Ketik minimal 3 huruf nama Anda.', 'Type at least 3 letters of your name.'));
    run(n);
  };

  return (
    <div className={cx('space-y-3', className)}>
      {myBus ? (
        <div className="overflow-hidden rounded-2xl border border-orange-400/40 bg-gradient-to-br from-amber-400/15 via-orange-500/10 to-rose-500/5">
          <div className="flex items-center gap-3 p-4">
            <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">
              <Bus className="h-5 w-5" />
              <span className="text-lg font-black leading-none">{myBus.bus.replace(/^Bus\s*/i, '')}</span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-300">{L('Bus Saya', 'My Bus')}</div>
              <div className="truncate text-lg font-black text-slate-900 dark:text-white">{myBus.bus}</div>
              <div className="truncate text-sm text-slate-600 dark:text-slate-300">
                {myBus.name}
                {myBus.hall ? ` • ${myBus.hall}` : ''}
              </div>
            </div>
          </div>
          <div className="grid gap-2 border-t border-orange-400/20 p-4 text-[15px] sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>
                {legs.includes('depart') ? (
                  <>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L('Titik kumpul berangkat', 'Departure meeting point')}</span>
                    <b className="text-slate-900 dark:text-white">{tr(info?.point) || (busy ? L('Memuat…', 'Loading…') : '—')}</b>
                  </>
                ) : (
                  <>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L('Naik bus pulang dari', 'Board the return bus at')}</span>
                    <b className="text-slate-900 dark:text-white">Hall 1 Bandung</b>
                  </>
                )}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">PIC bus</span>
                <b className="text-slate-900 dark:text-white">{info?.pic || (busy ? L('Memuat…', 'Loading…') : '—')}</b>
              </span>
            </div>
            {info?.note && (
              <div className="flex items-start gap-2 sm:col-span-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span className="text-sm text-slate-700 dark:text-slate-200">
                  <b>{L('Keterangan:', 'Note:')}</b> {tr(info.note)}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={search} className="space-y-2">
          <div className="text-sm font-bold text-slate-600 dark:text-slate-300">{L('Cari nama Anda di daftar pembagian bus', 'Find your name in the bus assignment list')}</div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput className="pl-10" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} placeholder={L('Nama sesuai pendaftaran bus', 'Name as registered for the bus')} aria-label={L('Nama untuk cari bus', 'Name to search for your bus')} />
            </div>
            <Btn type="submit" variant="warning" icon={busy ? Loader2 : Search} disabled={busy}>
              {L('Cari', 'Search')}
            </Btn>
          </div>
          {matches && matches.length > 0 && (
            <div className="space-y-1.5" aria-label={L('Hasil pencarian bus', 'Bus search results')}>
              {matches.map((m) => (
                <button
                  key={`${m.name}|${m.bus}`}
                  type="button"
                  onClick={() => choose(m)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white/70 px-3.5 py-2.5 text-left transition hover:border-orange-400 dark:border-white/10 dark:bg-white/5"
                >
                  <Pill className="shrink-0 bg-orange-500/15 text-orange-700 dark:text-orange-300">{m.bus}</Pill>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold text-slate-900 dark:text-white">{m.name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{m.hall}</span>
                  </span>
                  <span className="shrink-0 text-xs font-extrabold text-orange-600 dark:text-orange-300">{L('Ini saya →', "That's me →")}</span>
                </button>
              ))}
            </div>
          )}
          {matches && matches.length === 0 && !busy && (
            <p className="rounded-2xl bg-slate-500/10 px-3.5 py-2.5 text-sm text-slate-600 dark:text-slate-300">
              {L('Nama tidak ditemukan. Coba nama depan saja / ejaan lain, atau tanyakan PIC bus lokal Anda.', 'Name not found. Try your first name only / another spelling, or ask your local bus PIC.')}
            </p>
          )}
        </form>
      )}

      {cachedAt > 0 && !busy && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {L('Data bus tersimpan di perangkat', 'Bus data saved on this device')} ({new Date(cachedAt).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}).
        </p>
      )}
      {err && (
        <div role="alert" className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      {schedule.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {PHASES.filter((ph) => legs.includes(ph.leg)).map((ph) => {
            const items = schedule.filter((s) => (s.busLeg === 'both' ? (ph.leg === 'depart' ? s.day !== '26' : s.day === '26') : s.busLeg === ph.leg));
            if (!items.length) return null;
            return (
              <Inset key={ph.leg} className="p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[15px] font-black text-slate-900 dark:text-white">{L(ph.label, ph.en)}</span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{L(ph.sub, ph.subEn)}</span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {items.map((s) => (
                    <li key={s.id} className="flex gap-2 text-sm leading-snug text-slate-700 dark:text-slate-200">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <span>
                        <b className="font-mono">{s.time}</b> — {tr(s.title)}
                        {ph.leg === 'depart' && /kumpul/i.test(s.title) && info?.point ? ` (${tr(info.point)})` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </Inset>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {myBus && (
          <Btn size="sm" variant="ghost" icon={RefreshCw} onClick={reset}>
            {L('Bukan saya / cari ulang', 'Not me / search again')}
          </Btn>
        )}
        {buses.length > 0 && (
          <Btn size="sm" variant="ghost" icon={ChevronDown} onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
            {showAll ? L('Tutup daftar bus', 'Close bus list') : L(`Lihat semua bus (${buses.length})`, `See all buses (${buses.length})`)}
          </Btn>
        )}
      </div>
      {showAll && (
        <div className="space-y-2">
          {buses.map((b) => (
            <Inset key={b.bus} className={cx('p-3.5 text-sm', myBus?.bus === b.bus && 'ring-2 ring-orange-400/60')}>
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-[15px] text-slate-900 dark:text-white">{b.bus}</b>
                <Pill className="bg-rose-500/10 text-rose-700 dark:text-rose-300">
                  <MapPin className="h-3 w-3" /> {tr(b.point)}
                </Pill>
                {myBus?.bus === b.bus && (
                  <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> {L('Bus Anda', 'Your bus')}
                  </Pill>
                )}
              </div>
              {b.detail && <div className="mt-1 text-slate-600 dark:text-slate-300">{tr(b.detail)}</div>}
              {b.pic && <div className="mt-0.5 text-slate-500 dark:text-slate-400">PIC: {b.pic}</div>}
              {b.note && <div className="mt-0.5 text-amber-700 dark:text-amber-300">{tr(b.note)}</div>}
            </Inset>
          ))}
        </div>
      )}
    </div>
  );
}

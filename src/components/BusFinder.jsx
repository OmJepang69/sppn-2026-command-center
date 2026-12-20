// "Bus Saya" — untuk peserta yang ikut ROMBONGAN BUS DARI JAKARTA.
// Cari nama di daftar pembagian bus panitia (spreadsheet, dibaca server) → tampilkan bus,
// titik kumpul, PIC, keterangan, serta jadwal berangkat (24 Des) & pulang (26 Des).
// Server hanya mengirim nama, hall & bus — nomor telepon tidak pernah dikirim.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bus, Search, Loader2, MapPin, UserRound, Clock, RefreshCw, ChevronDown, Info, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context.js';
import { Btn, TextInput, Inset, Pill } from './ui.jsx';
import { cx } from '../lib/utils.js';

const PHASES = [
  { day: '24', label: 'Berangkat', sub: 'Jakarta → Bandung' },
  { day: '26', label: 'Pulang', sub: 'Bandung → Jakarta' }
];

// Pertanyaan singkat bila peserta belum memilih (mis. masuk sebelum fitur ini ada)
export function BusGroupAsk({ className = '' }) {
  const { update } = useApp();
  return (
    <div className={cx('rounded-2xl border border-orange-400/40 bg-orange-500/5 p-4', className)}>
      <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">Apakah Anda berangkat dengan rombongan bus dari Jakarta?</div>
      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Jawaban dipakai untuk menampilkan jadwal & pembagian bus yang sesuai.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn variant="warning" icon={Bus} onClick={() => update('busGroup', 'jakarta')}>
          Ya, ikut bus
        </Btn>
        <Btn variant="ghost" icon={MapPin} onClick={() => update('busGroup', 'other')}>
          Tidak
        </Btn>
      </div>
    </div>
  );
}

export default function BusFinder({ className = '' }) {
  const { store, shared, personal, update } = useApp();
  const myBus = personal.myBus && personal.myBus.bus ? personal.myBus : null;
  const [q, setQ] = useState(() => personal.profile?.name || store.session?.name || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [matches, setMatches] = useState(null);
  const [buses, setBuses] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const autoRan = useRef(false);

  const run = useCallback(
    async (query) => {
      setBusy(true);
      setErr('');
      const res = await store.fetchBus(query);
      setBusy(false);
      if (!res.ok) {
        setErr(res.error);
        return;
      }
      setBuses(res.buses || []);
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
  const schedule = useMemo(() => shared.schedule.filter((s) => s.busOnly), [shared.schedule]);

  const search = (e) => {
    e.preventDefault();
    const n = q.trim();
    if (n.replace(/\s/g, '').length < 3) return setErr('Ketik minimal 3 huruf nama Anda.');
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
              <div className="text-xs font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-300">Bus Saya</div>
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
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Titik kumpul berangkat</span>
                <b className="text-slate-900 dark:text-white">{info?.point || (busy ? 'Memuat…' : '—')}</b>
              </span>
            </div>
            <div className="flex items-start gap-2">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">PIC bus</span>
                <b className="text-slate-900 dark:text-white">{info?.pic || (busy ? 'Memuat…' : '—')}</b>
              </span>
            </div>
            {info?.note && (
              <div className="flex items-start gap-2 sm:col-span-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span className="text-sm text-slate-700 dark:text-slate-200">
                  <b>Keterangan:</b> {info.note}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={search} className="space-y-2">
          <div className="text-sm font-bold text-slate-600 dark:text-slate-300">Cari nama Anda di daftar pembagian bus</div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput className="pl-10" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} placeholder="Nama sesuai pendaftaran bus" aria-label="Nama untuk cari bus" />
            </div>
            <Btn type="submit" variant="warning" icon={busy ? Loader2 : Search} disabled={busy}>
              Cari
            </Btn>
          </div>
          {matches && matches.length > 0 && (
            <div className="space-y-1.5" aria-label="Hasil pencarian bus">
              {matches.map((m) => (
                <button
                  key={`${m.name}|${m.bus}`}
                  type="button"
                  onClick={() => update('myBus', { name: m.name, hall: m.hall, bus: m.bus, at: Date.now() })}
                  className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white/70 px-3.5 py-2.5 text-left transition hover:border-orange-400 dark:border-white/10 dark:bg-white/5"
                >
                  <Pill className="shrink-0 bg-orange-500/15 text-orange-700 dark:text-orange-300">{m.bus}</Pill>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold text-slate-900 dark:text-white">{m.name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{m.hall}</span>
                  </span>
                  <span className="shrink-0 text-xs font-extrabold text-orange-600 dark:text-orange-300">Ini saya →</span>
                </button>
              ))}
            </div>
          )}
          {matches && matches.length === 0 && !busy && (
            <p className="rounded-2xl bg-slate-500/10 px-3.5 py-2.5 text-sm text-slate-600 dark:text-slate-300">
              Nama tidak ditemukan. Coba nama depan saja / ejaan lain, atau tanyakan PIC bus lokal Anda.
            </p>
          )}
        </form>
      )}

      {err && (
        <div role="alert" className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      {schedule.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {PHASES.map((ph) => {
            const items = schedule.filter((s) => s.day === ph.day);
            if (!items.length) return null;
            return (
              <Inset key={ph.day} className="p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[15px] font-black text-slate-900 dark:text-white">{ph.label}</span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{ph.sub}</span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {items.map((s) => (
                    <li key={s.id} className="flex gap-2 text-sm leading-snug text-slate-700 dark:text-slate-200">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <span>
                        <b className="font-mono">{s.time}</b> — {s.title}
                        {ph.day === '24' && /kumpul/i.test(s.title) && info?.point ? ` (${info.point})` : ''}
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
          <Btn size="sm" variant="ghost" icon={RefreshCw} onClick={() => { update('myBus', null); setMatches(null); }}>
            Bukan saya / cari ulang
          </Btn>
        )}
        {buses.length > 0 && (
          <Btn size="sm" variant="ghost" icon={ChevronDown} onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
            {showAll ? 'Tutup daftar bus' : `Lihat semua bus (${buses.length})`}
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
                  <MapPin className="h-3 w-3" /> {b.point}
                </Pill>
                {myBus?.bus === b.bus && (
                  <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Bus Anda
                  </Pill>
                )}
              </div>
              {b.detail && <div className="mt-1 text-slate-600 dark:text-slate-300">{b.detail}</div>}
              {b.pic && <div className="mt-0.5 text-slate-500 dark:text-slate-400">PIC: {b.pic}</div>}
              {b.note && <div className="mt-0.5 text-amber-700 dark:text-amber-300">{b.note}</div>}
            </Inset>
          ))}
        </div>
      )}
    </div>
  );
}

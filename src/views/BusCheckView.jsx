// ============================================================================
// ABSENSI NAIK BUS — untuk PIC Bus Rombongan Jakarta & Koordinator.
// PIC mencentang penumpang yang sudah naik (berangkat 24 Des & pulang 26 Des).
// Koordinator memantau live siapa yang belum naik di setiap bus.
// Data absensi tersimpan PRIVAT di server; centang saat tanpa sinyal diantrikan
// di perangkat dan dikirim otomatis saat koneksi kembali.
// ============================================================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardCheck, Bus, CheckCircle2, Circle, Search, RefreshCw, Copy, MapPin, UserRound, Info, CloudOff, Loader2, Trash2, PieChart, ArrowRight, ArrowLeft
} from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Inset, Btn, PageHeader, Pill, TextInput, Segmented, EmptyState, Modal } from '../components/ui.jsx';
import { BUS_GROUPS } from '../lib/audience.js';
import { cx, readLocal, writeLocal, copyToClipboard } from '../lib/utils.js';
import { L, tr, locale } from '../lib/i18n.js';

const LS_CACHE = 'sppn_v3_buscheck_cache';
const LS_PENDING = 'sppn_v3_buscheck_pending';
const LS_BUS = 'sppn_v3_buscheck_bus';
const POLL_MS = 15_000;
const RETURN_FROM = Date.UTC(2026, 11, 25, 17, 0, 0); // 26 Des 2026 00.00 WIB

const LEGS = [
  { id: 'depart', label: 'Berangkat • 24 Des', en: 'Departure • 24 Dec', icon: ArrowRight },
  { id: 'return', label: 'Pulang • 26 Des', en: 'Return • 26 Dec', icon: ArrowLeft }
];

const timeOf = (ms) => (ms ? new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) : '');

function Progress({ value, total, className = '' }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className={cx('h-2.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10', className)} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}>
      <div className={cx('h-full rounded-full bg-gradient-to-r transition-all', pct === 100 ? 'from-emerald-400 to-teal-500' : 'from-amber-400 to-orange-500')} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function BusCheckView() {
  const { store, toast, role } = useApp();
  const isAdmin = role?.id === 'koordinator';
  const [data, setData] = useState(() => readLocal(LS_CACHE, null));
  const [pending, setPending] = useState(() => readLocal(LS_PENDING, []));
  const [leg, setLeg] = useState(() => (Date.now() >= RETURN_FROM ? 'return' : 'depart'));
  const [busSel, setBusSel] = useState(() => readLocal(LS_BUS, isAdmin ? 'all' : ''));
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('todo');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [offline, setOffline] = useState(!navigator.onLine);
  const [confirmReset, setConfirmReset] = useState(false);
  const flushing = useRef(false);
  const mutations = useRef(0); // naik setiap centang → hasil muat yang dimulai sebelumnya diabaikan
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  const savePending = (list) => {
    pendingRef.current = list;
    setPending(list);
    writeLocal(LS_PENDING, list);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const startedAt = mutations.current;
    const res = await store.fetchBusRoster();
    setLoading(false);
    if (res.ok && startedAt !== mutations.current) return true; // ada centang baru selama memuat
    if (!res.ok) {
      setOffline(Boolean(res.offline));
      setErr(res.offline ? '' : res.error);
      return false;
    }
    setOffline(false);
    setErr('');
    const next = { roster: res.roster || [], buses: res.buses || [], checks: res.checks || { depart: {}, return: {} }, groups: res.groups || null, at: res.now || Date.now(), stale: res.stale };
    setData(next);
    writeLocal(LS_CACHE, next);
    return true;
  }, [store]);

  // Kirim antrean centang yang tertunda (urut), lalu muat ulang
  const flush = useCallback(async () => {
    if (flushing.current || !pendingRef.current.length) return;
    flushing.current = true;
    try {
      while (pendingRef.current.length) {
        const op = pendingRef.current[0];
        const res = await store.setBusCheck(op.leg, op.id, op.value);
        if (!res.ok && res.offline) {
          setOffline(true);
          break;
        }
        if (!res.ok) toast(res.error || L('Satu centang ditolak server.', 'One checkmark was rejected by the server.'));
        else {
          // terapkan ke data lokal agar tidak "berkedip" sebelum muat ulang berikutnya
          setData((d) => {
            if (!d) return d;
            const legMap = { ...(d.checks?.[op.leg] || {}) };
            if (op.value) legMap[op.id] = res.rec || { at: op.at, by: '' };
            else delete legMap[op.id];
            const next = { ...d, checks: { ...d.checks, [op.leg]: legMap } };
            writeLocal(LS_CACHE, next);
            return next;
          });
        }
        savePending(pendingRef.current.filter((x) => x !== op));
      }
    } finally {
      flushing.current = false;
    }
  }, [store, toast]);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (!alive || document.visibilityState !== 'visible') return;
      await flush();
      await load();
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    const onOnline = () => {
      setOffline(false);
      tick();
    };
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', tick);
    return () => {
      alive = false;
      clearInterval(id);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [flush, load]);

  const roster = data?.roster || [];
  const busInfo = useMemo(() => Object.fromEntries((data?.buses || []).map((b) => [b.bus, b])), [data?.buses]);

  // Status gabungan: data server + centang yang belum terkirim
  const checks = useMemo(() => {
    const base = { depart: { ...(data?.checks?.depart || {}) }, return: { ...(data?.checks?.return || {}) } };
    for (const op of pending) {
      if (op.value) base[op.leg][op.id] = { at: op.at, by: 'Anda (belum terkirim)', pending: true };
      else delete base[op.leg][op.id];
    }
    return base;
  }, [data?.checks, pending]);

  const legChecks = checks[leg] || {};
  const stats = useMemo(
    () =>
      roster.map((b) => {
        const done = b.people.filter((p) => legChecks[p.id]).length;
        return { bus: b.bus, total: b.people.length, done };
      }),
    [roster, legChecks]
  );
  const totalAll = stats.reduce((n, s) => n + s.total, 0);
  const doneAll = stats.reduce((n, s) => n + s.done, 0);

  const effectiveBus = busSel === 'all' && isAdmin ? 'all' : roster.some((b) => b.bus === busSel) ? busSel : roster[0]?.bus || '';
  const people = useMemo(() => {
    const list = effectiveBus === 'all' ? roster.flatMap((b) => b.people.map((p) => ({ ...p, bus: b.bus }))) : (roster.find((b) => b.bus === effectiveBus)?.people || []).map((p) => ({ ...p, bus: effectiveBus }));
    const q = query.trim().toLowerCase();
    return list.filter((p) => {
      const on = Boolean(legChecks[p.id]);
      if (filter === 'todo' && on) return false;
      if (filter === 'done' && !on) return false;
      return !q || p.name.toLowerCase().includes(q) || String(p.hall || '').toLowerCase().includes(q);
    });
  }, [roster, effectiveBus, query, filter, legChecks]);
  const selStat = effectiveBus === 'all' ? { total: totalAll, done: doneAll } : stats.find((s) => s.bus === effectiveBus) || { total: 0, done: 0 };
  const info = effectiveBus !== 'all' ? busInfo[effectiveBus] : null;

  const chooseBus = (b) => {
    setBusSel(b);
    writeLocal(LS_BUS, b);
  };

  const toggle = async (p) => {
    const value = !legChecks[p.id];
    mutations.current += 1;
    const op = { leg, id: p.id, value, at: Date.now() };
    // Optimistis: tampil langsung; antrean dikirim berurutan (aman saat sinyal putus-sambung)
    savePending([...pendingRef.current.filter((x) => !(x.leg === leg && x.id === p.id)), op]);
    await flush();
  };

  const copyTodo = async () => {
    const scope = effectiveBus === 'all' ? roster : roster.filter((b) => b.bus === effectiveBus);
    const lines = [];
    for (const b of scope) {
      const todo = b.people.filter((p) => !legChecks[p.id]);
      if (!todo.length) continue;
      lines.push(`${b.bus} — ${L('belum naik', 'not boarded')} (${todo.length}):`);
      todo.forEach((p, i) => lines.push(`${i + 1}. ${p.name}${p.hall ? ` (${p.hall})` : ''}`));
      lines.push('');
    }
    const head = `${L('Absensi bus', 'Bus boarding check')} ${leg === 'depart' ? L('BERANGKAT 24 Des', 'DEPARTURE 24 Dec') : L('PULANG 26 Des', 'RETURN 26 Dec')} • ${timeOf(Date.now())} WIB`;
    const ok = await copyToClipboard(lines.length ? `${head}\n\n${lines.join('\n').trim()}` : `${head}\n${L('Semua penumpang sudah naik.', 'All passengers have boarded.')}`);
    toast(ok ? L('Daftar yang belum naik disalin.', 'List of those not boarded copied.') : L('Gagal menyalin.', 'Copy failed.'));
  };

  const doReset = async () => {
    setConfirmReset(false);
    const res = await store.resetBusChecks(leg);
    if (!res.ok) return toast(res.error);
    savePending(pendingRef.current.filter((x) => x.leg !== leg));
    toast(leg === 'depart' ? L('Absensi berangkat dikosongkan.', 'Departure boarding check cleared.') : L('Absensi pulang dikosongkan.', 'Return boarding check cleared.'));
    load();
  };

  const groups = data?.groups;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ClipboardCheck}
        gradient="from-orange-400 to-amber-600"
        title={L('Absensi Naik Bus', 'Bus boarding check')}
        subtitle={
          isAdmin
            ? L('Pantau live siapa yang sudah & belum naik di setiap bus rombongan Jakarta.', 'See live who has & has not boarded each Jakarta group bus.')
            : L('Centang penumpang yang sudah naik. Tersimpan otomatis & terlihat live oleh Koordinator.', 'Tick passengers who have boarded. Saved automatically & visible live to the Coordinator.')
        }
        actions={
          <>
            <Btn variant="ghost" icon={loading ? Loader2 : RefreshCw} onClick={() => flush().then(load)} disabled={loading}>
              {L('Muat ulang', 'Reload')}
            </Btn>
            <Btn variant="warning" icon={Copy} onClick={copyTodo} disabled={!roster.length}>
              {L('Salin yang belum naik', 'Copy those not boarded')}
            </Btn>
          </>
        }
      />

      <Segmented options={LEGS.map((l) => ({ ...l, label: L(l.label, l.en) }))} value={leg} onChange={setLeg} />

      {(offline || pending.length > 0) && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200" role="status">
          <CloudOff className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {offline ? L('Tidak ada sinyal — data terakhir tetap tampil.', 'No signal — the latest data is still shown.') : L('Mengirim centang…', 'Sending checkmarks…')}
            {pending.length > 0 && L(` ${pending.length} centang menunggu dikirim otomatis saat sinyal kembali.`, ` ${pending.length} checkmarks waiting to be sent automatically when the signal returns.`)}
          </span>
        </div>
      )}
      {err && (
        <div role="alert" className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      {!data && loading && (
        <Glass className="flex items-center gap-3 p-6 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> {L('Memuat daftar penumpang…', 'Loading passenger list…')}
        </Glass>
      )}

      {roster.length > 0 && (
        <>
          {/* Ringkasan per bus */}
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => chooseBus('all')}
                className={cx('rounded-2xl border p-3.5 text-left transition', effectiveBus === 'all' ? 'border-transparent bg-orange-500/10 ring-4 ring-orange-500/30' : 'border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/5')}
              >
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{L('Semua bus', 'All buses')}</div>
                <div className="mt-0.5 text-2xl font-black text-slate-900 dark:text-white">
                  {doneAll}
                  <span className="text-base font-bold text-slate-400">/{totalAll}</span>
                </div>
                <Progress value={doneAll} total={totalAll} className="mt-2" />
              </button>
            )}
            {stats.map((s) => (
              <button
                key={s.bus}
                type="button"
                onClick={() => chooseBus(s.bus)}
                aria-pressed={effectiveBus === s.bus}
                className={cx('rounded-2xl border p-3.5 text-left transition', effectiveBus === s.bus ? 'border-transparent bg-orange-500/10 ring-4 ring-orange-500/30' : 'border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/5')}
              >
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Bus className="h-4 w-4 text-orange-500" /> {s.bus}
                  {s.done === s.total && s.total > 0 && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                </div>
                <div className="mt-0.5 text-2xl font-black text-slate-900 dark:text-white">
                  {s.done}
                  <span className="text-base font-bold text-slate-400">/{s.total}</span>
                </div>
                <Progress value={s.done} total={s.total} className="mt-2" />
              </button>
            ))}
          </div>

          <Glass className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xl font-black text-slate-900 dark:text-white">{effectiveBus === 'all' ? L('Semua bus', 'All buses') : effectiveBus}</div>
                <div className="text-[15px] text-slate-600 dark:text-slate-300">
                  <b className="text-emerald-600 dark:text-emerald-400">
                    {selStat.done} {L('sudah naik', 'boarded')}
                  </b>{' '}
                  •{' '}
                  <b className="text-rose-600 dark:text-rose-400">
                    {selStat.total - selStat.done} {L('belum', 'not yet')}
                  </b>{' '}
                  {L(`dari ${selStat.total} penumpang`, `of ${selStat.total} passengers`)}
                </div>
              </div>
              {info && (
                <div className="space-y-0.5 text-sm text-slate-600 dark:text-slate-300">
                  {leg === 'depart' && info.point && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-rose-500" /> {info.point}
                    </div>
                  )}
                  {info.pic && (
                    <div className="flex items-center gap-1.5">
                      <UserRound className="h-4 w-4 text-sky-500" /> PIC: {info.pic}
                    </div>
                  )}
                </div>
              )}
            </div>
            {info?.note && (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-900 dark:text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" /> {tr(info.note)}
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput className="pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L('Cari nama / hall', 'Search name / hall')} aria-label={L('Cari penumpang', 'Search passengers')} />
              </div>
              <Segmented
                value={filter}
                onChange={setFilter}
                options={[
                  { id: 'todo', label: L('Belum naik', 'Not boarded') },
                  { id: 'done', label: L('Sudah', 'Boarded') },
                  { id: 'all', label: L('Semua', 'All') }
                ]}
              />
            </div>

            {people.length === 0 ? (
              <EmptyState>{filter === 'todo' && !query ? L('Semua penumpang sudah naik. Puji Tuhan!', 'All passengers have boarded. Praise the Lord!') : L('Tidak ada nama yang cocok.', 'No matching names.')}</EmptyState>
            ) : (
              <ul className="grid gap-2 lg:grid-cols-2" aria-label={L('Daftar penumpang', 'Passenger list')}>
                {people.map((p) => {
                  const c = legChecks[p.id];
                  return (
                    <li key={`${p.bus}|${p.id}`}>
                      <button
                        type="button"
                        onClick={() => toggle(p)}
                        aria-pressed={Boolean(c)}
                        className={cx(
                          'flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.99]',
                          c ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-slate-200/80 bg-white/70 hover:border-orange-300 dark:border-white/10 dark:bg-white/5'
                        )}
                      >
                        {c ? <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-500" /> : <Circle className="h-7 w-7 shrink-0 text-slate-300 dark:text-slate-600" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-bold text-slate-900 dark:text-white">{p.name}</span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {[effectiveBus === 'all' ? p.bus : '', p.hall].filter(Boolean).join(' • ')}
                            {c && ` • ${L('naik', 'boarded')} ${timeOf(c.at)}${c.by ? ` (${c.pending ? L(c.by, 'You (not sent yet)') : c.by})` : ''}`}
                          </span>
                        </span>
                        {c?.pending && <Pill className="shrink-0 bg-amber-500/15 text-amber-700 dark:text-amber-300">{L('antre', 'queued')}</Pill>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {data?.at && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {L('Diperbarui', 'Updated')} {timeOf(data.at)} WIB • {L('daftar dari spreadsheet panitia (disegarkan tiap 5 menit)', 'list from the committee spreadsheet (refreshed every 5 minutes)')}
                {data.stale ? L(' • spreadsheet sesaat tidak terjangkau, memakai data terakhir', ' • spreadsheet briefly unreachable, using the latest data') : ''}.
              </p>
            )}
          </Glass>
        </>
      )}

      {data && !roster.length && !loading && <EmptyState>{L('Daftar penumpang bus belum tersedia dari spreadsheet panitia.', 'The bus passenger list is not available yet from the committee spreadsheet.')}</EmptyState>}

      {groups && (
        <Glass className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <PieChart className="h-5 w-5 text-orange-500" /> {L('Rekap Pilihan Bus Peserta (anonim)', 'Participant bus choice summary (anonymous)')}
          </div>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {Object.entries(BUS_GROUPS).map(([id, g]) => (
              <Inset key={id} className="p-3.5">
                <div className="text-2xl font-black text-slate-900 dark:text-white">{groups.counts?.[id] || 0}</div>
                <div className="text-sm font-bold text-slate-600 dark:text-slate-300">{tr(g.short)}</div>
              </Inset>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {L(
              `Dari ${groups.total || 0} peserta yang sudah menjawab di aplikasi. Hanya jumlah yang tersimpan — tanpa nama. Perkiraan: peserta yang belum membuka aplikasi tidak terhitung, dan dua peserta dengan nama login yang persis sama terhitung satu.`,
              `From ${groups.total || 0} participants who answered in the app. Only counts are stored — no names. Estimate: participants who have not opened the app are not counted, and two participants with exactly the same sign-in name count as one.`
            )}
          </p>
        </Glass>
      )}

      {isAdmin && roster.length > 0 && (
        <div className="flex justify-end">
          <Btn variant="ghost" icon={Trash2} onClick={() => setConfirmReset(true)}>
            {leg === 'depart' ? L('Kosongkan absensi berangkat', 'Clear departure check') : L('Kosongkan absensi pulang', 'Clear return check')}
          </Btn>
        </div>
      )}
      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={L('Kosongkan absensi?', 'Clear boarding check?')}
        icon={Trash2}
        gradient="from-rose-500 to-pink-600"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setConfirmReset(false)}>
              {L('Batal', 'Cancel')}
            </Btn>
            <Btn variant="danger" onClick={doReset}>
              {L('Ya, kosongkan', 'Yes, clear')}
            </Btn>
          </>
        }
      >
        <p className="text-[15px] text-slate-600 dark:text-slate-300">
          {L('Semua centang perjalanan', 'All checkmarks for the')} <b>{leg === 'depart' ? L('berangkat (24 Des)', 'departure (24 Dec)') : L('pulang (26 Des)', 'return (26 Dec)')}</b>{' '}
          {L('di semua bus akan dihapus. Gunakan hanya setelah uji coba.', 'trip on all buses will be deleted. Use only after a test run.')}
        </p>
      </Modal>
    </div>
  );
}

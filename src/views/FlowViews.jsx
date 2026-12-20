import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, Circle, Clock, BookOpen, Presentation, Timer as TimerIcon, MessageSquare, Plus, Pencil, Trash2, ArrowUp, ArrowDown,
  Play, Pause, SkipBack, SkipForward, RotateCcw, Volume2, VolumeX, CalendarDays, BedDouble, HeartHandshake, Minus, Lock, CalendarPlus, Download, ExternalLink
} from 'lucide-react';
import { useApp } from '../context.js';
import {
  Glass, Inset, Btn, IconBtn, CardHeader, Pill, TextInput, TextArea, Select, Field, Modal, EmptyState, CheckRow, useDraft, BusOnlyBadge, BusOnlyToggle
} from '../components/ui.jsx';
import { SCHEDULE_CATEGORIES, GROUP_STUDY_PHASES, AUDIENCE_LABELS } from '../data/defaults.js';
import { scheduleFor } from '../lib/audience.js';
import RichText from '../components/RichText.jsx';
import { BERITA_DATA } from '../data/berita.js';
import { cx, formatTimer, uid, moveItem, relativeTime, downloadFile } from '../lib/utils.js';
import { buildIcs, googleCalendarUrl, eventTimes } from '../lib/calendar.js';
import { L, tr } from '../lib/i18n.js';

// ============================================================================
// JADWAL HARIAN (status & catatan = pribadi; isi agenda = dikelola Koordinator)
// ============================================================================

function AgendaModal({ open, onClose, initial, onSave, days, hymns }) {
  const [draft, setDraft] = useDraft(initial, open);
  if (!open || !draft) return null;
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const toggleHymn = (id) =>
    set('linkedHymns', draft.linkedHymns.includes(id) ? draft.linkedHymns.filter((x) => x !== id) : [...draft.linkedHymns, id]);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.title ? L('Edit Agenda', 'Edit Item') : L('Tambah Agenda Baru', 'Add New Item')}
      icon={CalendarDays}
      gradient="from-sky-400 to-indigo-600"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            {L('Batal', 'Cancel')}
          </Btn>
          <Btn
            onClick={() => {
              if (!draft.title.trim()) return;
              onSave({ ...draft, title: draft.title.trim(), time: draft.time.trim() });
            }}
          >
            {L('Simpan Agenda', 'Save Item')}
          </Btn>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L('Hari', 'Day')}>
          <Select value={draft.day} onChange={(e) => set('day', e.target.value)}>
            {days.map((d) => (
              <option key={d.id} value={d.id}>
                {tr(d.label)} ({tr(d.sub)})
              </option>
            ))}
          </Select>
        </Field>
        <Field label={L('Waktu', 'Time')}>
          <TextInput value={draft.time} placeholder={L('cth: 19.00–20.00', 'e.g. 19.00–20.00')} onChange={(e) => set('time', e.target.value)} />
        </Field>
        <Field label={L('Judul Agenda', 'Item Title')} className="sm:col-span-2">
          <TextInput value={draft.title} onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field label={L('Ditampilkan untuk', 'Shown to')} className="sm:col-span-2">
          <Select value={draft.audience || 'all'} onChange={(e) => set('audience', e.target.value)}>
            {Object.entries(AUDIENCE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {tr(v)}
              </option>
            ))}
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <BusOnlyToggle id="agenda-busonly" checked={draft.busOnly} onChange={(v) => set('busOnly', v)} leg={draft.busLeg} onLeg={(v) => set('busLeg', v)} />
        </div>
        <Field label={L('Kategori', 'Category')}>
          <Select value={draft.category} onChange={(e) => set('category', e.target.value)}>
            {Object.entries(SCHEDULE_CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>
                {tr(v.label)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={L('Tautkan Berita', 'Link a Message')}>
          <Select value={draft.linkedBerita || ''} onChange={(e) => set('linkedBerita', Number(e.target.value) || null)}>
            <option value="">{L('— Tidak ada —', '— None —')}</option>
            {BERITA_DATA.map((b) => (
              <option key={b.id} value={b.id}>
                {tr(b.title)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={L('Detail / Keterangan', 'Details / Notes')} className="sm:col-span-2">
          <TextArea rows={3} value={draft.detail} onChange={(e) => set('detail', e.target.value)} />
        </Field>
        <div className="sm:col-span-2">
          <div className="mb-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">{L('Tautkan PPT Kidung', 'Link Hymn Slides')}</div>
          <div className="flex flex-wrap gap-2">
            {hymns.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => toggleHymn(h.id)}
                className={cx(
                  'min-h-9 rounded-xl px-3 text-sm font-bold transition',
                  draft.linkedHymns.includes(h.id) ? 'bg-indigo-600 text-white' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                )}
              >
                {h.code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}


// ============================================================================
// SIMPAN KE KALENDER HP (.ics + Google Calendar) — dengan pengingat
// ============================================================================
const REMINDERS = [
  [0, 'Tanpa pengingat', 'No reminder'],
  [10, '10 menit sebelumnya', '10 minutes before'],
  [15, '15 menit sebelumnya', '15 minutes before'],
  [30, '30 menit sebelumnya', '30 minutes before'],
  [60, '1 jam sebelumnya', '1 hour before']
];

function CalendarModal({ req, onClose, days, location, toast }) {
  const [scope, setScope] = useState('all');
  const [reminder, setReminder] = useState(15);
  useEffect(() => {
    if (req) setScope(req.single ? 'single' : 'all');
  }, [req]);
  if (!req) return null;
  const items = (req.single ? [req.single] : scope === 'day' ? req.dayItems : req.allItems).filter((i) => eventTimes(i, days));
  const appUrl = typeof window !== 'undefined' ? `${window.location.origin}/#/flow` : '';
  const download = () => {
    const { ics, count } = buildIcs(items, { days, location, reminderMin: reminder, appUrl });
    if (!count) return toast(L('Tidak ada agenda bertanggal untuk disimpan.', 'There are no dated items to save.'));
    const name = req.single ? `sppn2026-${String(req.single.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.ics` : L('jadwal-sppn-2026.ics', 'sppn-2026-schedule.ics');
    downloadFile(name, ics, 'text/calendar;charset=utf-8');
    toast(L(`${count} agenda disiapkan. Buka berkasnya untuk menambahkan ke kalender.`, `${count} items prepared. Open the file to add them to your calendar.`));
  };
  const gUrl = req.single ? googleCalendarUrl(req.single, { days, location, appUrl }) : '';
  return (
    <Modal open onClose={onClose} title={L('Simpan ke Kalender HP', 'Save to Phone Calendar')} icon={CalendarPlus} gradient="from-sky-400 to-blue-600">
      <div className="space-y-4">
        {req.single ? (
          <Inset className="p-3.5">
            <div className="font-mono text-sm font-extrabold text-slate-700 dark:text-slate-200">{req.single.time}</div>
            <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(req.single.title)}</div>
          </Inset>
        ) : (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L('Agenda yang disimpan', 'Items to save')}>
            {[
              ['all', L(`Semua hari (${req.allItems.length})`, `All days (${req.allItems.length})`)],
              ['day', L(`Hari terpilih (${req.dayItems.length})`, `Selected day (${req.dayItems.length})`)]
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={scope === k}
                onClick={() => setScope(k)}
                className={cx('min-h-10 rounded-xl px-3.5 text-sm font-bold transition', scope === k ? 'bg-sky-600 text-white shadow' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
        <Field label={L('Pengingat', 'Reminder')} hint={L('Agenda bus otomatis diingatkan minimal 1 jam sebelumnya.', 'Bus items are automatically reminded at least 1 hour before.')}>
          <Select value={reminder} onChange={(e) => setReminder(Number(e.target.value))}>
            {REMINDERS.map(([v, l, en]) => (
              <option key={v} value={v}>
                {L(l, en)}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <Btn icon={Download} onClick={download} disabled={!items.length}>
            {L(`Unduh .ics (${items.length} agenda)`, `Download .ics (${items.length} items)`)}
          </Btn>
          {gUrl && (
            <a
              href={gUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/60 px-4 text-sm font-bold text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <ExternalLink className="h-4 w-4" /> Google Calendar
            </a>
          )}
        </div>
        <ul className="space-y-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <li>
            <b>iPhone:</b> {L('ketuk “Unduh .ics” → “Tambahkan Semua” ke Kalender.', 'tap “Download .ics” → “Add All” to Calendar.')}
          </li>
          <li>
            <b>Android:</b> {req.single ? L('pakai tombol “Google Calendar”', 'use the “Google Calendar” button') : L('buka tombol “Kalender” di tiap agenda untuk Google Calendar', 'use the “Calendar” button on each item for Google Calendar')}
            {L(', atau buka berkas .ics dengan aplikasi kalender HP (mis. Samsung Calendar).', ', or open the .ics file with your phone’s calendar app (e.g. Samsung Calendar).')}
          </li>
          <li>
            <b>{L('Komputer:', 'Computer:')}</b> {L('impor berkas .ics di Google Calendar / Outlook.', 'import the .ics file into Google Calendar / Outlook.')}
          </li>
        </ul>
        <p className="text-xs text-slate-500 dark:text-slate-400">{L('Bila jadwal diubah panitia, simpan ulang — agenda yang sama akan diperbarui (tidak dobel) di kebanyakan aplikasi kalender.', 'If the committee changes the schedule, save again — the same items will be updated (not duplicated) in most calendar apps.')}</p>
      </div>
    </Modal>
  );
}

export function ScheduleView() {
  const { shared, personal, update, store, go, openHymn, openBerita, routeParams, toast, isPeserta } = useApp();
  // Tim melihat versi tim (bisa beralih ke pratinjau versi peserta); peserta hanya versi peserta
  const [view, setView] = useState(isPeserta ? 'peserta' : 'team');
  const viewSchedule = useMemo(() => (isPeserta ? shared.schedule : scheduleFor(shared.schedule, view)), [isPeserta, shared.schedule, view]);
  const days = useMemo(() => {
    const used = new Set(viewSchedule.map((s) => s.day));
    return shared.event.days.filter((d) => used.has(d.id) || (!isPeserta && view === 'team'));
  }, [shared.event.days, viewSchedule, isPeserta, view]);
  const firstMain = days.find((d) => d.id !== 'pra') || days[0];
  const [selectedDay, setSelectedDay] = useState(routeParams?.day || firstMain?.id);
  const [filter, setFilter] = useState('all');
  const [noteOpen, setNoteOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [calReq, setCalReq] = useState(null);
  const canEdit = store.canEdit('schedule') && !isPeserta;
  const usedCats = useMemo(() => new Set(viewSchedule.map((s) => s.category)), [viewSchedule]);

  useEffect(() => {
    if (days.length && !days.some((d) => d.id === selectedDay)) setSelectedDay(firstMain?.id);
  }, [days, selectedDay, firstMain]);

  useEffect(() => {
    if (routeParams?.day) setSelectedDay(routeParams.day);
  }, [routeParams]);

  const list = viewSchedule.filter((s) => s.day === selectedDay && (filter === 'all' || s.category === filter));

  const cycle = (id) => {
    const order = ['todo', 'active', 'done'];
    const cur = personal.scheduleStatus[id] || 'todo';
    update('scheduleStatus', (m) => ({ ...m, [id]: order[(order.indexOf(cur) + 1) % order.length] }));
  };

  const saveAgenda = (item) => {
    const exists = shared.schedule.some((s) => s.id === item.id);
    const next = exists ? shared.schedule.map((s) => (s.id === item.id ? item : s)) : [...shared.schedule, item];
    store.commit('schedule', next, `${exists ? 'Mengubah' : 'Menambah'} agenda: ${item.time} ${item.title}`);
    setSelectedDay(item.day);
    setEditing(null);
    toast(L('Agenda tersimpan & tersinkron ke seluruh tim.', 'Item saved & synced to the whole team.'));
  };

  const removeAgenda = (item) => {
    if (!window.confirm(L(`Hapus agenda "${item.title}"?`, `Delete item "${tr(item.title)}"?`))) return;
    store.commit('schedule', shared.schedule.filter((s) => s.id !== item.id), `Menghapus agenda: ${item.title}`);
  };

  const moveAgenda = (item, delta) => {
    const sameDay = shared.schedule.filter((s) => s.day === item.day);
    const idx = sameDay.findIndex((s) => s.id === item.id);
    const target = sameDay[idx + delta];
    if (!target) return;
    const a = shared.schedule.findIndex((s) => s.id === item.id);
    const b = shared.schedule.findIndex((s) => s.id === target.id);
    store.commit('schedule', moveItem(shared.schedule, a, b - a));
  };

  return (
    <div className="space-y-4">
      {!isPeserta && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-2 pl-3">
          <span className="text-sm font-bold text-slate-600 dark:text-slate-300">{L('Tampilan:', 'View:')}</span>
          {[
            ['team', L('Versi Tim Pelayanan', 'Serving team version')],
            ['peserta', L('Lihat versi Peserta', 'View participant version')]
          ].map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={cx('min-h-10 rounded-xl px-3.5 text-sm font-bold transition', view === k ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10')}
            >
              {lbl}
            </button>
          ))}
          {view === 'peserta' && <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{L('Persis seperti yang dilihat peserta umum.', 'Exactly what general participants see.')}</span>}
        </div>
      )}
      <div className={cx('grid grid-cols-2 gap-2.5', days.length >= 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}>
        {days.map((d) => {
          const items = viewSchedule.filter((s) => s.day === d.id);
          const done = items.filter((s) => personal.scheduleStatus[s.id] === 'done').length;
          const active = selectedDay === d.id;
          return (
            <Glass
              as="button"
              key={d.id}
              onClick={() => setSelectedDay(d.id)}
              className={cx('p-4 text-left transition', active ? 'ring-4 ring-indigo-500/40' : 'hover:-translate-y-0.5')}
            >
              <div className="text-base font-extrabold text-slate-900 dark:text-white">{tr(d.label)}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{tr(d.sub)}</div>
              <div className="mt-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {done}/{items.length} {L('selesai', 'done')}
              </div>
            </Glass>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...Object.keys(SCHEDULE_CATEGORIES).filter((k) => usedCats.has(k))].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cx(
                'min-h-10 rounded-full px-4 text-sm font-bold transition',
                filter === f ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white/60 text-slate-600 hover:bg-white dark:bg-white/5 dark:text-slate-300'
              )}
            >
              {f === 'all' ? L('Semua', 'All') : tr(SCHEDULE_CATEGORIES[f].label)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
        <Btn variant="ghost" icon={CalendarPlus} onClick={() => setCalReq({ allItems: viewSchedule, dayItems: list })}>
          {L('Simpan ke Kalender', 'Save to Calendar')}
        </Btn>
        {canEdit && (
          <Btn
            icon={Plus}
            onClick={() =>
              setEditing({ id: uid('ag'), day: selectedDay, time: '', title: '', category: 'general', detail: '', linkedBerita: null, linkedHymns: [], audience: 'all' })
            }
          >
            {L('Tambah Agenda', 'Add Item')}
          </Btn>
        )}
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        {list.length === 0 && <EmptyState>{L('Belum ada agenda pada hari/kategori ini.', 'No items for this day/category yet.')}</EmptyState>}
        {list.map((item) => {
          const st = personal.scheduleStatus[item.id] || 'todo';
          const meta = SCHEDULE_CATEGORIES[item.category] || SCHEDULE_CATEGORIES.general;
          const note = personal.scheduleNotes[item.id] || '';
          return (
            <Glass key={item.id} className={cx('p-4 sm:p-5', st === 'active' && 'ring-4 ring-amber-400/50', st === 'done' && 'opacity-75')}>
              <div className="flex items-start gap-3">
                <button onClick={() => cycle(item.id)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition hover:bg-slate-500/10" title={L('Ubah status: Belum → Berjalan → Selesai', 'Change status: Not yet → In progress → Done')}>
                  {st === 'done' ? (
                    <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                  ) : st === 'active' ? (
                    <Clock className="h-7 w-7 animate-pulse text-amber-500" />
                  ) : (
                    <Circle className="h-7 w-7 text-slate-400" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-900/5 px-2 py-0.5 font-mono text-sm font-extrabold text-slate-800 dark:bg-white/10 dark:text-slate-100">{item.time}</span>
                    <Pill className={meta.cls}>{tr(meta.label)}</Pill>
                    {st === 'active' && <Pill className="bg-amber-500 text-white">{L('BERJALAN', 'IN PROGRESS')}</Pill>}
                    {!isPeserta && item.audience === 'team' && <Pill className="bg-violet-500/15 text-violet-700 dark:text-violet-300">{L('Khusus Tim', 'Team only')}</Pill>}
                    {!isPeserta && item.audience === 'peserta' && <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{L('Versi Peserta', 'Participant version')}</Pill>}
                    {item.busOnly && <BusOnlyBadge leg={item.busLeg} />}
                  </div>
                  <h3 className={cx('mt-1.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg', st === 'done' && 'line-through')}>{tr(item.title)}</h3>
                  {item.detail && (
                    <p className="mt-1 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                      <RichText text={tr(item.detail)} />
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.linkedBerita && (
                      <Btn size="sm" variant="ghost" icon={BookOpen} onClick={() => openBerita(item.linkedBerita)}>
                        {L('Berita', 'Message')} {item.linkedBerita}
                      </Btn>
                    )}
                    {item.linkedHymns.map((hid) => {
                      const h = shared.hymnsPpt.find((x) => x.id === hid);
                      return h ? (
                        <Btn key={hid} size="sm" variant="ghost" icon={Presentation} onClick={() => openHymn(hid)}>
                          PPT {h.code}
                        </Btn>
                      ) : null;
                    })}
                    {item.category === 'grouping' && !isPeserta && (
                      <Btn size="sm" variant="warning" icon={TimerIcon} onClick={() => go('flow', 'timer')}>
                        Timer 45'
                      </Btn>
                    )}
                    <Btn size="sm" variant="ghost" icon={MessageSquare} onClick={() => setNoteOpen(noteOpen === item.id ? null : item.id)}>
                      {note ? L('Catatan ✓', 'Notes ✓') : L('Catatan', 'Notes')}
                    </Btn>
                    <Btn size="sm" variant="ghost" icon={CalendarPlus} onClick={() => setCalReq({ single: item })} aria-label={L(`Simpan ${item.title} ke kalender`, `Save ${tr(item.title)} to calendar`)}>
                      {L('Kalender', 'Calendar')}
                    </Btn>
                  </div>
                  {noteOpen === item.id && (
                    <TextArea
                      className="mt-3"
                      rows={2}
                      value={note}
                      placeholder={L('Catatan pribadi untuk agenda ini...', 'Personal notes for this item...')}
                      onChange={(e) => update('scheduleNotes', (m) => ({ ...m, [item.id]: e.target.value }))}
                    />
                  )}
                </div>
                {canEdit && (
                  <div className="flex shrink-0 flex-col gap-1">
                    <IconBtn icon={Pencil} label={L('Edit agenda', 'Edit item')} tone="plain" className="h-9 w-9" onClick={() => setEditing(item)} />
                    <IconBtn icon={ArrowUp} label={L('Naikkan', 'Move up')} tone="plain" className="h-9 w-9" onClick={() => moveAgenda(item, -1)} />
                    <IconBtn icon={ArrowDown} label={L('Turunkan', 'Move down')} tone="plain" className="h-9 w-9" onClick={() => moveAgenda(item, 1)} />
                    <IconBtn icon={Trash2} label={L('Hapus agenda', 'Delete item')} tone="danger" className="h-9 w-9" onClick={() => removeAgenda(item)} />
                  </div>
                )}
              </div>
            </Glass>
          );
        })}
      </div>

      <CalendarModal req={calReq} onClose={() => setCalReq(null)} days={shared.event.days} location={shared.location} toast={toast} />
      <AgendaModal open={Boolean(editing)} initial={editing} days={days} hymns={shared.hymnsPpt} onClose={() => setEditing(null)} onSave={saveAgenda} />
    </div>
  );
}

// ============================================================================
// TIMER GROUP BELAJAR 45 MENIT
// ============================================================================

export function TimerView() {
  const { timer, personal } = useApp();
  const { phaseIndex, timeLeft, running, setRunning, jumpTo, reset, soundEnabled, setSoundEnabled, memberCount, setMemberCount } = timer;
  const phase = GROUP_STUDY_PHASES[phaseIndex];
  const pct = Math.round(((phase.durationSec - timeLeft) / phase.durationSec) * 100);
  const perMember = Math.floor((10 * 60) / Math.max(1, memberCount));

  return (
    <Glass className="overflow-hidden">
      <div className={cx('bg-gradient-to-br p-6 text-white sm:p-8', phase.accent)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Pill className="bg-white/20 text-sm text-white">
            {tr(phase.title)} ({phase.minutes} {L('Menit', 'Minutes')})
          </Pill>
          <div className="flex items-center gap-2">
            <Pill className="bg-black/20 text-sm text-white">{personal.profile.sportHallTeam}</Pill>
            <button onClick={() => setSoundEnabled(!soundEnabled)} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 hover:bg-white/30" aria-label={L('Bunyi bel ganti fase', 'Phase change bell')}>
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="my-8 text-center">
          <div className="font-mono text-7xl font-black tabular-nums tracking-tight sm:text-8xl lg:text-9xl">{formatTimer(timeLeft)}</div>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/90 sm:text-lg">{tr(phase.desc)}</p>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-black/25">
          <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button disabled={phaseIndex === 0} onClick={() => jumpTo(phaseIndex - 1)} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 disabled:opacity-40" aria-label={L('Fase sebelumnya', 'Previous phase')}>
            <SkipBack className="h-6 w-6" />
          </button>
          <button onClick={() => setRunning(!running)} className="inline-flex min-h-14 min-w-[190px] items-center justify-center gap-2 rounded-2xl bg-white px-7 text-lg font-black text-slate-900 shadow-xl transition hover:scale-105">
            {running ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            {running ? L('Jeda Timer', 'Pause Timer') : L('Mulai Timer', 'Start Timer')}
          </button>
          <button
            disabled={phaseIndex === GROUP_STUDY_PHASES.length - 1}
            onClick={() => jumpTo(phaseIndex + 1)}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 disabled:opacity-40"
            aria-label={L('Fase berikutnya', 'Next phase')}
          >
            <SkipForward className="h-6 w-6" />
          </button>
          <button onClick={reset} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-black/25 hover:bg-black/40" aria-label={L('Reset 45 menit', 'Reset 45 minutes')}>
            <RotateCcw className="h-6 w-6" />
          </button>
        </div>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GROUP_STUDY_PHASES.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => jumpTo(idx)}
              className={cx(
                'rounded-2xl border p-4 text-left transition',
                idx === phaseIndex ? 'border-indigo-500 bg-indigo-500/5 ring-4 ring-indigo-500/20' : 'border-slate-200/80 bg-white/50 dark:border-white/10 dark:bg-white/5'
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cx('rounded-lg px-2 py-0.5 text-xs font-extrabold', p.pill)}>{p.minutes} {L('MENIT', 'MIN')}</span>
                {idx < phaseIndex && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
              </div>
              <div className="mt-2 text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(p.title)}</div>
            </button>
          ))}
        </div>
        <Inset className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">{L("Kalkulator Waktu Bicara Fase 3 (10' Outline)", "Phase 3 Speaking Time Calculator (10' Outline)")}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{L('Bagi adil waktu membicarakan outline sesuai jumlah anggota.', 'Share the outline discussion time fairly by number of members.')}</div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <IconBtn icon={Minus} label={L('Kurangi anggota', 'Fewer members')} onClick={() => setMemberCount(Math.max(2, memberCount - 1))} />
              <span className="min-w-[84px] text-center text-base font-extrabold text-slate-900 dark:text-white">{memberCount} {L('Orang', 'People')}</span>
              <IconBtn icon={Plus} label={L('Tambah anggota', 'More members')} onClick={() => setMemberCount(Math.min(20, memberCount + 1))} />
            </div>
            <Pill className="bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm text-slate-950">
              {L(`± ${Math.floor(perMember / 60)}m ${perMember % 60}d / org`, `± ${Math.floor(perMember / 60)}m ${perMember % 60}s / person`)}
            </Pill>
          </div>
        </Inset>
      </div>
    </Glass>
  );
}

// ============================================================================
// KAMAR & PENDAMPINGAN PEMUDA
// ============================================================================

export function RoomView() {
  const { shared, personal, update, store, toast } = useApp();
  const [name, setName] = useState('');
  const [info, setInfo] = useState('');
  const logs = shared.shepherdingLogs;
  const myKey = store.session?.memberKey;
  const isAdmin = store.session?.roleId === 'koordinator';

  const nights = useMemo(
    () => [
      { key: 'day24', title: 'Kamis, 24 Desember (Malam 1)', en: 'Thursday, 24 December (Night 1)' },
      { key: 'day25', title: 'Jumat, 25 Desember (Malam 2)', en: 'Friday, 25 December (Night 2)' }
    ],
    []
  );
  const items = [
    { field: 'pendampinganMakan', label: 'Pendampingan saat makan (peka terhadap pemuda / semester akhir)', en: 'Accompany youth at meals (be sensitive to young people / final-semester students)' },
    { field: 'penuntutan', label: '21.30–22.30 Penuntutan (sharing pengalaman & sukacita pelatihan)', en: '21.30–22.30 Shepherding (sharing experiences & the joy of the training)' },
    { field: 'doaMalam', label: 'Doa Malam Kamar bersama', en: 'Evening prayer together in the room' }
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Glass className="p-5 sm:p-6">
        <CardHeader icon={BedDouble} gradient="from-violet-400 to-purple-600" title={L('Checklist Kamar & Makan', 'Room & Meals Checklist')} subtitle={L('Doa malam, pendampingan makan, dan Penuntutan 21.30–22.30.', 'Evening prayer, accompanying at meals, and Shepherding 21.30–22.30.')} />
        <div className="mt-4 space-y-3">
          {nights.map((d) => (
            <Inset key={d.key} className="p-3">
              <div className="mb-1 px-2 text-sm font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-300">{L(d.title, d.en)}</div>
              {items.map((it) => (
                <CheckRow key={it.field} checked={Boolean(personal.roomCare[d.key]?.[it.field])} onToggle={() => update(`roomCare.${d.key}.${it.field}`, (v) => !v)}>
                  {L(it.label, it.en)}
                </CheckRow>
              ))}
            </Inset>
          ))}
        </div>
      </Glass>

      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={HeartHandshake}
          gradient="from-pink-500 to-rose-600"
          title={L('Log Pendampingan Pemuda (Tim)', 'Youth Shepherding Log (Team)')}
          subtitle={L('Dibagikan ke tim untuk tindak lanjut & doa bersama.', 'Shared with the team for follow-up & praying together.')}
          right={store.logsStatus === 'error' ? <IconBtn icon={RotateCcw} label={L('Muat ulang log', 'Reload log')} onClick={() => store.refreshLogs()} /> : null}
        />
        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-emerald-500/10 px-3.5 py-2.5 text-sm leading-snug text-emerald-800 dark:text-emerald-200">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{L('Privat: hanya dapat dibaca tim pelayanan yang login. Nama pemuda tidak ikut tercatat di log aktivitas.', 'Private: only signed-in serving team members can read this. Youth names are not recorded in the activity log.')}</span>
        </div>
        <form
          className="mt-4 space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const id = uid('lg').replace(/[^A-Za-z0-9_-]/g, '');
            store.commitLog(id, { name: name.trim().slice(0, 80), info: info.trim().slice(0, 200) || 'Pemuda / Semester Akhir' }, 'Menambah log pendampingan pemuda');
            setName('');
            setInfo('');
            toast(L('Log pendampingan dibagikan ke tim.', 'Shepherding log shared with the team.'));
          }}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder={L('Nama pemuda...', 'Young person’s name...')} />
            <TextInput value={info} onChange={(e) => setInfo(e.target.value)} placeholder={L('Lokalitas / Sem. Akhir / Beban...', 'Locality / Final semester / Burden...')} />
          </div>
          <Btn type="submit" className="w-full" icon={Plus}>
            {L('Tambah ke Log Pendampingan', 'Add to Shepherding Log')}
          </Btn>
        </form>
        <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
          {logs.length === 0 && (store.logsStatus === 'loading' || store.logsStatus === 'idle') && <EmptyState>{L('Memuat log pendampingan...', 'Loading shepherding log...')}</EmptyState>}
          {logs.length === 0 && store.logsStatus === 'error' && <EmptyState>{L('Gagal memuat log. Periksa koneksi lalu tekan tombol muat ulang.', 'Could not load the log. Check your connection, then press the reload button.')}</EmptyState>}
          {logs.length === 0 && store.logsStatus === 'ok' && <EmptyState>{L('Belum ada catatan. Catat saat makan bersama atau di FTT Corner!', 'No entries yet. Add one during meals or at the FTT Corner!')}</EmptyState>}
          {logs.map((l) => (
            <Inset key={l.id} className="flex items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-slate-900 dark:text-white">{l.name}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{tr(l.info)}</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {L('oleh', 'by')} {l.by || '—'} • {relativeTime(l.at)}
                </div>
              </div>
              {(isAdmin || l.byKey === myKey) && (
                <IconBtn icon={Trash2} label={L('Hapus log', 'Delete log')} tone="danger" onClick={() => store.commitLog(l.id, null, 'Menghapus log pendampingan pemuda')} />
              )}
            </Inset>
          ))}
        </div>
      </Glass>
    </div>
  );
}

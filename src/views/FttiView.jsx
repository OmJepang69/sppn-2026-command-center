import React, { useMemo, useState } from 'react';
import { ShieldCheck, Music, Store, CalendarClock, Users, MessageSquare, Camera, Share2, Activity, Presentation, Plus, Trash2, Copy, HeartHandshake } from 'lucide-react';
import { useApp } from '../context.js';
import {
  Glass, Inset, Btn, IconBtn, CardHeader, Pill, TextInput, Select, AccessBadge, CheckRow, CommitInput, EditToggle, Modal, EmptyState, PageHeader, Progress
} from '../components/ui.jsx';
import { buildWhatsappReport } from '../lib/metrics.js';
import { cx, uid, copyToClipboard } from '../lib/utils.js';
import { L, tr, getLang } from '../lib/i18n.js';

const CORNER_META = {
  belum: { lbl: 'Belum', en: 'Not yet', cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300' },
  draft: { lbl: 'Proses', en: 'In progress', cls: 'bg-amber-500/20 text-amber-800 dark:text-amber-300' },
  review: { lbl: 'Review', en: 'Review', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  ready: { lbl: 'Siap ✓', en: 'Ready ✓', cls: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' }
};
const SONG_META = {
  belum: { lbl: 'Belum', en: 'Not yet', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
  proses: { lbl: 'Menghafal', en: 'Memorizing', cls: 'bg-amber-500/20 text-amber-800 dark:text-amber-300' },
  hafal: { lbl: 'Hafal ✓', en: 'Memorized ✓', cls: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' }
};

const nextOf = (order, cur) => order[(order.indexOf(cur) + 1) % order.length];

// Laporan WA versi English (kata tetap diterjemahkan, isi lewat tr()); versi Indonesia tetap dari metrics.js
function buildWhatsappReportEn(shared, metrics) {
  const m = shared.ministry;
  const cornerLines = m.fttCorner
    .map((c) => `  - ${tr(c.item)}: ${c.status === 'ready' ? '✅ Ready' : c.status === 'review' ? '🔍 Review' : c.status === 'draft' ? '📝 In progress' : '⏳ Not yet'}${c.note ? ` (${c.note})` : ''}`)
    .join('\n');
  const songLines = m.musicChoir.songs.map((s) => `  - ${tr(s.title)}: ${s.status === 'hafal' ? '✅ Memorized' : s.status === 'proses' ? '🎵 Memorizing' : '⏳ Not yet'}`).join('\n');
  const testLines = m.testimonies.map((t) => `  - ${tr(t.gender)}: ${t.name || '(not filled in yet)'} [${t.status === 'ready' ? 'Ready' : 'Preparation'}]`).join('\n');
  const gtReady = m.gt.members.filter((x) => x.ready).length;
  return `*FTTI SERVICE PROGRESS REPORT — ${tr(shared.event.appName)}*
Theme: _${tr(shared.event.title)}_
Overall FTTI progress: *${metrics.ministryPct}%* (${metrics.minDone}/${metrics.minTotal})

1. *Coordinator:* ${m.coordinator.pic} (${m.coordinator.tasks.filter((t) => t.done).length}/${m.coordinator.tasks.length} tasks)
2. *Music & Choir:* ${m.musicChoir.pics} (Coord: ${m.musicChoir.coordination})
${songLines}
3. *GT Team:* ${m.gt.leader} + ${gtReady}/${m.gt.members.length} brothers/sisters ready (Coord: ${m.gt.coordination})
4. *FTT Corner:*
${cornerLines}
5. *Camera:* ${m.camera.pics} (${m.camera.tasks.filter((t) => t.done).length}/${m.camera.tasks.length} ready)
6. *Testimony:*
${testLines}

_Prayer burden: Throughout our days in Bandung, may we be led by the Spirit & give the devil no foothold._ 🙏`;
}

function StatusBtn({ meta, onClick, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx('inline-flex min-h-9 shrink-0 items-center rounded-full px-3.5 text-sm font-extrabold transition disabled:cursor-default', meta.cls)}
    >
      {L(meta.lbl, meta.en)}
    </button>
  );
}

// Daftar tugas: centang (yang berhak) + edit teks/tambah/hapus saat mode edit
function TaskList({ tasks, canEdit, editing, onChange, label }) {
  const [text, setText] = useState('');
  return (
    <div className="space-y-1">
      {tasks.length === 0 && <EmptyState>{L('Belum ada tugas.', 'No tasks yet.')}</EmptyState>}
      {tasks.map((t) =>
        editing ? (
          <div key={t.id} className="flex items-center gap-2 py-1">
            <CommitInput value={t.text} onCommit={(v) => onChange(tasks.map((x) => (x.id === t.id ? { ...x, text: v } : x)), `Mengubah tugas ${label}`)} />
            <IconBtn icon={Trash2} label={L('Hapus tugas', 'Delete task')} tone="danger" onClick={() => onChange(tasks.filter((x) => x.id !== t.id), `Menghapus tugas ${label}: "${t.text}"`)} />
          </div>
        ) : (
          <CheckRow
            key={t.id}
            checked={t.done}
            disabled={!canEdit}
            onToggle={() => onChange(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)), `${!t.done ? 'Menyelesaikan' : 'Membuka kembali'} tugas ${label}: "${t.text}"`)}
          >
            {tr(t.text)}
          </CheckRow>
        )
      )}
      {editing && (
        <form
          className="flex gap-2 pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            onChange([...tasks, { id: uid('t'), text: text.trim(), done: false }], `Menambah tugas ${label}: "${text.trim()}"`);
            setText('');
          }}
        >
          <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder={L('Tugas baru...', 'New task...')} />
          <Btn type="submit" icon={Plus}>
            {L('Tambah', 'Add')}
          </Btn>
        </form>
      )}
    </div>
  );
}

function MinistryCard({ icon, gradient, title, subtitle, section, children, editing, setEditing }) {
  const { store } = useApp();
  const canEdit = store.canEdit(`ministry/${section}`);
  return (
    <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
      <CardHeader
        icon={icon}
        gradient={gradient}
        title={title}
        subtitle={subtitle}
        right={
          <>
            <AccessBadge canEdit={canEdit} />
            {canEdit && setEditing && <EditToggle editing={editing} onClick={() => setEditing(!editing)} />}
          </>
        }
      />
      <div className="mt-4">{children(canEdit)}</div>
    </Glass>
  );
}

export default function FttiView() {
  const { shared, store, metrics, openSync, openHymn, toast, role, go, openAdmin } = useApp();
  const m = shared.ministry;
  const [edit, setEdit] = useState({});
  const [reportOpen, setReportOpen] = useState(false);
  const isEditing = (k) => Boolean(edit[k]);
  const toggleEdit = (k) => (v) => setEdit((e) => ({ ...e, [k]: v }));
  const save = (section, value, note) => store.commit(`ministry/${section}`, value, note);
  const lang = getLang();
  const report = useMemo(() => (lang === 'en' ? buildWhatsappReportEn(shared, metrics) : buildWhatsappReport(shared, metrics)), [shared, metrics, lang, reportOpen]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        gradient="from-emerald-400 to-teal-600"
        title={L('Pusat Pelayanan FTTI', 'FTTI Service Hub')}
        subtitle={L(
          `Login sebagai ${role.label} • Progres total ${metrics.ministryPct}% (${metrics.minDone}/${metrics.minTotal})`,
          `Signed in as ${tr(role.label)} • Total progress ${metrics.ministryPct}% (${metrics.minDone}/${metrics.minTotal})`
        )}
        actions={
          <>
            <Btn variant="warning" icon={HeartHandshake} onClick={() => (role.id === 'koordinator' ? openAdmin('minat') : go('ftti', 'minat'))}>
              {role.id === 'koordinator' ? L('Rekap Minat FTTI', 'FTTI Interest Summary') : L('Kartu Minat FTTI', 'FTTI Interest Card')}
            </Btn>
            <Btn variant="ghost" icon={Activity} onClick={openSync}>
              {L('Log Live', 'Live Log')}
            </Btn>
            <Btn variant="success" icon={Share2} onClick={() => setReportOpen(true)}>
              {L('Laporan WA', 'WhatsApp report')}
            </Btn>
          </>
        }
      />
      <Progress value={metrics.ministryPct} barClass="from-emerald-400 via-teal-500 to-cyan-500" className="h-3" />

      <div className="columns-1 gap-5 lg:columns-2 2xl:columns-3">
        {/* KOORDINATOR */}
        <MinistryCard icon={ShieldCheck} gradient="from-amber-400 to-orange-600" title={m.coordinator.pic || L('Koordinator', 'Coordinator')} subtitle={L('Koordinator Umum', 'General Coordinator')} section="coordinator" editing={isEditing('coord')} setEditing={toggleEdit('coord')}>
          {(canEdit) => (
            <>
              {isEditing('coord') && (
                <div className="mb-3">
                  <CommitInput value={m.coordinator.pic} placeholder={L('Nama koordinator', 'Coordinator name')} onCommit={(v) => save('coordinator', { ...m.coordinator, pic: v }, 'Mengubah nama koordinator')} />
                </div>
              )}
              <TaskList tasks={m.coordinator.tasks} canEdit={canEdit} editing={isEditing('coord')} label="Koordinator" onChange={(tasks, note) => save('coordinator', { ...m.coordinator, tasks }, note)} />
            </>
          )}
        </MinistryCard>

        {/* MUSIK & CHOIR */}
        <MinistryCard icon={Music} gradient="from-emerald-400 to-teal-600" title={m.musicChoir.pics || L('Musik & Choir', 'Music & Choir')} subtitle={L(`Koordinasi: ${m.musicChoir.coordination}`, `Coordination: ${m.musicChoir.coordination}`)} section="musicChoir" editing={isEditing('music')} setEditing={toggleEdit('music')}>
          {(canEdit) => (
            <div className="space-y-4">
              {isEditing('music') && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <CommitInput value={m.musicChoir.pics} placeholder={L('Nama PIC', 'PIC name')} onCommit={(v) => save('musicChoir', { ...m.musicChoir, pics: v }, 'Mengubah PIC Musik')} />
                  <CommitInput value={m.musicChoir.coordination} placeholder={L('Koordinasi dengan', 'Coordinate with')} onCommit={(v) => save('musicChoir', { ...m.musicChoir, coordination: v })} />
                </div>
              )}
              <div className="space-y-2">
                {m.musicChoir.songs.map((s) => (
                  <Inset key={s.id} className="p-3">
                    {isEditing('music') ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <CommitInput value={s.title} placeholder={L('Judul lagu', 'Song title')} onCommit={(v) => save('musicChoir', { ...m.musicChoir, songs: m.musicChoir.songs.map((x) => (x.id === s.id ? { ...x, title: v } : x)) })} />
                          <IconBtn icon={Trash2} label={L('Hapus lagu', 'Delete song')} tone="danger" onClick={() => save('musicChoir', { ...m.musicChoir, songs: m.musicChoir.songs.filter((x) => x.id !== s.id) }, `Menghapus lagu: ${s.title}`)} />
                        </div>
                        <Select value={s.hymnId} onChange={(e) => save('musicChoir', { ...m.musicChoir, songs: m.musicChoir.songs.map((x) => (x.id === s.id ? { ...x, hymnId: e.target.value } : x)) })}>
                          <option value="">{L('— Tautkan ke PPT —', '— Link to PPT —')}</option>
                          {shared.hymnsPpt.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.code} — {tr(h.title)}
                            </option>
                          ))}
                        </Select>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(s.title)}</div>
                          {s.hymnId && (
                            <button onClick={() => openHymn(s.hymnId)} className="mt-0.5 inline-flex min-h-8 items-center gap-1 text-sm font-bold text-indigo-600 hover:underline dark:text-indigo-300">
                              <Presentation className="h-4 w-4" /> {L('Buka PPT & Latihan Hafalan', 'Open PPT & Memorization Practice')}
                            </button>
                          )}
                        </div>
                        <StatusBtn
                          meta={SONG_META[s.status]}
                          disabled={!canEdit}
                          onClick={() => {
                            const st = nextOf(['belum', 'proses', 'hafal'], s.status);
                            save('musicChoir', { ...m.musicChoir, songs: m.musicChoir.songs.map((x) => (x.id === s.id ? { ...x, status: st } : x)) }, `Status hafalan "${s.title}" → ${SONG_META[st].lbl}`);
                          }}
                        />
                      </div>
                    )}
                  </Inset>
                ))}
                {isEditing('music') && (
                  <Btn size="sm" variant="soft" icon={Plus} onClick={() => save('musicChoir', { ...m.musicChoir, songs: [...m.musicChoir.songs, { id: uid('ms'), hymnId: '', title: 'Lagu baru', detail: '', status: 'belum' }] }, 'Menambah lagu choir')}>
                    {L('Tambah Lagu', 'Add Song')}
                  </Btn>
                )}
              </div>
              <TaskList tasks={m.musicChoir.tasks} canEdit={canEdit} editing={isEditing('music')} label="Musik & Choir" onChange={(tasks, note) => save('musicChoir', { ...m.musicChoir, tasks }, note)} />
            </div>
          )}
        </MinistryCard>

        {/* FTT CORNER */}
        <MinistryCard
          icon={Store}
          gradient="from-orange-400 to-rose-500"
          title={L('Materi FTT Corner', 'FTT Corner Materials')}
          subtitle={L(`${m.fttCorner.filter((c) => c.status === 'ready').length}/${m.fttCorner.length} siap`, `${m.fttCorner.filter((c) => c.status === 'ready').length}/${m.fttCorner.length} ready`)}
          section="fttCorner"
          editing={isEditing('corner')}
          setEditing={toggleEdit('corner')}
        >
          {(canEdit) => (
            <div className="space-y-2">
              {m.fttCorner.map((c) => (
                <Inset key={c.id} className="flex items-center gap-2 p-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    {isEditing('corner') ? (
                      <CommitInput value={c.item} placeholder={L('Nama materi', 'Material name')} onCommit={(v) => save('fttCorner', m.fttCorner.map((x) => (x.id === c.id ? { ...x, item: v } : x)))} />
                    ) : (
                      <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(c.item)}</div>
                    )}
                    {canEdit ? (
                      <CommitInput
                        className="min-h-9 text-sm"
                        value={c.note}
                        placeholder={L('Catatan...', 'Notes...')}
                        onCommit={(v) => save('fttCorner', m.fttCorner.map((x) => (x.id === c.id ? { ...x, note: v } : x)), `Memperbarui catatan FTT Corner: ${c.item}`)}
                      />
                    ) : (
                      c.note && <div className="text-sm text-slate-500 dark:text-slate-400">{c.note}</div>
                    )}
                  </div>
                  {isEditing('corner') ? (
                    <IconBtn icon={Trash2} label={L('Hapus materi', 'Delete material')} tone="danger" onClick={() => save('fttCorner', m.fttCorner.filter((x) => x.id !== c.id), `Menghapus materi FTT Corner: ${c.item}`)} />
                  ) : (
                    <StatusBtn
                      meta={CORNER_META[c.status]}
                      disabled={!canEdit}
                      onClick={() => {
                        const st = nextOf(['belum', 'draft', 'review', 'ready'], c.status);
                        save('fttCorner', m.fttCorner.map((x) => (x.id === c.id ? { ...x, status: st } : x)), `FTT Corner "${c.item}" → ${CORNER_META[st].lbl}`);
                      }}
                    />
                  )}
                </Inset>
              ))}
              {isEditing('corner') && (
                <Btn size="sm" variant="soft" icon={Plus} onClick={() => save('fttCorner', [...m.fttCorner, { id: uid('fc'), item: 'Materi baru', status: 'belum', note: '' }], 'Menambah materi FTT Corner')}>
                  {L('Tambah Materi', 'Add Material')}
                </Btn>
              )}
            </div>
          )}
        </MinistryCard>

        {/* PIKET BOOTH */}
        <MinistryCard icon={CalendarClock} gradient="from-sky-400 to-cyan-600" title={L('Piket Jaga Booth', 'Booth Duty Roster')} subtitle={L('Isi nama petugas tiap jam istirahat', 'Fill in who is on duty at each break')} section="cornerRoster" editing={isEditing('roster')} setEditing={toggleEdit('roster')}>
          {(canEdit) => (
            <div className="space-y-2">
              {m.cornerRoster.map((r) => (
                <Inset key={r.id} className="space-y-1.5 p-3">
                  {isEditing('roster') ? (
                    <div className="flex gap-2">
                      <CommitInput value={r.slot} placeholder={L('Label slot (hari & jam)', 'Slot label (day & time)')} onCommit={(v) => save('cornerRoster', m.cornerRoster.map((x) => (x.id === r.id ? { ...x, slot: v } : x)))} />
                      <IconBtn icon={Trash2} label={L('Hapus slot', 'Delete slot')} tone="danger" onClick={() => save('cornerRoster', m.cornerRoster.filter((x) => x.id !== r.id), `Menghapus slot piket: ${r.slot}`)} />
                    </div>
                  ) : (
                    <div className="text-sm font-bold text-slate-500 dark:text-slate-400">{tr(r.slot)}</div>
                  )}
                  {canEdit ? (
                    <CommitInput value={r.pic} placeholder={L('Nama petugas piket (mis. Sdra. A & Sdri. B)...', 'Names on duty (e.g. Sdra. A & Sdri. B)...')} onCommit={(v) => save('cornerRoster', m.cornerRoster.map((x) => (x.id === r.id ? { ...x, pic: v } : x)), `Piket booth (${r.slot}): ${v || '—'}`)} />
                  ) : (
                    <div className="text-[15px] font-bold text-slate-900 dark:text-white">{r.pic || L('— belum diisi —', '— not filled in yet —')}</div>
                  )}
                </Inset>
              ))}
              {isEditing('roster') && (
                <Btn size="sm" variant="soft" icon={Plus} onClick={() => save('cornerRoster', [...m.cornerRoster, { id: uid('r'), slot: 'Slot baru', pic: '' }], 'Menambah slot piket booth')}>
                  {L('Tambah Slot Piket', 'Add Duty Slot')}
                </Btn>
              )}
            </div>
          )}
        </MinistryCard>

        {/* GT */}
        <MinistryCard
          icon={Users}
          gradient="from-violet-400 to-purple-600"
          title={m.gt.leader || L('Tim GT', 'GT Team')}
          subtitle={L(
            `Koordinasi: ${m.gt.coordination} • ${m.gt.members.filter((x) => x.ready).length}/${m.gt.members.length} siap`,
            `Coordination: ${m.gt.coordination} • ${m.gt.members.filter((x) => x.ready).length}/${m.gt.members.length} ready`
          )}
          section="gt"
          editing={isEditing('gt')}
          setEditing={toggleEdit('gt')}
        >
          {(canEdit) => (
            <div className="space-y-2">
              {isEditing('gt') && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <CommitInput value={m.gt.leader} placeholder={L('Ketua GT', 'GT leader')} onCommit={(v) => save('gt', { ...m.gt, leader: v })} />
                  <CommitInput value={m.gt.coordination} placeholder={L('Koordinasi dengan', 'Coordinate with')} onCommit={(v) => save('gt', { ...m.gt, coordination: v })} />
                </div>
              )}
              {m.gt.members.map((x, idx) => (
                <Inset key={x.id} className="flex items-center gap-2 px-2 py-1.5">
                  <CheckRow
                    className="flex-none"
                    checked={x.ready}
                    disabled={!canEdit}
                    onToggle={() => save('gt', { ...m.gt, members: m.gt.members.map((y) => (y.id === x.id ? { ...y, ready: !y.ready } : y)) }, `Anggota GT "${x.name}" → ${!x.ready ? 'SIAP' : 'BELUM'}`)}
                  >
                    <span className="sr-only">{L('Siap', 'Ready')}</span>
                  </CheckRow>
                  <span className="text-sm font-bold text-slate-400">{idx + 1}.</span>
                  {canEdit ? (
                    <CommitInput className="min-h-10" value={x.name} onCommit={(v) => save('gt', { ...m.gt, members: m.gt.members.map((y) => (y.id === x.id ? { ...y, name: v } : y)) }, `Nama anggota GT #${idx + 1}: ${v}`)} />
                  ) : (
                    <span className="flex-1 text-[15px] font-semibold text-slate-800 dark:text-slate-100">{x.name}</span>
                  )}
                  {isEditing('gt') && <IconBtn icon={Trash2} label={L('Hapus anggota', 'Remove member')} tone="danger" onClick={() => save('gt', { ...m.gt, members: m.gt.members.filter((y) => y.id !== x.id) }, `Menghapus anggota GT: ${x.name}`)} />}
                </Inset>
              ))}
              {isEditing('gt') && (
                <Btn size="sm" variant="soft" icon={Plus} onClick={() => save('gt', { ...m.gt, members: [...m.gt.members, { id: uid('gt'), name: `Anggota GT ${m.gt.members.length + 1}`, ready: false }] }, 'Menambah anggota GT')}>
                  {L('Tambah Anggota', 'Add Member')}
                </Btn>
              )}
            </div>
          )}
        </MinistryCard>

        {/* KESAKSIAN */}
        <MinistryCard
          icon={MessageSquare}
          gradient="from-pink-400 to-rose-600"
          title={L('Slot Kesaksian Sesi FTTI', 'FTTI Session Testimony Slots')}
          subtitle={L(`${m.testimonies.filter((t) => t.status === 'ready').length}/${m.testimonies.length} siap`, `${m.testimonies.filter((t) => t.status === 'ready').length}/${m.testimonies.length} ready`)}
          section="testimonies"
          editing={isEditing('testi')}
          setEditing={toggleEdit('testi')}
        >
          {(canEdit) => (
            <div className="space-y-2.5">
              {m.testimonies.map((t) => (
                <Inset key={t.id} className="space-y-2 p-3">
                  <div className="flex items-center justify-between gap-2">
                    {isEditing('testi') ? (
                      <CommitInput className="min-h-9" value={t.gender} placeholder={L('Label slot (mis. Saudara 1)', 'Slot label (e.g. Saudara 1)')} onCommit={(v) => save('testimonies', m.testimonies.map((x) => (x.id === t.id ? { ...x, gender: v } : x)))} />
                    ) : (
                      <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-300">{tr(t.gender)}</span>
                    )}
                    {isEditing('testi') ? (
                      <IconBtn icon={Trash2} label={L('Hapus slot', 'Delete slot')} tone="danger" onClick={() => save('testimonies', m.testimonies.filter((x) => x.id !== t.id), `Menghapus slot kesaksian: ${t.gender}`)} />
                    ) : (
                      <StatusBtn
                        meta={t.status === 'ready' ? CORNER_META.ready : { lbl: 'Persiapan', en: 'Preparation', cls: CORNER_META.draft.cls }}
                        disabled={!canEdit}
                        onClick={() => save('testimonies', m.testimonies.map((x) => (x.id === t.id ? { ...x, status: x.status === 'ready' ? 'draft' : 'ready' } : x)), `Kesaksian ${t.gender} (${t.name || '—'}) → ${t.status === 'ready' ? 'PERSIAPAN' : 'SIAP'}`)}
                      />
                    )}
                  </div>
                  {canEdit ? (
                    <>
                      <CommitInput value={t.name} placeholder={L('Nama pembicara...', 'Speaker name...')} onCommit={(v) => save('testimonies', m.testimonies.map((x) => (x.id === t.id ? { ...x, name: v } : x)), `Pembicara kesaksian ${t.gender}: ${v}`)} />
                      <CommitInput className="min-h-9 text-sm" value={t.topic} placeholder={L('Topik kesaksian', 'Testimony topic')} onCommit={(v) => save('testimonies', m.testimonies.map((x) => (x.id === t.id ? { ...x, topic: v } : x)))} />
                    </>
                  ) : (
                    <>
                      <div className="text-[15px] font-bold text-slate-900 dark:text-white">{t.name || L('— belum diisi —', '— not filled in yet —')}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">{tr(t.topic)}</div>
                    </>
                  )}
                </Inset>
              ))}
              {isEditing('testi') && (
                <Btn size="sm" variant="soft" icon={Plus} onClick={() => save('testimonies', [...m.testimonies, { id: uid('ts'), gender: 'Slot baru', name: '', topic: '', status: 'draft' }], 'Menambah slot kesaksian')}>
                  {L('Tambah Slot Kesaksian', 'Add Testimony Slot')}
                </Btn>
              )}
            </div>
          )}
        </MinistryCard>

        {/* KAMERA */}
        <MinistryCard icon={Camera} gradient="from-sky-400 to-blue-600" title={m.camera.pics || L('Kamera & Dokumentasi', 'Camera & Documentation')} subtitle={L('Kesiapan peralatan & dokumentasi', 'Equipment & documentation readiness')} section="camera" editing={isEditing('cam')} setEditing={toggleEdit('cam')}>
          {(canEdit) => (
            <div className="space-y-3">
              {isEditing('cam') && <CommitInput value={m.camera.pics} placeholder={L('Nama PIC kamera', 'Camera PIC name')} onCommit={(v) => save('camera', { ...m.camera, pics: v }, 'Mengubah PIC Kamera')} />}
              <TaskList tasks={m.camera.tasks} canEdit={canEdit} editing={isEditing('cam')} label="Kamera" onChange={(tasks, note) => save('camera', { ...m.camera, tasks }, note)} />
              <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
                <strong>{L('Seragam FTTI:', 'FTTI uniform:')}</strong> {L('Jas Lengkap + Dasi Kotak + Botol Minum + Kaos Kaki > 3 pasang.', 'Full suit + Checked tie + Water bottle + Socks > 3 pairs.')}
              </div>
            </div>
          )}
        </MinistryCard>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={L('Laporan Progres (WhatsApp)', 'Progress Report (WhatsApp)')}
        icon={Share2}
        gradient="from-emerald-400 to-teal-600"
        footer={
          <>
            <Btn
              variant="ghost"
              icon={Copy}
              onClick={async () => toast((await copyToClipboard(report)) ? L('Laporan disalin!', 'Report copied!') : L('Tidak dapat menyalin otomatis.', 'Could not copy automatically.'))}
            >
              {L('Salin', 'Copy')}
            </Btn>
            <Btn variant="success" icon={Share2} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(report)}`, '_blank', 'noopener,noreferrer')}>
              {L('Kirim ke WhatsApp', 'Send to WhatsApp')}
            </Btn>
          </>
        }
      >
        <pre className="whitespace-pre-wrap rounded-2xl bg-slate-900/5 p-4 font-sans text-[15px] leading-relaxed text-slate-800 dark:bg-white/5 dark:text-slate-100">{report}</pre>
      </Modal>
    </div>
  );
}

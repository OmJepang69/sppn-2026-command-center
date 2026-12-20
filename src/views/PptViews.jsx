import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Music, Eye, EyeOff, Maximize2, Minimize2, ChevronLeft, ChevronRight, Plus, Pencil, Download, Layers, Trash2, Presentation, BookOpen, Copy, Timer as TimerIcon, CheckCircle2, Circle,
  FileText, ExternalLink
} from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Inset, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, Modal, useDraft } from '../components/ui.jsx';
import { PPT_THEMES } from '../data/defaults.js';
import { BERITA_DATA } from '../data/berita.js';
import { buildStandalonePptHtml } from '../lib/pptExport.js';
import { cx, downloadFile, copyToClipboard } from '../lib/utils.js';
import { L, tr } from '../lib/i18n.js';

// ---------------- Editor slide kidung ----------------
function toRaw(hymn) {
  return hymn.slides.map((s) => `[${s.label}${s.highlight ? ' *' : ''}]\n${s.text}`).join('\n\n');
}

function parseRaw(raw) {
  return raw
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block, idx) => {
      const lines = block.split('\n');
      const m = lines[0].match(/^\[(.+)\]$/);
      if (m) {
        const label = m[1].trim();
        const highlight = label.endsWith('*');
        return { label: highlight ? label.slice(0, -1).trim() : label, highlight, text: lines.slice(1).join('\n').trim() || '(Kosong)' };
      }
      return { label: `Slide ${idx + 1}`, highlight: false, text: block };
    });
}

function HymnEditor({ open, onClose, hymn, onSave }) {
  const initial = useMemo(
    () =>
      hymn
        ? { id: hymn.id, code: hymn.code, title: hymn.title, keySig: hymn.keySig, category: hymn.category, note: hymn.note, raw: toRaw(hymn) }
        : { id: '', code: 'BARU', title: '', keySig: 'C 4/4', category: 'Tambahan', note: '', raw: '[Bait 1]\nTulis lirik bait pertama di sini...\n\n[Koor *]\nTulis lirik koor di sini...' },
    [hymn]
  );
  const [draft, setDraft] = useDraft(initial, open);
  if (!open || !draft) return null;
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={draft.id ? L('Edit Slide PPT Kidung', 'Edit Hymn Slides') : L('Tambah Deck PPT Kidung', 'Add Hymn Slide Deck')}
      icon={Presentation}
      gradient="from-indigo-500 to-violet-600"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            {L('Batal', 'Cancel')}
          </Btn>
          <Btn
            onClick={() => {
              if (!draft.title.trim()) return;
              const slides = parseRaw(draft.raw);
              onSave({
                id: draft.id || `custom-${Date.now().toString(36)}`,
                code: draft.code.trim() || 'KIDUNG',
                title: draft.title.trim(),
                keySig: draft.keySig.trim() || '-',
                category: draft.category,
                note: draft.note.trim(),
                slides: slides.length ? slides : [{ label: 'Bait 1', highlight: false, text: '(Belum ada lirik)' }]
              });
            }}
          >
            {L('Simpan Slide', 'Save Slides')}
          </Btn>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L('Kode (mis. S. 603)', 'Code (e.g. S. 603)')}>
          <TextInput value={draft.code} onChange={(e) => set('code', e.target.value)} />
        </Field>
        <Field label={L('Judul Kidung', 'Hymn Title')}>
          <TextInput value={draft.title} onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field label={L('Nada / Birama', 'Key / Time signature')}>
          <TextInput value={draft.keySig} onChange={(e) => set('keySig', e.target.value)} />
        </Field>
        <Field label={L('Kategori', 'Category')}>
          <Select value={draft.category} onChange={(e) => set('category', e.target.value)}>
            {['Wajib FTTI', 'Banner Song', 'Berita 1', 'Berita 2', 'Berita 3', 'Berita 4', 'Berita 5', 'Tambahan'].map((c) => (
              <option key={c} value={c}>
                {tr(c)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={L('Catatan (tampil di slide judul)', 'Note (shown on the title slide)')} className="sm:col-span-2">
          <TextInput value={draft.note} onChange={(e) => set('note', e.target.value)} />
        </Field>
        <Field
          label={L('Isi Slide', 'Slide Content')}
          hint={L('Pisahkan setiap slide dengan 1 baris kosong. Tulis [Bait 1 *] untuk menandai bait Wajib/Koor.', 'Separate each slide with 1 empty line. Write [Bait 1 *] to mark a Required/Chorus verse.')}
          className="sm:col-span-2"
        >
          <TextArea rows={14} className="font-mono text-sm" value={draft.raw} onChange={(e) => set('raw', e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

// ---------------- Presenter PPT ----------------
export function PptView() {
  const { shared, store, hymnSel, setHymnSel, toast } = useApp();
  const hymns = shared.hymnsPpt;
  const activeHymn = hymns.find((h) => h.id === hymnSel.id) || hymns[0];
  const [slideIndex, setSlideIndex] = useState(0);
  const [theme, setTheme] = useState('navy');
  const [fontScale, setFontScale] = useState(2);
  const [memorize, setMemorize] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [filter, setFilter] = useState('all');
  const [editor, setEditor] = useState({ open: false, hymn: null });
  const touchX = useRef(null);
  const fullscreen = hymnSel.fullscreen;
  const canEdit = store.canEdit('hymnsPpt');

  useEffect(() => {
    setSlideIndex(0);
    setRevealed(false);
  }, [activeHymn?.id]);

  const total = (activeHymn?.slides.length || 0) + 1;
  const next = useCallback(() => {
    setRevealed(false);
    setSlideIndex((i) => Math.min(total - 1, i + 1));
  }, [total]);
  const prev = useCallback(() => {
    setRevealed(false);
    setSlideIndex((i) => Math.max(0, i - 1));
  }, []);
  const setFullscreen = (v) => setHymnSel((s) => ({ ...s, fullscreen: v }));

  useEffect(() => {
    if (!fullscreen) return undefined;
    const onKey = (e) => {
      if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullscreen, next, prev]);

  if (!activeHymn) return null;
  const t = PPT_THEMES[theme];
  const slide = slideIndex === 0 ? null : activeHymn.slides[slideIndex - 1];
  const fontCls = { 1: 'text-xl sm:text-2xl', 2: 'text-2xl sm:text-4xl', 3: 'text-3xl sm:text-5xl' }[fontScale];
  const masked = (txt) => (!memorize || revealed ? txt : txt.split('\n').map((line) => line.split(' ').map((w, i) => (i % 2 ? '_____' : w)).join(' ')).join('\n'));

  const filtered = hymns.filter((h) => {
    if (filter === 'ftti') return h.category === 'Wajib FTTI' || h.category === 'Banner Song';
    if (filter === 'sesi') return h.category.startsWith('Berita');
    return true;
  });

  const saveHymn = (h) => {
    const exists = hymns.some((x) => x.id === h.id);
    store.commit('hymnsPpt', exists ? hymns.map((x) => (x.id === h.id ? h : x)) : [h, ...hymns], `Memperbarui deck PPT: ${h.code} — ${h.title}`);
    setHymnSel({ id: h.id, fullscreen: false });
    setEditor({ open: false, hymn: null });
    toast(L(`Slide "${h.title}" tersimpan & tersinkron.`, `Slides "${tr(h.title)}" saved & synced.`));
  };

  const deleteHymn = () => {
    if (!window.confirm(L(`Hapus deck "${activeHymn.title}"?`, `Delete deck "${tr(activeHymn.title)}"?`))) return;
    store.commit('hymnsPpt', hymns.filter((x) => x.id !== activeHymn.id), `Menghapus deck PPT: ${activeHymn.title}`);
    setHymnSel({ id: hymns.find((x) => x.id !== activeHymn.id)?.id, fullscreen: false });
  };

  const download = (onlyCurrent) => {
    const list = onlyCurrent ? [activeHymn] : hymns;
    const name = onlyCurrent ? `PPT-${activeHymn.code.replace(/[^\w-]+/g, '')}-${activeHymn.title.slice(0, 24).replace(/[^\w-]+/g, '_')}.html` : L('PPT-Semua-Kidung.html', 'PPT-All-Hymns.html');
    downloadFile(name, buildStandalonePptHtml(list, `${shared.event.appName} — ${tr(shared.event.title)}`), 'text/html;charset=utf-8');
    toast(L('File PPT offline (.html) siap dibuka di laptop proyektor!', 'Offline slide file (.html) is ready to open on the projector laptop!'));
  };

  const stage = (fs) => (
    <div
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const d = touchX.current - e.changedTouches[0].clientX;
        if (d > 45) next();
        else if (d < -45) prev();
        touchX.current = null;
      }}
      className={cx(
        'relative flex select-none flex-col justify-between overflow-hidden',
        t.bg,
        fs ? 'fixed inset-0 z-[80] h-[100dvh] w-screen p-6 sm:p-12' : 'min-h-[380px] rounded-[2rem] p-6 shadow-2xl sm:min-h-[460px] sm:p-10'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cx('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold', t.badge)}>
          <Music className="h-4 w-4" /> {activeHymn.code} • {activeHymn.keySig} {slide ? `• ${tr(slide.label)}` : L('• JUDUL', '• TITLE')}
        </span>
        <div className="flex items-center gap-2">
          {slide?.highlight && <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black uppercase text-slate-950">{L('★ Wajib / Koor', '★ Required / Chorus')}</span>}
          <button
            onClick={() => {
              setMemorize((v) => !v);
              setRevealed(false);
            }}
            className={cx('inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold backdrop-blur', memorize ? 'bg-amber-400 text-slate-950' : 'bg-white/15 text-white hover:bg-white/25')}
          >
            {memorize ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span className="hidden sm:inline">{memorize ? L('Latihan Aktif', 'Practice On') : L('Latih Hafal', 'Practice Memorizing')}</span>
          </button>
          <button onClick={() => setFullscreen(!fs)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25" aria-label={fs ? L('Keluar layar penuh', 'Exit full screen') : L('Layar penuh', 'Full screen')}>
            {fs ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div onClick={() => memorize && setRevealed((r) => !r)} className="my-auto flex flex-col items-center justify-center py-6 text-center">
        {slideIndex === 0 ? (
          <div className="max-w-4xl space-y-3">
            <div className={cx('text-sm font-extrabold uppercase tracking-[0.2em]', t.sub)}>
              {shared.event.appName} • {tr(shared.event.title)}
            </div>
            <h2 className={cx('text-4xl font-black tracking-tight sm:text-6xl', t.text)}>
              {activeHymn.code} — {tr(activeHymn.title)}
            </h2>
            <p className={cx('text-base opacity-85 sm:text-xl', t.text)}>{tr(activeHymn.note)}</p>
            <div className={cx('pt-2 text-sm opacity-70', t.text)}>{L('Geser layar atau tekan → untuk masuk ke bait pertama', 'Swipe or press → to go to the first verse')}</div>
          </div>
        ) : (
          <div className="max-w-5xl space-y-3">
            <pre className={cx('whitespace-pre-wrap font-sans font-bold leading-relaxed tracking-tight', fontCls, t.text)}>{masked(tr(slide.text))}</pre>
            {memorize && <div className={cx('text-sm font-semibold', t.sub)}>{revealed ? L('Ketuk lagi untuk menyamarkan', 'Tap again to hide') : L('Ketuk lirik untuk mengintip', 'Tap the lyrics to peek')}</div>}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className={cx('text-sm font-bold opacity-80', t.text)}>
          Slide {slideIndex + 1} / {total}
        </div>
        <div className="flex gap-2">
          <button onClick={prev} disabled={slideIndex === 0} className="inline-flex min-h-11 items-center gap-1 rounded-2xl bg-white/15 px-4 text-sm font-bold text-white backdrop-blur hover:bg-white/25 disabled:opacity-35">
            <ChevronLeft className="h-5 w-5" /> Prev
          </button>
          <button onClick={next} disabled={slideIndex === total - 1} className="inline-flex min-h-11 items-center gap-1 rounded-2xl bg-amber-400 px-5 text-sm font-black text-slate-950 shadow hover:bg-amber-300 disabled:opacity-35">
            Next <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {fullscreen && stage(true)}
      <Glass className="p-4 sm:p-5 lg:col-span-4 2xl:col-span-3">
        <CardHeader
          title={L('Daftar Deck Kidung', 'Hymn Decks')}
          subtitle={L(`${hymns.length} deck`, `${hymns.length} decks`)}
          right={
            canEdit && (
              <Btn size="sm" icon={Plus} onClick={() => setEditor({ open: true, hymn: null })}>
                {L('Baru', 'New')}
              </Btn>
            )
          }
        />
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            ['all', L('Semua', 'All')],
            ['ftti', 'FTTI'],
            ['sesi', L('Sesi 1–5', 'Sessions 1–5')]
          ].map(([id, lbl]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={cx('min-h-10 rounded-xl text-sm font-bold', filter === id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="mt-3 max-h-[60vh] space-y-1.5 overflow-y-auto pr-1">
          {filtered.map((h) => {
            const sel = h.id === activeHymn.id;
            return (
              <button
                key={h.id}
                onClick={() => setHymnSel({ id: h.id, fullscreen: false })}
                className={cx(
                  'w-full rounded-2xl border p-3 text-left transition',
                  sel ? 'border-transparent bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg' : 'border-slate-200/70 bg-white/50 hover:border-indigo-300 dark:border-white/10 dark:bg-white/5'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={cx('text-xs font-black uppercase', sel ? 'text-amber-200' : 'text-indigo-600 dark:text-indigo-300')}>
                    {h.code} • {h.keySig}
                  </span>
                  <span className={cx('text-xs', sel ? 'text-indigo-100' : 'text-slate-400')}>{L(`${h.slides.length + 1} slide`, `${h.slides.length + 1} slides`)}</span>
                </div>
                <div className={cx('mt-0.5 text-[15px] font-extrabold', sel ? 'text-white' : 'text-slate-900 dark:text-white')}>{tr(h.title)}</div>
              </button>
            );
          })}
        </div>
      </Glass>

      <div className="space-y-4 lg:col-span-8 2xl:col-span-9">
        <Glass className="flex flex-wrap items-center justify-between gap-2 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(PPT_THEMES).map(([k, th]) => (
              <button key={k} onClick={() => setTheme(k)} className={cx('min-h-9 rounded-xl px-3 text-sm font-bold', theme === k ? 'bg-indigo-600 text-white' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}>
                {th.name}
              </button>
            ))}
            {[1, 2, 3].map((sz) => (
              <button key={sz} onClick={() => setFontScale(sz)} className={cx('min-h-9 min-w-10 rounded-xl text-sm font-bold', fontScale === sz ? 'bg-amber-400 text-slate-950' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}>
                {sz === 1 ? 'A-' : sz === 2 ? 'A' : 'A+'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {canEdit && (
              <>
                <Btn size="sm" variant="ghost" icon={Pencil} onClick={() => setEditor({ open: true, hymn: activeHymn })}>
                  Edit
                </Btn>
                <Btn size="sm" variant="ghost" icon={Trash2} onClick={deleteHymn}>
                  {L('Hapus', 'Delete')}
                </Btn>
              </>
            )}
            <Btn size="sm" variant="success" icon={Download} onClick={() => download(true)}>
              {L('Unduh Ini', 'Download This')}
            </Btn>
            <Btn size="sm" icon={Layers} onClick={() => download(false)}>
              {L('Semua PPT', 'All Slides')}
            </Btn>
          </div>
        </Glass>
        {!fullscreen && stage(false)}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[{ label: 'Judul', en: 'Title', highlight: false }, ...activeHymn.slides].map((s, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSlideIndex(idx);
                setRevealed(false);
              }}
              className={cx(
                'min-h-14 shrink-0 rounded-2xl border px-4 py-2 text-left text-sm font-bold transition',
                slideIndex === idx ? 'border-transparent bg-gradient-to-r from-indigo-500 to-violet-600 text-white' : 'border-slate-200/70 bg-white/60 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
              )}
            >
              <div className="text-xs opacity-75">
                Slide {idx + 1} {s.highlight ? '★' : ''}
              </div>
              <div>{s.en ? L(s.label, s.en) : tr(s.label)}</div>
            </button>
          ))}
        </div>
      </div>
      <HymnEditor open={editor.open} hymn={editor.hymn} onClose={() => setEditor({ open: false, hymn: null })} onSave={saveHymn} />
    </div>
  );
}

// ---------------- Handout digital (PDF resmi panitia) ----------------
export const HANDOUT_URL = '/materi/handout-sppn-2026.pdf';
const HANDOUT_PAGES = [
  ['Tata Tertib & Jadwal', 3, 'Rules & Schedule'],
  ['Berita 1', 6, 'Message 1'],
  ['Berita 2', 8, 'Message 2'],
  ['Berita 3', 11, 'Message 3'],
  ['Berita 4', 14, 'Message 4'],
  ['Berita 5', 17, 'Message 5'],
  ['Kidung SPPN', 19, 'SPPN Hymns']
];

function HandoutCard({ beritaId }) {
  const page = HANDOUT_PAGES.find(([l]) => l === `Berita ${beritaId}`)?.[1];
  return (
    <Glass className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#13235B] to-[#E8692E] text-white shadow-lg">
            <FileText className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <div className="text-base font-extrabold text-slate-900 dark:text-white">{L('Handout Digital SPPN 2026', 'SPPN 2026 Digital Handout')}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{L('"Saksi-Saksi Kristus yang Setia" • PDF 22 halaman • ±1 MB', '"Faithful Witnesses of Christ" • 22-page PDF (Indonesian) • ±1 MB')}</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={page ? `${HANDOUT_URL}#page=${page}` : HANDOUT_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#13235B] to-[#2a3f8f] px-4 text-[15px] font-bold text-white shadow-lg hover:brightness-110"
          >
            <ExternalLink className="h-[18px] w-[18px]" /> {page ? L(`Buka Berita ${beritaId}`, `Open Message ${beritaId}`) : L('Buka Handout', 'Open Handout')}
          </a>
          <a
            href={HANDOUT_URL}
            download="Handout-SPPN-2026-Saksi-Saksi-Kristus-yang-Setia.pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/60 px-4 text-[15px] font-bold text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <Download className="h-[18px] w-[18px]" /> {L('Unduh PDF', 'Download PDF')}
          </a>
        </div>
      </div>
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {HANDOUT_PAGES.map(([label, p, en]) => (
          <a
            key={label}
            href={`${HANDOUT_URL}#page=${p}`}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-slate-500/10 px-3 text-sm font-bold text-slate-600 hover:bg-orange-500/15 hover:text-orange-700 dark:text-slate-300"
          >
            {L(label, en)} <span className="text-xs opacity-60">{L('hlm', 'p.')} {p}</span>
          </a>
        ))}
      </div>
    </Glass>
  );
}

// ---------------- Handout 5 Berita ----------------
export function BeritaView() {
  const { personal, update, beritaSel, setBeritaSel, openHymn, go, toast } = useApp();
  const b = BERITA_DATA.find((x) => x.id === beritaSel) || BERITA_DATA[0];
  const note = personal.beritaNotes[b.id] || '';

  return (
    <div className="space-y-4">
      <HandoutCard beritaId={b.id} />
      <div className="flex flex-wrap gap-2">
        {BERITA_DATA.map((x) => (
          <button
            key={x.id}
            onClick={() => setBeritaSel(x.id)}
            className={cx(
              'min-h-11 rounded-2xl px-5 text-[15px] font-extrabold transition',
              beritaSel === x.id ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg' : 'bg-white/70 text-slate-700 hover:bg-white dark:bg-white/5 dark:text-slate-200'
            )}
          >
            {L('Berita', 'Message')} {x.id}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <Glass className="p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{L('Kidung:', 'Hymns:')} {b.kidung}</Pill>
              {b.linkedHymns.map((hid) => (
                <Btn key={hid} size="sm" variant="ghost" icon={Presentation} onClick={() => openHymn(hid)}>
                  PPT
                </Btn>
              ))}
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{tr(b.verses)}</span>
          </div>
          <h2 className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{tr(b.title)}</h2>
          <div className="mt-4 rounded-2xl border-l-4 border-amber-500 bg-amber-500/10 p-4 text-[15px] leading-relaxed text-amber-950 dark:text-amber-100">
            <div className="mb-1 text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-300">{L('Ayat Kunci (Fase 1 Doa-Baca)', 'Key Verse (Phase 1 Pray-Read)')}</div>
            {tr(b.keyVerseText)}
          </div>
          <div className="mt-5 space-y-3">
            {b.outline.map((sec) => {
              const key = `${b.id}-${sec.roman}`;
              const checked = Boolean(personal.beritaChecked[key]);
              return (
                <Inset key={sec.roman} className="p-3.5">
                  <button onClick={() => update('beritaChecked', (m) => ({ ...m, [key]: !checked }))} className="flex w-full items-start gap-3 text-left">
                    {checked ? <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-6 w-6 shrink-0 text-slate-400" />}
                    <span className={cx('text-base font-extrabold leading-snug text-slate-900 dark:text-white', checked && 'opacity-60')}>
                      <span className="mr-1.5 text-indigo-600 dark:text-indigo-300">{sec.roman}.</span>
                      {tr(sec.title)}
                    </span>
                  </button>
                  {sec.points.length > 0 && (
                    <ul className="ml-9 mt-2 space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {sec.points.map((pt, i) => (
                        <li key={i}>{tr(pt)}</li>
                      ))}
                    </ul>
                  )}
                </Inset>
              );
            })}
          </div>
          <div className="mt-5 rounded-2xl border border-emerald-300/60 bg-emerald-500/10 p-4 text-[15px] leading-relaxed text-emerald-950 dark:border-emerald-800 dark:text-emerald-100">
            <strong className="uppercase tracking-wider text-emerald-700 dark:text-emerald-300">{L(`Fokus Berita ${b.id}: `, `Message ${b.id} Focus: `)}</strong>
            {tr(b.fokus)}
          </div>
        </Glass>
        <Glass className="flex flex-col p-5 sm:p-6 lg:col-span-4">
          <CardHeader
            icon={BookOpen}
            gradient="from-emerald-400 to-teal-600"
            title={L(`Catatan Berita ${b.id}`, `Message ${b.id} Notes`)}
            subtitle={L("Untuk Fase 2 (Tukar Catatan 15')", "For Phase 2 (Exchange Notes 15')")}
            right={
              <Btn
                size="sm"
                variant="ghost"
                icon={Copy}
                onClick={async () =>
                  toast(
                    (await copyToClipboard(L(`*Catatan ${b.title}*\n${note || '(belum diisi)'}`, `*Notes ${tr(b.title)}*\n${note || '(not filled in yet)'}`)))
                      ? L('Catatan disalin!', 'Notes copied!')
                      : L('Tidak dapat menyalin.', 'Could not copy.')
                  )
                }
              >
                {L('Salin', 'Copy')}
              </Btn>
            }
          />
          <TextArea
            rows={14}
            className="mt-4 flex-1"
            value={note}
            onChange={(e) => update('beritaNotes', (m) => ({ ...m, [b.id]: e.target.value }))}
            placeholder={L(`Tulis poin menyentuh, ayat kunci, dan nikmat dari Berita ${b.id}...`, `Write the touching points, key verses, and what you enjoyed from Message ${b.id}...`)}
          />
          <Btn className="mt-3 w-full" icon={TimerIcon} onClick={() => go('flow', 'timer')}>
            {L("Buka Timer Group 45'", "Open Group Timer 45'")}
          </Btn>
        </Glass>
      </div>
    </div>
  );
}

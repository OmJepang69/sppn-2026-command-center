import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Wand2, Palette, Megaphone, LayoutGrid, KeyRound, Cloud, Database, Save, Plus, Trash2, ListChecks, Info, Link2, ArrowUp, ArrowDown, Copy, Download,
  Upload, RotateCcw, ShieldCheck, Lock, Unlock, CheckCircle2, AlertTriangle, Eye, HeartHandshake, Loader2, Heart, Languages
} from 'lucide-react';
import { useApp } from '../context.js';
import {
  Glass, Inset, Btn, IconBtn, CardHeader, Pill, TextInput, TextArea, Select, Field, ListEditor, StringListEditor, Segmented, EmptyState, PageHeader, GradIcon, BusOnlyToggle
} from '../components/ui.jsx';
import { APP_THEMES, TEAM_ROLES } from '../data/defaults.js';
import { ICONS, MENU_COLORS, iconByName, gradientOf } from '../components/icons.js';
import { INFO_TONE_KEYS, LINK_STYLE_KEYS } from './CustomMenuView.jsx';
import { cx, uid, moveItem, copyToClipboard, downloadFile, safeJsonParse } from '../lib/utils.js';
import { isSafeUrl, ROLE_LABELS } from '../../shared/permissions.js';
import { L, tr } from '../lib/i18n.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
const InterestAdmin = lazy(() => import('./InterestAdmin.jsx'));
const PrayerAdmin = lazy(() => import('./PrayerAdmin.jsx'));
const TranslationAdmin = lazy(() => import('./TranslationAdmin.jsx'));

// ============================================================================
// TAB 1 — Tampilan, Tema & Pengumuman Global
// ============================================================================
function EventTab() {
  const { shared, store, toast } = useApp();
  const [draft, setDraft] = useState(() => clone(shared.event));
  const lastShared = useRef(JSON.stringify(shared.event));
  const dirty = JSON.stringify(draft) !== JSON.stringify(shared.event);

  // Ikuti perubahan dari perangkat lain selama Koordinator belum mengubah draf
  useEffect(() => {
    const incoming = JSON.stringify(shared.event);
    setDraft((d) => (JSON.stringify(d) === lastShared.current ? clone(shared.event) : d));
    lastShared.current = incoming;
  }, [shared.event]);
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const usedDays = new Set(shared.schedule.map((s) => s.day));

  return (
    <div className="space-y-5">
      <Glass className="p-5 sm:p-6">
        <CardHeader icon={Megaphone} gradient="from-rose-500 to-orange-500" title={L('Banner Pengumuman Global', 'Global announcement banner')} subtitle={L('Tampil di bagian atas semua perangkat secara live.', 'Shown live at the top of every device.')} />
        <div className="mt-4 space-y-3">
          <label className="inline-flex min-h-11 items-center gap-3 text-[15px] font-bold text-slate-700 dark:text-slate-200">
            <input type="checkbox" className="h-5 w-5 accent-indigo-600" checked={draft.banner.enabled} onChange={(e) => set('banner', { ...draft.banner, enabled: e.target.checked })} />
            {L('Tampilkan banner pengumuman', 'Show announcement banner')}
          </label>
          <TextArea rows={2} value={draft.banner.text} placeholder={L('mis. Bus Kloter 2 berangkat 30 menit lebih awal!', 'e.g. Batch 2 bus leaves 30 minutes early!')} onChange={(e) => set('banner', { ...draft.banner, text: e.target.value })} />
          <div className="flex flex-wrap gap-2">
            {[
              ['info', 'Info', 'from-sky-500 to-indigo-600'],
              ['success', L('Sukses', 'Success'), 'from-emerald-500 to-teal-600'],
              ['warning', L('Penting', 'Important'), 'from-amber-400 to-orange-500'],
              ['danger', L('Darurat', 'Emergency'), 'from-rose-500 to-red-600']
            ].map(([k, lbl, g]) => (
              <button
                key={k}
                onClick={() => set('banner', { ...draft.banner, tone: k })}
                className={cx('min-h-10 rounded-xl bg-gradient-to-r px-4 text-sm font-bold text-white', g, draft.banner.tone === k ? 'ring-4 ring-slate-900/20 dark:ring-white/40' : 'opacity-60')}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </Glass>

      <Glass className="p-5 sm:p-6">
        <CardHeader icon={Palette} gradient="from-fuchsia-500 to-purple-600" title={L('Identitas & Tema Warna', 'Identity & colour theme')} />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label={L('Nama Aplikasi (singkat)', 'App name (short)')}>
            <TextInput value={draft.appName} maxLength={40} onChange={(e) => set('appName', e.target.value)} />
          </Field>
          <Field label={L('Judul / Tema Acara', 'Event title / theme')}>
            <TextInput value={draft.title} maxLength={120} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label={L('Sub-judul (lokasi & tanggal)', 'Subtitle (location & date)')} className="md:col-span-2">
            <TextInput value={draft.subtitle} maxLength={200} onChange={(e) => set('subtitle', e.target.value)} />
          </Field>
          <Field label={L('Visi Pelayanan (kutipan di beranda)', 'Service vision (quote on Home)')} className="md:col-span-2">
            <TextArea rows={2} value={draft.heartNote} onChange={(e) => set('heartNote', e.target.value)} />
          </Field>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {Object.entries(APP_THEMES).map(([k, th]) => (
            <button
              key={k}
              onClick={() => set('theme', k)}
              className={cx('overflow-hidden rounded-2xl border text-left transition', draft.theme === k ? 'border-transparent ring-4 ring-indigo-500/50' : 'border-slate-200/70 dark:border-white/10')}
            >
              <div className={cx('h-16 bg-gradient-to-br', th.hero)} />
              <div className="bg-white/70 px-3 py-2 text-sm font-extrabold text-slate-800 dark:bg-slate-900/70 dark:text-white">
                {tr(th.name)} {draft.theme === k && '✓'}
              </div>
            </button>
          ))}
        </div>
      </Glass>

      <div className="columns-1 gap-5 xl:columns-2">
        <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
          <CardHeader title={L('Hitung Mundur Keberangkatan', 'Departure countdown')} subtitle={L('Waktu dalam WIB', 'Times in WIB')} />
          <div className="mt-4">
            <ListEditor
              items={draft.countdowns}
              onChange={(v) => set('countdowns', v)}
              newItem={() => ({ id: uid('cd'), label: 'Kloter Baru', date: '2026-12-24T09:00', info: '', audience: 'all' })}
              addLabel={L('Tambah Hitung Mundur', 'Add countdown')}
              renderEdit={(c, patch) => (
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextInput value={c.label} placeholder={L('Label', 'Label')} onChange={(e) => patch({ label: e.target.value })} />
                  <TextInput type="datetime-local" value={c.date} onChange={(e) => patch({ date: e.target.value })} />
                  <TextInput value={c.info} placeholder={L('Keterangan', 'Description')} onChange={(e) => patch({ info: e.target.value })} />
                  <Select value={c.audience || 'all'} onChange={(e) => patch({ audience: e.target.value })} aria-label={L('Ditampilkan untuk', 'Shown to')}>
                    <option value="all">{L('Tampil untuk semua', 'Shown to everyone')}</option>
                    <option value="team">{L('Khusus tim pelayanan', 'Serving team only')}</option>
                  </Select>
                  <div className="sm:col-span-2">
                    <BusOnlyToggle id={`cd-busonly-${c.id}`} checked={c.busOnly} onChange={(v) => patch({ busOnly: v })} leg={c.busLeg} onLeg={(v) => patch({ busLeg: v })} />
                  </div>
                </div>
              )}
            />
          </div>
        </Glass>
        <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
          <CardHeader title={L('Hari dalam Jadwal', 'Days in the schedule')} subtitle={L('Hari yang masih berisi agenda tidak bisa dihapus.', 'Days that still have agenda items cannot be deleted.')} />
          <div className="mt-4">
            <ListEditor
              items={draft.days}
              onChange={(v) => {
                const removed = draft.days.filter((d) => !v.some((x) => x.id === d.id) && usedDays.has(d.id));
                if (removed.length) return toast(L(`Hari "${removed[0].label}" masih berisi agenda. Pindahkan/hapus agendanya dahulu.`, `Day "${tr(removed[0].label)}" still has agenda items. Move/delete them first.`));
                set('days', v);
              }}
              newItem={() => ({ id: uid('day').replace(/[^A-Za-z0-9_-]/g, ''), label: 'Hari Baru', sub: '' })}
              addLabel={L('Tambah Hari', 'Add day')}
              renderEdit={(d, patch) => (
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextInput value={d.label} placeholder={L('Nama hari', 'Day name')} onChange={(e) => patch({ label: e.target.value })} />
                  <TextInput value={d.sub} placeholder={L('Tanggal', 'Date')} onChange={(e) => patch({ sub: e.target.value })} />
                </div>
              )}
            />
          </div>
        </Glass>
        <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
          <CardHeader title={L('Daftar Tim Sport Hall', 'Sport Hall team list')} />
          <div className="mt-4">
            <StringListEditor items={draft.sportHallTeams} onChange={(v) => set('sportHallTeams', v)} placeholder={L('Nama tim', 'Team name')} addLabel={L('Tambah Tim', 'Add team')} />
          </div>
        </Glass>
      </div>

      <div className="sticky bottom-24 z-20 flex justify-end md:bottom-4">
        <Btn
          size="lg"
          icon={Save}
          disabled={!dirty}
          onClick={() => {
            store.commit(
              'event',
              { ...draft, sportHallTeams: draft.sportHallTeams.map((s) => s.trim()).filter(Boolean), banner: { ...draft.banner, text: draft.banner.text.trim() } },
              'Memperbarui tampilan, tema & pengumuman global'
            );
            toast(L('Tampilan & pengumuman tersimpan — tersinkron ke semua perangkat.', 'Display & announcement saved — synced to all devices.'));
          }}
        >
          {dirty ? L('Simpan & Sinkronkan', 'Save & sync') : L('Tersimpan', 'Saved')}
        </Btn>
      </div>
    </div>
  );
}

// ============================================================================
// TAB 2 — Pembuat Menu Kustom
// ============================================================================
const BLOCK_TYPES = [
  { type: 'checklist', label: 'Checklist', en: 'Checklist', icon: ListChecks },
  { type: 'info', label: 'Kartu Informasi', en: 'Info card', icon: Info },
  { type: 'links', label: 'Tombol Tautan', en: 'Link buttons', icon: Link2 }
];

function newBlock(type) {
  if (type === 'checklist') return { id: uid('b'), type, title: 'Checklist Baru', body: '', tone: 'info', scope: 'personal', items: [{ id: uid('i'), text: 'Item pertama', label: '', url: '', style: 'primary' }] };
  if (type === 'links') return { id: uid('b'), type, title: 'Tautan Penting', body: '', tone: 'info', scope: 'personal', items: [{ id: uid('i'), text: '', label: 'Buka Tautan', url: 'https://', style: 'primary' }] };
  return { id: uid('b'), type: 'info', title: 'Informasi', body: 'Tulis informasi di sini...', tone: 'info', scope: 'personal', items: [] };
}

function BlockEditor({ block, onChange }) {
  const set = (k, v) => onChange({ ...block, [k]: v });
  return (
    <div className="space-y-3">
      <TextInput value={block.title} placeholder={L('Judul blok', 'Block title')} onChange={(e) => set('title', e.target.value)} />
      <TextArea rows={block.type === 'info' ? 4 : 2} value={block.body} placeholder={block.type === 'info' ? L('Isi informasi', 'Information text') : L('Deskripsi singkat (opsional)', 'Short description (optional)')} onChange={(e) => set('body', e.target.value)} />
      {block.type === 'info' && (
        <Select value={block.tone} onChange={(e) => set('tone', e.target.value)}>
          {INFO_TONE_KEYS.map((t) => (
            <option key={t} value={t}>
              {L('Warna', 'Colour')}: {t}
            </option>
          ))}
        </Select>
      )}
      {block.type === 'checklist' && (
        <>
          <Segmented
            value={block.scope}
            onChange={(v) => set('scope', v)}
            options={[
              { id: 'personal', label: L('Centang Pribadi', 'Personal checkmarks') },
              { id: 'team', label: L('Centang Tim (Live)', 'Team checkmarks (Live)') }
            ]}
          />
          <ListEditor
            items={block.items}
            onChange={(items) => set('items', items)}
            newItem={() => ({ id: uid('i'), text: '', label: '', url: '', style: 'primary' })}
            addLabel={L('Tambah Item', 'Add item')}
            renderEdit={(it, patch) => <TextInput value={it.text} placeholder={L('Teks item', 'Item text')} onChange={(e) => patch({ text: e.target.value })} />}
          />
        </>
      )}
      {block.type === 'links' && (
        <ListEditor
          items={block.items}
          onChange={(items) => set('items', items)}
          newItem={() => ({ id: uid('i'), text: '', label: 'Tautan', url: 'https://', style: 'primary' })}
          addLabel={L('Tambah Tombol', 'Add button')}
          renderEdit={(it, patch) => (
            <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
              <TextInput value={it.label} placeholder={L('Teks tombol', 'Button text')} onChange={(e) => patch({ label: e.target.value })} />
              <TextInput
                value={it.url}
                placeholder="https://..."
                className={it.url && !isSafeUrl(it.url) ? 'ring-4 ring-rose-500/40' : ''}
                onChange={(e) => patch({ url: e.target.value })}
              />
              <Select value={it.style} onChange={(e) => patch({ style: e.target.value })}>
                {LINK_STYLE_KEYS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </div>
          )}
        />
      )}
    </div>
  );
}

function MenusTab({ focusId }) {
  const { shared, store, toast, go } = useApp();
  const [selectedId, setSelectedId] = useState(focusId || shared.customMenus[0]?.id || null);
  const [draft, setDraft] = useState(null);
  const lastLoaded = useRef(null);

  useEffect(() => {
    if (focusId) setSelectedId(focusId);
  }, [focusId]);

  useEffect(() => {
    if (selectedId === '__new__') return;
    if (lastLoaded.current === selectedId && draft) return;
    const m = shared.customMenus.find((x) => x.id === selectedId);
    setDraft(m ? clone(m) : null);
    lastLoaded.current = selectedId;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, shared.customMenus]);

  const createMenu = () => {
    const m = { id: uid('menu').replace(/[^A-Za-z0-9_-]/g, ''), name: 'Menu Baru', icon: 'Star', color: 'indigo', description: '', editRoles: [], visibleTo: 'team', blocks: [newBlock('info')] };
    setDraft(m);
    setSelectedId('__new__');
    lastLoaded.current = '__new__';
  };

  const saveMenu = () => {
    if (!draft.name.trim()) return toast(L('Nama menu wajib diisi.', 'Menu name is required.'));
    const bad = draft.blocks.some((b) => b.type === 'links' && b.items.some((it) => it.url && !isSafeUrl(it.url)));
    if (bad) return toast(L('Ada tautan tidak valid. Gunakan alamat yang diawali https://', 'There is an invalid link. Use an address starting with https://'));
    const clean = { ...draft, name: draft.name.trim().slice(0, 40) };
    const exists = shared.customMenus.some((m) => m.id === clean.id);
    const list = exists ? shared.customMenus.map((m) => (m.id === clean.id ? clean : m)) : [...shared.customMenus, clean];
    store.commit('customMenus', list, `${exists ? 'Memperbarui' : 'Membuat'} menu kustom: ${clean.name}`);
    setSelectedId(clean.id);
    lastLoaded.current = clean.id;
    toast(L(`Menu "${clean.name}" tersimpan & muncul di sidebar semua anggota.`, `Menu "${clean.name}" saved & now shown in everyone's sidebar.`));
  };

  const deleteMenu = () => {
    if (!window.confirm(L(`Hapus menu "${draft.name}" untuk semua anggota?`, `Delete menu "${draft.name}" for all members?`))) return;
    store.commit('customMenus', shared.customMenus.filter((m) => m.id !== draft.id), `Menghapus menu kustom: ${draft.name}`);
    setSelectedId(null);
    setDraft(null);
    lastLoaded.current = null;
  };

  const moveMenu = (idx, delta) => store.commit('customMenus', moveItem(shared.customMenus, idx, delta));
  const setD = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Glass className="p-4 sm:p-5 lg:col-span-4 2xl:col-span-3">
        <CardHeader title={L('Menu Kustom', 'Custom menus')} subtitle={L(`${shared.customMenus.length} menu aktif`, `${shared.customMenus.length} active menus`)} />
        <Btn className="mt-3 w-full" icon={Plus} onClick={createMenu}>
          {L('Tambah Menu Baru', 'Add new menu')}
        </Btn>
        <div className="mt-3 space-y-1.5">
          {shared.customMenus.length === 0 && selectedId !== '__new__' && <EmptyState>{L('Belum ada menu kustom.', 'No custom menus yet.')}</EmptyState>}
          {selectedId === '__new__' && draft && (
            <div className="flex min-h-12 items-center gap-2.5 rounded-2xl bg-indigo-500/10 px-3 text-[15px] font-bold text-indigo-700 dark:text-indigo-300">
              <GradIcon icon={iconByName(draft.icon)} gradient={gradientOf(draft.color)} size="sm" /> {tr(draft.name)} ({L('draf', 'draft')})
            </div>
          )}
          {shared.customMenus.map((m, idx) => (
            <div key={m.id} className={cx('flex items-center gap-1 rounded-2xl pr-1', selectedId === m.id ? 'bg-indigo-500/10' : 'hover:bg-slate-500/5')}>
              <button onClick={() => setSelectedId(m.id)} className="flex min-h-12 flex-1 items-center gap-2.5 px-3 text-left text-[15px] font-bold text-slate-800 dark:text-slate-100">
                <GradIcon icon={iconByName(m.icon)} gradient={gradientOf(m.color)} size="sm" />
                <span className="truncate">{tr(m.name)}</span>
              </button>
              <IconBtn icon={ArrowUp} label={L('Naikkan', 'Move up')} tone="plain" className="h-9 w-9" disabled={idx === 0} onClick={() => moveMenu(idx, -1)} />
              <IconBtn icon={ArrowDown} label={L('Turunkan', 'Move down')} tone="plain" className="h-9 w-9" disabled={idx === shared.customMenus.length - 1} onClick={() => moveMenu(idx, 1)} />
            </div>
          ))}
        </div>
      </Glass>

      <div className="space-y-5 lg:col-span-8 2xl:col-span-9">
        {!draft ? (
          <Glass className="p-6">
            <EmptyState>
              {L(
                'Pilih menu di kiri atau klik "Tambah Menu Baru" untuk membuat tab baru (nama, ikon, warna, lalu isi dengan blok Checklist, Kartu Informasi, atau Tombol Tautan).',
                'Pick a menu on the left or click "Add new menu" to create a new tab (name, icon, colour, then fill it with Checklist, Info card or Link buttons blocks).'
              )}
            </EmptyState>
          </Glass>
        ) : (
          <>
            <Glass className="p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <GradIcon icon={iconByName(draft.icon)} gradient={gradientOf(draft.color)} size="lg" />
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <TextInput value={draft.name} maxLength={40} placeholder={L('Nama menu', 'Menu name')} onChange={(e) => setD('name', e.target.value)} />
                  <TextInput value={draft.description} maxLength={160} placeholder={L('Deskripsi singkat', 'Short description')} onChange={(e) => setD('description', e.target.value)} />
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">{L('Ikon', 'Icon')}</div>
                <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-11 xl:grid-cols-[repeat(14,minmax(0,1fr))]">
                  {Object.entries(ICONS).map(([name, Ic]) => (
                    <button
                      key={name}
                      title={name}
                      onClick={() => setD('icon', name)}
                      className={cx('flex aspect-square items-center justify-center rounded-xl transition', draft.icon === name ? cx('bg-gradient-to-br text-white shadow', gradientOf(draft.color)) : 'bg-slate-500/10 text-slate-600 hover:bg-slate-500/20 dark:text-slate-300')}
                    >
                      <Ic className="h-5 w-5" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">{L('Warna', 'Colour')}</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(MENU_COLORS).map(([k, c]) => (
                    <button
                      key={k}
                      onClick={() => setD('color', k)}
                      aria-label={tr(c.name)}
                      className={cx('h-11 w-11 rounded-2xl bg-gradient-to-br shadow', c.gradient, draft.color === k ? 'ring-4 ring-slate-900/30 dark:ring-white/60' : '')}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">{L('Siapa yang dapat melihat menu ini?', 'Who can see this menu?')}</div>
                <Segmented
                  value={draft.visibleTo === 'team' ? 'team' : 'all'}
                  onChange={(v) => setD('visibleTo', v)}
                  options={[
                    { id: 'team', label: L('Khusus Tim Pelayanan', 'Serving team only') },
                    { id: 'all', label: L('Tim + Peserta Umum', 'Team + all participants') }
                  ]}
                />
              </div>
              <div className="mt-4">
                <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">{L('Peran yang boleh mengisi Checklist Tim (selain Koordinator)', 'Roles that may fill in the team checklist (besides the Coordinator)')}</div>
                <div className="flex flex-wrap gap-2">
                  {TEAM_ROLES.filter((r) => r.id !== 'koordinator' && r.id !== 'bus').map((r) => {
                    const on = draft.editRoles.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        onClick={() => setD('editRoles', on ? draft.editRoles.filter((x) => x !== r.id) : [...draft.editRoles, r.id])}
                        className={cx('min-h-10 rounded-xl px-3 text-sm font-bold', on ? 'bg-indigo-600 text-white' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}
                      >
                        {on ? '✓ ' : ''}
                        {tr(r.label)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Glass>

            {draft.blocks.map((b, idx) => {
              const meta = BLOCK_TYPES.find((t) => t.type === b.type);
              return (
                <Glass key={b.id} className="p-5 sm:p-6">
                  <CardHeader
                    icon={meta.icon}
                    gradient={gradientOf(draft.color)}
                    title={L(`Blok ${idx + 1}: ${meta.label}`, `Block ${idx + 1}: ${meta.en}`)}
                    right={
                      <>
                        <IconBtn icon={ArrowUp} label={L('Naikkan blok', 'Move block up')} tone="plain" disabled={idx === 0} onClick={() => setD('blocks', moveItem(draft.blocks, idx, -1))} />
                        <IconBtn icon={ArrowDown} label={L('Turunkan blok', 'Move block down')} tone="plain" disabled={idx === draft.blocks.length - 1} onClick={() => setD('blocks', moveItem(draft.blocks, idx, 1))} />
                        <IconBtn icon={Trash2} label={L('Hapus blok', 'Delete block')} tone="danger" onClick={() => setD('blocks', draft.blocks.filter((x) => x.id !== b.id))} />
                      </>
                    }
                  />
                  <div className="mt-4">
                    <BlockEditor block={b} onChange={(nb) => setD('blocks', draft.blocks.map((x) => (x.id === b.id ? nb : x)))} />
                  </div>
                </Glass>
              );
            })}

            <Glass className="flex flex-wrap items-center gap-2 p-4">
              <span className="text-sm font-bold text-slate-600 dark:text-slate-300">{L('Tambah blok:', 'Add block:')}</span>
              {BLOCK_TYPES.map((t) => (
                <Btn key={t.type} size="sm" variant="soft" icon={t.icon} onClick={() => setD('blocks', [...draft.blocks, newBlock(t.type)])}>
                  {L(t.label, t.en)}
                </Btn>
              ))}
            </Glass>

            <div className="sticky bottom-24 z-20 flex flex-wrap justify-end gap-2 md:bottom-4">
              {selectedId !== '__new__' && (
                <>
                  <Btn variant="ghost" icon={Eye} onClick={() => go(`custom:${draft.id}`)}>
                    {L('Lihat', 'View')}
                  </Btn>
                  <Btn variant="danger" icon={Trash2} onClick={deleteMenu}>
                    {L('Hapus Menu', 'Delete menu')}
                  </Btn>
                </>
              )}
              <Btn size="lg" icon={Save} onClick={saveMenu}>
                {L('Simpan & Publikasikan', 'Save & publish')}
              </Btn>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// TAB 3 — PIN & Hak Akses
// ============================================================================
function AccessTab() {
  const { store, toast } = useApp();
  const [inputs, setInputs] = useState({});
  const [busy, setBusy] = useState(false);
  const modes = store.roleModes;

  const apply = async (roleId, value, label) => {
    setBusy(true);
    const res = await store.setPins({ [roleId]: value });
    setBusy(false);
    if (res.ok) {
      setInputs((s) => ({ ...s, [roleId]: '' }));
      toast(`${tr(ROLE_LABELS[roleId])}: ${label}`);
    } else toast(res.error);
  };

  return (
    <div className="space-y-5">
      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={KeyRound}
          gradient="from-amber-400 to-orange-600"
          title={L('PIN Akses per Peran', 'Access PIN per role')}
          subtitle={
            store.mode === 'secure'
              ? L(
                  'PIN disimpan sebagai hash di server (tidak pernah dikirim ke perangkat lain). Mengganti PIN otomatis mengeluarkan sesi lama peran tersebut.',
                  'PINs are stored as a hash on the server (never sent to other devices). Changing a PIN automatically signs out that role’s old sessions.'
                )
              : L('Mode Lokal: PIN hanya berlaku di perangkat ini.', 'Local mode: the PIN only works on this device.')
          }
        />
        {store.localPinsAreDefault && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-400/50 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> {L('PIN masih bawaan (2026/1111/...). Segera ganti.', 'PINs are still the defaults (2026/1111/...). Change them now.')}
          </div>
        )}
        <div className="mt-4 grid gap-3 xl:grid-cols-2">
          {TEAM_ROLES.map((r) => {
            const mode = modes[r.id] || 'locked';
            return (
              <Inset key={r.id} className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <GradIcon icon={ShieldCheck} gradient={r.gradient} size="sm" />
                    <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(r.label)}</div>
                  </div>
                  <Pill
                    className={
                      mode === 'pin'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : mode === 'open'
                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }
                  >
                    {mode === 'pin' ? <Lock className="h-3.5 w-3.5" /> : mode === 'open' ? <Unlock className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {mode === 'pin' ? L('Ber-PIN', 'PIN set') : mode === 'open' ? L('Tanpa PIN', 'No PIN') : L('Terkunci', 'Locked')}
                  </Pill>
                </div>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = (inputs[r.id] || '').trim();
                    if (!/^[A-Za-z0-9]{4,32}$/.test(v)) return toast(L('PIN 4–32 karakter huruf/angka (disarankan ≥ 6).', 'PIN must be 4–32 letters/numbers (≥ 6 recommended).'));
                    apply(r.id, v, L('PIN baru tersimpan', 'New PIN saved'));
                  }}
                >
                  <TextInput
                    type="password"
                    autoComplete="new-password"
                    value={inputs[r.id] || ''}
                    placeholder={L('PIN baru', 'New PIN')}
                    onChange={(e) => setInputs((s) => ({ ...s, [r.id]: e.target.value }))}
                  />
                  <Btn type="submit" className="shrink-0 whitespace-nowrap" disabled={busy}>
                    Set PIN
                  </Btn>
                </form>
                {r.id !== 'koordinator' && (
                  <div className="flex flex-wrap gap-2">
                    <Btn size="sm" variant="ghost" icon={Unlock} disabled={busy || mode === 'open'} onClick={() => apply(r.id, '__open__', L('dibuka tanpa PIN', 'opened without PIN'))}>
                      {L('Tanpa PIN', 'No PIN')}
                    </Btn>
                    <Btn size="sm" variant="ghost" icon={Lock} disabled={busy || mode === 'locked'} onClick={() => apply(r.id, '__locked__', L('dikunci', 'locked'))}>
                      {L('Kunci Peran', 'Lock role')}
                    </Btn>
                  </div>
                )}
              </Inset>
            );
          })}
        </div>
      </Glass>
    </div>
  );
}

// ============================================================================
// TAB 4 — Cloud & Keamanan
// ============================================================================
export const FIREBASE_RULES = `{
  "rules": {
    ".read": false,
    ".write": false,
    "sppn_v3": {
      "$room": {
        "state": { ".read": true }
      }
    }
  }
}`;

function CloudTab() {
  const { store, toast } = useApp();
  const secure = store.mode === 'secure';
  return (
    <div className="space-y-5">
      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={secure ? CheckCircle2 : AlertTriangle}
          gradient={secure ? 'from-emerald-400 to-teal-600' : 'from-amber-400 to-orange-600'}
          title={secure ? L('Cloud Aman Aktif', 'Secure cloud active') : L('Mode Lokal (Cloud belum aktif)', 'Local mode (cloud not active yet)')}
          subtitle={secure ? `${L('Ruang', 'Room')} ${store.serverInfo?.room} • ${store.serverInfo?.dbUrl}` : store.reason}
        />
        <div className="mt-4 grid gap-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 md:grid-cols-2">
          <Inset className="p-4">
            <div className="font-extrabold text-slate-900 dark:text-white">{L('Cara kerja keamanan', 'How security works')}</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>{L('Semua perangkat hanya bisa MEMBACA data tim langsung dari Firebase (live).', 'All devices can only READ team data directly from Firebase (live).')}</li>
              <li>{L('Penulisan hanya lewat server Vercel (/api/write) yang memeriksa token sesi & hak peran.', 'Writes only go through the Vercel server (/api/write), which checks the session token & role rights.')}</li>
              <li>{L('PIN di-hash (scrypt) di node rahasia; percobaan PIN salah dibatasi 8×/15 menit.', 'PINs are hashed (scrypt) in a secret node; wrong PIN attempts are limited to 8×/15 minutes.')}</li>
              <li>{L('Tautan dari menu kustom divalidasi (hanya https/mailto/tel).', 'Links in custom menus are validated (https/mailto/tel only).')}</li>
            </ul>
          </Inset>
          <Inset className="p-4">
            <div className="font-extrabold text-slate-900 dark:text-white">{L('Environment Variables di Vercel', 'Environment variables on Vercel')}</div>
            <ul className="mt-2 space-y-1 font-mono text-sm">
              <li>FIREBASE_SERVICE_ACCOUNT (JSON) — {L('atau', 'or')} — FIREBASE_DB_SECRET</li>
              <li>SPPN_ADMIN_PIN ({L('PIN awal Koordinator', 'initial Coordinator PIN')})</li>
              <li>FIREBASE_DB_URL ({L('opsional', 'optional')})</li>
              <li>SPPN_SESSION_SECRET ({L('opsional, ≥ 32 karakter', 'optional, ≥ 32 characters')})</li>
              <li>SPPN_ROOM ({L('opsional, default SPPN2026', 'optional, default SPPN2026')})</li>
            </ul>
          </Inset>
        </div>
      </Glass>
      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={Cloud}
          gradient="from-sky-400 to-blue-600"
          title={L('Rules Firebase (wajib dipasang)', 'Firebase rules (required)')}
          subtitle={L('Firebase Console › Realtime Database › Rules › tempel › Publish', 'Firebase Console › Realtime Database › Rules › paste › Publish')}
          right={
            <Btn size="sm" variant="ghost" icon={Copy} onClick={async () => toast((await copyToClipboard(FIREBASE_RULES)) ? L('Rules disalin!', 'Rules copied!') : L('Gagal menyalin.', 'Copy failed.'))}>
              {L('Salin', 'Copy')}
            </Btn>
          }
        />
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-sm text-emerald-300">{FIREBASE_RULES}</pre>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {L('Rules lama', 'Old rules')} (<code>.read: true, .write: true</code>){' '}
          {L(
            'membuat siapa pun bisa menghapus/mengubah data dan membaca PIN. Ganti dengan rules di atas, lalu hapus node lama',
            'let anyone delete/change data and read PINs. Replace them with the rules above, then delete the old node'
          )}{' '}
          <code>sppn_rooms</code> {L('di Firebase Console.', 'in Firebase Console.')}
        </p>
      </Glass>
    </div>
  );
}

// ============================================================================
// TAB 5 — Data & Backup
// ============================================================================
function DataTab() {
  const { shared, personal, store, toast, replacePersonal } = useApp();
  const fileRef = useRef(null);

  const exportAll = () => {
    const { activity, presence, customState, shepherdingLogs, updatedAt, ...teamData } = shared;
    downloadFile(`SPPN-Backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), team: teamData, personal }, null, 2));
    toast(L('Backup diunduh.', 'Backup downloaded.'));
  };

  const importFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 3_000_000) return toast(L('File terlalu besar (maks 3 MB).', 'File too large (max 3 MB).'));
    const reader = new FileReader();
    reader.onload = () => {
      const data = safeJsonParse(String(reader.result || ''), null);
      if (!data || typeof data !== 'object') return toast(L('File backup tidak valid.', 'Invalid backup file.'));
      if (data.personal && typeof data.personal === 'object') replacePersonal(data.personal);
      if (data.team && window.confirm(L('Pulihkan juga DATA TIM (jadwal, packing, menu kustom, dll.) untuk semua anggota?', 'Also restore TEAM DATA (schedule, packing, custom menus, etc.) for all members?'))) {
        const n = store.importShared(data.team);
        toast(L(`${n} bagian data tim dipulihkan & disinkronkan.`, `${n} parts of team data restored & synced.`));
      } else {
        toast(L('Data pribadi dipulihkan.', 'Personal data restored.'));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Glass className="p-5 sm:p-6">
        <CardHeader icon={Database} gradient="from-indigo-500 to-violet-600" title={L('Backup & Pulihkan', 'Backup & restore')} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn icon={Download} onClick={exportAll}>
            {L('Unduh Backup (.json)', 'Download backup (.json)')}
          </Btn>
          <Btn variant="ghost" icon={Upload} onClick={() => fileRef.current?.click()}>
            {L('Impor Backup', 'Import backup')}
          </Btn>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importFile} />
        </div>
      </Glass>
      <Glass className="border-2 border-rose-400/40 p-5 sm:p-6">
        <CardHeader icon={RotateCcw} gradient="from-rose-500 to-red-600" title={L('Zona Berbahaya', 'Danger zone')} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn
            variant="danger"
            icon={RotateCcw}
            onClick={() => {
              if (window.confirm(L('Kembalikan SELURUH data tim ke bawaan untuk semua anggota? Menu kustom tetap ada.', 'Reset ALL team data to defaults for all members? Custom menus are kept.'))) {
                store.resetSharedToDefaults();
                toast(L('Data tim dikembalikan ke bawaan.', 'Team data reset to defaults.'));
              }
            }}
          >
            {L('Reset Data Tim', 'Reset team data')}
          </Btn>
          <Btn
            variant="ghost"
            icon={RotateCcw}
            onClick={() => {
              if (window.confirm(L('Hapus semua data pribadi di perangkat ini (centang, catatan, profil)?', 'Delete all personal data on this device (checkmarks, notes, profile)?'))) {
                replacePersonal({});
                toast(L('Data pribadi direset.', 'Personal data reset.'));
              }
            }}
          >
            {L('Reset Data Pribadi', 'Reset personal data')}
          </Btn>
        </div>
      </Glass>
    </div>
  );
}

// ============================================================================
export default function AdminStudio({ tab, params }) {
  const { go, store } = useApp();
  const current = tab || 'event';
  if (store.session?.roleId !== 'koordinator') {
    return (
      <Glass className="p-6">
        <EmptyState>{L('Admin Studio hanya untuk Koordinator.', 'Admin Studio is for the Coordinator only.')}</EmptyState>
      </Glass>
    );
  }
  return (
    <div className="space-y-5">
      <PageHeader icon={Wand2} gradient="from-fuchsia-500 via-violet-600 to-indigo-600" title="Admin Studio" subtitle={L('Ubah tampilan, menu, akses & data — tersinkron live ke seluruh tim.', 'Change display, menus, access & data — synced live to the whole team.')} />
      <Segmented
        value={current}
        onChange={(id) => go('admin', id)}
        options={[
          { id: 'event', label: L('Tampilan & Pengumuman', 'Display & announcement'), icon: Palette },
          { id: 'menus', label: L('Menu Kustom', 'Custom menus'), icon: LayoutGrid },
          { id: 'minat', label: L('Minat FTTI', 'FTTI Interest'), icon: HeartHandshake },
          { id: 'doa', label: L('Doa Harian', 'Daily prayer'), icon: Heart },
          { id: 'bahasa', label: L('Bahasa / English', 'Language / English'), icon: Languages },
          { id: 'access', label: L('PIN & Akses', 'PIN & access'), icon: KeyRound },
          { id: 'cloud', label: L('Cloud & Keamanan', 'Cloud & security'), icon: Cloud },
          { id: 'data', label: 'Data & Backup', icon: Database }
        ]}
      />
      {current === 'event' && <EventTab />}
      {current === 'menus' && <MenusTab focusId={params?.menuId} />}
      {(current === 'minat' || current === 'doa' || current === 'bahasa') && (
        <Suspense
          fallback={
            <Glass className="flex items-center justify-center gap-2 p-10 text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" /> {L('Memuat...', 'Loading...')}
            </Glass>
          }
        >
          {current === 'minat' ? <InterestAdmin /> : current === 'doa' ? <PrayerAdmin /> : <TranslationAdmin />}
        </Suspense>
      )}
      {current === 'access' && <AccessTab />}
      {current === 'cloud' && <CloudTab />}
      {current === 'data' && <DataTab />}
    </div>
  );
}

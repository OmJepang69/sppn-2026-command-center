import React, { useState } from 'react';
import {
  Backpack, Shirt, Sparkles, BookOpen, Award, ShieldAlert, AlertTriangle, Check, Plus, Trash2, Bus, ExternalLink, MapPin, Copy, Phone,
  MessageCircle, ChevronDown, ChevronUp, ScrollText, Save, Package, Tags, Clock, CheckCircle2, Info, Utensils, BedDouble, ShieldCheck,
  Users, Church, ChevronsUpDown, Lightbulb, Bath
} from 'lucide-react';
import RichText, { stripBullet } from '../components/RichText.jsx';
import { useApp } from '../context.js';
import {
  Glass, Inset, Btn, IconBtn, CardHeader, Pill, TextInput, TextArea, Select, Field, CheckRow, EditToggle, ListEditor, StringListEditor, Progress, EmptyState, CommitInput,
  BusOnlyBadge, BusOnlyToggle
} from '../components/ui.jsx';
import BusFinder, { BusGroupAsk } from '../components/BusFinder.jsx';
import { DEFAULT_BUS_SHEETS } from '../../shared/bus.js';
import { cx, uid, copyToClipboard, waDigits, telHref } from '../lib/utils.js';
import { isSafeUrl } from '../../shared/permissions.js';
import { PROHIBITED_WARNING } from '../data/defaults.js';

const CAT_STYLE = {
  'Khusus FTTI': { icon: Award, gradient: 'from-amber-400 to-orange-600' },
  Pakaian: { icon: Shirt, gradient: 'from-sky-400 to-blue-600' },
  Pribadi: { icon: Sparkles, gradient: 'from-pink-400 to-rose-600' },
  Sidang: { icon: BookOpen, gradient: 'from-emerald-400 to-teal-600' }
};
const FALLBACK_STYLES = [
  { icon: Package, gradient: 'from-violet-400 to-purple-600' },
  { icon: Package, gradient: 'from-lime-400 to-green-600' },
  { icon: Package, gradient: 'from-cyan-400 to-sky-600' },
  { icon: Package, gradient: 'from-fuchsia-400 to-pink-600' }
];
const catStyle = (cat, idx) => CAT_STYLE[cat] || FALLBACK_STYLES[idx % FALLBACK_STYLES.length];

// Kartu dengan draf: Koordinator mengedit beberapa kolom lalu menekan Simpan
function useCardDraft(source) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(source);
  const start = () => {
    setDraft(JSON.parse(JSON.stringify(source)));
    setEditing(true);
  };
  return { editing, draft, setDraft, start, stop: () => setEditing(false) };
}

// ============================================================================
// PACKING (Masonry — kartu pendek langsung rapat tanpa ruang kosong)
// ============================================================================
export function PackingView() {
  const { shared, personal, update, store, metrics, toast, isPeserta } = useApp();
  const canEdit = store.canEdit('packing') && !isPeserta;
  const [newMasterTeam, setNewMasterTeam] = useState(false);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState(shared.packingCats[0] || 'Pribadi');
  const [newMasterName, setNewMasterName] = useState('');
  const [newMasterCat, setNewMasterCat] = useState(shared.packingCats[0] || 'Pribadi');
  const [newMasterReq, setNewMasterReq] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const prohibited = useCardDraft(shared.prohibited);

  const cats = [...shared.packingCats];
  personal.personalPacking.forEach((p) => !cats.includes(p.cat) && cats.push(p.cat));
  shared.packing.forEach((p) => !cats.includes(p.cat) && cats.push(p.cat));

  const visible = (item) => (filter === 'todo' ? !personal.packed[item.id] : filter === 'done' ? Boolean(personal.packed[item.id]) : true);
  const togglePacked = (id) => update('packed', (m) => ({ ...m, [id]: !m[id] }));

  const saveMaster = (list, note) => store.commit('packing', list, note);

  return (
    <div className="space-y-5">
      <Glass className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[240px] flex-1">
            <CardHeader icon={Backpack} gradient="from-emerald-400 to-teal-600" title={`Perlengkapan (${metrics.packedCount}/${metrics.totalPack})`} subtitle="Centang tersimpan pribadi di perangkat ini" />
            <Progress value={metrics.packingPct} className="mt-4 max-w-md" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['all', 'Semua'],
              ['todo', 'Belum Siap'],
              ['done', 'Sudah Siap']
            ].map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={cx('min-h-10 rounded-full px-4 text-sm font-bold', filter === id ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300')}
              >
                {lbl}
              </button>
            ))}
            {canEdit && <EditToggle editing={editing} onClick={() => setEditing(!editing)} />}
          </div>
        </div>
      </Glass>

      {canEdit && editing && (
        <Glass className="border-amber-300/60 p-5 sm:p-6">
          <CardHeader icon={Tags} gradient="from-amber-400 to-orange-600" title="Kelola Packing Master (Koordinator)" subtitle="Perubahan langsung tampil di semua perangkat peserta." />
          <form
            className="mt-4 grid gap-2.5 md:grid-cols-[1fr_auto_auto_auto_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newMasterName.trim()) return;
              saveMaster(
                [...shared.packing, { id: uid('pk'), cat: newMasterCat, name: newMasterName.trim(), required: newMasterReq, audience: newMasterTeam ? 'team' : 'all' }],
                `Menambah item packing master: ${newMasterName.trim()}`
              );
              setNewMasterName('');
              toast('Item packing master ditambahkan.');
            }}
          >
            <TextInput value={newMasterName} onChange={(e) => setNewMasterName(e.target.value)} placeholder="Nama barang wajib/umum untuk semua peserta..." />
            <Select value={newMasterCat} onChange={(e) => setNewMasterCat(e.target.value)}>
              {shared.packingCats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <label className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-slate-500/10 px-3 text-sm font-bold text-slate-700 dark:text-slate-200">
              <input type="checkbox" className="h-5 w-5 accent-rose-600" checked={newMasterReq} onChange={(e) => setNewMasterReq(e.target.checked)} /> Wajib
            </label>
            <label className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-slate-500/10 px-3 text-sm font-bold text-slate-700 dark:text-slate-200" title="Tidak ditampilkan kepada peserta umum">
              <input type="checkbox" className="h-5 w-5 accent-violet-600" checked={newMasterTeam} onChange={(e) => setNewMasterTeam(e.target.checked)} /> Khusus tim
            </label>
            <Btn type="submit" icon={Plus}>
              Tambah Master
            </Btn>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Kategori:</span>
            {shared.packingCats.map((c) => {
              const used = shared.packing.some((p) => p.cat === c);
              return (
                <span key={c} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-slate-500/10 pl-3 pr-1 text-sm font-bold text-slate-700 dark:text-slate-200">
                  {c}
                  <button
                    aria-label={`Hapus kategori ${c}`}
                    title={used ? 'Kosongkan item kategori ini dahulu' : 'Hapus kategori'}
                    disabled={used}
                    onClick={() => store.commit('packingCats', shared.packingCats.filter((x) => x !== c), `Menghapus kategori packing: ${c}`)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              );
            })}
            <form
              className="flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const n = newCatName.trim();
                if (!n || shared.packingCats.includes(n)) return;
                store.commit('packingCats', [...shared.packingCats, n], `Menambah kategori packing: ${n}`);
                setNewCatName('');
              }}
            >
              <TextInput className="min-h-9 w-44 text-sm" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Kategori baru" />
              <Btn type="submit" size="sm" variant="soft" icon={Plus}>
                Tambah
              </Btn>
            </form>
          </div>
        </Glass>
      )}

      {/* MASONRY */}
      <div className="columns-1 gap-4 md:columns-2 2xl:columns-3">
        {cats.map((cat, idx) => {
          const master = shared.packing.filter((i) => i.cat === cat && visible(i));
          const mine = personal.personalPacking.filter((i) => i.cat === cat && visible(i));
          if (!master.length && !mine.length) return null;
          const style = catStyle(cat, idx);
          const doneCount = [...shared.packing, ...personal.personalPacking].filter((i) => i.cat === cat && personal.packed[i.id]).length;
          const totalCount = [...shared.packing, ...personal.personalPacking].filter((i) => i.cat === cat).length;
          return (
            <Glass key={cat} className="mb-4 break-inside-avoid p-4 sm:p-5">
              <CardHeader icon={style.icon} gradient={style.gradient} title={cat} subtitle={`${doneCount}/${totalCount} siap`} />
              <div className="mt-3 space-y-0.5">
                {master.map((item) =>
                  canEdit && editing ? (
                    <div key={item.id} className="flex items-center gap-2 py-1">
                      <CommitInput value={item.name} onCommit={(v) => saveMaster(shared.packing.map((x) => (x.id === item.id ? { ...x, name: v } : x)), `Mengubah item packing: ${v}`)} />
                      <button
                        onClick={() => saveMaster(shared.packing.map((x) => (x.id === item.id ? { ...x, required: !x.required } : x)))}
                        className={cx('min-h-9 shrink-0 rounded-xl px-2.5 text-xs font-black', item.required ? 'bg-rose-500/15 text-rose-600' : 'bg-slate-500/10 text-slate-500')}
                      >
                        {item.required ? 'WAJIB' : 'OPSIONAL'}
                      </button>
                      <button
                        onClick={() => saveMaster(shared.packing.map((x) => (x.id === item.id ? { ...x, audience: x.audience === 'team' ? 'all' : 'team' } : x)))}
                        title="Siapa yang melihat item ini"
                        className={cx('min-h-9 shrink-0 rounded-xl px-2.5 text-xs font-black', item.audience === 'team' ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300')}
                      >
                        {item.audience === 'team' ? 'TIM' : 'SEMUA'}
                      </button>
                      <IconBtn icon={Trash2} label="Hapus item master" tone="danger" onClick={() => saveMaster(shared.packing.filter((x) => x.id !== item.id), `Menghapus item packing master: ${item.name}`)} />
                    </div>
                  ) : (
                    <CheckRow key={item.id} checked={Boolean(personal.packed[item.id])} onToggle={() => togglePacked(item.id)}>
                      {item.name}
                      {item.required && !personal.packed[item.id] && (
                        <span className="ml-2 inline-block rounded-md bg-rose-500/15 px-1.5 py-0.5 align-middle text-[11px] font-black text-rose-600 no-underline dark:text-rose-300">WAJIB</span>
                      )}
                      {!isPeserta && item.audience === 'team' && (
                        <span className="ml-2 inline-block rounded-md bg-violet-500/15 px-1.5 py-0.5 align-middle text-[11px] font-black text-violet-600 no-underline dark:text-violet-300">TIM</span>
                      )}
                    </CheckRow>
                  )
                )}
                {mine.map((item) => (
                  <CheckRow
                    key={item.id}
                    checked={Boolean(personal.packed[item.id])}
                    onToggle={() => togglePacked(item.id)}
                    right={<IconBtn icon={Trash2} label="Hapus barang pribadi" tone="danger" onClick={() => update('personalPacking', (l) => l.filter((x) => x.id !== item.id))} />}
                  >
                    {item.name} <span className="ml-1 text-xs font-bold text-indigo-500">(pribadi)</span>
                  </CheckRow>
                ))}
              </div>
            </Glass>
          );
        })}

        {/* Tambah barang pribadi */}
        <Glass className="mb-4 break-inside-avoid p-4 sm:p-5">
          <CardHeader icon={Plus} gradient="from-indigo-500 to-violet-600" title="Tambah Barang Pribadi" subtitle="Hanya tersimpan di perangkat Anda" />
          <form
            className="mt-3 space-y-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              update('personalPacking', (l) => [...l, { id: uid('my'), cat: newCat, name: newName.trim().slice(0, 120) }]);
              setNewName('');
              toast('Barang ditambahkan ke checklist pribadi.');
            }}
          >
            <TextInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="mis. Jaket Bandung, Powerbank..." />
            <div className="flex gap-2">
              <Select value={newCat} onChange={(e) => setNewCat(e.target.value)}>
                {shared.packingCats.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Btn type="submit" variant="success" icon={Plus}>
                Tambah
              </Btn>
            </div>
          </form>
        </Glass>
      </div>

      {/* BARANG TERLARANG */}
      <Glass className="border-2 border-rose-400/50 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardHeader icon={ShieldAlert} gradient="from-rose-500 to-red-600" title="BARANG YANG DILARANG KERAS" subtitle="Periksa kembali tas Anda sebelum berangkat." />
          <div className="flex flex-wrap gap-2">
            {store.canEdit('prohibited') && !isPeserta && <EditToggle editing={prohibited.editing} onClick={() => (prohibited.editing ? prohibited.stop() : prohibited.start())} />}
            <Btn variant={personal.prohibitedVerified ? 'success' : 'danger'} icon={personal.prohibitedVerified ? Check : AlertTriangle} onClick={() => update('prohibitedVerified', (v) => !v)}>
              {personal.prohibitedVerified ? 'Tas Aman ✓' : 'Verifikasi Tas'}
            </Btn>
          </div>
        </div>
        <div role="note" className="mt-4 flex items-start gap-3 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-3 text-[15px] font-bold leading-snug text-white shadow-lg shadow-rose-500/20">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{PROHIBITED_WARNING}</span>
        </div>
        {prohibited.editing ? (
          <div className="mt-4 space-y-3">
            <ListEditor
              items={prohibited.draft}
              onChange={prohibited.setDraft}
              newItem={() => ({ id: uid('ban'), name: '', desc: '' })}
              addLabel="Tambah Larangan"
              renderEdit={(it, patch) => (
                <>
                  <TextInput value={it.name} placeholder="Nama barang terlarang" onChange={(e) => patch({ name: e.target.value })} />
                  <TextInput value={it.desc} placeholder="Keterangan" onChange={(e) => patch({ desc: e.target.value })} />
                </>
              )}
            />
            <Btn
              icon={Save}
              onClick={() => {
                store.commit('prohibited', prohibited.draft.filter((x) => x.name.trim()), 'Memperbarui daftar barang terlarang');
                prohibited.stop();
              }}
            >
              Simpan Daftar Larangan
            </Btn>
          </div>
        ) : (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {shared.prohibited.map((it) => (
              <Inset key={it.id} className="border-rose-200/70 p-3.5 dark:border-rose-900/50">
                <div className="text-[15px] font-extrabold text-rose-600 dark:text-rose-400">✕ {it.name}</div>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{it.desc}</p>
              </Inset>
            ))}
          </div>
        )}
      </Glass>
    </div>
  );
}

// ============================================================================
// BUS, LOKASI & KONTAK DARURAT
// ============================================================================
const TONES = {
  amber: 'text-amber-600 dark:text-amber-400',
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  rose: 'text-rose-600 dark:text-rose-400',
  violet: 'text-violet-600 dark:text-violet-400'
};

const KLOTER_TONES = {
  amber: { box: 'border-amber-300/50 from-amber-500/10 to-orange-500/5', icon: 'from-amber-400 to-orange-600', ring: 'ring-amber-400/60' },
  sky: { box: 'border-sky-300/50 from-sky-500/10 to-blue-500/5', icon: 'from-sky-400 to-blue-600', ring: 'ring-sky-400/60' },
  emerald: { box: 'border-emerald-300/50 from-emerald-500/10 to-teal-500/5', icon: 'from-emerald-400 to-teal-600', ring: 'ring-emerald-400/60' },
  rose: { box: 'border-rose-300/50 from-rose-500/10 to-pink-500/5', icon: 'from-rose-500 to-pink-600', ring: 'ring-rose-400/60' },
  violet: { box: 'border-violet-300/50 from-violet-500/10 to-purple-500/5', icon: 'from-violet-500 to-purple-600', ring: 'ring-violet-400/60' }
};

export function TransportView() {
  const { shared, store, toast, isPeserta, personal, update } = useApp();
  const busGroup = personal.busGroup;
  const bus = useCardDraft(shared.transport);
  const loc = useCardDraft(shared.location);
  const contacts = useCardDraft(shared.contacts);
  const { transport, location } = shared;

  return (
    <div className="columns-1 gap-5 lg:columns-2">
      {/* BUS SAYA — rombongan bus dari Jakarta */}
      <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
        <CardHeader
          icon={Bus}
          gradient="from-amber-400 to-orange-600"
          title={isPeserta ? 'Bus Saya' : 'Cari Pembagian Bus Peserta'}
          subtitle={isPeserta ? 'Khusus yang berangkat dengan rombongan bus dari Jakarta' : 'Dari spreadsheet panitia • hanya nama, hall & bus'}
        />
        {!isPeserta || busGroup === 'jakarta' ? (
          <>
            <BusFinder className="mt-4" />
            {isPeserta && (
              <button type="button" onClick={() => update('busGroup', 'other')} className="mt-3 text-sm font-semibold text-slate-500 underline-offset-4 hover:underline dark:text-slate-400">
                Saya tidak ikut rombongan bus Jakarta
              </button>
            )}
          </>
        ) : busGroup === 'other' ? (
          <div className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            <p>Anda tercatat <b>tidak ikut</b> rombongan bus dari Jakarta, sehingga jadwal & info bus tersebut disembunyikan.</p>
            <Btn size="sm" variant="warning" icon={Bus} onClick={() => update('busGroup', 'jakarta')}>
              Saya ikut rombongan bus
            </Btn>
          </div>
        ) : (
          <BusGroupAsk className="mt-4" />
        )}
      </Glass>

      {/* BUS */}
      <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
        <CardHeader
          icon={Bus}
          gradient="from-sky-400 to-blue-600"
          title={isPeserta ? 'Pengaturan Bus Peserta' : 'Pengaturan Bus & Kloter'}
          right={store.canEdit('transport') && <EditToggle editing={bus.editing} onClick={() => (bus.editing ? bus.stop() : bus.start())} />}
        />
        {bus.editing ? (
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Link Bus (https://...)">
                <TextInput value={bus.draft.busLink} onChange={(e) => bus.setDraft((d) => ({ ...d, busLink: e.target.value }))} />
              </Field>
              <Field label="Teks Tombol Link">
                <TextInput value={bus.draft.busLinkLabel} onChange={(e) => bus.setDraft((d) => ({ ...d, busLinkLabel: e.target.value }))} />
              </Field>
              <Field label="Spreadsheet: tab daftar peserta bus" hint="Salin link tab (berisi #gid=...). Kosong = bawaan.">
                <TextInput value={bus.draft.busSheetPeserta || ''} placeholder={DEFAULT_BUS_SHEETS.peserta} onChange={(e) => bus.setDraft((d) => ({ ...d, busSheetPeserta: e.target.value }))} />
              </Field>
              <Field label="Spreadsheet: tab rekap bus" hint="Kolom: Bus, Titik Kumpul, Rincian, PIC, Keterangan.">
                <TextInput value={bus.draft.busSheetRekap || ''} placeholder={DEFAULT_BUS_SHEETS.rekap} onChange={(e) => bus.setDraft((d) => ({ ...d, busSheetRekap: e.target.value }))} />
              </Field>
            </div>
            <ListEditor
              items={bus.draft.kloters}
              onChange={(kloters) => bus.setDraft((d) => ({ ...d, kloters }))}
              newItem={() => ({ id: uid('k'), title: 'KLOTER BARU', tone: 'emerald', audience: 'all', lines: [''] })}
              addLabel="Tambah Kloter"
              renderEdit={(k, patch) => (
                <>
                  <div className="flex gap-2">
                    <TextInput value={k.title} placeholder="Judul kloter" onChange={(e) => patch({ title: e.target.value })} />
                    <Select className="w-32" value={k.tone} onChange={(e) => patch({ tone: e.target.value })}>
                      {Object.keys(TONES).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  </div>
                  <Select value={k.audience || 'all'} onChange={(e) => patch({ audience: e.target.value })} aria-label="Ditampilkan untuk">
                    <option value="all">Tampil untuk semua (tim + peserta)</option>
                    <option value="team">Khusus tim pelayanan</option>
                  </Select>
                  <BusOnlyToggle id={`busonly-${k.id}`} checked={k.busOnly} onChange={(v) => patch({ busOnly: v })} />
                  <TextArea rows={3} value={k.lines.join('\n')} placeholder="Satu baris per poin" onChange={(e) => patch({ lines: e.target.value.split('\n') })} />
                </>
              )}
            />
            <Field label="Catatan Penting">
              <TextArea rows={2} value={bus.draft.note} onChange={(e) => bus.setDraft((d) => ({ ...d, note: e.target.value }))} />
            </Field>
            <Btn
              icon={Save}
              onClick={() => {
                if (bus.draft.busLink && !isSafeUrl(bus.draft.busLink)) return toast('Link harus diawali https://');
                for (const k of ['busSheetPeserta', 'busSheetRekap']) {
                  const v = String(bus.draft[k] || '').trim();
                  if (v && !/^https:\/\/docs\.google\.com\/spreadsheets\/d\//.test(v)) return toast('Link spreadsheet harus link Google Spreadsheet (docs.google.com/spreadsheets/...).');
                }
                store.commit('transport', { ...bus.draft, kloters: bus.draft.kloters.map((k) => ({ ...k, lines: k.lines.filter((l) => l.trim()) })) }, 'Memperbarui info Bus & Kloter');
                bus.stop();
              }}
            >
              Simpan Info Bus
            </Btn>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {transport.busLink && (
              <a href={transport.busLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 text-[15px] font-bold text-white shadow-lg shadow-sky-500/20 hover:brightness-110">
                {transport.busLinkLabel || 'Buka Link Bus'} <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {transport.kloters.map((k) => {
              const tone = KLOTER_TONES[k.tone] || KLOTER_TONES.sky;
              return (
                <div key={k.id} className={cx('overflow-hidden rounded-2xl border bg-gradient-to-br', tone.box)}>
                  <div className="flex items-center gap-3 px-4 pt-4">
                    <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow', tone.icon)}>
                      <Bus className="h-5 w-5" />
                    </span>
                    <div className={cx('min-w-0 flex-1 text-[15px] font-black leading-snug', TONES[k.tone] || TONES.sky)}>{k.title}</div>
                    {!isPeserta && k.audience === 'team' && <Pill className="shrink-0 bg-violet-500/15 text-violet-700 dark:text-violet-300">Khusus Tim</Pill>}
                    {k.busOnly && <BusOnlyBadge className="shrink-0" />}
                  </div>
                  <ol className="relative mx-4 mb-4 mt-3 space-y-2.5 border-l-2 border-dashed border-slate-300/70 pl-5 dark:border-white/15">
                    {k.lines.map((l, i) => {
                      const hasTime = /\d{1,2}[.:]\d{2}/.test(l);
                      const Icon = hasTime ? Clock : CheckCircle2;
                      return (
                        <li key={i} className="relative text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                          <span className={cx('absolute -left-[31px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow ring-2 dark:bg-slate-900', tone.ring)}>
                            <Icon className={cx('h-3 w-3', TONES[k.tone] || TONES.sky)} />
                          </span>
                          <RichText text={stripBullet(l)} />
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
            {transport.note && (
              <div className="flex gap-3 rounded-2xl border border-rose-400/40 bg-gradient-to-br from-rose-500/10 to-orange-500/5 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-300">Catatan Penting</div>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-rose-900 dark:text-rose-100">
                    <RichText text={transport.note} />
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Glass>

      {/* LOKASI */}
      <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
        <CardHeader
          icon={MapPin}
          gradient="from-emerald-400 to-teal-600"
          title="Lokasi Acara"
          right={store.canEdit('location') && <EditToggle editing={loc.editing} onClick={() => (loc.editing ? loc.stop() : loc.start())} />}
        />
        {loc.editing ? (
          <div className="mt-4 space-y-3">
            <Field label="Nama Tempat">
              <TextInput value={loc.draft.name} onChange={(e) => loc.setDraft((d) => ({ ...d, name: e.target.value }))} />
            </Field>
            <Field label="Alamat Lengkap">
              <TextArea rows={2} value={loc.draft.address} onChange={(e) => loc.setDraft((d) => ({ ...d, address: e.target.value }))} />
            </Field>
            <Field label="Link Google Maps (https://...)">
              <TextInput value={loc.draft.mapsUrl} onChange={(e) => loc.setDraft((d) => ({ ...d, mapsUrl: e.target.value }))} />
            </Field>
            <Btn
              icon={Save}
              onClick={() => {
                if (loc.draft.mapsUrl && !isSafeUrl(loc.draft.mapsUrl)) return toast('Link Maps harus diawali https://');
                store.commit('location', loc.draft, 'Memperbarui info lokasi');
                loc.stop();
              }}
            >
              Simpan Lokasi
            </Btn>
          </div>
        ) : (
          <Inset className="mt-4 p-4">
            <div className="text-base font-extrabold text-slate-900 dark:text-white">{location.name}</div>
            <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-400">{location.address}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn size="sm" variant="ghost" icon={Copy} onClick={async () => toast((await copyToClipboard(location.address)) ? 'Alamat disalin!' : 'Gagal menyalin.')}>
                Salin Alamat
              </Btn>
              {location.mapsUrl && (
                <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  <MapPin className="h-4 w-4" /> Buka Maps
                </a>
              )}
            </div>
          </Inset>
        )}
      </Glass>

      {/* KONTAK DARURAT */}
      <Glass className="mb-5 break-inside-avoid p-5 sm:p-6">
        <CardHeader
          icon={Phone}
          gradient="from-rose-500 to-red-600"
          title="Kontak Darurat Panitia"
          right={store.canEdit('contacts') && <EditToggle editing={contacts.editing} onClick={() => (contacts.editing ? contacts.stop() : contacts.start())} />}
        />
        {contacts.editing ? (
          <div className="mt-4 space-y-3">
            <ListEditor
              items={contacts.draft}
              onChange={contacts.setDraft}
              newItem={() => ({ id: uid('ct'), name: '', phone: '', wa: '', role: 'Panitia' })}
              addLabel="Tambah Kontak"
              renderEdit={(c, patch) => (
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextInput value={c.name} placeholder="Nama" onChange={(e) => patch({ name: e.target.value })} />
                  <TextInput value={c.role} placeholder="Peran" onChange={(e) => patch({ role: e.target.value })} />
                  <TextInput value={c.phone} placeholder="No. Telp (0812-...)" inputMode="tel" onChange={(e) => patch({ phone: e.target.value, wa: waDigits(e.target.value).replace(/^0/, '62') })} />
                  <TextInput value={c.wa} placeholder="No. WA (62812...)" inputMode="numeric" onChange={(e) => patch({ wa: waDigits(e.target.value) })} />
                </div>
              )}
            />
            <Btn
              icon={Save}
              onClick={() => {
                store.commit('contacts', contacts.draft.filter((c) => c.name.trim()), 'Memperbarui kontak darurat');
                contacts.stop();
              }}
            >
              Simpan Kontak
            </Btn>
          </div>
        ) : (
          <ContactGrid contacts={shared.contacts} />
        )}
      </Glass>
    </div>
  );
}

function contactStyle(c, i) {
  const r = String(c.role || '').toLowerCase();
  if (r.includes('saudari')) return 'from-pink-400 to-rose-600';
  if (r.includes('saudara')) return 'from-sky-400 to-blue-600';
  return ['from-violet-400 to-purple-600', 'from-emerald-400 to-teal-600', 'from-amber-400 to-orange-600'][i % 3];
}

function contactInitials(name) {
  const parts = String(name || '?').replace(/^(sdra?|sdri)\.?\s+/i, '').trim().split(/\s+/);
  return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

// Daftar kontak bergaya kartu baris — tetap rapi di kolom sempit (tablet/HP)
export function ContactGrid({ contacts }) {
  if (!contacts.length) return <EmptyState>Belum ada kontak darurat.</EmptyState>;
  return (
    <div className="mt-4 space-y-2.5">
      {contacts.map((c, i) => (
        <div
          key={c.id}
          className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-white/5 sm:gap-3.5 sm:p-3.5"
        >
          <span className={cx('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-base font-black text-white shadow-lg', contactStyle(c, i))}>
            {contactInitials(c.name)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-extrabold text-slate-900 dark:text-white">{c.name}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              {c.phone && <span className="whitespace-nowrap text-sm font-bold tabular-nums tracking-wide text-slate-600 dark:text-slate-300">{c.phone}</span>}
              {c.role && <span className="whitespace-nowrap rounded-full bg-slate-500/10 px-2 py-0.5 text-xs font-bold text-slate-500 dark:text-slate-400">{c.role}</span>}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {c.phone && (
              <a
                href={telHref(c.phone)}
                aria-label={`Telepon ${c.name}`}
                title="Telepon"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 active:scale-95"
              >
                <Phone className="h-5 w-5" />
              </a>
            )}
            {c.wa && (
              <a
                href={`https://wa.me/${waDigits(c.wa)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${c.name}`}
                title="WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-lg shadow-emerald-500/20 transition hover:brightness-110 active:scale-95"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// TATA TERTIB
// ============================================================================
const RULE_STYLES = [
  { match: /umum/i, icon: ShieldCheck, gradient: 'from-indigo-500 to-blue-600', box: 'border-indigo-300/50 from-indigo-500/10 to-blue-500/5', text: 'text-indigo-600 dark:text-indigo-300', chip: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  { match: /sidang|berita|ibadah/i, icon: Church, gradient: 'from-violet-500 to-fuchsia-600', box: 'border-violet-300/50 from-violet-500/10 to-fuchsia-500/5', text: 'text-violet-600 dark:text-violet-300', chip: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
  { match: /makan/i, icon: Utensils, gradient: 'from-amber-400 to-orange-600', box: 'border-amber-300/50 from-amber-500/10 to-orange-500/5', text: 'text-amber-600 dark:text-amber-300', chip: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { match: /toilet|mandi|wc/i, icon: Bath, gradient: 'from-cyan-400 to-teal-600', box: 'border-cyan-300/50 from-cyan-500/10 to-teal-500/5', text: 'text-cyan-600 dark:text-cyan-300', chip: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  { match: /kamar|tidur|penginapan|asrama/i, icon: BedDouble, gradient: 'from-sky-400 to-cyan-600', box: 'border-sky-300/50 from-sky-500/10 to-cyan-500/5', text: 'text-sky-600 dark:text-sky-300', chip: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  { match: /pakaian|busana|berpakaian/i, icon: Shirt, gradient: 'from-pink-400 to-rose-600', box: 'border-pink-300/50 from-pink-500/10 to-rose-500/5', text: 'text-pink-600 dark:text-pink-300', chip: 'bg-pink-500/15 text-pink-700 dark:text-pink-300' },
  { match: /pergaulan|saudara|lawan jenis|sosial/i, icon: Users, gradient: 'from-emerald-400 to-teal-600', box: 'border-emerald-300/50 from-emerald-500/10 to-teal-500/5', text: 'text-emerald-600 dark:text-emerald-300', chip: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
];
const RULE_FALLBACK = { icon: Info, gradient: 'from-slate-500 to-slate-700', box: 'border-slate-300/50 from-slate-500/10 to-slate-500/5', text: 'text-slate-600 dark:text-slate-300', chip: 'bg-slate-500/15 text-slate-700 dark:text-slate-300' };

function ruleStyle(title, idx) {
  return RULE_STYLES.find((r) => r.match.test(title)) || RULE_STYLES[idx % RULE_STYLES.length] || RULE_FALLBACK;
}

export function RulesView() {
  const { shared, store } = useApp();
  const [open, setOpen] = useState(shared.rules[0]?.id || null);
  const [openAll, setOpenAll] = useState(false);
  const ed = useCardDraft(shared.rules);
  const totalPoints = shared.rules.reduce((n, r) => n + r.items.length, 0);

  return (
    <Glass className="p-5 sm:p-6">
      <CardHeader
        icon={ScrollText}
        gradient="from-indigo-500 to-blue-600"
        title="Tata Tertib Lengkap"
        subtitle={`${shared.rules.length} bagian`}
        right={store.canEdit('rules') && <EditToggle editing={ed.editing} onClick={() => (ed.editing ? ed.stop() : ed.start())} />}
      />
      {ed.editing ? (
        <div className="mt-4 space-y-3">
          <ListEditor
            items={ed.draft}
            onChange={ed.setDraft}
            newItem={() => ({ id: uid('R'), title: 'Bagian Baru', items: [''] })}
            addLabel="Tambah Bagian"
            renderEdit={(r, patch) => (
              <>
                <TextInput value={r.title} placeholder="Judul bagian" onChange={(e) => patch({ title: e.target.value })} />
                <StringListEditor items={r.items} onChange={(items) => patch({ items })} placeholder="Isi peraturan" addLabel="Tambah Poin" />
              </>
            )}
          />
          <Btn
            icon={Save}
            onClick={() => {
              store.commit('rules', ed.draft.map((r) => ({ ...r, items: r.items.filter((x) => x.trim()) })), 'Memperbarui Tata Tertib');
              ed.stop();
            }}
          >
            Simpan Tata Tertib
          </Btn>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
              <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-indigo-700 dark:text-indigo-300">{totalPoints} poin peraturan</span>
              <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-rose-700 dark:text-rose-300">Merah = larangan</span>
              <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-sky-700 dark:text-sky-300">Biru = waktu</span>
            </div>
            <Btn size="sm" variant="ghost" icon={ChevronsUpDown} onClick={() => setOpenAll((v) => !v)}>
              {openAll ? 'Tutup Semua' : 'Buka Semua'}
            </Btn>
          </div>
          {shared.rules.map((sec, idx) => {
            const isOpen = openAll || open === sec.id;
            const st = ruleStyle(sec.title, idx);
            const Icon = st.icon;
            const m = /^([A-Z])[.)]\s*(.*)$/.exec(sec.title);
            const letter = m ? m[1] : String(idx + 1);
            const title = m ? m[2] : sec.title;
            return (
              <div
                key={sec.id}
                className={cx(
                  'overflow-hidden rounded-3xl border transition',
                  isOpen ? cx('bg-gradient-to-br shadow-lg', st.box) : 'border-slate-200/70 bg-white/60 hover:bg-white/90 dark:border-white/10 dark:bg-white/5'
                )}
              >
                <button
                  onClick={() => {
                    setOpenAll(false);
                    setOpen(isOpen && !openAll ? null : sec.id);
                  }}
                  aria-expanded={isOpen}
                  className="flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-left sm:px-5"
                >
                  <span className={cx('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', st.gradient)}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx('block text-xs font-black uppercase tracking-wider', st.text)}>Bagian {letter}</span>
                    <span className="block text-base font-extrabold leading-snug text-slate-900 dark:text-white sm:text-lg">{title}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className={cx('rounded-full px-2.5 py-1 text-xs font-black', st.chip)}>{sec.items.length} poin</span>
                    {isOpen ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
                  </span>
                </button>
                {isOpen && (
                  <ol className="space-y-2 px-3 pb-4 sm:px-5">
                    {sec.items.map((it, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-2xl bg-white/80 p-3 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900/50 dark:ring-white/5 sm:p-3.5">
                        <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-black text-white shadow', st.gradient)}>
                          {i + 1}
                        </span>
                        <span className="min-w-0 pt-1 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                          <RichText text={stripBullet(it)} />
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
          <div className="flex items-start gap-3 rounded-2xl bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-900 dark:text-amber-100">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <span>Tata tertib ini berlaku untuk seluruh peserta selama SPPN. Bila ragu, tanyakan kepada panitia atau pendamping kamar.</span>
          </div>
        </div>
      )}
    </Glass>
  );
}

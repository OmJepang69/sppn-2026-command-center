// Admin Studio → Bahasa / English: Koordinator meninjau & mengubah terjemahan English untuk
// semua konten (jadwal, persiapan, kidung, berita, dll.). Bila kolom English kosong, aplikasi memakai
// terjemahan bawaan; bila itu pun belum ada, teks Indonesia ditampilkan (tidak ada teks hilang).
import React, { useEffect, useMemo, useState } from 'react';
import { Languages, Search, Check, Trash2, Loader2 } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, EmptyState } from '../components/ui.jsx';
import { BERITA_DATA } from '../data/berita.js';
import { L, textKey, normText, bundledEn, ensureBundled, useLang } from '../lib/i18n.js';
import { cx } from '../lib/utils.js';

const SECTION_LABELS = {
  event: ['Tampilan & acara', 'Display & event'],
  schedule: ['Jadwal', 'Schedule'],
  packing: ['Barang bawaan', 'Packing list'],
  packingCats: ['Kategori barang', 'Packing categories'],
  prohibited: ['Barang terlarang', 'Prohibited items'],
  transport: ['Transportasi', 'Transport'],
  location: ['Lokasi', 'Location'],
  contacts: ['Kontak', 'Contacts'],
  rules: ['Tata tertib', 'Rules'],
  customMenus: ['Menu kustom', 'Custom menus'],
  ministry: ['Tim FTTI', 'FTTI teams'],
  hymnsPpt: ['Kidung', 'Hymns'],
  prayer: ['Doa harian', 'Daily prayer'],
  interestForm: ['Formulir Minat FTTI', 'FTTI interest form'],
  berita: ['5 Berita (materi)', '5 Messages (materials)']
};
const SKIP_SECTIONS = new Set(['customState', 'shepherdingLogs', 'activity', 'presence', 'translations', 'updatedAt']);
const SKIP_KEYS = new Set(['id', 'day', 'date', 'time', 'icon', 'gradient', 'tone', 'audience', 'busLeg', 'busOnly', 'category', 'hymnId', 'linkedHymns', 'linkedBerita', 'theme', 'phone', 'wa', 'code', 'keySig', 'roman', 'status', 'mode', 'waMode', 'eligible', 'editRoles', 'type', 'kind', 'appName', 'accent', 'pill', 'color']);
// nama orang tidak perlu diterjemahkan
const PEOPLE_KEYS = { contacts: ['name'], ministry: ['name', 'pic', 'pics', 'leader', 'coordination', 'members'] };

function collect(shared) {
  const out = new Map(); // teks → bagian
  const add = (text, section) => {
    const t = normText(text);
    if (!t || t.length < 2 || !/\p{L}/u.test(t) || /^(https?:|mailto:|tel:)/i.test(t)) return;
    if (!out.has(t)) out.set(t, section);
  };
  const walk = (v, section, key) => {
    if (v === null || v === undefined) return;
    if (typeof v === 'string') return add(v, section);
    if (Array.isArray(v)) return v.forEach((x) => walk(x, section, key));
    if (typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (SKIP_KEYS.has(k) || /(url|href|link|Url|Link)$/.test(k) || /Id$/.test(k)) continue;
        if (PEOPLE_KEYS[section]?.includes(k)) continue;
        walk(x, section, k);
      }
    }
  };
  for (const [section, v] of Object.entries(shared || {})) {
    if (SKIP_SECTIONS.has(section)) continue;
    walk(v, section, '');
  }
  walk(BERITA_DATA, 'berita', '');
  return [...out.entries()].map(([text, section]) => ({ text, section, key: textKey(text) }));
}

function Row({ item, custom, onSave, saving }) {
  const suggestion = bundledEn(item.text);
  const [val, setVal] = useState(custom?.e || '');
  useEffect(() => setVal(custom?.e || ''), [custom?.e]);
  const changed = val.trim() !== (custom?.e || '');
  const long = item.text.length > 90 || item.text.includes('\n');
  return (
    <div className="grid gap-2 rounded-2xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5 lg:grid-cols-2">
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Indonesia
          {custom?.e ? (
            <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{L('Kustom', 'Custom')}</Pill>
          ) : suggestion ? (
            <Pill className="bg-sky-500/15 text-sky-700 dark:text-sky-300">{L('Bawaan', 'Built-in')}</Pill>
          ) : (
            <Pill className="bg-amber-500/20 text-amber-800 dark:text-amber-300">{L('Belum', 'Missing')}</Pill>
          )}
        </div>
        <div className="whitespace-pre-wrap break-words text-sm text-slate-700 dark:text-slate-200">{item.text}</div>
      </div>
      <div className="min-w-0">
        <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">English</div>
        {long ? (
          <TextArea rows={Math.min(8, Math.max(2, Math.ceil(item.text.length / 70)))} value={val} placeholder={suggestion || L('Ketik terjemahan English…', 'Type the English translation…')} onChange={(e) => setVal(e.target.value)} />
        ) : (
          <TextInput value={val} placeholder={suggestion || L('Ketik terjemahan English…', 'Type the English translation…')} onChange={(e) => setVal(e.target.value)} />
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {changed && (
            <Btn size="sm" icon={saving ? Loader2 : Check} disabled={saving} onClick={() => onSave(item, val.trim())}>
              {L('Simpan', 'Save')}
            </Btn>
          )}
          {!val && suggestion && (
            <button type="button" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-300" onClick={() => setVal(suggestion)}>
              {L('Salin terjemahan bawaan untuk diubah', 'Copy built-in translation to edit')}
            </button>
          )}
          {custom?.e && !changed && (
            <button type="button" className="text-xs font-semibold text-rose-600 hover:underline" onClick={() => onSave(item, '')}>
              {L('Hapus kustom (pakai bawaan)', 'Remove custom (use built-in)')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TranslationAdmin() {
  const { store, toast } = useApp();
  useLang();
  const [ready, setReady] = useState(false);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [section, setSection] = useState('');
  const [saving, setSaving] = useState('');
  const [limit, setLimit] = useState(60);

  useEffect(() => {
    ensureBundled().then(() => setReady(true));
  }, []);

  const live = store.shared.translations || {};
  const items = useMemo(() => collect(store.shared), [store.shared]);
  const stats = useMemo(() => {
    let custom = 0;
    let built = 0;
    let missing = 0;
    for (const it of items) {
      if (live[it.key]?.e) custom++;
      else if (bundledEn(it.text)) built++;
      else missing++;
    }
    return { custom, built, missing };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, live, ready]);
  const present = useMemo(() => new Set(items.map((i) => i.key)), [items]);
  const orphans = Object.keys(live).filter((k) => !present.has(k));

  const shown = items.filter((it) => {
    if (section && it.section !== section) return false;
    if (filter === 'missing' && (live[it.key]?.e || bundledEn(it.text))) return false;
    if (filter === 'custom' && !live[it.key]?.e) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!it.text.toLowerCase().includes(s) && !(live[it.key]?.e || bundledEn(it.text)).toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const save = async (item, e) => {
    setSaving(item.key);
    const next = { ...live };
    if (e) next[item.key] = { s: item.text, e };
    else delete next[item.key];
    const ok = await store.commit('translations', next, e ? `Terjemahan English: "${item.text.slice(0, 40)}"` : `Hapus terjemahan kustom: "${item.text.slice(0, 40)}"`);
    setSaving('');
    if (ok !== false) toast(L('Terjemahan disimpan — langsung tampil di semua perangkat.', 'Translation saved — live on every device.'));
  };

  const cleanOrphans = async () => {
    const next = { ...live };
    for (const k of orphans) delete next[k];
    await store.commit('translations', next, 'Membersihkan terjemahan yang teksnya sudah tidak dipakai');
    toast(L('Terjemahan lama dibersihkan.', 'Old translations removed.'));
  };

  return (
    <div className="space-y-4">
      <Glass className="p-5 sm:p-6">
        <CardHeader
          icon={Languages}
          gradient="from-sky-500 to-indigo-600"
          title={L('Bahasa / English', 'Language / English')}
          subtitle={L(
            'Pengguna memilih ID/EN di kanan atas. Konten dicocokkan per teks: bila teks Indonesia diubah, versi English perlu diperbarui di sini.',
            'Users switch ID/EN at the top right. Content is matched per text: when Indonesian text changes, update its English version here.'
          )}
        />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            [stats.custom, L('Kustom Koordinator', 'Coordinator custom'), 'text-emerald-600'],
            [stats.built, L('Terjemahan bawaan', 'Built-in translation'), 'text-sky-600'],
            [stats.missing, L('Belum diterjemahkan', 'Not translated yet'), 'text-amber-600']
          ].map(([n, lbl, c]) => (
            <div key={lbl} className="rounded-2xl bg-slate-500/5 p-3">
              <div className={cx('text-2xl font-extrabold', c)}>{ready ? n : '…'}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{lbl}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {L(
            'Lirik kidung sengaja tidak diterjemahkan otomatis: tempelkan teks English resmi di baris liriknya bila tersedia. Tanpa itu, lirik tetap tampil dalam bahasa Indonesia sebagaimana dinyanyikan.',
            'Hymn lyrics are intentionally not machine-translated: paste the official English text on the lyric rows if available. Otherwise lyrics stay in Indonesian, as sung.'
          )}
        </p>
        {orphans.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">
            {L(`${orphans.length} terjemahan kustom untuk teks yang sudah diubah/dihapus.`, `${orphans.length} custom translations belong to text that was changed/removed.`)}
            <Btn size="sm" variant="soft" icon={Trash2} onClick={cleanOrphans}>
              {L('Bersihkan', 'Clean up')}
            </Btn>
          </div>
        )}
      </Glass>

      <Glass className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-[14rem] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Cari teks…', 'Search text…')} aria-label={L('Cari teks', 'Search text')} />
          </div>
          <Select className="w-auto" value={section} onChange={(e) => setSection(e.target.value)} aria-label={L('Bagian', 'Section')}>
            <option value="">{L('Semua bagian', 'All sections')}</option>
            {Object.entries(SECTION_LABELS).map(([k, [id, en]]) => (
              <option key={k} value={k}>
                {L(id, en)}
              </option>
            ))}
          </Select>
          <Select className="w-auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={L('Status', 'Status')}>
            <option value="all">{L('Semua status', 'All statuses')}</option>
            <option value="missing">{L('Belum diterjemahkan', 'Not translated yet')}</option>
            <option value="custom">{L('Kustom Koordinator', 'Coordinator custom')}</option>
          </Select>
        </div>
        {!ready ? (
          <div className="flex items-center justify-center gap-2 p-8 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" /> {L('Memuat terjemahan bawaan…', 'Loading built-in translations…')}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState>{L('Tidak ada teks yang cocok.', 'No matching text.')}</EmptyState>
        ) : (
          <>
            <div className="text-xs text-slate-500 dark:text-slate-400">{L(`${shown.length} teks`, `${shown.length} texts`)}</div>
            {shown.slice(0, limit).map((it) => (
              <div key={it.key}>
                <div className="mb-1 text-[11px] font-semibold text-slate-400">{L(...(SECTION_LABELS[it.section] || [it.section, it.section]))}</div>
                <Row item={it} custom={live[it.key]} onSave={save} saving={saving === it.key} />
              </div>
            ))}
            {shown.length > limit && (
              <Btn variant="soft" className="w-full" onClick={() => setLimit((n) => n + 60)}>
                {L(`Tampilkan lebih banyak (${shown.length - limit} lagi)`, `Show more (${shown.length - limit} more)`)}
              </Btn>
            )}
          </>
        )}
      </Glass>
    </div>
  );
}

// Pesan & Berkas — khusus Koordinator.
// Katalog redaksi WhatsApp per lapisan tim (ID/EN) + unduhan berkas (PDF tim, PPT, teks pesan).
// Keamanan: repositori publik, jadi tidak ada PIN di kode/berkas. PIN diketik koordinator di
// panel ini, hanya disimpan di memori tab (useState), dan diisikan ke teks / PDF di peramban.
import React, { useMemo, useState } from 'react';
import {
  MessageSquareText, FolderDown, Users, KeyRound, Crown, Heart, Building2, Truck, Copy, Send, FileDown, FileArchive, Search,
  Eye, EyeOff, Lock, Globe, BookOpen, Presentation, FileText, ChevronDown, ChevronUp, UserRound, Loader2, ShieldCheck, ExternalLink
} from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Inset, Btn, TextInput, Field, Pill, PageHeader, CardHeader, Segmented, EmptyState } from '../components/ui.jsx';
import { cx, copyToClipboard, readLocal, writeLocal } from '../lib/utils.js';
import { L, useLang } from '../lib/i18n.js';
import { REDAKSI, REDAKSI_LAYERS } from '../data/redaksi.js';

const LAYER_ICONS = { Users, KeyRound, Crown, Heart, Building2, Truck };
const LS_SENDER = 'sppn_v3_redaksi_sender';
const SITE = 'https://sppn2026.vercel.app';

const pick = (pair) => (Array.isArray(pair) ? L(pair[0], pair[1]) : pair);

// Peran yang punya kolom PIN di PDF (nama kolom: pin_<peran>)
const ROLES = [
  { id: 'koordinator', label: ['Koordinator', 'Coordinator'], fileId: 'Koordinator', fileEn: 'Coordinator' },
  { id: 'musik', label: ['Musik & Choir', 'Music & Choir'], fileId: 'Musik', fileEn: 'Music' },
  { id: 'gt', label: ['Tim GT', 'GT Team'], fileId: 'GT', fileEn: 'GT' },
  { id: 'corner', label: ['FTT Corner & Piket', 'FTT Corner & Duty Roster'], fileId: 'FTT-Corner', fileEn: 'FTT-Corner' },
  { id: 'kamera', label: ['Kamera & Dokumentasi', 'Camera & Documentation'], fileId: 'Kamera', fileEn: 'Camera' },
  { id: 'kesaksian', label: ['Tim Kesaksian', 'Testimony Team'], fileId: 'Kesaksian', fileEn: 'Testimony' },
  { id: 'bus', label: ['PIC Bus Rombongan', 'Group Bus PIC'], fileId: 'PIC-Bus', fileEn: 'Bus-PIC' }
];
const pdfUrl = (lang, role) =>
  role === 'all'
    ? lang === 'id' ? '/panduan/tim.pdf' : '/panduan/team-guide-en.pdf'
    : lang === 'id'
      ? `/berkas/id/Panduan-Tim-SPPN2026-${ROLES.find((r) => r.id === role).fileId}.pdf`
      : `/berkas/en/SPPN2026-Team-Guide-${ROLES.find((r) => r.id === role).fileEn}.pdf`;
const pdfName = (lang, role, withPin) => {
  const base =
    role === 'all'
      ? lang === 'id' ? 'Panduan-Tim-SPPN2026-Lengkap' : 'SPPN2026-Team-Guide-Full'
      : pdfUrl(lang, role).split('/').pop().replace(/\.pdf$/, '');
  return `${base}${withPin ? (lang === 'id' ? '-RAHASIA-berisi-PIN' : '-CONFIDENTIAL-contains-PIN') : ''}.pdf`;
};

const KIND = {
  info: ['Pengumuman', 'Announcement', 'bg-sky-500/15 text-sky-700 dark:text-sky-300'],
  pribadi: ['Pesan pribadi', 'Private note', 'bg-violet-500/15 text-violet-700 dark:text-violet-300'],
  pengingat: ['Pengingat', 'Reminder', 'bg-amber-500/15 text-amber-700 dark:text-amber-300'],
  harian: ['Hari acara', 'Event day', 'bg-orange-500/15 text-orange-700 dark:text-orange-300'],
  pin: ['Akses & PIN', 'Access & PIN', 'bg-rose-500/15 text-rose-700 dark:text-rose-300'],
  terima: ['Terima kasih', 'Thank-you', 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300']
};

const slug = (s) =>
  String(s)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
const pad = (n) => String(n).padStart(2, '0');

function saveBlob(name, data, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Ganti nama pengirim & PIN pada teks
function fillText(text, msg, sender, pins) {
  let t = text;
  if (sender) t = t.replace(/\[nama Anda\]|\[your name\]/g, sender);
  if (msg.role && pins[msg.role]) t = t.replace(/\{PIN\}/g, pins[msg.role]);
  return t;
}
const needsPin = (text) => /\{PIN\}/.test(text);

// Pratinjau gaya WhatsApp: *tebal*, _miring_, [isian] & {PIN} disorot
function WaPreview({ text }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n\s][^_\n]*_|\[[^\]\n]+\]|\{PIN\})/g);
  return (
    <div className="whitespace-pre-wrap break-words text-[14px] leading-relaxed text-slate-800 dark:text-slate-100">
      {parts.map((p, i) => {
        if (!p) return null;
        if (/^\*[^*\n]+\*$/.test(p)) return <strong key={i}>{p.slice(1, -1)}</strong>;
        if (/^_[^_\n]+_$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
        if (/^\[[^\]\n]+\]$/.test(p) || p === '{PIN}')
          return (
            <mark key={i} className="rounded bg-amber-300/50 px-0.5 text-inherit dark:bg-amber-400/30">
              {p}
            </mark>
          );
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </div>
  );
}

function MessageCard({ msg, langs, sender, pins, toast }) {
  const [open, setOpen] = useState(false);
  const versions = langs.filter((l) => msg[l === 'id' ? 'idText' : 'enText']);
  const [active, setActive] = useState(versions[0]);
  const cur = versions.includes(active) ? active : versions[0];
  if (!cur) return null;
  const raw = msg[cur === 'id' ? 'idText' : 'enText'];
  const text = fillText(raw, msg, sender, pins);
  const pinMissing = needsPin(text);
  const kind = KIND[msg.kind] || KIND.info;
  const long = text.split('\n').length > 9 || text.length > 520;
  const fileName = `SPPN2026-${slug(pick(msg.title))}-${cur.toUpperCase()}${msg.role && !pinMissing ? (cur === 'id' ? '-RAHASIA' : '-CONFIDENTIAL') : ''}.txt`;

  const doCopy = async () => {
    const ok = await copyToClipboard(text);
    toast(ok ? L('Pesan disalin — tempel di WhatsApp.', 'Message copied — paste it in WhatsApp.') : L('Gagal menyalin.', 'Could not copy.'));
  };
  const doWa = () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');

  return (
    <Inset className="p-4" data-msg={msg.id}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">{pick(msg.title)}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Pill className={kind[2]}>{L(kind[0], kind[1])}</Pill>
            <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">
              {msg.aud === 'grup' ? <Users className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}
              {msg.aud === 'grup' ? L('Grup', 'Group') : L('Pribadi', 'Private')}
            </Pill>
            {msg.when && <Pill className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">🗓️ {pick(msg.when)}</Pill>}
          </div>
        </div>
        {versions.length > 1 && (
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/70 p-0.5 dark:border-white/10 dark:bg-white/5" role="group" aria-label={L('Bahasa pesan', 'Message language')}>
            {versions.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setActive(l)}
                className={cx('min-h-8 rounded-lg px-2.5 text-xs font-extrabold', cur === l ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500')}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>
      {msg.note && <div className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">ℹ️ {pick(msg.note)}</div>}
      <div className="relative mt-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-3.5 dark:border-emerald-400/15 dark:bg-emerald-950/20">
        <div className={cx(!open && long && 'max-h-52 overflow-hidden')}>
          <WaPreview text={text} />
        </div>
        {!open && long && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 rounded-b-2xl bg-gradient-to-t from-emerald-50 to-transparent dark:from-slate-900" />}
      </div>
      {long && (
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-300">
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {open ? L('Ringkas', 'Show less') : L('Tampilkan semua', 'Show all')}
        </button>
      )}
      {pinMissing && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-300">
          <Lock className="h-3.5 w-3.5" /> {L('Isi PIN tim ini lewat "Atur nama & PIN" di atas.', 'Enter this team’s PIN via "Set name & PINs" above.')}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn size="sm" icon={Copy} onClick={doCopy} disabled={pinMissing}>
          {L('Salin', 'Copy')}
        </Btn>
        <Btn size="sm" variant="success" icon={Send} onClick={doWa} disabled={pinMissing}>
          WhatsApp
        </Btn>
        <Btn size="sm" variant="ghost" icon={FileDown} onClick={() => saveBlob(fileName, text, 'text/plain;charset=utf-8')} disabled={pinMissing}>
          .txt
        </Btn>
      </div>
    </Inset>
  );
}

// --- ZIP teks pesan (per lapisan / semua), dibuat di peramban
async function zipMessages({ layers, langs, sender, pins }) {
  const { zipSync, strToU8 } = await import('fflate');
  const files = {};
  let hasPin = false;
  let count = 0;
  for (const lg of langs) {
    const key = lg === 'id' ? 'idText' : 'enText';
    layers.forEach((layer) => {
      const li = REDAKSI_LAYERS.findIndex((l) => l.id === layer.id) + 1;
      const folder = `${lg.toUpperCase()}/${li}-${slug(lg === 'id' ? layer.label[0] : layer.label[1])}`;
      const list = REDAKSI.filter((m) => m.layer === layer.id && m[key]);
      const all = [];
      list.forEach((m, i) => {
        const title = lg === 'id' ? m.title[0] : m.title[1];
        const group = layer.groups.find((g) => g[0] === m.group);
        let text = fillText(m[key], m, sender, pins);
        if (m.role && !needsPin(text)) hasPin = true;
        const name = `${pad(i + 1)}-${slug(lg === 'id' ? group[1] : group[2])}-${slug(title)}.txt`;
        files[`${folder}/${name}`] = strToU8(text);
        all.push(`==== ${title} ====\n${text}`);
        count++;
      });
      if (all.length) files[`${folder}/00-${lg === 'id' ? 'SEMUA' : 'ALL'}.txt`] = strToU8(all.join('\n\n\n'));
    });
  }
  const zipped = zipSync(files, { level: 6 });
  return { zipped, hasPin, count };
}

// --- Isi PIN ke PDF (pdf-lib, di peramban)
async function fillPdf(url, pins) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const entries = Object.entries(pins).filter(([, v]) => v);
  if (!entries.length) return { bytes: new Uint8Array(buf), filled: 0 };
  const { PDFDocument, StandardFonts, PDFName, PDFBool, PDFDict } = await import('pdf-lib');
  const doc = await PDFDocument.load(buf);
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  let filled = 0;
  for (const field of form.getFields()) {
    const role = field.getName().replace(/^pin_/, '');
    if (pins[role] && typeof field.setText === 'function') {
      field.setText(pins[role]);
      // gaya kotak PIN: navy, 15 pt, tebal (DA asli ditulis ber-escape sehingga tidak terbaca pdf-lib)
      field.acroField.setDefaultAppearance(`/${font.name} 15 Tf 0.07 0.14 0.36 rg`);
      field.updateAppearances(font);
      filled++;
    }
  }
  // tampilan sudah dibuat: font didaftarkan di /DR & penampil tidak perlu membuat ulang
  const dr = form.acroForm.dict.lookup(PDFName.of('DR'), PDFDict);
  dr?.lookup(PDFName.of('Font'), PDFDict)?.set(PDFName.of(font.name), font.ref);
  form.acroForm.dict.set(PDFName.of('NeedAppearances'), PDFBool.False);
  return { bytes: await doc.save({ updateFieldAppearances: false }), filled };
}

function PinPanel({ pins, setPins, sender, setSender }) {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const count = Object.values(pins).filter(Boolean).length;
  return (
    <Glass className="p-4 sm:p-5" data-pin-panel>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardHeader
          icon={ShieldCheck}
          gradient="from-rose-500 to-fuchsia-600"
          title={L('Pengirim & PIN tim', 'Sender & Team PINs')}
          subtitle={
            <span className="flex flex-wrap items-center gap-1.5">
              <Pill className={count ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'}>
                <KeyRound className="h-3.5 w-3.5" /> {count}/{ROLES.length} PIN
              </Pill>
              <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">
                <UserRound className="h-3.5 w-3.5" /> {sender || L('nama pengirim belum diisi', 'no sender name yet')}
              </Pill>
            </span>
          }
        />
        <Btn size="sm" variant={open ? 'ghost' : 'soft'} className="self-start sm:self-center" icon={open ? ChevronUp : KeyRound} onClick={() => setOpen((v) => !v)} data-pin-toggle>
          {open ? L('Tutup', 'Close') : L('Atur nama & PIN', 'Set name & PINs')}
        </Btn>
      </div>
      {open && (
        <>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            {L(
              'PIN hanya disimpan di memori tab ini — tidak disimpan, tidak dikirim ke server, dan hilang saat halaman ditutup/dimuat ulang. Berkas berisi PIN diberi akhiran -RAHASIA; kirim hanya secara pribadi.',
              'PINs are kept only in this tab’s memory — never saved or sent to the server, and cleared when the page is closed or reloaded. Files with PINs get a -CONFIDENTIAL suffix; send them privately only.'
            )}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={L('Nama pengirim', 'Sender name')} hint={L('Mengganti [nama Anda] / [your name].', 'Replaces [nama Anda] / [your name].')} className="sm:col-span-2 lg:col-span-1">
              <TextInput
                value={sender}
                maxLength={60}
                placeholder={L('mis. Sdra. Michael', 'e.g. Bro. Michael')}
                onChange={(e) => {
                  setSender(e.target.value);
                  writeLocal(LS_SENDER, e.target.value);
                }}
              />
            </Field>
            {ROLES.map((r) => (
              <Field key={r.id} label={`PIN ${pick(r.label)}`}>
                <TextInput
                  type={show ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={32}
                  value={pins[r.id] || ''}
                  data-pin={r.id}
                  placeholder="••••"
                  onChange={(e) => setPins((p) => ({ ...p, [r.id]: e.target.value.replace(/[^A-Za-z0-9]/g, '') }))}
                />
              </Field>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Btn size="sm" variant="ghost" icon={show ? EyeOff : Eye} onClick={() => setShow((v) => !v)}>
              {show ? L('Sembunyikan PIN', 'Hide PINs') : L('Tampilkan PIN', 'Show PINs')}
            </Btn>
            {count > 0 && (
              <Btn size="sm" variant="ghost" icon={Lock} onClick={() => setPins({})}>
                {L('Hapus semua PIN dari memori', 'Clear all PINs from memory')}
              </Btn>
            )}
          </div>
        </>
      )}
    </Glass>
  );
}

function MessagesTab({ sender, pins, toast }) {
  const [layerId, setLayerId] = useState(REDAKSI_LAYERS[0].id);
  const [langMode, setLangMode] = useState('both');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState('');
  const langs = langMode === 'both' ? ['id', 'en'] : [langMode];
  const query = q.trim().toLowerCase();

  const visible = useMemo(
    () =>
      REDAKSI.filter((m) => langs.some((l) => m[l === 'id' ? 'idText' : 'enText'])).filter(
        (m) => !query || [m.title[0], m.title[1], m.idText, m.enText].some((s) => s && s.toLowerCase().includes(query))
      ),
    [langMode, query] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const layers = query ? REDAKSI_LAYERS.filter((l) => visible.some((m) => m.layer === l.id)) : REDAKSI_LAYERS.filter((l) => l.id === layerId);

  const downloadZip = async (scope) => {
    setBusy(scope);
    try {
      const target = scope === 'all' ? REDAKSI_LAYERS : REDAKSI_LAYERS.filter((l) => l.id === scope);
      const { zipped, hasPin, count } = await zipMessages({ layers: target, langs, sender, pins });
      const tag = scope === 'all' ? L('Semua-Lapisan', 'All-Layers') : slug(pick(target[0].label));
      saveBlob(`SPPN2026-${L('Redaksi', 'Messages')}-${tag}-${langs.map((l) => l.toUpperCase()).join('-')}${hasPin ? L('-RAHASIA-berisi-PIN', '-CONFIDENTIAL-contains-PIN') : ''}.zip`, zipped, 'application/zip');
      toast(L(`${count} pesan diunduh dalam ZIP.`, `${count} messages downloaded as ZIP.`));
    } catch {
      toast(L('Gagal membuat ZIP.', 'Could not create the ZIP.'));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-5">
      <Glass className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Cari pesan (mis. konsumsi, H-1, PIN)...', 'Search messages (e.g. catering, D-1, PIN)...')} className="pl-10" />
          </div>
          <Segmented
            value={langMode}
            onChange={setLangMode}
            options={[
              { id: 'both', label: 'ID + EN' },
              { id: 'id', label: 'Indonesia' },
              { id: 'en', label: 'English' }
            ]}
          />
          <Btn variant="sky" icon={busy === 'all' ? Loader2 : FileArchive} disabled={!!busy} onClick={() => downloadZip('all')}>
            {L('ZIP semua pesan', 'ZIP all messages')}
          </Btn>
        </div>
        {!query && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
            {REDAKSI_LAYERS.map((l, i) => {
              const Icon = LAYER_ICONS[l.icon] || Users;
              const n = visible.filter((m) => m.layer === l.id).length;
              const active = l.id === layerId;
              return (
                <button
                  key={l.id}
                  type="button"
                  data-layer={l.id}
                  onClick={() => setLayerId(l.id)}
                  className={cx(
                    'flex min-h-[64px] items-center gap-2.5 rounded-2xl border p-2.5 text-left transition',
                    active ? 'border-transparent bg-slate-900 text-white shadow-lg dark:bg-white dark:text-slate-900' : 'border-slate-200/80 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                  )}
                >
                  <span className={cx('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white', l.gradient)}>
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wide opacity-60">
                      {L('Lapisan', 'Layer')} {i + 1}
                    </span>
                    <span className="block text-[13px] font-extrabold leading-tight">{pick(l.label)}</span>
                    <span className="block text-[11px] font-semibold opacity-60">
                      {n} {L('pesan', 'messages')}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Glass>

      {layers.length === 0 && (
        <Glass className="p-6">
          <EmptyState>{L('Tidak ada pesan yang cocok.', 'No matching messages.')}</EmptyState>
        </Glass>
      )}

      {layers.map((layer) => {
        const Icon = LAYER_ICONS[layer.icon] || Users;
        const inLayer = visible.filter((m) => m.layer === layer.id);
        return (
          <Glass key={layer.id} className="p-5" data-layer-panel={layer.id}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <CardHeader icon={Icon} gradient={layer.gradient} title={`${REDAKSI_LAYERS.indexOf(layer) + 1}. ${pick(layer.label)}`} subtitle={`${pick(layer.desc)} • ${inLayer.length} ${L('pesan', 'messages')}`} />
              <Btn size="sm" variant="ghost" className="self-start" icon={busy === layer.id ? Loader2 : FileArchive} disabled={!!busy} onClick={() => downloadZip(layer.id)}>
                {L('ZIP lapisan ini', 'ZIP this layer')}
              </Btn>
            </div>
            <div className="mt-5 space-y-6">
              {layer.groups.map(([gid, gIdLabel, gEnLabel]) => {
                const list = inLayer.filter((m) => m.group === gid);
                if (!list.length) return null;
                return (
                  <section key={gid}>
                    <h3 className="mb-2.5 flex items-center gap-2 text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {L(gIdLabel, gEnLabel)} <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px]">{list.length}</span>
                    </h3>
                    <div className="grid gap-3 xl:grid-cols-2">
                      {list.map((m) => (
                        <MessageCard key={`${m.id}-${langMode}`} msg={m} langs={langs} sender={sender} pins={pins} toast={toast} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </Glass>
        );
      })}
    </div>
  );
}

function FileRow({ icon: Icon, title, sub, children, ...rest }) {
  return (
    <Inset className="flex flex-col gap-3 p-3.5" {...rest}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-300">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold leading-snug">{title}</div>
          {sub && <div className="break-all text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </Inset>
  );
}

function LinkBtn({ href, icon = FileDown, children, download, variant = 'ghost' }) {
  const v = {
    ghost: 'border border-slate-200/80 bg-white/60 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10',
    soft: 'bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/15 dark:text-indigo-300'
  }[variant];
  const Icon = icon;
  return (
    <a href={href} download={download} target={download ? undefined : '_blank'} rel="noopener noreferrer" className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-bold transition', v)}>
      <Icon className="h-4 w-4" /> {children}
    </a>
  );
}

function FilesTab({ pins, sender, toast }) {
  const [busy, setBusy] = useState('');
  const pinCount = Object.values(pins).filter(Boolean).length;

  const downloadFilled = async (lang, role) => {
    const key = `${lang}-${role}`;
    setBusy(key);
    try {
      const use = role === 'all' ? pins : { [role]: pins[role] };
      const { bytes, filled } = await fillPdf(pdfUrl(lang, role), use);
      saveBlob(pdfName(lang, role, filled > 0), bytes, 'application/pdf');
      toast(filled ? L(`PDF diunduh dengan ${filled} PIN terisi.`, `PDF downloaded with ${filled} PIN(s) filled.`) : L('PDF diunduh tanpa PIN.', 'PDF downloaded without PINs.'));
    } catch {
      toast(L('Gagal menyiapkan PDF. Periksa koneksi.', 'Could not prepare the PDF. Check your connection.'));
    } finally {
      setBusy('');
    }
  };

  const downloadPack = async (lang) => {
    const key = `pack-${lang}`;
    setBusy(key);
    try {
      const { zipSync } = await import('fflate');
      const files = {};
      let anyPin = false;
      for (const r of ROLES) {
        const { bytes, filled } = await fillPdf(pdfUrl(lang, r.id), { [r.id]: pins[r.id] });
        if (filled) anyPin = true;
        files[pdfName(lang, r.id, filled > 0)] = bytes;
      }
      const full = await fillPdf(pdfUrl(lang, 'all'), pins);
      if (full.filled) anyPin = true;
      files[pdfName(lang, 'all', full.filled > 0)] = full.bytes;
      const zipped = zipSync(files, { level: 0 });
      const base = lang === 'id' ? 'Panduan-Tim-SPPN2026-semua-divisi' : 'SPPN2026-Team-Guides-all-teams';
      saveBlob(`${base}${anyPin ? (lang === 'id' ? '-RAHASIA-berisi-PIN' : '-CONFIDENTIAL-contains-PIN') : ''}.zip`, zipped, 'application/zip');
      toast(L('Paket PDF tim diunduh.', 'Team PDF pack downloaded.'));
    } catch {
      toast(L('Gagal membuat paket PDF. Periksa koneksi.', 'Could not create the PDF pack. Check your connection.'));
    } finally {
      setBusy('');
    }
  };

  const msgZip = async (lang) => {
    setBusy(`txt-${lang}`);
    try {
      const { zipped, hasPin, count } = await zipMessages({ layers: REDAKSI_LAYERS, langs: [lang], sender, pins });
      saveBlob(`SPPN2026-${lang === 'id' ? 'Redaksi-Pesan-ID' : 'Messages-EN'}${hasPin ? (lang === 'id' ? '-RAHASIA-berisi-PIN' : '-CONFIDENTIAL-contains-PIN') : ''}.zip`, zipped, 'application/zip');
      toast(L(`${count} pesan diunduh.`, `${count} messages downloaded.`));
    } catch {
      toast(L('Gagal membuat ZIP.', 'Could not create the ZIP.'));
    } finally {
      setBusy('');
    }
  };

  const copyLink = async (url) => {
    const ok = await copyToClipboard(url);
    toast(ok ? L('Tautan disalin.', 'Link copied.') : L('Gagal menyalin.', 'Could not copy.'));
  };

  const langCol = (lang) => (
    <Glass className="p-5" data-files={lang}>
      <CardHeader
        icon={FileText}
        gradient={lang === 'id' ? 'from-rose-500 to-red-600' : 'from-sky-500 to-blue-600'}
        title={lang === 'id' ? 'Panduan Tim (PDF) — Bahasa Indonesia' : 'Team Guide (PDF) — English'}
        subtitle={L('Tanpa PIN = aman dibagikan. "Isi PIN" = berkas RAHASIA, kirim pribadi.', 'Without PIN = safe to share. "Fill PIN" = CONFIDENTIAL file, send privately.')}
        right={
          <Btn size="sm" variant="primary" icon={busy === `pack-${lang}` ? Loader2 : FileArchive} disabled={!!busy} onClick={() => downloadPack(lang)}>
            {L('Paket ZIP', 'ZIP pack')}
          </Btn>
        }
      />
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        {[{ id: 'all', label: ['Lengkap (semua divisi)', 'Full (all teams)'] }, ...ROLES].map((r) => {
          const hasPin = r.id === 'all' ? pinCount > 0 : !!pins[r.id];
          return (
            <FileRow key={r.id} data-row={`${lang}-${r.id}`} icon={r.id === 'all' ? BookOpen : FileText} title={pick(r.label)} sub={pdfName(lang, r.id, false)}>
              <LinkBtn href={pdfUrl(lang, r.id)} download={pdfName(lang, r.id, false)}>
                {L('Tanpa PIN', 'No PIN')}
              </LinkBtn>
              <Btn size="sm" variant={hasPin ? 'danger' : 'ghost'} icon={busy === `${lang}-${r.id}` ? Loader2 : Lock} disabled={!hasPin || !!busy} onClick={() => downloadFilled(lang, r.id)}>
                {L('Isi PIN & unduh', 'Fill PIN & download')}
              </Btn>
            </FileRow>
          );
        })}
      </div>
    </Glass>
  );

  return (
    <div className="space-y-5">
      <Glass className="p-5">
        <CardHeader icon={Globe} gradient="from-indigo-500 to-violet-600" title={L('Panduan Web', 'Web guides')} subtitle={L('Aman dibagikan ke semua grup.', 'Safe to share with every group.')} />
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {[
            [['Panduan (Indonesia)', 'Guide (Indonesian)'], `${SITE}/panduan`],
            [['Panduan (English)', 'Guide (English)'], `${SITE}/panduan/en`],
            [['Aplikasi peserta (Indonesia)', 'Participant app (Indonesian)'], SITE],
            [['Aplikasi peserta (English)', 'Participant app (English)'], `${SITE}/?lang=en`],
            [['Masuk tim (Indonesia)', 'Team sign-in (Indonesian)'], `${SITE}/#/tim`],
            [['Masuk tim (English)', 'Team sign-in (English)'], `${SITE}/?lang=en#/tim`]
          ].map(([label, url]) => (
            <FileRow key={url} icon={Globe} title={pick(label)} sub={url.replace('https://', '')}>
              <LinkBtn href={url} icon={ExternalLink}>
                {L('Buka', 'Open')}
              </LinkBtn>
              <Btn size="sm" variant="ghost" icon={Copy} onClick={() => copyLink(url)}>
                {L('Salin', 'Copy')}
              </Btn>
            </FileRow>
          ))}
        </div>
      </Glass>

      <div className="grid gap-5 xl:grid-cols-2">
        {langCol('id')}
        {langCol('en')}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Glass className="p-5">
          <CardHeader icon={MessageSquareText} gradient="from-emerald-500 to-teal-600" title={L('Teks semua pesan WhatsApp', 'All WhatsApp message texts')} subtitle={L('ZIP berisi folder per lapisan, satu .txt per pesan + 00-SEMUA.txt.', 'ZIP with a folder per layer, one .txt per message + 00-ALL.txt.')} />
          <div className="mt-4 space-y-2.5">
            <FileRow icon={FileArchive} title="Bahasa Indonesia" sub={`${REDAKSI.filter((m) => m.idText).length} ${L('pesan', 'messages')}`}>
              <Btn size="sm" icon={busy === 'txt-id' ? Loader2 : FileArchive} disabled={!!busy} onClick={() => msgZip('id')}>
                {L('Unduh ZIP', 'Download ZIP')}
              </Btn>
            </FileRow>
            <FileRow icon={FileArchive} title="English" sub={`${REDAKSI.filter((m) => m.enText).length} ${L('pesan', 'messages')}`}>
              <Btn size="sm" icon={busy === 'txt-en' ? Loader2 : FileArchive} disabled={!!busy} onClick={() => msgZip('en')}>
                {L('Unduh ZIP', 'Download ZIP')}
              </Btn>
            </FileRow>
          </div>
        </Glass>
        <Glass className="p-5">
          <CardHeader icon={Presentation} gradient="from-amber-400 to-orange-600" title={L('Presentasi aplikasi', 'App presentation')} subtitle={L('PowerPoint 17 slide (Bahasa Indonesia), tanpa PIN.', 'PowerPoint, 17 slides (Indonesian), no PINs.')} />
          <div className="mt-4">
            <FileRow icon={Presentation} title="SPPN2026-Command-Center.pptx" sub="PowerPoint • ± 3 MB">
              <LinkBtn href="/berkas/SPPN2026-Command-Center.pptx" download="SPPN2026-Command-Center.pptx" variant="soft">
                {L('Unduh PPT', 'Download PPT')}
              </LinkBtn>
            </FileRow>
          </div>
        </Glass>
      </div>
    </div>
  );
}

export default function RedaksiView() {
  useLang();
  const { store, toast } = useApp();
  const [tab, setTab] = useState('pesan');
  const [pins, setPins] = useState({});
  const [sender, setSender] = useState(() => readLocal(LS_SENDER, ''));
  if (store.session?.roleId !== 'koordinator') {
    return (
      <Glass className="p-6">
        <EmptyState>{L('Menu ini hanya untuk Koordinator.', 'This menu is for the Coordinator only.')}</EmptyState>
      </Glass>
    );
  }
  return (
    <div className="space-y-5">
      <PageHeader
        icon={MessageSquareText}
        gradient="from-fuchsia-500 via-pink-500 to-rose-500"
        title={L('Pesan & Berkas', 'Messages & Files')}
        subtitle={L(
          `${REDAKSI.length} redaksi WhatsApp dalam ${REDAKSI_LAYERS.length} lapisan tim, plus semua berkas panduan — khusus Koordinator.`,
          `${REDAKSI.length} WhatsApp drafts across ${REDAKSI_LAYERS.length} team layers, plus every guide file — Coordinator only.`
        )}
      />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: 'pesan', label: L('Redaksi Pesan', 'Message drafts'), icon: MessageSquareText },
          { id: 'berkas', label: L('Berkas & Unduhan', 'Files & downloads'), icon: FolderDown }
        ]}
      />
      <PinPanel pins={pins} setPins={setPins} sender={sender} setSender={setSender} />
      {tab === 'pesan' ? <MessagesTab sender={sender} pins={pins} toast={toast} /> : <FilesTab pins={pins} sender={sender} toast={toast} />}
    </div>
  );
}

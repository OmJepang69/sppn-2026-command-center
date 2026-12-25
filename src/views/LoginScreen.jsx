import React, { useState } from 'react';
import { Sparkles, Lock, UserCheck, Wifi, HardDrive, Loader2, AlertTriangle, ArrowRight, Users, LifeBuoy, HeartHandshake, ChevronRight } from 'lucide-react';
import { ROLE_ICONS } from '../components/icons.js';
import { Glass, GradIcon, Btn, TextInput, Field, Pill } from '../components/ui.jsx';
import { TEAM_ROLES } from '../data/defaults.js';
import { cx, readLocal, writeLocal } from '../lib/utils.js';
import { BusGroupChoice, BUS_QUESTION, BUS_QUESTION_EN } from '../components/BusFinder.jsx';
import { L, tr } from '../lib/i18n.js';
import { normWa, isValidWa } from '../../shared/permissions.js';
import LangToggle from '../components/LangToggle.jsx';

export const LS_ENTRY = 'sppn_v3_entry';
const TEAM_ONLY = TEAM_ROLES.filter((r) => r.id !== 'peserta');

// Panel awal: #/tim → tim; #/ftti (QR Kartu Minat) → masuk singkat Kartu Minat; #/peserta, #/p → peserta;
// selain itu ikuti pilihan terakhir di perangkat ini (bawaan: peserta, agar peserta umum tidak melihat daftar tim/panitia).
function initialPanel() {
  const h = window.location.hash || '';
  if (/^#\/?tim\b/.test(h)) return 'team';
  if (/^#\/?ftti\/?$/.test(h)) return 'minat';
  if (/^#\/?(peserta|p|ftti)\b/.test(h)) return 'peserta';
  return readLocal(LS_ENTRY, 'peserta') === 'team' ? 'team' : 'peserta';
}

export default function LoginScreen(props) {
  const [panel, setPanel] = useState(initialPanel);
  const switchTo = (p) => {
    // keluar dari alur QR Kartu Minat → setelah masuk tampil beranda aplikasi, bukan formulir
    if (/^#\/?ftti/.test(window.location.hash || '')) window.location.hash = '#/home';
    setPanel(p);
    writeLocal(LS_ENTRY, p);
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <div className="fixed right-3 top-3 z-50 sm:right-5 sm:top-5">
        <LangToggle />
      </div>
      {panel === 'team' ? (
        <TeamLogin {...props} onPeserta={() => switchTo('peserta')} />
      ) : panel === 'minat' ? (
        <MinatEntry {...props} onFull={() => switchTo('peserta')} />
      ) : (
        <PesertaLogin {...props} onTeam={() => switchTo('team')} />
      )}
    </>
  );
}

function ModePill({ store }) {
  return (
    <Pill className="bg-black/20 text-white">
      {store.mode === 'detecting' ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> {L('Memeriksa server...', 'Checking server...')}
        </>
      ) : store.mode === 'secure' ? (
        <>
          <Wifi className="h-3.5 w-3.5" /> {L('Tersambung', 'Connected')}
        </>
      ) : (
        <>
          <HardDrive className="h-3.5 w-3.5" /> {L('Mode Lokal Perangkat', 'Device Local Mode')}
        </>
      )}
    </Pill>
  );
}

// ---------------- Masuk singkat dari QR Kartu Minat: hanya nama + WA, tanpa pilihan bus ----------------
// Identitas sama dengan login peserta biasa (nama + WA) → satu orang tetap satu data & satu kartu,
// dan bila nanti masuk ke aplikasi lengkap dengan nama & nomor yang sama, datanya tersambung.
function MinatEntry({ store, event, personal, update, onFull }) {
  const [name, setName] = useState(personal?.profile?.name || '');
  const [wa, setWa] = useState(personal?.profile?.wa ? `0${String(personal.profile.wa).slice(2)}` : '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const mode = store.roleModes.peserta || (store.mode === 'detecting' ? 'pin' : 'locked');
  const needsPin = mode === 'pin';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(L('Tulis nama lengkap Anda (minimal 2 huruf).', 'Write your full name (at least 2 letters).'));
    if (!isValidWa(normWa(wa))) return setError(L('Tulis nomor WhatsApp yang aktif (contoh 0812 3456 7890).', 'Enter an active WhatsApp number (e.g. 0812 3456 7890).'));
    setBusy(true);
    const res = await store.login({ roleId: 'peserta', name, pin, wa });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setPin('');
    writeLocal(LS_ENTRY, 'peserta');
    const other = personal?.profile?.wa && personal.profile.wa !== normWa(wa);
    // HP dipakai bergantian: nama sapaan & pilihan bus orang sebelumnya tidak dibawa
    if (other) update?.('busGroup', '');
    if (other || !personal?.profile?.name) update?.('profile.name', name.trim().slice(0, 60));
    update?.('profile.wa', normWa(wa));
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 pt-16 sm:p-6 sm:pt-20">
      <Glass className="w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-br from-[#13235B] via-[#1d3380] to-[#E8692E] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <HeartHandshake className="h-3.5 w-3.5" /> {L('KARTU MINAT FTTI', 'FTTI INTEREST CARD')}
            </Pill>
            <ModePill store={store} />
          </div>
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{L('Kartu Minat Persembahan Diri', 'Consecration Interest Card')}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-white/90">
            {L('Isi nama & nomor WhatsApp, lalu Anda langsung masuk ke formulir Kartu Minat dan e-card.', 'Enter your name & WhatsApp number, then go straight to the Interest Card form and e-card.')}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7" data-testid="minat-entry">
          <Field label={L('Nama Lengkap', 'Full Name')}>
            <TextInput value={name} maxLength={60} autoComplete="name" onChange={(e) => { setName(e.target.value); setError(''); }} placeholder={L('mis. Yohanes Wijaya', 'e.g. Yohanes Wijaya')} minLength={2} />
          </Field>
          <Field label={L('Nomor WhatsApp', 'WhatsApp Number')}>
            <TextInput type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={wa} onChange={(e) => { setWa(e.target.value); setError(''); }} placeholder="0812 3456 7890" />
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {L('Nama + nomor ini adalah akun Kartu Minat Anda: satu nomor WA, satu kartu. Masuk lagi kapan saja (juga dari HP lain) dengan nama & nomor yang sama untuk melihat dan memperbarui data Anda. Tulis nama tanpa sapaan (Sdra/Sdri) dan dengan cara yang sama setiap kali. Nomor tidak ditampilkan ke peserta lain.', 'This name + number is your Interest Card account: one WhatsApp number, one card. Sign in again anytime (also from another phone) with the same name & number to view and update your data. Write your name without a title (Sdra/Sdri) and the same way every time. Your number is never shown to other participants.')}
            </p>
          </Field>
          {needsPin && (
            <Field label={L('Kode Masuk Peserta', 'Participant Access Code')}>
              <TextInput type="password" autoComplete="current-password" value={pin} onChange={(e) => { setPin(e.target.value); setError(''); }} placeholder={L('Kode dari panitia', 'Code from the committee')} />
            </Field>
          )}
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-[15px] font-bold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
            </div>
          )}
          {mode === 'locked' && store.mode !== 'detecting' && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {L('Akses peserta belum dibuka panitia. Coba beberapa saat lagi.', 'The committee has not opened participant access yet. Please try again later.')}
            </div>
          )}
          <Btn type="submit" size="lg" variant="warning" className="w-full" icon={busy ? Loader2 : ArrowRight} disabled={busy || store.mode === 'detecting' || mode === 'locked'}>
            {busy ? L('Memeriksa...', 'Checking...') : L('Mulai Isi Kartu Minat', 'Start the Interest Card')}
          </Btn>
        </form>
        <div className="border-t border-slate-200/70 px-5 py-3 text-center dark:border-white/10">
          <button type="button" onClick={onFull} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-400">
            {L('Peserta SPPN? Masuk ke aplikasi lengkap', 'SPPN participant? Sign in to the full app')} <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </Glass>
    </div>
  );
}

// ---------------- Panel khusus PESERTA (tanpa daftar peran tim/panitia) ----------------
function PesertaLogin({ store, event, theme, personal, update, onTeam }) {
  const [fromQr] = useState(() => /^#\/?ftti/.test(window.location.hash || ''));
  const [name, setName] = useState(personal?.profile?.name || '');
  const [wa, setWa] = useState(personal?.profile?.wa ? `0${String(personal.profile.wa).slice(2)}` : '');
  const [bus, setBus] = useState(personal?.busGroup || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const mode = store.roleModes.peserta || (store.mode === 'detecting' ? 'pin' : 'locked');
  const needsPin = mode === 'pin';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(L('Tulis nama lengkap Anda (minimal 2 huruf).', 'Write your full name (at least 2 letters).'));
    if (!isValidWa(normWa(wa))) return setError(L('Tulis nomor WhatsApp yang aktif (contoh 0812 3456 7890).', 'Enter an active WhatsApp number (e.g. 0812 3456 7890).'));
    if (!bus) return setError(L('Pilih apakah Anda ikut bus rombongan dari Jakarta (berangkat dan/atau pulang).', 'Choose whether you are taking the group bus from Jakarta (departure and/or return).'));
    setBusy(true);
    const res = await store.login({ roleId: 'peserta', name, pin, wa });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setPin('');
    writeLocal(LS_ENTRY, 'peserta');
    update?.('busGroup', bus);
    if (!personal?.profile?.name || personal?.profile?.wa !== normWa(wa)) update?.('profile.name', name.trim().slice(0, 60));
    update?.('profile.wa', normWa(wa));
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 pt-16 sm:p-6 sm:pt-20">
      <Glass className="w-full max-w-xl overflow-hidden">
        <div className="bg-gradient-to-br from-[#13235B] via-[#1d3380] to-[#E8692E] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <Sparkles className="h-3.5 w-3.5" /> {L('PESERTA', 'PARTICIPANT')} {event.appName}
            </Pill>
            <ModePill store={store} />
          </div>
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{tr(event.title)}</h1>
          <p className="mt-1.5 text-base text-white/85">{tr(event.subtitle)}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-white/90">
            {L(
              'Selamat datang! Masuk untuk melihat jadwal peserta, kidung & materi, persiapan, dan formulir Minat FTTI.',
              'Welcome! Sign in to see the participant schedule, hymns & materials, preparation, and the FTTI Interest form.'
            )}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7">
          {fromQr && (
            <div className="rounded-2xl border border-orange-400/40 bg-gradient-to-r from-amber-400/15 to-orange-500/10 px-4 py-3 text-[15px] leading-relaxed text-slate-800 dark:text-amber-100">
              {L(
                <>
                  <b>Formulir Minat FTTI.</b> Isi nama, nomor WhatsApp & pilihan bus, lalu masuk — Anda langsung diarahkan ke formulir dan e-card.
                </>,
                <>
                  <b>FTTI Interest form.</b> Fill in your name, WhatsApp number & bus choice, then sign in — you will go straight to the form and e-card.
                </>
              )}
            </div>
          )}
          <Field label={L('1. Nama Lengkap', '1. Full Name')}>
            <TextInput value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder={L('mis. Yohanes Wijaya', 'e.g. Yohanes Wijaya')} minLength={2} />
          </Field>
          <Field label={L('2. Nomor WhatsApp', '2. WhatsApp Number')}>
            <TextInput type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={wa} onChange={(e) => { setWa(e.target.value); setError(''); }} placeholder="0812 3456 7890" />
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {L('Membedakan Anda dari peserta lain yang namanya sama. Masuk lagi dengan nama & nomor yang sama agar data Anda tetap tersambung. Nomor tidak ditampilkan ke peserta lain.', 'Keeps you apart from other participants with the same name. Sign in again with the same name & number to keep your data connected. Your number is never shown to other participants.')}
            </p>
          </Field>
          <div>
            <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">3. {L(BUS_QUESTION, BUS_QUESTION_EN)}</div>
            <BusGroupChoice value={bus} onChange={(v) => { setBus(v); setError(''); }} />
          </div>
          {needsPin && (
            <Field label={L('4. Kode Masuk Peserta', '4. Participant Access Code')}>
              <TextInput type="password" autoComplete="current-password" value={pin} onChange={(e) => { setPin(e.target.value); setError(''); }} placeholder={L('Kode dari panitia', 'Code from the committee')} />
            </Field>
          )}
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-[15px] font-bold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
            </div>
          )}
          {mode === 'locked' && store.mode !== 'detecting' && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {L('Akses peserta belum dibuka panitia. Coba beberapa saat lagi.', 'The committee has not opened participant access yet. Please try again later.')}
            </div>
          )}
          <Btn type="submit" size="lg" variant="warning" className="w-full" icon={busy ? Loader2 : ArrowRight} disabled={busy || store.mode === 'detecting' || mode === 'locked'}>
            {busy ? L('Memeriksa...', 'Checking...') : L('Masuk sebagai Peserta', 'Sign in as Participant')}
          </Btn>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {L('Pilihan bus dapat diubah kapan saja di menu Persiapan → Bus & Lokasi.', 'You can change your bus choice anytime in Preparation → Bus & Location.')}
          </p>
        </form>
        <div className="flex flex-wrap items-center justify-center gap-x-5 border-t border-slate-200/70 px-5 py-3 text-center dark:border-white/10">
          <button type="button" onClick={onTeam} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-400">
            <Users className="h-4 w-4" /> {L('Tim pelayanan / panitia? Masuk di sini', 'Serving team / committee? Sign in here')}
          </button>
          <a href="/panduan" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline dark:text-slate-400">
            <LifeBuoy className="h-4 w-4" /> {L('Panduan penggunaan', 'User guide')}
          </a>
        </div>
      </Glass>
    </div>
  );
}

// ---------------- Panel TIM PELAYANAN / PANITIA ----------------
function TeamLogin({ store, event, theme, onPeserta }) {
  const [roleId, setRoleId] = useState('koordinator');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const modes = store.roleModes;
  const role = TEAM_ONLY.find((r) => r.id === roleId) || TEAM_ONLY[0];
  const mode = modes[roleId] || (store.mode === 'detecting' ? 'pin' : 'locked');
  const needsPin = mode === 'pin';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await store.login({ roleId, name, pin });
    setBusy(false);
    if (!res.ok) setError(res.error);
    else {
      setPin('');
      writeLocal(LS_ENTRY, 'team');
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 pt-16 sm:p-6 sm:pt-20">
      <Glass className="w-full max-w-4xl overflow-hidden">
        <div className={cx('bg-gradient-to-br p-6 text-white sm:p-8', theme.hero)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <Sparkles className="h-3.5 w-3.5" /> {L(`PORTAL AKSES TIM ${event.appName}`, `${event.appName} TEAM ACCESS PORTAL`)}
            </Pill>
            <ModePill store={store} />
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{tr(event.title)}</h1>
          <p className="mt-1 text-base text-white/85">
            {L('Pilih peran pelayanan Anda agar hak akses edit & pantauan real-time tertata rapi.', 'Choose your serving role so edit access & real-time monitoring stay organised.')}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-8">
          <div>
            <div className="mb-2.5 text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">{L('1. Pilih Peran', '1. Choose Role')}</div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM_ONLY.map((r) => {
                const active = r.id === roleId;
                const m = modes[r.id];
                const Icon = ROLE_ICONS[r.icon] || ROLE_ICONS.UserRound;
                return (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => {
                      setRoleId(r.id);
                      setError('');
                      setPin('');
                    }}
                    className={cx(
                      'flex min-h-[72px] items-center gap-3 rounded-2xl border p-3 text-left transition',
                      active ? 'border-transparent bg-indigo-500/10 ring-4 ring-indigo-500/30' : 'border-slate-200/80 bg-white/50 hover:border-indigo-300 dark:border-white/10 dark:bg-white/5'
                    )}
                  >
                    <GradIcon icon={Icon} gradient={r.gradient} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(r.label)}</span>
                        {m === 'pin' && <Lock className="h-4 w-4 shrink-0 text-amber-500" />}
                        {m === 'open' && <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">{L('BEBAS', 'OPEN')}</span>}
                        {m === 'locked' && <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-black text-rose-700 dark:text-rose-300">{L('TERKUNCI', 'LOCKED')}</span>}
                      </div>
                      <div className="truncate text-sm text-slate-500 dark:text-slate-400">{tr(r.pic)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 rounded-2xl bg-slate-500/5 p-3.5 text-sm text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">{L(`Hak akses ${role.label}:`, `${tr(role.label)} access:`)}</strong> {tr(role.desc)}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={L('2. Nama Anda (tampil di log live)', '2. Your Name (shown in the live log)')}>
              <TextInput value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder={L('mis. Sdra. Yohanes', 'e.g. Sdra. Yohanes')} required minLength={2} />
            </Field>
            <Field label={L(`3. PIN Peran ${needsPin ? '(wajib)' : mode === 'open' ? '(tidak perlu)' : ''}`, `3. Role PIN ${needsPin ? '(required)' : mode === 'open' ? '(not needed)' : ''}`)}>
              <TextInput
                type="password"
                inputMode="text"
                autoComplete="current-password"
                disabled={!needsPin}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder={
                  needsPin
                    ? L('Masukkan PIN dari Koordinator', 'Enter the PIN from the Coordinator')
                    : mode === 'open'
                      ? L('Langsung klik Masuk', 'Just click Sign in')
                      : L('Peran belum diaktifkan', 'Role not activated yet')
                }
              />
            </Field>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-[15px] font-bold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
            </div>
          )}
          {store.mode === 'local' && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {L(
                <>
                  <strong>Mode Lokal:</strong> data hanya tersimpan & tersinkron di perangkat/browser ini.
                </>,
                <>
                  <strong>Local mode:</strong> data is only saved & synced on this device/browser.
                </>
              )}{' '}
              {store.reason}
            </div>
          )}

          <Btn type="submit" size="lg" className="w-full" icon={busy ? Loader2 : UserCheck} disabled={busy || store.mode === 'detecting' || mode === 'locked'}>
            {busy ? L('Memeriksa...', 'Checking...') : L(`Masuk ke Workspace ${event.appName}`, `Sign in to the ${event.appName} Workspace`)}
          </Btn>
        </form>
        <div className="flex flex-wrap items-center justify-center gap-x-5 border-t border-slate-200/70 px-5 py-3 text-center dark:border-white/10">
          <button type="button" onClick={onPeserta} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline dark:text-slate-400">
            <ArrowRight className="h-4 w-4" /> {L('Peserta SPPN? Masuk lewat panel peserta', 'SPPN participant? Sign in through the participant panel')}
          </button>
          <a href="/panduan" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline dark:text-slate-400">
            <LifeBuoy className="h-4 w-4" /> {L('Panduan penggunaan', 'User guide')}
          </a>
        </div>
      </Glass>
    </div>
  );
}

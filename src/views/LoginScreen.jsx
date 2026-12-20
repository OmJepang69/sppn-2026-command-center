import React, { useState } from 'react';
import { Sparkles, Lock, UserCheck, Wifi, HardDrive, Loader2, AlertTriangle, Bus, MapPin, ArrowRight, Users } from 'lucide-react';
import { ROLE_ICONS } from '../components/icons.js';
import { Glass, GradIcon, Btn, TextInput, Field, Pill } from '../components/ui.jsx';
import { TEAM_ROLES } from '../data/defaults.js';
import { cx, readLocal, writeLocal } from '../lib/utils.js';

export const LS_ENTRY = 'sppn_v3_entry';
const TEAM_ONLY = TEAM_ROLES.filter((r) => r.id !== 'peserta');

// Panel awal: #/tim → tim; #/peserta, #/p, #/ftti → peserta; selain itu ikuti pilihan terakhir
// di perangkat ini (bawaan: peserta, agar peserta umum tidak melihat daftar tim/panitia).
function initialPanel() {
  const h = window.location.hash || '';
  if (/^#\/?tim\b/.test(h)) return 'team';
  if (/^#\/?(peserta|p|ftti)\b/.test(h)) return 'peserta';
  return readLocal(LS_ENTRY, 'peserta') === 'team' ? 'team' : 'peserta';
}

export default function LoginScreen(props) {
  const [panel, setPanel] = useState(initialPanel);
  const switchTo = (p) => {
    setPanel(p);
    writeLocal(LS_ENTRY, p);
    window.scrollTo({ top: 0 });
  };
  return panel === 'team' ? <TeamLogin {...props} onPeserta={() => switchTo('peserta')} /> : <PesertaLogin {...props} onTeam={() => switchTo('team')} />;
}

function ModePill({ store }) {
  return (
    <Pill className="bg-black/20 text-white">
      {store.mode === 'detecting' ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memeriksa server...
        </>
      ) : store.mode === 'secure' ? (
        <>
          <Wifi className="h-3.5 w-3.5" /> Tersambung
        </>
      ) : (
        <>
          <HardDrive className="h-3.5 w-3.5" /> Mode Lokal Perangkat
        </>
      )}
    </Pill>
  );
}

function BusChoice({ value, onChange }) {
  const opts = [
    ['jakarta', 'Ya, ikut rombongan bus', 'Berangkat bersama bus panitia dari Jakarta (24 Des) & pulang dengan bus (26 Des).', Bus],
    ['other', 'Tidak', 'Berangkat sendiri / dari kota lain. Info bus Jakarta tidak ditampilkan.', MapPin]
  ];
  return (
    <div role="radiogroup" aria-label="Rombongan bus dari Jakarta" className="grid gap-2.5 sm:grid-cols-2">
      {opts.map(([id, title, desc, Icon]) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cx(
              'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition',
              active ? 'border-transparent bg-orange-500/10 ring-4 ring-orange-500/30' : 'border-slate-200/80 bg-white/50 hover:border-orange-300 dark:border-white/10 dark:bg-white/5'
            )}
          >
            <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', active ? 'bg-gradient-to-br from-amber-400 to-orange-600 text-white' : 'bg-slate-500/10 text-slate-500')}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-extrabold text-slate-900 dark:text-white">{title}</span>
              <span className="block text-sm leading-snug text-slate-500 dark:text-slate-400">{desc}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------- Panel khusus PESERTA (tanpa daftar peran tim/panitia) ----------------
function PesertaLogin({ store, event, theme, personal, update, onTeam }) {
  const [fromQr] = useState(() => /^#\/?ftti/.test(window.location.hash || ''));
  const [name, setName] = useState(personal?.profile?.name || '');
  const [bus, setBus] = useState(personal?.busGroup || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const mode = store.roleModes.peserta || (store.mode === 'detecting' ? 'pin' : 'locked');
  const needsPin = mode === 'pin';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Tulis nama lengkap Anda (minimal 2 huruf).');
    if (!bus) return setError('Pilih apakah Anda berangkat dengan rombongan bus dari Jakarta.');
    setBusy(true);
    const res = await store.login({ roleId: 'peserta', name, pin });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setPin('');
    writeLocal(LS_ENTRY, 'peserta');
    update?.('busGroup', bus);
    if (!personal?.profile?.name) update?.('profile.name', name.trim().slice(0, 60));
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 sm:p-6">
      <Glass className="w-full max-w-xl overflow-hidden">
        <div className="bg-gradient-to-br from-[#13235B] via-[#1d3380] to-[#E8692E] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <Sparkles className="h-3.5 w-3.5" /> PESERTA {event.appName}
            </Pill>
            <ModePill store={store} />
          </div>
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-1.5 text-base text-white/85">{event.subtitle}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-white/90">Selamat datang! Masuk untuk melihat jadwal peserta, kidung & materi, persiapan, dan formulir Minat FTTI.</p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7">
          {fromQr && (
            <div className="rounded-2xl border border-orange-400/40 bg-gradient-to-r from-amber-400/15 to-orange-500/10 px-4 py-3 text-[15px] leading-relaxed text-slate-800 dark:text-amber-100">
              <b>Formulir Minat FTTI.</b> Isi nama & pilihan bus, lalu masuk — Anda langsung diarahkan ke formulir dan e-card.
            </div>
          )}
          <Field label="1. Nama Lengkap">
            <TextInput value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder="mis. Sdra. Yohanes Wijaya" minLength={2} />
          </Field>
          <div>
            <div className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-300">2. Apakah Anda berangkat dengan rombongan bus dari Jakarta?</div>
            <BusChoice value={bus} onChange={(v) => { setBus(v); setError(''); }} />
          </div>
          {needsPin && (
            <Field label="3. Kode Masuk Peserta">
              <TextInput type="password" autoComplete="current-password" value={pin} onChange={(e) => { setPin(e.target.value); setError(''); }} placeholder="Kode dari panitia" />
            </Field>
          )}
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-[15px] font-bold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
            </div>
          )}
          {mode === 'locked' && store.mode !== 'detecting' && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">Akses peserta belum dibuka panitia. Coba beberapa saat lagi.</div>
          )}
          <Btn type="submit" size="lg" variant="warning" className="w-full" icon={busy ? Loader2 : ArrowRight} disabled={busy || store.mode === 'detecting' || mode === 'locked'}>
            {busy ? 'Memeriksa...' : 'Masuk sebagai Peserta'}
          </Btn>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">Pilihan bus dapat diubah kapan saja di menu Persiapan → Bus & Lokasi.</p>
        </form>
        <div className="border-t border-slate-200/70 px-5 py-3 text-center dark:border-white/10">
          <button type="button" onClick={onTeam} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-slate-400">
            <Users className="h-4 w-4" /> Tim pelayanan / panitia? Masuk di sini
          </button>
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
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 sm:p-6">
      <Glass className="w-full max-w-4xl overflow-hidden">
        <div className={cx('bg-gradient-to-br p-6 text-white sm:p-8', theme.hero)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <Sparkles className="h-3.5 w-3.5" /> PORTAL AKSES TIM {event.appName}
            </Pill>
            <ModePill store={store} />
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-1 text-base text-white/85">Pilih peran pelayanan Anda agar hak akses edit & pantauan real-time tertata rapi.</p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-8">
          <div>
            <div className="mb-2.5 text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">1. Pilih Peran</div>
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
                        <span className="truncate text-[15px] font-extrabold text-slate-900 dark:text-white">{r.label}</span>
                        {m === 'pin' && <Lock className="h-4 w-4 shrink-0 text-amber-500" />}
                        {m === 'open' && <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">BEBAS</span>}
                        {m === 'locked' && <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-black text-rose-700 dark:text-rose-300">TERKUNCI</span>}
                      </div>
                      <div className="truncate text-sm text-slate-500 dark:text-slate-400">{r.pic}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 rounded-2xl bg-slate-500/5 p-3.5 text-sm text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Hak akses {role.label}:</strong> {role.desc}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="2. Nama Anda (tampil di log live)">
              <TextInput value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder="mis. Sdra. Yohanes" required minLength={2} />
            </Field>
            <Field label={`3. PIN Peran ${needsPin ? '(wajib)' : mode === 'open' ? '(tidak perlu)' : ''}`}>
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
                placeholder={needsPin ? 'Masukkan PIN dari Koordinator' : mode === 'open' ? 'Langsung klik Masuk' : 'Peran belum diaktifkan'}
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
              <strong>Mode Lokal:</strong> data hanya tersimpan & tersinkron di perangkat/browser ini. {store.reason}
            </div>
          )}

          <Btn type="submit" size="lg" className="w-full" icon={busy ? Loader2 : UserCheck} disabled={busy || store.mode === 'detecting' || mode === 'locked'}>
            {busy ? 'Memeriksa...' : `Masuk ke Workspace ${event.appName}`}
          </Btn>
        </form>
        <div className="border-t border-slate-200/70 px-5 py-3 text-center dark:border-white/10">
          <button type="button" onClick={onPeserta} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline dark:text-slate-400">
            <ArrowRight className="h-4 w-4" /> Peserta SPPN? Masuk lewat panel peserta
          </button>
        </div>
      </Glass>
    </div>
  );
}

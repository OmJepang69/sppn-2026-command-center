import React, { useState } from 'react';
import { Sparkles, Lock, UserCheck, Wifi, HardDrive, Loader2, AlertTriangle } from 'lucide-react';
import { ROLE_ICONS } from '../components/icons.js';
import { Glass, GradIcon, Btn, TextInput, Field, Pill } from '../components/ui.jsx';
import { TEAM_ROLES } from '../data/defaults.js';
import { cx } from '../lib/utils.js';

export default function LoginScreen({ store, event, theme }) {
  // Dibuka dari QR Minat FTTI → arahkan sebagai Peserta
  const [fromQr] = useState(() => /^#\/?ftti/.test(window.location.hash || ''));
  const [roleId, setRoleId] = useState('peserta');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const modes = store.roleModes;
  const role = TEAM_ROLES.find((r) => r.id === roleId) || TEAM_ROLES[0];
  const mode = modes[roleId] || (store.mode === 'detecting' ? 'pin' : 'locked');
  const needsPin = mode === 'pin';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await store.login({ roleId, name, pin });
    setBusy(false);
    if (!res.ok) setError(res.error);
    else setPin('');
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center p-3 sm:p-6">
      <Glass className="w-full max-w-4xl overflow-hidden">
        <div className={cx('bg-gradient-to-br p-6 text-white sm:p-8', theme.hero)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill className="bg-white/20 text-white">
              <Sparkles className="h-3.5 w-3.5" /> PORTAL AKSES TIM {event.appName}
            </Pill>
            <Pill className="bg-black/20 text-white">
              {store.mode === 'detecting' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memeriksa server...
                </>
              ) : store.mode === 'secure' ? (
                <>
                  <Wifi className="h-3.5 w-3.5" /> Cloud Aman • {store.serverInfo?.room}
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5" /> Mode Lokal Perangkat
                </>
              )}
            </Pill>
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-1 text-base text-white/85">Pilih peran pelayanan Anda agar hak akses edit & pantauan real-time tertata rapi.</p>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5 sm:p-8">
          {fromQr && (
            <div className="rounded-2xl border border-orange-400/40 bg-gradient-to-r from-amber-400/15 to-orange-500/10 px-4 py-3 text-[15px] leading-relaxed text-slate-800 dark:text-amber-100">
              <b>Formulir Minat FTTI.</b> Pilih peran <b>Peserta / Pemuda</b>, isi nama, lalu masuk — Anda akan langsung diarahkan ke formulir dan e-card.
            </div>
          )}
          <div>
            <div className="mb-2.5 text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">1. Pilih Peran</div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM_ROLES.map((r) => {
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
      </Glass>
    </div>
  );
}

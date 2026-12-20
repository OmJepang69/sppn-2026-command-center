// Ajakan memasang aplikasi ke layar utama — agar jadwal, kidung & handout bisa dibuka tanpa sinyal.
import React from 'react';
import { Download, Share, X, WifiOff } from 'lucide-react';
import { useApp } from '../context.js';
import { Btn } from './ui.jsx';
import { useInstall } from '../lib/pwa.js';
import { cx } from '../lib/utils.js';
import { L } from '../lib/i18n.js';

export default function InstallCard({ className = '' }) {
  const { personal, update, toast } = useApp();
  const { standalone, ios, canPrompt, install } = useInstall();
  if (standalone || personal.installDismissed || (!canPrompt && !ios)) return null;
  return (
    <div className={cx('relative flex items-start gap-3 rounded-3xl border border-indigo-400/30 bg-gradient-to-r from-indigo-500/10 via-sky-500/10 to-emerald-500/10 p-4 pr-12', className)}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#13235B] to-[#E8692E] text-white shadow-md">
        <WifiOff className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">{L('Pasang aplikasi — tetap bisa dibuka tanpa sinyal', 'Install the app — it opens even without signal')}</div>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {L('Jadwal, kidung, handout & Bus Saya yang pernah dibuka tetap tersedia saat sinyal di aula lemah.', 'The schedule, hymns, handout & My Bus you have opened before stay available when the signal in the hall is weak.')}
          {ios && !canPrompt && (
            <>
              {L(
                <>
                  {' '}Di iPhone: ketuk <Share className="inline h-4 w-4 align-[-3px]" /> <b>Bagikan</b> lalu <b>Tambah ke Layar Utama</b>.
                </>,
                <>
                  {' '}On iPhone: tap <Share className="inline h-4 w-4 align-[-3px]" /> <b>Share</b> then <b>Add to Home Screen</b>.
                </>
              )}
            </>
          )}
        </p>
        {canPrompt && (
          <Btn
            size="sm"
            className="mt-2.5"
            icon={Download}
            onClick={async () => {
              if (await install()) toast(L('Aplikasi terpasang di layar utama.', 'App installed on your home screen.'));
            }}
          >
            {L('Pasang Aplikasi', 'Install App')}
          </Btn>
        )}
      </div>
      <button type="button" aria-label={L('Tutup ajakan pasang aplikasi', 'Close install prompt')} onClick={() => update('installDismissed', true)} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-500/10">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

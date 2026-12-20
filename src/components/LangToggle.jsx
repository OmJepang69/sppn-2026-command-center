import React from 'react';
import { useLang } from '../lib/i18n.js';
import { cx } from '../lib/utils.js';

// Pengalih bahasa ID ⇄ EN (tersimpan per perangkat)
export default function LangToggle({ className = '', tone = 'glass' }) {
  const { lang, setLang } = useLang();
  const base =
    tone === 'dark'
      ? 'border-white/25 bg-white/10 text-white/80'
      : 'border-slate-200/80 bg-white/60 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300';
  return (
    <div role="group" aria-label="Bahasa / Language" className={cx('inline-flex h-11 shrink-0 items-center gap-0.5 rounded-2xl border p-1', base, className)}>
      {[
        ['id', 'ID', 'Bahasa Indonesia'],
        ['en', 'EN', 'English']
      ].map(([id, short, label]) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-pressed={lang === id}
          title={label}
          onClick={() => setLang(id)}
          className={cx(
            'h-full min-w-[2.4rem] rounded-xl px-2 text-[13px] font-extrabold tracking-wide transition',
            lang === id ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow' : tone === 'dark' ? 'hover:bg-white/10' : 'hover:bg-slate-500/10'
          )}
        >
          {short}
        </button>
      ))}
    </div>
  );
}

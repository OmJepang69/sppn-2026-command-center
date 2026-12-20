// Menyorot bagian penting dalam teks penjelasan (jam, durasi, kata wajib/larangan)
// tanpa HTML mentah — aman dari XSS karena semua dirender sebagai teks React.
import React from 'react';
import { cx } from '../lib/utils.js';

const RULES = [
  {
    // jam: 09.30 WIB, 11:00, pukul 07.00
    re: /\b(?:pukul\s+)?\d{1,2}[.:]\d{2}(?:\s?(?:WIB|WITA|WIT))?\b/i,
    cls: 'rounded-md bg-sky-500/15 px-1.5 py-0.5 font-extrabold text-sky-700 dark:text-sky-300 whitespace-nowrap'
  },
  {
    // durasi / jumlah: 5 menit, 30 menit, 2 jam, 3 hari (juga versi English: 5 minutes, 2 hours)
    re: /\b\d+\s?(?:menit|jam|hari|detik|minutes?|mins?|hours?|days?|seconds?)\b/i,
    cls: 'rounded-md bg-amber-500/15 px-1.5 py-0.5 font-extrabold text-amber-700 dark:text-amber-300 whitespace-nowrap'
  },
  {
    // larangan
    re: /\b(?:tidak diperkenankan|tidak diperbolehkan|tidak boleh|dilarang|jangan|tidak menyediakan|not allowed|not permitted|must not|do not|prohibited|forbidden)\b/i,
    cls: 'font-extrabold text-rose-600 dark:text-rose-400'
  },
  {
    // kewajiban / anjuran
    re: /\b(?:wajib|harus|diharapkan|harap|maksimal|minimal|paling lambat|must|required|mandatory|please|maximum|minimum|at the latest|no later than)\b/i,
    cls: 'font-extrabold text-indigo-600 dark:text-indigo-300'
  }
];

const COMBINED = new RegExp(RULES.map((r) => `(${r.re.source})`).join('|'), 'gi');

export default function RichText({ text, className = '' }) {
  const src = String(text || '');
  const out = [];
  let last = 0;
  let m;
  COMBINED.lastIndex = 0;
  while ((m = COMBINED.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const idx = m.slice(1).findIndex((g) => g !== undefined);
    out.push(
      <span key={m.index} className={RULES[idx]?.cls}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) COMBINED.lastIndex += 1;
  }
  if (last < src.length) out.push(src.slice(last));
  return <span className={cx(className)}>{out}</span>;
}

// Membersihkan awalan bullet manual ("• ", "- ", "1. ")
export function stripBullet(line) {
  return String(line || '').replace(/^\s*(?:[•\-–*]|\d+[.)])\s+/, '');
}

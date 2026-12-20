// Utilitas umum (tanpa dependensi React)
import { L, locale } from './i18n.js';

export const cx = (...parts) => parts.filter(Boolean).join(' ');

export function uid(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}${rand}`;
}

export function toArray(value) {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined);
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => value[k])
      .filter((v) => v !== null && v !== undefined);
  }
  return [];
}

export const str = (v, fallback = '') => (typeof v === 'string' ? v : v === null || v === undefined ? fallback : String(v));

export function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Tanggal disimpan sebagai "YYYY-MM-DDTHH:mm" waktu WIB (+07:00)
export function countdownTo(localWib, now = Date.now()) {
  const target = new Date(`${localWib}:00+07:00`).getTime();
  if (Number.isNaN(target)) return { invalid: true, passed: false, days: 0, hours: 0, mins: 0 };
  const diff = target - now;
  if (diff <= 0) return { passed: true, days: 0, hours: 0, mins: 0 };
  return {
    passed: false,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    mins: Math.floor((diff / 60_000) % 60)
  };
}

export function timeLabel(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function relativeTime(ts, now = Date.now()) {
  if (!ts) return '';
  const diff = Math.max(0, now - ts);
  if (diff < 60_000) return L('baru saja', 'just now');
  if (diff < 3_600_000) return L(`${Math.floor(diff / 60_000)} mnt lalu`, `${Math.floor(diff / 60_000)} min ago`);
  if (diff < 86_400_000) return L(`${Math.floor(diff / 3_600_000)} jam lalu`, `${Math.floor(diff / 3_600_000)} h ago`);
  return new Date(ts).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
}

export function safeJsonParse(text, fallback) {
  try {
    const v = JSON.parse(text);
    return v === null || v === undefined ? fallback : v;
  } catch {
    return fallback;
  }
}

export function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? safeJsonParse(raw, fallback) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // kuota penuh / mode privat — abaikan
    return false;
  }
}

export function removeLocal(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // abaikan
  }
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadFile(filename, content, type = 'application/json') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function moveItem(list, index, delta) {
  const next = [...list];
  const target = index + delta;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// Bunyi bel 3 nada (Web Audio) — satu AudioContext dipakai ulang
let audioCtx = null;
export function playChime(enabled) {
  if (!enabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    const ctx = audioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.12;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.15, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  } catch {
    // browser memblokir audio
  }
}

// Nomor WA aman: hanya digit
export const waDigits = (v) => str(v).replace(/\D/g, '');
export const telHref = (v) => `tel:${str(v).replace(/[^\d+]/g, '')}`;

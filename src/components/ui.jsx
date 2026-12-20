// Komponen UI Neo-Glassmorphism yang dipakai seluruh tampilan
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, Lock, Plus, Trash2, ArrowUp, ArrowDown, Pencil, Check, Bus } from 'lucide-react';
import { APP_THEMES } from '../data/defaults.js';
import { cx, moveItem, uid } from '../lib/utils.js';
import { L } from '../lib/i18n.js';

export const ThemeContext = createContext({ theme: APP_THEMES.aurora, isDark: false });
export const useTheme = () => useContext(ThemeContext);

// ---------------- Kartu kaca ----------------
export function Glass({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag
      className={cx(
        'rounded-3xl border border-white/70 bg-white/70 shadow-[0_10px_40px_-18px_rgba(30,41,99,0.28)] backdrop-blur-xl',
        'dark:border-white/10 dark:bg-slate-900/60 dark:shadow-[0_10px_40px_-18px_rgba(0,0,0,0.7)]',
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Panel di dalam kartu (lapisan lebih lembut)
export function Inset({ className = '', children, ...rest }) {
  return (
    <div className={cx('rounded-2xl border border-slate-200/70 bg-white/55 dark:border-white/10 dark:bg-white/[0.04]', className)} {...rest}>
      {children}
    </div>
  );
}

// ---------------- Ikon bergradien ----------------
export function GradIcon({ icon: Icon, gradient = 'from-indigo-500 to-violet-600', size = 'md', className = '' }) {
  const box = { sm: 'h-9 w-9 rounded-xl', md: 'h-11 w-11 rounded-2xl', lg: 'h-14 w-14 rounded-2xl' }[size];
  const ico = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-7 w-7' }[size];
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center bg-gradient-to-br text-white shadow-lg ring-1 ring-white/30', box, gradient, className)}>
      {Icon ? <Icon className={ico} /> : null}
    </span>
  );
}

// ---------------- Tombol ----------------
export function Btn({ variant = 'primary', size = 'md', className = '', icon: Icon, children, type = 'button', ...rest }) {
  const { theme } = useTheme();
  const sizes = {
    sm: 'min-h-9 px-3 text-sm gap-1.5 rounded-xl',
    md: 'min-h-11 px-4 text-[15px] gap-2 rounded-2xl',
    lg: 'min-h-12 px-5 text-base gap-2 rounded-2xl'
  };
  const variants = {
    primary: cx('bg-gradient-to-r text-white shadow-lg shadow-indigo-500/20 hover:brightness-110', theme.primary),
    soft: cx(theme.soft, 'hover:brightness-95'),
    ghost: 'border border-slate-200/80 bg-white/60 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/20 hover:brightness-110',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:brightness-110',
    warning: 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-105',
    sky: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20 hover:brightness-110'
  };
  return (
    <button
      type={type}
      className={cx(
        'inline-flex select-none items-center justify-center font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45',
        sizes[size],
        variants[variant],
        className
      )}
      {...rest}
    >
      {Icon ? <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} /> : null}
      {children}
    </button>
  );
}

export function IconBtn({ icon: Icon, label, className = '', tone = 'ghost', ...rest }) {
  const tones = {
    ghost: 'border border-slate-200/80 bg-white/60 text-slate-600 hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10',
    danger: 'text-slate-400 hover:bg-rose-500/10 hover:text-rose-600',
    plain: 'text-slate-500 hover:bg-slate-500/10 dark:text-slate-400'
  };
  return (
    <button type="button" aria-label={label} title={label} className={cx('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition', tones[tone], className)} {...rest}>
      <Icon className="h-[18px] w-[18px]" />
    </button>
  );
}

// ---------------- Input ----------------
const inputBase =
  'w-full rounded-2xl border border-slate-200/90 bg-white/80 px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-transparent focus:ring-4 disabled:opacity-60 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-100';

export function TextInput({ className = '', ...rest }) {
  const { theme } = useTheme();
  return <input className={cx(inputBase, 'min-h-11 py-2', theme.ring, className)} {...rest} />;
}

export function TextArea({ className = '', rows = 3, ...rest }) {
  const { theme } = useTheme();
  return <textarea rows={rows} className={cx(inputBase, 'py-2.5 leading-relaxed', theme.ring, className)} {...rest} />;
}

export function Select({ className = '', children, ...rest }) {
  const { theme } = useTheme();
  return (
    <select className={cx(inputBase, 'min-h-11 py-2 font-semibold', theme.ring, className)} {...rest}>
      {children}
    </select>
  );
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-sm font-bold text-slate-600 dark:text-slate-300">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
    </label>
  );
}

// Input yang menyimpan saat blur/Enter (hemat kuota & tidak berkedip saat sinkron)
export function CommitInput({ value, onCommit, multiline = false, className = '', ...rest }) {
  const [draft, setDraft] = useState(value ?? '');
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setDraft(value ?? '');
  }, [value]);
  const done = () => {
    focused.current = false;
    if ((draft ?? '') !== (value ?? '')) onCommit(draft);
  };
  const Comp = multiline ? TextArea : TextInput;
  return (
    <Comp
      value={draft}
      onFocus={() => {
        focused.current = true;
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => {
        if (!multiline && e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') {
          setDraft(value ?? '');
          e.currentTarget.blur();
        }
      }}
      className={className}
      {...rest}
    />
  );
}

// ---------------- Label & lencana ----------------
export function Pill({ className = '', children }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold', className)}>{children}</span>;
}

export function AccessBadge({ canEdit }) {
  return canEdit ? (
    <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
      <ShieldCheck className="h-3.5 w-3.5" /> {L('Edit Aktif', 'Can edit')}
    </Pill>
  ) : (
    <Pill className="bg-slate-500/15 text-slate-600 dark:text-slate-400">
      <Lock className="h-3.5 w-3.5" /> {L('Mode Pantau', 'View only')}
    </Pill>
  );
}

export function Progress({ value, className = '', barClass = 'from-emerald-400 to-teal-500' }) {
  return (
    <div className={cx('h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10', className)}>
      <div className={cx('h-full rounded-full bg-gradient-to-r transition-all duration-500', barClass)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

// ---------------- Judul halaman & kartu ----------------
export function PageHeader({ icon, gradient, title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3.5">
        {icon && <GradIcon icon={icon} gradient={gradient} size="lg" />}
        <div className="min-w-0">
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-0.5 text-[15px] text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function CardHeader({ icon, gradient, title, subtitle, right, className = '' }) {
  return (
    <div className={cx('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <GradIcon icon={icon} gradient={gradient} />}
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-snug text-slate-900 dark:text-white">{title}</h2>
          {subtitle && <div className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</div>}
        </div>
      </div>
      {right && <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">{right}</div>}
    </div>
  );
}

// ---------------- Segmented control (sub-menu) ----------------
export function Segmented({ options, value, onChange, className = '' }) {
  const { theme } = useTheme();
  return (
    <div className={cx('inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-white/70 bg-white/60 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60', className)}>
      {options.map((o) => {
        const active = o.id === value;
        const Icon = o.icon;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={cx(
              'inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition',
              active ? cx('bg-gradient-to-r text-white shadow-md', theme.primary) : 'text-slate-600 hover:bg-white/80 dark:text-slate-300 dark:hover:bg-white/10'
            )}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------------- Modal ----------------
export function Modal({ open, onClose, title, icon, gradient, size = 'md', children, footer }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };
  return (
    <div className="modal-overlay fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto overscroll-contain bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className={cx(
          'modal-box flex w-full flex-col overflow-hidden rounded-t-3xl border border-white/60 bg-white/90 shadow-2xl outline-none backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/95 sm:rounded-3xl',
          widths[size]
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/70 px-5 py-4 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-3">
            {icon && <GradIcon icon={icon} gradient={gradient} size="sm" />}
            <h3 className="truncate text-lg font-extrabold text-slate-900 dark:text-white">{title}</h3>
          </div>
          <IconBtn icon={X} label={L('Tutup', 'Close')} tone="plain" onClick={onClose} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200/70 px-5 py-4 dark:border-white/10">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ children }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-white/15 dark:text-slate-400">
      {children}
    </div>
  );
}

// ---------------- Kotak centang besar ----------------
export function CheckRow({ checked, onToggle, children, disabled, className = '', right }) {
  return (
    <div className={cx('flex items-start gap-2', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className="flex min-h-11 flex-1 items-start gap-3 rounded-2xl px-2 py-2 text-left transition hover:bg-slate-500/5 disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span
          className={cx(
            'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition',
            checked ? 'border-transparent bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-500/30' : 'border-slate-300 dark:border-slate-600'
          )}
        >
          {checked && <Check className="h-4 w-4" strokeWidth={3} />}
        </span>
        <span className={cx('text-[15px] leading-snug', checked ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100')}>{children}</span>
      </button>
      {right}
    </div>
  );
}

// ---------------- Editor daftar sederhana (untuk Koordinator) ----------------
// items: [{id, ...}] ; renderEdit(item, patch) ; newItem() ; onChange(list)
export function ListEditor({ items, onChange, renderEdit, newItem, addLabel = L('Tambah', 'Add'), emptyText = L('Belum ada item.', 'No items yet.') }) {
  const patch = (id, changes) => onChange(items.map((it) => (it.id === id ? { ...it, ...changes } : it)));
  return (
    <div className="space-y-2.5">
      {items.length === 0 && <EmptyState>{emptyText}</EmptyState>}
      {items.map((it, idx) => (
        <Inset key={it.id} className="flex items-start gap-2 p-2.5">
          <div className="min-w-0 flex-1 space-y-2">{renderEdit(it, (changes) => patch(it.id, changes), idx)}</div>
          <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
            <IconBtn icon={ArrowUp} label={L('Naikkan', 'Move up')} tone="plain" className="h-9 w-9" disabled={idx === 0} onClick={() => onChange(moveItem(items, idx, -1))} />
            <IconBtn icon={ArrowDown} label={L('Turunkan', 'Move down')} tone="plain" className="h-9 w-9" disabled={idx === items.length - 1} onClick={() => onChange(moveItem(items, idx, 1))} />
            <IconBtn icon={Trash2} label={L('Hapus', 'Delete')} tone="danger" className="h-9 w-9" onClick={() => onChange(items.filter((x) => x.id !== it.id))} />
          </div>
        </Inset>
      ))}
      <Btn variant="soft" size="sm" icon={Plus} onClick={() => onChange([...items, newItem()])}>
        {addLabel}
      </Btn>
    </div>
  );
}

// Editor daftar teks (satu baris per item)
export function StringListEditor({ items, onChange, placeholder = L('Tulis item...', 'Write an item...'), addLabel = L('Tambah baris', 'Add line') }) {
  const wrapped = items.map((text, i) => ({ id: `row${i}`, text }));
  return (
    <ListEditor
      items={wrapped}
      onChange={(list) => onChange(list.map((x) => x.text))}
      newItem={() => ({ id: uid('row'), text: '' })}
      addLabel={addLabel}
      renderEdit={(it, patch) => <TextArea rows={2} value={it.text} placeholder={placeholder} onChange={(e) => patch({ text: e.target.value })} />}
    />
  );
}

// Tombol kecil "Edit" untuk membuka mode edit kartu
export function EditToggle({ editing, onClick }) {
  return (
    <Btn variant={editing ? 'success' : 'ghost'} size="sm" icon={editing ? Check : Pencil} onClick={onClick}>
      {editing ? L('Selesai', 'Done') : L('Edit', 'Edit')}
    </Btn>
  );
}

// Hook draf untuk modal edit (menyalin data saat modal dibuka)
export function useDraft(source, open) {
  const [draft, setDraft] = useState(source);
  useEffect(() => {
    if (open) setDraft(source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return [draft, setDraft];
}

// ---------------- Penanda "khusus rombongan bus dari Jakarta" ----------------
const LEG_BADGE = { depart: ['Bus Jakarta • Berangkat', 'Jakarta bus • Departure'], return: ['Bus Jakarta • Pulang', 'Jakarta bus • Return'] };
export function BusOnlyBadge({ className = '', leg = '' }) {
  return (
    <Pill className={cx('bg-orange-500/15 text-orange-700 dark:text-orange-300', className)}>
      <Bus className="h-3.5 w-3.5" /> {LEG_BADGE[leg] ? L(...LEG_BADGE[leg]) : L('Rombongan Bus Jakarta', 'Jakarta group bus')}
    </Pill>
  );
}

export function BusOnlyToggle({ checked, onChange, id, leg = '', onLeg }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 py-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
        <input id={id} type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-orange-500" />
        <span>
          {L('Khusus rombongan bus dari Jakarta', 'Only for the Jakarta group bus')}
          <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
            {L('Disembunyikan untuk peserta yang tidak memakai bus pada perjalanan ini.', 'Hidden from participants who are not taking the bus on this trip.')}
          </span>
        </span>
      </label>
      {checked && onLeg && (
        <Select className="ml-6 w-auto" value={leg || 'both'} onChange={(e) => onLeg(e.target.value)} aria-label={L('Perjalanan bus', 'Bus trip')}>
          <option value="both">{L('Berangkat & pulang', 'Departure & return')}</option>
          <option value="depart">{L('Hanya keberangkatan (24 Des)', 'Departure only (24 Dec)')}</option>
          <option value="return">{L('Hanya kepulangan (26 Des)', 'Return only (26 Dec)')}</option>
        </Select>
      )}
    </div>
  );
}

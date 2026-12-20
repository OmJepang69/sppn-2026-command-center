// Daftar log aktivitas tim (live). Koordinator dapat menghapus per item atau membersihkan semua.
import React, { useEffect, useState } from 'react';
import { Trash2, Eraser, ChevronDown } from 'lucide-react';
import { useApp } from '../context.js';
import { Inset, Pill, Btn, IconBtn, EmptyState, Modal } from './ui.jsx';
import { cx, relativeTime } from '../lib/utils.js';
import { ROLE_LABELS } from '../../shared/permissions.js';
import { ROLE_ICONS } from './icons.js';
import { TEAM_ROLES } from '../data/defaults.js';
import { L, tr } from '../lib/i18n.js';

// Ikon & warna per peran (dipakai juga di halaman Anggota Live)
export const ROLE_META = Object.fromEntries(TEAM_ROLES.map((r) => [r.id, { gradient: r.gradient, Icon: ROLE_ICONS[r.icon], label: r.label }]));
const ROLE_GRADIENT = Object.fromEntries(TEAM_ROLES.map((r) => [r.id, r.gradient]));

export function useTick(ms = 30_000) {
  const [tick, setTick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setTick(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return tick;
}

export default function ActivityFeed({ initial = 6, step = 20, columns = false, showToolbar = true }) {
  const { shared, store, toast, role } = useApp();
  const isAdmin = role?.id === 'koordinator';
  const [limit, setLimit] = useState(initial);
  const [confirmClear, setConfirmClear] = useState(false);
  const tick = useTick();
  const list = shared.activity;
  const visible = list.slice(0, limit);

  return (
    <div>
      {showToolbar && isAdmin && list.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-rose-300/60 bg-rose-500/5 px-3.5 py-2.5 dark:border-rose-400/30">
          <span className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            {L(
              `Mode Admin: hapus log yang tidak perlu ditampilkan ke tim (${list.length} log tersimpan).`,
              `Admin mode: delete logs the team does not need to see (${list.length} logs saved).`
            )}
          </span>
          <Btn size="sm" variant="danger" icon={Eraser} onClick={() => setConfirmClear(true)}>
            {L('Bersihkan Semua', 'Clear All')}
          </Btn>
        </div>
      )}

      {list.length === 0 && <EmptyState>{L('Belum ada aktivitas. Perubahan tim akan muncul di sini secara live.', 'No activity yet. Team changes will appear here live.')}</EmptyState>}

      <div className={cx('gap-2.5', columns ? 'grid md:grid-cols-2' : 'space-y-2')}>
        {visible.map((log) => {
          const Icon = ROLE_META[log.roleId]?.Icon;
          return (
            <Inset key={log.id} className="group flex items-start gap-3 px-3.5 py-3">
              <span className={cx('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow', ROLE_GRADIENT[log.roleId] || 'from-slate-400 to-slate-600')}>
                {Icon ? <Icon className="h-4 w-4" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[15px] font-extrabold text-slate-900 dark:text-white">{log.user}</span>
                  <Pill className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">{tr(ROLE_LABELS[log.roleId]) || log.roleId}</Pill>
                  <span className="text-xs font-semibold text-slate-400">{relativeTime(log.at, tick)}</span>
                </div>
                <div className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{tr(log.action)}</div>
              </div>
              {isAdmin && (
                <IconBtn
                  icon={Trash2}
                  tone="danger"
                  label={L('Hapus log ini', 'Delete this log')}
                  onClick={() => {
                    store.deleteActivity(log.id);
                    toast(L('Log dihapus untuk seluruh tim.', 'Log deleted for the whole team.'));
                  }}
                />
              )}
            </Inset>
          );
        })}
      </div>

      {list.length > limit && (
        <div className="mt-3 flex justify-center">
          <Btn size="sm" variant="ghost" icon={ChevronDown} onClick={() => setLimit((l) => l + step)}>
            {L(`Tampilkan lebih banyak (${list.length - limit} lagi)`, `Show more (${list.length - limit} more)`)}
          </Btn>
        </div>
      )}

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title={L('Bersihkan semua log aktivitas?', 'Clear all activity logs?')} icon={Eraser} gradient="from-rose-500 to-red-600">
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          {L(
            <>
              Seluruh {list.length} log akan dihapus dari layar <b>semua anggota</b> dan tidak dapat dikembalikan. Satu catatan baru
              “Membersihkan seluruh log aktivitas tim” akan ditambahkan sebagai jejak.
            </>,
            <>
              All {list.length} logs will be removed from the screens of <b>all members</b> and cannot be restored. One new entry
              “Cleared the whole team activity log” will be added as a record.
            </>
          )}
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Btn variant="ghost" onClick={() => setConfirmClear(false)}>
            {L('Batal', 'Cancel')}
          </Btn>
          <Btn
            variant="danger"
            icon={Eraser}
            onClick={() => {
              store.clearActivity();
              setConfirmClear(false);
              setLimit(initial);
              toast(L('Log aktivitas dibersihkan untuk seluruh tim.', 'Activity log cleared for the whole team.'));
            }}
          >
            {L('Ya, Bersihkan', 'Yes, Clear')}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}

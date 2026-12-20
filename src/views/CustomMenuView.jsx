import React from 'react';
import { ListChecks, Info, Link2, ExternalLink, Wand2, Users, Lock } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, CheckRow, Pill, EmptyState, PageHeader } from '../components/ui.jsx';
import { iconByName, gradientOf } from '../components/icons.js';
import { cx } from '../lib/utils.js';
import { isSafeUrl, ROLE_LABELS } from '../../shared/permissions.js';
import { L, tr } from '../lib/i18n.js';

const INFO_TONES = {
  info: 'border-sky-300/60 bg-sky-500/10 text-sky-950 dark:text-sky-100',
  success: 'border-emerald-300/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100',
  warning: 'border-amber-300/60 bg-amber-500/10 text-amber-950 dark:text-amber-100',
  danger: 'border-rose-300/60 bg-rose-500/10 text-rose-950 dark:text-rose-100',
  plain: 'border-slate-200/70 bg-white/50 text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-100'
};
const LINK_STYLES = {
  primary: 'from-indigo-500 to-violet-600',
  success: 'from-emerald-500 to-teal-600',
  danger: 'from-rose-500 to-red-600',
  warning: 'from-amber-400 to-orange-500',
  sky: 'from-sky-500 to-blue-600'
};
export const INFO_TONE_KEYS = Object.keys(INFO_TONES);
export const LINK_STYLE_KEYS = Object.keys(LINK_STYLES);

export default function CustomMenuView({ menuId }) {
  const { shared, personal, update, store, openAdmin } = useApp();
  const menu = shared.customMenus.find((m) => m.id === menuId);
  if (!menu) return <EmptyState>{L('Menu ini sudah dihapus Koordinator.', 'This menu has been deleted by the Coordinator.')}</EmptyState>;
  const Icon = iconByName(menu.icon);
  const isAdmin = store.session?.roleId === 'koordinator';
  const teamState = shared.customState[menu.id] || {};
  const canTeam = store.canEditMenu(menu);

  const toggle = (block, item) => {
    if (block.scope === 'team') {
      const next = { ...teamState };
      if (next[item.id]) delete next[item.id];
      else next[item.id] = true;
      store.commitCustomState(menu, next, `${next[item.id] ? 'Mencentang' : 'Membuka'} "${item.text}" di menu ${menu.name}`);
    } else {
      update('customChecks', (m) => {
        const key = `${menu.id}.${item.id}`;
        const n = { ...m };
        if (n[key]) delete n[key];
        else n[key] = true;
        return n;
      });
    }
  };
  const isChecked = (block, item) => (block.scope === 'team' ? Boolean(teamState[item.id]) : Boolean(personal.customChecks[`${menu.id}.${item.id}`]));

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Icon}
        gradient={gradientOf(menu.color)}
        title={tr(menu.name)}
        subtitle={tr(menu.description) || L('Menu kustom buatan Koordinator', 'Custom menu made by the Coordinator')}
        actions={
          isAdmin && (
            <Btn variant="ghost" icon={Wand2} onClick={() => openAdmin('menus', menu.id)}>
              {L('Edit Menu Ini', 'Edit This Menu')}
            </Btn>
          )
        }
      />
      {menu.blocks.length === 0 && <EmptyState>{L('Menu ini belum memiliki isi.', 'This menu has no content yet.')} {isAdmin ? L('Tambahkan blok lewat Admin Studio.', 'Add blocks via Admin Studio.') : ''}</EmptyState>}
      <div className="columns-1 gap-5 md:columns-2 2xl:columns-3">
        {menu.blocks.map((block) => {
          if (block.type === 'info') {
            return (
              <div key={block.id} className={cx('mb-5 break-inside-avoid rounded-3xl border p-5 shadow-sm backdrop-blur-xl sm:p-6', INFO_TONES[block.tone] || INFO_TONES.info)}>
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-6 w-6 shrink-0 opacity-70" />
                  <div className="min-w-0">
                    {block.title && <h3 className="text-lg font-extrabold">{tr(block.title)}</h3>}
                    <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed">{tr(block.body)}</p>
                  </div>
                </div>
              </div>
            );
          }
          if (block.type === 'links') {
            return (
              <Glass key={block.id} className="mb-5 break-inside-avoid p-5 sm:p-6">
                <CardHeader icon={Link2} gradient={gradientOf(menu.color)} title={tr(block.title) || L('Tautan', 'Links')} subtitle={tr(block.body)} />
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {block.items
                    .filter((it) => isSafeUrl(it.url))
                    .map((it) => (
                      <a
                        key={it.id}
                        href={it.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cx('inline-flex min-h-12 items-center justify-between gap-2 rounded-2xl bg-gradient-to-r px-4 text-[15px] font-bold text-white shadow-lg hover:brightness-110', LINK_STYLES[it.style] || LINK_STYLES.primary)}
                      >
                        <span className="truncate">{tr(it.label) || it.url}</span>
                        <ExternalLink className="h-4 w-4 shrink-0" />
                      </a>
                    ))}
                </div>
              </Glass>
            );
          }
          const done = block.items.filter((it) => isChecked(block, it)).length;
          return (
            <Glass key={block.id} className="mb-5 break-inside-avoid p-5 sm:p-6">
              <CardHeader
                icon={ListChecks}
                gradient={gradientOf(menu.color)}
                title={tr(block.title) || 'Checklist'}
                subtitle={tr(block.body)}
                right={
                  <>
                    <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">
                      {done}/{block.items.length}
                    </Pill>
                    <Pill className={block.scope === 'team' ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' : 'bg-slate-500/10 text-slate-500'}>
                      {block.scope === 'team' ? <Users className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      {block.scope === 'team' ? L('Tim', 'Team') : L('Pribadi', 'Personal')}
                    </Pill>
                  </>
                }
              />
              {block.scope === 'team' && !canTeam && (
                <p className="mt-2 text-xs text-slate-500">
                  {L('Mode pantau • diisi oleh:', 'View only • filled in by:')} {['koordinator', ...menu.editRoles.filter((r) => r !== 'koordinator')].map((r) => tr(ROLE_LABELS[r])).join(', ')}
                </p>
              )}
              <div className="mt-3 space-y-0.5">
                {block.items.map((it) => (
                  <CheckRow key={it.id} checked={isChecked(block, it)} disabled={block.scope === 'team' && !canTeam} onToggle={() => toggle(block, it)}>
                    {tr(it.text)}
                  </CheckRow>
                ))}
              </div>
            </Glass>
          );
        })}
      </div>
    </div>
  );
}

// Admin Studio → Minat FTTI: poster QR untuk dipindai peserta, rekap data minat, ekspor CSV.
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { QrCode, Copy, RefreshCw, Trash2, FileSpreadsheet, Search, Users, GraduationCap, HeartHandshake, Loader2, Printer, Settings2, ClipboardList, IdCard, FolderDown, CloudUpload, Camera } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { useApp } from '../context.js';
import { Glass, Btn, IconBtn, CardHeader, Pill, TextInput, EmptyState, Inset, Modal, Segmented } from '../components/ui.jsx';
import { answerColumns } from '../../shared/forms.js';
import { L, tr, locale } from '../lib/i18n.js';

const InterestFormEditor = lazy(() => import('./InterestFormEditor.jsx'));
import { CardViewer, DrivePanel, DriveBadge, useBulkCards } from './InterestCards.jsx';

const QR_TARGETS = {
  ftti: {
    hash: '#/ftti',
    label: 'Formulir Minat FTTI',
    title: 'MINAT FTTI',
    subtitle: 'Pelatihan Sepenuh Waktu Indonesia',
    caption: 'Masuk sebagai Peserta → isi data minat → unduh e-card Kartu Minat',
    file: 'poster-qr-minat-ftti.png',
    note: 'Peserta masuk lewat panel khusus peserta, lalu langsung diarahkan ke formulir Minat FTTI.',
    en: {
      label: 'FTTI Interest form',
      title: 'FTTI INTEREST',
      subtitle: 'Full-Time Training Indonesia',
      caption: 'Sign in as Participant → fill in your interest → download the Interest Card e-card',
      note: 'Participants sign in through the participant-only panel, then go straight to the FTTI Interest form.'
    }
  },
  daftar: {
    external: true,
    label: 'Pendaftaran FTTI',
    title: 'PENDAFTARAN FTTI',
    subtitle: 'Full-Time Training Indonesia',
    caption: 'Langkah 2 — formulir pendaftaran resmi FTTI',
    file: 'poster-qr-pendaftaran-ftti.png',
    note: 'Langkah 2 setelah Kartu Minat. Tautannya diatur di tab Atur Formulir → Langkah 2: Pendaftaran FTTI.',
    en: {
      label: 'FTTI Registration',
      title: 'FTTI REGISTRATION',
      subtitle: 'Full-Time Training Indonesia',
      caption: 'Step 2 — official FTTI registration form',
      note: 'Step 2 after the Interest Card. The link is set in the Edit form tab → Step 2: FTTI Registration.'
    }
  },
  peserta: {
    hash: '#/peserta',
    label: 'Halaman Peserta',
    title: 'PANEL PESERTA',
    subtitle: 'Jadwal • Bus • Kidung & Materi • Persiapan',
    caption: 'Pindai → tulis nama → buka menu khusus peserta',
    file: 'poster-qr-peserta-sppn.png',
    note: 'Peserta masuk lewat panel khusus peserta (tanpa daftar tim/panitia) lalu ke Beranda peserta.',
    en: {
      label: 'Participant page',
      title: 'PARTICIPANT PANEL',
      subtitle: 'Schedule • Bus • Hymns & Materials • Preparation',
      caption: 'Scan → enter your name → open the participant menu',
      note: 'Participants sign in through the participant-only panel (no team/committee list), then go to the participant Home.'
    }
  }
};
import { EDUCATION_LABELS, formatBirthDate } from '../lib/ecard.js';
import { copyToClipboard, downloadFile, relativeTime } from '../lib/utils.js';

function qrSvg(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true });
}

// Poster QR siap cetak (PNG 1200×1600) — digambar di canvas
async function posterPng(url, title, subtitle, caption) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 1600;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F6EEDF';
  ctx.fillRect(0, 0, 1200, 1600);
  ctx.fillStyle = '#13235B';
  ctx.fillRect(0, 0, 1200, 330);
  ctx.fillStyle = '#E8692E';
  ctx.fillRect(0, 320, 1200, 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8692E';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('S P P N   2 0 2 6', 600, 90);
  ctx.fillStyle = '#fff';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(title, 600, 185);
  ctx.font = '600 36px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(subtitle, 600, 250);
  const size = 760;
  const cell = Math.floor(size / (n + 8));
  const real = cell * (n + 8);
  const x0 = (1200 - real) / 2;
  const y0 = 420;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x0, y0, real, real);
  ctx.fillStyle = '#13235B';
  for (let r = 0; r < n; r += 1) for (let col = 0; col < n; col += 1) if (qr.isDark(r, col)) ctx.fillRect(x0 + (col + 4) * cell, y0 + (r + 4) * cell, cell, cell);
  ctx.fillStyle = '#13235B';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(L('Pindai dengan kamera HP', 'Scan with your phone camera'), 600, y0 + real + 90);
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(caption, 600, y0 + real + 150);
  ctx.fillStyle = '#E8692E';
  ctx.font = '700 32px ui-monospace, monospace';
  ctx.fillText(url.replace(/^https?:\/\//, ''), 600, y0 + real + 215);
  return new Promise((resolve) => c.toBlob(resolve, 'image/png'));
}

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // cegah injeksi formula spreadsheet
  return `"${s.replace(/"/g, '""')}"`;
};

export default function InterestAdmin() {
  const [view, setView] = useState('rekap');
  return (
    <div className="space-y-4">
      <Segmented
        options={[
          { id: 'rekap', label: L('QR & Rekap', 'QR & summary'), icon: ClipboardList },
          { id: 'form', label: L('Atur Formulir', 'Edit form'), icon: Settings2 }
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'form' ? (
        <Suspense fallback={<EmptyState>{L('Memuat editor formulir...', 'Loading form editor...')}</EmptyState>}>
          <InterestFormEditor />
        </Suspense>
      ) : (
        <InterestRecap />
      )}
    </div>
  );
}

function InterestRecap() {
  const { store, toast, shared } = useApp();
  const form = shared.interestForm;
  const [target, setTarget] = useState('ftti');
  const targets = useMemo(() => Object.fromEntries(Object.entries(QR_TARGETS).filter(([, t]) => !t.external || form.register?.enabled)), [form.register?.enabled]);
  const qrInfo = targets[target] || QR_TARGETS.ftti;
  const url = qrInfo.external ? form.register.url : `${window.location.origin}/${qrInfo.hash}`;
  const svg = useMemo(() => qrSvg(url), [url]);
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [driveOn, setDriveOn] = useState(false);
  const bulk = useBulkCards(items, form, setItems);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await store.listInterest();
    setLoading(false);
    if (!res?.ok) return toast(res?.error || L('Gagal memuat data minat.', 'Failed to load interest data.'));
    setItems(res.items || []);
    setDriveOn(Boolean(res.drive?.on));
  }, [store, toast]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (items || []).filter((x) => !s || [x.name, x.local, x.cardNo, x.wa, x.efataId, x.school, x.hall].some((t) => String(t || '').toLowerCase().includes(s)));
  }, [items, q]);

  // Nomor WA yang sama di lebih dari satu kartu (mis. nama ditulis berbeda) → koordinator memeriksa
  const dupWa = useMemo(() => {
    const seen = {};
    for (const x of items || []) {
      const w = String(x.owa || x.wa || '').replace(/\D/g, '').replace(/^0/, '62');
      if (w.length >= 9) seen[w] = (seen[w] || 0) + 1;
    }
    return new Set(Object.keys(seen).filter((w) => seen[w] > 1));
  }, [items]);
  const isDup = (x) => dupWa.has(String(x.owa || x.wa || '').replace(/\D/g, '').replace(/^0/, '62'));

  const stats = useMemo(() => {
    const all = items || [];
    return {
      total: all.length,
      sma: all.filter((x) => form.co.eligible.includes(x.education)).length,
      co: all.filter((x) => x.joinCO).length
    };
  }, [items, form]);

  const exportCsv = () => {
    const extra = answerColumns(form, items);
    const lb = form.labels;
    // Urutan kolom mengikuti Kartu Minat cetak, lalu data tambahan aplikasi
    const header = [
      L('No Kartu', 'Card no.'),
      tr(lb.efataId),
      tr(lb.name),
      tr(lb.gender),
      tr(lb.birthDate),
      tr(lb.local),
      tr(lb.hall),
      tr(lb.wa),
      tr(lb.education),
      tr(lb.school),
      tr(lb.major),
      tr(lb.semester),
      tr(lb.entryYear),
      L('Perkiraan Masuk FTTI (JAN/JUN)', 'Expected FTTI intake (JAN/JUN)'),
      L('Tahun Masuk FTTI', 'FTTI intake year'),
      tr(lb.regYear),
      tr(lb.pledgeDate),
      L('Pernyataan Ditandatangani', 'Statement Signed'),
      L('Ada Foto', 'Has Photo'),
      L('Berkas Drive', 'Drive File'),
      tr(form.co.title),
      ...extra.map((c) => tr(c.label)),
      L('Diisi Oleh', 'Filled in by'),
      L('Tanggal', 'Date')
    ];
    const rows = (items || []).map((x) => [
      x.cardNo,
      x.efataId || '',
      x.name,
      x.gender === 'saudari' ? L('Perempuan (Saudari)', 'Female (Sister)') : L('Laki-laki (Saudara)', 'Male (Brother)'),
      x.birthDate || '',
      x.local,
      x.hall || '',
      x.wa,
      tr(x.educationLabel || EDUCATION_LABELS[x.education] || x.education),
      x.school || '',
      x.major || '',
      x.semester || '',
      x.entryYear || '',
      x.intake ? x.intake.toUpperCase() : '',
      x.trainingYear,
      x.regYear,
      x.at ? new Date(x.at + 7 * 3600_000).toISOString().slice(0, 10) : '',
      x.pledge ? L('Ya', 'Yes') : L('Tidak', 'No'),
      x.hasPhoto ? L('Ya', 'Yes') : L('Tidak', 'No'),
      x.drive?.ok ? `${x.drive.folder === 'sister' ? 'Sister' : 'Brother'}/${x.drive.name || ''}` : '',
      x.joinCO ? L('Ya', 'Yes') : L('Tidak', 'No'),
      ...extra.map((c) => (x.answers?.[c.id] === true ? L('Ya', 'Yes') : x.answers?.[c.id] ?? '')),
      x.by,
      new Date(x.updatedAt || x.at).toLocaleString(locale())
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
    downloadFile(`minat-ftti-sppn-2026-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
  };

  const downloadPoster = async () => {
    const blob = await posterPng(url, L(qrInfo.title, qrInfo.en.title), L(qrInfo.subtitle, qrInfo.en.subtitle), L(qrInfo.caption, qrInfo.en.caption));
    if (!blob) return toast(L('Gagal membuat poster.', 'Failed to create poster.'));
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = qrInfo.file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <Glass className="p-5 sm:p-6 xl:col-span-4">
        <CardHeader icon={QrCode} gradient="from-amber-400 to-orange-600" title={L('QR untuk Peserta', 'QR for participants')}
          subtitle={L('Cetak & pasang di FTT Corner / meja registrasi. Peserta memindai dengan kamera HP.', 'Print & put it up at FTT Corner / the registration desk. Participants scan it with their phone camera.')}
        />
        <Segmented
          className="mt-3 w-full"
          options={Object.entries(targets).map(([id, t]) => ({ id, label: L(t.label, t.en.label) }))}
          value={targets[target] ? target : 'ftti'}
          onChange={setTarget}
        />
        <div className="mx-auto mt-4 w-full max-w-[260px] rounded-3xl bg-white p-3 shadow-lg" aria-label={L(`Kode QR menuju ${qrInfo.label}`, `QR code to ${qrInfo.en.label}`)} dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="mt-3 break-all rounded-2xl bg-slate-500/10 px-3 py-2 text-center font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{url}</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn variant="warning" icon={Printer} className="whitespace-nowrap px-3" onClick={downloadPoster}>
            Poster PNG
          </Btn>
          <Btn
            variant="ghost"
            icon={Copy}
            className="whitespace-nowrap px-3"
            onClick={async () => {
              const ok = await copyToClipboard(url);
              toast(ok ? L('Tautan disalin.', 'Link copied.') : L('Gagal menyalin tautan.', 'Failed to copy link.'));
            }}
          >
            {L('Salin Link', 'Copy link')}
          </Btn>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {L(qrInfo.note, qrInfo.en.note)}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {L('Tim pelayanan/panitia masuk lewat', 'The serving team/committee signs in at')} <b className="font-mono">{window.location.host}/#/tim</b>{' '}
          {L('(panel tim tidak tampil di QR peserta).', '(the team panel is not shown in the participant QR).')}
        </p>
      </Glass>

      <Glass className="p-5 sm:p-6 xl:col-span-8">
        <CardHeader
          icon={HeartHandshake}
          gradient="from-amber-400 to-orange-600"
          title={L('Rekap Data Minat', 'Interest data summary')}
          subtitle={L('Data privat — hanya Koordinator yang dapat membaca, termasuk foto & tanda tangan.', 'Private data — only the Coordinator can read it, including photos & signatures.')}
          right={
            <div className="flex gap-1.5">
              <IconBtn icon={loading ? Loader2 : RefreshCw} label={L('Muat ulang', 'Reload')} onClick={load} />
              <Btn size="sm" variant="success" icon={FileSpreadsheet} disabled={!items?.length} onClick={exportCsv}>
                CSV
              </Btn>
            </div>
          }
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn size="sm" variant="soft" icon={bulk.progress ? Loader2 : FolderDown} disabled={!list.length || Boolean(bulk.progress)} onClick={() => bulk.downloadAll(list)}>
            {L(`Unduh ${list.length} Kartu (ZIP)`, `Download ${list.length} Cards (ZIP)`)}
          </Btn>
          {driveOn && (
            <Btn size="sm" variant="sky" icon={bulk.progress ? Loader2 : CloudUpload} disabled={!items?.length || Boolean(bulk.progress)} onClick={() => bulk.sendAll((items || []).filter((x) => !x.drive?.ok))}>
              {L(`Kirim ke Drive (${(items || []).filter((x) => !x.drive?.ok).length} belum)`, `Send to Drive (${(items || []).filter((x) => !x.drive?.ok).length} pending)`)}
            </Btn>
          )}
          {bulk.progress && (
            <span className="self-center text-sm font-bold text-slate-600 dark:text-slate-300">
              {bulk.progress.label} {bulk.progress.done}/{bulk.progress.total}…
            </span>
          )}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            [Users, L('Total Minat', 'Total interest'), stats.total],
            [GraduationCap, L('Jenjang Grup', 'Group level'), stats.sma],
            [HeartHandshake, tr(form.co.title), stats.co]
          ].map(([Ic, l, v]) => (
            <Inset key={l} className="p-3 text-center">
              <Ic className="mx-auto h-5 w-5 text-orange-500" />
              <div className="mt-1 text-2xl font-black tabular-nums text-slate-900 dark:text-white">{v}</div>
              <div className="text-[11px] font-bold uppercase leading-tight tracking-wide text-slate-500 dark:text-slate-400">{l}</div>
            </Inset>
          ))}
        </div>
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <TextInput className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Cari nama, lokal, no. kartu, WA...', 'Search name, locality, card no., WA...')} />
        </div>
        <div className="mt-3 space-y-2">
          {items === null && loading && <EmptyState>{L('Memuat data...', 'Loading data...')}</EmptyState>}
          {items && list.length === 0 && <EmptyState>{items.length ? L('Tidak ada yang cocok.', 'No matches.') : L('Belum ada peserta yang mengisi minat.', 'No participants have filled in the interest form yet.')}</EmptyState>}
          {list.map((x) => (
            <Inset key={x.id} className="flex items-start gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-extrabold text-slate-900 dark:text-white">{x.name}</span>
                  <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">{x.gender === 'saudari' ? L('Saudari', 'Sister') : L('Saudara', 'Brother')}</Pill>
                  {x.joinCO && <Pill className="bg-orange-500/15 text-orange-700 dark:text-orange-300">{tr(form.co.title)}</Pill>}
                  {x.pledge && <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{L('Ditandatangani', 'Signed')}</Pill>}
                  {x.hasPhoto && (
                    <Pill className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                      <Camera className="h-3 w-3" /> {L('Foto', 'Photo')}
                    </Pill>
                  )}
                  <DriveBadge drive={x.drive} />
                  {isDup(x) && (
                    <span title={L('Nomor WhatsApp ini dipakai di lebih dari satu kartu. Periksa apakah orangnya sama, lalu hapus yang dobel.', 'This WhatsApp number is used on more than one card. Check whether it is the same person, then delete the duplicate.')}>
                      <Pill className="bg-rose-500/15 text-rose-700 dark:text-rose-300">{L('Cek ganda', 'Check duplicate')}</Pill>
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  {L('Lokal', 'Locality')} {x.local}
                  {x.hall ? ` (${x.hall})` : ''} • {tr(x.educationLabel || EDUCATION_LABELS[x.education] || x.education)} • {L('Daftar', 'Applied')} {x.regYear} → FTTI{' '}
                  <b>
                    {x.intake ? `${x.intake.toUpperCase()} ` : ''}
                    {x.trainingYear}
                  </b>
                </div>
                {(x.birthDate || x.school || x.efataId) && (
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {[x.efataId && `Efata ${x.efataId}`, x.birthDate && `${L('Lahir', 'Born')} ${formatBirthDate(x.birthDate)}`, [x.school, x.major, x.semester].filter(Boolean).join(', '), x.entryYear && `${L('Masuk kuliah', 'Uni entry')} ${x.entryYear}`]
                      .filter(Boolean)
                      .join(' • ')}
                  </div>
                )}
                {x.answers && Object.keys(x.answers).length > 0 && (
                  <div className="mt-1 space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {answerColumns(form, [x])
                      .filter((c) => x.answers[c.id] !== undefined)
                      .map((c) => (
                        <div key={c.id} className="line-clamp-2">
                          <b>{tr(c.label)}:</b> {x.answers[c.id] === true ? L('Ya', 'Yes') : String(x.answers[c.id])}
                        </div>
                      ))}
                  </div>
                )}
                <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {x.cardNo}
                  {x.wa ? ` • WA ${x.wa}` : ''} • {relativeTime(x.updatedAt || x.at)}
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <IconBtn icon={IdCard} label={L(`Lihat kartu ${x.name}`, `View card of ${x.name}`)} className="h-9 w-9" onClick={() => setViewing(x)} />
                <IconBtn icon={Trash2} label={L(`Hapus data ${x.name}`, `Delete data of ${x.name}`)} tone="danger" className="h-9 w-9" onClick={() => setToDelete(x)} />
              </div>
            </Inset>
          ))}
        </div>
      </Glass>

      <DrivePanel className="xl:col-span-12" />

      <CardViewer
        item={viewing}
        form={form}
        driveOn={driveOn}
        onClose={() => setViewing(null)}
        onDriveDone={(id, drive) => setItems((all) => (all || []).map((x) => (x.id === id ? { ...x, drive } : x)))}
      />

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={L('Hapus Data Minat?', 'Delete interest data?')}
        icon={Trash2}
        gradient="from-rose-500 to-red-600"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setToDelete(null)}>
              {L('Batal', 'Cancel')}
            </Btn>
            <Btn
              variant="danger"
              icon={Trash2}
              onClick={async () => {
                const target = toDelete;
                setToDelete(null);
                const res = await store.deleteInterest(target.id);
                if (!res?.ok) return toast(res?.error || L('Gagal menghapus.', 'Failed to delete.'));
                setItems((list) => (list || []).filter((x) => x.id !== target.id));
                if (res.driveError) {
                  toast(L(`Data ${target.name} dihapus, tetapi file di Drive gagal dihapus: ${res.driveError}${res.driveFile ? ` (${res.driveFile})` : ''}`, `Data of ${target.name} deleted, but the Drive file could not be deleted: ${res.driveError}${res.driveFile ? ` (${res.driveFile})` : ''}`));
                } else if (res.driveRemoved > 0) {
                  toast(L(`Data minat ${target.name} dihapus, e-card di Drive dipindah ke Sampah.`, `Interest data of ${target.name} deleted; the e-card in Drive was moved to Trash.`));
                } else {
                  toast(L(`Data minat ${target.name} dihapus.`, `Interest data of ${target.name} deleted.`));
                }
              }}
            >
              {L('Hapus', 'Delete')}
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          {L('Data', 'The data of')} <b>{toDelete?.name}</b> ({toDelete?.cardNo}){' '}
          {L('akan dihapus dari rekap, termasuk foto & tanda tangan. Bila Google Drive tersambung, e-card di Drive ikut dipindah ke Sampah. E-card yang sudah diunduh peserta tetap ada di perangkat mereka.', 'will be removed from the summary, including the photo & signature. If Google Drive is connected, the e-card in Drive is moved to Trash too. E-cards participants already downloaded stay on their devices.')}
        </p>
      </Modal>
    </div>
  );
}

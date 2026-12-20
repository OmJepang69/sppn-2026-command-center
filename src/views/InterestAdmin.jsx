// Admin Studio → Minat FTTI: poster QR untuk dipindai peserta, rekap data minat, ekspor CSV.
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { QrCode, Copy, RefreshCw, Trash2, FileSpreadsheet, Search, Users, GraduationCap, HeartHandshake, Loader2, Printer, Settings2, ClipboardList } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { useApp } from '../context.js';
import { Glass, Btn, IconBtn, CardHeader, Pill, TextInput, EmptyState, Inset, Modal, Segmented } from '../components/ui.jsx';
import { answerColumns } from '../../shared/forms.js';

const InterestFormEditor = lazy(() => import('./InterestFormEditor.jsx'));

const QR_TARGETS = {
  ftti: { hash: '#/ftti', label: 'Formulir Minat FTTI', title: 'MINAT FTTI', subtitle: 'Pelatihan Sepenuh Waktu Indonesia', caption: 'Masuk sebagai Peserta → isi data minat → unduh e-card Kartu Minat', file: 'poster-qr-minat-ftti.png', note: 'Peserta masuk lewat panel khusus peserta, lalu langsung diarahkan ke formulir Minat FTTI.' },
  peserta: { hash: '#/peserta', label: 'Halaman Peserta', title: 'PANEL PESERTA', subtitle: 'Jadwal • Bus • Kidung & Materi • Persiapan', caption: 'Pindai → tulis nama → buka menu khusus peserta', file: 'poster-qr-peserta-sppn.png', note: 'Peserta masuk lewat panel khusus peserta (tanpa daftar tim/panitia) lalu ke Beranda peserta.' }
};
import { EDUCATION_LABELS } from '../lib/ecard.js';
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
  ctx.fillText('Pindai dengan kamera HP', 600, y0 + real + 90);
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
          { id: 'rekap', label: 'QR & Rekap', icon: ClipboardList },
          { id: 'form', label: 'Atur Formulir', icon: Settings2 }
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'form' ? (
        <Suspense fallback={<EmptyState>Memuat editor formulir...</EmptyState>}>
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
  const qrInfo = QR_TARGETS[target];
  const url = `${window.location.origin}/${qrInfo.hash}`;
  const svg = useMemo(() => qrSvg(url), [url]);
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await store.listInterest();
    setLoading(false);
    if (!res?.ok) return toast(res?.error || 'Gagal memuat data minat.');
    setItems(res.items || []);
  }, [store, toast]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (items || []).filter((x) => !s || [x.name, x.local, x.cardNo, x.wa].some((t) => String(t || '').toLowerCase().includes(s)));
  }, [items, q]);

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
    const header = ['No Kartu', 'Nama', 'Saudara/Saudari', 'Asal Lokal', 'Jenjang', 'Tahun Mendaftar', 'Tahun Masuk Pelatihan', form.co.title, 'WhatsApp', ...extra.map((c) => c.label), 'Diisi Oleh', 'Tanggal'];
    const rows = (items || []).map((x) => [
      x.cardNo,
      x.name,
      x.gender === 'saudari' ? 'Saudari' : 'Saudara',
      x.local,
      x.educationLabel || EDUCATION_LABELS[x.education] || x.education,
      x.regYear,
      x.trainingYear,
      x.joinCO ? 'Ya' : 'Tidak',
      x.wa,
      ...extra.map((c) => (x.answers?.[c.id] === true ? 'Ya' : x.answers?.[c.id] ?? '')),
      x.by,
      new Date(x.updatedAt || x.at).toLocaleString('id-ID')
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
    downloadFile(`minat-ftti-sppn-2026-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
  };

  const downloadPoster = async () => {
    const blob = await posterPng(url, qrInfo.title, qrInfo.subtitle, qrInfo.caption);
    if (!blob) return toast('Gagal membuat poster.');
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
        <CardHeader icon={QrCode} gradient="from-amber-400 to-orange-600" title="QR untuk Peserta" subtitle="Cetak & pasang di FTT Corner / meja registrasi. Peserta memindai dengan kamera HP." />
        <Segmented
          className="mt-3 w-full"
          options={Object.entries(QR_TARGETS).map(([id, t]) => ({ id, label: t.label }))}
          value={target}
          onChange={setTarget}
        />
        <div className="mx-auto mt-4 w-full max-w-[260px] rounded-3xl bg-white p-3 shadow-lg" aria-label={`Kode QR menuju ${qrInfo.label}`} dangerouslySetInnerHTML={{ __html: svg }} />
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
              toast(ok ? 'Tautan disalin.' : 'Gagal menyalin tautan.');
            }}
          >
            Salin Link
          </Btn>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {qrInfo.note}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Tim pelayanan/panitia masuk lewat <b className="font-mono">{window.location.host}/#/tim</b> (panel tim tidak tampil di QR peserta).
        </p>
      </Glass>

      <Glass className="p-5 sm:p-6 xl:col-span-8">
        <CardHeader
          icon={HeartHandshake}
          gradient="from-amber-400 to-orange-600"
          title="Rekap Data Minat"
          subtitle="Data privat — hanya Koordinator yang dapat membaca. Foto tidak tersimpan di server."
          right={
            <div className="flex gap-1.5">
              <IconBtn icon={loading ? Loader2 : RefreshCw} label="Muat ulang" onClick={load} />
              <Btn size="sm" variant="success" icon={FileSpreadsheet} disabled={!items?.length} onClick={exportCsv}>
                CSV
              </Btn>
            </div>
          }
        />
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            [Users, 'Total Minat', stats.total],
            [GraduationCap, 'Jenjang Grup', stats.sma],
            [HeartHandshake, form.co.title, stats.co]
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
          <TextInput className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, lokal, no. kartu, WA..." />
        </div>
        <div className="mt-3 space-y-2">
          {items === null && loading && <EmptyState>Memuat data...</EmptyState>}
          {items && list.length === 0 && <EmptyState>{items.length ? 'Tidak ada yang cocok.' : 'Belum ada peserta yang mengisi minat.'}</EmptyState>}
          {list.map((x) => (
            <Inset key={x.id} className="flex items-start gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-extrabold text-slate-900 dark:text-white">{x.name}</span>
                  <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">{x.gender === 'saudari' ? 'Saudari' : 'Saudara'}</Pill>
                  {x.joinCO && <Pill className="bg-orange-500/15 text-orange-700 dark:text-orange-300">{form.co.title}</Pill>}
                </div>
                <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  Lokal {x.local} • {x.educationLabel || EDUCATION_LABELS[x.education] || x.education} • Daftar {x.regYear} → Pelatihan <b>{x.trainingYear}</b>
                </div>
                {x.answers && Object.keys(x.answers).length > 0 && (
                  <div className="mt-1 space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {answerColumns(form, [x])
                      .filter((c) => x.answers[c.id] !== undefined)
                      .map((c) => (
                        <div key={c.id} className="line-clamp-2">
                          <b>{c.label}:</b> {x.answers[c.id] === true ? 'Ya' : String(x.answers[c.id])}
                        </div>
                      ))}
                  </div>
                )}
                <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {x.cardNo}
                  {x.wa ? ` • WA ${x.wa}` : ''} • {relativeTime(x.updatedAt || x.at)}
                </div>
              </div>
              <IconBtn icon={Trash2} label={`Hapus data ${x.name}`} tone="danger" className="h-9 w-9 shrink-0" onClick={() => setToDelete(x)} />
            </Inset>
          ))}
        </div>
      </Glass>

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Hapus Data Minat?"
        icon={Trash2}
        gradient="from-rose-500 to-red-600"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setToDelete(null)}>
              Batal
            </Btn>
            <Btn
              variant="danger"
              icon={Trash2}
              onClick={async () => {
                const target = toDelete;
                setToDelete(null);
                const res = await store.deleteInterest(target.id);
                if (!res?.ok) return toast(res?.error || 'Gagal menghapus.');
                setItems((list) => (list || []).filter((x) => x.id !== target.id));
                toast(`Data minat ${target.name} dihapus.`);
              }}
            >
              Hapus
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Data <b>{toDelete?.name}</b> ({toDelete?.cardNo}) akan dihapus dari rekap. E-card yang sudah diunduh peserta tetap ada di perangkat mereka.
        </p>
      </Modal>
    </div>
  );
}

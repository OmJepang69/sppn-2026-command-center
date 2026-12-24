// Kartu Minat untuk Koordinator: lihat e-card lengkap (foto + tanda tangan), unduh satu / semua (ZIP),
// kirim ke Google Drive, dan atur sambungan Drive (Apps Script milik panitia).
import React, { useEffect, useMemo, useState } from 'react';
import { Download, Loader2, CloudUpload, Copy, CheckCircle2, AlertTriangle, KeyRound, FolderOpen, Link2, PlugZap } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, Inset, Modal, Field } from '../components/ui.jsx';
import { renderEcard } from '../lib/ecard.js';
import { makeZip } from '../lib/zip.js';
import { cardFileName, cardFolder, CARD_FOLDER_NAMES } from '../../shared/forms.js';
import { copyToClipboard, relativeTime } from '../lib/utils.js';
import { L } from '../lib/i18n.js';

// Gambar satu kartu menjadi PNG (data URL) — memakai foto & tanda tangan dari penyimpanan privat
export async function cardPng(store, item, form) {
  const res = await store.fetchInterestMedia(item.id);
  const media = res?.ok ? res.media || {} : {};
  const c = document.createElement('canvas');
  await renderEcard(c, { item, photo: media.photo || '', signature: media.signature || '', form });
  return c.toDataURL('image/png');
}

const dataUrlBytes = (url) => {
  const bin = atob(url.split(',')[1] || '');
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

export function DriveBadge({ drive }) {
  if (!drive) return null;
  return drive.ok ? (
    <Pill className="bg-sky-500/15 text-sky-700 dark:text-sky-300">
      <CheckCircle2 className="h-3 w-3" /> Drive
    </Pill>
  ) : (
    <span title={drive.error || ''}>
      <Pill className="bg-rose-500/15 text-rose-700 dark:text-rose-300">
        <AlertTriangle className="h-3 w-3" /> {L('Drive gagal', 'Drive failed')}
      </Pill>
    </span>
  );
}

// ---------------- Pratinjau satu kartu ----------------
export function CardViewer({ item, form, driveOn, onClose, onDriveDone }) {
  const { store, toast } = useApp();
  const [png, setPng] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    setPng('');
    if (item) cardPng(store, item, form).then((u) => alive && setPng(u)).catch(() => toast(L('Gagal menggambar kartu.', 'Failed to draw the card.')));
    return () => {
      alive = false;
    };
  }, [item, form, store, toast]);

  const download = () => {
    const a = document.createElement('a');
    a.href = png;
    a.download = cardFileName(item);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const toDrive = async () => {
    setSending(true);
    const res = await store.uploadInterestCard(item.id, png);
    setSending(false);
    if (!res?.ok) return toast(res?.error || L('Gagal mengirim ke Drive.', 'Failed to send to Drive.'));
    if (res.skipped) return toast(L('Sambungan Google Drive belum aktif.', 'The Google Drive connection is not active yet.'));
    onDriveDone?.(item.id, res.drive);
    toast(L(`Kartu ${item.name} tersimpan di Drive (${CARD_FOLDER_NAMES[cardFolder(item)]}).`, `${item.name}'s card saved to Drive (${CARD_FOLDER_NAMES[cardFolder(item)]}).`));
  };

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      size="lg"
      title={item ? `${item.name} · ${item.cardNo}` : ''}
      icon={FolderOpen}
      gradient="from-[#001639] to-[#2456C7]"
      footer={
        <>
          {driveOn && (
            <Btn variant="sky" icon={sending ? Loader2 : CloudUpload} disabled={!png || sending} onClick={toDrive}>
              {L('Kirim ke Drive', 'Send to Drive')}
            </Btn>
          )}
          <Btn variant="warning" icon={Download} disabled={!png} onClick={download}>
            {L('Unduh PNG', 'Download PNG')}
          </Btn>
        </>
      }
    >
      {png ? (
        <img src={png} alt={L(`Kartu minat ${item?.name}`, `Interest card of ${item?.name}`)} className="w-full rounded-2xl shadow-xl ring-1 ring-black/5" />
      ) : (
        <div className="flex aspect-[7/4] w-full items-center justify-center rounded-2xl bg-slate-200/60 text-slate-500 dark:bg-white/5">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}
      {item && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {L('Nama berkas', 'File name')}: <span className="font-mono">{CARD_FOLDER_NAMES[cardFolder(item)]}/{cardFileName(item)}</span>
          {item.drive?.ok ? ` • ${L('di Drive', 'in Drive')} ${relativeTime(item.drive.at)}` : ''}
        </p>
      )}
    </Modal>
  );
}

// ---------------- Unduh semua (ZIP) & kirim massal ke Drive ----------------
export function useBulkCards(items, form, setItems) {
  const { store, toast } = useApp();
  const [progress, setProgress] = useState(null); // { label, done, total }

  const downloadAll = async (list) => {
    if (!list?.length) return;
    const files = [];
    setProgress({ label: L('Menyiapkan ZIP', 'Preparing ZIP'), done: 0, total: list.length });
    for (const [i, it] of list.entries()) {
      try {
        files.push({ name: `${CARD_FOLDER_NAMES[cardFolder(it)]}/${cardFileName(it)}`, data: dataUrlBytes(await cardPng(store, it, form)) });
      } catch {
        /* lewati kartu yang gagal digambar */
      }
      setProgress({ label: L('Menyiapkan ZIP', 'Preparing ZIP'), done: i + 1, total: list.length });
    }
    const blob = makeZip(files);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kartu-minat-ftti-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setProgress(null);
    toast(L(`${files.length} kartu diunduh dalam ZIP (folder Brother & Sister).`, `${files.length} cards downloaded as ZIP (Brother & Sister folders).`));
  };

  const sendAll = async (list) => {
    if (!list?.length) return toast(L('Semua kartu sudah ada di Drive.', 'All cards are already in Drive.'));
    let ok = 0;
    let failed = 0;
    setProgress({ label: L('Mengirim ke Drive', 'Sending to Drive'), done: 0, total: list.length });
    for (const [i, it] of list.entries()) {
      const res = await store.uploadInterestCard(it.id, await cardPng(store, it, form).catch(() => ''));
      if (res?.ok && res.drive) {
        ok++;
        setItems((all) => (all || []).map((x) => (x.id === it.id ? { ...x, drive: res.drive } : x)));
      } else {
        failed++;
        if (res?.skipped) break;
      }
      setProgress({ label: L('Mengirim ke Drive', 'Sending to Drive'), done: i + 1, total: list.length });
    }
    setProgress(null);
    toast(failed ? L(`${ok} terkirim, ${failed} gagal. Periksa sambungan Drive.`, `${ok} sent, ${failed} failed. Check the Drive connection.`) : L(`${ok} kartu terkirim ke Drive.`, `${ok} cards sent to Drive.`));
  };

  return { progress, downloadAll, sendAll };
}

// ---------------- Pengaturan Google Drive ----------------
const folderIdOf = (text) => {
  const s = String(text || '').trim();
  const m = /\/folders\/([A-Za-z0-9_-]{10,80})/.exec(s) || /[?&]id=([A-Za-z0-9_-]{10,80})/.exec(s);
  return m ? m[1] : /^[A-Za-z0-9_-]{10,80}$/.test(s) ? s : '';
};

function scriptCode(secret, rootId) {
  return `// SPPN 2026 — penerima e-card Kartu Minat → Google Drive (subfolder Brother / Sister)
// Tempel seluruh kode ini di script.google.com, lalu Deploy sebagai Aplikasi web.
const SECRET = '${secret}';
const ROOT_FOLDER_ID = '${rootId}';
const SUBFOLDERS = { brother: 'Brother', sister: 'Sister' };
const VERSION = 2; // 2: mendukung hapus otomatis

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return reply({ ok: false, error: 'unauthorized' });
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
    if (d.ping) {
      return reply({ ok: true, version: VERSION, folders: [root.getName()].concat(Object.keys(SUBFOLDERS).map(function (k) { return sub(root, SUBFOLDERS[k]).getName(); })) });
    }
    // Data peserta dihapus koordinator → kartunya dipindah ke Sampah Drive
    if (d.action === 'delete') {
      const gone = String(d.remove || '').replace(/[^A-Za-z0-9-]/g, '');
      if (!/^FTTI-\\d{4}-[A-Za-z0-9-]+$/.test(gone)) return reply({ ok: false, error: 'nomor kartu tidak valid' });
      return reply({ ok: true, removed: trashCard(root, gone) });
    }
    const card = String(d.cardNo || '').replace(/[^A-Za-z0-9-]/g, '');
    if (!card) return reply({ ok: false, error: 'nomor kartu kosong' });
    // Versi lama kartu yang sama dibuang (juga bila jenis kelamin diganti)
    trashCard(root, card);
    const folder = sub(root, SUBFOLDERS[d.folder] || SUBFOLDERS.brother);
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mime || 'image/png', d.fileName || card + '.png');
    const file = folder.createFile(blob);
    return reply({ ok: true, id: file.getId() });
  } catch (err) {
    return reply({ ok: false, error: String((err && err.message) || err) });
  }
}

function trashCard(root, card) {
  let n = 0;
  Object.keys(SUBFOLDERS).forEach(function (k) {
    const it = sub(root, SUBFOLDERS[k]).searchFiles("title contains '" + card + "' and trashed = false");
    while (it.hasNext()) {
      const f = it.next();
      // hanya file yang namanya berakhir dengan nomor kartu persis (bukan nomor lain yang mirip)
      if (f.getName().indexOf(' - ' + card + '.png') === f.getName().length - card.length - 7) { f.setTrashed(true); n++; }
    }
  });
  return n;
}

function sub(root, name) {
  const it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`;
}

export function DrivePanel({ className }) {
  const { store, toast } = useApp();
  const [cfg, setCfg] = useState(null);
  const [url, setUrl] = useState('');
  const [root, setRoot] = useState('');
  const [busy, setBusy] = useState('');
  const [folders, setFolders] = useState([]);

  useEffect(() => {
    store.getDriveConfig().then((res) => {
      if (!res?.ok) return;
      setCfg(res.drive);
      setUrl(res.drive?.url || '');
      setRoot(res.drive?.rootId ? `https://drive.google.com/drive/folders/${res.drive.rootId}` : '');
    });
  }, [store]);

  const rootId = folderIdOf(root);
  const code = useMemo(() => (cfg?.secret && rootId ? scriptCode(cfg.secret, rootId) : ''), [cfg, rootId]);

  const save = async (extra, label) => {
    setBusy(label);
    const res = await store.saveDriveConfig({ url: url.trim(), rootId, ...extra });
    setBusy('');
    if (res?.drive) setCfg(res.drive);
    if (!res?.ok) return toast(res?.error || L('Gagal menyimpan.', 'Failed to save.'));
    if (res.folders?.length) setFolders(res.folders);
    return res;
  };

  // Kunci rahasia dibuat server saat pertama kali disimpan
  const prepare = async () => {
    if (!rootId) return toast(L('Tempel tautan folder Drive utama terlebih dahulu.', 'Paste the main Drive folder link first.'));
    await save({}, 'prepare');
  };

  return (
    <Glass className={className}>
      <div className="p-5 sm:p-6">
        <CardHeader
          icon={CloudUpload}
          gradient="from-sky-500 to-indigo-600"
          title={L('Unggah Otomatis ke Google Drive', 'Automatic upload to Google Drive')}
          subtitle={L('Setiap peserta selesai mengisi, e-card (PNG) dikirim ke folder Brother / Sister.', 'Each time a participant finishes, the e-card (PNG) is sent to the Brother / Sister folder.')}
          right={
            cfg?.on ? (
              <Pill className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> {L('Aktif', 'Active')}
              </Pill>
            ) : (
              <Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">{L('Belum aktif', 'Not active')}</Pill>
            )
          }
        />
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <Field label={L('1. Tautan folder Drive utama', '1. Main Drive folder link')}>
              <TextInput value={root} onChange={(e) => setRoot(e.target.value)} placeholder="https://drive.google.com/drive/folders/…" />
            </Field>
            <Inset className="p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <b>{L('Penting:', 'Important:')}</b>{' '}
              {L(
                'atur akses folder menjadi "Dibatasi" (bukan "Siapa saja yang memiliki link") — kartu berisi foto, tanggal lahir & tanda tangan peserta. Subfolder Brother & Sister dipakai bila sudah ada, atau dibuat otomatis.',
                'set the folder access to "Restricted" (not "Anyone with the link") — cards contain participants’ photos, dates of birth & signatures. The Brother & Sister subfolders are used if present, or created automatically.'
              )}
            </Inset>
            {!code ? (
              <Btn variant="soft" icon={busy === 'prepare' ? Loader2 : KeyRound} disabled={!rootId || Boolean(busy)} onClick={prepare}>
                {L('Buat kode Apps Script', 'Create the Apps Script code')}
              </Btn>
            ) : (
              <div className="space-y-2">
                <div className="text-sm font-bold text-slate-600 dark:text-slate-300">{L('2. Pasang kode di Apps Script', '2. Install the code in Apps Script')}</div>
                <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <li>{L('Buka script.google.com dengan akun pemilik folder → Proyek baru → hapus isinya → tempel kode.', 'Open script.google.com with the folder owner’s account → New project → delete its content → paste the code.')}</li>
                  <li>{L('Deploy → Deployment baru → jenis Aplikasi web → Jalankan sebagai: Saya → Akses: Siapa saja → Deploy → izinkan akses Drive.', 'Deploy → New deployment → type Web app → Execute as: Me → Who has access: Anyone → Deploy → allow Drive access.')}</li>
                  <li>{L('Salin URL Aplikasi web (…/exec) ke kolom 3.', 'Copy the Web app URL (…/exec) into field 3.')}</li>
                  <li>{L('Memperbarui kode yang sudah ada? Tempel kode baru → Simpan → Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy. URL tetap sama.', 'Updating existing code? Paste the new code → Save → Deploy → Manage deployments → pencil icon → Version: New version → Deploy. The URL stays the same.')}</li>
                </ol>
                <div className="flex flex-wrap gap-2">
                  <Btn size="sm" variant="soft" icon={Copy} onClick={() => copyToClipboard(code).then(() => toast(L('Kode Apps Script disalin.', 'Apps Script code copied.')))}>
                    {L('Salin kode', 'Copy code')}
                  </Btn>
                  <Btn
                    size="sm"
                    variant="ghost"
                    icon={busy === 'regen' ? Loader2 : KeyRound}
                    disabled={Boolean(busy)}
                    onClick={async () => {
                      const res = await save({ regenerate: true, on: false }, 'regen');
                      if (res?.ok) toast(L('Kunci baru dibuat. Tempel ulang kode di Apps Script lalu deploy versi baru.', 'New key created. Paste the code into Apps Script again and deploy a new version.'));
                    }}
                  >
                    {L('Buat kunci baru', 'New key')}
                  </Btn>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {L('Kode berisi kunci rahasia: jangan dibagikan di grup atau disimpan di tempat umum.', 'The code contains a secret key: do not share it in groups or store it publicly.')}
                </p>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <Field label={L('3. URL Aplikasi web Apps Script', '3. Apps Script Web app URL')}>
              <TextInput value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Btn
                variant="warning"
                icon={busy === 'test' ? Loader2 : PlugZap}
                disabled={!code || !url.trim() || Boolean(busy)}
                onClick={async () => {
                  const res = await save({ test: true, on: true }, 'test');
                  if (res?.ok) toast(L('Tersambung! Unggahan otomatis aktif.', 'Connected! Automatic upload is active.'));
                }}
              >
                {L('Simpan & Tes', 'Save & Test')}
              </Btn>
              {cfg?.on && (
                <Btn variant="ghost" icon={busy === 'off' ? Loader2 : Link2} disabled={Boolean(busy)} onClick={() => save({ on: false }, 'off')}>
                  {L('Matikan', 'Turn off')}
                </Btn>
              )}
            </div>
            {folders.length > 0 && (
              <p className="text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="mr-1 inline h-4 w-4" />
                {L('Folder ditemukan:', 'Folders found:')} {folders.join(' › ')}
              </p>
            )}
            {cfg?.lastOkAt > 0 && !cfg?.lastError && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {L('Tes terakhir berhasil', 'Last successful test')} {relativeTime(cfg.lastOkAt)}
              </p>
            )}
            {cfg?.on && cfg.scriptVersion < 2 && (
              <p role="alert" className="rounded-2xl bg-amber-500/15 px-3 py-2 text-sm font-bold text-amber-800 dark:text-amber-200">
                {L(
                  'Kode Apps Script masih versi lama: hapus otomatis di Drive belum berfungsi. Salin kode terbaru (langkah 2), deploy sebagai versi baru (langkah 4), lalu klik Simpan & Tes.',
                  'The Apps Script code is an old version: automatic deletion in Drive does not work yet. Copy the latest code (step 2), deploy it as a new version (step 4), then click Save & Test.'
                )}
              </p>
            )}
            {cfg?.lastError && (
              <p role="alert" className="rounded-2xl bg-rose-500/10 px-3 py-2 text-sm font-bold text-rose-700 dark:text-rose-300">
                {cfg.lastError}
              </p>
            )}
          </div>
        </div>
      </div>
    </Glass>
  );
}

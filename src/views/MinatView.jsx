// MINAT FTTI — formulir minat persembahan diri (Pelatihan Sepenuh Waktu Indonesia)
// + e-card "Kartu Minat" yang dapat diunduh. Status: PROTOTIPE.
// Data teks dikirim ke node PRIVAT (hanya Koordinator yang dapat membaca rekap);
// FOTO tidak pernah meninggalkan perangkat — dipakai hanya untuk menggambar e-card.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HeartHandshake, Camera, Download, Share2, Pencil, Loader2, ShieldCheck, Sparkles, ImagePlus, Trash2, ArrowLeft, Info } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, Inset } from '../components/ui.jsx';
import { validateInterest } from '../../shared/forms.js';
import { EDUCATION_LABELS, prepareFormalPhoto, renderEcard, canvasToBlob, ecardFileName } from '../lib/ecard.js';
import { cx, readLocal, writeLocal, removeLocal } from '../lib/utils.js';

const LS_PHOTO = 'sppn_v3_interest_photo';

function Radio({ name, value, checked, onChange, children }) {
  return (
    <label
      className={cx(
        'flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 text-[15px] font-bold transition',
        checked
          ? 'border-transparent bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
          : 'border-slate-200 bg-white/70 text-slate-600 hover:border-amber-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
      )}
    >
      <input type="radio" className="sr-only" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      {children}
    </label>
  );
}

function Check({ checked, onChange, children, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-2xl px-1 py-1.5">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-orange-500" />
      <span className="text-[15px] leading-snug text-slate-700 dark:text-slate-200">{children}</span>
    </label>
  );
}

export default function MinatView() {
  const { personal, update, store, toast, isPeserta, go, shared } = useApp();
  const cfg = shared.interestForm;
  const L = cfg.labels;
  const saved = personal.interest || null;
  const year = new Date().getFullYear();
  const [editing, setEditing] = useState(!saved?.item);
  const [photo, setPhoto] = useState(() => readLocal(LS_PHOTO, ''));
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  const [form, setForm] = useState(() => {
    const it = saved?.item;
    return {
      name: it?.name || personal.profile.name || store.session?.name || '',
      gender: it?.gender || '',
      local: it?.local || '',
      education: it?.education || '',
      trainingYear: String(it?.trainingYear || year + 1),
      wa: it?.wa || '',
      joinCO: Boolean(it?.joinCO),
      answers: it?.answers && typeof it.answers === 'object' ? { ...it.answers } : {},
      consent: false
    };
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAnswer = (id, v) => setForm((f) => ({ ...f, answers: { ...f.answers, [id]: v } }));
  const years = useMemo(() => Array.from({ length: cfg.yearSpan + 1 }, (_, i) => year + i), [year, cfg.yearSpan]);
  const coEligible = cfg.co.enabled && cfg.co.eligible.includes(form.education);
  const joinCO = coEligible && form.joinCO;
  const waLabel =
    cfg.waMode === 'required' || joinCO ? `${L.wa} (wajib${joinCO && cfg.waMode !== 'required' ? ' untuk grup' : ''})` : `${L.wa} (opsional)`;

  const onPhoto = async (file) => {
    if (!file) return;
    setPhotoBusy(true);
    setErr('');
    try {
      const data = await prepareFormalPhoto(file);
      setPhoto(data);
      if (!writeLocal(LS_PHOTO, data)) toast('Foto dipakai, tetapi memori perangkat penuh sehingga tidak tersimpan permanen.');
    } catch (e) {
      setErr(e.message);
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const payload = {
      name: form.name.trim(),
      gender: form.gender,
      local: form.local.trim(),
      education: form.education,
      trainingYear: Number(form.trainingYear),
      wa: cfg.waMode === 'hidden' ? '' : form.wa.trim(),
      joinCO,
      answers: form.answers,
      consent: form.consent
    };
    try {
      validateInterest(payload, cfg, year); // pra-cek di perangkat — aturan sama dengan server
    } catch (ex) {
      return setErr(ex.field === 'consent' ? 'Centang persetujuan pengiriman data terlebih dahulu.' : ex.message);
    }
    setBusy(true);
    const res = await store.submitInterest(payload, saved?.id, cfg);
    setBusy(false);
    if (!res?.ok) return setErr(res?.error || 'Gagal mengirim data. Coba lagi.');
    update('interest', { id: res.item.id, item: res.item });
    if (!personal.profile.name) update('profile.name', res.item.name);
    setForm((f) => ({ ...f, consent: false }));
    setEditing(false);
    toast(saved?.id ? 'Data minat diperbarui.' : 'Terima kasih! Data minat terkirim. E-card siap diunduh.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closed = !cfg.enabled;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">
            <HeartHandshake className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-[28px]">{cfg.title}</h1>
            <p className="text-[15px] text-slate-500 dark:text-slate-400">{cfg.intro}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">Prototipe</Pill>
          {!isPeserta && (
            <Btn size="sm" variant="ghost" icon={ArrowLeft} onClick={() => go('ftti')}>
              Kembali ke Tim FTTI
            </Btn>
          )}
        </div>
      </div>

      {saved?.item && !editing ? (
        <EcardPanel item={saved.item} form={cfg} photo={photo} canEdit={!closed} onEdit={() => setEditing(true)} onPickPhoto={() => fileRef.current?.click()} photoBusy={photoBusy} onRemovePhoto={() => {
          setPhoto('');
          removeLocal(LS_PHOTO);
        }} />
      ) : closed ? (
        <Glass className="flex items-start gap-3 p-6">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <div className="text-lg font-extrabold">Formulir sedang ditutup</div>
            <p className="text-[15px] text-slate-500 dark:text-slate-400">Panitia sedang menutup pengisian formulir minat. Silakan cek kembali nanti atau hubungi koordinator FTTI.</p>
          </div>
        </Glass>
      ) : (
        <form onSubmit={submit} className="grid gap-5 lg:grid-cols-12">
          <Glass className="space-y-4 p-5 sm:p-6 lg:col-span-7">
            <CardHeader icon={Sparkles} gradient="from-amber-400 to-orange-600" title="Data Minat Persembahan Diri" subtitle="Lengkapi data berikut dengan jujur di hadapan Tuhan." />
            <Field label={L.name}>
              <TextInput value={form.name} maxLength={80} autoComplete="name" onChange={(e) => set('name', e.target.value)} placeholder="Sesuai name tag" />
            </Field>
            <div>
              <div className="mb-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">{L.gender}</div>
              <div className="flex gap-2">
                <Radio name="gender" value="saudara" checked={form.gender === 'saudara'} onChange={(v) => set('gender', v)}>
                  Saudara
                </Radio>
                <Radio name="gender" value="saudari" checked={form.gender === 'saudari'} onChange={(v) => set('gender', v)}>
                  Saudari
                </Radio>
              </div>
            </div>
            <Field label={L.local}>
              <TextInput value={form.local} maxLength={80} onChange={(e) => set('local', e.target.value)} placeholder={cfg.localPlaceholder} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={L.education}>
                <Select value={form.education} onChange={(e) => set('education', e.target.value)}>
                  <option value="">— Pilih —</option>
                  {cfg.educationOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={L.regYear}>
                <TextInput value={saved?.item?.regYear || year} readOnly className="opacity-70" />
              </Field>
              <Field label={L.trainingYear} className="sm:col-span-2">
                <Select value={form.trainingYear} onChange={(e) => set('trainingYear', e.target.value)}>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            {coEligible && (
              <Inset className="space-y-2 border border-orange-400/30 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-extrabold text-slate-900 dark:text-white">{cfg.co.title}</span>
                  {cfg.co.badge && <Pill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">{cfg.co.badge}</Pill>}
                </div>
                <Check id="joinCO" checked={form.joinCO} onChange={(v) => set('joinCO', v)}>
                  {cfg.co.text}
                </Check>
              </Inset>
            )}
            {cfg.waMode !== 'hidden' && (
              <Field label={waLabel}>
                <TextInput value={form.wa} inputMode="tel" autoComplete="tel" maxLength={20} onChange={(e) => set('wa', e.target.value)} placeholder="08xx-xxxx-xxxx" />
              </Field>
            )}
            {cfg.questions.map((q) => (
              <Question key={q.id} q={q} value={form.answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
            ))}
          </Glass>

          <div className="space-y-5 lg:col-span-5">
            <Glass className="p-5 sm:p-6">
              <CardHeader icon={Camera} gradient="from-sky-400 to-indigo-600" title="Foto Formal" subtitle="Untuk e-card — tetap di perangkat ini, tidak dikirim." />
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100 dark:border-white/15 dark:bg-white/5" style={{ width: '6.75rem' }}>
                  {photo ? <img src={photo} alt="Pratinjau foto formal" className="h-full w-full object-cover" /> : <ImagePlus className="h-8 w-8 text-slate-400" />}
                </div>
                <div className="min-w-0 space-y-2">
                  <Btn type="button" size="sm" variant="soft" icon={photoBusy ? Loader2 : Camera} disabled={photoBusy} onClick={() => fileRef.current?.click()}>
                    {photo ? 'Ganti Foto' : 'Unggah Foto'}
                  </Btn>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">Pakaian rapi/formal, wajah menghadap depan, latar polos. Otomatis dipotong rasio 3:4.</p>
                </div>
              </div>
            </Glass>
            <Glass className="space-y-3 p-5 sm:p-6">
              <Check id="consent" checked={form.consent} onChange={(v) => set('consent', v)}>
                {cfg.consentText}
              </Check>
              {err && <div role="alert" className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-300">{err}</div>}
              <div className="flex flex-wrap gap-2">
                <Btn type="submit" variant="warning" icon={busy ? Loader2 : HeartHandshake} disabled={busy} className="flex-1">
                  {saved?.id ? 'Simpan Perubahan' : 'Kirim & Buat E-Card'}
                </Btn>
                {saved?.item && (
                  <Btn type="button" variant="ghost" onClick={() => setEditing(false)}>
                    Batal
                  </Btn>
                )}
              </div>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Data tersimpan di penyimpanan privat yang hanya dapat dibaca koordinator, bukan di data publik aplikasi.
              </p>
            </Glass>
          </div>
        </form>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
    </div>
  );
}

function Question({ q, value, onChange }) {
  const label = `${q.label}${q.required ? ' *' : ''}`;
  if (q.type === 'checkbox') {
    return (
      <Check id={`q_${q.id}`} checked={value === true} onChange={onChange}>
        {label}
      </Check>
    );
  }
  if (q.type === 'select') {
    return (
      <Field label={label}>
        <Select value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">— Pilih —</option>
          {q.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  if (q.type === 'textarea') {
    return (
      <Field label={label}>
        <TextArea rows={3} value={value || ''} maxLength={1000} placeholder={q.placeholder} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  }
  return (
    <Field label={label}>
      <TextInput value={value || ''} maxLength={200} placeholder={q.placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function EcardPanel({ item, form, photo, canEdit, onEdit, onPickPhoto, onRemovePhoto, photoBusy }) {
  const { toast } = useApp();
  const canvasRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const c = canvasRef.current || document.createElement('canvas');
    canvasRef.current = c;
    setRendering(true);
    renderEcard(c, { item, photo, form })
      .then(() => !cancelled && setPreview(c.toDataURL('image/jpeg', 0.9)))
      .catch(() => !cancelled && toast('Gagal menggambar e-card.'))
      .finally(() => !cancelled && setRendering(false));
    return () => {
      cancelled = true;
    };
  }, [item, photo, form, toast]);

  const download = async () => {
    try {
      const blob = await canvasToBlob(canvasRef.current);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = ecardFileName(item);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('E-card diunduh.');
    } catch {
      toast('Gagal mengunduh. Tekan lama gambar lalu simpan.');
    }
  };

  const share = async () => {
    try {
      const blob = await canvasToBlob(canvasRef.current);
      const file = new File([blob], ecardFileName(item), { type: 'image/png' });
      await navigator.share({ files: [file], title: form.title });
    } catch (e) {
      if (e?.name !== 'AbortError') toast('Berbagi tidak didukung di perangkat ini. Gunakan Unduh.');
    }
  };
  const canShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Glass className="flex items-center justify-center p-4 sm:p-6 lg:col-span-7">
        {preview ? (
          <img src={preview} alt={`E-card kartu minat ${item.name}`} className="w-full max-w-md rounded-3xl shadow-2xl" />
        ) : (
          <div className="flex aspect-[4/5] w-full max-w-md items-center justify-center rounded-3xl bg-slate-200/60 text-slate-500 dark:bg-white/5">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
      </Glass>
      <div className="space-y-5 lg:col-span-5">
        <Glass className="space-y-4 p-5 sm:p-6">
          <CardHeader icon={HeartHandshake} gradient="from-amber-400 to-orange-600" title="Kartu Minat Anda" subtitle={`No. ${item.cardNo}`} />
          <dl className="grid grid-cols-2 gap-3 text-[15px]">
            {[
              ['Nama', item.name],
              ['Asal Lokal', item.local],
              ['Tahun Mendaftar', item.regYear],
              ['Masuk Pelatihan', item.trainingYear],
              ['Jenjang', item.educationLabel || EDUCATION_LABELS[item.education] || '—'],
              [form.co.title, item.joinCO ? 'Ya (prototipe)' : '—']
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="truncate font-extrabold text-slate-900 dark:text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-2 gap-2">
            <Btn variant="warning" icon={Download} disabled={rendering} onClick={download} className={cx(!canShare && 'col-span-2')}>
              Unduh E-Card
            </Btn>
            {canShare && (
              <Btn variant="sky" icon={Share2} disabled={rendering} onClick={share}>
                Bagikan
              </Btn>
            )}
            <Btn variant="ghost" icon={photoBusy ? Loader2 : Camera} disabled={photoBusy} onClick={onPickPhoto}>
              {photo ? 'Ganti Foto' : 'Tambah Foto'}
            </Btn>
            {canEdit && (
              <Btn variant="ghost" icon={Pencil} onClick={onEdit}>
                Ubah Data
              </Btn>
            )}
            {photo && (
              <Btn variant="ghost" size="sm" icon={Trash2} className="col-span-2" onClick={onRemovePhoto}>
                Hapus foto dari perangkat
              </Btn>
            )}
          </div>
        </Glass>
        <Inset className="flex items-start gap-2.5 p-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          <span>
            Foto hanya tersimpan di perangkat ini. Bila berganti HP atau menghapus data browser, unggah ulang foto lalu unduh kembali e-card Anda. Fitur ini masih <b>prototipe</b>.
          </span>
        </Inset>
      </div>
    </div>
  );
}

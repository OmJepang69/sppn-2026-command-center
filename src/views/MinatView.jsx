// MINAT FTTI — formulir minat persembahan diri (Pelatihan Sepenuh Waktu Indonesia)
// + e-card "Kartu Minat" yang dapat diunduh.
// Data, foto & tanda tangan dikirim ke node PRIVAT (hanya Koordinator yang dapat membacanya);
// salinan foto & tanda tangan juga disimpan di perangkat untuk menggambar e-card.
// Bila sambungan Google Drive panitia aktif, e-card (PNG) ikut dikirim ke Drive.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HeartHandshake, Camera, Download, Share2, Pencil, Loader2, ShieldCheck, Sparkles, ImagePlus, Trash2, ArrowLeft, Info, PenLine, Upload, Eraser, ExternalLink, ClipboardCheck } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, Inset } from '../components/ui.jsx';
import { validateInterest, cardFieldsFor } from '../../shared/forms.js';
import { EDUCATION_LABELS, prepareFormalPhoto, renderEcard, canvasToBlob, ecardFileName, formatBirthDate, genderLabel, trimSignature, prepareSignatureUpload, SIGN_STROKE } from '../lib/ecard.js';
import { cx, readLocal, writeLocal, removeLocal } from '../lib/utils.js';
import { L, tr, getLang } from '../lib/i18n.js';
import { normWa } from '../../shared/permissions.js';

const LS_PHOTO = 'sppn_v3_interest_photo';
const LS_SIGN = 'sppn_v3_interest_sign';
const LS_OWNER = 'sppn_v3_interest_owner';

// Kartu, foto & tanda tangan di perangkat hanya milik orang yang sedang masuk:
// bila HP dipakai bergantian, data orang sebelumnya tidak tampil/terkirim atas nama orang lain.
function ownsLocal(personal, session) {
  const o = readLocal(LS_OWNER, '');
  if (o) return o === (session?.memberKey || '');
  const it = personal.interest?.item;
  if (it?.wa && session?.wa) return normWa(it.wa) === normWa(session.wa);
  return true; // data lama (sebelum penanda pemilik ada): satu pengguna per perangkat
}

function Radio({ name, value, checked, onChange, children }) {
  return (
    <label
      className={cx(
        'flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-1.5 text-center text-[15px] font-bold leading-tight transition',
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
  const lb = cfg.labels;
  const [mine, setMine] = useState(() => ownsLocal(personal, store.session));
  const saved = mine ? personal.interest || null : null;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  // Angkatan JUN tahun ini sudah lewat setelah Juni → daftar tahun mulai tahun depan
  const firstYear = month > 6 ? year + 1 : year;
  const [editing, setEditing] = useState(!saved?.item);
  const [photo, setPhoto] = useState(() => (mine ? readLocal(LS_PHOTO, '') : ''));
  const [signature, setSignatureState] = useState(() => (mine ? readLocal(LS_SIGN, '') : ''));
  const setSignature = (v) => {
    setSignatureState(v);
    if (!v) removeLocal(LS_SIGN);
    else if (!writeLocal(LS_SIGN, v)) toast(L('Tanda tangan dipakai, tetapi memori perangkat penuh sehingga tidak tersimpan permanen.', 'Signature used, but device storage is full so it is not saved permanently.'));
  };
  const [busy, setBusy] = useState(false);
  // Nomor WA sudah punya kartu atas nama lain (jangkar kepemilikan = nomor WA)
  const [waTaken, setWaTaken] = useState(false);
  const [confirmOther, setConfirmOther] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  const [form, setForm] = useState(() => {
    const it = saved?.item;
    return {
      efataId: it?.efataId || '',
      name: it?.name || store.session?.name || personal.profile.name || '',
      gender: it?.gender || '',
      birthDate: it?.birthDate || '',
      local: it?.local || '',
      hall: it?.hall || '',
      education: it?.education || '',
      school: it?.school || '',
      major: it?.major || '',
      semester: it?.semester || '',
      entryYear: it?.entryYear ? String(it.entryYear) : '',
      trainingYear: String(Math.max(Number(it?.trainingYear) || 0, firstYear) || year + 1),
      intake: it?.intake || '',
      wa: it?.wa ? String(it.wa).replace(/^62/, '0') : store.session?.wa ? String(store.session.wa).replace(/^62/, '0') : '',
      joinCO: Boolean(it?.joinCO),
      answers: it?.answers && typeof it.answers === 'object' ? { ...it.answers } : {},
      consent: false
    };
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAnswer = (id, v) => setForm((f) => ({ ...f, answers: { ...f.answers, [id]: v } }));
  const years = useMemo(() => Array.from({ length: year + cfg.yearSpan - firstYear + 1 }, (_, i) => firstYear + i), [year, firstYear, cfg.yearSpan]);
  const entryYears = useMemo(() => Array.from({ length: 17 }, (_, i) => year + 1 - i), [year]);
  const show = cardFieldsFor(form.education);
  const coEligible = cfg.co.enabled && cfg.co.eligible.includes(form.education);
  const joinCO = coEligible && form.joinCO;
  const waLabel =
    cfg.waMode === 'required' || joinCO
      ? L(`${tr(lb.wa)} (wajib${joinCO && cfg.waMode !== 'required' ? ' untuk grup' : ''})`, `${tr(lb.wa)} (required${joinCO && cfg.waMode !== 'required' ? ' for the group' : ''})`)
      : L(`${tr(lb.wa)} (opsional)`, `${tr(lb.wa)} (optional)`);

  // E-card dikirim ke Google Drive panitia di latar belakang (bila diaktifkan koordinator)
  const sendToDrive = async (item, ph, sg) => {
    try {
      const c = document.createElement('canvas');
      await renderEcard(c, { item, photo: ph, signature: sg, form: cfg });
      await store.uploadInterestCard(item.id, c.toDataURL('image/png'));
    } catch {
      /* gagal kirim: koordinator dapat mengirim ulang dari Rekap Minat */
    }
  };

  // Foto/tanda tangan diganti dari panel e-card → simpan ke server tanpa mengisi ulang formulir
  const syncMedia = async (media, ph, sg) => {
    if (!saved?.id) return;
    const res = await store.submitMedia(saved.id, media);
    if (!res?.ok) return toast(res?.error || L('Foto belum tersimpan di server. Coba lagi.', 'The photo was not saved on the server. Try again.'));
    update('interest', { id: res.item.id, item: res.item });
    if (res.drive) sendToDrive(res.item, ph, sg);
  };

  // Ganti orang di perangkat yang sama: bersihkan sisa kartu orang sebelumnya, lalu tandai pemilik baru
  useEffect(() => {
    if (!mine) {
      removeLocal(LS_PHOTO);
      removeLocal(LS_SIGN);
      update('interest', null);
      setMine(true);
    }
    if (store.session?.memberKey) writeLocal(LS_OWNER, store.session.memberKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Perangkat baru / setelah masuk ulang: pulihkan data, foto & tanda tangan milik sendiri
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current || saved?.item || !store.session) return;
    restored.current = true;
    store.fetchMyInterest().then((res) => {
      if (res?.ok && !res.item && res.waTaken) setWaTaken(true);
      if (!res?.ok || !res.item) return;
      update('interest', { id: res.item.id, item: res.item });
      if (res.media?.photo && !readLocal(LS_PHOTO, '')) {
        setPhoto(res.media.photo);
        writeLocal(LS_PHOTO, res.media.photo);
      }
      if (res.media?.signature && !readLocal(LS_SIGN, '')) setSignature(res.media.signature);
      setEditing(false);
      toast(L('Data Kartu Minat Anda dipulihkan.', 'Your Interest Card data was restored.'));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.session]);

  const onPhoto = async (file) => {
    if (!file) return;
    setPhotoBusy(true);
    setErr('');
    try {
      const data = await prepareFormalPhoto(file);
      setPhoto(data);
      if (!writeLocal(LS_PHOTO, data)) toast(L('Foto dipakai, tetapi memori perangkat penuh sehingga tidak tersimpan permanen.', 'Photo used, but device storage is full so it is not saved permanently.'));
      if (saved?.id && !editing) await syncMedia({ photo: data }, data, signature);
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
      efataId: form.efataId.trim(),
      name: form.name.trim(),
      gender: form.gender,
      birthDate: form.birthDate,
      local: form.local.trim(),
      hall: form.hall.trim(),
      education: form.education,
      school: show.school ? form.school.trim() : '',
      major: show.major ? form.major.trim() : '',
      semester: show.semester ? form.semester.trim() : '',
      entryYear: show.entryYear ? form.entryYear : '',
      trainingYear: Number(form.trainingYear),
      intake: form.intake,
      pledge: Boolean(signature),
      wa: cfg.waMode === 'hidden' ? '' : form.wa.trim(),
      joinCO,
      answers: form.answers,
      consent: form.consent
    };
    // Pesan English memakai label terjemahan (label hanya dipakai untuk teks pesan, bukan aturan validasi)
    const checkCfg =
      getLang() === 'en'
        ? {
            ...cfg,
            labels: Object.fromEntries(Object.entries(cfg.labels).map(([k, v]) => [k, tr(v)])),
            co: { ...cfg.co, title: tr(cfg.co.title) },
            questions: cfg.questions.map((q) => ({ ...q, label: tr(q.label) }))
          }
        : cfg;
    try {
      validateInterest(payload, checkCfg, year, month); // pra-cek di perangkat — aturan sama dengan server
    } catch (ex) {
      return setErr(ex.field === 'consent' ? L('Centang persetujuan pengiriman data terlebih dahulu.', 'Please tick the data consent box first.') : L(ex.message, ex.en));
    }
    setBusy(true);
    const res = await store.submitInterest(payload, saved?.id, cfg, { photo: photo || null, signature: signature || null }, confirmOther);
    setBusy(false);
    if (res?.code === 'wa_taken') {
      setWaTaken(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (!res?.ok) return setErr(res?.error || L('Gagal mengirim data. Coba lagi.', 'Failed to send data. Please try again.'));
    update('interest', { id: res.item.id, item: res.item });
    if (res.drive) sendToDrive(res.item, photo, signature);
    if (!personal.profile.name) update('profile.name', res.item.name);
    setForm((f) => ({ ...f, consent: false }));
    setEditing(false);
    toast(
      res.merged
        ? L('Kartu Minat Anda sudah pernah dikirim — data lama diperbarui, tidak dibuat kartu baru.', 'Your Interest Card was already sent — the existing data was updated, no new card was created.')
        : saved?.id
          ? L('Data minat diperbarui.', 'Interest data updated.')
          : L('Terima kasih! Data minat terkirim. E-card siap diunduh.', 'Thank you! Your interest data was sent. Your e-card is ready to download.')
    );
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
            <h1 className="text-2xl font-black tracking-tight sm:text-[28px]">{tr(cfg.title)}</h1>
            <p className="text-[15px] text-slate-500 dark:text-slate-400">{tr(cfg.intro)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isPeserta && (
            <Btn size="sm" variant="ghost" icon={ArrowLeft} onClick={() => go('ftti')}>
              {L('Kembali ke Tim FTTI', 'Back to FTTI Teams')}
            </Btn>
          )}
        </div>
      </div>

      <StepsBar cfg={cfg} done={Boolean(saved?.item)} />

      {waTaken && !confirmOther && !saved?.item && (
        <div role="alert" data-testid="wa-taken" className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-4 text-[15px] leading-relaxed text-amber-900 dark:text-amber-100">
          <div className="flex items-start gap-2 font-extrabold">
            <Info className="mt-0.5 h-5 w-5 shrink-0" /> {L('Nomor WhatsApp ini sudah punya Kartu Minat dengan nama lain', 'This WhatsApp number already has an Interest Card under another name')}
          </div>
          <p className="mt-1">
            {L(
              'Bila itu kartu Anda, keluar lalu masuk dengan nama persis seperti saat pertama mengisi — kartu Anda akan muncul dan bisa diperbarui. Bila Anda orang lain yang memakai nomor yang sama (mis. kakak-adik), lanjutkan mengisi.',
              'If that card is yours, sign out and sign in with exactly the same name you used the first time — your card will appear and can be updated. If you are a different person using the same number (e.g. siblings), continue filling in.'
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn size="sm" variant="warning" onClick={() => store.logout()}>
              {L('Itu kartu saya — masuk ulang', 'That is my card — sign in again')}
            </Btn>
            <Btn size="sm" variant="ghost" onClick={() => { setConfirmOther(true); setErr(''); }}>
              {L('Saya orang berbeda — lanjut isi', 'I am a different person — continue')}
            </Btn>
          </div>
        </div>
      )}

      {saved?.item && !editing ? (
        <>

        <EcardPanel item={saved.item} form={cfg} photo={photo} signature={signature} canEdit={!closed} onEdit={() => setEditing(true)} onPickPhoto={() => fileRef.current?.click()} photoBusy={photoBusy} onRemovePhoto={() => {
          setPhoto('');
          removeLocal(LS_PHOTO);
          syncMedia({ photo: null }, '', signature);
        }} />
        <RegisterCard cfg={cfg} />
        </>
      ) : closed ? (
        <>
        <Glass className="flex items-start gap-3 p-6">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <div className="text-lg font-extrabold">{L('Formulir sedang ditutup', 'The form is currently closed')}</div>
            <p className="text-[15px] text-slate-500 dark:text-slate-400">
              {L(
                'Panitia sedang menutup pengisian formulir minat. Silakan cek kembali nanti atau hubungi koordinator FTTI.',
                'The committee has closed the interest form for now. Please check again later or contact the FTTI coordinator.'
              )}
            </p>
          </div>
        </Glass>
        <RegisterCard cfg={cfg} />
        </>
      ) : (
        <form onSubmit={submit} className="grid gap-5 lg:grid-cols-12">
          <Glass className="space-y-4 p-5 sm:p-6 lg:col-span-7">
            <CardHeader icon={Sparkles} gradient="from-amber-400 to-orange-600" title={L('Data Minat Persembahan Diri', 'Consecration Interest Details')} subtitle={L('Lengkapi data berikut dengan jujur di hadapan Tuhan.', 'Fill in the details below honestly before the Lord.')} />
            <CardStrip form={cfg} />
            <Field label={L(`${tr(lb.efataId)} (opsional)`, `${tr(lb.efataId)} (optional)`)}>
              <TextInput value={form.efataId} maxLength={40} onChange={(e) => set('efataId', e.target.value)} placeholder={L('Kosongkan bila belum punya', 'Leave empty if you do not have one')} />
            </Field>
            <Field label={tr(lb.name)}>
              <TextInput value={form.name} maxLength={80} autoComplete="name" onChange={(e) => set('name', e.target.value)} placeholder={L('Sesuai name tag', 'As on your name tag')} />
            </Field>
            <div>
              <div className="mb-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">{tr(lb.gender)}</div>
              <div className="flex gap-2">
                <Radio name="gender" value="saudara" checked={form.gender === 'saudara'} onChange={(v) => set('gender', v)}>
                  <span>
                    {L('Laki-laki', 'Male')}
                    <span className="block text-xs font-semibold opacity-80">{L('Saudara', 'Brother')}</span>
                  </span>
                </Radio>
                <Radio name="gender" value="saudari" checked={form.gender === 'saudari'} onChange={(v) => set('gender', v)}>
                  <span>
                    {L('Perempuan', 'Female')}
                    <span className="block text-xs font-semibold opacity-80">{L('Saudari', 'Sister')}</span>
                  </span>
                </Radio>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr(lb.birthDate)}>
                <TextInput type="date" value={form.birthDate} min={`${year - 70}-01-01`} max={`${year - 8}-12-31`} autoComplete="bday" onChange={(e) => set('birthDate', e.target.value)} />
              </Field>
              <Field label={tr(lb.local)}>
                <TextInput value={form.local} maxLength={80} onChange={(e) => set('local', e.target.value)} placeholder={tr(cfg.localPlaceholder)} />
              </Field>
              <Field label={L(`${tr(lb.hall)} (opsional)`, `${tr(lb.hall)} (optional)`)}>
                <TextInput value={form.hall} maxLength={40} onChange={(e) => set('hall', e.target.value)} placeholder={L('cth: Hall 3', 'e.g. Hall 3')} />
              </Field>
              {cfg.waMode !== 'hidden' && (
                <Field label={waLabel}>
                  <TextInput value={form.wa} inputMode="tel" autoComplete="tel" maxLength={20} onChange={(e) => set('wa', e.target.value)} placeholder="08xx-xxxx-xxxx" />
                </Field>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr(lb.education)} className="sm:col-span-2">
                <Select value={form.education} onChange={(e) => set('education', e.target.value)}>
                  <option value="">{L('— Pilih —', '— Choose —')}</option>
                  {cfg.educationOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {tr(o.label)}
                    </option>
                  ))}
                </Select>
              </Field>
              {form.education && show.school && (
                <Field label={tr(lb.school)} className="sm:col-span-2">
                  <TextInput value={form.school} maxLength={80} onChange={(e) => set('school', e.target.value)} placeholder={L('cth: Universitas Indonesia / SMA Negeri 1 Bekasi', 'e.g. University of Indonesia / SMA Negeri 1 Bekasi')} />
                </Field>
              )}
              {form.education && show.major && (
                <Field label={tr(lb.major)}>
                  <TextInput value={form.major} maxLength={60} onChange={(e) => set('major', e.target.value)} placeholder={L('cth: Teknik Sipil / IPA', 'e.g. Civil Engineering / Science')} />
                </Field>
              )}
              {form.education && show.semester && (
                <Field label={tr(lb.semester)}>
                  <TextInput value={form.semester} maxLength={20} onChange={(e) => set('semester', e.target.value)} placeholder={L('cth: Semester 5 / Kelas XII', 'e.g. Semester 5 / Grade 12')} />
                </Field>
              )}
              {form.education && show.entryYear && (
                <Field label={tr(lb.entryYear)}>
                  <Select value={form.entryYear} onChange={(e) => set('entryYear', e.target.value)}>
                    <option value="">{L('— Pilih —', '— Choose —')}</option>
                    {entryYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
            <div>
              <div className="mb-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">{tr(lb.trainingYear)}</div>
              <div className="flex flex-wrap gap-2">
                <div className="flex min-w-[12rem] flex-1 gap-2">
                  <Radio name="intake" value="jan" checked={form.intake === 'jan'} onChange={(v) => set('intake', v)}>
                    JAN
                  </Radio>
                  <Radio name="intake" value="jun" checked={form.intake === 'jun'} onChange={(v) => set('intake', v)}>
                    JUN
                  </Radio>
                </div>
                <Select aria-label={L(`Tahun ${tr(lb.trainingYear)}`, `${tr(lb.trainingYear)} year`)} className="min-w-[8rem] flex-1" value={form.trainingYear} onChange={(e) => set('trainingYear', e.target.value)}>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <Inset className="space-y-3 p-4">
              <p className="text-center text-[13px] font-extrabold uppercase leading-snug tracking-wide text-slate-800 dark:text-slate-100">{tr(cfg.cardPledge)}</p>
              <SignaturePad label={L(`${tr(lb.signature)} (opsional)`, `${tr(lb.signature)} (optional)`)} value={signature} onChange={setSignature} onError={setErr} />
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {L('Tanda tangan dikirim bersama data ke panitia (hanya koordinator) dan tampil di e-card.', 'The signature is sent with your data to the committee (coordinator only) and appears on the e-card.')}
              </p>
            </Inset>
            {coEligible && (
              <Inset className="space-y-2 border border-orange-400/30 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-extrabold text-slate-900 dark:text-white">{tr(cfg.co.title)}</span>
                  {cfg.co.badge && <Pill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">{tr(cfg.co.badge)}</Pill>}
                </div>
                <Check id="joinCO" checked={form.joinCO} onChange={(v) => set('joinCO', v)}>
                  {tr(cfg.co.text)}
                </Check>
              </Inset>
            )}
            {cfg.questions.map((q) => (
              <Question key={q.id} q={q} value={form.answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
            ))}
          </Glass>

          <div className="space-y-5 lg:col-span-5">
            <Glass className="p-5 sm:p-6">
              <CardHeader icon={Camera} gradient="from-sky-400 to-indigo-600" title={L('Foto Formal', 'Formal Photo')} subtitle={L('Untuk e-card — dikirim bersama data ke panitia (hanya koordinator).', 'For the e-card — sent with your data to the committee (coordinator only).')} />
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100 dark:border-white/15 dark:bg-white/5" style={{ width: '6.75rem' }}>
                  {photo ? <img src={photo} alt={L('Pratinjau foto formal', 'Formal photo preview')} className="h-full w-full object-cover" /> : <ImagePlus className="h-8 w-8 text-slate-400" />}
                </div>
                <div className="min-w-0 space-y-2">
                  <Btn type="button" size="sm" variant="soft" icon={photoBusy ? Loader2 : Camera} disabled={photoBusy} onClick={() => fileRef.current?.click()}>
                    {photo ? L('Ganti Foto', 'Change Photo') : L('Unggah Foto', 'Upload Photo')}
                  </Btn>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {L('Pakaian rapi/formal, wajah menghadap depan, latar polos. Otomatis dipotong rasio 3:4.', 'Neat/formal clothes, face to the front, plain background. Automatically cropped to 3:4.')}
                  </p>
                </div>
              </div>
            </Glass>
            <Glass className="space-y-3 p-5 sm:p-6">
              <Check id="consent" checked={form.consent} onChange={(v) => set('consent', v)}>
                {tr(cfg.consentText)}
              </Check>
              {err && <div role="alert" className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-300">{err}</div>}
              <div className="flex flex-wrap gap-2">
                <Btn type="submit" variant="warning" icon={busy ? Loader2 : HeartHandshake} disabled={busy} className="flex-1">
                  {saved?.id ? L('Simpan Perubahan', 'Save Changes') : L('Kirim & Buat E-Card', 'Send & Create E-Card')}
                </Btn>
                {saved?.item && (
                  <Btn type="button" variant="ghost" onClick={() => setEditing(false)}>
                    {L('Batal', 'Cancel')}
                  </Btn>
                )}
              </div>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                {L(
                  'Data tersimpan di penyimpanan privat yang hanya dapat dibaca koordinator, bukan di data publik aplikasi.',
                  "Data is kept in private storage that only the coordinator can read, not in the app's public data."
                )}
              </p>
            </Glass>
          </div>
        </form>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
    </div>
  );
}

// Tanda tangan: gambar langsung (jari/mouse/pena) atau unggah foto tanda tangan di kertas
function SignaturePad({ label, value, onChange, onError }) {
  const [mode, setMode] = useState('draw');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  const [live, setLive] = useState(false); // kanvas tetap tampil selama menggambar di sesi ini

  const setup = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = SIGN_STROKE;
  };
  useEffect(() => {
    if (mode === 'draw' && !value && !live) setup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, value]);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const [x, y] = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
    dirty.current = true;
  };
  const move = (e) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const [x, y] = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  // Setiap goresan selesai langsung disimpan (tidak perlu tombol simpan)
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const data = dirty.current ? trimSignature(canvasRef.current) : '';
    if (data) {
      setLive(true);
      onError('');
      onChange(data);
    }
  };
  const clear = () => {
    dirty.current = false;
    setLive(false);
    onChange('');
    setTimeout(setup, 0);
  };
  const onFile = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await prepareSignatureUpload(file));
      onError('');
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-600 dark:text-slate-300">{label}</span>
        {!value && !live && (
          <div className="flex gap-1.5" role="group" aria-label={label}>
            <Btn type="button" size="sm" variant={mode === 'draw' ? 'soft' : 'ghost'} icon={PenLine} aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>
              {L('Gambar', 'Draw')}
            </Btn>
            <Btn type="button" size="sm" variant={mode === 'upload' ? 'soft' : 'ghost'} icon={Upload} aria-pressed={mode === 'upload'} onClick={() => setMode('upload')}>
              {L('Unggah', 'Upload')}
            </Btn>
          </div>
        )}
      </div>
      {value && !live ? (
        <div className="flex items-center gap-3">
          <div className="flex h-28 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2">
            <img src={value} alt={L('Tanda tangan Anda', 'Your signature')} className="max-h-full max-w-full object-contain" />
          </div>
          <Btn type="button" size="sm" variant="ghost" icon={Eraser} onClick={clear}>
            {L('Ulangi', 'Redo')}
          </Btn>
        </div>
      ) : mode === 'draw' ? (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            aria-label={L('Area menggambar tanda tangan', 'Signature drawing area')}
            className="block h-40 w-full cursor-crosshair touch-none rounded-2xl border-2 border-dashed border-slate-300 bg-white"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={up}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">{value ? L('✓ Tersimpan otomatis', '✓ Saved automatically') : L('Tanda tangan di dalam kotak.', 'Sign inside the box.')}</span>
            <Btn type="button" size="sm" variant="ghost" icon={Eraser} onClick={clear}>
              {L('Hapus', 'Clear')}
            </Btn>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Btn type="button" size="sm" variant="soft" icon={busy ? Loader2 : Upload} disabled={busy} onClick={() => fileRef.current?.click()}>
            {L('Pilih foto tanda tangan', 'Choose a signature photo')}
          </Btn>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {L('Tanda tangan di kertas putih dengan tinta gelap, foto dari dekat. Latar otomatis dihapus.', 'Sign on white paper with dark ink and photograph it up close. The background is removed automatically.')}
          </p>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      )}
    </div>
  );
}

// Kepala bergaya Kartu Minat cetak: panel kuning (judul + ayat) dan judul pelatihan
function CardStrip({ form }) {
  return (
    <div className="flex overflow-hidden rounded-2xl border border-black/5 shadow-sm" aria-hidden="true">
      <div className="flex w-[38%] shrink-0 flex-col justify-center gap-1.5 bg-[#001639] px-3 py-3 text-center text-white">
        <div className="border-b-[3px] border-[#F7C74D] pb-1 text-lg font-extrabold leading-tight tracking-tight sm:text-xl">{tr(form.cardTitle).toUpperCase()}</div>
        <div className="text-[11px] font-semibold leading-snug">{tr(form.cardVerse)}</div>
        <div className="text-[11px] font-bold text-[#F7C74D]">{tr(form.cardVerseRef)}</div>
      </div>
      <div className="flex flex-1 items-center justify-center bg-[#F4F4F4] px-3 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-[#001639] sm:text-base">{tr(form.cardSubtitle)}</div>
    </div>
  );
}

function Question({ q, value, onChange }) {
  const label = `${tr(q.label)}${q.required ? ' *' : ''}`;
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
          <option value="">{L('— Pilih —', '— Choose —')}</option>
          {q.options.map((o) => (
            <option key={o} value={o}>
              {tr(o)}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  if (q.type === 'textarea') {
    return (
      <Field label={label}>
        <TextArea rows={3} value={value || ''} maxLength={1000} placeholder={tr(q.placeholder)} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  }
  return (
    <Field label={label}>
      <TextInput value={value || ''} maxLength={200} placeholder={tr(q.placeholder)} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function EcardPanel({ item, form, photo, signature, canEdit, onEdit, onPickPhoto, onRemovePhoto, photoBusy }) {
  const { toast } = useApp();
  const canvasRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [rendering, setRendering] = useState(true);
  // Gambar ulang e-card saat bahasa / terjemahan teks kartu berubah
  const langKey = [getLang(), tr(form.cardTitle), tr(form.cardSubtitle), tr(form.cardVerse), tr(form.cardVerseRef), tr(form.cardPledge), tr(form.co.title), ...Object.values(form.labels).map(tr)].join('|');

  useEffect(() => {
    let cancelled = false;
    const c = canvasRef.current || document.createElement('canvas');
    canvasRef.current = c;
    setRendering(true);
    renderEcard(c, { item, photo, signature, form })
      .then(() => !cancelled && setPreview(c.toDataURL('image/jpeg', 0.9)))
      .catch(() => !cancelled && toast(L('Gagal menggambar e-card.', 'Failed to draw the e-card.')))
      .finally(() => !cancelled && setRendering(false));
    return () => {
      cancelled = true;
    };
  }, [item, photo, signature, form, toast, langKey]);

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
      toast(L('E-card diunduh.', 'E-card downloaded.'));
    } catch {
      toast(L('Gagal mengunduh. Tekan lama gambar lalu simpan.', 'Download failed. Long-press the image and save it.'));
    }
  };

  const share = async () => {
    try {
      const blob = await canvasToBlob(canvasRef.current);
      const file = new File([blob], ecardFileName(item), { type: 'image/png' });
      await navigator.share({ files: [file], title: tr(form.title) });
    } catch (e) {
      if (e?.name !== 'AbortError') toast(L('Berbagi tidak didukung di perangkat ini. Gunakan Unduh.', 'Sharing is not supported on this device. Use Download.'));
    }
  };
  const canShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Glass className="flex items-center justify-center p-4 sm:p-6 lg:col-span-7">
        {preview ? (
          <img src={preview} alt={L(`E-card kartu minat ${item.name}`, `Interest card e-card for ${item.name}`)} className="w-full max-w-2xl rounded-2xl shadow-2xl ring-1 ring-black/5" />
        ) : (
          <div className="flex aspect-[7/4] w-full max-w-2xl items-center justify-center rounded-3xl bg-slate-200/60 text-slate-500 dark:bg-white/5">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
      </Glass>
      <div className="space-y-5 lg:col-span-5">
        <Glass className="space-y-4 p-5 sm:p-6">
          <CardHeader icon={HeartHandshake} gradient="from-amber-400 to-orange-600" title={L('Kartu Minat Anda', 'Your Interest Card')} subtitle={`No. ${item.cardNo}`} />
          <dl className="grid grid-cols-2 gap-3 text-[15px]">
            {[
              [tr(form.labels.name), item.name],
              [tr(form.labels.gender), genderLabel(item.gender) || '—'],
              [tr(form.labels.birthDate), formatBirthDate(item.birthDate) || '—'],
              [tr(form.labels.local), item.local],
              [tr(form.labels.education), tr(item.educationLabel || EDUCATION_LABELS[item.education] || '—')],
              [tr(form.labels.trainingYear), item.intake ? `${item.intake.toUpperCase()} ${item.trainingYear}` : item.trainingYear],
              [tr(form.labels.signature), signature ? L('Sudah', 'Signed') : L('Belum', 'Not yet')],
              [tr(form.co.title), item.joinCO ? L('Ya', 'Yes') : '—']
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="truncate font-extrabold text-slate-900 dark:text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-2 gap-2">
            <Btn variant="warning" icon={Download} disabled={rendering} onClick={download} className={cx(!canShare && 'col-span-2')}>
              {L('Unduh E-Card', 'Download E-Card')}
            </Btn>
            {canShare && (
              <Btn variant="sky" icon={Share2} disabled={rendering} onClick={share}>
                {L('Bagikan', 'Share')}
              </Btn>
            )}
            <Btn variant="ghost" icon={photoBusy ? Loader2 : Camera} disabled={photoBusy} onClick={onPickPhoto}>
              {photo ? L('Ganti Foto', 'Change Photo') : L('Tambah Foto', 'Add Photo')}
            </Btn>
            {canEdit && (
              <Btn variant="ghost" icon={Pencil} onClick={onEdit}>
                {L('Ubah Data', 'Edit Data')}
              </Btn>
            )}
            {photo && (
              <Btn variant="ghost" size="sm" icon={Trash2} className="col-span-2" onClick={onRemovePhoto}>
                {L('Hapus foto', 'Delete photo')}
              </Btn>
            )}
          </div>
        </Glass>
        <Inset className="flex items-start gap-2.5 p-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          <span>
            {L(
              'Data, foto & tanda tangan tersimpan di penyimpanan privat panitia (hanya koordinator). Bila berganti HP, masuk dengan nama & nomor WhatsApp yang sama — Kartu Minat Anda dipulihkan otomatis.',
              'Your data, photo & signature are kept in the committee’s private storage (coordinator only). If you change phones, sign in with the same name & WhatsApp number — your Interest Card is restored automatically.'
            )}
          </span>
        </Inset>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Alur dua langkah: (1) Kartu Minat di web ini → (2) Pendaftaran FTTI (tautan resmi)
// ---------------------------------------------------------------------------
function StepsBar({ cfg, done }) {
  const reg = cfg.register;
  if (!reg?.enabled) return null;
  const steps = [
    { n: 1, title: L('Kartu Minat', 'Interest Card'), sub: L('Semua yang ingin mempersembahkan diri — di halaman ini', 'Everyone who wants to consecrate themselves — on this page'), state: done ? 'done' : 'now' },
    { n: 2, title: tr(reg.title), sub: L('Bila sudah siap mengikuti pelatihan — formulir resmi', 'When you are ready to attend the training — official form'), state: done ? 'now' : 'next' }
  ];
  return (
    <ol className="grid gap-2 sm:grid-cols-2" aria-label={L('Alur Kartu Minat & Pendaftaran FTTI', 'Interest Card & FTTI Registration flow')}>
      {steps.map((st) => (
        <li
          key={st.n}
          aria-current={st.state === 'now' ? 'step' : undefined}
          className={cx(
            'flex items-center gap-3 rounded-2xl border px-4 py-3',
            st.state === 'now' ? 'border-amber-400/70 bg-amber-50 dark:bg-amber-400/10' : 'border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/5'
          )}
        >
          <span
            className={cx(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-black',
              st.state === 'done' ? 'bg-emerald-500 text-white' : st.state === 'now' ? 'bg-amber-400 text-[#001639]' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
            )}
          >
            {st.state === 'done' ? '✓' : st.n}
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-extrabold leading-tight text-slate-900 dark:text-white">
              {L(`Langkah ${st.n}`, `Step ${st.n}`)} · {st.title}
            </span>
            <span className="block text-[13px] leading-snug text-slate-500 dark:text-slate-400">{st.sub}</span>
          </span>
          {st.n === 2 && (
            <a
              href={reg.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[13px] font-bold text-sky-700 hover:bg-sky-500/10 dark:text-sky-300"
            >
              {L('Buka', 'Open')} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}

function RegisterCard({ cfg }) {
  const reg = cfg.register;
  if (!reg?.enabled) return null;
  return (
    <Glass className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white shadow-lg shadow-indigo-500/30">
        <ClipboardCheck className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">{L('Langkah berikutnya', 'Next step')}</div>
        <div className="text-lg font-extrabold">{tr(reg.title)}</div>
        <p className="text-[15px] text-slate-600 dark:text-slate-300">{tr(reg.text)}</p>
        <p className="mt-1 break-all font-mono text-[13px] text-slate-500 dark:text-slate-400">{reg.url.replace(/^https:\/\//, '')}</p>
      </div>
      <a
        href={reg.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-5 py-3 text-[15px] font-extrabold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
      >
        {tr(reg.button)} <ExternalLink className="h-4 w-4" />
      </a>
    </Glass>
  );
}

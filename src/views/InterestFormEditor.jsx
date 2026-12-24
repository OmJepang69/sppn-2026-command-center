// Admin Studio → Minat FTTI → "Atur Formulir": Koordinator mengubah isi formulir & teks e-card
// tanpa deploy ulang. Disimpan ke bagian bersama `interestForm`; server memvalidasi isian
// peserta memakai konfigurasi yang sama (shared/forms.js).
import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, ListPlus, Type, GraduationCap, MessageSquareText, IdCard, ToggleLeft, ClipboardCheck } from 'lucide-react';
import { isRegisterUrl } from '../../shared/forms.js';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, Inset, ListEditor, Segmented, Modal } from '../components/ui.jsx';
import { DEFAULT_INTEREST_FORM, QUESTION_TYPES, normInterestForm } from '../../shared/forms.js';
import { uid, cx } from '../lib/utils.js';
import { L, tr } from '../lib/i18n.js';

const LABEL_FIELDS = [
  ['efataId', 'Efata ID', 'Efata ID'],
  ['name', 'Nama', 'Name'],
  ['gender', 'Jenis kelamin', 'Gender'],
  ['birthDate', 'Tanggal lahir', 'Date of birth'],
  ['local', 'Lokalitas', 'Locality'],
  ['hall', 'Hall', 'Hall'],
  ['wa', 'Nomor HP', 'Phone number'],
  ['education', 'Jenjang', 'Education level'],
  ['school', 'Universitas/sekolah', 'University/school'],
  ['major', 'Jurusan', 'Major'],
  ['semester', 'Semester/kelas', 'Semester/grade'],
  ['entryYear', 'Tahun masuk kuliah', 'University entry year'],
  ['trainingYear', 'Perkiraan masuk FTTI', 'Expected FTTI intake'],
  ['pledgeDate', 'Tanggal mempersembahkan diri', 'Date of consecration'],
  ['signature', 'Tanda tangan', 'Signature'],
  ['regYear', 'Tahun mendaftar', 'Application year']
];

function Toggle({ checked, onChange, children, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 py-1">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-orange-500" />
      <span className="text-[15px] font-semibold text-slate-700 dark:text-slate-200">{children}</span>
    </label>
  );
}

export default function InterestFormEditor() {
  const { shared, store, toast } = useApp();
  const live = shared.interestForm;
  const [draft, setDraft] = useState(live);
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Ikuti perubahan dari koordinator lain selama belum ada suntingan lokal
  useEffect(() => {
    if (!dirty) setDraft(live);
  }, [live, dirty]);

  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const setLabel = (k, v) => set({ labels: { ...draft.labels, [k]: v } });
  const setCo = (patch) => set({ co: { ...draft.co, ...patch } });

  const save = () => {
    const clean = normInterestForm(draft);
    const dropped = draft.questions.length - clean.questions.length;
    const ok = store.commit('interestForm', clean, 'Memperbarui isi Formulir Minat FTTI');
    if (ok === false) return;
    setDraft(clean);
    setDirty(false);
    toast(
      dropped > 0
        ? L(`Formulir disimpan. ${dropped} pertanyaan kosong/tanpa pilihan diabaikan.`, `Form saved. ${dropped} empty questions/questions without options were skipped.`)
        : L('Formulir Minat FTTI disimpan & langsung berlaku.', 'FTTI Interest form saved & live right away.')
    );
  };

  return (
    <div className="space-y-5">
      <Glass className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-extrabold">{L('Status formulir', 'Form status')}</span>
          <Segmented
            options={[
              { id: 'open', label: L('Dibuka', 'Open') },
              { id: 'closed', label: L('Ditutup', 'Closed') }
            ]}
            value={draft.enabled ? 'open' : 'closed'}
            onChange={(v) => set({ enabled: v === 'open' })}
          />
          {dirty && <Pill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">{L('Belum disimpan', 'Not saved yet')}</Pill>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" size="sm" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
            {L('Bawaan', 'Default')}
          </Btn>
          {dirty && (
            <Btn variant="ghost" size="sm" onClick={() => { setDraft(live); setDirty(false); }}>
              {L('Batalkan', 'Discard')}
            </Btn>
          )}
          <Btn variant="success" size="sm" icon={Save} disabled={!dirty} onClick={save}>
            {L('Simpan Formulir', 'Save form')}
          </Btn>
        </div>
      </Glass>

      <div className="grid gap-5 xl:grid-cols-2">
        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={Type} gradient="from-amber-400 to-orange-600" title={L('Judul & Label', 'Title & labels')} subtitle={L('Teks yang dilihat peserta di formulir.', 'Text participants see on the form.')} />
          <Field label={L('Judul halaman', 'Page title')}>
            <TextInput value={draft.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label={L('Keterangan singkat', 'Short description')}>
            <TextArea rows={2} value={draft.intro} maxLength={300} onChange={(e) => set({ intro: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            {LABEL_FIELDS.map(([k, hint, hintEn]) => (
              <Field key={k} label={`Label: ${L(hint, hintEn)}`}>
                <TextInput value={draft.labels[k]} maxLength={60} onChange={(e) => setLabel(k, e.target.value)} />
              </Field>
            ))}
            <Field label={L('Contoh isian asal lokal', 'Example home locality')}>
              <TextInput value={draft.localPlaceholder} maxLength={80} onChange={(e) => set({ localPlaceholder: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={L('Nomor WhatsApp', 'WhatsApp number')}>
              <Select value={draft.waMode} onChange={(e) => set({ waMode: e.target.value })}>
                <option value="optional">{L('Opsional', 'Optional')}</option>
                <option value="required">{L('Wajib', 'Required')}</option>
                <option value="hidden">{L('Tidak ditanyakan', 'Not asked')}</option>
              </Select>
            </Field>
            <Field label={L('Rentang tahun masuk pelatihan', 'Training start year range')} hint={L(`Tahun ini s.d. +${draft.yearSpan} tahun`, `This year to +${draft.yearSpan} years`)}>
              <Select value={draft.yearSpan} onChange={(e) => set({ yearSpan: Number(e.target.value) })}>
                {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {L(`${n} tahun ke depan`, `${n} years ahead`)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={GraduationCap} gradient="from-sky-400 to-indigo-600" title={L('Pilihan Jenjang', 'Education level options')} subtitle={L('ID dipakai untuk rekap; ubah label sesuka hati.', 'The ID is used for the summary; change the label as you like.')} />
          <ListEditor
            items={draft.educationOptions}
            onChange={(list) => set({ educationOptions: list })}
            newItem={() => ({ id: uid('opt').replace(/-/g, ''), label: '' })}
            addLabel={L('Tambah pilihan', 'Add option')}
            renderEdit={(it, patch) => (
              <div className="flex items-center gap-2">
                <TextInput value={it.label} maxLength={40} placeholder={L('Nama pilihan', 'Option name')} onChange={(e) => patch({ label: e.target.value })} />
                <label className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300" title={L('Boleh bergabung grup', 'May join the group')}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-orange-500"
                    checked={draft.co.eligible.includes(it.id)}
                    onChange={(e) => setCo({ eligible: e.target.checked ? [...draft.co.eligible, it.id] : draft.co.eligible.filter((x) => x !== it.id) })}
                  />
                  {L('Grup', 'Group')}
                </label>
              </div>
            )}
          />
          <Inset className="space-y-2.5 p-4">
            <Toggle id="co-enabled" checked={draft.co.enabled} onChange={(v) => setCo({ enabled: v })}>
              {L('Tawarkan bergabung grup (mis. Consecrated Ones)', 'Offer to join a group (e.g. Consecrated Ones)')}
            </Toggle>
            {draft.co.enabled && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={L('Nama grup', 'Group name')}>
                    <TextInput value={draft.co.title} maxLength={60} onChange={(e) => setCo({ title: e.target.value })} />
                  </Field>
                  <Field label={L('Lencana kecil', 'Small badge')}>
                    <TextInput value={draft.co.badge} maxLength={40} onChange={(e) => setCo({ badge: e.target.value })} />
                  </Field>
                </div>
                <Field label={L('Teks ajakan', 'Invitation text')} hint={L('Hanya muncul untuk jenjang yang dicentang “Grup” di atas.', 'Only shown for levels ticked “Group” above.')}>
                  <TextArea rows={2} value={draft.co.text} maxLength={300} onChange={(e) => setCo({ text: e.target.value })} />
                </Field>
              </>
            )}
          </Inset>
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6 xl:col-span-2">
          <CardHeader
            icon={ListPlus}
            gradient="from-emerald-400 to-teal-600"
            title={L('Pertanyaan Tambahan', 'Extra questions')}
            subtitle={L('Maks. 12 pertanyaan. Jawaban ikut tersimpan & masuk kolom CSV.', 'Max. 12 questions. Answers are saved & added as CSV columns.')}
            right={<Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">{draft.questions.length}/12</Pill>}
          />
          <ListEditor
            items={draft.questions}
            onChange={(list) => set({ questions: list.slice(0, 12) })}
            newItem={() => ({ id: uid('q').replace(/-/g, ''), label: '', type: 'text', required: false, placeholder: '', options: [] })}
            addLabel={L('Tambah pertanyaan', 'Add question')}
            emptyText={L('Belum ada pertanyaan tambahan. Formulir memakai isian standar saja.', 'No extra questions yet. The form only uses the standard fields.')}
            renderEdit={(it, patch) => (
              <div className="space-y-2">
                <TextInput value={it.label} maxLength={160} placeholder={L('Tulis pertanyaan...', 'Write a question...')} onChange={(e) => patch({ label: e.target.value })} />
                <div className="flex flex-wrap items-center gap-2">
                  <Select className="w-auto" value={it.type} onChange={(e) => patch({ type: e.target.value })}>
                    {Object.entries(QUESTION_TYPES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {tr(v)}
                      </option>
                    ))}
                  </Select>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" className="h-4 w-4 accent-orange-500" checked={it.required} onChange={(e) => patch({ required: e.target.checked })} />
                    {L('Wajib', 'Required')}
                  </label>
                </div>
                {(it.type === 'text' || it.type === 'textarea') && (
                  <TextInput value={it.placeholder} maxLength={80} placeholder={L('Contoh jawaban (opsional)', 'Example answer (optional)')} onChange={(e) => patch({ placeholder: e.target.value })} />
                )}
                {it.type === 'select' && (
                  <TextArea
                    rows={3}
                    value={(it.options || []).join('\n')}
                    placeholder={L('Satu pilihan per baris, contoh:\nSudah\nBelum', 'One option per line, e.g.:\nYes\nNot yet')}
                    onChange={(e) => patch({ options: e.target.value.split('\n').slice(0, 20) })}
                  />
                )}
              </div>
            )}
          />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader
            icon={ClipboardCheck}
            gradient="from-sky-400 to-indigo-600"
            title={L('Langkah 2: Pendaftaran FTTI', 'Step 2: FTTI Registration')}
            subtitle={L('Tautan formulir pendaftaran resmi yang tampil setelah Kartu Minat.', 'Official registration form link shown after the Interest Card.')}
          />
          <Segmented
            options={[
              { id: 'on', label: L('Tampilkan', 'Show') },
              { id: 'off', label: L('Sembunyikan', 'Hide') }
            ]}
            value={draft.register?.enabled ? 'on' : 'off'}
            onChange={(v) => set({ register: { ...draft.register, enabled: v === 'on' } })}
          />
          <Field label={L('Tautan formulir pendaftaran (https://)', 'Registration form link (https://)')}>
            <TextInput
              value={draft.register?.url || ''}
              maxLength={300}
              placeholder="https://bit.ly/…"
              onChange={(e) => set({ register: { ...draft.register, url: e.target.value.trim() } })}
            />
          </Field>
          {draft.register?.url && !isRegisterUrl(draft.register.url) && (
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">{L('Tautan harus diawali https:// — tautan ini tidak akan ditampilkan.', 'The link must start with https:// — this link will not be shown.')}</p>
          )}
          <Field label={L('Judul', 'Title')}>
            <TextInput value={draft.register?.title || ''} maxLength={60} onChange={(e) => set({ register: { ...draft.register, title: e.target.value } })} />
          </Field>
          <Field label={L('Keterangan', 'Description')}>
            <TextArea rows={2} value={draft.register?.text || ''} maxLength={240} onChange={(e) => set({ register: { ...draft.register, text: e.target.value } })} />
          </Field>
          <Field label={L('Teks tombol', 'Button text')}>
            <TextInput value={draft.register?.button || ''} maxLength={40} onChange={(e) => set({ register: { ...draft.register, button: e.target.value } })} />
          </Field>
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={MessageSquareText} gradient="from-violet-400 to-fuchsia-600" title={L('Persetujuan', 'Consent')} subtitle={L('Wajib dicentang peserta sebelum mengirim.', 'Participants must tick this before submitting.')} />
          <TextArea rows={3} value={draft.consentText} maxLength={400} onChange={(e) => set({ consentText: e.target.value })} />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={IdCard} gradient="from-orange-400 to-rose-600" title={L('Teks E-Card', 'E-card text')} subtitle={L('Tercetak di kartu minat yang diunduh peserta.', 'Printed on the interest card participants download.')} />
          <Field label={L('Judul kartu', 'Card title')}>
            <TextInput value={draft.cardTitle} maxLength={40} onChange={(e) => set({ cardTitle: e.target.value })} />
          </Field>
          <Field label={L('Judul pelatihan (kanan atas)', 'Training title (top right)')}>
            <TextInput value={draft.cardSubtitle} maxLength={60} onChange={(e) => set({ cardSubtitle: e.target.value })} />
          </Field>
          <Field label={L('Ayat di kartu', 'Verse on the card')}>
            <TextArea rows={2} value={draft.cardVerse} maxLength={160} onChange={(e) => set({ cardVerse: e.target.value })} />
          </Field>
          <Field label={L('Rujukan ayat', 'Verse reference')}>
            <TextInput value={draft.cardVerseRef} maxLength={40} onChange={(e) => set({ cardVerseRef: e.target.value })} />
          </Field>
          <Field label={L('Pernyataan di atas tanda tangan', 'Statement above the signature')}>
            <TextArea rows={2} value={draft.cardPledge} maxLength={200} onChange={(e) => set({ cardPledge: e.target.value })} />
          </Field>
        </Glass>
      </div>

      <p className={cx('flex items-start gap-2 px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400')}>
        <ToggleLeft className="mt-0.5 h-4 w-4 shrink-0" />
        {L(
          'Perubahan berlaku untuk pengisian berikutnya. Data yang sudah masuk tetap tersimpan; jawaban pertanyaan yang dihapus tetap muncul di CSV.',
          'Changes apply to the next submissions. Data already received stays saved; answers to deleted questions still appear in the CSV.'
        )}
      </p>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={L('Kembalikan formulir bawaan?', 'Restore the default form?')}
        icon={RotateCcw}
        gradient="from-amber-400 to-orange-600"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setConfirmReset(false)}>
              {L('Batal', 'Cancel')}
            </Btn>
            <Btn
              variant="warning"
              icon={RotateCcw}
              onClick={() => {
                setConfirmReset(false);
                setDraft(normInterestForm(DEFAULT_INTEREST_FORM));
                setDirty(true);
              }}
            >
              {L('Pakai Bawaan', 'Use default')}
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          {L('Isian draf diganti dengan formulir bawaan. Tekan', 'The draft is replaced with the default form. Press')} <b>{L('Simpan Formulir', 'Save form')}</b>{' '}
          {L('untuk memberlakukannya.', 'to apply it.')}
        </p>
      </Modal>
    </div>
  );
}

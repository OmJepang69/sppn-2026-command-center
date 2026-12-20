// Admin Studio → Minat FTTI → "Atur Formulir": Koordinator mengubah isi formulir & teks e-card
// tanpa deploy ulang. Disimpan ke bagian bersama `interestForm`; server memvalidasi isian
// peserta memakai konfigurasi yang sama (shared/forms.js).
import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, ListPlus, Type, GraduationCap, MessageSquareText, IdCard, ToggleLeft } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, Inset, ListEditor, Segmented, Modal } from '../components/ui.jsx';
import { DEFAULT_INTEREST_FORM, QUESTION_TYPES, normInterestForm } from '../../shared/forms.js';
import { uid, cx } from '../lib/utils.js';

const LABEL_FIELDS = [
  ['name', 'Nama'],
  ['gender', 'Saudara/Saudari'],
  ['local', 'Asal lokal'],
  ['education', 'Jenjang'],
  ['regYear', 'Tahun mendaftar'],
  ['trainingYear', 'Tahun masuk pelatihan'],
  ['wa', 'WhatsApp']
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
    toast(dropped > 0 ? `Formulir disimpan. ${dropped} pertanyaan kosong/tanpa pilihan diabaikan.` : 'Formulir Minat FTTI disimpan & langsung berlaku.');
  };

  return (
    <div className="space-y-5">
      <Glass className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-extrabold">Status formulir</span>
          <Segmented
            options={[
              { id: 'open', label: 'Dibuka' },
              { id: 'closed', label: 'Ditutup' }
            ]}
            value={draft.enabled ? 'open' : 'closed'}
            onChange={(v) => set({ enabled: v === 'open' })}
          />
          {dirty && <Pill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">Belum disimpan</Pill>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" size="sm" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
            Bawaan
          </Btn>
          {dirty && (
            <Btn variant="ghost" size="sm" onClick={() => { setDraft(live); setDirty(false); }}>
              Batalkan
            </Btn>
          )}
          <Btn variant="success" size="sm" icon={Save} disabled={!dirty} onClick={save}>
            Simpan Formulir
          </Btn>
        </div>
      </Glass>

      <div className="grid gap-5 xl:grid-cols-2">
        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={Type} gradient="from-amber-400 to-orange-600" title="Judul & Label" subtitle="Teks yang dilihat peserta di formulir." />
          <Field label="Judul halaman">
            <TextInput value={draft.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label="Keterangan singkat">
            <TextArea rows={2} value={draft.intro} maxLength={300} onChange={(e) => set({ intro: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            {LABEL_FIELDS.map(([k, hint]) => (
              <Field key={k} label={`Label: ${hint}`}>
                <TextInput value={draft.labels[k]} maxLength={60} onChange={(e) => setLabel(k, e.target.value)} />
              </Field>
            ))}
            <Field label="Contoh isian asal lokal">
              <TextInput value={draft.localPlaceholder} maxLength={80} onChange={(e) => set({ localPlaceholder: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nomor WhatsApp">
              <Select value={draft.waMode} onChange={(e) => set({ waMode: e.target.value })}>
                <option value="optional">Opsional</option>
                <option value="required">Wajib</option>
                <option value="hidden">Tidak ditanyakan</option>
              </Select>
            </Field>
            <Field label="Rentang tahun masuk pelatihan" hint={`Tahun ini s.d. +${draft.yearSpan} tahun`}>
              <Select value={draft.yearSpan} onChange={(e) => set({ yearSpan: Number(e.target.value) })}>
                {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} tahun ke depan
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={GraduationCap} gradient="from-sky-400 to-indigo-600" title="Pilihan Jenjang" subtitle="ID dipakai untuk rekap; ubah label sesuka hati." />
          <ListEditor
            items={draft.educationOptions}
            onChange={(list) => set({ educationOptions: list })}
            newItem={() => ({ id: uid('opt').replace(/-/g, ''), label: '' })}
            addLabel="Tambah pilihan"
            renderEdit={(it, patch) => (
              <div className="flex items-center gap-2">
                <TextInput value={it.label} maxLength={40} placeholder="Nama pilihan" onChange={(e) => patch({ label: e.target.value })} />
                <label className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300" title="Boleh bergabung grup">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-orange-500"
                    checked={draft.co.eligible.includes(it.id)}
                    onChange={(e) => setCo({ eligible: e.target.checked ? [...draft.co.eligible, it.id] : draft.co.eligible.filter((x) => x !== it.id) })}
                  />
                  Grup
                </label>
              </div>
            )}
          />
          <Inset className="space-y-2.5 p-4">
            <Toggle id="co-enabled" checked={draft.co.enabled} onChange={(v) => setCo({ enabled: v })}>
              Tawarkan bergabung grup (mis. Consecrated Ones)
            </Toggle>
            {draft.co.enabled && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nama grup">
                    <TextInput value={draft.co.title} maxLength={60} onChange={(e) => setCo({ title: e.target.value })} />
                  </Field>
                  <Field label="Lencana kecil">
                    <TextInput value={draft.co.badge} maxLength={40} onChange={(e) => setCo({ badge: e.target.value })} />
                  </Field>
                </div>
                <Field label="Teks ajakan" hint="Hanya muncul untuk jenjang yang dicentang “Grup” di atas.">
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
            title="Pertanyaan Tambahan"
            subtitle="Maks. 12 pertanyaan. Jawaban ikut tersimpan & masuk kolom CSV."
            right={<Pill className="bg-slate-500/10 text-slate-600 dark:text-slate-300">{draft.questions.length}/12</Pill>}
          />
          <ListEditor
            items={draft.questions}
            onChange={(list) => set({ questions: list.slice(0, 12) })}
            newItem={() => ({ id: uid('q').replace(/-/g, ''), label: '', type: 'text', required: false, placeholder: '', options: [] })}
            addLabel="Tambah pertanyaan"
            emptyText="Belum ada pertanyaan tambahan. Formulir memakai isian standar saja."
            renderEdit={(it, patch) => (
              <div className="space-y-2">
                <TextInput value={it.label} maxLength={160} placeholder="Tulis pertanyaan..." onChange={(e) => patch({ label: e.target.value })} />
                <div className="flex flex-wrap items-center gap-2">
                  <Select className="w-auto" value={it.type} onChange={(e) => patch({ type: e.target.value })}>
                    {Object.entries(QUESTION_TYPES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </Select>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" className="h-4 w-4 accent-orange-500" checked={it.required} onChange={(e) => patch({ required: e.target.checked })} />
                    Wajib
                  </label>
                </div>
                {(it.type === 'text' || it.type === 'textarea') && (
                  <TextInput value={it.placeholder} maxLength={80} placeholder="Contoh jawaban (opsional)" onChange={(e) => patch({ placeholder: e.target.value })} />
                )}
                {it.type === 'select' && (
                  <TextArea
                    rows={3}
                    value={(it.options || []).join('\n')}
                    placeholder={'Satu pilihan per baris, contoh:\nSudah\nBelum'}
                    onChange={(e) => patch({ options: e.target.value.split('\n').slice(0, 20) })}
                  />
                )}
              </div>
            )}
          />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={MessageSquareText} gradient="from-violet-400 to-fuchsia-600" title="Persetujuan" subtitle="Wajib dicentang peserta sebelum mengirim." />
          <TextArea rows={3} value={draft.consentText} maxLength={400} onChange={(e) => set({ consentText: e.target.value })} />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={IdCard} gradient="from-orange-400 to-rose-600" title="Teks E-Card" subtitle="Tercetak di kartu minat yang diunduh peserta." />
          <Field label="Judul kartu">
            <TextInput value={draft.cardTitle} maxLength={40} onChange={(e) => set({ cardTitle: e.target.value })} />
          </Field>
          <Field label="Sub-judul">
            <TextInput value={draft.cardSubtitle} maxLength={60} onChange={(e) => set({ cardSubtitle: e.target.value })} />
          </Field>
          <Field label="Kaki kartu">
            <TextInput value={draft.cardFooter} maxLength={60} onChange={(e) => set({ cardFooter: e.target.value })} />
          </Field>
        </Glass>
      </div>

      <p className={cx('flex items-start gap-2 px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400')}>
        <ToggleLeft className="mt-0.5 h-4 w-4 shrink-0" />
        Perubahan berlaku untuk pengisian berikutnya. Data yang sudah masuk tetap tersimpan; jawaban pertanyaan yang dihapus tetap muncul di CSV.
      </p>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Kembalikan formulir bawaan?"
        icon={RotateCcw}
        gradient="from-amber-400 to-orange-600"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setConfirmReset(false)}>
              Batal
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
              Pakai Bawaan
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">Isian draf diganti dengan formulir bawaan. Tekan <b>Simpan Formulir</b> untuk memberlakukannya.</p>
      </Modal>
    </div>
  );
}

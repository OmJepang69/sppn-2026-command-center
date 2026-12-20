// Admin Studio → Doa Harian: Koordinator mengatur hari, poin centang & beban doa bersama
// tanpa deploy ulang. Centang pribadi tiap orang tetap tersimpan di perangkatnya masing-masing.
import React, { useEffect, useState } from 'react';
import { Heart, Save, RotateCcw, CalendarDays, ListChecks, Sparkles } from 'lucide-react';
import { useApp } from '../context.js';
import { Glass, Btn, CardHeader, Pill, TextInput, TextArea, Select, Field, ListEditor, Modal } from '../components/ui.jsx';
import { DEFAULT_PRAYER, normPrayer } from '../../shared/forms.js';
import { uid } from '../lib/utils.js';

const newId = (p) => uid(p).replace(/-/g, '');

function AudienceSelect({ value, onChange }) {
  return (
    <Select className="w-auto shrink-0" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Ditampilkan untuk">
      <option value="all">Semua</option>
      <option value="team">Khusus Tim</option>
    </Select>
  );
}

export default function PrayerAdmin() {
  const { shared, store, toast } = useApp();
  const live = shared.prayer;
  const [draft, setDraft] = useState(live);
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!dirty) setDraft(live);
  }, [live, dirty]);

  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };

  const save = () => {
    const clean = normPrayer(draft);
    if (!clean.items.length || !clean.days.length) return toast('Minimal harus ada 1 hari dan 1 poin centang.');
    if (store.commit('prayer', clean, 'Memperbarui Beban Doa Harian') === false) return;
    setDraft(clean);
    setDirty(false);
    toast('Doa Harian disimpan & tampil live di semua perangkat.');
  };

  return (
    <div className="space-y-5">
      <Glass className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-500" />
          <span className="text-[15px] font-extrabold">Beban Doa Harian</span>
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
            Simpan Doa Harian
          </Btn>
        </div>
      </Glass>

      <div className="grid gap-5 xl:grid-cols-2">
        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={Sparkles} gradient="from-pink-500 to-rose-600" title="Judul Kartu" subtitle="Tampil di Beranda tim & peserta." />
          <Field label="Judul">
            <TextInput value={draft.title} maxLength={60} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label="Keterangan">
            <TextArea rows={2} value={draft.subtitle} maxLength={160} onChange={(e) => set({ subtitle: e.target.value })} />
          </Field>
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={ListChecks} gradient="from-emerald-400 to-teal-600" title="Poin Centang per Hari" subtitle="Maks. 6 poin, mis. Dipimpin Roh, Iblis Tanpa Tumpuan." />
          <ListEditor
            items={draft.items}
            onChange={(list) => set({ items: list.slice(0, 6) })}
            newItem={() => ({ id: newId('pt'), label: '' })}
            addLabel="Tambah poin"
            renderEdit={(it, patch) => <TextInput value={it.label} maxLength={40} placeholder="Nama poin doa" onChange={(e) => patch({ label: e.target.value })} />}
          />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={CalendarDays} gradient="from-sky-400 to-indigo-600" title="Hari Doa" subtitle="Maks. 14 hari. “Khusus Tim” tidak tampil untuk peserta." />
          <ListEditor
            items={draft.days}
            onChange={(list) => set({ days: list.slice(0, 14) })}
            newItem={() => ({ id: newId('day'), label: '', audience: 'all' })}
            addLabel="Tambah hari"
            renderEdit={(it, patch) => (
              <div className="flex items-center gap-2">
                <TextInput value={it.label} maxLength={40} placeholder="mis. Hari 6 (27 Des)" onChange={(e) => patch({ label: e.target.value })} />
                <AudienceSelect value={it.audience} onChange={(v) => patch({ audience: v })} />
              </div>
            )}
          />
        </Glass>

        <Glass className="space-y-3 p-5 sm:p-6">
          <CardHeader icon={Heart} gradient="from-rose-400 to-fuchsia-600" title="Beban Doa Bersama" subtitle="Pokok doa yang bisa dicentang “sudah didoakan”. Maks. 30." />
          <ListEditor
            items={draft.topics}
            onChange={(list) => set({ topics: list.slice(0, 30) })}
            newItem={() => ({ id: newId('tp'), text: '', audience: 'all' })}
            addLabel="Tambah beban doa"
            emptyText="Belum ada beban doa bersama."
            renderEdit={(it, patch) => (
              <div className="flex items-start gap-2">
                <TextArea rows={2} value={it.text} maxLength={200} placeholder="mis. Cuaca & perjalanan bus lancar" onChange={(e) => patch({ text: e.target.value })} />
                <AudienceSelect value={it.audience} onChange={(v) => patch({ audience: v })} />
              </div>
            )}
          />
        </Glass>
      </div>

      <p className="px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Centang setiap orang tersimpan di perangkat masing-masing. Mengganti nama poin/hari tidak menghapus centang; menghapus lalu menambah ulang membuat poin baru (centang mulai dari kosong).
      </p>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Kembalikan Doa Harian bawaan?"
        icon={RotateCcw}
        gradient="from-pink-500 to-rose-600"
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
                setDraft(normPrayer(DEFAULT_PRAYER));
                setDirty(true);
              }}
            >
              Pakai Bawaan
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">Draf diganti dengan 5 hari & 2 poin bawaan. Tekan <b>Simpan Doa Harian</b> untuk memberlakukannya.</p>
      </Modal>
    </div>
  );
}

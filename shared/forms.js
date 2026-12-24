// ============================================================================
// Konfigurasi yang dapat diatur Koordinator tanpa deploy ulang — DIPAKAI BERSAMA
// oleh aplikasi (tampilan) dan server (validasi /api/interest).
//   - interestForm : isi Formulir Minat FTTI + teks e-card
//   - prayer       : Beban Doa Harian (hari, poin centang, beban doa bersama)
// ============================================================================

const s = (v, max, fb = '') => {
  const t = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '';
  return (t || fb).slice(0, max);
};
const arr = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);
const safeId = (v, fb) => {
  const t = String(v ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  return t || fb;
};

export const QUESTION_TYPES = {
  text: 'Jawaban singkat',
  textarea: 'Paragraf',
  select: 'Pilihan (dropdown)',
  checkbox: 'Centang Ya/Tidak'
};

export const DEFAULT_INTEREST_FORM = {
  enabled: true,
  title: 'Minat Pelatihan Sepenuh Waktu',
  intro: 'Isi data minat persembahan diri & unduh e-card Kartu Minat Anda.',
  // Urutan & istilah mengikuti Kartu Minat cetak FTTI (desain Canva panitia)
  labels: {
    efataId: 'Efata ID',
    name: 'Nama Lengkap',
    gender: 'Jenis Kelamin',
    birthDate: 'Tanggal Lahir',
    local: 'Lokalitas',
    hall: 'Hall',
    wa: 'Nomor HP',
    education: 'Jenjang Saat Ini',
    school: 'Universitas / Sekolah',
    major: 'Jurusan',
    semester: 'Semester / Kelas',
    entryYear: 'Tahun Masuk Kuliah',
    trainingYear: 'Perkiraan Masuk FTTI',
    pledgeDate: 'Tanggal Mempersembahkan Diri',
    signature: 'Tanda Tangan',
    regYear: 'Tahun Mendaftar'
  },
  localPlaceholder: 'cth: Jakarta, Bekasi, Tangerang',
  educationOptions: [
    { id: 'smp', label: 'SMP' },
    { id: 'sma', label: 'SMA / SMK' },
    { id: 'kuliah', label: 'Mahasiswa' },
    { id: 'kerja', label: 'Bekerja' },
    { id: 'lainnya', label: 'Lainnya' }
  ],
  yearSpan: 10,
  waMode: 'optional', // optional | required | hidden
  co: {
    enabled: true,
    title: 'Grup Consecrated Ones',
    badge: 'Khusus SMA',
    text: 'Saya ingin bergabung dengan grup Consecrated Ones untuk persekutuan & persiapan menuju pelatihan.',
    eligible: ['sma']
  },
  questions: [],
  // Langkah 2 setelah Kartu Minat: formulir pendaftaran resmi FTTI (tautan luar)
  register: {
    enabled: true,
    title: 'Pendaftaran FTTI',
    text: 'Sudah siap mengikuti pelatihan FTTI? Setelah mengisi Kartu Minat, daftarkan diri lewat formulir pendaftaran resmi.',
    button: 'Buka Formulir Pendaftaran',
    url: 'https://bit.ly/registrationftt-1'
  },
  consentText:
    'Saya setuju data di atas, termasuk foto & tanda tangan, dikirim kepada panitia/koordinator FTTI SPPN 2026 untuk keperluan pendataan & penggembalaan.',
  cardTitle: 'KARTU MINAT',
  cardSubtitle: 'FULL-TIME TRAINING INDONESIA',
  cardVerse: 'Ia yang memanggil kamu adalah setia, Ia juga akan menggenapinya.',
  cardVerseRef: '1 Tesalonika 5:24',
  cardPledge: 'Saya mempersembahkan diri untuk mengikuti FTTI selama 2 tahun untuk diperlengkapi bagi pembangunan tubuh Kristus',
  cardFooter: 'Saksi-Saksi Kristus yang Setia'
};

// Teks bawaan lama yang tersimpan apa adanya di konfigurasi → diganti teks bawaan baru (kartu Canva).
// Teks yang sudah diubah sendiri oleh Koordinator tidak disentuh.
const LEGACY_DEFAULTS = {
  labels: {
    gender: ['Saudara / Saudari'],
    local: ['Asal Lokal (Gereja di ...)'],
    trainingYear: ['Rencana Tahun Masuk Pelatihan'],
    wa: ['Nomor WhatsApp']
  },
  cardTitle: ['KARTU MINAT PERSEMBAHAN'],
  coBadge: ['Prototipe • khusus SMA'],
  consentText: ['Saya setuju data di atas (tanpa foto) dikirim kepada panitia/koordinator FTTI SPPN 2026 untuk keperluan pendataan & penggembalaan.'],
  cardSubtitle: ['Pelatihan Sepenuh Waktu Indonesia']
};
const modern = (v, old) => (typeof v === 'string' && (old || []).includes(v.trim()) ? '' : v);

// Kolom yang tampil per jenjang (id jenjang bawaan; jenjang buatan Koordinator menampilkan semua kecuali Tahun Masuk Kuliah)
export function cardFieldsFor(education) {
  const e = String(education || '');
  return {
    school: e !== 'kerja',
    major: e !== 'smp' && e !== 'kerja',
    semester: e !== 'kerja' && e !== 'lainnya',
    entryYear: e === 'kuliah'
  };
}
export const INTAKES = ['jan', 'jun'];

export function isRegisterUrl(u) {
  return typeof u === 'string' && u.length <= 300 && /^https:\/\/[^\s"'<>\\]+\.[^\s"'<>\\]+$/i.test(u);
}

export function normInterestForm(raw) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const D = DEFAULT_INTEREST_FORM;
  const L = d.labels && typeof d.labels === 'object' ? d.labels : {};
  const labels = {};
  for (const k of Object.keys(D.labels)) labels[k] = s(modern(L[k], LEGACY_DEFAULTS.labels[k]), 60, D.labels[k]);
  const seen = new Set();
  let educationOptions = arr(d.educationOptions)
    .map((o, i) => ({ id: safeId(o?.id, `opt${i}`), label: s(o?.label, 40) }))
    .filter((o) => o.label && !seen.has(o.id) && seen.add(o.id))
    .slice(0, 12);
  if (!educationOptions.length) educationOptions = D.educationOptions.map((o) => ({ ...o }));
  const co = d.co && typeof d.co === 'object' ? d.co : {};
  const optIds = new Set(educationOptions.map((o) => o.id));
  const qSeen = new Set();
  const questions = arr(d.questions)
    .map((q, i) => {
      const type = QUESTION_TYPES[q?.type] ? q.type : 'text';
      return {
        id: safeId(q?.id, `q${i}`),
        label: s(q?.label, 160),
        type,
        required: q?.required === true,
        placeholder: s(q?.placeholder, 80),
        options: type === 'select' ? arr(q?.options).map((o) => s(o, 60)).filter(Boolean).slice(0, 20) : []
      };
    })
    .filter((q) => q.label && !qSeen.has(q.id) && qSeen.add(q.id) && (q.type !== 'select' || q.options.length))
    .slice(0, 12);
  const span = Number.parseInt(d.yearSpan, 10);
  const rg = d.register && typeof d.register === 'object' ? d.register : null;
  const rgUrl = rg ? s(rg.url, 300) : DEFAULT_INTEREST_FORM.register.url;
  return {
    enabled: d.enabled !== false,
    title: s(d.title, 80, D.title),
    intro: s(d.intro, 300, D.intro),
    labels,
    localPlaceholder: s(d.localPlaceholder, 80, D.localPlaceholder),
    educationOptions,
    yearSpan: Number.isInteger(span) ? Math.min(15, Math.max(1, span)) : D.yearSpan,
    waMode: ['optional', 'required', 'hidden'].includes(d.waMode) ? d.waMode : D.waMode,
    co: {
      enabled: co.enabled === undefined ? D.co.enabled : co.enabled === true,
      title: s(co.title, 60, D.co.title),
      badge: (LEGACY_DEFAULTS.coBadge.includes(String(co.badge || '').trim()) ? D.co.badge : s(co.badge, 40, '')),
      text: s(co.text, 300, D.co.text),
      // Firebase menghapus [] → objek co tersimpan tanpa eligible = tidak ada
      eligible: (d.co === undefined ? D.co.eligible : arr(co.eligible)).map((x) => String(x)).filter((x) => optIds.has(x))
    },
    questions,
    register: {
      // hanya https agar tombol tidak bisa dipakai untuk javascript:/data:
      url: isRegisterUrl(rgUrl) ? rgUrl : '',
      enabled: (rg ? rg.enabled !== false : true) && isRegisterUrl(rgUrl),
      title: s(rg?.title, 60, DEFAULT_INTEREST_FORM.register.title),
      text: s(rg?.text, 240, DEFAULT_INTEREST_FORM.register.text),
      button: s(rg?.button, 40, DEFAULT_INTEREST_FORM.register.button)
    },
    consentText: s(modern(d.consentText, LEGACY_DEFAULTS.consentText), 400, D.consentText),
    cardTitle: s(modern(d.cardTitle, LEGACY_DEFAULTS.cardTitle), 40, D.cardTitle),
    cardSubtitle: s(modern(d.cardSubtitle, LEGACY_DEFAULTS.cardSubtitle), 60, D.cardSubtitle),
    cardVerse: s(d.cardVerse, 160, D.cardVerse),
    cardVerseRef: s(d.cardVerseRef, 40, D.cardVerseRef),
    cardPledge: s(d.cardPledge, 200, D.cardPledge),
    cardFooter: s(d.cardFooter, 60, D.cardFooter)
  };
}

// ---------------- Beban Doa Harian ----------------
export const DEFAULT_PRAYER = {
  title: 'Beban Doa Harian',
  subtitle: 'Tandai setiap hari: Dipimpin oleh Roh & Iblis tidak ada tumpuan.',
  items: [
    { id: 'ledBySpirit', label: 'Dipimpin Roh' },
    { id: 'noFoothold', label: 'Iblis Tanpa Tumpuan' }
  ],
  days: [
    { id: '1', label: 'Hari 1 (22 Des)', audience: 'all' },
    { id: '2', label: 'Hari 2 (23 Des)', audience: 'all' },
    { id: '3', label: 'Hari 3 (24 Des)', audience: 'all' },
    { id: '4', label: 'Hari 4 (25 Des)', audience: 'all' },
    { id: '5', label: 'Hari 5 (26 Des)', audience: 'all' }
  ],
  topics: []
};

export function normPrayer(raw) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const D = DEFAULT_PRAYER;
  const uniq = (list, map, max) => {
    const seen = new Set();
    return arr(list)
      .map(map)
      .filter((x) => x.label !== '' && x.text !== '' && !seen.has(x.id) && seen.add(x.id))
      .slice(0, max);
  };
  const items = d.items === undefined ? D.items.map((x) => ({ ...x })) : uniq(d.items, (x, i) => ({ id: safeId(x?.id, `p${i}`), label: s(x?.label, 40) }), 6);
  const days =
    d.days === undefined
      ? D.days.map((x) => ({ ...x }))
      : uniq(d.days, (x, i) => ({ id: safeId(x?.id, `d${i}`), label: s(x?.label, 40), audience: x?.audience === 'team' ? 'team' : 'all' }), 14);
  const topics = uniq(d.topics, (x, i) => ({ id: safeId(x?.id, `t${i}`), text: s(x?.text, 200), audience: x?.audience === 'team' ? 'team' : 'all' }), 30);
  return {
    title: s(d.title, 60, D.title),
    subtitle: s(d.subtitle, 160, D.subtitle),
    items,
    days,
    topics
  };
}

// Status centang pribadi; jatuh balik ke format lama (personal.prayerDays)
export function prayerChecked(personal, dayId, itemId) {
  const v = personal?.prayerChecks?.[dayId]?.[itemId];
  if (v !== undefined) return Boolean(v);
  const legacy = Array.isArray(personal?.prayerDays) ? personal.prayerDays.find((x) => String(x.day) === String(dayId)) : null;
  return Boolean(legacy?.[itemId]);
}

// ---------------- Validasi isian Formulir Minat (server = penegak, klien = pra-cek) ----------------
const cleanText = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);

// message = Indonesia (bawaan); en = English (dipakai bila klien meminta bahasa Inggris)
export class FormError extends Error {
  constructor(message, field, en) {
    super(message);
    this.status = 400;
    this.field = field;
    if (en) this.en = en;
  }
}

// Tanggal lahir YYYY-MM-DD yang benar-benar ada di kalender
function parseBirthDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v ?? '').trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? { y, iso: m[0] } : null;
}

export function validateInterest(input, formRaw, year = new Date().getFullYear(), month = new Date().getMonth() + 1) {
  const form = normInterestForm(formRaw);
  const d = input && typeof input === 'object' ? input : {};
  const name = cleanText(d.name, 80).replace(/\s+/g, ' ');
  const local = cleanText(d.local, 80).replace(/\s+/g, ' ');
  const gender = d.gender === 'saudari' ? 'saudari' : d.gender === 'saudara' ? 'saudara' : '';
  const opt = form.educationOptions.find((o) => o.id === d.education);
  const trainingYear = Number.parseInt(d.trainingYear, 10);
  const wa = form.waMode === 'hidden' ? '' : String(d.wa ?? '').replace(/\D/g, '').replace(/^0/, '62');
  const coEligible = form.co.enabled && opt && form.co.eligible.includes(opt.id);
  const joinCO = Boolean(coEligible && d.joinCO === true);
  if (name.length < 2) throw new FormError('Nama lengkap minimal 2 huruf.', 'name', 'Full name must be at least 2 letters.');
  if (local.length < 2) throw new FormError(`${form.labels.local} wajib diisi.`, 'local', `${form.labels.local} is required.`);
  if (!gender) throw new FormError('Pilih Saudara atau Saudari.', 'gender', 'Choose Brother or Sister.');
  if (!opt) throw new FormError(`Pilih ${form.labels.education.toLowerCase()}.`, 'education', `Please choose: ${form.labels.education}.`);
  if (!Number.isInteger(trainingYear) || trainingYear < year || trainingYear > year + form.yearSpan) {
    throw new FormError(`Tahun masuk pelatihan harus antara ${year} dan ${year + form.yearSpan}.`, 'trainingYear', `Training start year must be between ${year} and ${year + form.yearSpan}.`);
  }
  if (wa && (wa.length < 9 || wa.length > 15)) throw new FormError('Nomor WhatsApp tidak valid.', 'wa', 'WhatsApp number is not valid.');
  if (!wa && form.waMode === 'required') throw new FormError('Nomor WhatsApp wajib diisi.', 'wa', 'WhatsApp number is required.');
  if (joinCO && !wa) throw new FormError(`Nomor WhatsApp wajib diisi untuk bergabung dengan ${form.co.title}.`, 'wa', `A WhatsApp number is required to join ${form.co.title}.`);
  // Kolom Kartu Minat cetak
  const lb = form.labels;
  const show = cardFieldsFor(opt.id);
  const efataId = cleanText(d.efataId, 40);
  const birth = parseBirthDate(d.birthDate);
  if (!birth) throw new FormError(`${lb.birthDate} wajib diisi dengan benar.`, 'birthDate', `${lb.birthDate} is required and must be a valid date.`);
  if (birth.y < year - 70 || birth.y > year - 8) throw new FormError(`${lb.birthDate} tidak masuk akal. Periksa tahunnya.`, 'birthDate', `${lb.birthDate} looks wrong. Please check the year.`);
  const hall = cleanText(d.hall, 40);
  const school = show.school ? cleanText(d.school, 80) : '';
  const major = show.major ? cleanText(d.major, 60) : '';
  const semester = show.semester ? cleanText(d.semester, 20) : '';
  let entryYear = '';
  if (show.entryYear && d.entryYear !== undefined && d.entryYear !== null && String(d.entryYear).trim() !== '') {
    entryYear = Number.parseInt(d.entryYear, 10);
    if (!Number.isInteger(entryYear) || entryYear < year - 15 || entryYear > year + 1) throw new FormError(`${lb.entryYear} tidak valid.`, 'entryYear', `${lb.entryYear} is not valid.`);
  }
  const intake = INTAKES.includes(d.intake) ? d.intake : '';
  if (!intake) throw new FormError(`Pilih JAN atau JUN untuk ${lb.trainingYear}.`, 'intake', `Choose JAN or JUN for ${lb.trainingYear}.`);
  if (trainingYear === year && (intake === 'jan' ? 1 : 6) < month) {
    throw new FormError(`${lb.trainingYear} ${intake.toUpperCase()} ${trainingYear} sudah lewat. Pilih angkatan berikutnya.`, 'intake', `${lb.trainingYear} ${intake.toUpperCase()} ${trainingYear} has already passed. Choose a later intake.`);
  }
  const rawAnswers = d.answers && typeof d.answers === 'object' ? d.answers : {};
  const answers = {};
  for (const q of form.questions) {
    let v = rawAnswers[q.id];
    if (q.type === 'checkbox') {
      v = v === true;
      if (q.required && !v) throw new FormError(`"${q.label}" wajib dicentang.`, `q_${q.id}`, `"${q.label}" must be checked.`);
      if (v) answers[q.id] = true;
      continue;
    }
    v = cleanText(v, q.type === 'textarea' ? 1000 : 200);
    if (q.type === 'select' && v && !q.options.includes(v)) throw new FormError(`Pilihan "${q.label}" tidak valid.`, `q_${q.id}`, `Invalid choice for "${q.label}".`);
    if (q.required && !v) throw new FormError(`"${q.label}" wajib diisi.`, `q_${q.id}`, `"${q.label}" is required.`);
    if (v) answers[q.id] = v;
  }
  if (d.consent !== true) throw new FormError('Persetujuan pengiriman data wajib dicentang.', 'consent', 'You must agree to send your data.');
  // Tanda tangan (gambar) tetap di perangkat; server hanya mencatat bahwa pernyataan ditandatangani
  const pledge = d.pledge === true;
  return { pledge, efataId, name, gender, birthDate: birth.iso, local, hall, wa, education: opt.id, educationLabel: opt.label, school, major, semester, entryYear, trainingYear, intake, joinCO, answers };
}

// Label jawaban untuk rekap (pertanyaan yang sudah dihapus tetap tampil dengan id-nya)
export function answerColumns(form, items) {
  const cols = form.questions.map((q) => ({ id: q.id, label: q.label }));
  const known = new Set(cols.map((c) => c.id));
  for (const it of items || []) {
    for (const k of Object.keys(it?.answers || {})) {
      if (!known.has(k)) {
        known.add(k);
        cols.push({ id: k, label: `(dihapus) ${k}` });
      }
    }
  }
  return cols;
}

// Nama berkas kartu yang sistematis (Drive & ZIP): "Nama Lengkap - Lokalitas - FTTI-2026-XXXXX.png"
export function cardFileName(item) {
  const clean = (s) =>
    String(s || '')
      .replace(/[\\/:*?"<>|#%\u0000-\u001f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
  return [clean(item?.name) || 'Tanpa Nama', clean(item?.local), item?.cardNo].filter(Boolean).join(' - ') + '.png';
}
// Subfolder Drive menurut jenis kelamin
export const cardFolder = (item) => (item?.gender === 'saudari' ? 'sister' : 'brother');
export const CARD_FOLDER_NAMES = { brother: 'Brother', sister: 'Sister' };

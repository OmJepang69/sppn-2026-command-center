// ============================================================================
// DATA BAWAAN SPPN 2026 — nilai awal sebelum Koordinator mengubahnya lewat
// Admin Studio. Semua bagian "shared" disinkronkan live ke Firebase.
// ============================================================================

import { INITIAL_HYMNS_PPT } from './hymns.js';

export const TEAM_ROLES = [
  { id: 'koordinator', label: 'Koordinator / Admin', pic: 'Sdra. Michael Evan', icon: 'ShieldCheck', gradient: 'from-amber-400 to-orange-600', desc: 'Akses penuh: Admin Studio, semua divisi, menu kustom, konektor cloud & PIN peran.' },
  { id: 'musik', label: 'Musik & Choir', pic: 'Sdra. Alex & Sdra. Filipo', icon: 'Music', gradient: 'from-emerald-400 to-teal-600', desc: 'Kelola progres Musik/Choir, hafalan kidung wajib, & edit slide PPT Kidung.' },
  { id: 'gt', label: 'Tim GT', pic: 'Sdra. Wahyu Simbolon & 7 Sdra/i', icon: 'Users', gradient: 'from-violet-400 to-purple-600', desc: 'Kelola daftar anggota & kesiapan Tim GT (koordinasi Sdri. Agnes).' },
  { id: 'corner', label: 'FTT Corner & Piket', pic: 'Tim Booth FTT Corner', icon: 'Store', gradient: 'from-orange-400 to-rose-500', desc: 'Kelola materi FTT Corner & jadwal piket jaga booth.' },
  { id: 'kamera', label: 'Kamera & Dokumentasi', pic: 'Sdra. Calvin F & Sdra. Juan', icon: 'Camera', gradient: 'from-sky-400 to-blue-600', desc: 'Kelola checklist kesiapan peralatan & jadwal dokumentasi.' },
  { id: 'kesaksian', label: 'Tim Kesaksian', pic: '1 Saudara & 2 Saudari', icon: 'MessageSquare', gradient: 'from-pink-400 to-rose-600', desc: 'Kelola nama pembicara, topik, & kesiapan kesaksian Sesi FTTI.' },
  { id: 'bus', label: 'PIC Bus Rombongan', pic: 'PIC Bus Rombongan Jakarta', icon: 'Bus', gradient: 'from-orange-400 to-amber-600', desc: 'Absensi naik bus (berangkat & pulang) per bus + menu peserta. Tanpa akses data internal tim.' },
  { id: 'peserta', label: 'Peserta / Pemuda', pic: 'Peserta SPPN 2026', icon: 'UserRound', gradient: 'from-slate-400 to-slate-600', desc: 'Jadwal peserta, info bus, kidung & materi, persiapan, doa harian & formulir Minat FTTI.' }
];

export const GROUP_STUDY_PHASES = [
  {
    id: 1,
    short: 'Doa-Baca',
    title: 'Fase 1: Doa-Baca Fondasi',
    durationSec: 10 * 60,
    minutes: 10,
    accent: 'from-blue-600 to-indigo-600',
    pill: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
    desc: 'Doa-baca judul berita, judul-judul Romawi, dan 1 ayat kunci agar para pemuda menangkap garis besar inti berita.'
  },
  {
    id: 2,
    short: 'Tukar Catatan',
    title: 'Fase 2: Tukar Catatan',
    durationSec: 15 * 60,
    minutes: 15,
    accent: 'from-emerald-600 to-teal-600',
    pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
    desc: 'Saling melengkapi catatan masing-masing dari sesi berita agar tidak ada poin atau beban penting yang terlewat.'
  },
  {
    id: 3,
    short: 'Outline',
    title: 'Fase 3: Membicarakan Outline',
    durationSec: 10 * 60,
    minutes: 10,
    accent: 'from-amber-500 to-orange-600',
    pill: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
    desc: 'Membicarakan secara urut berdasarkan outline (Romawi & sub-poin), dibagi rata sesuai jumlah anggota tim.'
  },
  {
    id: 4,
    short: 'Tanya & Doa',
    title: 'Fase 4: Tanya Jawab & Doa',
    durationSec: 10 * 60,
    minutes: 10,
    accent: 'from-purple-600 to-fuchsia-600',
    pill: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200',
    desc: 'Tanya jawab singkat mengenai penerapan praktis, ditutup dengan saling mendoakan dalam satu roh.'
  }
];

export const DEFAULT_DAYS = [
  { id: 'pra', label: 'Pra-SPPN', sub: '22–23 Des' },
  { id: '24', label: 'Kamis', sub: '24 Des' },
  { id: '25', label: 'Jumat', sub: '25 Des' },
  { id: '26', label: 'Sabtu', sub: '26 Des' }
];

export const SCHEDULE_CATEGORIES = {
  sesi: { label: 'Sesi Berita', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  ftti: { label: 'FTTI', cls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  grouping: { label: 'Grouping', cls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  kamar: { label: 'Kamar & Makan', cls: 'bg-purple-500/15 text-purple-700 dark:text-purple-300' },
  transport: { label: 'Transport', cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  general: { label: 'Umum', cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300' }
};

// audience: 'all' = semua, 'team' = khusus tim pelayanan, 'peserta' = versi khusus peserta
// Sumber: Jadwal SPPN 2026 resmi (24–26 Des) + agenda internal tim FTTI.
export const INITIAL_SCHEDULE = [
  // Pra-SPPN (22-23 Des) — khusus tim
  { id: 'pra-1', day: 'pra', time: '22 Des', title: 'Keberangkatan Kloter 1 (FTTI)', category: 'transport', audience: 'team', detail: 'Tim FTTI berangkat lebih awal ke Bandung. Bawa jas lengkap, dasi kotak, tumbler, dan perlengkapan FTT Corner.' },
  { id: 'pra-2', day: 'pra', time: '22–23 Des', title: 'Setup FTT Corner & Koordinasi Teknis', category: 'ftti', audience: 'team', detail: 'Cek Poster, Booklet, Video Profil, Kartu Minat, Form, serta koordinasi Choir (Sdra. Yosian & Gembala) & GT (Sdri. Agnes).' },
  { id: 'pra-3', day: 'pra', time: '23 Des', title: 'Gladi Resik Choir, Kesaksian & Kamera', category: 'ftti', audience: 'team', detail: 'Cek hafalan 2 kidung wajib (20 Abad Ini & S.603 bait 1, 2, 4), 1 Sdra & 2 Sdri kesaksian, serta posisi kamera.' },

  // Kamis, 24 Des
  { id: 'd1-1', day: '24', time: '09.30', title: 'Kumpul Kloter 2 di Hall 3 Jakarta', category: 'transport', audience: 'team', detail: 'Batas maksimal kumpul di Hall 3 Jakarta untuk Kloter 2.' },
  { id: 'd1-2', day: '24', time: '10.30', title: 'Batas Tiba di Titik Kumpul Bus', category: 'transport', audience: 'all', busOnly: true, busLeg: 'depart', detail: 'Untuk yang berangkat dengan rombongan bus dari Jakarta: sudah berada di titik kumpul sesuai bus masing-masing maksimal 10.30 WIB (lihat “Bus Saya” atau bit.ly/BusSPPN26). Bawa bekal makan siang sendiri — panitia tidak menyediakan makan siang perjalanan.' },
  { id: 'd1-3', day: '24', time: '11.00', title: 'Bus Berangkat ke Hall 1 Bandung', category: 'transport', audience: 'all', busOnly: true, busLeg: 'depart', detail: 'Bus rombongan Jakarta berangkat dari titik kumpul menuju Jl. Katapang No. 11, Bandung. Makan siang mandiri selama perjalanan.' },
  { id: 'd1-4a', day: '24', time: 's.d. 16.00', title: 'Tiba di Hall 1 Bandung', category: 'general', audience: 'all', detail: 'Gereja di Bandung, Jl. Katapang No. 11, Malabar, Kec. Lengkong, Kota Bandung.' },
  { id: 'd1-4', day: '24', time: '16.00–17.00', title: 'Daftar Ulang', category: 'general', audience: 'all', detail: 'Registrasi, ambil Name Tag (wajib dipakai di area Balai Sidang), dan masuk kamar.' },
  { id: 'd1-5', day: '24', time: '17.00–18.00', title: 'Briefing Tata Tertib', category: 'general', audience: 'all', detail: 'Pengarahan tata tertib Balai Sidang, ruang makan lantai 2, kamar, dan jadwal SPPN.' },
  { id: 'd1-6', day: '24', time: '18.00–19.00', title: 'Makan Malam & Pendampingan Pemuda', category: 'kamar', audience: 'team', detail: 'Makan di lantai 2. FTTI peka mendampingi pemuda & saudara/i semester akhir.' },
  { id: 'd1-6p', day: '24', time: '18.00–19.00', title: 'Makan Malam', category: 'kamar', audience: 'peserta', detail: 'Makan di ruang makan lantai 2. Ucapkan terima kasih kepada yang melayani & habiskan makanan yang diambil.' },
  { id: 'd1-7', day: '24', time: '19.00–20.00', title: 'Sesi 1: Saksi-Saksi', category: 'sesi', audience: 'all', detail: 'Hadir 5 menit sebelumnya, HP silent, aktif mencatat! Kidung: NS 955 + S.15.', linkedBerita: 1, linkedHymns: ['ns955', 's15'] },
  { id: 'd1-8', day: '24', time: '20.00–20.30', title: 'Grouping', category: 'grouping', audience: 'all', detail: 'Group belajar sesuai pembagian tim Sport Hall 1–5.' },
  { id: 'd1-9', day: '24', time: '20.30–21.00', title: 'Snack Time', category: 'general', audience: 'all', detail: 'Berbaur lintas lokalitas & hall, saling menyuplai.' },
  { id: 'd1-10', day: '24', time: '21.00–21.30', title: 'Istirahat & Persiapan Kamar', category: 'kamar', audience: 'team', detail: 'Rapikan kamar, dilarang makan di dalam kamar, jaga ketenangan.' },
  { id: 'd1-11', day: '24', time: '21.30–22.30', title: 'Penuntutan & Doa Malam Kamar (Malam 1)', category: 'kamar', audience: 'team', detail: 'Sharing pengalaman selama pelatihan & sukacita yang didapat, lalu doa malam bersama.' },
  { id: 'd1-10p', day: '24', time: '21.00 – selesai', title: 'Istirahat', category: 'kamar', audience: 'peserta', detail: 'Jaga ketenangan kamar, rapikan barang, dan tidak makan di dalam kamar.' },

  // Jumat, 25 Des
  { id: 'd2-1', day: '25', time: '06.00–07.30', title: 'Penyegaran Pagi & Mandi', category: 'kamar', audience: 'all', detail: 'Mandi cepat, rapikan tempat tidur, matikan lampu/AC, ketua kamar titip kunci di meja Tata Harian.' },
  { id: 'd2-2', day: '25', time: '07.30–08.30', title: 'Makan Pagi & Pendampingan', category: 'kamar', audience: 'team', detail: 'Ucapkan terima kasih, habiskan makanan, bersekutu bersama peserta lain.' },
  { id: 'd2-2p', day: '25', time: '07.30–08.30', title: 'Makan Pagi', category: 'kamar', audience: 'peserta', detail: 'Ucapkan terima kasih, habiskan makanan, dan bersekutu dengan peserta lain.' },
  { id: 'd2-3', day: '25', time: '08.30–10.00', title: 'Sesi 2: Pemberita Injil dan Kebenaran', category: 'sesi', audience: 'all', detail: 'Kidung: K.665 (Memberitakan Injil – Suplaikan Kristus). Catat poin kunci untuk Grouping siang.', linkedBerita: 2, linkedHymns: ['k665'] },
  { id: 'd2-4', day: '25', time: '10.00–10.30', title: 'Break Time (Snack)', category: 'general', audience: 'all', detail: 'Gunakan waktu break untuk ke toilet & mampir ke FTT Corner.' },
  { id: 'd2-5', day: '25', time: '10.30–12.30', title: 'Sesi 3: Imam-Imam yang Berjerih Lelah', category: 'sesi', audience: 'all', detail: 'Kidung: K.657 (Menikmati Kristus sebagai Segala).', linkedBerita: 3, linkedHymns: ['k657'] },
  { id: 'd2-6', day: '25', time: '12.30–13.30', title: 'Makan Siang & Pendampingan', category: 'kamar', audience: 'team', detail: 'Peka terhadap pemuda/saudara-i semester akhir. Bagikan kenikmatan Berita 2 & 3.' },
  { id: 'd2-6p', day: '25', time: '12.30–13.30', title: 'Makan Siang', category: 'kamar', audience: 'peserta', detail: 'Bagikan kenikmatan Berita 2 & 3 dengan teman semeja.' },
  { id: 'd2-7', day: '25', time: '13.30–14.30', title: 'Grouping (Sesi 2 & 3)', category: 'grouping', audience: 'all', detail: "Alur 45 menit: 10' doa-baca, 15' tukar catatan, 10' outline, 10' tanya jawab & doa." },
  { id: 'd2-8', day: '25', time: '14.30–16.30', title: 'Doa, Istirahat & Persiapan Sesi FTTI', category: 'ftti', audience: 'team', detail: 'Ganti Jas Lengkap + Dasi Kotak! Cek Choir (20 Abad Ini & S.603), Kesaksian, FTT Corner, dan Kamera.', linkedHymns: ['s603', 'abad20'] },
  { id: 'd2-8p', day: '25', time: '14.30–16.30', title: 'Doa dan Istirahat', category: 'kamar', audience: 'peserta', detail: 'Waktu doa pribadi & istirahat sebelum Sesi FTTI.' },
  { id: 'd2-9', day: '25', time: '16.30–18.00', title: 'SESI FTTI (Pelayanan Utama)', category: 'ftti', audience: 'team', detail: 'Choir (20 Abad Ini & S.603 bait 1, 2, 4), Kesaksian (1 Sdra & 2 Sdri), Video Profil, & FTT Corner.', linkedHymns: ['s603', 'abad20'] },
  { id: 'd2-9p', day: '25', time: '16.30–18.00', title: 'Sesi FTTI', category: 'ftti', audience: 'peserta', detail: 'Sesi Pelatihan Sepenuh Waktu: choir, kesaksian & video profil. Terbeban? Isi Kartu Minat di menu Minat FTTI dan unduh e-card Anda.' },
  { id: 'd2-10', day: '25', time: '18.00–19.00', title: 'Makan Malam & Tindak Lanjut FTT', category: 'kamar', audience: 'team', detail: 'Dampingi pemuda yang terbeban setelah Sesi FTTI & arahkan mengisi Kartu Minat / Form.' },
  { id: 'd2-10p', day: '25', time: '18.00–19.00', title: 'Makan Malam', category: 'kamar', audience: 'peserta', detail: 'Makan di ruang makan lantai 2.' },
  { id: 'd2-11', day: '25', time: '19.00–20.00', title: 'Sesi 4: Ranting Pokok Anggur', category: 'sesi', audience: 'all', detail: 'Kidung: S.2006 + K.655.', linkedBerita: 4, linkedHymns: ['s2006', 'k655'] },
  { id: 'd2-12', day: '25', time: '20.00–20.30', title: 'Bagi Nikmat', category: 'grouping', audience: 'all', detail: 'Ambil kesempatan berdiri, sharing, dan bersaksi tetap dalam roh.' },
  { id: 'd2-13', day: '25', time: '20.30–21.00', title: 'Snack Time', category: 'general', audience: 'all', detail: 'Perbauran hangat sebelum kembali ke kamar.' },
  { id: 'd2-14', day: '25', time: '21.00–21.30', title: 'Istirahat & Persiapan Kamar', category: 'kamar', audience: 'team', detail: 'Rapikan barang bawaan agar siap menjelang hari terakhir.' },
  { id: 'd2-15', day: '25', time: '21.30–22.30', title: 'Penuntutan & Doa Malam Kamar (Malam 2)', category: 'kamar', audience: 'team', detail: 'Sharing pengalaman pelatihan, sukacita yang didapat, dan doa penutup malam.' },
  { id: 'd2-14p', day: '25', time: '21.00 – selesai', title: 'Istirahat', category: 'kamar', audience: 'peserta', detail: 'Rapikan barang bawaan agar siap menjelang hari terakhir.' },

  // Sabtu, 26 Des
  { id: 'd3-1', day: '26', time: '06.00–07.30', title: 'Penyegaran Pagi, Mandi & Packing Pulang', category: 'kamar', audience: 'all', detail: 'Cek ulang kamar agar tidak ada barang tertinggal (tumbler, charger, sepatu, obat).' },
  { id: 'd3-2', day: '26', time: '07.30–08.30', title: 'Makan Pagi', category: 'kamar', audience: 'all', detail: 'Makan pagi bersama di lantai 2.' },
  { id: 'd3-3', day: '26', time: '08.30–10.00', title: 'Special Fellowship', category: 'sesi', audience: 'all', detail: 'Persekutuan khusus lintas lokalitas.' },
  { id: 'd3-4', day: '26', time: '10.00–10.30', title: 'Break Time (Snack)', category: 'general', audience: 'all', detail: 'Kesempatan terakhir mampir ke FTT Corner & tukar kontak.' },
  { id: 'd3-5', day: '26', time: '10.30–12.30', title: 'Sesi 5: Kesimpulan (Gerbang Yerusalem Baru)', category: 'sesi', audience: 'all', detail: 'Kidung: S.507 (Kumpul di Yerusalem).', linkedBerita: 5, linkedHymns: ['s507'] },
  { id: 'd3-6', day: '26', time: '12.30–13.30', title: 'Makan Siang', category: 'general', audience: 'all', detail: 'Makan siang terakhir di Hall 1 Bandung.' },
  { id: 'd3-7', day: '26', time: '13.30', title: 'Kembali ke Lokal Masing-Masing', category: 'transport', audience: 'all', detail: 'Cek kamar & barang bawaan sebelum meninggalkan Hall 1 Bandung. Sampai jumpa di Perbauran Pemuda Tahun 2027!' },
  { id: 'd3-7b', day: '26', time: '13.30', title: 'Bus Pulang ke Jakarta', category: 'transport', audience: 'all', busOnly: true, busLeg: 'return', detail: 'Naik bus kepulangan sesuai pembagian bus Anda (lihat “Bus Saya”) dari Hall 1 Bandung setelah makan siang. Ikuti arahan PIC bus; waktu pasti diumumkan panitia di lokasi.' },
  { id: 'd3-8', day: '26', time: '13.30', title: 'Beres-beres Inventaris FTT Corner', category: 'ftti', audience: 'team', detail: 'Cek & kemas seluruh inventaris FTT Corner sebelum naik bus.' }
];

export const INITIAL_MINISTRY = {
  coordinator: {
    pic: 'Sdra. Michael Evan',
    tasks: [
      { id: 'c1', text: 'Sinkronisasi alur pelayanan FTTI dengan panitia SPPN Bandung', done: false },
      { id: 'c2', text: 'Pastikan distribusi tim Sport Hall 1–5 jelas untuk setiap anggota', done: false },
      { id: 'c3', text: 'Briefing final keberangkatan Kloter 1 (22 Des) & Kloter 2 (24 Des)', done: false }
    ]
  },
  musicChoir: {
    pics: 'Sdra. Alex & Sdra. Filipo',
    coordination: 'Sdra. Yosian & Gembala',
    songs: [
      { id: 'ms1', hymnId: 'abad20', title: '20 Abad Ini', detail: 'Kidung Wajib FTTI — Wajib Dihafal', status: 'proses' },
      { id: 'ms2', hymnId: 's603', title: 'Suplemen 603 (Bait 1, 2, dan 4)', detail: 'Nada E 4/4 — Wajib Dihafal', status: 'proses' }
    ],
    tasks: [
      { id: 'm1', text: 'Bersekutu & koordinasi aransemen/waktu dengan Sdra. Yosian & Gembala', done: false },
      { id: 'm2', text: 'Latihan gabungan & cek hafalan penuh seluruh peserta FTTI', done: false },
      { id: 'm3', text: 'Soundcheck & posisi panggung di Hall 1 Bandung', done: false }
    ]
  },
  gt: {
    leader: 'Sdra. Wahyu Simbolon',
    coordination: 'Sdri. Agnes',
    members: [
      { id: 'gt1', name: 'Anggota GT 1', ready: false },
      { id: 'gt2', name: 'Anggota GT 2', ready: false },
      { id: 'gt3', name: 'Anggota GT 3', ready: false },
      { id: 'gt4', name: 'Anggota GT 4', ready: false },
      { id: 'gt5', name: 'Anggota GT 5', ready: false },
      { id: 'gt6', name: 'Anggota GT 6', ready: false },
      { id: 'gt7', name: 'Anggota GT 7', ready: false }
    ]
  },
  fttCorner: [
    { id: 'fc1', item: 'Poster', status: 'draft', note: 'Desain & cetak siap pasang di booth' },
    { id: 'fc2', item: 'Booklet', status: 'draft', note: 'Cek jumlah eksemplar cukup untuk pemuda' },
    { id: 'fc3', item: 'Video Profil', status: 'draft', note: 'Test audio & format file di proyektor Hall 1' },
    { id: 'fc4', item: 'Kartu Minat', status: 'draft', note: 'Siapkan pulpen & kotak pengumpulan' },
    { id: 'fc5', item: 'Form', status: 'draft', note: 'Form fisik / QR digital siap dipindai' }
  ],
  cornerRoster: [
    { id: 'r1', slot: 'Kamis, 24 Des (16.00–18.00 • Daftar Ulang)', pic: '' },
    { id: 'r2', slot: 'Jumat, 25 Des (10.00–10.30 • Break Pagi)', pic: '' },
    { id: 'r3', slot: 'Jumat, 25 Des (12.00–13.30 • Makan Siang)', pic: '' },
    { id: 'r4', slot: 'Jumat, 25 Des (18.00–19.00 • Pasca Sesi FTTI)', pic: '' },
    { id: 'r5', slot: 'Sabtu, 26 Des (10.00–10.30 • Break Terakhir)', pic: '' }
  ],
  camera: {
    pics: 'Sdra. Calvin F & Sdra. Juan',
    tasks: [
      { id: 'cam1', text: 'Cek baterai cadangan, SD Card, tripod & mic', done: false },
      { id: 'cam2', text: 'Koordinasi izin dokumentasi (ingat aturan foto saat sesi berita)', done: false },
      { id: 'cam3', text: 'Dokumentasi khusus Sesi FTTI, FTT Corner, & perbauran', done: false }
    ]
  },
  testimonies: [
    { id: 't1', gender: 'Saudara (1)', name: '', topic: 'Pengalaman & sukacita selama pelatihan FTTI', status: 'draft' },
    { id: 't2', gender: 'Saudari (1)', name: '', topic: 'Kesaksian persembahan diri & panggilan Tuhan', status: 'draft' },
    { id: 't3', gender: 'Saudari (2)', name: '', topic: 'Kesaksian pertumbuhan hayat dalam pelatihan', status: 'draft' }
  ]
};

export const DEFAULT_PACKING_CATS = ['Khusus FTTI', 'Pakaian', 'Pribadi', 'Sidang'];

export const INITIAL_PACKING = [
  { id: 'f1', cat: 'Khusus FTTI', name: 'Jas Lengkap (Seragam FTTI)', required: true, audience: 'team' },
  { id: 'f2', cat: 'Khusus FTTI', name: 'Dasi Kotak (Seragam FTTI)', required: true, audience: 'team' },
  { id: 'p1', cat: 'Pakaian', name: 'Kemeja atau kaos berkerah (warna bebas, sopan)', required: true },
  { id: 'p2', cat: 'Pakaian', name: 'Celana panjang bahan/formal atau rok (bawah lutut)', required: true },
  { id: 'p3', cat: 'Pakaian', name: 'Sepatu tertutup / sepatu sidang / flatshoes', required: true },
  { id: 'p4', cat: 'Pakaian', name: 'Baju tidur sopan secukupnya', required: true },
  { id: 'p5', cat: 'Pakaian', name: 'Kaos kaki (> 3 pasang / secukupnya)', required: true },
  { id: 'p6', cat: 'Pakaian', name: 'Sandal', required: false },
  { id: 'p7', cat: 'Pakaian', name: 'Tudung kepala (bagi saudari yang memerlukan)', required: false },
  { id: 'b1', cat: 'Pribadi', name: 'Botol minum / tumbler (WAJIB)', required: true },
  { id: 'b2', cat: 'Pribadi', name: 'Perlengkapan mandi (sikat gigi, pasta, shampo, sabun, handuk)', required: true },
  { id: 'b3', cat: 'Pribadi', name: 'Obat-obatan pribadi yang diperlukan', required: true },
  { id: 'b4', cat: 'Pribadi', name: 'Payung (opsional — antisipasi hujan Bandung)', required: false },
  { id: 'b5', cat: 'Pribadi', name: 'Bekal makan siang perjalanan (Bus Kloter 2 — mandiri)', required: true },
  { id: 's1', cat: 'Sidang', name: 'Alat tulis & buku catatan (untuk mencatat berita)', required: true },
  { id: 's2', cat: 'Sidang', name: 'Alkitab fisik (opsional)', required: false },
  { id: 's3', cat: 'Sidang', name: 'Kidung fisik (opsional)', required: false }
];

// Sesuai handout resmi "Dilarang Membawa"
export const PROHIBITED_ITEMS = [
  { id: 'ban1', name: 'Benda Tajam', desc: 'Pisau, cutter, atau benda tajam lain yang berbahaya.' },
  { id: 'ban2', name: 'Vape', desc: 'Rokok elektrik / vape dalam bentuk apa pun.' },
  { id: 'ban3', name: 'Rokok', desc: 'Dilarang membawa & merokok di seluruh area Balai Sidang dan sekitarnya.' },
  { id: 'ban4', name: 'Minuman Keras', desc: 'Segala jenis minuman beralkohol / memabukkan.' },
  { id: 'ban5', name: 'Uang Berlebihan', desc: 'Bawa uang secukupnya; kehilangan barang berharga bukan tanggung jawab panitia.' }
];

export const PROHIBITED_WARNING =
  'Apabila ditemukan membawa barang yang dilarang, peserta TIDAK DIIZINKAN mengikuti kegiatan SPPN dan akan dipulangkan!';

export const TATA_TERTIB_SECTIONS = [
  {
    id: 'A',
    title: 'A. Peraturan Umum',
    items: [
      'Peserta WAJIB memakai name tag selama berada di area Balai Sidang.',
      'Senantiasa melatih roh bukan hanya saat sesi berita, tetapi juga saat makan dan di kamar.',
      'Wajib saling berbaur dengan peserta lain (khususnya yang tidak se-hall / se-lokalitas).',
      'Wajib mengikuti setiap jadwal secara ketat, kecuali sakit dengan izin panitia SPPN 2026.',
      'Peserta saudara dilarang masuk wilayah saudari, begitu juga sebaliknya.',
      'DILARANG MEROKOK di seluruh area Balai Sidang dan sekitarnya.',
      'Dilarang membuang sampah sembarangan di seluruh area Balai Sidang.',
      'Barang berharga pribadi menjadi tanggung jawab masing-masing peserta.',
      'Dilarang meninggalkan Balai Sidang tanpa sepengetahuan yang melayani.',
      'Peserta membawa obat-obatan pribadi.'
    ]
  },
  {
    id: 'B',
    title: 'B. Di Dalam Balai Sidang (Saat Berita)',
    items: [
      'Wajib hadir 5 menit sebelum sesi dimulai.',
      'Semua handphone harap di-silent saat sesi berlangsung.',
      'Diharapkan tidak ke toilet saat sesi dimulai; gunakan waktu break.',
      'Tidak diperkenankan makan atau minum selama sesi berlangsung.',
      'Tidak diperkenankan mengambil gambar (foto) saat sesi.',
      'Diharapkan aktif mencatat agar fokus, tidak mengantuk, dan menikmati beban berita.',
      'Setelah sesi berita, ambil kesempatan sharing dan bersaksi tetap di dalam roh.'
    ]
  },
  {
    id: 'C',
    title: 'C. Di Ruang Makan',
    items: [
      'Belajar mengucapkan "terima kasih" kepada yang melayani.',
      'Mengucap syukur dan WAJIB menghabiskan makanan yang sudah diambil.',
      'Aktif bersekutu & membagikan kenikmatan firman dengan peserta lain.',
      'Menjaga kebersihan ruang makan.',
      'Lokasi makan hanya di lantai dua (ruang makan), tidak di tempat lain.'
    ]
  },
  {
    id: 'D',
    title: 'D. Di Dalam Kamar',
    items: [
      'Jaga ketenangan kamar khususnya pada jam istirahat.',
      'Jaga kerapian & kebersihan kamar setiap meninggalkan kamar (ranjang, sprei, selimut, tas).',
      'Matikan lampu dan kipas angin/AC setiap meninggalkan kamar.',
      'Ketua kamar WAJIB menitipkan kunci kamar ke meja Tata Harian setiap meninggalkan kamar.',
      'Tidak diperkenankan makan makanan berat maupun ringan di dalam kamar.'
    ]
  },
  {
    id: 'E',
    title: 'E. Penggunaan Toilet / Kamar Mandi',
    items: [
      'Buang tissue di tempat sampah — DILARANG membuang tissue atau barang apa pun ke kloset.',
      'Hemat penggunaan air, sabun, dan tissue.',
      'Membawa perlengkapan mandi sendiri.',
      'Berlatih untuk mandi dalam waktu cepat.'
    ]
  }
];

export const DEFAULT_CONTACTS = [
  { id: 'ct1', name: 'Sdr. Naftali', phone: '0812-1962-5962', wa: '6281219625962', role: 'Panitia / Saudara' },
  { id: 'ct2', name: 'Sdr. Ronal', phone: '0821-5236-6545', wa: '6282152366545', role: 'Panitia / Saudara' },
  { id: 'ct3', name: 'Sdri. Wilsa', phone: '0852-1549-9495', wa: '6285215499495', role: 'Panitia / Saudari' },
  { id: 'ct4', name: 'Sdri. Anugrah', phone: '0896-7705-8259', wa: '6289677058259', role: 'Panitia / Saudari' }
];

export const DEFAULT_TRANSPORT = {
  busLink: 'https://bit.ly/BusSPPN26',
  busLinkLabel: 'bit.ly/BusSPPN26',
  kloters: [
    {
      id: 'kp',
      title: 'BUS ROMBONGAN JAKARTA ⇄ BANDUNG (24–26 Desember 2026)',
      tone: 'emerald',
      audience: 'all',
      busOnly: true,
      lines: [
        'Khusus peserta yang ikut bus rombongan Jakarta (berangkat dan/atau pulang)',
        'Berangkat 24 Des: sudah di titik kumpul sesuai bus masing-masing maks. 10.30 WIB, bus berangkat 11.00 WIB',
        'Pulang 26 Des: bus berangkat dari Hall 1 Bandung setelah makan siang (± 13.30 WIB)',
        'Cek bus & titik kumpul Anda di “Bus Saya” atau bit.ly/BusSPPN26'
      ]
    },
    {
      id: 'k1',
      title: 'KLOTER 1 — FTTI (22 Desember 2026)',
      tone: 'amber',
      audience: 'team',
      lines: ['Berangkat lebih awal untuk persiapan FTT Corner, koordinasi musik, dan gladi resik.']
    },
    {
      id: 'k2',
      title: 'KLOTER 2 — Hall 3 Jakarta (24 Desember 2026)',
      tone: 'sky',
      audience: 'team',
      lines: [
        'Kumpul Hall 3 Jakarta maksimal 09.30 WIB',
        'Berada di titik kumpul bus maksimal 10.30 WIB',
        'Bus berangkat menuju Bandung pukul 11.00 WIB'
      ]
    }
  ],
  note: 'Makan siang selama perjalanan menuju Bandung disediakan oleh masing-masing peserta (panitia tidak menyediakan makan siang).'
};

export const DEFAULT_LOCATION = {
  name: 'Gereja di Bandung (Hall 1 Bandung)',
  address: 'Jl. Katapang No. 11, Malabar, Kec. Lengkong, Kota Bandung',
  mapsUrl: 'https://maps.google.com/?q=Jl.%20Katapang%20No.%2011%20Bandung'
};

export const DEFAULT_EVENT = {
  appName: 'SPPN 2026',
  title: 'Saksi-Saksi Kristus yang Setia',
  subtitle: 'Hall 1 Bandung (Jl. Katapang No. 11) • 24–26 Desember 2026',
  theme: 'aurora',
  heartNote: 'Pelayanan ini adalah satu persembahan diri, bukan sekadar penunjukan atau pengaturan pelatihan.',
  banner: { enabled: false, text: '', tone: 'info' },
  countdowns: [
    { id: 'kloter1', label: 'Kloter 1 (FTTI)', date: '2026-12-22T07:00', info: 'Selasa, 22 Des 2026', audience: 'team' },
    { id: 'kloter2', label: 'Kloter 2 (Hall 3)', date: '2026-12-24T09:30', info: 'Kamis, 24 Des • 09.30 WIB', audience: 'team' },
    { id: 'bus', label: 'Kumpul Bus Rombongan Jakarta', date: '2026-12-24T10:30', info: 'Kamis, 24 Des • 10.30 WIB', audience: 'all', busOnly: true, busLeg: 'depart' },
    { id: 'sesi1', label: 'Sesi 1 SPPN', date: '2026-12-24T19:00', info: 'Kamis, 24 Des • 19.00 WIB', audience: 'all' }
  ],
  days: DEFAULT_DAYS,
  sportHallTeams: ['Tim 1', 'Tim 2', 'Tim 3', 'Tim 4', 'Tim 5']
};

// Tema warna global (dipilih Koordinator). Kelas ditulis penuh agar terdeteksi Tailwind.
export const APP_THEMES = {
  aurora: {
    name: 'Aurora',
    hero: 'from-indigo-600 via-violet-600 to-fuchsia-500',
    primary: 'from-indigo-500 to-violet-600',
    ring: 'focus:ring-indigo-500/40',
    text: 'text-indigo-600 dark:text-indigo-300',
    soft: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-200',
    blobA: 'bg-indigo-400/30',
    blobB: 'bg-fuchsia-400/25',
    blobC: 'bg-cyan-300/25'
  },
  sunset: {
    name: 'Sunset',
    hero: 'from-orange-500 via-rose-500 to-fuchsia-600',
    primary: 'from-orange-500 to-rose-600',
    ring: 'focus:ring-rose-500/40',
    text: 'text-rose-600 dark:text-rose-300',
    soft: 'bg-rose-500/10 text-rose-700 dark:text-rose-200',
    blobA: 'bg-orange-300/30',
    blobB: 'bg-rose-400/25',
    blobC: 'bg-amber-200/30'
  },
  ocean: {
    name: 'Ocean',
    hero: 'from-sky-500 via-blue-600 to-indigo-700',
    primary: 'from-sky-500 to-blue-600',
    ring: 'focus:ring-sky-500/40',
    text: 'text-sky-600 dark:text-sky-300',
    soft: 'bg-sky-500/10 text-sky-700 dark:text-sky-200',
    blobA: 'bg-sky-300/30',
    blobB: 'bg-blue-400/25',
    blobC: 'bg-teal-200/30'
  },
  forest: {
    name: 'Forest',
    hero: 'from-emerald-500 via-teal-600 to-cyan-700',
    primary: 'from-emerald-500 to-teal-600',
    ring: 'focus:ring-emerald-500/40',
    text: 'text-emerald-600 dark:text-emerald-300',
    soft: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
    blobA: 'bg-emerald-300/30',
    blobB: 'bg-teal-400/25',
    blobC: 'bg-lime-200/30'
  },
  royal: {
    name: 'Royal Gold',
    hero: 'from-[#0F2440] via-[#1C3B63] to-[#B7791F]',
    primary: 'from-[#1C3B63] to-amber-600',
    ring: 'focus:ring-amber-500/40',
    text: 'text-amber-700 dark:text-amber-300',
    soft: 'bg-amber-500/10 text-amber-800 dark:text-amber-200',
    blobA: 'bg-amber-300/30',
    blobB: 'bg-blue-400/20',
    blobC: 'bg-orange-200/30'
  }
};

export const PPT_THEMES = {
  navy: { name: 'Royal Navy', bg: 'bg-gradient-to-br from-[#0B172A] via-[#13294B] to-[#1E3A5F]', text: 'text-white', sub: 'text-amber-300', badge: 'bg-amber-400/20 text-amber-200 border border-amber-300/30' },
  stage: { name: 'Stage Black', bg: 'bg-black', text: 'text-white', sub: 'text-yellow-300', badge: 'bg-yellow-400/20 text-yellow-200 border border-yellow-400/30' },
  cream: { name: 'Warm Paper', bg: 'bg-gradient-to-br from-[#FAF6EE] to-[#F0E6D2]', text: 'text-slate-900', sub: 'text-amber-800', badge: 'bg-amber-700/15 text-amber-900 border border-amber-700/20' },
  emerald: { name: 'Forest Deep', bg: 'bg-gradient-to-br from-[#06281E] via-[#0B3D2E] to-[#13543F]', text: 'text-emerald-50', sub: 'text-amber-200', badge: 'bg-emerald-300/20 text-emerald-100 border border-emerald-300/30' }
};

// Seluruh data BERSAMA tim (disinkronkan ke Cloud). Struktur = path database.
export const DEFAULT_SHARED = {
  event: DEFAULT_EVENT,
  schedule: INITIAL_SCHEDULE,
  packing: INITIAL_PACKING,
  packingCats: DEFAULT_PACKING_CATS,
  prohibited: PROHIBITED_ITEMS,
  transport: DEFAULT_TRANSPORT,
  location: DEFAULT_LOCATION,
  contacts: DEFAULT_CONTACTS,
  rules: TATA_TERTIB_SECTIONS,
  customMenus: [],
  ministry: INITIAL_MINISTRY,
  hymnsPpt: INITIAL_HYMNS_PPT
};

// Data PRIBADI tiap perangkat (tidak pernah dikirim ke Cloud).
export const DEFAULT_PERSONAL = {
  darkMode: false,
  sidebarCollapsed: false,
  profile: { name: '', countdownId: 'kloter1', sportHallTeam: 'Tim 1', roomNumber: '', busNumber: '' },
  prayerDays: [
    { day: 1, label: 'Hari 1 (22 Des)', ledBySpirit: false, noFoothold: false },
    { day: 2, label: 'Hari 2 (23 Des)', ledBySpirit: false, noFoothold: false },
    { day: 3, label: 'Hari 3 (24 Des)', ledBySpirit: false, noFoothold: false },
    { day: 4, label: 'Hari 4 (25 Des)', ledBySpirit: false, noFoothold: false },
    { day: 5, label: 'Hari 5 (26 Des)', ledBySpirit: false, noFoothold: false }
  ],
  customPrayers: [],
  busGroup: '', // 'jakarta' = pergi & pulang, 'depart' = hanya berangkat, 'return' = hanya pulang, 'other' = tidak ikut bus
  myBus: null, // { name, hall, bus } hasil pencarian di daftar bus
  prayerChecks: {}, // { [dayId]: { [itemId]: true } } — mengikuti konfigurasi Doa Harian koordinator
  prayedTopics: {}, // { [topicId]: true }
  scheduleStatus: {},
  scheduleNotes: {},
  packed: {},
  personalPacking: [],
  prohibitedVerified: false,
  beritaNotes: {},
  beritaChecked: {},
  roomCare: {
    day24: { doaMalam: false, pendampinganMakan: false, penuntutan: false },
    day25: { doaMalam: false, pendampinganMakan: false, penuntutan: false }
  },
  customChecks: {}
};

// Countdown cadangan untuk peserta bila Koordinator belum membuat countdown untuk semua
export const PESERTA_COUNTDOWNS = [
  { id: 'bus', label: 'Kumpul Bus Rombongan Jakarta', date: '2026-12-24T10:30', info: 'Kamis, 24 Des • 10.30 WIB', audience: 'all', busOnly: true, busLeg: 'depart' },
  { id: 'sesi1', label: 'Sesi 1 SPPN', date: '2026-12-24T19:00', info: 'Kamis, 24 Des • 19.00 WIB', audience: 'all' }
];

export const AUDIENCE_LABELS = { all: 'Semua', team: 'Khusus Tim', peserta: 'Versi Peserta' };

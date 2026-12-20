// Dibuat otomatis — katalog redaksi pesan WhatsApp SPPN 2026 (khusus Koordinator).
// PIN TIDAK PERNAH ditulis di sini: pesan PIN memakai {PIN} dan diisi di peramban.
export const REDAKSI_LAYERS = [
 {
  "id": "peserta",
  "icon": "Users",
  "gradient": "from-sky-400 to-blue-600",
  "label": [
   "Peserta",
   "Participants"
  ],
  "desc": [
   "Grup & pesan pribadi untuk seluruh peserta SPPN.",
   "Group & private messages for all SPPN participants."
  ],
  "groups": [
   [
    "umum",
    "Pengumuman & Panduan",
    "Announcements & Guide"
   ],
   [
    "pribadi",
    "Pesan Pribadi",
    "Private messages"
   ],
   [
    "jadwal",
    "Pengingat & Hari-H",
    "Reminders & event days"
   ],
   [
    "terima",
    "Terima Kasih",
    "Thank-you"
   ]
  ]
 },
 {
  "id": "tim",
  "icon": "Users",
  "gradient": "from-emerald-400 to-teal-600",
  "label": [
   "Tim Pelayanan",
   "Serving Team"
  ],
  "desc": [
   "Untuk grup seluruh tim pelayanan FTTI.",
   "For the whole FTTI serving-team group."
  ],
  "groups": [
   [
    "umum",
    "Pengumuman & Panduan",
    "Announcements & Guide"
   ],
   [
    "jadwal",
    "Pengingat & Hari-H",
    "Reminders & event days"
   ],
   [
    "terima",
    "Terima Kasih",
    "Thank-you"
   ]
  ]
 },
 {
  "id": "divisi",
  "icon": "KeyRound",
  "gradient": "from-violet-500 to-indigo-600",
  "label": [
   "Per Divisi",
   "Per team"
  ],
  "desc": [
   "Akses PIN (pribadi) dan ucapan terima kasih per divisi.",
   "PIN access (private) and thank-you messages per team."
  ],
  "groups": [
   [
    "koordinator",
    "Koordinator",
    "Coordinator"
   ],
   [
    "musik",
    "Musik & Choir",
    "Music & Choir"
   ],
   [
    "gt",
    "Tim GT",
    "GT Team"
   ],
   [
    "corner",
    "FTT Corner & Piket",
    "FTT Corner & Duty Roster"
   ],
   [
    "kamera",
    "Kamera & Dokumentasi",
    "Camera & Documentation"
   ],
   [
    "kesaksian",
    "Tim Kesaksian",
    "Testimony Team"
   ],
   [
    "bus",
    "PIC Bus Rombongan",
    "Group Bus PIC"
   ]
  ]
 },
 {
  "id": "panitia",
  "icon": "Crown",
  "gradient": "from-amber-400 to-orange-600",
  "label": [
   "Pimpinan & Panitia",
   "Leaders & Committee"
  ],
  "desc": [
   "Pemberita/gembala, panitia rombongan, dan tim perencana.",
   "Speakers/shepherds, the group committee and planning teams."
  ],
  "groups": [
   [
    "pimpinan",
    "Pemberita & Gembala",
    "Speakers & Shepherds"
   ],
   [
    "panitia",
    "Panitia & Tim Perencana",
    "Committee & planning teams"
   ]
  ]
 },
 {
  "id": "pendamping",
  "icon": "Heart",
  "gradient": "from-rose-400 to-pink-600",
  "label": [
   "Pendamping & Doa",
   "Companions & Prayer"
  ],
  "desc": [
   "Pendamping kamar, pendamping pemuda, dan tim doa.",
   "Room companions, youth companions and the prayer team."
  ],
  "groups": [
   [
    "pendamping",
    "Pendamping",
    "Companions"
   ],
   [
    "doa",
    "Doa",
    "Prayer"
   ]
  ]
 },
 {
  "id": "pendukung",
  "icon": "Building2",
  "gradient": "from-cyan-400 to-sky-600",
  "label": [
   "Tuan Rumah & Tim Pendukung",
   "Hosts & Support Teams"
  ],
  "desc": [
   "Panitia SPPN Bandung dan tim pendukung di lokasi.",
   "The SPPN Bandung committee and on-site support teams."
  ],
  "groups": [
   [
    "tuanrumah",
    "Tuan Rumah",
    "Hosts"
   ],
   [
    "lokasi",
    "Tim Pendukung Lokasi",
    "On-site support teams"
   ],
   [
    "teknis",
    "Teknis Sesi",
    "Session tech"
   ]
  ]
 },
 {
  "id": "eksternal",
  "icon": "Truck",
  "gradient": "from-slate-500 to-slate-700",
  "label": [
   "Pihak Luar & Keluarga",
   "External & Families"
  ],
  "desc": [
   "Sopir, PO bus, petugas gedung, orang tua, dan pendukung.",
   "Drivers, bus company, venue staff, parents and supporters."
  ],
  "groups": [
   [
    "transport",
    "Transportasi",
    "Transport"
   ],
   [
    "gedung",
    "Petugas Gedung",
    "Venue staff"
   ],
   [
    "keluarga",
    "Keluarga & Pendukung",
    "Families & supporters"
   ]
  ]
 }
];

export const REDAKSI = [
 {
  "id": "p-app-long",
  "layer": "peserta",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi & panduan — lengkap",
   "App & guide announcement — full"
  ],
  "when": [
   "Sekarang / sebelum H-3",
   "Now / before D-3"
  ],
  "idText": "*📖 Panduan Aplikasi SPPN 2026*\n_\"Saksi-Saksi Kristus yang Setia\" • Hall 1 Bandung, 24–26 Desember 2026_\n\nShalom saudara-saudari 🙏\nSemua info SPPN sekarang ada di satu aplikasi web: jadwal, bus rombongan, kidung, materi, persiapan, dan formulir Minat FTTI.\n\nPanduan lengkap bergambar bisa dibaca di sini:\n👉 https://sppn2026.vercel.app/panduan\n\n*Cara mulai (± 1 menit):*\n1️⃣ Buka https://sppn2026.vercel.app\n2️⃣ Isi *nama lengkap* sesuai pendaftaran\n3️⃣ Jawab pertanyaan *bus rombongan Jakarta* (pergi & pulang / hanya berangkat / hanya pulang / tidak ikut bus)\n4️⃣ Ketuk *Masuk*, tanpa PIN\n\n*Tips penting:*\n✅ *Pasang di layar utama* supaya tetap bisa dibuka walau sinyal di aula lemah\n   • Android: ketuk \"Pasang Aplikasi\"\n   • iPhone: Bagikan ↗ → Tambah ke Layar Utama\n✅ Cek *Bus Saya* untuk nomor bus, titik kumpul & PIC\n✅ Tandai *Barang Bawaan* (yang WAJIB jangan sampai lupa)\n✅ Simpan jadwal ke kalender HP lewat tombol *Simpan ke Kalender*\n\nBila ada kendala, hubungi panitia/koordinator ya.\nSampai jumpa di Bandung! 🙌",
  "enText": "*SPPN 2026 — Faithful Witnesses of Christ* 🙏\n📍 Hall 1 Bandung • 24–26 December 2026\n\nDear brothers and sisters,\n\nAll information for SPPN 2026 is now available in *English* in one web app:\n\n👉 *Open the app (English):*\nhttps://sppn2026.vercel.app/?lang=en\n\n📖 *User guide (English):*\nhttps://sppn2026.vercel.app/panduan/en\n\n*How to sign in (no password needed):*\n1. Open the link above\n2. Type your *full name*\n3. Answer the group bus question — if you are not travelling with the bus from Jakarta, choose *\"Not taking the group bus\"*\n4. Tap *Sign in*\n\n*What you'll find inside:*\n🗓️ Daily schedule & what's up next\n🎵 Hymns & the 5 messages with notes\n🎒 Packing list & house rules\n🚌 Bus, location & contacts\n🙏 Daily prayer\n💛 FTTI Interest form + e-card\n\n💡 *Tips*\n• You can switch between *ID | EN* anytime using the button at the top right\n• Add the app to your home screen — it also works *offline*\n• Hymn lyrics are shown in Indonesian, as sung at the meeting\n\nIf you have any trouble, feel free to reply here. See you in Bandung! 🙌"
 },
 {
  "id": "p-app-short",
  "layer": "peserta",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi — singkat",
   "App announcement — short"
  ],
  "when": [
   "Sekarang / sebelum H-3",
   "Now / before D-3"
  ],
  "idText": "*SPPN 2026 — Saksi-Saksi Kristus yang Setia* 🙏\n📍 Hall 1 Bandung • 24–26 Des 2026\n\n📱 Aplikasi: https://sppn2026.vercel.app\n📖 Panduan: https://sppn2026.vercel.app/panduan\n\nMasuk cukup dengan nama lengkap, tanpa kata sandi. Isinya: jadwal, kidung & berita, barang bawaan, bus & lokasi, doa harian, dan formulir Minat FTTI.\n\nTersedia juga dalam bahasa Inggris, tekan *ID | EN* di kanan atas. Sampai jumpa di Bandung! 🙌",
  "enText": "*SPPN 2026 — Faithful Witnesses of Christ* 🙏\n📍 Hall 1 Bandung • 24–26 Dec 2026\n\nThe SPPN app is now available in *English*:\n👉 https://sppn2026.vercel.app/?lang=en\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n\nSign in with your full name (no password). Inside: schedule, hymns & messages, packing list, location, daily prayer and the FTTI Interest form.\n\nSwitch language anytime with *ID | EN* at the top right. See you in Bandung! 🙌"
 },
 {
  "id": "p-app-3",
  "layer": "peserta",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi — 3 baris",
   "App announcement — 3 lines"
  ],
  "when": [
   "Kapan saja",
   "Anytime"
  ],
  "idText": "*SPPN 2026* 🙏 Jadwal, info bus, kidung & materi kini ada di https://sppn2026.vercel.app (masuk cukup dengan nama, tanpa PIN).\nPanduan: https://sppn2026.vercel.app/panduan\nPasang di layar utama HP supaya tetap bisa dibuka walau sinyal lemah."
 },
 {
  "id": "p-guide-en",
  "layer": "peserta",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Panduan English untuk trainee internasional",
   "English guide for international trainees"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "enText": "*SPPN 2026 — English User Guide is here!* 📖\n\nFor our international brothers and sisters, the full illustrated guide to the SPPN 2026 app is now available in English:\n\n👉 https://sppn2026.vercel.app/panduan/en\n\nIt shows you step by step how to:\n• Sign in (just your full name, no password)\n• Check the daily schedule & what's up next\n• Open the hymns and the 5 messages\n• Use the packing list, bus info & location\n• Fill in the FTTI Interest form & download your e-card\n• Add the app to your home screen (works offline)\n\n📱 Open the app in English:\nhttps://sppn2026.vercel.app/?lang=en\n\nYou can switch between *ID | EN* anytime at the top right. See you in Bandung! 🙌"
 },
 {
  "id": "p-priv-long",
  "layer": "peserta",
  "group": "pribadi",
  "kind": "pribadi",
  "aud": "pribadi",
  "title": [
   "Undangan pribadi + panduan",
   "Personal invitation + guide"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "idText": "Halo [Nama] 👋\n\nSaya [nama Anda] dari panitia SPPN 2026. Kami bersukacita Saudara/i akan bergabung di *SPPN 2026 — Saksi-Saksi Kristus yang Setia* di Hall 1 Bandung, 24–26 Desember 2026 🙏\n\nUntuk membantu persiapan, kami menyediakan aplikasi web berisi semua informasi acara:\n\n👉 https://sppn2026.vercel.app\n\nCukup ketik nama lengkap untuk masuk, tanpa kata sandi. Bila tidak ikut bus rombongan dari Jakarta, pilih *\"Tidak ikut bus rombongan\"*.\n\nDi dalamnya ada jadwal harian, kidung dan 5 berita, daftar barang bawaan, lokasi dan kontak, serta doa harian.\n\n📖 Panduan langkah demi langkah:\nhttps://sppn2026.vercel.app/panduan\n\nTips kecil: ketuk *\"Tambahkan ke Layar Utama\"* agar bisa dibuka seperti aplikasi, bahkan saat offline.\n\nBila ada yang kurang jelas, baik soal aplikasi, perjalanan, atau barang bawaan, silakan kabari saya di sini. Sampai jumpa! 🙌",
  "enText": "Hi [Name] 👋\n\nThis is [your name] from the SPPN 2026 committee. We're so glad you'll be joining us for *SPPN 2026 — Faithful Witnesses of Christ* at Hall 1 Bandung, 24–26 December 2026 🙏\n\nTo help you prepare, we've made a web app with everything in *English*:\n\n👉 https://sppn2026.vercel.app/?lang=en\n\nJust type your full name to sign in — no password needed. If you're not travelling with the group bus from Jakarta, choose *\"Not taking the group bus\"*.\n\nInside you'll find the daily schedule, hymns and the 5 messages, the packing list, location and contacts, and the daily prayer.\n\n📖 Step-by-step guide:\nhttps://sppn2026.vercel.app/panduan/en\n\nA small tip: tap *\"Add to Home Screen\"* so it works like an app, even offline.\n\nIf anything is unclear — about the app, travel, or what to bring — just message me here. Looking forward to seeing you! 🙌"
 },
 {
  "id": "p-priv-short",
  "layer": "peserta",
  "group": "pribadi",
  "kind": "pribadi",
  "aud": "pribadi",
  "title": [
   "Pesan pribadi singkat",
   "Short private message"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "idText": "Halo [Nama] 👋 Saya [nama Anda] dari panitia SPPN 2026.\n\nSemua info acara (24–26 Des, Hall 1 Bandung) ada di aplikasi ini:\n👉 https://sppn2026.vercel.app\n\nCukup masuk dengan nama lengkap, tanpa kata sandi. Isinya jadwal, kidung & berita, barang bawaan, bus & lokasi.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n\nKabari saya bila ada yang kurang jelas. Sampai jumpa! 🙏",
  "enText": "Hi [Name] 👋 This is [your name] from the SPPN 2026 committee.\n\nEverything about the event (24–26 Dec, Hall 1 Bandung) is in this app:\n👉 https://sppn2026.vercel.app/?lang=en\n\nJust sign in with your full name, no password needed. Inside: schedule, hymns & messages, packing list, bus & location.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n\nLet me know if anything is unclear. See you soon! 🙏"
 },
 {
  "id": "p-priv-h3",
  "layer": "peserta",
  "group": "pribadi",
  "kind": "pengingat",
  "aud": "pribadi",
  "title": [
   "Susulan pribadi H-3",
   "Private follow-up D-3"
  ],
  "when": [
   "Senin, 21 Des",
   "Mon, 21 Dec"
  ],
  "idText": "Halo [Nama], sekadar mengingatkan bahwa SPPN 2026 dimulai *Kamis, 24 Desember* 🙏\n\nMohon luangkan waktu untuk mengecek:\n✅ Jadwal & agenda berikutnya\n✅ Daftar barang bawaan\n✅ Lokasi & kontak\n\n👉 https://sppn2026.vercel.app\n\nKabari saya bila perlu bantuan. Sampai jumpa! 😊",
  "enText": "Hi [Name], just a friendly reminder that SPPN 2026 starts on *Thursday, 24 December* 🙏\n\nPlease take a moment to check:\n✅ Schedule & what's up next\n✅ Packing list (formal suit and tie for the meetings)\n✅ Location & contacts\n\n👉 https://sppn2026.vercel.app/?lang=en\n\nLet me know if you need help with anything. See you soon! 😊"
 },
 {
  "id": "p-h3",
  "layer": "peserta",
  "group": "jadwal",
  "kind": "pengingat",
  "aud": "grup",
  "title": [
   "Pengingat H-3",
   "Reminder D-3"
  ],
  "when": [
   "Senin, 21 Des",
   "Mon, 21 Dec"
  ],
  "idText": "*⏰ H-3 SPPN 2026 — Saksi-Saksi Kristus yang Setia* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11) • Kamis–Sabtu, 24–26 Des\n\n*Kamis, 24 Desember*\n🚌 *10.30 WIB* — batas tiba di titik kumpul bus (khusus rombongan bus Jakarta). Bus berangkat 11.00. *Bawa bekal makan siang sendiri.*\n📍 *s.d. 16.00* — tiba di Hall 1 Bandung\n📝 *16.00–17.00* — Daftar ulang & ambil Name Tag (wajib dipakai)\n🎤 *19.00* — Sesi 1: Saksi-Saksi\n\n*Yang perlu dicek sekarang* 👇\nhttps://sppn2026.vercel.app\n✅ *Barang Bawaan* — centang satu per satu\n✅ *Bus & Lokasi* — cek bus dan titik kumpul Anda\n✅ *Tata Tertib*\n✅ *Kidung* — buka sekali agar tersimpan untuk offline\n\n💡 Pasang aplikasi di layar utama HP supaya tetap bisa dibuka saat sinyal lemah.\n\nMari persiapkan hati dengan doa. Sampai jumpa di Bandung! 🙌",
  "enText": "*⏰ 3 days to SPPN 2026 — Faithful Witnesses of Christ* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11) • Thu–Sat, 24–26 Dec\n\n*Thursday, 24 December*\n📍 Arrive at Hall 1 Bandung by *16.00*\n📝 *16.00–17.00* — Re-registration & Name Tag (must be worn)\n🎤 *19.00* — Session 1\n\nPlease check your packing list, location and rules in the app:\n👉 https://sppn2026.vercel.app/?lang=en\n\nSee you in Bandung! 🙌"
 },
 {
  "id": "p-h1",
  "layer": "peserta",
  "group": "jadwal",
  "kind": "pengingat",
  "aud": "grup",
  "title": [
   "Pengingat H-1",
   "Reminder D-1"
  ],
  "when": [
   "Rabu, 23 Des sore/malam",
   "Wed, 23 Dec afternoon/evening"
  ],
  "idText": "*🔔 BESOK! SPPN 2026 — Saksi-Saksi Kristus yang Setia* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11)\n\n*Kamis, 24 Desember*\n🚌 *10.30 WIB* — batas tiba di titik kumpul bus (rombongan Jakarta). Bus berangkat *11.00* — jangan terlambat!\n🍱 Bawa *bekal makan siang sendiri* untuk di perjalanan\n📍 *s.d. 16.00* — tiba di Hall 1 Bandung\n📝 *16.00–17.00* — Daftar ulang & ambil Name Tag (wajib dipakai)\n📋 *17.00* — Briefing tata tertib\n🎤 *19.00* — Sesi 1: Saksi-Saksi. Hadir 5 menit lebih awal, HP silent, siap mencatat.\n\n*Malam ini* ✅\n• Cek ulang *Barang Bawaan* di aplikasi\n• Lihat *Bus Saya* untuk bus & titik kumpul Anda\n• Isi daya HP & bawa power bank\n• Buka aplikasi sekali agar jadwal & kidung tersimpan offline\n\n👉 https://sppn2026.vercel.app\n\nIstirahat cukup malam ini dan datang dengan hati yang siap. Sampai jumpa besok! 🙌",
  "enText": "*🔔 TOMORROW! SPPN 2026 — Faithful Witnesses of Christ* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11)\n\n*Thursday, 24 December*\n📍 Arrive by *16.00*\n📝 *16.00–17.00* — Re-registration & Name Tag (must be worn)\n🎤 *19.00* — Session 1. Come 5 minutes early, phone on silent, ready to take notes.\n\nTonight: check your packing list and open the app once so it works offline.\n👉 https://sppn2026.vercel.app/?lang=en\n\nRest well and see you tomorrow! 🙌"
 },
 {
  "id": "p-hh",
  "layer": "peserta",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Hari H — keberangkatan",
   "Day 1 — departure"
  ],
  "when": [
   "Kamis, 24 Des ± 07.00",
   "Thu, 24 Dec ± 07:00"
  ],
  "idText": "*🎉 HARI INI! SPPN 2026 — Saksi-Saksi Kristus yang Setia* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11)\n\nSelamat pagi! Hari yang dinanti sudah tiba. Berikut agenda hari ini:\n\n*Kamis, 24 Desember*\n🚌 *10.30* — batas tiba di titik kumpul bus (rombongan Jakarta)\n🚌 *11.00* — bus berangkat. Jangan lupa bekal makan siang!\n📍 *s.d. 16.00* — tiba di Hall 1 Bandung\n📝 *16.00–17.00* — Daftar ulang, ambil Name Tag (wajib dipakai) & masuk kamar\n📋 *17.00–18.00* — Briefing tata tertib\n🍽️ *18.00–19.00* — Makan malam (ruang makan lantai 2)\n🎤 *19.00–20.00* — *Sesi 1: Saksi-Saksi*. Hadir 5 menit lebih awal, HP silent, siap mencatat. Kidung: NS 955 + S.15\n👥 *20.00–20.30* — Grouping sesuai Sport Hall 1–5\n☕ *20.30–21.00* — Snack time, berbaur lintas lokalitas & hall\n🌙 *21.00* — Istirahat. Jaga ketenangan kamar & tidak makan di dalam kamar.\n\n📱 Cek *agenda berikutnya* kapan saja di aplikasi:\nhttps://sppn2026.vercel.app\n\nSelamat menikmati pelatihan. Tuhan memberkati perjalanan kita semua! 🙌",
  "enText": "*🎉 TODAY! SPPN 2026 — Faithful Witnesses of Christ* 🙏\n📍 Hall 1 Bandung (Jl. Katapang No. 11)\n\n*Thursday, 24 December*\n📍 Arrive by *16.00*\n📝 *16.00–17.00* — Re-registration, Name Tag (must be worn) & rooms\n📋 *17.00* — Rules briefing\n🍽️ *18.00* — Dinner (2nd-floor dining room)\n🎤 *19.00* — *Session 1*. Come 5 minutes early, phone on silent, ready to take notes.\n👥 *20.00* — Grouping (Sport Hall 1–5)\n☕ *20.30* — Snack time\n🌙 *21.00* — Rest\n\n📱 See what's next anytime:\nhttps://sppn2026.vercel.app/?lang=en\n\nEnjoy the training and God bless! 🙌"
 },
 {
  "id": "p-fri",
  "layer": "peserta",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Jumat — Sesi FTTI",
   "Friday — FTTI Session"
  ],
  "when": [
   "Jumat, 25 Des pagi",
   "Fri, 25 Dec morning"
  ],
  "idText": "*☀️ Selamat pagi! Hari ke-2 SPPN 2026* 🙏\n*Jumat, 25 Desember*\n\n🚿 *06.00–07.30* — Penyegaran pagi & mandi. Rapikan tempat tidur, matikan lampu/AC.\n🍳 *07.30* — Makan pagi\n🎤 *08.30–10.00* — Sesi 2: Pemberita Injil dan Kebenaran\n☕ *10.00* — Break. Mampir ke *FTT Corner*!\n🎤 *10.30–12.30* — Sesi 3: Imam-Imam yang Berjerih Lelah\n🍽️ *12.30* — Makan siang\n👥 *13.30–14.30* — Grouping (Sesi 2 & 3)\n🙏 *14.30–16.30* — Doa & istirahat\n\n⭐ *16.30–18.00 — SESI FTTI* ⭐\n_Sesi Pelatihan Sepenuh Waktu_: choir, kesaksian & video profil.\n\n💛 *Terbeban untuk ikut Pelatihan Sepenuh Waktu?*\nIsi *Kartu Minat* di menu *Minat FTTI* di aplikasi, lalu unduh e-card Anda 👇\nhttps://sppn2026.vercel.app/#/ftti\nAtau pindai QR di booth FTT Corner.\n\n🍽️ *18.00* — Makan malam\n🎤 *19.00–20.00* — Sesi 4: Ranting Pokok Anggur\n🗣️ *20.00* — Bagi Nikmat\n☕ *20.30* — Snack time\n🌙 *21.00* — Istirahat & rapikan barang bawaan untuk hari terakhir\n\nSelamat menikmati Kristus hari ini! 🙌",
  "enText": "*☀️ Good morning! Day 2 of SPPN 2026* 🙏\n*Friday, 25 December*\n\n🎤 *08.30* — Session 2 • *10.30* — Session 3\n👥 *13.30* — Grouping\n🙏 *14.30* — Prayer & rest\n\n⭐ *16.30–18.00 — FTTI SESSION* ⭐\nFull-Time Training session: choir, testimonies & profile video.\n\n💛 *Feel burdened for the Full-Time Training?*\nFill in the *Interest Card* in the *FTTI Interest* menu and download your e-card:\nhttps://sppn2026.vercel.app/?lang=en#/ftti\nOr scan the QR at the FTT Corner booth.\n\n🎤 *19.00* — Session 4 • *20.00* — Sharing\n🌙 *21.00* — Rest & pack for the last day\n\nEnjoy Christ today! 🙌"
 },
 {
  "id": "p-sat",
  "layer": "peserta",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Sabtu — kepulangan",
   "Saturday — going home"
  ],
  "when": [
   "Sabtu, 26 Des pagi",
   "Sat, 26 Dec morning"
  ],
  "idText": "*🌅 Hari terakhir SPPN 2026* 🙏\n*Sabtu, 26 Desember*\n\n🧳 *06.00–07.30* — Mandi & *packing pulang*. Cek ulang kamar: tumbler, charger, sepatu, obat — jangan ada yang tertinggal!\n🍳 *07.30* — Makan pagi (lantai 2)\n🤝 *08.30–10.00* — Special Fellowship lintas lokalitas\n☕ *10.00–10.30* — Break. Kesempatan terakhir mampir ke *FTT Corner* & tukar kontak.\n🎤 *10.30–12.30* — Sesi 5: Kesimpulan (Gerbang Yerusalem Baru)\n🍽️ *12.30* — Makan siang terakhir di Hall 1 Bandung\n\n🏠 *13.30 — Kepulangan*\n🚌 *Rombongan bus Jakarta:* naik bus sesuai pembagian Anda (cek *Bus Saya* di aplikasi). Ikuti arahan PIC bus — waktu pasti diumumkan panitia di lokasi.\n🚗 *Lainnya:* kembali ke lokal masing-masing. Cek kamar & barang bawaan sebelum meninggalkan Hall 1 Bandung.\n\n💛 Terbeban untuk Pelatihan Sepenuh Waktu? Kartu Minat masih bisa diisi di menu *Minat FTTI*:\nhttps://sppn2026.vercel.app/#/ftti\n\nTerima kasih untuk kebersamaan 3 hari ini. Hati-hati di jalan, sampai jumpa di *Perbauran Pemuda 2027*! 🙌",
  "enText": "*🌅 Last day of SPPN 2026* 🙏\n*Saturday, 26 December*\n\n🧳 *06.00* — Shower & *pack up*. Check your room: water bottle, charger, shoes, medicine.\n🤝 *08.30* — Special Fellowship\n🎤 *10.30–12.30* — Session 5: Conclusion\n🍽️ *12.30* — Last lunch at Hall 1 Bandung\n🏠 *13.30* — Departure. Check your room & belongings before leaving.\n\n💛 Still want to fill in the FTTI Interest Card?\nhttps://sppn2026.vercel.app/?lang=en#/ftti\n\nThank you for these 3 days together. Travel safely, and see you at the *Youth Gathering 2027*! 🙌"
 },
 {
  "id": "p-ty-group",
  "layer": "peserta",
  "group": "terima",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup peserta",
   "Thank-you to the participants group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih — SPPN 2026 \"Saksi-Saksi Kristus yang Setia\"*\n\nSaudara/i terkasih,\n\nTerima kasih telah hadir dan menikmati Kristus bersama selama 3 hari di Hall 1 Bandung. Kiranya 5 berita yang kita terima terus bekerja dalam hidup kita sehari-hari.\n\n✨ *Langkah berikutnya*\n• Baca kembali catatan berita Anda dan bagikan kenikmatannya dengan teman di lokal\n• Terus berdoa bagi para pemuda dan Pelatihan Sepenuh Waktu\n• Yang terbeban dan belum mengisi Kartu Minat, masih bisa mengisinya di menu *Minat FTTI*:\nhttps://sppn2026.vercel.app/#/ftti\n\nTerima kasih juga untuk kesabaran, ketertiban, dan kebersamaan selama acara. Sampai jumpa di *Perbauran Pemuda 2027*! 🙌",
  "enText": "*🙏 Thank you — SPPN 2026 \"Faithful Witnesses of Christ\"*\n\nDear brothers and sisters,\n\nThank you for joining us these 3 days in Bandung. May the 5 messages keep working in our daily lives.\n\n• Review your message notes and share the enjoyment with others\n• Keep praying for the young people and the Full-Time Training\n• Still burdened? Fill in the Interest Card:\nhttps://sppn2026.vercel.app/?lang=en#/ftti\n\nIt was a joy to have you with us. See you at the *Youth Gathering 2027*! 🙌"
 },
 {
  "id": "p-ty-priv",
  "layer": "peserta",
  "group": "terima",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi untuk peserta",
   "Private thank-you to a participant"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih sudah ikut SPPN 2026 \"Saksi-Saksi Kristus yang Setia\" di Hall 1 Bandung. Senang sekali bisa menikmati Kristus bersama selama 3 hari ini.\n\nKiranya 5 berita yang kita terima terus bekerja dalam hidupmu sehari-hari. Bila ada kenikmatan atau pertanyaan dari berita, jangan ragu bercerita ke saya.\n\nBila terbeban dengan Pelatihan Sepenuh Waktu dan belum mengisi Kartu Minat, masih bisa diisi di sini:\nhttps://sppn2026.vercel.app/#/ftti\n\nTuhan memberkati! 🙌\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for joining SPPN 2026 \"Faithful Witnesses of Christ\" at Hall 1 Bandung. It was a joy to enjoy Christ together over these 3 days.\n\nMay the 5 messages we received keep working in your daily life. If you have any enjoyment or questions from the messages, feel free to share them with me.\n\nIf you are burdened for the Full-Time Training and haven't filled in the Interest Card yet, you can still do it here:\nhttps://sppn2026.vercel.app/?lang=en#/ftti\n\nGod bless! 🙌\n— [your name]"
 },
 {
  "id": "t-app-long",
  "layer": "tim",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi tim — lengkap",
   "Team app announcement — full"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "idText": "*📘 Panduan Tim Pelayanan SPPN 2026*\n\nSaudara-saudari tim pelayanan, berikut panduan pemakaian aplikasi SPPN 2026 Command Center:\n\n🌐 Panduan bergambar (semua peran):\nhttps://sppn2026.vercel.app/panduan\n\n📄 Panduan khusus tim (PDF):\nhttps://sppn2026.vercel.app/panduan/tim.pdf\n\n*Masuk sebagai tim:*\n1️⃣ Buka https://sppn2026.vercel.app/#/tim\n2️⃣ Pilih tombol peran Anda (Musik & Choir, Tim GT, FTT Corner & Piket, Kamera & Dokumentasi, Tim Kesaksian, PIC Bus Rombongan)\n3️⃣ Isi nama asli, lalu masukkan *PIN*\n\n🔐 *PIN dikirim koordinator secara pribadi* ke masing-masing tim. Mohon *jangan dibagikan* atau difoto ke grup mana pun.\n\n*Sebelum hari H:*\n✅ Coba masuk sekali di HP yang akan dipakai\n✅ Pasang aplikasi di layar utama\n✅ Perbarui kartu divisi Anda di menu *Tim FTTI*\n✅ PIC Bus: coba fitur absensi, nanti koordinator mengosongkan data ujinya\n\nKendala apa pun, langsung hubungi koordinator. Terima kasih & selamat melayani 🙏"
 },
 {
  "id": "t-guide",
  "layer": "tim",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Panduan tim (web + PDF)",
   "Team guides (web + PDF)"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "idText": "*SPPN 2026 — Panduan untuk Tim Pelayanan* 📖\n\n🌐 Panduan penggunaan (semua peran):\nhttps://sppn2026.vercel.app/panduan\n\n📄 Panduan Tim Pelayanan (PDF):\nhttps://sppn2026.vercel.app/panduan/tim.pdf\n\n📱 Masuk sebagai tim:\nhttps://sppn2026.vercel.app/#/tim\n\nPIN tiap tim akan dikirim *secara pribadi* — mohon jangan dibagikan di grup.\n\n🌍 Untuk anggota internasional, tersedia versi bahasa Inggris:\n• Panduan: https://sppn2026.vercel.app/panduan/en\n• PDF tim: https://sppn2026.vercel.app/panduan/team-guide-en.pdf\n\nTerima kasih atas pelayanannya! 🙏",
  "enText": "*SPPN 2026 — English guides for the serving team* 📖\n\n🌐 User guide (all roles):\nhttps://sppn2026.vercel.app/panduan/en\n\n📄 Serving Team Guide (PDF):\nhttps://sppn2026.vercel.app/panduan/team-guide-en.pdf\n\n📱 Team sign-in (English):\nhttps://sppn2026.vercel.app/?lang=en#/tim\n\nYour team PIN will be sent *privately* — please don't share it in groups. Thank you for serving! 🙏"
 },
 {
  "id": "t-app-short",
  "layer": "tim",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi tim — singkat",
   "Team app announcement — short"
  ],
  "when": [
   "Sekarang",
   "Now"
  ],
  "idText": "*SPPN 2026 — Aplikasi Tim Pelayanan* 🙏\n\n📱 Masuk tim: https://sppn2026.vercel.app/#/tim\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n\nPilih tim Anda, isi nama lengkap, lalu masukkan PIN tim. PIN dikirim *secara pribadi* — mohon jangan dibagikan di grup.\n\nVersi bahasa Inggris tersedia, tekan *ID | EN* di kanan atas. Terima kasih atas pelayanannya! 🙌",
  "enText": "*SPPN 2026 — Serving Team App* 🙏\n\n📱 Team sign-in (English):\nhttps://sppn2026.vercel.app/?lang=en#/tim\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n\nChoose your team, type your full name, and enter your team PIN. The PIN is sent to each team leader *by private message* — please don't share it in groups.\n\nInside: team progress & checklists, live members, hymn PPT, schedule and bus boarding check (Bus PIC).\n\nSwitch language with *ID | EN* (top right). Thank you for serving! 🙌"
 },
 {
  "id": "t-app-3",
  "layer": "tim",
  "group": "umum",
  "kind": "info",
  "aud": "grup",
  "title": [
   "Pengumuman aplikasi tim — 3 baris",
   "Team app announcement — 3 lines"
  ],
  "when": [
   "Kapan saja",
   "Anytime"
  ],
  "idText": "*Tim SPPN 2026* 🙏 Masuk di https://sppn2026.vercel.app/#/tim (pilih peran + nama + PIN dari koordinator, jangan dibagikan ke grup).\nPanduan tim: https://sppn2026.vercel.app/panduan/tim.pdf\nCoba masuk sebelum hari H; kendala → koordinator."
 },
 {
  "id": "t-h3",
  "layer": "tim",
  "group": "jadwal",
  "kind": "pengingat",
  "aud": "grup",
  "title": [
   "Pengingat tim H-3",
   "Team reminder D-3"
  ],
  "when": [
   "Senin, 21 Des",
   "Mon, 21 Dec"
  ],
  "idText": "*⏰ H-3 SPPN 2026 — Pengingat Tim Pelayanan* 🙏\n\n*Agenda tim*\n🚐 *Selasa, 22 Des, 07.00* — Keberangkatan Kloter 1 (FTTI). Bawa jas lengkap, dasi kotak, tumbler & perlengkapan FTT Corner.\n🛠️ *22–23 Des* — Setup FTT Corner & koordinasi teknis\n🎶 *Rabu, 23 Des* — Gladi resik Choir, Kesaksian & Kamera\n🚌 *Kamis, 24 Des, 09.30* — Batas kumpul Kloter 2 di Hall 3 Jakarta\n⭐ *Jumat, 25 Des, 16.30–18.00* — *SESI FTTI*. Ganti jas lengkap + dasi kotak mulai 14.30.\n\n*Sebelum berangkat, mohon cek di aplikasi* 👇\nhttps://sppn2026.vercel.app/#/tim\n✅ *Musik* — status hafalan 20 Abad Ini & S.603 (bait 1, 2, 4)\n✅ *GT* — nama & kesiapan 7 anggota\n✅ *FTT Corner* — status materi & nama piket booth\n✅ *Kamera* — checklist peralatan\n✅ *Kesaksian* — nama pembicara 1 Sdra & 2 Sdri\n✅ *PIC Bus* — uji centang absensi, lalu kabari Koordinator untuk dikosongkan\n\n💡 Buka sekali PPT Kidung & materi agar tersimpan untuk offline, dan pasang aplikasi di layar utama.\n\nKendala apa pun, laporkan ke Koordinator. Mari saling mendoakan. Terima kasih atas pelayanannya! 🙌",
  "enText": "*⏰ 3 days to SPPN 2026 — Serving Team Reminder* 🙏\n\n🚐 *Tue 22 Dec, 07.00* — Batch 1 (FTTI) departs. Bring a full suit, checked tie, water bottle & FTT Corner supplies.\n🎶 *Wed 23 Dec* — Rehearsal: Choir, Testimony & Camera\n⭐ *Fri 25 Dec, 16.30–18.00* — *FTTI SESSION* (change into full suit + tie from 14.30)\n\nPlease update your team card before leaving:\n👉 https://sppn2026.vercel.app/?lang=en#/tim\n\nReport any issues to the Coordinator. Thank you for serving! 🙌"
 },
 {
  "id": "t-h1",
  "layer": "tim",
  "group": "jadwal",
  "kind": "pengingat",
  "aud": "grup",
  "title": [
   "Pengingat tim H-1",
   "Team reminder D-1"
  ],
  "when": [
   "Rabu, 23 Des",
   "Wed, 23 Dec"
  ],
  "idText": "*🔔 BESOK SPPN 2026 DIMULAI — Pengingat Tim Pelayanan* 🙏\n\n*Kloter 1 (sudah di Bandung)*\n🎶 Hari ini gladi resik Choir, Kesaksian & Kamera\n🛠️ Pastikan FTT Corner siap: Poster, Booklet, Video Profil, Kartu Minat, Form\n\n*Kloter 2*\n🚌 *Kamis, 24 Des, 09.30* — batas kumpul di *Hall 3 Jakarta*. Bawa jas lengkap, dasi kotak & tumbler.\n\n*PIC Bus*\n🚌 Besok peserta tiba di titik kumpul maks. *10.30*, bus berangkat *11.00*\n✅ Buka *Absensi Bus* → pilih *Berangkat* & bus Anda → centang yang sudah naik\n📋 Pakai *Salin yang belum naik* untuk mengabari grup bus\n⚠️ Pastikan data uji absensi sudah dikosongkan Koordinator\n\n*Agenda tim, Kamis 24 Des*\n🍽️ *18.00* — Makan malam & pendampingan pemuda\n🙏 *21.30* — Penuntutan & doa malam kamar (Malam 1)\n\n*Malam ini* ✅\n• Perbarui kartu divisi di aplikasi (nama, status, tugas)\n• Buka PPT Kidung & materi sekali agar tersimpan offline\n• Isi daya HP\n\n👉 https://sppn2026.vercel.app/#/tim\n\nMari saling mendoakan agar pelayanan berjalan baik. Sampai jumpa! 🙌",
  "enText": "*🔔 SPPN 2026 STARTS TOMORROW — Serving Team* 🙏\n\n*Batch 1 (in Bandung):* rehearsal today for Choir, Testimony & Camera; make sure FTT Corner is ready.\n*Batch 2:* *Thu 24 Dec, 09.30* — meet at *Hall 3 Jakarta*. Bring a full suit, checked tie & water bottle.\n\nTonight: update your team card and open the Hymn PPT once so it works offline.\n👉 https://sppn2026.vercel.app/?lang=en#/tim\n\n⭐ FTTI Session: *Fri 25 Dec, 16.30* (change into suit + tie from 14.30).\nThank you for serving! 🙌"
 },
 {
  "id": "t-hh",
  "layer": "tim",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Hari H — tim",
   "Day 1 — team"
  ],
  "when": [
   "Kamis, 24 Des sebelum 07.00",
   "Thu, 24 Dec before 07:00"
  ],
  "idText": "*🎉 HARI INI SPPN 2026 DIMULAI — Tim Pelayanan* 🙏\n\n*Pagi*\n🚌 *09.30* — Kloter 2 kumpul di *Hall 3 Jakarta* (batas maksimal)\n🚌 *10.30 / 11.00* — peserta tiba di titik kumpul / bus berangkat\n\n*PIC Bus* 📋\n1. Masuk aplikasi → *Absensi Bus* → *Berangkat* → pilih bus Anda\n2. Ketuk nama tiap penumpang yang sudah naik\n3. Tekan *Salin yang belum naik* → tempel ke grup bus\nTanpa sinyal? Centang tetap tersimpan & terkirim otomatis.\n\n*Di Hall 1 Bandung*\n📝 *16.00–17.00* — Daftar ulang peserta\n🍽️ *18.00–19.00* — Makan malam & *pendampingan pemuda*. Peka terhadap pemuda & saudara/i semester akhir.\n🎤 *19.00* — Sesi 1: Saksi-Saksi\n👥 *20.00* — Grouping (Sport Hall 1–5)\n🙏 *21.30–22.30* — Penuntutan & doa malam kamar (Malam 1)\n\n💡 Catat pendampingan di *Jadwal & Lapangan → Kamar & Pemuda*. Log ini privat, hanya terlihat oleh tim.\n\n⭐ *Besok, Jumat 25 Des, 16.30* — SESI FTTI. Persiapan & ganti jas lengkap + dasi kotak mulai 14.30.\n\n👉 https://sppn2026.vercel.app/#/tim\n\nMari melayani dengan sukacita. Tuhan memberkati! 🙌",
  "enText": "*🎉 SPPN 2026 STARTS TODAY — Serving Team* 🙏\n\n🚌 *09.30* — Batch 2 meets at *Hall 3 Jakarta*\n🍽️ *18.00* — Dinner & caring for the young people\n🎤 *19.00* — Session 1\n👥 *20.00* — Grouping (Sport Hall 1–5)\n🙏 *21.30* — Room sharing & evening prayer (Night 1)\n\nRecord shepherding notes in *Schedule & Field → Rooms & Youth* (private to the team).\n⭐ *Tomorrow, Fri 25 Dec, 16.30* — FTTI SESSION (suit + tie from 14.30).\n\n👉 https://sppn2026.vercel.app/?lang=en#/tim\nGod bless our service! 🙌"
 },
 {
  "id": "t-fri",
  "layer": "tim",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Jumat — Sesi FTTI (tim)",
   "Friday — FTTI Session (team)"
  ],
  "when": [
   "Jumat, 25 Des ± 06.00",
   "Fri, 25 Dec ± 06:00"
  ],
  "idText": "*⭐ HARI INI SESI FTTI — Tim Pelayanan* 🙏\n*Jumat, 25 Desember*\n\n*Pagi–siang*\n🍳 *07.30* — Makan pagi & pendampingan, bersekutu dengan peserta\n🏪 *10.00–10.30* — Piket booth FTT Corner (break pagi)\n🍽️ *12.30* — Makan siang & pendampingan. Peka terhadap pemuda/saudara-i semester akhir, bagikan kenikmatan Berita 2 & 3.\n\n*Persiapan — 14.30–16.30* 👔\n• Doa & istirahat, lalu *ganti jas lengkap + dasi kotak*\n• 🎶 *Choir:* cek 20 Abad Ini & S.603 (bait 1, 2, 4)\n• 🗣️ *Kesaksian:* 1 Sdra & 2 Sdri siap\n• 🏪 *FTT Corner:* Poster, Booklet, Video Profil, Kartu Minat, Form\n• 📷 *Kamera:* baterai, SD card, tripod & mic, posisi\n\n⭐ *16.30–18.00 — SESI FTTI*\nChoir • Kesaksian • Video Profil • FTT Corner\n\n*Tindak lanjut — 18.00–19.00* 💛\nDampingi pemuda yang terbeban & arahkan mereka mengisi *Kartu Minat* di menu *Minat FTTI* atau scan QR di booth. Piket booth tetap berjaga.\n\n*Malam*\n🎤 *19.00* — Sesi 4\n🙏 *21.30–22.30* — Penuntutan & doa malam kamar (Malam 2)\n\n📲 Perbarui status di kartu divisi begitu tugas selesai — Koordinator memantau langsung.\n👉 https://sppn2026.vercel.app/#/tim\n\nMari melayani dalam roh. Tuhan memberkati! 🙌",
  "enText": "*⭐ FTTI SESSION TODAY — Serving Team* 🙏\n*Friday, 25 December*\n\n👔 *14.30* — Prayer & rest, then change into *full suit + checked tie*. Final checks: Choir, Testimony, FTT Corner, Camera.\n⭐ *16.30–18.00* — *FTTI SESSION*\n💛 *18.00* — Follow up: care for the young people who feel burdened and guide them to fill in the *Interest Card* (FTTI Interest menu or the booth QR).\n🙏 *21.30* — Room sharing & evening prayer (Night 2)\n\nUpdate your team card as soon as a task is done.\n👉 https://sppn2026.vercel.app/?lang=en#/tim\nGod bless our service! 🙌"
 },
 {
  "id": "t-sat",
  "layer": "tim",
  "group": "jadwal",
  "kind": "harian",
  "aud": "grup",
  "title": [
   "Sabtu — kepulangan (tim)",
   "Saturday — going home (team)"
  ],
  "when": [
   "Sabtu, 26 Des ± 06.00",
   "Sat, 26 Dec ± 06:00"
  ],
  "idText": "*🌅 Hari terakhir SPPN 2026 — Tim Pelayanan* 🙏\n*Sabtu, 26 Desember*\n\n🧳 *06.00* — Packing pulang. Cek kamar: tumbler, charger, sepatu, obat.\n🤝 *08.30* — Special Fellowship\n☕ *10.00–10.30* — Piket booth terakhir FTT Corner. Peserta mampir & tukar kontak.\n🎤 *10.30–12.30* — Sesi 5: Kesimpulan\n🍽️ *12.30* — Makan siang\n\n*13.30 — Kepulangan* 🏠\n🏪 *FTT Corner:* cek & kemas seluruh inventaris sebelum naik bus\n🚌 *PIC Bus:* *Absensi Bus* → *Pulang* → pilih bus Anda → ketuk tiap penumpang yang naik → *Salin yang belum naik* ke grup bus. Jangan berangkat sebelum semua tercentang atau terkonfirmasi.\n🛏️ Semua: cek kamar sebelum meninggalkan Hall 1 Bandung\n\n*Untuk Koordinator (setelah acara)* 🔐\n• Admin Studio → *Minat FTTI*: unduh CSV rekap minat\n• Admin Studio → *Data & Backup*: unduh backup\n• Admin Studio → *PIN & Akses*: ganti atau kunci PIN tiap peran\n\nTerima kasih atas seluruh pelayanan, waktu, dan tenaga selama SPPN 2026. Tuhan memberkati perjalanan pulang kita! 🙌",
  "enText": "*🌅 Last day of SPPN 2026 — Serving Team* 🙏\n*Saturday, 26 December*\n\n🧳 *06.00* — Pack up & check your room\n🎤 *10.30–12.30* — Session 5: Conclusion\n🏪 *13.30* — FTT Corner: pack all inventory before boarding\n🚌 *Bus PIC:* Bus Boarding Check → *Return* → your bus → tick each passenger → *Copy those not boarded*\n\nThank you for all your service during SPPN 2026. Travel safely! 🙌"
 },
 {
  "id": "t-ty-group",
  "layer": "tim",
  "group": "terima",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup tim",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Pelayanan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk setiap persembahan waktu, tenaga, dan hati — dari persiapan, Sesi FTTI, pendampingan pemuda, hingga kepulangan. Kiranya Tuhan sendiri yang mengingat dan memperhitungkan pelayanan kita.\n\n📝 *Beberapa hal penutup*\n• *Evaluasi:* mohon kirim catatan singkat ke Koordinator — apa yang berjalan baik, apa yang perlu diperbaiki\n• *Tindak lanjut:* pemuda yang mengisi Kartu Minat akan ditindaklanjuti melalui Koordinator. Mohon terus doakan mereka.\n• *Data pribadi:* log pendampingan, data minat, dan absensi bus bersifat privat — jangan disalin atau diteruskan ke grup lain\n• *Akses aplikasi:* PIN tim akan diganti atau dikunci Koordinator, sehingga akses tim akan berakhir\n\nSampai jumpa di pelayanan berikutnya! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Serving Team!*\n\nThank you for every offering of time, strength and heart — from preparation and the FTTI Session to caring for the young people and the trip home.\n\n• Please send a short evaluation to the Coordinator\n• Keep praying for the young people who filled in the Interest Card\n• Shepherding notes, interest data and bus records are private — please don't forward them\n• Team PINs will be changed or locked, so team access will end\n\nSee you in the next service! 🙌"
 },
 {
  "id": "t-ty-ftti",
  "layer": "tim",
  "group": "terima",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih Tim FTTI (rangkuman semua divisi)",
   "Thank-you FTTI Team (all teams summary)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim FTTI SPPN 2026!*\n\nSaudara/i terkasih,\n\nLima hari, dari keberangkatan Kloter 1 pada 22 Desember hingga kepulangan pada 26 Desember, telah kita lalui bersama. Terima kasih untuk setiap persembahan:\n\n🧭 *Koordinator* — menyelaraskan alur pelayanan dengan panitia Bandung\n🎶 *Musik & Choir* — 20 Abad Ini & S.603 yang dinyanyikan dengan hafal\n👥 *Tim GT* — memandu grouping hingga berita dapat dicerna\n🏪 *FTT Corner & Piket* — booth yang tertata dan piket yang setia\n📷 *Kamera & Dokumentasi* — mengabadikan setiap momen\n🗣️ *Tim Kesaksian* — kesaksian yang hidup di Sesi FTTI\n🚌 *PIC Bus* — memastikan setiap penumpang tiba dengan selamat\n💛 *Semua anggota* — mendampingi pemuda di meja makan dan doa malam kamar\n\nKiranya Tuhan memperhitungkan setiap jerih lelah, dan memakai Sesi FTTI ini untuk membawa lebih banyak pemuda kepada Pelatihan Sepenuh Waktu.\n\n📝 Evaluasi singkat dari tiap divisi mohon dikirim ke Koordinator.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 FTTI Team!*\n\nFive days — from Batch 1's departure on 22 December to the trip home on 26 December — we have gone through together. Thank you for every offering:\n\n🧭 *Coordinator* — aligning the service with the Bandung committee\n🎶 *Music & Choir* — These 20 Centuries & S.603, sung by heart\n👥 *GT Team* — guiding the groups so the messages could be digested\n🏪 *FTT Corner & Duty Roster* — a well-kept booth and faithful shifts\n📷 *Camera & Documentation* — capturing every moment\n🗣️ *Testimony Team* — living testimonies at the FTTI Session\n🚌 *Group Bus PIC* — making sure every passenger arrived safely\n💛 *Everyone* — caring for the young people at meals and in evening room prayers\n\nMay the Lord remember every labour and use this FTTI Session to bring more young people to the Full-Time Training.\n\nPlease send a short evaluation from each division to the Coordinator.\n\nGod bless! 🙌"
 },
 {
  "id": "t-ty-template",
  "layer": "tim",
  "group": "terima",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Template terima kasih pribadi (tim mana pun)",
   "Private thank-you template (any team)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "note": [
   "Ganti [nama tim].",
   "Replace [team name]."
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih banyak untuk pelayanan bersama *[nama tim]* di SPPN 2026. Waktu, tenaga, dan hati yang Anda persembahkan sungguh berarti bagi para pemuda.\n\nMohon sampaikan juga terima kasih kami kepada seluruh anggota tim. Bila ada catatan evaluasi, silakan kirim ke saya kapan saja.\n\nTuhan memberkati! 🙌\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you so much for serving with the *[team name]* at SPPN 2026. Your time, effort and heart made a real difference for the young people.\n\nPlease pass on our thanks to your team as well. If you have any feedback, feel free to send it to me anytime.\n\nGod bless! 🙌\n— [your name]"
 },
 {
  "id": "d-koordinator-ty",
  "layer": "divisi",
  "group": "koordinator",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk seluruh pelayanan sebagai *Koordinator* SPPN 2026 — menyelaraskan alur pelayanan FTTI dengan panitia SPPN Bandung, memastikan pembagian tim Sport Hall 1–5 jelas bagi setiap anggota, memimpin briefing Kloter 1 dan Kloter 2, serta memantau setiap divisi dari persiapan hingga kepulangan.\n\nDi balik Sesi FTTI yang berjalan baik, ada banyak koordinasi, pesan, dan doa yang tidak terlihat. Kami sungguh menghargai kesabaran dan kesetiaanmu.\n\nKiranya Tuhan memulihkan kekuatan dan memperhitungkan setiap jerih lelah dalam pelayanan ini.\n\nTuhan memberkati! 🙌\n— [nama Anda] / Tim Pelayanan SPPN 2026",
  "enText": "Hi [Name] 🙏\n\nThank you for all your service as *Coordinator* of SPPN 2026 — aligning the FTTI service flow with the SPPN Bandung committee, making the Sport Hall 1–5 team assignments clear to every member, leading the Batch 1 and Batch 2 briefings, and caring for every division from preparation to the trip home.\n\nBehind a well-run FTTI Session were countless messages, coordination and prayers that no one saw. We truly appreciate your patience and faithfulness.\n\nMay the Lord renew your strength and remember every labour in this service.\n\nGod bless! 🙌\n— [your name] / SPPN 2026 Serving Team"
 },
 {
  "id": "d-koordinator-tyg",
  "layer": "divisi",
  "group": "koordinator",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Koordinator SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk setiap jerih lelah yang sering tidak terlihat:\n🤝 Menyelaraskan alur pelayanan FTTI dengan panitia SPPN Bandung\n🗂️ Memastikan pembagian tim Sport Hall 1–5 jelas bagi setiap anggota\n🚐 Memimpin briefing keberangkatan Kloter 1 (22 Des) & Kloter 2 (24 Des)\n📊 Memantau progres semua divisi, absensi bus, dan Anggota Live dari hari ke hari\n💛 Menjaga tindak lanjut pemuda yang terbeban untuk Pelatihan Sepenuh Waktu\n\nPelayanan yang berjalan baik lahir dari banyak koordinasi, pesan, dan doa. Kiranya Tuhan memulihkan kekuatan kita semua.\n\n🔐 *Penutupan (bila belum):*\n• Admin Studio → *Minat FTTI* → unduh CSV rekap minat\n• Admin Studio → *Data & Backup* → unduh backup\n• Admin Studio → *PIN & Akses* → ganti atau kunci PIN tiap peran\n• Sepakati siapa yang menindaklanjuti setiap pemuda yang mengisi Kartu Minat\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Coordinating Team!*\n\nThank you for all the labour that often goes unseen:\n🤝 Aligning the FTTI service flow with the SPPN Bandung committee\n🗂️ Making the Sport Hall 1–5 team assignments clear to every member\n🚐 Leading the departure briefings for Batch 1 (22 Dec) & Batch 2 (24 Dec)\n📊 Monitoring every division, bus boarding and Live Members day by day\n💛 Caring for the follow-up of young people burdened for the Full-Time Training\n\nMay the Lord renew all our strength.\n\n🔐 *Wrap-up (if not done yet):*\n• Admin Studio → *FTTI Interest* → download the interest CSV\n• Admin Studio → *Data & Backup* → download a backup\n• Admin Studio → *PIN & access* → change or lock each role's PIN\n• Agree on who follows up each young person who filled in the Interest Card\n\nGod bless! 🙌"
 },
 {
  "id": "d-musik-pin",
  "layer": "divisi",
  "group": "musik",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "musik",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk tim *Musik & Choir* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *Musik & Choir*\n2. Isi nama lengkap\n3. PIN: *{PIN}*\n\nAnda dapat memperbarui progres Musik/Choir, status hafalan kidung wajib, dan mengedit slide PPT Kidung.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke anggota tim Anda. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *Music & Choir* team in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *Music & Choir*\n2. Type your full name\n3. PIN: *{PIN}*\n\nYou can update Music/Choir progress, track memorisation of the required hymns, and edit the Hymn PPT slides.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with your team members. Thank you for serving! 🙏"
 },
 {
  "id": "d-musik-ty",
  "layer": "divisi",
  "group": "musik",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk seluruh pelayanan tim *Musik & Choir* di SPPN 2026 — mulai dari koordinasi aransemen, latihan dan hafalan *20 Abad Ini* serta *S.603*, sampai soundcheck dan choir di Sesi FTTI. Kidung yang dinyanyikan sepenuh hati itu sungguh menyuplai banyak pemuda.\n\nMohon sampaikan juga terima kasih kami kepada seluruh anggota choir. Bila ada catatan evaluasi, silakan kirim ke saya kapan saja.\n\nTuhan memberkati! 🎶\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for all the service of the *Music & Choir* team at SPPN 2026 — from coordinating the arrangements, practising and memorising *These 20 Centuries* and *S.603*, to the soundcheck and the choir at the FTTI Session. The hymns sung from the heart truly supplied many young people.\n\nPlease pass on our thanks to every choir member. If you have any feedback, feel free to send it to me anytime.\n\nGod bless! 🎶\n— [your name]"
 },
 {
  "id": "d-musik-tyg",
  "layer": "divisi",
  "group": "musik",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Musik & Choir SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk setiap nada yang dipersembahkan:\n🎼 Bersekutu & berkoordinasi soal aransemen dan waktu bersama Sdra. Yosian & Gembala\n🧠 Latihan gabungan & cek hafalan dua kidung wajib — *20 Abad Ini* dan *S.603 (bait 1, 2, 4)*\n🎶 Gladi resik pada 23 Desember\n🎤 Soundcheck, posisi panggung & choir di *Sesi FTTI*, Jumat 25 Desember\n🖥️ Menyiapkan slide PPT Kidung untuk proyektor\n\nKidung yang dinyanyikan dengan hafal dan sepenuh hati itu menjadi suplai bagi para pemuda dan membuka hati mereka.\n\nTerima kasih khusus kepada *Sdra. Alex & Sdra. Filipo* yang memimpin, dan kepada setiap anggota choir.\n\n📝 Bila ada masukan untuk aransemen, latihan, atau slide PPT ke depan, mohon kirim ke Koordinator.\n\nTuhan memberkati! 🎶🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Music & Choir Team!*\n\nThank you for every note you offered:\n🎼 Fellowshipping & coordinating the arrangement and timing with Sdra. Yosian & Gembala\n🧠 Combined practice & memorisation checks for the two required hymns — *These 20 Centuries* and *S.603 (verses 1, 2, 4)*\n🎶 The rehearsal on 23 December\n🎤 Soundcheck, stage positions & the choir at the *FTTI Session*, Friday 25 December\n🖥️ Preparing the Hymn PPT slides for the projector\n\nThe hymns, sung by heart and from the heart, supplied the young people and opened their hearts.\n\nSpecial thanks to *Sdra. Alex & Sdra. Filipo* for leading, and to every choir member.\n\nIf you have ideas for the arrangements, practice or PPT slides, please send them to the Coordinator.\n\nGod bless! 🎶🙌"
 },
 {
  "id": "d-gt-pin",
  "layer": "divisi",
  "group": "gt",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "gt",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk *Tim GT* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *Tim GT*\n2. Isi nama lengkap\n3. PIN: *{PIN}*\n\nAnda dapat mengelola daftar anggota GT beserta kesiapannya, dan memakai Timer Group 45'.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke anggota tim Anda. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *GT Team* in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *GT Team*\n2. Type your full name\n3. PIN: *{PIN}*\n\nYou can manage the GT member list and the team's readiness.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with your team members. Thank you for serving! 🙏"
 },
 {
  "id": "d-gt-ty",
  "layer": "divisi",
  "group": "gt",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk pelayanan *Tim GT* di SPPN 2026. Kesiapan anggota dan kesetiaan memandu grouping sangat menolong para pemuda mencerna berita bersama.\n\nMohon sampaikan terima kasih kami kepada seluruh anggota GT. Bila ada masukan tentang alur grouping atau timer, kami senang mendengarnya untuk perbaikan ke depan.\n\nTuhan memberkati! 🙌\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for the service of the *GT Team* at SPPN 2026. Your readiness and faithfulness in guiding the group discussions really helped the young people digest the messages together.\n\nPlease pass on our thanks to all the GT members. We'd be glad to hear any feedback on the grouping flow or the timer for next time.\n\nGod bless! 🙌\n— [your name]"
 },
 {
  "id": "d-gt-tyg",
  "layer": "divisi",
  "group": "gt",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim GT SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesetiaan memandu grouping selama SPPN 2026 — dari grouping malam pertama di Sport Hall 1–5, hingga grouping Sesi 2 & 3 dengan alur 45 menit: doa-baca, tukar catatan, menyusun outline, lalu tanya jawab dan doa.\n\nMelalui kesabaran Saudara/i, banyak pemuda belajar bukan hanya mendengar berita, tetapi juga mencerna dan membagikannya bersama.\n\nTerima kasih juga kepada *Sdri. Agnes* untuk koordinasinya, dan kepada setiap anggota yang hadir siap sejak awal.\n\n📝 Bila ada masukan tentang alur grouping atau Timer Group 45' di aplikasi, mohon kirim ke Koordinator untuk perbaikan ke depan.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 GT Team!*\n\nThank you for faithfully guiding the group discussions at SPPN 2026 — from the first evening's grouping in Sport Hall 1–5 to the Session 2 & 3 grouping with its 45-minute flow: pray-reading, exchanging notes, outlining, then Q&A and prayer.\n\nThrough your patience, many young people learned not only to hear the messages but also to digest and share them together.\n\nSpecial thanks to *Sdri. Agnes* for coordinating, and to every member who came ready from the start.\n\nIf you have feedback on the grouping flow or the Group Timer 45', please send it to the Coordinator.\n\nGod bless! 🙌"
 },
 {
  "id": "d-corner-pin",
  "layer": "divisi",
  "group": "corner",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "corner",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk tim *FTT Corner & Piket* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *FTT Corner & Piket*\n2. Isi nama lengkap\n3. PIN: *{PIN}*\n\nAnda dapat mengelola status materi FTT Corner dan jadwal piket jaga booth.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke anggota tim Anda. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *FTT Corner & Duty Roster* team in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *FTT Corner & Duty Roster*\n2. Type your full name\n3. PIN: *{PIN}*\n\nYou can manage the FTT Corner materials and the booth duty roster.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with your team members. Thank you for serving! 🙏"
 },
 {
  "id": "d-corner-ty",
  "layer": "divisi",
  "group": "corner",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk pelayanan *FTT Corner & Piket* di SPPN 2026 — menyiapkan poster, booklet, video profil, dan kartu minat, berjaga di setiap jam piket, hingga mengemas seluruh inventaris di hari terakhir. Booth yang tertata dan disambut dengan hangat membuka jalan bagi pemuda yang terbeban.\n\nMohon sampaikan terima kasih kami kepada seluruh petugas piket. Bila ada inventaris yang perlu dicatat atau dikembalikan, kabari saya.\n\nTuhan memberkati! 💛\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for the service of the *FTT Corner & Duty Roster* team at SPPN 2026 — preparing the poster, booklet, profile video and interest cards, staffing every booth shift, and packing all the inventory on the last day. A well-kept booth and a warm welcome opened the way for the young people who felt burdened.\n\nPlease pass on our thanks to everyone on duty. If any inventory needs to be recorded or returned, just let me know.\n\nGod bless! 💛\n— [your name]"
 },
 {
  "id": "d-corner-tyg",
  "layer": "divisi",
  "group": "corner",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim FTT Corner & Piket SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk seluruh jerih lelah di FTT Corner:\n🛠️ Setup booth sejak 22–23 Des — poster, booklet, video profil, kartu minat & form\n🕐 Setia berjaga di setiap jam piket — dari daftar ulang hari Kamis, setiap break, setelah Sesi FTTI, hingga break terakhir hari Sabtu\n💛 Menyambut pemuda dengan hangat dan menolong mereka mengisi Kartu Minat lewat QR di booth\n📦 Mengemas seluruh inventaris sebelum pulang\n\nBooth yang tertata dan sambutan yang hangat menjadi pintu bagi pemuda yang terbeban untuk Pelatihan Sepenuh Waktu.\n\n📝 Bila ada inventaris yang perlu dicatat, dikembalikan, atau masukan untuk booth berikutnya, mohon kirim ke Koordinator.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 FTT Corner & Duty Roster Team!*\n\nThank you for all your labour at the FTT Corner:\n🛠️ Setting up the booth on 22–23 Dec — poster, booklet, profile video, interest cards & form\n🕐 Faithfully staffing every shift — from Thursday's re-registration, every break, after the FTTI Session, to Saturday's last break\n💛 Warmly welcoming the young people and helping them fill in the Interest Card via the booth QR\n📦 Packing all the inventory before heading home\n\nA well-kept booth and a warm welcome became a door for young people burdened for the Full-Time Training.\n\nIf any inventory needs to be recorded or returned, or you have ideas for the next booth, please send them to the Coordinator.\n\nGod bless! 🙌"
 },
 {
  "id": "d-kamera-pin",
  "layer": "divisi",
  "group": "kamera",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "kamera",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk tim *Kamera & Dokumentasi* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *Kamera & Dokumentasi*\n2. Isi nama lengkap\n3. PIN: *{PIN}*\n\nAnda dapat mengelola checklist kesiapan peralatan dan jadwal dokumentasi.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke anggota tim Anda. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *Camera & Documentation* team in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *Camera & Documentation*\n2. Type your full name\n3. PIN: *{PIN}*\n\nYou can manage the equipment readiness checklist and the documentation schedule.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with your team members. Thank you for serving! 🙏"
 },
 {
  "id": "d-kamera-ty",
  "layer": "divisi",
  "group": "kamera",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk pelayanan *Kamera & Dokumentasi* di SPPN 2026 — menyiapkan peralatan, menjaga izin dokumentasi, dan mengabadikan Sesi FTTI, FTT Corner, serta perbauran.\n\nUntuk hasil dokumentasi, mohon kirim melalui saluran yang sudah disepakati panitia, dan jangan dibagikan ke grup umum sebelum dipilih bersama, demi menjaga privasi peserta.\n\nTuhan memberkati! 📷\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for the service of the *Camera & Documentation* team at SPPN 2026 — preparing the equipment, taking care of documentation permission, and capturing the FTTI Session, the FTT Corner and the fellowship.\n\nPlease send the photos and videos through the channel agreed with the committee, and don't share them in public groups before they are selected together, to protect the participants' privacy.\n\nGod bless! 📷\n— [your name]"
 },
 {
  "id": "d-kamera-tyg",
  "layer": "divisi",
  "group": "kamera",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Kamera & Dokumentasi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di balik lensa:\n🔋 Menyiapkan baterai cadangan, SD card, tripod & mic\n🎬 Mengatur posisi kamera saat gladi resik 23 Desember\n📷 Mengabadikan Sesi FTTI, FTT Corner, dan momen perbauran\n🤫 Menjaga aturan foto selama sesi berita dan izin dokumentasi\n\nHasil kerja Saudara/i akan menjadi kenangan dan kesaksian bagi banyak orang.\n\n📁 *Untuk hasil dokumentasi:*\n• Kirim melalui saluran yang telah disepakati panitia\n• Jangan dibagikan ke grup umum atau media sosial sebelum dipilih bersama\n• Utamakan privasi peserta — banyak di antaranya masih remaja\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Camera & Documentation Team!*\n\nThank you for your service behind the lens:\n🔋 Preparing spare batteries, SD cards, tripod & mic\n🎬 Setting camera positions at the rehearsal on 23 December\n📷 Capturing the FTTI Session, the FTT Corner and the fellowship moments\n🤫 Keeping the photo rule during message sessions and handling documentation permission\n\n📁 *For the photos and videos:*\n• Send them through the channel agreed with the committee\n• Don't share them in public groups or social media before they are selected together\n• Put the participants' privacy first — many are still teenagers\n\nGod bless! 🙌"
 },
 {
  "id": "d-kesaksian-pin",
  "layer": "divisi",
  "group": "kesaksian",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "kesaksian",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk *Tim Kesaksian* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *Tim Kesaksian*\n2. Isi nama lengkap\n3. PIN: *{PIN}*\n\nAnda dapat mengelola nama pembicara, topik, dan kesiapan kesaksian Sesi FTTI.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke anggota tim Anda. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *Testimony Team* in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *Testimony Team*\n2. Type your full name\n3. PIN: *{PIN}*\n\nYou can manage speaker names, topics and testimony readiness for the FTTI session.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with your team members. Thank you for serving! 🙏"
 },
 {
  "id": "d-kesaksian-ty",
  "layer": "divisi",
  "group": "kesaksian",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk pelayanan *Tim Kesaksian* di Sesi FTTI SPPN 2026. Kesaksian tentang persembahan diri, panggilan Tuhan, dan pertumbuhan hayat dalam pelatihan sungguh menyentuh dan menguatkan para pemuda.\n\nMohon sampaikan terima kasih kami secara khusus kepada saudara/i yang telah bersaksi. Kiranya Tuhan terus memakai kesaksian itu.\n\nTuhan memberkati! 🙌\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for the service of the *Testimony Team* at the SPPN 2026 FTTI Session. The testimonies of consecration, the Lord's calling and growth in life during the training truly touched and strengthened the young people.\n\nPlease pass on our special thanks to the brothers and sisters who shared. May the Lord keep using their testimonies.\n\nGod bless! 🙌\n— [your name]"
 },
 {
  "id": "d-kesaksian-tyg",
  "layer": "divisi",
  "group": "kesaksian",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Kesaksian SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesediaan berdiri dan bersaksi di *Sesi FTTI*, Jumat 25 Desember. Satu saudara dan dua saudari telah membagikan:\n✨ pengalaman & sukacita selama pelatihan FTTI,\n✨ persembahan diri & panggilan Tuhan,\n✨ pertumbuhan hayat dalam pelatihan.\n\nKesaksian yang jujur dan hidup itu menjadi suara yang paling dekat bagi para pemuda — banyak yang tersentuh dan mulai mempertimbangkan Pelatihan Sepenuh Waktu.\n\nTerima kasih juga untuk waktu persiapan dan gladi resik pada 23 Desember. Kiranya Tuhan terus memakai kesaksian Saudara/i di lokal masing-masing.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Testimony Team!*\n\nThank you for standing up to testify at the *FTTI Session* on Friday, 25 December. One brother and two sisters shared:\n✨ their experience & joy during the FTTI training,\n✨ consecration & the Lord's calling,\n✨ growth in life during the training.\n\nYour honest, living testimonies were the closest voice to the young people — many were touched and began to consider the Full-Time Training.\n\nThank you also for your time in preparation and at the rehearsal on 23 December. May the Lord keep using your testimony in your localities.\n\nGod bless! 🙌"
 },
 {
  "id": "d-bus-pin",
  "layer": "divisi",
  "group": "bus",
  "kind": "pin",
  "aud": "pribadi",
  "title": [
   "Akses masuk + PIN (pribadi)",
   "Sign-in access + PIN (private)"
  ],
  "when": [
   "Sekarang — pribadi ke ketua tim",
   "Now — privately to the team lead"
  ],
  "role": "bus",
  "note": [
   "Isi PIN di panel \"PIN tim\" di atas. PIN tidak disimpan dan tidak dikirim ke server.",
   "Enter the PIN in the \"Team PINs\" panel above. It is never stored or sent to the server."
  ],
  "idText": "Halo [Nama] 👋 Berikut akses masuk *PIC Bus Rombongan* di aplikasi SPPN 2026.\n\n📱 https://sppn2026.vercel.app/#/tim\n1. Pilih *PIC Bus Rombongan*\n2. Isi nama lengkap (mis. \"Sdr. Budi – PIC Bus A\")\n3. PIN: *{PIN}*\n\nBuka menu *Absensi Bus* untuk mencentang penumpang yang sudah naik, baik saat berangkat maupun pulang. Anda juga dapat membuka menu peserta.\n\n📖 Panduan: https://sppn2026.vercel.app/panduan\n📄 PDF tim: https://sppn2026.vercel.app/panduan/tim.pdf\n🔒 Mohon simpan PIN ini secara pribadi dan hanya bagikan ke sesama PIC Bus. Terima kasih atas pelayanannya! 🙏",
  "enText": "Hi [Name] 👋 Here is the sign-in access for the *Group Bus PIC* in the SPPN 2026 app.\n\n📱 https://sppn2026.vercel.app/?lang=en#/tim\n1. Choose *Group Bus PIC*\n2. Type your full name\n3. PIN: *{PIN}*\n\nOpen *Bus Boarding Check* to tick off passengers as they board, for both departure and return. You also have access to the participant menus.\n\n📖 Guide: https://sppn2026.vercel.app/panduan/en\n🔒 Please keep this PIN private and share it only with fellow bus PICs. Thank you for serving! 🙏"
 },
 {
  "id": "d-bus-ty",
  "layer": "divisi",
  "group": "bus",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Terima kasih pribadi",
   "Private thank-you"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Halo [Nama] 🙏\n\nTerima kasih untuk pelayanan sebagai *PIC Bus Rombongan* di SPPN 2026 — memastikan setiap penumpang naik dengan selamat, baik saat berangkat maupun pulang, dan setia mengabari grup bus.\n\nMohon sampaikan terima kasih kami kepada sesama PIC dan para sopir. Bila ada catatan perjalanan untuk perbaikan ke depan, silakan kirim ke saya.\n\nTuhan memberkati! 🚌\n— [nama Anda]",
  "enText": "Hi [Name] 🙏\n\nThank you for serving as a *Group Bus PIC* at SPPN 2026 — making sure every passenger boarded safely, both on departure and on the way home, and faithfully keeping the bus group informed.\n\nPlease pass on our thanks to your fellow PICs and the drivers. If you have any notes from the trip for next time, feel free to send them to me.\n\nGod bless! 🚌\n— [your name]"
 },
 {
  "id": "d-bus-tyg",
  "layer": "divisi",
  "group": "bus",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Terima kasih untuk grup divisi",
   "Thank-you to the team group"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, para PIC Bus Rombongan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesetiaan menjaga setiap bus — mulai dari menunggu di titik kumpul, mencentang setiap penumpang di Absensi Bus, mengabari grup bus, sampai memastikan semua tiba dengan selamat, baik saat berangkat (24 Des) maupun pulang (26 Des).\n\nPelayanan ini sering tidak terlihat, tetapi sangat menenangkan peserta dan orang tua mereka.\n\n📝 Bila ada catatan perjalanan (keterlambatan, titik kumpul, kendala absensi), mohon kirim ke Koordinator untuk perbaikan ke depan.\n\nMohon sampaikan juga terima kasih kami kepada para sopir. Tuhan memberkati! 🚌🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Group Bus PICs!*\n\nThank you for faithfully caring for every bus — waiting at the meeting points, ticking off each passenger in the Bus Boarding Check, keeping the bus groups informed, and making sure everyone arrived safely on both departure (24 Dec) and return (26 Dec).\n\nIf you have any notes from the trip (delays, meeting points, boarding check issues), please send them to the Coordinator.\n\nPlease pass on our thanks to the drivers as well. God bless! 🚌🙌"
 },
 {
  "id": "k-pemberita",
  "layer": "panitia",
  "group": "pimpinan",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Para pemberita & gembala",
   "Speakers & shepherds"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Saudara-saudara terkasih yang membawakan berita dan menggembalakan SPPN 2026 🙏\n\nAtas nama Tim Pelayanan FTTI dan seluruh rombongan, kami mengucapkan terima kasih untuk setiap persekutuan, berita, dan penggembalaan selama 24–26 Desember di Hall 1 Bandung — dari Sesi 1 \"Saksi-Saksi\" hingga Sesi 5 \"Kesimpulan\".\n\nKami bersyukur atas beban dan kasih yang dicurahkan bagi para pemuda. Kiranya setiap firman yang ditaburkan bertumbuh dan berbuah dalam hidup mereka, dan kiranya Tuhan terus menyertai serta menguatkan Saudara-saudara.\n\nDengan kasih dan hormat,\n[nama Anda]\nKoordinator / Tim Pelayanan FTTI SPPN 2026",
  "enText": "Dear brothers who ministered the messages and shepherded SPPN 2026 🙏\n\nOn behalf of the FTTI Serving Team and our whole group, we thank you for every fellowship, message and word of shepherding from 24 to 26 December at Hall 1 Bandung — from Session 1 \"Witnesses\" to Session 5 \"Conclusion\".\n\nWe are grateful for the burden and love poured out for the young people. May every word that was sown grow and bear fruit in their lives, and may the Lord keep and strengthen you.\n\nWith love and respect,\n[your name]\nCoordinator / SPPN 2026 FTTI Serving Team"
 },
 {
  "id": "k-panitia",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Panitia Rombongan",
   "Group Committee"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Panitia Rombongan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk semua kerja keras sejak jauh hari sebelum acara:\n📝 Mengurus pendaftaran dan data peserta\n🚌 Mengatur bus, titik kumpul, dan PIC tiap bus\n📢 Menyampaikan informasi ke grup peserta dan tim — dari pengingat H-3 hingga hari terakhir\n📱 Menyiapkan aplikasi SPPN 2026, panduan, dan formulir Minat FTTI\n🤝 Berkoordinasi dengan panitia SPPN Bandung dan seluruh tim pelayanan\n\nKarena persiapan yang rapi, peserta dapat datang dengan tenang dan fokus menikmati Kristus selama tiga hari di Bandung.\n\n📝 Mari kita kumpulkan evaluasi dalam minggu ini, selagi masih segar, untuk bekal SPPN berikutnya.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Organising Committee!*\n\nThank you for all the hard work long before the event:\n📝 Handling registration and participant data\n🚌 Arranging the buses, meeting points and bus PICs\n📢 Keeping the participant and team groups informed — from the 3-day reminder to the last day\n📱 Preparing the SPPN 2026 app, guides and the FTTI Interest form\n🤝 Coordinating with the SPPN Bandung committee and every serving team\n\nThanks to careful preparation, everyone could come in peace and focus on enjoying Christ during the three days in Bandung.\n\nLet's gather our evaluations this week, while they are still fresh, for the next SPPN.\n\nGod bless! 🙌"
 },
 {
  "id": "k-evaluasi",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Evaluasi",
   "Evaluation Team"
  ],
  "when": [
   "Setelah rapat evaluasi",
   "After the evaluation meeting"
  ],
  "idText": "*🙏 Terima kasih, Tim Evaluasi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kerja teliti mengumpulkan dan merangkum evaluasi dari setiap divisi — Koordinator, Musik & Choir, GT, FTT Corner, Kamera, Kesaksian, dan PIC Bus.\n\nBeberapa pelajaran penting yang kita dapat:\n• [hal yang berjalan baik]\n• [hal yang perlu diperbaiki]\n• [usulan untuk SPPN berikutnya]\n\nEvaluasi yang jujur dan rapi ini menjadi bekal berharga agar pelayanan berikutnya semakin baik.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Evaluation Team!*\n\nThank you for carefully gathering and summarising the feedback from every division — Coordinator, Music & Choir, GT, FTT Corner, Camera, Testimony and Bus PIC.\n\nKey lessons we learned:\n• [what went well]\n• [what needs improvement]\n• [suggestions for the next SPPN]\n\nThis honest and well-organised evaluation is a valuable foundation for even better service next time.\n\nGod bless! 🙌"
 },
 {
  "id": "k-transport",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Transportasi (perencanaan bus)",
   "Transport Team (bus planning)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Transportasi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kerja keras di balik perjalanan rombongan Jakarta–Bandung — mengatur sewa bus, membagi penumpang per bus, menetapkan titik kumpul, dan menyusun spreadsheet pembagian yang dipakai peserta lewat menu *Bus Saya*.\n\nKarena perencanaan yang rapi, setiap peserta tahu busnya, titik kumpulnya, dan PIC-nya, dan semua dapat berangkat (24 Des) dan pulang (26 Des) dengan tertib.\n\nTuhan memberkati! 🚌🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Transport Team!*\n\nThank you for all the work behind the Jakarta–Bandung group trip — arranging the buses, assigning passengers to each bus, setting the meeting points, and preparing the allocation spreadsheet that participants used through *My Bus*.\n\nThanks to your careful planning, everyone knew their bus, meeting point and PIC, and could depart (24 Dec) and return (26 Dec) in good order.\n\nGod bless! 🚌🙌"
 },
 {
  "id": "k-registrasi",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Registrasi (pendaftaran)",
   "Registration Team (sign-up)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Registrasi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan registrasi dari awal hingga akhir — mengumpulkan dan merapikan data pendaftaran peserta jauh sebelum acara, lalu menyambut setiap peserta di meja daftar ulang Hall 1 Bandung pada 24 Desember, membagikan Name Tag, dan mengarahkan mereka ke kamar.\n\nData yang rapi dan sambutan yang ramah membuat setiap peserta merasa diterima sejak langkah pertama.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Registration Team!*\n\nThank you for serving in registration from start to finish — gathering and organising the participants' registration data long before the event, then welcoming everyone at the Hall 1 Bandung registration desk on 24 December, handing out Name Tags and guiding them to their rooms.\n\nWell-kept data and a warm welcome made everyone feel received from their very first step.\n\nGod bless! 🙌"
 },
 {
  "id": "k-acara",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Acara",
   "Programme Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Acara SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kerja keras menyusun dan menjalankan seluruh rangkaian acara selama 24–26 Desember di Hall 1 Bandung:\n🎤 Lima sesi berita — dari *Saksi-Saksi* hingga *Kesimpulan (Gerbang Yerusalem Baru)*\n⭐ Sesi FTTI pada Jumat sore\n👥 Grouping, *Bagi Nikmat*, dan *Special Fellowship* lintas lokalitas\n⏱️ Menjaga setiap bagian berjalan tepat waktu, dari briefing tata tertib hingga makan siang terakhir\n\nSusunan acara yang rapi membuat setiap peserta dapat fokus menikmati Kristus dari sesi ke sesi.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Program Team!*\n\nThank you for planning and running the whole programme from 24 to 26 December at Hall 1 Bandung:\n🎤 Five message sessions — from *Witnesses* to the *Conclusion (Gates of the New Jerusalem)*\n⭐ The FTTI Session on Friday afternoon\n👥 Grouping, sharing time and the *Special Fellowship* across localities\n⏱️ Keeping every part on time, from the rules briefing to the last lunch\n\nA well-ordered programme let everyone focus on enjoying Christ from session to session.\n\nMay the Lord repay all your labour. God bless! 🙌"
 },
 {
  "id": "k-mc",
  "layer": "panitia",
  "group": "panitia",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim MC",
   "MC Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim MC SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan sebagai pembawa acara selama 24–26 Desember di Hall 1 Bandung — membuka setiap sesi, menyampaikan pengumuman dengan jelas, menghubungkan satu bagian acara ke bagian berikutnya, dan menjaga suasana tetap hangat namun tertib.\n\nSuara dan arahan Saudara/i menolong seluruh peserta mengikuti acara dengan tenang, dari briefing pertama hingga sesi kesimpulan.\n\nTuhan memberkati! 🎙️🙌",
  "enText": "*🙏 Thank you, SPPN 2026 MC Team!*\n\nThank you for serving as masters of ceremonies from 24 to 26 December at Hall 1 Bandung — opening each session, making announcements clearly, linking one part of the programme to the next, and keeping the atmosphere warm yet orderly.\n\nYour voice and guidance helped everyone follow the programme in peace, from the first briefing to the concluding session.\n\nGod bless! 🎙️🙌"
 },
 {
  "id": "a-kamar",
  "layer": "pendamping",
  "group": "pendamping",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Pendamping Kamar",
   "Room Companions"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Pendamping Kamar SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk hati yang menggembalakan selama SPPN 2026:\n🍽️ Menemani pemuda di setiap waktu makan, peka terhadap yang masih muda dan saudara/i semester akhir\n🌙 Memimpin *Penuntutan & Doa Malam Kamar* — Malam 1 dan Malam 2 — membagikan pengalaman dan sukacita pelatihan, lalu berdoa bersama\n🛏️ Menjaga kamar tetap rapi dan tenang, dan memastikan kunci kamar dititipkan di meja Tata Harian setiap pagi\n💛 Mendampingi pemuda yang terbeban setelah Sesi FTTI\n\nPercakapan kecil di meja makan dan doa malam di kamar sering menjadi momen yang paling diingat para pemuda.\n\n🔒 Catatan pendampingan di aplikasi bersifat privat — mohon tidak disalin ke grup. Bila ada pemuda yang perlu ditindaklanjuti, sampaikan langsung ke Koordinator.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Room Companions!*\n\nThank you for your shepherding heart during SPPN 2026:\n🍽️ Being with the young people at every meal, sensitive to the younger ones and final-semester students\n🌙 Leading the *room sharing & evening prayer* on Night 1 and Night 2 — sharing your experience and joy of the training, then praying together\n🛏️ Keeping the rooms tidy and quiet, and making sure the room keys were left at the housekeeping desk each morning\n💛 Caring for the young people who felt burdened after the FTTI Session\n\nSmall conversations at the dinner table and evening prayers in the room are often what the young people remember most.\n\n🔒 Shepherding notes in the app are private — please don't copy them to any group. If someone needs follow-up, tell the Coordinator directly.\n\nGod bless! 🙌"
 },
 {
  "id": "a-pemuda",
  "layer": "pendamping",
  "group": "pendamping",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Pendamping Pemuda",
   "Youth Companions"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Pendamping Pemuda SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk hati yang menggembalakan para pemuda selama SPPN 2026:\n🍽️ Duduk bersama mereka di setiap waktu makan dan bersekutu dengan hangat\n📖 Membagikan kenikmatan Berita 2 & 3 di meja makan siang\n🎯 Peka terhadap pemuda yang masih muda dan saudara/i semester akhir\n💛 Mendampingi yang terbeban setelah Sesi FTTI dan menolong mereka mengisi Kartu Minat\n\nPerhatian yang tulus dan percakapan sederhana sering menjadi pintu bagi pemuda untuk membuka hati kepada Tuhan.\n\n🔒 Catatan pendampingan bersifat privat — tindak lanjut disampaikan langsung ke Koordinator, bukan di grup.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Youth Companions!*\n\nThank you for your shepherding heart toward the young people during SPPN 2026:\n🍽️ Sitting with them at every meal and enjoying warm fellowship\n📖 Sharing the enjoyment of Messages 2 & 3 at the lunch table\n🎯 Being sensitive to the younger ones and final-semester students\n💛 Caring for those who felt burdened after the FTTI Session and helping them fill in the Interest Card\n\nSincere care and simple conversations are often the door for young people to open their hearts to the Lord.\n\n🔒 Shepherding notes are private — please share follow-ups directly with the Coordinator, not in groups.\n\nGod bless! 🙌"
 },
 {
  "id": "a-doa",
  "layer": "pendamping",
  "group": "doa",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Doa",
   "Prayer Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Doa SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesetiaan membawa SPPN 2026 ke hadapan Tuhan setiap hari, dari 22 hingga 26 Desember, dengan beban doa:\n🕊️ agar seluruh acara *dipimpin oleh Roh*,\n🛡️ agar *Iblis tidak mendapat tumpuan*,\n🛠️ untuk *pelaksanaan teknis dan non-teknis*,\n💪 untuk *kesehatan seluruh peserta*.\n\nKelancaran, keselamatan perjalanan, dan setiap pemuda yang tersentuh hari-hari ini adalah jawaban atas doa-doa yang sering tidak terlihat.\n\nMari terus mendoakan para pemuda, terutama yang terbeban untuk Pelatihan Sepenuh Waktu.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Prayer Team!*\n\nThank you for faithfully bringing SPPN 2026 before the Lord every day from 22 to 26 December, with the prayer burden:\n🕊️ that everything would be *led by the Spirit*,\n🛡️ that *the devil would have no foothold*,\n🛠️ for the *technical and non-technical arrangements*,\n💪 for the *health of every participant*.\n\nThe smooth running, the safe travels and every young person who was touched these days are answers to prayers that often go unseen.\n\nLet's keep praying for the young people, especially those burdened for the Full-Time Training.\n\nGod bless! 🙌"
 },
 {
  "id": "s-bandung",
  "layer": "pendukung",
  "group": "tuanrumah",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Panitia SPPN Bandung",
   "SPPN Bandung Committee"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Salam kasih dalam Tuhan, Saudara/i panitia SPPN Bandung 🙏\n\nAtas nama Tim Pelayanan FTTI SPPN 2026, kami mengucapkan terima kasih yang sebesar-besarnya atas kesediaan menjadi tuan rumah di Hall 1 Bandung (Jl. Katapang No. 11) pada 24–26 Desember 2026.\n\nKami sungguh merasakan kasih dan kerja keras Saudara/i melalui:\n• Penyediaan Balai Sidang, kamar, dan ruang makan yang tertata baik\n• Hidangan yang disiapkan dengan penuh perhatian setiap hari\n• Pelayanan Tata Harian dan ketertiban selama acara\n• Ruang dan waktu bagi Sesi FTTI serta booth FTT Corner\n• Koordinasi yang terbuka dan sabar sejak masa persiapan\n\nKiranya Tuhan membalas setiap persembahan waktu, tenaga, dan hati yang telah dicurahkan, dan terus memberkati gereja di Bandung.\n\nDengan kasih dan hormat,\n[nama Anda]\nKoordinator / Tim Pelayanan FTTI SPPN 2026",
  "enText": "Dear brothers and sisters of the SPPN Bandung committee 🙏\n\nOn behalf of the SPPN 2026 FTTI Serving Team, we would like to express our heartfelt thanks for hosting us at Hall 1 Bandung (Jl. Katapang No. 11) from 24 to 26 December 2026.\n\nWe truly felt your love and hard work through:\n• The well-prepared meeting hall, rooms and dining room\n• The meals lovingly prepared for us each day\n• The daily housekeeping service and order throughout the event\n• The time and space given to the FTTI Session and the FTT Corner booth\n• Your open and patient coordination from the very beginning of the preparation\n\nMay the Lord repay every offering of time, strength and heart, and continue to bless the church in Bandung.\n\nWith love and gratitude,\n[your name]\nCoordinator / SPPN 2026 FTTI Serving Team"
 },
 {
  "id": "s-gabungan",
  "layer": "pendukung",
  "group": "tuanrumah",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Gabungan seluruh tim pendukung",
   "All support teams (combined)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "note": [
   "Hapus baris tim yang tidak ada di lokasi sebelum dikirim.",
   "Delete the lines of any team that was not on site before sending."
  ],
  "idText": "*🙏 Terima kasih untuk seluruh Tim Pendukung SPPN 2026*\n\nSaudara/i terkasih di Hall 1 Bandung,\n\nAtas nama Tim Pelayanan FTTI dan seluruh rombongan SPPN 2026, kami mengucapkan terima kasih yang tulus kepada setiap tim yang melayani di balik layar selama 24–26 Desember:\n\n📝 *Daftar Ulang* — menyambut peserta, membagikan Name Tag, dan mengarahkan ke kamar\n🗝️ *Tata Harian* — menjaga meja Tata Harian, kunci kamar, dan ketertiban harian\n🍽️ *Konsumsi* — menyiapkan 6 kali makan dan 4 kali snack dengan penuh kasih\n🧹 *Kebersihan* — menjaga Balai Sidang, ruang makan, dan kamar tetap bersih dan nyaman\n🛡️ *Keamanan* — berjaga agar setiap peserta aman dari pagi hingga malam\n🚗 *Parkir* — mengatur kedatangan dan kepulangan bus serta kendaraan dengan tertib\n🩺 *Kesehatan* — siap siaga dengan obat-obatan dan pertolongan pertama bagi setiap peserta\n🎨 *Dekorasi* — menata Balai Sidang dan area acara dengan teliti dan penuh kasih\n🎛️ *Multimedia* — menayangkan slide dan video serta menjaga sound di setiap sesi\n🎚️ *Sound System* — menjaga suara tetap jernih bagi berita, kidung, dan kesaksian\n🙏 *Doa* — setia mendoakan acara setiap hari, dari persiapan hingga kepulangan\n🎤 *Acara* — menyusun dan menjalankan seluruh rangkaian sesi dengan tertib\n\nPelayanan Saudara/i jarang terlihat, tetapi justru membuat setiap peserta dapat menikmati berita dan persekutuan dengan tenang.\n\nKiranya Tuhan membalas setiap persembahan waktu, tenaga, dan hati, serta terus memberkati gereja di Bandung.\n\nDengan kasih dan hormat,\n[nama Anda]\nKoordinator / Tim Pelayanan FTTI SPPN 2026",
  "enText": "*🙏 Thank you to all SPPN 2026 Support Teams*\n\nDear brothers and sisters at Hall 1 Bandung,\n\nOn behalf of the FTTI Serving Team and everyone at SPPN 2026, we sincerely thank every team that served behind the scenes from 24 to 26 December:\n\n📝 *Registration* — welcoming everyone, handing out Name Tags and guiding them to their rooms\n🗝️ *Daily Housekeeping* — staffing the desk, keeping the room keys and daily order\n🍽️ *Catering* — lovingly preparing 6 meals and 4 snack times\n🧹 *Cleaning* — keeping the meeting hall, dining room and rooms clean and comfortable\n🛡️ *Security* — keeping everyone safe from morning to night\n🚗 *Parking* — directing the buses and vehicles in good order\n🩺 *Health* — on standby with medicine and first aid for everyone\n🎨 *Decoration* — preparing the meeting hall and venue with care and love\n🎛️ *Multimedia* — running the slides, video and sound in every session\n🎚️ *Sound System* — keeping the sound clear for the messages, hymns and testimonies\n🙏 *Prayer* — faithfully praying for the event every day, from preparation to the trip home\n🎤 *Programme* — planning and running every session in good order\n\nYour service was rarely seen, yet it allowed everyone to enjoy the messages and fellowship in peace.\n\nMay the Lord repay every offering of time, strength and heart, and continue to bless the church in Bandung.\n\nWith love and gratitude,\n[your name]\nCoordinator / SPPN 2026 FTTI Serving Team"
 },
 {
  "id": "s-daftarulang",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Daftar Ulang",
   "Registration Desk Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Daftar Ulang SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di meja daftar ulang pada Kamis, 24 Desember — menyambut peserta yang baru tiba, mencatat kehadiran, membagikan Name Tag, dan mengarahkan mereka ke kamar.\n\nSambutan pertama yang ramah dan tertib membuat peserta merasa diterima sejak langkah pertama di Hall 1 Bandung.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Registration Team!*\n\nThank you for serving at the registration desk on Thursday, 24 December — welcoming everyone as they arrived, recording attendance, handing out Name Tags, and guiding them to their rooms.\n\nA warm and orderly first welcome made everyone feel received from their very first step at Hall 1 Bandung.\n\nGod bless! 🙌"
 },
 {
  "id": "s-tataharian",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Tata Harian",
   "Daily Housekeeping Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Tata Harian SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan yang setia sepanjang 24–26 Desember di Hall 1 Bandung — menjaga meja Tata Harian, menyimpan kunci kamar setiap pagi, dan memastikan kamar, ruang makan, serta Balai Sidang tetap tertib dan nyaman.\n\nPelayanan seperti ini jarang terlihat, tetapi justru membuat setiap peserta dapat menikmati berita dengan tenang.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Daily Housekeeping Team!*\n\nThank you for your faithful service from 24 to 26 December at Hall 1 Bandung — staffing the housekeeping desk, keeping the room keys each morning, and making sure the rooms, dining room and meeting hall stayed orderly and comfortable.\n\nThis kind of service is rarely seen, yet it is what allowed everyone to enjoy the messages in peace.\n\nMay the Lord repay all your labour. God bless! 🙌"
 },
 {
  "id": "s-konsumsi",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Konsumsi",
   "Catering Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Konsumsi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk setiap hidangan yang disiapkan dengan penuh kasih selama 24–26 Desember di Hall 1 Bandung — 6 kali makan dan 4 kali snack, dari makan malam pertama hingga makan siang terakhir.\n\nDi balik setiap piring ada waktu, tenaga, dan perhatian yang besar. Makanan yang hangat dan tersaji tepat waktu membuat peserta dapat bersekutu dengan sukacita di ruang makan lantai 2.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i dan memberkati dengan limpah. Tuhan memberkati! 🍽️🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Catering Team!*\n\nThank you for every meal lovingly prepared from 24 to 26 December at Hall 1 Bandung — 6 meals and 4 snack times, from the first dinner to the last lunch.\n\nBehind every plate was a great deal of time, strength and care. Warm food served on time let everyone enjoy fellowship together in the 2nd-floor dining room.\n\nMay the Lord repay all your labour and bless you richly. God bless! 🍽️🙌"
 },
 {
  "id": "s-kebersihan",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Kebersihan",
   "Cleaning Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Kebersihan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan yang setia menjaga Balai Sidang, ruang makan, kamar, dan seluruh area Hall 1 Bandung tetap bersih dan nyaman selama 24–26 Desember — sering kali bekerja saat yang lain sedang beristirahat.\n\nTempat yang bersih membuat setiap peserta dapat menikmati berita dan persekutuan dengan tenang.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Cleaning Team!*\n\nThank you for faithfully keeping the meeting hall, dining room, rooms and every area of Hall 1 Bandung clean and comfortable from 24 to 26 December — often working while others were resting.\n\nA clean place allowed everyone to enjoy the messages and fellowship in peace.\n\nMay the Lord repay all your labour. God bless! 🙌"
 },
 {
  "id": "s-keamanan",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Keamanan",
   "Security Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Keamanan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesetiaan berjaga selama 24–26 Desember di Hall 1 Bandung — mengatur kedatangan dan kepulangan bus, menjaga pintu dan area acara, serta memastikan setiap peserta aman dari pagi hingga malam.\n\nKarena Saudara/i berjaga, kami semua dapat menikmati berita dan persekutuan dengan tenang.\n\nKiranya Tuhan sendiri menjaga dan memberkati Saudara/i. Tuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Security Team!*\n\nThank you for faithfully keeping watch from 24 to 26 December at Hall 1 Bandung — managing the bus arrivals and departures, guarding the doors and event areas, and keeping everyone safe from morning to night.\n\nBecause you kept watch, all of us could enjoy the messages and fellowship in peace.\n\nMay the Lord Himself keep and bless you. God bless! 🙌"
 },
 {
  "id": "s-parkir",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Parkir",
   "Parking Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Parkir SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di area parkir Hall 1 Bandung selama 24–26 Desember — mengatur kedatangan dan kepulangan bus rombongan serta kendaraan peserta, dan menjaga area tetap tertib dan aman, sering kali di bawah terik matahari atau hujan.\n\nKarena kesabaran Saudara/i, setiap peserta dapat datang dan pulang dengan lancar.\n\nTuhan memberkati! 🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Parking Team!*\n\nThank you for serving in the Hall 1 Bandung parking area from 24 to 26 December — directing the group buses and participants' vehicles as they arrived and left, and keeping the area orderly and safe, often under the hot sun or rain.\n\nThanks to your patience, everyone could arrive and leave smoothly.\n\nGod bless! 🙌"
 },
 {
  "id": "s-kesehatan",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Kesehatan",
   "Health Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Kesehatan SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk kesiapsiagaan selama 24–26 Desember di Hall 1 Bandung — menyiapkan obat-obatan dan pertolongan pertama, serta siap sedia menolong setiap peserta yang kurang sehat, siang maupun malam.\n\nKehadiran Saudara/i memberi rasa tenang bagi peserta, panitia, dan orang tua di rumah.\n\nKiranya Tuhan sendiri menjaga kesehatan Saudara/i dan membalas setiap jerih lelah. Tuhan memberkati! 🩺🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Health Team!*\n\nThank you for being on standby from 24 to 26 December at Hall 1 Bandung — preparing medicine and first aid, and being ready to help anyone who felt unwell, day or night.\n\nYour presence gave peace of mind to the participants, the committee and the parents at home.\n\nMay the Lord Himself keep you in good health and repay all your labour. God bless! 🩺🙌"
 },
 {
  "id": "s-dekorasi",
  "layer": "pendukung",
  "group": "lokasi",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Dekorasi",
   "Decoration Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Dekorasi SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk tangan-tangan yang menata Balai Sidang dan area Hall 1 Bandung untuk SPPN 2026 \"Saksi-Saksi Kristus yang Setia\". Mulai dari persiapan hingga membereskan kembali di hari terakhir, setiap detail dikerjakan dengan teliti dan penuh kasih.\n\nSuasana yang tertata rapi menolong setiap peserta datang dengan hati yang terbuka untuk menikmati berita.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🎨🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Decoration Team!*\n\nThank you for the hands that prepared the meeting hall and the Hall 1 Bandung venue for SPPN 2026 \"Faithful Witnesses of Christ\" — from setting up to clearing everything on the last day, every detail was done with care and love.\n\nA well-prepared setting helped everyone come with an open heart to enjoy the messages.\n\nMay the Lord repay all your labour. God bless! 🎨🙌"
 },
 {
  "id": "s-multimedia",
  "layer": "pendukung",
  "group": "teknis",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Multimedia (termasuk sound)",
   "Multimedia Team (incl. sound)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "note": [
   "Pakai versi ini bila tidak ada Tim Sound terpisah.",
   "Use this one if there is no separate Sound team."
  ],
  "idText": "*🙏 Terima kasih, Tim Multimedia SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di balik layar proyektor dan sound selama 24–26 Desember di Hall 1 Bandung — menayangkan slide kidung dan berita tepat waktu di setiap sesi, memutar Video Profil di Sesi FTTI, serta menjaga suara tetap jernih dari Sesi 1 hingga Sesi 5.\n\nKarena kesigapan Saudara/i, seluruh peserta dapat menyanyi bersama dan mengikuti berita dengan jelas.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🎛️🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Multimedia Team!*\n\nThank you for serving behind the projector and sound desk from 24 to 26 December at Hall 1 Bandung — showing the hymn and message slides on time in every session, playing the Profile Video at the FTTI Session, and keeping the sound clear from Session 1 to Session 5.\n\nThanks to your readiness, everyone could sing together and follow the messages clearly.\n\nMay the Lord repay all your labour. God bless! 🎛️🙌"
 },
 {
  "id": "s-multimedia-ns",
  "layer": "pendukung",
  "group": "teknis",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Multimedia (tanpa sound)",
   "Multimedia Team (without sound)"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "note": [
   "Pakai bersama pesan Tim Sound System.",
   "Use together with the Sound System message."
  ],
  "idText": "*🙏 Terima kasih, Tim Multimedia SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di balik layar proyektor selama 24–26 Desember di Hall 1 Bandung — menayangkan slide kidung dan berita tepat waktu di setiap sesi dan memutar Video Profil di Sesi FTTI.\n\nKarena kesigapan Saudara/i, seluruh peserta dapat menyanyi bersama dan mengikuti berita dengan jelas di layar.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🎛️🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Multimedia Team!*\n\nThank you for serving behind the projector from 24 to 26 December at Hall 1 Bandung — showing the hymn and message slides on time in every session and playing the Profile Video at the FTTI Session.\n\nThanks to your readiness, everyone could sing together and follow the messages clearly.\n\nMay the Lord repay all your labour. God bless! 🎛️🙌"
 },
 {
  "id": "s-sound",
  "layer": "pendukung",
  "group": "teknis",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Tim Sound System",
   "Sound System Team"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih, Tim Sound System SPPN 2026!*\n\nSaudara/i terkasih,\n\nTerima kasih untuk pelayanan di meja sound selama 24–26 Desember di Hall 1 Bandung — memasang dan mengecek peralatan, menyiapkan mic bagi setiap pembicara, choir, dan kesaksian, serta menjaga suara tetap jernih dari Sesi 1 hingga Sesi 5 dan Sesi FTTI.\n\nKarena ketelitian Saudara/i, setiap kata berita dan setiap kidung dapat terdengar dengan jelas oleh seluruh peserta.\n\nKiranya Tuhan membalas setiap jerih lelah Saudara/i. Tuhan memberkati! 🎚️🙌",
  "enText": "*🙏 Thank you, SPPN 2026 Sound System Team!*\n\nThank you for serving at the sound desk from 24 to 26 December at Hall 1 Bandung — setting up and checking the equipment, preparing the mics for every speaker, the choir and the testimonies, and keeping the sound clear from Session 1 to Session 5 and the FTTI Session.\n\nThanks to your care, every word of the messages and every hymn could be heard clearly by everyone.\n\nMay the Lord repay all your labour. God bless! 🎚️🙌"
 },
 {
  "id": "e-sopir",
  "layer": "eksternal",
  "group": "transport",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Sopir bus (dari PIC Bus)",
   "Bus driver (from the Bus PIC)"
  ],
  "when": [
   "26 Des setelah tiba",
   "26 Dec after arrival"
  ],
  "idText": "Selamat siang, Pak [Nama] 🙏\n\nKami dari rombongan SPPN 2026 mengucapkan terima kasih banyak atas kesediaan Bapak mengantar kami pergi-pulang Jakarta–Bandung pada 24 dan 26 Desember.\n\nTerima kasih untuk perjalanan yang aman, kesabaran menunggu penumpang, dan keramahan selama di jalan. Semua peserta tiba dengan selamat.\n\nSemoga Bapak dan keluarga selalu sehat dan diberkati. Sampai jumpa di perjalanan berikutnya!\n\nHormat kami,\n[nama PIC] – PIC [Bus A]\nRombongan SPPN 2026"
 },
 {
  "id": "e-po",
  "layer": "eksternal",
  "group": "transport",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Perusahaan bus (PO)",
   "Bus company"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Kepada Yth. Pengelola [nama PO Bus],\n\nKami dari panitia rombongan SPPN 2026 mengucapkan terima kasih atas layanan bus untuk perjalanan Jakarta–Bandung (24 Desember) dan Bandung–Jakarta (26 Desember) 2026.\n\nPerjalanan berjalan lancar dan aman berkat para sopir yang sabar, ramah, dan berhati-hati. Mohon sampaikan apresiasi kami kepada seluruh kru yang bertugas.\n\nKami berharap dapat bekerja sama kembali di kesempatan berikutnya.\n\nHormat kami,\n[nama Anda]\nPanitia Rombongan SPPN 2026"
 },
 {
  "id": "e-satpam",
  "layer": "eksternal",
  "group": "gedung",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Satpam / keamanan gedung",
   "Venue security"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Kepada Bapak-bapak petugas keamanan Hall 1 Bandung,\n\nKami dari rombongan SPPN 2026 mengucapkan terima kasih atas penjagaan dan bantuan Bapak selama acara pada 24–26 Desember 2026, termasuk saat kedatangan dan kepulangan bus rombongan. Berkat kesigapan Bapak, kegiatan kami berjalan aman dan lancar.\n\nSemoga Bapak selalu sehat dan diberkati.\n\nHormat kami,\n[nama Anda]\nPanitia Rombongan SPPN 2026"
 },
 {
  "id": "e-parkir",
  "layer": "eksternal",
  "group": "gedung",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Juru parkir gedung",
   "Venue parking attendants"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Kepada Bapak-bapak petugas parkir Hall 1 Bandung,\n\nKami dari rombongan SPPN 2026 mengucapkan terima kasih atas bantuan Bapak mengatur kendaraan dan bus rombongan selama acara pada 24–26 Desember 2026. Berkat bantuan Bapak, kedatangan dan kepulangan peserta berjalan tertib dan lancar.\n\nSemoga Bapak selalu sehat dan diberkati.\n\nHormat kami,\n[nama Anda]\nPanitia Rombongan SPPN 2026"
 },
 {
  "id": "e-kebersihan",
  "layer": "eksternal",
  "group": "gedung",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Petugas kebersihan gedung",
   "Venue cleaning staff"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Kepada Bapak/Ibu petugas kebersihan Hall 1 Bandung,\n\nKami dari rombongan SPPN 2026 mengucapkan terima kasih atas kerja keras Bapak/Ibu menjaga kebersihan seluruh area selama acara pada 24–26 Desember 2026. Tempat yang bersih dan nyaman sangat membantu kelancaran kegiatan kami.\n\nSemoga Bapak/Ibu selalu sehat dan diberkati.\n\nHormat kami,\n[nama Anda]\nPanitia Rombongan SPPN 2026"
 },
 {
  "id": "e-ortu",
  "layer": "eksternal",
  "group": "keluarga",
  "kind": "terima",
  "aud": "pribadi",
  "title": [
   "Orang tua / wali peserta",
   "Parents / guardians"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "Selamat [pagi/siang/sore], Bapak/Ibu [Nama] 🙏\n\nKami dari panitia rombongan SPPN 2026 mengucapkan terima kasih karena Bapak/Ibu telah mengizinkan dan mendukung [nama anak] mengikuti SPPN di Hall 1 Bandung pada 24–26 Desember 2026.\n\nPuji Tuhan, seluruh rangkaian acara telah selesai dengan baik. Terima kasih untuk doa, dukungan, dan kepercayaan Bapak/Ibu kepada kami.\n\nKiranya Tuhan memberkati Bapak/Ibu sekeluarga.\n\nHormat kami,\n[nama Anda]\nPanitia Rombongan SPPN 2026",
  "enText": "Good [morning/afternoon/evening], Mr/Mrs [Name] 🙏\n\nOn behalf of the SPPN 2026 group committee, thank you for allowing and supporting [child's name] to join SPPN at Hall 1 Bandung from 24 to 26 December 2026.\n\nPraise the Lord, the whole programme has finished well. Thank you for your prayers, support and the trust you placed in us.\n\nMay the Lord bless you and your family.\n\nKind regards,\n[your name]\nSPPN 2026 Group Committee"
 },
 {
  "id": "e-pendukung",
  "layer": "eksternal",
  "group": "keluarga",
  "kind": "terima",
  "aud": "grup",
  "title": [
   "Pendukung doa & persembahan",
   "Prayer & offering supporters"
  ],
  "when": [
   "Setelah acara (26 Des malam / 27 Des)",
   "After the event (26 Dec evening / 27 Dec)"
  ],
  "idText": "*🙏 Terima kasih untuk setiap doa dan persembahan bagi SPPN 2026*\n\nSaudara/i terkasih,\n\nSPPN 2026 \"Saksi-Saksi Kristus yang Setia\" di Hall 1 Bandung (24–26 Desember) telah selesai dengan baik. Terima kasih untuk setiap Saudara/i yang menopang lewat doa, persembahan, dan dukungan, meskipun tidak hadir di lokasi.\n\nKami percaya pertolongan Tuhan selama acara tidak lepas dari doa-doa Saudara/i. Mari terus mendoakan para pemuda supaya berita yang mereka terima berbuah, dan supaya Tuhan memperoleh lebih banyak pemuda bagi Pelatihan Sepenuh Waktu.\n\nTuhan memberkati! 🙌\n[nama Anda]\nPanitia Rombongan SPPN 2026",
  "enText": "*🙏 Thank you for every prayer and offering for SPPN 2026*\n\nDear brothers and sisters,\n\nSPPN 2026 \"Faithful Witnesses of Christ\" at Hall 1 Bandung (24–26 December) has finished well. Thank you to everyone who supported it through prayer, offerings and encouragement, even without being there in person.\n\nWe believe the Lord's help throughout the event was bound up with your prayers. Let us keep praying for the young people, that the messages they received will bear fruit, and that the Lord will gain more young people for the Full-Time Training.\n\nGod bless! 🙌\n[your name]\nSPPN 2026 Group Committee"
 }
];

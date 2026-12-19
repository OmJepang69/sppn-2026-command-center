# SPPN 2026 Command Center — Panduan Deploy (Vercel + Firebase)

## Arsitektur singkat

- **Frontend**: React 18 + Vite + Tailwind (folder `src/`), dipecah per modul agar tiap file kecil.
- **Backend**: Vercel Functions di `api/` (`config`, `login`, `session`, `pins`, `write`). Folder `api/_lib` bukan endpoint.
- **Data**: Firebase Realtime Database.
  - `sppn_v3/<ROOM>/state` → data tim, **boleh dibaca publik** (streaming live via SSE).
  - `sppn_v3_secure/<ROOM>` → hash PIN (scrypt), versi sesi, rate-limit login. **Tidak bisa dibaca klien.**
  - Semua penulisan hanya lewat `/api/write` memakai kredensial server + cek hak akses per peran.
- Data pribadi (checklist packing pribadi, doa, catatan) hanya disimpan di perangkat (localStorage).

## 1. Environment Variables di Vercel (Settings → Environment Variables)

| Nama | Wajib | Isi |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | salah satu | JSON service account (Firebase Console → Project settings → Service accounts → Generate new private key). Boleh JSON mentah atau base64. **Disarankan.** |
| `FIREBASE_DB_SECRET` | salah satu | Alternatif lama: Database secret (Project settings → Service accounts → Database secrets). |
| `SPPN_ADMIN_PIN` | ya | PIN awal Koordinator (4–32 huruf/angka; sarankan ≥ 6 karakter). Hanya dipakai saat inisialisasi pertama. |
| `FIREBASE_DB_URL` | tidak | Default: `https://church-need-3d4d1-default-rtdb.asia-southeast1.firebasedatabase.app` |
| `SPPN_ROOM` | tidak | Default `SPPN2026`. |
| `SPPN_SESSION_SECRET` | tidak | ≥ 16 karakter acak. Jika kosong, diturunkan dari kredensial server. |
| `SPPN_ROLE_PINS` | tidak | JSON PIN awal peran lain, mis. `{"musik":"482193","gt":"771204"}`. Peran tanpa PIN awal = **terkunci** sampai Koordinator mengaturnya di Admin Studio › PIN & Akses. Peserta default terbuka. |

Setelah env diisi, **Redeploy**. Jika env belum lengkap, aplikasi otomatis berjalan dalam **Mode Lokal** (hanya di perangkat itu, tanpa sinkron) dan Admin Studio › Cloud & Keamanan menampilkan alasannya.

## 2. Rules Firebase (Realtime Database → Rules)

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "sppn_v3": {
      "$room": {
        "state": { ".read": true }
      }
    }
  }
}
```

Server menulis memakai kredensial admin sehingga tidak terpengaruh rules ini.

## 3. Wajib: bersihkan data lama

Versi lama menyimpan **PIN dalam teks biasa** di node publik (`sppn_rooms/...`). Siapa pun yang pernah membuka URL database bisa membacanya.

1. Hapus node `sppn_rooms` di Firebase Console (setelah memastikan tidak dibutuhkan lagi; data bisa diekspor dulu).
2. Gunakan PIN **baru** — jangan pakai ulang `2026`, `1111`, `2222`, dst.

## 4. Mode Lokal (tanpa server)

`npm run dev` / `npm run preview` tidak menjalankan `/api`, sehingga aplikasi masuk Mode Lokal dengan PIN bawaan
(Koordinator `2026`, Musik `1111`, GT `2222`, Corner `3333`, Kamera `4444`, Kesaksian `5555`, Peserta terbuka).
PIN lokal disimpan sebagai hash di perangkat dan bisa diganti di Admin Studio. Untuk menguji API secara lokal gunakan `vercel dev`.

## 5. Perintah

```bash
npm install
npm run build
```

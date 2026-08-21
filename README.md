# BOSP PDF Mapper

Aplikasi web lokal untuk meng-upload PDF **Kertas Kerja BOSP** (BKU & BHP), memetakan isinya ke kolom template Excel, dan menghitung ulang seluruh sheet turunan — meniru formula template asli.

- Bahasa UI: Indonesia
- Alamat: `http://localhost:3000`

## Persyaratan

- **Node.js** (versi yang mendukung `pdfjs-dist@4`, disarankan Node 18+)
- Tidak perlu database / koneksi internet saat dijalankan

## Cara Menjalankan

```bat
:: dari folder project (D:\tes)
npm install        :: hanya sekali (atau saat node_modules hilang)
npm start          :: atau klik start.bat
```

Lalu buka `http://localhost:3000` di browser.

`start.bat` sudah menangani cek node_modules secara otomatis (install ulang jika belum ada), jadi di mesin baru cukup klik `start.bat`.

Server berhenti dengan `Ctrl+C` di jendela terminal. Jika port 3000 sudah terpakai (server lama), matikan proses node lama terlebih dahulu atau set `PORT` lain:

```bat
set PORT=3001 && npm start
```

## Cara Pakai

1. Buka aplikasi → tab **BKU** atau **BHP**.
2. **Upload PDF** Kertas Kerja BOSP → parser mengekstrak baris, tanggal, kode rekening, dan saldo otomatis.
3. Tab dokumen yang tersedia:
   - **BKU** / **BHP** — data hasil mapping, bisa diedit manual
   - **PAJAK** — sheet pajak dari template
   - **REKAP TRIWULAN** — dihitung ulang dari BKU
   - **RO** — rekap per kode rekening (SUMIFS dari BKU)
   - **REKAP BELANJA** — dihitung ulang dari BKU
   - **BA REKON** — berita acara rekon (rendered sebagai dokumen)
   - **LAM BA REKON** — lampiran rekon (dokumen)
   - **SPTJM** — surat pernyataan tanggung jawab mutlak (dokumen)
   - **Pengaturan** — edit DAFTAR SEKOLAH & KODE REKENING (tersimpan permanen)
4. Ekspor: **Excel** (BKU/BHP terisi), **PDF** (render rapi), atau **Template Lengkap** (semua sheet + formula).

> Semua sheet turunan dihitung ulang setiap kali PDF di-upload — bukan nilai cache template lama.

## Login dengan Google (opsional)

Aplikasi punya dua cara masuk: **Username & Password** (dari kolom AKUN SEKOLAH di DAFTAR SEKOLAH) dan **Login dengan Google** (OAuth 2.0) — yang dipakai sebagai jalur **pendaftaran akun sekolah**.

**Alur pendaftaran via Google:**
1. User klik **Login dengan Google** → pilih akun Google.
2. Jika email Google **sudah terdaftar** sebagai AKUN SEKOLAH → langsung masuk ke aplikasi.
3. Jika **belum terdaftar** → muncul halaman **Verifikasi Daftar Sekolah** (satu halaman, tanpa scroll, susunan card mengikuti referensi):
   - **Kiri**: card **Identitas Sekolah** (NPSN → **Cek Data**) → kotak hasil NPSN → card **Data Sekolah** (terisi otomatis dari tab **DAFTAR SEKOLAH**).
   - **Tengah**: card **Kepala Sekolah** & card **Bendahara Sekolah** (nama + NIP, **bisa diedit** untuk pergantian/pensiun).
   - **Kanan**: panel biru dekoratif dengan **logo** (`sample/ref/LOGO.png`, disajikan via `/ref-assets`) → card **Akun Pendaftaran** (email terisi otomatis dari Google pada mode Google + **password acak**, keduanya **bisa diedit**). Badge email tampil di kanan atas header saat mode Google.
   - Footer: tombol **Batal** + **Simpan & Verifikasi** → akun dibuat; perubahan kepala/bendahara **tersimpan otomatis** ke kolom L/M/N/O di tab **DAFTAR SEKOLAH**.
4. Sekolah terverifikasi → email Google **otomatis tersimpan** di kolom **AKUN SEKOLAH (kolom P)** pada tab **DAFTAR SEKOLAH** (password acak dibuat otomatis di kolom Q, role USER di kolom R), lalu langsung masuk.
5. Jika sekolah sudah punya akun dengan email lain → ditolak dengan pesan berisi email akun yang terdaftar (hubungi admin jika perlu ganti).

> Catatan: sesi pendaftaran Google berlaku **10 menit** (cookie `bosp_google_pending`). Jika kedaluwarsa, ulangi dari tombol "Login dengan Google".
> Catatan: DAFTAR SEKOLAH tidak memiliki kolom Kabupaten/Kota & Provinsi → kedua field di card verifikasi menampilkan "-".

### Setup di Google Cloud Console (sekali saja)

1. Buka [Google Cloud Console](https://console.cloud.google.com) → buat project baru (atau pilih project yang ada).
2. **APIs & Services → OAuth consent screen** → pilih **External** → isi *App name* dan *Support email* → Save. (Jika status *Testing*, tambahkan email Anda ke **Test users** supaya bisa login.)
3. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application**.
4. Isi:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/auth/google/callback`
5. Klik Create → salin **Client ID** dan **Client Secret**.

### Aktifkan di aplikasi

1. Salin `D:\tes\.env.example` menjadi `D:\tes\.env` (jika belum ada) lalu isi:

   ```env
   GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxx
   BASE_URL=http://localhost:3000
   ```

2. Restart server (`Ctrl+C` lalu `npm start`).
3. Halaman login kini menampilkan tombol **Login dengan Google** yang aktif.

> Jika `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` kosong, tombol tetap tampil tapi menampilkan peringatan saat diklik — login username/password tidak terpengaruh.

## Arsitektur

```
D:\tes
├─ server.js            Entry point Express (port 3000) + API
├─ lib/
│  ├─ parser.js         Ekstraksi & mapping teks dari PDF (pdfjs-dist)
│  ├─ engine.js         Mesin komputasi formula: BKU → sheet turunan
│  ├─ xlsx-ops.js       Baca/tulis template .xlsx level XML (JSZip)
│  └─ exporter.js       Ekspor Excel (exceljs) & PDF (pdfmake)
├─ public/              Frontend statis (index.html, app.js, style.css)
├─ scripts/             Skrip pendukung & test (e2e-test.js, dll)
├─ template/
│  ├─ Template Kertas Kerja BOSP.xlsx   Template master (sumber)
│  └─ current.xlsx      Salinan kerja — berisi edit DAFTAR SEKOLAH/KODE REKENING
└─ sample/              Contoh PDF uji (SAMPEL BKU SIDA.pdf) & referensi UI (ref/)
```

### Alur data

```
PDF (BKU/BHP)
   │  lib/parser.js
   ▼
payload { meta, bku[], bhp[] }  ── disimpan di memori server (lastPayload)
   │  lib/engine.js  (meniru formula template)
   ▼
RO → REKAP TRIWULAN → REKAP BELANJA → BA REKON → LAM BA REKON → SPTJM
   │
   ▼
lib/xlsx-ops.js (viewSheet + applyOverrides) → tampil di browser / ekspor
```

- **Sumber kebenaran**: baris terakhir BKU (saldo akhir). Identitas: `sisa = saldoAwal + salur − belanja`.
- Nama sekolah, NPSN, tahun, triwulan, semester, jenjang (SD/SMP) diambil **dinamis dari PDF**, bukan hardcode.
- Edit admin disimpan di `template/current.xlsx` (persisten antar restart).

### API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/upload` | Upload PDF → parse → payload BKU/BHP |
| GET | `/api/sheets` | Daftar sheet template |
| GET | `/api/sheet/:name` | Isi sheet (`?max=`, `?npsn=`, `?q=`) — sheet turunan memakai hasil engine |
| POST | `/api/sheet/:name/save` | Simpan edit (hanya DAFTAR SEKOLAH & KODE REKENING) |
| GET | `/api/settings` | Kode saldo, kode penerimaan, daftar kode rekening |
| POST | `/api/export-excel` | Ekspor Excel BKU/BHP |
| POST | `/api/export-pdf` | Ekspor PDF render |
| POST | `/api/export-full` | Unduh template lengkap (semua sheet + formula) |

## Dependencies

Tercantum di `package.json`:

- `express` — server HTTP
- `multer` — upload file
- `pdfjs-dist` — ekstraksi teks PDF
- `exceljs` — ekspor Excel
- `pdfmake` — ekspor PDF
- `passport` + `passport-google-oauth20` — login dengan Google (opsional, aktif jika diisi di `.env`)
- `dotenv` — baca konfigurasi `.env`

Catatan: `jszip` dipakai langsung oleh `lib/xlsx-ops.js` dan sudah dideklarasikan eksplisit di `package.json` (15/8/2026) supaya tidak bergantung pada dependency transitif.

## Supabase pilot (Fase 1)

Koneksi read-only backend ke Supabase tersedia melalui `lib/supabase.js`. Endpoint status internal:

```text
GET /api/supabase/status
```

Endpoint wajib login dan hanya mengembalikan status koneksi, host, sumber data, serta jumlah sekolah pilot; secret tidak pernah dikirim ke frontend. Pada Fase 1, Excel tetap menjadi jalur utama dan adapter Supabase belum menggantikan login/upload/transaksi lama.

Validasi lokal tanpa mengubah PowerShell Execution Policy:

```bat
node scripts/verify-supabase.js
```

Hasil pilot terakhir: koneksi berhasil dan `schoolCount=43`.

## Keamanan akun

- Password akun sekolah disimpan sebagai hash `scrypt` di `template/current.xlsx`, bukan plaintext.
- Migrasi akun lama dilakukan dengan backup otomatis sebelum perubahan:

```bat
npm run migrate-passwords
npm run migrate-passwords -- --apply
```

- Login pertama setelah migrasi tetap memakai password lama; server juga memiliki migrasi transparan untuk akun legacy yang belum dimigrasikan.
- `template/current.xlsx` dan `template/backups/` bersifat lokal dan diabaikan Git. Jangan meng-commit file tersebut.
- Aturan akun: Purwadadi tetap memakai pendaftaran manual; sekolah di luar Purwadadi hanya membuat akun melalui Google OAuth + verifikasi NPSN.
- Akun luar Purwadadi dibuat di Supabase sebagai `users.role = 'SEKOLAH'` dengan `school_id` yang ditentukan dari NPSN.

## Test

```bat
set E2E_USERNAME=akun-uji
set E2E_PASSWORD=password-uji
node scripts/e2e-test.js
```

Kredensial E2E wajib diberikan melalui environment variable dan tidak boleh ditulis di source.

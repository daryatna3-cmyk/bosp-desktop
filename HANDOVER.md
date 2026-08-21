# HANDOVER — Catatan untuk Akun Baru

Dokumen ini dibuat agar **akun / agent baru** bisa melanjutkan project BOSP PDF Mapper tanpa harus membaca seluruh riwayat percakapan. Baca README.md dulu (cara jalankan & arsitektur), lalu dokumen ini.

> Riwayat percakapan lengkap (36 pesan) tersimpan di `conversation_transcript.json` di folder ini — baca jika butuh konteks mendalam tentang keputusan teknis.

## Status Project (15/8/2026)

**SUDAH SELESAI / TERVERIFIKASI:**
- Aplikasi web **BOSP PDF Mapper** jalan di `http://localhost:3000` — upload PDF BKU/BHP → mapping otomatis ke kolom template, UI menyerupai "KERTAS KERJA BOSP 2026" (topbar, sidebar LEMBARAN, kartu ringkasan SALDO/PENERIMAAN, tabel BKU hijau / BHP teal).
- **UI 3D (15/8/2026, mengikuti referensi tab BKU):** sidebar navy gradient + logo emblem + ikon SVG line-art, pill aktif biru menyala, kartu extruded (shadow ganda + bevel), chip ikon gradient biru/oranye di kartu ringkasan, tombol gradient (hijau/biru) + tombol ghost "Ganti PDF", header tabel navy gelap, pill jumlah baris biru muda, **pagination 16 baris/halaman** (footer "Menampilkan X - Y dari N baris"), avatar + chevron, kotak keamanan sidebar, highlight biru muda di baris Jumlah/Sisa dokumen. Verifikasi visual browser: PASS (konsol bersih, 48 ikon SVG resolve, pagination 436 baris/28 halaman berfungsi).
- **Parser PDF akurat** (`lib/parser.js` v2): baris, tanggal, kode rekening utuh, saldo akhir benar (6.903.636), tanpa baris fragmen uraian. Aturan: baris "Setor" & non-transaksi **tidak** diberi kode rekening.
- **Mesin komputasi formula** (`lib/engine.js`) — inti pekerjaan terakhir: BKU kini menjadi sumber data yang menghitung ulang RO → REKAP TRIWULAN → REKAP BELANJA → BA REKON → LAM BA REKON → SPTJM, meniru formula template. Terverifikasi: sisa dana **6.903.636** sinkron di semua sheet; nama sekolah/NPSN/tahun 2026/jenjang SD dinamis dari PDF, bukan nilai cache lama (SIDAMEKAR/BALEWINAYA/TA 2025).
- Tab dokumen BA REKON / LAM BA REKON / SPTJM dirender seperti PDF asli (judul kiri, paragraf justify, rincian Rp di kanan, tanda tangan), LAM BA REKON dengan tabel KdRO/NmRO/JUMLAH.
- **E2E 37/37 lulus** (`node scripts/e2e-test.js`).
- **Login dengan Google (17/8/2026):** OAuth 2.0 via `passport-google-oauth20` + `dotenv`. **Alur = pendaftaran akun sekolah**, bukan login langsung: pilih email Google → jika email sudah = kolom AKUN SEKOLAH (P) → langsung masuk (`/?login=google-ok`); jika belum → sesi pendaftaran 10 menit (cookie `bosp_google_pending` + Map `pendingGoogle` di memori) → redirect `/?register=google` → frontend tampilkan form verifikasi sekolah → `POST /api/auth/google-register` menulis **P=email Google, Q=password acak (base64url), R=USER** ke DAFTAR SEKOLAH via `applyEdits` → setSession → masuk. Konflik: P terisi email lain → 409 + field `akunEmail`. Endpoint baru: `GET /api/auth/google-pending`, `POST /api/auth/google-register`, `POST /api/auth/google-cancel` (semua di-whitelist requireAuth). Sesi memakai mekanisme custom (`setSession`). **Kredensial sudah terisi di `.env`** (user membuat OAuth client di Google Cloud Console).
- **Fix sesi verifikasi (17/8/2026):** sebelumnya `verify-school` selalu 400 — frontend mengirim `namaSekolah: $('#register-school').value` padahal `#register-school` adalah elemen `<b>` (bukan input) → undefined, sementara server mewajibkan keduanya. Fix: server kini cari **by NPSN saja** (`findSchoolByNpsn`, namaSekolah opsional), frontend kirim `{ npsn }`, dan semua card verifikasi (identitas/kepala/bendahara) terisi otomatis dari respon (`v-npsn`, `v-alamat`, `v-status`, `v-kepala`, `v-nip-kepala`, `v-bendahara`, `v-nip-bendahara`; input kepala/bendahara `readonly`). DAFTAR SEKOLAH **tidak punya kolom Kabupaten/Kota & Provinsi** → card tsb tetap "-" (jangan isi data karangan).
- **Verifikasi satu halaman (17/8/2026, permintaan user):** tahapan & step indicator DIHAPUS total. Satu halaman tanpa scroll dengan **susunan card mengikuti referensi user** (`sample/ref/REFERENCE SUSUNAN CARD UNTUK VERIFIKASI.png` — dianalisis via OCR/piksel oleh browser sub-agent): `.verif-main` grid 3 kolom → **kiri**: Identitas Sekolah (NPSN+Cek Data) → `#school-preview` (kotak hasil NPSN) → Data Sekolah (readonly); **tengah**: card Kepala Sekolah & card Bendahara Sekolah (EDITABLE, untuk ganti/pensiun); **kanan**: `.verif-deco-panel` (gradient biru muda + `<img src="/ref-assets/LOGO.png">` — LOGO.png di `sample/ref/`) → card Akun Pendaftaran (`#v-email` pre-fill Google/manual + `#v-password` acak via `randomPassword()`, editable). Header: judul + badge `#reg-email-badge` (email Google saat mode Google, di kanan-atas). Footer: **Batal** (`#btn-back-register`) + **Simpan & Verifikasi** (`#btn-submit-register`; Google → `googleRegister()`, manual → `submitRegistration()`). Server `/api/auth/google-register` menerima `username` & `password` dari form (fallback pending email/random); 409 jika P terisi email lain; field `kepalaSekolah/nipKepala/bendahara/nipBendahara` → kolom **L/M/N/O**. Layout dipadatkan (padding container 24px/34px/10px, card padding 14px) agar muat tanpa scroll. Catatan: vision model tidak tersedia — referensi dianalisis via OCR Windows + pengukuran piksel (teks/koordinat/warna terverifikasi, bentuk ilustrasi tidak).

**STATUS TEMUAN AUDIT (18/8/2026):**
- **Selesai:** bug `undefined email` di `/api/auth/google-register` diperbaiki; user/session kini memakai `wantEmail` yang benar.
- **Selesai:** field Kabupaten/Kota dan Provinsi pada verifikasi selalu `-` karena kolom tersebut tidak tersedia di DAFTAR SEKOLAH.
- **Selesai:** tombol Batal pada mode pendaftaran Google memanggil `/api/auth/google-cancel`, lalu tetap kembali ke login meskipun request cleanup gagal.
- **Selesai:** `.gitignore` root dibuat untuk mengabaikan `.env`, `.env.*`, `node_modules/`, dan log; `.env.example` tetap dikecualikan dari ignore. Folder project belum merupakan repository Git, jadi status tracking tidak dapat diverifikasi.
- **Terverifikasi:** konfigurasi OAuth aktif (`configured:true`), endpoint `/auth/google` mengembalikan redirect 302 ke Google dengan callback lokal yang benar, dan E2E aplikasi **37/37 PASS**. Uji browser penuh berhasil: pilih akun Google → callback → `http://localhost:3000/?register=google` tampil karena email Google belum terdaftar; `authenticated:false` sesuai desain alur pendaftaran. Uji berhenti sebelum Cek Data/Simpan agar DAFTAR SEKOLAH tidak berubah.

**BELUM SELESAI (jika mau dilanjutkan):**
- **Sesi `authenticated:true` untuk Google:** membutuhkan email Google yang sudah terdaftar di kolom AKUN SEKOLAH (P), atau menyelesaikan form pendaftaran sekolah dengan persetujuan user karena akan menulis ke DAFTAR SEKOLAH.
- **PENTING: setelah mengubah `.env` WAJIB restart server (`Ctrl+C` lalu `npm start`).** Node hanya membaca `.env` saat boot; server yang berjalan lama tidak akan melihat kredensial baru (gejala: `configured:false`, `/auth/google` → 404).

**FITUR ARKAS (18/8/2026):**
- Menu **ARKAS** ditempatkan di menu utama sidebar, tepat di atas BKU; bukan lagi di Pengaturan.
- ARKAS sekarang memakai **panel editor BKU yang sama persis**: satu shell `panel-editor`, satu upload box/file input, kartu info sekolah, kartu ringkasan, tabel editable, tombol tambah/hapus, pagination, dan perilaku scroll.
- Kolom editor mengikuti struktur `template/template RKAS.xlsx`: `NO URUT`, `KODE REKENING`, `KODE PROGRAM`, `URAIAN`, `VOLUME`, `SATUAN`, `TARIF HARGA`, `JUMLAH`, `TRIWULAN 1-4`.
- Upload memakai `POST /api/upload-arkas` dan parser `parseArkasPdf` terpisah dari parser BKU/BHP. Parser `arkas-rkas-v2` membaca sample `sample/RKAS SDN KALIMEKAR.pdf` menjadi 329 baris terstruktur dari 18 halaman; 246 baris merupakan rincian dengan volume/satuan. Metadata NPSN `20232848`, nama sekolah `SD NEGERI KALIMEKAR`, alamat, kabupaten, provinsi, dan triwulan terbaca.
- Hasil ARKAS disimpan di state/local storage terpisah (`arkas`, `arkasMeta`, `arkasFile`) dan tidak mengubah payload BKU/BHP maupun template Excel.
- `template/template RKAS.xlsx` tetap sebagai referensi project; panel custom/viewer teks lama sudah dihapus.
- Verifikasi: syntax parser/server/frontend PASS, upload sample `200` dengan `parser: arkas-rkas-v2`, audit kesamaan shell **PASS**, dan E2E BKU/BHP **37/37 PASS**.
- **Perbaikan lanjutan ARKAS:** kolom nomor sintetis `#` tidak lagi ditampilkan untuk ARKAS sehingga hanya `NO URUT` yang terlihat; nilai `noUrut` tetap editable/exportable.
- Tombol **Unduh Excel** pada ARKAS memakai route/file standalone `RKAS_Hasil_Mapping.xlsx` berbasis `template/template RKAS.xlsx`; tidak digabung dengan `Template Kertas Kerja BOSP`/BKU/BHP.
- Style kategori baris dibawa ke aplikasi dan Excel: `group1` pink `#F4CCCC`, `group2` hijau `#D9EAD3`, `group3` kuning `#FFF2CC`, detail tetap style dasar template. Hasil sample: 329 baris, 0 nomor duplikat, 7/17/59 grup dan 246 detail; output Excel terbaca valid.
- **Perbaikan mapping kolom RKAS:** parser membedakan layout angka baris grup vs detail, sehingga `Jumlah` dan `Triwulan 2` tidak lagi bergeser; kode rekening yang terpotong di baris lanjutan kini digabung sampai lengkap (contoh `5.1.02.01.01.0024`). Verifikasi PDF → UI/parser → Excel kolom B/H/J lulus pada baris contoh dan seluruh E2E BKU/BHP tetap **37/37 PASS**.

## CURRENT CONTINUATION STATUS — 21 Agustus 2026

> Bagian ini adalah status terbaru dan **menggantikan asumsi pada bagian lama yang bertanggal 15/8/2026**. Untuk melanjutkan dari akun/chat baru, baca `PROJECT-STATUS.md` terlebih dahulu.

### Posisi project

- Repository Git aktif, branch `master`.
- Checkpoint dokumentasi terakhir: `4290af1 docs: update public release readiness analysis`.
- Supabase aktif dan terverifikasi berisi 1.058 sekolah.
- Akun admin: 1 Super Admin, 1 Admin Kabupaten, 30 Admin Kecamatan.
- Password admin/legacy sudah hash `scrypt`.
- OAuth Google admin dan sekolah sudah berjalan.
- Status: **belum public-ready**.
- Fase aktif berikutnya: **Fase 2A — Authorization Firewall**.

### Fase selesai / sebagian

- Fase 0: Git, hash password, cleanup, OAuth, validasi dasar — sebagian besar selesai.
- Fase 1: schema Supabase, seed wilayah/sekolah, users/admin — sebagian selesai.
- Fase 2: role dan scope ID — sebagian selesai; middleware scope umum belum.
- UI Pengaturan Akun, linking Google sekolah/admin, reset email, metadata wilayah sekolah — selesai dan terverifikasi.

### Blocker sebelum dashboard/public release

1. `requireAuth()` baru autentikasi; endpoint sensitif belum seluruhnya dibatasi role/scope.
2. `lastPayload`/`engineCache` masih global per proses Node.
3. BKU/BHP masih memakai `localStorage`, memori server, dan Excel runtime.
4. Session masih `Map` in-memory.
5. RLS, rate-limit/security headers final, backup/restore, dan audit menyeluruh belum selesai.

### Hasil Fase 2A — Authorization Firewall

Guard dasar sudah aktif dan diverifikasi:

- `requireRole`, `requireSuperAdmin`, `requireSchoolSelf`, `requireSchoolUpload`, `requireSchoolPayloadSelf`, `requireScopedSheetViewer`.
- Upload hanya untuk akun sekolah; PDF tetap diverifikasi NPSN/nama sekolah.
- Sync/export wajib membawa NPSN yang cocok dengan session.
- Viewer sekolah wajib berscope NPSN dan tidak dapat membuka master `DAFTAR SEKOLAH`/`KODE REKENING`.
- Save master/settings hanya Super Admin.
- Admin Kecamatan/Kabupaten masih default-deny pada viewer global sampai endpoint regional berscope tersedia.
- Verifikasi static: `node scripts/verify-authorization.js` lulus untuk 11 route.
- Syntax backend/frontend/adapter lulus.
- `scripts/test-api-flow.js` lama belum melakukan login session; 401/403 setelah firewall adalah expected. Access matrix authenticated masih pending.

### Fase berikutnya — Fase 2B Isolasi Transaksi

1. Hilangkan ketergantungan `lastPayload`/`engineCache` global.
2. Key payload dengan sekolah + periode + session.
3. Uji dua user sekolah agar data tidak saling terlihat.
4. Setelah itu buat endpoint regional berscope untuk Admin Kecamatan/Kabupaten.

**Jangan membuat dashboard terpisah atau finalisasi style sebelum firewall backend dan isolasi transaksi lulus.** Dashboard hanya lapisan tampilan; otorisasi tetap di server.

### Urutan lanjutan

```text
Fase 2A guard dasar (selesai sebagian)
→ Fase 2B isolasi transaksi (aktif berikutnya)
→ endpoint regional berscope
→ Fase 3 migrasi BKU/BHP ke Supabase
→ Fase 4 dashboard berdasarkan role
→ Fase 5 audit/backup/hardening
→ finalisasi style
→ deployment dan soft launch
```

## CURRENT CONTINUATION STATUS — 22 Agustus 2026

> Bagian ini menggantikan asumsi bagian lama yang bertanggal 21/8/2026 untuk hal-hal yang disebutkan di sini. Baca `PROJECT-STATUS.md` terlebih dahulu.

### Yang dikerjakan (22/8/2026) — penyelesaian pending Fase 2A + Fase 2B

1. **Isolasi payload per sekolah (Fase 2B selesai, langkah transisi):**
   - `lastPayload`/`engineCache` global di `server.js` **dihapus** → `payloadStore` (Map) di-key per NPSN sekolah, TTL 24 jam + sweep otomatis.
   - Upload (`POST /api/upload`) dan sync (`POST /api/sync-payload`) menyimpan payload ke key sekolah session; sheet dependen (PAJAK/RO/REKAP TRIWULAN/REKAP BELANJA/BA REKON/LAM BA REKON/SPTJM) membaca payload **hanya dari NPSN yang diminta**.
   - **Test baru `scripts/test-isolation.js`: 17/17 PASS** — dua user sekolah (A upload PDF sample, B sync payload sintetis) tidak saling bocor di RO & REKAP TRIWULAN, sync ulang A tidak mengubah tampilan B, tanpa NPSN → 403. Test ini self-contained: menyalin `current.xlsx` ke temp, menyuntik 2 akun test, menjalankan server **in-process** di port 3199, lalu membersihkan file temp (tidak menyentuh data asli). Jangan ubah menjadi spawn child process — di Windows kadang `spawn EPERM` (flaky).
2. **Endpoint regional berscope (Fase 2A selesai):**
   - `GET /api/admin/region/schools` — daftar sekolah dalam scope admin (Admin Kecamatan → `kecamatan_id`, Admin Kabupaten → `kabupaten_id`, Super Admin → semua).
   - `GET /api/admin/region/summary` — rekap jumlah sekolah per kecamatan/kabupaten.
   - `requireRegionalRead` kini mengizinkan admin regional pada endpoint scope-nya; viewer global (`/api/sheet/:name`) dan master tetap default-deny untuk admin regional sampai data transaksi di Supabase.
   - Fungsi baru di `lib/supabase.js`: `listSchoolsInScope`, `getRegionalSummary`.
3. **Bug laten diperbaiki:** `getEmailResetRequestById`, `updateEmailResetRequest`, `updateSupabaseUserEmail`, `createAuditLog` tidak di-export dari `lib/supabase.js` padahal dipakai `server.js` → endpoint admin reset email berpotensi 500. Sudah di-export.
4. **Env baru `BOSP_CURRENT_XLSX`:** mengarahkan file kerja admin (`current.xlsx`) untuk pengujian; tanpa di-set tetap memakai `template/current.xlsx`.
5. **Workflow regional final (frontend/backend):** Admin Kabupaten/Kecamatan tetap dapat membuka semua tab kerja (`ARKAS`, `BKU`, `PAJAK`, `REKAP SEMESTER`, `RO`, `REKAP BELANJA`, `BA REKON`, `LAM BA REKON`, `SPTJM`, `BHP`) sebagai viewer read-only. Data hanya berasal dari payload sekolah yang sudah dikirim lewat sinkronisasi; admin regional tidak dapat upload PDF. Filter role server-side: Admin Kecamatan hanya `SD NEGERI`; Admin Kabupaten hanya `SD NEGERI` + `SMP NEGERI`; sekolah swasta tidak ditampilkan. `REKAP SEMESTER`/`REKAP BELANJA` tetap otomatis berscope. Sekolah tetap self-only; formula engine tidak diubah. Tab REKAP WILAYAH dihapus.

### Verifikasi

- `node scripts/verify-authorization.js` → **13 route PASS** (2 route regional baru ditambahkan).
- `node scripts/test-isolation.js` → **17/17 PASS**.
- `node --check` server.js / lib/supabase.js / public/app.js / lib/engine.js PASS.
- Endpoint regional tanpa session → 401 (`AUTH_REQUIRED`) terverifikasi live.
- **Verifikasi terbaru:** syntax backend/frontend/adapter lulus; authorization static lulus; test isolasi dua sekolah lulus. Verifikasi browser live seluruh tab regional perlu login ulang setelah restart server dan belum diklaim tanpa sesi admin aktif. Data regional saat ini memakai `payloadStore` memory sebagai transisi; jangan menganggapnya persisten lintas restart.

### Langkah berikutnya

```text
Fase 3: migrasi BKU/BHP ke Supabase (adapter CRUD bku/bhp + simpan/baca per school_id+periode)
→ migrasikan payload published ke Supabase agar viewer semua tab regional persisten setelah restart
→ Fase 4 dashboard role
→ Fase 5 audit/backup/hardening
→ finalisasi style → deployment & soft launch
```

**Jangan membuat dashboard terpisah sebelum data transaksi di Supabase dan rekap dihitung server-side.**

## Quick Start untuk Akun Baru

```bat
cd D:\tes
npm start        :: atau klik start.bat
```

Baca `PROJECT-STATUS.md` sebelum mengubah kode. Setelah itu buka `http://localhost:3000`, upload `sample\SAMPEL BKU SIDA.pdf`, lalu cek tab RO / REKAP TRIWULAN / REKAP BELANJA / BA REKON / LAM BA REKON / SPTJM.

## Keputusan Desain Kunci (jangan diubah tanpa alasan kuat)

1. **BKU adalah satu-satunya sumber data.** Engine menghitung ulang semua sheet turunan dari payload upload (`lastPayload` di memori server). Nilai cache di template (nama sekolah lama, tahun lama, angka 0) sengaja **ditimpa** lewat `applyOverrides` — jangan "perbaiki" dengan mengedit template secara manual.
2. **Identitas akuntansi**: `sisa = saldoAwal + salur − belanja`. Saldo akhir baris terakhir BKU adalah kunci kebenaran yang dipakai untuk verifikasi semua sheet.
3. **Kode virtual untuk baris penerimaan**: baris "Terima Dana" / saldo tidak punya kode rekening di PDF → engine menambahkan kode virtual `4.2.01.01.04.001` (penerimaan) sesuai aturan template. Kode saldo default: `4.1.4.17.002`.
4. **Konversi angka Indonesia** (`toNum` di engine): titik = pemisah ribuan, koma = desimal ("69.825.000" → 69825000, bukan 69.825). Bug lama "69.825 bukan 69.825.000" berasal dari sini — sudah diperbaiki.
5. **`current.xlsx` = file kerja admin** (DAFTAR SEKOLAH & KODE REKENING). Diinisialisasi otomatis dari template master jika belum ada. Simpan edit admin lewat UI → tersimpan permanen di file ini.
6. **Sheet dokumen** (BA REKON, LAM BA REKON, SPTJM) dirender sebagai dokumen di frontend (`DOC_SHEETS` di `public/app.js`), bukan grid Excel.
7. **Regex harus toleran spasi**: template berisi spasi ganda (mis. "Tahun Anggaran 2024"). Pakai `\s+` — jangan spasi literal tunggal.

## Bug yang Sudah Diperbaiki (jangan dianggap regression)

| Bug | Penyebab | Fix |
|---|---|---|
| Angka salah (69.825 bukan 69.825.000) | `toNum` salah tangani titik ribuan | perbaiki `toNum` di engine |
| Belanja 0 di REKAP/BK | engine pakai cache template, tidak hitung dari BKU | engine.js + `applyOverrides` |
| Baris "Setor"/non-transaksi dapat kode rekening | klasifikasi baris parser kurang | parser tidak memberi kode pada baris tsb |
| Baris "Terima Dana" kode `undefined` → agregat 0 | parser tidak punya kode untuk baris penerimaan | kode virtual `4.2.01.01.04.001` |
| Judul LAM tidak terdeteksi | regex case-sensitive ("TRIWULAN" vs "Triwulan") | regex `i` flag |
| "Tahun Anggaran 2024" tidak terganti di SPTJM | spasi ganda di template | regex `\s+` |
| Server lama masih listen port 3000 setelah restart | `taskkill /IM` tidak membunuh PID spesifik | kill PID (`taskkill /F /PID <pid>`) lalu start ulang |
| `totalRows` menyesatkan (21.793) | hitung semua baris termasuk kosong | hitung baris berisi saja |

## Perbaikan yang Disarankan (opsional, belum dikerjakan)

1. ~~Deklarasikan `jszip` eksplisit di `package.json`~~ — **SELESAI 15/8/2026**: `"jszip": "^3.10.1"` sudah ditambahkan ke dependencies dan lockfile disinkronkan (`npm install`). `lib/xlsx-ops.js` yang memakai `require('jszip')` kini aman.
2. ~~Bersihkan artefak debug~~ — **SELESAI 15/8/2026**: 148 file debug (log server, output e2e, tangkapan HTTP, screenshot verifikasi, dsb.) dipindah ke Recycle Bin. `sample/` kini hanya berisi `ref/` (gambar referensi UI), `SAMPEL BKU SIDA.pdf`, dan `sample-bku-bhp.pdf`.
3. ~~Hapus skrip probe sementara~~ — **SELESAI 15/8/2026**: `probe*.py`, `probe*.js`, `inspect-sheets.py`, `diag-template.py`, `strip-template.py`, `xlsx-ops.py` (digantikan `lib/xlsx-ops.js`), `spawn-test.js`, `extend-daftar.js`, `fix-daftar-r.js` dihapus. `scripts/` kini berisi alat yang masih berguna: `e2e-test.js`, `test-api-flow.js`, `make-sample.js`, `dump-pdf.js`, `verify-template.js`, `prepare-template.js`, `analyze-bku.js`, `audit-bhp.js`.
4. **E2E expectations**: dua kasus test pernah tampak "FAIL" padahal nilai sebenarnya benar (ekspektasi test salah tulis, bukan aplikasi). Jika e2e nanti melaporkan FAIL, cek dulu apakah ekspektasinya yang keliru.
5. **~~Hapus hardcode path keluar project~~** — **SELESAI 18/8/2026**: 4 titik hardcode absolut yang menunjuk keluar `D:\tes` diganti ke path relatif project (via `path.join(__dirname, '..', 'sample', ...)`): `scripts/e2e-test.js` (SAMPLES), `scripts/test-api-flow.js`, `scripts/audit-bhp.js`, `scripts/analyze-bku.js` (default kini `sample/template-lengkap.xlsx`, bukan `C:/Users/USER/Downloads/BKU.xlsx`). Grep ulang seluruh kode project (scripts/lib/public/server.js + bat/ps1/json/md) bersih — tidak ada referensi keluar project selain `node_modules` (dependency, jangan disentuh). E2E 37/37 tetap lulus.

## Lingkungan & Operasional

- **OS**: Windows. Shell: PowerShell 5.1 (jangan pakai `&&`).
- **Port**: 3000 (`PORT` env bisa di-override).
- **Server restart**: pastikan tidak ada node lama yang masih listen di port 3000 (`netstat -ano | findstr :3000`) sebelum start ulang.
- **Node modules**: sudah terpasang di `node_modules/`. Di mesin baru: `npm install`.
- **Konfigurasi**: `.env` (lihat `.env.example`) — berisi kredensial Google OAuth. Tanpa isi, aplikasi tetap 100% lokal; login Google baru aktif jika `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` terisi.
- **Keamanan password (20/8/2026):** password pada kolom Q `current.xlsx` sudah dimigrasikan ke hash `scrypt`; akun baru juga selalu menyimpan hash. Migrator: `npm run migrate-passwords -- --apply`, selalu membuat backup sebelum menulis. E2E tidak lagi menyimpan kredensial di source; gunakan `E2E_USERNAME` dan `E2E_PASSWORD` melalui environment.
- **Callback OAuth**: `BASE_URL` di `.env` harus sesuai alamat akses (default `http://localhost:3000`). Redirect URI di Google Cloud Console harus persis `{BASE_URL}/auth/google/callback`.

## File yang Paling Sering Diubah (inti aplikasi)

- `lib/engine.js` — mesin komputasi (paling kompleks, paling sering diubah)
- `lib/parser.js` — parsing PDF
- `lib/xlsx-ops.js` — baca/tulis xlsx level XML
- `server.js` — API + orkestrasi engine
- `public/app.js` — UI frontend

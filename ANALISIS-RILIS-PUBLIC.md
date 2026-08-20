# Analisis Project & Roadmap Menuju Rilis Publik

**Project:** BOSP PDF Mapper (D:\tes)
**Tanggal analisis:** 20 Agustus 2026
**Dasar:** kode aktual (`server.js`, `lib/`, `public/app.js`), `HANDOVER.md`, dan file acuan `Kondisi aplikasi sekarang.txt`

---

## 1. Ringkasan Eksekutif

Aplikasi **BOSP PDF Mapper** saat ini adalah aplikasi **single-school, lokal, in-memory**: satu sekolah login, upload PDF BKU/BHP/ARKAS, data diproses di server (parser + engine formula), hasil kerja disimpan di **memori server + localStorage browser**, dan master data (DAFTAR SEKOLAH, KODE REKENING) disimpan di **satu file Excel (`current.xlsx`)**.

**Kesimpulan utama:** seluruh 6 poin dalam file `Kondisi aplikasi sekarang.txt` **terverifikasi benar** terhadap kode. Selain itu ditemukan 6 temuan tambahan yang belum tercatat di file tersebut (password plaintext, tidak ada kolom Kabupaten, kecamatan teks bebas, session hilang saat restart, tanpa audit log, tanpa backup).

Untuk siap rilis publik (multi-sekolah, multi-level admin), fondasi harus diubah dari **file Excel + memori** menjadi **database terpusat dengan relasi sekolah–kecamatan–kabupaten**, persis seperti rekomendasi di file upload. Roadmap di bawah memecahnya menjadi 7 fase yang bisa dieksekusi bertahap tanpa menghentikan pemakaian aplikasi saat ini.

---

## 2. Hasil Verifikasi: File Kondisi vs Kode Aktual

| # | Klaim di file upload | Status | Bukti di kode |
|---|---|---|---|
| 1 | Akun sekolah dibaca dari sheet DAFTAR SEKOLAH | ✅ Benar | `server.js:23-26` (`getSchoolRows`), `server.js:58-66` (`findUserByCredentials` memakai kolom P=AKUN SEKOLAH, Q=PASSWORD), file kerja `template/current.xlsx` |
| 2 | Role sederhana, pendaftaran otomatis isi USER | ✅ Benar | `server.js:231` & `:277` menulis `R = 'USER'`; frontend `public/app.js` tidak melakukan kontrol akses berbasis role sama sekali (string "role" hanya untuk tanda tangan dokumen, baris 1763) |
| 3 | Data BKU/BHP sebagian disimpan di localStorage | ✅ Benar | `public/app.js:35` `STORAGE_KEY='bosp-pdf-mapper-workbook-v1'`, `:52-70` `persistWorkbook()` menyimpan meta/bku/bhp/arkas/viewEdits ke localStorage, `:72-94` restore |
| 4 | Server memakai satu file current.xlsx | ✅ Benar | `server.js:22` `CURRENT_XLSX`, `:33-35` auto-init dari template, `:37-42` hanya DAFTAR SEKOLAH & KODE REKENING yang dibaca dari file kerja; data transaksi BKU/BHP justru hanya di memori (`lastPayload`, `server.js:29`) |
| 5 | Session login disimpan di memori server | ✅ Benar | `server.js:26` `const sessions = new Map()`, TTL 8 jam (`:28`), tidak persist — semua user logout saat server restart |
| 6 | Upload PDF divalidasi berdasarkan NPSN sekolah yang login | ✅ Benar | `server.js:81-100` `validatePdfSchool()` — 422 jika NPSN/nama tidak terbaca, 403 jika tidak cocok dengan sesi |

**Kesimpulan verifikasi:** file kondisi akurat 100%. Tidak ada klaim yang keliru.

---

## 3. Temuan Tambahan (belum tercatat di file upload)

1. **Password disimpan plaintext** di kolom Q `current.xlsx` (`server.js:63` membandingkan string mentah). Untuk rilis publik wajib di-hash (bcrypt/argon2) — sekarang siapa pun yang membuka file Excel bisa melihat semua password sekolah.
2. **Tidak ada kolom Kabupaten/Kota** di DAFTAR SEKOLAH. Header aktual: A=NO, B=NPSN, C=Nama Sekolah, D=Status, E=Alamat, **F=Kecamatan (teks bebas, mis. "Kec. Binong")**, G=Pagu, H=Salur Tahap I, I=B. Modal, J=Nomor Rekening, K=Nama Rekening, L=Kepala, M=NIP Kepala, N=Bendahara, O=NIP Bendahara, P=AKUN SEKOLAH, Q=PASSWORD, R=ROLE/LEVEL.
3. **Kecamatan berupa teks bebas** — untuk filter admin kecamatan perlu normalisasi ke master `kecamatan` + `kabupaten` dengan ID.
4. **Session hilang saat restart server** (Map di memori); juga tidak ada pembersihan periodik (hanya lazy delete saat akses).
5. **Tidak ada audit log** — tidak tercatat siapa mengubah data, kapan, dan apa.
6. **Tidak ada backup otomatis** — `current.xlsx` bisa korup/tertimpa (folder `BACKUP/` ada di D:\NextS-Studio tapi bukan mekanisme otomatis di aplikasi).
7. **Konkurensi tulis Excel** — `applyEdits` menulis langsung ke file; dua sekolah menulis bersamaan berisiko korup/timpa (risiko yang sama persis disebut di file upload).
8. **Belum ada repo Git** di D:\tes (`.gitignore` ada, tapi folder belum di-`git init`).

---

## 4. Gap Analysis: Kondisi Sekarang → Target (dari file upload)

| Aspek | Sekarang | Target rilis publik | Kerja yang dibutuhkan |
|---|---|---|---|
| Penyimpanan transaksi BKU/BHP | Memori server + localStorage browser | Database (tabel `bku`, `bhp`) per sekolah & periode | Migrasi penuh + API CRUD |
| Master data | Satu file `current.xlsx` | Tabel `schools`, `kecamatan`, `kabupaten` (+ import dari Excel) | Skema DB + seeder/import |
| Akun & role | 1 role (USER), password plaintext | SUPER ADMIN / ADMIN KABUPATEN / ADMIN KECAMATAN / SEKOLAH, password hash | Model users + role scope wilayah |
| Akses data | Hanya sekolah sendiri (via validasi NPSN PDF) | Filter `school.kecamatan_id` / `school.kabupaten_id` | Middleware otorisasi per role |
| Rekap | Engine hitung di server tapi hasil hanya di memori (per session) | Rekap per sekolah/kecamatan/kabupaten tersimpan & bisa diunduh sesuai scope | Dashboard admin + endpoint rekap |
| Audit & backup | Tidak ada | Audit log + backup terjadwal | Tabel audit + cron/script backup |
| Deployment | `localhost:3000`, `npm start` | Hosting publik (VPS/cloud), domain, HTTPS | Deployment + env production |

---

## 5. Roadmap: Dari Titik Sekarang Sampai Rilis Publik

> Prinsip: setiap fase selesai = aplikasi tetap jalan. Jangan pindah DB sebelum fase 1-3 selesai.

### Fase 0 — Stabilisasi & Keamanan Dasar (1-2 hari)
**Tujuan:** menutup lubang keamanan paling berbahaya sebelum fondasi diubah.

- [ ] `git init` + commit pertama (baseline yang bisa di-rollback)
- [ ] Hash password: kolom Q → bcrypt hash; migrasi akun existing (sekali jalan)
- [ ] Tambah rate-limit login sederhana & validasi input di semua endpoint
- [ ] Bersihkan `D:\tes` dari artefak audit (screenshot, log, script probe) — folder sudah sangat kotor
- **Keluar fase:** E2E tetap 37/37, login manual & Google tetap berfungsi

### Fase 1 — Fondasi Database (2-3 hari)
**Tujuan:** pindah penyimpanan dari file Excel ke DB sesuai skema di file upload.

- [ ] **Pilih DB** (keputusan user — lihat bagian 6): SQLite (cepat, lokal, tanpa infra) vs PostgreSQL/Supabase (online, siap multi-sekolah)
- [ ] Buat skema: `users`, `schools`, `kecamatan`, `kabupaten`, `bku`, `bhp` (persis usulan file upload; tambah `audit_log` & `periode`)
- [ ] Seeder: import DAFTAR SEKOLAH dari `current.xlsx` → `schools`; bangun master `kabupaten` → `kecamatan` → sekolah (normalisasi kolom F yang masih teks bebas)
- [ ] Simpan transaksi BKU/BHP ke DB saat upload/sync (`/api/upload`, `/api/sync-payload` → INSERT dengan `school_id` + `periode`)
- **Keluar fase:** data sekolah + 1 periode BKU tersimpan di DB, terbukti via query langsung

### Fase 2 — Model Akun Multi-Level (2-3 hari)
**Tujuan:** role dengan scope wilayah.

- [ ] Tabel `users`: tambah `role`, `school_id`, `kecamatan_id`, `kabupaten_id`, `active`
- [ ] Migrasi session: dari `Map` in-memory → sesi persist (DB session atau token JWT dengan refresh); session tidak hilang saat restart
- [ ] Middleware otorisasi: `requireRole('KABUPATEN')` + scope filter otomatis per request
- [ ] Buat akun awal SUPER ADMIN (CLI seeder, bukan lewat UI)
- **Keluar fase:** 4 role bisa login, SUPER ADMIN bisa membuat akun admin kecamatan/kabupaten

### Fase 3 — Migrasi Data Transaksi (2-3 hari)
**Tujuan:** tidak ada lagi data kerja di localStorage/memori.

- [ ] Hapus `persistWorkbook`/`restoreWorkbook` di `public/app.js` (data sekarang dari server)
- [ ] Endpoint CRUD BKU/BHP per sekolah+periode; `lastPayload` diganti query DB
- [ ] Edit manual tabel BKU/BHP → simpan langsung ke DB (bukan hanya viewEdits localStorage)
- [ ] Export Excel/PDF/template lengkap membaca dari DB sesuai scope akun
- **Keluar fase:** reload browser / restart server → data tetap ada; localStorage tidak lagi dipakai untuk data kerja

### Fase 4 — Dashboard Admin Kecamatan & Kabupaten (3-5 hari)
**Tujuan:** rekap multi-sekolah dihitung di server.

- [ ] Halaman dashboard admin kecamatan: daftar sekolah + rekap (disaring `kecamatan_id`)
- [ ] Halaman dashboard admin kabupaten: semua kecamatan + sekolah (disaring `kabupaten_id`)
- [ ] Endpoint rekap server-side (jumlahkan BKU/BHP per sekolah/kecamatan/kabupaten + periode)
- [ ] Download Excel/PDF rekap tetap mengikuti filter akun (poin 10 di file upload)
- **Keluar fase:** admin kecamatan hanya melihat sekolahnya; admin kabupaten melihat semua; angka rekap = jumlah dari DB

### Fase 5 — Audit, Backup, Hardening (2-3 hari)
- [ ] Tabel `audit_log`: siapa, kapan, aksi, sebelum/sesudah
- [ ] Backup DB terjadwal (script harian + retensi)
- [ ] `current.xlsx` menjadi **template/export saja** — tidak lagi ditulis runtime
- [ ] Harden: batasi ukuran upload, CORS, header keamanan, rate-limit global
- **Keluar fase:** audit log aktif untuk login/upload/edit; backup bisa di-restore teruji

### Fase 6 — Persiapan Rilis Publik (3-5 hari)
- [ ] Deployment: pilih hosting (VPS + Nginx, atau platform PaaS), domain + HTTPS (Let's Encrypt)
- [ ] Env produksi: `NODE_ENV=production`, secret management, log terpusat
- [ ] Test end-to-end penuh di lingkungan produksi (upload, 4 role, rekap, export, backup/restore)
- [ ] Uji keamanan dasar: akses silang antar sekolah, otorisasi endpoint, SQL injection, brute-force login
- [ ] Dokumentasi user (panduan login sekolah, admin kecamatan/kabupaten) + SOP backup
- [ ] **Rilis publik** (soft launch dengan 1 kabupaten dulu, lalu perluas)

---

## 6. Keputusan yang Perlu Diambil User (sebelum Fase 1)

| Keputusan | Opsi | Catatan |
|---|---|---|
| **Database** | SQLite vs PostgreSQL/Supabase | SQLite cukup jika dipakai internal 1 kabupaten (satu server). Supabase/Postgres wajib jika sekolah login dari banyak tempat / internet (rekomendasi file upload untuk online) |
| **Cakupan rilis** | 1 kabupaten dulu vs semua | Soft launch 1 kabupaten memangkas risiko migrasi data |
| **Master kecamatan/kabupaten** | Import dari file resmi Dapodik/Kemendikbud vs input manual | Sangat memengaruhi Fase 1 (normalisasi teks "Kec. Binong") |
| **Hosting** | VPS (kontrol penuh) vs PaaS (mudah) | Menentukan langkah Fase 6 |

## 7. Risiko Utama (jika diabaikan)

1. **Data hilang** — localStorage per browser + memori server = tidak ada sumber kebenaran tunggal; restart server = semua payload hilang.
2. **Kebocoran kredensial** — password plaintext di Excel; file `current.xlsx` bisa tersebar.
3. **Korupsi file** — tulis bersamaan ke `current.xlsx`.
4. **Tanpa audit** — tidak bisa membuktikan siapa mengubah data jika ada sengketa rekap.
5. **Sesi tidak persist** — user login ulang setiap server restart; tidak bisa diandalkan untuk produksi.

## 8. Estimasi Total

| Fase | Durasi | Bergantung pada |
|---|---|---|
| 0 — Stabilisasi & keamanan | 1-2 hari | — |
| 1 — Fondasi database | 2-3 hari | Keputusan DB + master wilayah |
| 2 — Akun multi-level | 2-3 hari | Fase 1 |
| 3 — Migrasi data transaksi | 2-3 hari | Fase 1 |
| 4 — Dashboard admin | 3-5 hari | Fase 2-3 |
| 5 — Audit, backup, hardening | 2-3 hari | Fase 3 |
| 6 — Persiapan rilis | 3-5 hari | Semua |
| **Total** | **± 15-24 hari kerja** | |

**Rekomendasi langkah pertama:** Fase 0 (git init + hash password + bersihkan folder), lalu putuskan pilihan database di bagian 6 — keputusan itu menentukan seluruh desain Fase 1-4.

# BOSP PDF Mapper — Project Status

> **Sumber kebenaran status project.** Jika chat atau akun berganti, baca file ini terlebih dahulu, lalu `HANDOVER.md`.

## Snapshot terbaru

- **Project:** BOSP PDF Mapper
- **Workspace:** `D:\tes`
- **Status:** pilot/fondasi aktif; **belum public-ready**
- **Fokus saat ini:** aplikasi sekolah sudah memiliki parser, editor, engine sheet turunan, dan UI utama; workflow Admin Kecamatan sedang diaudit dan belum menjadi sumber transaksi regional final.
- **Langkah implementasi aktif:** **Fase 3B — multi-file Admin Kecamatan + persistence BKU/BHP di Supabase**.
- **Fase 3A/3B:** route persistence sudah dihubungkan. Upload kini staging saja; Sinkron menjadi commit. Patch `supabase/phase3b-rpc-fix.sql` juga membawa nomor bukti BKU/BHP dan kolom legacy periode. Jalankan ulang patch sebelum sinkron berikutnya.
- **Resolver periode resmi:** selesai dan lulus audit; engine, exporter, server key, dan frontend memakai aturan tanggal bersama.
- **Kuota Free/Pro:** fondasi lokal selesai dan belum diaktifkan live; Free = 1 upload + 1 unduh seumur hidup, Pro bypass kuota.
- **Audit terakhir:** `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md` selesai secara read-only.
- **Perbaikan blank putih viewer (25-08-2026):** selesai di `public/app.js` — serial guard respons basi + cache viewer dikunci per sheet + render exception-safe (pulihkan tampilan lama saat gagal). Detail: `REPORT-CEK-BLANK-SCREEN.md`. Belum di-commit ke git.
- **Schema Supabase diperbaiki (25-08-2026):** `supabase/phase3b-schema-fix.sql` sudah dijalankan → `test-isolation.js` **SEMUA PASS (19/19, EXIT 0)** → tombol Sinkron sekolah berfungsi. `verify-admins.js` hijau (kriteria `google_email` dikecualikan untuk SUPER_ADMIN — disengaja pemilik).
- **ROADMAP eksekusi terbaru:** `HANDOVER.md` §ROADMAP EKSEKUSI (urutan langkah 1–8, 25-08-2026). Langkah 1–4 selesai; langkah 5–8 menunggu uji nyata sinkron, Fase 4, commit bertahap.
- **Perbaikan renderer Admin Kecamatan (25-08-2026):** REKAP SEMESTER dan REKAP BELANJA memakai seluruh master sekolah dalam scope (bukan hanya sekolah yang sudah sinkron), diurutkan berdasarkan nama sekolah seperti workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`; payload SYNCED hanya mengisi baris NPSN miliknya, sekolah belum sinkron tetap tampil 0/kosong. RO dibuat per blok sekolah agar tidak overwrite.
- **Perbaikan layout Admin Kecamatan BKU/BHP (26-08-2026):** dikembalikan ke layout editor akun sekolah (bukan viewer baru). Admin Kecamatan memilih sekolah `SYNCED` pada dropdown di header editor; data BKU/BHP server dimuat ke `state.bku`/`state.bhp` dan dirender oleh `renderEditor()` yang sama seperti akun sekolah. Tombol `Ganti PDF` tetap tersedia sebagai koreksi satu sekolah terpilih melalui `/api/admin/region/upload-correction`; koreksi masih staging dan baru tersimpan setelah Sinkron. Sekolah belum sinkron tidak dapat dipilih. Syntax, kontrak regional, dan isolasi tetap PASS.
- **Referensi visual:** `ANALISIS-STYLE-REFERENSI-ARKAS.md`; skin navy 3D global masih ditunda.

## Rencana alur sinkronisasi berjenjang (pemilik project, 25-08-2026)

Alur yang disepakati pemilik project (belum seluruhnya terimplementasi):

1. **Sekolah** upload PDF → data tampil di semua tab (PAJAK..SPTJM) **tanpa** masuk ke Admin Kecamatan (staging lokal, `localOnly`).
2. Sekolah klik **Sinkron** → data ter-publish → mulai terlihat oleh Admin Kecamatan (hanya sekolah yang sudah sinkron) dan Super Admin (langsung, tanpa rantai).
3. **Admin Kecamatan** mengecek data semua sekolah di kecamatannya yang sudah sinkron; jika sudah benar, klik **Sinkron** → data diteruskan ke Admin Kabupaten.
4. **Admin Kabupaten** menerima dari kecamatan-kecamatan di wilayahnya (alur penerimaan kabupaten masih perlu diputuskan/dipertegas).
5. **Super Admin** menerima semua data langsung dari sinkron sekolah; tidak terpengaruh rantai kecamatan→kabupaten.

Status implementasi saat ini:
- Langkah 1–2: desain sudah ada di kode (`/api/upload` staging, `/api/sync-payload` publish), tapi **sync-payload gagal live** karena schema Supabase kurang kolom (`kode_kegiatan`/`nomor_bukti` di `bku`/`bhp`) → belum ada data yang benar-benar ter-publish.
- Langkah 3: **belum ada** route/UI "verifikasi + teruskan" untuk Admin Kecamatan; saat ini Admin Kabupaten melihat langsung data published semua sekolah di kabupatennya (tanpa gerbang kecamatan).
- Langkah 5: sudah berjalan secara desain (Super Admin melihat semua data published via scope penuh).

Catatan: langkah 3–4 sejalan dengan Fase 4 (workflow Admin Kecamatan/Kabupaten) yang memang belum dikerjakan.

## Kondisi yang sudah tersedia

### Aplikasi sekolah

- Upload PDF BKU dan BHP.
- Parser PDF untuk mengekstrak transaksi, tanggal, kode rekening, uraian, nominal, dan saldo.
- Editor BKU/BHP di browser.
- ARKAS memakai panel editor yang sama dengan BKU/BHP, dengan parser dan template RKAS terpisah.
- Sheet turunan dihitung dari payload BKU melalui `lib/engine.js`:
  - PAJAK
  - RO
  - REKAP TRIWULAN / REKAP SEMESTER
  - REKAP BELANJA
  - BA REKON
  - LAM BA REKON
  - SPTJM
- Export Excel, PDF, dan template lengkap tersedia.
- Login username/password dan Google OAuth tersedia sesuai konfigurasi.
- Password legacy/admin memakai hash `scrypt`.

### Fondasi wilayah dan akun

- Supabase/PostgreSQL pilot tersedia.
- Master wilayah memakai relasi `kabupaten → kecamatan → schools`.
- Dokumen project mencatat 1.058 sekolah master, 1 Super Admin, 1 Admin Kabupaten, dan 30 Admin Kecamatan.
- Scope ID kecamatan/kabupaten sudah tersedia pada akun admin.
- Reset email sekolah memakai request pending, approval/rejection, dan audit log dasar.

### Isolasi runtime dan authorization

- `payloadStore` runtime sudah dipisahkan dengan key sekolah + periode + owner session sebagai transisi dari state global.
- Upload/sync sekolah wajib memakai NPSN yang cocok dengan session.
- Admin Kecamatan dibatasi sekolah SD/SDN Negeri dalam kecamatannya.
- Admin Kabupaten dibatasi sekolah SD/SDN Negeri dan SMP Negeri dalam kabupatennya.
- Static authorization check: `node scripts/verify-authorization.js` lulus untuk 13 route.
- Test isolasi dua sekolah: `node scripts/test-isolation.js` lulus.
- Test scope regional: `node scripts/test-regional-scope.js` lulus.
- Verifikasi PAJAK: `node scripts/verify-pajak-original.js` lulus.

## Status fase

| Fase | Status | Keterangan |
|---|---|---|
| Fase 0 — Stabilisasi & keamanan dasar | Sebagian besar selesai | Git, hash password, OAuth, parser, validasi dasar tersedia. Rate-limit, security headers final, dan hardening produksi belum selesai. |
| Fase 1 — Fondasi database | Sebagian selesai | Schema, seed, users, wilayah, dan adapter Supabase tersedia. BKU/BHP belum menjadi sumber kebenaran database. |
| Fase 2A — Authorization firewall | Guard dasar selesai; finalisasi regional belum | Helper role/scope dan validasi NPSN tersedia; seluruh query/export regional belum melalui transaksi Supabase persisten. |
| Fase 2B — Isolasi runtime | Selesai sebagai transisi | Store runtime keyed sekolah/periode/session dan test dua sesi lulus; data masih hilang saat restart. |
| Fase 3A — Model periode | **Artefak lokal selesai; deploy belum** | `supabase/phase3a-period-dataset.sql`, contract adapter, dan test sudah dibuat; migration backward-aware dan immutable untuk VERIFIED/LOCKED. Tidak ada SQL live yang dijalankan. |
| Resolver periode resmi | **Selesai** | `public/periode-resolver.js` menentukan tahun, Triwulan I-IV, Semester I/II, rentang tanggal, lintas triwulan, invalid date, dan lintas tahun. Dipakai engine/exporter/frontend/server key. |
| Kuota Free/Pro lifetime | **Fondasi lokal selesai; deploy/flag belum** | `supabase/lifetime-quota.sql`, contract, dan test tersedia. Default FREE, 1 upload + 1 download seumur hidup; enforcement aktif hanya jika migration sudah deploy dan `BOSP_ENFORCE_LIFETIME_QUOTA=true`. |
| Kuota Free/Pro lifetime | **Fondasi lokal selesai; deploy/flag belum** | `supabase/lifetime-quota.sql`, contract, dan test tersedia. Default FREE, 1 upload + 1 download seumur hidup; PRO bypass kuota. Flag enforcement belum aktif. |
| Fase 3B — Persistence BKU/BHP Supabase | **Route lokal terhubung; deployment grant belum** | Upload/sync memecah dataset berdasarkan school + periode + tipe dan memakai RPC replace atomik. Jalankan `supabase/phase3b-deploy-grants.sql`; verifikasi live sebelumnya gagal karena `service_role` belum punya SELECT pada `bosp_periods`. |
| Multi-file Admin Kecamatan | **Route/UI lokal selesai; verifikasi live tertahan grant** | `/api/admin/region/upload-multi` menerima maksimal 50 PDF/50 MB, fail-closed per batch, scope Admin Kecamatan SD Negeri, lalu persist BKU/BHP per NPSN + semester. |
| Fase 3C — Golden test engine | Belum dikerjakan | Perlu pembandingan output `lib/engine.js` dengan workbook referensi. |
| Fase 4 — Workflow Admin Kecamatan/Kabupaten | Belum final | Perlu selector sekolah/periode, status sinkronisasi, rekap transaksi, dan export scoped. |
| Fase 5 — Audit, backup, hardening | Sebagian | Audit reset email ada; audit transaksi/export, backup/restore, RLS/security final belum. |
| Fase 6 — Deployment/public release | Belum | Belum boleh soft launch. |

## Hasil audit workbook vs Admin Kecamatan

Workbook referensi `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` adalah model kerja formula Excel dengan 11 sheet:

`Daftar Sekolah`, `Kode_Rekening`, `BKU`, `Pajak`, `Rekap_Semester_I`, `RO`, `Rekap Belanja`, `BA_Rekon`, `Lamp.BA_Rekon`, `SPTJM`, dan `BHP`.

Temuan gap paling penting:

1. Workbook memiliki dataset periode dan hubungan formula lintas sheet; aplikasi belum memiliki model periode persisten.
2. Workbook memilih sekolah untuk BA/LAM/SPTJM melalui NPSN; workflow Admin Kecamatan belum memiliki selector sekolah/periode yang jelas.
3. BKU/BHP masih memakai localStorage, payload runtime, dan Excel runtime; belum menjadi sumber kebenaran Supabase.
4. Ribuan formula workbook belum memiliki golden test pembanding dengan output engine.
5. BHP belum memiliki viewer/rekap regional persisten.
6. PAJAK perlu audit mapping jenis pajak, bukti setor, NTPN/NTB, dan formula sisa.
7. Export belum diaudit penuh berdasarkan role, scope, dan periode.
8. Master workbook dan master Supabase belum memiliki laporan rekonsiliasi otomatis.

Laporan lengkap: `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md`.

## Rencana kerja yang benar

### Fase 3A — Model periode dan dataset

Tetapkan entitas periode resmi:

```text
periode_id
tahun_anggaran
semester
nama_periode
status_dataset
```

Setiap dataset transaksi harus memiliki:

```text
school_id
npsn
periode_id
source_filename
source_hash
uploaded_by
uploaded_at
status
```

Status dataset minimum:

```text
DRAFT → SYNCED → VERIFIED → LOCKED
```

### Fase 3B — Migrasi BKU/BHP ke Supabase

Alur target:

```text
Sekolah upload PDF
  → parser BKU/BHP
  → validasi NPSN + periode
  → simpan transaksi atomik di Supabase
  → tandai dataset SYNCED
  → hitung sheet turunan dari DB
```

`localStorage` hanya boleh menyimpan preferensi UI. Excel tetap menjadi template import/export/laporan, bukan database transaksi bersama.

Resolver periode resmi berada di `public/periode-resolver.js` dan diuji oleh `scripts/test-period-resolver.js`. Parser, render, dan mapping transaksi tidak diubah.

### Fase 3C — Golden test

Bandingkan nilai penting workbook dan engine untuk:

- BKU dan saldo akhir.
- PAJAK dipungut/disetor/sisa.
- RO per NPSN + kode rekening.
- Rekap Semester dan selisih.
- Rekap Belanja BBJ/BMM/BMA.
- BA Rekon.
- LAM BA Rekon: KdJns, KdRO, NmRO, jumlah, selisih.
- SPTJM.
- BHP.

### Fase 4 — Workflow regional

- Daftar sekolah sesuai scope.
- Selector sekolah dan periode untuk BA/LAM/SPTJM.
- Status `BELUM SINKRON`, `SYNCED`, `VALID`, `SELISIH`, `PERLU REVIEW`.
- Rekap hanya dari transaksi tersimpan dan scope server-side.
- Export ditentukan server dari role + scope + periode.

## Keputusan yang dikunci

- Jangan memperbaiki tab regional satu per satu sebelum model periode dan sumber transaksi stabil.
- Jangan menjadikan workbook atau `current.xlsx` sebagai database multi-sekolah.
- Jangan membuat dashboard final sebelum persistence dan authorization server-side selesai.
- Dokumen BA/LAM/SPTJM adalah dokumen satu sekolah terpilih, bukan viewer baris pertama template.
- Data transaksi boleh dinolkan/dikosongkan saat belum sinkron, tetapi struktur/header/layout template harus tetap ditampilkan.
- Tab PAJAK harus mempertahankan struktur tabel template dan editor kolom pajaknya.
- KDRO LAM BA REKON harus ditampilkan satu baris per kode seperti akun sekolah.

## Referensi visual ARKAS

Sumber: `ANALISIS-STYLE-REFERENSI-ARKAS.md`.

Referensi visual berlaku sebagai rencana desain, bukan fitur yang sudah selesai:

- Target visual: navy gelap berlapis, blue royal, cyan highlight, card ber-depth, tombol glossy, tabel header royal blue, dan glow terkontrol.
- Scope visual: seluruh dashboard, bukan hanya ARKAS.
- Perubahan yang direncanakan hanya CSS pada tahap skin: background, surface, sidebar/topbar, card, tombol, tabel, border, shadow, hover, focus, icon, dan kontras teks.
- Tidak boleh mengubah parser, API, state, upload, edit data, pagination logic, export, ID HTML, urutan menu, ukuran layout, atau data.
- Warna kategori ARKAS dipertahankan sebagai semantic highlight: pink `#F4CCCC`, hijau `#D9EAD3`, kuning `#FFF2CC`, dengan penyesuaian kontras untuk tema gelap.
- Skin navy 3D ditunda sampai perubahan fungsi/data regional stabil.
- Perapihan tabel dan perubahan tab yang sudah ada harus dibedakan dari skin visual global.

## Verifikasi dasar

```powershell
cd D:\tes
node --check server.js
node --check public/app.js
node --check lib/supabase.js
node scripts/verify-authorization.js
node scripts/test-regional-scope.js
node scripts/test-isolation.js
node scripts/verify-pajak-original.js
```

E2E authenticated memerlukan environment variable uji dan tidak boleh menulis credential ke source:

```powershell
$env:E2E_USERNAME='akun-uji'
$env:E2E_PASSWORD='password-uji'
node scripts/e2e-test.js
```

## Batasan rilis

Project **belum public-ready** sampai persistence transaksi, scope semua query/export, golden test formula, audit transaksi, backup/restore, session persistence, RLS/keamanan final, dan uji silang role selesai.

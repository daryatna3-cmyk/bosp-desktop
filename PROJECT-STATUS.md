# BOSP PDF Mapper — Project Status

> **Sumber kebenaran lanjutan proyek.** Jika chat/akun berganti, baca file ini terlebih dahulu, lalu baca `HANDOVER.md` dan `ANALISIS-RILIS-STATUS-TERKINI.md`.

## Snapshot terakhir

- **Project:** BOSP PDF Mapper
- **Workspace:** `D:\tes`
- **Branch:** `master`
- **Checkpoint dokumentasi terakhir:** `90c2246 feat: publish school payloads to scoped regional viewers`
- **Status:** pilot/fondasi aktif; **belum public-ready**
- **Fase aktif:** **Fase 3 — Migrasi BKU/BHP ke Supabase** (Fase 2A & 2B selesai)

## Yang sudah selesai dan terverifikasi

### Fondasi aplikasi

- Aplikasi Express + frontend vanilla JS berjalan.
- Parser BKU/BHP/ARKAS dan engine sheet turunan tetap berjalan.
- Git repository aktif.
- Password akun legacy/admin menggunakan hash `scrypt`.
- Login username/password dan OAuth Google tersedia.

### Supabase dan wilayah

- Supabase/PostgreSQL aktif.
- Master terverifikasi: **1.058 sekolah**.
- Struktur wilayah: `kabupaten → kecamatan → schools`.
- Seed seluruh sekolah tersedia.
- Kabupaten pilot: Subang.
- Pilot awal: Kecamatan Purwadadi.

### Akun dan alur keamanan

- 1 `SUPER_ADMIN`.
- 1 `ADMIN_KABUPATEN`.
- 30 `ADMIN_KECAMATAN`.
- Scope ID admin kecamatan/kabupaten sudah tersedia.
- Admin dapat mengganti password.
- Admin dapat menautkan Google melalui OAuth.
- Akun sekolah lama dapat menautkan Google melalui Pengaturan Akun.
- Reset email sekolah menggunakan request pending + approval/rejection + audit log.
- Kecamatan user sekolah otomatis dari data sekolah; Kabupaten `Subang`; Provinsi `Jawa Barat`.
- Periode dan sumber dana tetap berasal dari metadata PDF.

### UI yang sudah selesai

- Panel Pengaturan Akun mengikuti referensi visual.
- Identitas admin tidak lagi tertimpa nama sekolah/PDF.
- Ikon topbar dan menu akun sudah diperkecil secara proporsional.
- Menu Pengaturan Akun tersedia untuk admin dan user sekolah.
- **UI role:** Admin Kabupaten/Kecamatan tetap melihat semua tab kerja (ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP) sebagai viewer read-only; sekolah tetap memiliki editor/upload. Tidak ada tab REKAP WILAYAH.

### Fase 2A — Authorization Firewall: regional scope (selesai 22/8/2026)

- Guard dasar (role / school self-scope / master deny / payload NPSN / route protection) aktif sejak checkpoint sebelumnya.
- **Endpoint regional berscope aktif:**
  - `GET /api/admin/region/schools` — daftar sekolah dalam scope admin.
  - `GET /api/admin/region/summary` — rekap ringkas wilayah (jumlah sekolah per kecamatan/kabupaten).
  - Scope: Admin Kecamatan dibatasi `kecamatan_id`, Admin Kabupaten dibatasi `kabupaten_id`, Super Admin seluruh wilayah. Sumber data: Supabase master (kabupaten → kecamatan → schools).
- `requireRegionalRead` kini mengizinkan admin regional pada endpoint scope-nya; viewer global/master (`/api/sheet/:name`) tetap default-deny untuk admin regional sampai data transaksi ada di server.
- Endpoint viewer sheet mengizinkan Admin Kabupaten/Kecamatan pada semua tab kerja: `ARKAS`, `BKU`, `PAJAK`, `REKAP TRIWULAN`, `RO`, `REKAP BELANJA`, `BA REKON`, `LAM BA REKON`, `SPTJM`, dan `BHP`.
- Data regional hanya berasal dari payload sekolah yang sudah `published` lewat `POST /api/sync-payload`; upload PDF tetap school-only.
- Filter server-side: Admin Kecamatan hanya `SD NEGERI`; Admin Kabupaten hanya `SD NEGERI` + `SMP NEGERI`; sekolah swasta tidak ditampilkan. Query NPSN dari admin regional diabaikan.
- `REKAP SEMESTER` dan `REKAP BELANJA` tetap memakai filter otomatis scope wilayah. Formula engine tidak diubah.
- `scripts/verify-authorization.js` lulus untuk **13 route**.

### Fase 2B — Isolasi transaksi (selesai 22/8/2026, langkah transisi)

- `lastPayload`/`engineCache` global dihapus → `payloadStore` (Map) di-key per NPSN sekolah; TTL 24 jam + sweep otomatis agar tidak membengkak.
- Upload & sync-payload menyimpan payload ke key sekolah session; sheet dependen (PAJAK/RO/REKAP TRIWULAN/REKAP BELANJA/BA REKON/LAM BA REKON/SPTJM) membaca payload hanya dari NPSN yang diminta.
- **Test isolasi dua user: `scripts/test-isolation.js` — 17/17 PASS** (upload A + sync B, sheet tidak saling bocor dua arah, sync ulang A tidak mengubah B, tanpa NPSN → 403).
- Perbaikan bug laten: `getEmailResetRequestById`, `updateEmailResetRequest`, `updateSupabaseUserEmail`, `createAuditLog` tidak di-export `lib/supabase.js` → endpoint admin reset email berpotensi 500 saat dipakai. Sudah di-export.
- Env baru `BOSP_CURRENT_XLSX` untuk mengarahkan file kerja admin (dipakai pengujian tanpa menyentuh `current.xlsx` asli).

## Status fase rilis

| Fase | Status | Keterangan |
|---|---|---|
| Fase 0 — Stabilisasi & keamanan dasar | Sebagian besar selesai | Git, hash password, OAuth, validasi dasar selesai; rate-limit/security headers final belum. |
| Fase 1 — Fondasi database | Sebagian selesai | Schema/seed/users/wilayah aktif; transaksi BKU/BHP belum menjadi sumber kebenaran Supabase. |
| Fase 2 — Akun multi-level | Sebagian selesai | Role/scope ID tersedia; middleware scope umum dan session persisten belum. |
| Fase 2A — Authorization Firewall | **Selesai** | Guard dasar + viewer semua tab kerja regional berscope aktif; master tetap default-deny. |
| Fase 2B — Isolasi transaksi | **Selesai (langkah transisi)** | `lastPayload`/`engineCache` diganti `payloadStore` per NPSN; test isolasi dua user 17/17 PASS. |
| Fase 3 — Migrasi BKU/BHP | **Berikutnya** | `localStorage`, memori server (payloadStore), dan Excel runtime masih dipakai. |
| Fase 4 — Dashboard role | Belum | Jangan dibuat sebelum firewall dan sumber data server-side aman. |
| Fase 5 — Audit/backup/hardening | Sebagian | Audit reset email ada; backup, RLS/security headers/rate-limit final belum. |
| Fase 6 — Deployment public | Belum | Belum boleh soft launch. |

## Blocker public release

1. Data regional yang sudah sinkron masih berada di `payloadStore` memory sebagai langkah transisi; migrasi transaksi ke Supabase diperlukan agar tetap ada setelah restart dan menjadi sumber kebenaran permanen.
2. `POST /api/sheet/:name/save` harus dibatasi hanya Super Admin untuk master sistem.
4. Data transaksi masih bergantung pada `localStorage`, memori server (`payloadStore`), dan `current.xlsx`.
5. Session masih `Map` in-memory; restart server mengakhiri session.
6. RLS belum aktif atau belum ada keputusan final backend-only vs RLS.
7. Audit log belum mencatat semua login/upload/edit/export.
8. Backup terjadwal dan uji restore belum tersedia.

## Hasil Fase 2A — Authorization Firewall (update 22/8/2026)

### Selesai

- Helper `requireRole`, `requireSuperAdmin`, `requireSchoolSelf`, `requireSchoolUpload`, `requireSchoolPayloadSelf`, `requireScopedSheetViewer`, dan `requireRegionalRead` aktif.
- Upload BKU/BHP/ARKAS hanya untuk akun sekolah aktif; identitas PDF tetap diverifikasi oleh `validatePdfSchool()`.
- Sync/export sekolah wajib membawa NPSN yang sama dengan session.
- Viewer sekolah wajib membawa NPSN session dan dilarang mengakses `DAFTAR SEKOLAH`/`KODE REKENING`.
- Save master dan settings hanya Super Admin.
- **Endpoint regional berscope aktif** (`/api/admin/region/schools` & `/api/admin/region/summary`): Admin Kecamatan/Kabupaten kini punya akses baca wilayahnya sendiri via Supabase; akses global/master tetap ditolak.
- Static test: `node scripts/verify-authorization.js` lulus untuk **13 route**.
- Syntax backend/frontend/adapter lulus.
- `scripts/test-api-flow.js` lama belum memiliki login session; setelah firewall aktif, output endpoint terlindungi 401/403 sehingga angka viewer lama kosong. Ini bukan bukti akses matrix lulus.
- **Verifikasi browser:** sesi admin perlu login ulang setelah restart server; verifikasi live seluruh tab regional belum diklaim tanpa sesi aktif. Syntax, static authorization, dan test isolasi tetap lulus.

## Hasil Fase 2B — Isolasi transaksi (selesai 22/8/2026)

- `lastPayload`/`engineCache` global diganti `payloadStore` (Map) di-key per NPSN sekolah, TTL 24 jam + sweep.
- Upload & sync-payload menyimpan payload ke key sekolah session; sheet dependen membaca payload hanya dari NPSN yang diminta (identitas sekolah = batas wajib payload).
- `scripts/test-isolation.js` — **17/17 PASS** (dua user sekolah, payload berbeda, tidak saling bocor).
- Adapter CRUD BKU/BHP Supabase (deliverable #5 Fase 2B) menjadi bagian Fase 3.

## Fase berikutnya: 3 — Migrasi BKU/BHP ke Supabase

### Tujuan

Menjadikan Supabase sumber kebenaran transaksi (bukan `localStorage`/`payloadStore` memori/`current.xlsx`), sehingga rekap wilayah dan dashboard role bisa dibangun di atas data server-side.

### Deliverable

1. Tabel transaksi `bku`/`bhp` (schema sudah ada) + adapter CRUD di `lib/supabase.js`.
2. Endpoint simpan/baca transaksi per sekolah + periode (`school_id` + `periode` sebagai key).
3. Migrasi alur upload/sync: simpan baris transaksi ke Supabase saat upload/sync, lalu baca ulang untuk sheet dependen.
4. Rekap per sekolah, kecamatan, kabupaten dihitung di server dari Supabase.
5. Fallback lokal tetap jalan bila Supabase tidak dikonfigurasi.

### Matriks minimum

| Kemampuan | Sekolah | Admin Kecamatan | Admin Kabupaten | Super Admin |
|---|---|---|---|---|
| Data sekolah sendiri | Baca/tulis | Baca sesuai kecamatan | Baca sesuai kabupaten | Semua |
| Sekolah lain | Tolak | Tolak di luar kecamatan | Tolak di luar kabupaten | Boleh |
| Reset email | Ajukan | Review kecamatan | Review kabupaten | Semua |
| Master sekolah/kode rekening | Tolak | Tolak | Tolak | Kelola |
| Export | Data sendiri | Scope kecamatan | Scope kabupaten | Semua |

## Langkah implementasi berikutnya

1. Fase 3: migrasikan payload published BKU/BHP/ARKAS ke Supabase (adapter CRUD per `school_id` + periode).
2. Pindahkan alur sinkronisasi ke Supabase dengan fallback lokal.
3. Tambahkan pagination dan persistensi viewer regional setelah sumber transaksi server-side.
4. Fase 4: dashboard berdasarkan role (hanya setelah sumber data server-side aman).

## File rujukan utama

- `server.js` — session, auth, API, endpoint sensitif, `payloadStore` per sekolah.
- `lib/supabase.js` — adapter Supabase (+ `listSchoolsInScope`, `getRegionalSummary`).
- `public/app.js` — state/UI/upload/localStorage.
- `supabase/schema.sql` — schema inti.
- `supabase/seed-all-schools.sql` — seed seluruh sekolah.
- `scripts/provision-admins.js` — provision admin.
- `scripts/verify-admins.js` — verifikasi admin.
- `scripts/verify-supabase.js` — verifikasi koneksi/master Supabase.
- `scripts/verify-authorization.js` — static verification route guard (13 route).
- `scripts/test-isolation.js` — test isolasi payload dua user sekolah (17/17 PASS).
- `scripts/test-api-flow.js` — legacy API flow; perlu login session sebelum dipakai sebagai access test.
- `ANALISIS-RILIS-PUBLIC.md` — roadmap awal.
- `ANALISIS-RILIS-STATUS-TERKINI.md` — audit rilis terbaru.
- `HANDOVER.md` — panduan akun/chat baru.

## Verifikasi dasar

```powershell
cd D:\tes
node --check server.js
node --check public/app.js
node --check lib/supabase.js
node scripts/verify-supabase.js
node scripts/verify-authorization.js
node scripts/test-isolation.js
```

Jangan menampilkan atau memasukkan secret `.env`, service role key, password sementara, atau token OAuth ke dokumentasi Git.

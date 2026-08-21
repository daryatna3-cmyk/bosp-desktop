# BOSP PDF Mapper — Project Status

> **Sumber kebenaran lanjutan proyek.** Jika chat/akun berganti, baca file ini terlebih dahulu, lalu baca `HANDOVER.md` dan `ANALISIS-RILIS-STATUS-TERKINI.md`.

## Snapshot terakhir

- **Project:** BOSP PDF Mapper
- **Workspace:** `D:\tes`
- **Branch:** `master`
- **Checkpoint dokumentasi terakhir:** `4290af1 docs: update public release readiness analysis`
- **Status:** pilot/fondasi aktif; **belum public-ready**
- **Fase aktif:** **Fase 2B — Isolasi transaksi** (Fase 2A guard dasar selesai, regional scope masih lanjutan)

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

## Status fase rilis

| Fase | Status | Keterangan |
|---|---|---|
| Fase 0 — Stabilisasi & keamanan dasar | Sebagian besar selesai | Git, hash password, OAuth, validasi dasar selesai; rate-limit/security headers final belum. |
| Fase 1 — Fondasi database | Sebagian selesai | Schema/seed/users/wilayah aktif; transaksi BKU/BHP belum menjadi sumber kebenaran Supabase. |
| Fase 2 — Akun multi-level | Sebagian selesai | Role/scope ID tersedia; middleware scope umum dan session persisten belum. |
| Fase 2A — Authorization Firewall | **Guard dasar selesai; regional scope belum** | Role guard, school self-scope, master deny, payload NPSN validation, dan route protection sudah aktif. Admin Kecamatan/Kabupaten belum mendapat viewer global; endpoint regional berscope belum dibuat. |
| Fase 2B — Isolasi transaksi | **Fase aktif berikutnya** | `lastPayload`/`engineCache` masih global per proses. |
| Fase 3 — Migrasi BKU/BHP | Belum | `localStorage`, memori server, dan Excel runtime masih dipakai. |
| Fase 4 — Dashboard role | Belum | Jangan dibuat sebelum firewall dan sumber data server-side aman. |
| Fase 5 — Audit/backup/hardening | Sebagian | Audit reset email ada; backup, RLS/security headers/rate-limit final belum. |
| Fase 6 — Deployment public | Belum | Belum boleh soft launch. |

## Blocker public release

1. `requireAuth()` baru memastikan login; belum menjadi otorisasi role + scope umum.
2. Endpoint sheet/master/export belum seluruhnya dikunci sesuai role/wilayah.
3. `POST /api/sheet/:name/save` harus dibatasi hanya Super Admin untuk master sistem.
4. `lastPayload` dan `engineCache` masih global antar-user.
5. Data transaksi masih bergantung pada `localStorage`, memori server, dan `current.xlsx`.
6. Session masih `Map` in-memory; restart server mengakhiri session.
7. RLS belum aktif atau belum ada keputusan final backend-only vs RLS.
8. Audit log belum mencatat semua login/upload/edit/export.
9. Backup terjadwal dan uji restore belum tersedia.

## Hasil Fase 2A — Authorization Firewall

### Selesai

- Helper `requireRole`, `requireSuperAdmin`, `requireSchoolSelf`, `requireSchoolUpload`, `requireSchoolPayloadSelf`, dan `requireScopedSheetViewer` aktif.
- Upload BKU/BHP/ARKAS hanya untuk akun sekolah aktif; identitas PDF tetap diverifikasi oleh `validatePdfSchool()`.
- Sync/export sekolah wajib membawa NPSN yang sama dengan session.
- Viewer sekolah wajib membawa NPSN session dan dilarang mengakses `DAFTAR SEKOLAH`/`KODE REKENING`.
- Save master dan settings hanya Super Admin.
- Admin regional belum diberi akses global secara sengaja; default-deny menunggu endpoint regional berscope.
- Static test: `node scripts/verify-authorization.js` lulus untuk 11 route.
- Syntax backend/frontend/adapter lulus.
- `scripts/test-api-flow.js` lama belum memiliki login session; setelah firewall aktif, output endpoint terlindungi 401/403 sehingga angka viewer lama kosong. Ini bukan bukti akses matrix lulus.

### Belum selesai

- Endpoint viewer/rekap khusus Admin Kecamatan/Kabupaten berbasis `kecamatan_id`/`kabupaten_id`.
- Isolasi `lastPayload` dan `engineCache` per sekolah/periode.

## Fase berikutnya: 2B — Isolasi transaksi

### Tujuan

Menghilangkan data transaksi global per proses dan menjadikan identitas sekolah/periode sebagai batas wajib di setiap payload.

### Deliverable

1. Ganti `lastPayload`/`engineCache` global dengan store keyed by `school_id + periode` sebagai langkah transisi.
2. Tambahkan `school_id`, `periode`, dan pemilik session pada payload upload/sync.
3. Tolak payload tanpa identitas sekolah yang cocok dengan session.
4. Pastikan sheet turunan membaca payload milik session yang benar.
5. Siapkan adapter CRUD BKU/BHP Supabase sebagai sumber kebenaran berikutnya.
6. Test dua user upload bersamaan tanpa saling melihat data.

### Lanjutan setelah 2B

Setelah transaksi terisolasi, buat endpoint viewer/rekap Admin Kecamatan/Kabupaten berbasis `kecamatan_id`/`kabupaten_id`, lalu lanjutkan migrasi penuh BKU/BHP ke Supabase.

### Matriks minimum

| Kemampuan | Sekolah | Admin Kecamatan | Admin Kabupaten | Super Admin |
|---|---|---|---|---|
| Data sekolah sendiri | Baca/tulis | Baca sesuai kecamatan | Baca sesuai kabupaten | Semua |
| Sekolah lain | Tolak | Tolak di luar kecamatan | Tolak di luar kabupaten | Boleh |
| Reset email | Ajukan | Review kecamatan | Review kabupaten | Semua |
| Master sekolah/kode rekening | Tolak | Tolak | Tolak | Kelola |
| Export | Data sendiri | Scope kecamatan | Scope kabupaten | Semua |

## Langkah implementasi berikutnya

1. Mulai Fase 2B: isolasi `lastPayload` dan `engineCache` berdasarkan sekolah/periode.
2. Tambahkan test dua session sekolah dengan payload berbeda.
3. Setelah isolasi lulus, buat endpoint regional berscope untuk Admin Kecamatan/Kabupaten.
4. Lanjutkan migrasi CRUD BKU/BHP ke Supabase.

## File rujukan utama

- `server.js` — session, auth, API, endpoint sensitif.
- `lib/supabase.js` — adapter Supabase.
- `public/app.js` — state/UI/upload/localStorage.
- `supabase/schema.sql` — schema inti.
- `supabase/seed-all-schools.sql` — seed seluruh sekolah.
- `scripts/provision-admins.js` — provision admin.
- `scripts/verify-admins.js` — verifikasi admin.
- `scripts/verify-supabase.js` — verifikasi koneksi/master Supabase.
- `scripts/verify-authorization.js` — static verification route guard Fase 2A.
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
```

Jangan menampilkan atau memasukkan secret `.env`, service role key, password sementara, atau token OAuth ke dokumentasi Git.

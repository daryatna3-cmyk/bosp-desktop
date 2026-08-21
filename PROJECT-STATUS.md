# BOSP PDF Mapper — Project Status

> **Sumber kebenaran lanjutan proyek.** Jika chat/akun berganti, baca file ini terlebih dahulu, lalu baca `HANDOVER.md` dan `ANALISIS-RILIS-STATUS-TERKINI.md`.

## Snapshot terakhir

- **Project:** BOSP PDF Mapper
- **Workspace:** `D:\tes`
- **Branch:** `master`
- **Checkpoint dokumentasi terakhir:** `4290af1 docs: update public release readiness analysis`
- **Status:** pilot/fondasi aktif; **belum public-ready**
- **Fase aktif:** **Fase 2A — Authorization Firewall**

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
| Fase 2A — Authorization Firewall | **Fase aktif berikutnya** | Belum dimulai implementasinya. |
| Fase 2B — Isolasi transaksi | Belum | `lastPayload`/`engineCache` masih global per proses. |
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

## Fase aktif: 2A — Authorization Firewall

### Tujuan

Backend harus menentukan siapa boleh membaca/menulis apa. Dashboard tidak boleh menjadi satu-satunya pengaman.

### Deliverable

1. `requireRole(...roles)`.
2. `requireSchoolSelf()`.
3. `requireRegionalScope()` untuk Admin Kecamatan/Kabupaten.
4. Scope diturunkan dari session/database, bukan dari `npsn` bebas di body/query.
5. Kunci endpoint sheet, settings, save, upload, sync, dan export.
6. Super Admin menjadi satu-satunya role pengelola master sistem.
7. Test matrix lintas role dan wilayah.

### Matriks minimum

| Kemampuan | Sekolah | Admin Kecamatan | Admin Kabupaten | Super Admin |
|---|---|---|---|---|
| Data sekolah sendiri | Baca/tulis | Baca sesuai kecamatan | Baca sesuai kabupaten | Semua |
| Sekolah lain | Tolak | Tolak di luar kecamatan | Tolak di luar kabupaten | Boleh |
| Reset email | Ajukan | Review kecamatan | Review kabupaten | Semua |
| Master sekolah/kode rekening | Tolak | Tolak | Tolak | Kelola |
| Export | Data sendiri | Scope kecamatan | Scope kabupaten | Semua |

## Langkah implementasi berikutnya

1. Tambahkan helper authorization di `server.js`.
2. Definisikan role dan scope dari `req.session.user`.
3. Kunci endpoint master: `GET /api/sheet/:name`, `POST /api/sheet/:name/save`, `GET /api/settings`.
4. Kunci endpoint export berdasarkan role/scope.
5. Tambahkan test akses: sekolah A/B, kecamatan A/B, kabupaten, Super Admin.
6. Setelah firewall lulus, lanjutkan Fase 2B isolasi transaksi.

## File rujukan utama

- `server.js` — session, auth, API, endpoint sensitif.
- `lib/supabase.js` — adapter Supabase.
- `public/app.js` — state/UI/upload/localStorage.
- `supabase/schema.sql` — schema inti.
- `supabase/seed-all-schools.sql` — seed seluruh sekolah.
- `scripts/provision-admins.js` — provision admin.
- `scripts/verify-admins.js` — verifikasi admin.
- `scripts/verify-supabase.js` — verifikasi koneksi/master Supabase.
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

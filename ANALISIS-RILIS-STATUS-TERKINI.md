# ANALISIS RILIS — STATUS TERKINI

## Kesimpulan eksekutif

Fondasi akun dan master wilayah sudah maju, tetapi aplikasi **belum siap dipisah menjadi dashboard publik**. Pagar akses backend harus dikunci lebih dulu.

Prioritas rilis saat ini:

```text
1. Middleware role + scope dan kunci endpoint
2. Pisahkan state transaksi per user / migrasikan BKU-BHP ke Supabase
3. Baru buat dashboard Sekolah, Kecamatan, Kabupaten, Super Admin
4. Uji matriks akses dan hardening
5. Finalisasi style per dashboard
6. Deployment dan soft launch
```

## Bukti kondisi aktual

- Supabase terhubung dan berisi **1.058 sekolah**.
- Schema sudah memiliki `kabupaten`, `kecamatan`, `schools`, `users`, `bku`, `bhp`, `audit_log`.
- Seed seluruh sekolah dan relasi wilayah sudah tersedia.
- Akun admin sudah diprovision: 1 Super Admin, 1 Admin Kabupaten, 30 Admin Kecamatan.
- Password legacy dan akun admin sudah menggunakan format hash `scrypt`.
- Reset email sekolah memakai request pending, approval/rejection, dan audit log.
- Linking Google admin/sekolah sudah tersedia.
- Repository Git aktif dan kode JavaScript lulus syntax check.

## Status roadmap

| Fase | Status | Catatan |
|---|---|---|
| Fase 0 — Stabilisasi & keamanan dasar | **Sebagian besar selesai** | Git, hash password, cleanup, OAuth dan validasi dasar sudah ada. Rate-limit login dan security headers belum menjadi hardening final. |
| Fase 1 — Fondasi database | **Sebagian selesai** | Supabase/schema/seed/users/wilayah sudah ada. Transaksi BKU/BHP masih berjalan melalui `localStorage`, `lastPayload`, dan Excel runtime; belum menjadi sumber kebenaran DB. |
| Fase 2 — Akun multi-level | **Sebagian selesai, blocker rilis** | Role dan scope ID sudah ada, tetapi middleware hanya memeriksa login. Scope belum diterapkan sebagai pembatas umum pada endpoint. Session masih `Map` in-memory. |
| Fase 3 — Migrasi transaksi | **Belum selesai** | Belum ada CRUD BKU/BHP Supabase per sekolah dan periode. Edit manual masih lokal; restart browser/server dapat memutus sumber data kerja. |
| Fase 4 — Dashboard admin | **Belum dimulai** | Belum aman dibuat sebelum endpoint data dan rekap sudah memiliki scope server-side. |
| Fase 5 — Audit/backup/hardening | **Sebagian selesai** | Audit log tersedia untuk reset email. Backup terjadwal, restore test, RLS, rate-limit, security headers, dan penghapusan runtime write ke Excel belum selesai. |
| Fase 6 — Public release | **Belum siap** | Deployment publik, HTTPS, production env, uji silang role, backup/restore, dan soft launch belum dilakukan. |

## Temuan blocker rilis

### 1. Authenticated belum berarti authorized

`requireAuth()` hanya memastikan cookie session valid. Banyak endpoint setelahnya belum memeriksa role atau scope:

- `GET /api/sheets`
- `GET /api/sheet/:name`
- `POST /api/sheet/:name/save`
- `GET /api/settings`
- `POST /api/export-full`
- `POST /api/export-excel`
- `POST /api/export-pdf`
- `POST /api/export-arkas`
- `POST /api/sync-payload`

Risiko terbesar: user sekolah atau admin wilayah dapat meminta sheet/master data yang tidak sesuai kewenangannya, dan endpoint `sheet/:name/save` saat ini dapat menulis `DAFTAR SEKOLAH` atau `KODE REKENING` hanya dengan bermodal session login.

### 2. Payload transaksi masih global per proses Node

Server masih menyimpan:

```js
let lastPayload = null;
let engineCache = null;
```

Akibatnya data BKU/BHP terakhir yang di-upload satu user berpotensi dipakai saat user lain membuka sheet turunan. Ini tidak boleh dibawa ke public multi-user.

### 3. Workbook lokal masih menjadi sumber runtime

- Browser menyimpan data kerja di `localStorage`.
- `current.xlsx` masih digunakan untuk master dan endpoint sheet.
- Tulis Excel belum menjadi operasi database yang terisolasi per sekolah.
- Restart server/browser belum menjamin transaksi tersedia kembali dari database.

### 4. RLS belum diaktifkan

Schema secara eksplisit menyatakan RLS belum diaktifkan karena akses masih melalui server API. Ini masih dapat diterima untuk pilot internal, tetapi sebelum public release perlu diputuskan salah satu:

- semua akses database wajib melalui backend teruji + service role yang tidak pernah masuk browser; atau
- aktifkan RLS dan gunakan policy berbasis user/scope.

### 5. Session belum persisten

Session masih berada di `Map` memori proses Node. Restart server akan mengeluarkan semua user dan pending OAuth. Untuk produksi perlu session store persisten atau token/session strategy yang aman dengan rotasi dan pencabutan.

### 6. Audit log belum menyeluruh

Audit log baru dipakai pada proses reset email. Belum ada catatan konsisten untuk:

- login/logout;
- upload PDF;
- perubahan BKU/BHP;
- perubahan master sekolah;
- perubahan akun/admin;
- export data.

## Matriks akses yang harus dikunci sebelum dashboard

| Area | Sekolah | Admin Kecamatan | Admin Kabupaten | Super Admin |
|---|---|---|---|---|
| Data sekolah sendiri | Baca/tulis | Baca dalam kecamatan | Baca dalam kabupaten | Baca/tulis sesuai fungsi |
| Sekolah lain | Tolak | Hanya kecamatannya | Hanya kabupatennya | Semua |
| Upload PDF | Sekolah sendiri | Sesuai kebijakan, bukan default | Sesuai kebijakan, bukan default | Sesuai kebijakan |
| Reset email | Ajukan | Review kecamatannya | Review kabupatennya | Semua |
| Master sekolah/wilayah | Tidak | Baca terbatas | Baca/kelola sesuai kebijakan | Kelola |
| Pengaturan sistem | Tidak | Tidak | Tidak | Ya |
| Export rekap | Data sendiri | Scope kecamatan | Scope kabupaten | Semua |
| Tulis `DAFTAR SEKOLAH`/kode rekening | Tidak | Tidak | Tidak | Ya |

## Fase berikutnya yang direkomendasikan

### Fase 2A — Authorization Firewall

Deliverable:

1. `requireRole(...roles)`.
2. `requireSchoolSelf()`.
3. `requireRegionalScope()` untuk kecamatan/kabupaten.
4. Derivasi `school_id`, `kecamatan_id`, dan `kabupaten_id` dari session/database, bukan dari body/query user.
5. Kunci endpoint sheet/master/export berdasarkan matriks akses.
6. Tolak semua akses default dan buka hanya yang tercantum.
7. Test matrix: sekolah A tidak dapat membaca/menulis sekolah B; admin kecamatan A tidak dapat melihat kecamatan B; admin kabupaten dapat melihat seluruh scope Subang; Super Admin dapat melihat semuanya.

### Fase 2B — Isolasi transaksi

Deliverable:

1. Hilangkan ketergantungan `lastPayload` global.
2. Simpan BKU/BHP dengan `school_id + periode + source_filename`.
3. Query sheet turunan berdasarkan session dan periode.
4. Jangan menerima `npsn` sebagai otoritas akses dari client.

### Fase 3 — Migrasi transaksi ke Supabase

Setelah firewall dasar selesai, buat API CRUD `bku`/`bhp`, sinkronisasi upload, edit manual, dan export dari DB. Setelah itu `localStorage` hanya boleh menyimpan preferensi UI seperti tema, bukan data kerja.

### Fase 4 — Dashboard berbasis role

Baru setelah endpoint terisolasi:

- dashboard sekolah;
- dashboard admin kecamatan;
- dashboard admin kabupaten;
- dashboard Super Admin.

Dashboard harus menjadi lapisan tampilan dari aturan backend, bukan pengganti otorisasi backend.

## Keputusan rilis

Status saat ini: **belum public-ready**.

Keputusan teknis: **mulai implementasi dari Fase 2A — Authorization Firewall**, bukan dari style dan bukan langsung membuat dashboard terpisah.

Definition of Done Fase 2A:

- Tidak ada endpoint sensitif yang hanya dilindungi login tanpa role/scope.
- User sekolah tidak dapat membaca atau menulis data sekolah lain.
- Admin Kecamatan dibatasi `kecamatan_id`.
- Admin Kabupaten dibatasi `kabupaten_id`.
- Super Admin menjadi satu-satunya role pengelola master sistem.
- Test silang role lulus.
- Tidak ada perubahan data produksi tanpa audit/rollback plan.

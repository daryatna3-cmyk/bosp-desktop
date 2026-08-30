# Audit Status Tahap 1–5 — BOSP PDF Mapper

Tanggal audit: **2026-08-28**  
Baseline kode: **`faea5b7 fix: batch regional queries and share recap filter`**  
Workspace: `D:\tes`

## Kesimpulan eksekutif

Perasaan bahwa banyak bagian sudah selesai itu benar untuk **fondasi pilot dan workflow regional**. Namun, lima tahap belum semuanya selesai jika definisinya adalah **production-ready**.

| Tahap | Status audit | Kesimpulan |
|---|---|---|
| 1. Authorization Firewall | **Sebagian besar ada, belum final** | Guard role/scope utama sudah diterapkan dan test statis lulus. Masih ada gap export regional, verifikasi yang self-asserted, RLS nonaktif, dan audit silang endpoint belum lengkap. |
| 2. Golden Test Engine | **Belum selesai** | Ada test numerik ad-hoc untuk beberapa sheet, tetapi belum ada golden harness yang membandingkan output engine terhadap workbook referensi. |
| 3. DB-first | **Sebagian selesai** | Persistence BKU/BHP dan adapter Supabase sudah terhubung. Viewer masih bergantung pada `payloadStore`; localStorage, `current.xlsx`, dan payload client masih dipakai. |
| 4. Workflow Kecamatan → Kabupaten | **Sebagian selesai** | Forward `SYNCED → VERIFIED` sudah ada dan Admin Kabupaten membaca `VERIFIED/LOCKED`. Namun `LOCKED` belum punya endpoint, tidak ada approval Kabupaten, dan UI masih satu tombol Sinkron/forward. |
| 5. Audit, backup, hardening | **Sebagian kecil** | Audit log, backup manual, batas upload, dan scrypt tersedia. Audit menyeluruh, restore test, session persistence, RLS, rate-limit, security headers, serta upload signature check belum selesai. |

**Posisi project:** pilot internal yang sudah berfungsi, bukan project kosong; belum layak public release.

---

# 1. Authorization Firewall

## Yang sudah ada

Guard di `server.js` yang sudah teridentifikasi:

- `requireAuth` untuk session API.
- `requireRole(...)` dan `requireSuperAdmin`.
- `requireSchoolSelf` dan `requireSchoolPayloadSelf`.
- `requireSchoolUpload`.
- `requireSchoolOrSuperAdmin` untuk `/api/sheets`.
- `requireScopedSheetViewer` untuk master, viewer regional, dan NPSN sekolah.
- `requireRegionalRead` untuk Admin Kecamatan/Kabupaten/Super Admin.
- `requireRegionalUpload` yang membatasi upload/forward regional ke Admin Kecamatan.
- Validasi NPSN PDF terhadap session.
- Review reset email berdasarkan scope admin.

Scope regional diturunkan dari session (`kecamatanId`/`kabupatenId`), bukan dijadikan otoritas dari input client. Input NPSN hanya boleh memilih data di dalam scope dan ditolak jika keluar scope.

Endpoint master `DAFTAR SEKOLAH`/`KODE REKENING` dan save master dibatasi ke Super Admin.

## Test yang lulus pada audit ini

Perintah test inti dijalankan langsung pada baseline kode dan menghasilkan `FAILED=0` untuk 11 script berikut:

```text
verify-authorization
test-regional-scope
test-isolation
verify-pajak-original
test-phase3a
test-transaction-adapter
test-period-resolver
test-lifetime-quota
test-regional-upload
test-phase3b-sql
verify-regional-empty
```

`verify-authorization` melaporkan `checkedRoutes: 13`, `checkedHelpers: 8`, dan `failures: []`.

## Kekurangan yang masih ada

1. **Export regional belum tersedia sebagai export scoped.** Route export yang ada memakai guard akun sekolah/Super Admin; Admin Kecamatan/Kabupaten tidak memiliki route export regional sendiri.
2. **Scope query sudah banyak aman, tetapi audit matriks endpoint/export belum menyeluruh.** Test statis bukan pengganti uji silang semua role terhadap semua route.
3. **RLS Supabase belum aktif.** Keamanan masih bergantung pada backend + service role.
4. **Session masih in-memory.** Perubahan scope akun baru efektif setelah login ulang dan seluruh session hilang saat restart.
5. **Verifikasi Kecamatan masih self-asserted.** Admin Kecamatan dapat meneruskan dataset; belum ada approval atau review terpisah oleh Admin Kabupaten.

---

# 2. Golden Test Engine

## Yang sudah ada

- Test adapter, resolver periode, isolasi, PAJAK, regional scope, dan kontrak SQL.
- `test-api-flow.js` memiliki assertion angka/cell untuk sebagian RO, BA REKON, LAM BA REKON, dan SPTJM.
- `e2e-test.js` memiliki assertion untuk sebagian saldo BKU, kode rekening, BHP, dan output export.
- Test isolasi menguji agar payload antar sekolah tidak bocor.

## Kekurangan utama

**Golden Test Engine Fase 3C belum dibuat.** Tidak ditemukan harness fixture yang:

1. memakai workbook referensi sebagai expected output otoritatif;
2. menjalankan payload BKU/BHP yang sama melalui `lib/engine.js`;
3. membandingkan nilai penting per sheet dengan toleransi/normalisasi yang terdokumentasi;
4. menghasilkan laporan diff yang dapat direview.

Coverage yang belum memiliki assertion numerik golden yang lengkap:

- PAJAK.
- REKAP SEMESTER/REKAP TRIWULAN.
- REKAP BELANJA.
- BHP regional.
- Kombinasi periode dan status dataset.

`REKAP BELANJA` secara khusus belum memiliki test live numerik yang memeriksa hasil agregasi terhadap workbook referensi.

## Kesimpulan tahap 2

Tahap ini **belum disentuh sebagai golden test formal**. Test yang ada berguna sebagai regression/contract test, tetapi belum menjamin angka engine sama dengan workbook referensi pada seluruh sheet.

---

# 3. DB-first

## Yang sudah berjalan

Adapter Supabase sudah dipakai untuk:

- membuat/membaca periode;
- replace atomik dataset BKU/BHP melalui RPC;
- membaca payload regional;
- forward status dataset;
- membaca master kabupaten/kecamatan/sekolah;
- akun/user, reset email, audit dasar, dan quota.

Route persistence yang terhubung mencakup sinkron sekolah, upload multi-file regional, koreksi regional, dan forward/sync regional.

## Sisa ketergantungan non-DB

### `payloadStore` server

Viewer masih menggunakan `payloadStore` `Map` in-memory sebagai cache/sumber runtime. Cache memiliki TTL dan hilang ketika server restart. Supabase dipakai untuk mengisi ulang sebagian alur regional, tetapi runtime belum sepenuhnya DB-first.

### `localStorage` browser

`public/app.js` masih memiliki `persistWorkbook()` dan `restoreWorkbook()` yang menyimpan meta, BKU, BHP, ARKAS, status upload, edit viewer, dan staging regional. Untuk pilot ini berguna sebagai fallback, tetapi belum sesuai target DB-first penuh.

### `current.xlsx`

Masih digunakan untuk:

- master `DAFTAR SEKOLAH` dan `KODE REKENING`;
- operasi save master;
- basis `export-full`;
- sebagian engine/template runtime.

### Export masih menerima payload client

Route export membaca data dari body/payload yang dikirim browser, bukan mengambil state transaksi resmi dari Supabase berdasarkan session + periode. Ini membuka risiko hasil export tidak sama dengan data yang tersimpan di DB.

### Session

Session masih disimpan pada `Map` process Node. Restart server mengeluarkan user dan menghilangkan state runtime.

## Kesimpulan tahap 3

Persistence Supabase **sudah terhubung**, tetapi migrasi ke DB-first penuh **belum selesai**.

---

# 4. Workflow Admin Kecamatan → Admin Kabupaten

## Yang sudah ada

Transisi yang tersedia:

```text
DRAFT → SYNCED → VERIFIED → LOCKED
```

Alur aktual:

- Sekolah sinkron menghasilkan dataset `SYNCED`.
- Admin Kecamatan dapat forward dataset menjadi `VERIFIED`.
- Admin Kabupaten membaca dataset berstatus `VERIFIED` atau `LOCKED`.
- Super Admin dapat membaca scope yang lebih luas.
- Admin Kabupaten live sudah terbukti dapat membaca data regional yang sesuai scope.

## Kekurangan yang masih ada

1. **Tidak ada endpoint untuk mencapai `LOCKED`.** Status ada di kontrak/SQL, tetapi route penguncian belum tersedia.
2. **Tidak ada approval Kabupaten.** `VERIFIED` diterapkan oleh Admin Kecamatan; belum ada proses review/approve terpisah.
3. **UI masih satu tombol Sinkron.** Belum ada pemisahan yang eksplisit antara:
   - simpan staging;
   - verifikasi;
   - teruskan ke Kabupaten;
   - kunci dataset.
4. **Forward masih implisit/batch.** Tombol Sinkron dapat meneruskan semua dataset `SYNCED` dalam scope Admin Kecamatan, bukan memilih dataset/sekolah/periode secara jelas.
5. **Status workflow belum ditampilkan konsisten.** Rekap sudah memiliki status seperti `VALID`/`BELUM SINKRON`, tetapi dashboard status `SYNCED`, `VERIFIED`, `SELISIH`, `PERLU REVIEW`, dan `LOCKED` belum menjadi UI workflow lengkap.
6. **Admin Kabupaten read-only.** Belum ada fungsi review/approval/lock atau export regional resmi.

## Kesimpulan tahap 4

Gerbang baca Kabupaten terhadap data `VERIFIED/LOCKED` **sudah ada**, tetapi workflow bisnis end-to-end belum selesai.

---

# 5. Audit, Backup, dan Hardening

## Yang sudah ada

- Tabel `audit_log` dan helper `createAuditLog()` tersedia.
- Audit reset email sudah tercatat.
- Backup manual database tersedia sebagai snapshot.
- Backup XLSX sebelum migrasi password tersedia.
- Upload memakai memory storage.
- Batas upload file dan batch regional tersedia.
- Validasi ekstensi/MIME PDF tersedia.
- Password memakai scrypt.
- Guard role/scope dan validasi NPSN tersedia.

## Kekurangan audit log

`createAuditLog()` belum dipakai secara menyeluruh. Belum ada audit konsisten untuk:

- login sukses/gagal;
- register;
- upload PDF;
- sinkronisasi/forward;
- edit BKU/BHP;
- export Excel/PDF;
- perubahan master;
- perubahan akun/password/Google;
- konsumsi quota.

## Kekurangan backup/restore

- Backup yang ada masih snapshot manual satu kali.
- Tidak ada script restore database.
- Tidak ada test restore yang tercatat.
- Tidak ada jadwal backup/retensi otomatis.
- Backup belum dibuktikan dapat dipulihkan ke environment terpisah.

## Kekurangan hardening produksi

1. RLS belum diaktifkan dan tidak ditemukan policy SQL.
2. Tidak ada rate limit untuk login, register, reset email, upload, dan sync.
3. Tidak ada security headers lengkap seperti Helmet/CSP/HSTS/X-Frame-Options/X-Content-Type-Options.
4. Cookie session belum memakai atribut `Secure`.
5. Session store belum persisten.
6. Upload belum memeriksa magic bytes `%PDF-`; masih mengandalkan ekstensi/MIME.
7. Belum ada antivirus/content scan.
8. Belum ada uji keamanan production, brute-force, dan akses silang menyeluruh.

## Kesimpulan tahap 5

Tahap audit/backup/hardening baru memiliki **fondasi awal**, belum memenuhi Definition of Done production.

---

# Prioritas kekurangan yang paling penting

## P0 — sebelum public atau data sensitif digunakan luas

1. Aktifkan/validasi model RLS atau pastikan backend authorization diaudit menyeluruh dengan threat model yang jelas.
2. Tambahkan rate limit login/upload/reset.
3. Buat session store persisten dan cookie `Secure` untuk HTTPS.
4. Buat backup otomatis + restore test.
5. Hentikan export berbasis payload client; export harus mengambil data scoped dari DB.

## P1 — agar workflow bisnis selesai

1. Pisahkan tombol/route staging, verifikasi, forward, dan lock.
2. Tambahkan approval Admin Kabupaten sesuai keputusan bisnis.
3. Tambahkan endpoint `LOCKED` dengan aturan immutable.
4. Tambahkan status workflow dan filter periode/sekolah yang eksplisit.
5. Tambahkan export regional scoped.

## P2 — untuk menjaga akurasi hasil

1. Buat golden fixture dari workbook referensi.
2. Tambahkan comparison numerik PAJAK, Rekap Semester, Rekap Belanja, dan BHP.
3. Tambahkan diff report untuk setiap sheet.

## Kesimpulan akhir

Project saat ini sudah **berfungsi sebagai pilot regional** dan tidak perlu mengulang pekerjaan fondasi dari nol. Perasaan bahwa banyak bagian sudah beres memang benar untuk fitur operasional dan test kontrak.

Yang masih kurang bukan terutama UI dasar, tetapi lapisan yang membuatnya aman dan siap produksi:

```text
DB-first penuh
+ golden test formal
+ workflow approval/lock
+ audit menyeluruh
+ backup/restore teruji
+ hardening keamanan
```

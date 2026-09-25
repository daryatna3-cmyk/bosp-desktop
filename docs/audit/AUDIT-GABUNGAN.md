# AUDIT GABUNGAN — BOSP PDF Mapper

**Satu dokumen audit untuk seluruh riwayat pemeriksaan project.**

Dokumen ini menggantikan seluruh dokumen audit yang sebelumnya tersebar. Isi setiap audit dimuat **apa adanya** (tidak diringkas) agar tidak ada temuan yang hilang; hanya judulnya diturunkan satu tingkat supaya hierarki tetap rapi.

> Sumber tunggal untuk riwayat audit. Audit baru ditambahkan sebagai bagian baru di dokumen ini, bukan sebagai file terpisah. Status terbaru per temuan ada di blueprint `BOSP-PROJECT-CANONICAL-PLAN.md`.
>
> 🧭 **BUKAN sumber status — disisir & disinkronkan 2026-09-21.** Isi dokumen ini dimuat **apa adanya sebagai riwayat pemeriksaan**, jadi label *"OPEN"/"Belum diaudit"/"BLOCKED"* di dalamnya **menggambarkan keadaan pada tanggal audit itu**, bukan keadaan sekarang. Status resmi per pekerjaan **hanya** di `../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7**; aturan membacanya di `../README.md` **§6.0**. Titik-titik yang paling menyesatkan sudah **ditandai koreksinya** pada 2026-09-21. Perlu dicatat juga: bagian audit yang lebih baru **sudah menarik kembali** beberapa klaim bagian lama (mis. panel Notifikasi & Review PDF di addendum 2026-09-07; klaim `--role-audit` di baris 4095) — yang **terbaru** yang berlaku.
>
> **Catatan pembacaan:** rujukan antar-berkas di dalam teks (misalnya `docs/audit/AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`) menunjuk ke bagian yang kini berada di dokumen ini juga, dengan judul bagian yang sama. Berkas aslinya sudah tidak ada, tetapi isinya utuh di sini dan masih tersimpan di riwayat Git.

---

## Daftar isi

| Urutan | Audit | Fokus |
|---|---|---|
| 1 | `AUDIT-SINKRON-2026-09-01.md` | Sinkronisasi dokumen vs project |
| 2 | `AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md` | Jalur periode admin |
| 3 | `WEB-AUDIT-2026-09-01.md` | Audit web |
| 4 | `WEB-AUDIT-SEKOLAH-2026-09-01.md` | Audit web akun sekolah |
| 5 | `AUDIT-E2E-ROLE-HANDOVER-2026-09-02.md` | E2E & handover lintas role |
| 6 | `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md` | Riwayat chat vs project |
| 7 | `AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md` | Blueprint vs project |
| 8 | `AUDIT-RIWAYAT-CHAT-VS-PROJECT-2026-09-04.md` | Riwayat chat vs project |
| 9 | `AUDIT-DARK-THEME-VS-REFERENCE-2026-09-05.md` | Tema gelap vs referensi |
| 10 | `AUDIT-WEB-STEP7-8-2026-09-06.md` | Web STEP 7–8 |
| 11 | `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md` | Riwayat chat vs project |
| 12 | `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md` | Review PDF & cetak |
| 13 | `AUDIT-ADMIN-DOWNLOAD-2026-09-08.md` | Admin download |
| 14 | `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-10.md` | **Bug riwayat BHP/BKU + verifikasi browser** |
| 15 | `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md` | Workbook vs admin kecamatan |
| 16 | `AUDIT-MULTI-FILE-PDF-SEBELUM-IMPLEMENTASI.md` | Multi-file PDF |
| 17 | `LAPORAN-BANDING-BARIS-BKU-BHP-2026-08-26.md` | Banding baris BKU/BHP |
| 18 | `findings-role-switch-audit.md` | Perpindahan role |
| 19 | `audit_kec_notes.md` | Catatan admin kecamatan |
| 20 | `audit_superadmin_notes.md` | Catatan super admin |
| 21 | `audit_report.md` | Laporan audit |
| 22 | `audit_rolling_findings.md` | Temuan bergulir |
| 23 | `_progress.md` | Catatan progres |
| 24 | `_sa_rolling.md` | Catatan bergulir super admin |
| 25 | `_sub_darktheme_findings.md` | Temuan tema gelap |
| 26 | `bug_repro_findings.md` (root) | Reproduksi bug riwayat |
| 27 | `bosp-verifikasi-findings.md` (root) | Verifikasi kertas kerja BOSP |
| 28 | `AUDIT-JALUR-SIMPAN-BKU-2026-09-14.md` | **Jalur simpan/upload BKU — pemotongan 1000 baris saat dibaca** — ✅ **DITUTUP 100%** (perbaikan `916e54d`, penjaga `scripts/test-supabase-rest-pagination.js`) |
| 29 | `AUDIT-PEMOTONGAN-DAFTAR-SEKOLAH-2026-09-14.md` | **Daftar sekolah juga dipotong di 1000** — diukur: **0 sekolah kerja hilang** (ADMIN_KECAMATAN 839/839, ADMIN_KABUPATEN 915/915); 58 baris ekor master yang dikecualikan. **Risiko laten, bukan kerugian berjalan** |

**Status temuan terbaru (2026-09-14) ada di bagian 28 — ✅ DITUTUP 100%.**

---

# Bagian I — Seluruh riwayat audit

Diurutkan kronologis.

## docs/audit/AUDIT-SINKRON-2026-09-01.md

> Sumber: `docs/audit/AUDIT-SINKRON-2026-09-01.md` · 9932 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Sinkronisasi Project — BOSP PDF Mapper

Tanggal audit: 2026-09-01
Workspace: `D:\tes`
Mode: **read-only** — tidak ada perubahan source, database, deployment, atau data.

---

### 1. Ringkasan eksekutif

**Kesimpulan: project sehat dan klaim dokumen status terverifikasi benar.** Semua test lokal yang diklaim PASS di `PROJECT-STATUS-AKTUAL.md` dan `STATUS-COMPARE-2026-09-01.md` **berhasil dijalankan ulang dan lulus semua** pada HEAD aktual. Supabase live terverifikasi (1.058 sekolah, sesuai klaim). Tidak ada modifikasi file tracked (working tree CLEAN).

Yang ditemukan bukan kerusakan kode, melainkan **drift dokumentasi/versi** (HEAD dokumen tertinggal, dokumen audit terbaru belum di-commit, `.env.example` tidak lengkap) dan **beberapa temuan fungsional terbuka** yang sudah terdokumentasi di WEB-AUDIT namun belum diselesaikan (inkonsistensi REKAP SEMESTER antar-role, teks tahun BA REKON, nomor SPTJM kosong).

---

### 2. Verifikasi klaim dokumen vs kondisi nyata

#### 2.1 Git

| Item | Klaim dokumen | Kondisi aktual | Status |
|---|---|---|---|
| Branch | master | master | OK |
| HEAD | `ecc45ff` (PROJECT-STATUS-AKTUAL, STATUS-COMPARE) | **`78e8082` docs: align project status with latest E2E gates** | DRIFT 1 commit |
| Working tree tracked | CLEAN | CLEAN (tidak ada modified tracked) | OK |
| `HANDOVER.md` | HEAD `e902746`, tgl 2026-08-30 | ketinggalan 3 commit | DRIFT (sudah dicatat historis di STATUS-COMPARE) |

#### 2.2 Test lokal — semua dijalankan ulang pada audit ini

| Test | Hasil |
|---|---|
| `node --check` server.js / lib/supabase.js / public/app.js / lib/engine.js / lib/parser.js | PASS |
| `verify-authorization` | PASS (13 routes, 8 helpers, failures []) |
| `test-regional-scope` | SEMUA PASS (8 kasus) |
| `test-isolation` | SEMUA PASS (15 kasus) |
| `test-sync-period-gate` | PASS |
| `test-phase3a-model` | PASS |
| `test-phase3b-sql-contract` | PASS |
| `test-transaction-adapter` | PASS |
| `test-regional-upload-contract` | PASS |
| `verify-regional-empty-state` | SEMUA PASS (11 kasus) |
| `verify-pajak-original` | SEMUA PASS (5 kasus) |
| `verify-supabase` (live probe) | PASS — schoolCount **1058** |
| `test-golden` | PASS — 52 cells + 12 info fields |
| `test-db-first-loader` / `test-db-first-contract` | PASS |
| `test-history-folder-contract` | PASS |
| `test-school-hydration-contract` | PASS |
| `test-audit-log-contract` | PASS |
| `test-backup-restore-contract` | PASS |
| `test-security-hardening-contract` | PASS |
| `test-deployment-contract` | PASS |
| `test-lifetime-quota` | PASS |
| `test-period-resolver` | PASS |
| `test-bank-recap-propagation` | PASS |

**Kesimpulan: seluruh klaim "local PASS" di dokumen terverifikasi benar.**

#### 2.3 File yang dirujuk dokumen

Semua file yang disebut di `README.md`, `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, dan `DEPLOYMENT-CHECKLIST.md` **ada**:

- `lib/` — engine.js, parser.js, supabase.js, transaction-dataset-contract.js, lifetime-quota-contract.js, sync-period-gate.js, regional-upload-contract.js, exporter.js, xlsx-ops.js
- `scripts/` — seluruh 46 script (termasuk test-phase3a-model, test-transaction-adapter, test-period-resolver, test-golden, backup-restore, deployment-check, dll.)
- `supabase/` — phase3a-period-dataset.sql, phase3b-rpc-fix.sql, phase4-admin-active-period.sql, phase4-workflow-forwarded.sql, phase5-arkas-dataset.sql, lifetime-quota.sql, schema.sql, dll.
- `public/` — app.js, periode-resolver.js, index.html
- `docs/tests/golden/` — fixtures/bosp-2026-sample.json, expected/bosp-2026-sample.json
- Route API di tabel README — semua ada di `server.js`

#### 2.4 Status perbaikan bug blank-screen (`REPORT-CEK-BLANK-SCREEN.md`)

| Cacat | Status di kode sekarang |
|---|---|
| A — viewCache tidak dikunci per sheet | **FIXED** — `state.viewCache = { sheet, data }` + cek `viewCache.sheet === mod.sheet` (app.js:1623, 1722) |
| B — jalur pencarian tidak dilindungi try/catch | **FIXED** — render cache dibungkus try/catch (app.js:1624–1629) |
| B (residual) — `row.cells.find` tanpa `|| []` | **MASIH ADA** di app.js:1909 (cabang REKAP BELANJA, school viewer); `renderSheetView` juga masih mengosongkan container di awal (1777). Saat ini termitigasi oleh try/catch caller → tidak blank permanen, tapi pola berisiko tetap ada |
| C — dead code `requestedSheet` | **FIXED** — sudah dihapus |

---

### 3. Temuan sinkronisasi (drift & kebersihan)

#### Dokumen & Git

| # | Severity | Temuan |
|---|---|---|
| T1 | MEDIUM | **3 dokumen audit terbaru belum di-commit**: `STATUS-COMPARE-2026-09-01.md`, `WEB-AUDIT-2026-09-01.md`, `WEB-AUDIT-SEKOLAH-2026-09-01.md` (untracked). Ini dokumen status paling baru — rawan hilang. |
| T2 | LOW | Header `HEAD` di `PROJECT-STATUS-AKTUAL.md` dan `STATUS-COMPARE` menulis `ecc45ff`, padahal HEAD aktual `78e8082` (commit docs itu sendiri tidak direferensikan). |
| T3 | LOW | `HANDOVER.md` masih bertanggal 2026-08-30 dengan HEAD `e902746` — ketinggalan 3 commit. (Sudah ditandai historis di STATUS-COMPARE, belum diperbarui.) |
| T4 | LOW | `start - Pintasan.lnk` (shortcut Windows) ter-track di git — seharusnya tidak masuk repo. |
| T5 | LOW | File debug `_subagent_*.js/json` di root tidak di-commit dan tidak di-ignore — artefak kerja sementara. |
| T6 | LOW | `backup/` (dump SQL 2026-08-23) untracked — putuskan commit atau ignore (periksa apakah dump mengandung secret). |

#### Konfigurasi

| # | Severity | Temuan |
|---|---|---|
| T7 | MEDIUM | **`.env.example` tidak lengkap** — tidak memuat `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` yang ada di `.env`. Fresh setup mengikuti contoh akan gagal connect Supabase. |

#### Fungsional (sudah terdokumentasi di WEB-AUDIT, belum diselesaikan)

| # | Severity | Temuan |
|---|---|---|
| T8 | HIGH (sebelum lanjut) | **REKAP SEMESTER inkonsisten antar-role**: group yang sama (SD NEGERI SIDAMEKAR, Semester I 2026) tampil `SELISIH`/Bank 0 di akun Admin Kecamatan, tapi `VALID`/Bank 6.903.636 di akun sekolah. Sumber perbedaan belum ditelusuri (jalur payload regional vs metadata `rekap_edits`). |
| T9 | MEDIUM | BA REKON: teks menyebut "Tahun Anggaran 2025" pada dokumen header 2026; rincian `Kas Tunai 0 / Bank 0` padahal sisa 6.903.636. |
| T10 | MEDIUM | SPTJM: nomor surat kosong. |
| T11 | LOW | Pola berisiko `row.cells.find` tanpa `|| []` di app.js:1909 (residual laporan blank-screen). |

---

### 4. Tahapan berikutnya yang direkomendasikan

Urutan berdasarkan dampak: bereskan sinkronisasi dokumen/konfigurasi → tutup temuan fungsional → lanjut gate produksi sesuai roadmap resmi.

#### Tahap A — Sinkronkan dokumen & konfigurasi (cepat, aman)
1. Commit 3 dokumen audit terbaru (STATUS-COMPARE, WEB-AUDIT ×2) + laporan audit ini.
2. Perbarui header HEAD → `78e8082` di `PROJECT-STATUS-AKTUAL.md`.
3. Perbarui `HANDOVER.md` ke HEAD dan tanggal terbaru.
4. Lengkapi `.env.example` dengan 3 key `SUPABASE_*` (tanpa nilai asli).
5. Bersihkan: hapus `start - Pintasan.lnk` dari git, putuskan nasib `_subagent_*` (hapus/ignore) dan `backup/` (commit/ignore).

#### Tahap B — Tutup temuan fungsional (sebelum kerja fitur baru)
6. **T8 — tidak diubah:** user mengonfirmasi perbandingan sebelumnya memakai data sinkron lama, sehingga perbedaan antar-role bukan bukti bug pada dataset terbaru. Formula regional tetap dipertahankan.
7. **T9 — DITUTUP sebagian:** tahun/triwulan/semester BA REKON, LAM BA REKON, dan SPTJM sekarang mengikuti seluruh tanggal transaksi BKU+BHP; nama bulan BA/SPTJM juga diperbaiki. Mapping Kas Tunai/Bank tetap tidak diubah.
8. **T10 — DISESUAIKAN:** akun sekolah mengedit langsung area kuning pada baris `SPTJM!A2`; nilai disimpan sebagai `metadata.document_edits` dan dipakai engine saat render/export. Tidak ada kotak input Nomor Surat terpisah.
9. **T11 — DITUTUP:** semua akses target `row.cells.find(...)` diubah ke `(row.cells || []).find(...)`.

#### Tahap C — Lanjutkan gate produksi (roadmap resmi PROJECT-STATUS-AKTUAL)
10. Backup live + restore drill ke staging terpisah.
11. RLS/policy Supabase + uji akses silang + brute-force/rate-limit.
12. Session persistence lintas restart server.
13. Verifikasi ARKAS persistence live (`supabase/phase5-arkas-dataset.sql`).
14. Staging → soft launch → deployment production (per `DEPLOYMENT-CHECKLIST.md`).

#### Yang TIDAK perlu dilakukan
- Tidak perlu menjalankan ulang migration periode/workflow yang sudah live.
- Tidak perlu membuat ulang authorization regional, history grouping, atau golden test.
- Tidak perlu menyentuh folder `_private` dan data produksi.
- Jangan menyamakan `local PASS` dengan `live E2E PASS` tanpa bukti baru.

---

### Update 2026-09-01 — Tahap A (Sinkronisasi cepat) DILAKSANAKAN

Temuan berikut ditutup pada commit sinkronisasi dokumen ini (lihat `git log`):

| Temuan | Aksi |
|---|---|
| T1 (dokumen audit belum di-commit) | DITUTUP — STATUS-COMPARE + WEB-AUDIT ×2 + laporan ini di-commit |
| T2 (HEAD dokumen `ecc45ff`) | DITUTUP — PROJECT-STATUS-AKTUAL & STATUS-COMPARE update ke `78e8082` |
| T3 (HANDOVER tertinggal) | DITUTUP — HANDOVER update tanggal, HEAD, dan baseline test |
| T7 (`.env.example` kurang key Supabase) | DITUTUP — ditambah SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY (kosong) |
| T4 (shortcut `.lnk`) | DITUTUP — untrack dari git + file dihapus via Recycle Bin |
| T5 (`_subagent_*`) | DITUTUP — 7 file artefak dihapus via Recycle Bin; pola `/_subagent_*` ditambah ke `.gitignore` |
| T6 (`backup/`) | DITUTUP — `/backup/` ditambah ke `.gitignore` (file backup tetap di disk) |

Status setelah Tahap B: T8 dinyatakan aman/tidak diubah berdasarkan klarifikasi user; T9–T11 ditutup pada perubahan kode Tahap B. Sisa file untracked yang dibiarkan: workbook referensi, folder `Contoh File Pdf/`, dan PDF sample baru — artefak data, bukan source.

---

*Lampiran: seluruh hasil test batch tersimpan pada log audit percakapan 2026-09-01.*

---

## docs/audit/AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md

> Sumber: `docs/audit/AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md` · 4921 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Jalur Periode Admin → Teks Merah Dokumen

Tanggal: 2026-09-01
Mode: read-only — tidak ada perubahan kode.

### Kesimpulan

**Bisa disambungkan, tetapi jalurnya saat ini baru lengkap untuk Semester/Tahun.**

Jalur periode Admin Kecamatan/Kabupaten sudah tersedia dan dipakai untuk memilih dataset sekolah. Namun objek periode admin saat ini menyimpan:

- `tahun_anggaran`
- `semester`
- `nama_periode`

Belum ada field `triwulan` pada periode admin. Karena itu, satu periode admin `Semester I` dapat mencakup Triwulan I dan Triwulan II; sistem tidak bisa menentukan satu triwulan BA/LAM secara langsung hanya dari setting semester admin.

### Jalur yang sudah ada

1. Admin memilih periode melalui:
   - `POST /api/admin/active-period`
2. Setting disimpan di:
   - `admin_period_settings`
   - referensi ke `bosp_periods`
3. Akun sekolah mengambil periode aktif melalui:
   - `activePeriodForSchool(school)`
   - prioritas Admin Kecamatan;
   - fallback Admin Kabupaten.
4. Payload sekolah dimuat berdasarkan `periode.id` melalui:
   - `loadSchoolDbPayload()`
   - `getSchoolTransactionPayload()`
5. Renderer tiga dokumen memakai payload tersebut melalui:
   - `/api/sheet/BA%20REKON`
   - `/api/sheet/LAM%20BA%20REKON`
   - `/api/sheet/SPTJM`
   - `computeEngine()`

### Batasan yang ditemukan

#### 1. Semester/Tahun
Bisa langsung dihubungkan ke setting admin karena `bosp_periods` sudah memiliki tahun dan semester.

#### 2. Triwulan
Belum bisa diambil secara langsung dari setting admin karena tidak ada field triwulan. Untuk BA REKON dan LAM BA REKON, triwulan harus tetap ditentukan dari tanggal BKU atau admin perlu memiliki pilihan triwulan tambahan.

#### 3. Cache sesi sekolah
Pada `/api/sheet/:name`, payload sesi sekolah yang sudah tersimpan diprioritaskan sebelum fallback ke database. Jadi setelah admin mengganti periode, sesi sekolah yang masih aktif dapat menampilkan payload periode sebelumnya sampai payload sesi dimuat ulang.

### Scope perubahan yang diperlukan nanti

Jika diteruskan, perubahan harus dibatasi hanya pada:

- renderer teks merah BA REKON;
- renderer teks merah LAM BA REKON;
- renderer teks merah SPTJM;
- pemilihan payload periode aktif untuk tiga tab tersebut.

Tidak perlu mengubah:

- nominal;
- Tahap I/Tahap II;
- BHP;
- BKU;
- PAJAK;
- RO;
- REKAP;
- tab atau formula lain.

### Rekomendasi teknis

Ada dua pilihan yang valid:

#### Pilihan A — tanpa perubahan database
- Semester/Tahun dokumen mengikuti periode admin.
- Triwulan BA/LAM tetap diambil dari tanggal BKU pada payload periode admin.
- Saat admin mengganti periode, tiga dokumen memuat ulang payload periode aktif dan tidak memakai cache sesi lama.

#### Pilihan B — periode admin ditambah Triwulan
Tambahkan field/setting triwulan pada periode admin jika Admin Kecamatan/Kabupaten memang harus menentukan Triwulan secara eksplisit. Ini membutuhkan perubahan schema dan UI admin.

### Implementasi setelah audit

Implementasi dilakukan pada commit `83ac286`:

- Kontrol select periode admin diganti icon `sample/ref/Icon Top Bar/PERIODE.png`.
- Icon membuka popup kalender dengan tanggal mulai dan tanggal akhir.
- Endpoint `/api/admin/active-period` menerima rentang tanggal dan membuat/menggunakan periode Tahun + Semester yang sesuai.
- Rentang tanggal disimpan pada `admin_period_settings.tanggal_mulai` dan `tanggal_akhir`.
- BA REKON, LAM BA REKON, dan SPTJM menerima `adminPeriod` terbaru.
- Cache sesi lama tidak mengalahkan `adminPeriod` terbaru untuk tiga tab tersebut.
- Fungsi periode admin lama tetap dipertahankan untuk pemilihan dataset BKU/BHP, sinkronisasi, validasi regional, riwayat, dan ARKAS.
- Kalender baru hanya menambahkan penentuan rentang tanggal aktual.
- Rentang admin hanya memengaruhi teks merah dokumen; nominal, Tahap I/II, BHP, dan tab lain tidak diubah.
- Popup kalender disempurnakan menjadi layout 3D dua panel sesuai referensi visual: card form kiri, kalender mengambang kanan, tombol timbul, shadow berlapis, hari/rentang terpilih.

#### Catatan kompatibilitas sebelum migration

Pada uji live sebelum migration dijalankan, REST API mengembalikan error `42703` karena kolom `admin_period_settings.tanggal_mulai` belum ada. Ini menyebabkan semua tab admin gagal dimuat, bukan hanya kalender.

Perbaikan emergency sudah dibuat pada commit `44e16a9`:

- pembacaan periode aktif fallback ke schema lama jika kolom tanggal belum ada;
- penyimpanan periode fallback ke schema lama jika kolom tanggal belum ada;
- data periode lama tetap bisa dimuat;
- setelah migration dijalankan, kolom tanggal akan dipakai penuh.

Test lokal setelah perbaikan: PASS.

#### Prasyarat deployment

Jalankan migration `supabase/phase4-admin-active-period.sql` pada Supabase live/staging untuk mengaktifkan persistence rentang tanggal penuh. Sebelum migration, aplikasi tetap kompatibel tetapi rentang tanggal hanya hidup pada response/session saat ini dan belum persisten penuh di kolom tanggal.

---

## docs/audit/WEB-AUDIT-2026-09-01.md

> Sumber: `docs/audit/WEB-AUDIT-2026-09-01.md` · 4877 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Web Audit — Akun Admin Kecamatan

Tanggal audit: 2026-09-01  
Mode: read-only melalui browser user  
Tidak dilakukan: upload, sinkronisasi, delete, forward, validate, submit, ganti akun, atau perubahan setting.

### Status eksekusi

- Built-in browser Accio: BLOCKED karena dinonaktifkan di pengaturan.
- Fallback browser user/Chrome: berhasil.
- Tab yang tersedia: satu tab aplikasi lokal.
- Akun yang berhasil diaudit: **ADMIN KECAMATAN — Purwadadi**.
- Akun sekolah dan Admin Kabupaten/Super Admin: belum tersedia dalam tab/session ini.

### Identitas dan koneksi

| Pemeriksaan | Hasil | Status |
|---|---|---|
| URL | `http://localhost:3000/` | PASS |
| Dokumen utama | HTTP 200 | PASS |
| `/api/auth/me` | HTTP 200 | PASS |
| `/api/admin/periods` | HTTP 200 | PASS |
| `/api/dataset-history` | HTTP 200 | PASS |
| Detail grouped history | HTTP 200 | PASS |
| `/api/auth/google-status` | HTTP 200 | PASS |
| `/api/admin/region/editor-schools` | HTTP 200 | PASS |
| `/api/settings` | HTTP 403 karena guard role | CATATAN, bukan error halaman |
| Console JS | Tidak ada error | PASS |
| Request 400/500 | Tidak ditemukan | PASS |
| Role | ADMIN KECAMATAN — Purwadadi, Subang, Jawa Barat | PASS |
| Periode aktif | Semester I 2026 | PASS |

### Folder grouped history

Data yang terlihat:

```text
ARKAS 2026
SD NEGERI SIDAMEKAR
SYNCED
Sinkron: 31/8/2026, 20.27.32
Terkunci alur

SD NEGERI SIDAMEKAR
Semester I 2026
BHP + BKU
VERIFIED
Sinkron: 27/8/2026, 15.27.34
Terkunci alur
```

Klik group Semester I 2026 berhasil membuka data. Tidak muncul lagi notifikasi endpoint khusus sekolah.

### Hasil modul read-only

| Modul | Status | Bukti utama |
|---|---|---|
| BKU | PASS | 436 baris; saldo 6.903.636; penerimaan 69.825.000 |
| BHP | PASS | 136 baris; realisasi total 23.408.000 |
| PAJAK | PASS | Sekitar 227 baris render; kolom pajak dan NTPN/NTB tampil |
| RO | PASS | Tabel rincian objek belanja tampil; pendapatan 69.825.000 |
| REKAP SEMESTER | PASS dengan temuan | Salur 69.825.000; belanja 38.304.364 + 9.400.000 + 15.217.000; sisa 6.903.636; keterangan `SELISIH` |
| REKAP BELANJA | PASS | Total belanja 62.921.364; saldo 6.903.636 |
| BA REKON | PASS dengan temuan | Pendapatan 69.825.000; pengeluaran 62.921.364; sisa 6.903.636 |
| LAM BA REKON | PASS | Pendapatan 69.825.000; rincian belanja tampil |
| SPTJM | PASS dengan temuan | Penerimaan 69.825.000; pengeluaran 62.921.364; sisa 6.903.636 |

### Temuan yang perlu dikonfirmasi sebelum perubahan

1. **REKAP SEMESTER menunjukkan `SELISIH`**, walaupun angka saldo BKU dan sisa BA REKON/SPTJM sama-sama 6.903.636. Jangan langsung memperbaiki formula sebelum sumber kolom selisih diverifikasi.
2. BA REKON dan SPTJM menampilkan rincian `Kas Tunai 0 / Bank 0`, padahal total sisa 6.903.636. Ini dapat menjadi field manual/template yang belum diisi atau mapping sumber kas-bank yang belum tersedia.
3. BA REKON memiliki teks tujuan yang menyebut Tahun Anggaran 2025, sementara header memakai 2026.
4. SPTJM memiliki nomor surat kosong.
5. Banyak sekolah lain di Purwadadi masih berstatus `BELUM SINKRON`; pada sesi ini hanya SD NEGERI SIDAMEKAR yang memiliki payload transaksi.
6. Menu yang terlihat menggunakan Semester I 2026; modul triwulan tidak terlihat sebagai menu terpisah dalam sesi audit.

### Konsistensi angka

```text
Penerimaan : 69.825.000
Pengeluaran: 62.921.364
Sisa       : 6.903.636
```

Angka utama konsisten antara BKU, REKAP BELANJA, BA REKON, dan SPTJM pada sesi Admin Kecamatan ini.

### Bukti screenshot

- `audit_01_home.png`
- `audit_02_pajak.png`
- `audit_03_ro.png`
- `audit_04_rekap_semester.png`
- `audit_05_rekap_belanja.png`
- `audit_06_ba_rekon.png`
- `audit_07_lam_ba_rekon.png`
- `audit_08_sptjm.png`

### Status terhadap checklist user

| Item | Status audit web |
|---|---|
| Excel desktop smoke test | Tidak diuji pada audit browser ini; user sebelumnya melaporkan OK |
| E2E sekolah BKU/BHP | Tidak tersedia akun sekolah dalam session; BLOCKED |
| E2E folder riwayat | PASS pada Admin Kecamatan |
| Forward Kecamatan | Tidak dijalankan karena read-only; user sebelumnya melaporkan OK |
| Lock/validasi Kabupaten | Tidak tersedia akun Kabupaten; BLOCKED pada audit ini; user sebelumnya melaporkan OK |
| Backup staging | Belum diaudit; OPEN → ⚠️ **SUDAH TERJAWAB 2026-09-21:** cadangan otomatis **JALAN** (cron harian 01:30 WIB, set `20260920183001` dibuat sendiri; `verify` **PASS**; salinan kedua diunduh ke laptop) — B.7 baris **5, 6, 7** |
| Restore staging terpisah | Belum diaudit; OPEN → ⚠️ **SUDAH TERJAWAB 2026-09-21:** latihan pulih **12 dari 12 tabel** berjumlah baris identik (2026-09-17, keputusan 99) — B.7 baris **7** |
| RLS dan akses silang | Belum diuji pada audit ini; OPEN — **masih berlaku**: B.7 baris **14** belum bisa dipastikan dari repo (hanya kelihatan dari dashboard Supabase) |
| Session persistence | Belum diuji pada audit ini; OPEN — **masih berlaku**: B.7 baris **15** masih belum |
| Deployment production | Belum diuji; OPEN → ⚠️ **SUDAH BERUBAH 2026-09-21:** aplikasi **SUDAH live di produksi** `https://kertas-kerja.my.id` sejak 2026-09-20 (VPS IDCloudhost, keputusan 101); `Deployment env check PASS (production)`. Sisa = *"bertahap"*-nya (B.7 baris **17**) |

### Akun tambahan yang diperlukan

Untuk melengkapi audit web lintas role, perlu login/akses tab:

1. Akun sekolah — untuk audit folder sekolah, hydration semua tab, dan konsistensi saldo.
2. Admin Kabupaten — untuk audit grouped history kecamatan dan detail group Kabupaten.
3. Super Admin — opsional untuk audit seluruh scope dan kontrol global.

Tidak ada perubahan data yang dilakukan selama audit ini.

---

## docs/audit/WEB-AUDIT-SEKOLAH-2026-09-01.md

> Sumber: `docs/audit/WEB-AUDIT-SEKOLAH-2026-09-01.md` · 4526 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Web Audit — Akun Sekolah SD NEGERI SIDAMEKAR

Tanggal audit: 2026-09-01  
Mode: read-only melalui browser user  
Tidak dilakukan: upload, sinkronisasi, delete, forward, validate, submit, ganti akun, atau perubahan setting.

### Identitas dan koneksi

| Pemeriksaan | Hasil | Status |
|---|---|---|
| URL | `http://localhost:3000/?login=google-ok` | PASS |
| Dokumen utama | HTTP 200 | PASS |
| `/api/auth/me` | HTTP 200, authenticated true | PASS |
| Role | USER | PASS |
| Sekolah | SD NEGERI SIDAMEKAR | PASS |
| NPSN | 20233250 | PASS |
| Wilayah | Purwadadi, Subang, Jawa Barat | PASS |
| Periode | Kertas Kerja 2026 Semester I | PASS |
| Sumber dana | BOSP Reguler | PASS |
| Console JavaScript | 0 error | PASS |
| Endpoint data utama | HTTP 200 | PASS |
| `/api/settings` | HTTP 403 guard role | Catatan, bukan kegagalan halaman |

Endpoint yang teramati HTTP 200: auth/google-status, auth/me, school/editor-dataset, dataset-history, dataset-history/group, stage-payload, sheet/PAJAK, sheet/RO, sheet/REKAP TRIWULAN, sheet/REKAP BELANJA.

### Folder grouped history

```text
ARKAS 2026
ARKAS
SYNCED
Sinkron: 31/8/2026, 20.27.32
Dapat dihapus

Semester I 2026
BHP + BKU
VERIFIED
Sinkron: 27/8/2026, 15.27.34
Terkunci alur
```

Klik `Semester I 2026` berhasil membuka group BHP/BKU.

### Hasil modul read-only

| Modul | Baris/isi | Angka kunci | Status |
|---|---:|---|---|
| BKU | 436 baris | Saldo 6.903.636; Penerimaan 69.825.000; PDF `SAMPEL BKU SIDA.pdf` | PASS |
| BHP | 136 baris | Realisasi total 23.408.000; PDF `SAMPEL BHP SIDA.pdf` | PASS |
| PAJAK | 87 tbody rows | Contoh belanja 1.675.000; PPN dipungut 165.993 dan disetor 165.993 | PASS |
| RO | Tabel rincian objek | Pendapatan Dana BOS 69.825.000; Saldo Tahun Lalu 0; Bunga Bank 0 | PASS |
| REKAP SEMESTER | 1 baris, NO 616 | Salur 69.825.000; Barjas 38.304.364; Modal Peralatan 9.400.000; Modal Aset Lain 15.217.000; Total Belanja 62.921.364; Sisa 6.903.636; Bank 6.903.636; Jumlah Saldo 6.903.636; Selisih 0; VALID | PASS |
| REKAP BELANJA | 1 baris | Pendapatan 69.825.000; belanja 38.304.364 + 9.400.000 + 15.217.000; saldo 6.903.636 | PASS |
| BA REKON | Dokumen Triwulan I 2026 | Penerimaan Tahap I 69.825.000; Pengeluaran 62.921.364; Sisa 6.903.636; Kas Tunai 0 / Bank 0 | PASS dengan temuan |
| LAM BA REKON | Dokumen Triwulan I 2026 | Pendapatan BOS 69.825.000; Barjas 38.304.364; rincian objek tampil | PASS |
| SPTJM | Dokumen | Penerimaan 69.825.000; Pengeluaran 62.921.364; Sisa 6.903.636; Kas Tunai 0 / Bank 0 | PASS dengan temuan |
| ARKAS | 295 baris | Total rincian 139.650.000; Triwulan I–IV; PDF `RKAS SDN SIDAMEKAR.pdf` | PASS |

### Konsistensi angka terverifikasi

```text
Penerimaan                  69.825.000
Pengeluaran                 62.921.364
Sisa                         6.903.636
REKAP Bank                   6.903.636
REKAP Jumlah Saldo           6.903.636
REKAP Selisih                        0
REKAP Keterangan                 VALID
```

Aritmetika:

```text
0 + 69.825.000 - 62.921.364 = 6.903.636
```

### Temuan penting dibanding audit Admin Kecamatan

Pada akun sekolah, REKAP SEMESTER menampilkan:

```text
Bank          6.903.636
Jumlah Saldo  6.903.636
Selisih       0
Keterangan    VALID
```

Pada audit Admin Kecamatan sebelumnya, group data yang sama terlihat:

```text
Bank          0
Keterangan    SELISIH
```

Ini adalah inkonsistensi antar-role yang harus diverifikasi sebelum menyimpulkan formula salah. Kemungkinan sumber perbedaan harus ditelusuri pada jalur payload regional versus payload sekolah/metadata `rekap_edits`; laporan ini tidak mengubah formula atau data.

BA REKON dan SPTJM pada akun sekolah juga menampilkan Kas Tunai 0 / Bank 0 meskipun total sisa 6.903.636. Selain itu, audit melihat teks BA yang menyebut Tahun Anggaran 2025 pada dokumen berheader 2026, dan nomor surat SPTJM kosong.

### Bukti screenshot

- `audit_s_00_bku.png`
- `audit_s_01_bhp.png`
- `audit_s_02_pajak.png`
- `audit_s_03_ro.png`
- `audit_s_04_rekap_semester.png`
- `audit_s_05_rekap_belanja.png`
- `audit_s_06_ba_rekon.png`
- `audit_s_07_lam_ba_rekon.png`
- `audit_s_08_sptjm.png`
- `audit_s_09_arkas.png`

### Kesimpulan

- Audit akun sekolah: **PASS read-only** untuk identitas, folder, BKU, BHP, PAJAK, RO, rekap, dokumen turunan, dan ARKAS.
- HTTP data endpoints: **200** pada endpoint yang digunakan; console error: **0**.
- Temuan utama: hasil REKAP SEMESTER akun sekolah berbeda dari hasil Admin Kecamatan untuk group yang tampaknya sama.
- Tidak ada mutasi source, database, atau workflow selama audit.

---

## docs/audit/AUDIT-E2E-ROLE-HANDOVER-2026-09-02.md

> Sumber: `docs/audit/AUDIT-E2E-ROLE-HANDOVER-2026-09-02.md` · 6263 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit E2E Role dan Handover

Tanggal: 2026-09-02  
Workspace: `D:\tes`  
Mode audit web: read-only; tidak melakukan upload, Sinkron, Forward, Validasi, Lock, Hapus, atau perubahan periode.

### Aturan bisnis yang dikunci

1. Setelah akun sekolah login, BKU sampai BHP dan data turunan tidak dipulihkan dari database atau riwayat.
2. Header, tabel, dan teks template tetap ditampilkan.
3. Data transaksi baru muncul setelah upload PDF atau pengguna memilih folder riwayat yang sudah tersinkron.
4. ARKAS juga tidak perlu dipulihkan saat login Super Admin; Super Admin melihatnya melalui folder/riwayat.
5. Sekolah normal diteruskan melalui Admin Kecamatan.
6. Admin Kabupaten tidak menerima sekolah SD secara langsung dari jalur sekolah; pengecualian direct berlaku untuk sekolah SMP.
7. Status template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM dicatat sebagai **template bisnis yang belum dibenahi**, bukan error runtime.

### Akun sekolah 1 — SD Negeri Sidamekar

- Login dan dashboard berhasil.
- Kondisi awal setelah login diuji tanpa memilih riwayat: BKU/BHP/ARKAS kosong; PAJAK kosong; RO/LAM berupa struktur template; BA REKON/SPTJM nominal kosong/0.
- Setelah jalur riwayat dibuka, audit mencatat payload transaksi dan ARKAS tersedia pada folder.
- Temuan template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM tidak dimasukkan sebagai bug runtime.
- Satu catatan runtime yang pernah terlihat: request `/api/settings` mendapat 403 pada sesi sekolah; perlu dibedakan dari guard role yang memang membatasi endpoint tersebut.
- Status detail sebelum/sesudah memilih riwayat perlu diulang bila dibutuhkan dengan periode yang sudah tersedia, tanpa menyimpan periode baru.

### Akun sekolah 2 — SD Negeri Koranji

- Login dan dashboard berhasil.
- Kondisi awal diuji tanpa upload dan tanpa memilih folder: BKU, BHP, ARKAS, PAJAK kosong; RO/LAM mempertahankan struktur template; BA REKON/SPTJM nominal kosong; REKAP BELANJA kosong.
- Riwayat yang tersedia: BHP+BKU Semester I 2026 berstatus `FORWARDED`; ARKAS tidak terlihat pada hasil awal akun ini.
- Catatan runtime: endpoint ARKAS pernah menghasilkan HTTP 500 ketika belum ada dataset aktif.
- Catatan runtime: `/api/settings` pernah menghasilkan 403; perlakukan sebagai guard role/endpoint sampai dibuktikan sebaliknya.
- Temuan template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM bukan error runtime.

### Admin Kecamatan

- Login, role, scope Purwadadi, dan periode aktif Semester I 2026 sesuai.
- Scope sekolah memuat SD Negeri Koranji dan SD Negeri Sidamekar.
- Dataset BKU/BHP dan ARKAS sekolah terbaca pada history dengan status workflow `FORWARDED` pada sesi audit.
- Tidak ada perubahan status dilakukan.
- UI history pada sesi baru dapat membuka modal Atur Periode; ini perlu dibedakan antara gate pemilihan periode dan bug daftar history.
- Console/JS pada sesi audit tidak menunjukkan error.

### Admin Kabupaten — koreksi temuan penting

Kesimpulan sebelumnya bahwa data Sidamekar tidak diterima Kabupaten **ditarik kembali**. Data ditemukan melalui kolom pencarian/filter sekolah.

Bukti visual terbaru menunjukkan:

- Dropdown sekolah Kabupaten menampilkan SD Negeri Koranji dan SD Negeri Sidamekar.
- REKAP SEMESTER Kabupaten menampilkan baris Koranji dan Sidamekar ketika difilter `purwadadi`.
- REKAP BELANJA Kabupaten juga menampilkan baris Koranji dan Sidamekar pada filter yang sama.
- Karena pencarian/filter belum digunakan pada pemeriksaan awal, ketiadaan data pada tampilan awal tidak boleh dianggap sebagai kegagalan penerimaan.

Status yang harus diverifikasi pada akun pengganti:

1. Cari `SD NEGERI KORANJI` pada picker/kolom pencarian Kabupaten.
2. Cari `SD NEGERI SIDAMEKAR` pada picker/kolom pencarian Kabupaten.
3. Cocokkan status history dan status tabel untuk masing-masing sekolah.
4. Pastikan jalur SD berasal dari Admin Kecamatan.
5. Uji direct exception hanya jika tersedia sekolah SMP; pada dataset audit sekarang belum ada SMP sehingga pengecualian belum terbukti.
6. Dropdown Validasi menampilkan `Verified` dan `Locked`; audit sebelumnya tidak mengeksekusi pilihan tersebut.

### Temuan runtime yang masih terbuka

- HTTP 500 pada endpoint ARKAS saat belum ada dataset aktif perlu ditutup dengan empty-state yang konsisten.
- HTTP 403 `/api/settings` perlu dipastikan sebagai guard role yang disengaja atau endpoint yang salah dipanggil oleh role tertentu.
- Modal Atur Periode saat membuka history pada sesi baru perlu dicocokkan dengan desain gate periode.
- REKAP SEMESTER sempat membaca data otomatis sebelum folder dipilih; ini perlu diuji ulang pada akun pengganti dengan request/network log yang lengkap.
- Single-session perlu diuji dua browser/device setelah akun pengganti tersedia; test lokal kontrak sudah ada, tetapi bukti E2E web belum ada.
- OAuth Google sudah melewati callback dan dashboard sekolah berhasil tampil pada audit terakhir; uji lintas role tetap diperlukan.

### Bukan bug runtime — template bisnis menunggu pembenahan

Item berikut sengaja ditunda sampai seluruh akun uji dan workflow selesai:

- Template REKAP SEMESTER.
- Template BA REKON.
- Template LAM BA REKON.
- Template SPTJM.
- Teks periode, jenjang, dan field dokumen yang masih memakai template lama.

### Tahap berikutnya setelah ganti akun

1. Login akun sekolah 1 dan 2 hanya untuk memastikan kondisi kosong awal; jangan mengubah data.
2. Buka riwayat dengan periode yang sudah tersedia, lalu cocokkan sebelum/sesudah pada semua tab.
3. Login Admin Kecamatan; gunakan scope dan pencarian sekolah; catat status dataset tanpa Forward.
4. Login Admin Kabupaten; wajib gunakan kolom pencarian untuk Koranji dan Sidamekar; catat status tabel/history.
5. Jika ada akun SMP uji, verifikasi direct exception Kabupaten.
6. Uji dropdown Validasi tanpa mengeksekusi status, kecuali ada instruksi terpisah.
7. Setelah seluruh temuan runtime dipisahkan dari template bisnis, lakukan perbaikan sekaligus dan buat regression test.
8. Baru setelah itu benahi template dokumen dan jalankan audit ulang end-to-end.

### Batasan audit

Audit ini tidak membuktikan status `VERIFIED` atau `LOCKED` karena tidak ada aksi validasi yang dijalankan. Audit ini juga belum membuktikan direct SMP karena tidak ada sekolah SMP pada data yang diuji.

---

## docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md

> Sumber: `docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md` · 11322 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Laporan Audit — Riwayat Chat Share vs Project `D:\tes`

> Tanggal audit: 2026-09-02
> Sumber chat: https://www.accio.com/work/share/XdfP9PbH0Awk
> Mode: read-only + test lokal. Tidak ada perubahan source, database, atau deployment.
> Acuan kondisi aktual: `git log/status` pada `D:\tes`, pembacaan kode (`lib/parser.js`, `lib/engine.js`, `server.js`, `public/app.js`), dan eksekusi parser terhadap `sample/BKU KORANJI.pdf` + baterai test lokal.

---

### 1. Ringkasan kondisi project aktual

| Item | Kondisi |
|---|---|
| Branch / HEAD | `master` @ `7bceca3` (2026-09-02 11:40 +0700) — **2 commit dari chat sudah masuk** |
| Commit chat yang ada di log | `13a1341` fix: sync BA and SPTJM balances with recap; `7bceca3` fix: lock BA period sentence to active period |
| Working tree | **KOTOR — belum di-commit**: `lib/parser.js` (+12/−1, fix baris saldo) dan `public/app.js` (+1/−1, kirim `adminPeriod` saat stage-payload) |
| Status docs (PROJECT-STATUS-AKTUAL, HANDOVER, STATUS-COMPARE, README) | Terakhir diperbarui 2026-09-01 12:38, menyebut HEAD `78e8082` → **belum memuat 2 commit hari ini + perubahan yang belum di-commit** |
| Bukti audit chat tersimpan | `docs/tests/evidence/audit/01-folder-riwayat.png`, `docs/tests/evidence/audit/02-ba-rekon-after-refresh.png` (2026-09-02 12:11–12:16) |

Kesimpulan awal: **riwayat chat itu nyata dan sinkron dengan repo ini.** Titik putus di chat (fix parser KORANJI + periode otomatis sebelum Sinkron "belum tuntas karena quota habis") persis terlihat di working tree: kedua perubahan ada di file tetapi **belum diverifikasi dan belum di-commit**.

---

### 2. Yang SUDAH BERES (terverifikasi)

#### 2.1 Commit dari chat — terkonfirmasi di kode
- `13a1341` — BA REKON & SPTJM ikut REKAP SEMESTER:
  - `lib/engine.js`: `BA REKON` baris 24/25 kolom F = `rtO`/`rtP` (Sisa Kas Tunai / Sisa di Bank), baris 16 kolom I = `rtH`; `SPTJM` baris 22/23 kolom F = `rtO`/`rtP`. Terbaca di kode (sekitar baris 396–397 dan 516–517).
- `7bceca3` — kalimat periode BA dikunci otomatis, prefix tetap bisa diedit:
  - `lib/engine.js`: prefix diambil dari `documentEdits['BA REKON!A5']` dipotong di `Kabupaten Subang telah melakukan Rekonsiliasi`, lalu suffix `docPi.baNarrativePeriod` ditambahkan otomatis (baris ±402–410). Teks `Triwulan I Tahun 2025` lama tidak bisa ikut tersimpan lagi.
- `a73c724` (sebelumnya) — engine periode juga dipakai dokumen regional Admin: payload dokumen admin memakai `adminPeriod: regionalActivePeriod` dari DB (`server.js` ±1955/1985/2020).

#### 2.2 Test lokal yang saya jalankan hari ini
Sebanyak **25 script PASS**, 1 script FAIL (lihat §4.1), syntax `server.js`, `public/app.js`, `lib/parser.js`, `lib/engine.js`, `lib/supabase.js` semua PASS. Test yang disebut PASS di chat juga PASS di sini:

```text
test-document-metadata  PASS
test-phase3a-model      PASS
test-period-resolver    PASS
test-golden             PASS
```

#### 2.3 Akun sekolah pertama (audit di chat) — konsisten
Folder riwayat BHP+BKU & ARKAS, semua modul terbuka, konsistensi tunai/bank (`Rp. 0` / `Rp. 6.903.636`), persistence setelah refresh — semua PASS sesuai catatan chat. Screenshot bukti tersimpan di `docs/tests/evidence/audit/`.

#### 2.4 Bug KORANJI #1 — terbukti nyata, akar masalah sesuai klaim chat
Saya parse `sample/BKU KORANJI.pdf` (544 baris, SD NEGERI KORANJI, NPSN 20232932) dengan parser **HEAD** vs **working-tree**:

| Ukuran | HEAD (committed) | Working-tree (fix belum commit) |
|---|---|---|
| `Saldo Bank Bulan Januari 2026` | penerimaan **70.775.000** (salah) | penerimaan kosong, saldo 70.775.000 (benar) |
| `Saldo Bank Bulan Februari s.d. Mei 2026` | penerimaan 70.775.000 / 67.186.000 / 43.965.800 / 38.542.800 (salah) | penerimaan kosong (benar) |
| `totalPenerimaan` engine | **365.429.237** (terinflasi) | **74.184.637** (wajar) |
| `jmlSalur` | 70.775.000 | 70.775.000 |

→ Klaim chat benar: parser membaca baris `Saldo …` bulanan sebagai penerimaan dan menggandakan angka; fix di working tree sudah menghilangkan duplikasi itu.

---

### 3. Yang BELUM beres (titik putus chat masih terbuka)

#### 3.1 Fix parser KORANJI — belum tuntas (belum commit/test/validasi)
- Perubahan ada di `lib/parser.js` tapi **belum di-commit** dan **belum ada regression test baru** yang mengunci perilaku ini.
- Temuan tambahan saat verifikasi: **pemilihan saldo awal engine belum robust**.
  - Engine memakai baris saldo **pertama di file** sebagai saldo awal (`saldoFirst`). PDF KORANJI memuat baris `Saldo Bank/Tunai Bulan Desember 2025` (saldo 0, tanggal 01-01-2026) di awal, sehingga rekomputasi offline menghasilkan `saldoAwal = 0` — padahal angka UI di audit chat adalah `Saldo Awal 70.775.000` (dari payload yang baris saldo pembukanya Januari 2026).
  - Artinya hasil engine **peka terhadap urutan/filter baris saldo**. Setelah fix di-commit, wajib ada test yang memastikan baris saldo di luar periode aktif (mis. "Bulan Desember 2025") tidak menimpa saldo awal periode aktif, dan hasil recompute == angka yang tampil di REKAP.

#### 3.2 Teks periode otomatis SEBELUM Sinkron — fix tidak lengkap / inert
- Perubahan `public/app.js` (belum commit) mengirim `adminPeriod` ke `/api/stage-payload` (`app.js` baris ±1350; variabel `state.activeAdminPeriod` valid ada di frontend).
- **Tetapi handler `/api/stage-payload` di `server.js` (baris 1681–1695) tidak menyimpan `body.adminPeriod`** — payload staging yang dibangun di baris 16890 tidak memuat `adminPeriod`.
- Jalur yang benar-benar menyuntik periode aktif untuk dokumen sekolah ada di `server.js` ±1934–1937, dan itu **hanya untuk sheet regional single-school saat Supabase terkonfigurasi** — bukan jaminan untuk semua jalur tampilan sebelum Sinkron.
- Kesimpulan: perubahan app.js saja **tidak menyelesaikan** "teks periode otomatis langsung aktif setelah upload, sebelum klik Sinkron". Perlu backend ikut menyimpan `adminPeriod` pada stage/sync payload (dan/atau render selalu memakai `activePeriodForSchool` untuk dokumen sekolah), lalu test + commit.

#### 3.3 LAM BA REKON tidak konsisten dengan REKAP/BA/SPTJM — ✅ **SUDAH ADA KEPUTUSANNYA (keputusan 54)**

> **Koreksi 2026-09-18:** judul aslinya berbunyi *"belum ada keputusan"* — **itu tidak lagi benar.** Pemilik sudah memutuskan: **bukan beda engine**, sebabnya **kesalahan input** (berkas PDF yang tidak berkode) — lihat `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **keputusan 54**. Teks di bawah dipertahankan apa adanya sebagai jejak temuan.
- `LAM BA REKON` diisi dari agregat `byKode` (kode rekening pada baris BKU), sedangkan REKAP/BA REKON/SPTJM memakai belanja "koreksi akuntansi": `totalBelanja = max(terklasifikasi, saldoAwal + jmlSalur − saldoAkhir)`, dan selisihnya dibuang ke kolom Barjas.
- Pada KORANJI: belanja terklasifikasi = BBJ 41.171.382 + BMM 3.660.000 + BMA 14.826.800 = 59.658.182 → ini yang muncul di LAM; REKAP/BA menampilkan 130.433.182 (111.946.382 BBJ). Selisih ~70.775.000 berasal dari baris tanpa/berbeda kode yang "dinaikkan" ke BBJ oleh engine.
- Perlu keputusan: LAM ikut engine yang sama (agar satu sumber angka), atau status bisnis LAM memang berbeda dan didokumentasikan. Chat menandainya PARTIAL/BLOCKER — masih berlaku.

#### 3.4 Item chat lain yang belum tuntas
- Akun sekolah kedua (KORANJI) **belum dinyatakan 100% lulus**; validasi ulang di browser setelah fix di-commit belum dilakukan.
- Audit Admin Kecamatan dan Admin Kabupaten (tahap lanjutan di chat) **belum dijalankan**.
- Gate 5–7 (Staging / Soft Launch / Production) di chat memang belum disimpulkan — konsisten dengan dokumen status (masih OPEN), begitu juga backup/restore drill, RLS/akses silang, dan session persistence formal.

---

### 4. Kejanggalan / anomali yang ditemukan

#### 4.1 Satu test di repo GAGAL: `test-bank-recap-propagation` (npm run test-bank-recap)
- Error: `AssertionError: server must accept rekap edits from sync payload`.
- Penyebab: **test statis yang mencocokkan string literal lama**. Test mengharuskan `server.js` memuat persis `rekap_edits: body.rekapEdits`, tetapi kode sudah di-refactor menjadi `rawRekapEdits` (`server.js` baris 1710: `const rawRekapEdits = body.rekapEdits && …`) dengan **semantik sama** (sync-payload tetap membaca `body.rekapEdits` → `metadata.rekap_edits`).
- Dampak fungsional: tidak ada. Dampak repo: suite tidak hijau; test perlu diperbarui ke pola baru atau dihapus. Asersi lain di test yang sama (baris 19–20 terhadap `public/app.js`) sudah cocok dengan kode.

#### 4.2 Dokumen status tidak sinkron dengan HEAD aktual
- `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, `STATUS-COMPARE-2026-09-01.md`, `README.md` (terakhir 2026-09-01) menyatakan HEAD `78e8082` dan "tracked clean". Aktual: HEAD `7bceca3` + working tree kotor (`lib/parser.js`, `public/app.js`).
- Dokumen juga mencantumkan daftar test baseline PASS tanpa menyertakan `test-bank-recap` yang sekarang merah.

#### 4.3 Dokumen audit lama sudah kedaluwarsa oleh commit hari ini
- `AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md` (1 Sep 20:39) menyimpulkan jalur teks periode admin "belum tersambung untuk dokumen dan belum bisa Triwulan". Sebagian besar kesimpulan itu sudah diatasi oleh `a73c724` + `13a1341` + `7bceca3` (2 Sep). Dokumen bersejarah, belum diperbarui.
- `WEB-AUDIT-*.md` (1 Sep) & screenshot `audit_*.png`/`audit_s_*.png` adalah bukti audit kemarin (SD SIDAMEKAR dkk) — tetap valid sebagai histori, bukan status hari ini.

#### 4.4 Catatan kecil non-material
- Zona waktu: label jam di chat share (mis. commit "00:40") berbeda dari jam commit git (`7bceca3` 11:40 +0700). Tidak memengaruhi isi — kemungkinan beda rendering zona waktu share.
- Angka REKAP di UI (Saldo Awal 70.775.000, Bank 11.116.818) sebagian berasal dari metadata persisten `rekap_edits` (kolom O/P) — bukan murni hasil recompute engine dari baris BKU. Saat menguji ulang setelah commit, pastikan perbandingan dilakukan pada payload yang sama (DB dataset vs staging) supaya tidak salah menyimpulkan.

---

### 5. Rekomendasi prioritas

1. **Tuntaskan & commit fix parser + app.js**:
   - Terima & simpan `adminPeriod` di `/api/stage-payload` (dan sync-payload) di `server.js`, atau buat render dokumen sekolah selalu menyuntik `activePeriodForSchool`.
   - Perbaiki pemilihan saldo awal engine: baris `Saldo … Bulan Desember 2025` (di luar periode aktif) tidak boleh menjadi `saldoAwal` periode aktif.
   - Tambah regression test parser dengan fixture KORANJI (baris saldo → bukan penerimaan) + test saldo awal.
2. **Perbarui test stale** `test-bank-recap-propagation.js` agar suite hijau.
3. **Putuskan kebijakan LAM BA REKON** (satu engine dengan REKAP/BA/SPTJM atau didokumentasikan sebagai angka berbeda).
4. **Sinkronkan dokumen status** (`PROJECT-STATUS-AKTUAL`, `HANDOVER`) ke HEAD baru + daftar gate tersisa + status 1 test merah.
5. **Lanjutkan gate yang tersisa**: validasi ulang sekolah 2 → audit Admin Kecamatan → Admin Kabupaten → backup/restore drill → RLS/akses silang → session persistence → staging/soft launch/production (sesuai checklist chat tahap 1–7).

---

### 6. Lampiran — cara verifikasi ulang

Script audit sekali pakai yang saya buat (tersisa di `temp/`, aman dihapus):
- `temp/parser-head.js` — salinan `lib/parser.js` dari HEAD (`git show HEAD:lib/parser.js`).
- `temp/audit-koranji.js` — mem-parse `sample/BKU KORANJI.pdf` dengan parser HEAD vs working-tree, lalu menjalankan `engine.compute`; output: `temp/audit-koranji-out.txt`.
- `temp/test-results.txt` — hasil baterai test lokal.

Perintah reproduksi:
```powershell
node temp/audit-koranji.js   # banding parser HEAD vs working-tree pada PDF KORANJI
npm run test-bank-recap      # satu-satunya test merah (assert literal stale)
```

---

## docs/audit/AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md

> Sumber: `docs/audit/AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md` · 17150 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## AUDIT BLUEPRINT VS KONDISI PROJECT — 2026-09-03

> Audit read-only: membandingkan `BOSP-PROJECT-CANONICAL-PLAN.md` dengan kondisi aktual project `D:\tes`, mengaudit seluruh file/dokumen, dan mencatat kejanggalan. **Tidak ada perubahan kode/file yang dilakukan selama audit ini.**

| Field | Nilai |
|---|---|
| Tanggal audit | 2026-09-03 |
| Mode | Read-only (tidak ada write/commit) |
| HEAD aktual | `72019fd Build school rekap dashboard charts` (2026-09-03 19:33 +0700) |
| Jumlah commit repo | 115 |
| Branch | `master` |
| Dokumen acuan | `BOSP-PROJECT-CANONICAL-PLAN.md` (450 baris) |
| Auditee | Seluruh file & dokumen project (root, `public/`, `lib/`, `scripts/`, `sample/`, `step3/`, `shots/`, `audit/`, `verification-popup-period/`, `supabase/`, dll.) |

---

### 0. RINGKASAN EKSEKUTIF

1. **Blueprint tertinggal 8 commit dari kondisi aktual** — kontrol dokumen menulis HEAD `52586b9`, padahal HEAD aktual `72019fd`.
2. **Blueprint kontradiktif secara internal soal STEP 6** — Tabel 3.1/3.2 masih menulis Grafik `NOT STARTED`, sementara bagian Roadmap STEP 6 (baris 291-301), bagian BLOCKED (baris 357), dan NEXT ACTION (baris 361) menulis STEP 6 `DONE 100%` / lanjut STEP 7.
3. **Klaim STEP 6 `DONE 100%` premature** — status itu ditulis sendiri pada commit `72019fd` (commit yang sama dengan kode chart-nya), **tanpa user verification tercatat** di Lock History, dan bertentangan dengan pernyataan user bahwa hasil STEP 6 **belum sesuai reference**.
4. **Bukti tidak terversi** — screenshot bukti STEP 6 (`step3/s6d_*.png`) berada di folder untracked, tidak pernah di-commit.
5. **Rantai dokumen status lama hilang dari disk** — `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, `STATUS-COMPARE-2026-09-01.md` dirujuk banyak dokumen (termasuk README) tetapi **tidak ada** di workspace.
6. **Banyak artefak eksplorasi di root tidak terdokumentasi** (js/json audit, screenshots, log) — sebagian di-ignore `.gitignore`, sebagian untracked.

---

### 1. TEMUAN A — Kontrol blueprint vs git aktual

#### A1. HEAD dan milestone basi

| Field di blueprint (baris) | Klaim blueprint | Kondisi aktual |
|---|---|---|
| Latest committed HEAD (L19) | `52586b9 Fix ARKAS year gate and preserve source fund` | `72019fd Build school rekap dashboard charts` |
| Previous milestone (L20) | `11064ca Summarize regional history and manual search` | Milestone sebelum HEAD = `6257091 Close role filter matrix milestone` |
| Last update (L21) | 2026-09-03 | tanggal benar, tapi isi kontrol tidak diperbarui |

8 commit antara `52586b9` dan HEAD (urut tua → baru):

```text
e92e20f Verify role filters and align canonical blueprint
e4fe57f Harden Super Admin regional filters
2c3e5c2 Fix regional search reset state
ebaa8ee Record Super Admin search reset verification
489eb54 Fix rekap auto-scroll and reset UX
c0d298b Record Admin Kabupaten audit results
6257091 Close role filter matrix milestone
72019fd Build school rekap dashboard charts
```

#### A2. Evidence register dan changelog tidak lengkap

- Evidence register commits (L371-376) hanya memuat 4 commit: `a1bffca`, `95a0630`, `11064ca`, `52586b9`.
- Changelog (L442-449) memuat `c0d298b` (STEP 3) tetapi **tidak memuat** `6257091` dan `72019fd`.
- Akibatnya dua commit milestone terbaru (penutupan role matrix dan pembangunan grafik sekolah) **tidak tercatat sama sekali** di blueprint → melanggar Aturan Dokumentasi No. 1 & 2 (L429-430): setiap perubahan source/UI wajib memperbarui blueprint dan menyebut bukti.
- `git log` file blueprint: bagian STEP 6 `DONE 100%` + bukti `step3/s6d_*.png` **baru ditambahkan pada commit `72019fd` itu sendiri** (`git log -S "s6d_semester_design"`), artinya blueprint diperbarui sebagian di commit yang sama, tetapi kontrol, tabel 3.2, dan changelog-nya dilewatkan.

#### A3. Working tree

- Tidak ada modifikasi file tracked (`git status` bersih untuk tracked).
- Banyak file/folder untracked (lihat Temuan E).
- Log `bosp-auth*.log` dan banyak artefak lain di-ignore `.gitignore` (lihat E3).

---

### 2. TEMUAN B — Kontradiksi internal blueprint soal STEP 6

| Lokasi (baris) | Isi | Konflik dengan |
|---|---|---|
| L125 (Tabel 3.1) | "Tahap PENDING/NOT STARTED: 3+ — **Grafik**, tema gelap, release/security" | STEP 6 roadmap L293 `DONE 100%` |
| L139 (Tabel 3.2 STEP 6) | "Grafik akun sekolah — ⏳ **NOT STARTED**" | STEP 6 roadmap L293 |
| L194 (sisa sprint) | "Regression/E2E penuh ... chart ..." | tidak konflik, tetapi menyiratkan chart belum selesai diuji |
| L195 (sisa sprint) | "STEP 3 role matrix sudah ditutup; **lanjutkan ke STEP 6** sesuai roadmap" | STEP 6 sudah ditulis `DONE 100%` |
| L357 (BLOCKED) | "STEP 3 role matrix **dan STEP 6 grafik akun sekolah** sudah ditutup DONE 100%" | L139 `NOT STARTED` |
| L359-365 (NEXT ACTION) | "1. **Lanjutkan STEP 7** tema gelap" | L139 `NOT STARTED` untuk STEP 6 (tidak mungkin lompat ke STEP 7 bila STEP 6 belum mulai); juga bertentangan dengan permintaan user untuk menyelesaikan STEP 6 dulu |

Pola umum: **bagian Roadmap/aksi (L291-365) diperbarui, tetapi bagian Dashboard status (L115-141) dan changelog tidak** — kemungkinan besar akibat update blueprint parsial pada commit `72019fd` tanpa membaca ulang seluruh dokumen (melanggar aturan L438: baca Current Phase + Status per tahap + NEXT ACTION sebelum task baru).

Catatan minor: label fase saat ini "PHASE 8 — Close metadata..." (L148) tidak selaras dengan penomoran STEP 0-9 (STEP 8 = regression, STEP 5 = metadata/sumber dana). Naming fase vs step perlu disinkronkan.

---

### 3. TEMUAN C — STEP 6 grafik sekolah: klaim vs realitas

#### C1. Yang terverifikasi ADA di kode (konsisten dengan sebagian klaim)

- Fungsi `renderSchoolRekapChart()` di `public/app.js` L2500-2596; dipanggil di L2078 setelah `renderSheetView`.
- Gate tampil (L2502-2506): hanya role `USER`/`SEKOLAH` DAN sheet target `REKAP TRIWULAN` (label UI **REKAP SEMESTER**, lihat L559: `rekap: { sheet: 'REKAP TRIWULAN', title: 'REKAP SEMESTER' }`) atau `REKAP BELANJA`. → sesuai klaim "hanya akun sekolah & 2 tab".
- Komponen: 5 metric cards (L2542-2548: JUMLAH SALUR, TOTAL BELANJA, SISA DANA, PERSENTASE SERAPAN, SISA DI BANK), panel `RINCIAN BELANJA` donut conic-gradient + legend (L2565-2579), `PERBANDINGAN DANA` bar (L2581-2586), `TREND PENYALURAN & BELANJA` (L2588-2593). → sesuai deskripsi L296.
- CSS pendukung di `public/style.css` L824-854 (`.school-rekap-dashboard`, `.school-metric-grid`, `.school-donut-*`, `.school-compare-*`, `.school-trend-*`).
- Nama sheet internal `REKAP TRIWULAN` memang dipakai engine/server (server.js L74-75, L2175-2182), sedangkan UI menampilkan label `REKAP SEMESTER` (index.html L310). Bukan kejanggalan fungsi, tetapi **harus dipastikan konsisten saat rework** karena reference menyebut "REKAP SEMESTER".

#### C2. Yang TIDAK mendukung klaim `DONE 100%`

1. **Tidak ada user verification** untuk grafik di Lock History (L199-210 hanya mencatat verifikasi user untuk ringkasan/pencarian admin dan sumber dana). Aturan anti-klaim L35: tanpa browser/live/user acceptance, status maksimal `PENDING VERIFICATION`.
2. **User menyatakan (2026-09-03, setelah HEAD) hasil STEP 6 belum sama dengan reference** — ini membatalkan klaim "Desain mengikuti referensi" (L296).
3. **Bukti screenshot tidak terversi**: `step3/` adalah folder untracked. Klaim bukti L301 (`step3/s6d_semester_design.png`, `step3/s6d_belanja_design.png`, `step3/s6d_mobile375.png`) hanya ada di disk.
4. **Dua generasi screenshot grafik** ada di `step3/` tanpa penjelasan mana yang final:
   - Generasi lama: `s6_header_school.png`, `s6b_semester_chart.png`, `s6b_mobile375.png`, `s6_mobile_375_belanja.png`, `s6_rekap_belanja_chart_zero.png`, `s6c_login_wall.png`.
   - Generasi baru (diklaim): `s6d_semester_design.png`, `s6d_belanja_design.png`, `s6d_mobile375.png`.
   - Tidak ada dokumen yang menjelaskan perbedaan/iterasi s6 → s6d.
5. **Perbandingan piksel reference vs implementasi tidak dapat dilakukan otomatis di sesi ini** (image analysis untuk file lokal tidak tersedia). Reference `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png` ADA di disk dan harus diverifikasi visual oleh user/browser saat rework.

#### C3. Catatan teknis untuk dicek saat rework STEP 6

- **Potensi nilai duplikat**: pada jalur REKAP BELANJA (`semester=false`), `totalBelanja` membaca kolom `J` (L2529) dan `sisa` juga membaca kolom `J` (L2530) → kartu SISA DANA bisa sama persis dengan TOTAL BELANJA. Untuk jalur semester, `sisa` = `M`, `totalBelanja` = `L` (tidak bermasalah). **Harus diverifikasi terhadap struktur tabel REKAP BELANJA aktual** sebelum dianggap benar.
- Kolom lain jalur REKAP BELANJA: `bank` membaca `Q` (L2531) — perlu cek silang dengan struktur sheet.
- Ikon kartu memakai karakter unicode geometri (`▣ ▰ ◔ ♜`) — perlu cek apakah sesuai gaya reference.
- `pct` = totalBelanja/salur (L2534); pastikan definisi "persentase serapan" sesuai reference.

**Rekomendasi status**: STEP 6 harus diturunkan menjadi 🟡 `IN PROGRESS` / 🟠 `PENDING VERIFICATION` dan dikerjakan ulang terhadap reference sampai user menyatakan cocok — bukan lanjut STEP 7.

---

### 4. TEMUAN D — Dokumen rujukan hilang / basi

#### D1. File yang dirujuk tetapi TIDAK ADA di disk (diverifikasi glob)

| File rujukan | Disorot di | Catatan |
|---|---|---|
| `PROJECT-STATUS-AKTUAL.md` | README.md:32; AUDIT-SINKRON-2026-09-01.md; AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md | Tidak ada |
| `HANDOVER.md` | README.md:32; AUDIT-SINKRON; AUDIT-SHARE-CHAT | Tidak ada |
| `STATUS-COMPARE-2026-09-01.md` | AUDIT-SINKRON:11,86-87,149; AUDIT-SHARE-CHAT | AUDIT-SINKRON:148 mengklaim sudah di-commit, tapi tidak ada di disk |
| `Kondisi aplikasi sekarang.txt` | AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md:9 | Tidak ada |
| `ANALISIS-RILIS-STATUS-TERKINI.md` | AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md:9 | Tidak ada |
| Screenshot referensi lama `sample/ref/*.png` (mis. `1. REFERENCE BUAT TAB BKU.png`, `REKAP BELANJA.png`, `REKAP TRIWULAN.png`, `STPJM.png`, 7 screenshot di ui-design-spec) | sample/ref/ui-design-spec.md, ui-diff-report.md, audit-report.md | Tidak ada — hanya tersisa ikon/logo, `REFERENCE SUSUNAN CARD UNTUK VERIFIKASI.png`, dan `rencana perubahan UI/` |

→ Banyak dokumen audit lama tidak dapat direproduksi penuh karena bahan bakunya hilang; yang tersisa hanya ringkasannya dalam .md.

#### D2. README basi

- README.md:22 merujuk HEAD `78e8082` (commit ada di history, tetapi sudah 37+ commit di belakang) dan L32 menyuruh membaca `PROJECT-STATUS-AKTUAL.md`/`HANDOVER.md` yang tidak ada.
- README memakai kerangka "Fase 3A-6" sedangkan blueprint memakai "STEP 0-9" → dua bahasa perencanaan berbeda tanpa peta padanan.
- README.md:26-30 menyatakan golden formal "belum final" sementara L22 menyebut "Golden Test formal juga PASS" — ketegangan internal (dijelaskan GOLDEN-TEST-BASELINE: Opsi B baseline 2026 PASS, bukan pasangan workbook 2025).

#### D3. Ketidakrapian dokumen lain

- `GOLDEN-TEST-BASELINE-2026-08-28.md`: nama file bertanggal 08-28, isi L3 "Tanggal baseline: 2026-08-30".
- `sample/ref/ui-diff-report.md:121-125`: baseline REKAP BELANJA **tidak valid** (file referensi ternyata duplikat screenshot REKAP TRIWULAN) — belum ada baseline yang sah untuk tab ini.

---

### 5. TEMUAN E — Inventori file project

#### E1. Struktur inti (tracked, sehat)

`server.js`, `public/` (app.js ~3223 baris, index.html, style.css), `lib/` (parser, supabase adapter, kontrak), `scripts/` (test & utility), `supabase/` (migration SQL + README), `template/`, `package.json` (42 skrip npm test/verify), `start.bat`. Semua test yang diklaim blueprint (L382-391) memang terdaftar di package.json: `test-source-fund`, `test-history-summary`, `test-history-cross-tab`, `test-stage1-regional-editor`, `test-stage1-ro-aggregate`, `test-regional-scope`, `test-regional-upload`, `verify-regional-empty`, `server.js syntax`, `public/app.js syntax`.

#### E2. Artefak eksplorasi di root (untracked / tidak terdokumentasi)

- Skrip/jsone audit ad-hoc: `admin_extra.js/.json`, `audit_arkas_detail.js`, `audit_arkas_tabs.js`, `audit_school1_detail.json`, `audit_school1_tabs.json`, `audit_school2_detail.json`, `audit_school2_tabs.json`, `baseA_amounts.js/.json`, `kab_audit.js/.json`, `nonzero_scan.js`, `nonzero_school2.json`, `walk_no_history.js`, `walk_school2.json`, `walkA_school1.js/.json`.
- Folder evidence/eksplorasi: `audit/`, `step3/`, `shots/` (sebagian), `verification-popup-period/`, `backup/` (ignored), `golden/`, `temp/`, `_private/` (ignored, berisi credential sementara), `Contoh File Pdf/` (98 PDF sampel).
- Dokumen audit terbaru yang BELUM di-commit: `AUDIT-E2E-ROLE-HANDOVER-2026-09-02.md`, `AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md`, `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md`.
- Workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` dan `Akun Admin.xlsx` untracked/ignored.

**Kesesuaian aturan blueprint L432**: artefak eksplorasi belum di-commit (aman), tetapi keberadaannya tidak dicatat di mana pun; dokumen audit terbaru (02 Sep) sebaiknya segera di-commit atau dipindah ke arsip agar tidak hilang.

#### E3. Kebijakan `.gitignore` (relevan)

Meng-ignore: `.env*`, `node_modules/`, `*.log`, `/template/current.xlsx`, `/backup/`, `/sample/*.xlsx`, `/supabase/.env`, `/_private/`, `/Akun Admin.xlsx`, `/*.png`, `/*.jpg`, `audit-*.json`, `*-result.json`, dll. → screenshot/artefak di root memang sengaja tidak terversi; folder `step3/` **tidak** di-ignore (tetap untracked karena belum pernah `git add`).

---

### 6. TEMUAN F — Konflik klaim antar dokumen audit lama

| Isu | Dokumen A | Dokumen B | Keterangan |
|---|---|---|---|
| `test-bank-recap-propagation` | AUDIT-SINKRON-2026-09-01.md:54 → PASS | AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md:88-90 → FAIL (assert literal `rekap_edits` vs kode `rawRekapEdits`) | Dua hasil beda tanggal; perlu cek kondisi saat ini |
| REKAP SEMESTER (grup sama) | WEB-AUDIT-SEKOLAH-2026-09-01: Selisih 0 / VALID / Bank 6.903.636 | WEB-AUDIT-2026-09-01 (Kecamatan): keterangan `SELISIH`, Bank 0 | AUDIT-SINKRON menutup sebagai "bukan bug dataset terbaru"; commit `13a1341` kemudian mengubah engine BA/SPTJM mengikuti rekap |
| Jejak HEAD dokumen status | AUDIT-SINKRON (01 Sep): `78e8082` clean | AUDIT-SHARE-CHAT (02 Sep): `7bceca3` + tree kotor; README basi | Rantai: `78e8082` → ... → `7bceca3` → ... → `72019fd` (HEAD) |
| Golden test | README:22 "Golden formal PASS" | README:26 "belum final" | Dijelaskan GOLDEN-TEST-BASELINE (Opsi B, baseline 2026) |
| Tanggal baseline golden | nama file 08-28 | isi 08-30 | minor |
| Data Sidamekar → Kabupaten | audit lama: "tidak diterima" | AUDIT-E2E-ROLE-HANDOVER-2026-09-02:46-53 → **ditarik kembali** (ditemukan via filter `purwadadi`) | koreksi resmi sudah dicatat |
| Referensi REKAP BELANJA | ui-diff-report:121-125 → baseline tidak valid (duplikat TRIWULAN) | — | belum ada pengganti |

Tidak ditemukan kontradiksi antar dokumen soal STEP 6 grafik karena tidak ada dokumen audit grafik selain blueprint itu sendiri (tidak ada file audit terpisah untuk s6/s6d).

---

### 7. KESIMPULAN & REKOMENDASI (urutan kerja sebelum lanjut STEP 6)

1. **Perbaiki blueprint dulu** (satu commit terpisah):
   - Kontrol: HEAD → `72019fd`, previous milestone → `6257091`.
   - Tabel 3.1/3.2: STEP 6 → 🟡 IN PROGRESS (bukan DONE, bukan NOT STARTED); sesuaikan NEXT ACTION → "Rework STEP 6 terhadap reference", hapus "lanjut STEP 7".
   - Tambahkan changelog + evidence register untuk `6257091` dan `72019fd` serta keputusan audit ini.
2. **Bandingkan visual reference** (`sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png`) dengan implementasi (perlu verifikasi mata user/browser — sesi ini tidak dapat memproses gambar).
3. **Rework STEP 6** sampai cocok dengan reference, periksa juga: pemetaan kolom SISA vs TOTAL BELANJA (app.js L2529-2530), ikon kartu, konsistensi label REKAP SEMESTER vs sheet REKAP TRIWULAN.
4. Setelah cocok: jalankan syntax + contract test terkait, **screenshot baru**, minta **user verification**, baru ubah status blueprint menjadi DONE + commit bukti.
5. **Rapikan dokumentasi**: commit dokumen audit 02 Sep yang belum masuk git; buat ulang atau hapus referensi ke `PROJECT-STATUS-AKTUAL.md`/`HANDOVER.md`/`STATUS-COMPARE` yang tidak ada; perbarui README (HEAD, fase vs step).
6. Setelah STEP 6 benar-benar terversi + tervalidasi, baru lanjut STEP 7 (tema gelap) sesuai reference `THEMA GELAP UNTUK SEMUA TAB.png`.

---

### 8. BUKTI UTAMA (lokasi)

- Blueprint: `BOSP-PROJECT-CANONICAL-PLAN.md` L19-21, L115-141, L148-196, L199-210, L291-301, L357-365, L371-391, L442-449.
- Kode chart: `public/app.js` L2500-2596 (render), L2078 (pemicu), L559-561 (label modul); CSS `public/style.css` L824-854.
- Git: HEAD `72019fd`; `git log -S "s6d_semester_design"` → `72019fd`; 8 commit gap `52586b9..72019fd`; total 115 commit.
- Reference visual STEP 6: `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png` (ada).
- Bukti screenshot: `step3/s6d_*.png` (diklaim), `step3/s6b_*.png` & `s6_*.png` (generasi lama) — semua untracked.

---

## docs/audit/AUDIT-RIWAYAT-CHAT-VS-PROJECT-2026-09-04.md

> Sumber: `docs/audit/AUDIT-RIWAYAT-CHAT-VS-PROJECT-2026-09-04.md` · 7996 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Riwayat Chat vs Project

**Tanggal:** 2026-09-04  
**Sumber riwayat:** https://www.accio.com/work/share/12rVh6rjeQLO  
**Workspace:** `D:\tes\`  
**Metode:** pemeriksaan read-only terhadap riwayat share, struktur/file workspace, Git history/status, kontrak STEP 7, dan `public/style.css`.

### Kesimpulan

Project **tidak rusak total**, tetapi perubahan terakhir memang berhenti di kondisi **belum selesai dan belum aman untuk dianggap final**. Riwayat chat dan kondisi repo konsisten pada poin penting: STEP 7 dark theme sudah mulai diimplementasikan, tetapi sesi berhenti karena gangguan jaringan lalu kredit habis; verifikasi visual lintas tab/role/viewport belum dilakukan.

Ada dua kejanggalan nyata:

1. **Status dokumen kontrak tertinggal.** `STEP7-DARK-THEME-CONTRACT-2026-09-04.md` masih menyatakan implementasi belum dimulai dan berisi larangan memodifikasi kode, padahal commit `658a2d7` sudah mengubah CSS dan working tree masih memiliki perubahan CSS tambahan.
2. **Implementasi CSS bertumpuk.** `public/style.css` memiliki blok STEP 7 awal yang committed dan blok `STEP 7 FINAL CASCADE` yang belum committed. Keduanya menarget selector yang sama, sehingga hasil akhir bergantung pada urutan cascade dan tidak sepenuhnya konsisten.

**Verdict audit: PARTIAL / IN PROGRESS.** Tidak ada bukti conflict marker atau file UI utama lain yang ikut berubah, tetapi belum ada dasar untuk menyatakan STEP 7 selesai karena verifikasi visual dan finalisasi perubahan belum tuntas.

### 1. Rekonstruksi riwayat chat

Riwayat berisi implementasi **STEP 7 dark navy 3D theme** pada aplikasi dashboard sekolah bergaya ARKAS.

File dan batasan yang disebut:

- `ANALISIS-STYLE-REFERENSI-ARKAS.md`: referensi desain dark theme lama.
- `STEP7-DARK-THEME-CONTRACT-2026-09-04.md`: kontrak STEP 7 beserta addendum.
- `public/style.css`: satu-satunya file kode UI yang diubah.
- `public/app.js`, `public/index.html`, `server.js`: dinyatakan tidak boleh diubah.
- `BOSP-PROJECT-CANONICAL-PLAN.md`: rencana canonical dan status pekerjaan.

Kronologi teknis yang tertangkap:

1. Commit `12751b7` memperluas kontrak STEP 7 dari analisis dark theme lama.
2. Commit `658a2d7` menerapkan skin awal dark navy 3D secara CSS-only dan mengubah status plan menjadi `IN PROGRESS`.
3. Pada percobaan awal, blok STEP 7 berada sebelum blok dark legacy sehingga cascade lama menang dan tampilan tetap memakai tema lama.
4. Override kemudian dipindah ke bagian paling bawah `style.css`, lalu diperluas ke frame utama, topbar/sidebar/content, card, tabel, dan surface tersisa.
5. Dua percobaan edit gagal karena pola selector muncul di dua blok; riwayat menyatakan percobaan itu tidak mengubah file.
6. Verifikasi visual browser lintas tab/role/viewport belum dilakukan.
7. Sesi berakhir dengan beberapa gangguan jaringan, budget verifier habis, lalu pesan kredit tidak mencukupi `429` pada pesan terakhir.

### 2. Kondisi Git dan file sekarang

#### Commit

- `HEAD = 658a2d7` — `Implement initial dark navy 3D theme skin`.
- `12751b7` — `Expand STEP 7 contract from legacy dark theme analysis`.
- Urutan commit relevan: `63c17e2 -> 12751b7 -> 658a2d7`.

#### Working tree

- `public/style.css` adalah satu-satunya file tracked yang termodifikasi dan belum di-commit.
- Perubahan working tree pada `public/style.css` dilaporkan sekitar **+90 baris vs HEAD**.
- Banyak file/folder untracked masih ada, antara lain `step3/`, `audit/`, `_verify/`, `verification-popup-period/`, beberapa `out-*.json`, dan script pengukuran.

#### CSS

- `public/style.css` berjumlah sekitar 2635 baris.
- Blok STEP 7 awal berada sekitar baris 1871–1932 dan berasal dari commit `658a2d7`.
- Blok terakhir `STEP 7 FINAL CASCADE — after all legacy dark-theme blocks` berada sekitar baris 2546–2635 dan merupakan perubahan uncommitted.
- Blok final memakai banyak `!important` dan hardcoded hex navy, sementara blok awal memakai CSS custom properties. Ini bukan sekadar dokumentasi; ini adalah dua lapisan implementasi yang aktif bersamaan.

### 3. Temuan yang terkonfirmasi

| ID | Temuan | Dampak |
|---|---|---|
| K1 | Header/status kontrak masih `IMPLEMENTASI BELUM DIMULAI`, sedangkan plan dan kode sudah `IN PROGRESS`. | Dokumentasi SSOT tidak sinkron dengan keadaan kode. |
| K2 | Blok STEP 7 awal dan `FINAL CASCADE` menarget selector yang tumpang tindih. | Risiko override tidak konsisten dan sulit dipelihara. |
| K3 | Beberapa nilai visual berbeda antar blok, misalnya `.table-footer` memakai gradient pada blok awal tetapi flat color pada blok final; sebagian text-shadow juga hilang pada override final. | Tampilan aktual mungkin tidak sama dengan niat desain awal di semua komponen/state. |
| K4 | Perubahan terakhir belum di-commit. | Jika sesi terputus atau workspace di-reset, cascade final dapat hilang. |
| K5 | Verifikasi visual browser belum dilakukan. | Belum terbukti bahwa dark theme tampil benar pada semua tab, role, viewport, hover/focus/active, dan mode light/system. |
| K6 | Ada artefak sementara/untracked dan snapshot test historis yang berisi beberapa `FAIL`. | Workspace sulit dibaca; status test lama tidak boleh dianggap sebagai hasil verifikasi terakhir. |
| K7 | `_private/admin-temporary-credentials.txt` ada di disk. | Risiko keamanan operasional; jangan dibagikan atau di-commit, dan kredensial sementara perlu diganti/dicabut sesuai prosedur. ✅ **SUDAH DITUTUP 2026-09-21:** berkas itu **dipindahkan ke Recycle Bin** bersama `_private/audit-login.txt`, dan `template/backups/current-before-password-migration-*.xlsx` (berisi sandi sekolah teks biasa) juga dipindahkan — lihat `../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` B.7 baris **12** & **13** |

### 4. Hal yang tampak bersih

- Tidak ditemukan conflict marker Git (`<<<<<<<`, `=======`, `>>>>>>>`) pada file yang diperiksa.
- Tidak ditemukan literal `TODO/FIXME/HACK/XXX` pada area frontend/scripts yang diperiksa.
- `package.json` dan `package-lock.json` dilaporkan konsisten pada deklarasi dependency utama.
- Tidak ada indikasi bahwa `public/app.js`, `public/index.html`, atau `server.js` ikut diubah oleh implementasi STEP 7.
- Warna utama yang digunakan CSS dilaporkan cocok dengan palet pada addendum kontrak; masalah utamanya adalah struktur/duplikasi cascade, bukan mismatch palet.

### 5. Hal yang belum dapat dipastikan

- Hasil render visual aktual di browser setelah blok final ditambahkan.
- Apakah semua perubahan uncommitted memang dimaksudkan untuk dipertahankan atau sebagian merupakan eksperimen.
- Apakah test historis yang gagal sudah diperbaiki sejak snapshot tersebut; output yang tersedia adalah artefak historis, bukan verifikasi baru.
- Validitas runtime penuh karena `node_modules/express/package.json` tidak ditemukan saat inspeksi; dependency belum terpasang lengkap di workspace.
- Verifikasi independen tambahan hanya menghasilkan `PARTIAL` karena budget verifier terbatas, jadi audit ini bertumpu pada evidence dari pemeriksaan riwayat, workspace, dan Git yang sudah dikumpulkan.

### 6. Rekomendasi aman

Urutan yang paling aman sebelum melanjutkan perubahan:

1. **Jangan hapus atau reset apa pun dulu.** Simpan/commit checkpoint perubahan `public/style.css` setelah memastikan isi blok final memang diinginkan.
2. Rapikan STEP 7 menjadi **satu sumber cascade final**: pilih strategi token/CSS variables atau hardcoded final, lalu hilangkan duplikasi selector yang saling menimpa.
3. Sinkronkan status `STEP7-DARK-THEME-CONTRACT-2026-09-04.md` dengan kenyataan: implementasi sudah berjalan, tetapi belum selesai dan belum diverifikasi visual.
4. Jalankan verifikasi browser pada viewport desktop dan mobile, seluruh tab/role yang relevan, serta state hover/focus/active/editable/pagination dan regression light/system.
5. Setelah visual lolos, jalankan test yang relevan dan buat commit final terpisah dari artefak eksperimen.
6. Bersihkan atau karantina artefak untracked hanya setelah dipastikan tidak diperlukan; jangan memasukkan kredensial sementara ke commit.

### Ringkasan akhir

Gangguan jaringan dan kredit habis **memang memutus pekerjaan di fase finalisasi**, bukan membuat project kembali ke kondisi awal. Kondisi sekarang paling tepat disebut: **implementasi dark theme sudah ada, cascade final masih uncommitted dan bertumpuk, dokumentasi kontrak tertinggal, dan verifikasi visual belum dilakukan**.

---

## docs/audit/AUDIT-DARK-THEME-VS-REFERENCE-2026-09-05.md

> Sumber: `docs/audit/AUDIT-DARK-THEME-VS-REFERENCE-2026-09-05.md` · 11971 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Dark Theme vs Reference STEP 7

**Tanggal:** 2026-09-05  
**Mode:** read-only; tidak ada kode, data, layout, asset, atau logic yang diubah.  
**Reference:** `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png`  
**Current render:** browser lokal `http://localhost:3000`, dark mode, view BKU, ARKAS, REKAP SEMESTER, UNDUH, account dropdown, dan PENGATURAN AKUN.

### Kesimpulan utama

Dark theme project saat ini **sudah konsisten dan berfungsi di seluruh view**, tetapi masih berbeda dari reference pada karakter visual utama:

- Reference = **dark glass dashboard** dengan lapisan transparan, colored ambient glow, dan depth yang lebih terasa.
- Current project = **opaque dark navy dashboard** dengan gradient solid, border, dan shadow yang sudah rapi tetapi lebih datar.

Gap terbesar bukan layout atau struktur. Gap terbesar adalah **material treatment**: translucency, ambient background lighting, glass highlight, depth, dan beberapa state.

### Prioritas gap

| Prioritas | Area | Kondisi sekarang | Target reference |
|---|---|---|---|
| P0 | Glass/translucency | Card/panel opaque dengan gradient `#14213a → #101b30`; tidak ada `backdrop-filter` | Surface semi-transparan sehingga ambient background terlihat melalui layer |
| P0 | Ambient background | Background hampir flat deep navy; glow hanya samar di kanan atas | Glow warna biru, violet, teal, dan gold/tan menyebar di canvas |
| P1 | Card depth | Sudah ada border/shadow/inset, tetapi terasa seperti solid panel | Layered glass, highlight edge, shadow lebih dalam, dan perbedaan surface yang lebih kaya |
| P1 | Autofill password | State autofill masih berpotensi memunculkan warna terang/teks hitam | Autofill harus tetap dark navy dengan teks pale |
| P1 | Chart depth | Chart/dashboard terbaca, tetapi panel dan series masih flat | Panel glass, grid/axis muted, glow ringan pada series/metric |
| P2 | Shadow/bevel consistency | Hanya sebagian elemen yang memiliki depth kuat | Semua surface utama mengikuti satu resep bevel/shadow yang konsisten |
| P2 | Light-theme token leakage | Sebagian token legacy light masih ada di `:root`; komponen baru/khusus berisiko mengambilnya | Semua target dark component harus memakai token scoped dark |
| P3 | Hover/focus | Fungsional dan kontras baik; glow masih terbatas | State aktif/hover lebih menyatu dengan glass skin tanpa membuat kotak berlebihan |

### Temuan detail

#### 1. Global frame dan background — P0

**Current:**

- `body[data-theme="dark"]` memakai deep navy `#080f1f`.
- `.content` memiliki radial blue glow yang tipis dan gradient vertikal.
- Sebagian besar canvas tetap menjadi bidang navy gelap yang relatif rata.

**Reference:**

- Background reference memiliki beberapa sumber cahaya warna:
  - deep navy sebagai base;
  - bright blue di area navigasi/active state;
  - violet/purple di beberapa panel;
  - teal/green pada area tertentu;
  - gold/tan pada bagian atas dan accent card.
- Warna ambient terasa menyebar di belakang panel, bukan hanya satu radial glow.

**Kekurangan:**

- Belum ada ambient glow multi-warna yang cukup terlihat.
- Surface opaque menutup cahaya background, sehingga efek glass tidak muncul.
- Perbedaan antara background, shell, content, dan card belum cukup kaya.

**Yang bisa diperbaiki CSS-only:**

- Menambah beberapa radial gradient ber-opacity rendah pada `body/app-shell/main-col/content`.
- Menggunakan pseudo-element background-only bila elemen existing memang sudah memiliki pseudo-element; jangan menambah markup.
- Menjaga glow tetap di belakang konten agar tidak mengganggu keterbacaan.

#### 2. Card dan panel — P0/P1

**Current:**

- Surface utama memakai gradient solid `#14213a → #101b30`.
- Border `#2a3d5e` konsisten.
- Sudah ada outer shadow, inset top highlight, dan inset bottom shade.
- Depth sudah terlihat, tetapi panel masih terasa seperti blok solid.

**Reference:**

- Card terlihat seperti dark glass: ada lapisan permukaan, highlight edge, inner light, dan background glow yang terasa melewati/menyentuh panel.
- Surface tidak hanya berbeda warna; ada perbedaan material antara background, card, table, toolbar, dan modal.

**Selector yang perlu diprioritaskan saat implementasi:**

- `.school-info`
- `.sum-card`
- `.import-box`
- `.table-card`
- `.chart-card`
- `.doc-sheet`
- `.filter-card`
- `.settings-meta .sum-card`
- `.school-rekap-dashboard`
- `.school-metric-card`
- `.school-chart-panel`
- `.dl-card`
- `.account-settings-card`
- `.account-settings-section`
- `.account-menu`
- `.theme-menu`
- `.validation-menu`
- `.history-modal-card`
- `.period-calendar-card`
- `.period-calendar-popover`

**Kekurangan:**

- Belum ada `backdrop-filter`/semi-transparency pada target surface.
- Highlight panel masih terlalu seragam dan kurang mengikuti ambient color.
- Shadow belum selalu membedakan panel yang bertumpuk.
- Beberapa card khusus masih bisa mengambil style legacy light jika selector dark tidak menang.

#### 3. Sidebar dan topbar — P1

**Current:**

- Sidebar dan topbar sudah deep navy dengan border dan shadow.
- Active nav sudah royal-blue glowing pill.
- Icon asset tetap terlihat dan posisi tidak berubah.
- Topbar hover wrapper sudah diarahkan transparan.

**Reference:**

- Topbar lebih terasa sebagai glass strip dengan light edge dan ambient blue glow.
- Sidebar memiliki depth/inner highlight yang lebih kuat, terutama area logo dan active item.
- Active nav reference lebih luminous tetapi tetap memiliki dark lower shade.

**Kekurangan:**

- Topbar masih lebih solid daripada glass.
- Sidebar background belum memiliki ambient glow lokal yang cukup.
- Active nav sudah paling dekat dengan reference, tetapi highlight/bottom shade masih bisa dibuat lebih kaya.
- Icon chip harus tetap transparan sesuai keputusan user; jangan mengembalikan kotak hover di wrapper icon.

#### 4. Tabel dan viewer — P1

**Current:**

- Header sudah royal-blue gradient dengan teks putih.
- Body sudah dark navy dengan zebra row.
- Grid biru-muted dan hover/focus sudah ada.
- Semantic ARKAS pink/hijau/kuning sudah dipertahankan.

**Reference:**

- Header lebih vivid dan menyatu dengan glow biru.
- Body table tetap dark tetapi terasa lebih layered/glass.
- Footer/pagination memiliki panel depth yang lebih jelas.
- Category rows tetap semantic, dengan glow/edge yang lebih terkontrol.

**Kekurangan:**

- Table body masih opaque dan belum memiliki surface layering.
- Table toolbar dan footer masih terlalu mirip panel biasa.
- Shadow table card belum cukup memisahkan table dari background.
- Hover/focus sudah benar secara fungsi tetapi bisa memakai highlight glass yang lebih lembut.

**Catatan:** jumlah kolom, urutan, lebar, tinggi, scroll, pagination, data, dan struktur tidak boleh diubah.

#### 5. Dashboard dan chart — P1

**Current:**

- `.school-rekap-dashboard`, `.school-metric-card`, dan `.school-chart-panel` sudah memakai dark base, border, shadow, dan text tokens.
- Donut center sudah dark.
- Legend, axis, grid, label, dan text sudah cukup terbaca.
- Warna data tetap dipertahankan.

**Reference:**

- Metric card memakai accent yang lebih luminous.
- Chart panel memiliki material glass dan separation lebih kuat.
- Grid/axis lebih muted agar data series menjadi fokus.
- Glow pada data/metric lebih terkontrol.

**Kekurangan:**

- Panel chart masih flat dibanding reference.
- Series chart belum memiliki glow/edge yang cukup.
- Metric card belum memiliki perbedaan depth/accent yang sekuat reference.
- Donut/legend sudah terbaca, tetapi belum memiliki glass halo yang halus.

#### 6. UNDUH dan PDF/import cards — P1

**Current:**

- Tiga card UNDUH sudah dark navy dengan border/shadow.
- Tombol green/blue sudah glossy.
- Asset icon bernomor sudah terpasang.
- Container icon sudah dibuat transparan untuk menghindari kotak tambahan.

**Reference:**

- Download/PDF card memiliki accent warna dan glass depth yang lebih jelas.
- Card terasa lebih menyatu dengan canvas bercahaya.
- Tombol memiliki highlight top dan shadow pressed yang lebih nyata.

**Kekurangan:**

- Card masih opaque dan belum menangkap ambient glow.
- Accent icon/card belum memiliki halo yang konsisten.
- Deskripsi dan label masih sedikit terlalu redup pada beberapa kondisi.

#### 7. Pengaturan Akun dan dropdown — P1/P2

**Current:**

- Account card, section password, section Google, dropdown, dan status sudah dark.
- Input, placeholder, focus ring, button, dan status sudah ditangani.
- Icon container sudah dibuat transparan.

**Kekurangan:**

- Account card masih solid, belum glass.
- Section card belum memiliki perbedaan translucency yang cukup dari outer card.
- Dropdown sudah dark tetapi belum memiliki ambient edge/glass highlight seperti reference.
- Autofill password masih perlu regression khusus agar tidak bocor menjadi light/black text.

#### 8. Modal, popup, history, period calendar, toast — P2

**Current:**

- Sebagian besar sudah dark gradient, border, shadow, dan muted text.
- State menu/dropdown sudah konsisten.

**Kekurangan:**

- Belum memakai material glass yang sama dengan card utama.
- Beberapa popup masih terlihat sebagai dark solid box.
- Header/body/footer popup belum selalu memiliki layered separation.

#### 9. Controls dan state — P2/P3

**Sudah baik:**

- Button blue/green/red mempertahankan semantic color.
- Input dark dengan blue focus ring.
- Active nav kuat.
- Tooltip native tetap tersedia untuk memberi nama tombol.
- Topbar wrapper hover sudah diarahkan transparan.

**Kekurangan:**

- Hover state beberapa control masih punya rule legacy yang menimpa visual reference pada komponen non-topbar.
- Focus ring baik untuk aksesibilitas tetapi belum selalu memakai glow yang sama dengan reference.
- Active/pressed state pagination dan toolbar bisa lebih konsisten dengan bevel card.

### Audit lintas view

| View | Status skin saat ini | Gap utama |
|---|---|---|
| BKU | Dark konsisten; tabel/document terbaca | Opaque surface, belum glass/ambient glow |
| ARKAS | Paling mendekati karena active nav/table kuat | Card sekolah, toolbar, table depth, ambient glow |
| REKAP SEMESTER | Dashboard/chart sudah dark dan readable | Chart panel/metric card flat, series glow kurang |
| UNDUH | Card dan button konsisten | Download card opaque, accent/glass depth kurang |
| Account dropdown | Dark surface dan text baik | Belum glass, hover edge masih perlu review |
| PENGATURAN AKUN | Input/button readable | Outer/inner card solid, autofill perlu diuji lagi |
| PAJAK/RO/REKAP BELANJA | Shared table skin tersedia | Perlu memastikan viewer/filter surface tidak mengambil light token |
| BA REKON/LAM BA REKON/SPTJM | Document skin tersedia | Document sheet masih solid, highlight belum glass |
| BHP | Dark table/header tersedia | Selector khusus BHP perlu konsistensi dengan shared token |

### Yang tidak termasuk gap / tidak boleh diubah

- Tidak perlu menambah hamburger atau search baru.
- Tidak perlu menambah foto sekolah/card baru.
- Tidak perlu mengubah susunan sidebar/topbar/card/table.
- Tidak perlu mengubah ukuran atau posisi icon.
- Tidak perlu mengganti data, role, API, logic, handler, pagination, parser, upload, export, atau formula.
- Icon asset yang sudah disetujui tetap dipertahankan; hanya container/skin yang boleh disesuaikan.

### Rekomendasi urutan implementasi jika disetujui

1. **P0:** ambient background multi-layer dan token glass scoped di `body[data-theme="dark"]`.
2. **P0:** reusable glass surface untuk seluruh selector card/panel/modal/dropdown.
3. **P1:** table/toolbar/footer dan document surface.
4. **P1:** dashboard metric/chart/donut/glow.
5. **P1:** account settings/autofill regression.
6. **P2:** hover/focus/active polish dan popup consistency.
7. **Verification:** semua 11 tab, semua role yang tersedia, light-theme regression, desktop/mobile, no overflow, no console errors.

### Status audit

**Audit selesai.** Tidak ada file aplikasi yang diubah selama audit ini. Implementasi baru sebaiknya menunggu review user terhadap checklist di atas.

---

## docs/audit/AUDIT-WEB-STEP7-8-2026-09-06.md

> Sumber: `docs/audit/AUDIT-WEB-STEP7-8-2026-09-06.md` · 8017 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Web STEP 7 dan STEP 8

Tanggal: 2026-09-06  
Metode: Chrome user melalui audit browser read-only.  
Catatan bukti: hasil di bawah berdasarkan halaman yang terlihat dan laporan eksekusi sub-agent browser; bukan asumsi dari syntax/CSS saja.

### Ringkasan status

- **STEP 7 — Tema gelap semua tab:** **PARTIAL**, belum DONE.
- **STEP 8 — Full regression/E2E:** **PARTIAL**, belum DONE.

Alasan belum DONE: popup Notifikasi tidak menampilkan panel, Review PDF belum terverifikasi, beberapa popup tidak tersedia pada role tertentu, dan sebagian sweep responsive per modul masih terbatas. Built-in browser juga disabled sehingga audit dilakukan melalui Chrome user.

### Role yang diaudit

#### 1. Akun Sekolah — SD Negeri Koranji

Bukti yang terlihat:

- Akun: `sdn_koranji@gmail.com`
- Sekolah: SD NEGERI KORANJI
- NPSN: 20232932
- Wilayah: Purwadadi, Subang, Jawa Barat
- Tema terang dan gelap dibuka; tema dikembalikan ke tema awal.
- Semua 11 tab dibuka pada tema terang dan gelap: ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH.
- Desktop 1920x889, tablet 820x1180, mobile 390x844.
- Console/exception: 0 pada laporan audit.
- Overflow/blank: tidak ditemukan pada sweep yang dilakukan.

Catatan:

- BKU/BHP dalam state kosong menampilkan tombol Upload PDF dan Tambah Baris; tombol tidak diklik.
- Review PDF tidak terverifikasi karena viewer tidak muncul tanpa seleksi PDF.
- Popup Notifikasi tidak menampilkan panel.

Status role: **PASS untuk sweep tema/tab dasar, dengan PARTIAL pada Review PDF dan Notifikasi**.

#### 2. Admin Kabupaten — Kabupaten Subang

Metode perpindahan:

- Logout UI dari role sebelumnya.
- Username dipilih/diisi melalui riwayat/autofill form login.
- Login biasa, bukan Google.
- Password tidak ditampilkan atau disalin.

Bukti yang terlihat:

- Akun: `kab.subang@domain.com`
- Role: ADMIN KABUPATEN — Kabupaten Subang.
- Semua 11 tab dibuka pada tema terang dan gelap; tema dikembalikan ke terang.
- Popup/menu akun dan submenu Tema: PASS.
- Dropdown Validasi: buka-tutup PASS.
- Modal Atur Periode: buka-tutup PASS tanpa menekan Simpan.
- Notifikasi tidak merender panel.
- Viewport: desktop 1920x889, tablet 768x1024, mobile 390x844.
- Console/exception: 0 pada laporan audit.
- Overflow horizontal: tidak ditemukan pada viewport yang diperiksa.

Status role: **PASS untuk sweep utama, dengan PARTIAL pada Notifikasi**.

#### 3. Admin Kecamatan — Purwadadi

Metode perpindahan:

- Logout UI dari Admin Kabupaten.
- Dropdown native riwayat tidak dapat dipilih melalui aksesibilitas browser.
- Username `kec.purwadadi@domain.com` diketik dan password diisi oleh autofill Chrome.
- Login biasa, bukan Google.
- Password tidak ditampilkan atau disalin.

Bukti yang terlihat:

- Banner: ADMIN KECAMATAN — Purwadadi.
- Tema Terang → Gelap → Sistem → Terang: PASS.
- Tab yang terlihat dan dibuka: ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, RESET EMAIL, PENGATURAN.
- Modal Atur Periode: PASS tanpa Simpan.
- Popup Validasi: tidak terlihat pada role ini, N/A.
- Notifikasi: PARTIAL karena panel tidak muncul.
- Viewport: desktop 1920x889, tablet 768x1024, mobile 390x844; tidak ditemukan horizontal overflow pada sweep.
- Console error: 0.

Catatan: sweep mobile tidak dilakukan mendalam per setiap modul.

Status role: **PASS untuk sweep utama, PARTIAL untuk Notifikasi dan kedalaman responsive per modul**.

#### 4. Super Admin — Wilayah kecamatan

Metode perpindahan:

- Logout UI.
- Username `nextsstudio2026@gmail.com` diisi melalui form login dan password diisi autofill Chrome.
- Login biasa, bukan Google.
- Password tidak ditampilkan atau disalin.

Bukti yang terlihat:

- Banner: SUPER ADMIN.
- Menu akun: `nextsstudio2026@gmail.com · Wilayah kecamatan`.
- Tema Terang → Gelap → Sistem → Terang: PASS.
- Tab yang dibuka: ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, RESET EMAIL, PENGATURAN.
- Semua tab non-blank pada desktop 1920x889.
- Tablet 768x1024 dan mobile 390x844 diperiksa pada BKU/PENGATURAN; overflow horizontal dan overlap tidak ditemukan pada sweep tersebut.
- Popup Validasi dan Atur Periode tidak terlihat/hidden pada role ini, N/A.
- Notifikasi: PARTIAL karena ikon/badge ada tetapi panel tidak muncul.
- Console error/exception: 0.

Status role: **PASS untuk sweep utama, dengan PARTIAL pada Notifikasi dan N/A untuk popup yang memang hidden**.

### Status per area

| Area | Status | Bukti / catatan |
|---|---|---|
| Tema terang | PASS pada role yang diaudit | Toggle dan restore terlihat bekerja pada sekolah, Admin Kecamatan, Admin Kabupaten, Super Admin |
| Tema gelap | PASS pada sweep role yang diaudit | Tidak blank; dark background terbaca; tidak ada overflow yang dilaporkan |
| Semua tab utama | PASS pada sweep | Tab utama dibuka pada role yang diaudit; admin juga memiliki RESET EMAIL/PENGATURAN |
| Menu akun/submenu Tema | PASS | Dibuka dan ditutup pada role yang diaudit |
| Modal Atur Periode | PASS bila tersedia | Dibuka tanpa menekan Simpan; N/A pada Super Admin karena hidden |
| Dropdown Validasi | PASS bila tersedia | PASS pada Admin Kabupaten; N/A pada Admin Kecamatan/Super Admin bila tidak terlihat |
| Notifikasi | PARTIAL | Ikon/badge terlihat, tetapi panel tidak merender konten |
| Review PDF | PARTIAL/BLOCKED | Viewer tidak muncul tanpa seleksi PDF; tidak dilakukan upload atau submit |
| Responsive | PASS terbatas | Viewport desktop/tablet/mobile diperiksa; beberapa sweep mobile tidak mendalam per semua modul |
| Console error | PASS pada laporan browser | 0 error/exception dilaporkan pada sesi-sesi audit |
| Built-in browser | BLOCKED | Disabled di Accio Work; audit dilakukan melalui Chrome user |

### Kesimpulan dan gate berikutnya

STEP 7 dan STEP 8 **belum boleh ditulis DONE 100%** karena:

1. Panel Notifikasi tidak muncul dan belum diketahui apakah memang kosong atau bug.
2. Review PDF belum terverifikasi.
3. Responsive belum diuji mendalam untuk setiap modul pada setiap role.
4. Popup tertentu hidden pada role tertentu, sehingga hanya bisa diberi N/A, bukan PASS.
5. Built-in browser disabled; bukti berasal dari Chrome user.
6. Blueprint mensyaratkan user visual verification sebelum tahap dinyatakan DONE.

Perbaikan/validasi berikutnya yang paling tepat:

1. Investigasi panel Notifikasi.
2. Verifikasi Review PDF menggunakan PDF yang sudah tersedia tanpa submit/upload baru.
3. Ulangi responsive per modul hanya untuk area yang memiliki risiko layout tinggi.
4. Setelah user menyatakan hasil visual sesuai, baru ubah status STEP 7/8 di blueprint dan commit dokumentasi.

---

### ADDENDUM 2026-09-07 — Blocker Notifikasi, Review PDF, dan Tampilan Cetak ditindaklanjuti

- Commit `96a03ba` mengimplementasikan panel Notifikasi dan endpoint Review PDF.
- Perubahan lanjutan 2026-09-07 mengubah Review PDF dari modal Blob/iframe menjadi tab native penuh, menambahkan tombol `Tampilan Cetak` untuk BA REKON/LAM BA REKON/SPTJM, memperbaiki restore filename BKU/BHP/ARKAS, dan memperbaiki scroll dokumen F4 pada tab cetak mobile.
- Audit runtime final dicatat di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`:
  - Review PDF: **PASS** (BKU dan ARKAS; `application/pdf`, tab penuh, tanpa modal/iframe).
  - Tampilan Cetak desktop: **PASS** untuk BA REKON, LAM BA REKON, SPTJM.
  - Tampilan Cetak mobile 390 px: **PASS** (scroll internal aktif, toolbar tidak overlap).
  - Console/network: **PASS**, 0 error/exception dan request audit sukses 200.
- Status lama PARTIAL/BLOCKED di bagian utama dokumen ini adalah snapshot sebelum implementasi; jangan dibaca sebagai hasil final setelah addendum.
- **Status final setelah acceptance user 2026-09-07:** user mengonfirmasi STEP 6, STEP 7, dan STEP 8 sudah cocok. Dengan demikian STEP 6–8 ditandai **DONE 100% untuk scope yang disepakati** di `BOSP-PROJECT-CANONICAL-PLAN.md`.
- Full release/security/backup/deployment tetap berada pada STEP 9 dan tidak termasuk acceptance STEP 6–8.

---

## docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md

> Sumber: `docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md` · 8682 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Riwayat Chat Share vs Project — 2026-09-07

Tanggal audit: 2026-09-07
Sumber chat: https://www.accio.com/work/share/4zmNMAuU62Xg
Metode: ekstraksi isi share-chat via browser (38 pesan: 7 user, 31 AI) + verifikasi langsung terhadap working tree/commit project (`git diff`, `git show`, isi file, `node --check`).

### Ringkasan

- Isi chat yang dishare adalah **sesi debugging favicon/icon web** (bukan teks alamat — judul share "Perbaiki Tumpukan Teks Alamat di Mode Terang" tidak cocok dengan isi; seluruh sesi membahas icon tab aplikasi "KERTAS KERJA BOSP 2026" di `http://localhost:3000`).
- Permintaan final user (instruksi #7): favicon harus mengikuti **tema tampilan browser/OS**, bukan menu tema aplikasi. Solusi akhir di chat: `<link rel="icon">` dengan `media="(prefers-color-scheme: …)"` mengarah ke `Icon Web Mode Terang.png` / `Icon Web Mode Gelap.png`, tanpa wrapper SVG, tanpa Blob URL, tanpa `Icon Web 3.png`.
- **Status implementasi favicon: MATCH** — verifikasi pada 2026-09-07 terhadap working tree dan commit `96a03ba` menunjukkan solusi tersebut sudah terpasang persis. Semua 7 instruksi user di chat favicon tertuntaskan.
- Perubahan lanjutan Review PDF/cetak, restore filename, dan dokumentasi STEP 8 kemudian diselesaikan pada `c72ed12` setelah audit browser final PASS.

### 1. Daftar instruksi user vs verifikasi di project

| # | Instruksi user (ringkas) | Status akhir di chat | Verifikasi di project (2026-09-07) |
|---|---|---|---|
| 1 | Cek icon web langsung lewat web aktif | Selesai (verifikasi DOM) | Dua `<link rel="icon">` ada di `public/index.html` baris 7–8 sejak awal audit; konsisten. |
| 2 | Kenapa masih 1 icon; sudah restart server/laptop | Sebagian — tersangka cache favicon Chrome; lalu ganti ke Blob URL per tema (v8) | Implementasi v8 sudah ditinggalkan; tidak ada sisa kode Blob favicon di `app.js`. |
| 3 | Cara membuktikan icon kedua mode benar | Selesai (panduan DevTools Network + Console) | Mekanisme akhir dapat dibuktikan lewat Network (dua permintaan icon per tema). |
| 4 | Masih 1 icon; file PNG tidak muncul (screenshot DevTools) | Selesai — diagnosis: user mengganti tema Chrome/Edge, bukan tema aplikasi | Terkait perilaku browser; bukan cacat kode. |
| 5 | Icon tidak berubah di mode terang | Selesai — ganti mekanisme ke PNG langsung + query unik (`favicon=light-v9`/`dark-v9`) | Query versi final di kode: `?browser=light-v10` / `?browser=dark-v10` (lebih baru dari v9 yang disebut di chat; arah sama). |
| 6 | Keduanya masih icon gelap saat refresh | Sebagian besar selesai — halaman login selalu terang → icon terang; dashboard ikut tema tersimpan; cache-bust `app.js?v=59` | Terverifikasi: `showLoggedOut()` memanggil `applyTheme('light')` dan tema awal boot memilih `'light'` saat login tampil (`public/app.js`); `index.html` memakai `app.js?v=59`. |
| 7 | Minta ubah icon web berdasarkan mode tema **web**, bukan mode tema aplikasi | Selesai (klaim akhir 17:11) — favicon lepas dari `bosp-theme`, ikut `prefers-color-scheme` | **MATCH** — `index.html` baris 7–8 memakai `media="(prefers-color-scheme: light/dark)"`; `updateThemeIcons()` dikosongkan dengan komentar "Favicon mengikuti tema browser/OS, bukan tema aplikasi"; tidak ada referensi `Icon Web.png`/`Icon Web 3.png`/wrapper SVG/Blob favicon. |

Detail verifikasi asset:

- `sample/ref/Web/Icon Web Mode Terang.png` = 258.549 byte; `sample/ref/Web/Icon Web Mode Gelap.png` = 277.043 byte (angka sama persis dengan yang disebut di chat). Folder `sample/ref/Web/` **baru** (belum pernah di-commit) → di-commit pada `96a03ba`.
- Endpoint statis `/ref-assets` → `sample/ref` (server.js) sudah ada; URL di `index.html` (`/ref-assets/Web/Icon%20Web%20Mode%20Terang.png`) valid.
- Aset lama yang disebut "tidak dipakai" (`Icon Web.png`, `Icon Web 3.png`, wrapper SVG) tidak ditemukan di kode maupun folder `sample/ref/Web/`.

Batasan verifikasi (jujur): tampilan piksel icon di strip tab **tidak dapat dibuktikan lewat screenshot halaman** — verifikasi visual tab tetap milik user (sesuai kesimpulan chat). `node --check public/app.js` dan `node --check server.js` PASS pada kondisi sebelum commit.

### 2. Pekerjaan lama yang belum di-commit (di luar isi chat)

Saat audit, `git status` menunjukkan perubahan yang **bukan** berasal dari sesi chat favicon (sesi chat hanya menyentuh favicon + cache-bust). Isi & keputusan commit:

| Kelompok | Isi | Commit |
|---|---|---|
| Panel Notifikasi | Markup `#notification-panel` + toggle/badge di `index.html`; state `notifications`, `addNotification`, `renderNotifications`, localStorage `bosp-notifications-v1` di `app.js`; CSS panel (light+dark+mobile). Menjawab blocker audit lama ("panel Notifikasi tidak muncul", PARTIAL di `AUDIT-WEB-STEP7-8-2026-09-06.md` dkk.). | `96a03ba` |
| Review PDF + Tampilan Cetak | Review PDF kini tab native penuh via `window.open()` ke `GET /api/review-pdf`; modal Blob/iframe lama dihapus. Tombol `Tampilan Cetak` pada BA REKON/LAM BA REKON/SPTJM membuka tab penuh dengan `.print-page` + tombol `Cetak`; restore filename BKU/BHP/ARKAS diperbaiki; mobile 390px sudah bisa scroll dokumen F4. | Perubahan UI 2026-09-07; audit PASS di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md` |
| Logo/identitas | `public/icons/logo.png` & `sample/ref/LOGO.png` diganti ke file sama (1.092.230 byte). | `96a03ba` |
| Perilaku boot/restore | `bootApplication()`: komentar & kondisi hydration diubah — akun sekolah kini memulihkan dataset tersinkron dari server saat boot (sebelumnya non-sekolah yang di-hydrate). Ikut ter-commit sebagai bagian pekerjaan lama; perlu diperhatikan pada regression berikutnya. | `96a03ba` |
| Favicon (isi chat) | Dua `<link media="(prefers-color-scheme)">` v10; `updateThemeIcons()` kosong; login selalu light; `app.js?v=56 → v59`. | `96a03ba` |
| Aset favicon | `sample/ref/Web/` (2 PNG). | `96a03ba` |

Dokumen lama yang ikut di-commit pada commit sinkronisasi dokumen (lihat §3): `AUDIT-WEB-STEP7-8-2026-09-06.md`, `_progress.md`, `_sa_rolling.md`, `audit_kec_notes.md`, `audit_rolling_findings.md`, `audit_superadmin_notes.md`, `findings-role-switch-audit.md`, `audit_superadmin_state.json`, serta script probe `audit-walk.js`, `probe-walk.js`, `goto.js`, `extra.js`, `sa_sweep.js` (mengikuti konvensi repo: dokumen audit & helper probe di-commit sebagai bukti).

Tidak ikut di-commit (sengaja): `public/favicon-dark.svg` (269 byte, artefak pendekatan wrapper SVG dengan background hitam yang sudah ditinggalkan, tidak dirujuk kode mana pun — sudah dipindahkan ke Recycle Bin), file sementara ekstraksi chat (`msgs.json`, `extract_msgs.js`, `served_app.js` — juga sudah dipindah ke Recycle Bin).

### 3. Sinkronisasi dokumen dengan project (2026-09-07)

Dokumen yang diperbarui agar sesuai kondisi project sekarang:

| Dokumen | Perubahan |
|---|---|
| `BOSP-PROJECT-CANONICAL-PLAN.md` | Kontrol blueprint: HEAD acceptance terbaru, STEP 6–8 DONE 100% setelah user visual acceptance; detail audit/arsip sekarang dikelompokkan di `docs/audit`, `docs/tests`, dan `docs/analysis`. |
| `STEP7-DARK-THEME-CONTRACT-2026-09-04.md` | Header status: "IMPLEMENTASI BELUM DIMULAI" → "IMPLEMENTASI TELAH DITERAPKAN … MENUNGGU VERIFIKASI VISUAL FINAL USER" + pointer audit. |
| `AUDIT-WEB-STEP7-8-2026-09-06.md` | Addendum memperbarui blocker lama; hasil final Review PDF/cetak setelah `c72ed12` ada di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`. |
| `_progress.md` | Addendum 2026-09-07: tindak lanjut blocker; status tetap PAUSED untuk LIGHT/tablet/mobile sekolah. |
| `README.md` | Baris API `GET /api/review-pdf` + catatan antarmuka (favicon browser/OS, panel Notifikasi, Review PDF). |
| `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md` | Dokumen ini (laporan banding). |

### 4. Kesimpulan & sisa pekerjaan

1. Seluruh permintaan sesi chat share `4zmNMAuU62Xg` **terimplementasi**; tidak ada instruksi yang terlewat atau kontradiktif dengan kode.
2. Pekerjaan lama yang belum di-commit sudah di-commit logis (`96a03ba` = kode/aset awal; `cb2ab87` = sinkronisasi dokumen/artefak audit; `c72ed12` = Review PDF/cetak full-tab + status final).
3. Sisa yang masih **belum bisa ditutup otomatis**:
   - Full release/security/backup/deployment tetap berada di STEP 9.
   - Dua baseline assertion (`test-golden`, `verify-regional-empty`) perlu dipisahkan/diselesaikan; tidak terkait patch UI.
   - Perubahan restore filename sekolah sudah diuji PASS pada audit final.
4. User mengonfirmasi acceptance visual final STEP 6, STEP 7, dan STEP 8; status blueprint sudah dinaikkan menjadi DONE 100% untuk scope tersebut.
5. Logo manual `public/icons/logo.png` disetujui user sebagai aset identitas resmi dan dicatat pada commit acceptance terbaru.

---

## docs/audit/AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md

> Sumber: `docs/audit/AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md` · 3585 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit STEP 8 — Review PDF & Tampilan Cetak

Tanggal: 2026-09-07
Metode: built-in browser pada `http://localhost:3000`, sesi akun sekolah SD NEGERI KORANJI (NPSN 20232932), read-only; tidak upload, submit, sync, delete, atau menekan tombol cetak native.

### Kesimpulan

- **Review PDF: PASS** — dibuka sebagai tab browser penuh melalui endpoint native `application/pdf`, tanpa modal dan tanpa iframe.
- **Tampilan Cetak desktop: PASS** — BA REKON, LAM BA REKON, dan SPTJM membuka tab penuh berisi toolbar, tombol Cetak, dan dokumen.
- **Tampilan Cetak mobile 390 px: PASS** — `.print-page` menjadi scroll container yang benar; dokumen F4 dapat digeser, toolbar tetap terlihat, halaman tidak overflow.
- **Console/network: PASS** — 0 exception/error; endpoint sheet dan Review PDF sukses 200 pada audit.

### Bukti Review PDF

| Modul | Hasil |
|---|---|
| BKU setelah hard reload | `GET /api/review-pdf?filename=BKU+KORANJI.pdf` → native `application/pdf` |
| ARKAS | `GET /api/review-pdf?filename=RKAS+SDN+KORANJI.pdf` → native `application/pdf` |
| Modal/iframe lama | `#pdf-review-modal` tidak ada; iframe viewer tidak digunakan |

Perubahan sumber:

- `openPdfReview()` memakai `window.open(url, '_blank', 'noopener,noreferrer')` ke endpoint PDF langsung.
- Fallback filename memakai `state.files[state.current]`, sehingga modul ARKAS tidak mengambil file BKU.
- `restoreSchoolArkasOnly()` memulihkan `saved.files.bku/bhp/arkas` dari localStorage.
- Cache-bust frontend dinaikkan ke `app.js?v=60`.

### Bukti Tampilan Cetak

Ketiga dokumen berikut PASS pada desktop 1280 px:

- BA REKON
- LAM BA REKON
- SPTJM

Masing-masing tab baru memiliki:

- `.print-toolbar` dengan judul dan tombol `Cetak` (`window.print()`);
- `.print-page`;
- satu `.doc-sheet`;
- tidak ada modal tengah.

Pada mobile 390×844:

- `.print-page.clientWidth = 370`;
- `.print-page.scrollWidth = 818` karena dokumen F4 794 px;
- `scrollLeft` berhasil bergerak sampai 448 px;
- `documentElement.scrollWidth = innerWidth = 390`;
- toolbar tetap terlihat dan tidak overlap.

Perubahan CSS inline pada tab cetak:

- `body` dipaksa `display:block`;
- `.print-page` memakai `width:100%; overflow-x:auto` pada layar kecil;
- saat `@media print`, dokumen kembali `width:100%` tanpa bayangan/padding aplikasi.

### Test kode dan kontrak

PASS:

- `node --check public/app.js`
- `node --check server.js`
- `git diff --check`
- `test-document-metadata`
- `test-school-hydration-contract`
- `test-db-first-contract`
- `test-security-hardening-contract`
- `test-history-summary`
- `test-history-cross-tab`

Kegagalan baseline yang tidak disebabkan perubahan Review PDF/cetak:

1. `test-golden`: mismatch kapitalisasi `LAM BA REKON!A2` — expected `Triwulan I Tahun 2026`, actual `TRIWULAN I TAHUN 2026`.
2. `verify-regional-empty`: satu assertion lama gagal pada `regional rekap dan RO share one search filter`; assertion lain PASS.

Kedua baseline tersebut tidak diubah karena tidak terkait scope UI ini.

### Status STEP yang benar setelah audit

- **STEP 6:** user mengonfirmasi hasil grafik sudah cocok → **DONE 100% untuk scope STEP 6**.
- **STEP 7:** user mengonfirmasi tema terang/gelap dan kedua favicon sudah cocok → **DONE 100% untuk scope STEP 7**.
- **STEP 8:** user mengonfirmasi hasil Review PDF dan Tampilan Cetak sudah cocok; audit desktop/mobile/console/network PASS → **DONE 100% untuk scope STEP 6–8**.
- Full release/security/backup/deployment tetap berada di STEP 9. Dua baseline assertion lama dicatat sebagai backlog test terpisah dan tidak membatalkan acceptance UI STEP 6–8.

---

## docs/audit/AUDIT-ADMIN-DOWNLOAD-2026-09-08.md

> Sumber: `docs/audit/AUDIT-ADMIN-DOWNLOAD-2026-09-08.md` · 3207 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Admin Download — 2026-09-08

### Scope

Audit implementasi tiga tombol pada tab **UNDUH**, mode cakupan export admin, preservasi jalur akun sekolah, dan pemakaian workbook referensi untuk **Template Lengkap**.

### Keputusan yang dikunci

| Role | Mode yang tersedia |
|---|---|
| `ADMIN_KECAMATAN` | Per Sekolah, 1 Kecamatan |
| `ADMIN_KABUPATEN` | 1 Kecamatan, 1 Kabupaten |
| `SUPER_ADMIN` | Per Sekolah, 1 Kecamatan, 1 Kabupaten |
| `SEKOLAH` / `USER` | Jalur sekolah lama, tanpa mode picker admin |

Semua role tetap memiliki tiga tombol di tab UNDUH:

1. Unduh Excel
2. Unduh PDF
3. Unduh Template Lengkap

Untuk role admin, ketiga tombol membuka mode picker terlebih dahulu. Download baru dijalankan setelah mode dan cakupan dipilih.

### Implementasi

- Route admin baru:
  - `GET /api/admin/export-options`
  - `POST /api/admin/export-excel`
  - `POST /api/admin/export-pdf`
  - `POST /api/admin/export-full`
- Scope diputuskan server-side dari role admin dan daftar sekolah regional.
- `export-full` admin menggunakan workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` sebagai basis struktur 11 sheet.
- Daftar sekolah terpilih ikut diteruskan ke exporter sehingga sheet rekap dan daftar sekolah tidak kosong pada export admin.
- Tombol Excel/PDF di editor BKU/BHP disembunyikan untuk admin.
- Jalur ARKAS tetap terpisah dan tombol download-nya tetap tersedia.

### Preservasi akun sekolah

Route lama tidak diubah:

- `POST /api/export-excel` → `requireSchoolPayloadSelf`
- `POST /api/export-pdf` → `requireSchoolPayloadSelf`
- `POST /api/export-full` → `requireSchoolPayloadSelf`
- `POST /api/export-arkas` → `requireSchoolPayloadSelf`

Akun sekolah tidak membuka mode picker admin dan tetap mengunduh melalui jalur lama.

### Bukti verifikasi

#### Syntax dan contract

PASS:

- `server.js`
- `public/app.js`
- `lib/admin-exporter.js`
- Admin export contract
- Regional scope
- Authorization
- DB-first
- Download metadata
- Download XML
- Formula safety
- Download PAJAK
- Document metadata
- Security hardening
- School hydration
- History summary
- History cross-tab

#### Browser

PASS pada instance code terbaru `http://localhost:3100` untuk:

- Admin Kecamatan: tiga tombol, mode Per Sekolah + 1 Kecamatan, picker sebelum download.
- Admin Kabupaten: tiga tombol, mode 1 Kecamatan + 1 Kabupaten, picker sebelum download.
- Admin Kecamatan/Kabupaten: tombol Excel/PDF editor BKU/BHP tersembunyi.
- Admin Kecamatan/Kabupaten: tombol download Excel ARKAS tetap tampil.
- Akun sekolah: tiga tombol tetap tampil, tanpa picker admin; tombol editor BKU tetap tampil; ARKAS memakai route lama.

#### Belum terverifikasi live

- Super Admin belum dapat login pada sesi audit karena kredensial tidak tersedia. Matriks Super Admin sudah diverifikasi dari implementasi server dan contract test, tetapi belum melalui klik UI akun live.
- File export aktual tidak diunduh saat audit browser untuk menghindari konsumsi kuota download; exporter admin sudah lulus smoke test sintetis dan menghasilkan workbook 11 sheet dengan baris BKU.

### Status

**COMMITTED pada `f356b29` — implementasi dan focused verification PASS; live Super Admin verification masih pending.**

---

## docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-10.md

> Sumber: `docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-10.md` · 19360 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit — Riwayat Chat Terakhir vs Project Sekarang

| Field | Nilai |
|---|---|
| Tanggal audit | 2026-09-10 |
| Mode | **Read-only** (tidak ada source/data/konfigurasi yang diubah) |
| Verifikasi browser | 2026-09-10 13:44–13:58 WIB, Chrome user, Admin Kecamatan Purwadadi — laporan: `docs/tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md` |
| Objek chat | `https://www.accio.com/work/share/gTot6IOKbaH3` — "Melanjutkan Project dari Riwayat Chat Terakhir" |
| Workspace | `D:\tes` |
| Branch | `master` |
| HEAD aktual | `2b185ce fix: preserve history fields and school navigation` (2026-09-10 03:35 +0700) |
| Source of truth dokumen | `BOSP-PROJECT-CANONICAL-PLAN.md` |

---

### 1. Metode audit

1. Membaca isi chat share `gTot6IOKbaH3` secara langsung dari web.
2. Membaca seluruh dokumen project: blueprint kanonik, `README.md`, `docs/README.md`, seluruh isi `docs/audit`, `docs/analysis`, `docs/tests`, serta dokumen root yang belum masuk git.
3. Membandingkan klaim chat dengan kode aktual di HEAD: `git log`, `git show`, pembacaan `server.js`, `public/app.js`, `lib/supabase.js`.
4. Menjalankan syntax check dan contract test terkait riwayat (read-only, tidak ada tulis data).
5. Tidak melakukan login, upload, download, atau perubahan data.

---

### 2. Isi chat terakhir (ringkas)

Chat tersebut adalah lanjutan pemeriksaan bug pada **jalur riwayat** (dataset "Kertas Kerja SD Semester I 2026", Admin Kecamatan Purwadadi). Klaim utamanya:

#### 2.1 Bug A — kolom kode kosong di UI walau API terisi
- BHP: API `kode_kegiatan`, `kode_rekening`, `nomor_bukti`, `id_barang`, `harga_satuan` terisi 347/347, tetapi UI menampilkan kolom `KDJNS`, `KODE KEGIATAN`, `KODE REKENING`, `NOMOR BUKTI`, `ID BARANG`, `HARGA SATUAN` kosong.
- BKU: API terisi (Koranji 428/544 kode kegiatan), UI tetap kosong.
- Diagnosa chat: dua jalur mapping berbeda — jalur live/refresh sudah camelCase, jalur folder riwayat masih snake_case, sedangkan `renderTable()` membaca camelCase.
- Kesimpulan chat: **perbaikan sebelumnya belum berhasil**, karena `loadRegionalEditorDataset()` menimpa state dengan response mentah.

#### 2.2 Bug B — pager/sekolah
- Filter dikosongkan → footer "Menampilkan 1 dari 2 sekolah", tetapi tabel menampilkan gabungan dua sekolah.
- Klik page 2 → data pindah ke sekolah 2, **search box terisi otomatis** nama sekolah 2, footer menyempit jadi "1 dari 1", pager kehilangan sekolah 1.

#### 2.3 Bug C — setelah refresh
- Konteks riwayat hilang, aplikasi kembali ke live, tetapi tabel BKU tampil 0 baris sampai ada interaksi.

#### 2.4 Rencana perbaikan yang chat itu minta (6 poin)
1. Satu normalizer BKU/BHP yang dipakai jalur upload, live editor, folder riwayat, dan pager sekolah.
2. Response riwayat selalu dikonversi ke field tampilan: `kodeKegiatan`, `kodeRekening`, `nomorBukti`, `kdjns`, `idBarang`, `hargaSatuan`.
3. Saat satu sekolah dipilih: tabel hanya sekolah aktif; daftar pager tetap seluruh sekolah; filter tidak menimpa daftar pager.
4. Pisahkan konteks `historyGroupId` / `regionalSelectedNpsn` / `viewSearch`.
5. Pindah sekolah: pertahankan `historyGroupId`, ganti `regionalSelectedNpsn`, pager tetap "2 dari 2".
6. Pilih riwayat: scroll di-reset, tabel sekolah aktif tidak langsung terisi gabungan semua sekolah.

---

### 3. Kondisi project sekarang

#### 3.1 Git

- HEAD `2b185ce` (2026-09-10 03:35 +0700).
- **10 commit setelah HEAD yang tercatat di blueprint** (`f356b29`):

```text
2b185ce fix: preserve history fields and school navigation
41baee2 feat: navigate regional transaction tabs by school
fb28f02 perf: persist derived results across tab views
9badf77 fix: align admin download period and recap mapping
6612e8c fix: split admin school download template
7024ca2 fix: complete admin export and recap verification
c4d73ad fix: rename semester recap and stabilize school downloads
46245cd fix: isolate school export transaction rows
a8efebf checkpoint: preserve current export and UI changes
08cd869 Sync admin download audit pointer
```

- Working tree: **3 file modified**, **124 file untracked**.

#### 3.2 Apa yang sebenarnya sudah diimplementasikan

Commit `41baee2` + `2b185ce` mengimplementasikan tepat area yang dibahas chat:

| Perubahan | Lokasi | Bukti |
|---|---|---|
| Response riwayat memancarkan alias snake_case **dan** camelCase | `server.js` `/api/dataset-history/group/:groupId` (`kode_kegiatan: row.kode_kegiatan ?? row.kodeKegiatan`) | `git show 2b185ce` |
| Client riwayat menerima kedua format | `public/app.js` (handler history group) | `app.js:322-323` |
| `regionalSyncedSchools` ikut dikirim di response riwayat dan disimpan di state | `server.js` + `app.js:328-343` | `git show 2b185ce` |
| Scroll editor di-reset saat memilih riwayat | `app.js` (`editorWrap.scrollTop = 0`) | `git show 2b185ce` |
| `historyGroupId` selalu dikirim ke `editor-dataset`, server resolve `historyPeriodId` | `app.js` + `server.js:1629-1631` | `git show 2b185ce` |
| Pager sekolah dibatasi ke tab transaksi/regional | `app.js` `REGIONAL_SCHOOL_TABS = ['bku','bhp']`, `REGIONAL_VIEWER_SCHOOL_TABS = ['pajak','ro']` | `app.js:1909-1913` |
| Contract test baru | `scripts/test-history-navigation-contract.js` | commit `2b185ce` |

#### 3.3 Verifikasi yang gue jalankan sendiri

```text
PASS server.js syntax
PASS app.js syntax
PASS test-history-navigation-contract (8/8 check)
PASS test-history-cross-tab-contract
PASS test-history-summary-contract
```

Catatan penting: `test-history-navigation-contract.js` adalah **contract test berbasis substring source**, bukan uji perilaku browser. Test ini hanya membuktikan potongan kode ada di file, **bukan** membuktikan bug UI sudah hilang.

#### 3.4 Konfirmasi akar masalah di kode

Diagnosa chat terbukti benar secara struktural:

- `lib/supabase.js` (`listRegionalTransactionPayloads`, baris ~415-421) sudah memetakan ke camelCase → jalur live benar.
- Jalur riwayat mengambil `item.rows` mentah dari DB (snake_case) → inilah jalur rusak, dan sekarang ditambal alias di `server.js:1500-1512`.
- `renderTable()` membaca camelCase (`app.js:564-583`) → konsisten dengan diagnosa.

---

### 4. Perbandingan per poin: chat vs realita

| # | Yang diminta chat | Status di HEAD | Bukti | Gap |
|---|---|---|---|---|
| A | Kolom kode BHP/BKU terisi di jalur riwayat | **Diimplementasikan** | `server.js:1500-1512`, `app.js:322-323` | Belum ada verifikasi browser |
| B | Pager sekolah tidak menyempit / tidak menimpa filter | **Sebagian** | `regionalSyncedSchools` dipertahankan, `REGIONAL_SCHOOL_TABS` | Perilaku klik page 2 (auto-fill filter → "1 dari 1") belum dibuktikan berubah |
| C | Refresh tidak menghilangkan konteks + tabel 0 baris | **Tidak ditemukan perbaikan eksplisit** | — | Belum ada perubahan yang menyasar skenario ini |
| 1 | Satu normalizer terpusat untuk semua jalur | **Sebagian** | Alias inline di 2 titik + mapper terpisah di `lib/supabase.js` | Belum jadi satu fungsi normalizer tunggal |
| 2 | Response riwayat dikonversi ke field tampilan | **Ya** | `server.js:1500-1512` | — |
| 3 | Tabel hanya sekolah aktif, pager tetap semua sekolah | **Sebagian** | `app.js:328-343` | Perlu uji runtime |
| 4 | Pisahkan `historyGroupId` / `regionalSelectedNpsn` / `viewSearch` | **Sebagian** | State terpisah sudah ada | Belum ada jaminan tidak saling menimpa |
| 5 | Pindah sekolah pertahankan `historyGroupId`, pager "2 dari 2" | **Diimplementasikan** | `41baee2`, `app.js:1926-1929` | Perlu uji runtime |
| 6 | Pilih riwayat: scroll reset, tidak langsung gabungan | **Scroll ya** | `editorWrap.scrollTop = 0` | Perilaku "tidak langsung gabungan" belum dibuktikan |

---

### 5. Sinkronisasi dokumen

| Dokumen | Isi vs realita | Status |
|---|---|---|
| `BOSP-PROJECT-CANONICAL-PLAN.md` (single source of truth) | Mencatat HEAD `f356b29` (2026-09-08); tidak mencatat 10 commit sesudahnya | ⛔ **TERTINGGAL** |
| Blueprint — bagian bug riwayat BHP/BKU + pager | Tidak ada sama sekali | ⛔ **TIDAK ADA** |
| `README.md` | Terakhir update 2026-09-08; tidak menyebut bug/fix riwayat | ⛔ TERTINGGAL |
| `docs/README.md` | Aturan folder masih berlaku | ✅ OK |
| `docs/audit/AUDIT-ADMIN-DOWNLOAD-2026-09-08.md` | Relevan, tapi berhenti di `f356b29` | 🟠 Perlu lanjutan |
| Audit riwayat chat sebelumnya (`2026-09-02`, `2026-09-04`, `2026-09-07`) | Mencakup chat-chat SEBELUMNYA, bukan chat `gTot6IOKbaH3` | ⛔ **Belum ada audit untuk chat terakhir** |
| `bug_repro_findings.md` (untracked) | Bukti repro bug riwayat; masih menggambarkan bug sebagai aktif | 🟠 Untracked, timestamp 03:56 (20 menit SETELAH commit 03:35) |
| `bosp-verifikasi-findings.md` (untracked) | Temuan verifikasi admin download | 🟠 Untracked |
| `SCOPE-MASTER-ARSITEKTUR-BOSP.md` (untracked) | Arah arsitektur baru | ⛔ **Tidak ada di blueprint** |
| `SCOPE-GABUNGAN-FINAL-BOSP.md` (untracked) | Scope gabungan final | ⛔ **Tidak ada di blueprint** |
| `SCOPE-PERUBAHAN-TEMPLATE-PERIODIK.md` (untracked) | Scope template versioning per periode | ⛔ **Tidak ada di blueprint** |

---

### 6. Konsep project (hasil pembacaan seluruh dokumen)

#### 6.1 Inti
Aplikasi web **Kertas Kerja BOSP** yang memetakan PDF `BKU` / `BHP` / `ARKAS` → dataset per **sekolah + periode** → engine menghitung sheet turunan → tampilan regional untuk Admin Kecamatan, Admin Kabupaten, Super Admin, plus export Excel/PDF.

#### 6.2 Alur
```text
PDF BKU/BHP → parser → payload sekolah → engine
→ PAJAK / RO / REKAP SEMESTER / REKAP BELANJA / BA REKON / LAM BA REKON / SPTJM
→ browser atau export
```

#### 6.3 Role & scope (server-side, LOCKED)
| Role | Scope |
|---|---|
| Akun Sekolah | Satu sekolah sendiri |
| Admin Kecamatan | SD/SDN Negeri dalam kecamatan |
| Admin Kabupaten | SD + SMP Negeri dalam kabupaten |
| Super Admin | Lintas wilayah sesuai guard |

#### 6.4 Workbook referensi
`1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` — 11 sheet, hanya ditiru **struktur/susunan/daftar sekolah**, bukan sumber data live.

#### 6.5 Workflow status dataset
`SYNCED → FORWARDED → VERIFIED → LOCKED`

#### 6.6 Roadmap blueprint (STEP 0–9)
STEP 0–8 dinyatakan DONE 100% (dengan user acceptance 2026-09-07). **STEP 9 (security, backup, deployment) belum dimulai.** — ⚠️ **KOREKSI 2026-09-21:** pernyataan *"belum dimulai"* **sudah tidak berlaku**. STEP 9 kini **IN PROGRESS dan sebagian besar beres**: takaran **9 selesai · 2 sebagian · 1 ditunda pemilik · 6 belum · 1 belum bisa dipastikan**, dan aplikasi **sudah live di produksi** sejak 2026-09-20. Rincian di **B.7**. Baris di atas adalah hasil audit **2026-09-10** dan disimpan sebagai riwayat.

#### 6.7 Arah konsep BARU dari 3 dokumen SCOPE (belum di blueprint, belum diimplementasi)
1. **Data resmi read-only** — ARKAS/BKU/BHP tidak boleh diedit lewat UI (tanpa tambah/hapus/contentEditable). Perbaikan hanya lewat upload ulang file resmi.
2. **Template versioned per periode** — admin bisa upload template; template baru tidak menimpa lama; template di-binding ke jenis download + tahun + semester/triwulan; download periode lama memakai template lama (pagu, `G8`, `H8`, nama sheet rekap ikut versi lama).
3. **Validasi upload template** — wajib `.xlsx` valid, minimal 11 sheet, sheet inti lengkap, tidak memaksa `template RKAS.xlsx` / `template-bku-bhp.xlsx` ikut validasi 11 sheet.
4. **Konsep arsitektur jangka panjang (status: DISKUSI SAJA)** — satu normalizer, engine hitung sekali per sekolah+periode, cache hasil, core tidak bergantung alamat cell Excel, performa pindah tab.

> Catatan: arah SCOPE ini **belum terkunci** — dokumennya sendiri masih mencantumkan 10 pertanyaan yang harus diputuskan lebih dulu sebelum coding.

---

### 7. Kesimpulan audit

> **Kode: fix sudah di-commit, tetapi tidak menyentuh lapisan yang dirender. Bug A dan Bug B masih hidup. Dokumen juga belum sinkron.**

> ⚠️ **Koreksi:** kesimpulan awal audit ini ("kode sudah selaras dengan chat") dinyatakan berdasarkan pembacaan kode + contract test saja. Verifikasi browser pada §9 **membatalkannya**: fix di `2b185ce` menambal jalur `dataset-history/group`, sedangkan render memakai jalur `editor-dataset` yang masih mengirim row mentah. Lihat §9.1.

1. **Kode: fix ada tapi salah lapisan** — `41baee2` + `2b185ce` mengimplementasikan perbaikan, tetapi normalisasi dipasang di `GET /api/dataset-history/group/:groupId` dan handler client-nya, bukan di `GET /api/admin/region/editor-dataset` yang dijalankan `loadRegionalEditorDataset()`. Akibatnya state tetap terisi row snake_case mentah dan tabel riwayat tetap kosong.
2. **Bukti runtime: Bug A & Bug B MASIH ADA** — BHP riwayat 0/243 di enam kolom kode sementara API 243/243 terisi; footer "1 dari 6 sekolah" padahal tabel memuat 825 baris / 6 NPSN; klik pager mengisi otomatis kolom pencarian dan mengolaps pager.
3. **Bug C sebagian hilang** — tabel tidak lagi kosong setelah refresh; tetapi konteks riwayat tetap tidak bertahan.
4. **Contract test menyesatkan** — `test-history-navigation-contract.js` lulus karena hanya mengecek keberadaan string di source. Test itu tidak mendeteksi bahwa lapisan yang dinormalisasi bukan lapisan yang dirender.
5. **Tidak sinkron di level dokumen** — blueprint sebagai single source of truth masih di `f356b29`, tertinggal **10 commit**, dan **sama sekali tidak mencatat** bug riwayat BHP/BKU, fix-nya, maupun 3 dokumen SCOPE baru. Ini melanggar aturan dokumentasi blueprint sendiri.
6. **Dokumentasi fix saat ini menyesatkan** — selama tidak ada audit browser lanjutan, commit `fix: preserve history fields and school navigation` mudah dibaca sebagai "sudah beres" padahal belum.
4. **Risiko arah ganda** — 3 dokumen SCOPE (upload template versioning + data read-only + arsitektur baru) memiliki arah yang belum tercatat di blueprint dan sebagian bertentangan dengan catatan blueprint saat ini (blueprint menyebut STEP 9, sedangkan dokumen SCOPE berbicara yang lain).
5. **Risiko kebersihan workspace** — 124 file untracked di root, termasuk script debug dan 5 dokumen `.md`. Ini melanggar aturan `docs/README.md` & blueprint bahwa artefak eksplorasi tidak boleh menumpuk di root tanpa keputusan.

---

### 8. Rekomendasi (status per 2026-09-18: sebagian sudah dieksekusi)

> **Koreksi 2026-09-18:** judul aslinya berbunyi *"BELUM dieksekusi — menunggu keputusan user"*. Sebagian rekomendasi di bawah **sudah dikerjakan**: perbaikan pager sekolah → keputusan **76** dan **B.1 nomor 10 & 11**; sinkronisasi blueprint → dikerjakan berkala (terakhir 2026-09-18); verifikasi browser bug riwayat → sudah dijalankan (§9). Teks di bawah dipertahankan sebagai jejak.

1. ~~**Verifikasi browser** untuk bug riwayat BHP/BKU + pager sekolah~~ → **SUDAH DIJALANKAN 2026-09-10 (§9)**; hasil: Bug A & Bug B masih ada, Bug C (tabel kosong) hilang. Langkah berikutnya: **perbaiki di lapisan yang benar** — normalisasi row di `GET /api/admin/region/editor-dataset` (atau di `loadRegionalEditorDataset()` sebelum masuk state), lalu ulangi verifikasi browser yang sama sebagai gate.
2. **Perbaiki pager sekolah** — pertahankan daftar sekolah penuh saat satu sekolah dipilih, jangan biarkan pilihan pager menimpa kolom pencarian, dan pastikan state pager tidak bocor antar tab (PAJAK/RO ikut terpengaruh).
3. **Jangan anggap contract test sebagai bukti** — tambahkan assertion perilaku (atau gate browser) untuk jalur riwayat, karena contract test saat ini lulus meski bug masih hidup.
4. **Sinkronkan blueprint** — catat 10 commit tertinggal, tambahkan entri bug riwayat BHP/BKU + status fix yang belum tuntas, dan masukkan 3 dokumen SCOPE sebagai arah baru (status: draft/belum dikunci).
5. **Jangan biarkan commit message menyesatkan** — `fix: preserve history fields and school navigation` perlu diberi koreksi tertulis bahwa fix belum menyentuh lapisan render.
6. **Putuskan nasib 3 dokumen SCOPE** — kunci, revisi, atau arsipkan — karena selama masih untracked dan tidak di blueprint, arah project jadi ambigu.
7. **Bersihkan root** — pindahkan/kirim ke Recycle Bin script debug & file sementara sesuai `docs/README.md`.
8. **Jangan buka ulang STEP 6–8** kecuali ada regresi nyata.

---

### 9. Verifikasi browser (2026-09-10, 13:44–13:58 WIB)

Verifikasi dijalankan langsung di aplikasi (Chrome user, `http://localhost:3000`, banner **ADMIN KECAMATAN / Purwadadi**, dataset "Kertas Kerja SD Semester I 2026" — **6/35 sekolah**, FORWARDED, Terkunci). 0 console error. Laporan penuh: `docs/tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md`.

| Temuan | Hasil verifikasi | Bukti kunci |
|---|---|---|
| Bug A — kolom kode kosong padahal API terisi | 🔴 **MASIH ADA** | BHP riwayat: KDJNS / KODE KEGIATAN / KODE REKENING / NOMOR BUKTI / ID BARANG / HARGA SATUAN = **0/243 tiap kolom**. API riwayat: `kode_kegiatan` dsb. **243/243 nonEmpty** (snake_case), varian camelCase **0**. Kontrol LIVE sekolah+baris sama: **243/243 terisi**. BKU riwayat KODE KEGIATAN 0/383 vs API 303 dan live UI 303. |
| Bug B (i) — footer "1 dari N" tapi tabel multi-sekolah | 🔴 **MASIH ADA** | BHP: footer "Menampilkan 1 dari 6 sekolah" + tabel 825 baris / **6 NPSN**. BKU: "1 dari 6" + 2169 baris / 6 NPSN. PAJAK: "2 dari 6" + tabel 6 NPSN. |
| Bug B (ii) — pager mengisi otomatis kolom pencarian | 🔴 **MASIH ADA** | Klik halaman 2 → kolom pencarian auto-terisi `SD NEGERI EKABAKTI` (BHP & BKU). |
| Bug B (iii) — daftar sekolah menyempit | 🔴 **MASIH ADA** | Pager 6 tombol → kolaps 1 tombol, footer "1 dari 1"; klik halaman 1 **tidak** kembali ke sekolah 1. |
| Bug B tambahan — state pager bocor antar tab | 🔴 **MASIH ADA** | PAJAK & RO langsung membuka halaman **2** ("Menampilkan 2 dari 6 sekolah") tanpa interaksi. |
| Bug C (a) — tabel kosong setelah refresh | 🟢 **HILANG** | Setelah F5: app kembali live, `editor-dataset?npsn=20232668` 200 tanpa historyGroupId, tabel BKU **"383 baris"** terisi tanpa interaksi. |
| Bug C (b) — konteks riwayat bertahan setelah refresh | 🟠 **Masih tidak bertahan** | Dialog riwayat tertutup, tidak ada penanda riwayat, yang dimuat adalah data live. |
| Poin 3/5 — pager tetap seluruh sekolah saat satu sekolah dipilih | 🔴 **Gagal** | Tabel memang hanya 1 NPSN, tetapi pager kolaps jadi "1 dari 1" (bukan "2 dari 2"). Pengecualian: PAJAK tetap memuat 6 NPSN. |

#### 9.1 Akar masalah yang terkonfirmasi

Fix di `2b185ce` menambal **lapisan yang salah**. Yang dinormalisasi adalah response `GET /api/dataset-history/group/:groupId` (dipakai dialog riwayat) dan handler client-nya. Namun render tabel memakai jalur lain:

```text
selectHistoryGroup()  → GET /api/admin/region/editor-dataset?npsn=…&historyGroupId=SUMMARY|…
                      → server mengembalikan row mentah (snake_case) — server.js:1655-1656, 1671-1683
                      → app.js:1463-1464 menugaskan langsung ke state.bku/state.bhp TANPA normalisasi
                      → renderTable() membaca camelCase (app.js:564-583) → kolom kosong
```

Ini **persis** prediksi chat: perbaikan di `selectHistoryGroup()` tidak cukup karena `loadRegionalEditorDataset()` menjalankan request lagi dan menimpa state dengan response mentah.

#### 9.2 Yang tidak dapat diverifikasi di sesi ini

1. Skenario "1 dari 2 sekolah" — dataset pada build ini berisi 6 sekolah, bukan 2.
2. Filter ketik bebas: mengetik `KORANJI` tidak memfilter (tetap 825 baris); input dilakukan programatik, bukan per-keystroke.
3. Status HTTP dari log jaringan halaman (tool capture kosong; status diverifikasi dengan fetch ulang).
4. Upload/sync/atur periode/hapus (read-only), serta tab ARKAS/REKAP/BA REKON/LAM/SPTJM/UNDUH tidak diuji.
5. Asal kolom `KDJNS` — field `kdjns` tidak ada di payload API mana pun.

---

### 10. Batas audit

- Audit ini **tidak mengubah** source, data, schema, konfigurasi, maupun dokumen project.
- Verifikasi browser dijalankan read-only: tidak ada upload, sync, hapus, atau perubahan periode. Satu-satunya aksi tulis adalah menulis file laporan.
- Status Bug A dan Bug B sekarang **berbasis bukti runtime**, bukan hanya kode.
- `bug_repro_findings.md` dan `bosp-verifikasi-findings.md` dibaca sebagai klaim repro; sebagian klaimnya kini terkonfirmasi oleh verifikasi browser di atas.

---

## docs/audit/AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md

> Sumber: `docs/audit/AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md` · 26776 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Read-only Workbook Referensi vs Aplikasi Admin Kecamatan

### 1. Ruang lingkup dan batasan

Audit ini hanya membaca dan membandingkan:

- Workbook referensi: `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`
- Source aplikasi: `server.js`, `public/index.html`, `public/app.js`, `lib/engine.js`, `lib/xlsx-ops.js`, `lib/supabase.js`
- Dokumen konteks: `README.md`, `Kondisi aplikasi sekarang.txt`, `ANALISIS-RILIS-STATUS-TERKINI.md`

Tidak dilakukan:

- Perubahan workbook.
- Perubahan kode aplikasi.
- Upload, sinkronisasi, edit, penyimpanan, approval, reset, atau perubahan data produksi.
- Perubahan Supabase atau `template/current.xlsx`.

Catatan teknis audit: workbook cukup besar/kompleks untuk dimuat penuh dengan ExcelJS dalam satu proses; audit struktur dilakukan menggunakan pembacaan XML/XLSX read-only melalui parser `lib/xlsx-ops.js` dan inspeksi source.

---

### 2. Ringkasan eksekutif

#### Kesimpulan utama

Workbook referensi adalah **model kerja terintegrasi berbasis formula Excel**. Ia bukan sekadar kumpulan tabel. Alur bisnisnya adalah:

```text
Daftar Sekolah + Kode Rekening
              │
              ▼
             BKU ───────► PAJAK
              │
              ▼
              RO
              │
              ▼
     Rekap Semester I
              │
              ▼
        Rekap Belanja
              │
              ▼
          BA Rekon
              │
              ▼
       Lampiran BA Rekon
              │
              ▼
            SPTJM
              │
              ▼
             BHP
```

Aplikasi sekarang sudah meniru sebagian besar **nama tab, layout dasar, parser PDF, dan mesin komputasi sheet turunan**, tetapi viewer Admin Kecamatan belum setara dengan workbook dalam beberapa fungsi penting:

1. **Workbook memiliki pemilih sekolah berbasis NPSN/formula VLOOKUP; aplikasi Admin Kecamatan belum memiliki pemilih sekolah yang jelas untuk dokumen BA/LAM/SPTJM.**
2. **Workbook memiliki formula lintas sheet yang lengkap; aplikasi menghitung ulang melalui `lib/engine.js`, tetapi hanya dari payload runtime sekolah yang tersedia.**
3. **Workbook memiliki data agregat seluruh sekolah dalam satu file; aplikasi Admin Kecamatan seharusnya memakai query scoped dari master/data transaksi, tetapi transaksi BKU/BHP masih in-memory dan belum menjadi sumber kebenaran Supabase.**
4. **Workbook referensi berisi data tahun 2025 Semester I; aplikasi berjalan pada konteks 2026 Semester I. Periode, tahun, dan sumber data belum menjadi model periode persisten yang setara workbook.**
5. **Workbook memuat BHP sebagai data transaksi besar; aplikasi memiliki tab BHP, tetapi data kerja masih berasal dari upload/payload sekolah, bukan repositori transaksi terpusat.**
6. **Workbook mendukung kalkulasi formula dan referensi Excel; viewer web hanya menampilkan hasil yang sudah dibaca/di-override server dan tidak menjadi mesin spreadsheet penuh.**

#### Status kesenjangan

| Area | Penilaian |
|---|---|
| Daftar tab utama | Sebagian besar sudah ada |
| Header/struktur visual dasar | Ada, tetapi tidak selalu sama dengan workbook referensi |
| Parser/upload PDF | Ada untuk BKU/BHP |
| Kalkulasi sheet turunan | Ada melalui `lib/engine.js` |
| Viewer Admin Kecamatan | Ada, tetapi belum lengkap sebagai workflow multi-sekolah |
| Pemilihan sekolah untuk dokumen | Belum memadai |
| Persistence BKU/BHP | Belum selesai; masih runtime/local/browser |
| Formula Excel penuh | Tidak sepenuhnya tersedia di viewer web |
| Audit perubahan transaksi | Belum menyeluruh |
| Export berdasarkan scope regional | Belum setara kebutuhan final |
| Periode 2025 vs 2026 | Belum dimodelkan sebagai dataset/version yang tegas |

---

### 3. Inventaris workbook referensi

Workbook memiliki **11 sheet**:

| Sheet workbook | Ukuran/indikator audit | Fungsi bisnis |
|---|---:|---|
| `Daftar Sekolah` | 1.064 baris XML; 15 kolom; 18 formula | Master sekolah, NPSN, nama, status, kecamatan, pagu, salur, rekening, kepala sekolah, bendahara |
| `Kode_Rekening` | 281 baris; 3 kolom; tanpa formula | Referensi kode rekening, uraian objek, blok belanja |
| `BKU` | 51.971 baris XML; 13.675 baris data; 10 kolom | Sumber transaksi utama: tanggal, kode, uraian, penerimaan, pengeluaran, saldo |
| `Pajak` | 129 baris; 22 kolom terdeteksi; 47 formula | Pajak dipungut, disetor, NTPN/NTB, dan sisa pajak |
| `Rekap_Semester_I` | 927 baris; 12 kolom; 71 formula | Agregat per sekolah: salur, saldo awal, belanja, total belanja, sisa, selisih |
| `RO` | 9.910 baris XML; 9.907 baris data; 6 kolom; 14.994 formula | Rincian objek belanja per NPSN dan kode rekening |
| `Rekap Belanja` | 924 baris; 11 kolom; 13.708 formula | Rekap pendapatan/belanja/saldo dan perbandingan rekap |
| `BA_Rekon` | 35 baris XML; 9 merge; 16 formula | Berita acara rekonsiliasi per sekolah |
| `Lamp.BA_Rekon` | 305 baris XML; 8 kolom; 299 formula | Lampiran rincian KdJns, KdRO, NmRO, jumlah, dan selisih |
| `SPTJM` | 34 baris XML; 11 kolom; 16 formula | Surat pernyataan tanggung jawab mutlak per sekolah |
| `BHP` | 27.620 baris XML; 23.319 baris data; 13 kolom; 102 formula | Rincian barang habis pakai, bukti, jumlah, harga, realisasi |

#### Detail struktur penting workbook

##### `Daftar Sekolah`

Header utama yang ditemukan:

- `NO`
- `NPSN`
- `Nama Sekolah`
- `Status`
- `Alamat`
- `Kecamatan`
- `Pagu`
- `Salur Tahap I`
- `Nomor Rekening`
- `Nama Rekening`
- `Nama Kepala Sekolah`
- `NIP Kepala Sekolah`
- `Nama Bendahara`
- `NIP Bendahara`

Workbook referensi memuat sekolah lintas kecamatan dalam satu master. Contoh awal adalah `SD NEGERI BANTAR`, NPSN `20232589`, Kecamatan Binong. Ini menjelaskan mengapa penyajian langsung workbook tanpa filter scope akan membocorkan sekolah antar-kecamatan.

##### `BKU`

Struktur header transaksi yang terdeteksi mencakup:

- NPSN
- Tanggal
- Kode Kegiatan
- Kode Rekening
- Nomor Bukti
- Uraian
- Penerimaan
- Pengeluaran
- Saldo

BKU menjadi sumber formula untuk sheet turunan. Workbook memakai rentang formula besar sampai baris Excel maksimum, misalnya `BKU!$G$12:$G$1048576`.

##### `Pajak`

Struktur header bertingkat:

- Identitas transaksi: NPSN, Nama Sekolah, Tanggal, Kode Kegiatan, Kode Rekening, Nomor Bukti, Uraian/Belanja, Jumlah Belanja.
- Pajak dipungut: Nilai PPN, PPh 21, PPh 22, PPh 23, Pajak Daerah.
- Pajak disetor: Nilai PPN, No. NTPN, PPh 21, No. NTPN, PPh 22, No. NTPN, PPh 23, No. NTPN, Pajak Daerah, No. NTB.
- Sisa Pajak TA 2025: Nilai PPN, PPh 21, PPh 22, PPh 23, Pajak Daerah.

Formula utama PAJAK adalah selisih pajak dipungut dan disetor, misalnya:

```text
X4  = I4 - N4
Y4  = J4 - P4
Z4  = K4 - R4
AA4 = L4 - T4
AB4 = M4 - V4
```

##### `RO`

Header:

- NPSN
- KDJNS
- KODE REKENING
- RINCIAN OBJEK
- BLOK BELANJA
- JML
- NMSKL
- KECAMATAN

Formula contoh menunjukkan RO dikelompokkan menurut **kode rekening dan NPSN**, bukan hanya total wilayah:

```text
SUMIFS(BKU!G, BKU!D, kode_rekening, BKU!A, NPSN)
VLOOKUP(NPSN, Daftar Sekolah, nama sekolah)
VLOOKUP(NPSN, Daftar Sekolah, kecamatan)
```

##### `Rekap_Semester_I` dan `Rekap Belanja`

Keduanya menyajikan agregat per sekolah dengan identitas:

- Nomor
- NPSN
- Nama Sekolah
- Status
- Alamat
- Kecamatan
- Saldo Awal
- Jumlah Salur
- Komponen Belanja
- Total Belanja
- Sisa
- Rincian Sisa Dana
- Selisih/Keterangan

`Rekap Belanja` menggunakan formula `SUMIFS` terhadap RO berdasarkan kode rekening dan NPSN. Contoh formula workbook:

```text
SUMIFS(RO!F, RO!C, kode_rekening, RO!A, NPSN)
Saldo = Pendapatan + Saldo Awal - Belanja
```

##### `BA_Rekon`, `Lamp.BA_Rekon`, `SPTJM`

Ketiga sheet adalah dokumen per sekolah. Workbook memilih sekolah menggunakan sel NPSN/nomor urut, lalu mengisi data melalui VLOOKUP dan formula antar-sheet.

Contoh referensi:

```text
BA_Rekon!L4 -> VLOOKUP ke Rekap_Semester_I
BA_Rekon!E7 -> nama sekolah berdasarkan NPSN
BA_Rekon!E9 -> kecamatan berdasarkan NPSN
Lamp.BA_Rekon!E4 -> BA_Rekon!L4
Lamp.BA_Rekon!C5:C7 -> BA_Rekon!E7:E9
SPTJM!E4/E5/L5 -> BA_Rekon
```

Implikasinya: dokumen tidak dirancang sebagai daftar seluruh sekolah sekaligus. Dokumen dirancang sebagai **dokumen sekolah terpilih**.

##### `BHP`

BHP adalah data transaksi besar, bukan hanya kartu ringkasan. Workbook memuat sekitar 23 ribu baris data dengan kolom seperti:

- NPSN
- KdJns
- Tanggal
- Kode Kegiatan
- Kode Rekening
- Nomor Bukti
- ID Barang
- Uraian
- Jumlah
- Harga Satuan
- Realisasi

Ada formula seperti `LEFT(G16,11)` untuk menurunkan identitas/jenis dari uraian atau data sumber.

---

### 4. Inventaris aplikasi Admin Kecamatan sekarang

#### Tab yang terlihat di UI

Dari `public/index.html`, menu utama aplikasi memuat:

1. ARKAS
2. BKU
3. PAJAK
4. REKAP SEMESTER
5. RO
6. REKAP BELANJA
7. BA REKON
8. LAM BA REKON
9. SPTJM
10. BHP
11. UNDUH

Menu `PENGATURAN` dan `RESET EMAIL` ada pada layout, tetapi pengaturan master dibatasi Super Admin dan reset email mengikuti role admin.

#### Pemetaan tab aplikasi vs workbook

| Tab aplikasi | Sumber/implementasi sekarang | Status terhadap workbook |
|---|---|---|
| ARKAS | Editor/import PDF ARKAS; terkait `template RKAS.xlsx`/parser ARKAS | Tambahan aplikasi; bukan sheet utama workbook referensi |
| BKU | Editor data hasil parser PDF; state browser + payload runtime | Ada fungsi dasar; belum persistence DB |
| PAJAK | Viewer sheet template + override engine dari transaksi `Terima` di BKU | Struktur utama ada; belum semua aturan formula/metadata workbook dipastikan setara |
| REKAP SEMESTER | Viewer `REKAP TRIWULAN` dengan label UI `REKAP SEMESTER` | Ada; engine mengisi satu baris sekolah dari payload |
| RO | Viewer sheet RO; engine agregasi per kode rekening untuk payload aktif | Ada untuk payload; viewer regional memerlukan scope/payload yang benar |
| REKAP BELANJA | Viewer rekap dengan allowlist master regional dan reset cache | Ada; formula regional belum menjadi query transaksi persisten |
| BA REKON | Renderer dokumen HTML dari data sheet | Ada visual; pemilihan sekolah regional belum setara selector workbook |
| LAM BA REKON | Renderer HTML; KDRO diberi fixed/nowrap | Ada visual; belum setara formula/detail workbook dalam seluruh kondisi |
| SPTJM | Renderer HTML dari data sheet | Ada visual; belum setara workflow dokumen sekolah terpilih |
| BHP | Editor data hasil parser PDF | Ada fungsi dasar; belum terpusat/persisten |
| UNDUH | Export Excel/PDF/template lengkap | Ada, tetapi scope/export source perlu audit lanjutan sebelum public |

#### Jalur otorisasi Admin Kecamatan

Aplikasi sudah memiliki middleware:

- `requireRegionalRead()` untuk endpoint regional master/summary.
- `requireScopedSheetViewer()` untuk akses viewer sheet.
- `listSchoolsInScope()` dari Supabase untuk scope kecamatan/kabupaten.
- `schoolAllowedForRegionalRole()` untuk aturan jenjang/status.

Aturan jenjang yang sudah tertulis:

- Admin Kecamatan: Negeri + SD/SDN.
- Admin Kabupaten: Negeri + SD/SDN/SMP.

Namun viewer sheet dan dokumen masih berbeda sifatnya:

- `RO`, `REKAP TRIWULAN`, `REKAP BELANJA` diberi allowlist sekolah master regional.
- `BA REKON`, `LAM BA REKON`, `SPTJM` bukan daftar seluruh sekolah; dokumen membutuhkan sekolah terpilih/payload aktif.
- Admin Kecamatan tidak memiliki selector sekolah yang setara sel pemilih NPSN di workbook.
- Transaksi masih dicari dari `payloadStore` in-memory, bukan tabel `bku`/`bhp` Supabase.

#### Mesin komputasi aplikasi

`lib/engine.js` menghitung:

1. PAJAK dari baris BKU dengan uraian `Terima`, kecuali `Terima Dana`.
2. RO dari agregasi kode rekening dan penerimaan/pengeluaran BKU.
3. Rekap semester dari saldo awal, salur, dan belanja.
4. Rekap belanja dari komponen BBJ/BMM/BMA.
5. BA Rekon dari hasil agregasi.
6. LAM BA Rekon dari detail kode rekening dan subtotal.
7. SPTJM dari hasil BA Rekon.

Ini adalah pendekatan yang benar secara arah, tetapi berbeda dari workbook dalam hal persistence, selector, formula coverage, dan data lineage.

---

### 5. Gap fungsi dan struktur

#### P0 — harus diperbaiki sebelum dianggap setara untuk operasional regional

##### Gap P0.1 — Tidak ada model periode/dataset yang setara workbook

**Bukti workbook:**

- Workbook jelas berlabel `Semester I Tahun 2025`.
- BKU, Rekap Semester, BA Rekon, Lampiran, dan SPTJM saling mengacu pada semester/tahun yang sama.
- Formula dan teks dokumen mengambil periode dari dataset yang sama.

**Aplikasi sekarang:**

- UI menampilkan konteks 2026.
- Payload memakai key `sekolah + periode + owner session`, tetapi masih berada di `Map` runtime.
- Belum ada tabel transaksi persisten per `school_id + periode` sebagai sumber kebenaran.

**Risiko:**

- Data tahun/semester dapat tercampur.
- Restart server menghilangkan payload runtime.
- Dokumen dan rekap tidak memiliki versi dataset yang dapat diaudit.

**Usulan:**

- Tambahkan entitas periode resmi: `tahun_anggaran`, `semester`, `periode_id`.
- Simpan setiap BKU/BHP dengan `school_id`, `periode_id`, `source_filename`, `source_hash`, `uploaded_by`, `uploaded_at`.
- Semua sheet turunan harus menerima `periode_id` dari server, bukan menebak dari state browser.
- Beri status dataset: `DRAFT`, `SYNCED`, `VERIFIED`, `LOCKED`.

##### Gap P0.2 — Dokumen BA/LAM/SPTJM belum memiliki selector sekolah regional

**Bukti workbook:**

- `BA_Rekon!L4` adalah NPSN sekolah terpilih.
- `Lamp.BA_Rekon` dan `SPTJM` mengambil identitas dari BA Rekon.
- Dokumen workbook adalah dokumen satu sekolah.

**Aplikasi sekarang:**

- Admin Kecamatan dapat membuka tab dokumen, tetapi UI tidak menunjukkan mekanisme pemilihan NPSN sekolah yang setara workbook.
- Server mengandalkan `npsn` query/payload atau membersihkan template lama.
- Tanpa payload aktif, dokumen tidak memiliki dataset sekolah yang jelas.

**Risiko:**

- Dokumen bisa kosong, memakai template lama, atau tidak jelas sekolah mana yang sedang diproses.
- User tidak dapat menghasilkan BA/LAM/SPTJM per sekolah secara terkontrol.

**Usulan:**

- Tambahkan selector `Sekolah` khusus untuk tab dokumen.
- Selector hanya berisi sekolah sesuai scope role dan jenjang role.
- Setelah sekolah dipilih, server membuat `document_context` dari `school_id + periode_id`.
- Tampilkan identitas aktif: nama sekolah, NPSN, kecamatan, periode, status sinkronisasi.
- Jika belum sinkron, tampilkan template lengkap dengan nilai dinamis kosong/nol—bukan menghapus layout dan bukan memakai baris pertama workbook.

##### Gap P0.3 — Transaksi BKU/BHP belum persisten dan belum menjadi sumber kebenaran Admin Kecamatan

**Bukti workbook:**

- RO, Pajak, Rekap Semester, Rekap Belanja, BA, Lampiran, dan SPTJM diturunkan dari BKU/BHP.
- Workbook memiliki satu hubungan formula yang jelas dari transaksi ke laporan.

**Aplikasi sekarang:**

- `payloadStore` adalah `Map` in-memory.
- Browser juga menyimpan data kerja pada `localStorage`.
- Schema Supabase sudah memiliki `bku` dan `bhp`, tetapi adapter CRUD transaksi belum menjadi jalur utama.

**Risiko:**

- Admin Kecamatan tidak benar-benar membaca seluruh transaksi sekolah dari DB.
- Data hilang saat restart atau tidak konsisten antar browser.
- Rekap tidak memiliki audit trail yang lengkap.

**Usulan:**

- Implementasikan CRUD/import transaksi Supabase.
- Upload PDF menjadi proses ingest idempotent berdasarkan `source_hash`.
- Simpan transaksi atomik per sekolah/periode.
- Hitung rekap server-side dari transaksi tersimpan.
- `localStorage` hanya menyimpan preferensi UI, bukan BKU/BHP.

##### Gap P0.4 — Formula workbook belum seluruhnya dimodelkan sebagai formula teruji

**Bukti workbook:**

- RO sekitar 14.994 formula.
- Rekap Belanja sekitar 13.708 formula.
- Lampiran sekitar 299 formula.
- Formula memakai `SUMIFS`, `VLOOKUP`, referensi antar-sheet, dan subtotal.

**Aplikasi sekarang:**

- `lib/engine.js` melakukan kalkulasi manual/override untuk pola utama.
- Ada asumsi/pemetaan kode tertentu, misalnya klasifikasi BBJ/BMM/BMA dan deteksi uraian `Terima`.
- Belum ada golden test yang membandingkan output engine dengan workbook referensi per sheet dan per contoh transaksi.

**Risiko:**

- Nilai terlihat benar pada sample sederhana, tetapi berbeda pada transaksi pajak, saldo, kode rekening, BHP, subtotal, atau sekolah lain.
- Perubahan template dapat membuat engine diam-diam tidak setara.

**Usulan:**

- Buat corpus golden: payload BKU/BHP + expected cell output dari workbook.
- Bandingkan nilai per sheet dan cell penting.
- Uji kasus: saldo awal, penerimaan, pajak, BHP, BBJ, BMM, BMA, saldo akhir, semester, dan sekolah tanpa transaksi.
- Versioning template dan engine bersama.

---

#### P1 — fungsi penting yang belum setara atau masih terbatas

##### Gap P1.1 — PAJAK belum memiliki audit formula dan alur data selengkap workbook

Workbook PAJAK memiliki kolom pajak dipungut, disetor, NTPN/NTB, dan sisa dengan formula selisih. Aplikasi sudah membuat override dari BKU, tetapi perlu dipastikan:

- pemetaan jenis pajak terhadap kolom PPN/PPh/Pajak Daerah;
- nomor NTPN/NTB berasal dari sumber transaksi yang benar;
- koreksi manual tetap tersimpan per sekolah/periode;
- formula sisa tidak tertimpa oleh nilai default;
- data PAJAK lintas sekolah hanya tampil sesuai scope Admin Kecamatan.

**Usulan:** buat modul pajak terstruktur dengan tabel/detail evidence, bukan hanya mendeteksi teks uraian.

##### Gap P1.2 — BHP hanya tersedia sebagai editor/parser, belum sebagai rekap regional

Workbook BHP berisi lebih dari 23 ribu baris data dan memiliki formula turunan. Aplikasi memiliki tab BHP, tetapi belum ada:

- daftar BHP seluruh sekolah dalam scope kecamatan;
- filter sekolah/periode/kode rekening;
- agregasi jumlah dan realisasi per sekolah;
- hubungan server-side yang persisten dengan BKU dan lampiran.

**Usulan:** tambahkan viewer BHP regional setelah persistence transaksi selesai; jangan mengandalkan workbook gabungan sebagai database.

##### Gap P1.3 — Rekap Semester dan Rekap Belanja belum menyediakan status rekonsiliasi yang eksplisit

Workbook memiliki `Selisih` dan `Keterangan`, termasuk konsep validasi apakah saldo/rekap seimbang. Aplikasi menampilkan hasil tabel dan beberapa status, tetapi perlu model status formal:

- `BELUM_SINKRON`
- `SYNCED`
- `VALID`
- `SELISIH`
- `PERLU_REVIEW`

**Usulan:** status dihitung server-side dan ditampilkan per sekolah, bukan hanya diturunkan dari sel tampilan browser.

##### Gap P1.4 — Master workbook dan master Supabase berpotensi berbeda

Workbook `Daftar Sekolah` memuat 1.061 baris data dan data historis lintas kecamatan. Supabase adapter memiliki master sekolah dan filter role. Belum ada audit rekonsiliasi rutin:

- NPSN di workbook vs Supabase.
- Nama sekolah.
- Status Negeri/Swasta.
- Kecamatan.
- Kepala sekolah/bendahara.
- Pagu/salur.

**Usulan:** buat laporan `master_diff` read-only dan proses approval sebelum perubahan master.

##### Gap P1.5 — Export belum dibuktikan setara scope dan periodenya

Workbook adalah output laporan yang saling terhubung. Aplikasi menyediakan export Excel/PDF/template lengkap, tetapi audit ini belum menemukan golden comparison antara:

- export sekolah;
- export Admin Kecamatan;
- export Admin Kabupaten;
- workbook referensi dengan periode yang sama.

**Usulan:** export harus menerima `scope` dan `periode_id` yang berasal dari session/server; tambahkan watermark metadata sumber dan audit log export.

---

#### P2 — perbedaan UI/operasional dan kualitas data

##### Gap P2.1 — Nama sheet workbook dan nama tab aplikasi tidak identik

Contoh:

- `Pajak` vs `PAJAK`.
- `Rekap_Semester_I` vs `REKAP SEMESTER`/`REKAP TRIWULAN`.
- `Rekap Belanja` vs `REKAP BELANJA`.
- `BA_Rekon` vs `BA REKON`.
- `Lamp.BA_Rekon` vs `LAM BA REKON`.
- `Kode_Rekening` vs `KODE REKENING`.

Perbedaan ini wajar untuk UI, tetapi perlu dictionary mapping resmi agar tidak menimbulkan kesalahan endpoint, export, dan audit.

##### Gap P2.2 — Workbook memiliki formula/cache; viewer web harus menyatakan sumber nilai

Workbook menyimpan formula dan cached values. Viewer web membaca XML dan memberi override. Perlu indikator apakah nilai berasal dari:

- master;
- payload sinkron;
- formula engine;
- cache template;
- input manual;
- hasil verifikasi.

**Usulan:** tambahkan metadata `source` per dataset/cell atau minimal badge sumber pada tab.

##### Gap P2.3 — Validasi kualitas data belum menjadi fitur audit

Workbook berpotensi mengandung nilai kosong, placeholder, formula, dan data historis. Aplikasi perlu mendeteksi:

- NPSN tidak ditemukan.
- NPSN di luar scope.
- Kecamatan tidak cocok dengan master.
- Kode rekening tidak ada di `Kode_Rekening`.
- Nomor bukti duplikat.
- Saldo akhir tidak sama dengan saldo berjalan.
- Pajak dipungut tidak sama dengan pajak disetor + sisa.

---

### 6. Perbandingan fungsi per tab Admin Kecamatan

| Tab | Workbook referensi | Aplikasi Admin Kecamatan | Gap utama |
|---|---|---|---|
| BKU | Sumber transaksi sekolah, saldo berjalan | Editor/upload PDF sekolah; admin regional bukan pemilik transaksi | Belum ada viewer regional transaksi persisten + filter sekolah/periode |
| PAJAK | Detail pajak 22 kolom, formula sisa, NTPN/NTB | Viewer + engine override dari BKU | Mapping pajak/evidence dan audit formula belum setara penuh |
| REKAP SEMESTER | Rekap seluruh sekolah dalam satu periode | Rekap web terscope; engine runtime | Belum DB/persisten, status validasi formal belum lengkap |
| RO | Ribuan baris formula per NPSN/kode rekening | Engine agregasi + viewer scope | Belum query transaksi DB dan selector/dataset periode resmi |
| REKAP BELANJA | Formula SUMIFS RO per NPSN dan komponen | Viewer scope master + nilai runtime | Belum rekap transaksi regional persisten; perlu golden comparison |
| BA REKON | Dokumen satu sekolah via NPSN selector | Renderer dokumen, selector regional belum jelas | Gap workflow pemilihan sekolah dan sumber identitas |
| LAM BA REKON | Detail KdJns/KdRO/NmRO/subtotal/selisih | Renderer dokumen dengan KDRO UI compact | Formula/subtotal belum dibuktikan setara seluruh baris |
| SPTJM | Dokumen satu sekolah dari BA Rekon | Renderer dokumen | Selector sekolah/periode dan sumber tanda tangan belum formal |
| BHP | Data transaksi detail besar | Editor/upload PDF BHP | Belum persistence/review/rekap regional |
| ARKAS | Tidak termasuk sheet utama workbook referensi | Modul tambahan aplikasi | Perlu dipisahkan sebagai workflow berbeda, bukan dianggap bagian formula workbook |
| UNDUH | Workbook adalah hasil laporan | Export Excel/PDF/template | Scope, periode, audit log, dan kesetaraan output perlu diuji |

---

### 7. Hal yang sudah ada dan tidak perlu dibuat ulang

Audit menemukan beberapa fondasi yang sudah tersedia:

1. Role `SUPER_ADMIN`, `ADMIN_KABUPATEN`, `ADMIN_KECAMATAN`, dan sekolah.
2. Scope wilayah berbasis `kecamatan_id`/`kabupaten_id` di Supabase.
3. Filter jenjang regional: Admin Kecamatan SD/SDN Negeri; Admin Kabupaten SD/SDN/SMP Negeri.
4. Parser PDF BKU/BHP.
5. Mesin engine untuk PAJAK, RO, rekap, BA, lampiran, dan SPTJM.
6. Viewer web untuk tab utama.
7. Export Excel/PDF/template.
8. Audit log dasar untuk reset email.
9. Test isolasi dua sekolah dan test authorization.

Perbaikan berikutnya sebaiknya memperkuat fondasi tersebut, bukan membuat dashboard baru sebelum persistence dan formula verification selesai.

---

### 8. Rekomendasi roadmap perbaikan

#### Tahap 1 — Kunci model data

1. Tetapkan `periode_id` untuk setiap dataset.
2. Migrasikan BKU/BHP ke Supabase dengan `school_id + periode_id`.
3. Tambahkan source metadata: filename, hash, uploader, timestamp, parser version.
4. Tetapkan status dataset dan status validasi.

#### Tahap 2 — Samakan engine dengan workbook

1. Buat golden fixture dari workbook referensi.
2. Uji formula RO dan Rekap Belanja per NPSN/kode rekening.
3. Uji PAJAK per jenis pajak dan bukti setor.
4. Uji subtotal Lampiran BA Rekon.
5. Uji saldo dan selisih Rekap Semester.
6. Jalankan regression test setiap perubahan template/engine.

#### Tahap 3 — Lengkapi workflow Admin Kecamatan

1. Tambahkan selector sekolah scoped pada BA Rekon, LAM, SPTJM.
2. Tambahkan selector periode.
3. Tambahkan halaman status sinkronisasi dan validasi per sekolah.
4. Tampilkan `source: master/runtime/database` secara eksplisit.
5. Sediakan viewer BHP regional setelah transaksi tersimpan.

#### Tahap 4 — Export dan audit

1. Export harus ditentukan server dari role, scope, dan periode.
2. Catat audit log untuk upload, edit, sinkronisasi, export, dan perubahan master.
3. Tambahkan laporan perbedaan master workbook vs Supabase.
4. Tambahkan backup/restore dan uji pemulihan.

#### Tahap 5 — Baru finalisasi dashboard

Setelah tahap 1–4 lulus:

- Dashboard Sekolah.
- Dashboard Admin Kecamatan.
- Dashboard Admin Kabupaten.
- Dashboard Super Admin.

Dashboard hanya lapisan tampilan; aturan akses, periode, dan sumber data harus tetap diputuskan server.

---

### 9. Prioritas backlog yang disarankan

| Prioritas | Item | Alasan |
|---|---|---|
| P0 | Persistence BKU/BHP per sekolah/periode | Sumber kebenaran dan pencegah kehilangan/tertukar data |
| P0 | Selector sekolah + periode untuk BA/LAM/SPTJM | Dokumen workbook memang satu sekolah terpilih |
| P0 | Golden test engine vs workbook | Formula workbook sangat banyak dan saling terhubung |
| P0 | Server-side scope pada semua query/export | Mencegah kebocoran lintas kecamatan/kabupaten |
| P1 | Modul validasi rekonsiliasi | Mendeteksi selisih dan data belum lengkap |
| P1 | Modul PAJAK berbasis evidence | NTPN/NTB dan jenis pajak tidak cukup aman jika hanya dari teks uraian |
| P1 | Viewer BHP regional | Workbook memiliki BHP besar, aplikasi belum punya rekap regional setara |
| P1 | Master diff workbook vs Supabase | Menghindari NPSN/nama/kecamatan berbeda |
| P2 | Dictionary nama sheet UI ↔ workbook | Mengurangi kesalahan mapping dan maintenance |
| P2 | Metadata sumber nilai | Membantu audit dan membedakan formula/cache/input |
| P2 | Penyempurnaan UI/dashboard | Dilakukan setelah data dan otorisasi stabil |

---

### 10. Kesimpulan akhir

Aplikasi sekarang sudah memiliki bentuk UI dan mesin awal yang menyerupai workbook, tetapi belum merupakan pengganti penuh workbook untuk workflow Admin Kecamatan. Perbedaan paling penting bukan kosmetik, melainkan:

- workbook memiliki dataset periode dan hubungan formula lintas sheet;
- workbook memiliki selector sekolah untuk dokumen;
- aplikasi belum memiliki persistence transaksi terpusat;
- aplikasi belum memiliki pembuktian formula setara dengan workbook;
- viewer regional belum sepenuhnya menjadi workflow rekap dan dokumen multi-sekolah yang dapat diaudit.

Urutan perbaikan yang paling aman adalah:

```text
Model periode + persistence transaksi
→ scope server-side
→ selector sekolah/periode
→ golden test formula
→ validasi dan audit log
→ export scoped
→ dashboard final
```

**Status audit: selesai, read-only, tidak ada perubahan pada workbook, kode, atau data.**

---

## docs/audit/AUDIT-MULTI-FILE-PDF-SEBELUM-IMPLEMENTASI.md

> Sumber: `docs/audit/AUDIT-MULTI-FILE-PDF-SEBELUM-IMPLEMENTASI.md` · 13500 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Read-only Multi-file PDF

### Kesimpulan singkat

**Rekomendasi: GO untuk multi-file berbasis tab dan role**, bukan GO untuk satu input campuran semua fungsi.

Aplikasi sudah memisahkan tiga fungsi upload:

```text
Tab ARKAS → parser ARKAS → state/output ARKAS
Tab BKU   → parser BKU/BHP → state/output BKU/BHP
Tab BHP   → parser BKU/BHP → state/output BKU/BHP
```

Pada akun sekolah, multi-file harus dibatasi pada sekolah/periode yang sedang dikerjakan. Pada akun Admin Kecamatan, multi-file lintas NPSN justru adalah kebutuhan utama: beberapa file BKU/BHP dari banyak sekolah digabung untuk menghasilkan sheet regional seperti workbook referensi kecamatan.

Multi-file dapat ditambahkan tanpa mengubah render/mapping apabila menjadi lapisan orchestrator sesuai konteks role:

```text
beberapa PDF pada fungsi yang sama
→ parse satu per satu dengan parser/deteksi yang sudah ada
→ validasi sesuai role dan tujuan batch
→ agregasikan bku[]/bhp[] per sekolah untuk Admin Kecamatan
→ kirim ke rekap regional/dataset
→ render/mapping sheet tetap memakai struktur yang sudah ada
```

**ARKAS tidak dicampur ke endpoint BKU/BHP**, tetapi tetap dapat memiliki multi-file terpisah di masa depan jika kebutuhan ARKAS regional memang disetujui.

### 1. Scope audit

Sumber yang diaudit secara read-only:

- Folder `Contoh File Pdf/ARKAS`
- Folder `Contoh File Pdf/BHP GABUNGAN`
- Folder `Contoh File Pdf/BKU GABUNGAN`
- Folder `Contoh File Pdf/BKU SEKOLAH SEBELUM DIGABUNG`
- Folder `sample`
- `lib/parser.js`
- `server.js` route upload
- `public/index.html` input file
- `public/app.js` handler upload/state/render
- `lib/engine.js` dan kontrak dataset Fase 3A

Tidak dilakukan:

- Tidak mengubah file.
- Tidak meng-upload ke server.
- Tidak mengubah render/mapping.
- Tidak menjalankan Supabase live.
- Tidak menyentuh `_private`.

### 2. Inventarisasi contoh PDF

Parser berhasil membaca seluruh **98 PDF** contoh:

| Jenis hasil parser | Jumlah | Parser/endpoint saat ini |
|---|---:|---|
| ARKAS | 34 | `parseArkasPdf` → `/api/upload-arkas` |
| BKU | 35 | `parsePdf` → `result.bku[]` |
| BHP | 28 | `parsePdf` → `result.bhp[]` |
| BKU+BHP dalam satu PDF | 1 | `parsePdf` → dua array sekaligus |
| Gagal parse | 0 | — |

Distribusi sumber utama:

- ARKAS: 32 file di folder contoh + 2 sample RKAS.
- BHP Gabungan: 27 file.
- BKU Gabungan: 28 file.
- BKU sekolah sebelum digabung: 6 file bulanan.
- Sample tambahan: BKU, BHP, RKAS, dan satu PDF BKU+BHP.

Semua 98 file berhasil diparse tanpa fallback parser.

### 3. Perbedaan tiap jenis PDF

#### 3.1 ARKAS

Ciri:

- Parser khusus `parseArkasPdf`.
- Output `{ meta, rows, pages, parser }`.
- Menghasilkan baris group/detail/total dan kolom RKAS/triwulan.
- Frontend menyimpan ke `state.arkas`.
- Endpoint berbeda: `/api/upload-arkas`.
- Tidak menghasilkan `bku[]` atau `bhp[]`.

Kesimpulan:

- Jangan dicampur dengan batch BKU/BHP.
- Multi-file ARKAS adalah fitur terpisah dengan aturan berbeda.
- Untuk tahap pertama, ARKAS tetap satu file.

#### 3.2 BKU Gabungan

Ciri hasil audit:

- Umumnya satu PDF sudah berisi beberapa bulan/transaksi.
- Banyak file memiliki periode metadata `JULI 2023` tetapi rentang tanggal sampai Desember 2023.
- Contoh `BKU GABUNGAN/BALEWINAYA.pdf` memiliki 79 baris duplikat berdasarkan fingerprint baris sederhana. Ini berarti dedup tidak boleh dilakukan sembarangan; sebagian mungkin adalah transaksi sah yang identik secara isi.
- Output parser: `bku[]`.

Risiko multi-file:

- Menggabungkan dua PDF gabungan bisa menggandakan transaksi.
- Metadata periode hanya satu label dan tidak selalu menggambarkan seluruh rentang tanggal.
- Urutan transaksi harus dipertahankan/dinormalisasi sebelum engine.

#### 3.3 BHP Gabungan

Ciri:

- Satu PDF berisi banyak transaksi BHP untuk satu sekolah.
- Output parser: `bhp[]`.
- Hampir seluruh contoh memakai NPSN sekolah dan periode `JULI 2023`.
- Beberapa file memiliki baris identik; jumlah duplikat hasil fingerprint sederhana berbeda-beda. Ini bukan bukti otomatis bahwa transaksi harus dihapus.

Risiko multi-file:

- BHP bisa datang sebagai file terpisah dari BKU.
- BHP dan BKU harus digabung pada dataset sekolah + periode yang sama, bukan sekadar berdasarkan nama file.
- Dedup berdasarkan seluruh isi row dapat menghapus transaksi sah yang kebetulan identik.

#### 3.4 BKU sekolah sebelum digabung

Ciri nyata dari contoh `BKU SEKOLAH SEBELUM DIGABUNG`:

| File | Periode | Baris BKU | Rentang tanggal |
|---|---|---:|---|
| JANUARI.pdf | JANUARI 2026 | 5 | 01-01-2026 – 31-01-2026 |
| FEBRUARI.pdf | FEBRUARI 2026 | 4 | 01-02-2026 – 28-02-2026 |
| MARET.pdf | MARET 2026 | 41 | 01-03-2026 – 31-03-2026 |
| APRIL.pdf | APRIL 2026 | 244 | 01-04-2026 – 30-04-2026 |
| MEI.pdf | MEI 2026 | 19 | 01-05-2026 – 31-05-2026 |
| JUNI.pdf | JUNI 2026 | 127 | 01-06-2026 – 30-06-2026 |

Semua file tersebut:

- NPSN: `20233250`.
- Sekolah: `SD NEGERI SIDAMEKAR`.
- Tidak memiliki duplikat row internal berdasarkan fingerprint sederhana.
- Dapat digabung secara logis menjadi satu BKU Semester I 2026, tetapi hanya bila user memang memilih keenam file tersebut.

Risiko:

- Jika salah satu file gabungan Juli–Desember 2023 ikut dipilih, batch menjadi lintas tahun/periode.
- Jika file Januari–Juni dipilih dua kali, transaksi akan terduplikasi.
- Urutan file yang dipilih browser tidak boleh dianggap sebagai urutan transaksi final; server harus mengurutkan berdasarkan tanggal dan `source_row` setelah validasi.

### 4. Alur aplikasi saat ini

#### Frontend

`public/index.html` hanya menerima satu file:

```html
<input type="file" id="file-input" accept=".pdf,application/pdf" hidden />
```

`public/app.js` mengambil `fileInput.files[0]`, lalu:

```text
FormData.append('pdf', file)
→ fetch('/api/upload' atau '/api/upload-arkas')
→ mengganti state.bku/state.bhp atau state.arkas
→ render editor yang sama
```

State file sekarang juga scalar:

```js
files: { bku: null, bhp: null, arkas: null }
```

#### Backend

`server.js` memakai:

```js
upload.single('pdf')
```

untuk `/api/upload` dan `/api/upload-arkas`.

`/api/upload` memanggil `parsePdf(buffer)` dan menerima output:

```js
{ meta, bku, bhp, pages, filename }
```

Lalu payload runtime tetap berbentuk:

```js
{ meta, periode, bku: [], bhp: [] }
```

Ini berarti render/mapping tidak perlu diubah jika multi-file hanya menggabungkan array sebelum payload diteruskan.

### 5. Risiko dan kontrol wajib

#### Risiko P0 — salah fungsi/tab

Bukan berarti NPSN berbeda selalu salah. Yang harus dicegah adalah file masuk ke fungsi yang salah.

Kontrol:

- Tab ARKAS tetap memakai parser/output ARKAS.
- Tab BKU/BHP tetap memakai parser yang dapat mendeteksi BKU, BHP, atau satu PDF yang berisi keduanya.
- Batch Admin Kecamatan boleh berisi banyak NPSN karena memang untuk agregasi sekolah regional.
- Batch akun sekolah tetap dibatasi pada NPSN sekolah yang sedang login.
- Jika file terdeteksi tidak sesuai fungsi/tab, tolak atau minta user memilih fungsi yang benar.

#### Risiko P0 — scope regional dan NPSN

Untuk Admin Kecamatan, NPSN berbeda adalah normal, tetapi setiap NPSN harus:

- berada pada kecamatan akun;
- memenuhi aturan jenjang/status yang berlaku;
- lolos validasi `meta.npsn` dan master sekolah;
- disimpan sebagai kelompok sekolah terpisah, bukan dicampur menjadi satu identitas sekolah.

Untuk akun sekolah, semua file tetap harus NPSN yang sama dengan session.

#### Risiko P0 — periode/tahun berbeda

Periode berbeda bukan selalu error, karena Admin Kecamatan dapat mengumpulkan beberapa periode untuk membuat rekap semester/tahun. Yang wajib dilakukan:

- Ambil tanggal transaksi minimum/maksimum dan metadata periode setiap file.
- Kelompokkan data berdasarkan `NPSN + periode_id`, bukan satu array global.
- Jangan menggabungkan Juli–Desember 2023 dengan Januari–Juni 2026 ke dataset yang sama.
- Untuk Admin Kecamatan, batch lintas periode boleh diterima hanya jika hasil akhirnya dikelompokkan per periode dan target sheet memang meminta agregasi itu.
- Tampilkan ringkasan periode agar admin dapat memastikan cakupan batch.

#### Risiko P0 — upload parsial

Kontrol:

```text
parse semua → validasi semua → merge di memori → baru commit/publish
```

Jika satu file gagal, tidak boleh ada sebagian file yang masuk ke state/server.

#### Risiko P1 — duplikasi

Kontrol minimum:

- Hash file untuk menolak file identik yang dipilih dua kali.
- Fingerprint row hanya sebagai peringatan/review, bukan auto-delete.
- Tampilkan jumlah baris kandidat duplikat.
- User harus dapat memilih “lanjutkan” atau “batalkan”.

#### Risiko P1 — urutan transaksi

Kontrol:

- Simpan `source_file` dan `source_file_index` pada metadata batch.
- Gabungkan sesuai urutan tanggal, lalu `source_file_index`, lalu `source_row`.
- Jangan bergantung pada urutan `FileList` browser.

#### Risiko P1 — meta sekolah tertimpa

Kontrol:

- Ambil meta dari file pertama hanya setelah semua file lolos validasi.
- Field meta yang tidak ada di file pertama boleh dilengkapi file lain hanya bila nilainya konsisten.
- Jangan memakai nama file sebagai identitas sekolah.

#### Risiko P1 — periode runtime lama

Saat ini `payloadPeriod()` dapat memakai metadata eksplisit atau menurunkan periode dari BKU. Multi-file harus menghasilkan satu periode yang jelas sebelum `setPayloadEntry()`.

#### Risiko P2 — storage/UI

State sekarang menyimpan satu nama file. Multi-file perlu menyimpan:

```js
files: {
  bku: [{ name, size, hash, pages, rows, periode }],
  bhp: [{ name, size, hash, pages, rows, periode }],
  arkas: null
}
```

Namun bentuk transaksi tetap:

```js
bku: []
bhp: []
```

Jadi renderer tidak perlu diubah.

### 6. Rekomendasi desain minimal

#### Tahap 1 — multi-file per fungsi/role

- Tombol/tab ARKAS, BKU, dan BHP tetap terpisah.
- Akun sekolah: multi-file BKU/BHP hanya untuk NPSN sendiri; hasilnya tetap payload sekolah lama.
- Admin Kecamatan: multi-file BKU/BHP boleh lintas NPSN dalam scope kecamatan; hasil internal harus berupa grup `NPSN + periode_id` sebelum agregasi rekap.
- ARKAS tetap memakai endpoint/parser/state ARKAS; multi-file ARKAS regional ditunda sampai kebutuhan dan target output didefinisikan.
- Backend menerima `upload.array('pdf', batas)` pada endpoint/fungsi yang sesuai.
- Parse berurutan dan validasi batch.
- Return payload lama untuk akun sekolah; return struktur agregasi regional baru untuk Admin Kecamatan.
- Render/mapping sheet yang sudah jadi tetap tidak diubah.

#### Tahap 2 — preview batch

Sebelum commit, tampilkan:

- jumlah file;
- jenis hasil setiap file: BKU/BHP/BKU+BHP;
- NPSN dan sekolah;
- periode/tahun;
- jumlah baris BKU/BHP;
- konflik/duplikasi;
- rentang tanggal.

#### Tahap 3 — commit atomik

Setelah user menekan lanjut:

- sinkronkan payload gabungan;
- bila persistence Supabase sudah dihubungkan, simpan sebagai dataset sekolah + periode;
- simpan metadata file sumber;
- jangan menyimpan file parsial.

### 7. Bentuk output yang harus dipertahankan

Agar render/mapping tidak berubah, output orchestrator harus tetap:

```js
{
  meta: { npsn, namaSekolah, ... },
  bku: [...rowsFromAllBkuFiles],
  bhp: [...rowsFromAllBhpFiles],
  pages: totalPages,
  files: [...fileSummaries],
  batchWarnings: [...warnings]
}
```

Field tambahan `files` dan `batchWarnings` bersifat metadata. Field lama `meta`, `bku`, dan `bhp` dipertahankan.

Untuk ARKAS, tetap:

```js
{
  meta,
  rows,
  pages,
  parser: 'arkas-rkas-v2'
}
```

### 8. Test wajib sebelum implementasi

1. Satu BKU tetap menghasilkan output sama seperti sekarang.
2. Satu BHP tetap menghasilkan output sama seperti sekarang.
3. Satu PDF BKU+BHP tetap mengisi dua array seperti sekarang.
4. Enam PDF Januari–Juni 2026 menghasilkan gabungan 440 baris BKU tanpa perubahan mapping per row.
5. BKU + BHP sekolah/periode yang sama dapat digabung.
6. NPSN berbeda ditolak seluruh batch.
7. Tahun/periode berbeda ditolak atau dipisahkan, tidak digabung diam-diam.
8. ARKAS dicampur dengan BKU ditolak.
9. File PDF duplikat di batch ditolak atau diberi warning kuat.
10. Satu file rusak membuat seluruh batch gagal tanpa mengubah state.
11. Urutan transaksi stabil meski urutan file dipilih berbeda.
12. Render BKU/BHP/PAJAK/RO/Rekap/BA/SPTJM tetap menerima bentuk payload lama.
13. Export lama tetap menghasilkan output yang sama untuk single-file.
14. Tidak ada request Supabase atau perubahan database selama parser/orchestrator test.

### 9. Keputusan audit

#### GO terbatas

Multi-file **layak ditambahkan** dengan syarat:

- tahap pertama hanya BKU/BHP;
- ARKAS tetap single-file;
- batch wajib satu sekolah dan satu periode/semester;
- semua file diparse dan divalidasi sebelum merge;
- tidak ada perubahan bentuk `bku[]`/`bhp[]`;
- tidak ada auto-dedup tanpa review;
- render/mapping tidak disentuh;
- persistence dataset Supabase disambungkan setelah orchestrator lokal lulus.

#### NO-GO untuk desain berikut

Jangan implementasikan:

- mencampur ARKAS ke parser BKU/BHP;
- memperlakukan NPSN berbeda sebagai satu sekolah;
- menggabungkan seluruh file Admin Kecamatan ke satu array tanpa grup NPSN/periode;
- langsung menggabungkan file berdasarkan nama file;
- menganggap semua PDF dalam folder otomatis satu periode;
- menimpa `state.bku`/`state.bhp` sekolah per file tanpa batch transaction;
- menghapus duplikat hanya berdasarkan row yang tampak sama;
- mengubah engine/render untuk mengakomodasi format file tanpa bukti kebutuhan.

### Status

Audit selesai. Tidak ada implementasi multi-file pada audit ini.

---

## docs/audit/LAPORAN-BANDING-BARIS-BKU-BHP-2026-08-26.md

> Sumber: `docs/audit/LAPORAN-BANDING-BARIS-BKU-BHP-2026-08-26.md` · 3501 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Laporan Perbandingan Baris BKU/BHP

Tanggal: 2026-08-26
Sekolah: SD NEGERI SIDAMEKAR (NPSN 20233250)

### 1. Jumlah baris per sumber

| Sumber | BKU | BHP | Cara cek |
|---|---:|---:|---|
| File asli `sample/SAMPEL BKU SIDA.pdf` / `sample/SAMPEL BHP SIDA.pdf` | 436 | 136 | Parse langsung dengan `lib/parser.js` |
| Akun sekolah | 436 | 136 | Angka badge/tampilan pada screenshot user |
| Akun Admin Kecamatan | 436 | 136 | Angka badge/tampilan pada screenshot user |
| Payload Supabase yang dibaca Admin Kecamatan | 436 | 136 | `listRegionalTransactionPayloads()` |

Kesimpulan jumlah: tidak ada selisih jumlah baris. BKU dan BHP sama-sama berjumlah 436 dan 136 pada semua jalur.

### 2. Isi baris

#### BHP

Perbandingan multiset baris setelah normalisasi tanggal dan angka:

- File asli: 136 baris
- Supabase: 136 baris
- Baris hilang: 0
- Baris tambahan: 0
- Kesimpulan: isi BHP identik; perbedaan hanya format tampilan tanggal/angka pada editor.

Contoh baris awal file dan database sama-sama dimulai dari:

- 26-03-2026 / 03.01.01. / 5.1.02.01.01.0026 / BNU30 / Brosur Kecil- / 120 / 5.000 / 600.000
- 26-03-2026 / 07.05.01. / 5.1.02.01.01.0027 / BNU30 / Materai-Materai 10.000 / 5 / 10.000 / 50.000

#### BKU

Perbandingan multiset baris setelah normalisasi tanggal dan angka:

- File asli: 436 baris
- Supabase: 436 baris
- Perbedaan pasangan baris: 88 baris dari file tidak sama dengan 88 baris pada payload database.
- Kesimpulan: jumlah sama, tetapi isi/mapping/urutan sebagian BKU berbeda.

Contoh perbedaan urutan awal:

- File asli dimulai dengan `Saldo Bank Bulan Desember 2025`, `Saldo Tunai Bulan Desember 2025`, `Terima Dana BOSP Tahap 1 2026`.
- Payload Supabase yang dibaca Admin Kecamatan dimulai dengan `Bunga Bank` tanggal 2026-04-30, lalu saldo awal, pajak bunga, dan penerimaan dana.

Contoh perbedaan mapping:

- File parser asli menyimpan sebagian baris saldo awal tanpa kode rekening.
- Payload Supabase menyimpan kode rekening `4.1.4.17.002` pada saldo awal.
- Payload Supabase juga memuat baris `Terima PPN` dengan kode rekening dan saldo yang berasal dari hasil sinkronisasi sebelumnya.

Semua baris terakhir yang terlihat pada screenshot tetap berjumlah sama, sehingga perbedaan ini tidak terlihat dari badge jumlah saja.

### 3. Kesimpulan teknis

1. Tidak ada masalah pada penghitung jumlah baris di tampilan: 436 BKU dan 136 BHP benar.
2. BHP sudah konsisten antara file asli dan Supabase.
3. BKU belum konsisten secara isi antara file asli dan dataset Supabase.
4. Akun sekolah kemungkinan menampilkan payload lokal hasil parse file yang sedang dipakai, sedangkan Admin Kecamatan menampilkan payload tersimpan di Supabase dari sinkronisasi sebelumnya.
5. Memperbaiki layout saja tidak akan menyamakan data BKU. Dataset BKU Supabase perlu dibandingkan atau diganti dengan hasil parse file asli yang benar.

### 4. Tindakan yang seharusnya dilakukan

- Jangan mengubah jumlah baris secara manual.
- Jangan mengambil data dari hasil render sheet.
- Tetapkan satu sumber kebenaran untuk BKU: hasil parser PDF yang disinkronkan terakhir.
- Saat Admin Kecamatan membuka sekolah, tampilkan metadata sumber file, hash/source filename, dan waktu sinkronisasi.
- Jika file sumber dan dataset Supabase berbeda, lakukan koreksi satu PDF lalu sinkron ulang; setelah itu akun sekolah dan Admin Kecamatan harus membaca dataset Supabase yang sama.
- Tambahkan regression test yang membandingkan jumlah dan fingerprint baris BKU/BHP antara upload sekolah dan pembacaan Admin Kecamatan.

---

## docs/audit/findings-role-switch-audit.md

> Sumber: `docs/audit/findings-role-switch-audit.md` · 2422 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Findings — Role Switch + Audit Read-Only (KERTAS KERJA BOSP 2026)

### Scope
Ganti role dari akun aktif via dropdown riwayat username/password browser di FORM LOGIN (BUKAN Google OAuth), lalu audit read-only role baru.

### Hasil Pergantian Akun
- Sebelum: sesi aktif `kec.purwadadi@domain.com` (ADMIN KECAMATAN, Purwadadi) — teridentifikasi dari menu Akun pengguna.
- Tindakan: menu Akun > Keluar → kembali ke form login.
- Metode: fokus field Username pada form login → dropdown akun tersimpan Chrome → terpilih **`kab.subang@domain.com`** (password terisi otomatis oleh browser, tidak pernah ditampilkan/disalin) → klik tombol **Masuk** (bukan "Login dengan Google").
- Sesudah: **ADMIN KABUPATEN — Kabupaten Subang** (`kab.subang@domain.com · Kabupaten Subang`, terlihat di menu Akun & banner). Data berubah konteks: BKU 436 baris (sebelumnya 980), toolbar berisi tombol **Validasi** (pengganti Sinkron).

### Audit Role Baru (semua read-only)
- Tema: aktif **Terang** (`body[data-theme=light]`, `localStorage bosp-theme=light`) → toggle **Gelap** (bg rgb(5,13,32), tersimpan, konten tidak blank) → **dikembalikan ke Terang**.
- Menu akun & submenu Tema: terbuka normal (Terang/Gelap/Sistem), toggle & restore OK.
- Tab modul (11): ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH — semua dirender satu per satu; tidak ada tab blank. Contoh isi: PAJAK tabel penuh (18.896 ch), BHP tabel penuh (19.358 ch), SPTJM/RO/Rekap = dokumen per sekolah (SDN Sidamekar 20233250), UNDUH = panel ekspor. Dikembalikan ke tab BKU.
- Popup/modal aman: dropdown Validasi (Verified/Locked) buka-tutup OK; modal "Atur Periode" buka (tanggal mulai/akhir + Simpan periode) lalu tutup via × tanpa menyimpan; menu akun/tema buka-tutup OK. NOTIFIKASI: tombol diklik, tidak ada konten popup yang dirender (tidak ada elemen DOM popup — kemungkinan daftar kosong). Riwayat data TIDAK dibuka.
- Viewport: desktop 1920×889, tablet 768×1024, mobile 390×844 — **tanpa horizontal overflow** di semua ukuran; konten tetap render.
- Konsol/error: **0 exception JS, 0 console error** selama audit.

### Blocker / Catatan
- Vision (analisis screenshot) tidak tersedia di sesi ini; verifikasi memakai DOM/ARIA snapshot — akurasi tinggi untuk struktur.
- Popup Notifikasi tidak menampilkan apa pun (belum bisa dipastikan kosong vs tidak tersedia untuk role ini).

### Status: PASS

---

## docs/audit/audit_kec_notes.md

> Sumber: `docs/audit/audit_kec_notes.md` · 3604 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Read-Only — Admin Kecamatan Purwadadi (kec.purwadadi@domain.com)

URL http://localhost:3000/ · Tab tab-vtab-58401016 · SPA KERTAS KERJA BOSP 2026

### HASIL (hanya hal yang benar-benar terlihat/terverifikasi)

#### Akun & role
- Logout UI Admin Kabupaten via menu akun → Keluar: BERHASIL (kembali ke form login).
- Dropdown riwayat username/password (autofill Chrome, native overlay): TIDAK dapat dioperasikan/dipilih
  via accessibility tree — klik field & ketik lambat tidak memunculkan daftar yang bisa dipilih;
  2× Enter mensubmit form (alert "Username atau Password tidak cocok" saat password lama tertinggal).
  Password TIDAK pernah ditampilkan/disalin (hanya cek boolean terisi).
- Login kec.purwadadi@domain.com BERHASIL (ketik username → Enter; autofill Chrome mengisi password).
- Role TERKONFIRMASI terlihat: banner "ADMIN KECAMATAN", teks org "Purwadadi", identitas menu akun
  "kec.purwadadi@domain.com · Purwadadi". Periode: Semester I 2026.
- Banner role kec: Notifikasi(badge 3), Riwayat data, Atur periode aktif, Sinkron, Akun pengguna.

#### Tema — PASS
- Aktif: Terang (light; localStorage bosp-theme=light; bg body rgb(238,241,246)).
- Toggle Gelap: bg rgb(5,13,32), teks terang, ls=dark. Toggle Sistem: ls=system, ikut prefers-color-scheme dark.
- Restore Terang: kembali light. Semua lewat menu akun → Tema (submenu Terang/Gelap/Sistem, marker aktif berpindah).

#### Menu akun & submenu Tema — PASS
- Item: Upgrade to Pro, Pengaturan Akun, Tema (submenu Terang/Gelap/Sistem), Keluar.

#### Tab/modul tersedia (sidebar MENU UTAMA) — PASS (desktop, tiap view non-blank, 0 overflow)
- ARKAS, BKU (default, "544 baris" saat dicek), PAJAK, REKAP SEMESTER, RO, REKAP BELANJA,
  BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, RESET EMAIL, PENGATURAN.
- Modul PAJAK/REKAP SEMESTER/RO/REKAP BELANJA/BA REKON/LAM BA REKON/SPTJM menampilkan
  pilih sekolah tersinkron: SD NEGERI KORANJI (20232932), SD NEGERI SIDAMEKAR (20233250).

#### Popup Validasi — N/A (role kec)
- Tidak ada tombol/menu/popup berlabel "Validasi" yang terlihat di role Admin Kecamatan.
  Elemen DOM `.validation-menu-wrap` ada namun ber-state hidden (tidak tampil). Banner memakai "Sinkron".

#### Modal Atur Periode (tanpa Simpan) — PASS
- Terbuka: "Atur Periode / Tentukan periode aktual untuk dokumen." Tanggal mulai 01/01/2026,
  Tanggal akhir 30/06/2026, chip "Periode Semester I", tombol "Simpan periode" TIDAK diklik.
  Ditutup via × tanpa menyimpan.

#### Notifikasi — PARTIAL/BLOCKED
- Ikon Notifikasi tampil dengan badge "3". Namun berulang klik (asli & programatik) TIDAK memunculkan
  panel/daftar apa pun — tidak ada konten notifikasi yang dapat diverifikasi. Tidak ada elemen class
  "notif*" di DOM.

#### Responsive — PASS (yang dicek; halaman BKU + topbar)
- Desktop 1920×889: overflow 0. Tablet 768×1024: overflow 0, sidebar menyempit rail 64px, panel muat.
- Mobile 390×844: overflow 0; panel main x12..378; topbar tombol muat (tombol periode menampung label
  terpotong "Semester I"); modul-modul lain TIDAK di-sweep ulang per viewport (scope partial).

#### Console — PASS
- Tidak ada error console (level error) tercatat selama sesi.

### DILARANG (dipatuhi)
Riwayat data, upload PDF, Sinkron, Hapus baris, Simpan periode, download, submit/aksi destruktif tidak dibuka.

### Blocker utama
Dropdown riwayat username/password (autofill tersimpan) tidak tersedia untuk interaksi via a11y/CDP
(native Chrome overlay) → metode "pilih dari dropdown" TIDAK dapat dieksekusi. Login tetap berhasil via
ketik username + autofill; role terkonfirmasi Admin Kecamatan Purwadadi.

---

## docs/audit/audit_superadmin_notes.md

> Sumber: `docs/audit/audit_superadmin_notes.md` · 3336 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Read-Only — SUPER ADMIN (KERTAS KERJA BOSP 2026)

URL http://localhost:3000/ · Tab tab-vtab-58401016 · SPA lokal · Tema akhir: Terang (light)

### Metode perpindahan akun (Admin Kecamatan → SUPER ADMIN)
- Logout UI: menu Akun pengguna → **Keluar** → kembali ke form login. (Bukan Google.)
- Form login: username di-clear lalu ketik `nextsstudio2026@gmail.com`, password lama dikosongkan, klik **Masuk** → autofill Chrome mengisi password. Password TIDAK pernah ditampilkan/disalin.
- Dropdown riwayat akun native Chrome tidak dapat dioperasikan via CDP/a11y (blocker metode dropdown), tetapi login berhasil via autofill → blocker tidak menghalangi hasil.

### Role (terverifikasi terlihat)
- Banner **SUPER ADMIN** · chip akun "SA" · org "Wilayah kecamatan" · menu akun `nextsstudio2026@gmail.com · Wilayah kecamatan` · status "Google tertaut: nextsstudio2026@gmail.com".

### Tema — PASS
- Terang aktif (ls=light, bg rgb(238,241,246)) → Gelap (bg rgb(5,13,32), ls=dark, konten non-blank, overflow 0) → Sistem (ls=system, ikut prefers-color-scheme OS=dark) → **restore Terang** (ls=light, bg terang). Semua via menu akun → Tema.

### Menu akun & submenu Tema — PASS
- Item: Upgrade to Pro · Pengaturan Akun · Tema (submenu Terang/Gelap/Sistem) · Keluar.

### Tab modul (13) — LIGHT, desktop 1920×889, semua overflowX 0 / straddle 0 / non-blank
- ARKAS (heading+tabel) · BKU (tabel, 544 baris) · PAJAK (empty-state "Cari dan pilih sekolah…", bukan blank) · REKAP SEMESTER (tabel) · RO (empty-state terarah) · REKAP BELANJA (tabel) · BA REKON (tabel) · LAM BA REKON (tabel isi besar) · SPTJM (konten dokumen) · BHP (tabel besar) · UNDUH (panel ekspor; tombol tidak diklik) · RESET EMAIL (PENGAJUAN RESET EMAIL; tabel; tanpa aksi) · PENGATURAN (KODE REKENING / DAFTAR SEKOLAH; tombol tulis tidak diklik).
- Catatan: untuk SUPER ADMIN modul PAJAK/RO/REKAP-dokumen menampilkan panduan pilih sekolah saat belum ada konteks — state valid, bukan blank.

### Popup/modal lain
- Popup **Validasi**: N/A — tombol & `.validation-menu-wrap` ada tapi **hidden** di role SUPER ADMIN (dicek di PENGATURAN, BKU, RO).
- Modal **Atur Periode**: N/A — tombol "Atur periode aktif" ber-class hidden (role-scoped); teks periode "Januari s/d Juni 2026" tampil di BKU; tidak dibuka karena trigger tidak tampil (tidak ada Simpan).
- **Notifikasi**: PARTIAL — ikon + badge "3" tampil; klik tidak merender panel apa pun (0 elemen DOM kelas notif*) → isi tak terverifikasi.

### Responsive — PASS (yang dicek; read-only)
- Desktop 1920×889: overflow 0. Tablet 768×1024 (BKU): rail sidebar 64px, tabel muat, overflowX 0. Mobile 390×844 (BKU + PENGATURAN): overflowX 0, straddle 0, konten render (scroll vertikal normal).

### Console — PASS
- 0 console error (level error) · 0 JS exception selama sesi.

### DILARANG (dipatuhi)
- Riwayat data, upload PDF, Sinkron, Validasi, Hapus, Simpan periode/Simpan Perubahan, Ganti Password, download, reset, submit — tidak dibuka/diklik.

### Status: PASS (Notifikasi PARTIAL; Validasi & Atur Periode N/A karena tidak tersedia untuk role SUPER ADMIN — bukan kegagalan)

### Artefak
shots/sa_sweep_1..3.json · shots/sa_gelap_modal_cek.png · shots/sa_tablet_bku_light_768.png · shots/sa_desktop_pengaturan_light_1920.png · _sa_rolling.md · sa_sweep.js

---

## docs/audit/audit_report.md

> Sumber: `docs/audit/audit_report.md` · 4448 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## UI Skin Audit — STAGE 1+2 CSS Patch (localhost:3000, dark theme)

Audit date: 2026-09-05 · Viewport 1920px · body[data-theme=dark] confirmed · Read-only, no data changed.

### Verdict: PARTIAL

| Item | Status | Evidence |
|---|---|---|
| Dark theme coverage ARKAS/BKU/REKAP/UNDUH/Pengaturan | PASS | body bg rgb(8,15,31); text rgb(229,237,249); each module swaps panel + data-module; no light leak anywhere (0 near-white surfaces on visible panels) |
| Card depth / bevel / shadow | PASS | .sum-card/.table-card/.import-box/.account-menu/.school-chart-panel: radius 12–14px; layered shadow `0 12px 28px rgba(0,0,0,.3)` + inset top `rgba(143,177,230,.1)` highlight + inset bottom `rgba(0,0,0,.2)` |
| Glass translucency (real) | **GAP** | `backdrop-filter: none` on sidebar/topbar/cards/menu — zero blur, zero alpha surfaces. Glass LOOK achieved only via opaque gradient `linear-gradient(145deg,#14213a→#101b30)` + inset highlights |
| Ambient multi-color glow | **GAP** | All page backgrounds are monochrome BLUE radials `rgba(52,103,206,.16)` & `rgba(32,87,190,.2)` over navy linear gradients (hue 217–222 only). No purple/cyan/violet/2nd-hue ambient anywhere |
| Table readability | PASS | Dark zebra rows (16,27,48 / 20,33,58), light text (213–255), white headers w/ bottom border; ARKAS group rows tinted (red/pink); sticky thead; hover rules for `tbody tr`, ARKAS groups |
| Chart (REKAP dashboard) | PASS (structural) | 5 glass metric cards + 3 chart panels: SVG trend chart (419px), 3-bar comparison, donut/legend panel; grid 3×503px fits; no recharts/chartjs/canvas |
| UNDUH | PASS | module=unduh; green/blue gradient action buttons (btn-green/btn-blue), no overflow |
| Pengaturan Akun | PASS | panel w/ 2 password fields + light labels; field focus verified |
| Account dropdown | PASS | .account-menu (12px radius, gradient, inset highlight, deep shadow); items Pengaturan Akun/Tema/Upgrade to Pro/Keluar(red) |
| Hover | PASS (live) | Real hover on topbar icon-btn: color muted rgb(200,213,232)→white; CSS has 40+ dark-scoped hover rules incl. .nav-item, buttons, rows, th |
| Focus | PASS (live) | Focused input: bg brighten 16,27,48→53,68,90, border accent rgb(79,131,232), ring `rgba(79,131,232,.18) 0 0 0 3px`; contenteditable/rekap/doc-editable focus rules present |
| Autofill | PASS (live, narrow) | Chrome-autofilled password field kept dark via `box-shadow inset 0 0 0 1000px rgb(16,27,48)` + `-webkit-text-fill-color: rgb(229,237,249)` — readable. NOTE: no `-webkit-autofill` CSS selector exists (hack is unconditional) |
| No console errors | PASS | 0 JS exceptions, 0 console.error over entire walk (browser_utility errors + console log) |
| No overflow / light leak | PASS | document & body fit 1920; 0 overflow offenders on all 5 views; table-wrap overflow-x auto contains data |

### Remaining gaps (fix targets)
1. **True glass translucency absent** — add `backdrop-filter: blur(...)` + rgba fills on sidebar/topbar/cards/dropdown/modal, or accept opaque-gradient approach as design deviation from reference.
2. **Ambient glow single-hue** — reference skin implies multi-color ambient; only one blue radial per surface exists. Add secondary hue orbs (e.g., violet/cyan at other corners).
3. **Autofill/text-fill** — rely on inline hack; add explicit `input:-webkit-autofill`/`-webkit-text-fill-color` dark rules to future-proof.
4. **Hidden light-theme inputs** — login/"Verifikasi Daftar Sekolah"/period modal fields keep light styling (bg rgb(232,240,254), black text) — invisible in normal use but leak if those overlays open (theme claims "SEMUA TAB").
5. **Visual pixel diff vs reference PNG unverified** — image-analysis service unavailable this session; screenshots provided below for manual/next-stage comparison.

### Screenshots (CDN)
- BKU: https://sc02.alicdn.com/kf/Ad1192aa9cfbc4ee4b20d3005ffc2413dT.png
- ARKAS: https://sc02.alicdn.com/kf/A663bf923fdb94d3fac62f4b727a7cdbfb.png
- REKAP SEMESTER: https://sc02.alicdn.com/kf/Ab6537c26d36748b0ba479146cf644012Q.png
- UNDUH: https://sc02.alicdn.com/kf/Ac27a15ab6ba544e5932645a47b18a19fh.png
- Account dropdown: https://sc02.alicdn.com/kf/A2589ea31f2bc40e5b9a8c93254754bceG.png
- PENGATURAN AKUN: https://sc02.alicdn.com/kf/A91930508f47c4131a39ca7dffb519b0ck.png

Files saved under D:\tes\: audit_shots\*.png (6), audit_data\*.json (6: bku, arkas, arkas_probe, rekap, rekap_probe, unduh_probe), skin_audit.js, skin_probe.js.

---

## docs/audit/audit_rolling_findings.md

> Sumber: `docs/audit/audit_rolling_findings.md` · 6016 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Rolling Findings — Read-Only Role Audit (Kertas Kerja BOSP, localhost:3000)

### Scope (from task)
- Audit CURRENTLY ACTIVE role in user Chrome on http://localhost:3000.
- NO logout/login, NO Riwayat/dataset context switch, NO upload/sync/delete/submit, NO file changes.
- Check all 11 menu tabs per theme (ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH); safe popups (account menu, Tema, Pengaturan Akun w/o submit, non-submitting filters, safe viewer); viewport; console errors.
- Output: role, theme, tabs actually checked, popups, viewport, error count, PASS/FAIL/PARTIAL/BLOCKED — only from what is visible.

### Environment / context (verified)
- Tab: tab-vtab-58401016, http://localhost:3000/ (user Chrome). Only this tab open.
- App: "KERTAS KERJA BOSP 2026" — Doc "Kertas Kerja 2026 Semester I".
- School: SD NEGERI KORANJI, NPSN 20232932, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat.
- Account: sdn_koranji@gmail.com (avatar "SN"). NO role label anywhere visible (account menu, settings).
- Viewport desktop: 1920x889 @ DPR 1.

### Findings
1. THEME: Default/active = TERANG (light, bodyBg rgb(238,241,246)); options Terang/Gelap/Sistem.
   Switched to GELAP (bodyBg rgb(5,13,32)) via account> Tema; will restore Terang at end.
2. Visible surface is read-only across all data modules (no visible editable inputs anywhere).
   EXCEPTION: BKU & BHP modules show empty-state with ENABLED controls: "Unggah file PDF BKU" + "Tambah Baris" (disabled:false). Also UNDUH/ARKAS offer "Unduh Excel/PDF" etc. ARKAS has NO mutation controls.
   NOTE: BKU & BHP currently 0 rows after reload (transient PDF selection reset). School/dataset unchanged.
3. SPA behavior: renders slowly; module content can lag seconds behind click. Hidden template headings exist in DOM (BKU/UNDUH/PENGATURAN etc.) — visible-heading detection required. All 11 modules DO open via left menu.
4. Account menu: items = (avatar) Upgrade to Pro / Pengaturan Akun / Tema / Keluar. No role text.
5. Pengaturan Akun modal opened w/o submit: only "Ganti Password" (2 empty pw fields) + "Hubungkan Akun Google". No role/read-only text. Closed via sidebar nav (Escape did not close it).
6. Tema submenu: Terang/Gelap/Sistem present; Terang was active.
7. Review PDF (ARKAS): click → no viewer/modal/tab appeared within ~13 s, no network PDF request, no console error (silent no-op; likely requires prior PDF selection). NOT verified => do not count as PASS.

### Per-tab audit (visible heading / state)
LIGHT (Terang): ARKAS ok (331 baris) | BKU ok but 0 rows empty-state | PAJAK ok 93 rows | REKAP SEMESTER ok charts | RO ok 285 | REKAP BELANJA ok | BA REKON ok (0 rows) | LAM BA REKON ok 286 | SPTJM ok (0 rows) | BHP ok 0 rows empty-state | UNDUH ok (download cards). Errors per tab: 0.
DARK (Gelap): BKU ok | PAJAK ok 93 | REKAP SEMESTER ok | RO ok 285 | REKAP BELANJA ok | BA REKON ok | LAM BA REKON ok 286 | SPTJM ok | BHP ok | UNDUH ok. Errors: 0. [ARKAS dark PENDING]

### Console errors
- Captured console.error/uncaught/rejection via in-page interceptor: 0 across all audits so far.
- browser console mode-B error list: empty.

### Remaining
- ARKAS dark verify + dark contrast sample.
- Restore theme TERANG; verify.
- Tablet/mobile viewport overflow/blank checks (desktop 1920x889 already verified active).
- Final aggregate error count; compile summary PASS/FAIL/PARTIAL/BLOCKED.

## FINAL — Audit summary (compiled Sep 6, 2026)

### Context verified
- Tab http://localhost:3000 (user Chrome). Role: NO role label exists anywhere visible (account menu, Pengaturan Akun). Account sdn_koranji@gmail.com. School: SD NEGERI KORANJI, NPSN 20232932, Kec. Purwadadi, Kab. Subang, Jabar. Doc: Kertas Kerja 2026 Semester I.
- Read-only surface confirmed on every data module (0 visible editable inputs anywhere). Visible mutating controls (ENABLED, NOT clicked, found only on empty-state modules): BKU & BHP "Tambah Baris" + "Unggah file PDF BKU/BHP". => "role read-only" NOT fully provable from UI; server-side enforcement unknown.
- Themes: original/restored = TERANG (light). GELAP (dark) audited & restored.
- Viewport: active desktop 1920x889@1; also checked 820x1180 and 390x844.

### Tabs (all opened & verified by VISIBLE heading, per theme)
Light: ARKAS(331) BKU(0-empty) PAJAK(93) REKAP SEMESTER(ok) RO(285) REKAP BELANJA(ok) BA REKON(0) LAM BA REKON(286) SPTJM(0) BHP(0-empty) UNDUH(download cards)
Dark : ARKAS(332) BKU(0-empty) PAJAK(93) REKAP SEMESTER(ok) RO(285) REKAP BELANJA(ok) BA REKON(0) LAM BA REKON(286) SPTJM(0) BHP(0-empty) UNDUH(ok)
- BA REKON/SPTJM show 0 rows but module opens with its (empty/review) content; BKU/BHP show empty-state prompting upload (data requires selected PDF; transient file selection was reset by an F5 used to recover a stuck SPA fetch).

### Popups/modals
- Account menu: OK (items: Upgrade to Pro / Pengaturan Akun / Tema / Keluar). No role text.
- Tema submenu: OK (Terang active -> Gelap -> back Terang).
- Pengaturan Akun: opened, NO submit; shows password change (2 empty fields) + Google OAuth link; no role text.
- Review PDF (ARKAS): click produced no viewer/modal/tab/network request and no error in ~13s => NOT VERIFIED (silent no-op).
- No search/filter popups present on the data modules checked.

### Viewport / responsive
- Desktop 1920x889: no overflow. Tablet 820x1180: no page overflow (wide ARKAS table scrolls internally). Mobile 390x844: no overflow/overlap/blank; nav collapses to horizontal icon strip; heading/content visible.

### Errors
- In-page interceptor (console.error + window error + unhandledrejection): 0 total across all steps. Global console error list: empty.

### Verdicts
- Tab openability: 11/11 PASS x2 themes. Console errors: 0.
- Review-PDF viewer check: BLOCKED (no visible viewer; needs pre-selection of PDF).
- "Read-only" consistency: PARTIAL — surfaces read-only except BKU/BHP empty-states render enabled upload/Tambah Baris (not exercised).
- Theme switch & restore: PASS. Responsive: PASS.

---

## docs/audit/_progress.md

> Sumber: `docs/audit/_progress.md` · 3183 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Audit Read-Only — KERTAS KERJA BOSP 2026 (http://localhost:3000)

### Status: PAUSED (role context switched mid-audit; LIGHT & viewport belum tuntas untuk role SEKOLAH)

#### Ringkasan eksekusi
- Awal sesi (terverifikasi terlihat): **role SEKOLAH — SD NEGERI KORANJI** (topbar sekolah, chip akun "SD", dropdown akun = sdn_koranji@gmail.com, ARKAS NPSN 20232932, Kec. Purwadadi, 331 baris). Tab tunggal user Chrome `tab-vtab-58401016`.
- **DARK (Gelap) desktop 1920×889 — SELESAI & BERSIH (11 tab):** ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH.
  Semua: heading/isi tampil (tidak blank), doc-overflow 0px, 0 elemen straddle viewport, 0 permukaan putih besar (white-fallback) pada dark, 0 masalah kontras (<4.2:1), 0 overlay tersisa.
- Popup aman DARK: menu akun & submenu tema (Gelap aktif) ✓; riwayat (modal dataset: "ARKAS 2026 SD NEGERI KORANJI …SYNCED/Dapat dihapus" + "BHP+BKU"; tombol Hapus TIDAK diklik) ✓; halaman Pengaturan Akun (Ganti Password / Hubungkan Google; tanpa overflow) ✓.
- Tidak bisa diverifikasi: "Review PDF" (klik → tanpa modal/tab/canvas di lingkungan ini; tidak ada aksi destruktif dilakukan); tombol upload = file-picker native (Pilih PDF/Ganti PDF) → dilewati; notifikasi → tak ada popup tampak.
- Console error awal: 0. JS exceptions (errors utility): 0.
- **INSIDEN (BLOCKER):** saat dismiss/eksplorasi popup riwayat, satu klik tak disengaja mengaktifkan dataset level kecamatan; konteks berubah menjadi **ADMIN KECAMATAN kec.purwadadi@domain.com** (persist setelah reload). Data berubah (BKU kosong; ARKAS regional; riwayat hanya folder kecamatan). Konteks sekolah tidak bisa dipulihkan tanpa logout/login → sesuai aturan, TIDAK logout.
- **LIGHT:** hanya sebagian (menu akun/submenu tema di ARKAS+BKU) sempat terekam, TAPI di bawah konteks Admin Kecamatan → TIDAK dianggap valid untuk role sekolah. Toggle tema Terang/Gelap terbukti bekerja (bg 238,241,246 ↔ 5,13,32).
- Viewport tablet/mobile: TIDAK dijalankan di role sekolah yang valid.
- Restorasi: tema kembali GELAP (asli), popup ditutup; tab tetap terbuka di http://localhost:3000/ (konteks Admin Kecamatan, page BHP).

#### Artefak
audit-dark-a1..a6.json (valid role SEKOLAH, DARK) • audit-light-a1.json (INVALID — konteks admin kecamatan) • audit-walk.js, probe-walk.js, goto.js, extra.js • _progress.md ini.

#### Update 2026-09-07 — tindak lanjut blocker audit lama
- Blocker baris di atas ("Review PDF" tidak bisa diverifikasi; notifikasi tak ada popup) sudah ditindaklanjuti: **panel Notifikasi** (topbar, badge unread, localStorage per scope) dan **Review PDF tab penuh** (`GET /api/review-pdf`, tanpa modal/iframe) kini tersedia. Tombol `Tampilan Cetak` untuk BA REKON/LAM BA REKON/SPTJM juga sudah tab penuh; audit final PASS ada di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`.
- Kesimpulan sweep DARK role SEKOLAH (11 tab bersih) tetap valid. LIGHT serta viewport tablet/mobile untuk role SEKOLAH masih perlu diulang pada konteks sekolah yang benar (bukan Admin Kecamatan) — status tetap PAUSED untuk bagian itu.
- Commit sinkronisasi dokumen terkini: `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md`.

---

## docs/audit/_sa_rolling.md

> Sumber: `docs/audit/_sa_rolling.md` · 2624 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Rolling — Audit Read-Only SUPER ADMIN (sub-agent)
URL http://localhost:3000/ · Tab tab-vtab-58401016 · SPA KERTAS KERJA BOSP 2026

### Scope
Ganti ke role SUPER ADMIN via form login (dropdown/autofill, BUKAN Google; password tidak ditampilkan/disalin), lalu audit read-only: tema light/dark/system+restore; tab ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, RESET EMAIL, PENGATURAN; menu akun/submenu Tema; popup Validasi bila tampak; modal Atur Periode tanpa Simpan; notifikasi; desktop 1920x889, tablet 768x1024, mobile 390x844; console error/blank/overflow. DILARANG: Riwayat data, upload, sync, delete, download, submit, reset.

### Progress
- [x] Logout Admin Kecamatan via menu akun → Keluar (login page kembali).
- [x] Login SUPER ADMIN `nextsstudio2026@gmail.com` — ketik username (clearFirst) → kosongkan password lama → klik Masuk; Chrome autofill isi password. Password TIDAK pernah ditampilkan/disalin. (Bukan Google; dropdown native tidak bisa dioperasikan via a11y.)
- [x] Role TERVERIFIKASI: banner "SUPER ADMIN", chip "SA", org "Wilayah kecamatan", menu akun `nextsstudio2026@gmail.com · Wilayah kecamatan`, Google tertaut nextsstudio2026@gmail.com (halaman PENGATURAN AKUN).
- [x] Menu akun & submenu Tema — PASS (item: Upgrade to Pro, Pengaturan Akun, Tema[Terang/Gelap/Sistem], Keluar).
- [x] Tema (di PENGATURAN, 1920x889): Terang(light, bg 238,241,246) → Gelap(bg 5,13,32, ls=dark, non-blank, overflow 0) → Sistem(ls=system, ikut OS dark) → restore Terang(ls=light, bg terang). PASS.
- [ ] Sweep 13 tab LIGHT desktop: ARKAS ✓, BKU ✓, PAJAK (empty-state "Cari dan pilih sekolah…"), REKAP SEMESTER ✓, RO (empty-state guidance) — chunk1 SELESAI. Sisa chunk2 (REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP), chunk3 (UNDUH, RESET EMAIL, PENGATURAN).
- [ ] Popup Validasi bila tampak (belum terlihat tombol di toolbar PENGATURAN/ARKAS/BKU/PAJAK…; cek pada modul lain & saat sweep; dropdown DOM ada: Validasi/Verified/Locked hidden).
- [ ] Modal Atur Periode tanpa Simpan (tombol "Atur periode aktif" ada di DOM header namun hidden pada PENGATURAN; cek di halaman modul).
- [ ] Notifikasi (klik, cek panel).
- [ ] Tablet 768x1024 & Mobile 390x844 (PENGATURAN + modul representatif), overflow.
- [ ] Console/JS errors count.

### Artefak
- sa_sweep.js (runner) · shots/sa_sweep_1.json · shots/sa_gelap_modal_cek.png
### Blockers
- Vision/tool: screenshot & image analysis tidak tersedia (DOM/ARIA only).
- Dropdown riwayat akun native Chrome tidak dapat diklik via CDP/a11y → login via ketik username + autofill password.

---

## docs/audit/_sub_darktheme_findings.md

> Sumber: `docs/audit/_sub_darktheme_findings.md` · 3244 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Sub-agent findings — Dark theme visual verification (D:\tes) — FINAL

Environment:
- URL: http://localhost:3000 (server already running, node, dbConfigured:true — reused)
- Built-in browser: DISABLED in Accio Settings -> used user Chrome (localhost target)
- Login: Chrome-saved school account `sdn_koranji@gmail.com` (SD NEGERI KORANJI) —
  no guessed credentials; admin kab.subang validated via API then freed for browser
- Theme: localStorage bosp-theme=dark (body[data-theme=dark])
- No workspace files modified (only new audit artifacts written below)

### Per-gate verdict (evidence = computed styles / DOM / network / screenshots)

1. Shared frame (body/shell/content/topbar/sidebar) — PASS
   body bg #080f1f + ink #e5edf9; topbar border #294a7b + dark shadow;
   sidebar border #1d4377 + drop/inset shadow; no white surfaces on ARKAS shot
2. Sidebar active nav — PASS: glow border rgba(133,181,255,.52), white text,
   shadow rgba(49,130,246,.38)+inset highlight; visually bright-blue active ARKAS
3. Topbar — PASS (dark); note: computed base color #e2e8f0 (slate) not #e5edf9 token
4. Cards (school-info/sum/table/chart) — PASS: gradient #14213a, border #2a3d5e,
   radius 12–16px, dark shadow + inset top highlight
5. Table header/body/zebra/category — PASS
   header gradient #4778f9→#033dde (white text); zebra #101b30/#0d1729 (~13:1);
   ARKAS categories dark-tinted pink #5B263F (9.9:1), green #174B42 (9.2:1),
   gold #5B4B1D (7.7:1). Note: <tr> legacy pastel bg remains but is hidden under td
6. Buttons — PASS (green Review/Unduh-Excel, blue Unduh-PDF glossy, dark shadows; visual)
7. Chart/dashboard sekolah — PASS: .school-rekap-dashboard/.school-metric-card/
   .school-chart-panel dark (gradient #14213a, border #2a3d5e, radius 16/12/14);
   donut percentages rendered (69,0/6,1/24,9)
8. Modal/menu/dropdown — PASS: .account-menu/.theme-menu dark surface
   (gradient #14213a, border #2a3d5e, radius 12, dark shadow + inset highlight)
9. Viewports 1280 & 375 — PASS: no document-level horizontal overflow either size
   (375: docScrollW=375; 1578px table scrolls inside .table-wrap 349/1565);
   scrolling functional; sidebar stacks to top strip (h=102) at 375
10. Console/runtime errors — PASS: no JS errors; only 2x login 409 during autofill
    dance (resolved) + /api/settings 403 = documented school-role guard
11. Visual fidelity vs THEMA GELAP reference — PASS on analyzed ARKAS shot (dark navy
    frame, glow nav, gradient header, dark-tinted category rows, glossy buttons)
    hue note: categories pink/green/gold (dark) vs reference purple/green/brown —
    semantic hues preserved per contract

### Coverage limits
- Role/tab sweep: only school role exercised visually (ARKAS/RO/REKAP SEMESTER);
  dark CSS is global under body[data-theme=dark], all tabs share the same surfaces
- Modal with blocking action (upload/import) not opened (avoids state changes)
- Image-pixel analysis unavailable transiently for 3 of 4 screenshots (service
  outage); structural evidence above; screenshots saved for human review

### Artifacts
- dark_1280_arkas_top.png, dark_1280_menu_ro.png, dark_1280_rekap_dashboard.png,
  dark_375_rekap_dashboard.png (D:\tes)
- _sub_darktheme_findings.md

---

## bug_repro_findings.md

> Sumber: `bug_repro_findings.md` · 4376 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Bug Reproduction — Riwayat (Kertas Kerja SD Semester I 2026) — Admin Kecamatan Purwadadi — FINAL

### Environment
- localhost:3000 "KERTAS KERJA BOSP 2026" (built-in browser, tab-vtab-58406817), logged in as ADMIN KECAMATAN Purwadadi.
- Folder Riwayat Data → dataset "Kertas Kerja SD Semester I 2026" (SUMMARY|KERTAS_KERJA|SD|8bdef28b-13cc-48d2-8a69-895db94bf9ba), BHP+BKU, FORWARDED, Terkunci, "2/35 sekolah".
- Schools in dataset: SD NEGERI KORANJI (NPSN 20232932), SD NEGERI SIDAMEKAR (NPSN 20233250). schoolCount=2, mode=aggregate.

### Bug A — BHP/BKU code columns empty in UI though API has values
- BHP UI headers: NO,NPSN,KdJns,Tanggal,KODE KEGIATAN,Kode Rekening,NOMOR BUKTI,ID Barang,Uraian,Qty,HARGA SATUAN,Realisasi.
- BHP UI 347 rows (both schools): KdJns 0/347, KODE KEGIATAN 0/347, Kode Rekening 0/347, NOMOR BUKTI 0/347, ID Barang 0/347, HARGA SATUAN 0/347 filled.
- BHP API: kode_kegiatan 347/347, kode_rekening 347/347, nomor_bukti 347/347, id_barang 347/347, harga_satuan 347/347 filled. No kdjns key in API row.
  - sample API row: 2026-04-21 | kode_kegiatan 06.05.01. | kode_rekening 5.1.02.01.01.0026 | nomor_bukti BNU50 | id_barang 1.1.12.01.03.0003.035 22-1-510201010026 | "Jilid Biasa..." | 3 | 10000 | 30000 → DOM shows codes/harga satuan EMPTY.
- BKU UI history: school1 KORANJI 544 rows → KODE KEGIATAN 0/544, KODE REKENING 0/544, NOMOR BUKTI 0/544 filled. school2 SIDAMEKAR 436 rows → same 0/436.
- BKU API school1: kode_kegiatan 428/544, kode_rekening 431/544, nomor_bukti 429/544 filled. Row "Langganan Listrik" (2026-03-26) API = 06.07.01. / 5.1.02.02.01.0061 / BNU01 → DOM row 12 empty.
- Live (non-history) BKU editor at session start displayed these codes (06.07.01., BNU01, etc.) — same row data rendered with codes in live view.

### Bug B — school pager/footer in history view
- Fresh open of dataset: BHP tab, filter box "20232932", footer "Menampilkan 1 dari 1 sekolah", pager single page 1.
- Clear filter: footer "Menampilkan 1 dari 2 sekolah", pager pages [1 active][2], BUT page-1 table lists BOTH schools' rows merged (BHP 347 = 211+136; BKU 980 = 544+436) → "daftar menunjukkan lebih dari 1 sekolah" while footer says 1 dari 2.
- Click pager page 2 (BHP and BKU): data switches to school 2 only (NPSN 20233250), search box AUTO-FILLED "SD NEGERI SIDAMEKAR", footer collapses to "Menampilkan 1 dari 1 sekolah", pager single page with prev/next disabled → cannot page back to school 1 via pager.
- Click pager page 1 (active) → no change.
- Filter (search box) works independently: type "KORANJI" → auto-complete "SD NEGERI KORANJI", table shows only NPSN 20232932 (BKU 544), footer 1 dari 1, pager single. Filter overrides pager; but on page 1 of the unfiltered 2-school view the row list is NOT segmented per school.

### Network (all observed, no JS console errors at any step)
- Every filter/pager/school action: GET /api/admin/region/editor-dataset?historyGroupId=SUMMARY|KERTAS_KERJA|SD|8bdef28b-... [&npsn=20232932|20233250] → 200. npsn param present exactly when a school is selected (pager page-2 click / filter autocomplete).
- Toast text on load: "Semua data pada riwayat berhasil ditampilkan".

### Refresh comparison (BEFORE vs AFTER)
- BEFORE refresh: history view, BKU tab, school SD NEGERI SIDAMEKAR selected via pager page 2, filter "SD NEGERI SIDAMEKAR", footer "Menampilkan 1 dari 1 sekolah", 436 rows (NPSN 20233250).
- AFTER refresh (full reload of http://localhost:3000/): history context LOST (no modal); app returns to LIVE BKU editor of default school SD NEGERI KORANJI (search "SD NEGERI KORANJI", subtitle "Periode Januari s/d Juni 2026"), but table EMPTY — "Data BKU 0 baris", footer "Menampilkan 1 - 0 dari 0 baris", no table headers/rows rendered. (Session-start live BKU had 544 rows.)
- Post-refresh requests: /api/auth/me 200, /api/admin/periods 200, /api/admin/region/editor-schools 200, /api/admin/region/editor-dataset?npsn=20232932 (live, no historyGroupId) 200 → yet UI shows 0 baris. /api/settings returned 403 (network error, not ok). No console JS errors.
- → History state (dataset/tab/school/filter/pager) is not preserved across refresh; live BKU table renders 0 rows after reload until interaction.

### Artifacts
- shots/riwayat_bhp_state1.png (BHP history view screenshot at state 1; vision analysis unavailable).
- bug_repro_findings.md (this file).

---

## bosp-verifikasi-findings.md

> Sumber: `bosp-verifikasi-findings.md` · 4023 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Findings — Verifikasi Kertas Kerja BOSP (Admin Kecamatan Purwadadi)

Lingkup: built-in browser localhost:3000, sesi ADMIN KECAMATAN (Purwadadi), read-only. Tidak ada data diubah/diunggah/dihapus.
Tab: tab-vtab-58403821 (http://localhost:3000/)

### (1) Tab RO — data sekolah tanpa mengetik
- DONE. Klik menu RO: hanya tampil searchbox "Cari nama sekolah..." + hint "Cari dan pilih sekolah untuk menampilkan RO." — **tanpa mengetik, TIDAK ada data sekolah tampil** (cek ulang setelah 3 dtk, tetap kosong). Klik/fokus pada searchbox juga tidak membuka daftar.
- Network: GET /api/sheet/RO?max=5000&historyGroupId=SUMMARY|KERTAS_KERJA|SD|8bdef28b... → 200 OK (saat buka tab), tapi UI tetap placeholder kosong.
- Console error: tidak ada.

### (2) Tab BKU / PAJAK / BHP + pilih item riwayat
- DONE. Tombol header "Riwayat data" → dialog "Folder Riwayat Data" berisi 2 item:
  1) ARKAS SD PERIODE 2026 (2/35 sekolah, ARKAS, FORWARDED, Terkunci, Update 3/9/2026)
  2) Kertas Kerja SD Semester I 2026 (BHP + BKU, 2/35, Terkunci, Update 3/9/2026 06.28)
- Dipilih item "Kertas Kerja SD Semester I 2026". Setelah pemilihan, data **lengkap, tidak kosong**:
  - BKU (BUKU KAS UMUM): "980 baris" tampil; baris awal NPSN 20232932, uraian & saldo terisi.
  - PAJAK: tabel ~172 baris terlihat; baris pertama berisi NPSN 20233250 SD NEGERI SIDAMEKAR, uraian & nilai terisi.
  - BHP (BARANG HABIS PAKAI): "347 baris" tampil; baris awal NPSN 20232932, uraian/qty/harga terisi.
- Tidak teramati data "sementara kosong/tidak lengkap" setelah pemilihan item riwayat.

### (3) Tab UNDUH — mode ringkas & progress bar
- DONE (sebagian kesimpulan). Halaman UNDUH: 3 kartu EXCEL BKU & BHP (ringkas), PDF BKU & BHP, TEMPLATE LENGKAP (SEMUA SHEET).
- Klik Unduh Excel/PDF/Template → dialog "Mode Download Admin":
  - Scope admin: toggle "Unduh Per Sekolah" / "Unduh 1 Kecamatan"; scope per sekolah menampilkan combobox Sekolah (35 SD, default SD NEGERI BALEWINAYA 20232585); scope kecamatan menampilkan combobox Kecamatan (Purwadadi).
  - **TEMUAN: tombol mode ringkas `Excel`, `PDF`, `Lengkap` TIDAK terlihat** di dalam dialog pada ketiga alur. Dialog hanya menampilkan SATU tombol sesuai entri: "Download Excel" (alur Excel), "Download PDF" (alur PDF), "Download Template Lengkap" (alur Template). Tidak ada elemen toggle/segmented Excel|PDF|Lengkap di DOM (diperiksa juga elemen tersembunyi: tidak ada).
- Menjalankan download (scope 1 Kecamatan):
  - Excel: POST /api/admin/export-excel → 200 OK. UI: status "Menyiapkan file..." → "Download selesai." (~1,7 dtk). **Tidak ada progress bar / persentase** (sampling 50ms tidak menangkap elemen progress).
  - PDF: POST /api/admin/export-pdf (cek log) → 200 OK. Status sama, ~4 dtk. **Tidak ada progress bar/persen.**
  - Template: (uji berjalan).
- Console error: tidak ada sepanjang sesi.

### Hasil akhir verifikasi 3 (tambahan)
- Endpoint terkonfirmasi:
  - GET /api/admin/export-options → 200 (saat dialog dibuka)
  - POST /api/admin/export-excel → 200 OK (alur Excel; ~1,7 dtk)
  - POST /api/admin/export-pdf → 200 OK (alur PDF; ~4 dtk)
  - POST /api/admin/export-full → dipanggil saat "Unduh Template Lengkap" (1 Kecamatan); **belum selesai >3 menit** (tetap status "Menyiapkan file...", tanpa progress bar/persen; sampling tidak pernah menangkap elemen progress atau teks %).
- Kesimpulan verifikasi 3:
  - Tombol mode ringkas `Excel`, `PDF`, `Lengkap` **TIDAK terlihat** pada alur manapun (Excel/PDF/Template) di dialog "Mode Download Admin" — yang tampil hanya tombol tunggal sesuai alur (mis. "Download Excel"). Tidak ada kontrol mode/format switching di dialog.
  - **Tidak ada progress bar dengan persentase** pada semua download (cepat maupun lambat); hanya status teks "Menyiapkan file..." → "Download selesai.". Tidak ditemukan elemen [role=progressbar]/indikator % di DOM.
  - Console error: tidak ada. Semua request sebelumnya berstatus 200.
- Catatan read-only: tidak ada data diubah; hanya menjalankan aksi export/download sesuai skenario verifikasi.

---

## AUDIT-JALUR-SIMPAN-BKU-2026-09-14.md

> Sumber: sesi audit 2026-09-14 · mode **read-only** — tidak ada perubahan source, database, data, atau deployment.

> ## ✅ DITUTUP 100% — 2026-09-14
>
> **Bug "pemotongan 1000 baris pada pembacaan dataset" dan seluruh scope perbaikannya DITUTUP 100% pada 2026-09-14.** Jangan diangkat kembali sebagai temuan terbuka.
>
> - **Perbaikan:** paginasi di `lib/supabase.js` (`readRowPages` + `requestAllRows`) untuk tiga jalur baca baris — commit `916e54d`.
> - **Bukti penutup:** BKU SD NEGERI MITRABAKTI berubah 1000 → **1004 baris** di ketiga jalur; baris terakhir `sourceRow 1004` / tanggal `2026-06-30` / uraian "Pajak Bunga". Suite regresi **61/61 PASS**. `frozen-zone --check`: 12 region utuh; `--role-audit`: LULUS. Verifikasi independen: 8 dari 9 klaim PASS — satu kekeliruan pada ringkasan brief verifikator sudah dikoreksi dan test-nya diperkuat (commit `fa46e31`).
> - **Penjaga tetap:** `scripts/test-supabase-rest-pagination.js` — menguji 1004 / 1500 / 5000 baris, batas server lebih kecil dari ukuran halaman, jumlah kelipatan pas, dataset kosong, dan dataset yang berubah di tengah pembacaan.
> - **Alat pembuktian pra-perbaikan:** dijalankan dari folder sementara dan **tidak disimpan** di project. Diperiksa 2026-09-14: tidak ada harness pra-perbaikan yang tertinggal. Bukti bahwa pola lama memang gagal sudah melekat pada test penjaga.
> - **Ketentuan membuka kembali:** hanya bila ada **bukti baru** (mis. baris dataset masih tidak lengkap pada jalur yang sudah dipaginasi), dan wajib dicatat sebagai **temuan baru** pada bagian baru dokumen ini — bukan dengan mengulang diagnosis lama.
> - **Di luar scope ini:** pembacaan metadata/referensi yang belum dipaginasi tetap terdaftar di bagian 12 sebagai catatan, bukan temuan terbuka.

# AUDIT JALUR SIMPAN/UPLOAD BKU — data "kembali ke yang lama" (SD NEGERI MITRABAKTI)

## 1. Laporan pemilik (apa adanya)

- Pada akun **SD NEGERI MITRABAKTI (NPSN 20233023)**, riwayat lama sudah berulang kali dihapus lalu Sinkron ulang.
- Yang tersimpan/ditampilkan tetap **1000 baris**, padahal data baru **1004 baris**.
- Setelah Sinkron, tampilan **kembali ke data lama**; setelah **refresh** pun kembali ke data lama.

## 2. Kesimpulan

**Data 1004 baris itu SUDAH tersimpan dengan benar di Supabase. Yang bermasalah adalah cara aplikasi MEMBACANYA: server API membatasi 1000 baris per permintaan dan kode aplikasi tidak pernah memaginasi, sehingga baris terakhir dipotong diam-diam di setiap pembacaan.**

Karena yang dipotong selalu baris **paling akhir** (source_row 1001–1004, tanggal 24–30 Juni 2026), gejalanya mirip sekali dengan "data lama kembali": 1000 baris pertama identik dengan kondisi sebelumnya, dan 4 baris baru tidak pernah muncul.

Bukan cache, bukan gagal tulis, bukan sisa data lama.

## 3. Bukti A — isi database MITRABAKTI (read-only)

| Jenis | status | baris di DB | uploaded_at | berkas tercatat |
|---|---|---|---|---|
| BKU | SYNCED | **1004** | 2026-09-14T14:55:54Z | SDN MITRABAKTI BHP.pdf |
| BHP | SYNCED | 535 | 2026-09-14T14:55:55Z | SDN MITRABAKTI BHP.pdf |

- Periode seluruhnya `8bdef28b-…` (2026 S1, OPEN); periode aktif KECAMATAN **dan** KABUPATEN menunjuk periode yang sama.
- **Tidak ada duplikat** dataset per (sekolah, periode, jenis) → dugaan "dua dataset bersaing" gugur.

## 4. Bukti B — uji batas pembacaan REST (read-only)

Query langsung ke tabel `bku` untuk dataset BKU MITRABAKTI:

| Uji | Permintaan | Baris diterima | content-range |
|---|---|---|---|
| A | `limit=10000` tanpa header Range (persis cara kode aplikasi) | **1000** | `0-999/*` |
| B | sama + `Prefer: count=exact` | **1000** | `0-999/1004` |
| C | header `Range: 1000-1999` | **4** | `1000-1003/*` |

Uji C mengembalikan baris **source_row 1001…1004, tanggal 2026-06-24 s/d 2026-06-30** — tepat empat baris yang hilang dari tampilan.

Jadi: total di database 1004, sementara maksimum yang bisa lewat REST **1000 per permintaan**. Batas ini berasal dari pengaturan server API (Supabase/PostgREST `max rows`, bawaan 1000), bukan dari kode aplikasi — dan kode aplikasi memang meminta `limit=10000`, yang dipotong di sisi server tanpa peringatan.

## 5. Bukti C — jalur kode yang terdampak

`request()` di `lib/supabase.js:730-745` tidak pernah mengirim header `Range`. Satu-satunya tempat di seluruh project yang memaginasi adalah `getPilotSummary()` (`lib/supabase.js:484-496`, `limit:1000` + `offset`).

| Lokasi | Fungsi / route | Dampak |
|---|---|---|
| `lib/supabase.js:151` | `getTransactionDataset(includeRows)` | payload BKU/BHP akun sekolah → **editor, viewer, engine (PAJAK/RO/REKAP/SALDO/BA REKON/SPTJM), dan seluruh unduhan sekolah** |
| `lib/supabase.js:307` | `listDatasetHistory(includeRows)` | memilih satu entri folder Riwayat → barisnya ikut dipotong |
| `lib/supabase.js:408` | `listRegionalTransactionPayloads` | tab regional admin + unduhan admin per sekolah |
| `server.js:1467` | `GET /api/school/editor-dataset` | pemulihan editor sekolah setelah restart/refresh |
| `server.js:1177` | `loadSchoolDbPayload` | sumber payload DB-first sekolah |
| `server.js:1235-1242` | `resolveSchoolExportPayload` | unduhan Excel/PDF akun sekolah |
| `server.js:2876-2883` | `/api/sheet/:name` (akun sekolah) | DB-first: pakai payload runtime bila ada, DB kalau tidak |

## 6. Kenapa gejalanya persis "kembali ke data lama"

1. Selesai upload, editor menampilkan **hasil parse di sisi klien** (1004 baris) → angka terlihat benar.
2. Setelah Sinkron / refresh / restart, tampilan dibaca ulang **dari database** (`/api/school/editor-dataset`, atau jalur DB-first di `/api/sheet/:name`) → kena batas 1000 → **tampil 1000 baris**.
3. Karena 1000 baris pertama identik dengan data sebelumnya, ini terlihat seperti "balik ke data lama".

Catatan: payload runtime di memori server (`PAYLOAD_TTL_MS = 24 jam`, `server.js:105`) bisa menutupi gejala ini untuk sementara. Begitu server di-restart atau entri kedaluwarsa, jalur database yang terpotong itulah yang dipakai.

## 7. Yang sudah dipastikan BUKAN penyebab

- **Bukan gagal tulis.** Baris 1001–1004 ada di database (dibuktikan lewat header `Range`).
- **Bukan duplikat/tabrakan dataset.** Tidak ada duplikat (sekolah, periode, jenis).
- **Bukan sisa data lama.** Riwayat lama memang terhapus; dataset aktif hanya satu per jenis.
- **Bukan cache regional.** TTL-nya 5 menit dengan invalidasi, sementara pembacaan langsung ke REST menunjukkan pemotongan yang sama tanpa cache.
- **Bukan `normalizeRows`.** Pemetaannya satu-ke-satu dan tidak membuang baris (`lib/transaction-dataset-contract.js:113-151`).

## 8. Temuan sampingan (bukan penyebab, tapi tercatat)

- `source_filename` dataset **BKU** tercatat `SDN MITRABAKTI BHP.pdf`. Sebabnya: satu daftar berkas (`files.join(', ')`) dipakai untuk kedua jenis pada `server.js:259-266`, sedangkan ketika mengunggah berkas kedua `state.files.bku` dikosongkan (`public/app.js:1962-1965`) sehingga hanya nama berkas BHP yang ikut terkirim. Perilaku ini sudah dikenal dan **sengaja tidak dikerjakan** (scope G.5, dibuang 2026-09-12). Baris data tidak terpengaruh.
- Implikasi dari baris kode yang sama: unggah yang tidak menghasilkan baris BKU **tidak mengosongkan `state.bku` lama**, sehingga Sinkron berpotensi menyimpan baris BKU lama. Belum terbukti terjadi pada kasus ini; perlu pengukuran bila hendak dibuka.

## 9. Luas dampak (diukur 2026-09-14)

Dari **68 dataset** seluruh sekolah/periode: **1 dataset terdampak** — BKU SD NEGERI MITRABAKTI (1004 baris) — dan **4 baris** tidak pernah muncul di tampilan maupun unduhan. Sekolah lain belum melewati 1000 baris sehingga belum terlihat, tetapi bug ini akan muncul di sekolah mana pun yang baris BKU/BHP-nya melewati 1000.

## 10. Opsi perbaikan

**DIPUTUSKAN 2026-09-14: opsi A dikerjakan, opsi B tidak dikerjakan. Rincian pelaksanaan dan buktinya ada di bagian 12.**

| Opsi | Isi | Catatan |
|---|---|---|
| A ✅ **DIKERJAKAN** | **Paginasi di lapisan baca `lib/supabase.js`** (`readRowPages` + `requestAllRows`) untuk tabel baris (`bku`, `bhp`) | Hanya menyentuh lapisan baca. Tidak mengubah skema, payload, maupun format hasil unduhan selain mengembalikan baris yang seharusnya ada. Diterapkan lewat `limit` + `offset`, bukan header `Range`, karena `request()` tidak meneruskan header kustom; pola `limit` + `offset` sudah dipakai `getPilotSummary()` |
| B | **Naikkan batas baris API** pada pengaturan Supabase | Tanpa ubah kode, tapi bergantung konfigurasi project (di luar repo) dan batasnya tetap ada |
| C | A + B | Paling aman: batas dinaikkan untuk ruang gerak, paginasi tetap ada sebagai jaring pengaman |

Catatan zona beku: `lib/supabase.js` **tidak** termasuk zona beku (19 berkas + 12 region yang dibekukan tidak mencakupnya), jadi opsi A tidak menyentuh zona beku selama hanya berkas itu yang diubah.

## 11. Yang belum bisa dipastikan

- Jalur UI persis yang menampilkan "1000" pada sesi pemilik (label jumlah baris di editor, atau tabel hasil baca server) **belum direproduksi di browser**; audit ini dilakukan pada lapisan data dan kode. Perlu satu sesi login akun sekolah untuk menutup bagian ini.
- Tidak ada perubahan data/source selama audit (read-only).

## 12. Pelaksanaan opsi A (2026-09-14) — SELESAI

Perubahan hanya di `lib/supabase.js` (bukan zona beku): `request()` diberi opsi `withResponse` supaya lapisan paginasi bisa membaca header `content-range`; ditambah `readRowPages()` dan `requestAllRows()`; dipakai di tiga jalur baca baris (`getTransactionDataset`, `listDatasetHistory(includeRows)`, `listRegionalTransactionPayloads`).

Aturan yang dipakai:

1. Ukuran halaman 1000 (≤ batas server).
2. Maju sebesar **jumlah baris yang benar-benar diterima**, bukan ukuran halaman.
3. Berhenti saat halaman kosong, atau saat jumlah terkumpul mencapai hitungan resmi server (`Prefer: count=exact`).
4. Jumlah terkumpul dibandingkan dengan hitungan resmi server; kalau tidak cocok, dibaca ulang sekali dan dicatat di log.
5. Plafon aman 50.000 baris, dengan peringatan di log bila tercapai.

Urutan `listDatasetHistory` juga diselaraskan menjadi `source_row.asc.nullslast,created_at.asc,id.asc` supaya paginasi tidak bisa mengulang atau melewatkan baris di batas halaman.

### Kenapa aman untuk dataset besar (termasuk lebih dari 1500 baris)

Batas server hanya menentukan **ukuran halaman**, bukan jumlah maksimum yang bisa dibaca. Diuji pada server tiruan yang meniru perilaku nyata:

| Kasus | Hasil |
|---|---|
| 1004 baris, batas 1000 | 1004 baris, 2 permintaan |
| 1500 baris, batas 1000 | 1500 baris, 2 permintaan, offset maju `0 → 1000` |
| 5000 baris, batas 1000 | 5000 baris, 5 permintaan |
| 1500 baris, batas server **300** (lebih kecil dari ukuran halaman) | 1500 baris; offset maju 300, bukan 1000 |
| 1000 baris (kelipatan pas) | 1000 baris, **1** permintaan (berhenti lewat hitungan resmi, tanpa permintaan kosong) |
| 0 baris | 0 baris, 1 permintaan, tidak menggantung |
| Dataset berubah di tengah pembacaan | dibaca ulang sekali, hasil akhir lengkap, peringatan tercatat di log |

Risiko yang sudah ditutup: pola "maju sebesar ukuran halaman" terbukti **BOLONG** ketika ukuran halaman melebihi batas server — halaman 1100, 1500, dan 2000 pada dataset 1004 baris hanya membaca 1000 baris, tanpa error. Pola itu tidak dipakai.

### Bukti pada data nyata (SD NEGERI MITRABAKTI)

| Jalur | Sebelum | Sesudah |
|---|---|---|
| `getSchoolTransactionPayload` (BKU) | 1000 baris | **1004 baris** |
| `listRegionalTransactionPayloads` (BKU) | 1000 baris | **1004 baris** |
| `listDatasetHistory(includeRows)` (BKU) | 1000 baris | **1004 baris** |

Baris yang tadinya hilang kini terbaca: `sourceRow 1004`, tanggal `2026-06-30`, uraian "Pajak Bunga"; urutan `sourceRow` 1..1004 utuh tanpa lubang.

Regresi: `scripts/test-*.js` **61/61 PASS**, termasuk test baru `scripts/test-supabase-rest-pagination.js`. `frozen-zone.js --check`: 12 region utuh, hanya item lama (baseline template) yang masih merah dan tidak terkait perubahan ini. `frozen-zone.js --role-audit`: LULUS.

### Gigi test (kontrol negatif)

Server tiruan di test repo sengaja hanya melaporkan jumlah resmi (`content-range: a-b/TOTAL`) bila permintaannya membawa `Prefer: count=exact`. Jadi kalau `request()` berhenti meneruskan opsi `prefer`, total menjadi tidak diketahui dan kasus "batas server lebih kecil dari ukuran halaman" **gagal**. Kontrol negatif dijalankan untuk membuktikan itu: dengan batas server 300 dan dataset 1500 baris, **tanpa** total resmi pembacaan hanya menghasilkan **300 dari 1500** baris. Dengan kode yang sekarang (opsi `prefer` diteruskan pada halaman pertama) hasilnya 1500. Karena itu test ini sekaligus menjaga penerusan header tersebut, bukan hanya menjaga perulangannya.

### Sisa yang belum dipaginasi (belum berdampak)

Hasil penyisiran setelah perbaikan — pembacaan yang masih memakai `limit` tetap dan bisa dipotong 1000 bila jumlah barisnya melewati batas:

| Lokasi | Isi | Catatan |
|---|---|---|
| `lib/supabase.js:362` (`forwardArkasDatasets`), `:372` (`validateArkasDatasets`) | `arkas_datasets` dengan `school_id in.(...)` | **Tidak dipecah per 100 sekolah** dan tanpa paginasi; juga berisiko URL terlalu panjang pada scope kabupaten |
| `lib/supabase.js:291`, `:318` | `transaction_datasets` / `arkas_datasets` (metadata) | Sudah dipecah per 100 sekolah, jadi tiap permintaan ≤ ±200 baris |
| `lib/supabase.js:395`, `:444`, `:470` | `transaction_datasets` (metadata) untuk jalur regional | Sudah dipecah per 100 sekolah |
| `lib/supabase.js:590` (`users`, limit 1000), `:641`/`:674` (`kecamatan`, limit 1000), `:684` (`kabupaten`, limit 500) | tabel referensi | Satu sekolah = satu user, jadi jumlahnya mendekati jumlah sekolah; perlu ditangani bila melewati batas |

Yang di atas **metadata/referensi**, bukan tabel baris `bku`/`bhp` — jadi tidak memengaruhi angka transaksi.

> **KOREKSI 2026-09-14:** klaim awal "belum berdampak karena jumlah sekolah masih kecil" tidak akurat. Tabel `schools` berisi **1058 baris**, jadi permintaan tanpa paginasi memang dipotong menjadi 1000. Tetapi setelah diukur per peran (bagian 29), **tidak ada sekolah kerja yang hilang**: ADMIN_KECAMATAN 839/839 dan ADMIN_KABUPATEN 915/915 utuh; yang terpotong hanya 58 baris ekor master yang memang dikecualikan (SMPN/swasta yang ditunda). Jadi ini **risiko laten**, bukan kerugian berjalan.

---

## AUDIT-PEMOTONGAN-DAFTAR-SEKOLAH-2026-09-14.md

> Sumber: sesi lanjutan 2026-09-14 · mode **read-only**. Ini **temuan BARU** — bukan bagian dari bug yang sudah ditutup di bagian 28, karena jalur bacanya berbeda (tabel `schools`, bukan tabel baris `bku`/`bhp`).

# AUDIT PEMOTONGAN 1000 BARIS PADA DAFTAR SEKOLAH — REKAP ADMIN WILAYAH

## 1. Ringkasan

Kelas masalah yang sama dengan bagian 28 — server membatasi 1000 baris per permintaan — tetapi terjadi pada **jalur berbeda**: pembacaan daftar sekolah.

`listSchoolsInScope()` (`lib/supabase.js:633`) memakai `limit: '2000'` tanpa paginasi. Jumlah sekolah di database terukur **1058 baris** (read-only, 2026-09-14), jadi yang terbaca hanya 1000.

### Hasil pengukuran per peran (read-only, 2026-09-14)

Komposisi master: **1058** sekolah = 915 Negeri + 143 Swasta; dilihat dari namanya 839 SD Negeri, 76 SMP Negeri, 143 lainnya (mayoritas swasta).

| Scope | Cabang kode | Seharusnya tampil | Terbaca sekarang | Selisih |
|---|---|---:|---:|---|
| ADMIN_KECAMATAN | `:639` (satu kecamatan) | 839 | 839 | **0 — tidak ada yang hilang** |
| ADMIN_KABUPATEN | `:646` (batch kecamatan) | 915 | 915 | **0 — tidak ada yang hilang** |
| SUPER_ADMIN | `:650` (tanpa filter) | 1058 | 1000 | 58 baris tidak terkirim |

**Ke-58 baris yang tidak terkirim seluruhnya berasal dari ekor daftar master** (baris 1004–1061): `SMPIT AS-SYIFA BOARDING SCHOOL` sampai `SMPS BANI MUHYIDIN`, dan **0 di antaranya lolos** filter ADMIN_KECAMATAN maupun ADMIN_KABUPATEN. Perpotongan mulai tepat setelah `SMP PELITA NUSA` (baris 1003). Jadi tidak satu pun sekolah SD Negeri ikut terpotong.

## 2. Bukti jejak yang sudah ada sebelumnya

Catatan blueprint untuk verifikasi browser Super Admin 2026-09-03 menulis: "REKAP SEMESTER dan REKAP BELANJA masing-masing **1000 baris**". Angka 1000 tepat pada dua sheet sekaligus adalah jejak pemotongan, bukan kebetulan — seharusnya 1058. Temuan ini menjelaskan catatan lama tersebut.

## 3. Dampak hari ini: TIDAK ADA sekolah kerja yang hilang

**Koreksi atas versi pertama temuan ini.** Versi pertama menyebut "58 sekolah hilang" sebagai kerugian. Setelah diukur per peran, kenyataannya:

- **ADMIN_KECAMATAN: 0 hilang** (839 dari 839).
- **ADMIN_KABUPATEN: 0 hilang** (915 dari 915). REKAP SEMESTER dan REKAP BELANJA pada scope kabupaten **tidak kehilangan satu pun sekolah SD Negeri**.
- **SUPER_ADMIN: 58 baris tidak terkirim**, dan ke-58 baris itu justru baris yang memang **sengaja disembunyikan/ditunda** — bukan sekolah kerja.

Sesuai keputusan pemilik (2026-09-14): sekolah **SMPN sengaja ditunda** karena konsepnya berbeda dan template khususnya belum dibuat; jalur sinkron SMPN juga berbeda (langsung ke admin kabupaten & super admin, tidak lewat kecamatan). Karena itu baris SMPN/swasta memang dikecualikan dari scope kerja.

## 4. Hubungan dengan bagian 28

Bagian 28 ditutup untuk tabel baris `bku`/`bhp`. Temuan ini **jalur berbeda**, jadi tidak membatalkan penutupan bagian 28. Keduanya berakar sama: batas 1000 baris per permintaan tidak ditangani dengan paginasi.

## 5. Perbaikan yang disarankan

Pakai helper `requestAllRows()` yang sudah ada (dibuat pada bagian 28) untuk ketiga cabang `listSchoolsInScope()`; `limit: '2000'` diganti halaman 1000 + paginasi. Cakupannya satu fungsi dalam satu berkas, dan `lib/supabase.js` bukan zona beku.

Yang **tidak** perlu diubah: `lib/supabase.js:641` dan `:674` (kecamatan, 30 baris) serta `:684` (kabupaten, 1 baris) — semuanya jauh di bawah batas.

## 6. Risiko laten (yang tetap perlu dicatat)

Aman hari ini **bukan karena desain, tetapi karena kebetulan urutan**: pemotongan selalu mengenai ekor daftar master, dan hari ini ekornya tepat baris yang memang dikecualikan. Yang bisa mengubah itu:

1. Urutan master berubah (seed baru, pengurutan ulang, atau penyisipan baris) sehingga SD Negeri bergeser melewati posisi 1000.
2. SMPN mulai dipakai (template khusus selesai) sehingga barisnya masuk kembali ke scope kerja.
3. Penambahan sekolah membuat jumlah baris aktif melewati 1000.

Kalau salah satu terjadi, sekolah aktif bisa hilang diam-diam dari REKAP, pemilih sekolah, dan unduhan admin — kelas masalah yang sama dengan bagian 28, tetapi di jalur daftar sekolah.

## 7. Status

**TEMUAN DICATAT 2026-09-14 — belum perlu diperbaiki untuk sekarang** (dampak hari ini nol). Buka kembali bila salah satu pemicu di bagian 6 terjadi. Bukan temuan terbuka dari bagian 28.

---

# AUDIT ZONA BEKU — baseline basi & region "TERKUNCI" yang salah sasaran (2026-09-15)

> **Ini "bagian 30"** dari dokumen audit gabungan. Ordinal dipakai supaya rujukan dari dokumen lain bisa ditemukan: **28** = jalur simpan/unggah BKU, **29** = pemotongan 1000 baris daftar sekolah, **30** = bagian ini.

## 1. Ringkasan

Dua hal berbeda yang sempat tercampur dalam satu laporan:

1. **Baseline basi — SUDAH DIPERBAIKI 2026-09-15.** Sidik jari `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` di `docs/tests/tools/frozen-zone-baseline.json` diselaraskan. `frozen-zone.js --check` kembali melaporkan **ZONA BEKU UTUH**.
2. **Temuan baru — sudah diperbaiki sebagian 2026-09-15.** Dua region berlabel `TERKUNCI` di `public/app.js` ternyata **tidak lagi menunjuk kode sasarannya**, tetapi `--check` tetap melaporkan `OK` untuk keduanya. Keduanya kini sudah dikembalikan ke kode sasarannya atas izin pemilik dan **tanpa mengubah satu baris pun kode aplikasi** (bagian 6). Pengukuran lanjutan setelahnya menemukan **sembilan region lain** yang rentangnya juga sudah bergeser (bagian 4), beserta sebab strukturalnya: `--check` tidak pernah menguji rentang baris (bagian 7).

## 2. Yang dikerjakan: sidik jari template diselaraskan

| Item | Nilai |
|---|---|
| Berkas | `docs/tests/tools/frozen-zone-baseline.json` |
| Entri | `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` |
| sha256 sebelum | `267af2bc0f646bff1b79aab5ed0498fb3463947c3559cf96511a34708c63c5e8` |
| sha256 sesudah | `e33224afe592738c96731abf4a07ae88c9f74fcafe14c6007066b7a6563d1191` |

Sebab baseline basi: template itu diubah pemilik pada `f30a2c1` (2026-09-14, kapasitas PAJAK 1503 → 5646 baris), sedangkan baseline terakhir direkam `2026-09-12T18:25:42.596Z`. Saat diperiksa, berkas di disk **identik dengan HEAD** — jadi ini baseline basi, bukan perubahan liar.

Ruang lingkup perubahan dijaga sekecil mungkin: **hanya satu baris berubah**, dari 19 berkas + 12 region yang terekam. `createdAt` tidak disentuh, urutan entri tidak disentuh, dan akhir baris berkas tetap LF (28.476 byte sebelum dan sesudah). **Region tidak direkam ulang.**

## 3. Kenapa `--init` tidak dipakai

`--init` memetakan `FROZEN_REGIONS` di dalam tool dan menolak merekam bila sebuah region berlabel `mustInclude` tidak lagi memuat penanda wajibnya (`frozen-zone.js:113`). Saat ini **tiga** definisi region di tool sudah bergeser dari sasarannya:

| Region di tool | Penanda wajib | Baris penanda sebenarnya |
|---|---|---|
| `server.js` 2978-2988 | `app.post('/api/export-full'` | **3573** |
| `public/app.js` 2843-2856 | `bindTopDownload('#dl-excel'` | **2935** |
| `public/app.js` 2983-2993 | `$('#dl-full').addEventListener('click'` | **3059** |

Jadi `--init` akan **menolak** dengan `Region SALAH SASARAN` dan tidak menulis apa pun. Penolakan itu sendiri benar (gagal tertutup), tetapi artinya `--init` tidak bisa dipakai untuk menyegarkan baseline selama rentang region belum diperbaiki. Karena itu penyelarasan dilakukan langsung pada satu nilai sidik jari.

## 4. Temuan: region `TERKUNCI` yang tidak lagi menunjuk sasarannya

`--check` membaca `baseline.regions` (`frozen-zone.js:151`) — yaitu **rentang yang tersimpan di baseline**, bukan rentang di tool — lalu menguji **apakah teks snippet terekam masih muncul di suatu tempat di berkas** (`current.split(r.snippet).length - 1 >= 1`, `frozen-zone.js:153`). Ia **tidak** memeriksa rentang baris, **tidak** menghitung ulang sidik jari potongan, dan **tidak** memverifikasi penanda `mustInclude`. Penjaga karena itu hanya bisa menjawab "isi baris yang terekam masih sama", bukan "region ini masih menunjuk kode yang benar". Dua region lolos lewat celah itu:

| Region terekam | Label | Penanda wajib | Isi sebenarnya sekarang |
|---|---|---|---|
| `public/app.js` 2848-2861 | TERKUNCI — UNDUH card 1 & 2: bindTopDownload + pemasangannya | `bindTopDownload('#dl-excel'` (baris **2935**) | blok tahapan progres unduhan (`stagedSteps` / `stagedTimer`) — blok yang menurut komentar tool sendiri **sengaja tidak dibekukan** |
| `public/app.js` 2983-2993 | TERKUNCI — UNDUH card 3: penangan tombol dl-full | `$('#dl-full').addEventListener('click'` (baris **3059**) | pemuatan opsi export admin (`adminExportOptions`, `fillAdminExportSelect`) |

Keduanya masih melaporkan `OK` karena teks snippet-nya masih ada di suatu tempat di berkas (`--check` menguji keberadaan teks, bukan rentang) — kode yang seharusnya dijaga memang **bergeser keluar** dari jendela. Ini persis kegagalan yang sudah diperingatkan di komentar tool: *"region bisa menunjuk kode yang BUKAN tujuannya — dan penjaga akan mengunci kode yang salah tanpa ada yang sadar"*.

Temuan tambahan pada satu region lain:

- `server.js` 2972-3064 berlabel "export routes admin + /api/export-full", padahal blok itu **tidak memuat satu pun pendaftaran rute** (`app.get/post/put/delete`) dan tidak memuat teks `/api/export-full`. Blok itu mulai di tengah komentar soal respons RO (`server.js:2972`) dan berakhir di `function setRowCell` (`server.js:3064`). Isinya stabil (`OK`), tetapi labelnya sudah menyesatkan.

**KOREKSI 2026-09-15 — diukur ulang, mengoreksi klaim awal bagian ini.** Klaim awal bahwa *"sembilan region lain isinya tidak berubah"* **salah** dan dicabut. Hasil ukur yang benar:

- region `server.js` 3563-3583 (card 3) memang memuat `app.post('/api/export-full'` di baris 3573 — dan jendelanya juga mencakup rute `/api/admin/export-*` di 3568-3570;
- **sembilan** rentang terekam lainnya sudah **bergeser** dari kode sasarannya. Teks snippet-nya masih ada utuh di berkas (itulah sebabnya `--check` melaporkan `OK`), hanya pindah baris:

| idx | region terekam | snippet terekam kini mulai di baris | geser |
|---|---|---|---|
| 0 | `public/app.js` 564-616 | 617 | +53 |
| 1 | `public/app.js` 1859-1880 | 1938 | +79 |
| 2 | `public/app.js` 2259-2290 | 2334 | +75 |
| 3 | `public/app.js` 2304-2345 | 2379 | +75 |
| 4 | `public/app.js` 2393-2413 | 2468 | +75 |
| 5 | `server.js` 2249-2295 | 2254 | +5 |
| 6 | `server.js` 2972-3064 | 2977 | +5 |
| 7 | `server.js` 2618-2639 | 2623 | +5 |
| 8 | `server.js` 2663-2675 | 2668 | +5 |

Dua di antaranya berlabel `TERKUNCI` (idx 7 `/api/export-excel`, idx 8 `/api/export-pdf`): geserannya hanya 5 baris sehingga penandanya masih jatuh **di dalam** jendela terekam — keduanya masih benar-benar terjaga. Untuk idx 0-4 geserannya 53-79 baris, jadi jendelanya **sudah menunjuk blok yang salah** — dan sembilan region itu semuanya tanpa penanda `mustInclude`, sehingga tidak ada pengaman yang bisa menangkapnya.

**Kesembilan region itu sudah ditegakkan ulang pada sesi lanjutan 2026-09-15** (rincian di bagian 7 dan 8): `public/app.js` idx 0 → 617-669 (+53), idx 1 → 1938-1959 (+79), idx 2 → 2334-2365 (+75), idx 3 → 2379-2420 (+75), idx 4 → 2468-2488 (+75); `server.js` idx 5 → 2254-2300 (+5), idx 6 → 2977-3069 (+5), idx 7 → 2623-2644 (+5), idx 8 → 2668-2680 (+5). Lebar setiap jendela dipertahankan.

## 5. Kenapa ini penting

Tiga card tab UNDUH dikunci 2026-09-12 atas permintaan pemilik ("kalau bisa lu lock jalur itu agar tidak ada yang menyentuhnya lagi"). Kondisi **sebelum** perbaikan 2026-09-15:

- sisi **server** terjaga: `/api/export-excel` (2623), `/api/export-pdf` (2668), dan `/api/export-full` (3573) semuanya berada di dalam region terekam;
- sisi **klien tidak**: penyambungan tombol unduhan (`bindTopDownload`, 2924) dan penangan `#dl-full` (3059) berada **di luar** jendela beku, sehingga perubahan pada dua jalur itu tidak akan menyalakan penjaga meski labelnya menyatakan `TERKUNCI`.

Akar masalahnya bukan sekadar nomor baris yang basi, melainkan **jenis uji yang dipakai penjaga**: karena `--check` hanya mencari teks snippet di mana saja dalam berkas, sebuah region bisa melaporkan `OK` sambil menunjuk blok yang sama sekali lain — dan itu berlaku untuk **sembilan** region sekaligus (tabel di bagian 4), bukan dua.

## 6. Yang dikerjakan 2026-09-15 (atas izin pemilik, tanpa mengubah perilaku)

Hanya berkas penjaga yang disentuh — `docs/tests/tools/frozen-zone.js` dan `docs/tests/tools/frozen-zone-baseline.json`. **Tidak ada satu baris pun** `server.js` / `public/app.js` yang berubah, jadi hasil unduhan dan tampilan tidak tersentuh.

| Region | Sebelum (rekaman) | Sesudah | Alasan |
|---|---|---|---|
| `server.js` card 3 | 3563-3583 | **3563-3593** | diperluas sampai `});` penutup handler `/api/export-full` (3593). Jendela lama berhenti di 3583, sehingga kepala respons, `res.send(buf)`, dan blok `catch` tidak ikut terjaga. Rute `/api/admin/export-*` (3568-3570) tetap di dalam jendela — memang itu alasannya jendela dimulai di 3563. Label diperjelas menjadi menyebut rute `/api/admin/export-*`. |
| `public/app.js` card 1 & 2 | 2848-2861 | **2924-2937** | kembali mengapit `bindTopDownload` — definisi (2924) plus kedua pemasangannya (2935 & 2937) |
| `public/app.js` card 3 | 2983-2993 | **3059-3069** | kembali ke penangan `#dl-full` (3059) sampai penutupnya (3069) |

Definisi region di tool (`FROZEN_REGIONS`) diselaraskan ke rentang yang sama, sehingga `--init` tidak lagi menolak. `FROZEN_REGIONS` hanya dipakai oleh `init()` (tidak dipakai `--check`, `--school-guard`, maupun `--role-audit`), jadi perubahan definisi itu tidak memengaruhi perilaku penjaga yang berjalan.

**Verifikasi:** seluruh 12 region diuji ulang — rentang tool = rentang rekaman, isi potongan = sidik jari tersimpan, dan setiap penanda `mustInclude` benar-benar ada di dalam jendelanya. **12/12 lulus.** `--check` ZONA BEKU UTUH (exit 0).

**Catatan gerbang yang jujur — `--role-audit` tidak dapat dijalankan di lingkungan sesi ini.** `spawnSync('git', …)` yang dipakai `readGitHunks` (`frozen-zone.js:245`) gagal **`EPERM`**. Terukur 2026-09-15: `git diff -U10 -- server.js` lewat CLI → **exit 0, 0 baris** (git sendiri normal); lewat `spawnSync` → **`EPERM`, `status=null`, `stdout` kosong**. Karena itu penjaga melaporkan `AUDIT ROLE TIDAK DISIMPULKAN: 2 file tidak dapat dibaca` dan keluar dengan kode **1**. Hasil "`--role-audit` LULUS" yang sempat tercatat di sesi ini **tidak dapat dipertahankan dan dicabut**. Yang perlu dicatat: pekerjaan ini **tidak mengubah satu baris pun** `server.js` / `public/app.js`, jadi tidak ada hunk yang sebenarnya perlu diaudit — tetapi menurut aturan project gerbang itu tetap wajib lulus, sehingga hal ini dicatat sebagai **gerbang yang belum terpenuhi**, bukan sebagai lulus. Suite `scripts/test-*.js` juga **tidak dijalankan** pada perubahan ini (nol perubahan kode aplikasi).

## 7. Yang masih terbuka

1. ~~Sembilan region terekam masih bergeser~~ — **SELESAI 2026-09-15 (sesi lanjutan).** Kesembilan region ditegakkan ulang ke posisi snippet terekamnya dengan lebar jendela dipertahankan. Pengaman yang dipakai: sebuah region hanya ditegakkan bila teks snippet-nya muncul **tepat sekali** di berkas; kalau tidak, ia dilewati dan dilaporkan — bukan ditebak. Hasilnya **9/9 memenuhi syarat, tidak ada yang dilewati** (tabel hasil ada di bagian 4).
2. **Celah uji penjaga belum ditutup.** Selama `--check` masih berupa pencarian teks (`frozen-zone.js:153`), pergeseran baris akan terus lolos sebagai `OK`. Usulan: `--check` juga menghitung ulang sidik jari potongan pada rentang terekam dan memeriksa `mustInclude`. Ini **mengubah perilaku penjaga** — ia bisa mulai menolak perubahan yang sekarang lolos — jadi butuh keputusan pemilik lebih dulu. ✅ **Keputusannya SUDAH ADA (2026-09-16) → keputusan 69 / D8: penjaga diperketat — DISETUJUI.** Statusnya kini **pekerjaan yang belum dikerjakan** (Buku Keputusan **B.1 nomor 16**), **bukan** menunggu keputusan.
3. **Label `server.js` 2972-3064** (idx 6) masih menyebut "export routes admin + /api/export-full" padahal blok itu tidak memuat rute apa pun; perlu diberi nama sesuai isinya saat region itu diselaraskan.

## 8. Status

- **AUDIT KANONIK KWITANSI (2026-09-24):** implementasi KWITANSI **DONE 100% di localhost**, belum deploy produksi. Cakupan yang terbukti dari source/test dan hasil sesi: filter TRIWULAN I–IV dari kolom `TANGGAL` BKU, peringatan periode kosong + upload PDF BKU menuju tab BKU, alamat sekolah persisten, penghapusan tombol Simpan/Kembalikan otomatis dari UI, cetak F4/multi-cetak, pilihan mode 3D penuh/ringan dengan teks putih tetap terbaca, dan kontrol 3D berwarna. Bukti kontrak: 60 uji kwitansi, 34 uji routes, 17 uji terbilang, syntax check, dan `git diff --check`. **Batas audit:** belum ada bukti hash server atau uji terima produksi; status produksi tetap `NOT STARTED` sampai deployment dilakukan.
- Penyelarasan sidik jari template: **SELESAI 2026-09-15** — `--check` ZONA BEKU UTUH (exit 0).
- **Gerbang `--role-audit` tidak dapat dijalankan** di lingkungan sesi ini (`spawnSync git` → `EPERM`; git CLI sendiri normal). Setiap catatan 2026-09-15 yang menyebut "`--role-audit` LULUS" **dicabut**. Perlu ditelusuri: kalau lingkungan ini memang konsisten menolak sub-proses, klaim "`--role-audit` LULUS" dari sesi-sesi lain yang berjalan di lingkungan yang sama juga perlu diragukan.
- Tiga region (dua `TERKUNCI` di klien + satu di server) kembali ke kode sasarannya: **SELESAI 2026-09-15**, 12/12 region lulus uji, tanpa perubahan kode aplikasi.
- Sembilan region yang rentangnya bergeser: **SELESAI 2026-09-15** — ditegakkan ulang (9/9, tanpa yang dilewati), 12/12 region lulus uji ulang, `--check` ZONA BEKU UTUH, dan **nol perubahan kode aplikasi** (hanya `frozen-zone.js` + baseline).
- Celah uji `--check` (tidak memeriksa rentang): **✅ DIPUTUSKAN 2026-09-16 (keputusan 69 / D8 — penjaga diperketat)** — kini statusnya **pekerjaan belum dikerjakan** (Buku Keputusan **B.1 nomor 16**), bukan menunggu keputusan pemilik.
- Buka kembali temuan ini bila: template berubah lagi tanpa direkam ulang, salah satu jalur unduhan tab UNDUH disentuh, atau region idx 0-8 diselaraskan.

---

# AUDIT DEPLOY KWITANSI KE PRODUKSI (2026-09-24)

> Catatan kanal: audit baru ditambahkan **di sini**, bukan dibuat sebagai berkas baru (aturan kerja §6.4). Status resmi tetap mengikuti `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`.

## 1. Ringkasan

Kode KWITANSI **diunggah ke produksi** `bosp@103.55.37.172:/srv/bosp` dan **terbukti hidup**. Uji terima produksi **belum** dijalankan. Tidak ada berkas di luar daftar yang disentuh, dan **tidak ada berkas data kerja produksi yang ditimpa**.

## 2. Titik balik (rollback point)

- `/srv/bosp-rollback/pre-kwitansi-20260924.tar.gz` — 142.171 byte, dibuat **sebelum** penimpaan, berisi versi server dari `server.js`, `package.json`, `public/app.js`, `lib/midtrans.js`, dan `lib/lifetime-quota-contract.js`.

## 3. Set unggah — dari perbandingan hash, bukan tebakan

- Dibandingkan **383 berkas kode lokal** vs **128 berkas di server** (`server.js`, `lib/`, `public/`, `scripts/`, `package.json`).
- Hasil: **18 berkas baru + 9 berkas berubah = 27 berkas**.
- Berkas **baru:** `lib/kwitansi.js` · `lib/kwitansi-routes.js` · `lib/kwitansi-store.js` · `lib/terbilang.js` · `public/kwitansi-ui.js` · `public/data/kode-rekening.json` · `public/data/kode-kegiatan.json` · `scripts/test-kwitansi.js` · `scripts/test-kwitansi-routes.js` · `scripts/test-terbilang.js` · `scripts/test-midtrans-contract.js` · `scripts/test-session-persistence-contract.js` · `scripts/test-env-rewrite.js` · `scripts/migrasi-akun-sekolah.js` · `scripts/reset-sessions.js` · `scripts/deploy/pasang-pro.sh` · `scripts/deploy/pindah-produksi.sh` · `scripts/deploy/kembali-ke-sandbox.sh`.
- Berkas **berubah:** `server.js` · `public/app.js` · `lib/lifetime-quota-contract.js` · `lib/midtrans.js` · `package.json` · `scripts/e2e-test.js` · `scripts/migrate-passwords.js` · `scripts/test-lifetime-quota.js` · `scripts/test-lifetime-quota-excel-contract.js`.
- **Tidak perlu `npm ci`:** `package.json` hanya bertambah satu skrip uji (`test-midtrans-contract`); blok `dependencies` **tidak berubah** dan `package-lock.json` sudah identik.

## 4. Arah perbedaan dipastikan lebih dulu

Berkas server diunduh, lalu `git diff --no-index` lokal-vs-server:

- `lib/lifetime-quota-contract.js` — server masih `FREE_UPLOAD_LIMIT = 1` dan memuat komentar batas unduh lama; repo sudah `FREE_UPLOAD_LIMIT = 3` (perubahan atas perintah pemilik 2026-09-20). ⇒ **repo lebih baru.**
- `package.json` — repo memuat skrip `test-midtrans-contract` yang belum ada di server. ⇒ **repo lebih baru.**
- `public/app.js` — `0 insertions / 55 deletions` ⇒ berkas server **subset** dari repo; **repo lebih baru.**
- `server.js` — repo menambah impor `kwitansi-routes`, blok `kwitansiRoutes.pasang(...)`, dan dukungan `alamat` di `/api/school/profile`. ⇒ **repo lebih baru.**

**Kesimpulan yang dipakai:** unggahan ini **menaikkan** produksi, bukan menurunkannya.

## 5. Bahaya yang dihindari (dan kenapa metodenya bukan `tar` seluruh proyek)

1. **Langkah 4a runbook mengakui lubangnya sendiri** (4a-bis poin 5): perintah `tar` di 4a **tidak mengecualikan `Akun Admin.xlsx`** yang memuat kredensial admin. Dokumen sendiri menyuruh memakai **daftar-masuk eksplisit**.
2. **`template/current.xlsx` adalah buku kerja produksi** (akun sekolah, alamat, nama kepala/bendahara). `tar` seluruh proyek akan **menimpanya**. Karena itu deploy ini memakai daftar-masuk dari 27 berkas — tidak menyentuh `template/`, `data/`, `sample/`, `supabase/`, `.env`, maupun berkas root lain.
3. **Isi tarball diperiksa sebelum kirim:** 27 entri, **tanpa** `.env`, `Akun Admin.xlsx`, `_private/`, `node_modules/`, `template/`, `data/`.

## 6. Bukti unggah

- Tarball: **27 berkas, 223.260 byte.**
- `sha256sum` 27 berkas di server vs `Get-FileHash` 27 berkas lokal → **SEMUA HASH COCOK (27/27)**.
- Pemilik berkas setelah ekstraksi: **`bosp:bosp`**.

## 7. Bukti hidup (dari luar VM)

| Uji | Hasil |
|---|---|
| `systemctl is-active bosp` | `active` |
| `GET /healthz` (dalam VM) | `{"ok":true,...,"uptime_s":7}` — proses baru |
| Muat sesi setelah restart | `[session-store] 2 sesi dimuat dari /srv/bosp/data/sessions.json` ⇒ **tidak ada pengguna ter-logout** |
| `https://kertas-kerja.my.id/kwitansi-ui.js` | **HTTP 200**, **89.607 byte** (sama persis dengan lokal) |
| `https://kertas-kerja.my.id/data/kode-rekening.json` | **HTTP 200**, 29.336 byte |
| `GET /api/kwitansi` (tanpa sesi) | `{"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}` ⇒ rute **terdaftar & dijaga**, bukan 404 |
| `GET /api/kwitansi/acuan` (tanpa sesi) | idem |

## 8. Catatan proses — satu kesalahan yang harus diingat

**Restart pertama tidak terjadi, dan hampir lolos sebagai "selesai".** Perintah yang memuat karakter **`%`** (mis. `-w '%{http_code}'`, `stat -c '%s'`) **jatuh ke shell lain**: keluaran hilang total dengan exit code 1, sehingga rangkaian perintah berhenti **sebelum** `systemctl restart`. Keadaannya baru terbaca dari dua angka: `uptime_s` **175081** (≈48,6 jam) dan log terakhir **2026-09-22 18:50** — jadi proses masih memakai kode lama padahal berkas sudah tergantikan. **Aturan yang diambil: perintah server tidak boleh memuat `%`; pakai `curl -sI | head -1` atau `wc -c`.**

## 9. Yang belum & batas audit ini

- **Uji terima produksi BELUM dijalankan** (tab PERSEDIAAN, filter empat triwulan, pesan periode kosong + upload BKU, alamat persisten, tampilan 3D, cetak satu lembar, multi-cetak F4, mode ringan & teks putih) — butuh sesi **akun sekolah PRO** di peramban pemilik.
- Audit ini **tidak** memverifikasi perilaku fitur; ia hanya membuktikan **berkas, hash, layanan, dan keterjangkauan rute**.
- Perbandingan hash **tidak mencakup** `template/`, `data/`, `sample/`, `supabase/`, dan berkas root — folder-folder itu memang **di luar** cakupan deploy ini dan tidak disentuh.

## 10. Status

- **Deploy ke produksi: ✅ SELESAI 2026-09-24.**
- **Uji terima produksi: ⏳ PENDING** — satu-satunya sisa; status resmi di **Buku Keputusan B.8**, scope di **V.12**.

## 11. Addendum — hasil uji terima produksi (2026-09-24)

Dijalankan langsung di `https://kertas-kerja.my.id` memakai **sesi akun sekolah PRO** milik pemilik (SD NEGERI SIDAMEKAR), **read-only**: tidak ada berkas yang diunggah, tidak ada data yang disimpan, tidak ada tombol pembayaran yang diklik, dan tidak ada cetak nyata. Semua angka diambil dari **DOM** (`getComputedStyle` / `getBoundingClientRect`), bukan dari tangkapan layar. Pemilik menyatakan *"sudah aman sih bro"* sebelum pengukuran ini; pengukuran dilakukan untuk memberi **bukti berangka**, bukan untuk menggantikan pendapat pemilik.

| Butir uji | Hasil terukur |
|---|---|
| Tab PERSEDIAAN | `#panel-persediaan.panel.active` · `document.body[data-module]="persediaan"` · **tidak ada panel lain** ber-`active` |
| Galat console | **0** (`errors = []`, tidak ada pesan console) |
| Permintaan gagal | **1** → `GET /api/settings` **403**. **Bukan cacat:** `server.js:3891` mengunci rute itu dengan `requireSuperAdmin`, jadi akun sekolah memang tidak boleh membacanya |
| Filter periode | `#kp-triwulan` = `TRIWULAN I` `II` `III` `IV` (urutan benar) |
| TRIWULAN I | isi muncul — **31 kwitansi** |
| TRIWULAN II | isi muncul — **149 kwitansi** |
| TRIWULAN III & IV | **peringatan periode kosong** — *"Belum ada data BKU untuk TRIWULAN III. Unggah PDF BKU yang memuat periode tersebut terlebih dahulu."* + tombol **"Upload File PDF BKU"** (`#kp-upload-bku`) |
| Alamat persisten | `Jl. Zaenal Mukti, Kp. Sidamukti Desa Wanakerta Kec. Purwadadi - Subang 41261` — **kartu = input** pada TRIWULAN I, II, dan kembali ke I |
| Lembar kwitansi | lebar **258,2 mm** (CSS `.kw-sheet`; 975,86 px @3,7795 px/mm) |
| Guliran mendatar | **tidak ada** (`scrollWidth` 1920 = `innerWidth` 1920) |
| Pemisah halaman | `@media print` memuat `break-after: page` / `page-break-after: always`, dan `.kw-sheet:last-child { break-after: auto }` |
| **Mode ringan** | `body.cetak-ringan` aktif → `.kw-judul-isi` `color rgb(255,255,255)` + **`backgroundColor rgb(11,62,155)`** · `.kw-nominal-label` `color rgb(255,255,255)` + **`backgroundColor rgb(10,58,155)`** ⇒ **teks putih tetap beralas warna, TIDAK transparan** |
| Mode 3D penuh (pembanding) | kedua teks sama-sama `color rgb(255,255,255)` dengan `backgroundColor rgba(0,0,0,0)` — alasnya datang dari gradien induk |

### Batas metode (dinyatakan terbuka)

1. **Mode ringan tidak bisa dibaca tanpa memicu alur cetak.** Kelas `cetak-ringan` hanya dipasang sesaat sebelum `window.print()` lalu dicabut oleh `setTimeout(bersih, 2000)`. Pada percobaan pertama, `Runtime.evaluate` **timeout total** karena renderer terblokir **dialog print sistem** (Escape dikirim tiga kali tetap timeout; tab dimuat ulang untuk pulih). Pengukuran akhir memakai **`window.print` di-stub (no-op)** sehingga snapshot bisa diambil tepat saat `cetak-ringan` terpasang. **Stub tidak mengubah logika kelas maupun CSS** — yang diukur tetap aturan CSS asli dari `kwitansi-ui.js`, tetapi harus dicatat bahwa **dialog cetak aslinya tidak pernah dibuka**.
2. **Mode 3D penuh / ringan TIDAK punya pengalih di layar** — keempat pilihan hanya ada di modal "Pilih desain kwitansi" yang `display:none` sampai tombol cetak diklik. Jadi *"tampilan 3D"* pada tab PERSEDIAAN tidak dapat "dipilih" langsung; itu memang rancangannya.
3. **Warna lima kontrol tidak terbaca lewat `backgroundColor`** — kelimanya `rgba(0,0,0,0)` karena warnanya berasal dari `background-image` gradien. Jadi "kontrol 3D berwarna" **tidak dibuktikan** oleh pengukuran ini; bila gradien gagal dimuat, tidak ada warna cadangan.

### Dua temuan kosmetik

1. **Tombol "Kartu 1 · ringan" macet berlabel *"Menyiapkan mode ringan..."*** setelah cetak ringan **berhasil** (`disabled = true`). Labelnya pulih hanya saat modal dibuka ulang. Sebabnya di kode: `kwitansi-ui.js:1140` memasang label+`disabled`, sedangkan `bersih()` di `:1163` hanya mencabut kelas body dan **tidak memulihkan tombol**. Dampak: **kosmetik saja** — hasil cetak dan data tidak terpengaruh.
2. **Alamat kartu pernah tampil terpotong** (`Kp. Sidamukti`) di tab yang sudah lama terbuka, padahal input `#kp-alamat` sudah berisi alamat lengkap. **Tidak terulang** setelah muat ulang, dan **tidak terulang** pada ketiga langkah pengukuran ulang. **Belum terbukti cacat** — belum ada langkah reproduksi; jangan dicatat sebagai bug sebelum bisa direproduksi.

### Status setelah addendum

- **Deploy ke produksi: ✅ SELESAI.**
- **Uji terima produksi: ✅ SELESAI — diterima pemilik.** Fitur KWITANSI boleh disebut **DONE 100%**.
- Sisa: **dua temuan kosmetik** di atas — **bukan penghalang**, menunggu keputusan pemilik (perbaiki atau biarkan).

## 12. Addendum — cacat deploy: DATA ACUAN kwitansi tidak ikut terpasang (2026-09-24)

### 12.1 Gejala yang dilaporkan pemilik

Pemilik menempelkan tangkapan layar **dua kwitansi berdampingan** dan melaporkan: *"ini yang patal bro. ko masih banyak kode yang error pas naik ke server. tadi saat gua cek kembali banyak yang berbeda dengan localhost."* Bedanya terlihat pada kolom **"Untuk Pembayaran"**: satu sisi menampilkan uraian panjang resmi (`Belanja Alat/Bahan … Keg. Pelaksanaan Pendaftaran Peserta Didik Baru (PPDB)`), sisi lain menampilkan teks pendek (`Brosur Kecil- Keg.`).

### 12.2 Yang dibuktikan lebih dulu: KODE tidak berbeda

| Berkas | Hash lokal | Hash yang dilayani produksi |
|---|---|---|
| `public/app.js` | `2020f04989b5cfa7a6f35bfffd37af707ebcdc55cf6cedb3e5e742bdcb4b5f4b` | **sama** |
| `public/style.css` | `70f8464b3d10e1a016c6e949ca11dec6057b3425334cfc16a41a55805c8ac57c` | **sama** |
| `public/index.html` | `42d8d9772c9fb23666928ce92f83c1b9b1eb86b12f7bd60ec78e9fddc7e5adc5` | **sama** |
| `public/kwitansi-ui.js` | `8f312d201e0dfaad305de984209aee980c180e48092427262e03327374fa959b` | **sama** |

Header `public/app.js` = **`Cache-Control: no-cache, no-store, must-revalidate`** ⇒ **cache peramban juga bukan penyebabnya**. Jadi tuduhan "kode error di server" **tidak terbukti** — dan itu penting supaya perbaikan diarahkan ke tempat yang benar.

### 12.3 Akar masalah (terbukti dari log produksi)

`lib/kwitansi.js:40-42` membaca daftar acuan dari **folder sisi server**:

```
const REFERENSI_DIR = process.env.BOSP_REFERENSI_DIR
  ? path.resolve(process.env.BOSP_REFERENSI_DIR)
  : path.join(__dirname, '..', 'data', 'referensi');
```

`/srv/bosp/data` berisi **hanya** `kwitansi/` dan `sessions.json` — **tidak ada `referensi/`**. `bacaDaftar()` (`lib/kwitansi.js:47-56`) **menelan galat** dan mengembalikan `[]`, dengan peringatan ke log. Log produksi:

```
Sep 24 19:36:32 node[33183]: [kwitansi] daftar acuan tidak terbaca
  (/srv/bosp/data/referensi/kode-rekening.json) — uraian kode akan kosong:
  ENOENT: no such file or directory, open '/srv/bosp/data/referensi/kode-rekening.json'
Sep 24 19:36:32 node[33183]: [kwitansi] daftar acuan tidak terbaca
  (/srv/bosp/data/referensi/kode-kegiatan.json) — uraian kode akan kosong: ENOENT …
```

Akibatnya `uraianRekening()` dan `uraianKegiatan()` mengembalikan teks **kosong**, dan penyusun kwitansi jatuh ke cadangan (`lib/kwitansi.js:262-266`):

```
untukPembayaran = bersihkanTeks(pilihan.untukPembayaran, 300)
  || (modeSah === MODE.BARIS
    ? barisSumber.map(baris => baris.uraian).find(Boolean)
    : uraianRekening(kodeRekening) || barisSumber.map(baris => baris.uraian).find(Boolean))
  || '';
```

⇒ di mode **Per Kode Rekening**, produksi menampilkan **uraian MENTAH baris BKU**, sedangkan laptop pemilik menampilkan **uraian RESMI kode rekening**. Kolom yang kena **dua**: **"Untuk Pembayaran"** dan **keterangan kegiatan** (`keteranganKegiatan` juga memakai `uraianKegiatan`, lihat `:284-290`).

### 12.4 Mengapa ini lolos dari deploy 2026-09-24

Deploy memakai **daftar-masuk eksplisit** yang disusun dari perbandingan hash `server.js`, `lib/`, `public/`, `scripts/`, `package.json`. Folder **`data/` sengaja tidak dibandingkan** (memang tidak boleh ditimpa: berisi `sessions.json`, logo sekolah, dan simpanan kwitansi). Konsekuensinya **isi `data/` yang memang WAJIB ada tidak ikut terdeteksi** — bukan hanya isi yang harus dilindungi. **Itu kelalaian pada metode deploy, bukan pada kode.**

### 12.5 Perbaikan & bukti sesudah

| Langkah | Bukti |
|---|---|
| Isi `/srv/bosp/data` sebelum | hanya `kwitansi/` + `sessions.json` |
| Berkas diunggah | `kode-rekening.json` **29.336 B** hash `3e5d9ce9616c2c692f2fe7a46105960d11a1a161b4ac756c4b5e4a00490df47d` · `kode-kegiatan.json` **17.901 B** hash `d5399d22e607a4fe5d4c6f6b03a21b2e0f745a273e16c16239e9ae44edf1dee9` — **keduanya identik** dengan versi lokal |
| Restart | wajib: daftar di-cache di memori (`_rekening`/`_kegiatan`) dan `[]` bersifat *truthy*, sehingga **tidak** akan mencoba memuat ulang dalam proses yang sama. Setelah restart: `uptime_s` **6**, `1 sesi dimuat`, `active` |
| Lookup diuji langsung di server | `uraianRekening('5.1.02.02.01.0061')` → **`"Belanja Tagihan Listrik"`** · `uraianKegiatan('06.07.01.')` → **`"Pembayaran daya listrik"`** (sebelumnya `""`) |
| API | `GET /api/kwitansi/acuan` → **`{"ok":true,"rekening":279,"kegiatan":169}`** |
| Tampilan | kwitansi **BNU30** TRIWULAN I: produksi vs lokalhost identik pada **21 sel** kartu, termasuk "Untuk Pembayaran" **`Belanja Alat/Bahan untuk Kegiatan Kantor-Benda Pos`** dan keterangan kegiatan **`Keg. Bea materai, administrasi bank`** — sedangkan uraian MENTAH baris BKU untuk nomor itu adalah `Materai-Materai 10.000` |

### 12.6 Penyisiran: adakah folder server lain yang juga kurang?

Seluruh jalur sisi server yang dibaca kode disisir (`path.join(__dirname…)` / `path.resolve(…)` di `server.js` + `lib/*.js`):

| Jalur | Status di `/srv/bosp` | Dampak |
|---|---|---|
| `data/referensi/` | **kurang → sudah dipasang** | **cacat aktif** (dua kolom kwitansi) |
| `data/` (sessions, kwitansi, logo) | ada | — |
| `template/` (10 berkas xlsx + `registry.json` + `versions/`) | ada | — |
| `public/` · `sample/ref` | ada | — |
| `Contoh File Pdf/` | **tidak ada — DISENGAJA** | fitur *Review PDF* hanya kehilangan berkas contoh; kegagalannya ditangani (`catch (_) { continue; }`), aplikasi tetap jalan (tercatat di runbook 4a-bis poin 3) |
| `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` | **tidak ada — belum berdampak** | `lib/admin-exporter.js:7` menunjuknya, **tetapi `exportAdminWorkbook` hanya di-*import* (`server.js:23`) dan TIDAK pernah dipanggil** — jadi jalur ini belum hidup. Menurut blueprint **§2.5** berkas itu memang hanya acuan struktur. **Jangan dicatat sebagai cacat aktif**; berkas ini harus ikut bila jalur ekspor admin nanti dinyalakan. |

### 12.7 Aturan yang ditambahkan supaya tidak terulang

1. **Deploy wajib menyertakan `data/referensi/`** (`kode-rekening.json`, `kode-kegiatan.json`). Ini dicatat juga di runbook `docs/PEMASANGAN-VPS-IDCLOUDHOST.md` Langkah 4a-bis.
2. **Uji terima wajib membandingkan ISI, bukan hanya keberadaan elemen.** Uji terima 2026-09-24 (bagian 11) menyatakan LULUS karena elemen dan angkanya benar, tetapi **tidak memeriksa isi** kolom "Untuk Pembayaran"/keterangan kegiatan — di situlah cacatnya bersembunyi. Uji tanpa pembanding isi **tidak cukup**.
3. **`data/` bukan hanya "jangan ditimpa", tetapi juga "periksa apa yang wajib ada".** Daftar-masuk eksplisit harus memuat daftar **berkas data** yang dibutuhkan, bukan hanya berkas kode.

### 12.8 Di mana sumber yang SAH untuk berkas acuan itu?

Temuan penting yang mengubah aturan pemasangan: **`data/` di-`.gitignore` (`.gitignore:13` → `/data/`)**, sehingga `data/referensi/` **tidak akan pernah ada pada clone bersih**. Sementara itu **`public/data/kode-rekening.json` dan `public/data/kode-kegiatan.json` DILACAK GIT** (`git ls-files public/data/` mengembalikan keduanya) dan **byte-identik** dengan versi di `data/referensi/`:

| Berkas | Hash |
|---|---|
| `data/referensi/kode-rekening.json` = `public/data/kode-rekening.json` | `3e5d9ce9616c2c692f2fe7a46105960d11a1a161b4ac756c4b5e4a00490df47d` |
| `data/referensi/kode-kegiatan.json` = `public/data/kode-kegiatan.json` | `d5399d22e607a4fe5d4c6f6b03a21b2e0f745a273e16c16239e9ae44edf1dee9` |

Kesimpulan yang dipakai: **sumber sah = `public/data/`** (ikut git, ikut setiap deploy kode), dan **`data/referensi/` adalah salinan yang dibaca aplikasi**. Karena itu jalur pemasangan yang benar adalah **menyalin dari `public/data/`**, bukan menyimpan satu-satunya salinan di folder yang di-abaikan git.

**Dua pilihan perbaikan jangka panjang — MENUNGGU KEPUTUSAN PEMILIK (belum dikerjakan):**

1. **Salin saat memasang** (jalan yang dipakai sekarang): tiap deploy jalankan penyalinan `public/data/kode-{rekening,kegiatan}.json` → `data/referensi/`. Sederhana, tanpa mengubah konfigurasi produksi.
2. **Arahkan lewat `.env`** (lebih rapi): setel **`BOSP_REFERENSI_DIR=/srv/bosp/public/data`** di `/srv/bosp/.env`. Kode sudah mendukungnya (`lib/kwitansi.js:40-42`), sehingga berkas acuan **selalu** ikut bersama deploy kode dan tidak ada lagi salinan kembar yang bisa berbeda. **Konsekuensi:** menyentuh `.env` produksi (berkas ber-izin `600` milik `bosp`) ⇒ butuh izin pemilik dan **wajib restart** sesudahnya.

## 13. Addendum — pencabutan temuan yang salah, pengerasan acuan, warna teks TRIWULAN, dan cek zona beku (2026-09-24)

### 13.1 PENCABUTAN — temuan "tombol Kartu 1 · ringan macet" adalah SALAH

Pemilik mempertanyakan sumber temuan ini: *"Tombol 'Kartu 1 · ringan' yang macet berlabel. lu lihat dari mana macetnya gua sudah coba berulang kali tidak menemukan itu bro."*

**Pemilik benar, dan temuan itu dicabut.** Bukti dari kode — `public/kwitansi-ui.js:1101-1110`:

```js
function bukaPilihanCetak() {
  const modal = document.getElementById('kw-pilih-cetak');
  if (!modal) return;
  // Setiap buka modal mulai dari state bersih; batch sebelumnya tidak boleh
  // meninggalkan tombol Kartu 1/Kartu 2 dalam status "Menyiapkan...".
  modal.querySelectorAll('[data-semua]').forEach(btn => {
    btn.disabled = false;
    const kartu = btn.dataset.semua === '1' ? 'Kartu 1' : 'Kartu 2';
    btn.textContent = `${kartu} · ${btn.dataset.mode === 'ringan' ? 'ringan' : '3D penuh'}`;
  });
```

Tombol-tombol itu **selalu** dikembalikan ke keadaan normal **setiap kali modal dibuka** — dan itu memang disengaja, tertulis di komentarnya. Satu-satunya tempat tombol itu bisa terlihat adalah **di dalam modal**. Jadi keadaan `disabled` + label *"Menyiapkan mode ringan..."* yang dilaporkan agen peramban hanya ada **selagi modal tertutup**, yaitu keadaan yang **tidak dapat dilihat pengguna** — karena itu pemilik tidak pernah bisa menemukannya.

**Akar kesalahannya ada pada gua, bukan pada pengukuran agen:** `catch` di `:1166-1172` memang memulihkan label, dan jalur sukses memang tidak — tetapi itu **tidak relevan**, karena pemulihan sesungguhnya terjadi di `bukaPilihanCetak()` sebelum tombol terlihat lagi. Gua membaca potongan kode yang benar lalu **melewatkan fungsi yang membatalkannya**, dan menaikkan hasil ukur DOM menjadi "cacat kosmetik yang terlihat" tanpa menguji apakah keadaannya bisa terlihat.

**Aturan yang ditambahkan:** **hasil ukur DOM ≠ pengalaman pengguna.** Sebelum menyebut sesuatu cacat, wajib dipastikan dulu keadaan itu **bisa dijangkau pengguna** (di layar, atau lewat langkah yang jelas). Keadaan antar-langkah yang tersembunyi bukan cacat.

### 13.2 Pengerasan berkas acuan — jalur cadangan `public/data/`

Supaya cacat bagian 12 tidak bisa terulang pada pemasangan/clone berikutnya, `lib/kwitansi.js` sekarang mencoba **dua** lokasi berurutan: `REFERENSI_DIR` (utama, bisa ditimpa lewat `BOSP_REFERENSI_DIR`) lalu **`REFERENSI_CADANGAN = path.join(__dirname, '..', 'public', 'data')`** yang **DILACAK GIT**, sehingga acuan selalu ikut bersama pemasangan kode. Kalau yang dipakai cadangan, satu peringatan ditulis ke log supaya penyimpangan tetap terlihat (tidak diam-diam).

| Uji | Hasil |
|---|---|
| `node --check lib/kwitansi.js` + `public/kwitansi-ui.js` | lulus |
| Uji kontrak jalur normal | **60 uji kwitansi · 34 uji rute · 17 uji terbilang — semua LULUS, 0 GAGAL** |
| Uji jalur cadangan (`BOSP_REFERENSI_DIR` diarahkan ke folder tidak ada) | `uraianRekening('5.1.02.02.01.0061')` → **`"Belanja Tagihan Listrik"`** · `uraianKegiatan('06.07.01.')` → **`"Pembayaran daya listrik"`** · jumlah **279 / 169** · peringatan cadangan **muncul** |

**Peringatan nomor baris (penting supaya tidak menyesatkan):** penyisipan blok cadangan **menggeser** nomor baris di `lib/kwitansi.js`. Referensi lama di dokumen ini dan di tempat lain menyebut `bacaDaftar()` di `:47-56` dan rantai cadangan di `:262-266`; **setelah pengerasan ini** letaknya menjadi:

| Bagian | Sebelum | Sesudah |
|---|---|---|
| `const REFERENSI_DIR` | `:40-42` | `:40-42` (**tetap**) |
| `const REFERENSI_CADANGAN` | — | `:49` |
| `function bacaDaftar` | `:47-56` | **`:54-71`** (peringatan cadangan `:61`, peringatan gagal total `:68`) |
| rantai `untukPembayaran = …` | `:262-266` | **`:276-279`** |

### 13.3 Scope tambahan pemilik — teks TRIWULAN I–IV dibuat gelap

Permintaan: *"scope tambahan gua mau teks TRIWULAN I-IV jangan warna putih agar kelihatan saat memilih."* Sebabnya bukan kekurangan gradien kita, melainkan: **daftar `<option>` yang terbuka digambar oleh sistem**, sehingga teks putih (`color:#fff` pada `select`) jatuh di atas **latar putih** dan tidak terbaca.

Perbaikan — **satu aturan** ditambahkan di `public/kwitansi-ui.js`:

```
.kp-periode select option{color:#2b1a4d;background:#fff}
```

Yang **tidak** diubah: tampilan select saat **tertutup** tetap putih di atas gradien seperti desain yang sudah disetujui. Hanya `<option>` yang digelapkan, karena hanya bagian itu yang digambar sistem.

| Bukti | Hasil |
|---|---|
| `node --check` | lulus |
| Uji kontrak | **60 + 34 + 17 LULUS, 0 GAGAL** |
| Hash berkas | lokal = server = **`5c536143aaa611d6cc0a43ec7b4ab7d7742d019aa997c54ac29a3207ccd305bf`** |
| Dilayani internet | `curl -s https://kertas-kerja.my.id/kwitansi-ui.js` → grep `select option` = **1**, cuplikan `.kp-periode select option{color:#2b1a4d;background:#fff}` **cocok** |
| Titik balik | `/srv/bosp-rollback/pre-twi-20260924.tar.gz` |
| Restart | `systemctl is-active bosp` → `active`, `/healthz` → `uptime_s: 6` |

### 13.4 Cek zona beku — hasil dan artinya

`node docs/tests/tools/frozen-zone.js --check` **GAGAL (exit 1)** dengan **1 item**: `GAGAL file template/current.xlsx`.

**Yang penting: itu bukan pelanggaran, dan bukan akibat deploy ini maupun kerja hari ini.**

- **Seluruh 12 region zona beku OK**, termasuk ketiga region TERKUNCI jalur unduhan (`server.js:2744-2765`, `:2789-2801`, `:3697-3727`) dan region `public/app.js` (`:2546-2577`, `:2591-2632`, `:2680-2700`, `:3147-3160`, `:3282-3292`). **Jalur unduhan utuh.**
- **Seluruh berkas zona beku lain OK** (`lib/engine.js`, `lib/xlsx-ops.js`, `lib/exporter.js`, `lib/admin-exporter.js`, `lib/parser.js`, `lib/sync-period-gate.js`, `lib/transaction-dataset-contract.js`, `lib/regional-upload-contract.js`, `lib/lifetime-quota-contract.js`, `public/index.html`, `public/style.css`, `public/public/account-settings.css`, `public/periode-resolver.js`, dan semua template xlsx).
- Yang gagal **hanya** `template/current.xlsx` — dan berkas itu **memang berubah terus menurut desainnya**: keputusan **42** dan **72** mencatat bahwa aplikasi **menulis** berkas itu berulang kali (≥7 titik tulis), dan berkas itu di-`.gitignore` (`.gitignore:14`). Jadi pemeriksaan "harus identik" atas berkas itu **pasti gagal setelah pemakaian normal** — ia membandingkan berkas hidup dengan sidik jari lama.
- Deploy hari ini **tidak menyentuh `template/` sama sekali**: daftar-masuk 27 berkas (dan 2 berkas susulan) tidak memuat satu pun berkas `template/`.

**Yang perlu diputuskan pemilik (belum dikerjakan):** karena pemeriksaan zona beku kini **selalu** merah oleh `template/current.xlsx`, gate "harus ZONA BEKU UTUH sebelum menyentuh `server.js`/`public/app.js`" **tidak akan pernah bisa lulus** — dan gate yang selalu merah akan diabaikan orang. Usulan: `template/current.xlsx` dikeluarkan dari daftar "harus identik" (atau dibandingkan dengan pembanding yang bergerak), sementara region unduhan tetap diperiksa ketat. **Gua tidak mengubahnya tanpa izin** karena ini menyangkut alat penjaga, bukan kode aplikasi.

## 14. Addendum — alat penjaga zona beku: `template/current.xlsx` dipindah ke pemeriksaan STRUKTUR (2026-09-24)

### 14.1 Keputusan pemilik dan pagarnya

Pemilik memilih **usulan A** dari bagian 13.4 dengan satu pagar yang mengikat:

> *"ok gua ikuti usulan lu bro. tapi dengan catatan jangan sampai merubah hasil mapping/render dan hasil unduhan yang sekarang. gua dulu cape membetulkan jalur itu kerana kesentuh mulu saat bangun ini aplikasi, sebelum ada zona beku di buat."*

Karena itu seluruh perubahan dibatasi pada **satu berkas alat**: `docs/tests/tools/frozen-zone.js`. **Tidak ada berkas aplikasi yang disentuh.**

### 14.2 Yang diubah — dan yang DIPASTIKAN tidak berubah

| | |
|---|---|
| **Diubah** | `docs/tests/tools/frozen-zone.js`: `template/current.xlsx` dikeluarkan dari `FROZEN_FILES` (diganti komentar penanda), ditambah `STRUCTURAL_FILES` + pembaca ZIP ringan (`bacaEntriZip`, `bacaIsiEntri`, `bacaNamaSheet`) + `checkStructural()`; `check()` melewati entri baseline untuk berkas struktural lalu memeriksanya secara struktur |
| **TIDAK diubah** | **`FROZEN_REGIONS` tidak disentuh satu baris pun** — 12 region, termasuk 3 region TERKUNCI jalur unduhan (`server.js:2744-2765`, `:2789-2801`, `:3697-3727`) dan region `public/app.js:3147-3160`, `:3282-3292`, tetap diperiksa byte-identik. Seluruh 18 berkas beku lain (13 kode/CSS + 4 template statis) juga tetap di-hash |
| **TIDAK di-`--init` ulang** | Baseline **tidak direkam ulang**. `check()` cukup melewati entri byte milik berkas struktural, sehingga patokan berkas lain (dan seluruh region) tetap yang lama — tidak ada patokan baru yang bisa "mengesahkan" keadaan yang salah |
| **Bukti tidak menyentuh aplikasi** | `git status --short` hanya memuat ` M docs/tests/tools/frozen-zone.js`. `server.js`, `public/app.js`, `public/style.css`, `public/index.html`, dan semua `template/*.xlsx` **tidak muncul** = byte-nya tidak berubah. Tambahan: alat ini **tidak dirujuk kode aplikasi sama sekali** (0 rujukan di `server.js`/`lib/`/`public/`) dan **satu-satunya berkas yang ia tulis adalah baseline-nya sendiri** |

**Bukti mekanis atas pagar pemilik:** ke-18 berkas beku dan ke-12 region yang **berisi seluruh logika mapping, render tabel, dan jalur unduhan** diverifikasi **byte-identik**. Karena byte-nya identik, hasil mapping/render/unduhan **tidak mungkin berubah**.

### 14.3 Bukti hasil

| Perintah | Hasil |
|---|---|
| `--check` | **ZONA BEKU UTUH** — 18 berkas OK · **12 region OK** · struktur `template/current.xlsx` **OK** · **exit 0** |
| `--role-audit` | **AUDIT ROLE LULUS** — `server.js` & `public/app.js` "tidak ada perubahan" · exit 0 |
| `--school-guard` | **PENJAGA ROLE LULUS** — 0 hunk · exit 0 |
| Uji positif | `bacaNamaSheet('template/current.xlsx')` → **11 sheet terbaca** |
| Uji negatif 1 | berkas bukan xlsx → **DITOLAK**: *"bukan berkas ZIP/xlsx (magic bytes salah — mungkin tertimpa berkas lain)"* |
| Uji negatif 2 | xlsx terpotong (5.000 byte pertama) → **DITOLAK**: *"EOCD tidak ditemukan — berkas terpotong / tidak utuh"* |

Uji positif/negatif dijalankan terhadap **fungsi dari berkas yang benar-benar dikirim** (dimuat lewat `eval` sumber aslinya), bukan salinan kode. Berkas uji dibuat di `tmp/` dan **workbook asli hanya DIBACA**, tidak pernah ditulis.

### 14.4 Batas jujur

Nama sheet workbook hidup **sama** dengan template kosongnya (11 sheet: `DAFTAR SEKOLAH · KODE REKENING · BKU · PAJAK · Rekap_Semester I · RO · REKAP BELANJA · BA REKON · LAM BA REKON · SPTJM · BHP`). Jadi pemeriksaan struktur mampu menangkap **berkas hilang / terpotong / tertimpa berkas bukan-xlsx**, tetapi **TIDAK mampu** membedakan workbook hidup dari salinan template kosong. Sifat "kosong atau berisi" sengaja **tidak** dijadikan syarat, karena pada pemasangan baru `current.xlsx` memang salinan template yang belum berisi sekolah — memaksakan syarat itu akan memunculkan alarm palsu.

### 14.5 Dua kesalahan teknis yang ditemukan dan ditutup di pekerjaan ini

1. **ExcelJS tidak layak dipakai alat penjaga.** Percobaan membaca `template/current.xlsx` (8,8 MB) dengan ExcelJS **kehabisan memori** — proses berhenti dengan **exit 134** (stack `v8::Isolate::ReportExternalAllocationLimitReached`). Karena itu pembacaan nama sheet dibuat sendiri di atas **`zlib` bawaan Node**: hanya membuka daftar entri ZIP lalu meng-inflate **`xl/workbook.xml`** (6.019 byte padat → 34.739 byte), tanpa memuat seluruh workbook.
2. **Karakter `\b` berubah menjadi BACKSPACE saat ditulis lewat alat edit.** Regex `/<sheet\b[^>]*\bname="([^"]*)"/g` tersimpan dengan **dua karakter kode 8 (backspace)** dan **nol backslash**, sehingga regex itu tidak pernah cocok — pemeriksaan struktur **selalu gagal palsu** ("tidak ada nama sheet yang terbaca") padahal XML-nya benar. Ketahuan setelah membandingkan hasil: regex yang ditulis manual di skrip uji menemukan **11 nama**, sedangkan fungsi di alat penjaga **0**; lalu dipastikan dengan memeriksa **kode karakter** baris tersebut (`…104,101,101,116,8,91…` = ada kode 8). **Perbaikan:** regex diganti menjadi **tanpa backslash sama sekali** — `/<sheet[^>]*name="([^"]*)"/g` — dan verifikasi ulang menunjukkan **0 backspace**. **Pelajaran: penulisan escape backslash lewat alat edit tidak dapat dipercaya; verifikasi dengan kode karakter, jangan dengan tampilan.**

### 14.6 Status

- Usulan di **bagian 13.4 sudah TERLAKSANA** (bagian ini menggantikannya).
- Gate *"harus ZONA BEKU UTUH sebelum menyentuh `server.js`/`public/app.js`"* **kini bisa benar-benar dipenuhi lagi**, dan merahnya kembali bermakna: kalau `--check` menyebut `template/current.xlsx`, artinya workbook itu **benar-benar rusak/terpotong/tertimpa** — bukan lagi sekadar "wajar dipakai".

## 15. Addendum — tampilan: header sesi verifikasi & kartu Profil Sekolah (2026-09-24)

### 15.1 Permintaan pemilik dan keputusannya

Tiga permintaan sekaligus: **(1)** logo & teks header sesi "Verifikasi Daftar Sekolah" diperbesar seperti sesi login; **(2)** usulan kalimat hero sesi login yang cocok dengan fitur sekarang; **(3)** tampilan "Profil Sekolah" dibuat seperti kartu sesi verifikasi — *"dulu gua sudah buat scope yang tinggal copy semua card disesi verifikasi untuk digunakan di profil sekolah. ini malah buat kartu baru."*

Keputusan pemilik atas pertanyaan yang gua ajukan: **(2) → "Biarkan dulu"** dan cara mengubahnya → **"Belum perlu diputuskan"**. Karena itu **`public/index.html` tidak disentuh sama sekali** dan kalimat hero tidak diubah.

### 15.2 Diagnosis item 3 — mengapa kelihatan "kartu baru"

Kode lama memang memakai kelas `verif-card`, tetapi **isinya ditempa ulang**, jadi yang terpakai hanya kulitnya:

| Bagian | Sesi verifikasi (gambar acuan) | Profil sekolah (sebelum) |
|---|---|---|
| Bingkai + kepala kartu | `.verif-card` + `.verif-card-heading` + `.verif-card-icon` | ✅ sama |
| Kolom isian | dibungkus `.verif-data-fields` | ❌ tidak dibungkus |
| Kepala + Bendahara | **berdampingan** | ❌ bertumpuk 1 kolom |
| Baris catatan | `.verif-note-card` → `.icb-title` **berikon** + `.btn-save-action` | ❌ struktur sendiri + `.btn-blue-action` |

Penilaian pemilik **benar**.

### 15.3 Yang dikerjakan — hanya `public/app.js`

`public/style.css` dan `public/index.html` adalah **berkas ZONA BEKU**, jadi aturan tampilan **disuntik dari JS** (`installTampilanVerifikasiStyles()` — pola yang sama dengan `kwitansi-ui.js` dan `installProPlansStyles()`). Kartu memakai kelas yang **sudah ada** di `style.css`; tidak ada gaya kartu baru yang diciptakan.

```text
Header sesi verifikasi (disuntik): logo 68px→84px · h1 24px→40px · p 12px→16px
  @media (min-width:601px) and (max-width:1200px) → 58px / 26px / 13px
  @media (max-width:600px)                        → 52px / 20px / 11.5px

Panel Profil Sekolah:
  #school-profile-modal .history-modal-card  width: min(1000px, calc(100vw - 32px))
  .sp-stack  grid 2 kolom setara; Identitas Sekolah & baris catatan membentang penuh
  @media (max-width:820px) → kembali 1 kolom
```

Markup profil diubah: isian read-only dibungkus `.verif-data-fields`; baris catatan memakai `.icb-title` **berikon** (`/ref-assets/Icon Card Verifikasi/Icon Peringatan dan Catatan.png`) dan tombol `.btn-save-action` (hijau, seperti sesi verifikasi); kolom yang dapat diubah diberi `placeholder="-"`.

### 15.4 Bukti terukur (DOM, viewport 1920×855, DPR 1)

| Butir | Hasil |
|---|---|
| `.verif-header-logo` | **84 × 84 px** |
| `.verif-title-block h1` | **40px**, warna `rgb(20,42,87)`, 900, line-height 42,4px |
| Judul pecah baris? | **tidak** — tinggi 42,39px vs line-height 42,4px ⇒ **1 baris** |
| `.verif-title-block p` | **16px** |
| `#school-profile-modal .history-modal-card` | lebar **1000 px** (sebelumnya 560) |
| `.sp-stack` | `display:grid`, `grid-template-columns: **480px 480px**` |
| Kepala vs Bendahara | `left` **473** vs **967**, `top` **sama** 374,9 ⇒ **BERDAMPINGAN** |
| Identitas Sekolah & `.verif-note-card` | lebar **974 px** = lebar `.sp-stack` ⇒ **full width** |
| Guliran mendatar | `scrollWidth` 1920 = `innerWidth` 1920 ⇒ **tidak ada** |
| Galat console | **0** |

**Catatan metode (jujur):** dua percobaan pengukuran pertama **salah** karena halamannya tidak benar-benar dimuat ulang sehingga panel terukur masih versi lama. Percobaan ketiga memakai **navigasi** ke URL bervariasi (`?v=cek2`) **dan lebih dulu membuktikan berkasnya baru** (`await fetch('/app.js')` memuat penanda `repeat(2,minmax` dan `min(1000px`). Angka di tabel ini berasal dari percobaan yang sudah terbukti itu.

### 15.5 Uji kontrak kadalwarsa — ditemukan dan diperbaiki

`scripts/test-school-profile-contract.js` menuntut kolom yang boleh ditulis **persis `L,M,N,O`** dan **memasukkan `E` ke daftar kolom TERLARANG**. Padahal fungs alamat yang diminta pemilik (Buku Keputusan **B.8**: *"Alamat dapat dilengkapi dan disimpan ke profil sekolah"*) menulis kolom **E** juga, sehingga `server.js` menulis **`E,L,M,N,O`** ⇒ uji itu **GAGAL** — dan buktinya **tidak pernah dijalankan lagi sejak fungs alamat masuk**. Diperbaiki: harapan menjadi `E,L,M,N,O`, kolom `E` dikeluarkan dari daftar terlarang (**B/C/D/F/P/Q/R tetap terlarang**), plus catatan alasan di berkas ujinya. Uji **lulus kembali**.

### 15.6 Catatan alat: `--school-guard` meminta review manual

`--school-guard` menandai **2 hunk** di `public/app.js` sebagai *"TIDAK ada penanda gate role"* (exit 1). Sebabnya: perubahan itu murni tampilan (CSS yang disuntik + markup panel) dan tidak memuat penanda role seperti `currentUser.role`. **Hasil review manual: tidak ada UI/jalur admin yang terbuka untuk akun sekolah** — panel itu sendiri hanya dipasang untuk akun sekolah (`if (!isSchoolRole(user)) return;`, yang diuji oleh uji kontrak profil), dan gaya header hanya menyentuh halaman verifikasi pra-masuk. Alat yang memang khusus mencari UI/filter ter-gate, `--role-audit`, menyatakan **LULUS** (0 hunk UI tanpa gate). Gua **tidak** menambahkan penanda palsu hanya supaya alatnya hijau.

### 15.7 Kesehatan uji

- `scripts/test-*.js`: **67 berkas — 66 lulus, 1 gagal.** Yang gagal `test-isolation.js`: uji integrasi yang butuh **login ke akun nyata** dan gagal di tahap login; berkas itu **tidak membaca `public/app.js`**, jadi bukan akibat pekerjaan ini.
- `frozen-zone --check` → **ZONA BEKU UTUH** (18 berkas + 12 region) · `--role-audit` → **LULUS**.

### 15.8 Yang belum

- **Kalimat hero sesi login:** menunggu keputusan pemilik (tiga usulan sudah diajukan: fokus hasil/dokumen, proses otomatis, peran berjenjang).
- **Perubahan tampilan ini belum diunggah ke produksi.**

### 15.9 Susulan — kolom isian panel profil ternyata TIDAK ter-gaya (ditemukan dan diperbaiki)

Pemilik menanyakan: *"menurut lu itu hasil yang sekarang sudah rapih dan stylenya sama dengan kartu sesi verifikasi?"* Gua jawab **belum** — lalu **mengukur**, dan pengukuran itu **mengoreksi gua sendiri**:

| Yang gua duga dari cuplikan gambar | Hasil ukur DOM |
|---|---|
| Ikon kartu beda (tampak terang di cuplikan) | ❌ **DUGAAN GUA SALAH.** `.verif-card-icon` **identik**: `linear-gradient(145deg, rgb(57,136,244), rgb(18,91,211))`, 38×38 px, `color:#fff`, border `1px solid rgba(255,255,255,.65)`, bayangan sama |
| Badan kartu beda | ❌ hampir sama — `.verif-card` identik (gradien, border, radius 13px, bayangan), hanya `padding` beda **2px** |
| Kolom isian beda | ✅ **BENAR, dan ini cacat nyata** |

**Cacat yang ditemukan:** isian panel profil **jatuh ke gaya bawaan peramban** — `border: 2px inset rgb(118,118,118)`, `border-radius: 0px`, `height: 19px`, `font-size: 13,33px`. Sebabnya: gaya isian di `public/style.css` **dibatasi selector** `.verification-container input` (baris 1621-1631), sedangkan panel profil **bukan** bagian dari `.verification-container` — jadi satu pun aturan tidak berlaku. Inilah yang membuat hasilnya terlihat belum rapih.

**Perbaikan:** aturan isian **disalin** ke lingkup `#school-profile-body` di dalam gaya yang disuntik dari `public/app.js`, **nilainya sama persis** dengan aslinya — termasuk varian **tema gelap** (`body[data-theme="dark"]`) — bukan gaya baru yang diciptakan.

**Bukti sesudah (dibandingkan berdampingan; viewport 1920×855):**

| Properti | Panel Profil | Sesi Verifikasi |
|---|---|---|
| borderRadius · height · fontSize | **6px · 34px · 12px** | 6px · 34px · 12px |
| border | `1px solid rgb(228,232,238)` | sama |
| backgroundColor | `rgb(245,246,248)` | sama |
| color editable / readonly | `rgb(39,54,84)` / `rgb(100,116,139)` | sama |
| label | `rgb(23,38,75)` · 11px · 700 | sama |

**Catatan metode:** karena tab pemilik sedang **login**, `#login-screen` ber-`display:none` sehingga nilai render pembanding tidak terukur; agen **menampilkannya sementara lalu mengembalikannya**. Nilai `border` yang dilaporkan **bukan** keadaan fokus (fokus dipindah dulu ke BODY). Mode verifikasi **ditutup kembali** setelah pengukuran.

**Sisa beda 2px — sengaja, belum diubah:** `padding` kartu profil `14px 15px 13px` (nilai dasar `.verif-card`), sedangkan sesi verifikasi `12px 13px 11px` karena kartunya sempit (susunan 3 kolom). Panel profil selebar 1000px, jadi nilai dasar dipakai. Kalau pemilik mau sama persis, ini satu baris.

**Pelajaran:** gambar yang diperkecil/dikompres **tidak layak dipakai menilai perbedaan gaya**. Dua dugaan gua dari cuplikan ternyata salah; yang benar justru hal yang **tidak** terlihat jelas di cuplikan (gaya kolom isian).

### 15.10 Susulan kedua — header panel SALAH NAMA KELAS, dan panelnya terlalu lebar

Pemilik: *"emang haruskah bro selebar itu? kan dari dulu gua paling benci ada area kosong. mana kalimat 'Profil SekolahTutup' masih mepet di pijokan kaga jelas pula."*

**Dua cacat nyata, dua-duanya diperbaiki:**

**(1) Header tak ter-gaya karena SALAH NAMA KELAS.** Modal profil dibangun dengan `<div class="history-modal-header">` dan tombol `class="history-close-btn"` — padahal pola modal di aplikasi ini adalah **`history-modal-head`** yang berisi `<h3>` + `<p>` + tombol **`history-close`** (lihat `public/index.html:451` dan `:457`). Kelas yang salah itu **tidak punya satu pun aturan** di `public/style.css`, sehingga judulnya jatuh menjadi teks polos di pojok dan tombol "Tutup" menempel di sebelahnya. **Diperbaiki** ke pola yang benar; **id tombol `school-profile-close` dipertahankan** supaya pengendali klik yang sudah ada tetap bekerja.

| Sesudah perbaikan | Nilai terukur |
|---|---|
| `.history-modal-head h3` | ADA — teks **"Profil Sekolah"** |
| `.history-modal-head p` | ADA — teks **"Identitas sekolah, kepala sekolah, dan bendahara."** |
| `.history-modal-header` (kelas lama) | jumlah **0** ⇒ tidak ada lagi |
| Tombol `.history-close` | teks **"×"** · **15,2 × 26,0 px** · berada di **kanan kartu** (right-edge 1279 vs kartu 620–1300) ⇒ **21,0 px** dari tepi kanan |

**(2) Panel terlalu lebar ⇒ banyak area kosong.** Lebar `min(1000px, …)` menyisakan ruang mati: isian NPSN melar ~954 px hanya untuk 8 angka. **Diperkecil ke `min(680px, calc(100vw - 32px))`** dan **isian identitas disusun 2 kolom** (NPSN | Nama Sekolah berdampingan; Alamat membentang penuh) supaya tidak ada lagi bidang melar yang kosong.

| Sesudah perbaikan | Nilai terukur |
|---|---|
| `.history-modal-card` | **680 px** |
| `.sp-stack` | `grid-template-columns: **320px 320px**` |
| Kartu Kepala Sekolah | **320 px** (skala sama dengan kartu sesi verifikasi) |
| `.verif-data-fields` | `grid-template-columns: **307px 307px**` |
| NPSN & Nama Sekolah | **307 px** masing-masing, **berdampingan** (`top` sama 286,9) |
| Alamat | **622 px**, membentang penuh |
| Guliran mendatar | **0** (`scrollWidth` 1920 = `innerWidth` 1920) |
| Galat console | **0** |

**Catatan metode:** `#show-register` tidak terjangkau saat pemilik login (`#login-screen` ber-`display:none`), jadi agen **menampilkannya sementara lalu mengembalikannya persis** ke keadaan semula untuk menangkap kartu pembanding; mode register ditutup lewat `#btn-back-register`. **Tidak ada data yang diisi maupun disimpan** (kolom Password terisi sandi acak adalah perilaku aplikasi sendiri saat mode register dibuka).

**Bukti uji:** `node --check` OK · uji kontrak profil **exit 0** · `frozen-zone --check` **exit 0 (ZONA BEKU UTUH)** · `--role-audit` **exit 0**.

**Pelajaran tambahan:** cacat ini muncul karena **nama kelas dikarang** (`history-modal-header`) alih-alih menyalin pola yang sudah ada di aplikasi. Sama seperti temuan 15.2 (kartu "ditempa ulang") — akarnya satu: **membuat gaya/struktur baru padahal pola yang benar sudah tersedia**.

### 15.11 Susulan ketiga — MODE GELAP (pemilik: *"kenapa kamu fokus ke mode terang doang"*)

**Pemilik benar, dan ini kelalaian gua.** Seluruh pengukuran di 15.3-15.10 hanya **mode terang** — bahkan aturan tema gelap untuk kolom isian (15.9) gua **tulis tanpa pernah diuji**. Padahal aplikasi ini menyimpan tema di `localStorage["bosp-theme"]` dan memasang `body[data-theme]`, dan **pemilik memakai tema gelap** — jadi mode gelap adalah mode **utamanya**, bukan tambahan.

**Cacat yang ditemukan (terukur):** aturan tema gelap di `public/style.css` (baris **3572-3606**) **dibatasi selector `.verification-container`**, sehingga panel profil masih memakai **kulit terang** saat tema gelap:

| Elemen | Panel profil gelap SEBELUM | Sesi verifikasi gelap |
|---|---|---|
| `.verif-card` latar | `linear-gradient(145deg, rgba(255,255,255,.99), rgba(241,247,255,.97))` ← kartu **nyaris putih** di atas latar gelap | `linear-gradient(145deg, rgba(30,55,98,.70), rgba(8,23,52,.78))` |
| `.verif-card` border | putih | `rgba(111,169,255,.34)` |
| `.verif-section-title` | `rgb(22,38,76)` ← navy gelap, **nyaris tak terbaca** | `rgb(238,244,255)` |
| `.verif-section-sub` | `rgb(100,112,135)` | `rgb(145,162,189)` |
| `.verif-note-card` | gradien terang + border putih | `rgba(18,50,92,.68)` + `rgba(111,169,255,.30)` |

**Perbaikan:** nilai blok gelap itu **disalin apa adanya** (gradien kartu, border, bayangan 3 lapis, `backdrop-filter`, warna judul/sub/catatan) ke lingkup `#school-profile-body` di dalam gaya yang disuntik dari `public/app.js`. Tema gelap **tidak** dibuat dengan menggelapkan mode terang secara asal.

**Hasil sesudah (berdampingan, tema gelap, viewport 1920×855): 10 dari 11 properti SAMA** — kartu (gradien · border · bayangan), judul, sub, baris catatan (latar · border), isian (latar · teks), label.

**1 perbedaan yang SENGAJA dipertahankan — `.icb-title` (judul di baris catatan):**

| | Nilai |
|---|---|
| Panel profil | `rgb(207,225,251)` — terang, **terbaca** |
| Sesi verifikasi | `rgb(23,59,114)` — **navy gelap di atas kartu gelap** |

Nilai `rgb(207,225,251)` gua ambil dari aturan kartu catatan itu sendiri (blok gelap memakai `color:#cfe1fb` untuk isinya). **Nilai sesi verifikasi justru cacat kontras** — teks navy `#173b72` di atas latar `rgba(18,50,92,.68)` hampir tidak terbaca; asalnya aturan lama di `style.css` (sekitar baris 2609) dan **bukan** akibat pekerjaan ini. Gua **tidak menyalin cacatnya**. **Menunggu keputusan pemilik:** sesi verifikasi ikut dibetulkan (bisa lewat aturan suntikan dari `app.js` — `public/style.css` tidak perlu disentuh), atau dibiarkan.

**Alat:** `frozen-zone --check` → **ZONA BEKU UTUH** · `--role-audit` (sebelum commit) → **LULUS**: 1 hunk diklasifikasi *"performa/umum — boleh SEMUA role"*, **0 hunk UI tanpa gate**. Catatan: `--role-audit` yang dijalankan SETELAH commit melaporkan *"TIDAK DAPAT DISIMPULKAN: 2 file tidak dapat dibaca"* — itu karena tidak ada lagi perubahan tak-ter-commit untuk diperiksa, **bukan** kegagalan. · Uji kontrak profil → **OK**.

**Catatan kejadian:** balasan sebelumnya putus karena **permintaan jaringan gagal** tepat setelah suntingan terpasang; suntingannya sudah masuk lalu diverifikasi di sesi lanjutan.

**Pelajaran permanen:** setiap perubahan tampilan **wajib diukur di DUA tema** — dan untuk aplikasi ini **mode gelap lebih utama** karena itulah yang dipakai pemilik.

### 15.12 Hero sesi login: teks baru + judul dipertebal (pemilik: *"ganti dengan itu saja bro … lu buat blod bro agar efek 3d nya kelihatan jelas"*)

**Perubahan yang diminta:**

| | Sebelum | Sesudah |
|---|---|---|
| kicker | `SISTEM ADMINISTRASI` | **`SISTEM DIGITAL`** |
| judul | `KEUANGAN SEKOLAH` | **`MANAJEMEN SEKOLAH`** |
| paragraf | *Kelola keuangan sekolah dengan sistem, terintegrasi, aman, akurat, dan transparan dalam satu platform.* | *Kelola kebutuhan administrasi sekolah dengan lebih mudah, efisien, dan terorganisir melalui satu platform.* |

**Zona beku dibuka — dan kenapa tidak bisa dihindari.** Kata-katanya tinggal di `public/index.html`, dan berkas itu **berkas beku**. Menyuntik teks dari `app.js` (pola yang dipakai untuk perubahan tampilan sebelumnya) akan membuat **kata-kata lama berkedip** sebelum diganti, karena `app.js` disajikan `Cache-Control: no-store` (`server.js:438-440`) sehingga **wajib diunduh ulang setiap muat halaman**. Untuk gaya alasannya lebih tegas: `-webkit-text-stroke` yang disuntik dari `app.js` akan tampil **sesudah** halaman tergambar ⇒ judul "melompat" jadi lebih tebal. Jadi: **teks → `index.html`**, **ketebalan → `style.css`** — keduanya **atas permintaan pemilik** (aturan zona beku 5). Tidak satu pun jalur mapping/render/unduhan tersentuh.

**Kenapa "bold" tidak bisa dicapai dengan menaikkan angka — TERUKUR.** Judul **sudah** `font-weight:900` (`style.css:1453`, dan `getComputedStyle` membenarkannya). Uji canvas dengan `font-family` yang sama persis:

| Bobot | tinta (piksel) |
|---|---|
| 300 | 6.615 |
| 400 | 6.615 |
| 600 | 9.327 |
| 700 | 9.327 |
| 800 | 9.327 |
| 900 | 9.327 |

⇒ Hanya ada **dua tingkat**: Regular (300/400) dan Bold (600–900). Rantai `Inter, "Segoe UI", …` **tidak punya Inter** (`document.fonts` tidak memuatnya) sehingga jatuh ke Segoe UI, dan **angka 900 tidak pernah terwujud**. Menaikkan angka **tidak akan mengubah apa pun**.

**Cara yang dipakai:** `-webkit-text-stroke: 1px currentColor` pada `.login-hero-title`. Diuji lebih dulu di peramban (**5 variasi**, tinta diukur pada pita piksel yang sama, teks yang sama):

| Variasi | tinta | selisih vs tanpa stroke |
|---|---|---|
| tanpa stroke | 22,35% | — |
| 0,6px | 26,16% | +17% |
| **1px** | **26,85%** | **+20%** ← dipakai |
| 1px + `paint-order:stroke` | 23,26% | +4% |
| 1,4px + `paint-order:stroke` | 23,63% | +6% |

`paint-order:stroke` justru **memangkas** hasilnya ⇒ tidak dipakai. Kotak tata letak **tidak berubah** di semua variasi (`getBoundingClientRect` identik), jadi tidak ada pergeseran tata letak.

**Bukti sesudah (viewport 1920×855):** `/index.html` memuat `MANAJEMEN SEKOLAH` dan **tidak lagi** `KEUANGAN SEKOLAH` · DOM: kicker `SISTEM DIGITAL` · judul `MANAJEMEN SEKOLAH` · paragraf benar · `webkitTextStroke: 1px rgb(30,58,138)` · judul **tetap 1 baris** (scrollWidth 570 = clientWidth 570) · paragraf **tetap 3 baris, tinggi 76,78px — sama seperti sebelum** ⇒ tanpa pergeseran · **mode gelap bit-identik dengan mode terang (MD5 sama)** karena hero berlatar **foto**, bukan warna ⇒ tema tidak menyentuhnya (**bukan** regresi) · `#login-form`, tombol Masuk & Google ada · **0 galat console** · mode dikembalikan ke keadaan awal.

**Penjaga:** `--check` → **ZONA BEKU UTUH, exit 0** (18 berkas + 12 region, termasuk **3 region TERKUNCI jalur unduhan**) · `--role-audit` → **AUDIT ROLE LULUS** · `--school-guard` → **exit 0**.

**Cacat alat yang terbongkar — BELUM diperbaiki, menunggu keputusan pemilik.** `--init` **menolak jalan**:

```text
Error: Region SALAH SASARAN: server.js 2744-2765 (TERKUNCI — UNDUH card 1: /api/export-excel (Excel BKU, PAJAK & BHP))
  tidak memuat penanda wajib: app.post('/api/export-excel'
  Artinya nomor barisnya sudah bergeser. Perbaiki from/to lebih dulu.
```

Nomor baris region itu **sudah basi**. Selama ini tidak terlihat karena `--check` memverifikasi region lewat **pencarian potongan** (isi potongannya masih ada di berkas), **bukan** lewat nomor baris — jadi `--check` tetap hijau sementara `--init` **mustahil dijalankan**. Karena `--init` tidak bisa dipakai, dua entri hash (`public/index.html`, `public/style.css`) diperbarui **terarah** lewat skrip dengan normalisasi **sama persis** seperti alatnya (`readNorm`: baca utf8 + ubah CRLF→LF); perubahan `frozen-zone-baseline.json` **hanya 2 baris** (2 sisip, 2 hapus), **tidak ada region yang disentuh**, dan `--check` membuktikan hasilnya UTUH. **Membiarkan ini berarti `--init` tetap tidak bisa dipakai di kemudian hari.**

### 15.13 Alat penjaga: nomor baris 12 region diperbaiki supaya `--init` bisa dipakai lagi

**Permintaan pemilik:** *"Perbaiki nomor baris region frozen-zone.js supaya --init bisa dipakai lagi."*

**Akar masalah.** `--init` **berhenti** dengan:

```text
Error: Region SALAH SASARAN: server.js 2744-2765 (TERKUNCI — UNDUH card 1: /api/export-excel (Excel BKU, PAJAK & BHP))
  tidak memuat penanda wajib: app.post('/api/export-excel'
  Artinya nomor barisnya sudah bergeser. Perbaiki from/to lebih dulu.
```

Seluruh **12 region** bergeser — bukan satu:

| Berkas | Pergeseran |
|---|---|
| `server.js` | **+308** (2 region) dan **+318** (1 region) |
| `public/app.js` | **+81** … **+424** (7 region) |

`--check` **tidak pernah mengeluh** karena ia memverifikasi region lewat **pencarian potongan** (isi potongannya masih ada di berkas), **bukan** lewat nomor baris. Jadi `--check` hijau sementara `--init` mustahil dijalankan.

**Cara perbaikan — supaya KODE YANG DIKUNCI tidak berubah.** Nomor baru tidak dikira-kira: potongan asli yang tersimpan di baseline **dicari di dalam berkas**, lalu rentang barunya dihitung dari posisi temuan itu.

| Bukti | Hasil |
|---|---|
| Potongan ketemu | **12 dari 12** region, masing-masing **tepat 1 kemunculan** |
| Potongan utuh | **12 dari 12** `utuh: ya` |
| Hash potongan vs baseline lama | **12 dari 12 sama** ⇒ **0 isi berbeda** |

⇒ Setelah `--init`, **tidak ada satu pun kode yang berubah statusnya**: yang berubah hanya koordinat, bukan apa yang dikunci.

**Penguatan:** `mustInclude` kini dipasang di **seluruh 12 region** (sebelumnya hanya 5 region TERKUNCI). Ini menutup persis lubang yang bikin masalah ini tak terlihat: region tanpa penanda direkam apa pun isinya, sehingga salah sasaran bisa lolos diam-diam. Penanda dipilih dari isi potongan masing-masing dan **diuji dulu** (12/12 lolos) sebelum ditulis.

**Bukti pagar sesudah:** `--init` → **exit 0** ("18 file, 12 region") · `--check` → **ZONA BEKU UTUH** (18 berkas + 12 region, termasuk 3 region TERKUNCI jalur unduhan) · `--role-audit` → **LULUS** · `--school-guard` → **exit 0**. Commit `8e85aa9`.

**TEMUAN SAMPINGAN YANG BELUM DIPUTUSKAN — label tidak cocok dengan isi pada 7 region.** Saat menelusuri potongan, terlihat bahwa 7 region berisi potongan yang **tidak sesuai labelnya**:

| Label region | Isi potongan sebenarnya |
|---|---|
| `public/app.js` — definisi kolom & mapping tabel | memuat `NOWRAP_FIELDS`/`MODULES`, tetapi **tidak** memuat `SHEET_MODULES`/`DOC_SHEETS` |
| `public/app.js` — render sel tabel (cell renderer) | alur unggah berkas / `pdfReviewFilename` / `state.meta` |
| `public/app.js` — payload export + header download | **render sel tabel** (`derivedKdjns`, `td.className`, `NOWRAP_FIELDS`) |
| `public/app.js` — download: fetch, blob, nama file | penyetelan lebar kolom `editorTable` |
| `public/app.js` — updateDownloadProgress | `regionalSchoolList` |
| `server.js` — export routes akun sekolah | middleware unggah template (`templateUploadMiddleware`) |
| `server.js` — export routes admin + /api/export-full | `regionalPayloadByNpns.entries()` |

**Yang penting:** **5 region TERKUNCI jalur unduhan (`/api/export-excel`, `/api/export-pdf`, `/api/export-full`, `bindTopDownload`, tombol `dl-full`) isinya BENAR** — hanya nomor barisnya yang bergeser. Jadi **jalur unduhan tetap terjaga**. Yang terdampak hanya **cakupan sisi klien** (payload export, fetch/blob, progress) yang lebih sempit daripada yang tertulis di label. **Gua tidak mengubah sasaran tanpa izin** (aturan zona beku 5: menemukan cacat ≠ izin memperbaiki) — perbaikannya hanya koordinat + penanda, dan sasarannya **tetap sama persis**. **Pilihan untuk pemilik:** biarkan, atau arahkan ulang 7 region itu ke kode yang sesuai labelnya (mengubah `FROZEN_REGIONS` + `--init`).

### 15.14 Tampilan: kontras "Catatan" + kalimat verifikasi + hero ADMINISTRASI SEKOLAH dengan 3D lebih dalam

**Permintaan pemilik (satu pesan, tiga bagian):** *"Judul 'Catatan' di sesi verifikasi — masih cacat kontras (navy gelap di atas kartu gelap); dibetulkan saja. dan ganti teks 'Lengkapi dan verifikasi data sekolah sebelum dapat mengelola Dana BOS' menjadi 'Lengkapi dan verifikasi data sekolah sebelum membuat/mendaftarkan akun'"* · *"Tehts hero & gaya sudah seperti referensi. tambah efek 3D-nya agar lebih dalam lagi, dan teks MANAJEMEN lu ganti dengan ADMINISTRASI balikan ukuran font seperti semula agar tidak kepanjangan bro."*

**(a) Kontras judul "Catatan".** Cacat terkonfirmasi dan sebabnya satu baris: `public/style.css:2609`

| | Nilai | Terbaca? |
|---|---|---|
| Sebelum | `color: #173b72` — navy **gelap** di atas kartu `rgba(18,50,92,.68)` | **tidak** |
| Sesudah | `color: #cfe1fb` | **ya** |

Nilai `#cfe1fb` dipilih dari aturan kartu catatan itu sendiri (blok gelap memakai `color:#cfe1fb` untuk isinya) **dan sama dengan** yang sudah dipakai panel Profil Sekolah ⇒ **"1 perbedaan sengaja"** yang dulu dicatat di audit 15.11 **tidak berlaku lagi**. Terukur di peramban: mode gelap `rgb(207,225,251)` · mode terang `rgb(61,95,150)` (tidak berubah) · tangkapan layar `tmp/verif-catatan-gelap.png` menunjukkan judul **terbaca jelas**.

**(b) Kalimat sesi verifikasi.** `public/index.html` — `Lengkapi dan verifikasi data sekolah sebelum dapat mengelola Dana BOS` → **`Lengkapi dan verifikasi data sekolah sebelum membuat/mendaftarkan akun`** (h1 `Verifikasi Daftar Sekolah` tidak diubah). Terbukti tersaji di **produksi**.

**(c) Hero: ADMINISTRASI SEKOLAH + 3D lebih dalam.** Judul `MANAJEMEN SEKOLAH` → **`ADMINISTRASI SEKOLAH`**. Efek 3D dinaikkan dari **4 lapis** bayangan menjadi **9 lapis**:

```css
text-shadow: 0 1px 0 #fff, 0 2px 0 #e6effd, 0 3px 0 #cfe0f8, 0 4px 0 #b9d1f2, 0 6px 0 #9dbde8,
             0 8px 0 #7fa2d8, 0 11px 0 rgba(46,91,161,.42), 0 15px 0 rgba(36,76,140,.22),
             0 22px 22px rgba(24,61,126,.32);
```

Tiga tingkat diuji lebih dulu di peramban, dan **kedalamannya diukur dengan membandingkan piksel** tiap variasi terhadap keadaan awal (bukan dinilai dari gambar yang diperkecil):

| Variasi | Piksel berbeda | Jangkauan bayangan di bawah huruf |
|---|---|---|
| V1 | 2.870 | **3 px** |
| V2 | 17.430 | **20 px** |
| **V3 (dipakai)** | **22.400** | **28 px** |

**Soal "balikan ukuran font seperti semula" — ukuran font TIDAK PERNAH berubah.** Baris `font-size` di `.login-hero-title` tidak pernah disentuh (terlihat di diff commit `621659a`: yang ditambahkan hanya `-webkit-text-stroke`). Yang bertambah hanya **panjang teks**, karena kata penggantinya lebih panjang:

| Judul | Lebar terukur | Baris |
|---|---|---|
| `KEUANGAN SEKOLAH` (asli) | 528,84 px | 1 |
| `MANAJEMEN SEKOLAH` | 569,69 px | 1 |
| **`ADMINISTRASI SEKOLAH`** | **602 px** | **1** (`scrollWidth` 602 = `clientWidth` 602) |

⇒ Tetap **satu baris**, ukuran tetap **52px**, dan paragraf tetap **3 baris / tinggi 76,78px** (tidak ada pergeseran tata letak). Mode gelap **identik** dengan mode terang untuk seluruh metrik judul. **Bila pemilik ingin panjangnya kembali seperti judul asli, ukuran harus turun** (52px → sekitar 45,7px) — itu keputusan pemilik, bukan sesuatu yang gua lakukan sendiri.

### 15.15 Deploy 2026-09-25 — daftar-masuk 4 berkas, dipasang atomik

| Langkah | Bukti |
|---|---|
| Perbandingan hash | **146 berkas** dibanding (`server.js`, `package.json`, `lib/`, `public/`, `scripts/`) → **142 identik**, **4 beda**, 0 hanya-lokal, 0 hanya-server |
| Daftar-masuk | `public/app.js` · `public/index.html` · `public/style.css` · `scripts/test-school-profile-contract.js` |
| Titik balik | `/srv/bosp-rollback/pre-tampilan-20260925.tar.gz` — **139.319 byte**, memuat 4 berkas; hash **sebelum** unggah dicatat |
| Cara pasang | unggah ke **nama sementara** → `chmod --reference=<asli>` → `mv -f` (**ganti atomik**, mode berkas terjaga) ⇒ tidak ada berkas separuh-tertulis yang tersaji ke pengguna |
| Bukti sesudah pasang | perbandingan penuh diulang: **146 dari 146 identik, 0 beda** |
| Restart | `sudo systemctl restart bosp` (akun `daryatna`, sudo NOPASSWD) — `uptime_s` **15.642 → 4**, status **active** |
| Berkas data (aturan 11) | `/srv/bosp/data/referensi/` **utuh**: `kode-kegiatan.json` 17.901 B · `kode-rekening.json` 29.336 B — **tidak disentuh** (deploy hanya menyentuh berkas kode) |
| Sesi | `data/sessions.json` ada (64 B) — restart tidak menghapus sesi |
| **Ukur dari luar internet** | `https://kertas-kerja.my.id/` menyajikan **`SISTEM DIGITAL` · `ADMINISTRASI SEKOLAH` · paragraf baru · `Lengkapi dan verifikasi data sekolah sebelum membuat/mendaftarkan akun`** — dan `style.css` publik memuat **`#cfe1fb`** serta bayangan **`0 22px 22px`** |

**Catatan jujur — galat di jurnal server SEBELUM deploy ini (bukan akibat perubahan ini):** `TokenError: Malformed auth code.` dari `passport-oauth2` (`OAuth2Strategy.parseErrorResponse`), tercatat **2026-09-24 23:46:48** — percobaan **Login dengan Google** dengan kode otorisasi yang tidak sah/kedaluwarsa. Ditangani oleh Passport (bukan crash layanan), tetapi **belum pernah dilaporkan**; kalau pemilik mau, ini bisa disisir terpisah.

**Cara pemasangan yang dipakai konsisten dengan runbook:** `data/` dan `template/` **tidak disentuh sama sekali** (template berisi buku kerja produksi hidup), dan daftar-masuk **eksplisit** — bukan `tar` seluruh proyek.

### 15.16 Tujuh region diarahkan ulang ke kode yang sesuai labelnya

**Permintaan pemilik:** *"7 region penjaga yang labelnya tidak cocok — arahkan ulang."* Sekaligus pertanyaan yang wajar: *"kenapa diakun/chat sebelumnya temuan itu tidak ada terdeteksi dan terlaporkan sama gua."*

**Pemetaan baru (semua terverifikasi dengan membaca isinya, bukan menebak dari nomor):**

| Label | Dulu mengunci (salah) | Sekarang mengunci | Penanda |
|---|---|---|---|
| definisi kolom & mapping tabel | 703-755 — hanya sampai awal `MODULES` | **739-791** — `NOWRAP_FIELDS` + `MODULES` + `SHEET_MODULES` + `DOC_SHEETS` | `const DOC_SHEETS = new Set(` |
| render sel tabel (cell renderer) | 2592-2613 — alur unggah berkas | **2982-3001** — loop pembuat/pengisi `<td>` | `NOWRAP_FIELDS.has(f[0])` |
| payload ekspor — isi yang dikirim | 2993-3024 — render sel tabel | **3469-3495** — `payload()` + `payloadArkas()` + `payloadFull()` | `function payloadArkas()` |
| download: fetch, blob, nama file | 3038-3079 — penyetelan lebar kolom | **3516-3554** — `fetch` → `blob` → nama dari `Content-Disposition` → pemicu unduh | `URL.createObjectURL(blob)` |
| updateDownloadProgress | 3127-3147 — `regionalSchoolList` | **3621-3639** — persentase → lebar bar | `function updateDownloadProgress` |
| export routes akun sekolah | 2683-2729 — middleware unggah template | **3052-3109** — ketiga rute sekolah | `app.post('/api/export-arkas'` |
| export routes admin + /api/export-full | 3419-3511 — `regionalPayloadByNpsn` | **3934-4035** — `sendAdminExport` + rute admin + `/api/export-full` | `async function sendAdminExport` |

Setiap penanda terverifikasi: **ada di dalam rentangnya** dan **muncul hanya 1× di seluruh berkas**.

**Temuan penting yang menyertai:** rute **`/api/export-arkas` (server.js 3076-3094)** ternyata **tidak dikunci region mana pun** — sebuah lubang di jalur unduhan. Karena label *"export routes akun sekolah"* memang menyebut **routes**, region itu kini mencakup **ketiga** rute sekolah ⇒ lubangnya tertutup. Tumpang tindih dengan card 1 & card 2 (dan card 3 untuk region admin) **disengaja**: jalur unduhan kini terjaga **dua lapis**.

**Satu label diubah, dan ini disengaja:** *"payload export + header download (isi yang dikirim)"* → *"payload ekspor (payload / payloadArkas / payloadFull) — isi yang dikirim"*. Sebabnya: header permintaan (`'Content-Type': 'application/json'`) **menyatu di dalam `fetch`** pada region unduhan (baris 3516), bukan di blok payload. Kalau label dipaksa mencakup header, rentangnya harus menelan blok **TAHAPAN PROGRES** (3497-3513) yang justru **sengaja dibiarkan bebas** supaya indikator progres masih boleh disetel. Jadi labelnya yang diselaraskan — bukan rentangnya yang dipaksa.

**Pagar sesudah:** `--init` → **exit 0** · `--check` → **ZONA BEKU UTUH** · `--role-audit` → **LULUS** · `--school-guard` → **exit 0**.

**Jawaban jujur atas "kenapa dulu tidak terdeteksi":** bukan karena tidak ada yang memeriksa, tetapi karena **tidak ada satu pun alat yang bisa melihatnya**:

1. **`--check` tidak pernah bisa melihatnya.** Ia memverifikasi region dengan **mencari potongan** di dalam berkas, **bukan** memeriksa nomor barisnya. Selama potongan itu masih ada di suatu tempat, `--check` **hijau** — walau nomornya menunjuk kode yang sama sekali lain. Jadi setiap sesi yang menjalankan `--check` (dan itu yang selalu dijalankan sebelum menyentuh berkas beku) **mendapat lampu hijau yang benar untuk hal yang salah**.
2. **`--init` tidak pernah dijalankan lagi.** Hanya `--init` yang memeriksa nomor baris — dan ia menolak merekam kalau `mustInclude` tidak ada di rentangnya. Setelah 2026-09-24 alat ini diperbaiki (`template/current.xlsx` diperiksa struktur), baseline **sengaja tidak direkam ulang**, sehingga penolakan itu **tidak pernah terpicu**.
3. **Tidak ada alat yang memeriksa kecocokan label ↔ isi.** Ini yang paling menentukan: **label region tidak pernah divalidasi oleh apa pun**. Region tanpa `mustInclude` merekam apa pun yang ada di rentangnya — jadi salah sasaran bisa tersimpan dan lolos selamanya. Dari 12 region, **hanya 5** yang punya penanda sebelum hari ini; **ketujuhnya yang salah sasaran justru yang tanpa penanda**.
4. **Sesi-sesi sebelumnya tidak punya pemicunya.** Pekerjaan sebelumnya berfokus pada tugas tertentu (deploy KWITANSI, perapian tampilan) — tidak ada alasan menjalankan `--init` atau menyisir seluruh region satu per satu. Temuan ini muncul **hanya karena pemilik memerintahkan `--init` diperbaiki**, dan itu memaksa gua menelusuri **ke-12 region**, bukan satu.

Kesimpulan yang bisa dipegang: ini **lubang di alatnya**, bukan kelalaian sesi tertentu. Dan lubang itu **sudah ditutup hari ini**: **12 dari 12 region sekarang punya `mustInclude`**, sehingga pergeseran berikutnya akan **langsung ketahuan** saat `--init`. (Sisa yang masih mungkin lolos: `--check` tetap tidak memeriksa nomor baris — **bisa ditambah** kalau pemilik mau, lihat daftar tunggu keputusan.)

### 15.17 Kalimat sesi verifikasi dipendekkan + sisiran jurnal OAuth

**(a) Kalimat.** Permintaan: *"kalau sesi verifikasi lu ganti saja kalimat 'membuat/mendaftarkan' menjadi 'membuat' saja agar pendek dan tidak membuat logo dan judul hero naik keatas."*

`public/index.html`: *"Lengkapi dan verifikasi data sekolah sebelum membuat/mendaftarkan akun"* → **"Lengkapi dan verifikasi data sekolah sebelum membuat akun"**.

**Bukti terukur (viewport 1920×855, terang = gelap identik):**

| Elemen | Sebelum | Sesudah |
|---|---|---|
| Paragraf | 560 × **48** — **2 baris**, baris kedua hanya **"akun"** | 458,8 × **24** — **1 baris** |
| Blok teks (induk `<p>`) | 560 × **99,39** | 458,8 × **75,39** |
| `<h1>` | 560 × 42,39 @ y 22 | 458,8 × 42,39 @ y 26,3 |
| Logo | 84 × 84 @ y **29,69** | 84 × 84 @ y **22** |
| `div.verif-header` | tinggi 99,39 | tinggi **84** — ditentukan logo |

⇒ Baris **"akun" yang menggantung hilang**, dan header menyusut **15,4px** sehingga isi di bawahnya naik **15,4px**. Logo kini menjadi penentu tinggi header (84px) dan blok teks tercentang di tengahnya (26,3 + 75,39 ≈ 22 + 84).

**Tidak terpotong — diperiksa dengan angka, bukan tafsiran gambar:** `scrollWidth` **459** = `clientWidth` **459**; `Range.getBoundingClientRect().width` = 458,797 = `el.getBoundingClientRect().width` ⇒ **rata sampai tepi kanan, sisa ruang 0px**. Sisa 0px itu gua catat sebagai hal yang perlu diketahui: geometrinya kini pas di batas, sehingga kalau ukuran font atau `letter-spacing` diubah sedikit saja, kalimatnya akan membungkus lagi jadi 2 baris.

**(b) Naik ke produksi.** Daftar-masuk **1 berkas** (`public/index.html`), dipasang **atomik**; hash lokal = server **cocok**; titik balik `/srv/bosp-rollback/pre-kalimat-verifikasi-20260925.tar.gz` (12.161 byte). Diperiksa dari internet: `kertas-kerja.my.id` menyajikan **"…sebelum membuat akun"** dan **tidak lagi** memuat "mendaftarkan".

**(c) Sisiran jurnal OAuth.** Permintaan: *"sisir saja paling itu akun Super Admin yang login."* Hasil sisiran **seluruh** log nginx:

| | Nilai |
|---|---|
| Total panggilan `/auth/google/callback` | **42** (6 + 6 + 6 + 24 per berkas) |
| Pola yang GAGAL (500) | `?authuser=5&code=8%2F6E…` — nilai `iss`/`scope` **kacau** (mis. `iss=kPmVQ://TITjAnYS.cmgDAL.dPJ`), referer `accounts.google.com` |
| Pola yang BERHASIL | `?iss=https%3A%2F%2Faccounts.google.com&code=4%2F0A…` |
| Ciri khas yang gagal | datang dari **IP BERBEDA** dari pemilik, dan **beberapa detik sesudah** login sah (mis. 24 Sep 23:46:42 sah dari `103.152.232.240` → 23:46:48 gagal dari `114.4.160.138`) |

**Kesimpulan:** permintaan itu **bukan** kegagalan login akun Super Admin — nilai parameternya **bukan bentuk Google yang asli** (mirip URL asli yang diacak), dan datang dari IP lain. **Tidak ada sesi yang terbentuk** dari permintaan itu dan **tidak ada bukti akses tak sah**; dampaknya hanya (i) satu jawaban **500** dan (ii) baris galat di jurnal.

**Sebab 500-nya:** `server.js:2464-2465` memakai `passport.authenticate('google', { session: false, failureRedirect: '/?login=google-fail' })`. `failureRedirect` hanya menangani **kegagalan autentikasi** (`done(null,false)`), sedangkan `TokenError` **dilempar** (`done(err)`) sehingga naik ke penangan galat Express ⇒ **500**. **Menunggu keputusan pemilik:** tangkap galatnya lalu alihkan ke `/?login=google-fail` (kecil & aman) — gua tidak mengubahnya tanpa izin.

### 15.18 `--check` diperkuat: region salah sasaran kini terdeteksi lebih awal

**Permintaan pemilik:** *"--check diperkuat supaya ikut memeriksa nomor baris region (bukan hanya --init) — supaya pergeseran terlihat lebih awal? perkuat saja bro."*

**Akar yang ditutup.** Semua metode sebelumnya hanya bisa melihat *apakah potongan masih ada di berkas* — jadi region yang nomor barisnya sudah bergeser tetap dilaporkan **OK**. Hanya `--init` yang memeriksa nomor baris, dan `--init` jarang dijalankan. Akibatnya pergeseran **12 region** bisa lolos berpuluh sesi (lihat 15.16).

**Yang diubah:**
1. `init()` kini menyimpan **`mustInclude`** di tiap entri region di baseline (sebelumnya hanya disimpan di kode, tidak di baseline).
2. `check()` kini **sesudah** uji potongan juga menguji: apakah rentang `from`-`to` **saat ini** masih memuat penandanya? Kalau tidak → tambah satu kegagalan, dan **cetak letak sebenarnya** potongan itu.

Kalau salah sasaran, keluarannya:

```text
OK     region     public/app.js:600-700  (definisi kolom & mapping tabel (...))
GAGAL  SALAH SASARAN  public/app.js  (definisi kolom & mapping tabel (...))
       penanda wajib tidak ada di rentang 600-700: const DOC_SHEETS = new Set(
       potongannya sekarang ada di baris 739-791 -> perbaiki from/to di FROZEN_REGIONS, lalu jalankan --init
```

Baris `OK` pertama **bukan** kegagalan penulisan: itu memang uji potongan yang lama — dan ia **tetap hijau** justru karena itulah lubangnya. Bagian yang menangkap pergeseran adalah baris `GAGAL SALAH SASARAN`.

**Bukti dengan uji sengaja (bukan klaim).** Baseline **dicadangkan lebih dulu**, satu region dipatch ke rentang yang sengaja salah, `--check` dijalankan, lalu baseline **dikembalikan apa adanya**:

| Langkah | Hasil |
|---|---|
| Patch: `public/app.js` region `739-791` → `600-700` | — |
| `--check` pada keadaan yang sengaja salah | **GAGAL SALAH SASARAN** + petunjuk *"potongannya sekarang ada di baris 739-791"* · **exit 1** |
| Baseline dikembalikan (`739-791`) | — |
| `--check` lagi | **ZONA BEKU UTUH** · **exit 0** |

**Catatan jujur dari proses ini:** saat menulis perubahan, gua memakai konstanta `LF` yang **ternyata tidak ada** di berkas itu. `node --check` **lolos** (itu hanya memeriksa sintaks), tetapi kodenya akan **meledak saat dijalankan** (`ReferenceError`). Gua menangkapnya **sebelum menjalankan `--check`** dengan memeriksa kode karakter + mendaftar simbol yang dipakai, lalu menambahkan `const LF = String.fromCharCode(10)` — sengaja ditulis lewat `fromCharCode` supaya tidak bergantung pada escape backslash di berkas (pernah ada kejadian escape `\b` tersimpan sebagai backspace). Pelajaran yang sama seperti biasa: **"lolos syntax" bukan berarti "jalan"**.

**Pagar sesudah:** `--init` → **exit 0** ("18 file, 12 region") · `--check` → **ZONA BEKU UTUH**, 12 region **semuanya memuat penandanya** · `--role-audit` → **LULUS** · `--school-guard` → **exit 0**. Commit `a425c8f`.

**Yang MASIH belum diperiksa `--check`** (biar jelas batasnya): `--check` tidak membandingkan **isi** region dengan hash yang direkam — itu tetap tugas `--init`. Yang sekarang bisa ia lakukan: menangkap **nomor baris yang salah sasaran**, yang selama ini jadi jalan lolosnya.

### 15.19 Dua teks diubah: footer dan baris "Belum punya akun"

**(a) Footer.** `public/index.html:300`

| | Teks |
|---|---|
| Sebelum | `© 2026 Sistem Informasi Dana BOS. Semua hak dilindungi.` |
| Sesudah | `© 2026 Sistem Digital Administrari. Semua hak dilindungi.` |

Ditulis **persis** seperti yang pemilik tulis, termasuk kata **"Administrari"** — tidak dibetulkan sendiri menjadi "Administrasi" karena mengubah isi teks pemilik tanpa izin justru pernah jadi sumber kesalahan di proyek ini. Kalau memang salah ketik, perbaikannya satu perintah.

**(b) Baris "Belum punya akun".** `public/index.html:139`

| | Markup |
|---|---|
| Sebelum | `Belum punya akun? <button id="show-register" class="link-btn">Hubungi administrator</button>` |
| Sesudah | `Belum punya akun? Klik Login dengan Google atau Klik <button id="show-register" class="link-btn">di Sini</button>` |

**Soal "pungsi dari teks 'Hubungi administrator' lu pindahkan ke 'di Sini'":** frasa *"Hubungi administrator"* itu bukan tautan surel — ia **tombol `#show-register`** yang fungsinya **membuka formulir verifikasi/daftar**. Karena tombolnya **tetap elemen yang sama** dan hanya labelnya yang berubah, **fungsinya otomatis pindah** ke "di Sini". Sebelum mengubah, dipastikan lebih dulu bahwa `public/app.js` **tidak** bergantung pada teks tombol itu: ia hanya `classList.add/remove('hidden')` dan memasang satu `addEventListener('click', () => openRegisterMode(false))` (baris 1246, 1288, 1305, 1348, 1582).

**Uji fungsi (bukan asumsi):**

| Langkah | Hasil |
|---|---|
| Klik `#show-register` ("di Sini") | `.login-screen.register-mode` **ada** · `.verification-container` **terlihat** · tombol "Batal" ada |
| Klik `#btn-back-register` | `register-mode` hilang · form login kembali terlihat |

**Ukuran sesudah (viewport 1920×911):** baris itu **satu baris visual** — `div.login-card-footer` 378×15 — tombol "di Sini" 37,28×15, `color rgb(40,105,197)`, `cursor: pointer`. Terang dan gelap **identik** (layar login berlatar ilustrasi tetap, jadi tema hanya mengubah `body`). **0 galat console** · tema dikembalikan ke keadaan awal.

**Sisa pemakaian frasa "Hubungi administrator"** — **tidak diubah** karena tidak diminta: `public/app.js:1397` (pesan galat ketika Google belum dikonfigurasi di server) dan `public/panduan.html:276`. Kalau mau diseragamkan, tinggal bilang.

**Belum diunggah ke produksi** — menunggu perintah deploy.

### 15.20 Empat permintaan ditutup, lalu deploy: kicker 24px · typo footer · galat OAuth · penerbitan

**(a) Teks "SISTEM DIGITAL" diperbesar — `.login-hero-kicker` 16px → 24px.** Permintaan: *"udah cukup bro. mending lu naikan lagi ukuran font kalimat 'SISTEM DIGITAL'"*; untuk judul hero pemilik memilih **dibiarkan** (602px @ 52px, satu baris). Diuji lebih dulu di peramban pada 20 / 22 / 24px sebelum menulis:

| Ukuran | Tinggi kicker | Judul `y` | Blok brand | `.login-benefits` |
|---|---|---|---|---|
| 16px (asli) | 20 | 74 | 172,78 | y 709 |
| 20px | 24 | 78 | 176,78 | y **709** |
| 22px | 26 | 80 | 178,78 | y **709** |
| **24px (dipakai)** | **29** | **83** | **181,78** | y **709** |

⇒ Kicker tetap **satu baris** (tinggi 29px ≈ 24 × 1,2) dan **baris kartu di bawahnya tidak bergeser sama sekali** — celah brand→benefits menyerap pertumbuhan +9px. Tidak ada pergeseran horizontal (x dan lebar tetap). Mode gelap **identik** (layar login mempertahankan latarnya sendiri `rgb(248,251,255)`, jadi tema tidak menyentuh hero/footer). **0 galat console.**

**(b) Typo footer.** Pemilik memastikan *"Administrari"* itu **typo** ⇒ sekarang **`© 2026 Sistem Digital Administrasi. Semua hak dilindungi.`** Perlu dicatat sebagai kebiasaan kerja: teks itu sebelumnya ditulis **persis apa adanya** karena **mengubah isi teks pemilik tanpa konfirmasi** pernah menjadi sumber kesalahan di proyek ini — jadi menunggu satu kata konfirmasi lebih benar daripada menebak.

**(c) Galat OAuth — 500 menjadi pengalihan bersih.** `server.js`, rute `/auth/google/callback` (baris ±2464, **di luar** seluruh region beku — terbukti: `--check` hanya menandai `index.html` + `style.css`).

| | Kode | Perilaku |
|---|---|---|
| Sebelum | `passport.authenticate('google', { session:false, failureRedirect:'/?login=google-fail' })` | `failureRedirect` hanya menangani **kegagalan autentikasi**; galat yang **dilempar** (`TokenError`) naik ke penangan galat Express ⇒ **500** |
| Sesudah | callback kustom `passport.authenticate('google', {session:false}, (err,user) => …)` | galat **ditangkap** ⇒ `res.redirect('/?login=google-fail')`; jalur **sukses tidak berubah** (`req.user = user; next()`), jadi perilaku akun sekolah identik |

Ditambah `console.warn('[auth/google/callback] gagal:', err.message)` — **hanya pesan galat**, tanpa kode otorisasi (jangan sampai rahasia masuk jurnal).

**Bukti sebelum → sesudah:**

| | Permintaan | Jawaban |
|---|---|---|
| Lokal, kode lama | `/auth/google/callback?code=bogus&authuser=5` | `HTTP/1.1 500 Internal Server Error` |
| **Produksi, sesudah perbaikan** | sama | **`HTTP/1.1 302 Found` + `Location: /?login=google-fail`** |

Pagar: `--role-audit` → **LULUS** (hunk diklasifikasi *performa/umum — boleh SEMUA role*, 0 hunk UI tanpa gate) · `--school-guard` → **minta review manual** (itu perilaku normalnya untuk hunk tanpa penanda gate); **hasil review manual: AMAN** — perubahan terjadi **sebelum autentikasi**, tidak menambah/menghapus gating role, tidak mengubah jalur sukses, dan tidak membuka data. Satu-satunya perubahan perilaku adalah **500 → pengalihan bersih**.

**Celah yang perlu diketahui pemilik: TIDAK ADA satu pun uji di `scripts/` dan `docs/tests/` yang menyentuh `/auth/google/callback`, `passport`, atau `login=google-fail`** (hasil penyisiran). Jalur ini dijaga hanya oleh pembacaan kode + uji langsung. Kalau mau, bisa ditambah uji kecil yang memastikan callback dengan kode tidak sah menjawab **302**, bukan 500 — supaya tidak diam-diam rusak lagi.

**(d) Deploy.** Daftar-masuk dari perbandingan hash penuh: **146 berkas dibanding → 143 identik, 3 beda** (`public/index.html`, `public/style.css`, `server.js`). Dipasang **atomik** (unggah ke nama sementara → `chmod --reference` → `mv`) dengan mode terjaga (`server.js` tetap `rw-rw-rw-`, `index.html` `rw-r--r--`, `style.css` `rw-rw-r--`).

| Bukti | Hasil |
|---|---|
| Hash sesudah pasang | **146 / 146 cocok, 0 beda** |
| Titik balik | `/srv/bosp-rollback/pre-font-oauth-20260925.tar.gz` — 116.963 byte, memuat 3 berkas |
| Restart | `uptime_s` **75 → 4**, status **active** |
| Dari internet | judul **ADMINISTRASI SEKOLAH** · kicker **24px** · *"…sebelum membuat akun"* · *"…Klik Login dengan Google atau Klik di Sini"* · footer *"© 2026 Sistem Digital **Administrasi**. Semua hak dilindungi."* · callback palsu **302** |

Deploy ini sekaligus **menuntaskan gelombang tampilan sebelumnya** yang masih tertahan di laptop: header sesi verifikasi diperbesar, kartu Profil Sekolah, tema gelap panel profil, hero **3D 9 lapis**, dan kontras judul **Catatan**.

### 15.21 Kicker proporsional di layar sempit + uji kontrak untuk jalur OAuth

**Permintaan pemilik:** *"Mau dinaikkan proporsional juga, seesuaikan ukurannya saat layar diperkecil jangan dikunci dengan 1 ukuran"* · *"uji saja bro"*.

**(a) Kicker proporsional.** Hero ternyata hanya punya **dua** ukuran: dasar 52px/24px (judul/kicker) dan satu penimpa di `@media (min-width:601px) and (max-width:1200px)` sebesar 32px/**11px**. Rasio kicker terhadap judul karena itu **tidak konsisten**:

| Band lebar | Judul | Kicker SEBELUM | Rasio | Kicker SESUDAH | Rasio |
|---|---|---|---|---|---|
| ≤ 600px | 52px | 24px | 0,46 | 24px (tak diubah) | 0,46 |
| **601-1200px** | 32px | **11px** | **0,34** ✗ | **15px** | **0,47** |
| > 1200px | 52px | 24px | 0,46 | 24px (tak diubah) | 0,46 |

Hanya band tengah yang salah, jadi hanya band itu yang diubah. Band ≤600px **tidak perlu** disentuh karena judulnya di sana tetap 52px — rasionya sudah benar. Jadi hasilnya bukan "satu ukuran", melainkan **dua ukuran yang mengikuti breakpoint judulnya sendiri**.

**Bukti terukur — bukan tafsiran gambar.** Diukur di **dua lebar layar** dengan membuka **jendela baru** (jendela pemilik **tidak diubah ukurannya**):

| Sumber | Lebar | Kicker | Judul | Rasio |
|---|---|---|---|---|
| Jendela sekarang | 1920px | **24px** | **52px** | 0,4615 |
| Jendela baru (di-resize) | 1000px | **15px** | **32px** | **0,46875** |
| Aturan dasar `/style.css` | — | 24px | — | — |
| `@media (601-1200px)` di `/style.css` | aktif pada 1000px | 15px | — | — |

Jendela tambahan **ditutup** dan tidak ada perubahan paksa yang tertinggal.

**Catatan pilihan desain:** ini penskalaan **bertahap** (mengikuti breakpoint judulnya), bukan **mulus**. Kalau pemilik mau skalanya mulus di antara breakpoint, gantinya `clamp()` berbasis `vw` untuk kicker **dan** judul sekaligus — gua tidak melakukannya sendiri karena judulnya tidak diminta diubah, dan mengubah kicker saja dengan `clamp()` akan membuat rasionya melenceng di lebar tertentu.

**(b) Uji kontrak jalur OAuth.** Berkas baru `scripts/test-oauth-callback-contract.js` (gaya sama seperti uji kontrak lain di proyek ini) mengunci **5 syarat**:

1. rute `/auth/google/callback` ada;
2. memakai **bentuk callback kustom** `(err, user)` — inilah yang membuat galat yang dilempar bisa ditangkap;
3. cabang galat / tanpa user **mengalihkan** ke `/?login=google-fail`;
4. jalur **sukses tidak berubah**: `req.user = user` lalu `next()`;
5. **`failureRedirect:` tidak boleh kembali** ke rute itu.

**Lapisan kedua — perilaku sungguhan — sengaja TIDAK menyala secara bawaan**, hanya bila env `BOSP_TEST_BASE` diisi. Alasannya prinsipil: jawaban uji perilaku bergantung pada **proses yang sedang berjalan**, bukan pada kode di cakram — dan di proyek ini proses lama pernah memakai kode lama, sehingga uji seperti itu bisa memberi **alarm palsu tepat setelah suntingan backend**. Bawaan yang deterministik (kontrak sumber) + lapisan perilaku yang dijalankan sesuai kebutuhan itu pembagian yang jujur.

**Bukti ujinya benar-benar menjaga (uji regresi sengaja):**

| Langkah | Hasil |
|---|---|
| Pola lama dipasang kembali (**hanya** baris middleware) | — |
| Uji kontrak | **GAGAL**, pesannya tepat: *"rute harus memakai bentuk callback kustom (err, user) supaya galat yang dilempar bisa ditangkap"* |
| `server.js` dipulihkan dari cadangan | `git diff --exit-code -- server.js` → **bersih** (byte-identik dengan commit) |
| Uji kontrak lagi | **LULUS**, exit 0 |
| Lapisan perilaku ke produksi (`BOSP_TEST_BASE=https://kertas-kerja.my.id`) | **status 302 · `Location: /?login=google-fail`** |

**Dua catatan jujur dari proses penulisan uji ini:**

1. Uji itu **mula-mula gagal bukan karena bug** — melainkan karena **komentar penjelasan gua sendiri** di `server.js` memuat kata "failureRedirect". Pemeriksaannya diperketat menjadi `failureRedirect:` (sebagai kode), bukan sekadar kata di komentar.
2. Percobaan regresi **pertama** gua salah rancang: skripnya mengembalikan seluruh blok rute sehingga **ikut menghapus penangan suksesnya** — jadi yang teruji kerusakan yang berbeda (dan ujinya gagal pada syarat pembatas blok, bukan pada syarat yang dimaksud). Skrip diperbaiki agar **hanya middleware** yang dikembalikan, dan barulah gagal pada syarat yang tepat.

Dua hal di atas gua catat karena keduanya contoh nyata bahwa **uji juga perlu diuji** — uji yang lulus bisa lulus karena sebab yang salah.

**Pagar:** `--check` → **ZONA BEKU UTUH** · `--role-audit` → **LULUS** · `--school-guard` → **exit 0** · `public/style.css` + baseline ter-commit di `ada6389` · uji baru di `53a20cf`. **Perubahan CSS-nya belum diunggah ke produksi.**

### 15.22 Pindah laptop: bebas & aman — alat, runbook, dan satu temuan penting

**Permintaan pemilik:** *"sekarang lu atur supaya gua bisa pindah pindah laptop dengan bebas dan aman bro."*

#### (a) TEMUAN PALING PENTING — dokumen sekolah SUDAH ada di riwayat git

`git ls-files sample` menunjukkan **8 dokumen sekolah NYATA** ikut terlacak:

| Berkas terlacak | Keterangan |
|---|---|
| `sample/BKU KORANJI.pdf` (2,96 MB) · `sample/BHP KKORANJI.pdf` | BKU & BHP sekolah nyata |
| `sample/RKAS SDN KORANJI.pdf` · `sample/RKAS SDN KALIMEKAR.pdf` · `sample/RKAS SDN SIDAMEKAR.pdf` | RKAS tiga sekolah nyata |
| `sample/SAMPEL BKU SIDA.pdf` (2,59 MB) · `sample/SAMPEL BHP SIDA.pdf` · `sample/sample-bku-bhp.pdf` | dokumen contoh dari sekolah |

ditambah **63 gambar referensi** — total **72 MB** di dalam riwayat, dan itu ada di **seluruh 581 commit**.
Sebabnya: `.gitignore` **hanya** mengecualikan `/sample/*.xlsx`, sehingga PDF-nya ikut setiap commit sejak awal.

**Bersih (hasil pemeriksaan):** `data/` · `_private/` · `backup/` = **0 berkas terlacak**; `template/` = 7 berkas terlacak, **semuanya template KOSONG** (aset aplikasi, aman); `.env`, `Akun Admin.xlsx`, `template/current.xlsx` **tidak** terlacak.

**Yang sudah dikerjakan:** `.gitignore` menambah `/sample/*.pdf` — mencegah dokumen **baru** ikut lagi. Ini memuat komentar yang menunjuk ke runbook. **Berkas lama tetap ada di riwayat** sampai riwayat ditulis ulang.

**Pilihan untuk pemilik (belum diputuskan):**

| Pilihan | Perintah inti | Catatan |
|---|---|---|
| **A. Salinan riwayat ke perangkat sendiri — DISARANKAN** | `git clone --mirror . "<tujuan>\bosp-riwayat.git"` | Cadangan riwayat penuh **tanpa** menitipkan data sekolah ke pihak ketiga |
| B. Remote privat | `git remote add origin <url>` + `git push -u origin master` | Data sekolah ikut terunggah |
| C. Bersihkan riwayat | `git filter-repo` / BFG buang `sample/*.pdf`, force-push | Paling bersih, tetapi **menulis ulang 581 commit** |

#### (b) Supaya "BEBAS" — alat ter-commit dan TIDAK memaku jalur

| Alat | Gunanya |
|---|---|
| `npm run periksa-laptop` | daftar periksa laptop baru (Node vs `engines`, dependensi, `.env` + kunci wajib, `data/referensi`, `template/current.xlsx`, remote git, rahasia ter-commit, dokumen sekolah di riwayat, jalur absolut, zona beku) |
| `npm run siapkan-pindah -- --tujuan "<folder>"` | salin berkas non-git + **buktikan sha256** + manifest + petunjuk |
| `npm run banding-hash` | daftar-masuk deploy (lokal vs server) |
| `npm run periksa-region` · `npm run cari-region` | perawatan nomor baris 12 region zona beku |

Sebelumnya alat-alat ini hidup di `tmp/` yang **tidak dilacak git** — jadi hilang begitu pindah laptop. Sekarang di `scripts/` dan `scripts/deploy/`, didaftarkan di `package.json`, dan `engines.node >= 22` ditambahkan (laptop ini v22.23.2).

**Bukti tidak memaku jalur:** `node D:\tes\scripts\deploy\periksa-region.js` **dijalankan dari `D:\`** (di luar folder proyek) → tetap benar. Akar proyek dihitung dari lokasi berkas (`__dirname`).

#### (c) Runbook

`docs/PINDAH-LAPTOP.md` — ringkasan cepat, keadaan sekarang, **temuan §2**, daftar berkas yang tidak ikut git, kunci SSH, langkah lengkap untuk laptop lama & baru, daftar alat, **dampak ke server (tidak ada)**, dan daftar "jangan dilakukan". Didaftarkan di peta dokumen `docs/README.md`.

#### (d) Bukti alat dijalankan

| Yang dijalankan | Hasil |
|---|---|
| `siapkan-pindah` ke folder uji | **207 berkas · 243,46 MB · SEMUA COCOK (sha256)** + `MANIFEST-PINDAH.txt` + `CARA-PAKAI.txt`; folder uji dipindah ke **Recycle Bin** |
| `periksa-laptop` | **stabil 3×** → tepat **1** kegagalan: *remote git belum ada*. Melaporkan Node 22.23.2 · `.env` 13 kunci · `data/referensi` ada · `template/current.xlsx` 8,8 MB · rahasia ter-commit bersih · **PERINGATAN 8 dokumen sekolah** · **ZONA BEKU UTUH** |
| `periksa-region` | **SEMUA REGION SESUAI SASARAN (12 region)** |
| `cari-region` | 12 region: `dari-to` baru = lama, isi sama ⇒ tidak ada yang bergeser |
| `--check` | **ZONA BEKU UTUH** (18 berkas + 12 region + struktur) |

**Catatan kejujuran:** satu kali jalannya, `periksa-laptop` melaporkan **3** kegagalan. Gua uji ulang **3 kali berturut-turut** → semuanya **1** kegagalan, jadi angka 3 itu **transien** (efek lingkungan pada perintah gabungan saat itu), bukan cacat alat. Gua catat supaya tidak jadi teka-teki di kemudian hari.

#### (e) Dampak ke SERVER: tidak ada

Produksi tetap hidup dan **pengguna tidak ter-logout** — sesi disimpan di **server** (`/srv/bosp/data/sessions.json`), bukan di laptop. Yang berubah hanya **cara mengunggah**: kunci SSH harus ada di laptop baru, dan skrip bantu deploy kini **sudah ikut ter-commit** sehingga tidak perlu ditulis ulang.

#### (f) Koreksi catatan gua sendiri

Di balasan sebelumnya gua sebut `scripts/test-admin-export-sheet-cache.js` "memaku `D:\tes`" sebagai berkas yang perlu disesuaikan saat pindah. Setelah diperiksa, jalur itu ternyata **hanya ada di dalam komentar** (baris 81: *"hasil uji bisa mendarat di D:\tes dan mengotori working tree"*) — **bukan kode**. Jadi berkas itu **tidak** merusak portabilitas. Gua betulkan di sini supaya catatannya tidak salah.

#### (g) Zona beku tidak tersentuh

18 berkas zona beku **tidak** mencakup `package.json`, `.gitignore`, `docs/README.md`, maupun `scripts/` — jadi seluruh pekerjaan ini di luar zona beku, dan `--check` tetap **UTUH**. Commits: `902a0e0` (alat + runbook) · `8e16649` (pelindung `.gitignore`).

### 15.23 Deploy CSS kicker + salinan riwayat git (opsi A) — dan dua koreksi atas pemeriksaan gua sendiri

**Permintaan pemilik:** *"gua ikuti saran lu bro"* — menutup dua butir yang menunggu: deploy CSS kicker proporsional, dan pilihan **A** untuk riwayat git.

#### (a) Deploy kicker — 8 berkas

| Langkah | Bukti |
|---|---|
| Daftar-masuk | `package.json` + `public/style.css` (BEDA) dan **6 berkas baru**: `scripts/periksa-laptop.js`, `scripts/siapkan-pindah.js`, `scripts/test-oauth-callback-contract.js`, `scripts/deploy/banding-hash.js`, `scripts/deploy/periksa-region.js`, `scripts/deploy/cari-region.js` |
| Cara pasang | unggah ke nama sementara → jaga mode → **`mv`** (atomik) |
| Titik balik | `/srv/bosp-rollback/pre-kicker-css-20260925.tar.gz` (48.179 byte: `package.json` + `public/style.css`) |
| Hash sesudah pasang | **152/152 identik · 0 beda · 0 hanya-lokal · 0 hanya-server** |
| Restart | **TIDAK dilakukan** — `style.css` statis dibaca dari cakram tiap permintaan, bukan kode backend; jadi downtime dihindari tanpa mengorbankan kesegaran |
| Versi Node server | **v22.23.2** — **sama persis** dengan laptop ⇒ `engines.node >= 22` akurat untuk keduanya |

**Bukti dari dalam server:**

```text
ukuran style.css tersaji : 283486
aturan kicker 15px       : 1        <- .login-hero-kicker { font-size: 15px; }
verifikasi kalimat baru  : 1
footer Administrasi      : 1
```

**Bukti dari jalur publik** (`https://kertas-kerja.my.id/style.css`, berkas hasil pengambilan publik 273.938 byte):

```text
aturan kicker 15px ada : True
aturan kicker 24px ada : True
```

(Catatan: "sisa `font-size: 11px` = 29" yang muncul di pemeriksaan server itu **milik elemen lain** di stylesheet, bukan kicker — 11px milik kicker sudah tidak ada.)

#### (b) Salinan riwayat git — opsi A

```text
git clone --mirror . D:\bosp-riwayat.git
```

| Diperiksa | Hasil |
|---|---|
| Jumlah commit salinan vs asli | **584 = 584** |
| HEAD salinan vs asli | **`fc4a5cd…` = `fc4a5cd…`** |
| Ukuran | **761,27 MB** |
| Keutuhan objek | `git fsck --no-progress --connectivity-only` → **exit 0** |

**⚠️ Batasan yang harus dinyatakan apa adanya.** Laptop ini hanya punya `C:` (59,4 GB bebas) dan `D:` (41,1 GB bebas) — **keduanya disk lokal yang sama**, tidak ada USB/disk eksternal/Drive jaringan terpasang. Jadi salinan ini:

| Melindungi dari | TIDAK melindungi dari |
|---|---|
| salah hapus folder proyek | disk rusak |
| folder rusak | laptop hilang / dicuri |
| pemasangan ulang Windows di `C:` | bencana fisik |

⇒ **Masih perlu disalin ke USB/disk eksternal.** Catatan ini ditambahkan sebagai **§9 `docs/PINDAH-LAPTOP.md`** dan **pengingatnya sengaja ditinggal di NEXT ACTION** blueprint supaya tidak terlupa.

#### (c) Dua koreksi atas pemeriksaan gua sendiri

1. **Pemeriksaan CSS pertama SALAH.** Di PowerShell, `$hasil.Length` pada larik menghitung **jumlah baris** (bukan karakter), dan `.Contains()` pada larik membandingkan **utuh per elemen** — bukan pencarian bagian teks. Akibatnya dua pemeriksaan memberi **"False" palsu** dan sempat tampak seolah aturan 15px tidak tersaji. Diulang dengan menggabung teks lebih dulu (`-join`), dan hasilnya benar.
2. **`curl.exe` dari lingkungan ini sempat mengembalikan 0 karakter** untuk `style.css`, sehingga pembuktian dipindah ke **pemeriksaan dari dalam server** (`curl` di server, `wc -c`) ditambah **berkas hasil pengambilan publik**. Kesimpulannya tidak berubah — tetapi jalurnya harus benar dulu sebelum disimpulkan.

Keduanya contoh yang sama seperti sebelumnya: **alat ukur bisa memberi jawaban salah dengan yakin**, jadi hasilnya perlu diperiksa ulang dengan cara berbeda sebelum dipakai menyimpulkan.

#### (d) Commit

- `902a0e0` alat + runbook · `8e16649` pelindung `.gitignore` · `fc4a5cd` dokumen 15.22
- Dokumen 15.23 ini + baris keputusan + changelog + NEXT ACTION pada commit berikutnya

### 15.24 Set pindahan di drive `E:` — daftar lengkap, bundle riwayat, dan dua keterbatasan yang dinyatakan apa adanya

**Pertanyaan pemilik:** *"terus gimana kesimpulannya. apa saja yang harus gua salin ke drive E: untuk memindahkan project gua bro"*

#### (a) Tiga berkas akar yang sebelumnya TERLEWAT

Saat menyusun daftar, `git status --porcelain --ignored` menunjukkan **berkas akar proyek yang tidak masuk daftar** `siapkan-pindah.js`:

| Berkas | Ukuran | Kenapa penting |
|---|---|---|
| `APLIKASI SPPD 5.2 2025.xlsm` | 249.548 B | buku kerja acuan modul **SPPD** (modul berikutnya) |
| `KWITANSI LPJ 2024 BLENDUNG.xlsm` | 292.971 B | buku kerja acuan LPJ |
| `GAMBAR REFERECE KWITANSI.png` | 1.758.668 B | **gambar acuan kwitansi** — dirujuk `MEMORY.md` §5 dan dokumen proyek |

Tanpa ini, set pindahan **tidak lengkap**. Daftar alat diperbaiki (+ `tmp/` yang memuat bukti sesi yang dirujuk `docs/audit`).

#### (b) Alat diperbaiki: idempoten + bundle riwayat otomatis

1. **Idempoten** — berkas tujuan yang sha256-nya sudah sama **dilewati** (ditandai `COCOK*`), sehingga menjalankan ulang alat ini murah.
2. **Membuat `riwayat-git.bosp.bundle` otomatis** + memverifikasi dengan `git bundle verify`, dan **mencatatnya di manifest**.

**Kenapa bundle, bukan mirror?**

| | Bundle | Mirror |
|---|---|---|
| Ukuran | **391 MB** (410.165.812 B) | 761 MB |
| Kesegaran | selalu dibuat dari keadaan saat itu | bisa basi tanpa disadari |
| `FETCH_HEAD` | **tidak menyentuh sama sekali** | perlu, dan **gagal dibuat git di mesin ini** |

Yang terakhir itu nyata: `git --git-dir=<salinan> remote update` di **kedua** salinan gagal dengan
*"cannot open '<dir>/FETCH_HEAD': Permission denied"* — padahal uji tulis Node di folder yang sama **berhasil**. Jadi masalahnya spesifik pada cara git membuat berkas itu, bukan izin folder. Bundle melewati seluruh persoalan itu.

#### (c) Hasil akhir

```text
E:\bosp-pindah\     302 berkas · 658,22 MB · SEMUA COCOK (sha256)
   ├─ riwayat-git.bosp.bundle      410.165.812 B   "records a complete history"  HEAD e5d509c
   ├─ .env · data\ · template\ · _private\ · backup\ · sample\ · tmp\
   ├─ Akun Admin.xlsx · APLIKASI SPPD 5.2 2025.xlsm
   ├─ KWITANSI LPJ 2024 BLENDUNG.xlsm · GAMBAR REFERECE KWITANSI.png
   ├─ MANIFEST-PINDAH.txt
   └─ CARA-PAKAI.txt               (kini memuat langkah restore dari bundle)
```

⇒ **Satu folder itu sudah memuat kode + riwayat + seluruh data non-git.** Yang di luar hanya
`node_modules/` (cukup `npm install`) dan **kunci SSH** (dipindah terpisah — sengaja tidak disalin alat).

**Langkah di laptop baru:**

```text
mkdir bosp ; cd bosp
git clone "E:\bosp-pindah\riwayat-git.bosp.bundle" .
npm install
:: salin seluruh isi E:\bosp-pindah ke folder ini
:: pasang kunci SSH ke %USERPROFILE%\.ssh\bosp_vps2
npm run periksa-laptop      -> harus SIAP
```

#### (d) Dua salinan lama BASI — boleh dihapus

| Folder | Ukuran | Keadaan |
|---|---|---|
| `D:\bosp-riwayat.git` | 761 MB | HEAD `fc4a5cd` — **ketinggalan 1 commit** |
| `E:\bosp-riwayat.git` | 761 MB | HEAD `fc4a5cd` — **ketinggalan 1 commit** |

Keduanya **tidak bisa disegarkan di tempat** (FETCH_HEAD), dan sudah **digantikan bundle** yang lebih
kecil dan terkini ⇒ **boleh dihapus keduanya, hemat ±1,5 GB**. Gua **tidak** menghapusnya sendiri
karena itu tindakan merusak pada drive pemilik — cukup bilang saja.

#### (e) Yang BELUM bisa dipastikan — dinyatakan apa adanya

Pertanyaan pentingnya: **apakah `E:` melindungi dari disk rusak?** Gua **tidak bisa memastikannya**:

```text
fsutil fsinfo drivetype C: -> Fixed Drive
fsutil fsinfo drivetype D: -> Fixed Drive
fsutil fsinfo drivetype E: -> Fixed Drive     <- bisa partisi, bisa juga disk/USB eksternal
Get-Disk / Get-Partition / Get-Volume / Win32_DiskDrive  ->  Access denied (butuh admin)
```

Karena `E:` bukan *Removable* (jadi bukan flashdisk biasa) tetapi juga bisa berupa **disk/USB
eksternal** (yang memang terbaca *Fixed*), **status fisiknya belum terbukti**.

⇒ **Pemilik perlu memeriksa `diskmgmt.msc`**: kalau `D:` dan `E:` berada di **baris Disk yang sama
(Disk 0 / Disk 1)**, maka salinan ini **belum** melindungi dari disk rusak dan perlu disalin lagi ke
perangkat lain. Gua tidak menyimpulkan seolah sudah aman, karena memang belum terbukti.

**Commit:** `scripts/siapkan-pindah.js` (idempoten + bundle) · `docs/PINDAH-LAPTOP.md` §10 · changelog + NEXT ACTION + baris keputusan pada commit berikutnya.

### 15.25 Kepastian perangkat: `E:` adalah SSD eksternal

**Keterangan pemilik (2026-09-25):** *"drive E: itu ssd eksternal yang gua colokan ke laptop. jadi bukan USB/Flashdisk"*

Ini **menutup butir terakhir yang belum terbukti** di §15.24(e). Sebelumnya gua **tidak bisa memastikan** status fisik `E:` — semua kueri penyimpanan *Access denied* tanpa hak admin, dan `fsutil` melaporkan `C:`, `D:`, `E:` semuanya *"Fixed Drive"* (yang tidak membedakan partisi internal dari SSD/USB eksternal). Gua sengaja **tidak** menyimpulkan seolah sudah aman saat itu.

**Dengan keterangan ini, penilaiannya berubah:**

| Melindungi dari | Sebelum keterangan | Sesudah keterangan |
|---|---|---|
| salah hapus folder proyek | ✅ | ✅ |
| pemasangan ulang Windows di `C:` | ✅ | ✅ |
| **kerusakan disk internal laptop** | ❓ belum terbukti | ✅ **terbukti** |
| **laptop hilang / dicuri** | ❓ | ✅ (selama SSD tidak ikut hilang) |
| kebakaran / lonjakan listrik | ❌ | ⚠️ sebagian — tetap ada risiko bila SSD terus tercolok |

⇒ `E:\bosp-pindah` (302 berkas · 658,22 MB · semua cocok sha256, memuat **kode + riwayat + seluruh data non-git**) adalah **salinan yang sah di perangkat terpisah**.

**Sisa satu hal praktis:** dua salinan lama **BASI** — `D:\bosp-riwayat.git` dan `E:\bosp-riwayat.git` (masing-masing 761 MB, HEAD `fc4a5cd`, ketinggalan 1 commit) — **boleh dihapus** (hemat ±1,5 GB); keduanya sudah digantikan `riwayat-git.bosp.bundle` (391 MB, HEAD `e5d509c`, diverifikasi git). Gua tidak menghapusnya sendiri karena itu tindakan merusak pada drive pemilik.

**Saran operasional yang gua tambahkan:** sesekali **cabut SSD-nya** dari laptop. Selama terus tercolok, satu insiden (maling, kebakaran, atau lonjakan listrik) bisa menghabiskan laptop **dan** salinannya sekaligus.

**Diperbarui:** `docs/PINDAH-LAPTOP.md` §10 (paragraf "belum bisa dipastikan" ditandai sudah dipastikan, dan paragraf saran `diskmgmt.msc` dinyatakan tidak berlaku lagi) · changelog + NEXT ACTION + baris keputusan pada commit berikutnya.

### 15.26 Checklist pindah ke PC baru — dan satu sifat penting: salinan jadi basi selama masih bekerja

**Permintaan pemilik:** *"sekarang buatkan langkah perpindahannya dengan jelas bro. dan sementara gua masih menggunakan laptop ini untuk melanjutkan projectnya. sambil menunggu rakit PC nya jadi."*

Dibuat **`docs/CHECKLIST-PINDAH-PC.md`** — langkah yang bisa dicentang, 4 fase, ditautkan dari
`PINDAH-LAPTOP.md` (sebagai rujukan/detail) dan dari peta `docs/README.md`:

| Fase | Isi |
|---|---|
| **0 — sambil menunggu PC jadi** | kerja seperti biasa + kebiasaan **menyegarkan salinan SSD** tiap kemajuan penting |
| **1 — di laptop lama saat PC siap** | pastikan `git status` bersih → **segarkan salinan + bundle** (wajib `SEMUA COCOK`) → siapkan kunci SSH ke flashdisk terpisah → cabut SSD |
| **2 — di PC baru** | Node 22 → `git clone` dari bundle → `npm install` → salin isi folder pindahan → pasang kunci SSH → `periksa-laptop` (**wajib `SIAP`**) → `npm start` |
| **3 — verifikasi akhir** | `--check` **ZONA BEKU UTUH** → `banding-hash` sebelum deploy pertama → deploy pakai prosedur biasa (titik balik dulu) |

**Sifat penting yang ditutup checklist ini.** Karena proyek **masih dikerjakan di laptop ini**,
salinan di SSD **menjadi basi seiring waktu** — dan itu **sudah terjadi**: bundle salinan di `e5d509c`
(**commit ke-585**), sedangkan repo sekarang **commit ke-588** (tertinggal 3). Salinan basi **tidak merusak
apa pun**; yang berbahaya adalah **lupa menyegarkan tepat sebelum pindah**. Karena itu:

- **Fase 0** menjadikan penyegaran sebagai kebiasaan, bukan kejutan di akhir;
- **Fase 1 nomor 2** **mewajibkan** penyegaran tepat sebelum pindah, dan **berhenti** kalau hasilnya bukan `SEMUA COCOK`;
- alatnya **idempoten** (berkas yang sha256-nya sama dilewati, ditandai `COCOK*`), jadi menyegarkan berulang itu **murah**.

**Keadaan yang dikonfirmasi pemilik dan diverifikasi:**

| Hal | Bukti |
|---|---|
| SSD eksternal **dipindah/dicabut** setelah dipakai | drive `E:` **tidak terpasang** saat diperiksa |
| Kedua `bosp-riwayat.git` yang basi **dihapus** | `D:\bosp-riwayat.git` → **sudah tidak ada**; yang di `E:` tidak bisa diperiksa karena SSD tercabut |
| Repo | **588 commit**, working tree bersih |

**Ditambahkan juga:** saran **"pilih SATU mesin untuk deploy"** setelah pindah, supaya tidak ada dua
versi yang saling menimpa, dan pengingat bahwa peringatan *"8 dokumen sekolah di riwayat git"* pada
`periksa-laptop` itu **wajar, bukan kegagalan**.

### 15.27 Pemeriksaan salinan SSD (baca-saja) — hasilnya terbagi dua, dan daftar yang disalin manual

**Permintaan pemilik:** *"coba bro cek ssd eksternal gua apa sudah yang terbaru? dan yang disalin manual itu file/folder mana kalau dilaptop ini menjalankan perubahan."*

**Cara (sengaja baca-saja — tidak menulis satu byte pun ke SSD):** hash sha256 tiap berkas non-git di
laptop dibandingkan dengan `MANIFEST-PINDAH.txt` di `E:\bosp-pindah`; ref bundle dibaca dengan
`git bundle list-heads`; "berkas terlantar" dihitung sebagai **semua berkas proyek − berkas terlacak git − daftar salinan**.

#### Jawaban 1 — apakah salinan SSD sudah terbaru? **Terbagi dua**

| Bagian | Keadaan |
|---|---|
| **Berkas non-git** (yang disalin manual) | ✅ **SUDAH TERBARU** — **301/301 identik (sha256)**, **0 `BEDA`**, **0 hilang** |
| **Riwayat git** (`riwayat-git.bosp.bundle`) | ⚠️ **TERTINGGAL 3 commit** — bundle `e5d509c` = **commit ke-585**; laptop `c13118e` = **commit ke-588** |
| Isi yang tertinggal | `7a77eec` (set pindahan) · `4c7de5e` (kepastian `E:`) · `c13118e` (checklist pindah) — **semuanya dokumen** |
| Sambungan riwayat | ✅ `e5d509c` **masih leluhur `HEAD`** (`git merge-base --is-ancestor` = ya) ⇒ clone dari bundle lalu lanjut **mulus, tidak bercabang** |
| Berkas baru di laptop | **12**, **semuanya di `tmp/`** (buangan sesi: skrip + potongan dokumen) ⇒ tidak penting |

⇒ Menyalin bundle sekarang = **kehilangan 3 commit dokumen pindahan** (termasuk `CHECKLIST-PINDAH-PC.md`).
Itu sebabnya **FASE 0/1** di checklist mewajibkan penyegaran tepat sebelum pindah.

**Koreksi atas catatan gua sendiri (penting supaya tidak salah lagi).** §15.26 dan baris keputusan
*Checklist langkah pindah* sempat menulis "salinan dibuat saat **584** commit, repo sekarang **587**".
Yang benar: **585 → 588**. Angka **584 itu milik mirror lama** `D:\bosp-riwayat.git` (HEAD `fc4a5cd`),
dan `fc4a5cd` memang **induk** dari `e5d509c` — jadi 584 benar **untuk mirror itu**, salah kalau
dilekatkan ke bundle SSD. Sudah dibetulkan di §15.26 (`commit ke-585` / **588 commit**) dan di
baris keputusan + NEXT ACTION. Selisihnya tetap **3 commit** — angka itulah yang berpengaruh.

#### Jawaban 2 — berkas/folder mana yang disalin MANUAL?

**Aturannya sederhana:** apa pun **di luar** 11 butir di bawah ini **lewat git** (⇒ ikut bundle);
apa pun **di dalamnya** **tidak dilacak git** (⇒ disalin manual).

| Butir | Berkas | Ukuran | Terakhir berubah |
|---|---|---|---|
| `.env` | 1 | 0,00 MB | *(rahasia: Supabase · Google · Midtrans)* |
| `data/` | 9 | 0,47 MB | 2026-09-24 17:53 |
| `template/` | 8 | 49,17 MB | 2026-09-24 10:08 |
| `_private/` | 95 | 29,12 MB | 2026-09-19 16:57 |
| `backup/` | 18 | 69,47 MB | 2026-09-17 16:11 |
| `sample/` | 75 | 95,21 MB | 2026-09-21 18:11 |
| `tmp/` | 104 | 21,41 MB | 2026-09-25 05:24 |
| `Akun Admin.xlsx` | 1 | 0,01 MB | — |
| `APLIKASI SPPD 5.2 2025.xlsm` | 1 | 0,24 MB | — |
| `KWITANSI LPJ 2024 BLENDUNG.xlsm` | 1 | 0,28 MB | — |
| `GAMBAR REFERECE KWITANSI.png` | 1 | 1,68 MB | 2026-09-23 11:26 |
| **TOTAL** | **314** | **267,07 MB** | |

**Tetapi tidak semuanya hidup.** Diukur dari waktu ubah — inilah yang **bergerak kalau laptop ini dipakai**:

| Bagian | Kapan bergerak |
|---|---|
| `data/sessions.json` | **setiap login** |
| `data/kwitansi/*.json` + `data/kwitansi/logo/*.png` | **setiap kwitansi dibuat/diunggah** |
| `data/referensi/kode-*.json`·`.csv` | bila daftar kode diubah |
| `template/current.xlsx` | **buku kerja hidup** — ditulis aplikasi |
| `template/backups/`·`versions/`·`registry.json` | bila admin menyimpan template |
| `backup/` | bila backup dijalankan |
| `_private/srv-run.log` | saat server jalan |
| `tmp/` | **buangan sesi kerja gua** (bukan data proyek) |
| `.env` · `sample/` · 2 `.xlsm` acuan · gambar acuan · `Akun Admin.xlsx` | **statis** |

Catatan kecil: **78 berkas di dalam folder salinan ternyata juga dilacak git** (71 di `sample/`,
7 di `template/`) ⇒ berkas-berkas itu ikut **dua jalur** (bundle **dan** salinan manual). Tidak berbahaya,
hanya berarti salinan manual adalah **himpunan lebih besar** dari yang benar-benar perlu.

#### Temuan baru — 110 berkas **TERLANTAR**

Berkas yang **tidak dilacak git** **dan** **tidak ada di daftar salinan** ⇒ **tidak akan ikut pindah ke mana pun**.

| Kelompok | Jumlah | Penilaian |
|---|---|---|
| `node-compile-cache/` | 69 | cache Node — **bisa dibuat ulang**, abaikan |
| `docs/` | 16 | ⚠️ **bukti yang dirujuk dokumen audit** (`docs/evidence/ui-17-ui-09/*.png` · `docs/tests/evidence/verifikasi-uraian-kunci-2026-09-20/*`) ⇒ kalau hilang, rujukan AUDIT jadi menggantung |
| akar proyek | 16 | skrip coret-coretan gua (`app68.js`·`audit.js`·`dump_sheet.js`·`measure_*.js`) + **`bosp-deploy.tar.gz`** + tangkapan layar + `restore.log`/`scp-bosp.log` |
| `supabase/` | 2 | ⚠️ `seed-all-schools.sql` · `seed-purwadadi.sql` — **sengaja** di-`gitignore` (memuat PII), tapi **tidak disalin juga** ⇒ hilang tanpa jejak |
| `scripts/` | 3 | `_audit_xlsx_*.py`·`_inspect_xlsx_cells.py` — skrip periksa sekali pakai |
| `temp/` | 2 | unggahan sementara (gambar) |
| `kgok-31209235/` | 2 | 🔴 **kunci privat `bosp_vps`** — lihat di bawah |

#### 🔴 Temuan keamanan — kunci privat basi di dalam proyek

`kgok-31209235/` memuat pasangan kunci: **`bosp_vps` (privat, 444 byte)** dan `bosp_vps.pub`
(**0 byte — rusak**). Dibandingkan dengan kunci yang aktif dipakai deploy:

| Kunci | Ukuran | sha256 (16 pertama) | Status |
|---|---|---|---|
| `kgok-31209235/bosp_vps` (proyek) | 444 byte | `5f05f75e00227c2c` | **basi** — tidak cocok dengan kunci aktif mana pun |
| `~/.ssh/bosp_vps` | 444 byte | `6cdab4576dc0e8f0` | basi (kunci lama) |
| **`~/.ssh/bosp_vps2`** | **399 byte** | `602b41360f8578f4` | ✅ **kunci aktif** (dipakai deploy) |

⇒ Kunci di folder proyek itu **kunci lama yang sudah digantikan `bosp_vps2`**, dan `.pub`-nya rusak.
Karena **tidak** dilacak git **dan tidak** masuk daftar salinan, ia **tidak akan ikut pindah** — tetapi
**kunci privat tidak layak bergeletakan di dalam pohon proyek**. Gua **tidak menghapusnya sendiri**:
itu tindakan merusak pada berkas pemilik ⇒ **menunggu keputusan**.

#### Menunggu keputusan pemilik

1. **`supabase/seed-*.sql` + `docs/**/evidence/`** (16 berkas bukti rujukan audit) — tambahkan ke daftar salinan?
2. **`kgok-31209235/`** (kunci privat basi) — hapus?
3. **Mode `--periksa` (baca-saja)** pada `siapkan-pindah.js` — supaya pemeriksaan seperti ini bisa
   dijalankan sendiri **tanpa** ikut menyegarkan salinan?

### 15.28 TEMUAN SERIUS — dua dokumen acuan kehilangan isi, dan penandanya **tidak terlihat** saat dirender

**Ditemukan tak sengaja 2026-09-25**, saat memeriksa ujung `BOSP-PROJECT-CANONICAL-PLAN.md` untuk menambah changelog.

#### Apa yang terjadi

Dua dokumen **acuan utama** proyek memuat **penanda mesin** yang menggantikan isi nyata:

| Berkas | Baris | Penanda | Isi yang hilang | Masuk repo sejak |
|---|---|---|---|---|
| `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` | 89 | `<omitted chars="2412" />` | **2.412 karakter** — baris keputusan **63, 64, 65** | commit `85988ed` (2026-09-16) |
| `BOSP-PROJECT-CANONICAL-PLAN.md` | 1409 | `<omitted chars="2513" />` | **2.513 karakter** — sisa baris changelog **2026-09-24** | commit `48bf458` (2026-09-24) |

**KENAPA TIDAK ADA YANG MELIHAT SELAMA 9 HARI:** `<omitted chars="…" />` berbentuk **tag HTML**.
Saat Markdown dirender, tag itu **dibuang tanpa jejak** ⇒ yang tampil **baris kosong**, dan mata
membacanya sebagai *"oh, cuma jarak antar-bagian"*. Bukan teks yang aneh, melainkan **tidak ada teks** —
jadi tidak ada yang terasa janggal. Ini bukan kelalaian pemilik; ini cacat yang **menyembunyikan dirinya sendiri**.

#### Cara memastikan (bukti, bukan dugaan)

1. `git rev-list --reverse HEAD -- <berkas>` → periksa **tiap** revisi: jumlah baris, ukuran, jumlah penanda,
   dan apakah **baris terakhir** memuat penanda.
2. Pada `48bf458` (PLAN): **3 baris ditambahkan, 0 dihapus** ⇒ penanda **DISISIPKAN**, bukan menggantikan isi lama.
   Baris pertama yang disisipkan panjangnya **2.124 karakter** dan **berakhir di tengah kalimat** — `**(d) "`.
   ⇒ **sisa** 2.513 karakter itulah yang digantikan penanda.
3. Pada `85988ed` (DAFTAR): **13 ditambahkan, 8 dihapus** — tetapi **kedelapan baris yang dihapus bukan**
   isi keputusan 63–65 (yang dihapus adalah judul B.1, teks bagian D, dan ringkasan). ⇒ baris 63–65
   **memang tidak pernah ditulis**; penanda disisipkan sebagai gantinya.

⇒ **Isi itu tidak pernah ada di repo** — tidak bisa dipulihkan dari riwayat. Yang **masih ada** adalah
**substansinya**, di berkas lain.

#### ⚠️ Satu kesalahan penyelidikan yang gua buat dan perbaiki sendiri

Pemeriksaan pertama gua menyimpulkan *"penanda sudah ada sebelum commit itu"* — **salah**. Sebabnya:
`execSync` di Windows menjalankan **`cmd.exe`**, dan di `cmd` karakter **`^` adalah escape** ⇒
perintah `git diff <rev>^ <rev>` yang gua kirim dari dalam skrip **diam-diam berubah** menjadi
`git diff <rev> <rev>` ⇒ diff sebuah commit dengan dirinya sendiri = **kosong**, dan gua salah membacanya.
Diperbaiki dengan memakai **`~1`**. Pelajaran: **jangan pakai `^` di dalam perintah yang dijalankan lewat `cmd.exe`.**

#### Substitusi yang dipasang (bukan karangan, hanya penunjuk)

Kedua penanda **diganti dengan catatan yang KELIHATAN** (emoji ⛔ + teks) yang menyebut: berapa karakter
yang hilang · apa isinya · commit & tanggalnya · **dan di mana substansinya masih bisa dibaca**:

| Berkas | Substitusi menyebut sumber |
|---|---|
| DAFTAR (baris 89, kini satu baris tabel **63–65**) | butir **B.1 nomor 13, 14, 15** dan **bagian D nomor 6** di berkas yang sama + pesan commit `85988ed` |
| PLAN (baris 1409, kini blok kutipan) | `docs/audit/AUDIT-GABUNGAN.md` bagian **15** dan `docs/SCOPE-GABUNGAN-BOSP.md` **K.12 / B.9** |

**Yang gua TIDAK lakukan:** menulis ulang isi yang hilang seolah-olah itu teks asli. Itu **mengarang**,
bukan memulihkan. ⇒ **menunggu keputusan pemilik.**

#### Sisir menyeluruh (supaya tidak ada yang terlewat)

Diperiksa **semua** berkas teks proyek (`*.md` · `*.js` · `*.json` · `*.html` · `*.css` · `*.txt` · `*.sql` · `*.py` · `*.yml/.yaml`),
di luar `node_modules` · `.git` · `node-compile-cache`:

⇒ **hanya dua berkas itu**. **Tidak satu pun berkas kode** yang terkena (`public/` · `lib/` · `scripts/` · `server.js` bersih).
Jadi **kemampuan aplikasi tidak terpengaruh** — yang rusak **dokumen**, bukan program.

#### Menunggu keputusan pemilik

1. **Tulis ulang** baris keputusan 63–65 dan sisa baris changelog 2026-09-24 dari sumber di atas
   (gua susun, pemilik periksa), **atau** biarkan dengan catatan penunjuk seperti sekarang?
2. **Pasang penjaga** supaya ini tidak bisa terjadi lagi tanpa ketahuan — mis. aturan di suite uji yang
   **GAGAL bila ada berkas dokumen memuat `<omitted chars`**. Gua sarankan **ya** (murah, sekali pasang)?
   ⚠️ Catatan untuk yang memasangnya: penjaga **harus mengabaikan kemunculan di dalam backtick**, sebab
   catatan pengganti di §15.28 ini **sendiri menyebut** penandanya (supaya bisa dibicarakan). Yang dicari
   adalah kemunculan **telanjang** — sebuah baris yang **isinya hanya** penanda itu.

### 15.29 Scope modul SPPD disusun — berkas acuan dibedah ulang sampai tuntas

**Perintah pemilik (2026-09-25):** *"sekarang lu pelajari dulu scope SPPD biar sekali jadi pemasangannya."*
Sebelumnya pemilik juga menegaskan salinan pindahan **ditunda**: *"nanti saja salin file perpindahannya agar sekalian
karena gua masih menggunakan laptop ini."* ⇒ tidak ada kunci SSH / SSD yang disentuh di gelombang ini.

#### Mengapa dibedah ULANG

Bedah pertama (2026-09-22) disimpan di **`tmp/`** dan **hilang** — `tmp/` adalah ruang kerja sementara.
Bedah ulang dijalankan dari nol dengan **membuka `.xlsm` sebagai arsip ZIP dan membaca XML mentahnya**
(`tmp/sppd_dump.js` · `sppd_analyze.js` · `sppd_cross.js` · `sppd_report.js`) — **tanpa `exceljs`**, supaya
yang dibaca benar-benar nilai di berkas, bukan hasil tafsir pustaka.

| Hal | Nilai |
|---|---|
| Berkas | `APLIKASI SPPD 5.2 2025.xlsm` — **249.548 byte** (tidak berubah sesudah pembacaan) |
| SHA-256 | `EB75C3E5C35C58E098EB89C721DC5116E82447E8656BB37ADC3B76077B5046BB` |
| Isi terbaca | 6 lembar · **24 defined name** · **1.148 sel berrumus** · **650 rumus lintas-lembar** · 622 shared string |
| Tidak terbaca | `xl/vbaProject.bin` (**31.744 byte**, kode makro VBA) — **tidak menghalangi**, karena tata letak & aturan hitungnya terbaca dari rumus |
| Hasil | **`docs/analysis/BEDAH-APLIKASI-SPPD-5.2-2025-2026-09-25.md`** — **3.987 baris, masuk repo** |

**Pelajaran yang langsung dipakai:** bahan sepenting itu **tidak boleh tinggal di `tmp/`**. Bedah ulang
sengaja **dipindahkan ke `docs/`** dan **masuk repo**, supaya tidak hilang lagi seperti yang pertama.

> ⚠️ **Catatan mutu berkas bedah:** **isi & angkanya sudah terverifikasi** (jumlah sel berrumus tiap lembar
> cocok dengan hitungan langsung dari XML). Yang **cacat hanya penyajiannya**: §11 menampilkan 0 rumus
> bersama (yang benar: Data sppd **108** · Daftar Penerima SPPD **5** · total **113**), §10 punya satu baris
> berlabel keliru, §12 menampilkan `=` ganda, dan sebagian em dash tampil `â€”`. **Huruf rusak itu hanya di
> berkas laporan**, **bukan** di `.xlsm` pemilik. Catatan ini dipasang **di dalam berkasnya** supaya pembaca
> berikutnya tidak salah paham.

#### Fakta keras yang jadi dasar pembangunan

| Hal | Nilai |
|---|---|
| Area cetak | **`Cetak SPPD!$A$4:$Y$177`** (portrait, rata tengah) · **`Daftar Penerima SPPD!$A$3:$K$26`** (landscape, skala 83%) |
| **Tiga dokumen dalam SATU lembar** | **SPPD** baris **10–59** · **SURAT TUGAS** baris **63–107** · **LAPORAN PERJALANAN DINAS** baris **124–175** |
| **Lama perjalanan** | `Cetak SPPD!N25` = `="a."&O27-O26+1` — `O26` berangkat · `O27` kembali |
| Tabel utama | `Table2` = `Data sppd!A4:Q58` — **17 kolom**, 1 header + **54 baris data** |
| Daftar pegawai (di berkas) | `Table3` = `Data sppd!S4:V19` — `Nama` · `NIP` · `Golongan` · `Jabatan` |
| Identitas | lembar `Menu` `I7:I21` → `nsekolah` · `npsn` · `alamat` · `telp` · `pos` · `kel` · `kec` · `kab` · `dinas` · `upt` · `ks` · `nipks` (+ Bendahara `I20`/`I21`) |
| Validasi data | `Menu!B12:G12` = `"Kelurahan,Desa"` · `Menu!B14:G14` = `"Kabupaten,Kota"` · `Data sppd!U5:U19` = daftar golongan · `Data sppd!D5:D58` = daftar pegawai |

#### Temuan yang menghemat pekerjaan

Lembar **`Data Daftar Penerima`** punya **432 rumus** — dan **semuanya** salinan langsung dari `Data sppd`
(`='Data sppd'!G5`, `!D5`, `!C5`, `!O5`, `!F5`, `!P5`, `!M5`, `!B5`; 8 rumus × 54 baris). Fungsinya cuma
**tabel bantu** supaya `INDEX/SMALL/IF` bisa menyaring per nomor surat. ⇒ **lembar itu tidak perlu dibuat**;
penyaringan cukup dikerjakan **di JavaScript**.

**Beban menyusut dari 6 lembar jadi 3 hal:** *daftar pegawai* · *data SPPD* · *cetakan*.

**Yang sudah ada di aplikasi dan langsung dipakai:** 169 kode kegiatan (`data/referensi/kode-kegiatan.json` —
**`07.05.06.` ADA**) · 279 kode rekening (**`5.1.02.04.01.0003` ADA**) · identitas sekolah (`schools`) ·
kabupaten & kecamatan · **logo sekolah** (dari modul KWITANSI) · seluruh pola modul KWITANSI.

#### Koreksi terhadap rujukan lama

`SCOPE-GABUNGAN-BOSP.md` **V.3** menulis kode kegiatan **`06.05.14.`**. Berkasnya **benar-benar memakai
`07.05.06.`** (`Data sppd!N5` → `'BKU SPPD'!B9`). **Keduanya ada** di daftar acuan aplikasi, jadi tinggal
dipilih — tetapi catatan lamanya **keliru** dan sudah ditandai di V.13.

#### Enam cacat berkas acuan yang SENGAJA tidak ditiru

1. kolom **`PPh 23*` tak pernah berisi** — tidak punya rumus sama sekali;
2. `I16` = **`SUM(I12:I12)`** — hanya menjumlah satu sel, padahal tetangganya `I12:I15`;
3. `E16` **ditulis tangan `1`** padahal `F16` = `SUM(F12:F15)` = 4 ⇒ tidak konsisten;
4. **lama perjalanan selalu 1 hari** — `Data sppd!I` dan `J` **keduanya** = `Tanggal Buat`;
5. header `Data Daftar Penerima` (**"DATABASE SISWA"**, "Jenis Kelamin", "Rombel") **tidak cocok** dengan isinya;
6. rentang rapuh: `data1` mulai `$B$1` (di atas judul `B3`), `data2`/`VII_B2` sampai baris **215** padahal data berhenti baris **61**, dan **`VII_B2` tidak dipakai rumus mana pun**.

#### Letak dokumen & rencana

Scope masuk sebagai **`SCOPE-GABUNGAN-BOSP.md` Bagian V.13** — mengikuti aturan `docs/README.md` §2
(*scope baru = bagian baru, **bukan** berkas baru*). Berkas `docs/SCOPE-SPPD.md` yang sempat dibuat
**digabungkan** ke V.13 lalu **dihapus**, supaya tidak ada dua sumber scope yang bisa saling menyimpang.

**Rencana 8 langkah (satu langkah satu commit):** `lib/pegawai-store.js` → `lib/sppd.js` (lama perjalanan)
→ penerima + jumlah + PPh → `lib/sppd-store.js` + `lib/sppd-routes.js` + penjaga → `public/sppd-ui.js`
→ 3 dokumen + Daftar Penerima → (opsional) sambungan BKU → uji penuh + `frozen-zone --check` + **regresi KWITANSI**.
**Zona beku** (`server.js`, `public/app.js`) **hanya disentuh di langkah 4–5**, sesudah mesin lulus uji.

**Menunggu keputusan pemilik: 9 butir 🔴 (menghambat) + 6 butir 🟢.** Setiap butir sudah punya **usulan bawaan** —
kalau pemilik menjawab *"ikut lu aja"*, SPPD **bisa langsung dikerjakan tanpa bertanya lagi**.
Daftar lengkapnya: `SCOPE-GABUNGAN-BOSP.md` **V.13 §9**.

### 15.30 Halaman SPPD diperbaiki: dari tabel baris BKU → lembar `Data sppd`

**Koreksi pemilik (2026-09-25):** *"lu ngapain merusak yang sudah jadi. kan gua bilang buat tampilan sheet data SPPD,
ini malah buat tampilan sheet BKU SPPD yang hampir sama dengan tab BKU"* — disertai tiga tangkapan layar.

**Dua kesalahan yang gua buat, keduanya nyata:**

| # | Kesalahan | Akibat |
|---|---|---|
| 1 | **Isi SPPD ikut tampil di tab KWITANSI.** CSS hanya menyembunyikan panel KWITANSI **saat tab SPPD aktif**; arah sebaliknya (`#sppd-isi` disembunyikan saat tab KWITANSI aktif) **lupa dipasang** | tab KWITANSI yang sudah jadi **keracunan** tambahan milik SPPD di bawahnya |
| 2 | **Halaman SPPD diisi tabel baris BKU** (`SUMBER: BARIS BKU`, 46 baris, dengan pemilih Triwulan + tombol "Tambah ke Data SPPD") | bentuknya **hampir kembar dengan tab BKU** sendiri, padahal yang diminta **lembar `Data sppd`**. Tabel BKU juga ditaruh **paling atas** sehingga justru mendahului yang seharusnya jadi isi utama |

#### Yang diperbaiki

| Hal | Sesudah |
|---|---|
| Aturan sembunyi | **dua arah**: `#panel-persediaan.sp-sppd > .page-head, > #kp-kunci, > #kp-isi { display:none }` **dan** `#panel-persediaan:not(.sp-sppd) > #sppd-isi { display:none }` |
| Isi halaman SPPD | **lembar isian `Data sppd`**: satu baris = satu SPPD, **20 kolom data** (mengikuti `Data sppd!A4:Q58` 17 kolom + `Kode Rekening`) + kolom hapus. Sel bisa langsung diisi, seperti di Excel |
| Tabel baris BKU | **dibuang dari halaman.** Nominal uang harian tetap boleh diambil dari BKU, tetapi lewat **tombol `Ambil dari BKU…`** yang membuka **modal** (hanya muncul saat dibutuhkan) |
| Fokus isian | dulu **seluruh isian digambar ulang tiap ketikan** (ketikan kehilangan fokus). Sekarang hanya **sel turunan** yang disegarkan (Nomor Surat · Hari · Lama · Jumlah Kotor) — fokus tidak lagi hilang |
| Baris tersimpan | dimuat langsung ke lembar saat halaman dibuka, jadi tampil seperti membuka berkasnya |

#### Bukti pengukuran DOM (sesudah perbaikan)

Diukur langsung di `http://localhost:3000` lewat Chrome pemilik yang sudah login:

| Diukur | Hasil |
|---|---|
| `getComputedStyle(#sppd-isi).display` **saat tab KWITANSI** | **`none`** ✅ (sebelumnya `block` — inilah kebocorannya) |
| Kelas `#panel-persediaan` saat tab KWITANSI / SPPD | `panel active` / `panel active sp-sppd` ✅ |
| Isi KWITANSI saat tab KWITANSI | `#kp-isi` = `flex`, teks **"Menampilkan 1 dari 31 kwitansi"** ✅ |
| `#sp-tabel-bku` (tabel baris BKU) | **TIDAK ADA** ✅ |
| Lembar isian sesudah **+ Tambah baris** | `thead th` = **21** → `No · Nomor Surat · Tanggal Buat · Pegawai yang diperintah · Pangkat golongan · Jabatan · Maksud perjalanan dinas · Tempat tujuan · Tanggal berangkat · Tanggal Kembali · Waktu · Hari · NIP · Kode Kegiatan · Kode Rekening · No Bukti · Uang harian · PPh 23 · Lama · Jumlah Kotor` + 1 kolom hapus |
| Isian per baris | **14 `input` + 1 `select`**, tinggi baris **30 px**, `td` = 21 |
| Lebar lembar | `w 2574` di dalam wadah `clientWidth 1582`, `overflow-x: auto` ⇒ **bisa digeser ke samping seperti Excel** |
| Isian terpotong (`clientWidth < 20px`) | **0** |
| Elemen meluap keluar jendela **tanpa wadah bisa digeser** | **0** ✅ |
| Modal `Ambil dari BKU…` | terbuka, kotak **1040×413**, memuat **436 baris** BKU, judul `Ambil dari BKU`, tombol aksi `Tambah 0 baris` |
| Error JavaScript (`error` + `unhandledrejection`) | **0** ✅ |
| Teks yang warnanya sama dengan latarnya | **0** |

Bukti gambar: `tmp/sp-bukti/sppd-sheet-dark.png` · artefak ukur JSON: `tmp/sp-bukti/step1b.json` … `step5.json`.

#### Catatan yang harus dibuka apa adanya

1. **Pengukuran ini terjadi saat tema aplikasi `light`** (`localStorage["bosp-theme"] = "light"`, `<body data-theme="light">`).
   Tema gelap **belum terukur** pada lembar yang baru ini. Lembar ini memakai **variabel tema aplikasi**
   (`var(--surface-3)`, `var(--ink)`, `var(--line)`, `var(--hover)`) yang sudah terbukti benar di mode gelap pada
   pengukuran sebelumnya; warna tetap satu-satunya ada di lembar **dokumen** (putih, memang untuk dicetak).
2. **Lembar ini lebar (2574 px) dan harus digeser ke samping** — sama seperti lembar `Data sppd` di Excel-nya
   (tangkapan layar pemilik juga memakai penggeser bawah). Kalau pemilik mau **tanpa geser**, perlu pemilih kolom
   atau kolom langka disembunyikan — **menunggu keputusan**.
3. Berkas `tmp/sp-bukti/*.json` adalah artefak pengukuran; `tmp/` bukan tempat permanen. **Bahan yang wajib
   bertahan sudah dipindahkan ke dalam berkas ini.**

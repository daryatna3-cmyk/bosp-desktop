# Audit Sinkronisasi Project — BOSP PDF Mapper

Tanggal audit: 2026-09-01
Workspace: `D:\tes`
Mode: **read-only** — tidak ada perubahan source, database, deployment, atau data.

---

## 1. Ringkasan eksekutif

**Kesimpulan: project sehat dan klaim dokumen status terverifikasi benar.** Semua test lokal yang diklaim PASS di `PROJECT-STATUS-AKTUAL.md` dan `STATUS-COMPARE-2026-09-01.md` **berhasil dijalankan ulang dan lulus semua** pada HEAD aktual. Supabase live terverifikasi (1.058 sekolah, sesuai klaim). Tidak ada modifikasi file tracked (working tree CLEAN).

Yang ditemukan bukan kerusakan kode, melainkan **drift dokumentasi/versi** (HEAD dokumen tertinggal, dokumen audit terbaru belum di-commit, `.env.example` tidak lengkap) dan **beberapa temuan fungsional terbuka** yang sudah terdokumentasi di WEB-AUDIT namun belum diselesaikan (inkonsistensi REKAP SEMESTER antar-role, teks tahun BA REKON, nomor SPTJM kosong).

---

## 2. Verifikasi klaim dokumen vs kondisi nyata

### 2.1 Git

| Item | Klaim dokumen | Kondisi aktual | Status |
|---|---|---|---|
| Branch | master | master | OK |
| HEAD | `ecc45ff` (PROJECT-STATUS-AKTUAL, STATUS-COMPARE) | **`78e8082` docs: align project status with latest E2E gates** | DRIFT 1 commit |
| Working tree tracked | CLEAN | CLEAN (tidak ada modified tracked) | OK |
| `HANDOVER.md` | HEAD `e902746`, tgl 2026-08-30 | ketinggalan 3 commit | DRIFT (sudah dicatat historis di STATUS-COMPARE) |

### 2.2 Test lokal — semua dijalankan ulang pada audit ini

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

### 2.3 File yang dirujuk dokumen

Semua file yang disebut di `README.md`, `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, dan `DEPLOYMENT-CHECKLIST.md` **ada**:

- `lib/` — engine.js, parser.js, supabase.js, transaction-dataset-contract.js, lifetime-quota-contract.js, sync-period-gate.js, regional-upload-contract.js, exporter.js, xlsx-ops.js
- `scripts/` — seluruh 46 script (termasuk test-phase3a-model, test-transaction-adapter, test-period-resolver, test-golden, backup-restore, deployment-check, dll.)
- `supabase/` — phase3a-period-dataset.sql, phase3b-rpc-fix.sql, phase4-admin-active-period.sql, phase4-workflow-forwarded.sql, phase5-arkas-dataset.sql, lifetime-quota.sql, schema.sql, dll.
- `public/` — app.js, periode-resolver.js, index.html
- `golden/` — fixtures/bosp-2026-sample.json, expected/bosp-2026-sample.json
- Route API di tabel README — semua ada di `server.js`

### 2.4 Status perbaikan bug blank-screen (`REPORT-CEK-BLANK-SCREEN.md`)

| Cacat | Status di kode sekarang |
|---|---|
| A — viewCache tidak dikunci per sheet | **FIXED** — `state.viewCache = { sheet, data }` + cek `viewCache.sheet === mod.sheet` (app.js:1623, 1722) |
| B — jalur pencarian tidak dilindungi try/catch | **FIXED** — render cache dibungkus try/catch (app.js:1624–1629) |
| B (residual) — `row.cells.find` tanpa `|| []` | **MASIH ADA** di app.js:1909 (cabang REKAP BELANJA, school viewer); `renderSheetView` juga masih mengosongkan container di awal (1777). Saat ini termitigasi oleh try/catch caller → tidak blank permanen, tapi pola berisiko tetap ada |
| C — dead code `requestedSheet` | **FIXED** — sudah dihapus |

---

## 3. Temuan sinkronisasi (drift & kebersihan)

### Dokumen & Git

| # | Severity | Temuan |
|---|---|---|
| T1 | MEDIUM | **3 dokumen audit terbaru belum di-commit**: `STATUS-COMPARE-2026-09-01.md`, `WEB-AUDIT-2026-09-01.md`, `WEB-AUDIT-SEKOLAH-2026-09-01.md` (untracked). Ini dokumen status paling baru — rawan hilang. |
| T2 | LOW | Header `HEAD` di `PROJECT-STATUS-AKTUAL.md` dan `STATUS-COMPARE` menulis `ecc45ff`, padahal HEAD aktual `78e8082` (commit docs itu sendiri tidak direferensikan). |
| T3 | LOW | `HANDOVER.md` masih bertanggal 2026-08-30 dengan HEAD `e902746` — ketinggalan 3 commit. (Sudah ditandai historis di STATUS-COMPARE, belum diperbarui.) |
| T4 | LOW | `start - Pintasan.lnk` (shortcut Windows) ter-track di git — seharusnya tidak masuk repo. |
| T5 | LOW | File debug `_subagent_*.js/json` di root tidak di-commit dan tidak di-ignore — artefak kerja sementara. |
| T6 | LOW | `backup/` (dump SQL 2026-08-23) untracked — putuskan commit atau ignore (periksa apakah dump mengandung secret). |

### Konfigurasi

| # | Severity | Temuan |
|---|---|---|
| T7 | MEDIUM | **`.env.example` tidak lengkap** — tidak memuat `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` yang ada di `.env`. Fresh setup mengikuti contoh akan gagal connect Supabase. |

### Fungsional (sudah terdokumentasi di WEB-AUDIT, belum diselesaikan)

| # | Severity | Temuan |
|---|---|---|
| T8 | HIGH (sebelum lanjut) | **REKAP SEMESTER inkonsisten antar-role**: group yang sama (SD NEGERI SIDAMEKAR, Semester I 2026) tampil `SELISIH`/Bank 0 di akun Admin Kecamatan, tapi `VALID`/Bank 6.903.636 di akun sekolah. Sumber perbedaan belum ditelusuri (jalur payload regional vs metadata `rekap_edits`). |
| T9 | MEDIUM | BA REKON: teks menyebut "Tahun Anggaran 2025" pada dokumen header 2026; rincian `Kas Tunai 0 / Bank 0` padahal sisa 6.903.636. |
| T10 | MEDIUM | SPTJM: nomor surat kosong. |
| T11 | LOW | Pola berisiko `row.cells.find` tanpa `|| []` di app.js:1909 (residual laporan blank-screen). |

---

## 4. Tahapan berikutnya yang direkomendasikan

Urutan berdasarkan dampak: bereskan sinkronisasi dokumen/konfigurasi → tutup temuan fungsional → lanjut gate produksi sesuai roadmap resmi.

### Tahap A — Sinkronkan dokumen & konfigurasi (cepat, aman)
1. Commit 3 dokumen audit terbaru (STATUS-COMPARE, WEB-AUDIT ×2) + laporan audit ini.
2. Perbarui header HEAD → `78e8082` di `PROJECT-STATUS-AKTUAL.md`.
3. Perbarui `HANDOVER.md` ke HEAD dan tanggal terbaru.
4. Lengkapi `.env.example` dengan 3 key `SUPABASE_*` (tanpa nilai asli).
5. Bersihkan: hapus `start - Pintasan.lnk` dari git, putuskan nasib `_subagent_*` (hapus/ignore) dan `backup/` (commit/ignore).

### Tahap B — Tutup temuan fungsional (sebelum kerja fitur baru)
6. **T8 — tidak diubah:** user mengonfirmasi perbandingan sebelumnya memakai data sinkron lama, sehingga perbedaan antar-role bukan bukti bug pada dataset terbaru. Formula regional tetap dipertahankan.
7. **T9 — DITUTUP sebagian:** tahun/triwulan/semester BA REKON, LAM BA REKON, dan SPTJM sekarang mengikuti seluruh tanggal transaksi BKU+BHP; nama bulan BA/SPTJM juga diperbaiki. Mapping Kas Tunai/Bank tetap tidak diubah.
8. **T10 — DITUTUP:** akun sekolah memiliki input manual Nomor Surat SPTJM; nilai disimpan sebagai `metadata.sptjm_nomor` pada dataset Supabase, dipulihkan melalui hydration/riwayat, dan dipakai engine saat render/export. Nomor kosong tidak dibuat otomatis. Persistence diverifikasi ulang dan PASS.
9. **T11 — DITUTUP:** semua akses target `row.cells.find(...)` diubah ke `(row.cells || []).find(...)`.

### Tahap C — Lanjutkan gate produksi (roadmap resmi PROJECT-STATUS-AKTUAL)
10. Backup live + restore drill ke staging terpisah.
11. RLS/policy Supabase + uji akses silang + brute-force/rate-limit.
12. Session persistence lintas restart server.
13. Verifikasi ARKAS persistence live (`supabase/phase5-arkas-dataset.sql`).
14. Staging → soft launch → deployment production (per `DEPLOYMENT-CHECKLIST.md`).

### Yang TIDAK perlu dilakukan
- Tidak perlu menjalankan ulang migration periode/workflow yang sudah live.
- Tidak perlu membuat ulang authorization regional, history grouping, atau golden test.
- Tidak perlu menyentuh folder `_private` dan data produksi.
- Jangan menyamakan `local PASS` dengan `live E2E PASS` tanpa bukti baru.

---

## Update 2026-09-01 — Tahap A (Sinkronisasi cepat) DILAKSANAKAN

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

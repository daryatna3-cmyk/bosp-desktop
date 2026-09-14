# Dokumentasi Project BOSP

- **Status aktif project:** STEP 0–8 = `DONE 100%`; **hanya STEP 9** (release, security, backup, deployment) yang tersisa. Sumber resmi: `../BOSP-PROJECT-CANONICAL-PLAN.md`.
- **Cara baca label status:** label `IN PROGRESS` / `PENDING VERIFICATION` / `BLOCKED` yang tersisa di dokumen bertanggal lama adalah **arsip historis**, bukan pekerjaan yang sedang berjalan.

## Dokumen root (hanya dua)

- `../BOSP-PROJECT-CANONICAL-PLAN.md` — **single source of truth**: status, roadmap, acceptance, next action, changelog.
- `../README.md` — pengantar teknis dan cara menjalankan project.

## Kanal resmi (hanya dua)

- `SCOPE-GABUNGAN-BOSP.md` — **seluruh dokumen scope jadi satu** (konsep/arsitektur + perbaikan/performa/pager). Scope baru ditambahkan sebagai bagian baru di sini.
- `audit/AUDIT-GABUNGAN.md` — **seluruh riwayat audit jadi satu** (kronologis, isi apa adanya). Audit baru ditambahkan di sini.

## Dokumen pintu masuk (indeks + ringkasan, bukan kanal baru)

| Dokumen | Fungsi |
|---|---|
| `RANGKUMAN-AUDIT.md` | Ringkasan seluruh dokumen audit + tautan ke dokumen aslinya |
| `RANGKUMAN-SCOPE.md` | Ringkasan seluruh dokumen scope + daftar tertutup / aktif / arsip / butuh keputusan |
| `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` | Ringkasan seluruh dokumen rencana + urutan tahap (aktif vs arsip) |

## Dokumen status, scope, dan audit per topik

| Dokumen | Isi | Status dominan |
|---|---|---|
| `STATUS-PEKERJAAN-BOSP.md` | Audit status pekerjaan; temuan web T1–T7, 14 kontradiksi dokumen K1–K14 (seluruhnya ditutup) | arsip historis |
| `VALIDASI-SCOPE-LAMA.md` | Validasi 26 butir scope lama | mayoritas beres |
| `RENCANA-KERJA-BOSP.md` | Rencana perbaikan temuan, Langkah 0–8 | selesai (arsip) |
| `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` | Butir yang menunggu keputusan/izin pemilik | sebagian sudah diputuskan |
| `CHECKLIST-RILIS.md` | Daftar periksa kesiapan rilis | 75 belum, 5 sudah — seluruhnya bagian STEP 9 |
| `BUG-UNDUH-RKAS-KOSONG.md` | Diagnosis unduh RKAS kosong | sudah diperbaiki |
| `BANDING-PENYIMPANAN-PDF.md` | Banding penyimpanan PDF | dibatalkan, tidak dipakai |
| `SCOPE-PERBAIKAN-UI-2026-09-13.md` | Scope UI terperinci UI-01…UI-18 | arsip/non-aktif |
| `SCOPE-VALIDASI-PER-ROLE-2026-09-14.md` | Scope dipisah per role (A / KEC / KAB / SEK) | arsip/non-aktif |
| `SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md` | Gabungan NEXT-01…06 + evidence UI lama, TAHAP 1–6 | arsip/non-aktif di luar STEP 0–9 |
| `AUDIT-RESPONSIF-2026-09-13.md` | Audit tata letak responsif 375–1920 px | temuan audit (arsip) |
| `AUDIT-TRANSISI-TABEL-2026-09-14.md` | Audit transisi lebar/jumlah kolom tabel | temuan audit (arsip) |
| `AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md` | Audit urutan blok sekolah pada unduhan admin | **ditutup** (`f30a2c1`) |
| `AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md` | Audit template Admin Lengkap (PAJAK/BHP) | **ditutup** |

> Catatan struktur: beberapa dokumen di atas dibuat sebelum aturan konsolidasi berlaku sehingga berdiri sebagai file terpisah di `docs/`. Semuanya sudah terdaftar di `RANGKUMAN-AUDIT.md` / `RANGKUMAN-SCOPE.md`. Isinya **tidak dihapus** karena masih menjadi jejak bukti.

## Peta berkas di sub-folder (per berkas, bukan per direktori)

### `arsip/` — 1 dokumen

- `arsip/PEMBERSIHAN-2026-09-10.md` — catatan 169 item yang dipindahkan ke Recycle Bin.

### `analysis/` — 7 dokumen

- `analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md` — analisis style/warna referensi ARKAS.
- `analysis/DEPLOYMENT-CHECKLIST.md` — gate staging & production + prosedur rollback (bagian STEP 9).
- `analysis/LAPORAN-GAP-SKIN-STEP7-11-TAB-2026-09-04.md` — gap skin tema gelap per 11 tab.
- `analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md` — kontrak tema gelap STEP 7.
- `analysis/reference/audit-report.md` — audit acuan desain.
- `analysis/reference/ui-design-spec.md` — spesifikasi desain acuan.
- `analysis/reference/ui-diff-report.md` — laporan beda tampilan vs referensi.

### `audit/` — 1 dokumen

- `audit/AUDIT-GABUNGAN.md` — kanal audit resmi.

### `tests/` — laporan uji (3 dokumen)

- `tests/GOLDEN-TEST-BASELINE-2026-08-28.md` — baseline regression parser/engine.
- `tests/REPORT-CEK-BLANK-SCREEN.md` — diagnosis blank screen (Cacat A & B).
- `tests/verification-popup-period/FINDINGS-2026-09-01.md` — temuan popup Atur Periode.

### `tests/evidence/` — bukti per topik (30 dokumen)

| Topik | Berkas |
|---|---|
| Audit transisi role (versi awal) | `audit-transisi-role-2026-09-14/ROLLING-FINDINGS.md` |
| Audit transisi 4 role (final) | `audit-transisi-semua-role-2026-09-14/AUDIT-FINAL-4-ROLE.md`, `REPORT.md`, `sekolah-transisi-report.md`, `kabupaten-report.md`, `superadmin-report.md` |
| Pager ARKAS | `pager-arkas-fix-2026-09-10/FINDINGS.md` |
| Pager Fase 3–4 | `pager-fase34-2026-09-10/FINDINGS.md` |
| Pager semua tab | `pager-semua-tab-2026-09-10/FINDINGS.md`, `CHECKPOINT.md` |
| Unduhan PAJAK | `pajak-unduh-2026-09-11/FINDINGS.md` |
| Perbandingan tabel | `perbandingan-tabel-2026-09-13/ROLLING-FINDINGS.md` |
| Perbandingan tabel semua lebar | `perbandingan-tabel-semua-lebar-2026-09-13/LAPORAN-PERBANDINGAN-TABEL.md`, `ROLLING-FINDINGS.md` |
| Performa tab | `perf-tab-2026-09-10/FINDINGS.md`, `perf-tab-2026-09-10b/perf-report.md`, `perf-tab-2026-09-10c/FINDINGS.md` |
| Responsif akun sekolah & admin | `responsif-2026-09-13/ROLLING-FINDINGS.md`, `responsif-2026-09-13/BLOCKED__builtin-browser-disabled.md` |
| Boot admin | `responsif-boot-admin-2026-09-13/ROLLING-FINDINGS.md` |
| Tab lain pada lebar kecil | `responsif-tab-lain-2026-09-13/ROLLING-FINDINGS.md` |
| Jalur riwayat | `riwayat-verify-2026-09-10/FINDINGS.md`, `riwayat-verify-2026-09-10b/FINDINGS.md` |
| Kartu peran | `shots/peran-card/laporan.md`, `shots/peran-card-2/laporan-peran-card-2.md`, `shots/peran-card-3/report.md` |
| STEP 3 findings | `shots/STEP3-findings-2026-09-03.md` |
| Teks sisa pager | `teks-sisa-fix-2026-09-10/FINDINGS.md` |
| Judul & pemilih sekolah | `title-scope-2026-09-10/FINDINGS.md`, `ROLLING.md` |

> Selain berkas `.md` di atas, folder `tests/evidence/` juga menyimpan **bukti mentah**: screenshot `.png`, hasil ukur `.json`, dan skrip probe sekali pakai `.js`. Bukti mentah bukan laporan; yang menjadi rujukan resmi adalah berkas `.md`-nya.

### `tests/tools/` — alat penjaga

- `tests/tools/frozen-zone.js` — zona beku + batas role (`--check`, `--role-audit`, `--school-guard`, `--init`).
- `tests/tools/frozen-zone-baseline.json` — baseline hash 19 berkas + 12 region.

## Aturan penyimpanan

1. Jangan membuat dokumen status baru di root.
2. **Audit baru ditambahkan ke `audit/AUDIT-GABUNGAN.md`**, bukan sebagai file baru.
3. **Scope baru ditambahkan ke `SCOPE-GABUNGAN-BOSP.md`**, bukan sebagai file baru.
4. Analisa/kontrak/checklist yang berdiri sendiri (bukan audit, bukan scope) masuk `analysis/`.
5. Fixture, screenshot, JSON probe, dan script test masuk `tests/`.
6. Aset yang dibaca runtime tetap berada di `sample/`, `template/`, `Contoh File Pdf/`, `public/`, atau folder source terkait.
7. Artefak sementara, log, script debug sekali pakai, dan screenshot duplikat dikirim ke **Recycle Bin**, bukan dihapus permanen.
8. Setiap perubahan yang sudah dikerjakan wajib memperbarui status di `../BOSP-PROJECT-CANONICAL-PLAN.md` pada commit yang sama.
9. Dokumen `RANGKUMAN-*.md` hanya **indeks + ringkasan**. Temuan baru tetap masuk `audit/AUDIT-GABUNGAN.md`, dan scope baru tetap masuk `SCOPE-GABUNGAN-BOSP.md` — bukan ke dokumen rangkuman.
10. **Tautan di dalam dokumen `docs/` harus relatif terhadap folder dokumen itu sendiri** (mis. `audit/AUDIT-GABUNGAN.md`, bukan `docs/audit/AUDIT-GABUNGAN.md`), dan ke berkas root memakai `../`. Ini pernah membuat seluruh tautan dokumen pintu masuk rusak.
11. **Label status hanya memakai nilai resmi** (`LOCKED`, `DONE 100%`, `IN PROGRESS`, `PENDING VERIFICATION`, `NOT STARTED`, `BLOCKED`). Pada dokumen bertanggal lama, label aktif wajib diberi penanda **arsip** supaya tidak terbaca sebagai pekerjaan yang sedang berjalan.

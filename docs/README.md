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

## Sub-folder

- `arsip/` — catatan pembersihan berkas (mis. `PEMBERSIHAN-2026-09-10.md`).
- `analysis/` — analisa desain, kontrak STEP, deployment checklist, dan referensi desain UI.
- `audit/` — `AUDIT-GABUNGAN.md` (kanal audit resmi).
- `tests/` — baseline test, fixture golden, bukti browser/JSON, dan helper/tools penjaga.
  - `tests/evidence/` — bukti pengukuran dan verifikasi browser per topik.
  - `tests/tools/` — alat penjaga: `frozen-zone.js` (zona beku + batas role) beserta baseline hash-nya.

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

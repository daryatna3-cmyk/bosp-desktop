# BOSP PDF Mapper
# MASTER PROJECT BLUEPRINT FINAL

> **Dokumen ini adalah Single Source of Truth proyek BOSP PDF Mapper.**
> Jika ada perbedaan antara source code, chat lama, audit lama, asumsi AI, atau file lain, gunakan dokumen ini setelah diverifikasi dengan Git dan test terbaru.

---

## 0. BLUEPRINT CONTROL

| Field | Nilai |
|---|---|
| Project | BOSP PDF Mapper |
| Blueprint status | **ACTIVE — MASTER LOCKED ROADMAP** |
| Version | 1.0 |
| Document type | Official architecture, progress, and handover blueprint |
| Workspace | `D:\tes` |
| Branch | `master` |
| Latest committed HEAD | `52586b9 Fix ARKAS year gate and preserve source fund (current HEAD)` |
| Previous milestone | `11064ca Summarize regional history and manual search` |
| Last update | 2026-09-03 |
| Single source of truth | `BOSP-PROJECT-CANONICAL-PLAN.md` |

### Status legend

| Status | Arti |
|---|---|
| 🔒 **LOCKED** | Keputusan konsep/arsitektur sudah dikunci user atau sudah menjadi aturan commit. Tidak boleh diubah tanpa keputusan baru yang dicatat di blueprint. |
| ✅ **DONE 100%** | Scope yang disebut sudah diimplementasikan dan bukti test/user verification tersedia. Tidak berarti seluruh project selesai. |
| 🟡 **IN PROGRESS** | Sedang dikerjakan; sebagian source/test sudah ada tetapi gate akhir belum lulus. |
| 🟠 **PENDING VERIFICATION** | Implementasi lokal ada, tetapi browser/E2E/backfill/deployment belum membuktikan hasil akhir. |
| ⏳ **NOT STARTED** | Belum dikerjakan. |
| ⛔ **BLOCKED** | Tidak boleh lanjut sebelum blocker diselesaikan. |

> **Aturan anti-klaim:** jangan menulis `DONE 100%` hanya karena syntax atau contract test PASS. Jika browser, data live, atau user acceptance belum lulus, gunakan `PENDING VERIFICATION`.

---

# 1. PROJECT VISION

Membangun aplikasi web Kertas Kerja BOSP yang memetakan PDF BKU/BHP/ARKAS, menyimpan dataset per sekolah-periode, menghitung sheet turunan, dan menyediakan tampilan regional untuk Admin Kecamatan, Admin Kabupaten, dan Super Admin.

Aplikasi harus menjaga:

- scope wilayah server-side;
- data semua sekolah dalam daftar rekap;
- transaksi hanya untuk sekolah yang memang sudah sinkron;
- angka tabel, engine, export, dan grafik tetap konsisten;
- workflow `SYNCED → FORWARDED → VERIFIED → LOCKED`;
- audit trail dan dokumentasi yang tidak tertinggal.

---

# 2. PRODUCT CONCEPT — LOCKED

## 2.1 Role

| Role | Scope utama | Filter/pencarian |
|---|---|---|
| Akun Sekolah | Satu sekolah sendiri | Tidak memakai filter regional |
| Admin Kecamatan | Sekolah SD Negeri dalam kecamatan scope | Nama sekolah |
| Admin Kabupaten | SD Negeri dan SMP Negeri dalam kabupaten scope | Nama sekolah + kecamatan |
| Super Admin | Scope lintas wilayah sesuai guard | Nama sekolah + kecamatan + kabupaten |

Scope selalu diputuskan server-side. Input client hanya mempersempit hasil.

## 2.2 Perilaku tab admin — LOCKED

- **BKU, PAJAK, RO, BHP:** mode transaksi/agregat lintas sekolah; pencarian manual dapat mempersempit tampilan.
- **REKAP SEMESTER dan REKAP BELANJA:** selalu menampilkan semua sekolah dalam scope, termasuk sekolah belum sinkron dengan nilai 0/kosong.
- Saat sekolah dicari atau riwayat dipilih:
  - BKU/PAJAK/RO/BHP memakai sekolah tersebut sebagai filter transaksi;
  - REKAP SEMESTER/REKAP BELANJA tidak menghapus baris lain, tetapi menandai dan scroll ke baris yang cocok.
- Memilih riwayat tidak boleh mengganti daftar global atau menghapus dataset sekolah lain dari state/database.

## 2.3 Folder Riwayat admin — LOCKED

Popup tidak lagi menampilkan satu kartu untuk setiap sekolah. Admin memakai ringkasan kategori:

### Admin Kecamatan

1. `ARKAS SD PERIODE <tahun>`
2. `Kertas Kerja SD <periode>`

### Admin Kabupaten

1. `ARKAS SD PERIODE <tahun>`
2. `Kertas Kerja SD <periode>`
3. `ARKAS SMP PERIODE <tahun>`
4. `Kertas Kerja SMP <periode>`

Angka dihitung dinamis dari master scope dan dataset aktual, bukan hard-code. Format ringkas:

- Kecamatan: `2/35 sekolah`
- Kabupaten: `1 kec. • 2/839 sekolah • 30 kec.`

Status dan waktu tetap ditampilkan sebagai `FORWARDED/VERIFIED/LOCKED` dan `Update`. Klik satu ringkasan memuat seluruh dataset yang termasuk kategori jenis data + jenjang + periode tersebut.

## 2.4 Label BHP — LOCKED

Label UI untuk semua akun adalah:

```text
BARANG HABIS PAKAI (BHP)
```

Identifier teknis, nama sheet, endpoint, parser, dan database tetap `BHP`.

## 2.5 Workbook/reference rule — LOCKED

Workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` hanya ditiru untuk struktur, susunan kolom, daftar sekolah, dan hubungan data. Workbook bukan sumber transaksi live dan bukan referensi tampilan/UI.

---

# 3. PROGRESS DASHBOARD

## 3.1 Ringkasan progres

| Kategori | Jumlah | Catatan |
|---|---:|---|
| Keputusan konsep LOCKED | 5 area | Role/scope, perilaku tab, rekap, riwayat ringkas, label BHP |
| Milestone commit selesai | 3 | `95a0630`, `11064ca`, `52586b9` |
| Tahap DONE 100% untuk scope yang diverifikasi | 3 | Baseline/admin history summary, layout regional, dan filter/role matrix |
| Tahap IN PROGRESS | 1 | Full regression/E2E matrix |
| Tahap PENDING/NOT STARTED | 3+ | Grafik, tema gelap, release/security |

> Progres di atas adalah dashboard status, bukan persentase waktu atau persentase code. Setiap tahap memiliki gate sendiri di tabel berikut.

## 3.2 Status per tahap

| Tahap | Area | Status saat ini | Bukti utama | Tidak boleh disebut selesai sebelum |
|---:|---|---|---|---|
| 0 | Baseline dan kontrak | ✅ **DONE 100%** untuk baseline yang disepakati | Web root 200, syntax/test baseline, user-confirmed admin testing | Tidak ada perubahan status baseline yang belum dicatat |
| 1 | Rekap semua sekolah + konteks riwayat | ✅ **DONE 100%** untuk implementasi dan user verification scope Admin | Commit `11064ca`, `test-history-summary`, `test-history-cross-tab`, user menyatakan dua admin aman | E2E Super Admin bila scope itu dipakai sebagai release target |
| 2 | Kontrak data agregat regional | ✅ **DONE 100%** untuk BKU/BHP/RO regional yang sudah diimplementasikan | Commit `95a0630`, regional contract tests, user-tested Admin Kecamatan/Kabupaten | Backfill/field metadata dan E2E semua role untuk production gate |
| 3 | Query dan susunan BKU/RO/BHP | ✅ **DONE 100%** untuk scope user-tested | BKU/BHP/RO aggregate source + tests + screenshot/user verification | Regression semua role dan periode release |
| 4 | Pencarian/filter role | ✅ **DONE 100%** untuk seluruh role yang diaudit | Contract + browser read-only Sekolah, Admin Kecamatan, Admin Kabupaten, dan Super Admin PASS; scope, search, reset, highlight, auto-scroll, dan history terverifikasi | Full release regression lintas semua periode/responsive, yang menjadi gate STEP 8 bukan blocker STEP 3 |
| 5 | UI BKU/BHP admin | ✅ **DONE 100%** untuk Admin Kecamatan/Kabupaten user-tested | Header compact, upload card kanan, cards admin disembunyikan, user verification | Super Admin + responsive/accessibility release check |
| 6 | Grafik akun sekolah | ⏳ **NOT STARTED** | Reference tersedia | Tabel = engine = card = chart, responsive, role isolation |
| 7 | Tema gelap semua tab | ⏳ **NOT STARTED** | Reference tersedia, theme selector existing sebagian | Semua tab/role, contrast, light/system regression |
| 8 | Regression/E2E final | 🟡 **IN PROGRESS** | Contract tests bertambah bertahap | Full matrix + browser + no runtime errors |
| 9 | Security, backup, deployment | ⏳ **NOT STARTED** | Checklist existing sebagai referensi | RLS, backup/restore, session persistence, staging, production gate |

---

# 4. CURRENT PHASE

## Phase sekarang: **PHASE 8 — Close metadata and final verification gates**

### Current sprint

**SPRINT: Fix SUMBER DANA data lineage**

### Tujuan sprint

Membawa `sumberDana` yang sudah dibaca parser PDF ke metadata persistence, payload sekolah, payload regional, dan kartu UI tanpa mengubah nominal/transaksi. ARKAS memakai validasi tahun saja; BKU/BHP tetap memakai validasi semester.

### Status sprint

✅ **COMMITTED di `52586b9` — browser verified; backfill dataset lama opsional/pending**

> Temuan sinkron ARKAS diperjelas: ARKAS adalah dataset tahunan. Mismatch semester `2026-S1` tidak boleh menggagalkan ARKAS tahun `2026`; pesan tersebut berasal dari tombol sinkron umum yang mengirim payload BKU/BHP semester, bukan validasi ARKAS tahunan.

### Yang sudah dilakukan

- Browser akun sekolah: tab ARKAS menampilkan 331 baris tahun 2026 dan toast menyatakan ARKAS memakai validasi tahun, bukan periode semester.
- Browser akun sekolah: tab BKU menampilkan `SUMBER DANA: BOSP Reguler` setelah alur sync/restore.
- User mengonfirmasi hasil browser aman.
- Parser sudah membaca `meta.sumberDana`.
- Helper canonical `canonicalSourceFund()` ditambahkan.
- Persistence metadata menyimpan `sumber_dana`.
- Regional upload group membawa `sumberDana`.
- Payload sekolah/regional memetakan metadata ke `meta.sumberDana`.
- Payload `/api/sync-payload` sekarang mempertahankan `sumber_dana` saat sinkron.
- Hydration history/database frontend membaca `meta.sumberDana` maupun `metadata.sumber_dana`.
- Dataset lama tanpa metadata tidak diberi nilai palsu.
- Tombol sinkron pada tab ARKAS tidak lagi mengirim payload BKU/BHP semester; ARKAS memakai gate tahun-only.

### Bukti test

```text
server.js syntax                 PASS
public/app.js syntax             PASS
lib/regional-upload-contract     PASS
test-source-fund                 PASS
test-regional-upload             PASS
test-history-summary             PASS
test-history-cross-tab           PASS
```

### Sisa pekerjaan sprint

1. Backfill hanya jika dataset lama benar-benar kehilangan metadata dari PDF asli.
2. Regression/E2E penuh semua role, periode, empty-state, filter, chart, dan responsive.
3. STEP 3 role matrix sudah ditutup; lanjutkan ke STEP 6 sesuai roadmap.

---

# 5. LOCK HISTORY

| Commit/tanggal | Keputusan/perubahan | Status |
|---|---|---|
| `a1bffca` | One active session per account | 🔒 LOCKED COMMIT |
| `95a0630` | BKU/BHP regional aggregate, RO aggregate, compact admin header, label/layout regional | 🔒 LOCKED COMMIT |
| `11064ca` | Ringkasan Folder Riwayat admin, manual search, konteks lintas tab, highlight/scroll rekap | 🔒 LOCKED COMMIT |
| 2026-09-03 | User mengonfirmasi Admin Kecamatan dan Admin Kabupaten aman untuk ringkasan/pencarian | 🔒 LOCKED USER VERIFICATION |
| 2026-09-03 | Label UI `BARANG HABIS PAKAI (BHP)` | 🔒 LOCKED |
| `52586b9` / 2026-09-03 | Sumber dana lineage fix + ARKAS year-only gate; browser verified; data lama sumber dana sudah ada; backfill tidak diperlukan untuk kasus ini | 🔒 LOCKED COMMIT |

> `LOCKED` pada konsep tidak berarti semua test production selesai. Commit dan user verification tetap memiliki bukti/gate masing-masing.

---

# 6. ROADMAP BERURUTAN

## STEP 0 — Baseline

**Status:** ✅ DONE 100% untuk baseline aktif.

- Git/status tercatat.
- Server dan browser baseline pernah diuji.
- Tidak ada write operation yang dilakukan saat audit read-only.

## STEP 1 — Rekap dan konteks riwayat

**Status:** ✅ DONE 100% untuk Admin Kecamatan/Kabupaten yang diuji user.

- Rekap tetap semua sekolah.
- Riwayat menjadi konteks sekolah/kategori.
- Transaksi dapat dicari/filter.
- Rekap highlight/scroll tanpa menghapus baris.
- Popup history diringkas per kategori.

## STEP 2 — Agregasi regional

**Status:** ✅ DONE 100% untuk BKU/BHP/RO regional pada scope yang diuji.

- Semua sekolah sinkron digabung.
- NPSN dipertahankan pada baris.
- Scope server-side tetap aktif.
- Detail sekolah tetap tersedia melalui pencarian.

## STEP 3 — Filter manual dan role matrix

**Status:** ✅ **DONE 100%** untuk role matrix yang diaudit; full regression/release tetap berada di STEP 8–9.

- Input manual nama sekolah/NPSN sudah ada.
- Filter kecamatan/kabupaten mengikuti role.
- Rekap tidak memakai filter baris; baris cocok di-highlight dan di-scroll.
- Browser read-only 2026-09-03: Admin Kecamatan Purwadadi dan Admin Kabupaten Subang PASS; scope komposisi Kabupaten 839 SD Negeri + 76 SMP Negeri + 0 swasta.
- Contract, isolation, authorization, hydration, dan role tests PASS.
- Temuan state role-switch diperbaiki: konteks history/sekolah lama kini di-reset saat login role baru.
- Evidence: `shots/STEP3-findings-2026-09-03.md`.
- Audit Super Admin 2026-09-03: role/scope seluruh wilayah, BKU/BHP search-reset, history summary, dan lintas-sekolah PASS.
- Temuan audit Super Admin: RO agregat global berpotensi merender 283.002 baris hingga UI hang; PAJAK belum menampilkan search. Source fix sudah ditambahkan untuk meminta sekolah pada RO, mengaktifkan search PAJAK berbasis scope server-side, dan melewati cache RO saat reset.
- Browser Super Admin 2026-09-03: PAJAK 176 → 85 Sidamekar → 176 setelah reset; RO 0 empty state → 283 Koranji → 0 empty state setelah reset; tanpa hang.
- Browser Super Admin 2026-09-03: REKAP SEMESTER 1000 baris baseline → tetap 1000 saat search `sida` dengan 1 highlight → 1000 dan 0 highlight setelah reset; REKAP BELANJA pola sama.
- Console/runtime error selama rangkaian audit: kosong; tidak ada aksi tulis.
- Reset search diperbaiki: reset menghapus konteks sekolah terpilih, membatalkan cache hasil filter, dan memuat ulang baseline dari server; contract/syntax test PASS.
- Browser verification final Super Admin: REKAP SEMESTER dan REKAP BELANJA masing-masing 1000 baris; search `sida` mempertahankan 1000 baris, 1 highlight, dan scrollTop berubah dari 0 ke area hasil; reset mengembalikan scrollTop ke 0 dan highlight ke 0.
- Browser verification Admin Kabupaten terbaru: REKAP SEMESTER dan REKAP BELANJA masing-masing 915 baris; komposisi 837 SD Negeri + 76 SMP Negeri, tanpa non-Negeri; search/reset mempertahankan 915 baris dan mengembalikan highlight/scroll ke baseline.
- Admin Kabupaten BKU terbaru: baseline 436 baris Sidamekar; pencarian Koranji yang belum ter-forward tidak ter-resolve dan tidak membocorkan data.
- Folder History Admin Kabupaten: Kertas Kerja SD Semester I 2026 dan ARKAS SD Periode 2026, keduanya FORWARDED/Terkunci; summary terbaca 1 kec. • 1/839 sekolah • 30 kec.
- Search input saat modul dibuka kosong, tidak lagi membawa email akun.
- Console/runtime error selama verifikasi final: kosong; audit tetap read-only.
- Auto-scroll highlight rekap diperbaiki agar menggulir kontainer `#view-wrap`, bukan ancestor halaman.
- Evidence terbaru: `step3/kab1_header.png`, `step3/kab2_rekap_semester_top.png`, `step3/kab3_rekap_semester_sida_scrolled.png`.
- E2E Sekolah/Admin Kecamatan/Admin Kabupaten/Super Admin untuk search, reset, scope, history, dan auto-scroll utama sudah PASS.
- STEP 3 ditutup DONE 100% untuk role matrix yang diaudit; full regression/E2E dan release gate tetap dikelola pada STEP 8–9.

## STEP 4 — UI BKU/BHP admin

**Status:** ✅ DONE 100% untuk Admin Kecamatan/Kabupaten user-tested.

- Filter di samping judul.
- Upload card di kanan header.
- Cards identitas/saldo/penerimaan disembunyikan pada admin.
- Tabel mendapat ruang lebih luas.

## STEP 5 — Metadata sumber dana + ARKAS year-only sync

**Status:** ✅ **COMMITTED dan BROWSER VERIFIED** pada `52586b9`.

- Local implementation dan contract test PASS.
- ARKAS memakai tahun saja; BKU/BHP tetap semester.
- Payload sync dan hydration mempertahankan `sumber_dana`.
- Browser akun sekolah memverifikasi ARKAS 331 baris tahun 2026 tanpa mismatch semester.
- Browser akun sekolah memverifikasi `SUMBER DANA: BOSP Reguler` setelah alur sync/restore.
- Backfill dataset lama yang memang kosong tetap opsional; tidak menghalangi fix baru.

## STEP 6 — Grafik sekolah

**Status:** ✅ **DONE 100%** untuk akun sekolah yang diaudit.

- Grafik hanya muncul pada akun sekolah dan dua tab target: REKAP SEMESTER serta REKAP BELANJA.
- Desain mengikuti referensi: 5 metric cards, Rincian Belanja donut + legend, Perbandingan Dana, dan Trend Penyaluran & Belanja.
- Angka chart membaca sel tabel yang sudah dirender dari engine yang sama; parity browser PASS pada kedua tab.
- BKU/PAJAK tidak menampilkan dashboard grafik.
- Mobile viewport 375px tidak overflow horizontal.
- Console/runtime error selama audit: kosong.
- Evidence: `step3/s6d_semester_design.png`, `step3/s6d_belanja_design.png`, `step3/s6d_mobile375.png`.

## STEP 7 — Tema gelap

**Status:** ⏳ NOT STARTED.

- Semua tab dan role.
- Tidak boleh mengubah logic/data.

## STEP 8 — Full regression/E2E

**Status:** 🟡 IN PROGRESS.

- Contract tests sudah bertambah.
- Matrix semua role, periode, empty-state, filter, chart, dan responsive masih perlu dijalankan.

## STEP 9 — Release

**Status:** ⏳ NOT STARTED.

- Backup/restore.
- RLS dan akses silang.
- Session persistence lintas restart.
- Staging.
- Soft launch.
- Production.

---

# 7. DONE / IN PROGRESS / BLOCKED / NEXT

## ✅ DONE / LOCKED

- Single source of truth blueprint.
- Role dan server-side scope dasar.
- Agregasi BKU/BHP/RO regional untuk scope user-tested.
- Header compact BKU/BHP admin.
- Label `BARANG HABIS PAKAI (BHP)`.
- Popup history ringkas admin.
- Pencarian manual dasar untuk Admin Kecamatan/Kabupaten, diverifikasi browser.
- Rekap tetap semua sekolah + highlight/scroll context, diverifikasi browser.
- State context history/sekolah di-reset saat pergantian role.
- Commit `95a0630`, `11064ca`, dan `52586b9`.

## 🟡 IN PROGRESS

- Full regression/E2E matrix.

## 🟠 PENDING VERIFICATION

- Full regression/E2E semua role, periode, empty-state, chart, dan responsive pada STEP 8.
- Release/security gate pada STEP 9.
- Backfill hanya jika ditemukan dataset yang benar-benar kehilangan metadata dari sumber asli.

## ⛔ BLOCKED

STEP 3 role matrix dan STEP 6 grafik akun sekolah sudah ditutup DONE 100% berdasarkan audit browser dan contract test. Full regression/release tetap dikelola pada STEP 8–9.

## NEXT ACTION — tepat setelah blueprint ini

```text
1. Lanjutkan STEP 7: tema gelap semua tab.
2. Jalankan full regression/E2E STEP 8 setelah perubahan tema.
3. Lanjutkan STEP 9 release/security.
```

---

# 8. EVIDENCE REGISTER

## Commits

- `a1bffca Enforce one active session per account`
- `95a0630 Implement regional BKU BHP RO layout`
- `11064ca Summarize regional history and manual search`
- `52586b9 Fix ARKAS year gate and preserve source fund`

## Contract/regression tests yang sudah PASS pada pemeriksaan terbaru

```text
test-source-fund
test-history-summary
test-history-cross-tab
test-stage1-regional-editor
test-stage1-ro-aggregate
test-regional-scope
test-regional-upload
verify-regional-empty
server.js syntax
public/app.js syntax
```

## Referensi yang dipertahankan

- `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`
- `sample/ref/rencana perubahan UI/`
- audit, golden fixture, sample PDF, dan hasil browser read-only.

Referensi bukan roadmap. Perubahan konsep hanya sah jika dicatat di blueprint ini.

---

# 9. DEVELOPMENT WORKFLOW — WAJIB

```text
Blueprint
   ↓
Current Phase / Current Sprint
   ↓
Task + acceptance criteria
   ↓
Source change
   ↓
Syntax check
   ↓
Contract/regression test
   ↓
Browser/E2E verification bila diperlukan
   ↓
Update blueprint pada perubahan yang sama
   ↓
Commit
   ↓
Next phase
```

## Aturan dokumentasi

1. Setiap perubahan source, schema, UI, test, konfigurasi, deployment, atau hasil audit wajib memperbarui file ini.
2. Setiap status wajib menyebut bukti: commit, test, browser, atau user verification.
3. Jangan menghapus audit/workbook/gambar referensi yang masih menjadi bukti.
4. Jangan memasukkan artefak eksplorasi ke commit tanpa keputusan eksplisit.
5. Setelah perubahan UI, catat role, tab, viewport, screenshot/baseline, dan accessibility check.
6. Setelah perubahan angka/grafik, catat fixture dan parity tabel–engine–chart.
7. Setelah perubahan persistence, catat migration/schema/probe/rollback.
8. Jika status berubah menjadi `LOCKED`, tulis keputusan dan sumber lock di Lock History.
9. Jika test gagal, status harus `IN PROGRESS`, `PENDING VERIFICATION`, atau `BLOCKED`; tidak boleh ditulis DONE.
10. Sebelum mulai task baru, baca bagian **Current Phase**, **Status per tahap**, dan **NEXT ACTION**.

---

# 10. CHANGELOG BLUEPRINT

| Tanggal | Perubahan | Status |
|---|---|---|
| 2026-09-03 | Blueprint diubah ke format MASTER PROJECT BLUEPRINT: control, status legend, progress dashboard, current phase, sprint, lock history, roadmap, evidence, dan next action | ACTIVE |
| 2026-09-03 | History summary/manual search diverifikasi user pada Admin Kecamatan/Kabupaten dan committed sebagai `11064ca` | LOCKED |
| `52586b9` / 2026-09-03 | Source-fund lineage + ARKAS year-only gate: test PASS dan browser user verification PASS; data lama sumber dana sudah tersedia; ARKAS error test disengaja untuk validasi pesan | LOCKED COMMIT |
| `c0d298b` / 2026-09-03 | STEP 3 role matrix: Admin Kecamatan Purwadadi, Admin Kabupaten Subang, dan Super Admin search/reset/scope/history/auto-scroll PASS; Sekolah juga terverifikasi; STEP 3 ditutup DONE 100% untuk role yang diaudit | LOCKED USER VERIFICATION |

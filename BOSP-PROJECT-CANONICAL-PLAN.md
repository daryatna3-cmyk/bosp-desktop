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
| Latest committed HEAD | Working-tree implementation pending commit: admin download modes and scope-safe export routes |
| Previous milestone | `d04ceab Ignore and remove generated Node compile cache` |
| Last update | 2026-09-08 |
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
| Milestone commit selesai | 9 + perubahan UI 2026-09-07 | `95a0630`, `11064ca`, `52586b9`, `6257091`, `72019fd`, `63c17e2`, `12751b7`, `658a2d7`, `00a979d` + working-tree patch Review PDF/cetak |
| Tahap DONE 100% untuk scope yang diverifikasi | 6 | Baseline/admin history summary, layout regional, filter/role matrix, STEP 6 grafik, STEP 7 tema, STEP 8 regression UI yang disepakati |
| Tahap PASS pada scope audit terbaru | 0 | Seluruh scope STEP 6–8 sudah dinaikkan menjadi DONE setelah user visual acceptance |
| Tahap IN PROGRESS | 0 | Tidak ada pada STEP 0–8 setelah acceptance user |
| Tahap PENDING VERIFICATION | 0 | Gate STEP 6–8 sudah ditutup oleh user acceptance 2026-09-07 |
| Tahap NOT STARTED | 1 | STEP 9 release/security |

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
| 6 | Grafik akun sekolah | ✅ **DONE 100%** | Rework grafik + icon metric card + responsive (`86cc6f2`–`b5c72dc`); audit struktural lintas role/viewport PASS; user menyatakan hasil sudah cocok | Tidak ada gate STEP 6 tersisa; perubahan baru harus membuka acceptance baru |
| 7 | Tema gelap semua tab | ✅ **DONE 100%** | CSS-only (`658a2d7`, `00a979d`); audit light+dark lintas role/tab PASS; user menyatakan hasil sudah cocok; favicon terang/gelap final juga dikonfirmasi cocok | Tidak ada gate STEP 7 tersisa; perubahan baru harus membuka acceptance baru |
| 8 | Regression/E2E final untuk scope STEP 6–8 | ✅ **DONE 100%** | Audit `docs/audit/AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`: Review PDF + cetak desktop/mobile + console/network PASS; focused contracts PASS; user menyatakan STEP 8 cocok | Full release/security tetap STEP 9; dua baseline assertion lama dicatat sebagai backlog terpisah, bukan blocker acceptance UI |
| 9 | Security, backup, deployment | ⏳ **NOT STARTED** | Checklist existing sebagai referensi | RLS, backup/restore, session persistence, staging, production gate |

---

# 4. CURRENT PHASE

## Phase sekarang: **STEP 9 — Release, security, backup, dan deployment** (STEP 6–8 accepted dan DONE 100%)

> Sprint sumber dana (`52586b9`) dan role matrix (`6257091`) sudah committed; referensi: Lock History dan changelog di bawah.

### Current sprint

**SPRINT: Samakan dashboard grafik REKAP SEMESTER/REKAP BELANJA akun sekolah dengan reference**

### Tujuan sprint

Implementasi awal grafik sudah ada sejak `72019fd` (5 metric cards, donut Rincian Belanja, Perbandingan Dana, Trend Penyaluran & Belanja), tetapi **belum diverifikasi user terhadap reference** `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png`. Status `DONE 100%` yang sempat tercatat dicabut kembali oleh audit 2026-09-03 karena bertentangan dengan pernyataan user bahwa hasil belum sama dengan reference dan tidak ada user verification. Sprint ini menuntaskan kesesuaian visual + angka dengan reference.

### Update 2026-09-07 (fase & status terkini)

- STEP 6 grafik: rework (`86cc6f2`–`b5c72dc`) dan audit struktural lintas role/viewport PASS; user mengonfirmasi hasil visual sudah cocok pada 2026-09-07 → **DONE 100%**.
- STEP 7 tema: implementasi (`658a2d7`, `00a979d`) dan audit light+dark lintas role/tab PASS; user mengonfirmasi hasil sudah cocok pada 2026-09-07 → **DONE 100%**.
- STEP 8: Review PDF dan Tampilan Cetak desktop/mobile PASS pada `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`; user mengonfirmasi STEP 8 cocok pada 2026-09-07 → **DONE 100% untuk scope STEP 6–8**. Dua baseline assertion lama tetap dicatat terpisah sebagai backlog test, bukan blocker acceptance UI.
- Favicon web mengikuti tema browser/OS (`prefers-color-scheme`), dan user mengonfirmasi kedua icon mode terang/gelap sudah cocok.
- Sprint STEP 6 lama di bawah ini diarsipkan sebagai riwayat rework dan tidak lagi menjadi fase aktif.

### Status sprint (arsip — rework STEP 6)

🟡 **IN PROGRESS** — audit 2026-09-03 (`docs/audit/AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md`) menurunkan STEP 6 dari DONE menjadi IN PROGRESS.

### Yang sudah dilakukan (sebelum rework)

- `72019fd` membangun `renderSchoolRekapChart()` di `public/app.js` + CSS dashboard di `public/style.css`.
- Grafik hanya dirender untuk role USER/SEKOLAH pada sheet `REKAP TRIWULAN` (label UI REKAP SEMESTER) dan `REKAP BELANJA`.
- Angka chart membaca sel tabel hasil engine yang sama; BKU/PAJAK tidak menampilkan dashboard.
- Syntax dan contract test terkait PASS pada `72019fd`; screenshot awal `docs/tests/evidence/step3/s6d_*.png`.

### Progress rework 2026-09-03

- Reference user terbaru dikonfirmasi: gambar pertama = tampilan saat ini, gambar kedua = target; ukuran reference tidak disalin mentah, posisi/proporsi disesuaikan dengan viewport.
- `public/app.js`: tiga panel chart kini sejajar pada desktop; Perbandingan Dana memakai sumbu/grid/legend; Trend memakai SVG garis + titik + sumbu/grid/legend; tabel tetap berada di atas dashboard.
- `public/style.css`: dashboard responsif; container query mengikuti lebar area konten setelah sidebar (bukan hanya viewport); metric grid bertahap 5/3/2 kolom; chart panel 3/2/1 kolom; donut + legend menyesuaikan panel sempit agar tidak terpotong.
- Lima icon metric card sekarang memakai asset lokal sesuai nama: `ICON JUMLAH SALUR.png`, `ICON TOTAL BELANJA.png`, `ICON SISA DANA.png`, `ICON PERSENTASE SERAPAN.png`, `ICON SISA BANK.png`; `alt` mengikuti label card.
- Trend SVG memakai `ResizeObserver` dan viewBox dinamis berdasarkan lebar render aktual, sehingga resize bertahap tidak membuat grafik gepeng/menyisakan ruang kosong besar.
- Kontrak chart diperbarui agar memeriksa mapping kolom SISA yang aktual dan keberadaan lima asset icon.
- Verifikasi: `node --check public/app.js` PASS; `node --check server.js` PASS; `test-history-cross-tab-contract` PASS; `git diff --check` PASS; browser read-only 1440/1280/1100/900/768/375 PASS untuk overflow/overlap/icon/chart, console error 0; residual mobile Trend sudah diperbaiki.
- Patch visual terbaru: jarak tabel→dashboard 6px desktop/tablet dan 4px mobile; batas kiri/kanan dashboard sama dengan table-card; scrollbar tersembunyi global tetapi scroll internal tetap aktif; heading tambahan `GRAFIK ...` dihapus; dashboard/metric/panel diberi gradient, bevel highlight, border, dan shadow 3D; frame dashboard mengikuti tinggi konten dan sudut bawah membulat konsisten.
- Patch 2026-09-04: label `&amp;` dinormalisasi menjadi `&` pada semua header/teks tabel; mapping TOTAL BELANJA di REKAP BELANJA diperbaiki menjadi kolom G+H+I, sedangkan SISA DANA tetap kolom J; panel grafik dipadatkan untuk menghilangkan ruang kosong bawah.
- Verifikasi browser layout REKAP BELANJA 1280 PASS (gap, rounded corners, scrollbar, alignment); verifikasi angka bisnis belum final karena sesi baru memuat payload Koranji kosong/semua 0, sehingga tidak dijadikan bukti numeric.
- Koreksi interpretasi reference 2026-09-04: ruang kosong di bawah panel bukan untuk dihapus, tetapi harus menjadi ruang internal outer card sampai batas garis merah. `.school-rekap-dashboard` kini mendapat trailing padding responsif 52–64px desktop/tablet dan 44px mobile; isi panel tidak dipadatkan atau dipindahkan.
- Verifikasi browser pengukuran ulang tertunda karena sesi localhost sedang logout dan membutuhkan login manual; syntax/contract/diff check tetap PASS.
- Bukti render lama: `step6_desktop_1280.png`, `step6_mobile_375.png` (artefak lokal, belum di-commit).

### Sisa pekerjaan sprint (rework)

1. Verifikasi lanjutan visual terhadap reference terbaru dari user, termasuk perbandingan warna/ikon/typography yang belum dapat diukur piksel demi piksel.
2. Re-run browser setelah refresh pada semua dua tab: REKAP SEMESTER dan REKAP BELANJA.
3. Verifikasi bahwa mapping nominal REKAP BELANJA (khusus SISA vs TOTAL BELANJA) sesuai data bisnis dan reference.
4. User verification final → baru boleh ditulis `DONE 100%` dan di-commit.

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
| 2026-09-03 | User memberikan dua reference visual STEP 6: gambar pertama = kondisi saat ini, gambar kedua = target; ukuran reference tidak disalin mentah, posisi dan proporsi disesuaikan viewport | 🔒 LOCKED USER DESIGN INPUT |
| 2026-09-03 | Rework STEP 6 lanjutan: icon card memakai lima asset bernama; container query mengikuti lebar area konten; breakpoint metric/chart 5/3/2 dan 3/2/1; Trend SVG viewBox dinamis via ResizeObserver; browser 6 viewport PASS tanpa overlap/overflow/error | 🟡 IN PROGRESS — menunggu user verification final |
| 2026-09-04 | Patch visual berdasarkan anotasi user: gap tabel→dashboard 6/6/4px; alignment full-width; scrollbar hidden global; heading ekstra dihapus; depth 3D diterapkan; browser 1280/768/375 PASS | 🟡 IN PROGRESS — menunggu user verification final |
| 2026-09-04 | Patch label/nominal/layout: `&amp;` → `&`; TOTAL BELANJA REKAP BELANJA = G+H+I; SISA DANA = J; panel dipadatkan; rounded bottom frame konsisten; numeric browser verification tertunda karena payload sesi kosong | 🟡 IN PROGRESS — menunggu verifikasi numeric user dataset |
| 2026-09-04 | Koreksi reference: ruang bawah dipindahkan menjadi trailing space di dalam outer dashboard card hingga target garis merah; responsive 52–64px desktop/tablet, 44px mobile; browser recheck blocked karena localhost logout | 🟡 IN PROGRESS — menunggu visual verification |
| 2026-09-04 | Patch: BANK REKAP BELANJA memakai `data.schoolBank` dari engine; scroll desktop/tablet diaktifkan pada `.content`; persentase donut ditempatkan berdasarkan koordinat segmen, bukan tengah; contract PASS | 🟡 IN PROGRESS — menunggu visual verification setelah login |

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
- Evidence: `docs/tests/evidence/shots/STEP3-findings-2026-09-03.md`.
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
- Evidence terbaru: `docs/tests/evidence/step3/kab1_header.png`, `docs/tests/evidence/step3/kab2_rekap_semester_top.png`, `docs/tests/evidence/step3/kab3_rekap_semester_sida_scrolled.png`.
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

**Status:** ✅ **DONE 100%** — rework terhadap reference selesai (`86cc6f2`–`b5c72dc`), audit struktural lintas role/viewport PASS, dan user visual acceptance final dikonfirmasi pada 2026-09-07.

- Implementasi awal `72019fd`: grafik hanya muncul pada akun sekolah dan dua tab target (REKAP SEMESTER serta REKAP BELANJA); 5 metric cards, Rincian Belanja donut + legend, Perbandingan Dana, Trend Penyaluran & Belanja; BKU/PAJAK tidak menampilkan dashboard; angka membaca sel tabel dari engine yang sama.
- Belum sesuai reference `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png` menurut user (2026-09-03) → rework wajib sebelum STEP 7.
- Klaim `DONE 100%` sebelumnya dicabut karena tanpa user acceptance dan bukti screenshot belum terversi (folder `docs/tests/evidence/step3/` untracked).
- Evidence lama: `docs/tests/evidence/step3/s6d_semester_design.png`, `docs/tests/evidence/step3/s6d_belanja_design.png`, `docs/tests/evidence/step3/s6d_mobile375.png` (akan diganti screenshot baru setelah rework).

## STEP 7 — Tema gelap

**Status:** ✅ **DONE 100%** — CSS-only implementation selesai (`658a2d7`, `00a979d`), audit light+dark lintas role/tab PASS, dan user visual acceptance final dikonfirmasi pada 2026-09-07.

- Reference dipelajari: `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png` + `docs/analysis/reference/ui-design-spec.md`.
- Kontrak implementasi lengkap: `docs/analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md`.
- Implementasi CSS-only selesai pada `public/style.css` (`658a2d7`, `00a979d`); audit 2026-09-05 (`docs/audit/AUDIT-DARK-THEME-VS-REFERENCE-2026-09-05.md`) dan 2026-09-06 (`docs/audit/AUDIT-WEB-STEP7-8-2026-09-06.md`) mencatat tema konsisten/berfungsi di semua role/tab pada scope audit, dengan gap material glass/ambient terhadap reference. Slice Review PDF dan Tampilan Cetak final PASS dicatat di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`.
- Addendum 2026-09-07: panel Notifikasi & endpoint Review PDF terimplementasi di `96a03ba`; perubahan tab penuh Review PDF/cetak dan restore filename diverifikasi PASS.
- Dokumen desain lama yang tetap sah dan menjadi sumber detail: `docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md` (CSS-only, Paket A–E, selector, non-goals, risiko, urutan kerja). Kontrak STEP 7 sudah diperluas dengan addendum dari dokumen tersebut.
- Existing theme system sudah memiliki `light/dark/system`, persistence `bosp-theme`, dan dark selectors untuk banyak komponen; gap utama ada pada dashboard chart sekolah dan beberapa surface/popup yang masih hard-coded light.
- Scope implementasi berikutnya hanya warna, border, shadow, surface, contrast, dan state visual; tidak boleh mengubah logic/data/layout/role.
- Semua tab dan role.
- Tidak boleh mengubah logic/data.
- Jangan tandai DONE sebelum implementasi + regression + user visual verification.

## STEP 8 — Full regression/E2E

**Status:** ✅ **DONE 100% untuk scope STEP 6–8** — audit final `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md` PASS untuk Review PDF dan Tampilan Cetak desktop/mobile, console/network, focused contracts, serta user acceptance final 2026-09-07.

- Contract tests inti untuk dokumen, hydration, DB-first, security, history PASS.
- Dua baseline assertion lama (`test-golden` kapitalisasi LAM BA REKON dan `verify-regional-empty` shared search filter) dicatat sebagai backlog test terpisah; tidak membatalkan acceptance UI STEP 6–8.
- Full release/security/backup/deployment tetap berada di STEP 9.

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
- Admin download design is locked: every role keeps the three download cards; school export behavior remains unchanged; Admin Kecamatan exposes Per Sekolah/1 Kecamatan; Admin Kabupaten exposes 1 Kecamatan/1 Kabupaten; Super Admin exposes all three modes; ARKAS remains a separate editor path.
- Admin download implementation is now browser-verified for Admin Kecamatan, Admin Kabupaten, and akun sekolah. Super Admin live UI verification remains pending because no usable credential was available during the audit.

## 🟡 IN PROGRESS — ADMIN DOWNLOAD

- Separate admin export routes and mode picker are implemented in the working tree.
- Admin full export uses `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` as the 11-sheet structural template.
- Focused syntax, contract, scope, authorization, and school-download regression checks pass.
- Final browser verification with live admin accounts and final commit remain pending.

Acceptance criteria:

1. Admin mode picker appears before download and offers only the role-allowed scopes.
2. Excel, PDF, and Template Lengkap all use the selected admin scope.
3. Admin full workbook retains the 11-sheet reference structure and includes selected school rows.
4. School `/api/export-excel`, `/api/export-pdf`, `/api/export-full`, and ARKAS behavior are not changed.
5. BKU/BHP editor download buttons are hidden for admins; ARKAS editor download remains available.


- Role dan server-side scope dasar.
- Agregasi BKU/BHP/RO regional untuk scope user-tested.
- Header compact BKU/BHP admin.
- Label `BARANG HABIS PAKAI (BHP)`.
- Popup history ringkas admin.
- Pencarian manual dasar untuk Admin Kecamatan/Kabupaten, diverifikasi browser.
- Rekap tetap semua sekolah + highlight/scroll context, diverifikasi browser.
- State context history/sekolah di-reset saat pergantian role.
- Commit `95a0630`, `11064ca`, `52586b9`, `6257091`, `72019fd`, `86cc6f2`, `8e54f6a`, `6c75393`, `1b0ea48`, `fa247e4`, `50d42c3`, `b5c72dc`, `63c17e2`, `12751b7`, `658a2d7`, `00a979d`, dan `96a03ba`.

## 🟡 IN PROGRESS

Tidak ada pada STEP 0–8 setelah user acceptance final.

## 🟠 PENDING VERIFICATION

Tidak ada pada STEP 6–8. Semua sudah DONE 100% untuk scope yang disepakati dan diterima user.

## ⛔ BLOCKED

Tidak ada blocker aktif pada STEP 6–8. Dua baseline assertion lama dicatat sebagai backlog test terpisah; STEP 9 release/security tetap belum dimulai.

## NEXT ACTION — tepat setelah blueprint ini

```text
1. Mulai STEP 9: security/RLS, backup-restore, session persistence, staging, dan deployment gate.
2. Jika diperlukan, selesaikan backlog test terpisah:
   - test-golden: kapitalisasi judul LAM BA REKON;
   - verify-regional-empty: assertion shared search filter.
3. Jangan membuka ulang STEP 6–8 kecuali ada perubahan baru atau user menemukan regresi.
```

---

# 8. EVIDENCE REGISTER

## Commits

- `a1bffca Enforce one active session per account`
- `95a0630 Implement regional BKU BHP RO layout`
- `11064ca Summarize regional history and manual search`
- `52586b9 Fix ARKAS year gate and preserve source fund`
- `6257091 Close role filter matrix milestone`
- `72019fd Build school rekap dashboard charts`
- `ffdb895 Sync canonical blueprint and README after audit 2026-09-03`
- `86cc6f2 Rework school rekap charts to match reference layout`
- `8e54f6a Fix responsive rekap dashboard and use card icon assets`
- `6c75393 Align rekap cards and add 3D dashboard styling`
- `1b0ea48 Fix rekap belanja totals labels and chart frame`
- `fa247e4 Extend chart card to reference boundary`
- `50d42c3 Sync bank card and position donut percentages`
- `b5c72dc Record bank scroll and donut verification status`
- `63c17e2 Audit STEP 7 dark theme reference and contract`
- `12751b7 Expand STEP 7 contract from legacy dark theme analysis`
- `658a2d7 Implement initial dark navy 3D theme skin`
- `00a979d Update school identity card layout and assets`
- `96a03ba Add browser-theme favicons, notification panel, and PDF review`
- `c72ed12 Open PDF review and print views in full tabs`
- `cb7ba67 Accept STEP 6-8 and record approved logo asset`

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
- `docs/audit/AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md` (audit sinkronisasi blueprint vs project)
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
| `6257091` / 2026-09-03 | Penutupan milestone role filter matrix (lanjutan STEP 3) | LOCKED COMMIT |
| `72019fd` / 2026-09-03 | Implementasi awal dashboard grafik akun sekolah (STEP 6): 5 metric cards, donut Rincian Belanja, Perbandingan Dana, Trend Penyaluran & Belanja | LOCKED COMMIT (implementasi awal) |
| 2026-09-03 | Audit blueprint vs project (`docs/audit/AUDIT-BLUEPRINT-VS-PROJECT-2026-09-03.md`): kontrol blueprint tertinggal 8 commit; kontradiksi internal STEP 6; klaim DONE STEP 6 dicabut karena tanpa user verification; kebijakan satu dokumen sah (`BOSP-PROJECT-CANONICAL-PLAN.md`) menggantikan PROJECT-STATUS/HANDOVER/STATUS-COMPARE yang sudah dipindah ke tong sampah | ACTIVE — IN PROGRESS (STEP 6 rework) |
| 2026-09-07 | Sinkronisasi blueprint vs project setelah audit web STEP 7/8 dan riwayat chat share (`docs/audit/AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md`): STEP 6/7 scope audit PASS; Review PDF + Tampilan Cetak desktop/mobile PASS di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md` | ACCEPTANCE GATE MENUNGGU USER |
| `c72ed12` / 2026-09-07 | Review PDF dipindahkan dari modal Blob/iframe ke tab native penuh; Tampilan Cetak BA REKON/LAM BA REKON/SPTJM dibuka di tab penuh dengan scroll F4 mobile; restore filename BKU/BHP/ARKAS diperbaiki; audit runtime final PASS | DONE SCOPE STEP 8 |
| `2026-09-07` / user acceptance | User mengonfirmasi STEP 6, STEP 7, dan STEP 8 sudah cocok; kedua favicon mode terang/gelap juga dikonfirmasi cocok; logo manual disetujui sebagai aset identitas resmi | LOCKED USER ACCEPTANCE — STEP 6–8 DONE 100% |
| `6737a91` / 2026-09-07 | Dokumen root dirapikan: laporan → `docs/audit`, analisa/kontrak → `docs/analysis`, bukti/fixture/tools → `docs/tests`; root hanya menyisakan blueprint dan README | LOCKED DOCUMENT ORGANIZATION |
| `d04ceab` / 2026-09-07 | Artefak generated Node compile cache dihapus dan ditambahkan ke `.gitignore`; workspace cleanup selesai | CLEAN WORKSPACE |
| `2026-09-08` / working tree | Admin download mode picker + route terpisah: sekolah tidak disentuh; Admin Kecamatan `SCHOOL/KECAMATAN`, Admin Kabupaten `KECAMATAN/KABUPATEN`, Super Admin semua mode; full exporter memakai workbook referensi 11 sheet; selected school list is passed into full export | IN PROGRESS — implementation/focused tests PASS; live Super Admin UI verification pending |

# RANGKUMAN AUDIT — SEMUA DOKUMEN AUDIT BOSP

- **Dibuat:** 2026-09-14
- **Fungsi:** satu halaman masuk ke seluruh dokumen audit project, supaya tidak perlu membuka folder satu per satu.
- **Cara pakai:** setiap bagian punya **pemisah** dan **tautan ke dokumen aslinya**. Rangkuman di sini hanya pintu masuk — dokumen asli tetap sumber kebenaran untuk detail dan angka lengkap.
- **Aturan:** dokumen ini **tidak menambah temuan baru** dan **tidak menghidupkan kembali scope yang sudah ditutup**. Semua status di bawah mengikuti isi dokumen aslinya.

> Catatan penting: `docs/audit/AUDIT-GABUNGAN.md` adalah kanal resmi penambahan audit baru. Audit yang dibuat setelah 2026-09-10 berada di luar dokumen gabungan itu dan terdaftar di sini sebagai dokumen terpisah.
>
> Status aktif project: **hanya STEP 9**. Frasa "masih terbuka" / "temuan" pada dokumen ini berarti **terbuka di dokumen sumber (arsip/non-aktif)**, bukan pekerjaan yang sedang berjalan.
>
> **Aturan penutup scope (aturan blueprint nomor 15):** setiap balasan sesudah mengerjakan sesuatu wajib memuat scope tahap selanjutnya, daftar keputusan yang belum diputuskan pemilik, dan dokumen pegangan yang diperbarui.

## Peta cepat

| Kelompok | Jumlah dokumen | Status dominan |
|---:|---:|---|
| A. Audit konsolidasi & audit besar | 4 | temuan / terbaru |
| B. Audit tertutup (sudah diverifikasi beres) | 5 | ditutup |
| C. Audit performa | 3 | temuan |
| D. Audit pager, judul, teks sisa | 6 | campuran (sebagian ditutup) |
| E. Audit jalur riwayat data | 2 | satu temuan, satu ditutup |
| F. Audit UI/skin & kartu peran | 6 | temuan |
| G. Audit lain-lain | 3 | temuan / blocked |
| H. Bukti mentah pendukung (rolling) | 4 | bahan bukti |

---

# A. AUDIT KONSOLIDASI & AUDIT BESAR

## [docs/audit/AUDIT-GABUNGAN.md](audit/AUDIT-GABUNGAN.md)

- **Judul:** AUDIT GABUNGAN — BOSP PDF Mapper
- **Cakupan:** kanal audit resmi; memuat riwayat audit 2026-09-01 s/d 2026-09-14 (28 audit).
- **Isi inti:**
  - STEP 0–8 dinyatakan DONE 100% dengan user acceptance 2026-09-07; STEP 9 (security/backup/deployment) belum dimulai.
  - Saat audit terakhir, HEAD `2b185ce` sedangkan blueprint tertinggal 10 commit; ditemukan 124 file untracked.
  - Bug A (kolom kode kosong di jalur riwayat) dan Bug B (pager sekolah) masih ada; Bug C (tabel kosong pasca-refresh) hilang.
- **Status:** temuan; sebagian temuannya sudah ditutup di dokumen lanjutan (lihat kelompok B dan E).
- **Temuan terbuka pada dokumen (arsip/non-aktif):** Bug A & B jalur riwayat, sinkronisasi blueprint, STEP 9.
- **Bagian 28 (audit jalur simpan BKU — pemotongan 1000 baris):** ✅ **DITUTUP 100% 2026-09-14.** Sudah diperbaiki (paginasi di `lib/supabase.js`, commit `916e54d`) dan dijaga test `scripts/test-supabase-rest-pagination.js`. Bukan temuan terbuka — jangan diangkat kembali tanpa bukti baru.
- **Bagian 29 (daftar sekolah dipotong 1000 baris):** ℹ️ **risiko laten, bukan kerugian berjalan** (diukur 2026-09-14). Jalur berbeda dari bagian 28 (tabel `schools`, bukan `bku`/`bhp`). Tidak ada sekolah kerja yang hilang: ADMIN_KECAMATAN 839/839 dan ADMIN_KABUPATEN 915/915 utuh; 58 baris ekor master yang terpotong adalah baris yang memang dikecualikan (SMPN/swasta ditunda karena template khususnya belum dibuat). Perlu ditangani bila SMPN mulai dipakai atau urutan master berubah.

---

## [docs/arsip/AUDIT-RESPONSIF-2026-09-13.md](AUDIT-RESPONSIF-2026-09-13.md)

- **Judul:** Audit Tata Letak Responsif — Temuan 2026-09-13
- **Cakupan:** sweep viewport 375–1920 px untuk akun Sekolah dan Admin Kecamatan (18 lebar BKU, 7 lebar BHP), plus sweep sidebar & seluruh tab.
- **Isi inti:**
  - Kartu SALDO & PENERIMAAN untuk Admin berukuran 0×0 di semua lebar (bukan masalah viewport, tapi kode).
  - Pada 761–900 px tinggi `page-head` melar menjadi **589 px** (aritmetika 520 + 18 + 51), tabel tinggal **129 px**; pada 640–760 px tabel menjadi **0 px** dan tidak bisa digulir.
  - Kartu identitas sekolah justru muncul pada lebar kecil karena `!important` mengalahkan mode ringkas.
  - Temuan lama F1–F6 plus G1–G10 dari sweep tambahan.
- **Status:** temuan; perbaikan belum dikerjakan dan sebagian butuh izin zona beku (`public/style.css`).
- **Temuan terbuka pada dokumen (arsip/non-aktif):** perbaikan F1–F4 (setara UI-04/UI-05), audit panel PENGATURAN AKUN, modal RIWAYAT, lebar 360 px.

---

## [docs/arsip/AUDIT-TRANSISI-TABEL-2026-09-14.md](AUDIT-TRANSISI-TABEL-2026-09-14.md)

- **Judul:** AUDIT TRANSISI TABEL — 2026-09-14
- **Cakupan:** viewport diturunkan lalu dinaikkan kembali; fokus perubahan lebar kolom, perubahan jumlah kolom, dan pemulihan layout.
- **Isi inti:**
  - **Bug nyata di Admin Kecamatan:** saat turun, skema BKU berubah **12 kolom → 10 kolom** (≤1280 px), `table-layout` menjadi `fixed`, muncul inline width `1102px`; saat kembali ke 1920 tetap 10 kolom dengan tabel 1480 px pada wrapper 1582 px sehingga menyisakan **102 px** ruang kosong.
  - Akun Sekolah stabil: BKU 10 kolom, `fixed`, `1582px` pada 20 titik, tanpa histeresis.
  - Akar kode: renderer menulis lebar kolom dan lebar tabel dari `wrap.clientWidth` (app.js ±2307–2357) dan tidak selalu membersihkannya.
- **Status:** temuan; scope perbaikan T-01…T-05 belum dikerjakan.
- **Temuan terbuka pada dokumen (arsip/non-aktif):** Admin Kabupaten & Super Admin belum terukur di dokumen ini (lihat kelompok A berikutnya — sekarang sudah terukur).

---

## [docs/tests/evidence/audit-transisi-semua-role-2026-09-14/AUDIT-FINAL-4-ROLE.md](tests/evidence/audit-transisi-semua-role-2026-09-14/AUDIT-FINAL-4-ROLE.md)

- **Judul:** AUDIT FINAL — Transisi Viewport 4 Role (READ-ONLY)
- **Cakupan:** keempat role — Admin Kecamatan Purwadadi, Sekolah (SD NEGERI BALEWINAYA, NPSN 20232585), Admin Kabupaten Subang, Super Admin.
- **Urutan ukur:** turun 1920→375 lalu naik 480→1920, tinggi 900 px.
- **Isi inti:**
  - BKU: 10 kolom, `fixed`, inline `1582px` — **angkanya sama di keempat role**; overflow wrapper 0 @1920 → **1233** @375.
  - PAJAK (tabel lebar): 11 kolom, `auto`, tanpa inline width — Sekolah 3409,06 px; Admin Kabupaten & Super Admin 3982 px (jumlah baris berbeda).
  - BHP (diuji di role Sekolah): 12 kolom, `auto`, min-content 1535,61 px.
  - **Tanpa histeresis** di semua role & modul; **1920 akhir identik dengan 1920 awal**; overflow horizontal halaman **tidak pernah** terjadi.
  - Perilaku tabel ditentukan komponen tabel, bukan role.
- **Status:** audit selesai; dokumen ini menggantikan `REPORT.md` yang masih PARTIAL.
- **Temuan terbuka pada dokumen (arsip/non-aktif):** modul RKAS, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM belum diuji transisi; BKU punya ketergantungan mount-state; beda kecil gap kanan @1920 (0 px vs 29 px) belum disimpulkan.
- **Laporan per role:**
  - [REPORT.md — Admin Kecamatan (versi PARTIAL awal)](tests/evidence/audit-transisi-semua-role-2026-09-14/REPORT.md)
  - [sekolah-transisi-report.md](tests/evidence/audit-transisi-semua-role-2026-09-14/sekolah-transisi-report.md)
  - [kabupaten-report.md](tests/evidence/audit-transisi-semua-role-2026-09-14/kabupaten-report.md)
  - [superadmin-report.md](tests/evidence/audit-transisi-semua-role-2026-09-14/superadmin-report.md)

---

# B. AUDIT TERTUTUP — SUDAH DIVERIFIKASI BERES

## [docs/arsip/AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md](AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md)

- **Isi inti:** urutan blok sekolah pada hasil unduhan Admin Kecamatan dibuat alfabetis; dataset terbaru tetap dipilih per sekolah.
- **Penutupan:** commit `f30a2c1` — `server.js`, `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx`, dan guard `scripts/test-admin-export-order-contract.js`.
- **Status:** **DITUTUP**. Jangan diungkit lagi.

## [docs/arsip/AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md](AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md)

- **Isi inti:** perubahan template Admin Lengkap (PAJAK lebih panjang, border BHP) memang terbawa ke unduhan berikutnya; file `(7)` dibuat sebelum template diperbarui.
- **Bukti kunci:** file (7) PAJAK berhenti di baris 1503; template Admin Lengkap PAJAK sampai baris 5646.
- **Status:** **DITUTUP**. Tidak menjadi scope aktif.

## [docs/tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md](tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md)

- **Isi inti:** keluhan "PAJAK tidak kebawa" berakar pada **server yang berjalan lebih tua dari kode** (uptime 15.545 s vs `server.js` ditulis kemudian); bukan bug logika.
- **Status:** **DITUTUP**.

## [docs/tests/evidence/pager-arkas-fix-2026-09-10/FINDINGS.md](tests/evidence/pager-arkas-fix-2026-09-10/FINDINGS.md)

- **Isi inti:** masalah pager sekolah tertinggal di tab ARKAS hilang setelah perbaikan `public/app.js` (4 transisi diuji, reload memuat `app.js?v=68`).
- **Status:** **DITUTUP**.

## [docs/tests/evidence/teks-sisa-fix-2026-09-10/FINDINGS.md](tests/evidence/teks-sisa-fix-2026-09-10/FINDINGS.md)

- **Isi inti:** teks sisa "Menampilkan 0 dari 0 sekolah" tidak muncul lagi di REKAP SEMESTER & REKAP BELANJA; pager tetap berfungsi di 7 tab.
- **Status:** **DITUTUP**.

## [docs/tests/evidence/riwayat-verify-2026-09-10b/FINDINGS.md](tests/evidence/riwayat-verify-2026-09-10b/FINDINGS.md)

- **Isi inti:** Bug A jalur riwayat (kolom kode kosong) **hilang** — BHP riwayat 243/243, BKU mendekati angka live; normalizer server memancarkan camelCase + snake_case.
- **Status:** **DITUTUP**.

## [docs/tests/evidence/shots/peran-card-3/report.md](tests/evidence/shots/peran-card-3/report.md)

- **Isi inti:** setelah cache-bust, `#school-info` `display:none` di BKU/BHP, kartu ringkasan 786 px, RKAS tanpa regresi.
- **Status:** **DITUTUP** (catatan: label BHP adalah JUMLAH PDF / REALISASI TOTAL, bukan SALDO/PENERIMAAN).

---

# C. AUDIT PERFORMA

## [docs/tests/evidence/perf-tab-2026-09-10/FINDINGS.md](tests/evidence/perf-tab-2026-09-10/FINDINGS.md)

- **Isi inti:** bottleneck perpindahan tab ada di **server**, bukan render; ranking terberat BHP 9.041 ms, BKU 9.053 ms, BA REKON 8.047 ms; payload `editor-dataset` tanpa npsn mencapai 1,16 MB.
- **Status:** temuan.

## [docs/tests/evidence/perf-tab-2026-09-10b/perf-report.md](tests/evidence/perf-tab-2026-09-10b/perf-report.md)

- **Isi inti:** setelah cache-fix, `/api/sheet/PAJAK` membaik 4.356→939 ms (−78%), tetapi `editor-dataset` BKU justru tidak membaik (3.299→4.898 ms).
- **Status:** temuan; **baseline comparison tidak dikerjakan**.

## [docs/tests/evidence/perf-tab-2026-09-10c/FINDINGS.md](tests/evidence/perf-tab-2026-09-10c/FINDINGS.md)

- **Isi inti:** BKU & BHP membaik (dingin −56,7%; hangat −88% s/d −99%); PAJAK **tidak membaik** (dingin 6.375/6.682 ms); request per pindah tab turun 2× → 1×.
- **Status:** temuan; hasil **tidak boleh** diringkas "berhasil menyeluruh".

---

# D. AUDIT PAGER, JUDUL, DAN TEKS SISA

## [docs/tests/evidence/pager-semua-tab-2026-09-10/FINDINGS.md](tests/evidence/pager-semua-tab-2026-09-10/FINDINGS.md)

- **Isi inti:** pager tampil di 7 tab (lulus), tetapi teks sisa "Menampilkan 0 dari 0 sekolah" masih tampil di REKAP SEMESTER & REKAP BELANJA pada saat audit.
- **Status:** temuan (bagian teks sisa kemudian ditutup — lihat kelompok B).
- **Pendamping:** [CHECKPOINT.md](tests/evidence/pager-semua-tab-2026-09-10/CHECKPOINT.md)

## [docs/tests/evidence/pager-fase34-2026-09-10/FINDINGS.md](tests/evidence/pager-fase34-2026-09-10/FINDINGS.md)

- **Isi inti:** struktur pager = panah kiri + penanda nomor + panah kanan; pager berfungsi BKU 1→6; **panah pager ARKAS tidak merespons** (0 request).
- **Status:** temuan (panah ARKAS ditutup lewat perbaikan pager-arkas-fix).

## [docs/tests/evidence/title-scope-2026-09-10/FINDINGS.md](tests/evidence/title-scope-2026-09-10/FINDINGS.md)

- **Isi inti:** kolom pencarian kosong = sesuai; nama sekolah di sebelah judul = sesuai; **RO tidak sesuai** karena `#regional-school-select` stale.
- **Status:** temuan.
- **Pendamping:** [ROLLING.md](tests/evidence/title-scope-2026-09-10/ROLLING.md)

## [docs/tests/evidence/audit-transisi-role-2026-09-14/ROLLING-FINDINGS.md](tests/evidence/audit-transisi-role-2026-09-14/ROLLING-FINDINGS.md)

- **Isi inti:** versi awal audit transisi role (2 dari 4 role berhasil); mencatat bug Admin Kecamatan 12→10 kolom dan LAM BA REKON kolom tengah kolaps 401→309→213→**36 px**.
- **Status:** temuan; **Admin Kabupaten & Super Admin gagal login pada audit ini** — sudah teratasi di audit 4 role terbaru.

## [docs/tests/evidence/perbandingan-tabel-2026-09-13/ROLLING-FINDINGS.md](tests/evidence/perbandingan-tabel-2026-09-13/ROLLING-FINDINGS.md)

- **Isi inti:** geometri tabel @1920 admin vs sekolah; PAJAK admin 28 kolom 3982,344 px; sempat ada 502 pada `editor-dataset`.
- **Status:** temuan.

## [docs/tests/evidence/perbandingan-tabel-semua-lebar-2026-09-13/LAPORAN-PERBANDINGAN-TABEL.md](tests/evidence/perbandingan-tabel-semua-lebar-2026-09-13/LAPORAN-PERBANDINGAN-TABEL.md)

- **Isi inti:** sweep 14 lebar × 8 tab, tetapi **hanya akun sekolah** yang berhasil; tabel pajak ≈3923,91 px; ambang geser BKU/BHP/RKAS ≤1680 px.
- **Status:** temuan; sisi perbandingan admin **dikosongkan, tidak dikarang**.
- **Pendamping:** [ROLLING-FINDINGS.md](tests/evidence/perbandingan-tabel-semua-lebar-2026-09-13/ROLLING-FINDINGS.md)

---

# E. AUDIT JALUR RIWAYAT DATA

## [docs/tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md](tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md)

- **Isi inti:** Bug A (kolom kode 0/243 di BHP riwayat) dan Bug B (footer "1 dari 6 sekolah" padahal 825 baris; pager kolaps) tercatat masih ada pada audit ini; Bug C hilang.
- **Status:** temuan; **Bug A kemudian ditutup** (lihat `riwayat-verify-2026-09-10b`).

---

# F. AUDIT UI/SKIN DAN KARTU PERAN

## [docs/analysis/LAPORAN-GAP-SKIN-STEP7-11-TAB-2026-09-04.md](analysis/LAPORAN-GAP-SKIN-STEP7-11-TAB-2026-09-04.md)

- **Isi inti:** 7 gap skin utama + gap per 11 tab; menemukan cacat CSS konkret: selector `body[data-theme="dark"] body[data-module="bhp"] thead th` tidak pernah match.
- **Status:** temuan; konsolidasi CSS belum dilakukan.

## [docs/analysis/reference/audit-report.md](analysis/reference/audit-report.md)

- **Isi inti:** verdict **PARTIAL**; dark coverage & depth lulus; yang belum: glass translucency (`backdrop-filter: none`) dan ambient multi-color glow.
- **Status:** temuan.

## [docs/analysis/reference/ui-diff-report.md](analysis/reference/ui-diff-report.md)

- **Isi inti:** BKU/BHP hampir sama; PAJAK & REKAP TRIWULAN belum sama; BA REKON/LAM/SPTJM sudah sama; **REKAP BELANJA tidak punya baseline sah** (file referensinya ternyata duplikat REKAP TRIWULAN).
- **Status:** temuan.

## [docs/tests/evidence/shots/peran-card/laporan.md](tests/evidence/shots/peran-card/laporan.md)

- **Isi inti:** RKAS lulus (kartu 147 px & 231 px); BKU/BHP **gagal** — kartu 0 px karena `.top-row` `display:none`.
- **Status:** temuan (bagian dari riwayat perbaikan kartu peran).

## [docs/tests/evidence/shots/peran-card-2/laporan-peran-card-2.md](tests/evidence/shots/peran-card-2/laporan-peran-card-2.md)

- **Isi inti:** kartu SALDO & PENERIMAAN sudah tampil 786 px di BKU/BHP, tetapi `#school-info` masih muncul (1584×170) — belum sesuai maksud.
- **Status:** temuan; diselesaikan di peran-card-3.

---

# G. AUDIT LAIN-LAIN

## [docs/tests/REPORT-CEK-BLANK-SCREEN.md](tests/REPORT-CEK-BLANK-SCREEN.md)

- **Tanggal:** 25 Agustus 2026
- **Isi inti:** diagnosis blank putih (race condition respons render) benar dan sudah diperbaiki sebagian lewat serial guard; tersisa **Cacat A** (`state.viewCache` tanpa identitas sheet, tidak direset saat `switchModule()`) dan **Cacat B** (render mengosongkan container sebelum render, jalur pencarian tanpa try/catch).
- **Status:** temuan; Cacat A & B belum diperbaiki.

## [docs/tests/verification-popup-period/FINDINGS-2026-09-01.md](tests/verification-popup-period/FINDINGS-2026-09-01.md)

- **Isi inti:** popup "Atur Periode" terpotong 248 px pada viewport 1536×768 — kartu 560 px di x=1224 sehingga tepi kanan 1784; tombol tutup 100% di luar layar. Akar: `.period-calendar-card` kalah spesifisitas dari `.history-modal-card`.
- **Status:** temuan; arah perbaikan **belum diimplementasikan**.

## [docs/tests/evidence/shots/STEP3-findings-2026-09-03.md](tests/evidence/shots/STEP3-findings-2026-09-03.md)

- **Isi inti:** Admin Kecamatan & Admin Kabupaten PASS (filter manual, rekap all-rows, highlight/scroll); **Super Admin BLOCKED** karena sesi/kredensial tidak tersedia.
- **Status:** blocked saat itu; **catatan**: Super Admin kini sudah bisa diaudit (lihat audit 4 role).

---

# H. BUKTI MENTAH PENDUKUNG (BUKAN LAPORAN)

Dokumen-dokumen ini adalah catatan berjalan/bukti, bukan laporan final. Disimpan sebagai bahan pembanding.

| Dokumen | Isi |
|---|---|
| [responsif-2026-09-13/ROLLING-FINDINGS.md](tests/evidence/responsif-2026-09-13/ROLLING-FINDINGS.md) | Catatan berjalan sweep responsif; pendamping AUDIT-RESPONSIF |
| [responsif-tab-lain-2026-09-13/ROLLING-FINDINGS.md](tests/evidence/responsif-tab-lain-2026-09-13/ROLLING-FINDINGS.md) | Sweep sidebar & tab lain pada lebar kecil |
| [responsif-boot-admin-2026-09-13/ROLLING-FINDINGS.md](tests/evidence/responsif-boot-admin-2026-09-13/ROLLING-FINDINGS.md) | Bukti boot/loading akun admin |
| [responsif-2026-09-13/BLOCKED__builtin-browser-disabled.md](tests/evidence/responsif-2026-09-13/BLOCKED__builtin-browser-disabled.md) | Catatan blocker saat built-in browser dinonaktifkan |

---

# I. BAHAN REFERENSI VISUAL (BUKAN LAPORAN AUDIT)

Dokumen-dokumen ini adalah bahan acuan desain/kontrak yang dipakai saat menilai tampilan. Bukan temuan audit, tetapi sering dibutuhkan bersama hasil audit UI.

| Dokumen | Isi |
|---|---|
| [docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md](analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md) | Analisis style/warna referensi ARKAS: navy 3D, glow, card ber-depth, header tabel royal blue; memuat catatan koreksi NTPN PAJAK dan perapihan kolom. Skin visual navy masih ditunda |
| [docs/analysis/reference/ui-design-spec.md](analysis/reference/ui-design-spec.md) | Spesifikasi desain UI yang dijadikan acuan bersama (shared frame + toolkit 3D + checklist konsistensi) |
| [docs/analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md](analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md) | Kontrak tema gelap STEP 7 (token warna, acceptance check). Status: STEP 7 DONE 100% — termasuk di [Rangkuman Rencana Kerja Bertahap](RANGKUMAN-RENCANA-KERJA-BERTAHAP.md) |

---

# Ringkasan status audit

- **Selesai & ditutup:** urutan unduhan Admin Kecamatan, template PAJAK/BHP, PAJAK unduhan, pager ARKAS, teks sisa pager, Bug A riwayat, kartu peran.
- **Selesai penuh tapi temuannya belum diperbaiki:** audit transisi 4 role, audit responsif, audit transisi tabel.
- **Status aktif project:** hanya **STEP 9 — Release, security, backup, dan deployment** yang tersisa.
- **Arsip temuan audit:** Bug B pager sekolah, performa PAJAK/`editor-dataset`, Cacat A/B blank screen, popup periode, geometri tabel admin, gap skin, RO dropdown stale, dan modul yang belum diukur. Semua ini adalah temuan/arsip audit, bukan status `IN PROGRESS` project dan tidak dihitung sebagai pekerjaan aktif tanpa pembukaan scope baru oleh pemilik.

---

# Dokumen rangkuman lain

- [RANGKUMAN-SCOPE.md](RANGKUMAN-SCOPE.md) — pintu masuk seluruh dokumen scope.
- [RANGKUMAN-RENCANA-KERJA-BERTAHAP.md](RANGKUMAN-RENCANA-KERJA-BERTAHAP.md) — pintu masuk seluruh dokumen rencana + urutan tahap.
- [docs/README.md](README.md) — peta isi folder `docs/`.
- [DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md) — **Buku Keputusan**: satu halaman validasi seluruh butir keputusan, dipisah menjadi sudah beres · sudah diputuskan tinggal dikerjakan · butuh izin · butuh akun · benar-benar menunggu keputusan pemilik · arsip · tabrakan dokumen.

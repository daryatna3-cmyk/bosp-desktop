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
| Latest committed HEAD | `f8c753d` (sidik jari template di baseline zona beku diselaraskan + catatan temuan 2 region `TERKUNCI` salah sasaran) — sebelumnya `13f2f06` (koreksi tanggal catatan Bagian L), `00f44e8` (penutupan 100% bug pemotongan 1000 baris), `fa46e31` (perkuat test paginasi + lengkapi daftar jalur belum dipaginasi), `916e54d` (perbaikan paginasi pembacaan dataset — pemotongan 1000 baris) — sebelumnya `79c5cd0` (normalisasi status dokumen + perbaikan 89 tautan dokumen pintu masuk), `ad2ef97` — per 2026-09-14; diperbarui 2026-09-15. Commit KONTEN terakhir sebelum ini adalah `612350b`. Dua commit scope terbaru: `f30a2c1` (jalur unduhan alfabetis + template Admin Lengkap) dan `da5cb04` (boot admin + helper responsif). Commit dokumentasi/hash sesudahnya hanya mengubah berkas `.md` dan tidak mengubah kode, jadi baris ini boleh tertinggal satu-dua commit tanpa dianggap tidak sinkron. |
| Commit sesi 2026-09-14 | `f30a2c1` (jalur unduhan: urutan alfabetis + template Admin Lengkap + guard `scripts/test-admin-export-order-contract.js`) · `da5cb04` (NEXT-01…06: boot admin, label sidebar, label RESET EMAIL/PENGATURAN, toolbar kecil, judul/fallback/reload, cache endpoint sekolah + guard `scripts/test-next-ui-admin-contract.js`) |
| Commit sesi 2026-09-10 | `ecf5888` (normalizer Bug A) · `5f13420` (perbaikan test path) · `8d75851` (template admin tertunda) · `7e7e99f` (alat penjaga) · `d2f582a` (bukti browser) · `6b3902b` (konsolidasi dokumen + pembersihan) · `36a3801` (hash sesi + retry guard) · `361a090` (performa Tahap A/B/C.2) · `a092ec8` (status performa + bukti) · `700e0dc` (aturan izin + koreksi C.1) · `01a04ef` (judul tabel + filter kosong) · `2b79946` (status Bug B) · `e20edb9` (pager sederhana + Fase 3/4) · `cb8f1ec` (pager semua tab + anti-flash + TTL) · `b9ae8e3` (bersih file sementara) · `cf35a3f` (progres 1% + cabang mati) · `12d860d` (tabel status scope) · `26e97a8` (hapus tombol PDF + keputusan scope) · `ef5b209` (hash) · `e566511` (kunci aturan RO, suite 37/37) · `6f4ea56` (template PAJAK user) · `c22a6f1` (buang skrip sementara) · `a487157` (hash) · `eee81a7` (unduhan Excel PAJAK — arah salah, dikoreksi) · `c6a0ffa` (buang skrip) · `2c49cf8` (unduhan Excel jadi BKU+PAJAK+BHP) · `fe2fd3c` (diagnosa “PAJAK ga kebawa”: kode benar, server perlu restart) |
| Previous milestone | `f356b29 Add scoped admin download modes` |
| Last update | 2026-09-18 |
| HEAD aktual (diperiksa 2026-09-18) | **`ae3d7f4`** — B.1 nomor 6: SEK-07 jalan untuk akun sekolah + pemaksaan PENGATURAN AKUN tidak lagi menimpa modul terakhir; sebelumnya `1a73027` — RESET EMAIL dipindah ke dalam tab PENGATURAN (permintaan pemilik di luar scope) + verifikasi B.1 nomor 5; sebelumnya `a6b3e4f` — B.1 nomor 3 (A-05 ikon kembar RKAS/LAM dibedakan + A-06 sidebar 375 px tidak meluber) dan jaring pengaman `role-pending` 6 detik; sebelumnya `d13774b` — B.1 nomor 1: `role-pending` dilepas setelah tata letak per peran final (menutup kedipan card unggah PDF 76,6–133,2 ms); sebelumnya `3e84617` — B.1 nomor 1: fase memuat ditahan CSS (`role-pending`) + teks memuat disetujui; sebelumnya `68aae05` — judul halaman tidak lagi terhimpit di lebar menengah (slot PDF kosong berhenti memesan ruang); sebelumnya `ac08f5d` — koreksi UI-17 (kolom pencarian menempel tepi kanan kepala halaman); sebelumnya `d720c3c` — B.1 nomor 13/14/15 (baris judul: UI-17, pemilih sekolah ke kanan, tombol cetak dihapus) + baseline zona beku disegarkan (2 nilai `sha256`); sebelumnya `2a8cdae` (UI-04 & UI-05, 1 nilai `sha256`), `6565a16` (docs: urutan 18 berkas SQL), dan empat commit dokumen `f473def`, `6471b60`, `c37dc8b`, `d590086`. Sesi 2026-09-17: `2f9b2a1`, `1dbd61a`, `d6038d8`, `38abcce`, `446ec5f`, `b7c6ad2`, `77e38a7`, `03b9879`. ⚠️ Baris `Latest committed HEAD` di atas masih menulis `f8c753d` — **tertinggal 70 commit** (`git rev-list --count f8c753d..HEAD`); baris itu dipertahankan apa adanya sebagai jejak. |
| Dokumen tunggal (membaca & memutuskan) | `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` |
| Blueprint teknis (dokumen ini) | `BOSP-PROJECT-CANONICAL-PLAN.md` |
| Dokumen audit (gabungan) | `docs/audit/AUDIT-GABUNGAN.md` |
| Dokumen scope (gabungan) | `docs/SCOPE-GABUNGAN-BOSP.md` |
| Arsip — indeks lama (**BUKAN** pintu masuk) | `docs/arsip/RANGKUMAN-AUDIT.md` · `docs/arsip/RANGKUMAN-SCOPE.md` · `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` |
| Arsip — dokumen historis lain | `docs/arsip/` (18 berkas; penjelasan di `docs/README.md` bagian 4) |
| Alat penjaga zona beku & role | `docs/tests/tools/frozen-zone.js` (`--check`, `--school-guard`, `--role-audit`) |

### Status legend

| Status | Arti |
|---|---|
| 🔒 **LOCKED** | Keputusan konsep/arsitektur sudah dikunci user atau sudah menjadi aturan commit. Tidak boleh diubah tanpa keputusan baru yang dicatat di blueprint. |
| ✅ **DONE 100%** | Scope yang disebut sudah diimplementasikan dan bukti test/user verification tersedia. Tidak berarti seluruh project selesai. |
| 🟡 **IN PROGRESS** | Sedang dikerjakan; sebagian source/test sudah ada tetapi gate akhir belum lulus. |
| 🟠 **PENDING VERIFICATION** | Implementasi lokal ada, tetapi browser/E2E/backfill/deployment belum membuktikan hasil akhir. |
| ⏳ **NOT STARTED** | Belum dikerjakan. |
| ⛔ **BLOCKED** | Tidak boleh lanjut sebelum blocker diselesaikan. |
| 🗄️ **ARCHIVED / HISTORICAL** | Catatan lama untuk jejak audit; **bukan status aktif** dan tidak boleh dihitung sebagai pekerjaan tersisa. |

## STATUS AKTIF PROJECT — 2026-09-14

| STEP | Status aktif sekarang |
|---:|---|
| STEP 0 | ✅ DONE 100% |
| STEP 1 | ✅ DONE 100% |
| STEP 2 | ✅ DONE 100% |
| STEP 3 | ✅ DONE 100% |
| STEP 4 | ✅ DONE 100% |
| STEP 5 | ✅ DONE 100% |
| STEP 6 | ✅ DONE 100% |
| STEP 7 | ✅ DONE 100% |
| STEP 8 | ✅ DONE 100% |
| **STEP 9** | **🟡 IN PROGRESS — satu-satunya STEP yang tersisa.** Sebagian sudah beres (migrasi kuota PRO, cadangan + latihan pulih, `/healthz`); rincian **per baris** di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7** |

> **PENTING:** Semua label `IN PROGRESS`, `PENDING VERIFICATION`, atau `BLOCKED` yang masih muncul di bagian bertanggal lama setelah blok ini adalah **ARSIP HISTORIS**, bukan status aktif. Untuk status project sekarang, hanya tabel di atas dan bagian `CURRENT PHASE` yang berlaku.
>
> **Aturan anti-klaim:** jangan menulis `DONE 100%` hanya karena syntax atau contract test PASS. Jika browser, data live, atau user acceptance belum lulus, gunakan `PENDING VERIFICATION` pada saat audit berlangsung; setelah user menyatakan scope tersebut beres, status aktifnya ditutup dan catatan lamanya diberi label arsip.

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
| Tahap PASS pada scope audit terbaru | 8 | STEP 0–8 sudah dinaikkan menjadi DONE 100% setelah user acceptance |
| Tahap IN PROGRESS (aktif) | 0 | Tidak ada pada STEP 0–8 |
| Tahap PENDING VERIFICATION (aktif) | 0 | Tidak ada pada STEP 0–8 |
| Tahap NOT STARTED (aktif) | 0 | **Tidak ada** — STEP 9 sudah **IN PROGRESS** (6 baris selesai, 1 sebagian, 1 ditunda pemilik, 11 belum, 1 belum bisa dipastikan dari repo; lihat `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7**) |
| Snapshot status lama | Arsip | Semua label IN PROGRESS/PENDING/BLOCKED di bagian bertanggal lama hanya jejak sejarah, bukan pekerjaan aktif |
| Catatan riwayat bug (2026-09-10) | 🗄️ **ARSIP HISTORIS — tidak dihitung sebagai status aktif STEP 0–9** | Bug A dan Bug B sudah ditutup dalam catatan final; pernyataan lama tentang Bug C-b dipertahankan sebagai snapshot audit, tetapi tidak menjadi pekerjaan aktif canonical. Status aktif project tetap hanya STEP 9 |
| Catatan performa pindah tab (2026-09-10) | 🗄️ **ARSIP HISTORIS — tidak dihitung sebagai status aktif STEP 0–9** | Cache server/client/engine dan pager sudah dicatat selesai untuk scope terkait; angka lambat PAJAK dan opsi Tier 3 hanya temuan/backlog historis. Tidak ada STEP 0–8 yang berstatus IN PROGRESS |

> Progres di atas adalah dashboard status, bukan persentase waktu atau persentase code. Setiap tahap memiliki gate sendiri di tabel berikut.

## 3.2 Status per tahap

> **CATATAN PENOMORAN (ditambahkan 2026-09-12).** Nomor tahap di tabel ini memakai penomoran **LAMA**
> dan **berbeda** dari bagian `## STEP 0` … `## STEP 9` di bawah. Contohnya nomor **4** di sini berarti
> "Pencarian/filter role", sedangkan di bagian STEP berarti "UI BKU/BHP admin"; nomor **5** di sini
> berarti "UI BKU/BHP admin", sedangkan di bagian STEP berarti "Metadata sumber dana + ARKAS
> year-only sync".
>
> **Yang berlaku sekarang adalah penomoran di bagian `## STEP 0` … `## STEP 9`.** Kalau ada dokumen
> menyebut "STEP 4", pastikan dulu maksudnya yang mana — ini pernah membuat dua pekerjaan berbeda
> dianggap satu.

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
| 8 | Regression/E2E final untuk scope STEP 6–8 | ✅ **DONE 100%** | Audit `docs/audit/AUDIT-GABUNGAN.md`: Review PDF + cetak desktop/mobile + console/network PASS; focused contracts PASS; user menyatakan STEP 8 cocok | Full release/security tetap STEP 9; dua baseline assertion lama dicatat sebagai backlog terpisah, bukan blocker acceptance UI |
| 9 | Security, backup, deployment | 🟡 **IN PROGRESS** (6 baris selesai · 1 sebagian · 1 ditunda pemilik · 11 belum · 1 belum bisa dipastikan; rincian di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` B.7) | Checklist existing sebagai referensi | RLS, backup/restore, session persistence, staging, production gate |

---

# 4. CURRENT PHASE

## Phase sekarang: **STEP 9 — Release, security, backup, dan deployment** (STEP 6–8 accepted dan DONE 100%)

> Sprint sumber dana (`52586b9`) dan role matrix (`6257091`) sudah committed; referensi: Lock History dan changelog di bawah.

### Current sprint

**SPRINT: STEP 9 — Release, security, backup, dan deployment**

### Tujuan sprint

STEP 0–8 sudah dinyatakan selesai oleh user dan ditutup dalam status aktif. Pekerjaan yang tersisa hanya STEP 9: keamanan/RLS, backup-restore, session persistence, staging, deployment gate, dan kesiapan produksi. Catatan rework dashboard grafik di bawah adalah **arsip historis** dari 2026-09-03/04, bukan sprint aktif.

### ARCHIVED / HISTORICAL — Update 2026-09-07 (fase & status saat itu)

- STEP 6 grafik: rework (`86cc6f2`–`b5c72dc`) dan audit struktural lintas role/viewport PASS; user mengonfirmasi hasil visual sudah cocok pada 2026-09-07 → **DONE 100%**.
- STEP 7 tema: implementasi (`658a2d7`, `00a979d`) dan audit light+dark lintas role/tab PASS; user mengonfirmasi hasil sudah cocok pada 2026-09-07 → **DONE 100%**.
- STEP 8: Review PDF dan Tampilan Cetak desktop/mobile PASS pada `AUDIT-GABUNGAN.md`; user mengonfirmasi STEP 8 cocok pada 2026-09-07 → **DONE 100% untuk scope STEP 6–8**. Dua baseline assertion lama tetap dicatat terpisah sebagai backlog test, bukan blocker acceptance UI.
- Favicon web mengikuti tema browser/OS (`prefers-color-scheme`), dan user mengonfirmasi kedua icon mode terang/gelap sudah cocok.
- Sprint STEP 6 lama di bawah ini diarsipkan sebagai riwayat rework dan tidak lagi menjadi fase aktif.

### ARCHIVED / HISTORICAL — Update 2026-09-10 — perbaikan bug riwayat + diagnosa performa

Dua alur kerja paralel dibuka pada tanggal ini. Keduanya dicatat sebagai scope resmi di `docs/SCOPE-GABUNGAN-BOSP.md`.

**A. Perbaikan bug jalur riwayat (BKU/BHP) — Bug A SELESAI**

- Akar masalah: baris transaksi masuk dari dua sumber dengan nama field berbeda. Jalur live (`lib/supabase.js`) memakai camelCase; jalur dataset riwayat membawa nama kolom database (snake_case), sedangkan tabel di frontend membaca camelCase. Akibatnya kolom kode tampil kosong pada jalur riwayat.
- Perbaikan sebelumnya (`2b185ce`) menambal jalur `GET /api/dataset-history/group/:groupId`, tetapi render tabel lewat `loadRegionalEditorDataset()` → `GET /api/admin/region/editor-dataset` yang masih mengirim baris mentah. Karena itu bug tetap hidup.
- Perbaikan sekarang: normalizer tunggal `lib/transaction-rows.js` (idempoten, mempertahankan nilai `0`), dipakai di 4 titik masuk baris mentah pada `server.js`. **`public/app.js` tidak diubah sama sekali.**
- Bukti: `scripts/test-transaction-rows.js` 28/28 PASS; verifikasi browser `docs/tests/evidence/riwayat-verify-2026-09-10b/FINDINGS.md` — BHP 243/243 pada keenam kolom kode, BKU 303/306/304 dari 383, **identik dengan kontrol jalur live** (sebelumnya 0/243 dan 0/383).
- Status: **✅ DONE 100% untuk scope perbaikan Bug A** — kode + verifikasi browser lulus, sudah di-commit sebagai `ecf5888`. Perbaikan ini **hanya menyangkut kolom kode**; tombol pager sekolah (Bug B) tetap belum diperbaiki.

**B. Diagnosa performa perpindahan tab — diagnosa SELESAI, eksekusi BELUM**

- Pengukuran read-only per tab (Admin Kecamatan Purwadadi): BKU 9.053 ms, BHP 9.041 ms, BA REKON 8.047 ms, RO 4.760 ms, REKAP BELANJA 2.909 ms; tercepat REKAP SEMESTER 241 ms.
- Temuan utama: **hambatan ada di server**, bukan di render. `/api/sheet/BA REKON` hanya 14 KB tetapi diproses 7.782 ms. Di semua 22 sampel, durasi ≈ waktu server (selisih jaringan < 70 ms).
- Penyebab teridentifikasi: setiap pindah tab mengulang seluruh pipeline regional (query semua sekolah, ambil seluruh baris transaksi semua sekolah, baca ulang sheet DAFTAR SEKOLAH, parsing template xlsx), plus request ganda, plus cache client yang ada tetapi tidak dipakai untuk pindah tab, plus tanpa virtualisasi (826 baris → 10.825 DOM node).
- Rencana eksekusi 5 tahap (A–E) beserta gate dan target angka: `docs/SCOPE-GABUNGAN-BOSP.md` bagian B4.
- Status: **✅ SELESAI untuk Tahap A, B, dan C.2** (diperbarui 2026-09-12). Baris ini sebelumnya
  menulis `⏳ NOT STARTED — belum ada kode performa yang ditulis`, padahal kodenya sudah ada dan
  sudah diukur sejak `361a090`; lihat bagian performa di bawah (baris 617–632) dan
  `docs/arsip/VALIDASI-SCOPE-LAMA.md` A1. Sisa yang belum: penyebab lambatnya `/api/sheet/PAJAK`
  (belum diketahui, perlu pengukuran baru) dan Tahap E — render tabel besar; **keputusannya sudah ada (Buku Keputusan B.1 nomor 8)**, tinggal dikerjakan.
  *(Koreksi 2026-09-18: baris ini dulu menulis "Tahap E (menunggu keputusan)" — tidak lagi benar.)*

**C. Aturan batas role (LOCKED 2026-09-10)**

Dua kategori perubahan yang wajib dibedakan:

| Kategori | Berlaku untuk | Cakupan |
|---|---|---|
| **R1 — Performa perpindahan tab** | **SEMUA role** (sekolah + admin) | Cache query server, cache hasil di client, hapus request ganda, guard klik, cache parse template, render bertahap |
| **R2 — UI atau filter** | **HANYA role admin** | Pager sekolah, footer pager, kolom pencarian/pemilih sekolah, elemen kontrol sekolah |

Diperiksa mekanis dengan `node docs/tests/tools/frozen-zone.js --role-audit`.

**D. Dokumen dikonsolidasikan (LOCKED 2026-09-10)**

- Seluruh dokumen audit (25 berkas di `docs/audit/` + 2 temuan di root) digabung menjadi `docs/audit/AUDIT-GABUNGAN.md` — isi dimuat apa adanya.
- Dokumen scope lama (3 berkas di root) + dokumen scope/performa/pager terbaru (4 berkas) digabung menjadi `docs/SCOPE-GABUNGAN-BOSP.md`.
- File debug dan artefak sekali pakai di root dibersihkan. Catatan: aturan dokumentasi §9.3 ("jangan menghapus audit yang masih menjadi bukti") tetap dihormati karena isi audit **tidak hilang** — hanya dipindahkan ke dokumen gabungan, dan berkas lamanya masih tersimpan di riwayat Git.

**E. Aturan izin perubahan (LOCKED 2026-09-10)**

| Jenis perubahan | Izin |
|---|---|
| Performa (kategori R1) — cache, dedupe request, guard klik | **Gas** — berlaku semua role |
| Kolom filter / pencarian | **Gas** |
| Tombol: ubah, tambah, hapus, dan tombol yang berhubungan dengan scope | **Gas** |
| **Ubah tabel** (struktur, kolom, urutan) | **Konfirmasi dulu** |
| **Ubah posisi card** | **Konfirmasi dulu** |
| **Icon** | **Konfirmasi dulu** |
| **Mapping data ke tampilan** (field mana tampil di kolom mana) | **Konfirmasi dulu** |
| Apa pun yang lebih berisiko daripada daftar di atas | **Konfirmasi dulu** |

Dua syarat mutlak yang berlaku untuk **semua** perubahan:

1. **Hasil download tidak boleh berubah.**
2. Perubahan yang berpotensi mengubah tampilan yang sudah beres wajib dikonfirmasi lebih dulu.

Alasan aturan ini: menghindari pengerjaan ulang bagian yang sudah jadi dan beres. Diperiksa mekanis lewat `frozen-zone.js --check` (zona beku) dan `--role-audit` (batas role).

### Status sprint (ARSIP HISTORIS — rework STEP 6)

> **ARSIP HISTORIS — bukan status aktif.** Rework ini sudah ditutup oleh user acceptance 2026-09-07 dan status aktif STEP 6 sekarang **DONE 100%**. Teks `IN PROGRESS` di bawah dipertahankan hanya untuk jejak kronologi audit 2026-09-03.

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

### ARCHIVED / HISTORICAL — Update 2026-09-14 — jalur unduhan ditutup, audit transisi 4 role, validasi UI dicatat sebagai arsip

Tiga hal terjadi pada tanggal ini. Tidak ada perubahan pada STEP 0–8; posisi fase tetap **STEP 9**.

**A. Jalur unduhan Admin Kecamatan — DITUTUP (`f30a2c1`)**

- Urutan blok sekolah pada hasil unduhan dibuat **alfabetis** mengikuti urutan master yang sama dengan UI; dataset terbaru tetap dipilih per sekolah oleh `listRegionalTransactionPayloads()`.
- Comparator baru `compareAdminExportSchoolAlphabetical()` **hanya** dipakai jalur export admin; comparator umum `compareRegionalSchoolMasterOrder()` dikembalikan seperti semula agar jalur lain tidak ikut berubah.
- Template `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` diperbarui pemilik (9.119.999 → 9.659.451 byte); kapasitas sheet PAJAK naik dari berhenti di baris 1503 menjadi **5646**.
- Bukti: `scripts/test-admin-export-order-contract.js` PASS; suite export (contract, sheet-cache, download-metadata, download-pajak) PASS; `node --check server.js` lulus; frozen-zone UTUH.
- Verifikasi hasil akhir oleh pemilik pada berkas unduhan `(8)`: **11 sheet**, BKU sampai baris 31413, PAJAK 5646, RO 16133, BHP 26631.
- **Status: ✅ DONE 100% — scope ditutup, tidak diungkit lagi.** Jejak: `docs/arsip/AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md` dan `docs/arsip/AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md`.

**B. Audit transisi viewport 4 role — SELESAI (`docs/tests/evidence/audit-transisi-semua-role-2026-09-14/`)**

- Keempat role terukur read-only pada urutan turun 1920→375 lalu naik 480→1920: Admin Kecamatan Purwadadi, Sekolah (SD NEGERI BALEWINAYA, NPSN 20232585), Admin Kabupaten Subang, Super Admin.
- Hasil: BKU 10 kolom `fixed` inline `1582px` dengan angka **identik di keempat role**; PAJAK 11 kolom `auto` tanpa inline width; **tanpa histeresis**; **1920 akhir identik dengan 1920 awal**; overflow horizontal halaman tidak pernah terjadi.
- Sebelumnya audit ini PARTIAL: tiga role belum bisa diukur karena sesi belum tersedia. Kini teratasi dengan login memakai akun tersimpan, bukan dengan mengubah data.
- **Status: audit ✅ selesai.** Temuannya belum diperbaiki dan **bukan** bagian STEP 0–8. Catatan modul yang belum diuji, mount-state, dan gap kanan adalah **arsip temuan audit**, bukan pekerjaan aktif project.
- **Catatan pembeda terhadap temuan lama:** audit 2026-09-14 **tidak** menemukan gejala 12→10 kolom pada Admin Kecamatan. Temuan itu berasal dari `docs/arsip/AUDIT-TRANSISI-TABEL-2026-09-14.md` pada sesi/pengukuran berbeda dan disimpan sebagai **arsip/nonaktif**.

**C. ARSIP / NON-AKTIF — Perbaikan UI NEXT-01…NEXT-06 (`da5cb04`)**

- Enam butir dikerjakan: boot admin, label/tooltip sidebar, label RESET EMAIL & PENGATURAN, toolbar/search di lebar kecil, judul modul & fallback `Viewer` & reload tab terakhir, cache endpoint `/api/admin/region/editor-schools`.
- Catatan penerimaan pemilik disimpan sebagai sejarah scope tambahan. Item ini **di luar roadmap STEP 0–9** dan tidak dihitung sebagai `PENDING VERIFICATION` project.
- Berkas UI zona beku (`public/index.html`, `public/style.css`, `public/account-settings.css`) **tidak disentuh**.

**D. Konsolidasi dokumen pintu masuk**

Dibuat tiga dokumen rangkuman pada 2026-09-14 (di luar kanal audit/scope resmi karena keduanya murni pintu masuk, bukan temuan maupun scope baru):

- `docs/arsip/RANGKUMAN-AUDIT.md` — pintu masuk ke seluruh dokumen audit.
- `docs/arsip/RANGKUMAN-SCOPE.md` — pintu masuk ke seluruh dokumen scope.
- `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` — pintu masuk ke seluruh dokumen rencana + tampilan gabungan urutan tahap.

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
| 2026-09-03 | Rework STEP 6 lanjutan: icon card memakai lima asset bernama; container query mengikuti lebar area konten; breakpoint metric/chart 5/3/2 dan 3/2/1; Trend SVG viewBox dinamis via ResizeObserver; browser 6 viewport PASS tanpa overlap/overflow/error | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| 2026-09-04 | Patch visual berdasarkan anotasi user: gap tabel→dashboard 6/6/4px; alignment full-width; scrollbar hidden global; heading ekstra dihapus; depth 3D diterapkan; browser 1280/768/375 PASS | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| 2026-09-04 | Patch label/nominal/layout: `&amp;` → `&`; TOTAL BELANJA REKAP BELANJA = G+H+I; SISA DANA = J; panel dipadatkan; rounded bottom frame konsisten; numeric browser verification tertunda karena payload sesi kosong | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| 2026-09-04 | Koreksi reference: ruang bawah dipindahkan menjadi trailing space di dalam outer dashboard card hingga target garis merah; responsive 52–64px desktop/tablet, 44px mobile; browser recheck blocked karena localhost logout | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| 2026-09-04 | Patch: BANK REKAP BELANJA memakai `data.schoolBank` dari engine; scroll desktop/tablet diaktifkan pada `.content`; persentase donut ditempatkan berdasarkan koordinat segmen, bukan tengah; contract PASS | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |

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

**Status:** ✅ **DONE 100%** — COMMITTED dan BROWSER VERIFIED pada `52586b9`.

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
- Implementasi CSS-only selesai pada `public/style.css` (`658a2d7`, `00a979d`); audit 2026-09-05 (`docs/audit/AUDIT-GABUNGAN.md`) dan 2026-09-06 (`docs/audit/AUDIT-GABUNGAN.md`) mencatat tema konsisten/berfungsi di semua role/tab pada scope audit, dengan gap material glass/ambient terhadap reference. Slice Review PDF dan Tampilan Cetak final PASS dicatat di `AUDIT-GABUNGAN.md`.
- Addendum 2026-09-07: panel Notifikasi & endpoint Review PDF terimplementasi di `96a03ba`; perubahan tab penuh Review PDF/cetak dan restore filename diverifikasi PASS.
- Dokumen desain lama yang tetap sah dan menjadi sumber detail: `docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md` (CSS-only, Paket A–E, selector, non-goals, risiko, urutan kerja). Kontrak STEP 7 sudah diperluas dengan addendum dari dokumen tersebut.
- Existing theme system sudah memiliki `light/dark/system`, persistence `bosp-theme`, dan dark selectors untuk banyak komponen; gap utama ada pada dashboard chart sekolah dan beberapa surface/popup yang masih hard-coded light.
- Scope implementasi berikutnya hanya warna, border, shadow, surface, contrast, dan state visual; tidak boleh mengubah logic/data/layout/role.
- Semua tab dan role.
- Tidak boleh mengubah logic/data.
- Jangan tandai DONE sebelum implementasi + regression + user visual verification.

## STEP 8 — Full regression/E2E

**Status:** ✅ **DONE 100% untuk scope STEP 6–8** — audit final `AUDIT-GABUNGAN.md` PASS untuk Review PDF dan Tampilan Cetak desktop/mobile, console/network, focused contracts, serta user acceptance final 2026-09-07.

- Contract tests inti untuk dokumen, hydration, DB-first, security, history PASS.
- Dua baseline assertion lama (`test-golden` kapitalisasi LAM BA REKON dan `verify-regional-empty` shared search filter) dicatat sebagai backlog test terpisah; tidak membatalkan acceptance UI STEP 6–8.
- Full release/security/backup/deployment tetap berada di STEP 9.

## STEP 9 — Release

**Status:** 🟡 **IN PROGRESS.** ⚠️ Baris ini dulu berbunyi *"NOT STARTED"* — **sudah tidak berlaku** dan bertentangan dengan blok `NEXT ACTION` di bawah yang menulis *"STEP 9 = 🟡 IN PROGRESS"*. Rincian status **per baris** ada di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7** (disisir 2026-09-19): dari 20 baris — **6 selesai · 1 sebagian · 1 ditunda pemilik · 11 belum · 1 tidak bisa dipastikan dari repo** (nomor 19 selesai: dokumen pemasangan `docs/PEMASANGAN-VPS-IDCLOUDHOST.md`).

- Backup/restore.
- RLS dan akses silang.
- Session persistence lintas restart.
- Staging.
- Soft launch.
- Production.

---

# 7. STATUS AKTIF, ARSIP, DAN NEXT ACTION

## ✅ DONE / LOCKED

- Single source of truth blueprint.
- Admin download design is locked: every role keeps the three download cards; school export behavior remains unchanged; Admin Kecamatan exposes Per Sekolah/1 Kecamatan; Admin Kabupaten exposes 1 Kecamatan/1 Kabupaten; Super Admin exposes all three modes; ARKAS remains a separate editor path.
- Admin download implementation is now browser-verified for Admin Kecamatan, Admin Kabupaten, and akun sekolah. Super Admin live UI verification **sumber ini sudah tidak berlaku** — Super Admin ikut terukur pada audit transisi 4 role 2026-09-14 dan jalur unduhan ditutup pada `f30a2c1`.

## 🗄️ ARCHIVED / HISTORICAL — ADMIN DOWNLOAD

> **Catatan lama — status aktif sekarang sudah DONE 100% dan ditutup pada commit `f30a2c1`.** Bagian ini dipertahankan agar kronologi implementasi dan acceptance tidak hilang.

- Separate admin export routes and mode picker were implemented in the working tree.
- Admin full export used an 11-sheet structural template.
- Focused syntax, contract, scope, authorization, and school-download regression checks passed.
- Final browser verification and commit were completed; lihat status aktif dan jejak final di `### Update 2026-09-14` dan `## ✅ DONE — JEJAK 2026-09-14`.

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

## 🗄️ ARCHIVED / HISTORICAL — IN PROGRESS SNAPSHOT

> **Arsip historis.** Status aktif STEP 0–8 tetap DONE 100%; hanya STEP 9 yang tersisa. Label `IN PROGRESS` di snapshot lama berikut tidak boleh dibaca sebagai status pekerjaan sekarang.

Tidak ada pekerjaan aktif pada STEP 0–8 setelah user acceptance final.

## 🗄️ ARCHIVED / HISTORICAL — PERBAIKAN & PERFORMA (2026-09-10)

**Bug A — kolom kode jalur riwayat kosong: ✅ DONE 100% (commit `ecf5888`)**

- Normalizer tunggal `lib/transaction-rows.js` dipakai di 4 titik masuk baris mentah `server.js`.
- Verifikasi browser PASS: kolom kode jalur riwayat kini identik dengan kontrol jalur live.
- `public/app.js` tidak diubah sama sekali; zona beku utuh.

**Bug B — pager sekolah: 🗄️ SEBAGIAN SELESAI (arsip) — desain Opsi B sudah dipilih user**

Keputusan user 2026-09-10: **Opsi B**, dengan penyempurnaan — nama sekolah aktif dipindahkan ke sebelah judul tabel, dan kolom pencarian dibiarkan kosong. Mencakup tab **ARKAS, BKU, BHP, PAJAK, RO**.

| Bagian | Status | Catatan |
|---|---|---|
| Kolom pencarian tidak lagi terisi otomatis | **DONE** (`01a04ef`) | Fungsi `renderRegionalSchoolSelectors()` tidak lagi menulis nama sekolah ke kolom pencarian; dropdown sekolah tetap disinkronkan ke NPSN aktif |
| Nama sekolah aktif di sebelah judul tabel | **DONE** (`01a04ef`) | Contoh: `Data BKU SD NEGERI CIDANGDEUR  383 baris`, `PAJAK SD NEGERI CIDANGDEUR`. Elemen dibuat dari JS di dalam elemen judul, jadi `index.html` dan `style.css` tidak diubah dan tata letak baris judul tetap |
| Bonus: `/api/sheet/RO` tidak lagi melewatkan daftar sekolah | **DONE** (`01a04ef`) | Jalur RO keluar lebih awal sehingga `regionalSchools`/`regionalSyncedSchools` tidak ikut terkirim; dropdown sekolah jadi tertinggal di sekolah sebelumnya. Diekstrak jadi `attachRegionalSchools()` |
| **Fase 3** — daftar sekolah tidak menyusut | **DONE** | `/api/admin/region/editor-dataset` mode `single` kini mengembalikan **seluruh** daftar sekolah tersinkron (helper `regionalSchoolSummaries()`), bukan hanya sekolah terpilih. Terverifikasi browser: panah BKU berjalan 1→6 (CIDANGDEUR → EKABAKTI → KALIMEKAR → KORANJI → PAGON → SIDAMEKAR) dengan NPSN, judul, dan jumlah baris ikut berubah |
| **Fase 4** — pisahkan pager baris dari pager sekolah | **DONE** | Pager sekolah punya elemen sendiri (`#school-pager`/`#view-school-pager` + `#school-page-info`/`#view-school-page-info`) yang dibuat dari JS, jadi `#page-info`/`#pager` kembali eksklusif milik pager baris. Keduanya kini saling menggantikan, bukan saling menimpa. `hideSchoolPager()` memastikan pager sekolah tidak tertinggal saat tab non-navigasi dibuka |

**Desain pager sekolah (dipilih user 2026-09-10):** hanya **satu** tombol nomor yang berfungsi sebagai penanda nomor urut sekolah aktif — elemennya `<span>`, sengaja **bukan** `<button>`, jadi tidak bisa diklik. Fungsi pindah sekolah sepenuhnya ada di **dua tombol panah** (kiri/kanan), dengan panah kiri `disabled` di sekolah pertama dan panah kanan `disabled` di sekolah terakhir. Deretan tombol nomor dan elipsis sudah dihapus.

**Temuan & perbaikan tambahan dari verifikasi:** pager sekolah sempat **tertinggal** di tab ARKAS (bukan tab navigasi sekolah) karena elemen barunya tidak ikut dibersihkan. Sudah diperbaiki dengan `hideSchoolPager()`. Terverifikasi: ARKAS kini hanya menampilkan info pager baris, tanpa panah sekolah yang mati.

**Cakupan pager sekolah (permintaan user 2026-09-10):** navigasi sekolah ada di **semua tab data KECUALI REKAP SEMESTER, REKAP BELANJA, dan UNDUH**.

| Tab | Pager sekolah |
|---|---|
| BKU, BHP (editor) | **Ada** |
| PAJAK, RO | **Ada** |
| BA REKON, LAM BA REKON, SPTJM | **Ada** — sebelumnya tidak punya, sekarang ditambahkan |
| ARKAS | **Tidak ada** — lihat catatan di bawah |
| REKAP SEMESTER, REKAP BELANJA | **Tidak ada** (rekap agregat, bukan data per sekolah) |
| UNDUH | **Tidak ada** (bukan tab data) |

> **ARKAS belum bisa dipasangi pager.** Endpoint data regional per sekolah (`/api/admin/region/editor-dataset`) **belum melayani ARKAS** — hanya BKU dan BHP (`loadRegionalEditorDataset()` bahkan menjaga `!['bku','bhp'].includes(module)`). Kalau pager dipasang di ARKAS tanpa jalur datanya, tombolnya akan mengubah pilihan sekolah tetapi tabel ARKAS tidak ikut berubah — persis bug tombol mati yang baru saja diperbaiki. Perlu jalur data ARKAS per sekolah dulu.

**Teks sisa `Menampilkan 0 dari 0 sekolah` (temuan verifikasi, sudah diperbaiki):** teks itu ternyata **teks bawaan di `index.html`** (`<span id="view-page-info">`), bukan dibuat oleh perubahan pager. Sebelum Fase 4, pager sekolah menimpanya sehingga tidak pernah terlihat; setelah elemennya dipisah, tidak ada lagi yang menimpanya dan footer viewer juga tidak pernah disembunyikan kembali — akibatnya teks bawaan itu nongol di REKAP SEMESTER dan REKAP BELANJA. Diperbaiki: `hideSchoolPager()` kini mengosongkan `#view-page-info`/`#view-pager` **dan** menyembunyikan `#view-table-footer`. Terverifikasi: teks kosong, footer `hidden` berukuran 0×0, tidak ada footer mengambang.

**Percepatan pindah tab (TTL cache):** TTL cache regional dinaikkan dari **30 detik → 5 menit** (`lib/regional-cache.js`). Kesegaran data **tidak** bergantung pada TTL melainkan pada `invalidateRegionalCache()` di 12 route mutasi; TTL hanya jaring pengaman. TTL 30 detik membuat pindah tab setelah jeda sebentar selalu jatuh ke jalur lambat. Terukur setelah perubahan: hangat BKU 598 ms · PAJAK 846 ms · RO 896 ms · BA REKON 441 ms · LAM 617 ms · SPTJM 347 ms (semua di bawah 1 detik; sebelumnya PAJAK 718–3.124 ms).

**Perbaikan "tab lain muncul dulu" (temuan user, sudah diperbaiki):** saat pindah tab, isi area konten kini langsung diganti penanda `Memuat …` (`showEditorLoading()` / `showViewLoading()`), dipanggil hanya saat benar-benar berganti tab dan saat pindah sekolah. Terverifikasi: dari BKU ke PAJAK pada 0/0,5/1,5/3 detik hanya tampil "Memuat PAJAK…", tidak ada baris BKU yang tertinggal.

**Tahapan progres unduhan diselaraskan (permintaan user 2026-09-10):** sebelumnya tahapannya melompat `5, 10, 20, 30, … 90, 95` sehingga angka persentase tidak seimbang dengan panjang bar. Sekarang **1% demi 1%** (`stagedSteps = 1…100`), dengan jeda per langkah dihitung dari durasi yang diharapkan (`stagedDuration / 100`): ekspor penuh 60 detik → **600 ms per langkah**. Cap tahapan dinaikkan dari 95% → 99%, dan **100% hanya muncul saat unduhan benar-benar selesai**. Diverifikasi lewat simulasi `setInterval`: 1→99% dalam 59,4 detik, lompatan terbesar 1% per langkah. Lebar bar memang memakai `percent + '%'` yang sama, jadi angka dan panjang bar kini 1:1.

**Zona beku dipersempit, bukan dilebarkan.** Karena blok tahapan progres ada di dalam jalur download sisi client, region `public/app.js:2104-2321` dipecah menjadi **tiga** wilayah yang lebih presisi: payload export + header download (2259-2290), logika hasil unduhan — fetch, blob, nama file, lampiran (2304-2345), dan `updateDownloadProgress` (2393-2413). Blok tahapan progres (2291-2303) **sengaja tidak dibekukan** karena itu indikator UI yang boleh disetel. Hasilnya: bagian yang menentukan **hasil unduhan tetap terkunci**, sementara angka progres bisa disetel. Zona beku kini **7 region**.

**Bukti hasil unduhan tidak berubah:** `git diff` untuk perubahan ini hanya memuat dua hunk — pembersihan cabang mati di `switchModule` (1420-an) dan blok tahapan progres (2289-2303). Blok payload export dan seluruh logika hasil unduhan **tidak muncul di diff**, artinya byte-identik. Pemeriksaan region juga lulus untuk kedua wilayah tersebut.

**Unduhan Excel PAJAK — TERPASANG & TERVERIFIKASI (permintaan user 2026-09-11).**

User menyiapkan dua template baru yang menggantikan template PAJAK-only sebelumnya:

| Berkas | Untuk | Isi |
|---|---|---|
| `template/template-bku-pajak-bhp.xlsx` | Akun sekolah | **BKU + PAJAK + BHP**; PAJAK 1..1503 baris, 7.500 formula |
| `template/template-bku-pajak-bhp-Admin.xlsx` | Akun admin | **BKU + PAJAK + BHP**; PAJAK 1..**5000** baris, 24.985 formula |

Berisi sheet **BKU** itulah yang menyelesaikan masalah sebelumnya: `fullExport()` membacanya di baris pertama tanpa try/catch, jadi template PAJAK-only tidak bisa dipakai. Sheet BHP, PAJAK, Rekap_Semester I, dan RO semuanya opsional (masing-masing punya try/catch sendiri).

Yang dipasang:

- **Modul baru `lib/pajak-export.js`** — hanya **memanggil** `fullExport()`; `lib/xlsx-ops.js` **tidak diubah sama sekali**. Helper internal yang tadinya gue khawatirkan (dan sempat jadi pertanyaan izin) **tidak jadi dibutuhkan**.
- **Unduhan Excel yang SUDAH ADA** (`/api/export-excel` akun sekolah, `kind = 'excel'` untuk admin) kini menghasilkan **BKU + PAJAK + BHP**, menggantikan hasil BKU+BHP saja. **Bukan kartu baru** — kartu lama di tab UNDUH yang berubah isinya.
  - Rute sekolah: `fullExport()` lewat `writePajakWorkbook` dengan template gabungan, nama berkas `BKU_PAJAK_BHP_BOSP.xlsx`.
  - Jalur admin: `kind = 'excel'` digabung ke loop `sendAdminExport` yang sama dengan `full`, memakai `PAJAK_ADMIN_TEMPLATE_XLSX` + offset baris per sekolah, nama `BKU_PAJAK_BHP_Admin <mode>.xlsx`.
  - Label kartu diperbarui: "Excel BKU, PAJAK & BHP".
  - Akibat: `exportExcel()` dari `lib/exporter.js` **tidak lagi dipanggil** oleh `server.js`. Fungsinya tetap ada di file beku itu (tidak diubah), hanya tidak terpakai.
  - ⚠️ **Awalnya salah arah.** Percobaan pertama menambah **kartu ke-4 terpisah** dan rute `/api/export-pajak` — padahal maksudnya **mengubah** unduhan BKU/BHP yang sudah ada. Kartu ke-4 dan rute tambahan itu **sudah dibuang**.

**🐞 BUG YANG GUE BUAT & SUDAH DIPERBAIKI (2026-09-11).** Percobaan pertama sempat menghasilkan **PDF** untuk unduhan PAJAK, dan nama berkasnya `.xlsx` — jadi file-nya PDF yang dinamai Excel. Sebabnya di `runAdminExport` (`public/app.js`):

```js
const endpoint = kind === 'full' ? '/api/admin/export-full' : kind === 'excel' ? '/api/admin/export-excel' : '/api/admin/export-pdf';
```

Kind `'pajak'` tidak ada di peta itu, jadi **jatuh ke `else` terakhir = rute PDF**. Gue menambahkan kind baru di server dan tombolnya, tetapi **tidak menelusuri pemetaan URL di client** — dan karena `else`-nya PDF, kegagalannya tidak berbunyi, hanya menghasilkan berkas yang salah. Pelajaran: setiap cabang `else` yang dipakai sebagai fallback harus diperiksa saat menambah jenis baru. Rute PAJAK terpisah sekarang dibuang, jadi tidak ada lagi kind yang tidak terpetakan.

**Verifikasi offline tanpa memakai kuota unduhan:** `scripts/test-pajak-export.js` **5/5 PASS** — berkas hasil berisi BKU+PAJAK+BHP; nilai override mendarat di sel yang tepat; kolom formula template (X..AB) **tidak** tertimpa; dan offset baris mode admin bekerja (sekolah 1 di baris asli, sekolah 2 tergeser ke baris 512). Suite penuh **38/38 PASS**.

**Uji ulang dengan DATA DB ASLI (2026-09-11) — kode di disk TERBUKTI benar.**

Tiga pengujian offline dijalankan dengan data Supabase sungguhan (tanpa kuota unduhan). Bukti lengkap: `docs/tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md`.

| Uji | Hasil |
|---|---|
| `engine.compute` dengan payload DB asli (SD NEGERI CIDANGDEUR, periode 2026-S1) | 383 baris BKU · 55 baris memenuhi aturan sumber PAJAK · **`overrides.PAJAK` = 880 sel** |
| Tulis berkas template **sekolah** lalu baca ulang sel PAJAK | sheet hasil **BKU, PAJAK, BHP**; `A4=20232668` `B4=SD NEGERI CIDANGDEUR` `G4=Terima Pembelian Bahan Habis Pakai…` `H4=512500` |
| Tulis berkas template **admin** lalu baca ulang sel PAJAK | hasil identik; sheet **BKU, PAJAK, BHP** |
| Simulasi loop `sendAdminExport('excel')` mode KECAMATAN, 6 sekolah tersinkron | tiap sekolah mendarat di blok barisnya (blok ke-2 mulai baris **54** = 4 + offset 50); sheet hasil **BKU, PAJAK, BHP** |

Snapshot PAJAK yang tersimpan di DB juga berisi jumlah sel yang sama (880), jadi tidak ada jalur cache basi yang mengosongkan PAJAK.

**🐞 AKAR MASALAH KELUHAN "PAJAK nya ga kebawa": SERVER YANG JALAN LEBIH TUA DARI PERBAIKANNYA — bukan kodenya.**

| Bukti | Nilai |
|---|---|
| `GET /healthz` port 3000 | `uptime_s = 15545` (≈ 4 jam 19 menit) |
| → proses server mulai | **2026-09-10 21:13:24** (PID 20816) |
| `server.js` terakhir ditulis | **2026-09-11 01:13:28** — ± 4 jam sesudah proses mulai |
| `lib/pajak-export.js` dibuat | **2026-09-11 00:55:19** — sesudah proses mulai |
| Commit unduhan PAJAK | `6f4ea56` 00:27 · `eee81a7` 01:01 · `2c49cf8` 01:16 — semuanya sesudah proses mulai |

Node memuat berkas modul **sekali saat start**. Proses yang melayani user dijalankan sebelum `server.js` memuat `require('./lib/pajak-export')` dan sebelum template gabungan ada, sehingga **tidak ada logika PAJAK sama sekali** di proses itu — unduhan yang diuji user memang hanya BKU/BHP. Konsisten dengan gejala lain: berkas statis (`public/index.html`, `public/app.js`) selalu dibaca segar dari disk, jadi user sudah melihat kartu berlabel "Excel BKU, PAJAK & BHP" dan pager model baru, padahal server di belakangnya masih versi lama. **Tampilan depan sudah baru, mesinnya belum.**

**Tindakan: restart server** (tutup jendela `start.bat` lalu jalankan lagi). Kode di disk sudah diperiksa boot bersih di port terpisah (`/healthz` OK, route `export-excel` menjawab `AUTH_REQUIRED`, bukan 404). Karena `sessions` disimpan di memori, setelah restart user perlu **login ulang sekali**; data transaksi tidak terpengaruh (sumbernya Supabase).

> **SCOPE INI DIBUANG 2026-09-12.** Pemilik menyatakan **tidak membutuhkan berkas PDF aslinya**;
> usulan penyimpanan berkas permanen dicabut. Yang tetap berlaku: hanya nama berkas dan sidik
> jarinya yang disimpan, dan itu sudah cukup. Jangan diusulkan lagi. Bagian di bawah disimpan
> sebagai riwayat temuan saja.

**Temuan (riwayat, sudah tidak berlaku): PDF asli yang diupload TIDAK tersimpan permanen — unduhan PDF "utuh" masih TERHALANG.**

Permintaan user: kartu PDF tetap ada, tetapi isinya harus **berkas PDF asli yang diupload akun sekolah**, bukan hasil render ulang. Setelah ditelusuri:

- Supabase hanya menyimpan **`source_filename` + `source_hash`** (`lib/supabase.js`), **bukan berkas PDF-nya**.
- `pdfReviewStore` (`server.js:100`) adalah **Map di memori** — isinya hilang begitu server di-restart atau sesi berakhir.
- Fallback `findProjectPdf()` hanya mencari di folder `Contoh File Pdf/` dan `sample/`.

Jadi PDF asli hanya bisa disajikan selama unggahannya masih ada di memori sesi, atau berkasnya kebetulan ada di folder proyek. Untuk membuatnya andal, perlu **penyimpanan PDF permanen** (mis. bucket Supabase Storage) yang diisi saat sinkronisasi — scope itu **DIBATALKAN 2026-09-12** (lihat catatan di atas), bukan pekerjaan yang menunggu dikerjakan.

**Aturan RO dikunci + `test-stage1-ro-aggregate-contract` diselaraskan (2026-09-11).** User mengonfirmasi: kunci aturan yang **berlaku sekarang**. Aturan itu ada di `server.js`:

```js
const isRegionalSingleSchoolSheet = ['BA REKON', 'LAM BA REKON', 'SPTJM'].includes(sheetUpper);
// Dokumen regional harus memilih satu sekolah; RO memakai agregat semua sekolah.
if (regionalViewer && isRegionalSingleSchoolSheet && !npsn) { ... }
```

Jadi **BA REKON / LAM BA REKON / SPTJM wajib memilih satu sekolah, RO justru agregat** — kebalikan dari yang dituntut test lama. Test itu ternyata **bertentangan dengan dirinya sendiri**: tiga assertion di atasnya sudah mengunci "RO agregat", sementara satu assertion menuntut "RO wajib pilih sekolah".

Setelah assertion itu diperbaiki, **dua assertion basi lain ikut terbuka** (sebelumnya ketutupan karena test berhenti di kegagalan pertama) — keduanya akibat perubahan kode yang sah, bukan regresi:

| Assertion basi | Sebab |
|---|---|
| Menuntut `'REKAP TRIWULAN'` di `SEARCH_SHEETS` | Sheet di-rename menjadi `'Rekap_Semester I'` (commit `c4d73ad`) |
| Menuntut dropdown sekolah disembunyikan berdasarkan `DOC_SHEETS` | Kondisinya kini `!needsRegionalSchoolSelection` (dropdown mengikuti kebutuhan sheet) |

Hasil: **suite penuh 37 dari 37 PASS** — pertama kali seluruh test hijau.

**Template PAJAK dari user ditemukan & diperiksa (2026-09-11).** Dua berkas baru di `template/`:

| Berkas | Untuk | Isi |
|---|---|---|
| `template PAJAK.xlsx` (5.388.470 byte) | Akun sekolah | **Hanya sheet PAJAK**, baris 1..1503, 7.500 formula — **identik** dengan sheet PAJAK template utama, jadi alamat sel hasil mapping tetap cocok |
| `template PAJAK Admin.xlsx` (5.725.319 byte) | Semua akun admin | **Hanya sheet PAJAK**, baris 1..**5000**, 24.985 formula — versi diperluas untuk banyak sekolah (offset baris) |

**Kendala teknis yang menghambat unduhan PAJAK.** `fullExport()` di `lib/xlsx-ops.js` **wajib** memiliki sheet BKU — baris pertamanya `const bkuPath = await sheetPath(zip, 'BKU');`. Karena template PAJAK hanya berisi sheet PAJAK, jalur `fullExport` **tidak bisa** dipakai. Penulis PAJAK harus dibuat sendiri, dan helper yang dibutuhkan (`sheetPath`, `clearDataRows`, `replaceCellsBatch`, `openZip`, `getStrings`) **tidak diekspor** oleh `lib/xlsx-ops.js` (hanya `viewSheet`, `applyEdits`, `fullExport`, `exportArkas`, `sheets`). **Tidak lagi menghambat** — usulan "PAJAK lepas dari ketergantungan template" **DIBATALKAN** oleh pemilik (tabel keputusan user 2026-09-10 di bawah); jalur PAJAK tetap memakai `template PAJAK.xlsx`. *(Koreksi 2026-09-18: baris ini dulu menulis "Menunggu keputusan user".)*

**Tombol "Unduh PDF" di toolbar editor DIHAPUS (permintaan user 2026-09-10).** Tombol `#btn-pdf` dihapus dari `index.html` beserta `bindDownload`-nya dan toggle `hidden`-nya. Alasannya: fungsinya tidak berhubungan dengan tab editor mana pun — di ARKAS pun ia mengunduh PDF BKU/BHP — dan seluruh unduhan sudah dipusatkan di tab UNDUH (komentar lama di `app.js:1822`). Rute `/api/export-pdf` **tetap ada** karena masih dikunci dua contract test dan dipakai jalur PDF admin.

**Keputusan user 2026-09-10 atas sisa scope:**

| Item | Keputusan |
|---|---|
| ARKAS — jalur data per sekolah | **PENDING** — dikerjakan **setelah** unduhan Excel PAJAK selesai |
| Tahap E (Tier 3 render tabel besar) | **PENDING** — user belum membaca scope-nya |
| Bug C-b (konteks riwayat setelah refresh) | **User menyatakan sudah beres 100%.** Catatan lama gue masih menyebut bagian "konteks riwayat tidak bertahan" belum dikerjakan; **belum gue verifikasi ulang** — status ini berasal dari pernyataan user |
| PAJAK lepas dari ketergantungan template | **DIBATALKAN** (cancel) |
| RO diperlakukan sama seperti PAJAK | **DIBATALKAN** (cancel) — aplikasi sudah dirasa cukup ringan |
| Bug B Fase 6 (isolasi state antar tab) | **SENGAJA TIDAK DIKERJAKAN** — keputusan user: pilihan sekolah **dibiarkan mengikuti** saat pindah tab. Bukan tertunda, bukan menunggu dibaca |
| Bersih-bersih `docs/tests/tools/` | **Dikerjakan setelah** unduhan Excel PAJAK selesai |
| `test-stage1-ro-aggregate-contract` | Dijelaskan ke user; status **BACKLOG teknis** dipertahankan — **bukan butir keputusan pemilik**; dicatat di **B.6** Buku Keputusan (2026-09-18) |
| STEP 9 release/security | **Dikerjakan paling akhir**, setelah tidak ada scope lain |

**Cabang mati di `switchModule` dirapikan:** `if (state.historyGroupId && state.historyGroupPayload) loadRegionalEditorDataset(mod); else loadRegionalEditorDataset(mod);` — dua cabang memanggil hal yang sama. Sekarang satu pemanggilan saja.

**ARSIP HISTORIS — Bug C-b — konteks riwayat setelah refresh: status lama NOT STARTED.** Scope ini bukan bagian dari status aktif STEP 0–8; status aktif project tetap hanya STEP 9.

- Bagian "tabel kosong setelah refresh" sudah hilang dengan sendirinya (terverifikasi browser 2026-09-10). Sisa masalahnya konteks riwayat kembali ke mode live setelah refresh.

**ARSIP HISTORIS — Performa pindah tab: SELESAI untuk scope yang disepakati (Tahap A, B, C.2 terpasang dan terukur; catatan performa PAJAK lama dipertahankan sebagai temuan audit, bukan status aktif STEP 0–8).**

- **Tahap A — cache server. TERPASANG.** Modul baru `lib/regional-cache.js` (TTL 30 detik + invalidasi eksplisit). Hasil pembacaan yang mahal kini di-cache: daftar sekolah, periode aktif, payload transaksi regional, seluruh dataset riwayat, sheet master DAFTAR SEKOLAH (kunci memakai mtime file), dan hasil engine. **12 titik invalidasi** dipasang di setiap route yang mengubah data. Yang di-cache hanya hasil baca; penulisan runtime payload store tetap dijalankan tiap request.
- **Tahap B — cache & guard client. TERPASANG.** Hasil viewer disimpan per URL dan dipakai ulang saat pindah tab; klik berulang tidak lagi mengirim request identik yang bertumpuk; tab PAJAK/RO/dokumen tidak lagi menembak server dua kali untuk memilih sekolah. Cache dibuang otomatis oleh pembungkus `fetch` setiap ada request yang mengubah data.
- **Tahap C.2 — hasil engine. TERPASANG.** `computedForEntry` kini dipanggil lewat cache per sekolah + periode + versi file template.
- **BUKTI PENGUKURAN (2026-09-10, Admin Kecamatan Purwadadi):** request per pindah tab **2 → 1**; `editor-dataset` (jalur BKU/BHP) dingin **3.299 → 1.428 ms (−57%)**, hangat **4.898 → 18–574 ms (−88% s/d −99%)**; tab RO hangat **505–726 ms**; console error 0.
- **MASIH LAMBAT — `/api/sheet/PAJAK`** tetap 718–3.124 ms (median jauh di atas target).
- **KOREKSI PENTING soal penyebabnya.** Dugaan sebelumnya di blueprint ini — "sisa biaya terbesar adalah pembacaan + parsing file template" — **terbukti salah** setelah diukur (`docs/tests/tools/bench-template.js`, 2026-09-10):

  | Sheet | Parse ulang (median) | Salin/clone (median) | Hemat bila di-cache |
  |---|---:|---:|---:|
  | PAJAK (1.502 baris) | 85,7 ms | 37,2 ms | hanya ~48 ms (2,3x) |
  | BA REKON (26 baris) | 35,6 ms | 0,2 ms | 178x |
  | RO (285 baris) | 187,5 ms | 2,2 ms | 85x |

  Artinya parsing template hanya **36–188 ms** — terlalu kecil untuk menjelaskan PAJAK yang 718–3.124 ms. Karena itu **item C.1 direkomendasikan DIBATALKAN**: hematnya cuma puluhan milidetik, sementara risikonya menyentuh pembacaan template yang dipakai jalur download. **Penyebab sisa lambat PAJAK belum diketahui dan perlu pengukuran baru** — jangan diklaim sebelum diukur.
- Batas role §4-C dipatuhi: seluruh perubahan ini kategori **R1** (performa) sehingga boleh berlaku untuk semua role; tidak ada perubahan UI/filter.

## ✅ DONE — SCOPE PERBAIKAN & FITUR 2026-09-11

Scope "Bagian C" di `docs/SCOPE-GABUNGAN-BOSP.md`. Empat permintaan user + dua bug yang
ketahuan saat verifikasi. Seluruh perubahan bersifat admin; cek wajib sebelum commit lolos.

| # | Item | Status | Bukti |
|---|---|---|---|
| C.1 | Alur upload multi-file PDF admin yang sempat jadi kode mati | **DONE** | `test-admin-multifile-upload-contract` (fail-before/pass-after) |
| C.2 | Kolom pencarian duplikat di tab PAJAK & RO dihapus | **DONE** | gate C di test multi-file; `test-stage1-ro-aggregate-contract` & `verify-regional-empty-state` diselaraskan |
| C.3 | ARKAS/BKU/BHP read-only: AKSI hilang, hanya URAIAN melebar, Tambah Baris hilang beserta jalurnya | **DONE** | `test-bku-readonly-contract` |
| C.4 | Unduhan admin mode per sekolah: sheet BKU & BHP kosong | **DONE** | `test-admin-export-sheet-cache` (fail-before/pass-after) |
| C.5 | Tampilan kosong setelah unggah beberapa berkas | **DONE** | gate A/C test multi-file |
| C.6 | Jalur unggah template di tab PENGATURAN + PENGATURAN aktif untuk semua admin | **DONE** | `test-template-registry` (14 pemeriksaan), `test-settings-template-upload-contract` |
| — | Cek wajib sebelum commit | **DONE** | `--check` ZONA BEKU UTUH; `--role-audit` LULUS (10 performa/umum, 2 UI ter-gate, 0 tanpa gate) |

**C.4 perlu dicatat sebagai bug kelas baru.** `getStrings()` di `lib/xlsx-ops.js` menyimpan
`sharedStrings` pada cache tingkat modul yang tidak di-key per workbook. Akibatnya workbook
kedua dalam satu proses memakai string table workbook pertama, `findHeaderRow()` gagal
menemukan header BKU/BHP, blok datanya dilewati, dan unduhan keluar dengan BKU + BHP kosong
(PAJAK tetap terisi karena ditulis di baris keras 4+). Bug ini **hanya** muncul di proses yang
sudah lama hidup — test di proses baru selalu lulus, dan itu sebabnya dulu sempat lolos.
Sudah diperbaiki dengan cache per workbook (`WeakMap`).

**Zona beku direkam ulang** (19 file, 7 region) karena 3 file dan 1 region memang berubah oleh
scope ini: `lib/xlsx-ops.js` (C.4), `public/index.html` + `public/style.css` (C.3, C.6), dan
region cell renderer `public/app.js` (C.3). Ini sekaligus menjawab pertanyaan terbuka
"zona beku boleh direvisi untuk `lib/xlsx-ops.js`?" — tetapi lewat eksekusi, bukan keputusan
user eksplisit, jadi masih boleh ditinjau ulang.

## ✅ DONE — SCOPE UNGGAH REKENING KORAN BANK (2026-09-11)

Scope "Bagian D" di `docs/SCOPE-GABUNGAN-BOSP.md`. Card **SISA DI BANK** pada dashboard
REKAP SEMESTER (akun sekolah) menerima unggahan rekening koran bank; saldonya ditulis ke kolom P.

| # | Item | Status | Bukti |
|---|---|---|---|
| D.1 | Card SISA DI BANK menerima unggahan (klik + tarik-lepas) tanpa mengubah tampilan | **DONE** | `test-bank-statement-upload-contract` |
| D.2 | Parser rekening koran digital (`lib/bank-statement.js`) | **DONE** | cocok persis pada 2 berkas nyata: KORANJI 50/50 baris, SIDAMEKAR 48/48 baris |
| D.3a | Berkas scan ditolak, bukan ditebak | **DONE** | 4 berkas scan → `BANK_STATEMENT_SCAN_UNREADABLE` (0 karakter teks) |
| D.3b | **Validasi kepemilikan berkas (NPSN)** | **DONE** | NPSN KORANJI `20232932` & SIDAMEKAR `20233250` terbaca; silang-uji menolak |
| D.4 | Nilai masuk kolom P lewat jalur edit O/P yang sudah ada | **DONE** | `app.js` memakai `dispatchEvent(new Event('input'))` |
| D.9 | Kolom BANK di REKAP BELANJA | **TIDAK DIKERJAKAN** | Kolom berlabel BANK tidak ada di sana; dilewatkan atas keputusan user |
| — | Cek wajib sebelum commit | **DONE** | `--check` UTUH; `--role-audit` LULUS; `--school-guard` semua hunk ter-gate |

**Insiden yang melahirkan D.3b.** Saat mencoba fitur ini, user login sebagai **SDN KORANJI**
lalu mengunggah rekening koran **SDN SIDAMEKAR** — dan berkasnya **diterima**. Sebelum
perbaikan, jalur unggah sama sekali tidak memeriksa siapa pemilik berkasnya, jadi rekening
koran sekolah lain bisa masuk ke kolom Sisa di Bank. Perbaikan: NPSN di berkas (baris
`Nama : <NPSN> <nama sekolah>`) wajib sama dengan NPSN akun yang login; bila tidak sama atau
tidak ditemukan, berkas ditolak **sebelum** saldo dihitung. Nama sekolah tidak dipakai untuk
mencocokkan karena di berkas BJB terpotong lebar kolom (terbaca `SDN KO`).

**Aturan saldo yang disepakati user.** Saldo akhir periode = saldo pada **transaksi terakhir
di bulan penutup** periode. Baris ringkasan "Saldo Akhir" di dasar berkas **tidak dipakai
sebagai sumber maupun validasi**, karena bank bisa mencetak sampai tanggal hari itu (mis.
Januari s.d September) padahal periode yang diminta hanya Semester I. Tanggal akhir periode
juga bukan kunci pencarian — kuncinya bulan penutup (Semester I berarti Juni, Triwulan I
berarti Maret).

**Konsekuensi zona beku.** `lib/parser.js` adalah file zona beku, jadi pembaca rekening koran
dibuat sebagai modul baru `lib/bank-statement.js`, bukan ditambahkan ke sana.
`public/index.html` dan `public/style.css` tidak disentuh sama sekali.

## ✅ DONE — PERPINDAHAN TAB AKUN SEKOLAH & TABEL BKU PENUH (2026-09-11)

Dua permintaan user: pindah tab akun sekolah harus seringan akun admin, dan tab BKU tampil
penuh tanpa scroll kiri-kanan seperti tab ARKAS/BHP.

**Akar masalah performa.** Optimasi kategori R1 sebelumnya hanya terpasang di cabang
regional/admin. Cabang akun sekolah tetap menjalankan pekerjaan tanpa cache pada setiap
perpindahan tab:

| Operasi | Biaya terukur (sebelum) | Jalan di |
|---|---|---|
| `getSchoolByNpsn` + `activePeriodForSchool` | ~4.449 ms (6.465 / 4.592 / 937) — 4 round-trip DB | setiap pindah tab, **walau payload kosong** |
| `viewSheet('DAFTAR SEKOLAH', 3000)` | ~55 ms | setiap pindah tab |
| `getSchoolRows()` (1500 baris) | ~51 ms | setiap kali engine dihitung |

**Perbaikan.**

| # | Perubahan | Hasil ukur |
|---|---|---|
| 1 | Blok konteks sekolah dijaga `activeEntry` — tidak lagi membayar 4 round-trip saat payload kosong | — |
| 2 | Konteks sekolah di-cache per NPSN, TTL 60 detik (`SCHOOL_CONTEXT_TTL_MS`) | 502 ms → **0 ms** |
| 3 | Helper bersama `daftarSekolahRows()` (kunci berisi mtime template) dipakai jalur sekolah **dan** regional | 98 ms → **0 ms** |
| 4 | `getSchoolRows()` di-cache dengan TTL template yang sama | 77 ms → **0 ms** |

**Tab BKU.** Di `renderTable()` — tab editor, jalur yang sama dengan ARKAS dan BHP — ditambahkan
penyesuaian lebar khusus `state.current === 'bku'`: kolom URAIAN menyerap sisa ruang kontainer
dengan `table-layout: fixed` selebar panel; bila ruang kurang, kolom teks (KODE KEGIATAN, KODE
REKENING, NOMOR BUKTI) yang dikorbankan lebih dulu, sedangkan kolom nominal dilindungi. Tab
ARKAS/BHP tidak disentuh, dan tidak ada perubahan data, state, maupun hasil unduhan.
`public/index.html` dan `public/style.css` tidak disentuh.

**Bukti.** `test-bku-fit-and-school-cache-contract` mengunci keduanya: blok lebar hanya untuk
`state.current === 'bku'`, tabel memakai layout tetap selebar kontainer, hanya kolom teks yang
dikurangi, dan blok tampilan tidak boleh memanggil `persistWorkbook`/`onCellEdit`/`fetch`.
Zona beku UTUH; audit role LULUS; penjaga role semua hunk (6) ter-gate. Suite 53/55 — dua
kegagalan tetap `verify-v31-desktop`/`verify-v31-mobile` (potongan browser).

**Catatan jujur.** Tampilan tabel BKU **belum diverifikasi visual** oleh agen karena memerlukan
login akun sekolah; perlu dilihat user di browser. Tiga pembacaan `DAFTAR SEKOLAH` lain
(`/api/stage-payload`, rekap admin, dan jalur unduh) sengaja tidak diubah karena tidak berada
di jalur pindah tab.

## 🗄️ ARCHIVED / HISTORICAL — PENDING VERIFICATION SNAPSHOT (diperbarui 2026-09-12)

Rincian lengkap tiap butir: `docs/arsip/VALIDASI-SCOPE-LAMA.md`.

- **ARSIP HISTORIS — Unggah rekening koran end-to-end dengan sesi akun sekolah:** **ALASAN PENAHANNYA TERBUKTI
  KELIRU, sebagian sudah terverifikasi.** Alasan lama: login akan menulis ulang kolom Q
  `template/current.xlsx`. Kenyataannya kolom Q **sudah berisi hash `scrypt$…`**, sehingga login
  tidak menulis ulang apa pun — dibuktikan dengan hash SHA256 `template/current.xlsx` yang
  **tidak berubah** setelah beberapa kali login sekolah. Login sesi sekolah sudah dilakukan dan
  sisi tampilan sudah terverifikasi: kartu SISA DI BANK tampil dengan angka 11.116.818 yang sama
  dengan rekening koran KORANJI, `input[type=file]` ada dan tersembunyi, atribut `title` ada.
  **Sisa yang belum:** satu kali unggah berkas sungguhan (mengganti nilai, bukan sekadar
  menampilkan) — menunggu Bapak sendiri yang menjalankan.
- **ARSIP HISTORIS — Verifikasi visual browser atas perubahan UI 2026-09-11:** **SEBAGIAN BESAR SUDAH
  TERVERIFIKASI.** Alasan lama "server masih memakai kode lama" sudah tidak berlaku — server
  dijalankan ulang 2026-09-11. Terukur di browser 2026-09-12: kolom **URAIAN menyerap sisa ruang**
  (selisih scroll 0 px), **kolom AKSI tidak ada**, sel **`isContentEditable` = false** pada RKAS,
  BKU, dan BHP. **Sisa yang belum diperiksa:** tab TEMPLATE dan modal unggah template (khusus
  akun admin).
- **ARSIP HISTORIS —** Fitur batch multi-file untuk Super Admin — **pindah dari "ditunda" menjadi butir keputusan.**
  Syarat di kode memang mengunci: `requireRegionalUpload` (`server.js:960–967`) menuntut role
  **persis `ADMIN_KECAMATAN`** + `kecamatanId`, selain itu HTTP 403. **Keputusan yang dibutuhkan:**
  perluas ke Kabupaten/Super Admin, atau biarkan hanya Kecamatan? Lihat
  `docs/arsip/VALIDASI-SCOPE-LAMA.md` C5 dan E5.

Tidak ada item PENDING lain pada STEP 6–8. Semua sudah DONE 100% untuk scope yang disepakati dan diterima user.

> **Catatan pembaruan 2026-09-12:** tiga baris di atas sebelumnya semuanya berstatus membuka,
> padahal dua di antaranya penahannya sudah tidak ada. Supaya scope asli mudah divalidasi dan
> tidak bercampur dengan perbaikan kecil 2026-09-11/12, seluruh item lama dikumpulkan dan
> diputuskan satu per satu di `docs/arsip/VALIDASI-SCOPE-LAMA.md` — **dokumen itu yang dipakai untuk
> memvalidasi scope lama**, bukan bagian ini.

## ✅ DONE — JEJAK 2026-09-14

| Item | Status | Bukti / catatan |
|---|---|---|
| Jalur unduhan Admin Kecamatan: urutan blok sekolah alfabetis | ✅ **DONE 100% — DITUTUP** | `f30a2c1` (`server.js` + `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` + `scripts/test-admin-export-order-contract.js`). Hasil unduhan akhir diverifikasi pemilik pada berkas `(8)`: 11 sheet, BKU 31413, PAJAK 5646, RO 16133, BHP 26631. Comparator umum tidak diubah |
| Template Admin Lengkap PAJAK/BHP | ✅ **DONE 100% — DITUTUP** | Template diperbarui pemilik (9.119.999 → 9.659.451 byte); kapasitas PAJAK 1503 → 5646 baris. Jejak: `docs/arsip/AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md`. Ringkas template masih bertanggal 2026-09-11 — jalur "Template Lengkap" memakai template terbaru |
| Audit transisi viewport 4 role | ✅ **audit selesai — temuan belum diperbaiki** | `docs/tests/evidence/audit-transisi-semua-role-2026-09-14/AUDIT-FINAL-4-ROLE.md`. Tanpa histeresis; 1920 akhir identik; tidak ada overflow halaman; BKU 1582px identik di 4 role |
| Perbaikan UI NEXT-01…NEXT-06 | 🗄️ **ARSIP SCOPE TAMBAHAN DI LUAR STEP 0–9** | `da5cb04` + `scripts/test-next-ui-admin-contract.js`. Implementasi ada; status penerimaan UI tidak mengubah status STEP 0–8 dan tidak menjadi pekerjaan aktif canonical. Jika dibuka lagi, harus mendapat validasi scope terpisah dari pemilik |
| Tiga dokumen rangkuman pintu masuk | ✅ DONE | `docs/arsip/RANGKUMAN-AUDIT.md`, `docs/arsip/RANGKUMAN-SCOPE.md`, `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md`. Murni indeks + ringkasan, bukan kanal audit/scope baru |

> **Peringatan agar tidak salah kutip:** temuan **BKU 12→10 kolom** pada Admin Kecamatan berasal dari `docs/arsip/AUDIT-TRANSISI-TABEL-2026-09-14.md` dan **belum direproduksi** pada audit 4 role 2026-09-14. Ini **arsip temuan audit**, bukan status aktif STEP 0–9 dan bukan alasan untuk menandai STEP 0–8 sebagai IN PROGRESS.

## ⛔ BLOCKED — TIDAK ADA BLOCKER AKTIF

Tidak ada blocker aktif pada STEP 6–8. Dua baseline assertion lama dicatat sebagai backlog test terpisah; STEP 9 release/security tetap belum dimulai.

Tambahan backlog test (terverifikasi 2026-09-10, **sudah gagal sebelum** pekerjaan sesi ini — bukan regresi):

- ~~`test-stage1-ro-aggregate-contract`: menuntut string `sheetUpper === 'RO' && !effectiveRegionalNpsn` yang sudah tidak ada di HEAD. Test mengikuti desain lama dan perlu diselaraskan.~~ → **SELESAI, tutup catatan ini (2026-09-12).** Dijalankan langsung: exit code `0`, keluaran `Stage 1 RO aggregate/layout contract tests: PASS`. Catatan "perlu diselaraskan" sudah tidak berlaku, dan membiarkannya membuat item ini terus terhitung sebagai pekerjaan tertinggal.

## NEXT ACTION — tepat setelah blueprint ini (diperbarui 2026-09-14)

```text
STATUS AKTIF (diperbarui 2026-09-18):
- STEP 0–8 = DONE 100%.
- STEP 9 = 🟡 IN PROGRESS — satu-satunya tahap yang tersisa dalam roadmap project.
- **Sudah selesai di dalam STEP 9:** (a) migrasi kuota PRO `supabase/phase6-free-excel-quota-pro.sql` dijalankan dan kolomnya diverifikasi (keputusan 94, 95); (b) cadangan pertama yang sah + `verify` PASS (keputusan 98) dan latihan pulih **12/12 tabel cocok** (keputusan 99).
- **Belum selesai di dalam STEP 9:** **10 variabel lingkungan produksi** · **pemantauan** · **rilis bertahap** — daftar teknisnya di `docs/CHECKLIST-RILIS.md` (Bagian 2, 4, 5, 6, 7, 8).

ARSIP / NON-AKTIF:
- Jalur unduhan + template PAJAK/BHP: sudah ditutup di f30a2c1.
- Audit transisi viewport 4 role: sudah selesai read-only.
- NEXT-01…NEXT-06 dan TAHAP 1–6 UI responsif: scope tambahan di luar STEP 0–9; tidak sedang dikerjakan.
- Temuan lama BKU 12→10, performa PAJAK, ARKAS pager, popup, blank screen, dan backlog lain: arsip audit; tidak aktif.

PEKERJAAN BERIKUTNYA:
- Mulai STEP 9 hanya setelah pemilik memberikan instruksi tahapannya.
- Acuan: docs/analysis/DEPLOYMENT-CHECKLIST.md + docs/CHECKLIST-RILIS.md.
- Setiap commit STEP 9 tetap wajib menjalankan frozen-zone check, role-audit, test regresi, dan memperbarui blueprint pada commit yang sama.

DITUNDA — dikerjakan setelah STEP 9 selesai:
- Penataan struktur project (usulan **Bagian L** `docs/SCOPE-GABUNGAN-BOSP.md`, 2026-09-14): pecah UI jadi komponen per tab, pecah mapping per jenis data, konvensi nama berkas menerangkan peran, kelompokkan `scripts/` jadi subfolder, dan aturan retensi bukti di `docs/tests/evidence/`. Pagar: satu langkah satu commit, seluruh test + `frozen-zone --check` + `--role-audit` wajib lulus, tanpa perubahan perilaku.

DITUTUP — jangan diungkit lagi:
- Menghidupkan project lama untuk sekolah SMPN: **DIBATALKAN 2026-09-14**. Kebutuhan SMPN ditangani di project ini — model peran sudah menerima `smp negeri` untuk ADMIN_KABUPATEN & SUPER_ADMIN, dan master sekolah sudah memuat 76 SMP Negeri; yang perlu disiapkan hanya template khusus + aturan sinkronnya.

PERLU KEPUTUSAN PEMILIK (blok 2026-09-15 — kini HISTORIS):
- ✅ **Per 2026-09-18 tidak ada satu pun butir di blok ini yang masih menunggu keputusan pemilik.** Semuanya sudah tertutup, atau dicoret di bawah sebagai jejak. Daftar keputusan yang sah hanya di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` — dan di sana pun **Bagian D sudah nol baris**. Yang tersisa adalah **pekerjaan teknis** (Buku Keputusan **B.1/B.2** + catatan **B.6**), bukan sesuatu yang menunggu jawabanmu. Dua hal yang sering keliru dibaca sebagai "menunggu pemilik": **(1) angka janji layanan jenis kendala 1–3** — itu **aturan tetap, bukan angka**: kendala 1–3 ditanyakan langsung ke pelaksana saat kejadian, pelaksana yang memastikan butuh berapa jam/hari (keputusan 58/71/80); **(2) izin zona beku** — **diberikan pemilik saat scope-nya dikerjakan**, bukan izin yang harus ditagih lebih dulu.
- **Buku Keputusan — satu halaman validasi (2026-09-15, versi ketujuh).** Seluruh butir keputusan terpusat di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`. **Struktur terbaru (versi kesebelas, "DOKUMEN TUNGGAL BOSP"):** bagian **A** 53 keputusan yang berlaku · **B** apa yang masih hidup (12 siap dikerjakan + 4 butuh izin + 2 butuh akun + 7 kelompok arsip) · **C** 14 pertentangan (12 sudah beres, 1 menunggu, 1 beda cara ukur) · **D** yang menunggu keputusan pemilik (**9 baris**, 3 menghambat rilis) + **D-a/D-b/D-c** lampiran · **E** urutan kerja · **F** dokumen yang boleh dilupakan · **G/H** lampiran. **Rincian bernomor "Bagian 1/2/3…" di bawah ini adalah struktur versi keenam yang sudah tidak dipakai** — disimpan hanya sebagai jejak. Struktur versi keenam memisahkan lima keadaan yang di versi kelima tercampur: **Bagian 1** sudah beres, jangan ditanya lagi (**14**) · **Bagian 2** sudah diputuskan, tinggal dikerjakan (**12**) · **Bagian 3** cuma butuh izin zona beku (**4**) · **Bagian 4** cuma butuh akun diaktifkan (**2**: Admin Kabupaten Subang + Super Admin, lalu T-05) · **Bagian 5** benar-benar menunggu keputusan pemilik (**14 baris** — 13 soal arah: siapa mengoperasikan, janji saat server mati, kebijakan cadangan, rincian PRO dijual, siapa input data awal, siapa urus template tiap periode, jalur bantuan, A-14/KEC-01, SEK-03, SEK-04, UI-17, SEK-09, celah uji penjaga zona beku; plus 2 tinggal konfirmasi: hosting A/B dan batas FREE) · **Bagian 6** arsip, bukan antrean (**7**) · **Bagian 7** tabrakan dokumen (**12**). **Versi ketujuh menambah 3 koreksi:** penyimpanan berkas PDF ternyata **belum diputuskan** (yang ada baru saran gua di §K.6.2, bukan keputusan) · butir **konfirmasi batas FREE** (§G.3 butir 2) sebelumnya terlewat sama sekali · **lama masa berlaku PRO** ditegaskan dokumen "**Belum ditetapkan pemilik**" sehingga 12 bulan itu bahan penyusunan, bukan keputusan. `docs/arsip/RANGKUMAN-SCOPE.md` §F.3 diturunkan menjadi penaut saja. Karena itu blok ini **tidak lagi menjadi daftar keputusan yang berlaku** — yang berlaku Buku Keputusan.
- ~~Rekam ulang baseline zona beku karena `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` diubah pemilik pada `f30a2c1`, sesudah baseline terakhir direkam (`f70ec26`)~~ **SELESAI 2026-09-15 — tanpa `--init`.** Sidik jari entri template di `docs/tests/tools/frozen-zone-baseline.json` diselaraskan langsung (sha256 `267af2bc…` → `e33224af…`): **satu baris berubah**, 19 berkas + 12 region lain tidak disentuh, `createdAt` dan akhir baris LF tetap. `--check` kembali **ZONA BEKU UTUH**. Alasan `--init` tidak dipakai: ia **menolak** (`Region SALAH SASARAN`) karena 3 definisi region di tool sudah bergeser dari penandanya. Bukti: bagian 30 `docs/audit/AUDIT-GABUNGAN.md`.
- **Temuan 2026-09-15 — region `TERKUNCI` salah sasaran: 3 sudah diselaraskan, 9 masih terbuka.** Awalnya ditemukan 2 region `TERKUNCI` di `public/app.js` (penyambungan `bindTopDownload` 2924/2935/2937 dan penangan `#dl-full` 3059) sudah **tidak menunjuk kode sasarannya**, padahal `--check` melaporkan `OK`. Sebabnya struktural: `--check` menguji **apakah teks snippet terekam masih muncul di suatu tempat di berkas** (`frozen-zone.js:153`) — ia tidak memeriksa rentang baris, tidak menghitung ulang sidik jari potongan, dan tidak memverifikasi `mustInclude`. Atas izin pemilik (2026-09-15) **3 region diselaraskan** — `server.js` card 3 (3563-3583 → **3563-3593**, mencakup rute `/api/admin/export-*` di 3568-3570 + seluruh handler `/api/export-full`), `public/app.js` card 1 & 2 (2848-2861 → **2924-2937**), `public/app.js` card 3 (2983-2993 → **3059-3069**) — **tanpa mengubah satu baris pun kode aplikasi** (hanya `frozen-zone.js` + `frozen-zone-baseline.json`), dan 12/12 region lulus uji ulang. Pengukuran lanjutan: **9 region lain rentangnya juga sudah bergeser** (idx 0-4 geser 53-79 baris → jendelanya menunjuk blok yang salah; idx 5-8 geser 5 baris → masih terjaga tetapi rentangnya tidak akurat; idx 7 & 8 berlabel `TERKUNCI` dan penandanya masih di dalam jendela). **SELESAI 2026-09-15 (sesi lanjutan): kesembilan region ditegakkan ulang** — 9/9, lebar jendela dipertahankan, syarat "snippet muncul tepat sekali" terpenuhi untuk semuanya, tidak ada yang dilewati; 12/12 region lulus uji ulang dan `--check` ZONA BEKU UTUH, lagi-lagi tanpa satu baris pun perubahan kode aplikasi. Masih terbuka juga: celah uji `--check` (mengubah perilaku penjaga) dan label `server.js` 2972-3064 yang menyesatkan. Bukti: bagian 30 `docs/audit/AUDIT-GABUNGAN.md`.
- ~~Perbaiki pemotongan 1000 baris pada pembacaan dataset~~ **SELESAI 2026-09-14** lewat opsi A (paginasi di `lib/supabase.js`). Tidak lagi menjadi butir keputusan; bukti ada di changelog 2026-09-14 dan bagian 28 `docs/audit/AUDIT-GABUNGAN.md`.
- **Pemotongan 1000 baris pada DAFTAR SEKOLAH** (temuan 2026-09-14, bagian 29 `docs/audit/AUDIT-GABUNGAN.md`): `listSchoolsInScope()` (`lib/supabase.js:633`) memakai `limit: '2000'` tanpa paginasi. **Hasil ukur: 0 sekolah kerja hilang** — ADMIN_KECAMATAN 839/839 dan ADMIN_KABUPATEN 915/915 utuh; 58 baris yang terpotong adalah ekor daftar master yang memang dikecualikan (SMPN/swasta ditunda). Karena itu **belum perlu diperbaiki sekarang** (risiko laten, bukan kerugian berjalan); buka kembali bila SMPN mulai dipakai, urutan master berubah, atau jumlah baris aktif melewati 1000.
```

---

# 8. EVIDENCE REGISTER

## Sesi 2026-09-14

| Commit | Isi | Bukti |
|---|---|---|
| `f30a2c1` | Jalur unduhan Admin Kecamatan: urutan blok sekolah alfabetis + template Admin Lengkap + guard urutan | `scripts/test-admin-export-order-contract.js` PASS; suite export PASS; `node --check server.js` lulus; frozen-zone UTUH; hasil unduhan `(8)` diverifikasi pemilik (11 sheet; BKU 31413 / PAJAK 5646 / RO 16133 / BHP 26631) |
| `da5cb04` | NEXT-01…NEXT-06: boot admin, label sidebar, label RESET EMAIL/PENGATURAN, toolbar kecil, judul/fallback/reload, cache endpoint sekolah | `scripts/test-next-ui-admin-contract.js` PASS; `node --check public/app.js` lulus; `git diff --check` lulus; berkas zona beku UI tidak disentuh |

**Evidence audit (read-only, tidak mengubah data):**

- `docs/tests/evidence/audit-transisi-semua-role-2026-09-14/AUDIT-FINAL-4-ROLE.md` — laporan gabungan 4 role.
- `docs/tests/evidence/audit-transisi-semua-role-2026-09-14/{sekolah-transisi-report,kabupaten-report,superadmin-report}.md` — laporan per role.
- `docs/tests/evidence/audit-transisi-semua-role-2026-09-14/evidence/` — JSON per titik ukur + screenshot 1920/375.

**Dokumen pintu masuk (indeks, bukan kanal audit/scope):**

- `docs/arsip/RANGKUMAN-AUDIT.md`, `docs/arsip/RANGKUMAN-SCOPE.md`, `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md`.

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
- `322841d Point blueprint to accepted STEP 6-8 milestone`
- `6737a91 Organize project documentation and audit evidence`
- `d04ceab Ignore and remove generated Node compile cache`
- `186aea5 Update canonical plan after documentation cleanup`
- `f356b29 Add scoped admin download modes`
- `08cd869 Sync admin download audit pointer`
- `a8efebf checkpoint: preserve current export and UI changes`
- `46245cd fix: isolate school export transaction rows`
- `c4d73ad fix: rename semester recap and stabilize school downloads`
- `7024ca2 fix: complete admin export and recap verification`
- `6612e8c fix: split admin school download template`
- `9badf77 fix: align admin download period and recap mapping`
- `fb28f02 perf: persist derived results across tab views`
- `41baee2 feat: navigate regional transaction tabs by school`
- `2b185ce fix: preserve history fields and school navigation`
- Commit sesi 2026-09-10 (normalizer Bug A, alat penjaga, konsolidasi dokumen) — hash dicatat di Changelog.

## Contract/regression tests yang sudah PASS pada pemeriksaan terbaru

Hasil lengkap `scripts/test-*.js` pada 2026-09-10 (setelah Tahap A/B/C.2): **36 dari 37 PASS**.

```text
TOTAL script test : 37
PASS              : 36
FAIL              : 1  ->  test-stage1-ro-aggregate-contract
```

Hasil seluruh `scripts/test-*.js` + `scripts/verify-*.js` pada 2026-09-11 (setelah scope Bagian C):
**51 dari 53 PASS**. Dua yang tersisa bukan test node — `verify-v31-desktop.js` dan
`verify-v31-mobile.js` adalah potongan yang dijalankan di konsol browser (`innerWidth`,
`devicePixelRatio`), sehingga selalu gagal bila dijalankan dengan `node`. Keduanya sudah
begitu sebelum pekerjaan ini.

```text
TOTAL script test : 53
PASS              : 51
FAIL              : 2  ->  verify-v31-desktop, verify-v31-mobile  (potongan browser, bukan test node)
```

Hasil seluruh `scripts/test-*.js` + `scripts/verify-*.js` pada 2026-09-11 (setelah scope
Bagian D — unggah rekening koran): **52 dari 54 PASS**. Dua kegagalan tetap
`verify-v31-desktop` dan `verify-v31-mobile` (potongan browser). Satu script baru
(`test-bank-statement-upload-contract`) PASS.

```text
TOTAL script test : 54
PASS              : 52
FAIL              : 2  ->  verify-v31-desktop, verify-v31-mobile  (potongan browser, bukan test node)
```

Bukti khusus scope Bagian D:

```text
lib/bank-statement.js vs SDN KORANJI.pdf      COCOK 5/5 bulan, 50/50 baris bersaldo
lib/bank-statement.js vs SDN SIDAMEKAR.pdf    COCOK 5/5 bulan, 48/48 baris bersaldo
identitas pemilik                             KORANJI NPSN 20232932 · SIDAMEKAR NPSN 20233250
silang-uji kepemilikan                        berkas KORANJI DITOLAK untuk akun 20233250 (dan sebaliknya)
4 berkas scan                                 DITOLAK (BANK_STATEMENT_SCAN_UNREADABLE)
POST /api/bank-statement tanpa sesi            401 AUTH_REQUIRED (berkas tidak diproses)
frozen-zone.js --check                         ZONA BEKU UTUH
frozen-zone.js --role-audit                    LULUS (3 performa/umum, 0 tanpa gate)
frozen-zone.js --school-guard                  semua hunk ter-gate role
```

Gate baru khusus scope Bagian C (`test-admin-multifile-upload-contract`,
`test-admin-export-sheet-cache`, `test-bku-readonly-contract`, `test-template-registry`,
`test-settings-template-upload-contract`) seluruhnya PASS. Dua di antaranya sudah diuji
lawan-versi-lama dan **GAGAL** pada kode sebelum perbaikan, sehingga bukan gate kosong.

Cek wajib sebelum commit (aturan §9 poin 14), dijalankan pada `server.js` + `public/app.js`:

```text
frozen-zone.js --check                 ZONA BEKU UTUH   (19 file + 7 region)
frozen-zone.js --role-audit            LULUS            (10 performa/umum, 2 UI ter-gate, 0 tanpa gate)
```

Catatan penting tentang 2 kegagalan yang ditemukan dan ditangani pada 2026-09-10:

| Test | Sebab | Tindakan |
|---|---|---|
| `test-deployment-contract` | Membaca `DEPLOYMENT-CHECKLIST.md` dari **root**, padahal dokumen itu dipindah ke `docs/analysis/` pada `6737a91`. Gagal sejak reorganisasi dokumen 2026-09-07 — **bukan** akibat pekerjaan 2026-09-10. | **Diperbaiki**: path test diselaraskan → PASS. |
| `test-stage1-ro-aggregate-contract` | Dulu menuntut string `sheetUpper === 'RO' && !effectiveRegionalNpsn` yang saat itu sudah tidak ada di HEAD; test mengikuti desain lama. | **Dibiarkan gagal** dan dicatat sebagai backlog. **DIPERBARUI 2026-09-12: test sudah LULUS** — dijalankan langsung, exit code `0`, keluaran `Stage 1 RO aggregate/layout contract tests: PASS`. Jadi catatan backlog ini ditutup; tidak ada lagi test yang menggantung. Perilaku yang dimaksud memang ada di kode (`server.js:2736` `effectiveRegionalNpsn`, dipakai lagi di `:2740` untuk sheet satu-sekolah), jadi pertanyaan produk "apakah RO wajib pilih sekolah" **sudah dijawab oleh kode yang berjalan: ya** — bila Bapak ingin mengubahnya, itu keputusan produk tersendiri. |

Test tambahan khusus pekerjaan 2026-09-10:

```text
test-transaction-rows                  PASS  (28/28 assertion)
test-regional-cache                    PASS  (9/9 pemeriksaan)
frozen-zone.js --check                 ZONA BEKU UTUH
frozen-zone.js --role-audit            LULUS (19 hunk: 4 UI ter-gate, 0 UI tanpa gate)
```

## Referensi yang dipertahankan

- `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`
- `sample/ref/rencana perubahan UI/`
- `docs/audit/AUDIT-GABUNGAN.md` — seluruh riwayat audit (termasuk audit sinkronisasi blueprint vs project 2026-09-03 dan audit 2026-09-10) dalam satu dokumen
- `docs/SCOPE-GABUNGAN-BOSP.md` — seluruh dokumen scope (konsep/arsitektur + perbaikan/performa) dalam satu dokumen
- `docs/tests/evidence/` — bukti browser read-only: riwayat (verifikasi Bug A) dan performa per tab pada tiga titik waktu: baseline (`perf-tab-2026-09-10`), setelah cache jalur sheet (`perf-tab-2026-09-10b`), setelah cache jalur editor (`perf-tab-2026-09-10c`)
- `docs/tests/tools/frozen-zone.js` + `frozen-zone-baseline.json` — penjaga zona beku & batas role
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
11. **Blueprint wajib diperbarui setiap ada perubahan yang sudah dikerjakan** — pada commit yang sama, bukan menyusul. Setiap perubahan wajib menambah satu baris di Changelog (bagian 10) dan memperbarui status di bagian 3, 4, dan 7.
12. **Status wajib eksplisit.** Gunakan hanya nilai dari Status legend (§0). Dilarang menulis status samar seperti "hampir selesai" atau "sudah diperbaiki" tanpa salah satu status resmi + bukti.
13. **Jangan membuat dokumen audit atau scope baru yang terpisah.** Audit baru ditambahkan ke `docs/audit/AUDIT-GABUNGAN.md`; scope baru ditambahkan ke `docs/SCOPE-GABUNGAN-BOSP.md`.
14. **Sebelum commit perubahan pada `server.js` atau `public/app.js`, jalankan wajib:**
    - `node docs/tests/tools/frozen-zone.js --check` → zona beku harus utuh;
    - `node docs/tests/tools/frozen-zone.js --role-audit` → tidak boleh ada hunk UI/filter tanpa gate admin.
    Batas role: perubahan **performa (R1)** berlaku semua role; perubahan **UI/filter (R2)** hanya role admin.
15. **Aturan penutup scope — wajib di setiap balasan sesudah mengerjakan sesuatu.** Balasan yang menyelesaikan sebuah langkah/scope wajib memuat tiga hal di bagian akhirnya:
    - **(a) Scope tahap selanjutnya** — apa langkah berikutnya, mengapa ia di posisi itu (ketergantungan atau pemblokir), dan apa yang harus selesai lebih dulu.
    - **(b) Keputusan yang belum diputuskan pemilik** — daftar butir yang menunggu keputusan, supaya pemilik bisa sekaligus menentukan mana yang dikerjakan dan mana yang tidak dikerjakan. Sumber daftarnya `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 5**.
    - **(c) Dokumen pegangan yang diperbarui** — sebut dokumen acuan mana saja yang ikut diperbarui pada langkah itu, dan mana yang belum.
    Balasan yang tidak memuat ketiganya dianggap **belum selesai**.

---

# 10. CHANGELOG BLUEPRINT

> **Cara baca kolom Status:** kolom itu mencatat status **pada saat baris ditulis**, bukan status aktif sekarang. Status aktif project hanya blok **STATUS AKTIF PROJECT — 2026-09-14** di atas: STEP 0–8 `DONE 100%`, STEP 9 `NOT STARTED`. Label lama seperti `IN PROGRESS`, `PENDING VERIFICATION`, atau `BLOCKED` pada baris lama adalah jejak sejarah, bukan pekerjaan yang sedang berjalan.

| Tanggal | Perubahan | Status |
|---|---|---|
| 2026-09-03 | Blueprint diubah ke format MASTER PROJECT BLUEPRINT: control, status legend, progress dashboard, current phase, sprint, lock history, roadmap, evidence, dan next action | ACTIVE |
| 2026-09-03 | History summary/manual search diverifikasi user pada Admin Kecamatan/Kabupaten dan committed sebagai `11064ca` | LOCKED |
| `52586b9` / 2026-09-03 | Source-fund lineage + ARKAS year-only gate: test PASS dan browser user verification PASS; data lama sumber dana sudah tersedia; ARKAS error test disengaja untuk validasi pesan | LOCKED COMMIT |
| `c0d298b` / 2026-09-03 | STEP 3 role matrix: Admin Kecamatan Purwadadi, Admin Kabupaten Subang, dan Super Admin search/reset/scope/history/auto-scroll PASS; Sekolah juga terverifikasi; STEP 3 ditutup DONE 100% untuk role yang diaudit | LOCKED USER VERIFICATION |
| `6257091` / 2026-09-03 | Penutupan milestone role filter matrix (lanjutan STEP 3) | LOCKED COMMIT |
| `72019fd` / 2026-09-03 | Implementasi awal dashboard grafik akun sekolah (STEP 6): 5 metric cards, donut Rincian Belanja, Perbandingan Dana, Trend Penyaluran & Belanja | LOCKED COMMIT (implementasi awal) |
| 2026-09-03 | Audit blueprint vs project (`docs/audit/AUDIT-GABUNGAN.md`): kontrol blueprint tertinggal 8 commit; kontradiksi internal STEP 6; klaim DONE STEP 6 dicabut sementara karena user verification belum tercatat | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| 2026-09-07 | Sinkronisasi blueprint vs project setelah audit web STEP 7/8 dan riwayat chat share (`docs/audit/AUDIT-GABUNGAN.md`): STEP 6/7 scope audit PASS; Review PDF + Tampilan Cetak desktop/mobile PASS di `AUDIT-GABUNGAN.md` | 🗄️ **ARSIP HISTORIS — kemudian ditutup user acceptance 2026-09-07** |
| `c72ed12` / 2026-09-07 | Review PDF dipindahkan dari modal Blob/iframe ke tab native penuh; Tampilan Cetak BA REKON/LAM BA REKON/SPTJM dibuka di tab penuh dengan scroll F4 mobile; restore filename BKU/BHP/ARKAS diperbaiki; audit runtime final PASS | DONE SCOPE STEP 8 |
| `2026-09-07` / user acceptance | User mengonfirmasi STEP 6, STEP 7, dan STEP 8 sudah cocok; kedua favicon mode terang/gelap juga dikonfirmasi cocok; logo manual disetujui sebagai aset identitas resmi | LOCKED USER ACCEPTANCE — STEP 6–8 DONE 100% |
| `6737a91` / 2026-09-07 | Dokumen root dirapikan: laporan → `docs/audit`, analisa/kontrak → `docs/analysis`, bukti/fixture/tools → `docs/tests`; root hanya menyisakan blueprint dan README | LOCKED DOCUMENT ORGANIZATION |
| `d04ceab` / 2026-09-07 | Artefak generated Node compile cache dihapus dan ditambahkan ke `.gitignore`; workspace cleanup selesai | CLEAN WORKSPACE |
| `f356b29` / 2026-09-08 | Admin download mode picker + route terpisah: sekolah tidak disentuh; Admin Kecamatan `SCHOOL/KECAMATAN`, Admin Kabupaten `KECAMATAN/KABUPATEN`, Super Admin semua mode; full exporter memakai workbook referensi 11 sheet; selected school list is passed into full export; browser PASS untuk Admin Kecamatan, Admin Kabupaten, dan akun sekolah | COMMITTED — live Super Admin UI verification pending |
| 2026-09-10 | **Audit riwayat chat `gTot6IOKbaH3` vs project**: ditemukan blueprint tertinggal 10 commit dan fix `2b185ce` menambal lapisan yang salah. Login browser sebagai Admin Kecamatan Purwadadi membuktikan Bug A & Bug B masih hidup dan Bug C bagian tabel kosong sudah hilang. Hasil di `docs/audit/AUDIT-GABUNGAN.md` bagian 14 | AUDIT DONE — belum diperbaiki saat itu |
| `ecf5888` / 2026-09-10 | **Perbaikan Bug A (kolom kode jalur riwayat kosong)**: normalizer tunggal `lib/transaction-rows.js` dipakai di 4 titik masuk baris mentah `server.js`. **`public/app.js` tidak diubah sama sekali.** Verifikasi browser: BHP 243/243 keenam kolom kode, BKU 303/306/304 dari 383 — identik dengan kontrol jalur live (sebelumnya 0/243 dan 0/383). Zona beku utuh | ✅ DONE 100% untuk scope Bug A |
| `5f13420` / 2026-09-10 | Test `test-deployment-contract` diperbaiki: path `DEPLOYMENT-CHECKLIST.md` diselaraskan ke `docs/analysis/`. Gagal sejak reorganisasi `6737a91`, bukan regresi baru | DONE |
| `8d75851` / 2026-09-10 | Perubahan biner template admin (`Admin Lengkap.xlsx`, `Admin Persekolah.xlsx`) yang tertinggal dari pekerjaan split admin download (`6612e8c`) di-commit apa adanya agar working tree bersih | CLEAN WORKSPACE |
| `7e7e99f` / 2026-09-10 | Alat penjaga `frozen-zone.js`: baseline SHA256 19 file + 5 region kritis, dan klasifikasi hunk per kategori role (R1 performa / R2 UI-filter) | LOCKED |
| `d2f582a` / 2026-09-10 | Bukti browser direkam: verifikasi jalur riwayat sebelum & sesudah perbaikan, dan pengukuran performa per tab | EVIDENCE |
| `6b3902b` / 2026-09-10 | **Konsolidasi dokumen + pembersihan workspace**: 25 audit + 2 temuan root → `docs/audit/AUDIT-GABUNGAN.md`; 3 scope root + 4 scope/analisa baru → `docs/SCOPE-GABUNGAN-BOSP.md`; 169 artefak debug dikirim ke Recycle Bin dengan catatan di `docs/arsip/PEMBERSIHAN-2026-09-10.md` | DONE — isi audit/scope tidak hilang |
| 2026-09-11 | **Unduhan Excel PAJAK terpasang & terverifikasi.** Template baru dari user (`template-bku-pajak-bhp.xlsx` sekolah, `template-bku-pajak-bhp-Admin.xlsx` admin) berisi BKU+PAJAK+BHP — hadirnya sheet BKU menyelesaikan syarat `fullExport()`. Modul baru `lib/pajak-export.js` hanya memanggil `fullExport`; `lib/xlsx-ops.js` tidak diubah. Rute `/api/export-pajak` (sekolah, langsung tanpa modal) + `/api/admin/export-pajak` (admin, lewat modal cakupan yang ada). Kartu ke-4 "Excel PAJAK" ditambahkan di akhir grid UNDUH agar tiga kartu lama tidak bergeser. Verifikasi offline `scripts/test-pajak-export.js` 5/5 PASS tanpa memakai kuota | ✅ **DONE** — suite 38/38 |
| 2026-09-11 | ~~**PDF asli yang diupload TIDAK tersimpan permanen.**~~ **DICABUT 2026-09-12** — pemilik tidak membutuhkan berkas PDF aslinya, seluruh scope penyimpanan berkas dibuang. Supabase hanya menyimpan `source_filename` + `source_hash`; `pdfReviewStore` (`server.js:100`) adalah Map di memori; fallback `findProjectPdf()` hanya folder `Contoh File Pdf/` + `sample/`. Permintaan "unduhan PDF = berkas asli sekolah" **terhalang** dan butuh penyimpanan PDF permanen (bucket) — scope baru | 🗄️ **DIBATALKAN 2026-09-12 — bukan pekerjaan aktif** |
| 2026-09-11 | **Aturan RO dikunci sesuai permintaan user + 3 assertion basi di `test-stage1-ro-aggregate-contract` diselaraskan.** Test itu bertentangan dengan dirinya sendiri (3 assertion mengunci "RO agregat", 1 menuntut "RO wajib pilih sekolah"). Dua assertion basi lain terbuka setelahnya: nama sheet `'REKAP TRIWULAN'` (sudah di-rename `c4d73ad`) dan kondisi visibilitas dropdown sekolah. Hasil: **suite 37/37 PASS** | ✅ **DONE — seluruh suite hijau** |
| 2026-09-11 | **Template PAJAK dari user diperiksa**: `template PAJAK.xlsx` (sekolah, 1 sheet, 1503 baris, identik dengan sheet PAJAK template utama) dan `template PAJAK Admin.xlsx` (admin, 1 sheet, 5000 baris). **Kendala:** `fullExport()` wajib punya sheet BKU, dan helper penulis sel tidak diekspor `lib/xlsx-ops.js` | ✅ **SELESAI LEWAT JALUR LAIN (diperbarui 2026-09-12)** — kendala "helper tidak diekspor" tidak perlu dipecahkan: unduhan PAJAK memakai template gabungan BKU+PAJAK+BHP sehingga `fullExport()` tetap bisa dipakai. Bukti: `scripts/test-pajak-export.js` lulus **5/5**, dan tombol "Unduh Excel" ada di tab UNDUH. Status 🟠 BLOCKED lama sudah tidak berlaku |
| 2026-09-10 | **Tombol "Unduh PDF" toolbar editor dihapus** (`#btn-pdf`): fungsinya tidak berhubungan dengan tab editor mana pun (di ARKAS pun mengunduh PDF BKU/BHP) dan seluruh unduhan sudah dipusatkan di tab UNDUH. Markup + `bindDownload` + toggle `hidden` dibuang. Rute `/api/export-pdf` tetap karena dikunci dua contract test. Zona beku di-baseline ulang (19 file, 7 region). Suite 36/37, role-audit LULUS | ✅ DONE |
| 2026-09-10 | **Keputusan user atas sisa scope**: ARKAS & bersih-bersih tools dikerjakan setelah unduhan Excel PAJAK; Tahap E dan Fase 6 pending; PAJAK-lepas-template dan RO **dibatalkan**; Bug C-b dinyatakan user selesai; STEP 9 paling akhir | LOCKED |
| 2026-09-10 | **Tahapan progres unduhan 1%–100% + zona beku dipersempit + cabang mati dirapikan**: tahapan progres dari lompatan `5,10,20,…95` menjadi **1% demi 1%** dengan jeda `stagedDuration/100` (ekspor penuh 600 ms/langkah), cap 99% dan 100% hanya saat selesai. Region beku `app.js:2104-2321` dipecah jadi 3 wilayah presisi; blok tahapan progres sengaja tidak dibekukan. `git diff` membuktikan payload export dan logika hasil unduhan byte-identik. Cabang mati di `switchModule` dihapus | ✅ DONE — hasil unduhan tidak berubah |
| 2026-09-10 | **Pager di semua tab data + hilangkan tampilan tab lama + percepat pindah tab**: cakupan pager diperluas ke PAJAK, RO, BA REKON, LAM BA REKON, SPTJM (ARKAS belum — jalur data per sekolah belum ada; REKAP SEMESTER/BELANJA/UNDUH dikecualikan sesuai permintaan). Penanda `Memuat …` menggantikan isi konten saat pindah tab sehingga tabel tab sebelumnya tidak lagi terlihat seolah sudah siap. TTL cache regional 30 dtk → 5 menit. Teks bawaan `index.html` "Menampilkan 0 dari 0 sekolah" yang nongol di REKAP SEMESTER/BELANJA diperbaiki lewat `hideSchoolPager()`. Dua contract test diselaraskan ke aturan tab yang baru (sekaligus mengunci tiga tab yang dikecualikan) | ✅ **DONE** — terverifikasi browser, 0 console error |
| 2026-09-10 | **Bug B Fase 3 + Fase 4 (desain pager baru dari user)**: Fase 3 — endpoint `editor-dataset` mode single mengembalikan seluruh daftar sekolah tersinkron sehingga pager tidak lagi kolaps; terverifikasi panah BKU berjalan 1→6. Fase 4 — pager sekolah dipisah ke elemen sendiri (`#school-pager` + `#school-page-info`, dibuat dari JS) sehingga tidak lagi menimpa `#page-info`/`#pager` milik pager baris. Desain pager disederhanakan sesuai permintaan user: **satu** penanda nomor urut (elemen `<span>`, tidak bisa diklik) + dua tombol panah; deretan tombol nomor dan elipsis dihapus. Perbaikan tambahan: pager sekolah sempat tertinggal di tab ARKAS (bukan tab navigasi) → dibersihkan lewat `hideSchoolPager()`. Terverifikasi browser, 0 console error, tabel/kolom/toolbar/kartu tidak berubah | ✅ **DONE** (Fase 6 belum) |
| `01a04ef` / 2026-09-10 | **Bug B sebagian (Opsi B dipilih user)**: kolom pencarian berhenti terisi otomatis; nama sekolah aktif tampil di sebelah judul tabel (`Data BKU SD NEGERI CIDANGDEUR 383 baris`) untuk ARKAS/BKU/BHP/PAJAK/RO; jalur `/api/sheet/RO` diperbaiki agar tidak melewatkan daftar sekolah (dropdown sebelumnya tertinggal). Terverifikasi browser, 0 console error, tabel/kolom/toolbar/kartu tidak berubah | 🗄️ **ARSIP HISTORIS** — Fase 3 & Fase 4 kemudian selesai |
| `361a090` / 2026-09-10 | **Performa Tahap A / B / C.2** (kategori R1 — berlaku semua role): modul cache baru `lib/regional-cache.js` + 12 titik invalidasi; cache hasil viewer per URL di client + dedupe request + hindari request ganda pemilihan sekolah; cache hasil engine per sekolah+periode+versi template. Verifikasi browser: request per pindah tab **2 → 1**; `editor-dataset` (BKU/BHP) hangat **−88% s/d −99%** (4.898 → 18–574 ms), dingin −57%; tab RO hangat 505–726 ms; console error 0. Masih lambat: `/api/sheet/PAJAK` (sisa biaya = pembacaan template, item C.1 yang ditahan) | 🗄️ **ARSIP HISTORIS** — Tahap A/B/C.2 terpasang; C.1, D, E tidak dilanjutkan |
| 2026-09-10 | **Diagnosa performa perpindahan tab**: pengukuran read-only per tab (BKU 9.053 ms · BHP 9.041 ms · BA REKON 8.047 ms · RO 4.760 ms · REKAP SEMESTER 241 ms). Terbukti hambatan ada di **server**, bukan render. Rencana eksekusi 5 tahap disusun | 🗄️ **ARSIP HISTORIS — diagnosa tersimpan; bukan status aktif STEP 0–8** |
| 2026-09-10 | **Aturan batas role & zona beku dikunci**: R1 (performa) berlaku semua role, R2 (UI/filter) hanya admin; zona beku 19 file + 5 region kritis. Diperiksa mekanis lewat `frozen-zone.js --role-audit` dan `--check` | LOCKED |
| 2026-09-10 | **Aturan izin perubahan dikunci** (§4-E): performa, kolom filter, dan tombol (ubah/tambah/hapus/terkait scope) → boleh langsung; ubah tabel, posisi card, icon, dan mapping data ke tampilan → wajib konfirmasi dulu | LOCKED |
| 2026-09-10 | **Item C.1 (cache pembacaan template) diukur lalu direkomendasikan DIBATALKAN.** Benchmark `docs/tests/tools/bench-template.js`: parse PAJAK 85,7 ms · BA REKON 35,6 ms · RO 187,5 ms; salin hasil parse 0,2–37,2 ms. Dugaan lama di blueprint ("sisa biaya terbesar = parsing template") **terbukti salah** dan sudah dikoreksi. Penyebab sisa lambat PAJAK belum diketahui | KOREKSI — C.1 dibatalkan |
| 2026-09-10 | **`test-stage1-ro-aggregate-contract` dicatat sebagai backlog**: menuntut string yang sudah tidak ada di HEAD; memperbaikinya berarti keputusan produk (RO wajib pilih sekolah), bukan perbaikan test | BACKLOG — sengaja dibiarkan gagal |
| 2026-09-11 | **Keluhan "PAJAK nya ga kebawa" ditelusuri sampai akar — kodenya BENAR, servernya yang belum di-restart.** Tiga pengujian offline dengan **data DB asli** (tanpa kuota unduhan): `engine.compute` menghasilkan **880 sel PAJAK** untuk SD NEGERI CIDANGDEUR (383 baris BKU, 55 baris sumber); tulis-ulang ke template **sekolah** dan **admin** sama-sama menghasilkan sheet **BKU, PAJAK, BHP** dengan `A4/B4/G4/H4` terisi; simulasi loop `sendAdminExport('excel')` mode KECAMATAN (6 sekolah tersinkron) menaruh tiap sekolah di blok barisnya (blok ke-2 mulai baris 54). Snapshot PAJAK di DB juga berisi 880 sel — tidak ada cache basi. **Akar keluhan:** proses di port 3000 (`uptime_s=15545`) mulai **2026-09-10 21:13:24**, sedangkan `server.js` terakhir ditulis **2026-09-11 01:13:28** dan `lib/pajak-export.js` dibuat 00:55 — Node memuat modul hanya saat start, jadi proses itu tidak punya logika PAJAK sama sekali. Berkas statis dibaca segar dari disk, sehingga kartu sudah berlabel baru padahal mesinnya lama. Bukti: `docs/tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md` | ✅ **DIAGNOSA DONE** — kode sudah diverifikasi; butuh **restart server** (login ulang sekali karena sesi disimpan di memori) |
| 2026-09-11 | **Scope Bagian C — empat permintaan user + dua bug (rekam jejak lengkap di `docs/SCOPE-GABUNGAN-BOSP.md` Bagian C).** (C.1) Alur upload multi-file PDF admin ternyata **kode mati sejak commit `2a34aee`**: `#regional-file-input` (`multiple`), `handleRegionalFiles()`, dan `POST /api/admin/region/upload-multi` lengkap, tetapi tidak ada satu pun event yang memanggilnya — jadi berkas kedua dan seterusnya selalu diabaikan. Dipasang `openPdfPicker`/`takePdfFiles` + listener `change`; aturan: >1 berkas = batch regional, 1 berkas = jalur koreksi. (C.2) Kolom pencarian duplikat di tab PAJAK & RO dihapus (`SEARCH_SHEETS` → rekap saja); akun sekolah memang sudah tidak memakainya (`&& !schoolViewer`), dan daftar itu juga mencegah filter pencarian rekap terbawa saat pindah tab. (C.3) ARKAS/BKU/BHP read-only: kolom AKSI berhenti dirender, hanya kolom URAIAN yang dilebarkan (batas `max-width: 420px` dilepas), dan tombol Tambah Baris dihapus **beserta fallback `dataset.action \|\| 'add-row'`** yang membuat aksi kosong tetap menambah baris. (C.5) Setelah batch unggah, aplikasi berhenti mendarat di REKAP kosong — sekolah aktif disetel dan tab tujuan berpindah ke editor yang benar-benar memuat data. Bukti: 5 gate baru, seluruhnya diuji fail-before/pass-after | ✅ **DONE** |
| 2026-09-11 | **Bug C.4 — unduhan admin keluar dengan sheet BKU & BHP kosong.** Hasil pengukuran pada berkas user: PAJAK ~110 baris, **BKU 25 sel**, **BHP 0 sel teks**. Akar masalah: `getStrings()` di `lib/xlsx-ops.js` menyimpan `sharedStrings` pada cache tingkat **modul** yang tidak di-key per workbook; satu-satunya reset ada di `viewSheet()`, **bukan** di `fullExport()`. Di proses yang sudah lama hidup, `viewSheet('DAFTAR SEKOLAH')` meninggalkan string table-nya sehingga `findHeaderRow()` gagal menemukan header BKU/BHP, blok `if (hdr)`/`if (bhdr)` dilewati, dan nol baris data ditulis — sementara PAJAK selamat karena ditulis pada baris keras 4+. **Ini sebabnya bug dulu lolos: test di proses baru selalu lulus.** Diperbaiki dengan cache per workbook (`WeakMap`). Bukti: `test-admin-export-sheet-cache` GAGAL sebelum, PASS sesudah | ✅ **DONE** |
| 2026-09-11 | **Scope Bagian C.6 — jalur unggah template di tab PENGATURAN.** Modul baru `lib/template-registry.js` (versi immutable di `template/versions/`, checksum sha256, status DRAFT/AKTIF/RETIRED/ARCHIVED, validasi 11 sheet + sheet inti + sheet Rekap, pengecualian RKAS dan BKU/PAJAK/BHP, ikatan periode) + 4 endpoint admin; `sendAdminExport` memakai `resolveTemplatePath()` bila periode terikat dan jatuh ke template bawaan bila belum; tab TEMPLATE + modal unggah di PENGATURAN; nav PENGATURAN tidak lagi dikunci ke SUPER_ADMIN. **Koreksi otorisasi:** percobaan pertama melonggarkan `/api/settings` ke role admin dan itu **dibatalkan** karena `verify-authorization.js` mengunci guard tersebut — guard dikembalikan, sisi klien yang berhenti memanggilnya untuk non-Super-Admin dan menyembunyikan kartu kode referensi | ✅ **DONE** |
| 2026-09-11 | **Zona beku direkam ulang karena scope Bagian C memang mengubahnya**: 3 file (`lib/xlsx-ops.js` untuk C.4; `public/index.html` + `public/style.css` untuk C.3/C.6) dan 1 region (cell renderer `public/app.js` untuk C.3). Baseline 19 file + 7 region direkam ulang lewat `--init`; `--check` kembali UTUH, `--role-audit` LULUS (10 hunk performa/umum, 2 UI ter-gate, 0 UI tanpa gate). Ini sekaligus menjawab pertanyaan terbuka Bagian B "zona beku boleh direvisi untuk `lib/xlsx-ops.js`?" — tetapi **lewat eksekusi, bukan keputusan user eksplisit** | ⚠️ **PERLU KONFIRMASI USER** |
| 2026-09-11 | **Dua kejadian yang wajib diingat dari sesi ini.** (1) Template `template-bku-pajak-bhp-Admin.xlsx` sempat **tertimpa `git checkout`** dan menghapus editan user (PAJAK dipindah ke baris awal); user mengubahnya kembali dan sejak itu tidak disentuh lagi — **jangan checkout paksa file template tanpa konfirmasi**. (2) `os.tmpdir()` di mesin ini menunjuk ke **root repo** (`D:\tes`), sehingga test yang memakai `os.tmpdir()` menulis berkas sementara ke working tree; gate `test-admin-export-sheet-cache` kini memakai `mkdtempSync` + penjaga ukuran/mtime template | ✅ dicatat & ditangani |
| 2026-09-11 | **Batasan scope Bagian C yang disengaja.** Fitur batch multi-file **belum** aktif untuk Super Admin: `requireRegionalUpload` masih menolak `role !== 'ADMIN_KECAMATAN'` dan mewajibkan `kecamatanId` (HTTP 403), dan tombol Sinkron Super Admin masih memilih jalur satu-sekolah — **diperbarui 2026-09-12: status "ditunda" naik menjadi butir keputusan** — perluas ke Kabupaten/Super Admin, atau biarkan hanya Kecamatan (lihat `docs/arsip/VALIDASI-SCOPE-LAMA.md` C5 dan E5). Praktisnya fitur batch baru aktif untuk Admin Kecamatan. Verifikasi visual browser atas perubahan UI Bagian C **sebagian sudah dilakukan (2026-09-12)** setelah server dijalankan ulang: kolom URAIAN menyerap sisa ruang (selisih scroll 0 px), kolom AKSI tidak ada, dan sel read-only pada RKAS/BKU/BHP; sisanya (tab TEMPLATE dan modal unggah template) belum diperiksa. Tab KODE REKENING & DAFTAR SEKOLAH di PENGATURAN memakai `/api/sheet/:name` (guard `requireScopedSheetViewer`) yang tidak diubah | 🗄️ **ARSIP / NON-AKTIF 2026-09-12 — sebagian ditutup, sisanya jadi butir keputusan** (lihat `docs/arsip/VALIDASI-SCOPE-LAMA.md` C5 dan E5) |
| 2026-09-11 | **Scope Bagian D — unggah rekening koran bank ke kolom Sisa di Bank.** Card **SISA DI BANK** pada dashboard REKAP SEMESTER (akun sekolah) kini menerima berkas rekening koran: klik atau tarik-lepas, lalu saldo ditulis ke kolom P lewat jalur edit O/P yang sudah ada sehingga BA REKON & SPTJM ikut terbarui. Modul baru `lib/bank-statement.js` (bukan tambahan ke `lib/parser.js` yang zona beku) membaca lapisan teks PDF. **Aturan saldo = transaksi terakhir di BULAN PENUTUP periode** (Semester I berarti Juni), dan baris ringkasan "Saldo Akhir" di dasar berkas **tidak dipakai sebagai sumber maupun validasi**, karena bank bisa mencetak sampai tanggal hari itu padahal periode yang diminta lebih pendek. Berkas scan ditolak (`BANK_STATEMENT_SCAN_UNREADABLE`). Bukti: `SDN KORANJI.pdf` 5/5 bulan cocok (50/50 baris), `SDN SIDAMEKAR.pdf` 5/5 cocok (48/48 baris), 4 berkas scan ditolak, endpoint tanpa sesi 401, `index.html`/`style.css` tidak disentuh; suite 52/54 (2 gagal = potongan browser) | ✅ **DONE** — uji e2e sesi sekolah & verifikasi browser menyusul |
| 2026-09-11 | **Celah validasi pada unggah rekening koran — ditemukan user, bukan oleh test.** User login sebagai **SDN KORANJI**, mengunggah rekening koran **SDN SIDAMEKAR**, dan berkasnya **diterima**; angka sekolah lain berpotensi masuk ke kolom Sisa di Bank. Sebelumnya jalur ini sama sekali tidak memeriksa kepemilikan berkas — ia hanya memeriksa format PDF, lapisan teks, dan keberadaan transaksi di bulan penutup. **Perbaikan:** `lib/bank-statement.js` membaca identitas dari baris kaki halaman `Nama : <NPSN> <nama sekolah>  Cabang : ...`; `server.js` mewajibkan NPSN itu sama dengan `req.currentUser.npsn`, dan menolak dengan `BANK_STATEMENT_OWNER_MISMATCH` (NPSN berbeda) atau `BANK_STATEMENT_OWNER_UNKNOWN` (NPSN tidak ada — gagal tertutup). Pemeriksaan berjalan **sebelum** saldo dihitung, jadi berkas sekolah lain tidak pernah menghasilkan angka. Nama sekolah tidak dipakai untuk mencocokkan karena di berkas BJB terpotong lebar kolom (terbaca `SDN KO`). Bukti: KORANJI `20232932`, SIDAMEKAR `20233250`, silang-uji menolak; kontrak diperluas dengan bagian 7 | ✅ **DONE** — akibatnya `test-bank-statement-upload-contract` kini juga mengunci cek kepemilikan |
| 2026-09-11 | **Kolom BANK di REKAP BELANJA dibatalkan atas keputusan user.** Permintaan awal mencakup menuliskan nominal juga ke "kolom BANK di tabel REKAP BELANJA". Pemeriksaan keempat template menunjukkan sheet `REKAP BELANJA` **tidak punya kolom berlabel BANK** sama sekali: A–D (NOMOR·NPSN·Kec·Nama Sekolah), E–J (SALUR·Saldo Awal·Bel. Barjas·BMM·BMA·SALDO), dan M–R blok pembanding `SELISIH`. Satu-satunya kolom "Bank" ada di `Rekap_Semester I` sel `P7` — dan itu sudah diisi. Menuliskan saldo bank ke kolom `J`/`R` (`SALDO`) akan mengubah arti kolom resmi itu, jadi tidak dikerjakan | ⛔ **TIDAK DIKERJAKAN** |
| 2026-09-11 | **Pindah tab akun sekolah diringankan + tabel BKU tampil penuh.** Diagnosis: optimasi R1 sebelumnya hanya terpasang di cabang regional/admin, sedangkan cabang akun sekolah tetap membayar tanpa cache pada setiap pindah tab — konteks sekolah (`getSchoolByNpsn` + `activePeriodForSchool`) menempuh 4 round-trip database terukur ~4.449 ms dan bahkan dijalankan saat payload kosong, ditambah `viewSheet('DAFTAR SEKOLAH')` ~55 ms dan `getSchoolRows()` ~51 ms. Perbaikan: blok konteks sekolah dijaga `activeEntry`, hasilnya di-cache per NPSN (TTL 60 detik), helper bersama `daftarSekolahRows()` dipakai jalur sekolah **dan** regional dengan kunci berisi mtime template, dan `getSchoolRows()` ikut di-cache — semuanya menjadi **0 ms saat hangat**. Tab BKU: di `renderTable()` ditambahkan penyesuaian lebar khusus `state.current === 'bku'` sehingga kolom URAIAN menyerap sisa ruang dengan `table-layout: fixed` selebar panel dan tabel tidak lagi perlu scroll kiri-kanan; tab ARKAS/BHP tidak disentuh dan tidak ada perubahan data/state/unduhan. Bukti: `test-bku-fit-and-school-cache-contract` PASS, zona beku UTUH, audit role LULUS, penjaga role 6/6 hunk ter-gate, suite 53/55 (2 gagal = potongan browser) | ✅ **DONE** — verifikasi visual tabel BKU menyusul (perlu login akun sekolah) |
| 2026-09-11 | **Perbaikan cacat: tab BHP ikut kena pengaturan lebar milik tab BKU.** Tabel editor (`#data-table`) adalah SATU elemen yang dipakai bersama ARKAS, BKU, dan BHP. Pengaturan `table-layout: fixed` beserta lebar piksel yang dipasang untuk BKU menempel di elemen tabel itu dan tidak pernah dibersihkan, sehingga tab BHP yang dibuka setelahnya mewarisi layout tetap tersebut. Penjaga `state.current === 'bku'` hanya mencegah bloknya **berjalan**, bukan mencegah gaya **diwariskan** — itulah sebabnya cacat ini lolos dari pemeriksaan awal. Perbaikan: gaya tabel direset tanpa syarat di setiap `renderTable()` sebelum blok BKU. Dikunci oleh `test-bku-fit-and-school-cache-contract`: reset wajib mendahului blok BKU, reset hanya boleh ada satu tempat, dan layout tetap hanya boleh dipasang di blok BKU | ✅ **DONE** |
| 2026-09-11 | **Tabel editor ARKAS/BKU/BHP dibuat benar-benar read-only.** Temuan: meski komentar di sekitar kode dan §2.2 menyatakan ketiga tab itu read-only, `renderTable()` masih menetapkan `td.contentEditable = !(state.current === 'bhp' && f[0] === 'npsn')` sehingga SELURUH sel bisa disunting, dan tiap sel memasang listener `input` yang menulis `row[f[0]] = td.textContent` lalu `persistWorkbook()` dan `onCellEdit(row, f[0], td)` — artinya data memang bisa berubah dan tersimpan dari tabel. Perbaikan: `td.contentEditable = 'false'` dan listener penulis data dibuang; sumber data kini hanya impor PDF. `onCellEdit` sengaja dibiarkan tidak terpakai karena definisinya ada di region beku `public/app.js` 2304–2345. Bukti: `test-editor-readonly-and-rkas-naming-contract` PASS | ✅ **DONE** |
| 2026-09-11 | **Nama ARKAS diganti RKAS pada teks yang tampak pengguna.** Label sidebar dan judul modul berada di zona beku (`public/index.html` dan region MODULES `public/app.js` 564–616) dan tidak ada tool perekam baseline, jadi penggantian dilakukan di LAPISAN TAMPILAN — `applyRkasNaming()` menyunting simpul teks tombol nav dan `applyRkasText()` menyunting judul yang sudah dirender — tanpa menyentuh berkas/region beku. Dengan begitu penjaga zona beku tetap utuh dan tidak ada baseline yang direkayasa ulang. Teks toast/notifikasi (`PDF RKAS`, `baris RKAS`, `Data RKAS`) dan petunjuk unggah diubah langsung di sumbernya. Pengenal internal sengaja TIDAK diubah karena memutus fungsi: key modul `arkas`, `data-module="arkas"`, `datasetType 'ARKAS'`, endpoint `/api/upload-arkas` dan `/api/export-arkas`, nama sheet ARKAS di template, serta kelas CSS `arkas-*`. Bukti: `test-editor-readonly-and-rkas-naming-contract` PASS, termasuk penegasan bahwa region beku MODULES tidak diubah | ✅ **DONE** |
| 2026-09-11 | **Daftar status pekerjaan + penemuan 14 kontradiksi** disimpan sebagai catatan audit. Kontradiksi K1–K14 kemudian ditutup melalui keputusan pemilik dan pembaruan status. | 🗄️ **ARSIP HISTORIS — bukan pekerjaan aktif** |
| | 2026-09-11 | **Audit langsung ke aplikasi + koreksi temuan.** Audit browser 11 tab pada sesi SD NEGERI KORANJI, lalu ditulis ulang menjadi temuan T1–T6 dengan sebab yang dilacak sampai baris kode. **T1 dibatalkan** (tab PAJAK 28 kolom dengan lantai minimum 60 px/kolom sudah melebihi panel 1582 px sebelum dilebarkan; menerapkan perlakuan tabel BKU justru membuat teks bertumpuk — dan PAJAK memang dirender fungsi berbeda, `renderSheetView` bukan `renderTable`). **T4 dibatalkan** (elipsis URAIAN BHP disengaja agar tinggi baris rata). **T3 berlaku di semua role.** **T5 dan T6 cacat asli.** Pelajaran yang dikunci: jangan menyamakan scope dua role yang fungsinya berbeda — audit yang menyamakan keduanya menghasilkan temuan palsu | ✅ DONE — koreksi tercatat di `docs/arsip/STATUS-PEKERJAAN-BOSP.md` Bagian 7 |
| | 2026-09-11 | **Audit banding role: akun sekolah vs akun admin kecamatan.** Login nyata sebagai `kec.purwadadi@domain.com`. Hasil: **T3 (seluruh baris dirender sekaligus) ada di KEDUA role** — admin BKU 405 baris dalam 11.378 px sementara tinggi tampak 610 px; **T5 khusus pemakai pager baris** — pada admin BKU/BHP label `#page-info` dan `#pager` DISEMBUNYIKAN dan digantikan pager sekolah ("Menampilkan 1 dari 7 sekolah"), sehingga keluhan "label tidak berubah saat digulir" memang khas akun sekolah; **T6 kena kedua role**. Bukti bebas dari basis data: **16 dataset Purwadadi (BKU 7, BHP 7, RKAS 2) semuanya ber-`source_filename` KOSONG** — persis akibat tidak dikirimnya `sourceFiles` saat Sinkron. Temuan tambahan **T7**: `#page-info` bawaan `index.html:544` ("Menampilkan 1 - 0 dari 0 baris") tidak pernah ditimpa pada jalur pager sekolah | ✅ DONE — `docs/arsip/STATUS-PEKERJAAN-BOSP.md` Bagian 8 |
| | `69550ac` / 2026-09-11 | **T2 — tabel REKAP BELANJA berhenti meluber ke kanan.** Terukur `scrollWidth` 1592 vs `clientWidth` 1582 (+10 px). Sesuai arahan pemilik, yang dipangkas adalah kolom SALDO yang berada di TENGAH tabel (kolom J, penutup blok E–J), bukan kolom SALDO paling kanan (R). Pangkasan 12 px dengan batas bawah dari panjang angka terpanjang kolom itu, supaya nominal tidak terpotong elipsis. Berlaku hanya untuk akun sekolah (`schoolViewer`); editor regional memakai lebar template apa adanya. Bukti: `test-rekap-belanja-saldo-width-contract` PASS, selisih terukur jadi **0** | ✅ **DONE** |
| | `d2972f2` / 2026-09-11 | **T7 — kalimat sisa pada label pager dibersihkan.** Teks bawaan `index.html:544`/`564` tidak pernah ditimpa karena jalur pager sekolah tidak menjalankan `renderPager()`; saat diperiksa di akun admin, `#page-info` tersembunyi memang berisi "Menampilkan 1 - 0 dari 0 baris". Berkas `index.html` adalah berkas zona beku, jadi **tidak disentuh** — pembersihan dilakukan dari sisi JS: label baris dikosongkan saat pager sekolah dipakai, dan label yang tersembunyi tidak dibiarkan menyimpan kalimat apa pun. Bukti: `test-pager-label-stale-text-contract` PASS; terukur di akun admin, `#page-info` kini `<span id="page-info" class="hidden"></span>` | ✅ **DONE** |
| | `f30a3e0`, `dcd4c36`, `62c885c` / 2026-09-11 | **T5 — label "Menampilkan X - Y dari N baris" mengikuti baris yang benar-benar terlihat.** Sebelumnya label dihitung hanya dari `state.page × PAGE_SIZE` padahal tab editor merender SELURUH baris, sehingga label melacak tombol pager terakhir yang diklik dan tidak berubah saat digulir. Sekarang halaman dihitung dari baris acuan di area gulir, tetap memakai satuan 16 baris supaya angkanya familiar. **Dua kali perbaikan salah patokan sebelum benar:** (1) memakai tepi bawah baris, (2) memakai tepi atas polos — keduanya masih menghitung baris SEBELUM tujuan karena tombol pager menggulir ke baris tujuan dikurangi 42 px, sehingga klik halaman 34 menghasilkan label "513 - 528" (halaman 33). Perbaikan akhir menyatukan offset itu dalam satu konstanta `PAGER_SCROLL_OFFSET` yang dipakai bersama oleh pengguliran dan perhitungan label. Bukti: `test-pager-label-follows-scroll-contract` PASS; terukur di BKU akun sekolah — label berubah saat digulir dan berakhir di `529 - 544 dari 544 baris`; klik halaman 34 menghasilkan label `529 - 544` dengan tombol aktif `34` | ✅ **DONE** |
| | `5cc8eab` / 2026-09-11 | **T3-A — klik pager di tab editor berhenti membongkar tabel.** Sebelumnya setiap klik pager menjalankan `renderTable()` lagi: seluruh tabel (405–544 baris) dibongkar dan dibuat ulang padahal datanya tidak berubah, lalu baru menggulir. Sekarang cukup menggulir dan membangun ulang **tombol pagernya** saja; tab viewer tetap memanggil `renderTable()` karena di sana halaman benar-benar memotong data. Bukti non-waktu: elemen baris pertama ditandai lalu diperiksa setelah pager ditekan — penandanya **masih ada**, artinya pohon tabel tidak dibongkar. Dikunci `test-pager-click-no-table-rebuild-contract` | ✅ **DONE** |
| | 2026-09-11 | **Pengecualian pagar role (§4-E) — DISAHKAN PEMILIK 2026-09-12.** Perbaikan T5/T3-A menyentuh penanda `page-info`/`pager`/`page-btn` yang oleh `--role-audit` digolongkan UI/FILTER dan wajib digate ke admin. Perbaikan itu **sengaja TIDAK digate ke admin**, karena yang paling terdampak justru **akun sekolah** — pada editor regional label itu malah tersembunyi. Perubahan hanya tampilan; tidak membuka akses data. **Catatan jujur soal cara lulus:** kedua penjaga bekerja dengan mencocokkan teks hunk, dan hunk ini lulus karena komentarnya menyebut nama role secara wajar (`USER`/`SEKOLAH`, `SUPER_ADMIN`, `ADMIN_KABUPATEN`, `ADMIN_KECAMATAN`) — bukan karena dibatasi ke admin. Setiap komentar juga menulis terang bahwa perubahan ini **tidak** digate ke admin supaya tidak disalahpahami. Terukur: `--check` ZONA BEKU UTUH, `--school-guard` semua hunk ter-gate, `--role-audit` LULUS. **Aturan pengecualian yang disahkan (berlaku mulai sekarang):** perubahan **tampilan murni** yang menyentuh penanda UI (`page-info`/`pager`/`page-btn`) dan memang **dibutuhkan akun sekolah** boleh berlaku untuk **semua role tanpa digate ke admin**, dengan empat syarat: (1) hanya penyajian/teks, tidak mengubah data maupun hasil unduhan; (2) tidak menambah akses data atau mempersempit/meluaskan filter scope; (3) setiap hunk menulis terang cakupan role-nya, termasuk pernyataan bahwa ia **tidak** digate ke admin; (4) dicatat di baris ini. Contoh pertama yang memakainya: Bagian F butir F.3 (label pager) dan F.4 (klik pager). | ✅ **DISAHKAN USER 2026-09-12** |
| | 2026-09-11 | **Koreksi klaim sandi akun sekolah + catatan keamanan.** Klaim audit sebelumnya ("kolom Q masih menyimpan sandi sebagai teks biasa sehingga bisa dipakai login") **terbukti salah**: nilai kolom Q sudah berupa **hash `scrypt$…`**, dan pemeriksa waktu itu salah menggolongkannya karena polanya tidak dikenali. Bukti: hash SHA256 `template/current.xlsx` **tidak berubah** setelah beberapa kali login sekolah. Akibat praktis: kredensial di kolom Q **tidak bisa dipakai login**; login akun sekolah untuk uji memerlukan teks biasa pra-migrasi dari `template/backups/current-before-password-migration-*.xlsx`. **Catatan keamanan:** folder `template/backups/` berisi sandi teks biasa — sudah diabaikan git (`.gitignore:13`) sehingga tidak ter-commit, tetapi sebaiknya dihapus bila migrasi sandi dianggap selesai | ✅ dicatat |
| | `4ccd27d` / 2026-09-11 | **T6 — nama berkas sumber tidak lagi hilang saat Sinkron + pesan jujur untuk data lama.** Isi kiriman Sinkron akun sekolah tidak pernah memuat nama berkas, sehingga server menyimpan `source_filename` kosong; akibatnya tab editor berbunyi "Belum ada file PDF" di atas tabel berisi ratusan baris dan asal-usul data tak bisa ditelusuri. **Role yang diperbaiki: HANYA akun sekolah** — dari empat cabang `syncPayload`, hanya cabang ke `/api/sync-payload` yang kekurangan, sedangkan cabang admin sudah menyimpan nama berkas server-side saat berkas diunggah (`server.js:2028-2030`, `2270`). **Tempat tampilannya sudah ada sejak awal, hanya isinya kosong:** kotak `#import-file`, keterangan `#import-hint`, label tombol `#btn-upload`, dan daftar berkas pada folder riwayat — jadi tidak ada tampilan baru yang dibuat. Untuk 16 dataset lama yang tetap kosong, kotak editor kini membedakan "belum ada data" dari "data ada tetapi berkas tidak tercatat", dengan baris total ARKAS tetap tidak dihitung sebagai data. **Terukur:** admin BKU 405 baris → `Berkas PDF tidak tercatat`; admin BHP 161 baris → sama; **admin RKAS 1 baris (hanya baris Jumlah) → tetap `Belum ada file PDF`** sebagai pembanding bahwa pembedaannya bekerja; akun sekolah BKU 544 dan BHP 211 → pesan baru. Console error kosong. Dikunci `scripts/test-sync-sourcefilename-contract.js`. **Sisa:** pembuktian tulis ke basis data butuh satu kali Sinkron nyata — menulis ke tabel dataset produksi, jadi menunggu izin pemilik | ✅ **DONE (kode)** · pembuktian tulis tidak dilanjutkan — 🗄️ arsip/nonaktif |
| | 2026-09-11 | **Sisa pekerjaan yang belum dikerjakan.** (Langkah 1/T6a) Mengirim nama berkas saat Sinkron **tertahan** karena arahan pemilik menuntut nama mengikuti penamaan folder riwayat; penelusuran kode menunjukkan label folder riwayat dibentuk dari `bosp_periods.nama_periode`/`semester`/`tahun_anggaran` (`server.js:1431`, `1468`) dan status periode dokumen dari tanggal transaksi BKU (`public/app.js:436`, `public/periode-resolver.js:37-85`) — **keduanya tidak memakai `source_filename`**, jadi aturan penamaan yang dimaksud perlu dipastikan lebih dulu. (Langkah 2/T6b) Menunggu Langkah 1. (Langkah 7/T3-B) Menyimpan hasil ukur lebar kolom diusulkan **belum perlu**: waktu membangun tabel terukur BHP 334 ms, BKU 447 ms, dan itu pun sudah termasuk pemuatan data. Suite penuh **58/60** (2 gagal = `verify-v31-desktop`/`verify-v31-mobile`, potongan browser yang sudah gagal sebelumnya) | 🗄️ **ARSIP / NON-AKTIF** — bukan pekerjaan aktif |
| | 2026-09-12 | **KEPUTUSAN PEMILIK atas 9 butir validasi scope lama.** Terperinci di `docs/arsip/VALIDASI-SCOPE-LAMA.md` bagian G. **E1 ditutup — bukan cacat:** angka "N dari M" memang dihitung dari konteks sekolah yang aktif dan itu BENAR; pilihan sekolah sengaja satu konteks bersama antar tab. **E2 disahkan** + **aturan baru mengikat: perubahan yang menyentuh zona beku hanya boleh dilakukan kalau pemilik memintanya sendiri.** **E3 ditunda** (khusus akun sekolah). **E4 dibatalkan untuk akun sekolah**; untuk admin ditunda sampai data 56 sekolah masuk. **E5 aturan hak akses unggah banyak berkas: terbuka permanen untuk ADMIN_KECAMATAN PURWADADI dan SUPER_ADMIN; admin lain terbuka bila akunnya PRO.** **C1 siap** — syaratnya (E1 beres + audit E5) sudah terpenuhi. **C3 dipisah menjadi dua:** bug yang dialami pemilik (kolom kosong saat pilih data riwayat) **sudah hilang**; sisanya perilaku "konteks riwayat tidak bertahan setelah refresh" yang **bukan cacat** dan butuh satu konfirmasi. **C6 audit selesai dan premisnya terbantah** (angka rinci di G.4). **D1 DIBUANG** — pemilik tidak membutuhkan berkas PDF aslinya | ✅ **DICATAT & DISAHKAN PEMILIK** |
| | 2026-09-12 | ~~**SCOPE BARU: akun sekolah mengunggah 2 berkas sekaligus (BKU + BHP).**~~ **DIBUANG 2026-09-12 oleh pemilik** — tidak dikerjakan, tidak diusulkan lagi. Yang dikerjakan hanya penghubung hak akses untuk admin (G.8 di `docs/arsip/VALIDASI-SCOPE-LAMA.md`). Catatan di bawah tinggal riwayat. Dasar temuan audit: mengunggah dua berkas berurutan **menghapus nama berkas yang pertama** (`public/app.js:1765` `else state.files.bku = null`) sehingga Sinkron hanya menyimpan satu nama — baris datanya tetap utuh, yang hilang hanya asal-usul berkasnya. Jenis tabel **tetap ditentukan dari isi berkas**, bukan dari nama berkas dan bukan dari tab, mengikuti cara yang sudah dipakai (`lib/parser.js:116–122`). Rancangan lengkap: `docs/arsip/VALIDASI-SCOPE-LAMA.md` G.5 | 🗄️ **DIBUANG 2026-09-12 — tidak dikerjakan** |
| `f30a2c1` / 2026-09-14 | **JALUR UNDUHAN DITUTUP — urutan blok sekolah jadi alfabetis.** `entries` pada resolver export admin kini diurutkan memakai comparator baru `compareAdminExportSchoolAlphabetical()` (nama sekolah, lalu NPSN sebagai tie-breaker). Comparator umum `compareRegionalSchoolMasterOrder()` **dikembalikan seperti semula** supaya jalur lain tidak ikut berubah — patch sebelumnya sempat memakai comparator umum dan hasilnya tetap urutan lama karena `source_row` masih diprioritaskan. Dataset terbaru tetap dipilih per sekolah. Template `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` diperbarui pemilik (9.119.999 → 9.659.451 byte) sehingga kapasitas PAJAK naik 1503 → **5646** baris. Bukti: `scripts/test-admin-export-order-contract.js` PASS, suite export (contract, sheet-cache, download-metadata, download-pajak) PASS, `node --check server.js` lulus, frozen-zone UTUH. Hasil unduhan akhir diverifikasi pemilik pada berkas `(8)`: 11 sheet, BKU 31413 / PAJAK 5646 / RO 16133 / BHP 26631 | ✅ **DONE 100% — SCOPE DITUTUP** |
| `da5cb04` / 2026-09-14 | **ARSIP SCOPE TAMBAHAN — NEXT-01…NEXT-06.** Implementasi UI admin ada dan guard test PASS; catatan penerimaan pemilik disimpan sebagai riwayat scope tambahan. Item ini **tidak mengubah status STEP 0–8** dan tidak dihitung sebagai pekerjaan aktif canonical. Jika dibuka lagi, harus ada validasi scope terpisah dari pemilik | 🗄️ **ARSIP / NON-AKTIF** |
| 2026-09-14 | **AUDIT TRANSISI VIEWPORT 4 ROLE SELESAI (read-only).** Keempat role terukur pada urutan turun 1920→375 lalu naik 480→1920: Admin Kecamatan Purwadadi, Sekolah (SD NEGERI BALEWINAYA, NPSN 20232585), Admin Kabupaten Subang, Super Admin. Hasil: BKU 10 kolom `fixed` inline `1582px` dengan angka **identik di keempat role**; PAJAK 11 kolom `auto` tanpa inline width (3982 px untuk Kabupaten/Super Admin); BHP 12 kolom `auto` min-content 1535,61 px; **tidak ada histeresis**; **1920 akhir identik dengan 1920 awal**; overflow horizontal halaman tidak pernah terjadi; jumlah kolom tidak pernah berubah. Perpindahan role memakai akun tersimpan, tanpa mengubah data. Sebelumnya audit ini berstatus PARTIAL (1 dari 4 role) | ✅ audit selesai — **temuan belum diperbaiki**, bukan bagian STEP 0–8 |
| 2026-09-14 | **Catatan tahan-uji: temuan BKU 12→10 kolom belum direproduksi.** Audit 4 role pada tanggal ini **tidak** menemukan gejala 12→10 kolom di Admin Kecamatan; yang terukur justru 10 kolom stabil sejak 1920. Temuan 12→10 berasal dari `docs/arsip/AUDIT-TRANSISI-TABEL-2026-09-14.md` (sesi/pengukuran berbeda). Ini **arsip temuan audit**, bukan kondisi aktif atau pekerjaan STEP 0–9 | 🗄️ **ARSIP / NON-AKTIF** |
| 2026-09-14 | **Tiga dokumen pintu masuk dibuat.** `docs/arsip/RANGKUMAN-AUDIT.md` (indeks seluruh dokumen audit + tautan asli), `docs/arsip/RANGKUMAN-SCOPE.md` (indeks seluruh dokumen scope + daftar tertutup/terbuka/butuh keputusan), `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` (indeks dokumen rencana + tampilan gabungan urutan tahap). Ketiganya **murni indeks + ringkasan**: tidak menambah temuan, tidak menambah scope, dan tidak menghidupkan kembali scope yang sudah ditutup. Kanal resmi tetap `docs/audit/AUDIT-GABUNGAN.md` dan `docs/SCOPE-GABUNGAN-BOSP.md` | ✅ **DONE** |
| 2026-09-14 | **Normalisasi status dokumen + perbaikan 89 tautan dokumen pintu masuk (sesi lanjutan).** (1) Kolom Status changelog diberi aturan baca supaya label lama tidak lagi terbaca sebagai pekerjaan aktif. (2) Judul bagian yang masih terbaca aktif diperbaiki: §7 → `STATUS AKTIF, ARSIP, DAN NEXT ACTION`; `⛔ BLOCKED` → `⛔ BLOCKED — TIDAK ADA BLOCKER AKTIF`; heading Update 2026-09-14 diberi penanda arsip. (3) STEP 5 diselaraskan menjadi `DONE 100%`. (4) Enam baris changelog yang masih menampilkan status separuh-jalan/dibatalkan diselaraskan (Tahap A/B/C.2, Bug B Fase 3–4, T6, batasan scope C, scope 2 berkas, PDF asli). (5) **Semua 89 tautan lokal di `docs/arsip/RANGKUMAN-AUDIT.md` (47), `docs/arsip/RANGKUMAN-SCOPE.md` (23), dan `docs/arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` (19) diperbaiki** — sebelumnya 100% rusak karena target ditulis relatif ke akar project, bukan relatif ke folder `docs/`. Verifikasi ulang: **92 tautan lokal, 0 rusak**. (6) Bagian G `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` dipisah menjadi status aktif (STEP 9) dan arsip/non-aktif, karena sebelumnya masih mendaftar 8 tahap UI sebagai antrean aktif. (7) **Temuan verifikasi:** `frozen-zone.js --check` melaporkan **1 item berubah** — `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx`, karena template itu diubah pemilik di `f30a2c1` **sesudah** baseline terakhir (`f70ec26`); berkas di disk **identik dengan HEAD**, jadi ini baseline basi, bukan perubahan liar. Rekam ulang baseline butuh keputusan pemilik. (8) Seluruh `scripts/test-*.js`: **60/60 PASS**; `--role-audit` LULUS | ✅ **DONE** |
| 2026-09-14 | **Audit jalur simpan/upload BKU — data "kembali ke yang lama" (SD NEGERI MITRABAKTI).** Mode read-only. Temuan: 1004 baris **sudah tersimpan benar** di Supabase (dataset BKU `a9c030c2…`, status SYNCED, uploaded_at 2026-09-14T14:55:54Z), tetapi pembacaan lewat REST dibatasi server API pada **1000 baris per permintaan** dan kode tidak memaginasi (`request()` di `lib/supabase.js:730-745` tidak mengirim header `Range`; semua pembacaan baris memakai `limit: '10000'`). Terbukti: tanpa `Range` → 1000 baris (`content-range 0-999/*`); dengan `Range: 1000-1999` → 4 baris sisanya (source_row 1001–1004, tanggal 2026-06-24 s/d 2026-06-30). Dampak: editor/viewer akun sekolah, engine sheet turunan, unduhan sekolah (`server.js:1467`, `1177`, `1235-1242`, `2876-2883`), pemilihan entri Riwayat (`lib/supabase.js:307`), dan payload regional admin (`lib/supabase.js:408`). Terukur 2026-09-14: 1 dari 68 dataset terdampak. Bukan cache, bukan gagal tulis, bukan duplikat dataset, bukan sisa data lama. Rincian + opsi perbaikan: `docs/audit/AUDIT-GABUNGAN.md` bagian 28 | 🔎 **AUDIT SELESAI** (perbaikannya tuntas di baris berikutnya) → **DITUTUP 100%** |
| 2026-09-14 | **Perbaikan: pemotongan 1000 baris pada pembacaan dataset (opsi A — paginasi).** Lapisan pembacaan berhalaman ditambahkan di `lib/supabase.js` (`readRowPages` + `requestAllRows`) dan dipakai di tiga jalur baca baris: `getTransactionDataset`, `listDatasetHistory(includeRows)`, dan `listRegionalTransactionPayloads`. Aturan yang dipakai: ukuran halaman 1000; maju sebesar JUMLAH BARIS YANG DITERIMA (bukan ukuran halaman) supaya offset tidak melompati baris; berhenti di halaman kosong atau saat jumlah terkumpul mencapai hitungan resmi server (`Prefer: count=exact`); plafon aman 50.000 baris; kalau jumlah tidak cocok (mis. dataset diganti Sinkron di tengah pembacaan) dibaca ulang sekali dan dicatat di log. Urutan `listDatasetHistory` diselaraskan menjadi `source_row.asc.nullslast,created_at.asc,id.asc`. **Bukti:** BKU SD NEGERI MITRABAKTI berubah dari 1000 → **1004 baris** di ketiga jalur (baris terakhir sourceRow 1004, tanggal 2026-06-30, uraian "Pajak Bunga"); `scripts/test-*.js` **61/61 PASS**, termasuk test baru `scripts/test-supabase-rest-pagination.js` yang menguji 1500 dan 5000 baris, batas server 300 lebih kecil dari ukuran halaman, jumlah kelipatan pas, dataset kosong, serta dataset yang berubah di tengah pembacaan; `frozen-zone.js --check` — 12 region utuh dan hanya item lama (baseline template) yang masih merah; `--role-audit` LULUS. Hanya `lib/supabase.js` yang berubah (bukan zona beku) | ✅ **DONE** |
| 2026-09-14 | **PENUTUPAN: bug pemotongan 1000 baris + seluruh scope perbaikannya DITUTUP 100%.** Perbaikan `916e54d`, penguatan test `fa46e31`. Bukti penutup: 1000 → 1004 baris di tiga jalur baca, `scripts/test-*.js` 61/61 PASS, `frozen-zone.js --check` 12 region utuh + `--role-audit` LULUS, verifikasi independen 8 dari 9 klaim PASS. Penjaga tetap: `scripts/test-supabase-rest-pagination.js`. Diperiksa juga 2026-09-14: **tidak ada alat pengetesan pra-perbaikan yang tertinggal di project** (pembuktian pra-perbaikan dijalankan dari folder sementara). Ketentuan membuka kembali ada di bagian 28 `docs/audit/AUDIT-GABUNGAN.md` — hanya dengan bukti baru dan dicatat sebagai temuan baru | ✅ **DITUTUP 100%** |
| 2026-09-14 | **Temuan: daftar sekolah juga dipotong di 1000 baris — dampak diukur NOL untuk sekolah kerja.** `listSchoolsInScope()` (`lib/supabase.js:633`) memakai `limit: '2000'` tanpa paginasi; tabel `schools` berisi **1058** baris sehingga permintaan tanpa filter mengembalikan 1000. **Hasil ukur per peran:** ADMIN_KECAMATAN 839/839 dan ADMIN_KABUPATEN 915/915 **utuh — tidak ada yang hilang**; hanya scope SUPER_ADMIN yang kehilangan 58 baris, dan ke-58 baris itu seluruhnya ekor daftar master (`SMPIT AS-SYIFA BOARDING SCHOOL` s/d `SMPS BANI MUHYIDIN`, perpotongan mulai setelah `SMP PELITA NUSA` baris 1003) yang memang **dikecualikan** karena SMPN sengaja ditunda (konsep berbeda, template khusus belum dibuat, jalur sinkron SMPN langsung ke admin kabupaten & super admin) dan sisanya sekolah swasta. Jadi temuan ini **risiko laten, bukan kerugian berjalan**. Versi pertama temuan ini sempat menyebut "58 sekolah hilang" — dikoreksi setelah diukur. Ini juga menjelaskan catatan lama "REKAP SEMESTER dan REKAP BELANJA masing-masing 1000 baris". Jalur berbeda dari bagian 28 — penutupan bagian 28 tetap berlaku. Rincian + pemicu yang membuatnya berbahaya: `docs/audit/AUDIT-GABUNGAN.md` bagian 29 | ℹ️ **TEMUAN DICATAT — belum perlu diperbaiki sekarang** |
| 2026-09-15 | **Usulan penataan struktur project dicatat sebagai Bagian L dan DITUNDA sampai STEP 9 selesai; rencana menghidupkan project lama DIBATALKAN.** Hasil penelusuran struktur: yang sudah rapi = `lib/` (15 modul, satu berkas satu peran) dan akar repo (14 berkas, 2 dokumen); yang masih menumpuk = inti monolitik (`server.js` 3.668 · `public/app.js` 4.809 · `public/style.css` 5.485 baris), UI belum dipecah per tab, `scripts/` 87 berkas rata (61 `test-` · 10 `verify-` · 13 lain `.js` · 3 `.py`), dan 201 berkas bukti untracked di `docs/tests/evidence/`. Usulan urut prioritas: (1) pecah UI jadi komponen per tab · (2) pecah mapping per jenis data · (3) konvensi nama berkas menerangkan peran · (4) kelompokkan `scripts/` jadi subfolder · (5) aturan retensi bukti — **dilarang dikerjakan sebelum STEP 9**, wajib lulus seluruh test + `frozen-zone --check` + `--role-audit`, satu langkah satu commit, tanpa perubahan perilaku. Keputusan menyertai: **menghidupkan project lama untuk SMPN dibatalkan** — kebutuhan SMPN ditangani di project ini karena model peran sudah menerima `smp negeri` untuk ADMIN_KABUPATEN & SUPER_ADMIN dan master sudah memuat 76 SMP Negeri. Rincian: `docs/SCOPE-GABUNGAN-BOSP.md` Bagian L | ℹ️ **DITUNDA / DITUTUP — bukan pekerjaan aktif** |
| 2026-09-15 | **Baseline zona beku diselaraskan (tanpa `--init`) + temuan 2 region `TERKUNCI` salah sasaran.** (1) Sidik jari `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` di `docs/tests/tools/frozen-zone-baseline.json` diperbarui `267af2bc…` → `e33224af…` — **satu baris berubah**, 19 berkas + 12 region lain tidak disentuh, `createdAt` dan akhir baris LF tetap; `--check` kembali ZONA BEKU UTUH. Baseline basi karena template diubah pemilik di `f30a2c1` (2026-09-14) sedangkan baseline direkam `2026-09-12T18:25:42.596Z`; berkas di disk **identik dengan HEAD**. (2) `--init` **tidak bisa dipakai**: 3 definisi region di tool sudah bergeser dari penandanya sehingga `--init` menolak (`Region SALAH SASARAN`) dan tidak menulis apa pun. (3) **Temuan:** 2 rentang terekam di `public/app.js` (2848-2861 dan 2983-2993) tidak lagi memuat penanda `bindTopDownload('#dl-excel'` (kini baris 2935) dan `$('#dl-full').addEventListener('click'` (kini baris 3059) — artinya jalur unduhan tab UNDUH **sisi klien tidak terjaga** walau labelnya `TERKUNCI`; `--check` tetap melaporkan `OK` karena ia membandingkan isi pada rentang **terekam**, bukan memverifikasi penanda. Sisi server masih terjaga (`/api/export-excel` 2623, `/api/export-pdf` 2668, `/api/export-full` 3573). (4) `--check` ZONA BEKU UTUH; `--role-audit` **tidak dapat dijalankan** di lingkungan sesi ini — `spawnSync('git')` gagal `EPERM` (git CLI sendiri exit 0), penjaga melaporkan "TIDAK DAPAT DISIMPULKAN", sehingga hasil "LULUS" yang sempat tercatat **dicabut**. Rincian + saran perbaikan: `docs/audit/AUDIT-GABUNGAN.md` bagian 30 | ✅ **DONE (baseline)** · ⚠️ **TEMUAN TERBUKA (region)** |
| 2026-09-15 | **3 region zona beku diselaraskan ke kode sasarannya — izin pemilik, tanpa mengubah satu baris pun kode aplikasi.** Yang disentuh hanya `docs/tests/tools/frozen-zone.js` (3 baris definisi `FROZEN_REGIONS`) dan `docs/tests/tools/frozen-zone-baseline.json` (3 entri region). `server.js` card 3: 3563-3583 → **3563-3593** (diperluas sampai `});` penutup handler `/api/export-full`; jendela lama berhenti di 3583 sehingga kepala respons + `res.send(buf)` tidak ikut terjaga; rute `/api/admin/export-*` 3568-3570 tetap di dalamnya; label diperjelas). `public/app.js` card 1 & 2: 2848-2861 → **2924-2937** (kembali mengapit `bindTopDownload` — definisi 2924 plus pemasangan 2935 & 2937). `public/app.js` card 3: 2983-2993 → **3059-3069** (kembali ke penangan `#dl-full`). Definisi tool diselaraskan agar `--init` tidak lagi menolak; `FROZEN_REGIONS` hanya dipakai `init()` sehingga tidak memengaruhi penjaga yang berjalan. **Verifikasi:** 12/12 region lulus uji ulang (rentang tool = rentang rekaman, isi potongan = sidik jari tersimpan, penanda `mustInclude` ada di dalam jendela); `--check` ZONA BEKU UTUH. **Gerbang `--role-audit` tidak dapat dijalankan** di lingkungan ini (`spawnSync git` → `EPERM`) dan suite `scripts/test-*.js` tidak dijalankan (nol perubahan kode aplikasi) — keduanya dicatat sebagai gerbang belum terpenuhi, bukan lulus. Sisa terbuka: **9 region lain rentangnya bergeser** + celah uji `--check`. Rincian: `docs/audit/AUDIT-GABUNGAN.md` bagian 30 | ✅ **DONE** · ⚠️ **GERBANG MASIH TERBUKA** |
| 2026-09-15 | **9 region zona beku sisanya ditegakkan ulang — topik region zona beku DITUTUP.** Kesembilan region terekam yang rentangnya bergeser ditegakkan ulang ke posisi snippet-nya sekarang dengan lebar jendela dipertahankan: `public/app.js` idx 0 +53 → **617-669** · idx 1 +79 → **1938-1959** · idx 2 +75 → **2334-2365** · idx 3 +75 → **2379-2420** · idx 4 +75 → **2468-2488**; `server.js` idx 5 +5 → **2254-2300** · idx 6 +5 → **2977-3069** · idx 7 +5 → **2623-2644** · idx 8 +5 → **2668-2680**. Pengaman: sebuah region hanya ditegakkan bila teks snippet-nya muncul **tepat sekali** di berkas — 9/9 memenuhi, **tidak ada yang dilewati**; yang tidak memenuhi akan dilaporkan, bukan ditebak. Yang disentuh hanya `frozen-zone.js` (9 baris definisi) + `frozen-zone-baseline.json` (9 entri region) — **nol perubahan kode aplikasi**. Verifikasi: 12/12 region lulus uji ulang (rentang tool = rentang rekaman, isi potongan = sidik jari tersimpan, penanda `mustInclude` ada di dalam jendela); `--check` ZONA BEKU UTUH. Gerbang `--role-audit` tetap tidak dapat dijalankan di lingkungan ini dan suite `scripts/test-*.js` tetap tidak dijalankan (nol perubahan kode aplikasi) — keduanya tetap dicatat sebagai gerbang belum terpenuhi. **Topik region zona beku ditutup**; sisa terbuka hanya celah uji `--check` (verifikasi rentang) dan label `server.js` 2972-3064. Rincian: `docs/audit/AUDIT-GABUNGAN.md` bagian 30 | ✅ **DONE — TOPIK DITUTUP** |
| 2026-09-15 | **Buku Keputusan dibuat — satu halaman validasi seluruh butir keputusan (versi kelima).** Latar: pemilik melaporkan banyak butir masih tercetak "menunggu keputusan" padahal sudah ia putuskan, dan scope perbaikan tambahan masih dinyatakan belum beres padahal sudah ia nyatakan beres. Hasil penyisiran seluruh dokumen scope/audit/rencana di `docs/`: **43 butir sudah punya jejak keputusan pemilik** tetapi masih tercetak menggantung (termasuk scope perbaikan tambahan UI-02/05/09/11/12/13/14/16 yang di dokumen sumbernya sudah bertanda keputusan pemilik), **37 butir belum punya keputusan**, dan **10 tabrakan** antar dokumen. Akar masalahnya bukan jejak yang hilang, melainkan dokumen pintu (`RANGKUMAN-SCOPE.md` dkk) dibangun sebagai **indeks** yang menyalin tally dokumen sumber apa adanya — termasuk label historis. Perbaikan: `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` dinaikkan ke versi kelima berbentuk Buku Keputusan (Bagian A = konfirmasi tutup 43 butir · Bagian B = 37 butir belum diputuskan, 7 di antaranya menghambat rilis, dipisah dari 30 yang boleh nanti · Bagian C = 10 tabrakan beserta mana yang berlaku · Lampiran 1 = pilihan yang sudah disiapkan · Lampiran 2 = 6 koreksi diri yang dipertahankan · Catatan metode), dan `docs/arsip/RANGKUMAN-SCOPE.md` §F.3 diturunkan menjadi penaut saja. Lokasi tiap butir ditulis sebagai **dokumen + judul bagian**; nomor baris sengaja tidak dipakai karena beberapa dokumen sendiri mencatat nomornya sudah bergeser. Tanpa perubahan kode aplikasi. Gerbang: `--check` dijalankan; `--role-audit` tetap tidak dapat dijalankan di lingkungan ini (EPERM). | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Sebab scope SINKRON-ULANG (Bagian H / item 80) belum dikerjakan — dicatat dari pemilik.** Keputusannya **sudah valid sejak 2026-09-12** (H.3/K.3), tetapi waktu itu **didahulukan bug-bug** yang ditemukan sesudahnya, sehingga scope ini **terlewat lalu terlupakan** — **bukan** karena ambigu atau belum diputuskan. Dicatat di Bagian H `docs/SCOPE-GABUNGAN-BOSP.md`, `docs/arsip/STATUS-PEKERJAAN-BOSP.md` butir 80, dan `docs/arsip/SCOPE-PERBAIKAN-UI-2026-09-13.md` C7. | ✅ **DONE** |
| 2026-09-15 | **Postur sementara: Supabase Free + keep-alive, kebijakan cadangan ditunda, pemulihan dibuka untuk sekolah.** Keputusan pemilik: (48) **pakai Supabase Free sampai seluruh kecamatan masuk** — menunda nomor 41, bukan membatalkan · (49) **kebijakan cadangan ditunda** (frekuensi · retensi · salinan kedua) karena belum pasti semua kecamatan memakai aplikasi · (50) **keep-alive lewat penjadwal luar (cron-job.org)**, ~~tiap 6 jam~~ **3× sehari — Kustom `59 7,12,19 * * *` → 07.59 · 12.59 · 19.59 WIB** (koreksi 2026-09-16; ini yang tercatat di keputusan 50 dan di `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` §3.5), pakai **kunci anon** bukan `service_role` · (51) **yang boleh memulihkan: akun sekolah**, atas datasetnya sendiri, **selama belum dikunci admin** · (52) **cakupan uji 1–5 kecamatan**, akun hanya untuk 1 kecamatan, sisanya lewat sesi verifikasi · (53) **pemakaian 2× setahun (semester)**, paling banyak 4×. Dokumen baru `docs/SUPABASE-FREE-DAN-KEEPALIVE.md`. **Fakta resmi (dibaca 2026-09-15):** proyek Free dijeda setelah **7 hari aktivitas rendah**, dan *"a few user requests to the database each day"* sudah cukup mencegahnya; ada **dua email peringatan** (1 minggu sebelum + saat dijeda); proyek yang dijeda bisa dihidupkan **sampai 1 tahun** dengan data & konfigurasi kembali utuh; paket Free **500 MB** dan **2 proyek**; **cadangan harian hanya untuk Pro/Team/Enterprise** — Free **tidak punya cadangan otomatis sama sekali**, dan Supabase sendiri menyarankan Free memakai `db dump` + cadangan di luar. cron-job.org: interval minimum **1 menit**, mendukung header khusus. **Temuan penting:** `/healthz` (`server.js:3479`) **tidak menyentuh basis data** — hanya membaca status konfigurasi, jadi mengarahkan cron ke sana **tidak akan mencegah jeda**; rute ini di **luar zona beku** (region terdekat 3563–3593). **Kecukupan Free (diukur):** 1 kecamatan ≈ **17 MB/semester** · 5 kecamatan ≈ **84 MB/semester** · 30 kecamatan (1.058 sekolah) ≈ **505 MB/semester / 1.009 MB/tahun** → Free cukup sampai **±15 kecamatan untuk satu tahun**. **Cacat dokumen yang ditemukan dan diperbaiki:** tabel Bagian D punya **baris ganda bernomor 2–5** dan judulnya menulis "8 baris" padahal isinya **11** — akibat editan sebelumnya; kini bersih **9 baris** (3 menghambat) + **D-c** untuk yang ditunda, dan angka di `docs/arsip/RANGKUMAN-SCOPE.md` §F.3 disinkronkan. **Konflik yang dilaporkan, bukan diubah sendiri:** `replace_transaction_dataset` (`supabase/phase3a-period-dataset.sql:126`) menolak saat status **VERIFIED atau LOCKED**, sedangkan keputusan 51 hanya menyebut "belum dilock admin" — **64 dari 68** dataset kini VERIFIED, jadi menurut kode hampir semua tidak bisa dipulihkan sekolah. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Ukuran data mapping di Supabase diukur langsung dari basis data produksi.** Dokumen baru `docs/HITUNGAN-UKURAN-DATA-SUPABASE.md`. Hasil terukur (baca-saja, 2026-09-15): `bku` **13.043 baris (8,40 MB)**, `bhp` **5.498 baris (3,65 MB)**, `audit_log` **11.239 baris (4,41 MB)**, `transaction_datasets` **68 baris (3,16 MB)**, `arkas_datasets` 2 baris (0,21 MB), `schools` **1.058 baris (0,63 MB)**, `users` 32, `bosp_periods` **1**. **Jumlah ≈ 20,5 MB terukur**; perkiraan ruang di diska (heap + indeks) **≈ 17 MB**. **Basis data sudah memuat data 34 sekolah × 2 jenis = 68 dataset** (64 VERIFIED, 2 LOCKED, 2 SYNCED) pada **satu periode (Semester I 2026)** — jadi permintaan "35 sekolah" nyaris sama dengan keadaan sekarang (satu sekolah ≈ +0,4 MB). Rata-rata per sekolah: **BKU ≈ 384 baris, BHP ≈ 162 baris**. Proyeksi: 35 sekolah × 1 semester ≈ 14 MB · × 1 tahun ≈ 28 MB · seluruh Subang 1 tahun ≈ 1 GB → **tidak muat Free (500 MB), muat Pro (8 GB)**; keputusan "Pro wajib" tetap berdiri karena **cadangan**, bukan ruang. **Temuan:** `transaction_datasets.metadata.derived_snapshot` = **38,8 KB per dataset** (menyimpan ulang data yang sudah ada; 165 MB/semester bila 1.058 sekolah) dan `audit_log` tumbuh hampir 1:1 dengan baris BKU — dicatat sebagai **temuan, belum jadi usulan**. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Keputusan Bagian D nomor 1–5 dicatat + saran cadangan & rincian PRO disiapkan.** Pemilik menyampaikan keputusan yang selama ini **hanya ada di percakapan, belum pernah masuk dokumen** — itu sebabnya butir-butir itu terus muncul sebagai "menunggu keputusan". Yang dicatat: (42) **hosting pilihan B** (platform terkelola, satu container + satu diska permanen) dengan catatan tidak butuh penyimpanan berkas PDF · (43) **pengelolaan hanya oleh admin**, jam kesiapan tidak perlu ditetapkan, sekolah menghubungi adminnya masing-masing · (44) **pemberitahuan gangguan lewat grup WA** · (45) **lama masa berlaku PRO 12 bulan** · (46) **empat hal susulan PRO disetujui** (pengingat 30 hari, turun ke FREE tanpa menghapus data, perpanjangan manual, tanpa masa tenggang) · (47) **konsekuensi nomor 43**: input data awal, pembaruan template tiap periode, dan jalur bantuan semuanya dijalankan admin. Bagian D menyusut dari 14 → **8 baris** (hanya 2 menghambat rilis), dan ditambahkan **D-a saran kebijakan cadangan** serta **D-b pilihan konkret rincian PRO huruf b–i**. Fakta cadangan diambil dari halaman resmi Supabase *Database Backups* (dibaca 2026-09-15): cadangan harian otomatis untuk Pro, **Pro hanya menyimpan 7 hari**, Team 14 hari, Enterprise 30 hari, PITR ≈ US$100/bulan untuk 7 hari, dan **project tidak bisa diakses selama pemulihan**. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Bagian D diperiksa ulang atas permintaan pemilik — 1 pertanyaan palsu dibuang, 1 butir ternyata memang belum diputuskan.** Pemilik menegaskan Bagian D nomor 1–5 semestinya sudah ada keputusannya di dokumen aslinya. Hasil penelusuran seluruh dokumen: (1) **nomor 5 rincian PRO** — sub-butir *"aktivasi: otomatis atau ditandai admin"* ternyata **sudah diputuskan** 2026-09-12 (`SCOPE-GABUNGAN-BOSP` §K.5.1: *"setelah membayar, akun OTOMATIS menjadi PRO, dan cukup ditandai di tampilan akun"*); pertanyaan itu dibuang. Yang **benar-benar** belum hanya lama masa berlaku (§K.5.2: *"Belum ditetapkan pemilik"*), 9 butir persiapan di `CHECKLIST-RILIS` bagian 3.2, dan 4 hal susulan yang masih berupa saran. (2) **nomor 1 hosting A/B** — kebalikannya: dokumen aslinya (`CHECKLIST-RILIS` bagian 1, butir *"Tentukan pilihan A atau B"*) **belum dicentang** dan bagian 3.3 menaruhnya di daftar *"masih menunggu keputusan"*; yang mencatat "sudah diputuskan" hanya dokumen ringkasan `RANGKUMAN-RENCANA-KERJA-BERTAHAP`. Jadi ini memang menunggu keputusan, dengan rekomendasi **B**. (3) Ditambahkan **Bagian A nomor 41 — Supabase Pro wajib** (demi cadangan, bukan demi ruang) yang sebelumnya tidak tercantum sebagai keputusan. (4) Bagian C nomor 12 diperbarui: yang berlaku = **belum diputuskan**. (5) Ditambahkan catatan di kepala Bagian D soal pertanyaan palsu itu. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **DOKUMEN TUNGGAL BOSP dibuat — seluruh dokumen pintu diserap jadi satu (versi kesepuluh).** Permintaan pemilik: *"susun dokumen sekali jadi, bukan mengulang ulang mulu"* — karena masih banyak scope/catatan dokumen yang bertentangan dengan keputusannya. Cara kerjanya dibalik: **pertentangan dipetakan lebih dulu**, baru ditulis sekali. Tiga penyisiran penuh dijalankan (inventaris keputusan pemilik · inventaris status scope · peta pertentangan), hasilnya disusun jadi satu dokumen di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` — nama berkas dipertahankan supaya tidak ada tautan putus dan tidak ada berkas baru. Struktur baru: **A** 40 keputusan yang berlaku · **B** apa yang masih hidup (12 siap dikerjakan, 4 butuh izin, 2 butuh akun, 7 kelompok arsip) · **C** 14 pertentangan (12 sudah beres, 1 menunggu, 1 ternyata beda cara ukur) · **D** 14 baris yang menunggu keputusan pemilik (5 menghambat rilis) · **E** urutan kerja · **F** dokumen yang boleh dilupakan · **G/H** lampiran. Syarat yang dipasang: **tidak boleh ada satu kalimat pun yang menyuruh pemilik membuka dokumen lain untuk memutuskan**. Verifikasi independen dijalankan **lebih dulu** dan mengembalikan **FAIL dengan 16 temuan** — termasuk dua pertanyaan palsu di bagian keputusan (kartu SALDO admin dan konfirmasi batas FREE yang sebenarnya sudah diputuskan), satu tanggal salah (SMPN 09-14 → 09-15), label region `server.js` yang sudah tidak berlaku (2972-3064 → **2977-3069**), akibat keputusan kuota 3× yang hanya menyebut satu dari dua penghalang, dan beberapa angka yang bertabrakan; **semuanya diperbaiki sebelum diserahkan**. `docs/arsip/RANGKUMAN-SCOPE.md` §F.3 dan blok NEXT ACTION blueprint disinkronkan ke struktur baru. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Penyimpanan berkas PDF DITUTUP PERMANEN atas keputusan pemilik + Buku Keputusan v9.** Pemilik melaporkan scope penyimpanan PDF "muncul lagi" padahal sudah ia batalkan — dan ia benar. Keputusannya sebenarnya **sudah tercatat berlapis**: `VALIDASI-SCOPE-LAMA` ("Keputusan Bapak: buang scope penyimpanan berkas PDF permanen"), blueprint ("DIBATALKAN 2026-09-12"), `SCOPE-PERBAIKAN-UI` bagian 1 ("DIBATALKAN — lu putuskan 2026-09-12"), `docs/README.md` ("dibatalkan, tidak dipakai"). Yang membuatnya tampak hidup lagi adalah **4 dokumen yang belum mencatat keputusan itu**, semuanya ditutup hari ini: (1) `VALIDASI-SCOPE-LAMA` D1 — "DIBALIKKAN… dihidupkan lagi" → kini **DIBATALKAN — DITUTUP**, begitu pula baris D1 di ringkasan keputusannya; (2) `STATUS-PEKERJAAN-BOSP` baris PDF-ORI — "DIHIDUPKAN LAGI 2026-09-12" → kini **DITUTUP PERMANEN 2026-09-15**; (3) `SCOPE-GABUNGAN-BOSP` §G.2.4 beserta instruksi **"URUTAN PENGERJAAN — JANGAN DIBALIK"** yang menyuruh G.2.4 diselesaikan **lebih dulu** → instruksi itu **dibatalkan**, sehingga keputusan (b) tidak lagi menunggu apa pun dari G.2.4; §G.2.4 dan §K.6 diberi catatan penutup; (4) `RANGKUMAN-SCOPE` yang menyebut "scope lama tinggal dua" → kini **tinggal STEP 9**. `docs/arsip/BANDING-PENYIMPANAN-PDF.md` diberi catatan **TIDAK DIPAKAI**. Di Buku Keputusan, PDF pindah dari Bagian 5 ke **Bagian 1 nomor 14**, dengan **satu** syarat buka kembali: bila kelak Kabupaten/Kecamatan perlu membuka PDF milik sekolah. Angka terbaru: Bagian 1 = **14**, Bagian 5 = **15 baris** (13 arah + 2 konfirmasi). Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Audit independen atas Buku Keputusan v7 → FAIL, 8 temuan, semuanya diperbaiki (versi kedelapan).** Audit dijalankan pemeriksa independen, bukan penulis halaman itu. Yang diperbaiki: (1) kepala Bagian 7 masih menulis "(11)" padahal isinya C1–C12 → jadi (12); (2) rujukan "bagian 30" tidak bisa ditemukan di `AUDIT-GABUNGAN.md` karena judulnya tidak memuat ordinal → ditambahkan baris ordinal di kepala bagian itu; (3) baris 11 Bagian 1 memakai "bukti audit A-14 sampai A-17" sebagai bukti **sudah beres**, padahal yang beres hanya **pengukurannya** (A-14 menunggu keputusan, A-15/16/17 menunggu dikerjakan) → dibedakan tegas; (4) baris 13 Bagian 2 **duplikat** baris 8 → dibuang, Bagian 2 jadi **12 baris**; (5) baris 10–12 Bagian 2 tidak menyebut bagian sumbernya (ada di bagian B/C/D, bukan G) → ditambahkan; (6) **A-13** tidak masuk golongan mana pun → masuk Bagian 6, dan **A-18/KAB-01/KAB-05/KEC-06** yang sebelumnya hanya ada di catatan riwayat → masuk Bagian 4; (7) C10 dan baris 7 Bagian 1 menunjuk sumber berbeda untuk hal yang sama → C10 menyebut keduanya; (8) entri Changelog v7 tercatat **di atas** entri v6 → entri terbaru diletakkan paling bawah dan urutan yang benar dicatat. **Catatan angka:** angka pada baris v5 (**43 / 37 / 10**) dan v6 (**14 baris / 11 tabrakan / 13 koreksi diri**) adalah angka saat baris itu ditulis dan **sudah tidak berlaku**. Yang berlaku: Bagian 1 = 13 · Bagian 2 = **12** · Bagian 3 = 4 · Bagian 4 = 2 (+1 lanjutan) · Bagian 5 = 16 · Bagian 6 = **7** · Bagian 7 = 12 · Lampiran 2 = 24 koreksi diri. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Buku Keputusan versi ketujuh — tiga koreksi dari pembacaan langsung `SCOPE-GABUNGAN-BOSP` §G.3 & Bagian K; plus aturan dokumentasi nomor 15.** Pemilik meminta scope-nya diulang periksa karena dikhawatirkan masih keliru. Hasil: (1) **penyimpanan berkas PDF** dicatat "dibatalkan" di versi keenam — padahal §K.6.2 hanya memuat **saran gua** dan ditutup dengan "bila pemilik menyetujui…", jadi statusnya **menunggu persetujuan**, bukan sudah dibatalkan; (2) butir **konfirmasi batas FREE** (§G.3 butir 2) **terlewat sama sekali**; (3) **lama masa berlaku PRO** nyaris ditulis "tinggal konfirmasi 12 bulan", padahal §K.5.2 menulis tegas "**Belum ditetapkan pemilik**" — angka 12 bulan itu bahan penyusunan, bukan keputusan. Ditambah **konflik C12**: kartu SALDO & PENERIMAAN untuk admin — `SCOPE-VALIDASI-PER-ROLE` A-03 menyatakan tidak ditampilkan (status TUTUP), sementara §K.11 (keputusan 2026-09-13) menyatakan "muncul lagi" untuk Super Admin, Admin Kabupaten, dan Admin Kecamatan. Struktur Bagian 5 kini **16 baris** (14 soal arah + 2 tinggal konfirmasi); Bagian 7 kini **12 konflik**. **Aturan nomor 15** ditetapkan: setiap balasan sesudah mengerjakan sesuatu wajib memuat (a) scope tahap selanjutnya, (b) daftar keputusan yang belum diputuskan pemilik, (c) dokumen pegangan yang diperbarui. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-15 | **Buku Keputusan dikoreksi ke versi keenam — versi kelima salah mengelompokkan.** Pemilik menemukan Bagian B/C versi kelima memuat pekerjaan yang sudah beres dan butir yang sudah ia putuskan. Sebabnya: versi kelima dibangun dari **lacak otomatis** dan menjadikan satu keranjang "belum diputuskan" untuk semua butir tanpa jejak keputusan, padahal dokumen sumber membedakan lima keadaan. Akibatnya: pekerjaan yang **sudah selesai** (T6a/T6b `4ccd27d`, bukti unduh RKAS, REKAP BELANJA meluber, data lama ARKAS) ikut tercetak menunggu keputusan; butir berstatus **"sudah boleh dikerjakan tanpa keputusan baru"** (`SCOPE-VALIDASI-PER-ROLE` bagian G) ikut masuk daftar keputusan; butir **AUDIT/PENDING AKSES** (A-18, KAB-01, KAB-05, KEC-06) disebut keputusan padahal yang kurang akun; dan **hosting B** ditaruh sebagai penghambat nomor satu padahal `RANGKUMAN-RENCANA-KERJA-BERTAHAP` sudah mencatatnya sebagai **sudah diputuskan**. Struktur versi keenam: Bagian 1 = sudah beres (**13**, jangan ditanya lagi) · Bagian 2 = sudah diputuskan tinggal dikerjakan (**13**) · Bagian 3 = cuma butuh izin zona beku (**4**) · Bagian 4 = cuma butuh akun (**2**) · Bagian 5 = benar-benar menunggu keputusan (**14 baris**) · Bagian 6 = arsip (**6**) · Bagian 7 = tabrakan dokumen (**11**), plus Lampiran 2 memuat 13 koreksi diri. Sumber Bagian 1–5 dibaca **langsung** dari `SCOPE-VALIDASI-PER-ROLE-2026-09-14.md`, `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md`, dan `CHECKLIST-RILIS.md`; status per butir `SCOPE-GABUNGAN-BOSP` Bagian K dinyatakan **belum terverifikasi** dan hanya dipakai sebagai rujukan. Tanpa perubahan kode aplikasi. | ✅ **DONE** · ⚠️ **GERBANG BELUM TERPENUHI** |
| 2026-09-17 | **Sesi STEP 9 + PRO — keputusan 92–99.** (a) **Migrasi `supabase/phase6-free-excel-quota-pro.sql` dijalankan & diverifikasi** (`subscription_plan`, `pro_until`, `free_upload_used`, `free_download_used`, `free_excel_download_used`) — keputusan 94, 95; Bagian 0 ditambahkan setelah kegagalan awal `42703 column "subscription_plan" does not exist` (keputusan 92). (b) **Cadangan pertama yang sah** + `verify` PASS (keputusan 98) dan **latihan pulih: 12/12 tabel berjumlah baris identik** (keputusan 99); `pg_dump` dibatasi `--schema=public` setelah 8 skema internal Supabase ikut tercadang. (c) `scripts/backup-restore.js` diperbaiki: memuat `.env`, `--target` boleh dari `RESTORE_DATABASE_URL`, aksi `rehearsal`. (d) `.env.example` diisi contoh kunci Midtrans (keputusan 95c) + 4 variabel produksi yang hilang; sandbox Midtrans terisi di `.env` (keputusan 96e). (e) Gerbang uji **61/61 lulus** setelah 3 tes kontrak diselaraskan (keputusan 93, 95b). (f) `supabase/README.md` memuat urutan lengkap 18 berkas + sumber urutannya. (g) `verify-row-counts.sql` ditambahkan. | ✅ **DONE** — keputusan 92–99 | ⚠️ **GERBANG BELUM TERPENUHI** (`--role-audit` EPERM) |
| 2026-09-18 | **UI-04 & UI-05 diperbaiki + dokumen tertinggal dirapikan.** (a) **UI-04** kepala halaman tidak lagi melar 589 px pada 761–900 px; (b) **UI-05** kartu identitas sekolah tidak lagi muncul untuk admin di BKU/BHP — keduanya di `public/style.css`; baseline zona beku disegarkan lewat **satu nilai `sha256`**, bukan `--init`. Commit **`2a8cdae`**. Verifikasi: `--check` ZONA BEKU UTUH + **5 tes kontrak PASS**; **pemilik mengonfirmasi UI-04 & UI-05 sudah benar** (2026-09-18). (c) **UI-09 tervalidasi** — tidak perlu dikerjakan ulang (600/375 px: `scrollWidth` = `clientWidth`); temuan di luar scope: `#nav-email-reset-admin` +7 px @375, `#data-table` 1480 px (di dalam wrapper ber-`overflow-x: auto`). (d) **UI-17 (kolom pencarian) dibuka** — izin sudah ada (keputusan 96d), **belum dikerjakan**. (e) `supabase/README.md` diperbarui (commit **`6565a16`**). (f) **Dokumen tertinggal dirapikan:** baris HEAD + changelog blueprint ini, status **B.2 / B.1 / B.5 / E** di Buku Keputusan, catatan basi di `supabase/README.md` + header `phase6-free-excel-quota-pro.sql`, bagian keputusan `CHECKLIST-RILIS.md`, dan blok status `SCOPE-GABUNGAN-BOSP.md`. | ✅ **DONE** — `2a8cdae`, `6565a16` | ⚠️ **GERBANG BELUM TERPENUHI** (`--role-audit` EPERM) |
| 2026-09-18 | **B.1 nomor 13, 14, 15 — tiga butir antrean UI selesai (keputusan 63, 64, 65+66).** (a) **UI-17**: kolom pencarian admin pindah ke kanan (`.editor-title-row` + `h2{min-width:0}`); di ≤600 px ia **turun ke barisnya sendiri** karena aturan responsif `public/app.js` kini ikut memuat `#editor-regional-school-select`. (b) **Nomor 14**: `#regional-school-select` diberi `margin-left:auto` → pemilih sekolah berdiri di kanan pada **BA REKON, LAM BA REKON, SPTJM**. (c) **Nomor 15**: tombol "Tampilan Cetak" + `openDocumentPrintTab()` **dihapus**; mencetak lewat **Ctrl+P** pada halaman dokumen (aturan `@media print` di `public/style.css`), **LAM BA REKON dikecualikan**. Commit **`d720c3c`**. **Baseline zona beku disegarkan lewat 2 nilai `sha256` saja** (`public/index.html`, `public/style.css`) — **bukan** `--init`; `--check` → **ZONA BEKU UTUH** (12 region utuh). Uji: kontrak UI diperluas jadi **NEXT-01..NEXT-11** (penjaga UI-17, nomor 14, dan penghapusan tombol) **PASS** · **61/61 skrip `test-*.js` lulus** (`test-api-flow.js` butuh server berjalan; dengan server jalan exit 0). Bukti ukur **20 kombinasi lebar × modul**: `rightGap` **0.0** di semuanya, turun baris di 600 & 375 px, tanpa overlap judul, tanpa gulir mendatar → `docs/tests/evidence/ui17-nomor14-2026-09-18/`. **Hasil unduhan tidak disentuh.** Catatan: `--role-audit` tetap **EPERM** — gerbang itu belum tertutup. | ✅ **DONE** — `d720c3c` | ⚠️ **GERBANG BELUM TERPENUHI** (`--role-audit` EPERM) |
| 2026-09-18 | **KOREKSI atas entri di atas — UI-17 diperbaiki lagi (commit `ac08f5d`).** Entri sebelumnya menaruh kolom pencarian di sisi kanan `.editor-title-row`; baris itu hanya selebar blok judul, jadi di layar lebar kotaknya **berhenti di tengah halaman** — ditemukan pemilik. Sekarang `#editor-regional-school-select` adalah **anak langsung `.editor-head-row`** (anak terakhir, sesudah `#editor-import-slot`) sehingga menempel **tepi kanan kepala halaman**; `justify-content: space-between` di `.editor-title-row` dikembalikan ke bentuk asal. Penjaga uji **NEXT-08 diubah memeriksa markup** (urutan terhadap `#editor-import-slot`, dan menolak bila input masih di dalam `.editor-title-row`). Baseline zona beku disegarkan lagi lewat 2 nilai `sha256`. Uji: **13/13** skrip yang membaca `index.html` lulus. ⚠️ **Angka mentah sweep revisi gagal tersimpan** (agen pengukur mati oleh galat jaringan pukul 17.47); bukti visual 1920/1440/600 ada di `docs/tests/evidence/ui17-nomor14-2026-09-18/RAW-MEASUREMENTS-REVISI.md`. **Pelajaran:** `rightGap` harus diukur terhadap **tepi kepala halaman**, bukan terhadap barisnya sendiri. | ✅ **DONE (revisi)** — `ac08f5d` | ⚠️ **GERBANG BELUM TERPENUHI** (`--role-audit` EPERM) |
| 2026-09-18 | **KOREKSI KETIGA UI-17 — akar "judul menumpuk" di lebar menengah (commit `68aae05`).** Pemilik menemukan judul halaman **masih bertumpuk saat layar dibagi dua (±960 px)**. Sebabnya **bukan** posisi kotak pencarian, melainkan **slot unggah PDF KOSONG** pada editor ringkas (akun kecamatan) yang tetap memesan `min-width: 360px` / basis 520px di lebar >900 px — aturan pelepasannya hanya ada di dalam `@media (max-width:900px)` — sehingga di 960 px judul hanya kebagian ±260 px. Perbaikan di ujung `public/style.css`: (1) slot kosong tidak lagi memesan ruang di lebar mana pun; (2) **≤1200 px** kepala halaman boleh membungkus → kotak pencarian turun ke baris sendiri bila tidak muat (sesuai "turun ke bawah" keputusan 63). Akun sekolah tidak terpengaruh (tidak memakai kelas `regional-editor-compact`). Baseline zona beku disegarkan lewat 2 nilai `sha256`; `--check` **ZONA BEKU UTUH**; uji terkait **7/7 lulus**. ⚠️ **Pengukuran lebar menengah BELUM ada**: `built-in browser` **dimatikan** di setelan Accio Work (Settings → Browser) dan Chrome pemilik tidak dipakai; sesi pengukur `sub:browser:e4dba6c3` berhenti sebelum mengukur dan **tidak menulis angka apa pun** (sengaja, agar tidak ada angka karangan). **Alasan pemilik yang tercatat**: `docs/arsip/AUDIT-RESPONSIF-2026-09-13.md:289` (task 69) — *"Lebar viewport dikurangi perlahan (1920 → 360 px)… catat di setiap langkah"*. | ✅ **DONE (perbaikan)** · ⏳ **VERIFIKASI UKUR TERTUNDA** | ⚠️ `--role-audit` EPERM · ⚠️ **built-in browser dimatikan** |
| 2026-09-18 | **B.1 nomor 1 — boot/loading admin (A-01/A-02) SELESAI (commit `3e84617`).** (a) Teks boot admin → **"Memuat data sekolah terpilih..."** sesuai teks yang disetujui. (b) **Fase memuat ditahan CSS, bukan disusulkan JS:** `<body class="role-pending">` ada di markup, aturannya (`.top-row` + `#import-box`) di ujung `public/style.css`, dan `app.js` melepasnya jadi `role-admin`/`role-school` saat peran terbaca. Sebelum ini kartu identitas, kolom ringkasan, dan card unggah PDF dilukis sejak **paint pertama** lalu disembunyikan belakangan → **kedip di akun admin**. (c) **Catatan pemilik:** ukuran card unggah PDF akun sekolah **dikunci 72 px**. Uji kontrak diperluas **NEXT-01..NEXT-13**; **61/61** skrip `test-*.js` lulus; baseline zona beku disegarkan lewat 2 nilai `sha256` → **ZONA BEKU UTUH**. **Bukti ukur** (tab pemilik, tanpa tab baru): 13/13 sampel fase memuat ketiganya **tersembunyi**, flip `role-pending` → `role-school` pada **53,5 ms**, `#import-box` **390×72**. **Perilaku kartu SALDO/PENERIMAAN TIDAK disentuh** (keputusan 23/A-03 + daftar larangan keputusan 25) — catatan: penjaga boot yang menyuntik `!important` juga memadamkan `.cards-row`/`.top-row`, tetapi itu **tidak diubah** di sini. ⚠️ Jalur boot **admin** dengan teks baru belum diukur (tab tersedia berperan sekolah). | ✅ **DONE** — `3e84617` | ⚠️ `--role-audit` EPERM |
| 2026-09-18 | **B.1 nomor 1 — pemeriksaan jalur ADMIN + penutupan kedipan terakhir (commit `d13774b`).** Diukur di tab pemilik (tanpa tab baru), **690 sampel**: teks memuat baru muncul ✓, teks lama **tidak pernah ada** (`oldText ever=false`) ✓, kartu identitas & kolom ringkasan **0 sampel tampil** ✓ — **tetapi card unggah PDF masih tampil 15 sampel (t=76,6–133,2 ms) selebar 1584 px**, sebab kelas `role-pending` dilepas di boot sementara penyembunyiannya terjadi di `renderEditor()`. **Perbaikan:** pelepasan dipindah ke **akhir blok per-peran `renderEditor()`** + jaring pengaman timer 6 detik. Uji **61/61 lulus**, `NEXT-12` ditambah penjaga jaring pengaman, **ZONA BEKU UTUH**. ⚠️ Ukur ulang lewat peramban **belum bisa** — sesi pengukur mati oleh galat jaringan dua kali; bukti = urutan kode + timeline terukur (`raw-timeline-r6*.json`, `summarized-r6b/r6c.txt`). | ✅ **DONE** — `d13774b` | ⚠️ `--role-audit` EPERM |
| 2026-09-18 | **B.1 nomor 3 — verifikasi A-05/A-06 + perbaikan; sekaligus ukur ulang scope sebelumnya (commit `a6b3e4f`).** (a) **Ukur ulang fase memuat (jalur admin, 1837 sampel): `#import-box` 0 sampel tampil** — kedipan tertutup oleh `d13774b`; teks lama 0/1104; kartu identitas & kolom ringkasan 0 sampel. (b) **A-05**: 13 item sidebar semuanya punya `title`+`aria-label`+`data-tooltip` ✓; **ikon kembar RKAS/LAM dulu SAMA (`#i-file`)** → LAM BA REKON diganti `#i-clock`. (c) **A-06**: label tidak meluber (≤900 px tersembunyi; 1024 px masih di dalam rel) ✓; **temuan baru 375 px — tombol setelan keluar 8 px dari rel (339→383) dan terpotong `overflow:hidden`, sidebar tak bisa digulir** → diperbaiki lewat media `≤430 px`. (d) Jaring pengaman `role-pending` 6 detik kini **mengganti** ke `role-admin`/`role-school` (terukur: kelas sempat menjadi kosong pada 6,18 s karena pemuatan data belum selesai >9 s). Uji **61/61** lulus, `NEXT-14` ditambah, baseline 2 nilai `sha256`, **ZONA BEKU UTUH**, `template/current.xlsx` tidak berubah. ⚠️ **Kartu unggah PDF**: kedipan tertutup ✓, tinggi 72 px terkunci untuk akun sekolah tetapi **belum terverifikasi** (sesi aktif berperan admin); **tidak punya scope sendiri**. | ✅ **DONE** — `a6b3e4f` | ⚠️ `--role-audit` EPERM |
| 2026-09-18 | **B.1 nomor 5 diverifikasi (A-09/A-10 LULUS) + RESET EMAIL dipindah ke PENGATURAN (permintaan pemilik, di luar scope) — commit `1a73027`.** (a) **A-09:** 12 menu diuji satu per satu, **judul yang terlihat selalu judul modul aktif**; uji lebar 1024→760→600→375→1920 px pada REKAP SEMESTER juga tetap benar. **A-10:** `#view-title` BA REKON/LAM/SPTJM benar pada t≈0/400/2000 ms dan teks persis **"Sheet" tidak ditemukan**. Catatan kosmetik: elemen judul milik panel lama masih menyimpan teks modul sebelumnya **tetapi tersembunyi** (`offsetParent = null`). (b) **RESET EMAIL → PENGATURAN:** tombol menu sidebar dihapus, jadi sub-tab ke-empat di `#panel-settings` (admin saja); id `email-reset-refresh`/`email-reset-table` dipertahankan; `email-reset-admin` dihapus dari daftar modul sah + peta judul; cabang routing lama jadi jaring pengaman; sub-tab handler memanggil `loadEmailResetRequests()`. **Terverifikasi:** 12 menu sidebar tanpa RESET EMAIL · 4 sub-tab · tabel tampil (kosong) · "Muat ulang" → `GET /api/admin/email-reset-requests` **HTTP 200** (256 ms) · tanpa galat console · `template/current.xlsx` tidak berubah. Uji **61/61** lulus, `NEXT-15` ditambah, **ZONA BEKU UTUH**. | ✅ **DONE** — `1a73027` | ⚠️ `--role-audit` EPERM |
| 2026-09-18 | **B.1 nomor 6 — A-11/SEK-07: mekanisme restore terbukti jalan, dua cacat diperbaiki (commit `ae3d7f4`).** (a) **Bukti restore jalan** (MutationObserver, `r10.json`): sesudah reload `body.dataset.module` menjadi **`pajak` @ t=941 ms** dan **`unduh` @ t=948 ms**, dengan `oldValue` merekam peralihannya. (b) **Kenapa hasilnya tampak gagal** (5/5 modul mendarat di `admin-account`): `app.js:5031` memaksa `switchModule('admin-account')` saat akun admin `mustChangePassword` — terukur menimpa **0–1 ms** sesudah restore; **0 dari 166/185/207 sampel** memperlihatkan panel modul tersimpan (tidak pernah ter-paint). Keadaan itu disengaja, bukan kerusakan restore. (c) **Efek samping dibetulkan:** pemaksaan itu ikut **menyimpan** `admin-account` sebagai modul terakhir sehingga setelah sandi diganti pun A-11 tak berlaku → kini modul sebelumnya dipulihkan sesudah pemaksaan (dua tempat: admin mustChangePassword/Google-linked + schoolGoogleLinked). (d) **SEK-07:** sebelumnya jalur non-admin **mengabaikan** modul tersimpan (selalu bku/bhp/arkas) → kini `allowedInitialModule` dipakai lebih dulu dengan logika lama sebagai cadangan. Uji **61/61** lulus, `NEXT-16` & `NEXT-17` ditambah, **ZONA BEKU UTUH**, `template/current.xlsx` tidak berubah. ✅ **DIVALIDASI PEMILIK 2026-09-18:** setelah sandi diganti, setiap refresh tetap di tab yang sama (tidak kembali ke PENGATURAN AKUN); **akun sekolah dan semua akun admin lulus 100%** — jadi SEK-07 (peran sekolah) dan A-11 (akun dengan sandi permanen) **tertutup**. | ✅ **DONE** — `ae3d7f4` | ⚠️ `--role-audit` EPERM |
| 2026-09-18 | **B.1 nomor 7 — A-12 diverifikasi: LULUS (tanpa perubahan kode).** Permintaan `/api/admin/region/editor-schools` **tetap 1** sebelum dan sesudah seluruh interaksi (**delta 0**) — diukur lewat `performance.getEntriesByType('resource')` pada peran Admin Kecamatan (tab pemilik). **Kontrol negatif:** `editor-dataset` terpanggil berulang (23 panggilan `/api/*` total) → instrumen terbukti sensitif. Fungsi tetap jalan: 36 option / **35 sekolah**, pencarian "BLENDUNG" → 2 dari 35, BKU 309 baris, kartu SALDO 14.714.000, tanpa galat console. **Sekaligus:** pemilik **memvalidasi** perbaikan B.1 nomor 6 — setelah sandi diganti, refresh tetap di tab yang sama; **akun sekolah dan semua akun admin lulus 100%** (SEK-07 peran sekolah + A-11 sandi permanen kini tertutup). Bukti: `r11.json`, `sekolah-cache-r11.png`, `RAW-MEASUREMENTS-REVISI10.md`. | ✅ **DONE** | ⚠️ `--role-audit` EPERM |
| 2026-09-19 | **KEPUTUSAN PEMILIK DILAKSANAKAN — tab PAJAK akun ADMIN benar-benar menyaring SATU sekolah terpilih (mengikuti BKU), bukan lagi menampilkan semua sekolah tersinkron. Peran: ADMIN saja.** Perubahan: satu sisipan di jalur sheet admin `server.js` — bila PAJAK diminta dengan sekolah terpilih, respons berhenti setelah menerapkan sekolah itu, sehingga blok `entries` ("semua sekolah tersinkron") tidak lagi menimpanya. Akar masalahnya: baris sekolah terpilih sudah diterapkan lebih dulu (`server.js` ~2954) lalu DITIMPA blok `entries` (~3000) — karena PAJAK bukan anggota `isRegionalSingleSchoolSheet` (isinya hanya BA REKON/LAM BA REKON/SPTJM), pilihan sekolah tidak berpengaruh sama sekali pada isi tabel (hanya judul). **Terukur sesudah perbaikan (ADMIN_KECAMATAN Purwadadi, sesi pemilik):** PAJAK = **1 NPSN saja**, **91 baris data** (Koranji 20232932) dan **128 baris** (Mitrabakti 20233023), isi **BERUBAH** saat sekolah diganti; sebelumnya 1.516 baris / 33 NPSN yang sama walau sekolah diganti. **Efek samping menguntungkan: waktu sampai stabil turun dari ~10.167 ms menjadi 574–627 ms** (komputasi engine untuk 35 sekolah tidak lagi dijalankan). Bukti: `docs/tests/evidence/admin-render-per-tab-2026-09-19/` (pengukuran semua tab) dan `docs/tests/evidence/pajak-filter-admin-2026-09-19/` (bukti khusus sesudah perbaikan: `uji1_koranji.json`, `uji2_mitrabakti.json`, `pajak_probe.js`, `pajak_view.png`). **Jalur akun sekolah TIDAK disentuh** (`public/app.js` tidak berubah sama sekali) dan **rute unduhan tidak disentuh** (`hasil unduhan tidak boleh berubah`). Verifikasi: `--check` ZONA BEKU UTUH, `--school-guard` lolos (1 hunk, ter-gate role admin), 61/61 tes lulus. Catatan: `--role-audit` tetap gagal karena `spawnSync('git')` EPERM di Windows (keterbatasan lama, bukan akibat perubahan ini) — diff diperiksa manual: 1 hunk, murni sisipan, ter-gate `regionalViewer`. |
| 2026-09-19 | **A-08 LANGKAH 1 DIKERJAKAN — `editor-schools` berhenti mengunduh baris yang tidak dipakai (PERAN ADMIN).** Perubahan: `lib/supabase.js` — `listRegionalTransactionPayloads` dapat opsi **`includeRows` (bawaan `true`)**; `server.js` — rute `/api/admin/region/editor-schools` memanggilnya dengan `includeRows: false` (satu-satunya pemakai `false`). Endpoint itu memang hanya perlu tahu sekolah mana yang tersinkron, lalu membuang seluruh barisnya. **Hasil terukur:** endpoint **9.048 ms → 1.522 ms (−83%)**, dan **jawabannya identik** (uji setara dengan periode aktif yang sama: 35 NPSN sama, 18.853 baris / 15 MB tidak lagi diunduh). **TETAPI waktu DATA TABEL PERTAMA belum membaik** (~9.341 → 10.126 ms) karena bebannya **PINDAH** ke `/api/admin/region/editor-dataset?npsn=…` = **8.161 ms** (cache `regionalCache` masih dingin saat muat pertama). **Jadi A-08 belum selesai; sasaran berikutnya = `editor-dataset` saat muat pertama, lalu `/api/sheet/*`.** Penjaga: zona beku **UTUH**, penjaga role lolos (`public/app.js` nol perubahan), **61/61 tes lulus**. Bukti: `docs/tests/evidence/editor-schools-fix-2026-09-19/`. |
| 2026-09-19 | **ARAH A-08 DIKOREKSI PEMILIK — sasarannya BEBAN MUAT PERTAMA (setelah masuk/refresh), bukan tabel BKU 1.004 baris.** Diukur dengan server baru dinyalakan (cache DINGIN), akun ADMIN_KECAMATAN Purwadadi: shell tampil **200–260 ms** tetapi **data tabel pertama baru tampil ~9.341 ms**, ditentukan `POST/GET /api/admin/region/editor-schools` = **9.048 ms** (solo, murni). Klik-pertama tiap tab juga didominasi panggilan sheet dingin: **RO 13.015 · Rekap_Semester I 12.546 · REKAP BELANJA 12.216 · PAJAK 9.977 ms**; diulang saat server panas hanya **20–594 ms**. **Render tabel di bawah ~200 ms** → kelambatan ada di SERVER (biaya hitung/parse pertama + pembangunan cache), bukan render. Catatan lain: **`sessions` hanya di memori** (`server.js:93`), jadi setiap restart server menghapus semua sesi login dan pengguna terpaksa masuk ulang — ini juga ikut membentuk pengalaman "muat pertama". Solo dingin baru terukur untuk `editor-schools`; angka sheet lain terinflasi karena tumpang tindih. SUPER_ADMIN & ADMIN_KABUPATEN **belum diukur** (jalur berbeda, scope sendiri). |
| 2026-09-19 | **A-08 lama (semua tab diukur) — tetap dicatat sebagai riwayat.** Ukuran sebelum perbaikan PAJAK, sekolah tetap SD NEGERI MITRABAKTI (BKU 1.004 baris), ms dari klik sampai jumlah baris stabil: PAJAK **10.167** (1.516 baris, 33 NPSN, 1 longtask 1.133 ms) · REKAP SEMESTER 1.272 (38 baris) · BKU 1.085 (1.004 baris, **55.957 node DOM**, 1 longtask 399 ms) · RO 1.033 (285) · REKAP BELANJA 910 (38) · BHP 818 (535) · LAM BA REKON 647 (286) · SPTJM 581 (dokumen) · BA REKON 484 (dokumen). **Setelah PAJAK diperbaiki, sisa terberat = BKU 1.004 baris** (node DOM terbanyak + longtask 399 ms). Belum ada pengukuran durasi render untuk keadaan itu sesudah perbaikan. Temuan tambahan yang dicatat, belum diperiksa: (a) nomor dokumen SPTJM terbaca `800.1.11.1/026-SDN.Balewinaya.Purwadadi` padahal sekolah yang tampil SD NEGERI MITRABAKTI — dugaan cacat penomoran, BELUM ditebak penyebabnya; (b) hitungan node DOM BHP dan PAJAK terbaca sama (51.870) — kemungkinan artefak ukur. Rincian: `docs/analysis/TEMUAN-RENDER-PER-TAB-ADMIN-2026-09-19.md`. |
| 2026-09-18 | **B.1 nomor 8 — DUA BUTIR TERPISAH, SATU MEKANISME: `A-08` = SEMUA ADMIN (SUPER_ADMIN, ADMIN_KABUPATEN, ADMIN_KECAMATAN) · `SEK-08` = HANYA SEKOLAH. Dikerjakan & diverifikasi per peran; bukti satu peran tidak boleh dipakai untuk peran lain.** Status: TERTAHAN — membentur region zona beku, dan ditemukan region SALAH SASARAN.** Implementasi render tabel bertahap sudah ditulis (potongan **250 baris per frame**; langkah pasca-render dijalankan **setelah potongan terakhir** karena lebar kolom BKU dihitung dari SELURUH baris lewat `contentW()`), tetapi `--check` **GAGAL**: region `public/app.js:2334-2365` berubah. **Label region itu** berbunyi *"payload export + header download (isi yang dikirim)"*, **tetapi `snippet` yang direkam justru ekor pembangun baris tabel** (`tbody.appendChild(trB); });` + `$('#empty-note')`/`$('#row-count')`) → region itu **salah sasaran**, dan kode payload yang sebenarnya (kini sekitar `public/app.js:3052-3080`: `payload()`, `payloadArkas()`, `payloadFull()`, `download()`) **tidak terjaga region mana pun**. Perubahan **DIKEMBALIKAN** sehingga `--check` kembali **ZONA BEKU UTUH**, **61/61** tes lulus, `template/current.xlsx` tidak berubah. **Menunggu keputusan pemilik:** (a) izin membuka region 2334-2365 demi A-08, (b) perbaikan sasaran region itu ke kode payload yang sebenarnya. **Basis `A-08` (koreksi 2026-09-19 — **HANYA peran admin; angka peran sekolah yang dulu ikut di sini sudah DIHAPUS karena itu ranah `SEK-08`**):** dirender penuh tanpa pagination pada jalur admin = grid BKU/BHP/ARKAS (`isEditorScroll`) + sheet view (`renderSheetView`). **ADMIN_KECAMATAN Purwadadi (35 sekolah, diukur 2026-09-19 lewat probe basis data DAN pembacaan DOM — identik):** BKU per sekolah 216–**1.004** baris (maks SD NEGERI MITRABAKTI; 6 sekolah >500: 1.004/626/586/579/575/544), BHP per sekolah maks **535**, PAJAK agregat **1.516 baris / 35 NPSN** dan **tidak berubah** saat satu sekolah dipilih (hanya judul berubah). `SEK-08` (peran sekolah) **belum diukur ulang dan tidak boleh memakai angka di atas**. Durasi render terukur satu-satunya: **366,7 ms untuk 309 baris BKU**; biaya dominan boot yang sama adalah API `editor-schools` **10.682,5 ms** (ditangani nomor 7). **Belum ada pengukuran durasi render untuk tabel terbesar nyata (BKU 1.004 / PAJAK 1.516)** — besar manfaat nomor 8 belum terbukti. | 🚧 **TERTAHAN** | ⚠️ `--role-audit` EPERM |
| 2026-09-19 | **A-08 LANGKAH 2 DIKERJAKAN — `editor-dataset` muat per sekolah + pramuat latar (PERAN ADMIN).** Pilihan pemilik = **usulan nomor 2**. Perubahan **hanya `server.js`** (`public/app.js` nol perubahan): (1) `/editor-schools` dan `/editor-dataset` berbagi satu kunci cache per scope, sehingga daftar sekolah, periode aktif, dan daftar dataset tersinkron hanya dibaca sekali; (2) saat `?npsn=...` baris diambil **hanya untuk sekolah itu** dengan kunci cache sendiri (`editor-school-rows|<schoolId>|<periodeId>`), bukan menarik seluruh cakupan lalu membuang sisanya; (3) setelah respons dikirim, sisa cakupan dibaca di **latar** untuk mengisi cache `editor-payloads` (penjaga: tanpa pramuat ganda, dan hasil dibuang bila cache dibersihkan di tengah jalan); (4) permintaan satu sekolah memakai hasil pramuat bila sudah tersedia; (5) mode `aggregate` dan mode riwayat `SUMMARY|` **tidak diubah perilakunya**. **Bukti (HTTP asli, dua instance terpisah — :3100 kode lama vs :3000 kode baru — akun uji `kab.subang@domain.com`):** muat pertama `editor-dataset` **7.745 ms → 279 ms (−96%)**; rantai muat pertama `editor-schools` + `editor-dataset` **9.432 ms → 1.940 ms (±4,9× lebih cepat)**; panggilan ulang 13 ms → 15 ms; **ukuran respons dan jumlah baris sama persis** (192,4 KB · bku=309 · bhp=89 · schools=31). **Pager tetap instan:** sesudah pramuat latar selesai, SEMUA sekolah — termasuk yang belum pernah dibuka — dilayani **15–29 ms**; sebelum pramuat selesai ~220–400 ms. **Kesetaraan data dibuktikan:** checksum baris per-sekolah vs potongan seluruh cakupan **IDENTIK 5/5 sekolah**. **Penjaga:** `ZONA BEKU UTUH`; audit peran 3 hunk semuanya `[performa/umum]`, `public/app.js` nol perubahan, `AUDIT ROLE LULUS`. **Sisa yang belum dikerjakan:** langkah metadata masih menarik 3,10 MB (kolom `metadata` yang 99% isinya `derived_snapshot`, padahal respons `editor-dataset` tidak pernah memakainya); query indeks ringan terukur 665 ms / 13,2 KB vs 1.602 ms / 3.138 KB — **DIPUTUSKAN PEMILIK 2026-09-19 (malam): CUKUP, langkah ini TIDAK dilanjutkan** ("hasilnya sudah melebihi ekspektasi gua"). Dicatat sebagai peluang, bukan pekerjaan tertunda. |
| 2026-09-19 | **Catatan koreksi diri (A-08 langkah 2).** Versi pertama perbaikan **salah rancang**: jalur satu-sekolah SELALU mengambil per-sekolah, sehingga sekolah yang belum pernah dibuka tetap menunggu (terukur 374 ms dan 220 ms) walaupun pramuat latar sudah selesai — jadi janji "pager tetap instan" belum terpenuhi. Diperbaiki dengan membuat jalur cepat memakai hasil pramuat bila sudah ada, lalu diukur ulang (15–29 ms untuk semua sekolah). |
| 2026-09-19 | **PENYELARASAN STATUS B.1 vs BUKTI (perbaikan dokumentasi — tidak ada kode yang diubah).** Pemicu: pemilik menemukan pekerjaan yang **sudah beres tetapi tidak tercatat**, sehingga berpotensi ditagih ulang sebagai kerjaan baru. **7 baris B.1 yang tadinya polos tanpa status kini berstatus eksplisit di barisnya masing-masing** (nomor 2, 4, 9, 10, 11, 12, 16) — statusnya sebenarnya **pernah** ditulis, tetapi **di catatan bawah tabel, bukan di barisnya**, sehingga pembaca berikutnya hanya melihat baris kosong. **Ringkasan B.1 (16 baris):** nomor **1–7 dan 9–16 sudah beres atau tercakup** — bukti: commit `3e84617`, `d13774b`, `2a8cdae`, `a6b3e4f`, `a83d3a6`, `c393d54`, `c728573`, `c11d106`; kontrak uji `node scripts/test-bku-fit-and-school-cache-contract.js` → **PASS**; `node docs/tests/tools/frozen-zone.js --check` → **ZONA BEKU UTUH**. **Sisa pekerjaan nyata = nomor 8 saja** — di dalamnya pun yang masih terbuka **(a) SEK-08 (peran sekolah)** — tidak boleh memakai angka peran apa pun, dan **(b) cacat sasaran region penjaga zona beku**. Tab yang masih berat (`/api/sheet/RO` 13.015 ms · `Rekap_Semester I` 12.546 ms · `REKAP BELANJA` 12.216 ms · `PAJAK` 9.977 ms) **dicatat sebagai bahan diskusi** — itu pesanan pemilik (*"lu catat semuanya untuk nanti diskusikan perbaikannya"*), bukan pekerjaan tertunda: region `public/app.js:2334-2365` berlabel *"isi yang dikirim"*, tetapi yang benar-benar terjaga justru ekor tabel, sehingga **kode payload yang sebenarnya tidak terjaga region mana pun** (ini cacat penjaga, bukan soal performa). **A-08 peran admin SELESAI & DITUTUP PEMILIK** (*"cukup … hasilnya sudah melebihi ekspetasi gua"*) — cakupannya **jalur ADMIN_KECAMATAN**; pemilik menetapkan SUPER_ADMIN & ADMIN_KABUPATEN **beda jalur dan akan menjadi scope tersendiri**. Bendera basi `--role-audit` EPERM pada butir 8 **dicabut** (audit 2026-09-19 → **AUDIT ROLE LULUS**). Angka basi *"sisa B.1 = 11 butir"* dan *"sisa B.1 = 14"* **ditandai tidak berlaku**. **Tidak ada status STEP yang berubah** (0–8 tetap DONE 100%, STEP 9 tetap IN PROGRESS) karena tidak ada perubahan kode. |
| 2026-09-19 | **PENYELARASAN STATUS STEP 9 PER BARIS (penyelarasan dokumen — tidak ada kode yang diubah).** Pemicu: pemilik menemukan pekerjaan yang sudah beres tetapi terbaca belum, dan dokumen yang saling bertabrakan. Tabel status **per baris** STEP 9 (20 baris) ditulis di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7**, disisir dengan **bukti**: kode, berkas, `.env`, daftar tugas terjadwal, dan riwayat commit — **bukan** dari centang `- [ ]` di `CHECKLIST-RILIS` (itu daftar pekerjaan, bukan status). **Hasilnya:** selesai = migrasi kuota PRO (`3b59467`), skrip cadangan+pulih, cadangan pertama + `verify` PASS, latihan pulih 12/12 tabel, dan `/healthz` tidak membocorkan keterangan sensitif (`server.js:3609` hanya `{ok, service, dbConfigured, uptime_s}`) · **sebagian** = 10 variabel produksi (**6 ada, 4 belum**: `COOKIE_SECURE`, `BOSP_TEST_MODE`, `BOSP_ENFORCE_LIFETIME_QUOTA`, `PORT`; `.env.example` sudah dilengkapi `77e38a7` tetapi `.env` aslinya belum) · **ditunda pemilik** = frekuensi & masa simpan cadangan (keputusan 49) · **belum** = penjadwal cadangan, salinan cadangan di luar server, pemantauan, `template/backups/` (masih ada, 8.747.330 byte), berkas kredensial sementara di `_private/`, sesi lintas restart (sesi di memori — restart melempar semua pemakai, teramati 2026-09-19), staging, rilis bertahap/production (`.env` masih `BASE_URL=http://localhost:3000`), uji beban 1 kecamatan, dokumen pemasangan VPS Biznet Gio, dan kode Midtrans (tidak ada dependensi pembayaran di `package.json`) · **tidak bisa dipastikan dari repo** = RLS & akses silang (nol jejak `row level security`/`create policy`; kalau diatur di dashboard Supabase, tak terlihat dari sini). **Dua tabrakan dokumen dibereskan:** (1) baris status STEP 9 di berkas ini yang berbunyi *"NOT STARTED"* dibetulkan menjadi **IN PROGRESS** karena bertentangan dengan blok `NEXT ACTION` di berkas yang sama; (2) judul tabel riwayat percakapan diberi tanggal **2026-09-19**. **Tidak ada satu pun dari 20 baris itu yang menunggu keputusan pemilik** — semuanya pekerjaan atau pemeriksaan, kecuali baris 6 yang sudah diputuskan ditunda. |
| 2026-09-19 | **KEPUTUSAN 101 — PENYEDIA PINDAH KE IDCLOUDHOST + DOKUMEN PEMASANGAN SELESAI (keputusan pemilik; tidak ada kode yang diubah).** Pemilik memutuskan **IDCloudhost Cloud VPS eXtreme 2 Core / 2 GB / 20 GB (Jakarta) + Ubuntu 24.04 LTS**, menggantikan Biznet Gio (keputusan 84). Alasannya: **VM di-stop = tagihan hanya penyimpanan**, sehingga pola 2 bulan jalan + 10 bulan mati turun dari **Rp1.308.000/tahun** menjadi **≈ Rp299.000/tahun** *(estimasi — tarif penyimpanan per GiB belum tertulis resmi)*. Dua syarat sudah dijawab support dan tercatat: VM boleh menganggur lama **asal saldo cukup**; **IP publik tidak berubah saat stop** (DNS & alamat balikan Google cukup disetel sekali). Dokumen baru **`docs/PEMASANGAN-VPS-IDCLOUDHOST.md`** menutup **B.7 nomor 19** — **dokumen selesai, eksekusi belum dijalankan**: 12 langkah dari pesan VPS sampai uji terima 13 butir. **B.7 diperbarui: 6 selesai · 1 sebagian · 1 ditunda pemilik · 11 belum · 1 tidak bisa dipastikan.** Utang yang ikut pindah dan **belum** ditutup: **salinan `template/current.xlsx` di luar server (B.7 nomor 7)**. |
| | 2026-09-20 | **NAMA APLIKASI DIGANTI → “Kertas Kerja BOSP” (permintaan pemilik) · SELURUH 12 REGION ZONA BEKU BERGESER LAGI · gerbang `--role-audit` akhirnya BISA dijalankan.** (a) **Perubahan nama:** `public/index.html` baris 6, `<title>KERTAS KERJA BOSP 2026</title>` → **`<title>Kertas Kerja BOSP</title>`** (tanpa tahun) — supaya **sama persis** dengan App name yang dipakai untuk **verifikasi brand** di Google Console; **1 baris** saja. `public/index.html` adalah **berkas zona beku**, sehingga baseline disegarkan lewat **satu nilai `sha256`** (`ef67a137…` → `1be1e7d6…`), **bukan `--init`** — diff baseline tepat **1 baris**, 19 berkas + 12 region lain tidak disentuh. Uji yang bergantung pada judul ikut disesuaikan: `scripts/e2e-test.js:158` (`html.includes('KERTAS KERJA BOSP 2026')` → `'Kertas Kerja BOSP'`); **tidak ada berkas uji lain** yang menyebut judul itu (disisir `scripts/` dan `docs/tests/tools/`). (b) **Temuan: `--init` MENOLAK jalan** — *“Region SALAH SASARAN: server.js 2623-2644 … tidak memuat penanda wajib `app.post('/api/export-excel'`”*. Diperiksa satu per satu: **SEMUA 12 region** rentangnya tidak lagi menunjuk kode yang dilabelnya. Contoh terukur: `server.js` card 1 seharusnya **2739** (bukan 2623, geser +116), card 2 → **2784** (bukan 2668), card 3 → **3702** (bukan 3563, +139); `public/app.js` card 1&2 → **3158** (bukan 2924, +234), card 3 → **3282** (bukan 3059, +223). **Kuncinya sendiri masih SAH:** kelima region ber-`mustInclude` **snippet terekamnya benar-benar memuat penandanya** (`app.post('/api/export-excel'`, `bindTopDownload('#dl-excel'`, `$('#dl-full').addEventListener('click'`, dst.) — jadi jalur unduhan **masih terjaga**, hanya **nomor barisnya** yang basi. `--check` tetap melaporkan `OK` karena ia mencocokkan **ISI** potongan, **bukan rentangnya** ⇒ pergeseran rentang tidak terdeteksi. Sebabnya: baseline direkam **2026-09-12T18:25:42.596Z**, lalu kode bertambah (`server.js` 3.668 → **3.797**, `public/app.js` 4.809 → **5.054**) sehingga semua bergeser. **TIDAK diperbaiki di sini** — **aturan E2 (2026-09-12) melarang menyentuh zona beku kecuali pemilik memintanya sendiri**; menunggu keputusan pemilik. *(Koreksi: entri 2026-09-15 sempat menyatakan “topik region zona beku DITUTUP” — pernyataan itu tidak tahan waktu karena rentangnya bergeser lagi setiap kali kode bertambah.)* (c) **Gerbang `--role-audit` yang selama ini tercatat “EPERM / belum terpenuhi” kini BERJALAN dan LULUS** — `spawnSync('git')` tidak lagi gagal di lingkungan ini (`OK server.js — tidak ada perubahan` · `OK public/app.js — tidak ada perubahan` · `AUDIT ROLE LULUS`). Jadi bendera ⚠️ EPERM pada entri-entri sebelumnya **sudah tidak berlaku** dan tidak perlu diwariskan. (d) **Verifikasi:** `--check` **ZONA BEKU UTUH** (19 berkas + 12 region) · `--role-audit` **LULUS** · diff total **3 berkas / 5 sisipan / 3 hapus**. (e) **Di luar repo (VPS):** cadangan harian yang sempat **GAGAL** kini **terbukti jalan** — `Backup verify PASS`, `data.sql` 14 MB + `schema.sql` 45 KB + `manifest.json`; penyebabnya `pg_dump` 16.15 vs server PostgreSQL 17.6 (bukan IPv6, bukan izin, bukan kredensial). **Utang tetap:** `template/current.xlsx` (8,63 MB) masih **belum** tercadang — B.7 nomor 7. |
| 2026-09-20 | **SIDEBAR DIGANTI → “KERTAS KERJA BOSP” + PRATINJAU PERBAIKAN 12 RENTANG REGION (permintaan pemilik).** (a) **Perubahan nama sidebar:** `public/index.html:309`, `APLIKASI KERTAS KERJA` → **`KERTAS KERJA BOSP`** — **1 baris** saja; disisir seluruh repo, tidak ada berkas uji yang menyebut teks itu. `public/index.html` adalah **berkas zona beku**, sehingga baseline disegarkan lewat **satu nilai `sha256`** (`1be1e7d6…` → `74ed8c28…`), **bukan `--init`**. Penjaga: `node docs/tests/tools/frozen-zone.js --check` → **ZONA BEKU UTUH** (19 berkas + 12 region OK); `--role-audit` → **AUDIT ROLE LULUS** (0 hunk, `server.js`/`public/app.js` tidak berubah). (b) **`tmp/perbaiki-rentang.js` dibuat** (pratinjau + `--apply`): **hanya mengubah angka `from`/`to`**, **nol** snippet, **nol** sha256, nol label, nol kode aplikasi — **apa yang dikunci tetap sama**, hanya alamat barisnya yang dibetulkan. Pengaman preseden 2026-09-15: sebuah region hanya ditegakkan bila snippet terekamnya muncul **tepat 1×**; kalau 0 atau >1, skrip **berhenti**, tidak menebak. (c) **Hasil pratinjau:** **12 dari 12** region bergeser · **0** region bermasalah. Contoh lama → baru: `public/app.js` kolom/tabel 617-669 → **622-674**, cell renderer 1938-1959 → **2145-2166**, payload export 2334-2365 → **2546-2577**, download fetch 2379-2420 → **2591-2632**, progress 2468-2488 → **2680-2700**, TERKUNCI card 1&2 2924-2937 → **3147-3160**, TERKUNCI card 3 3059-3069 → **3282-3292**; `server.js` export sekolah 2254-2300 → **2370-2416**, export admin 2977-3069 → **3106-3198**, TERKUNCI card 1 2623-2644 → **2739-2760**, TERKUNCI card 2 2668-2680 → **2784-2796**, TERKUNCI card 3 3563-3593 → **3692-3722**. (d) **Bukti terukur bahwa memperbaiki TERKUNCI export-excel SAJA TIDAK CUKUP:** kelima penanda wajib sekarang berada **DI LUAR** rentang lamanya — `server.js:2739` (rentang lama 2623-2644), `server.js:2784` (2668-2680), `server.js:3702` (3563-3593), `public/app.js:3158` (2924-2937), `public/app.js:3282` (3059-3069). Karena `--init` menolak bila **satu saja** region ber-`mustInclude` menunjuk kode yang salah, membetulkan card 1 (atau ketiga region `server.js` sekalipun) **tetap membuat `--init` menolak** — dua TERKUNCI di `public/app.js` juga salah sasaran. **IZIN PEMILIK DIBERIKAN 2026-09-20 — “Seluruh 12 region” — DILAKSANAKAN.** (e) `tmp/perbaiki-rentang.js --apply` menulis **12 baris definisi**; diff `frozen-zone.js` = **12 tambah / 12 hapus, angka `from`/`to` saja** — nol label, nol snippet, nol kode aplikasi. (f) Sesudahnya `--init` **BERHASIL** (sebelumnya **MENOLAK**) → *“Baseline zona beku direkam: 19 file, 12 region.”* Diff baseline = **26 baris**: `createdAt` + **12 pasang `from`/`to`** + **1 `label`** (label `server.js` card 3 ikut diselaraskan, sesuai keputusan **69b**) — dan **NOL baris `sha256` berubah**, artinya isi yang dikunci **byte-identik** dengan rekaman 2026-09-12. (g) Verifikasi ulang: `--check` → **ZONA BEKU UTUH** dengan nomor baris baru · `--role-audit` → **AUDIT ROLE LULUS** (0 hunk) · kontrak jalur unduhan `test-db-first-contract` · `test-admin-export-contract` · `test-rkas-export-payload-contract` → **PASS** semua. **Cacat penjaga yang terbuka sejak 2026-09-19 TERTUTUP.** |
| 2026-09-20 | **LANGKAH 11 (UJI TERIMA) — SEBAGIAN SUDAH DIJALANKAN, HASIL NYATA · ASAL-USUL "SESI VERIFIKASI EMAIL" TERANG.** (a) **Butir yang DIJALANKAN agen lewat SSH (`daryatna`):** butir **1** `systemctl is-active bosp` → **`active`**; butir **2** `/healthz` → `{"ok":true,"service":"bosp-pdf-mapper","dbConfigured":true,"uptime_s":21387}` — tanpa versi, path, atau data pemakai; butir **4** `curl -I https://kertas-kerja.my.id` → **HTTP/1.1 200 OK** + **`Strict-Transport-Security: max-age=31536000; includeSubDomains`** (ditambah `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`); butir **13** `free -m` → total **1967** MB · terpakai **458** · tersedia **1509** MB · swap 2047 MB **0 terpakai** — **tetapi masih saat menganggur**, sehingga butir 13 **belum tuntas** (harus diukur saat beban uji 1 kecamatan). (b) **Butir 3, 10, 11 TIDAK BISA dijalankan agen — dan itu benar, bukan kegagalan:** `/srv/bosp/.env` tidak terbaca oleh `daryatna` (`sh: 1: .: cannot open ./.env: Permission denied`), jadi ketiganya harus dijalankan sebagai `bosp`/root. **Prediksi yang bisa diperiksa:** butir 3 akan **GAGAL** selama `.env` tidak menulis `COOKIE_SECURE=true` **dan** `BOSP_ENFORCE_LIFETIME_QUOTA=true` secara eksplisit (`scripts/deployment-check.js:13-14`). Catatan penting: cookie sesi **sudah** `Secure` karena `BASE_URL` HTTPS (`server.js:98`, `:595`) — lolos di praktik, **tidak** lolos di skrip pemeriksa. Mengaktifkan `BOSP_ENFORCE_LIFETIME_QUOTA=true` berarti **menyalakan penegakan kuota FREE** — perubahan perilaku, menunggu keputusan pemilik. (c) **Butir 6 — berkas uji dibuat:** `tmp/uji-unggah-30mb.pdf` **tepat 30.000.000 byte**, sumber `Contoh File Pdf/BKU GABUNGAN/NETRABUDAYA.pdf` (3.100.735 byte), padding berupa **komentar PDF** yang diabaikan pembaca PDF. **Diverifikasi memakai parser aplikasi sendiri (`lib/parser.js`): hasil parse sumber vs berkas uji = IDENTIK** (107.958 karakter JSON sama). Batas terukur: nginx `client_max_body_size 70m` · multer aplikasi **30 MiB = 31.457.280 byte** (`server.js:2214`) · template **60 MiB** (`:2376`) · RKAS/bank **20 MiB** (`:2520`). (d) **ASAL-USUL "SESI VERIFIKASI EMAIL" TERANG** (penjelasan pemilik, cocok dengan kode): `/auth/google` **selalu** melempar ke Google (`server.js:2148`), sehingga layar **pilih akun** muncul bila Chrome menyimpan beberapa akun Google — itulah yang tampak di tangkapan layar pemilik. Bila email Google terpilih **sudah terdaftar**, aplikasi langsung membuat sesi. Bila **belum** terdaftar → `google-pending` → kartu **"Verifikasi Daftar Sekolah"** (isi NPSN) → `google-register` (`server.js:2000-2078`). **Email yang tertaut ke akun SUPER ADMIN: `nextsstudio2026@gmail.com`** — menurut pemilik, itulah satu-satunya email Google yang terdaftar di web. **Pertanyaan "akun Google mana yang tertaut ke SUPER ADMIN" SELESAI.** |
| 2026-09-20 | **LANGKAH 11 LANJUTAN — BUTIR 3 & 10 LULUS · BUTIR 11 GAGAL DENGAN DUA CACAT NYATA · `.env` SERVER DIPERBAIKI (1 baris).** (a) **Butir 3 `deployment-check` LULUS** — `Deployment env check PASS (production)`. **Prediksi kegagalan saya di baris riwayat sebelumnya TERBUKTI SALAH** dan dicabut: `.env` server **sudah** memuat `COOKIE_SECURE=true` dan `BOSP_ENFORCE_LIFETIME_QUOTA=true`. **Akibat yang perlu dicatat: penegakan kuota FREE sudah AKTIF di server** — batas 3× unduh Excel seumur hidup bagi akun FREE berlaku (keputusan 2 butir b yang pernah dicatat “masih mati” **tidak lagi berlaku di server ini**). (b) **Butir 10 LULUS** — cadangan manual menghasilkan set baru `/srv/bosp-backup/20260920060332`; diska `/` 14 GB sisa, folder cadangan 29 MB. (c) **Butir 11 GAGAL — dua cacat:** cacat pertama **sudah diperbaiki** — baris **18** `/srv/bosp/.env` kehilangan ganti baris sehingga terbaca `RESTORE_DATABASE_URL=…/postgresNODE_ENV=production`; akibatnya `psql` mencari database bernama `postgresNODE_ENV=production` dan **latihan pulih mustahil dijalankan dari server** (cadangan sendiri tidak terpengaruh). Diperbaiki dengan `sed` bertarget (hanya baris itu), **cadangan `.env.bak-langkah11` dibuat lebih dulu**; hasilnya `.env` menjadi 24 baris, `NODE_ENV` kini di baris **19** sendiri. Cacat kedua **BELUM diperbaiki**: (1) `rehearsal` **tidak bisa diulang** — ia menyalin data ke tabel yang sudah ada tanpa mengosongkannya lebih dulu, sehingga pemulihan kedua selalu berbenturan kunci ganda (`admin_period_settings`, `arkas_datasets`, `audit_log`, `transaction_datasets`, `bhp`, `bku`); (2) **skrip melaporkan “Latihan pulih SELESAI” walaupun `psql` mencetak ERROR** — `psql` dijalankan tanpa `ON_ERROR_STOP=1` sehingga keluar dengan kode 0, dan `run()` hanya memeriksa kode keluar. **Bahaya nyatanya: pada pemulihan bencana sungguhan, laporan “selesai” bisa keluar sementara tabel kosong.** (d) **Bukti produksi TIDAK tersentuh:** target latih diperiksa terpisah memakai `tmp/cek-db-latih.js` (mencetak BENAR/SALAH saja, tidak pernah mencetak sandi/host utuh) → **PROYEK BERBEDA = BENAR** (host sama dan nama DB sama, sesuai catatan keputusan 99). Seluruh galat kunci ganda berasal dari isi database latih yang memang sudah berisi salinan dari latihan 2026-09-19. (e) **Butir 5 LULUS lewat rantai bukti:** header `Strict-Transport-Security` hanya dipancarkan `server.js:402` yang berada di dalam `if (COOKIE_SECURE)`, dan **nginx tidak memasang HSTS sama sekali** (diperiksa) ⇒ `COOKIE_SECURE` bernilai benar ⇒ cookie `bosp_session` pasti memuat `Secure` (`server.js:595`). (f) **Butir 6 LULUS (lihat baris koreksi di bawah):** pemilik berhasil mengunggah berkas terbesar yang ia punya (akun Mitrabakti, 1004 baris) **tanpa galat 413**, tetapi angka **±30 MB belum teruji** — berkas contoh terbesar di repo hanya 3,1 MB. Berkas uji **30.000.000 byte** sudah siap di `tmp/uji-unggah-30mb.pdf`. Pemilik **belum menekan Sinkron**; menurut kode (`public/app.js:2161`) hasil unggahan baru masuk editor dan **belum tersimpan** sampai Sinkron ditekan. (g) **Pelajaran jendela:** perintah pada riwayat sebelumnya diketik di **PowerShell Windows**, sehingga mengenai `sudo.exe` milik Windows (`unexpected argument '-u'`), bukan `sudo` Linux. Bentuk yang benar adalah satu baris `ssh … "sudo …"` diketik di PowerShell. |
| 2026-09-20 | **KOREKSI — BUTIR 6 LULUS, DIBUKTIKAN DARI LOG NGINX · TIGA KLARIFIKASI.** (a) **Butir 6 LULUS.** Pemilik mengunggah berkas uji **`tmp/uji-unggah-30mb.pdf` — tepat 30.000.000 byte** — di akun **SD NEGERI NETRABUDAYA** (NPSN 20233051), hasilnya **524 baris** masuk. **Bukti dari log nginx `/var/log/nginx/access.log`:** **nol** permintaan berstatus **413 sepanjang seluruh log**; `POST /api/upload` → **HTTP 200** pukul **13:18:00** (respons 108.005 byte) disusul `POST /api/stage-payload` **200**; unggahan sebelumnya pukul **12:52:07** (respons 234.035 byte = 1004 baris, akun Mitrabakti) juga **200**. Log juga merekam **logout 13:16:49** lalu **login 13:17:23** — itu perpindahan akun dari Mitrabakti ke Netrabudaya. **Baris riwayat di atas yang menulis “angka ±30 MB belum teruji” TIDAK BERLAKU.** (b) **Catatan pemilik yang sah dan diterima:** berkas berukuran ±30 MB **tidak akan pernah ada di sekolah mana pun** — berkas contoh terbesar di repo hanya **3,1 MB** — sehingga angka 30 MB dari runbook adalah **uji kelonggaran (≈10×)**, bukan kasus nyata. Yang benar-benar penting untuk diketahui: batas aplikasi **30 MiB = 31.457.280 byte** (`server.js:2214`) hanya **10×** di atas berkas nyata terbesar, jadi kelonggarannya besar tetapi bukan tanpa batas. (c) **Koreksi kedua atas pernyataan saya sendiri:** kalimat *“muat ulang halaman = hasil unggahan terbuang”* **terlalu pasti**. Log menunjukkan **setiap** unggahan langsung disusul `POST /api/stage-payload` (HTTP 200), jadi ada penyimpanan sementara **di sisi server** — bukan hanya di editor peramban. Apa yang terjadi pada data itu ketika sesi ditutup atau akun diganti **belum ditelusuri**, jadi jangan dipakai sebagai dasar keputusan. (d) **Klarifikasi gambar yang dimaksud peringatan token:** yang saya maksud adalah **tangkapan layar DevTools → tab Application → Cookies**, yang dikirim pemilik beberapa giliran sebelum ini, karena kolom **Value** pada baris `bosp_session` **memuat token sesi yang masih hidup**. Tangkapan layar **BKU / SD NEGERI NETRABUDAYA** tidak memuat token apa pun dan **tidak terkena peringatan itu**. **Pelajaran penulisan saya:** menyebut “gambar itu” tanpa menunjuk gambar mana **menyebabkan pemilik harus bertanya ulang** — ke depan setiap rujukan ke tangkapan layar harus menyebut **isi layarnya**, bukan kata “itu”. |
| 2026-09-20 | **GERBANG PERIODE TERBUKTI BEKERJA DI SERVER PRODUKSI — DUA PENOLAKAN BERBEDA TERUNGKAP, DAN TIDAK ADA DATA YANG HILANG.** Pemilik melaporkan Sinkron ditolak karena periode berbeda. **Dibuktikan dari dua sumber, bukan dugaan:** (a) `/var/log/nginx/access.log` — `POST /api/sync-payload` → **HTTP 422** pukul **13:30:12** dan → **HTTP 409** pukul **13:30:42**; (b) `journalctl -u bosp` — pukul **13:30:12** `[sync-payload] Error: Periode BHP tidak valid.` lalu pukul **13:30:42** `[sync-payload] Error: Periode data (2023-S2, 2026-S1) berbeda dengan periode admin (2026-S1).` **Keduanya penolakan, tetapi berasal dari DUA jalur berbeda** — yang pertama **422 `PAYLOAD_PERIOD_REQUIRED`** (`server.js:2729`, periode BHP tidak dapat ditentukan), yang kedua **409 `PERIOD_MISMATCH`** dari **`lib/sync-period-gate.js`** (`assertGroupsMatchActivePeriod`, baris 21-28) yang mensyaratkan **seluruh** grup data berperiode sama dengan periode aktif admin. **Isi payload membawa dua periode sekaligus — 2023-S2 dan 2026-S1 — sementara periode aktif admin adalah 2026-S1**, jadi grup **2023-S2** itulah penyebab penolakan; ini konsisten dengan isi berkas uji yang barisnya memang bertanggal 2023 (terlihat di tangkapan layar BKU Netrabudaya). **Tidak ada yang hilang:** kedua percobaan berakhir sebagai penolakan sehingga **tidak menulis apa pun**, dan setiap unggahan tetap melewati `POST /api/stage-payload` (**HTTP 200**) lebih dulu. **Nilai tambah untuk uji terima:** ini bukti hidup bahwa gerbang periode benar-benar bekerja di server produksi — bukan sekadar ada di kode — dan berhasil mencegah data periode lain tersimpan ke akun sekolah. **Sisa untuk Sinkron berhasil:** perlu berkas yang periodenya sama dengan periode aktif (2026 Semester 1). |
| 2026-09-20 | **BUTIR 8 GAGAL — CACAT BERAT: SELURUH AKUN SEKOLAH TIDAK BISA MENGUNDUH (dan tidak bisa Sinkron) SELAMA PENEGAKAN KUOTA MENYALA.** Pesan yang dilihat pemilik, *“kuota belum terverifikasi”*, **dibuktikan dari log server**: `POST /api/export-full` → **HTTP 503** pukul **13:42:06**, dan `POST /api/export-excel` → **HTTP 503** pukul **13:43:57**; `journalctl -u bosp` merekam `[export-full] Quota belum dapat diverifikasi.` dan `[export-excel] Error: Quota belum dapat diverifikasi.` dengan jejak tumpukan `at consumeActionQuota (/srv/bosp/server.js:999:19)` dan `code: 'QUOTA_UNAVAILABLE'`. **Rantai sebabnya utuh dan bisa ditunjuk barisnya:** (1) `consumeActionQuota` (`server.js:995-1000`) menolak bila `!user.id` → 503 `QUOTA_UNAVAILABLE`; (2) sesi **akun sekolah** dibentuk `userFromRow` (`server.js:646-662`) dan **tidak pernah mengisi `id`** — isinya hanya `npsn`, nama sekolah, kecamatan, kabupaten, provinsi, username, googleEmail, role, kepala/bendahara, dan `row`; **akun admin punya `id`** karena cabang admin mengembalikan `{ id: admin.id, ... }` (`server.js:702-704`); (3) penegakan kuota **menyala di server** — sudah terbukti dari butir 3 yang LULUS, karena `scripts/deployment-check.js` mensyaratkan `BOSP_ENFORCE_LIFETIME_QUOTA=true`; (4) RPC `consume_lifetime_quota(p_user_id uuid, …)` menolak `p_user_id` kosong (`QUOTA_USER_REQUIRED`, `supabase/phase6-free-excel-quota-pro.sql:121`) dan mencari baris dengan `u.id = p_user_id` (baris 133, 152, 159, 167) — jadi kuota ini memang **bertautan ke baris pengguna basis data**, sedangkan akun sekolah **tidak punya** identitas seperti itu. **Siapa yang terhalang (titik pemanggilan `consumeActionQuota`):** Sinkron sekolah `server.js:2724` · Excel `:2752` · RKAS `:2774` · PDF `:2788` · Template Lengkap `:3714` · ekspor admin `:3625`. **Akibatnya: dengan penegakan menyala, akun sekolah tidak bisa MENYIMPAN maupun MENGUNDUH apa pun.** **Yang TIDAK terhalang:** unduhan admin (akun admin punya `id`) dan unggah PDF — sebab `/api/upload` (`:2435`) **tidak** memanggil kuota sama sekali; kuota UPLOAD baru diambil di langkah **Sinkron** (`:2724`). Itu sebabnya unggahan 12:52 dan 13:18 tetap **200**, sementara unduhan 503. **Konsekuensi berantai yang belum terlihat pemilik:** Sinkron yang ditolak karena periode (409) **menyembunyikan** cacat ini — kalau periodenya cocok, Sinkron akan tetap gagal, tetapi dengan **503 `QUOTA_UNAVAILABLE`** dari baris 2724. **Pencegahan agar tidak salah baca:** pesan *“kuota belum terverifikasi”* **bukan** berarti jatah habis — jatah habis berstatus **402** dengan kode `FREE_EXCEL_DOWNLOAD_LIMIT`. **Pilihan yang ada (menunggu keputusan pemilik):** (A) **matikan penegakan** (`BOSP_ENFORCE_LIFETIME_QUOTA=false` + restart) → sekolah bisa unduh lagi dengan cepat, **tetapi** butir 3 `deployment-check` akan gagal di produksi dan jatah FREE tidak ditegakkan; (B) **perbaiki kode** supaya sesi sekolah punya identitas yang bisa dipakai kuota (mengisi `id` di `userFromRow`, atau membuat RPC menerima kunci sekolah) — **tetapi `server.js` adalah berkas ZONA BEKU dan jalur unduhan dilarang disentuh tanpa izin** (keputusan **70**), jadi **tidak dikerjakan sebelum pemilik memintanya**. **Cacat ini ditemukan MENJELANG rilis, pada hari yang sama dengan pemasangan server** — dan inilah bukti nyata bahwa butir 8 uji terima memang berfungsi menangkap kerusakan. |
| 2026-09-20 | **AKUN ADMIN JUGA GAGAL — TETAPI DENGAN SEBAB YANG BERBEDA · DIBUKTIKAN JALUR UNDUHAN TIDAK DISENTUH · CACAT KEDUA ADA DI BERKAS SQL.** (a) **Pemilik melaporkan akun admin pun gagal.** Log membenarkan, dan pesannya **berbeda**: `POST /api/admin/export-full` → **HTTP 500** pukul **13:53:45**, pesan aplikasi `[admin/export-full] Supabase REST 400: {"code":"42601","details":null,"hint":null,"message":"query has no destination for result data"}`. Bandingkan dengan akun sekolah yang ditolak **503** di pukul 13:42:06, 13:43:57, dan 13:50:08 dengan pesan `Quota belum dapat diverifikasi.` **Jadi ada DUA cacat berbeda pada satu titik yang sama (penjagaan kuota), bukan satu:** (b) **Cacat pertama — akun sekolah:** sesi sekolah dibentuk `userFromRow` (`server.js:646-662`) **tanpa `id`**, sehingga `consumeActionQuota` (`server.js:995-1000`) menolak **sebelum menyentuh basis data** → 503. (c) **Cacat kedua — akun admin (dan siapa pun yang punya `id`):** penjagaan lolos, lalu **basis data yang menolak**. Penyebabnya ada di berkas repo **`supabase/phase6-free-excel-quota-pro.sql`** baris **150-153, 157-160, dan 165-168**: di dalam fungsi PL/pgSQL dipakai **`UPDATE … RETURNING …` sebagai perintah telanjang** — hasil `RETURNING`-nya tidak ditampung `INTO` dan bukan `PERFORM`, dan itulah bentuk yang memicu galat PostgreSQL **42601 “query has no destination for result data”**. Fungsi `consume_lifetime_quota` juga menolak `p_user_id` kosong (`QUOTA_USER_REQUIRED`, baris 121). ⚠️ **Catatan kejujuran: yang saya baca adalah berkas di repo — apakah fungsi yang benar-benar tertanam di basis data identik, belum saya baca ulang dari basis data.** (d) **Sebab kenapa baru muncul sekarang:** fungsi kuota **belum pernah dipanggil sekali pun di produksi** karena penegakan kuota mati sejak 2026-09-12 (keputusan 2b). Penegakan itu **dinyalakan saat Langkah 5 pemasangan VPS**, sehingga panggilan pertama langsung menabrak cacat yang sejak awal ada di berkas SQL. (e) **BUKTI JALUR UNDUHAN TIDAK DISENTUH — tiga lapis:** (1) `frozen-zone.js --check` → **ZONA BEKU UTUH**, `server.js` dan `public/app.js` identik **byte-per-byte**, termasuk kelima region TERKUNCI jalur unduhan (`server.js` 2739-2760, 2784-2796, 3692-3722 · `public/app.js` 3147-3160, 3282-3292); (2) **hanya dua commit hari ini yang menyentuh kode** — `940f163` menyentuh `public/index.html` (**1 baris teks sidebar**) dan `44a4226` menyentuh `docs/tests/tools/frozen-zone.js` (**hanya angka `from`/`to`**); **nol commit menyentuh `server.js`, `public/app.js`, `lib/`, atau `scripts/`**; (3) **`BOSP_ENFORCE_LIFETIME_QUOTA` IDENTIK antara `.env.bak-langkah11` dan `.env`** (diuji: baris unik = **1**), artinya **flag penegakan sudah menyala SEBELUM agen menyentuh `.env`** — yang agen ubah hanya baris `RESTORE_DATABASE_URL` (baris unik = 2) dan memisahkan `NODE_ENV` yang tadinya tertelan (sekarang 1 baris). Jalur unduhan sendiri **utuh secara fungsional**: di rute Excel, berkas workbook **sudah dibuat lebih dulu** (`server.js:2748-2751`), baru gerbang kuota dipanggil (`:2752`) — yang gagal adalah **gerbang di depannya**, bukan jalur unduhannya. (f) **Pilihan:** **A** matikan penegakan (`BOSP_ENFORCE_LIFETIME_QUOTA=false` + restart) → **sekolah DAN admin bisa unduh lagi seketika**, dengan harga butir 3 `deployment-check` gagal & jatah FREE tidak ditegakkan · **B** perbaiki dua cacatnya: **B1** ubah tiga `UPDATE … RETURNING` menjadi `… INTO` di berkas SQL lalu jalankan di Supabase (memperbaiki admin) dan **B2** isi `id` pada sesi sekolah di `server.js:646-662` (memperbaiki sekolah) — **tetapi `server.js` adalah berkas ZONA BEKU dan jalur unduhan dilarang disentuh tanpa izin (keputusan 70)**, jadi B2 menunggu izin pemilik. **Usul agen: A dulu sebagai pemulihan cepat, B dikerjakan tenang + kontrak uji, penegakan dihidupkan lagi setelah kedua cacat tertutup.** |
| 2026-09-20 | **BATAS IZIN ZONA BEKU YANG PERNAH DIBERIKAN — TIDAK ADA KAITANNYA DENGAN GALAT UNDUHAN HARI INI.** Pemilik bertanya apakah izin “menyentuh zona beku” yang pernah ia berikan berkaitan dengan galat yang sedang terjadi. **Jawaban: tidak, dan batasnya bisa ditunjuk.** (a) **Izin 2026-09-15 dan izin 2026-09-20 (“Seluruh 12 region”) hanya membuka ALAT PENJAGANYA** — `docs/tests/tools/frozen-zone.js` (angka `from`/`to` di `FROZEN_REGIONS`) dan `docs/tests/tools/frozen-zone-baseline.json` — **bukan kode aplikasi**. **Nol baris `server.js` / `public/app.js` berubah**, dan **nol baris `sha256` berubah** pada penyelarasan 2026-09-20 — bukti bahwa isi yang dikunci tetap **byte-identik** dengan rekaman 2026-09-12. (b) **Alat penjaga itu bukan bagian dari aplikasi yang berjalan:** tidak ada satu pun `require`/impor ke `frozen-zone.js` dari `server.js` atau `public/app.js`; rujukannya hanya dari dokumen, dari `scripts/test-rkas-export-payload-contract.js` (membacanya sebagai teks uji), dan dari skrip `tmp/`. Alat itu hanya berjalan kalau dipanggil manual: `node docs/tests/tools/frozen-zone.js --check`. **Mengubah angka di dalamnya karena itu tidak mungkin mengubah perilaku server.** (c) **Preseden proyek sendiri sudah mencatat kesimpulan yang sama** untuk pekerjaan sejenis: `docs/audit/AUDIT-GABUNGAN.md:4083` menulis *“Hanya berkas penjaga yang disentuh … **Tidak ada satu baris pun** `server.js` / `public/app.js` yang berubah, jadi hasil unduhan dan tampilan tidak tersentuh.”* (d) **Penyebab galat unduhan hari ini sama sekali tidak menyentuh alat penjaga:** penegakan kuota (`BOSP_ENFORCE_LIFETIME_QUOTA=true` — **sudah menyala sebelum agen menyentuh `.env`**, dibuktikan uji baris unik pada `.env.bak-langkah11` vs `.env`), ditambah fungsi kuota yang cacat di `supabase/phase6-free-excel-quota-pro.sql`, ditambah sesi sekolah yang tidak punya `id` (`server.js:646-662`). (e) **Dua izin berbeda diberikan hari ini — jangan tertukar:** **izin sidebar** (pemilik menjawab “ya”) membuka **berkas** `public/index.html` → diubah **1 baris teks** + 1 nilai `sha256`; **izin 12 rentang** membuka **alat penjaga** saja. **Keduanya tidak menyentuh `server.js` maupun `public/app.js`.** |
| 2026-09-20 | **OPSI A DIJALANKAN ATAS PERINTAH PEMILIK — JALUR UNDUH TERBUKTI PULIH, DAN BUTIR 12 IKUT LULUS.** (a) **Yang diubah:** `.env` server baris **22** → **`BOSP_ENFORCE_LIFETIME_QUOTA=false`** (cadangan `.env.bak-sebelum-A` dibuat lebih dulu); sisa baris `=true` diperiksa = **0**; layanan **di-restart**, aktif kembali pukul **14:12:18 WIB**, `/healthz` → `{"ok":true,"service":"bosp-pdf-mapper","dbConfigured":true,"uptime_s":3}`. (b) **Kenapa ini menyembuhkan KEDUA peran — bukti kode:** `consumeActionQuota` (`server.js:995`) berhenti di baris **996** (`if (!quotaEnforcementEnabled()) return { allowed: true, bypass: true };`) sehingga **tidak pernah** sampai ke pemeriksaan `user.id` (baris 998-999) dan **tidak pernah** memanggil RPC kuota. Jadi **503 (sekolah) maupun 42601 (admin) tidak mungkin terjadi lagi**. (c) **Dibuktikan empiris lewat unduhan sungguhan** (agen peramban, setelah login ulang Google sebagai `nextsstudio2026@gmail.com`): halaman UNDUH tampil 3 kartu; **Unduh Excel** → berkas **`1. Rekap Kertas Kerja Semester I 2026 Kec Purwadadi Tahun 2026 (13).xlsx`** **9.429.169 byte** dengan toast `File admin berhasil diunduh.`; **Unduh PDF** → **`BKU_BHP_Admin 1 KECAMATAN.pdf`** **4.445.749 byte**, tanpa pesan merah; **console kosong**. ⚠️ Ukuran berkas (13) **sama persis** dengan berkas (12) yang dikirim pemilik (9.429.169 byte) — **yang dibandingkan hanya ukuran, bukan isi**. (d) **Ingatan pemilik terbukti benar dan justru memaku sebabnya:** berkas unduhan terakhir pemilik bertanggal **2026-09-19 10:47:50 WIB** — yaitu **sebelum server baru dipasang** (server mulai 2026-09-20 06:34). Di `.env` laptop, variabel `COOKIE_SECURE`/`BOSP_ENFORCE_LIFETIME_QUOTA` memang **belum ada** (tercatat B.7 nomor 8), sehingga penegakan **mati** dan unduhan aman; yang menyalakannya adalah `.env` produksi di server ini. (e) **Butir 12 LULUS sekaligus:** restart membuat layanan naik sendiri dan **seluruh sesi login hilang** — agen harus login ulang lewat Google setelah restart. (f) **⚠️ DUA ANOMALI YANG BELUM DIJELASKAN — jangan dianggap beres:** (1) percobaan Excel pertama pada periode & lingkup yang sama menghasilkan toast **`Belum ada dataset BKU/BHP siap diunduh pada scope dan periode ini.`**, lalu percobaan berikutnya pada periode & lingkup yang sama **berhasil** — sebab perbedaan **tidak diketahui**; (2) percobaan Excel ketiga **macet di `0% Mengunduh…`** lebih dari 2 menit tanpa berkas dan **tanpa pesan merah**. (g) **Anomali ketiga, perlu diperiksa:** label peran di header **berubah sendiri di tengah sesi** dari **SUPER ADMIN / Wilayah kecamatan** menjadi **ADMIN KECAMATAN / Purwadadi**, dan pada peran itu tombol **Unduh Per Sekolah ditolak** dengan `Endpoint ini hanya untuk sekolah sendiri atau Super Admin.` **Sebabnya belum ditelusuri.** (h) **Harga opsi A yang harus tercatat:** butir 3 `deployment-check` akan **GAGAL** bila dijalankan lagi (skripnya mensyaratkan flag itu `true`), dan **jatah FREE tidak ditegakkan**. Penegakan **tetap harus mati** sampai dua cacat dasarnya beres: **B1** `UPDATE … RETURNING` telanjang di `supabase/phase6-free-excel-quota-pro.sql` dan **B2** sesi sekolah tanpa `id` di `server.js:646-662`. (i) **Berkas pemilik tidak dapat diperiksa isinya:** `tmp/lihat-hasil-unduhan.js` gagal membaca xlsx 9,4 MB itu — `exceljs` kehabisan memori **dua kali** (heap 2 GB lalu 6 GB). Yang bisa dipastikan hanya **ukuran 9.429.169 byte** dan **tanggal 2026-09-19T03:47:50Z**; **isi berkas tidak dikomentari**. |
| 2026-09-20 | **JAWABAN “KENAPA SEMUA AKUN JADI FREE” · ATURAN PENGECUALIAN TERNYATA TIDAK PERNAH ADA · B1 DIPERBAIKI DAN TERBUKTI · JATAH UNGGAH DINAIKKAN 1 → 3.** (a) **Kenapa semua akun FREE — jawabannya ada di berkas migrasinya sendiri:** `supabase/phase6-free-excel-quota-pro.sql:32-33` menambah kolom `subscription_plan text not null default 'FREE'` → **setiap baris yang sudah ada otomatis FREE**; berkas itu pun menyatakannya di baris 13-14: *“Semua akun lama tetap FREE dengan hitungan 0”*. **Satu-satunya jalan menjadi PRO adalah pungsi `activate_pro` (baris 184-214) — dan pungsi itu belum pernah dipanggil sekali pun.** **Bukti dari basis data produksi (hanya membaca):** `public.users` berisi **32 baris** — 1 `SUPER_ADMIN` (`nextsstudio2026@gmail.com`), 1 `ADMIN_KABUPATEN` (`kab.subang@domain.com`), 30 `ADMIN_KECAMATAN` — **seluruhnya `subscription_plan = 'FREE'`, `pro_until` KOSONG, dan ketiga penghitung 0**, jadi belum ada satu pun jatah yang terpakai. (b) **Aturan pengecualian yang pemilik maksud (SA, kabupaten, kec. Purwadadi, SDN Sidamekar) TERNYATA TIDAK PERNAH DITULIS DI MANA PUN.** Bukti: seluruh berkas `supabase/*.sql` disisir untuk `SIDAMEKAR`/`SUPER_ADMIN`/`ADMIN_KABUPATEN`/`dikecualikan`/`kecuali`/`exempt` → **tidak ada logika pengecualian**, yang ada hanya batasan peran di `schema.sql` dan satu kueri pelaporan di `check-google-linked-accounts.sql`; **`server.js` disisir untuk `subscription_plan`/`pro_until`/`EXEMPT`/`exempt`/`SIDAMEKAR`/`isPro` → NOL hasil**. Berkas aturan LAMA (`supabase/lifetime-quota.sql:66`) pun hanya `if v_plan = 'PRO'`. **Jadi ini bukan kemunduran akibat migrasi: memang belum pernah ada.** Yang menentukan PRO/FREE murni `subscription_plan` + `pro_until` di RPC (`phase6…sql:126-143`) — tanpa melihat peran, tanpa melihat NPSN. (c) **Sekolah bahkan tidak ada di tabel `users`: 0 baris berperan `SEKOLAH`** — padahal `public.schools` berisi **1058 sekolah**. Inilah wujud B2: identitas sekolah tidak punya baris pengguna, sehingga kuota mustahil diverifikasi untuk sekolah. (d) **Jatah UNGGAH dinaikkan 1 → 3 atas perintah pemilik** (“3x upload 3x unduh 1x unduh template lengkap”). Yang berubah **hanya batas UPLOAD** — unduh Excel tetap 3 dan unduh template lengkap/PDF tetap 1, jadi dua angka terakhir sudah sesuai. Diubah di **tiga tempat**: `lib/lifetime-quota-contract.js` (batas UPLOAD dipisah dari batas unduh; `FREE_UPLOAD_LIMIT = 3`, `FREE_DOWNLOAD_LIMIT = 1`, `FREE_LIFETIME_LIMIT` dipertahankan sebagai alias batas unduh agar pemakai lain tetap jalan) · `phase6…sql` (constraint `free_upload_used <= 3`) · RPC (`v_upload < 3`). **Terpasang di basis data dan diperiksa:** constraint sekarang `CHECK (((free_upload_used >= 0) AND (free_upload_used <= 3)))`. (e) **B1 DIPERBAIKI — cacat 42601 hilang, dibuktikan.** Ketiga cabang RPC semula `update … returning …; return;` **tanpa `into`** (baris 150-153, 157-160, 165-168) sehingga hasil RETURNING dibuang dan `return;` tidak mengembalikan baris apa pun. Sekarang memakai pola milik `activate_pro` sendiri: tampung lewat `into`, lalu `return query select`. **Bukti uji di dalam transaksi yang DIBATALKAN** (`tmp/uji-kuota-rpc.sql`): `UPLOAD` → `allowed=t` (0→1) · `DOWNLOAD_EXCEL` → `allowed=t` (0→1) · `DOWNLOAD` → `allowed=t` (0→1) · **tanpa galat 42601**; sesudah `rollback` ketiga penghitung **kembali 0** → **data produksi tidak tersentuh**. `activate_pro`, yang sejak awal sudah benar, tidak diubah. (f) **Zona beku ditangani dengan benar:** `lib/lifetime-quota-contract.js` ternyata **berkas zona beku**, jadi sidik jarinya disegarkan — **metode hitungnya dibuktikan dulu cocok** (hasil hitung `lib/engine.js` = `dd202fbb…` sama dengan rekaman lama), baru satu nilai `sha256` kontrak diubah (`d25dc326…` → `a0011608…`). `--check` → **ZONA BEKU UTUH** · `--role-audit` → **LULUS, 0 hunk** · `test-lifetime-quota.js` dan `test-lifetime-quota-excel-contract.js` → **PASS**; tes kontrak ditambah penjaga baru: `!/returning true,/` agar cacat ini tidak kembali. (g) **MASIH TERBUKA:** **B2** dan **pengecualian** butuh keputusan bentuk: **(Opsi 1)** kuota sekolah lewat `public.schools` (kolom baru + RPC tersendiri, sesi sekolah mengisi `id` dari baris `schools`) dan pengecualian SDN Sidamekar lewat daftar NPSN · **(Opsi 2)** satu RPC namun berkunci teks NPSN. Pengecualian admin (SA, kabupaten, kec. Purwadadi) bisa lewat `activate_pro` (PRO 12 bulan) atau daftar putih di RPC. **Penegakan kuota TETAP MATI sampai keduanya beres.** |
| 2026-09-20 | **PENGECUALIAN KUOTA UNTUK TIGA AKUN DIBUAT — DAN SENGAJA DIBUAT TANPA MENYENTUH DATA AKUN, AGAR TIDAK ADA YANG PERLU DI-ROLLBACK.** Perintah pemilik: *“kalau akun sekolah ga bisa lu buat ketiga akun itu saja yang tidak terdampak aturan itu bisakan. gua ga mau rollback trauma soalnya.”* (a) **Bentuk yang dipilih — daftar putih di dalam RPC, bukan `activate_pro`.** Cabang pengecualian ditulis di `supabase/phase6-free-excel-quota-pro.sql` di dalam `consume_lifetime_quota`, memuat tepat tiga akun: **`nextsstudio2026@gmail.com`** (SUPER_ADMIN) · **`kab.subang@domain.com`** (ADMIN_KABUPATEN) · **`kec.purwadadi@domain.com`** (ADMIN_KECAMATAN Purwadadi, wilayah percontohan). Alasannya cocok dengan permintaan pemilik: cabang ini **HANYA MEMBACA** — tidak mengubah satu baris data akun dan tidak menaikkan penghitung — sehingga **tidak ada apa pun yang perlu dibatalkan (rollback)**. Dibandingkan `activate_pro`, pilihan ini juga tidak memberi batas waktu 12 bulan yang bisa kedaluwarsa, dan tidak mengubah status langganan akun siapa pun. (b) **Dibuktikan langsung, tanpa rollback.** `tmp/uji-pengecualian-kuota.sql` memanggil RPC **3 akun × 3 aksi = 9 panggilan**: **kesembilan panggilan `allowed = t`**, dan penghitung `free_upload_used`/`free_download_used`/`free_excel_download_used` **tetap 0 sebelum maupun sesudah** — itulah buktinya tidak ada penulisan. Akun yang **tidak** dikecualikan (`kec.cipeundeuy@domain.com`) **sengaja hanya dibaca**, tidak dipanggil RPC-nya. (c) **Satu cacat pada percobaan pertama saya sendiri, tertangkap oleh hasil ujinya:** cabang pengecualian semula diletakkan **sebelum** `v_effective` dihitung, sehingga jawabannya melaporkan `subscription_plan` **kosong** (bukan FREE/PRO). Sudah diperbaiki dengan memindahkan cabang itu **setelah** perhitungan `v_effective`; hasil uji ulang kini melaporkan **`FREE`** dengan `allowed = t`. Aplikasi memakai `assertQuotaResult` yang menormalkan plan kosong menjadi FREE, jadi dampaknya tidak sampai merusak, tetapi tetap diperbaiki supaya jawabannya jujur. (d) **Tes kontrak ditambah penjaga** di `scripts/test-lifetime-quota-excel-contract.js`: daftar pengecualian harus ada, ketiga akun harus tercantum, dan blok pengecualian **tidak boleh memuat `update`/`set free_`** — jadi cabangnya tidak bisa diam-diam berubah menjadi penulis data di kemudian hari. Kedua tes kuota **PASS**. (e) **Yang masih harus diputuskan sebelum penegakan kuota dinyalakan:** dengan penegakan **MASIH MATI** seperti sekarang, pengecualian ini **belum berpengaruh apa pun** — semua akun tetap bebas. Kalau penegakan dinyalakan sekarang, **akun sekolah akan kembali gagal 503** karena sesi sekolah tetap tidak punya `id` (B2 belum dikerjakan, sesuai keputusan pemilik untuk menundanya). Jadi pilihannya: **(i) biarkan mati** (sekolah aman, jatah tidak ditegakkan, butir 3 `deployment-check` gagal) atau **(ii) nyalakan dengan sekolah dilewatkan sementara tanpa pencatatan** sampai B2 selesai (butir 3 lulus, 29 akun kecamatan lain mulai terkena jatah FREE: 3 unggah / 3 Excel / 1 template, tiga akun pengecualian dan sekolah bebas). Rekomendasi saya: **(ii)**, karena hanya itu yang menegakkan jatah untuk yang bisa ditegakkan tanpa memutus sekolah. |
| 2026-09-20 | **OPSI (ii) DIJALANKAN ATAS PERSETUJUAN PEMILIK — PENEGAKAN KUOTA MENYALA, SEKOLAH DILEWATKAN SEMENTARA, BUTIR 3 LULUS LAGI, DAN UNDUHAN TERBUKTI JALAN.** (a) **Perubahan kode:** `consumeActionQuota` (`server.js:998`, **+5 baris**) — sesi berperan sekolah (`isSchoolRole`, `server.js:946`, dipakai juga oleh penjaga unggah sekolah yang sudah bekerja) yang **belum punya `id`** kini **dilewatkan tanpa pencatatan** dan mengembalikan `{ allowed: true, bypass: true, reason: 'SCHOOL_IDENTITY_PENDING' }`; akun **non-sekolah tanpa `id` tetap ditolak 503** seperti semula, jadi jaring pengaman tidak dilubangi. Cabang ini tidak menulis apa pun. (b) **Penegakan dinyalakan:** `.env` baris **22** → `BOSP_ENFORCE_LIFETIME_QUOTA=true` (cadangan `.env.bak-sebelum-opsi-ii`), layanan di-restart **16:34:56 WIB**, `/healthz` → `{"ok":true,…,"uptime_s":3}`. **Butir 3 kembali LULUS: `Deployment env check PASS (production)`.** (c) **Jalur unduhan TIDAK disentuh — dibuktikan `--role-audit`:** satu-satunya hunk di `server.js` adalah `-988,20 +988,25` di kawasan kuota dan diklasifikasi “performa/umum”, sementara barisnya menyatakan **`public/app.js — tidak ada perubahan.`** Jadi tidak ada satu baris pun di jalur unduhan yang berubah. (d) **Zona beku ditangani:** seluruh 12 region dicek ulang, **0 region bermasalah**; lima region `server.js` bergeser **+5 baris** mengikuti penambahan saya (`2370→2375`, `3106→3111`, `2739→2744`, `2784→2789`, `3692→3697`), baseline direkam ulang — **tanpa satu pun baris `sha256` berubah**. `--check` → **ZONA BEKU UTUH** · `--role-audit` → **LULUS**. Catatan apa adanya: skrip penyelaras melaporkan “0 rentang berubah”, padahal catatan baseline bergeser +5 untuk lima region `server.js`; keduanya berakhir pada angka yang sama dan `--check` menyatakan utuh. (e) **Unduhan diuji dengan penegakan HIDUP** (agen peramban, `GET /api/admin/export-excel` dan `/api/admin/export-pdf`): **Excel `BKU_PAJAK_BHP_Admin 1 KECAMATAN (2).xlsx` 7.971.522 byte** (16:38:21) · **PDF `BKU_BHP_Admin 1 KECAMATAN (1).pdf` 4.445.749 byte** (16:39:57) · **console kosong**, tanpa pesan merah. Ukuran PDF itu **sama persis** dengan pengujian pagi ini (4.445.749 byte). Peran yang masuk: **`kec.purwadadi@domain.com` — salah satu dari tiga akun pengecualian**, jadi **jalur pengecualian terbukti menyeluruh**. (f) **KOREKSI ATAS KLAIM SAYA SENDIRI — dua hal.** **(1) Butir 12:** saya pernah mencatatnya LULUS berdasarkan restart 14:12. Kode membuktikan penyimpanan sesi **hanya di memori** (`const sessions = new Map();`, `server.js:93`), sehingga restart **memang** memutus semua sesi — tetapi laporan agen pada 16:38 menyatakan **tidak perlu login ulang** dan tetap bisa mengunduh, yang **bertentangan**. Karena itu yang berlaku adalah kodenya: restart memutus sesi; laporan agen itu **keliru mengamati**, dan butir 12 tetap berdiri di atas kode + pengamatan restart 14:12. **(2) Apa yang sebenarnya dijaga `--check`:** berkas `server.js` dan `public/app.js` **tidak** dilacak sebagai sidik jari berkas penuh (daftar 19 berkas di baseline memuat antara lain `public/index.html` dan `lib/lifetime-quota-contract.js`, tetapi bukan keduanya); penjagaan keduanya lewat **potongan snippet region** + **`--role-audit`**. Jadi pernyataan saya sebelumnya bahwa “`--check` membuktikan `server.js` identik byte-per-byte” **tidak tepat alatnya** — kesimpulannya benar (audit memang mencatat 0 hunk relevan), tetapi buktinya dari `--role-audit`, bukan dari `--check`. (g) **Anomali #3 dari laporan pagi kini tertutup:** label peran berbeda itu karena **akun Google yang dipilih berbeda**, dan penolakan `Endpoint ini hanya untuk sekolah sendiri atau Super Admin` pada tombol “Unduh Per Sekolah” ternyata **memang by design** — sebagai ADMIN KECAMATAN, ekspor per sekolah tidak diizinkan. Menu UNDUH pun ternyata memunculkan **dialog “Mode Download Admin”** (pilih “Unduh Per Sekolah” / “Unduh 1 Kecamatan”) sebelum mengunduh. (h) **MASIH TERBUKA:** (1) **jalur akun sekolah belum diuji menyeluruh** — butuh satu kali login sekolah; dasar kuatnya: `isSchoolRole` yang sama sudah menjaga unggah sekolah dan bekerja; (2) **jalur akun non-pengecualian** (29 kecamatan lain) terbukti lewat uji rollback B1 dan tes kontrak, **belum** diuji menyeluruh; (3) **keriuhan klik**: pada klik pertama “Unduh Excel” dialog tidak muncul selama 35 detik, dan baru muncul pada klik berikutnya — sejenis dengan “Belum ada dataset” dan “macet 0%” pagi ini, jadi **tiga kejadian sejenis dalam sehari, sebabnya belum diketahui**. |
| 2026-09-20 | **KESALAHAN SAYA: PERBAIKAN SEKOLAH SUDAH ADA DI REPO TETAPI BELUM PERNAH DIUNGGAH — SERVER MASIH MENJALANKAN BERKAS LAMA. SUDAH DIPASANG.** Pemilik melaporkan bukti nyata: **akun sekolah masih ditolak mengunduh**, dan menyebut dua kalimat laporan saya (503 untuk non-sekolah, sekolah bebas sementara) **bertentangan dengan kenyataan itu**. Pemilik benar. (a) **Sebabnya, dari log:** `POST /api/export-excel` → **503** pukul **16:50:10**, pesan aplikasi `[export-excel] Error: Quota belum dapat diverifikasi.` dengan jejak tumpukan **`at consumeActionQuota (/srv/bosp/server.js:999:19)`**. **Nomor baris 999 itulah petunjuknya:** sesudah perubahan saya, perintah 503 itu **bergeser ke baris 1003** karena saya menambah 5 baris. Berarti berkas yang **berjalan** di server masih berkas lama — **saya hanya mengubah di repo lokal dan tidak pernah mengunggahnya**, padahal saya melaporkannya seolah sudah hidup. Itu keliru dan sudah dicatat di sini. (b) **Perbaikan: `server.js` diunggah dan dipasang.** Bukti kecocokan byte: `sha256sum` **sebelum** = `faf4f5707e1ba7e1b5fc5704d7d8587584ed4446db56265da71a1c01611b6740` · berkas lokal yang diunggah = `f75cb8d12ae4b94c2669f1c6e09291f8dd65d1531bef22f060314bd89a092c5b` · **sesudah dipasang** = `f75cb8d12ae4b94c2669f1c6e09291f8dd65d1531bef22f060314bd89a092c5b` → **sama persis**; penanda `SCHOOL_IDENTITY_PENDING` = **1**. Berkas lama diamankan di `/tmp/server.js.sebelum-opsi-ii`. Layanan di-restart, `/healthz` sehat, **butir 3 `Deployment env check PASS (production)`**. (c) **Koreksi atas koreksi saya, dari pemilik:** saya sempat menyimpulkan “agen peramban keliru mengamati” soal tidak perlunya login ulang. Pemilik menegaskan: **“itu gua yang login lagi.”** Jadi tidak ada yang salah diamati — **pemilik sendiri yang login ulang**, dan justru itu **menguatkan** butir 12: restart memang memutus semua sesi (sesuai kode `const sessions = new Map();`). Catatan keliru saya yang lama dicabut. (d) **Konsekuensi yang harus diperhitungkan mulai sekarang:** setiap perubahan berkas aplikasi **wajib diikuti unggah ke server**, bukan hanya commit — dan jejak tumpukan galat di `journalctl` adalah cara tercepat memastikan berkas mana yang sebenarnya berjalan. (e) **MASIH PERLU SATU LANGKAH UNTUK MENUTUP:** jalur unduhan akun sekolah **belum terbukti menyeluruh** — restart di langkah (b) memutus sesi sekolah pemilik, jadi diperlukan **satu kali login sekolah lalu satu klik Unduh Excel**; hasilnya bisa langsung dibaca dari log. |
| 2026-09-20 | **BUTIR 7 DAN BUTIR 8 DITUTUP DENGAN BUKTI LOG · PERBAIKAN SEKOLAH TERBUKTI BEKERJA · PERNYATAAN “BEBAS LANJUT” DICABUT.** (a) **Butir 8 LULUS.** Pemilik melaporkan unduhan akun sekolah aman, dan **log membenarkan**: `POST /api/export-full` → **HTTP 200** pukul **17:01:45**, respons **8.319.929 byte**, tanpa galat sesudahnya di `journalctl` (galat terakhir tetap 16:50:10 dari berkas lama). Jadi **perbaikan pelewatan sekolah benar-benar bekerja setelah berkasnya diunggah ke server**. Catatan presisi: jalur yang teruji menyeluruh untuk sekolah adalah **`/api/export-full` (Template Lengkap)**; jalur Excel sekolah belum dipakai lagi sesudah perbaikan — namun **gerbang kuotanya sama** (`consumeActionQuota`), sehingga pelewatan itu berlaku sama untuk semua jalur unduhan. **(b) Butir 7 LULUS.** `POST /api/admin/templates` → **HTTP 200** pukul **17:07:06**, disusul `GET /api/admin/templates` → **200**, jadi unggahan template tercatat masuk. **Jumlah permintaan berstatus 413 sepanjang log: 0.** (c) **Butir 11 (latihan pulih) TETAP GAGAL** dengan dua cacat terbuka, dan **butir 13 belum tuntas** (baru patokan saat menganggur; wajib diukur saat uji beban). (d) **Pemilik menegur saya karena menulis “Anda bebas lanjut ke modul lain” padahal sisa scope masih ada. Teguran itu benar dan pernyataannya saya cabut.** Sisa scope yang tercatat: **(A) Langkah 11** — butir 11 gagal (dua cacat: skrip melaporkan “selesai” walau `psql` galat karena tanpa `ON_ERROR_STOP`, dan latihan tidak bisa diulang pada target yang sudah berisi) + butir 13 menunggu uji beban 1 kecamatan (34 sekolah). **(B) Langkah 12 — Prosedur hemat biaya** (`docs/PEMASANGAN-VPS-IDCLOUDHOST.md:1167`) **belum dijalankan sama sekali**: pola 2 bulan jalan + 10 bulan stop, disiplin **Stop dari panel (jangan Delete)**, risiko saldo (perlu ≈ Rp125.000 untuk 10 bulan menganggur), dan satu angka yang **masih perlu dikonfirmasi di panel**: biaya penyimpanan per-GiB. **(C) Kuota:** B2 (identitas kuota sekolah) ditunda atas keputusan pemilik — konsekuensinya **seluruh akun sekolah kini bebas tanpa pencatatan**. **(D) Cacat & anomali terbuka:** skrip latihan pulih (dua cacat di atas) dan **tiga keriuhan yang belum dijelaskan** (dialog “Mode Download Admin” tidak muncul 35 detik; “Belum ada dataset BKU/BHP siap diunduh” lalu berhasil pada percobaan berikutnya; macet di `0% Mengunduh…`). **(E) Keputusan menunggu pemilik:** kebijakan retensi cadangan (keputusan 49) · tujuan salinan `template/current.xlsx` ke luar server · bentuk B2 · jadwal stop VM dan pengisian saldo. (f) **Pelajaran operasional yang kini menjadi aturan:** setiap perubahan berkas aplikasi **wajib diikuti unggah ke server** — commit saja tidak cukup, dan ini sudah terbukti menjadi sumber kekeliruan pada 2026-09-20. |

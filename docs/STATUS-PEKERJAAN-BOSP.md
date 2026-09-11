# STATUS PEKERJAAN BOSP — DAFTAR SCOPE/STEP UNTUK VALIDASI

Tanggal: 2026-09-11
HEAD saat dokumen ini dibuat: `1b905a8`
Cakupan: seluruh scope/step di `BOSP-PROJECT-CANONICAL-PLAN.md` (blueprint) dan
`docs/SCOPE-GABUNGAN-BOSP.md`.

Dokumen ini **bukan dokumen scope baru** dan bukan pengganti blueprint. Isinya murni daftar
scope/step beserta status yang tercatat, plus pertentangan antar-catatan yang perlu diputuskan
pemilik project. Tidak ada item baru yang ditambahkan di sini.

## Cara membaca

Status diambil **apa adanya** dari dokumen, lalu diseragamkan ke lima label berikut supaya bisa
dibandingkan. Kalau satu item punya catatan yang berbeda di dua tempat, statusnya diberi tanda
⚠️ dan nomor kontradiksinya, bukan dipilih diam-diam.

| Label | Arti |
|---|---|
| **LOCKED** | Dikunci sebagai aturan/keputusan; tidak diubah tanpa keputusan pemilik |
| **DONE** | Selesai dan bukti disebutkan (commit / nama test / berkas bukti / verifikasi user) |
| **IN PROGRESS** | Sebagian sudah terpasang, sebagian belum |
| **PENDING** | Belum dikerjakan / belum dimulai |
| **BLOCKED** | Terhalang sesuatu di luar kendali sesi pengerjaan |
| **DIBATALKAN** | Sengaja tidak dikerjakan atas keputusan |

## Ringkasan jumlah

| Status | Jumlah item | Catatan |
|---|---:|---|
| LOCKED | 6 | Konsep + aturan + alat penjaga |
| DONE | 53 | 7 di antaranya buktinya tipis atau tidak disebutkan (bagian H.1) |
| IN PROGRESS | 3 | 1 di antaranya bertentangan dengan catatan lain |
| PENDING | 12 | 5 di antaranya butuh keputusan pemilik |
| BLOCKED | 3 | 1 di antaranya sudah selesai lewat jalur lain |
| DIBATALKAN | 4 | 1 di antaranya masih didaftarkan sebagai rencana kerja |
| **Kontradiksi** | **14** | Bagian G — inilah yang perlu divalidasi lebih dulu |

Total item yang terdaftar: 81.

---

## A. LOCKED

| id | Scope/step | Bukti |
|---|---|---|
| LOCK-1 | Keputusan konsep: role/scope, perilaku tab, rekap, riwayat ringkas, label BHP (5 area) | blueprint baris 125 |
| LOCK-2 | Aturan batas role R1/R2 | `7e7e99f`; `frozen-zone.js --role-audit` |
| LOCK-3 | Aturan izin perubahan (§4-E) | `frozen-zone.js --check` |
| LOCK-4 | Alat penjaga zona beku & role | `7e7e99f`; `docs/tests/tools/frozen-zone.js` |
| LOCK-5 | Aturan RO dikunci + 3 assertion diselaraskan | `test-stage1-ro-aggregate-contract`; "suite 37/37" |
| LOCK-6 | Keputusan user atas sisa scope | blueprint baris 597–609 |

## B. DONE

### B.1 Roadmap STEP 0–8 (blueprint §3.2 / §6)

| id | Scope/step | Bukti |
|---|---|---|
| STEP 0 | Baseline dan kontrak | Web root 200, baseline syntax/test, user-confirmed admin testing |
| STEP 1 | Rekap semua sekolah + konteks riwayat | `11064ca`, `test-history-summary`, `test-history-cross-tab` |
| STEP 2 | Kontrak data agregat regional | `95a0630` + contract test regional |
| STEP 3 | Agregasi/susunan BKU-RO-BHP **dan** filter manual + role matrix ⚠️ (K9) | `c0d298b`, `6257091`; contract/isolation/auth/hydration/role tests; `docs/tests/evidence/shots/STEP3-findings-2026-09-03.md` |
| STEP 4 | Pencarian/filter role **dan** UI BKU/BHP admin ⚠️ (K9) | Contract + browser read-only Sekolah/Kec/Kab/Super Admin PASS |
| STEP 5 | UI BKU/BHP admin **dan** metadata sumber dana + ARKAS year-only ⚠️ (K9) | `52586b9`; contract test; browser ARKAS 331 baris |
| STEP 6 | Grafik akun sekolah | `86cc6f2`–`b5c72dc`; audit lintas role/viewport PASS; `step3/s6d_*.png` |
| STEP 7 | Tema gelap semua tab | `658a2d7`, `00a979d`; audit light+dark PASS |
| STEP 8 | Regression/E2E final STEP 6–8 | `docs/audit/AUDIT-GABUNGAN.md`; contract terfokus PASS |

### B.2 Perbaikan bug jalur riwayat

| id | Scope/step | Bukti |
|---|---|---|
| BUG-A | Kolom kode jalur riwayat kosong | `ecf5888`; `test-transaction-rows.js` 28/28; `riwayat-verify-2026-09-10b/FINDINGS.md` |
| BUG-B-F3 | Fase 3 — daftar sekolah tidak menyusut | verifikasi browser (panah BKU 1→6) |
| BUG-B-F4 | Fase 4 — pisah pager baris vs pager sekolah | `#school-pager`/`#view-school-pager` + `hideSchoolPager()` |
| BUG-B-F5 | Fase 5 — kolom pencarian tidak terisi otomatis | `01a04ef` |
| BUG-B-X1 | Nama sekolah aktif di sebelah judul tabel | `01a04ef` |
| BUG-B-X2 | `/api/sheet/RO` tidak melewatkan daftar sekolah | `01a04ef` |
| BUG-C-a | Tabel kosong setelah refresh | terverifikasi browser 2026-09-10 |

### B.3 Pager, unduhan, dan kerapian (2026-09-10)

| id | Scope/step | Bukti |
|---|---|---|
| PAG-COV | Pager di semua tab data + hilangkan tabel tab lama | verifikasi browser, 0 console error |
| PAG-LOAD | Penanda `Memuat …` saat pindah tab | verifikasi browser |
| PAG-TTL | TTL cache regional 30 detik → 5 menit | pengukuran hangat BKU 598 ms…SPTJM 347 ms |
| PAG-TEXT | Teks bawaan "Menampilkan 0 dari 0 sekolah" | `hideSchoolPager()` mengosongkan `#view-page-info` |
| DL-PROG | Tahapan progres unduhan 1%–100% | `cf35a3f`; payload byte-identik |
| DL-DEAD | Cabang mati `switchModule` dirapikan | `cf35a3f` |
| FZ-NARROW | Zona beku dipersempit ke 3 region presisi (total 7 region) | region `app.js` 3 wilayah |
| PDF-BTN | Tombol "Unduh PDF" toolbar editor dihapus | `26e97a8` |
| TSTPATH | `test-deployment-contract` path diperbaiki | `5f13420` |
| TPLBIN | Biner template admin tertunda di-commit | `8d75851` |
| EVID | Bukti browser direkam | `d2f582a` |
| DOC-CONS | Konsolidasi dokumen + pembersihan | `6b3902b`; `docs/arsip/PEMBERSIHAN-2026-09-10.md` |

### B.4 Unduhan Excel PAJAK & aturan RO (2026-09-11)

| id | Scope/step | Bukti |
|---|---|---|
| PAJAK-DL | Unduhan Excel PAJAK (BKU+PAJAK+BHP) | `lib/pajak-export.js`; `template-bku-pajak-bhp.xlsx`/`-Admin.xlsx`; `scripts/test-pajak-export.js` 5/5 ⚠️ angka suite bentrok (K6) |
| PAJAK-BUG1 | Bug PDF bernama .xlsx (kind `'pajak'` jatuh ke cabang PDF) | `runAdminExport`; rute PAJAK terpisah dibuang |
| PAJAK-DB | Uji ulang data DB asli (880 sel PAJAK) | `docs/tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md` |
| PAJAK-SRV | Diagnosis "PAJAK tidak terbawa" = server lebih tua dari kode | `GET /healthz` `uptime_s=15545`; PID 20816 |

### B.5 Bagian C (2026-09-11)

| id | Scope/step | Bukti |
|---|---|---|
| C.1 | Alur upload multi-file PDF admin | `test-admin-multifile-upload-contract` |
| C.2 | Kolom pencarian duplikat tab PAJAK & RO | gate C test multi-file |
| C.3 | ARKAS/BKU/BHP read-only | `test-bku-readonly-contract` ⚠️ lihat catatan di bagian G/K14 |
| C.4 | Unduhan admin: sheet BKU & BHP kosong | `test-admin-export-sheet-cache` (cache `WeakMap`) |
| C.5 | Tampilan kosong setelah batch unggah | gate A/C test multi-file |
| C.6 | Jalur unggah template di tab PENGATURAN | `test-template-registry` (14), `test-settings-template-upload-contract` |
| C.7 | Zona beku & audit role (cek sebelum commit) | `--check` UTUH; `--role-audit` LULUS ⚠️ (K10) |

### B.6 Bagian D — unggah rekening koran (2026-09-11)

| id | Scope/step | Bukti |
|---|---|---|
| D.1 | Card SISA DI BANK menerima unggahan | `test-bank-statement-upload-contract` |
| D.2 | Parser rekening koran digital | `lib/bank-statement.js`; KORANJI 50/50, SIDAMEKAR 48/48 baris |
| D.3a | Berkas scan ditolak | 4 berkas scan → `BANK_STATEMENT_SCAN_UNREADABLE` |
| D.3b | Validasi kepemilikan berkas (NPSN) | KORANJI `20232932`, SIDAMEKAR `20233250`; silang-uji menolak |
| D.4 | Nilai masuk kolom P lewat jalur edit O/P | `app.js` `dispatchEvent(new Event('input'))` |
| D-CEK | Cek wajib sebelum commit Bagian D | `--check` UTUH; `--role-audit` LULUS; `--school-guard` semua hunk ter-gate |

### B.7 Performa akun sekolah & tabel BKU (2026-09-11)

| id | Scope/step | Bukti |
|---|---|---|
| SCH-CACHE | Blok konteks sekolah dijaga `activeEntry` | `67f1ff9` |
| SCH-TTL | Konteks sekolah di-cache per NPSN (TTL 60 detik) | `67f1ff9`; 502 ms → 0 ms |
| SCH-HELP | Helper bersama `daftarSekolahRows()` | `67f1ff9`; 98 ms → 0 ms |
| SCH-ROWS | `getSchoolRows()` di-cache | `67f1ff9`; 77 ms → 0 ms |
| BKU-FIT | Tab BKU tampil penuh tanpa scroll kiri-kanan | `67f1ff9`; `test-bku-fit-and-school-cache-contract` |
| BHP-FIX | Tab BHP tidak lagi mewarisi layout tetap BKU | `c393d54` |
| EDT-RO | Tabel editor ARKAS/BKU/BHP benar-benar read-only | `1b905a8`; `test-editor-readonly-and-rkas-naming-contract` |
| RKAS-NAME | Nama tampilan ARKAS → RKAS tanpa menyentuh zona beku | `1b905a8` |

---

## C. IN PROGRESS / SEBAGIAN

| id | Scope/step | Kondisi | Bukti |
|---|---|---|---|
| PERF-A | Performa Tahap A — cache server | Terpasang di jalur admin; jalur akun sekolah baru ditambahkan 2026-09-11 | `lib/regional-cache.js`; `361a090`; `67f1ff9` |
| PERF-D | Performa Tahap D — Bug B | ⚠️ **Bertentangan** — satu dokumen menyebut SELESAI, dokumen lain menyebut BELUM (K1) | lihat K1 |
| BUG-B-CAK | Cakupan pager sekolah | Semua tab data kecuali REKAP SEMESTER, REKAP BELANJA, UNDUH. **ARKAS belum** | endpoint data regional per sekolah belum melayani ARKAS |

## D. PENDING / NOT STARTED

| id | Scope/step | Kondisi | Butuh keputusan pemilik? |
|---|---|---|---|
| STEP 9 | Release, security, backup, deployment | Belum dimulai; dikerjakan paling akhir | tidak |
| A3 | Perubahan model template periodik | Scope khusus, belum dikerjakan | ya |
| BUG-C-b | Konteks riwayat tidak bertahan setelah refresh | ⚠️ Bertentangan: ada catatan "user menyatakan beres 100%", ada juga "NOT STARTED" (K3) | ya |
| PERF-C1 | Performa Tahap C.1 — cache pembacaan template | ⚠️ Bertentangan: satu tempat menyebut DIBATALKAN setelah diukur, tempat lain masih menghitungnya sebagai BELUM (K1) | ya |
| PERF-E | Performa Tahap E — Tier 3 (render tabel besar) | Belum; akan menyentuh cara tabel dibangun | ya |
| ARKAS-DATA | ARKAS: jalur data per sekolah | Belum; tanpa ini pager di ARKAS jadi tombol mati | ya |
| C.8b | Verifikasi visual browser perubahan UI Bagian C | Belum | tidak |
| D.5 | Uji end-to-end unggah rekening koran dengan sesi sekolah | Belum; butuh login akun sekolah | tidak |
| D.6 | Verifikasi visual browser Bagian D | Belum | tidak |
| BKU-VIS | Verifikasi visual tabel BKU & BHP setelah perubahan | Belum; perlu dilihat di browser | tidak |
| TOOLS-CLEAN | Bersih-bersih `docs/tests/tools/` | Belum; ~15 script sekali pakai | tidak |
| PV-VIS | Verifikasi visual browser UI 2026-09-11 | Belum; sejauh ini hanya bukti statis + contract test | tidak |

## E. BLOCKED

| id | Scope/step | Terhalang oleh | Bukti |
|---|---|---|---|
| PDF-ORI | PDF asli hasil unggah tidak tersimpan permanen | Supabase hanya menyimpan `source_filename` + `source_hash`; `pdfReviewStore` (server.js) in-memory | blueprint 557–565 |
| TPL-PAJAK | Template PAJAK dari user | `fullExport()` wajib punya sheet BKU ⚠️ **sudah selesai lewat jalur lain** (K5) | blueprint 586–593 vs 499 |
| PV-SA | Fitur batch multi-file untuk Super Admin | `requireRegionalUpload` menolak non-`ADMIN_KECAMATAN` (HTTP 403) | SCOPE 26 |

## F. DIBATALKAN / SENGAJA TIDAK DIKERJAKAN

| id | Scope/step | Alasan |
|---|---|---|
| PAJAK-INDEP | PAJAK lepas dari ketergantungan template | Dibatalkan |
| RO-INDEP | RO diperlakukan sama seperti PAJAK | Dibatalkan — aplikasi sudah dirasa cukup ringan |
| D.9 | Kolom BANK di REKAP BELANJA | Tidak ada kolom berlabel BANK di keempat template; dibatalkan atas keputusan user |
| BUG-B-F6 | Bug B Fase 6 — isolasi state antar tab | ⚠️ Dibatalkan di satu tempat, masih PENDING di tempat lain (K2) |

---

## G. KONTRADIKSI YANG PERLU DIVALIDASI

Inilah bagian yang diminta. Setiap butir menyertakan kutipan dan nomor barisnya. Nomor baris
mengacu ke `BOSP-PROJECT-CANONICAL-PLAN.md` (1010 baris) dan `docs/SCOPE-GABUNGAN-BOSP.md`
(2945 baris) pada saat dokumen ini dibuat.

### K1 — Performa Tahap D: BELUM vs SELESAI

- Blueprint baris 133: *"Tahap A, B, C.2 TERPASANG · **C.1, D, E BELUM**"*
- SCOPE baris 61: *"Performa **Tahap D** — Bug B | **SELESAI** | Fase 3–5 beres; Fase 6 sengaja dibiarkan"*

Dampak: satu dokumen menganggap pager masih menunggu dikerjakan, dokumen lain menganggapnya
sudah beres. Sekaligus menyeret C.1: baris 133 menyebut C.1 **BELUM**, sedangkan SCOPE baris 60
menyebut **DIBATALKAN (sudah diukur)**.

### K2 — Bug B Fase 6: PENDING vs SENGAJA TIDAK DIKERJAKAN

- Blueprint baris 606: *"Bug B Fase 6 (isolasi state antar tab) | **PENDING** — user belum membaca scope-nya"*
- SCOPE baris 54: *"Bug B Fase 6 — isolasi state antar tab | **SENGAJA TIDAK DIKERJAKAN** | Permintaan user: pilihan sekolah dibiarkan mengikuti saat pindah tab"*
- SCOPE baris 1666 masih mendaftarkan "FASE 6 Isolasi state antar tab" sebagai rencana kerja

Dampak: satu PENDING (menunggu dikerjakan), satu sudah diputuskan tidak perlu. SCOPE memuat
alasan keputusan user, jadi SCOPE tampak lebih baru — perlu ditegaskan mana yang berlaku.

### K3 — Bug C-b: "beres 100%" vs NOT STARTED

- Blueprint baris 603: *"**User menyatakan sudah beres 100%.** Catatan lama gue masih menyebut … belum dikerjakan; **belum gue verifikasi ulang**"*
- Blueprint baris 613: *"**Bug C-b — konteks riwayat tidak bertahan setelah refresh: ⏳ NOT STARTED**"*
- SCOPE baris 56: *"Bug C-b — konteks riwayat setelah refresh | **NOT STARTED** | Belum pernah dibahas lanjut"*

Dampak: status ini berasal dari pernyataan user tanpa verifikasi. Kalau mau ditutup, perlu
dibuktikan dulu di browser (muat ulang halaman lalu cek konteks riwayatnya).

### K4 — Changelog PAJAK menandai DONE justru pendekatan yang sudah dibuang

- Blueprint baris 982 (changelog): *"Rute `/api/export-pajak` … **Kartu ke-4 "Excel PAJAK" ditambahkan di akhir grid UNDUH** … ✅ **DONE** — suite 38/38"*
- Blueprint baris 513: *"**Bukan kartu baru** — kartu lama di tab UNDUH yang berubah isinya."*
- Blueprint baris 518: *"⚠️ **Awalnya salah arah.** Percobaan pertama menambah **kartu ke-4 terpisah** dan rute `/api/export-pajak`… Kartu ke-4 dan rute tambahan itu **sudah dibuang**."*

Dampak: changelog menggambarkan (dan menandai selesai) pendekatan yang badan dokumen sendiri
sebut salah arah. Changelog perlu dikoreksi supaya tidak menyesatkan pembaca berikutnya.

### K5 — Template PAJAK: BLOCKED vs TERPASANG & TERVERIFIKASI

- Blueprint baris 985 (changelog): *"…| 🟠 **BLOCKED — menunggu keputusan akses helper**"*
- Blueprint baris 593: *"…**Menunggu keputusan user**"*
- Blueprint baris 499: *"**Unduhan Excel PAJAK — TERPASANG & TERVERIFIKASI**"* (diselesaikan lewat template gabungan)

Dampak: dua entri masih menunggu keputusan padahal persoalannya sudah selesai dengan cara lain.

### K6 — Angka suite pada tanggal yang sama tidak konsisten

- Blueprint baris 982: *"suite **38/38**"*
- Blueprint baris 528: *"Suite penuh **38/38 PASS**"*
- Blueprint baris 984: *"Hasil: **suite 37/37 PASS**"*
- Catatan lain: 36/37 (baris 825), 51/53 (baris 833), 52/54 (baris 845), 53/55 (baris 732)

Dampak: tidak bisa dipakai untuk membuktikan tidak ada regresi. Sebaiknya selalu dicatat
"jumlah script saat itu", karena jumlah script terus bertambah.

### K7 — Dashboard "PENDING VERIFICATION = 0" vs ada seksi PENDING VERIFICATION terbuka

- Blueprint baris 130: *"Tahap PENDING VERIFICATION | **0** | Gate STEP 6–8 sudah ditutup"*
- Blueprint baris 740: `## 🟠 PENDING VERIFICATION` yang isinya 3 item (baris 742–751)
- Blueprint baris 1004: *"🟠 **PENDING VERIFICATION**"*

Dampak: angka 0 itu benar untuk STEP 6–8 saja, tetapi dibaca sebagai "tidak ada yang menunggu
verifikasi" padahal ada. Sebaiknya diberi keterangan lingkupnya di baris itu.

### K8 — HEAD blueprint tidak sama dengan HEAD repo

- Blueprint baris 19: *"Latest committed HEAD | `fe2fd3c`"*
- HEAD repo saat dokumen ini dibuat: **`1b905a8`**

Dampak: acuan "kode terakhir" di dokumen tidak lagi menunjuk kode yang ada. Sudah terjadi
setidaknya sejak 4 commit terakhir.

### K9 — Penomoran STEP berbeda makna antara §3.2 dan §6

- §3.2: STEP 3 = *"Query dan susunan BKU/RO/BHP"* (baris 144), STEP 4 = *"Pencarian/filter role"* (145), STEP 5 = *"UI BKU/BHP admin"* (146)
- §6: STEP 3 = *"Filter manual dan role matrix"* (319), STEP 4 = *"UI BKU/BHP admin"* (347), STEP 5 = *"Metadata sumber dana + ARKAS year-only sync"* (356)

Dampak: menyebut "STEP 4" tidak jelas merujuk yang mana.

### K10 — C.7 zona beku: SELESAI vs PERLU KONFIRMASI USER

- SCOPE baris 25: *"C.7 zona beku & audit role | **SELESAI**"*
- Blueprint baris 1002: *"…tetapi **lewat eksekusi, bukan keputusan user eksplisit** | ⚠️ **PERLU KONFIRMASI USER**"*
- Blueprint baris 660–662: *"…**masih boleh ditinjau ulang**"*

Dampak: item ini dinamai SELESAI padahal justru menandai dirinya belum dikonfirmasi user.

### K11 — Bagian B masih berstatus DRAFT padahal isinya sudah dikerjakan

- SCOPE baris 1570: *"Status dokumen | **DRAFT — menunggu persetujuan. Belum ada baris kode yang diubah.**"*
- SCOPE baris 1791–1798: DoD masih semua `[ ]`, belum dicentang
- SCOPE baris 50: *"Bug A — kolom kode jalur riwayat | **SELESAI** | `ecf5888`"*

Dampak: SCOPE memuat dokumen lama "apa adanya", sehingga status di dalamnya bukan status
terkini. Pembaca bisa salah menyimpulkan bahwa belum ada kode yang berubah.

### K12 — Item unduhan admin tercatat sebagai DONE/LOCKED sekaligus IN PROGRESS

- Blueprint baris 414: `## ✅ DONE / LOCKED` (memuat baris 417 desain unduhan admin terkunci, baris 418 implementasi terverifikasi browser untuk Kec/Kab/sekolah)
- Blueprint baris 420: `## 🟡 IN PROGRESS — ADMIN DOWNLOAD`, baris 425: *"Final browser verification with live admin accounts and final commit remain pending."*

Dampak: satu item yang sama ada di dua kategori sekaligus.

### K13 — Nomor id dipakai ganda

- SCOPE baris 26: *"C.8 batch multi-file untuk Super Admin"* **dan** baris 27: *"C.8 verifikasi visual browser"* — dua item berbeda berbagi id C.8
- Item "Kolom BANK di REKAP BELANJA" muncul sebagai **D.7** (SCOPE baris 40) dan sebagai **D.9** (SCOPE baris 2923)

Dampak: menyulitkan pelacakan saat menyebut id.

### K14 — C.3 "ARKAS/BKU/BHP read-only" dinyatakan DONE padahal kodenya masih bisa diedit

- Blueprint baris 644: *"C.3 | ARKAS/BKU/BHP read-only | DONE | `test-bku-readonly-contract`"*
- Kenyataan saat diperiksa 2026-09-11: `renderTable()` masih menetapkan
  `td.contentEditable = !(state.current === 'bhp' && f[0] === 'npsn')` sehingga **seluruh sel**
  bisa disunting, dan tiap sel memasang listener `input` yang menulis `row[f[0]] = td.textContent`,
  memanggil `persistWorkbook()` lalu `onCellEdit()`.

Dampak: yang diuji `test-bku-readonly-contract` adalah **tidak adanya kolom AKSI** dan
tidak adanya tombol tambah baris — bukan apakah selnya benar-benar tidak bisa disunting. Jadi
klaim read-only lolos test tanpa benar-benar terpenuhi. Sudah diperbaiki di `1b905a8` dan
sekarang dikunci `test-editor-readonly-and-rkas-naming-contract`. **Pelajaran:** test kontrak
harus menguji kemampuan yang diklaim, bukan penanda di sekitarnya.

---

## H. CATATAN BUKTI

### H.1 Item berstatus DONE tetapi tidak menyebut bukti apa pun

| Item | Sumber |
|---|---|
| STEP 3 (§3.2) Query & susunan BKU/RO/BHP | blueprint 144 |
| STEP 5 (§3.2) UI BKU/BHP admin | blueprint 146 |
| Bug B Fase 4 | blueprint 468 |
| Penanda memuat saat pindah tab | SCOPE 63 |
| TTL cache regional 30 detik → 5 menit | SCOPE 64 (pengukurannya ada di blueprint 489) |
| Zona beku dipersempit ke 3 region | SCOPE 67 (diff-nya ada di blueprint 495–497) |
| Bug B Fase 3 & Fase 4 | SCOPE 51, 52 |

Tidak semuanya bermasalah — beberapa hanya kurang menyalin bukti. Tetapi untuk item yang
statusnya "SELESAI" tanpa bukti, sebaiknya dilengkapi atau diturunkan statusnya.

### H.2 Hash yang disebut dokumen

Seluruh hash yang disebut dokumen **ada** di riwayat commit (183 commit). Tidak ditemukan hash
yang tidak ada di repo. Yang disebut tapi di luar jendela 60 commit terakhir:
`95a0630`, `11064ca`, `52586b9`, `6257091`, `72019fd`, `a1bffca`, `ffdb895`, `86cc6f2`,
`8e54f6a`, `6c75393`, `1b0ea48`, `fa247e4`, `50d42c3`, `b5c72dc`, `c0d298b`, `2a34aee`.

### H.3 Cara memverifikasi ulang

```text
git log --oneline -20                     # HEAD dan commit terbaru
node docs/tests/tools/frozen-zone.js --check        # zona beku utuh
node docs/tests/tools/frozen-zone.js --role-audit   # tidak ada UI terbuka untuk role sekolah
node docs/tests/tools/frozen-zone.js --school-guard # tiap hunk punya penanda gate role
```

Suite penuh: jalankan seluruh `scripts/test-*.js` dan `scripts/verify-*.js`. Pada 2026-09-11
hasilnya **54 dari 56**; dua yang gagal adalah `verify-v31-desktop` dan `verify-v31-mobile`
(potongan browser, bukan test node) dan sudah gagal sebelum perubahan terakhir.

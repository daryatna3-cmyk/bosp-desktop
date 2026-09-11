# VALIDASI SCOPE LAMA — daftar periksa untuk pemilik

Tanggal: 2026-09-12
HEAD saat dokumen ini dibuat: `9090dd3`

## Untuk apa dokumen ini

Dokumen ini **khusus memuat scope/pekerjaan lama** supaya bisa Bapak validasi tanpa terganggu.
Seluruh isinya berasal dari:
`BOSP-PROJECT-CANONICAL-PLAN.md`, `docs/SCOPE-GABUNGAN-BOSP.md`, dan
`docs/STATUS-PEKERJAAN-BOSP.md` **sebelum** perbaikan kecil 2026-09-11/12.

**Yang TIDAK dimuat di sini (boleh diabaikan saat memvalidasi scope lama):** seluruh pekerjaan
perbaikan kecil — T2 kolom SALDO, T5 label pager, T6 nama berkas, T7 teks bawaan, dan
T3-A klik pager. Itu semua scope tambahan dan tercatat terpisah di
`docs/STATUS-PEKERJAAN-BOSP.md` Bagian 8–11 serta `docs/SCOPE-GABUNGAN-BOSP.md` **Bagian F**.

Cara pakai: baca Ringkasan, lalu lompat ke bagian yang perlu keputusan Bapak (**E**).
Bagian A–D sudah dinyatakan putusannya beserta bukti, jadi tidak perlu ditimbang lagi.

## Ringkasan putusan

| Putusan | Jumlah | Arti |
|---|---:|---|
| **A. Terbukti selesai — status di dokumen usang** | 7 | Sudah jalan dan terbukti; dokumennya yang belum diperbarui |
| **B. Selesai, bukti tipis** | 6 | Jalan, tetapi buktinya tidak menyebut apa-apa |
| **C. Benar-benar belum dikerjakan** | 6 | Memang belum, dan alasannya sudah pasti |
| **D. Terhalang** | 1 | Butuh hal di luar kendali (penyimpanan berkas) |
| **E. Butuh keputusan Bapak** | 5 | Hanya ini yang menunggu putusan |
| **Total** | **25** | |

**Kabar utamanya: 13 dari 25 item ternyata sudah selesai atau jalan.** Pending-nya sebagian
besar lahir dari status dokumen yang tidak diperbarui, bukan dari pekerjaan yang tertinggal.

---

# A. TERBUKTI SELESAI — status di dokumen sudah usang (7)

Ini jawaban langsung atas keluhan "sudah jelas-jelas pass tapi dokumen masih bilang pending".

### A1. Performa Tahap A / B / C.2

| | |
|---|---|
| **Status lama** | `BOSP-PROJECT-CANONICAL-PLAN.md:194` — *"Status: ⏳ NOT STARTED — belum ada kode performa yang ditulis."* |
| **Kenyataannya** | **Selesai dan sudah diukur.** Modul `lib/regional-cache.js` ada (109 baris). Hasil engine di-cache dua lapis (`server.js:188–202`, dipakai di `server.js:2824–2826`). Commit `361a090` ada di riwayat. |
| **Angka** | Request per pindah tab **2 → 1**; `editor-dataset` dingin **3.299 → 1.428 ms (−57%)**, hangat **4.898 → 18–574 ms (−88% s/d −99%)** |
| **Status yang benar** | ✅ **SELESAI** |

Baris 194 itu juga berlawanan dengan baris 617 dan 992 di dokumen yang sama, yang sudah menulis
"A, B, C.2 TERPASANG". Jadi satu berkas memuat dua status yang saling bertentangan.

### A2. Bug B — pager sekolah (Fase 3, 4, 5 dan dua tambahan)

| | |
|---|---|
| **Status lama** | `BOSP-PROJECT-CANONICAL-PLAN.md:132` — *"Bug B pager & Bug C-b konteks riwayat **belum dikerjakan**"* |
| **Kenyataannya** | **Selesai.** Kolom pencarian berhenti terisi otomatis, nama sekolah aktif pindah ke sebelah judul tabel, `/api/sheet/RO` tidak lagi melewatkan daftar sekolah, Fase 3 (daftar sekolah tidak menyusut), Fase 4 (pager baris dipisah dari pager sekolah) — semuanya `DONE` (`01a04ef`) |
| **Bukti tambahan** | Terukur di aplikasi yang berjalan 2026-09-12: akun sekolah memakai pager baris (34 halaman), akun admin kecamatan memakai pager sekolah (`Menampilkan 1 dari 7 sekolah`) |
| **Status yang benar** | ✅ **SELESAI** |

### A3. `test-stage1-ro-aggregate-contract` — dinyatakan gagal permanen

| | |
|---|---|
| **Status lama** | `BOSP-PROJECT-CANONICAL-PLAN.md:608` dan `:761` — *"status BACKLOG"*, *"menuntut string `sheetUpper === 'RO' && !effectiveRegionalNpsn` yang sudah tidak ada di HEAD. Test mengikuti desain lama dan perlu diselaraskan."* |
| **Kenyataannya** | **Sudah lulus.** Dijalankan langsung 2026-09-12: exit code `0`, keluaran `Stage 1 RO aggregate/layout contract tests: PASS` |
| **Status yang benar** | ✅ **SELESAI** — catatan backlog itu sudah tidak berlaku dan perlu dihapus, supaya tidak dihitung sebagai pekerjaan tertinggal |

### A4. Template PAJAK

| | |
|---|---|
| **Status lama** | `BOSP-PROJECT-CANONICAL-PLAN.md:985` — *"🟠 BLOCKED — menunggu keputusan akses helper"* |
| **Kenyataannya** | **Selesai lewat jalur lain.** Kendalanya adalah template PAJAK hanya berisi sheet PAJAK, sedangkan `fullExport()` mewajibkan sheet BKU. Penyelesaiannya memakai template gabungan. Unduhan Excel PAJAK terpasang & terverifikasi; `scripts/test-pajak-export.js` lulus **5/5** |
| **Bukti tambahan** | Di aplikasi, tab UNDUH memuat tombol **Unduh Excel** (isi: BKU, PAJAK & BHP) |
| **Status yang benar** | ✅ **SELESAI** |

### A5. C.7 zona beku & audit role — teknis sudah terbukti

| | |
|---|---|
| **Status lama** | `docs/SCOPE-GABUNGAN-BOSP.md:25` menulis **SELESAI**, sedangkan `BOSP-PROJECT-CANONICAL-PLAN.md:1002` menulis *"⚠️ PERLU KONFIRMASI USER"* |
| **Kenyataannya** | Secara teknis **terbukti**: `--check` melaporkan ZONA BEKU UTUH, `--role-audit` LULUS, `--school-guard` lulus di setiap commit sepanjang 2026-09-11/12 |
| **Status yang benar** | ✅ **Terbukti secara teknis**; yang tersisa hanya pengesahan Bapak atas perubahannya → lihat **E2** |

### A6. Verifikasi visual perubahan UI 2026-09-11

| | |
|---|---|
| **Status lama** | `BOSP-PROJECT-CANONICAL-PLAN.md:746–748` dan `docs/SCOPE-GABUNGAN-BOSP.md:2835` — *"⏳ belum … server yang berjalan saat pengerjaan masih memakai kode lama"* |
| **Kenyataannya** | Alasan itu **sudah tidak berlaku** — server sudah dijalankan ulang, dan beberapa butir sudah gua ukur langsung di browser 2026-09-12: kolom **URAIAN menyerap sisa ruang** (selisih scroll 0 px), **kolom AKSI tidak ada**, **sel `isContentEditable` = false** |
| **Status yang benar** | ✅ **SELESAI untuk kolom URAIAN, hilangnya AKSI, dan read-only.** Sisa yang belum diperiksa: **tab TEMPLATE** dan **modal unggah template** (khusus akun admin) |

### A7. Milestone commit yang disebut dokumen

| | |
|---|---|
| **Status lama** | Tidak pernah diverifikasi |
| **Kenyataannya** | **21 dari 21 hash ADA** di riwayat: `95a0630`, `11064ca`, `52586b9`, `6257091`, `72019fd`, `63c17e2`, `12751b7`, `658a2d7`, `00a979d`, `ecf5888`, `01a04ef`, `361a090`, `26e97a8`, `5f13420`, `8d75851`, `d2f582a`, `6b3902b`, `86cc6f2`, `b5c72dc`, `c0d298b`, `67f1ff9` |
| **Status yang benar** | ✅ **Terbukti** — tidak ada hash yang dikarang |

---

# B. SELESAI, TAPI BUKTINYA TIPIS (6)

Jalan dan tidak ada keluhan, tetapi dokumen menyebutnya selesai **tanpa menyertakan bukti**.
Tidak perlu dikerjakan ulang — hanya perlu dicatat bahwa buktinya tipis.

| Item | Sumber klaim | Kenapa lemah |
|---|---|---|
| Query & susunan BKU/RO/BHP (§3.2) | blueprint 144 | tidak menyebut bukti apa pun |
| UI BKU/BHP admin (§3.2) | blueprint 146 | tidak menyebut bukti apa pun |
| Bug B Fase 3 | blueprint 468 | menulis "verifikasi browser" tanpa menyebut berkas bukti |
| Bug B Fase 4 | blueprint 468 | tidak menyebut bukti |
| Penanda "Memuat" saat pindah tab | SCOPE 63 | buktinya ada di blueprint 489, tidak disebut di SCOPE |
| Zona beku dipersempit | SCOPE 67 | buktinya ada di blueprint 495–497, tidak disebut di SCOPE |

Untuk dua baris terakhir, buktinya sebenarnya ada — hanya tidak disebut di tempat klaimnya
ditulis. Itu kesalahan penulisan, bukan pekerjaan yang kurang.

---

# C. BENAR-BENAR BELUM DIKERJAKAN (6)

### C1. STEP 9 — Release, security, backup, deployment

**Status:** ⏳ belum satu butir pun dikerjakan.

Enam butirnya (blueprint 403–408): backup/restore · RLS dan akses silang · session persistence
lintas restart · staging · soft launch · production.

**Kenapa penting dan belum disentuh:** ini tahap terakhir dan memang disengaja paling akhir
("dikerjakan setelah tidak ada scope lain", blueprint 609). Selama ini belum ada yang menghalangi
selain urutan.

**Yang perlu disiapkan sebelum mulai:** hal-hal ini menyangkut data sungguhan dan hak akses, jadi
butuh keputusan Bapak lebih dulu — bukan pekerjaan yang bisa gua tentukan sendiri.

### C2. ARKAS — jalur data per sekolah

**Status:** ⏳ belum ada. Sebelumnya tertahan dengan alasan *"dikerjakan setelah unduhan Excel
PAJAK selesai"* (blueprint 601). **PAJAK sudah selesai, jadi alasan penahannya sudah hilang.**

**Bukti bahwa memang belum ada:**

- `public/app.js:1446` — editor regional hanya memuat `bku` dan `bhp`, bukan `arkas`.
- `server.js:1730–1744` — `GET /api/admin/region/editor-dataset` mode tunggal mengembalikan
  `bku`, `bhp`, `datasets`, `schools`, `selectedNpsn` — **tidak ada medan `arkas`**.
- Untuk admin, ARKAS hanya muncul di jalur **forward / validate / sync**
  (`server.js:2100`, `2122–2123`, `2142`), yaitu pengiriman, bukan penyajian.
- Baris ARKAS bisa tampil untuk admin regional **hanya lewat riwayat**
  (`GET /api/dataset-history/group/:groupId`, `server.js:1547`).
- Jalur ARKAS per sekolah yang ada cuma untuk akun sekolah
  (`loadSchoolArkasFromDb`, `server.js:1105`).

**Akibat nyata yang bisa Bapak rasakan:** pada tab RKAS di akun admin, pager baris muncul tetapi
tidak berguna — jumlah barisnya 0 karena datanya tidak pernah dimuat. Di aplikasi terukur: admin
RKAS menampilkan 1 baris (hanya baris "Jumlah").

### C3. Bug C-b — konteks riwayat tidak bertahan setelah refresh

**Status:** ⏳ belum, dan sekarang ada **bukti kodenya**.

Dokumen mencatat *"User menyatakan sudah beres 100%… belum gue verifikasi ulang"*
(blueprint 603), sementara dua tempat lain menulis **NOT STARTED** (blueprint 613,
SCOPE 56). Sekarang bisa dipastikan: **belum beres**, dan bukan karena salah paham.

| Bukti | Isi |
|---|---|
| `public/app.js:44–45` | `historyGroupId` dan `historyGroupPayload` dideklarasikan sebagai state |
| `public/app.js:473–494` (`persistWorkbook`) | yang disimpan ke `localStorage` hanya 12 medan: `meta, bku, bhp, files, uploadStatus, arkas, arkasMeta, arkasFile, derivedSnapshot, current, viewEdits, documentEdits, regionalStaged` — **`historyGroupId` dan `historyGroupPayload` TIDAK ikut** |
| Seluruh `localStorage.setItem` di `public/app.js` | hanya di baris 475, 718, 731, dan 797 — tidak satu pun menyimpan konteks riwayat |

**Kesimpulannya:** karena konteksnya tidak pernah disimpan, setiap kali halaman dimuat ulang ia
pasti kembali ke mode langsung. Ini bukan dugaan — memang tidak ada jalur yang bisa membuatnya
bertahan.

**Perbaikannya kecil:** ikutkan kedua nilai itu ke isi simpanan, lalu pulihkan saat aplikasi
dimulai.

**Bagian yang sudah beres sendiri:** "tabel kosong setelah refresh" sudah hilang
(terverifikasi browser 2026-09-10) dan tidak perlu dikerjakan lagi.

### C4. Bersih-bersih `docs/tests/tools/`

**Status:** ⏳ belum. Penahannya sama — *"dikerjakan setelah unduhan Excel PAJAK selesai"*
(blueprint 607) — dan PAJAK sudah selesai, jadi sekarang terbuka.

Jumlah skrip sekali pakai di folder itu **belum dihitung ulang** dalam validasi ini; catatan lama
menyebut sekitar 15. Perlu didata dulu sebelum dihapus, supaya tidak ada skrip yang masih dipakai
ikut terbuang.

### C5. Batch multi-file untuk Super Admin

**Status:** ⏳ belum, dan terhalang syarat role di kode.

`requireRegionalUpload` (`server.js:960–967`) mensyaratkan **role persis `ADMIN_KECAMATAN`** dan
wajib punya `kecamatanId`; selain itu ditolak **HTTP 403**. Dipakai di empat rute:
`/api/admin/region/upload-correction` (2044), `/upload-multi` (2062), `/forward` (2092),
`/sync-multi` (2131).

**Akibat nyata:** fitur batch praktis hanya aktif untuk Admin Kecamatan. Kabupaten dan Super Admin
tetap satu berkas per unggahan. Dulu ini "ditunda atas keputusan user". Keputusannya ada di **E5**.

### C6. Performa: penyebab sisa lambat `/api/sheet/PAJAK` belum diketahui

**Status:** ⏳ belum ada pengukuran baru.

Angka yang sudah ada: `/api/sheet/PAJAK` masih **718–3.124 ms** (blueprint 623), jauh di atas
target. Dugaan lama — "sisa biaya di pembacaan template" — **sudah terbukti salah setelah diukur**
(`docs/tests/tools/bench-template.js`): parsing template hanya **36–188 ms**.

| Sheet | Parse ulang | Salin/clone | Hemat bila di-cache |
|---|---:|---:|---:|
| PAJAK (1.502 baris) | 85,7 ms | 37,2 ms | hanya ~48 ms |
| BA REKON (26 baris) | 35,6 ms | 0,2 ms | 178× |
| RO (285 baris) | 187,5 ms | 2,2 ms | 85× |

Artinya penyebab sebenarnya **belum diketahui** dan harus diukur, bukan ditebak. Dokumen sudah
menulis dengan benar: *"jangan diklaim sebelum diukur."*

---

# D. TERHALANG (1)

### D1. PDF asli hasil unggah tidak tersimpan permanen

**Status:** ⛔ terhalang — butuh penyimpanan berkas yang belum ada.

| Bukti | Isi |
|---|---|
| `server.js:108` | `const pdfReviewStore = new Map();` — **di memori**, bukan basis data |
| Seluruh kode | **TIDAK ADA** Supabase Storage / bucket: pencarian `storage.from`, `.upload(`, `supabase.storage`, `createBucket`, `getBucket` tidak menghasilkan satu pun kecocokan |
| Cadangan terakhir | `findProjectPdf()` hanya mencari di folder `Contoh File Pdf/` dan `sample/` |

**Akibat nyata:** berkas PDF yang sudah diunggah **hilang saat server dimulai ulang**, sehingga
permintaan "unduhan PDF = berkas asli sekolah" belum bisa dipenuhi. Yang tersimpan hanya nama dan
sidik jari berkasnya (`source_filename` + `source_hash`).

**Yang dibutuhkan:** satu bucket penyimpanan berkas. Ini **scope baru** dan perlu keputusan Bapak.

**Catatan pembersihan:** dua hal yang dulu tercatat ⛔ BLOCKED kini sudah tidak lagi — template
PAJAK (lihat **A4**) dan batch Super Admin (pindah ke **C5**, sebabnya sekarang syarat role, bukan
hal di luar kendali).

---

# E. BUTUH KEPUTUSAN BAPAK (5)

Hanya lima ini yang benar-benar menunggu putusan. Tidak ada lagi di luar daftar ini.

### E1. Bug B Fase 6 — isolasi state antar tab

Dua catatan saling bertentangan di dokumen yang sama:

- `blueprint:606` — *"Bug B Fase 6 (isolasi state antar tab) | **PENDING** — user belum membaca scope-nya"*
- `SCOPE:54` — *"**SENGAJA TIDAK DIKERJAKAN** | Permintaan user: pilihan sekolah dibiarkan mengikuti saat pindah tab"*

`SCOPE:1666` juga masih mendaftarkannya sebagai rencana kerja.

**Yang perlu diputuskan:** apakah "biarkan pilihan sekolah mengikuti saat pindah tab" itu sudah
final. Kalau ya, statusnya ditutup dan baris 1666 dihapus dari rencana.

### E2. Pengesahan perubahan zona beku (C.7)

Secara teknis sudah terbukti (lihat **A5**). Yang belum ada hanya persetujuan Bapak bahwa
perubahan zona beku itu memang diinginkan. Dokumen sendiri menulisnya *"lewat eksekusi, bukan
keputusan user eksplisit"*.

### E3. Tahap E — render tabel besar (Tier 3)

Status: *"user belum membaca scope-nya"* (blueprint 602). Isinya mengubah cara tabel besar
dibangun agar lebih ringan.

**Catatan dari pengukuran 2026-09-12:** menyusun tabel BKU 544 baris terukur **447 ms**, BHP 211
baris **334 ms**, dan itu sudah termasuk pemuatan data. Angka ini berguna untuk menimbang apakah
Tahap E masih perlu.

### E4. Tahap C.1 — cache pembacaan template

Sudah diukur, dan hasilnya **merekomendasikan DIBATALKAN**: hematnya hanya puluhan milidetik
(PAJAK ~48 ms), sementara risikonya menyentuh pembacaan template yang dipakai jalur unduhan.
Rasio untung-ruginya buruk.

**Yang perlu diputuskan:** setuju dibatalkan, atau tetap dikerjakan.

### E5. Cakupan batch multi-file

Sekarang hanya Admin Kecamatan yang bisa (lihat **C5**).

**Yang perlu diputuskan:** perluas ke Kabupaten dan Super Admin, atau biarkan hanya Kecamatan?
Perluasan berarti mengubah syarat role di `requireRegionalUpload` — perubahan hak akses, jadi
tidak gua lakukan tanpa keputusan Bapak.

---

# F. STATUS LAMA DI DOKUMEN YANG SUDAH DIPERBAIKI

Bagian ini mencatat status yang gua perbarui, supaya bisa diperiksa ulang.

| Lokasi | Status lama | Status baru | Dasar |
|---|---|---|---|
| `blueprint:132` | Bug B pager "belum dikerjakan" | **SELESAI** | A2 |
| `blueprint:133` | "C.1, D, E BELUM" | **C.1 direkomendasikan dibatalkan · D selesai · E menunggu keputusan** | A1, E3, E4 |
| `blueprint:194` | "⏳ NOT STARTED — belum ada kode performa yang ditulis" | **✅ A/B/C.2 SELESAI & terukur** | A1 |
| `blueprint:608` | `test-stage1-ro-aggregate-contract` BACKLOG | **SELESAI — lulus** | A3 |
| `blueprint:761` | "test mengikuti desain lama dan perlu diselaraskan" | **sudah tidak berlaku** | A3 |
| `blueprint:740–751` | 3 butir PENDING VERIFICATION | **2 butir tertutup, 1 butir dipindah ke C5** | A6, C5 |
| `blueprint:985` | Template PAJAK "🟠 BLOCKED" | **SELESAI lewat jalur lain** | A4 |
| `blueprint:1004` | "verifikasi visual belum dilakukan karena server masih kode lama" | **alasan tidak berlaku; sebagian sudah diverifikasi** | A6 |
| `SCOPE:2835` | "Verifikasi visual browser … ⏳ belum" | **sebagian selesai** | A6 |
| `SCOPE:2836` | "Fitur batch aktif untuk Super Admin ⛔ ditunda" | **pindah ke C5/E5** | C5, E5 |
| `SCOPE:2835–2836` | — | diberi penanda **scope tambahan** vs **scope asli** | pemisahan |
| `STATUS:1–7` | bercampur audit + perbaikan kecil | diberi keterangan pembagian | pemisahan |

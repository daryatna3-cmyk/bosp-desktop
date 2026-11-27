# Blueprint — Sinkron Paket `.bosp` untuk Admin Kecamatan

Status dokumen: **rencana disetujui — F0–F6 selesai 27-11-2026, lanjut F7**
Versi target: **1.0.7** (1.0.6 sudah dirilis)
Fokus: **ADMIN_KECAMATAN saja** — `ADMIN_KABUPATEN` dan `SUPER_ADMIN` di luar lingkup.
Tujuan akhir: kecamatan bisa **mengumpulkan data semua SD Negeri di wilayahnya tanpa jaringan**, lalu **mengunduh rekapan se-kecamatan** dari aplikasi desktop.

Dokumen ini adalah papan progres. Setiap tahap yang selesai ditandai `✅` + tanggal + bukti uji.

---

## 0. Ringkasan progres

| Tahap | Bobot | Status |
|---|---|---|
| F0 — Kontrak & keputusan | 5% | ✅ selesai 27-11-2026 |
| F1 — Format paket `.bosp` sekolah | 15% | ✅ selesai 27-11-2026 |
| F2 — Ekspor dari sisi sekolah | 15% | ✅ selesai 27-11-2026 |
| F3 — Impor di sisi kecamatan (inti) | 25% | ✅ selesai 27-11-2026 |
| F4 — UI impor & laporan per berkas | 15% | ✅ selesai 27-11-2026 |
| F5 — Alur kerja kecamatan (periksa → teruskan) | 10% | ✅ selesai 27-11-2026 |
| F6 — Rekap se-kecamatan | 10% | ✅ selesai 27-11-2026 |
| F7 — Dokumentasi, versi, rilis | 5% | ⬜ belum |
| **Total** | **100%** | **95%** |

Legenda: ⬜ belum · 🟨 sedang dikerjakan · ✅ selesai · ⏸️ ditunda · ❌ dibatalkan

### Bukti terakhir

| Tanggal | Tahap | Bukti |
|---|---|---|
| 27-11-2026 | F0 | `lib/paket-sekolah.js` (konstanta `KIND`, `MAX_BYTES`, `TABEL_DIIZINKAN`, `TABEL_DILARANG`), npm script `test-paket-kecamatan` |
| 27-11-2026 | F1 | `npm run test-paket-kecamatan` → **20 LULUS, 0 GAGAL** (termasuk 5 test penolakan) |
| 27-11-2026 | F1 | Ukuran terukur: 1.758 baris → **25,4 KB** (406 KB tanpa kompresi) |
| 27-11-2026 | F2 | `lib/paket-ekspor.js` + rute `GET /api/sekolah/paket-periode`, `POST /api/sekolah/ekspor-paket` + tombol & jendela ekspor |
| 27-11-2026 | F2 | `scripts/test-paket-ekspor-contract.js` → **16 LULUS, 0 GAGAL** (fungsi + wiring) |
| 27-11-2026 | F2 | Tampilan: 1280 & 390 tanpa overflow; kontras tombol terang 4,76/6,39:1 dan gelap 4,76/6,39:1 |
| 27-11-2026 | F2 | Ikon tombol ekspor diganti ke `sample/ref/Icon Top Bar/Ikon ekspor.png` (1,79 MB) |
| 27-11-2026 | F3 | `lib/paket-impor.js` (12 pemeriksaan + rollback berkompensasi) + rute `POST /api/admin/region/impor-paket` (guard `requireRegionalUpload`, `pakets[]`, maks 50) |
| 27-11-2026 | F3 | `scripts/test-impor-paket-kecamatan-contract.js` → **16 LULUS, 0 GAGAL** (35 asersi; 14 kasus fungsi + 2 gate wiring) |
| 27-11-2026 | F3 | `npm run test-paket-kecamatan` → 20 + 16 + 16 LULUS, 0 GAGAL |
| 27-11-2026 | F3 | Suite desktop lain: 314 pemeriksaan LULUS (paths 37, shell 70, migrasi 46, ekspor-mock 20, periode 15, golden 46, pro 19, kredensial 17, ikatan 20, updater 24) |
| 27-11-2026 | F4 | Panel `#paket-impor-panel` (drop zone, pilih berkas, tombol impor, daftar berkas, laporan 7 kolom) + `GET /api/admin/region/status-paket` |
| 27-11-2026 | F4 | `scripts/test-impor-paket-kecamatan-contract.js` → **23 LULUS, 0 GAGAL** (50 asersi; 14 kasus fungsi + 6 gate UI + 3 wiring sebelumnya) |
| 27-11-2026 | F4 | Uji visual Electron `verifikasi-ui/paket/uji-panel-impor.js` → **16 LULUS, 0 GAGAL** (1280/540 px × terang/gelap) |
| 27-11-2026 | F4 | `test-desktop-shell` 70 pemeriksaan LULUS setelah panel baru dipasang |
| 27-11-2026 | F5 | Panel `#paket-kelengkapan` (bar kemajuan, daftar sekolah belum masuk, tombol Teruskan) + `status-paket` mengirim `ringkasan` & `sekolah[]` |
| 27-11-2026 | F5 | `scripts/test-impor-paket-kecamatan-contract.js` → **30 LULUS, 0 GAGAL** (66 asersi; bagian E menguji impor → terbaca editor → FORWARDED, rute forward tak digandakan, invalidasi cache) |
| 27-11-2026 | F5 | Uji visual `uji-panel-impor.js` → **32 LULUS, 0 GAGAL** (1280/540 px × terang/gelap, termasuk bar 75% & 6 chip sekolah belum) |
| 27-11-2026 | — | Penjaga zona beku: baseline direkam ulang (nomor baris 11 region bergeser) → `ZONA BEKU UTUH` |
| 27-11-2026 | F2 | **Koreksi ikon (laporan pemilik):** ikon sebelumnya ditempel di atas latar **putih** sehingga muncul kotak putih di mode gelap. `Ikon ekspor 512.png` dibuat ulang dari sumber transparan `Ikon 3D Ekspor dengan Panah Hijau.png` (1312×1199) dengan resep `Format32bppArgb` + `Clear(Transparent)` + `CompositingMode=SourceCopy` + fit aspek, tanpa upscale — hasil 512×512, 395 KB, sudut `ARGB(0,0,0,0)` |
| 27-11-2026 | F2 | `verifikasi-ui/ikon/uji-ikon-ekspor.js` → **8 LULUS, 0 GAGAL**: piksel di luar ikon & sudut diperiksa di atas 4 latar (`#ffffff`, `#eef3fa`, `#14213a`, `#080f1f`); tangkapan `verifikasi-ui/ikon/ikon-terang-gelap.png` |
| 27-11-2026 | F6 | `scripts/test-rekap-kecamatan-paket-contract.js` → **17 LULUS, 0 GAGAL**: rekap KECAMATAN dari paket `.bosp` asli (sekolah tanpa data tidak ikut, total cocok) + `fullExport()` nyata lalu `viewSheet` membaca **BKU**, **PAJAK**, **Rekap_Semester I** |
| 27-11-2026 | F6 | Cacat diperbaiki: `payload.periode` selalu `null` untuk mode KECAMATAN → template terikat periode tak pernah terpilih; kini `periodeId` dipetakan ke master periode, dan `adminSemesterLabel()` mendahulukan periode data |
| 27-11-2026 | F6 | `npm run test-paket-kecamatan` → 20 + 16 + 30 + 17 LULUS + `test-admin-export-contract` PASS, 0 GAGAL |
| 27-11-2026 | F4/F5 | **Tab impor dipisah** (permintaan pemilik): `#panel-impor-paket` + menu `impor-paket` sendiri, panel dikeluarkan dari `#panel-editor` supaya tabel BKU/BHP kembali seperti semula; menu SPPD disembunyikan untuk admin |
| 27-11-2026 | — | **PERSEDIAAN admin**: pager sekolah ikut aktif (`REGIONAL_SCHOOL_TABS` + `rincian-barang`), judul tabel menampilkan nama sekolah aktif, dan unduhan template punya dua mode (per sekolah / semua sekolah ZIP) lewat `POST /api/admin/export-persediaan-zip` |
| 27-11-2026 | — | `scripts/test-persediaan-admin-contract.js` → **13 LULUS, 0 GAGAL** (wiring + server nyata: 200 dalam cakupan, 403 di luar cakupan, xlsx valid, ZIP berisi xlsx) |
| 27-11-2026 | — | Uji visual `verifikasi-ui/paket/uji-panel-impor.js` → **32 LULUS, 0 GAGAL**; zona beku diremap (8 region) + baseline direkam ulang → `ZONA BEKU UTUH` |

### Sudah ada di aplikasi (bukan bagian pekerjaan ini, jangan diubah)

Ini penting supaya jelas mana yang tinggal dipakai:

| Kemampuan | Letak |
|---|---|
| DB lokal SQLite + skema penuh | `lib/db-local.js` — `%APPDATA%\BOSP\data\bosp.db` |
| Sinkron sekolah (tulis ke DB lokal) | `POST /api/sync-payload` (`server.js:3456`) |
| Master sekolah dari Excel | `scripts/import-desktop-master.js` → `template/current.xlsx` |
| Periode aktif per cakupan | `POST /api/admin/active-period`, `admin_period_settings` |
| Upload multi-PDF kecamatan | `POST /api/admin/region/upload-multi`, `#regional-file-input` |
| Status dataset SYNCED→FORWARDED→VERIFIED→LOCKED | `replaceTransactionDataset`, `forwardRegionalTransactionDatasets` |
| Teruskan ke kabupaten | `POST /api/admin/region/forward` |
| Editor periksa BKU/BHP | `/api/admin/region/editor-schools`, `/editor-dataset` |
| Unduh rekap (`mode: KECAMATAN`) | `POST /api/admin/export-full`, `#admin-export-modal` |
| Format ZIP+NDJSON+checksum | `lib/bosp-file.js` (khusus migrasi penuh) |

---

## 1. Keputusan yang mengikat pekerjaan

| ID | Keputusan | Nilai | Alasan |
|---|---|---|---|
| D1 | Periode paket | **Harus sama dengan periode aktif kecamatan** | Sudah jadi aturan di jalur admin (`assertGroupsMatchActivePeriod`, `server.js:2957`). Kalau dibiarkan bebas, rekap kecamatan bisa campur semester. Saklar "terima periode lain" ditunda ke F8. |
| D2 | Status dataset setelah impor | **`SYNCED`** | Sama seperti hasil `sync-multi` hari ini. Kecamatan masih bisa memeriksa/koreksi sebelum `forward`. |
| D3 | Paket yang lebih tua dari koreksi admin | **Tidak menimpa** — tandai `PERLU_TINJAU` | Admin sudah mengoreksi sel, lalu sekolah kirim paket lama; menimpa = koreksi hilang tanpa jejak. |
| D4 | Versi format | `manifest.version = 1`, `kind = "school-sync"` | `readBundle()` sudah menolak versi lebih baru (`VERSI_TERLALU_BARU`). |
| D5 | Cakupan sekolah | SD Negeri saja (mengikuti `schoolAllowedForRegionalRole`) | Sesuai kode yang ada; tidak diubah. |
| D6 | ARKAS/RKAS | **Tidak ikut** dalam paket | Keputusan 2026-09-12: RKAS berhenti di kecamatan dan punya validasi tahun, bukan semester. |

---

## 2. Alur end-to-end yang dituju

```
LAPTOP SEKOLAH                                  LAPTOP KECAMATAN
────────────────                                ────────────────
[1] Upload PDF BOSP
      ↓
[2] Klik Sinkron  → bosp.db lokal (SYNCED)
      ↓
[3] Klik "Ekspor untuk Admin"
      ↓
   BOSP-20512345-2026-S1.bosp
   (terukur 25 KB untuk 1.758 baris,
    tanpa kredensial)
      ↓  flashdisk / WhatsApp / folder bersama
                                          [4] "Impor Paket Sekolah"
                                                ↓ 12 pemeriksaan
                                          [5] bosp.db kecamatan (SYNCED)
                                                ↓
                                          [6] Periksa di Editor BKU/BHP
                                                ↓
                                          [7] Teruskan (FORWARDED)
                                                ↓
                                          [8] Unduh Rekap Kecamatan (.xlsx / .pdf)
```

---

## 3. Kontrak data

### 3.1 Berkas

Nama: `BOSP-<NPSN>-<tahun>-S<semester>.bosp`
Contoh: `BOSP-20512345-2026-S1.bosp`

Isi (ZIP, DEFLATE):

```
manifest.json
tables/transaction_datasets.ndjson   1–2 baris (BKU, BHP)
tables/bku.ndjson                    baris BKU sekolah itu
tables/bhp.ndjson                    baris BHP sekolah itu
```

`manifest.json`:

```json
{
  "format": "bosp-export",
  "version": 1,
  "kind": "school-sync",
  "appVersion": "1.0.7",
  "createdAt": "2026-11-27T06:20:11.000Z",
  "npsn": "20512345",
  "namaSekolah": "SDN PURWADADI I",
  "kecamatan": "Purwadadi",
  "kabupaten": "Subang",
  "periode": { "tahun": 2026, "semester": 1 },
  "uploadedAt": "2026-11-20T03:11:52.000Z",
  "sourceHash": "<sha256 berkas sumber>",
  "parserVersion": "school-sync-v1",
  "counts":    { "transaction_datasets": 2, "bku": 812, "bhp": 946 },
  "checksums": { "transaction_datasets": "…", "bku": "…", "bhp": "…" },
  "totalRows": 1760
}
```

**Dilarang ada di dalam paket:** `users`, `kredensial_lokal`, `ikatan_perangkat`, `schools`, `kecamatan`, `kabupaten`, `bosp_periods`, `admin_period_settings`, `pro_orders`. Ada gate test yang gagal kalau salah satu nama tabel itu muncul di ZIP.

Batas: ukuran berkas ≤ 20 MB, baris per tabel ≤ 50.000, entri ZIP ≤ 8.

### 3.2 Rute baru

**A. Ekspor (sekolah)**

```
POST /api/sekolah/ekspor-paket
Auth : sesi role SEKOLAH (schoolId dari sesi, bukan dari body)
Body : { "periodeId": "<opsional, default periode dataset terbaru>" }
200  : application/octet-stream + Content-Disposition
422  : { code: "PAKET_KOSONG" }        belum ada dataset tersinkron
403  : { code: "SCHOOL_SCOPE_REQUIRED" }
```

**B. Impor (kecamatan)**

```
POST /api/admin/region/impor-paket      (multipart, field: pakets[])
Auth : requireRegionalUpload (ADMIN_KECAMATAN + kecamatanId)
200  : {
  "ok": true,
  "ringkasan": { "diterima": 12, "ditolak": 1, "perluTinjau": 0 },
  "hasil": [{
    "berkas": "BOSP-20512345-2026-S1.bosp",
    "status": "diterima" | "ditolak" | "perlu_tinjau",
    "npsn": "20512345", "sekolah": "SDN PURWADADI I",
    "periode": "2026-S1", "baris": { "bku": 812, "bhp": 946 },
    "kode": null, "alasan": null
  }]
}
```

**C. Status kelengkapan (kecamatan)**

```
GET /api/admin/region/status-paket?periodeId=...
200 : { "periode": "2026-S1", "total": 27, "masuk": 19, "belum": 8,
        "sekolah": [{ "npsn": "...", "nama": "...", "status": "masuk|belum",
                      "datasetStatus": "SYNCED|FORWARDED|...", "uploadedAt": "..." }] }
```

### 3.3 Dua belas pemeriksaan impor

| # | Pemeriksaan | Kode tolak |
|---|---|---|
| 1 | Ekstensi `.bosp`, ZIP terbaca, ≤ 20 MB, entri ≤ 8 | `FILE_NOT_BOSP` |
| 2 | `manifest.json` ada, `format` cocok | `FORMAT_TIDAK_DIKENAL` |
| 3 | `version` ≤ versi aplikasi | `VERSI_TERLALU_BARU` |
| 4 | `kind === 'school-sync'` | `KIND_TIDAK_DIDUKUNG` |
| 5 | Tidak memuat tabel terlarang | `TABEL_TERLARANG` |
| 6 | Checksum + jumlah baris tiap tabel cocok | `BERKAS_RUSAK` |
| 7 | NPSN ada di master lokal | `SCHOOL_NOT_FOUND` |
| 8 | Nama sekolah cocok setelah dinormalisasi | `SCHOOL_MISMATCH` |
| 9 | NPSN di dalam cakupan kecamatan akun | `REGIONAL_SCOPE_FORBIDDEN` |
| 10 | Periode = periode aktif kecamatan (D1) | `PERIOD_MISMATCH` |
| 11 | Minimal satu baris BKU/BHP | `DATASET_EMPTY` |
| 12 | Dataset tujuan belum `LOCKED`; paket tidak lebih tua dari koreksi admin (D3) | `DATASET_IMMUTABLE` / `PERLU_TINJAU` |

Semua tulis-menulis lewat `replaceTransactionDataset()` — sudah transaksional (`begin immediate` → hapus baris dataset itu → insert → `commit`), jadi impor ganda bersifat idempoten dan gagal di tengah = rollback.

---

## 4. Tahapan kerja

### F0 — Kontrak & keputusan · 5% · ✅ selesai 27-11-2026

- [x] K0.1 Kunci D1–D6 di dokumen ini
- [x] K0.2 Tulis `lib/paket-sekolah.js` sebagai kerangka: konstanta `KIND`, `MAX_BYTES`, `TABEL_DILARANG`, `TABEL_DIIZINKAN`
- [x] K0.3 Siapkan gate test `scripts/test-paket-sekolah-contract.js` + npm script `test-paket-kecamatan`

**Selesai bila:** konstanta & daftar tabel terlarang terkunci di satu modul, test bisa dijalankan. → **terpenuhi**

---

### F1 — Format paket `.bosp` sekolah · 15% · ✅ selesai 27-11-2026

- [x] K1.1 `tulisPaket({school, periode, datasets, bku, bhp})` → `{buffer, manifest, namaBerkas}`; manifest sesuai §3.1
- [x] K1.2 `bacaPaket(buffer)` → `{manifest, tables, ukuran}` + verifikasi checksum & counts
- [x] K1.3 Tolak `kind` lain, versi lebih baru, tabel terlarang (entri **atau** `manifest.counts`), entri/ukuran/baris berlebih
- [x] K1.4 Round-trip test: tulis → baca → isi identik
- [x] K1.5 Test negatif: checksum diubah → `BERKAS_RUSAK`; `kind: desktop-migration` → `KIND_TIDAK_DIDUKUNG`; `users.ndjson` disisipkan → `TABEL_TERLARANG`

**Berkas:** `lib/paket-sekolah.js` (baru, 287 baris), `scripts/test-paket-sekolah-contract.js` (baru, 20 kasus)
**Hasil:** **20 LULUS, 0 GAGAL**. Kode galat yang tersedia: `NPSN_WAJIB`, `PERIODE_TIDAK_VALID`, `PAKET_KOSONG`, `TERLALU_BANYAK_BARIS`, `FILE_NOT_BOSP`, `TERLALU_BESAR`, `TERLALU_BANYAK_ENTRI`, `FORMAT_TIDAK_DIKENAL`, `VERSI_TERLALU_BARU`, `KIND_TIDAK_DIDUKUNG`, `TABEL_TERLARANG`, `BERKAS_RUSAK`, `DATASET_EMPTY`.

---

### F2 — Ekspor dari sisi sekolah · 15% · ✅ selesai 27-11-2026

- [x] K2.1 Rute `POST /api/sekolah/ekspor-paket` + guard `requireSchoolSession` (schoolId dari sesi)
- [x] K2.2 Ambil dataset BKU/BHP sekolah itu lewat `getTransactionDataset`, baris dirapikan ke kolom kanonik
- [x] K2.3 Tolak `PAKET_KOSONG` (422) kalau belum ada dataset tersinkron, dengan pesan "jalankan Sinkron dulu"
- [x] K2.4 Nama berkas otomatis `BOSP-<NPSN>-<tahun>-S<n>.bosp`
- [x] K2.5 UI: tombol di bilah atas (`#btn-ekspor-paket`) + jendela pilih periode (`#paket-ekspor-modal`), hanya untuk peran sekolah
- [x] K2.6 Test: dua periode → masing-masing paket hanya berisi periodenya; sekolah tanpa data → `PAKET_KOSONG`

**Berkas:** `lib/paket-ekspor.js` (baru), `server.js`, `public/index.html`, `public/app.js`, `public/style.css`, `scripts/test-paket-ekspor-contract.js` (baru)
**Hasil:** **16 LULUS, 0 GAGAL**. Rute tambahan: `GET /api/sekolah/paket-periode` untuk daftar periode yang punya data.
**Catatan mutu:** tombol bawaan `.btn-blue` bergradien `#3e8bff → #1255d5` hanya 3,31:1 di ujung atas (gagal WCAG AA). Jendela ini memakai varian `#1f6fe0 → #1255d5` (4,76:1 dan 6,39:1) **hanya di dalamnya**, jadi tombol lain tidak ikut berubah.
**Bukti tampilan:** `verifikasi-ui/paket/p5-1280-terang-fix.png`, `p6-1280-gelap-final.png`, `p3-390-terang.png`; tanpa overflow di 1280 & 390, 0 error console.

---

### F3 — Impor di sisi kecamatan (inti) · 25% · ✅ selesai 27-11-2026

- [x] K3.1 Rute `POST /api/admin/region/impor-paket` (multer memory, field `pakets[]`, maks 50 berkas)
- [x] K3.2 Implementasi 12 pemeriksaan §3.3, berurutan, satu kode per kegagalan
- [x] K3.3 Penulisan lewat `replaceTransactionDataset()` dengan `parserVersion: 'paket-sekolah-v1'` + metadata asal berkas
- [x] K3.4 Aturan D3: bandingkan `manifest.uploadedAt` dengan `corrected_at`/`uploaded_at` dataset → `PERLU_TINJAU` (tidak menimpa)
- [x] K3.5 `audit_log` per berkas: aktor, NPSN, berkas, `sourceHash`, hasil
- [x] K3.6 Laporan per berkas (bukan all-or-nothing seperti `upload-multi` PDF)
- [x] K3.7 Test: idempoten (impor 2× → jumlah baris sama), rollback (baris rusak di tengah → dataset lama utuh), scope asing → `REGIONAL_SCOPE_FORBIDDEN`, periode beda → `PERIOD_MISMATCH`, `LOCKED` → `DATASET_IMMUTABLE`

**Catatan desain (ditemukan saat uji, bukan saat menulis):** `replaceTransactionDataset()` transaksional
**per dataset**, jadi satu paket berisi BKU + BHP menempuh **dua transaksi**. Kalau BHP gagal setelah BKU
tersimpan, BKU sudah terlanjur berubah. Karena itu `paket-impor.js` menyimpan cadangan kedua dataset lebih
dulu lalu memulihkannya bila penulisan kedua gagal (`kode: 'TULIS_GAGAL'`). Diuji dengan menyuntikkan
kegagalan buatan pada penulisan BHP: baris BKU kembali utuh.

**Berkas:** `server.js`, `lib/paket-sekolah.js`, `scripts/test-impor-paket-kecamatan-contract.js` (baru)
**Selesai bila:** semua skenario di K3.7 lulus dan tidak ada baris duplikat setelah impor ganda.

---

### F4 — UI impor & laporan per berkas · 15% · ✅ selesai 27-11-2026

- [x] K4.1 `#paket-file-input` (`accept=".bosp"`, `multiple`) di panel editor, bersebelahan dengan `#regional-file-input`
- [x] K4.2 Drop zone + tombol **Impor Paket Sekolah**; periode aktif ditampilkan besar di panel (mencegah salah semester)
- [x] K4.3 Tabel hasil: Berkas · NPSN · Sekolah · Periode · Baris · Status · Alasan
- [x] K4.4 Warna status pakai token yang ada (`--line`, `--muted`, `--ink`, `--red`), bukan warna baru
- [x] K4.5 Gate wiring: test memastikan ada listener yang benar-benar memanggil handler impor (meniru pelajaran `test-admin-multifile-upload-contract.js` — kode mati pernah lolos)
- [x] K4.6 Uji tampilan 540px & 1280px, terang & gelap, tanpa overflow

**Catatan desain:** impor dibuat **dua langkah** (pilih berkas → *Impor Paket Sekolah*) supaya admin melihat
periode aktif dan daftar berkas sebelum menekan. Pada lebar ≤760 px tabel 7 kolom berubah menjadi kartu
bertumpuk (label dari `data-label`), karena tabel selebar 631 px tidak muat di 540 px dan akan memaksa
gulir mendatar. Endpoint pendukung `GET /api/admin/region/status-paket` (periode aktif + jumlah sekolah
sudah/belum masuk) dipakai bersama oleh F4 dan nanti F5.

**Berkas:** `public/index.html`, `public/app.js`, `public/style.css`, `scripts/test-impor-paket-kecamatan-contract.js`
**Selesai bila:** gate wiring lulus dan impor bisa dilakukan penuh dari UI tanpa konsol.

---

### F5 — Alur kerja kecamatan: periksa → teruskan · 10% · ✅ selesai 27-11-2026

- [x] K5.1 `GET /api/admin/region/status-paket` (daftar sekolah sudah/belum masuk)
- [x] K5.2 Panel **Kelengkapan Paket**: `19 dari 27 sekolah masuk` + daftar yang belum
- [x] K5.3 Setelah impor, tombol **Teruskan** memakai `/api/admin/region/forward` yang sudah ada (tidak ada rute baru)
- [x] K5.4 Pastikan editor (`editor-schools`, `editor-dataset`) langsung memuat sekolah yang baru diimpor tanpa restart
- [x] K5.5 Test: setelah impor → sekolah muncul di `editor-schools`; setelah `forward` → status `FORWARDED`

**Catatan desain:** `status-paket` kini mengirim `ringkasan` + `sekolah[]` per sekolah (npsn, nama, masuk,
status dataset). Sumber angkanya sama dengan `editor-schools` (`listRegionalTransactionPayloads`), jadi panel
kelengkapan tidak bisa berbeda pendapat dengan daftar sekolah di editor. Tombol **Teruskan** hanya aktif bila
ada sekolah masuk; jumlah yang belum masuk ditulis sebagai `title` tombol supaya admin tahu siapa yang
tertinggal. Rute impor sekarang memanggil `regionalCache.invalidateRegionalCache()` — tanpa itu daftar
sekolah editor masih versi cache dan sekolah baru tidak muncul sampai TTL habis.

**Berkas:** `server.js`, `public/app.js`, `public/index.html`
**Selesai bila:** satu putaran penuh (impor → periksa → teruskan) jalan tanpa menyentuh DB manual.

---

### F6 — Rekap se-kecamatan · 10% · ✅ selesai 27-11-2026

- [x] K6.1 Verifikasi `POST /api/admin/export-full` `mode: KECAMATAN` memakai data hasil impor paket (bukan hanya hasil upload PDF)
- [x] K6.2 Cek isi workbook: jumlah sekolah, total penerimaan/pengeluaran, sheet `Rekap_Semester I`, `PAJAK`
- [x] K6.3 Pastikan template terikat periode (`templateRegistry.resolveTemplatePath`) dipakai lebih dulu
- [x] K6.4 Nama berkas unduhan menyebut kecamatan + periode
- [x] K6.5 Test kontrak ekspor admin dengan data paket (perluas `test-admin-export-contract`)

**Bukti:** `scripts/test-rekap-kecamatan-paket-contract.js` — **17 LULUS, 0 GAGAL**. Bagian fungsi memakai
paket `.bosp` asli: sekolah S1 mengekspor paket, dataset lokalnya dihapus, paket diimpor, lalu rekap
KECAMATAN disusun ulang seperti `resolveAdminExportPayload`. Hasilnya: sekolah hasil impor ikut, sekolah
tanpa dataset tidak ikut, BKU impor + BKU jalur PDF lama bercampur dalam satu rekap, total
penerimaan/pengeluaran sama dengan isi paket, BHP membawa `id_barang` + `realisasi`, dan dataset hasil
impor bertanda `parser_version: 'paket-sekolah-v1'`. Bagian workbook menjalankan `fullExport()` nyata dengan
`template/current.xlsx` lalu membaca kembali lewat `viewSheet`: sheet **BKU** memuat NPSN kedua sekolah dan
nominal pengeluaran dari paket, sheet **PAJAK** terisi, sheet **Rekap_Semester I** berisi angka,
`metadata.school_count = 2`.

**Cacat yang ketemu & diperbaiki:** untuk mode KECAMATAN, `payload.periode` selalu `null` karena
`listRegionalTransactionPayloads()` hanya mengembalikan `periodeId` (tanpa tahun/semester). Akibatnya
`templateRegistry.resolveTemplatePath()` tidak pernah dipanggil dan template terikat periode tidak pernah
dipakai — K6.3 gagal diam-diam. Sekarang `resolveAdminExportPayload()` memetakan `periodeId` ke master
periode (`listPeriods()`) dan mengisi `payload.periode` dari situ. `adminSemesterLabel()` juga didahulukan
membaca periode eksplisit itu, supaya nama berkas menyebut periode **datanya**, bukan periode aktif
pengaturan admin (bisa beda semester).

**Berkas:** `server.js` (`resolveAdminExportPayload`, `adminSemesterLabel`),
`scripts/test-rekap-kecamatan-paket-contract.js` (baru), `package.json` (masuk `test-paket-kecamatan`)
**Selesai bila:** rekap yang diunduh memuat tepat sekolah yang diimpor, angkanya cocok dengan isi paket, dan sekolah yang belum masuk tidak ikut. — **terpenuhi**

---

### F7 — Dokumentasi, versi, rilis · 5% · ⬜

- [ ] K7.1 `docs/PANDUAN-ADMIN-KECAMATAN.md` — langkah harian untuk operator kecamatan
- [ ] K7.2 Perbarui `docs/PANDUAN-SEKOLAH.md` — tambah bagian "Ekspor untuk Admin"
- [ ] K7.3 Naikkan versi ke `1.0.7`, `npm run dist`, uji `uji:paket` + `test-paket-kecamatan`
- [ ] K7.4 Catatan rilis + `rilis/latest.json`

**Selesai bila:** installer 1.0.7 lolos uji paket dan panduan bisa diikuti orang lain tanpa bertanya.

---

### F8 — Ditunda (jangan dikerjakan sekarang)

- ⏸️ Mode **"Impor semua dari folder"** (folder jaringan bersama)
- ⏸️ Tanda tangan Ed25519 paket (pakai pola `lib/pro-license.js`)
- ⏸️ Alur `ADMIN_KABUPATEN` / `SUPER_ADMIN` — diabaikan sesuai permintaan

---

## 5. Rencana uji

| Berkas uji | Isi | Target |
|---|---|---|
| `scripts/test-paket-sekolah-contract.js` | Round-trip, checksum, kind, versi, tabel terlarang, batas ukuran | 20 kasus — **tercapai** |
| `scripts/test-paket-ekspor-contract.js` | Ekspor per periode, tanpa id internal, wiring rute + tombol | 16 kasus — **tercapai** |
| `scripts/test-impor-paket-kecamatan-contract.js` | 12 pemeriksaan + idempoten + rollback + scope + periode + LOCKED + wiring rute & UI | 66 assert / 30 kasus — **tercapai** |
| `verifikasi-ui/paket/uji-panel-impor.js` | Tampilan panel impor & kelengkapan: 1280/540 px, terang/gelap, tanpa overflow | 32 pemeriksaan — **tercapai** |
| `scripts/test-rekap-kecamatan-paket-contract.js` | Rekap kecamatan memakai data paket: agregasi + workbook nyata (BKU/PAJAK/Rekap_Semester I) + template terikat periode + nama berkas | 17 kasus — **tercapai** |
| `verifikasi-ui/ikon/uji-ikon-ekspor.js` | Ikon ekspor tetap transparan di 4 latar (mode terang/gelap) | 8 pemeriksaan — **tercapai** |

Cara jalan: `npm run test-paket-kecamatan` (gabungan kelima berkas: paket-sekolah, paket-ekspor, impor-paket, rekap-kecamatan, admin-export), `npx electron verifikasi-ui/paket/uji-panel-impor.js` dan `npx electron verifikasi-ui/ikon/uji-ikon-ekspor.js` untuk tampilan, lalu `npm run test-desktop` untuk memastikan tidak ada regresi cangkang desktop. DB uji memakai `BOSP_LOCAL_DB` ke berkas sementara, jadi `bosp.db` asli tidak tersentuh.

Test wajib punya dua bagian seperti gate yang sudah ada: **WIRING** (elemen & listener benar-benar terpasang) dan **FUNGSI** (perilaku nyata), supaya tidak lulus palsu hanya karena string-nya ada.

---

## 6. Risiko & penanganan

| Risiko | Dampak | Penanganan |
|---|---|---|
| Master sekolah di laptop kecamatan belum lengkap | Semua paket ditolak `SCHOOL_NOT_FOUND` | Panel impor menampilkan jumlah sekolah di master; kalau 0, tampilkan instruksi `import-desktop-master` |
| Periode aktif kecamatan salah | Semua ditolak `PERIOD_MISMATCH` | Periode aktif ditampilkan besar di panel impor + di laporan penolakan |
| Sekolah belum pernah Sinkron | Paket kosong / tombol mati | Tombol ekspor disabled + pesan "Sinkron dulu" |
| Nama sekolah beda tipis antara master dan paket | `SCHOOL_MISMATCH` | Bandingkan bentuk ternormalisasi; tampilkan dua nama berdampingan di alasan |
| Koreksi admin tertimpa paket lama | Kehilangan koreksi | Aturan D3: `PERLU_TINJAU`, tidak menimpa |
| Paket besar / zip bomb | Aplikasi berat | Batas 20 MB, 8 entri, 50.000 baris/tabel, counts diperiksa sebelum inflate penuh |
| Dua orang mengimpor bersamaan | Dataset saling menimpa | `busy_timeout=5000` + transaksi `begin immediate` yang sudah ada; laporan menyebut berkas mana yang menang |

---

## 7. Cara progres dilaporkan

Setiap kali satu tahap selesai, dokumen ini diperbarui:

1. `⬜` → `✅` pada butir tugas.
2. Kolom **Status** di tabel §0 diganti, dan **Total** dihitung ulang.
3. Ditambah satu baris **bukti**: nama test + jumlah LULUS, atau nama commit/berkas.
4. Kalau ada keputusan baru di tengah jalan, ditambahkan ke tabel §1 dengan ID baru (`D7`, `D8`, …), tidak menghapus yang lama.

Artinya: kalau lu buka dokumen ini kapan pun, bagian §0 langsung menjawab "sudah sampai mana", dan bagian §4 menjawab "apa lagi yang belum".





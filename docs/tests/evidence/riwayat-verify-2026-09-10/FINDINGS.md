# Verifikasi Jalur Riwayat — KERTAS KERJA BOSP 2026

**Tanggal audit:** 2026-09-10, 13:44–13:58 WIB (Asia/Jakarta)
**Metode:** verifikasi langsung di browser (read-only), Chrome user profile
**Kesimpulan singkat:** Bug A = **MASIH ADA**, Bug B = **MASIH ADA**, Bug C (tabel kosong setelah refresh) = **HILANG** (data langsung terisi di mode live).

---

## 1. ENVIRONMENT

| Item | Nilai |
|---|---|
| URL | `http://localhost:3000/` |
| Aplikasi | SPA "KERTAS KERJA BOSP 2026" (`KERTAS KERJA` / `TAHUN ANGGARAN 2026`) |
| Role terkonfirmasi | Banner header: **"ADMIN KECAMATAN"** — scope **"Purwadadi"** |
| Akun | `kec.purwadadi@domain.com` (password diisi autofill Chrome; TIDAK ditampilkan/dicatat di mana pun) |
| Login | Klik tombol **"Masuk"** (bukan "Login dengan Google") → berhasil |
| Browser | Chrome 152, Windows x64, viewport **1920×889** |
| Server | node PID 14392, HEAD `2b185ce` (per konteks tugas) |
| Console error selama seluruh sesi | **0 error** (dibaca di tiap tahap via `errors`) |

---

## 2. SETUP RIWAYAT (Langkah 1)

Klik tombol **"Riwayat data"** di header → dialog **"Folder Riwayat Data"** / subjudul *"Dataset tersimpan per periode"*.

Dataset yang dipilih:

| Field | Nilai |
|---|---|
| Nama | **Kertas Kerja SD Semester I 2026** |
| Jumlah sekolah | **6/35 sekolah** |
| Tipe data | BHP + BKU |
| Status badge | **FORWARDED** |
| Update | 10/9/2026, 11.22.19 |
| Lock | **Terkunci** |
| `data-history-select` | `SUMMARY\|KERTAS_KERJA\|SD\|8bdef28b-13cc-48d2-8a69-895db94bf9ba` |

Dataset kedua (tidak dipakai): "ARKAS SD PERIODE 2026" — 2/35 sekolah, ARKAS, FORWARDED, Update 3/9/2026 12.13.15, Terkunci.

### Request yang terjadi + status HTTP

| Request | Status |
|---|---|
| `GET /api/dataset-history` | 200 |
| `GET /api/dataset-history/group/SUMMARY%7CKERTAS_KERJA%7CSD%7C8bdef28b-…` | **200** |
| `GET /api/admin/region/editor-dataset?npsn=20232668&historyGroupId=SUMMARY%7C…` | **200** |
| `GET /api/admin/region/editor-dataset?npsn=20232762&historyGroupId=SUMMARY%7C…` | 200 |
| `GET /api/admin/region/editor-dataset?npsn=20232668` (live, setelah refresh) | 200 |

> Catatan teknis: tool network-log browser tidak mengembalikan entri (selalu kosong), sehingga daftar request diambil dari `performance.getEntriesByType('resource')` dan **status code** diverifikasi dengan mengulang GET yang sama (`fetch(..., {credentials:'include'})`). Nilai status di atas adalah hasil fetch langsung.

### Isi group API (kutipan JSON, dipotong)

```json
{"groupId":"SUMMARY|KERTAS_KERJA|SD|8bdef28b-13cc-48d2-8a69-895db94bf9ba",
 "groupType":"SUMMARY","summaryKind":"KERTAS_KERJA","level":"SD",
 "datasetTypes":["BHP","BKU"],
 "scopeSchoolCount":35,"syncedSchoolCount":6,
 "datasets":[ { "datasetType":"BHP", "metadata":{"npsn":"20232848","nama_sekolah":"SD NEGERI KALIMEKAR"},
   "rows":[ {"id":"…","school_id":"5be60895-…","tanggal":"…","kode_kegiatan":"…","kode_rekening":"…",
             "nomor_bukti":"…","id_barang":"…","uraian":"…","jumlah":…,"harga_satuan":…,"realisasi":…} ] } ] }
```

Sekolah dalam dataset (6): `20232668` CIDANGDEUR (BHP 243 / BKU 383), `20232762` EKABAKTI (70/260), `20232848` KALIMEKAR (90/294), `20232932` KORANJI (211/544), `20233069` PAGON (75/252), `20233250` SIDAMEKAR (136/436). Total BHP 825 baris, BKU 2169 baris.

---

## 3. BUG A — kolom kode kosong di UI padahal API terisi → **MASIH ADA**

### 3.1 Tab BHP (riwayat), sekolah 20232668 — badge "Data BHP **243 baris**"

| Kolom UI | Terisi | Total |
|---|---|---|
| KDJNS | **0** | 243 |
| KODE KEGIATAN | **0** | 243 |
| KODE REKENING | **0** | 243 |
| NOMOR BUKTI | **0** | 243 |
| ID BARANG | **0** | 243 |
| HARGA SATUAN | **0** | 243 |
| NPSN / TANGGAL / URAIAN / QTY / REALISASI | 243 | 243 |

Baris pertama (nilai sel apa adanya): `["1","20232668","","2026-04-08","","","","","Belanja Cetak dan Penjilidan Kertas-","35","","350.000"]`

### 3.2 Field di response API riwayat untuk row BHP (243 baris, sekolah 20232668)

| Field | keyPresent | nonEmpty |
|---|---|---|
| `kode_kegiatan` | 243 | **243 (terisi)** |
| `kode_rekening` | 243 | **243 (terisi)** |
| `nomor_bukti` | 243 | **243 (terisi)** |
| `id_barang` | 243 | **243 (terisi)** |
| `harga_satuan` | 243 | **243 (terisi)** |
| `realisasi` | 243 | 243 |
| `kodeKegiatan` (camelCase) | **0 (tidak ada)** | 0 |
| `kodeRekening` | **0** | 0 |
| `nomorBukti` | **0** | 0 |
| `idBarang` | **0** | 0 |
| `hargaSatuan` | **0** | 0 |
| `kdjns` | **0 (tidak ada di API sama sekali)** | 0 |

**Kesimpulan 3.2:** API jalur riwayat mengirim **snake_case** (`kode_kegiatan`, `kode_rekening`, `nomor_bukti`, `id_barang`, `harga_satuan`) — **hanya** snake_case, tidak ada varian camelCase. Field `kdjns` tidak ada di payload manapun.

### 3.3 Kontrol jalur LIVE (sekolah & baris yang sama persis — 20232668, 243 baris)

Endpoint live `GET /api/admin/region/editor-dataset?npsn=20232668` mengembalikan key **camelCase**:
`tanggal, kodeKegiatan, kodeRekening, nomorBukti, idBarang, uraian, jumlah, hargaSatuan, realisasi, sourceRow, npsn`.

UI live yang sama:

| Kolom UI | Terisi | Total |
|---|---|---|
| KDJNS | **243** | 243 |
| KODE KEGIATAN | **243** | 243 |
| KODE REKENING | **243** | 243 |
| NOMOR BUKTI | **243** | 243 |
| ID BARANG | **243** | 243 |
| HARGA SATUAN | **243** | 243 |

Baris pertama LIVE: KDJNS `1.1.12.01.0`, KODE KEGIATAN `03.03.14.`, KODE REKENING `5.1.02.01.01.0026`, NOMOR BUKTI `BNU34`, ID BARANG `1.1.12.01.03.0003.029 56-1-510201010026`, HARGA SATUAN `10.000`.

**Diagnosis:** UI membaca field camelCase; payload jalur riwayat hanya menyediakan snake_case → seluruh kolom kode kosong di mode riwayat, sementara jalur live normal.

### 3.4 Tab BKU (riwayat), sekolah 20232668 — badge "Data BKU 383 baris"

| Kolom UI | Terisi | Total | Padanan nonEmpty di API riwayat |
|---|---|---|---|
| KODE KEGIATAN | **0** | 383 | `kode_kegiatan` nonEmpty **303** |
| KODE REKENING | **0** | 383 | `kode_rekening` nonEmpty **306** |
| NOMOR BUKTI | **0** | 383 | `nomor_bukti` nonEmpty **304** |
| NPSN / TANGGAL / URAIAN / PENERIMAAN / PENGELUARAN / SALDO | terisi | 383 | — |

**Kontrol LIVE BKU (sekolah yang sama, 383 baris):** KODE KEGIATAN **303**/383, KODE REKENING **306**/383, NOMOR BUKTI **304**/383 — **cocok persis** dengan hitungan nonEmpty API riwayat. Artinya data riwayat benar-benar ada, hanya tidak terbaca oleh UI.

---

## 4. BUG B — pager/sekolah → **MASIH ADA**

### Tab BHP (riwayat)

| State | Kolom pencarian (auto) | Footer (teks apa adanya) | Badge | Baris | NPSN unik | Pager |
|---|---|---|---|---|---|---|
| a. Baru dibuka (tanpa interaksi) | `20232668` (auto-terisi) | **"Menampilkan 1 dari 1 sekolah"** | Data BHP 243 baris | 243 | 1 | 1 halaman |
| b. Pencarian dikosongkan | `` (kosong) | **"Menampilkan 1 dari 6 sekolah"** | Data BHP 825 baris | **825** | **6** | 1 2 3 4 5 6 |
| c. Klik halaman 2 | **`SD NEGERI EKABAKTI`** (auto-terisi) | **"Menampilkan 1 dari 1 sekolah"** | Data BHP 70 baris | 70 | 1 (`20232762`) | kolaps → 1 halaman |
| d. Klik halaman 1 lagi | tetap `SD NEGERI EKABAKTI` | "Menampilkan 1 dari 1 sekolah" | Data BHP 70 baris | 70 | 1 (`20232762`) | 1 halaman |
| e. Ketik `KORANJI` | `KORANJI` | **"Menampilkan 1 dari 6 sekolah"** | Data BHP 825 baris | **825** | **6** | 1 2 3 4 5 6 |
| e-reset (dikosongkan) | `` | "Menampilkan 1 dari 6 sekolah" | Data BHP 825 baris | 825 | 6 | 1 2 3 4 5 6 |

Bukti pager (HTML mentah, state b):
```html
<div class="table-footer" id="table-footer">
  <span id="page-info">Menampilkan 1 dari 6 sekolah</span>
  <div class="pager" id="pager">
    <button class="page-btn" disabled>…</button>
    <button class="page-btn active">1</button>
    <button class="page-btn">2</button>…<button class="page-btn">6</button>
  </div>
</div>
```
Distribusi NPSN state b (825 baris): `20232668`:243, `20232762`:70, `20232848`:90, `20232932`:211, `20233069`:75, `20233250`:136 → **6 sekolah tampil sekaligus** walau footer bilang "1 dari 6".

### Tab BKU (riwayat)

| State | Kolom pencarian | Footer | Badge | Baris | NPSN unik | Pager |
|---|---|---|---|---|---|---|
| a. Baru dibuka | `` (kosong) | **"Menampilkan 1 dari 6 sekolah"** | Data BKU **2169 baris** | 2169 | **6** | 1 2 3 4 5 6 |
| c. Klik halaman 2 | **`SD NEGERI EKABAKTI`** | **"Menampilkan 1 dari 1 sekolah"** | Data BKU 260 baris | 260 | 1 (`20232762`) | kolaps → 1 halaman |

Distribusi NPSN BKU (2169 baris): 20232668:383, 20232762:260, 20232848:294, 20232932:544, 20233069:252, 20233250:436.

### Tab PAJAK dan RO (uji kebocoran pager)

| Tab | Elemen pager | Footer | Isi tabel |
|---|---|---|---|
| PAJAK | `#view-pager` **halaman 2 aktif** (1–6) | `#view-table-footer`: **"Menampilkan 2 dari 6 sekolah"** | 344 baris data, **6 NPSN berbeda** (20232668:26, 20232762:58, 20232848:49, 20232932:91, 20233069:34, 20233250:85) |
| RO | `#view-pager` **halaman 2 aktif** (1–6) | `#view-table-footer`: **"Menampilkan 2 dari 6 sekolah"** | 284 baris; hanya NPSN `20232762` (283 baris data + 1 baris header) |

Temuan tambahan: pemilihan halaman (**page 2**) **terbawa** dari tab BKU ke PAJAK dan RO tanpa interaksi (state pager bocor antar tab). Daftar 6 sekolah tetap ditampilkan pada selector PAJAK/RO, namun footer/pager sudah dalam keadaan "2 dari 6".

### Ringkasan Bug B (berdasarkan pengamatan langsung)

| Sub-gejala | Status | Bukti |
|---|---|---|
| (i) Footer "1 dari N" tapi tabel memuat baris beberapa sekolah | **MASIH ADA** | BHP: footer "1 dari 6", tabel 825 baris / 6 NPSN. BKU: footer "1 dari 6", tabel 2169 baris / 6 NPSN. PAJAK: footer "2 dari 6", tabel memuat 6 NPSN. |
| (ii) Klik halaman 2 mengisi otomatis kolom pencarian | **MASIH ADA** | Setelah klik pager hal. 2 → `#editor-regional-school-select` = `SD NEGERI EKABAKTI`. Juga saat riwayat baru dibuka kolom terisi `20232668`. |
| (iii) Daftar sekolah menyempit jadi 1 setelah pindah sekolah | **MASIH ADA** | Pager 6 tombol → kolaps menjadi 1 tombol; footer jadi "1 dari 1". Klik hal. 1 **tidak** mengembalikan ke sekolah 1 (tetap `20232762`). |

---

## 5. BUG C — setelah refresh → **HILANG** (tabel tidak kosong)

Kondisi sebelum refresh: konteks **riwayat** aktif, tab BKU, satu sekolah terpilih (`20232762` EKABAKTI), badge "Data BKU **260 baris**", footer "Menampilkan 1 dari 1 sekolah", pencarian `SD NEGERI EKABAKTI`.

Aksi: **F5 / reload penuh** halaman.

| Pertanyaan | Hasil pengamatan |
|---|---|
| Dialog riwayat masih terbuka? | **Tidak.** Tidak ada dialog "Folder Riwayat Data" setelah reload. |
| Konteks riwayat masih ada? | **Tidak.** Tidak ada teks "Riwayat" sama sekali di halaman; API dipanggil tanpa `historyGroupId`. |
| Aplikasi kembali ke live? | **Ya.** Request pasca-refresh: `/api/admin/region/editor-dataset?npsn=20232668` (tanpa historyGroupId). Pencarian kembali ke `SD NEGERI CIDANGDEUR` (default live). |
| Berapa baris di tabel BKU? | Badge **"Data BKU 383 baris"** (data live CIDANGDEUR), footer **"Menampilkan 1 dari 1 sekolah"**. |
| Tabel kosong (0 baris) sebelum interaksi? | **Tidak.** 383 baris sudah terisi tanpa interaksi perubahan data apa pun. |

Request setelah refresh dan statusnya:

| Request | Status |
|---|---|
| `GET /api/auth/google-status` | 200 |
| `GET /api/auth/me` | 200 (sesi login tetap valid; banner ADMIN KECAMATAN Purwadadi tetap tampil) |
| `GET /api/admin/periods` | 200 |
| `GET /api/settings` | 200 |
| `GET /api/admin/region/editor-schools` | 200 |
| `GET /api/admin/region/editor-dataset?npsn=20232668` | 200 |

Catatan: sesaat setelah reload, panel "PENGATURAN AKUN" dalam keadaan terbuka dan menutupi area tabel; panel ditutup (Esc + pilih menu BKU) lalu tabel dibaca. Data BKU sudah dimuat oleh request reload (tanpa interaksi pengguna).

---

## 6. POIN 3 & 5 — perilaku saat satu sekolah dipilih lewat pager

| Aspek | Hasil |
|---|---|
| Tabel hanya memuat baris sekolah terpilih? (NPSN unik) | **Ya** untuk BHP (70 baris, hanya `20232762`), BKU (260 baris, hanya `20232762`), dan RO (283 baris, hanya `20232762`). |
| Pager tetap menunjukkan seluruh sekolah (mis. "2 dari 2")? | **Tidak.** Pager justru **kolaps** menjadi 1 halaman dengan footer "Menampilkan 1 dari 1 sekolah" — daftar sekolah tidak dipertahankan. |
| Pengecualian | **PAJAK**: tabel tetap memuat baris dari 6 sekolah (344 baris, 6 NPSN) sementara footer menyatakan "2 dari 6 sekolah". |

---

## 7. TABEL RINGKASAN TEMUAN

| Temuan | Status | Bukti kunci |
|---|---|---|
| **Bug A** — kolom kode kosong di UI riwayat padahal API terisi | **MASIH ADA** | BHP riwayat: KDJNS/KODE KEGIATAN/KODE REKENING/NOMOR BUKTI/ID BARANG/HARGA SATUAN = **0/243** tiap kolom. API riwayat: `kode_kegiatan`/`kode_rekening`/`nomor_bukti`/`id_barang`/`harga_satuan` = **243/243 nonEmpty** (snake_case). LIVE kontrol: **243/243 terisi** tiap kolom (camelCase). BKU riwayat: KODE KEGIATAN 0/383, REKENING 0/383, BUKTI 0/383 vs API nonEmpty 303/306/304 = live UI 303/306/304. |
| **Bug B (i)** — footer "1 dari N" padahal tabel multi-sekolah | **MASIH ADA** | BHP: "Menampilkan 1 dari 6 sekolah" + 825 baris / 6 NPSN. BKU: "Menampilkan 1 dari 6 sekolah" + 2169 baris / 6 NPSN. PAJAK: "Menampilkan 2 dari 6 sekolah" + 6 NPSN di tabel. |
| **Bug B (ii)** — pager mengisi otomatis kolom pencarian | **MASIH ADA** | Klik hal. 2 → `#editor-regional-school-select` = `SD NEGERI EKABAKTI` (BHP & BKU). |
| **Bug B (iii)** — daftar sekolah menyempit jadi 1 | **MASIH ADA** | Pager 6 tombol → 1 tombol; footer "1 dari 1"; klik hal. 1 tidak kembali ke sekolah 1. |
| **Bug B tambahan** — state pager bocor antar tab | **MASIH ADA** | PAJAK & RO langsung menampilkan halaman **2** aktif ("Menampilkan 2 dari 6 sekolah") tanpa interaksi. |
| **Bug C** — tabel kosong setelah refresh | **HILANG** | Setelah F5 pada konteks riwayat: app kembali ke **live**, request `editor-dataset?npsn=20232668` (200, tanpa historyGroupId), tabel BKU **"383 baris"**, footer "Menampilkan 1 dari 1 sekolah" — tidak kosong. |
| **Bug C** — konteks riwayat dipulihkan setelah refresh | **MASIH ADA** (perilaku: konteks riwayat tidak bertahan) | Dialog riwayat tertutup, tidak ada penanda riwayat, data yang dimuat adalah data live. |

---

## 8. YANG TIDAK DAPAT DIVERIFIKASI

1. **Skenario "Menampilkan 1 dari 2 sekolah" persis seperti disebut tugas** — dataset "Kertas Kerja SD Semester I 2026" pada build ini nyatanya berisi **6 sekolah tersinkron (6/35)**. Pengujian dilakukan dengan 6 sekolah; angka "2 sekolah" tidak dapat direproduksi pada dataset ini.
2. **Filter pencarian berbasis teks bebas** — mengetik `KORANJI` **tidak** memfilter tabel (tetap 825 baris / 6 sekolah); penyaringan hanya terjadi saat sekolah dipilih lewat pager. Pengisian teks pada kolom pencarian dilakukan secara programatik (native input setter + event `input`/`change`), bukan penekanan tombol per karakter — perilaku "search-as-you-type" per-keystroke tidak dapat dipastikan.
3. **Status HTTP pada jaringan yang benar-benar dijalankan halaman** — tool network-capture browser tidak menangkap entri apa pun (selalu kosong). Status diambil dengan mengulang GET identik (200). Status per-interaksi UI tidak terverifikasi secara langsung dari log jaringan halaman.
4. **Unggah PDF / native file picker / sinkron / atur periode / hapus** — **tidak diuji** sesuai instruksi read-only. Tombol-tombol tersebut tidak pernah diklik.
5. **Perilaku pager pada tab selain yang diuji** (ARKAS, REKAP SEMESTER, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, UNDUH) — tidak diuji.
6. **Penyebab persis kolom `KDJNS`** — field `kdjns`/`kd_jns` **tidak ada** di payload API (riwayat maupun live) maupun di objek row; tidak dapat dipastikan dari mana kolom ini seharusnya diisi.

---

## 9. DAFTAR SCREENSHOT

| File | CDN | Keterangan |
|---|---|---|
| `shot-01-state.png` | https://sc02.alicdn.com/kf/A8e9e581ffd6a49c89de32a466ec09c5eD.png | Tab BHP riwayat, kolom kode kosong, footer "Menampilkan 1 dari 1 sekolah" |
| `shot-02-BHP-history-opened.png` | https://sc02.alicdn.com/kf/Afc2cb16033cc490596a4ce3b188e1c99D.png | State (a) Bug B — BHP riwayat baru dibuka (pencarian auto `20232668`) |
| `shot-03-BKU-history-all-schools.png` | https://sc02.alicdn.com/kf/A10c612efd28b44fcb667ca96cc4734a8Z.png | BKU riwayat: 2169 baris/6 sekolah, footer "Menampilkan 1 dari 6 sekolah", pencarian kosong |
| `shot-04-BHP-live-control.png` | https://sc02.alicdn.com/kf/Aa28c7c496ade4377acc51f384b8317a7h.png | **Kontrol LIVE** BHP (243 baris, semua kolom kode TERISI) |

## 10. FILE DATA PENDUKUNG

| File | Isi |
|---|---|
| `api-group-analysis.json` | Analisis field per-row dari `GET /api/dataset-history/group/SUMMARY\|KERTAS_KERJA\|SD\|8bdef28b-…` (12 dataset, 6 sekolah) |

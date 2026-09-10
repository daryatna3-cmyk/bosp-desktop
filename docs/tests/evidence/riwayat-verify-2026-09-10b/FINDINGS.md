# VERIFIKASI READ-ONLY — Kolom kode pada jalur RIWAYAT (Bug A)

- **Tanggal verifikasi:** 10 September 2026
- **Aplikasi:** http://localhost:3000 — "APLIKASI KERTAS KERJA TAHUN ANGGARAN 2026"
- **Browser:** Chrome user (sesi login Chrome user)
- **Aktor:** `kec.purwadadi@domain.com` — role `ADMIN_KECAMATAN`, kecamatan **Purwadadi**
- **Sifat:** READ-ONLY. Tidak ada upload / sync / hapus / atur periode / unduh.

---

## 0. Catatan sesi (penting)

Saat halaman pertama dibuka, SPA menampilkan banner "ADMIN KECAMATAN Purwadadi" + data, **tetapi sesi server sudah tidak valid**:

| Endpoint | Status | Body |
|---|---|---|
| `GET /api/auth/me` | 401 | `{"authenticated":false}` |
| `GET /api/session` | 401 | `{"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}` |
| `GET /api/dataset-history` | 401 | `{"error":"AUTH_REQUIRED","code":"DATASET_HISTORY_FAILED"}` |
| `GET /api/admin/region/editor-dataset?npsn=20232668` | 401 | `{"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}` |
| `GET /api/sheet/BKU?npsn=20232668` | 401 | `{"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}` |

Modal "Folder Riwayat Data" menampilkan teks `AUTH_REQUIRED`. **Halaman di-reload**, form login muncul, lalu login ulang:
- Username `kec.purwadadi@domain.com` diketik manual; **password diisi otomatis oleh autofill Chrome** (tidak pernah ditampilkan/disalin).
- Klik "Masuk" → `GET /api/auth/me` → **200** `{"authenticated":true,"user":{"username":"kec.purwadadi@domain.com","role":"ADMIN_KECAMATAN","kecamatanId":"1c2f098b-..."}}`

Semua pengukuran di bawah dilakukan **setelah** login valid.

---

## 1. Konfirmasi scope

- Banner: **ADMIN KECAMATAN — Purwadadi** ✅
- Periode aktif: **Semester I 2026**

---

## 2. Dataset riwayat

Buka **Riwayat data → Folder Riwayat Data**, isi folder:

| Dataset | Sekolah tersinkron | Tipe | Status | Update |
|---|---|---|---|---|
| **Kertas Kerja SD Semester I 2026** | **6/35 sekolah** | BHP + BKU | FORWARDED | 10/9/2026, 11.22.19 (Terkunci) |
| ARKAS SD PERIODE 2026 | 2/35 sekolah | ARKAS | FORWARDED | 3/9/2026, 12.13.15 (Terkunci) |

- **groupId:** `SUMMARY|KERTAS_KERJA|SD|8bdef28b-13cc-48d2-8a69-895db94bf9ba`
- **6 sekolah tersinkron** (dari `GET /api/dataset-history/group/...`):

| NPSN | Nama Sekolah |
|---|---|
| **20232668** | **SD NEGERI CIDANGDEUR** ← terpilih default |
| 20232762 | SD NEGERI EKABAKTI |
| 20232848 | SD NEGERI KALIMEKAR |
| 20232932 | SD NEGERI KORANJI |
| 20233069 | SD NEGERI PAGON |
| 20233250 | SD NEGERI SIDAMEKAR |

- **Sekolah terpilih default:** SD NEGERI CIDANGDEUR (20232668). Tampilan riwayat menampilkan **"Menampilkan 1 dari 1 sekolah"** → verifikasi UI dilakukan untuk sekolah 20232668.
- Konfirmasi mode riwayat: request `GET /api/admin/region/editor-dataset?npsn=20232668&historyGroupId=SUMMARY%7CKERTAS_KERJA%7CSD%7C8bdef28b-...` benar-benar dipanggil saat tab BHP & BKU diklik di konteks riwayat.

---

## 3. HASIL — Tab BHP (riwayat, sekolah 20232668, **243 baris**)

| Kolom | RIWAYAT terisi/total | LIVE terisi/total | Status |
|---|---|---|---|
| KdJns | **243/243** | 243/243 | **COCOK** |
| KODE KEGIATAN | **243/243** | 243/243 | **COCOK** |
| Kode Rekening | **243/243** | 243/243 | **COCOK** |
| NOMOR BUKTI | **243/243** | 243/243 | **COCOK** |
| ID Barang | **243/243** | 243/243 | **COCOK** |
| HARGA SATUAN | **243/243** | 243/243 | **COCOK** |

> **Bandingkan baseline SEBELUM perbaikan: 0/243 untuk keenam kolom (SEMUA KOSONG).**
> Sekarang **243/243 untuk keenam kolom** → Bug A pada BHP **HILANG**.

---

## 4. HASIL — Tab BKU (riwayat, sekolah 20232668, **383 baris**)

| Kolom | RIWAYAT terisi/total | LIVE terisi/total | Status |
|---|---|---|---|
| KODE KEGIATAN | **303/383** | 303/383 | **COCOK** |
| KODE REKENING | **306/383** | 306/383 | **COCOK** |
| NOMOR BUKTI | **304/383** | 304/383 | **COCOK** |

> **Bandingkan baseline SEBELUM perbaikan: riwayat 0/383 untuk ketiga kolom** (API saat itu 303/306/304). Sekarang riwayat **303/306/304** = identik dengan live → Bug A pada BKU **HILANG**.

---

## 5. KONTROL LIVE (sekolah sama, 20232668)

Muat ulang halaman → keluar dari konteks riwayat. Dikonfirmasi request live **tanpa** `historyGroupId`: `GET /api/admin/region/editor-dataset?npsn=20232668`.

- **BKU live (383 baris):** KODE KEGIATAN **303/383**, KODE REKENING **306/383**, NOMOR BUKTI **304/383** — sama persis dengan riwayat.
- **BHP live (243 baris):** KdJns **243/243**, KODE KEGIATAN **243/243**, Kode Rekening **243/243**, NOMOR BUKTI **243/243**, ID Barang **243/243**, HARGA SATUAN **243/243** — sama persis dengan riwayat.

---

## 6. Kutipan response API riwayat

`GET /api/admin/region/editor-dataset?npsn=20232668&historyGroupId=SUMMARY%7CKERTAS_KERJA%7CSD%7C8bdef28b-13cc-48d2-8a69-895db94bf9ba`

- **HTTP 200** · `mode: "single"` · `npsn: "20232668"` · `periode: "8bdef28b-..."` · `bhp` = **243** baris · `bku` = **383** baris

### Field camelCase (BARU) — jumlah nonEmpty

| Collection | kodeKegiatan | kodeRekening | nomorBukti | idBarang | hargaSatuan |
|---|---|---|---|---|---|
| **bhp (243)** | **243** | **243** | **243** | **243** | **243** |
| **bku (383)** | **303** | **306** | **304** | – | – |

→ **Setiap row BHP/BKU pada payload riwayat sekarang memiliki field camelCase dan terisi.**

### Field snake_case (MASIH ADA?)

**Ya, masih ada — dan pada payload riwayat ikut terisi.**

| Collection | kode_kegiatan | kode_rekening | nomor_bukti | id_barang | harga_satuan |
|---|---|---|---|---|---|
| bhp (243) | 243 | 243 | 243 | 243 | 243 |
| bku (383) | 303 | 306 | 304 | – | – |

Key rows: bhp = `...,kode_kegiatan,kode_rekening,nomor_bukti,id_barang,harga_satuan,...,kodeKegiatan,kodeRekening,nomorBukti,idBarang,hargaSatuan,sourceRow` — **kedua bentuk hadir bersamaan**.

### Catatan asimetri live vs riwayat (di luar Bug A, temuan tambahan)

- Payload **riwayat**: camelCase **terisi** DAN snake_case **terisi**.
- Payload **live**: camelCase **terisi**, snake_case **KOSONG** (`kode_kegiatan` 0/243 BHP & 0/383 BKU; `nomor_bukti` 0/383 BKU).
- UI membaca field camelCase pada kedua mode → kolom tampil terisi.

### KdJns

- **Tidak ada** key `kdJns` maupun `kd_jns` di payload API (0 pada keduanya).
- Namun kolom **KdJns di UI terisi 243/243** (nilai contoh `1.1.12.01.0`) baik di riwayat maupun live → nilai KdJns diturunkan di sisi klien, bukan berasal dari field JSON ini.

---

## 7. Console error & status HTTP

- **Console error:** **TIDAK ADA** (`browser_console` level=error → daftar kosong).
- **JS exception:** tidak ada.
- **Status HTTP:** `editor-dataset` (live) = **200**, `editor-dataset?...&historyGroupId=...` (riwayat) = **200**, `dataset-history` = **200** (setelah login), `dataset-history/group/...` = **200**.
- Sebelum login: 401 AUTH_REQUIRED (lihat bagian 0).

---

## 8. KESIMPULAN

### Bug A: **HILANG (FIXED)** — terverifikasi dengan angka

| Bukti | SEBELUM | SESUDAH |
|---|---|---|
| BHP riwayat, 6 kolom | 0/243 semua kolom | **243/243 semua kolom** |
| BKU riwayat, 3 kolom | 0/383 semua kolom | **303/306/304 dari 383** |
| BHP riwayat vs live | tidak cocok | **243/243 = 243/243 (COCOK seluruh 6 kolom)** |
| BKU riwayat vs live | tidak cocok | **303/306/304 = 303/306/304 (COCOK)** |
| API riwayat camelCase | tidak ada / kosong | **hadir & terisi penuh (BHP 243, BKU 303/306/304)** |

Normalizer sisi server kini memancarkan alias camelCase (`kodeKegiatan`, `kodeRekening`, `nomorBukti`, `idBarang`, `hargaSatuan`) pada jalur riwayat sehingga UI riwayat menampilkan kolom kode identik dengan data live.

### Yang TIDAK DAPAT DIVERIFIKASI

1. **Kondisi "sebelum perbaikan"** tidak diukur ulang (mustahil pasca-perbaikan) — angka pembanding sebelum diambil dari briefing tugas, bukan hasil pengukuran sesi ini.
2. **Hanya sekolah default (20232668) diverifikasi di UI riwayat** — UI riwayat menampilkan 1 sekolah pada satu waktu ("Menampilkan 1 dari 1 sekolah"); 5 sekolah tersinkron lainnya (20232762, 20232848, 20232932, 20233069, 20233250) belum diperiksa per kolom.
3. **Sumber nilai KdJns** tidak dapat dipastikan dari API (field tidak ada di payload; kemungkinan diturunkan di sisi klien).
4. **Penyimpanan berkas screenshot:** `savePath` browser sempat tertunda; 2 dari 3 berkas diambil ulang dari CDN dan tersimpan sebagai **WebP** (bukan PNG) meski berekstensi asal `.png`.

---

## Lampiran — Bukti

| Berkas | Isi |
|---|---|
| `01-bhp-riwayat.webp` | Tab BHP konteks RIWAYAT, sekolah 20232668, 243 baris — kolom kode terisi |
| `02-bku-riwayat.webp` | Tab BKU konteks RIWAYAT, sekolah 20232668, 383 baris |
| `03-bhp-live.png` | Kontrol LIVE BHP, sekolah 20232668, 243 baris |

![BHP riwayat](01-bhp-riwayat.webp)
![BKU riwayat](02-bku-riwayat.webp)
![BHP live](03-bhp-live.png)

Sumber gambar (CDN):
- https://sc02.alicdn.com/kf/A26ebfda769894503a866aa8a60a84fbcT.png
- https://sc02.alicdn.com/kf/Aa39796c44cb8405c88931a3bf50cdbb15.png
- https://sc02.alicdn.com/kf/A2fa005efe24c491e8fc1a0a569f4cf1cH.png

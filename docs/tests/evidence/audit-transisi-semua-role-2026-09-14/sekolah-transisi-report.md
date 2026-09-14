# Audit Transisi Viewport - Role SEKOLAH (READ-ONLY)

- **URL**: http://localhost:3000/
- **Aplikasi**: KERTAS KERJA BOSP 2026
- **Tanggal**: 2026-09-14
- **Mode**: read-only (tanpa upload / sync / ubah periode / submit / hapus / logout / ganti akun)

---

## LANGKAH 0 - Verifikasi role aktif

**Teks header yang terlihat:**

```
Kertas Kerja 2026 Semester I
SD NEGERI BALEWINAYA
[badge notifikasi: 18]
```

**Kesimpulan: role aktif = SEKOLAH** (sesuai). Bukti:
1. Header/brand hanya menampilkan identitas sekolah + periode; tidak ada label `ADMIN`, `KECAMATAN`, atau `SUPER ADMIN`.
2. Sidebar berisi menu operasional sekolah: `RKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH` - tidak ada menu manajemen lintas sekolah.
3. localStorage ter-scope ke kunci `bosp-pdf-mapper-workbook-v1:school:20232585` (scope `school`), bukan scope kecamatan/admin.

Karena role = SEKOLAH, pengukuran dilanjutkan.

---

## 1. Identitas

| Item | Nilai |
|---|---|
| Nama sekolah | SD NEGERI BALEWINAYA |
| NPSN | 20232585 |
| Kecamatan | Purwadadi |
| Kabupaten / Provinsi | Subang / Jawa Barat |
| Periode | Semester I - Januari s/d Juni 2026 |
| Sumber dana | BOSP Reguler |
| Saldo | 14.714.000 |
| Penerimaan | 65.550.000 |
| Modul/tab aktif awal | **BKU** |
| Modul tersedia | RKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH |

---

## 2. Metode

- Viewport nyata via resize (`1920x900` s/d `375x900`, tinggi konstan 900).
- Tiap titik diukur 2x: `t0` (segera setelah resize) dan `settled` (t+900 ms). **Tidak ada perbedaan t0 vs settled** di semua titik.
- Halaman di-reload sekali pada 1920 agar mount bersih (view awal).
- Urutan TURUN: 1920 → 1680 → 1440 → 1280 → 1100 → 1024 → 900 → 768 → 640 → 480 → 375
- Urutan NAIK: 480 → 640 → 768 → 900 → 1024 → 1280 → 1440 → 1680 → 1920

---

## 3. Hasil per modul

### 3.1 BKU - `BUKU KAS UMUM (BKU)`

10 kolom: `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO` · 309 baris · wrapper `.table-wrap` · **table-layout: fixed** · inline `width: 1582px`

| viewport | wrapper cw | inline table width | rect.width tabel | gap kanan | overflow wrapper | offset x wrapper | overflow halaman |
|---:|---:|---|---:|---:|---:|---:|---|
| 1920 (awal) | 1582 | 1582px | 1582 | 0 | 0 | 309 | tidak |
| 1680 | 1342 | 1582px | 1582 | -240 | 240 | 309 | tidak |
| 1440 | 1102 | 1582px | 1582 | -480 | 480 | 309 | tidak |
| 1280 | 942 | 1582px | 1582 | -640 | 640 | 309 | tidak |
| 1100 | 778 | 1582px | 1582 | -804 | 804 | 301 | tidak |
| 1024 | 702 | 1582px | 1582 | -880 | 880 | 301 | tidak |
| 900 | 802 | 1582px | 1582 | -780 | 780 | 81 | tidak |
| 768 | 670 | 1582px | 1582 | -912 | 912 | 81 | tidak |
| 640 | 542 | 1582px | 1582 | -1040 | 1040 | 81 | tidak |
| 480 | 454 | 1582px | 1582 | -1128 | 1128 | 13 | tidak |
| 375 | 349 | 1582px | 1582 | -1233 | 1233 | 13 | tidak |

**Jalur NAIK** (480→1920): seluruh nilai identik dengan jalur TURUN pada lebar yang sama (mis. 900 → cw 802, overflow 780, offsetX 81; 1024 → cw 702, overflow 880, offsetX 301; 1920 → cw 1582, overflow 0, gap 0, offsetX 309).

> Inline width **dibekukan pada 1582px** (lebar container saat mount di 1920) dan tidak dihitung ulang saat resize, sehingga overflow internal bertambah linier saat viewport mengecil.

### 3.2 BHP - `BARANG HABIS PAKAI (BHP)`

12 kolom: `NO, NPSN, KDJNS, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, ID BARANG, URAIAN, QTY, HARGA SATUAN, REALISASI` · 89 baris · wrapper `.table-wrap` · **table-layout: auto** · inline width: **(none)**

| viewport | wrapper cw | inline width | rect.width tabel | gap kanan | overflow wrapper | offset x | overflow halaman |
|---:|---:|---|---:|---:|---:|---:|---|
| 1920 (turun) | 1582 | (none) | 1582 | 0 | 0 | 309 | tidak |
| 1024 (turun) | 702 | (none) | 1535.61 | -833.61 | 834 | 301 | tidak |
| 768 (turun) | 670 | (none) | 1535.61 | -865.61 | 866 | 81 | tidak |
| 375 (turun) | 349 | (none) | 1535.61 | -1186.61 | 1187 | 13 | tidak |
| 1024 (naik) | 702 | (none) | 1535.61 | -833.61 | 834 | 301 | tidak |
| 1920 (naik) | 1582 | (none) | 1582 | 0 | 0 | 309 | tidak |

> Lebar = 100% container selama container ≥ min-content (1582 di 1920), lalu terkunci pada **intrinsic min-content 1535.61px** saat container lebih sempit.

### 3.3 PAJAK (tabel lebar) - `PAJAK`

11 kolom: `NPSN, NAMA SEKOLAH, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN/BELANJA, Jumlah Belanja, Pajak BOS yang sudah dipungut, Pajak BOS yang sudah disetor, Sisa Pajak TA 2025` · 2 baris · wrapper `.table-wrap wide pajak-view` · **table-layout: auto** · inline width: **(none)**

| viewport | wrapper cw | inline width | rect.width tabel | gap kanan | overflow wrapper | offset x | overflow halaman |
|---:|---:|---|---:|---:|---:|---:|---|
| 1920 (turun) | 1582 | (none) | 3409.06 | -1827.06 | 1827 | 309 | tidak |
| 1024 (turun) | 702 | (none) | 3409.06 | -2707.06 | 2707 | 301 | tidak |
| 375 (turun) | 349 | (none) | 3409.06 | -3060.06 | 3060 | 13 | tidak |
| 1920 (naik) | 1582 | (none) | 3409.06 | -1827.06 | 1827 | 309 | tidak |

> Lebar intrinsik konstan 3409.06px - **sudah overflow internal 1827px bahkan pada 1920**. Tidak ada inline width.

### 3.4 REKAP SEMESTER (pembanding, bukan tabel lebar)

Layout dokumen/laporan; tabel terlihat hanya 1 kolom judul (`DAFTAR SEKOLAH PENERIMA BOSP`, 4 baris, lebar 1582 @1920, offsetX 309). Tidak representatif sebagai "tabel lebar" → uji tabel lebar dialihkan ke **PAJAK**.

---

## 4. Kesimpulan

### 4.1 Overflow horizontal halaman
**Tidak pernah terjadi.** `documentElement.scrollWidth == clientWidth` di seluruh 20 titik ukur × 3 modul. Seluruh kelebihan lebar tabel diserap oleh `div.table-wrap { overflow-x: auto }` (muncul **scrollbar horizontal internal**, bukan overflow halaman).

### 4.2 Turun vs Naik - ada hysteresis?
**TIDAK ADA hysteresis.** Untuk setiap lebar yang diukur dua arah (480, 640, 768, 900, 1024, 1280, 1440, 1680, 1920) seluruh metrik identik antara jalur TURUN dan NAIK:
- inline `table.style.width`
- `rect.width` tabel
- wrapper `clientWidth` & `scrollWidth`
- gap kanan & offset x wrapper
- overflow horizontal halaman

Yang berubah hanyalah nilai overflow internal wrapper, dan nilainya kembali persis ke 0 pada 1920.

### 4.3 1920 akhir vs 1920 awal - identik?
**IDENTIK.**
- BKU: inlineW `1582px`, rectW `1582`, wrapCW `1582`, rightGap `0`, overflow `0`, offsetX `309`
- BHP: rectW `1582`, rightGap `0`, overflow `0`, offsetX `309`
- PAJAK: rectW `3409.06`, rightGap `-1827.06`, overflow `1827`, offsetX `309`

### 4.4 Perilaku antar modul - sama atau beda?
| Aspek | BKU | BHP | PAJAK |
|---|---|---|---|
| table-layout | **fixed** | auto | auto |
| inline `style.width` | **ada & dibekukan (1582px)** | tidak ada | tidak ada |
| Dasar lebar | nilai beku saat mount | 100% container, min-content 1535.61px | intrinsic 3409.06px |
| Overflow internal @1920 | 0 | 0 | **1827** |
| Overflow internal @375 | 1233 | 1187 | 3060 |
| Overflow halaman | tidak | tidak | tidak |
| Simetris turun/naik | ya | ya | ya |

**Perilaku tidak sepenuhnya sama antar modul** pada level tabel (BKU fixed+frozen vs BHP/PAJAK auto+intrinsic), **namun sama pada level halaman**: tidak ada overflow horizontal halaman, dan tidak ada hysteresis pada ketiganya.

### 4.5 Catatan penting (bukan hysteresis, tapi ketergantungan state mount)
Inline width BKU (1582px) berasal dari lebar container **saat halaman dimuat pada 1920** dan tidak pernah direkalkulasi saat resize. Jadi:
- Jika halaman **dimuat pada viewport sempit**, nilai beku akan lebih kecil dan tabel akan tampak "pas" pada lebar itu.
- Ini **ketergantungan titik load (mount state)**, bukan hysteresis jalur turun/naik.

### 4.6 Breakpoint sidebar yang teramati
`offsetX` wrapper berubah: **309** (≥1280) → **301** (1024-1100) → **81** (640-900) → **13** (≤480). Page tetap tanpa overflow horizontal.

### 4.7 Temuan teknis lain
- Tidak ada perubahan jumlah kolom di lebar mana pun (BKU tetap 10, BHP tetap 12, PAJAK tetap 11) - kolom tidak pernah disembunyikan/dilipat.
- Tidak ada debounce/reflow tertunda: nilai `t0` dan `settled (t+900ms)` selalu identik.

---

## 5. Caveat

- Perpindahan modul saat audit ikut menulis state navigasi ke localStorage (kunci `bosp-last-module-v1:...:school:20232585`); modul **dikembalikan ke BKU** (modul awal) di akhir audit.
- Halaman di-reload satu kali pada 1920 untuk membersihkan sisa percobaan iframe; tidak ada data yang diubah/dihapus.

---

## 6. Artefak

**Screenshot** (`evidence/`):
- `evidence/sekolah-bku-1920.png` - BKU @1920
- `evidence/sekolah-bku-375.png` - BKU @375
- `evidence/sekolah-bhp-375.png` - BHP @375
- `evidence/sekolah-pajak-375.png` - PAJAK @375

**Data pengukuran mentah** (`evidence/`, JSON per titik: `t0` + `settled`):
- `sekolah-bku-w{1920,1680,1440,1280,1100,1024,900,768,640,480,375}-down.json`
- `sekolah-bku-w{480,640,768,900,1024,1280,1440,1680,1920}-up.json`
- `sekolah-bhp-w{1920,1024,768,375}-down.json`, `sekolah-bhp-w{1024,1920}-up.json`
- `sekolah-pajak-w{1920,1024,375}-down.json`, `sekolah-pajak-w1920-up.json`
- `sekolah-rekap-w1920-down.json`

**Skrip pengukur**: `sekolah-m2.js` (global `.table-wrap`), `sekolah-m3.js` (per-tabel `closest('.table-wrap')`).

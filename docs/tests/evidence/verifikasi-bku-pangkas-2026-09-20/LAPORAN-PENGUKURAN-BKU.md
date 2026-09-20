# LAPORAN PENGUKURAN — Tab BKU (kertas-kerja.my.id)

Halaman: https://kertas-kerja.my.id/ — tab **BKU** (BUKU KAS UMUM (BKU) / Periode Januari s/d Juni 2026)
Kondisi awal: hard reload (Ctrl+Shift+R) pada lebar 1366, lalu diukur.
Metode: `getBoundingClientRect().width`, `scrollWidth`, `window.innerWidth` via console. Tanpa mengubah data.
Kolom diukur pada `tr` pertama (`#data-table tr`) dan dicek juga pada baris data pertama `tbody` → **nilai identik di semua kasus**.

Sumber angka: mentah, tanpa tafsir. Tidak ada angka yang dikarang.

---

## 1. Tabel: wadah client, wadah scrollWidth, lebar tabel

| Lebar | window.innerWidth | `#panel-editor .table-wrap` client | `.table-wrap` scrollWidth | `#data-table` width |
|---|---|---|---|---|
| 1366 | 1366 | 1028 | 1028 | 1028 |
| 900  | 900  | 802  | 990  | 989.5 |
| 375  | 375  | 349  | 990  | 989.5 |

---

## 2. Apakah tabel muat tanpa geser mendatar? (scrollWidth == client)

| Lebar | Hasil |
|---|---|
| 1366 | **MUAT** (1028 == 1028) |
| 900  | **HARUS GESER** (990 != 802) |
| 375  | **HARUS GESER** (990 != 349) |

---

## 3. Kesepuluh kolom (children[0..9]) per lebar

Urutan indeks: 0=NO, 1=NPSN, 2=TANGGAL, 3=KODE KEGIATAN, 4=KODE REKENING, 5=NOMOR BUKTI, 6=URAIAN, 7=PENERIMAAN, 8=PENGELUARAN, 9=SALDO

| idx | 1366 | 900 | 375 |
|---|---|---|---|
| 0 | 45.72 | 44.02 | 44.02 |
| 1 | 83.16 | 80.05 | 80.05 |
| 2 | 95.63 | 92.05 | 92.05 |
| 3 | 123.67 | 119.05 | 119.05 |
| 4 | 130.98 | 126.08 | 126.08 |
| 5 | 123.67 | 119.05 | 119.05 |
| 6 | 114.28 | 110.00 | 110.00 |
| 7 | 99.78 | 96.05 | 96.05 |
| 8 | 110.17 | 106.05 | 106.05 |
| 9 | 99.94 | 96.13 | 96.13 |

(baris data pertama `tbody` menghasilkan angka yang sama persis)

---

## 4. Apakah sembilan kolom pertama (indeks 0..5 dan 7..9) SAMA PERSIS di ketiga lebar?

**BERUBAH.**

- 1366 vs 900 → BERUBAH
- 1366 vs 375 → BERUBAH
- 900 vs 375 → **SAMA PERSIS** (selisih 0.00 untuk semua kolom)

Daftar selisih (nilai 1366 → nilai 900, nilai 900 == nilai 375):

| idx | 1366 | 900 | 375 | selisih 1366→900 |
|---|---|---|---|---|
| 0 | 45.72 | 44.02 | 44.02 | -1.70 |
| 1 | 83.16 | 80.05 | 80.05 | -3.11 |
| 2 | 95.63 | 92.05 | 92.05 | -3.58 |
| 3 | 123.67 | 119.05 | 119.05 | -4.62 |
| 4 | 130.98 | 126.08 | 126.08 | -4.90 |
| 5 | 123.67 | 119.05 | 119.05 | -4.62 |
| 7 | 99.78 | 96.05 | 96.05 | -3.73 |
| 8 | 110.17 | 106.05 | 106.05 | -4.12 |
| 9 | 99.94 | 96.13 | 96.13 | -3.81 |

**Khusus kolom indeks 6 (URAIAN):**
- 1366 = **114.28**
- 900 = **110.00**
- 375 = **110.00**

---

## 5. Uji pindah tab pada 1366

Alur: ukur saat tab BKU aktif → klik tab **BHP** (dikonfirmasi `button.nav-item.active` = "BHP") → klik kembali tab **BKU** (dikonfirmasi `button.nav-item.active` = "BKU") → ukur lagi.

| idx | SEBELUM (BKU) | SESUDAH (BHP→BKU) | selisih (sesudah - sebelum) |
|---|---|---|---|
| 0 | 45.72 | 44.33 | -1.39 |
| 1 | 83.16 | 80.63 | -2.53 |
| 2 | 95.63 | 92.72 | -2.91 |
| 3 | 123.67 | 119.92 | -3.75 |
| 4 | 130.98 | 127.00 | -3.98 |
| 5 | 123.67 | 119.92 | -3.75 |
| 6 | 114.28 | 142.03 | **+27.75** |
| 7 | 99.78 | 96.75 | -3.03 |
| 8 | 110.17 | 106.81 | -3.36 |
| 9 | 99.94 | 96.89 | -3.05 |

**Hasil: BERUBAH.**

Nilai wadah/tabel sesudah pindah tab (1366): `window.innerWidth` = 1366; `.table-wrap` client = 1028; `.table-wrap` scrollWidth = 1028; `#data-table` width = **1028** (sama seperti sebelum pindah tab).

---

## 6. Berkas screenshot

- `bku-1366.png`
- `bku-900.png`
- `bku-375.png`
- `bku-1366-setelahtab.png`

---

## Catatan / TIDAK TERUKUR

- Tidak ada item TIDAK TERUKUR. Semua bidang yang diminta berhasil diukur.
- Pada 1366, pengukuran kolom baris `thead` dan baris pertama `tbody` menghasilkan angka identik.
- Definisi "baris pertama": digunakan `#data-table tr` (baris header thead), sekaligus diverifikasi dengan `#data-table tbody tr` (nilai sama).

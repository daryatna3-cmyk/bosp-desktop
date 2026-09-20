# Pengukuran kolom BKU — kertas-kerja.my.id (mode ukur, tanpa perubahan data)

- Halaman: https://kertas-kerja.my.id/ — hard reload (Ctrl+Shift+R), tab aktif = **BKU** (`button.nav-item.active` = "BKU")
- Wadah gulir: `#panel-editor .table-wrap` → **di-reset ke `scrollLeft = 0` sebelum setiap pengukuran** (terverifikasi: `wrapScrollLeft = 0`)
- Tinggi viewport: 900 (untuk lebar 1600), 768 (untuk 1366 / 1050 / 900)
- Baris diukur: `tr` pertama `#data-table` = `THEAD > TR` (`tr.children[0..9]`)
- Catatan: baris data pertama (`tbody tr` pertama) diukur juga dan hasilnya **identik** dengan baris pertama pada semua lebar
- Jumlah baris tabel: 437 `tr` (1 header + 436 baris data)

## 1. Sepuluh kolom per lebar (px)

| # | Kolom | 1600 | 1366 | 1050 | 900 |
|---|-------|------|------|------|-----|
| 0 | NO | 44.02 | 44.02 | 44.02 | 44.02 |
| 1 | NPSN | 80.05 | 80.05 | 80.05 | 80.05 |
| 2 | TANGGAL | 92.05 | 92.05 | 92.05 | 92.05 |
| 3 | KODE KEGIATAN | 119.05 | 119.05 | 119.05 | 119.05 |
| 4 | KODE REKENING | 126.08 | 126.08 | 126.08 | 126.08 |
| 5 | NOMOR BUKTI | 119.05 | 119.05 | 119.05 | 119.05 |
| 6 | URAIAN | 702.44 | 702.44 | 702.44 | 702.44 |
| 7 | PENERIMAAN | 96.05 | 96.05 | 96.05 | 96.05 |
| 8 | PENGELUARAN | 106.05 | 106.05 | 106.05 | 106.05 |
| 9 | SALDO | 96.13 | 96.13 | 96.13 | 96.13 |
| | **JUMLAH** | **1580.97** | **1580.97** | **1580.97** | **1580.97** |

## 2. Kesepuluh kolom di keempat lebar
**SAMA** — tidak ada selisih pada kolom mana pun (selisih 0.00 px untuk semua kolom).

## 3. Kolom URAIAN (indeks 6)
**SAMA** di tiap lebar: 702.44 px pada 1600, 1366, 1050, dan 900. Selisih 0.00 px.

## 4. Lebar tabel `#data-table`
| Lebar viewport | `#data-table` width |
|---|---|
| 1600 | 1581.94 |
| 1366 | 1581.94 |
| 1050 | 1581.94 |
| 900 | 1581.94 |

**SAMA** (1581.94 px di keempat lebar; selisih 0.00 px).

## 5. Uji pindah tab @1366
- Sebelum: aktif = BKU → kolom seperti tabel di atas.
- Klik tab **BHP** → `button.nav-item.active` = **"BHP"** (terverifikasi berubah).
- Kembali klik **BKU** → `button.nav-item.active` = **"BKU"** (terverifikasi).
- Sesudah: kolom [44.02, 80.05, 92.05, 119.05, 126.08, 119.05, 702.44, 96.05, 106.05, 96.13], jumlah 1580.97, lebar tabel 1581.94, `innerWidth` 1366.

**SAMA** — sebelum vs sesudah identik, selisih 0.00 px untuk kesepuluh kolom dan untuk lebar tabel.

## 6. Screenshot
- `k-1600.png` (viewport 1600×900, `innerWidth` 1600)
- `k-1366.png` (viewport 1366×768, `innerWidth` 1366)
- `k-1050.png` (viewport 1050×768, `innerWidth` 1050)
- `k-900.png` (viewport 900×768, `innerWidth` 900)

## 7. Data mentah lain (tanpa tafsir)
- `innerWidth` terukur sesuai target: 1600 / 1366 / 1050 / 900.
- `#data-table` `clientWidth` = 1582 dan `scrollWidth` = 1581 pada keempat lebar.
- Wadah gulir `.table-wrap` (jumlah elemen scrollable = 1): `clientWidth` = 712 @1050, `scrollWidth` = 1582, `scrollLeft` = 0. Pada 1050 dan 900 lebar tabel (1581.94) > lebar viewport, sehingga tabel tergulir mendatar di dalam wadah.
- Catatan teknis capture: percakapan pertama `k-1050.png` tertangkap saat wadah dalam keadaan tergulir mendatar (kolom NO–NOMOR BUKTI tidak tampak pada gambar) walaupun hasil ukur melaporkan `scrollLeft=0`; file `k-1050.png` sudah diambil ulang setelah reset `scrollLeft=0` dan sekarang menampilkan kolom NO di tepi kiri.
- Tidak ada yang bertanda TIDAK TERUKUR.

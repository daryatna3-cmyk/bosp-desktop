# LAPORAN PENGUKURAN — Tab BKU (kertas-kerja.my.id)

Tanggal: 2026-09-20 · Mode: UKUR SAJA (tidak ada aksi simpan/sinkron/hapus/unggah/unduh/ubah pengaturan)
URL: https://kertas-kerja.my.id/ · Reload keras (Ctrl+Shift+R) dilakukan sebelum pengukuran.
Tab aktif saat pengukuran: **BKU** (`button.nav-item.active` = "BKU").

Sel tabel: `#data-table` (table-layout: fixed, 10 kolom).
Baris diukur: baris pertama `#data-table tr` = baris THEAD (header, sel `<TH>`), dan baris data pertama `tbody tr` (sel `<TD>`).
Header kolom berurutan: NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO.

---

## 1. Tabel: wadah client, wadah scrollWidth, lebar tabel — per lebar

| window.innerWidth | `#panel-editor .table-wrap` client (`getBoundingClientRect().width`) | `.table-wrap` clientWidth | `.table-wrap` scrollWidth | `#data-table` width |
|---|---|---|---|---|
| 1366 | 1028 | 1028 | 1028 | 1028 |
| 900 | 802 | 802 | 880 | 879.5 |
| 375 | 349 | 349 | 880 | 879.5 |

## 2. MUAT atau HARUS GESER

Kriteria: **MUAT bila scrollWidth == client**.

| Lebar | scrollWidth | client | Selisih (scroll − client) | Status |
|---|---|---|---|---|
| 1366 | 1028 | 1028 | 0 | **MUAT** |
| 900 | 880 | 802 | +78 | **HARUS GESER** |
| 375 | 880 | 349 | +531 | **HARUS GESER** |

## 3. Kesepuluh kolom per lebar (px, `getBoundingClientRect().width`)

| idx | Kolom | 1366 | 900 | 375 |
|---|---|---|---|---|
| 0 | NO | 44.02 | 44.02 | 44.02 |
| 1 | NPSN | 80.05 | 80.05 | 80.05 |
| 2 | TANGGAL | 92.05 | 92.05 | 92.05 |
| 3 | KODE KEGIATAN | 119.05 | 119.05 | 119.05 |
| 4 | KODE REKENING | 126.08 | 126.08 | 126.08 |
| 5 | NOMOR BUKTI | 119.05 | 119.05 | 119.05 |
| 6 | URAIAN | 148.5 | 0 | 0 |
| 7 | PENERIMAAN | 96.05 | 96.05 | 96.05 |
| 8 | PENGELUARAN | 106.05 | 106.05 | 106.05 |
| 9 | SALDO | 96.13 | 96.13 | 96.13 |

Nilai baris THEAD (header) dan baris data pertama (`tbody tr`) **identik** di ketiga lebar.

## 4. Sembilan kolom indeks 0..5 dan 7..9 pada ketiga lebar (1366 / 900 / 375)

**SAMA.** Selisih 0.00 px pada seluruh sembilan kolom tersebut di ketiga lebar.

- idx 0: 44.02 / 44.02 / 44.02 → selisih 0
- idx 1: 80.05 / 80.05 / 80.05 → selisih 0
- idx 2: 92.05 / 92.05 / 92.05 → selisih 0
- idx 3: 119.05 / 119.05 / 119.05 → selisih 0
- idx 4: 126.08 / 126.08 / 126.08 → selisih 0
- idx 5: 119.05 / 119.05 / 119.05 → selisih 0
- idx 7: 96.05 / 96.05 / 96.05 → selisih 0
- idx 8: 106.05 / 106.05 / 106.05 → selisih 0
- idx 9: 96.13 / 96.13 / 96.13 → selisih 0

**Kolom indeks 6 (URAIAN):**
- 1366 = 148.5 px
- 900 = 0 px (selisih −148.5 vs 1366)
- 375 = 0 px (selisih −148.5 vs 1366)

## 5. Uji pindah tab @1366 (BKU → BHP → BKU)

Urutan diverifikasi lewat `button.nav-item.active`:

| Langkah | `button.nav-item.active` | Class active pada tombol |
|---|---|---|
| sebelum | BKU | BKU=true, BHP=false |
| setelah klik BHP | BHP | BHP=true, BKU=false |
| setelah klik BKU | BKU | BKU=true, BHP=false |

Perpindahan tab **terbukti** (`button.nav-item.active` benar-benar berpindah BKU → BHP → BKU).

Kesepuluh kolom sebelum vs sesudah:

| idx | Sebelum | Sesudah | Delta |
|---|---|---|---|
| 0 | 44.02 | 44.02 | 0 |
| 1 | 80.05 | 80.05 | 0 |
| 2 | 92.05 | 92.05 | 0 |
| 3 | 119.05 | 119.05 | 0 |
| 4 | 126.08 | 126.08 | 0 |
| 5 | 119.05 | 119.05 | 0 |
| 6 | 148.5 | 148.5 | 0 |
| 7 | 96.05 | 96.05 | 0 |
| 8 | 106.05 | 106.05 | 0 |
| 9 | 96.13 | 96.13 | 0 |

**Kesimpulan uji tab: SAMA** (semua delta 0.00 px). Wadah tetap MUAT (client 1028, scrollWidth 1028, table 1028) sebelum dan sesudah.

## 6. Screenshot

| Berkas | Keterangan |
|---|---|
| `bku2-1366.png` | innerWidth 1366 |
| `bku2-900.png` | innerWidth 900 |
| `bku2-375.png` | innerWidth 375 |
| `bku2-1366-setelahtab.png` | innerWidth 1366, setelah uji pindah tab BHP→BKU |

## Catatan metode / observasi mentah

- Pengukuran 1366/900/375 memakai `browser_act kind=resize` (viewport 1366×768, 900×900, 375×800) + jeda 1500 ms sebelum ukur.
- `.table-wrap` memiliki `scrollLeft` bawaan setelah resize: 1366 → 0; 900 → 78 (= nilai maksimum, 880 − 802); 375 → 3, lalu naik sendiri ke 106. Untuk screenshot, `scrollLeft` di-set ke 0 (hanya menggeser tampilan, tidak mengubah data). `scrollLeft` tidak mempengaruhi `getBoundingClientRect().width`, sehingga angka kolom pada tabel di atas valid untuk kondisi apa pun.
- Klik pindah tab dilakukan via `element.click()` pada `button.nav-item` karena ref `e*` dari snapshot aksesibilitas sudah tidak valid setelah re-render/resize (sidebar tidak lagi terekspos di pohon aksesibilitas); perpindahan diverifikasi lewat `button.nav-item.active`.
- Teramati: setelah klik BHP, class active sempat kembali ke BKU pada pembacaan panggilan berikutnya (re-render halaman). Pada uji berurutan dalam satu skrip, urutan BKU → BHP → BKU konsisten dan terverifikasi.
- Data baris: 437 `tr` di `#data-table` (1 baris header + 436 baris data), paginasi 16 baris/halaman.

## Berkas data mentah

- `m-1366.json`, `m-900.json`, `m-375.json` — hasil ukur per lebar
- `m-1366-before.json`, `m-1366-after.json` — sebelum/sesudah uji tab
- `m-tabtest-1366.json` — uji pindah tab lengkap + delta
- `measure.js`, `tabtest.js` — skrip pengukuran

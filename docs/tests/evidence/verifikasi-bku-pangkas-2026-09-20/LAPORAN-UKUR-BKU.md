# BKU — Pengukuran Lebar (1366 / 1200 / 900)

Sumber: https://kertas-kerja.my.id → Ctrl+Shift+R → tab BKU (`button.nav-item.active` = "BKU")
Metode: `getBoundingClientRect().width` / `.scrollWidth` pada viewport 1366x900, 1200x900, 900x900.
Tanggal: 2026-09-20. Tidak ada data yang diubah.

Struktur tabel: `#data-table` punya 437 `<tr>` (1 baris header + 436 baris data). Baris pertama (`tr[0]`) = baris header.
Lebar kolom baris data pertama identik dengan baris header (dicek terpisah).

## 1. Wadah client / wadah scrollWidth / lebar tabel

| innerWidth | wadah client (px) | wadah scrollWidth (px) | lebar tabel `#data-table` (px) | tabel offsetWidth |
|---|---|---|---|---|
| 1366 | 1028 | 1908 | 1908.25 | 1908 |
| 1200 | 862 | 1908 | 1908.25 | 1908 |
| 900 | 802 | 1908 | 1908.25 | 1908 |

`#panel-editor .table-wrap` → `overflow-x: auto` (ketiga lebar).

## 2. MUAT atau HARUS GESER

| innerWidth | scrollWidth vs client | Status |
|---|---|---|
| 1366 | 1908 vs 1028 | **HARUS GESER** |
| 1200 | 1908 vs 862 | **HARUS GESER** |
| 900 | 1908 vs 802 | **HARUS GESER** |

Tidak ada lebar di mana scrollWidth == client.

## 3. Kesepuluh kolom per lebar (`tr[0].children[0..9]`, px)

| idx | nama kolom | 1366 | 1200 | 900 |
|---|---|---|---|---|
| 0 | NO | 44.015625 | 44.015625 | 44.015625 |
| 1 | NPSN | 80.046875 | 80.046875 | 80.046875 |
| 2 | TANGGAL | 92.046875 | 92.046875 | 92.046875 |
| 3 | KODE KEGIATAN | 119.046875 | 119.046875 | 119.046875 |
| 4 | KODE REKENING | 126.078125 | 126.078125 | 126.078125 |
| 5 | NOMOR BUKTI | 119.046875 | 119.046875 | 119.046875 |
| 6 | URAIAN | 1028.75 | 1028.75 | 1028.75 |
| 7 | PENERIMAAN | 96.046875 | 96.046875 | 96.046875 |
| 8 | PENGELUARAN | 106.046875 | 106.046875 | 106.046875 |
| 9 | SALDO | 96.125 | 96.125 | 96.125 |

Total = 1908.25 (konsisten dengan lebar tabel).

## 4. SAMA atau BERUBAH antar lebar

- Kolom indeks 0..5 dan 7..9: **SAMA** di 1366, 1200, 900 (selisih 0.000000 px).
- Kolom indeks 6 (URAIAN): 1028.75 px di 1366, 1028.75 px di 1200, 1028.75 px di 900 → **SAMA**, dan **BUKAN 0** (tidak pernah menyusut jadi 0).

## 5. Uji pindah tab @1366

Alur: 1366 → catat (sebelum) → klik nav `BHP` (diverifikasi `button.nav-item.active` = "BHP", heading "BARANG HABIS PAKAI (BHP)") → klik nav `BKU` (aktif kembali "BKU") → catat (sesudah).

| idx | kolom | sebelum (px) | sesudah (px) | selisih |
|---|---|---|---|---|
| 0 | NO | 44.015625 | 44.015625 | 0 |
| 1 | NPSN | 80.046875 | 80.046875 | 0 |
| 2 | TANGGAL | 92.046875 | 92.046875 | 0 |
| 3 | KODE KEGIATAN | 119.046875 | 119.046875 | 0 |
| 4 | KODE REKENING | 126.078125 | 126.078125 | 0 |
| 5 | NOMOR BUKTI | 119.046875 | 119.046875 | 0 |
| 6 | URAIAN | 1028.75 | 1028.75 | 0 |
| 7 | PENERIMAAN | 96.046875 | 96.046875 | 0 |
| 8 | PENGELUARAN | 106.046875 | 106.046875 | 0 |
| 9 | SALDO | 96.125 | 96.125 | 0 |

Wadah client 1028 → 1028; wadah scrollWidth 1908 → 1908; tabel 1908.25 → 1908.25.
Kesimpulan: **SAMA** (selisih 0 pada kesepuluh kolom) — pindah tab BHP lalu kembali ke BKU tidak mengubah lebar kolom.

## 6. Screenshot

- `bku4-1366.png` — https://sc02.alicdn.com/kf/Aaafe98989af74fdf921c986aa1dcb7c6p.png
- `bku4-1200.png` — https://sc02.alicdn.com/kf/Ab47764259762409d95ea0b164f1f552bF.png
- `bku4-900.png` — https://sc02.alicdn.com/kf/A6963d64166a642dfb7cf4d2fa53a1e18G.png

## TIDAK TERUKUR

Tidak ada. Seluruh metrik yang diminta berhasil diukur.

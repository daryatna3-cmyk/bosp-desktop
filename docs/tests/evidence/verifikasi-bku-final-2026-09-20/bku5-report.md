# BKU — Pengukuran Lebar Tabel (@kertas-kerja.my.id)

Tanggal: 2026-09-20 · Metode: MENGUKUR saja (tanpa mengubah data). Hard reload (Ctrl+Shift+R) dilakukan sebelum pengukuran.
Tab: BKU. Data terukur: 436 baris data (`tbody tr` = 436, `#data-table` = 1, `#panel-editor` = 1).

> Catatan: sel "kesepuluh kolom" diukur pada baris pertama `<tr>` di dalam `<thead>` (baris header), karena `thead` = 1 baris dan `<tr>` pertama tabel = baris header. Nilai baris data pertama (`tbody tr` pertama) diukur juga dan **identik** dengan baris header pada seluruh lebar.

---

## 1. Wadah client / wadah scrollWidth / lebar tabel — per lebar

| innerWidth | `#panel-editor .table-wrap` client (getBoundingClientRect().width) | `.table-wrap` scrollWidth | table-wrap clientWidth | `#data-table` width |
|---|---|---|---|---|
| 1366 | 1028 | 1028 | 1028 | 1028 |
| 1600 | 1262 | 1262 | 1262 | 1262 |
| 900 | 802 | 989 | 802 | 989 |

## 2. MUAT atau HARUS GESER (MUAT bila scrollWidth == client) — per lebar

| innerWidth | client | scrollWidth | Status |
|---|---|---|---|
| 1366 | 1028 | 1028 | **MUAT** |
| 1600 | 1262 | 1262 | **MUAT** |
| 900 | 802 | 989 | **HARUS GESER** (selisih 989 − 802 = 187) |

## 3. Kesepuluh kolom per lebar (`tr.children[0..9]`, px)

| idx | kolom | 1366 | 1600 | 900 |
|---|---|---|---|---|
| 0 | NO | 44 | 44 | 44 |
| 1 | NPSN | 80.05 | 80.05 | 80.05 |
| 2 | TANGGAL | 92 | 92 | 92 |
| 3 | KODE KEGIATAN | 119.05 | 119.05 | 119.05 |
| 4 | KODE REKENING | 126.08 | 126.08 | 126.08 |
| 5 | NOMOR BUKTI | 119.05 | 119.05 | 119.05 |
| 6 | URAIAN | 148.56 | 382.56 | 109.56 |
| 7 | PENERIMAAN | 96.05 | 96.05 | 96.05 |
| 8 | PENGELUARAN | 106.05 | 106.05 | 106.05 |
| 9 | SALDO | 96.13 | 96.13 | 96.13 |
| | **total** | **1027.02** (tabel 1028) | **1261.02** (tabel 1262) | **988.02** (tabel 989) |

## 4. Kolom indeks 0..5 dan 7..9: SAMA atau BERUBAH antar lebar

**SAMA** pada semua lebar (1366 / 1600 / 900). Selisih = **0** untuk setiap kolom:
- idx 0 = 44 · idx 1 = 80.05 · idx 2 = 92 · idx 3 = 119.05 · idx 4 = 126.08 · idx 5 = 119.05
- idx 7 = 96.05 · idx 8 = 106.05 · idx 9 = 96.13

## 5. Kolom indeks 6 (URAIAN)

| lebar | lebar kolom URAIAN (px) | nol? |
|---|---|---|
| 1366 | 148.56 | tidak |
| 1600 | 382.56 | tidak |
| 900 | 109.56 | tidak |

**Tidak ada yang bernilai 0** pada ketiga lebar.

## 6. Uji pindah tab @1366 (BKU → BHP → BKU)

- Sebelum (BKU @1366): 44, 80.05, 92, 119.05, 126.08, 119.05, 148.56, 96.05, 106.05, 96.13 · wrapClient 1028 / scrollWidth 1028 / tabel 1028
- Perpindahan: klik `button.nav-item` BHP → `button.nav-item.active` = **"BHP"** (heading "BARANG HABIS PAKAI (BHP)") — terverifikasi berubah.
- Kembali: klik `button.nav-item` BKU → `button.nav-item.active` = **"BKU"**.
- Sesudah (BKU @1366): 44, 80.05, 92, 119.05, 126.08, 119.05, 148.56, 96.05, 106.05, 96.13 · wrapClient 1028 / scrollWidth 1028 / tabel 1028

**SAMA** — selisih **0** pada kesepuluh kolom (dan pada wrapClient/scrollWidth/lebar tabel).

## 7. Screenshot

- `bku5-1366.png` — tab BKU @1366
- `bku5-1600.png` — tab BKU @1600
- `bku5-900.png` — tab BKU @900

## Tidak terukur
- Tidak ada yang TIDAK TERUKUR. Semua nilai di atas terbaca langsung dari DOM pada lebar yang diminta.

# VERIFIKASI PENGUKURAN — kertas-kerja.my.id (ukur saja, tanpa mengubah data)

Tanggal: 2026-09-20 · Chrome milik pengguna (sesi login) · Halaman di-hard reload (Ctrl+Shift+R) sebelum pengukuran.
DPR = 1 pada semua pengukuran.

---

## BAGIAN A — BKU

Tab **BKU** (`button.nav-item.active` = "BKU"). Tabel = `#data-table`, baris pertama = `#data-table tbody tr` ke-1 (teks: `1 | 20233250 | 2026-01-01 | (kosong) | 4.1.4.17.002 | (kosong) | Saldo Bank Bulan Desember 2025 | - | - | -`).
Urutan kolom (`thead th`): 0 NO · 1 NPSN · 2 TANGGAL · 3 KODE KEGIATAN · 4 KODE REKENING · 5 NOMOR BUKTI · 6 URAIAN · 7 PENERIMAAN · 8 PENGELUARAN · 9 SALDO.

### 1. Wadah client / wadah scrollWidth / lebar tabel — per lebar

| Lebar viewport | `window.innerWidth` | `#panel-editor .table-wrap` clientWidth (`getBoundingClientRect().width`) | `.table-wrap` `scrollWidth` | `#data-table` width | `#data-table` scrollWidth |
|---|---|---|---|---|---|
| 1366 | 1366 | 1028.00 | 1028 | 1028.00 | 1028 |
| 900  | 900  | 802.00  | 880  | 879.50  | 879 |
| 375  | 375  | 349.00  | 880  | 879.50  | 879 |

### 2. MUAT atau HARUS GESER (MUAT bila scrollWidth == client)

| Lebar | wadah client | wadah scrollWidth | Hasil |
|---|---|---|---|
| 1366 | 1028 | 1028 | **MUAT** (sama) |
| 900  | 802  | 880  | **HARUS GESER** (selisih 78 px) |
| 375  | 349  | 880  | **HARUS GESER** (selisih 531 px) |

### 3. Kesepuluh kolom per lebar (px, `tr.children[0..9]`)

| idx | kolom | 1366 | 900 | 375 |
|---|---|---|---|---|
| 0 | NO | 44.02 | 44.02 | 44.02 |
| 1 | NPSN | 80.05 | 80.05 | 80.05 |
| 2 | TANGGAL | 92.05 | 92.05 | 92.05 |
| 3 | KODE KEGIATAN | 119.05 | 119.05 | 119.05 |
| 4 | KODE REKENING | 126.08 | 126.08 | 126.08 |
| 5 | NOMOR BUKTI | 119.05 | 119.05 | 119.05 |
| 6 | **URAIAN** | **148.50** | **0** | **0** |
| 7 | PENERIMAAN | 96.05 | 96.05 | 96.05 |
| 8 | PENGELUARAN | 106.05 | 106.05 | 106.05 |
| 9 | SALDO | 96.13 | 96.13 | 96.13 |
| — | jumlah | 1027.03 | 878.53 | 878.53 |

### 4. SAMA / BERUBAH antar lebar

- Kolom indeks **0..5** (NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI): **SAMA** di ketiga lebar (nilai identik, selisih 0.00 px).
- Kolom indeks **7..9** (PENERIMAAN, PENGELUARAN, SALDO): **SAMA** di ketiga lebar (nilai identik, selisih 0.00 px).
- Kolom indeks **6 (URAIAN): BERUBAH** — 148.50 px @1366 → **0 px @900** → **0 px @375** (selisih 1366 vs 900 = −148.50 px; 900 vs 375 = 0.00 px).
  - Pada 1366: **tidak 0** (148.50 px).
  - Pada 900 dan 375: **0 px** (kolom URAIAN tidak menempati lebar sama sekali).
  - Bukti visual: pada lebar 900 header melompat dari "NOMOR BUKTI" langsung ke "PENERIMAAN" (kolom URAIAN hilang); pada 375 sama.

### 5. Uji pindah tab @1366 (BKU → BHP → BKU)

`button.nav-item.active` terverifikasi berubah: "BKU" → "BHP" → "BKU".

| idx | kolom | sebelum (BKU) | sesudah (BKU, setelah lewat BHP) | status |
|---|---|---|---|---|
| 0 | NO | 44.02 | 44.02 | SAMA |
| 1 | NPSN | 80.05 | 80.05 | SAMA |
| 2 | TANGGAL | 92.05 | 92.05 | SAMA |
| 3 | KODE KEGIATAN | 119.05 | 119.05 | SAMA |
| 4 | KODE REKENING | 126.08 | 126.08 | SAMA |
| 5 | NOMOR BUKTI | 119.05 | 119.05 | SAMA |
| 6 | URAIAN | 148.50 | 148.50 | SAMA |
| 7 | PENERIMAAN | 96.05 | 96.05 | SAMA |
| 8 | PENGELUARAN | 106.05 | 106.05 | SAMA |
| 9 | SALDO | 96.13 | 96.13 | SAMA |

Hasil: **SAMA** — selisih 0.00 px untuk kesepuluh kolom. Wadah & tabel juga identik (client 1028 / scrollWidth 1028 / tabel 1028).

Screenshot: `bku3-1366.png`, `bku3-900.png`, `bku3-375.png`.

---

## BAGIAN B — LAM BA REKON (cek tidak rusak)

Tab **LAM BA REKON** (`button.nav-item.active` = "LAM BA REKON"). Tabel = `.doc-lam .doc-table` (287 baris; header: 0 KdRO · 1 NmRO · 2 JUMLAH).

| Lebar | `.doc-lam .doc-table` width | scrollWidth | kolom 0 (KdRO) | kolom 1 (NmRO) | kolom 2 (JUMLAH) | jumlah kolom |
|---|---|---|---|---|---|---|
| 1366 | 684.00 | 683 | 114.00 | 477.00 | 92.00 | 683.00 |
| 375  | 684.00 | 683 | 114.00 | 477.00 | 92.00 | 683.00 |

Konteks wadah: `.doc-sheet.doc-lam` = 794 px (kedua lebar); pembungkus `.table-wrap.wide.lam-compact-view` clientWidth 1028 @1366 dan 349 @375 (scrollWidth 794 pada keduanya).

**Kolom 1/2/3 (indeks 0/1/2) SAMA di kedua lebar** — nilai identik (114.00 / 477.00 / 92.00, selisih 0.00 px), dan lebar tabel juga SAMA (684.00 px).

Screenshot: `lam3-1366.png`, `lam3-375.png`.

---

## Catatan

- Tidak ada tindakan yang mengubah data: hanya navigasi tab internal (BKU/BHP/LAM BA REKON), ukur via `getBoundingClientRect()`, dan screenshot. Tidak menekan Simpan/Sinkron/Hapus, tidak mengunggah/mengunduh berkas, tidak mengubah pengaturan, tidak mengisi sandi.
- TIDAK TERUKUR: — (semua target terukur).

## Berkas

| Berkas | Isi |
|---|---|
| `bku_1366.json` | hasil ukur BKU @1366 (pra-uji tab) |
| `bku_900.json` | hasil ukur BKU @900 |
| `bku_375.json` | hasil ukur BKU @375 |
| `bku_1366_before.json` | BKU @1366 sebelum pindah tab |
| `bku_1366_after.json` | BKU @1366 sesudah kembali dari BHP |
| `lam_1366.json` | hasil ukur LAM BA REKON @1366 |
| `lam_375.json` | hasil ukur LAM BA REKON @375 |
| `bku3-1366.png`, `bku3-900.png`, `bku3-375.png`, `lam3-1366.png`, `lam3-375.png` | screenshot |
| `measure_bku.js`, `measure_lam.js` | skrip pengukur |

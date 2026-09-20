# Laporan Pengukuran — kertas-kerja.my.id
Tanggal: 2026-09-20 | URL: https://kertas-kerja.my.id | Muat ulang paksa (Ctrl+Shift+R) dilakukan sebelum pengukuran.
Metode: getBoundingClientRect().width (piksel, 2 desimal). innerWidth terverifikasi per pengukuran.

---

## BAGIAN A — Tab LAM BA REKON

Selector: kertas `.doc-lam`; tabel `.doc-lam .doc-table`.
Kolom: baris pertama `tr.children[0..2]` = KDRO, NmRO, JUMLAH.
Catatan: baris header (`thead tr`) dan baris data pertama (`tbody tr`) menghasilkan angka identik.

### A1. Lebar layar 1366 (innerWidth = 1366, innerHeight = 768)
| Objek | Lebar (px) |
|---|---|
| `.doc-lam` | 794 |
| `.doc-lam .doc-table` | 684 |
| Kolom 1 (KDRO) | 114 |
| Kolom 2 (NmRO) | 477 |
| Kolom 3 (JUMLAH) | 92 |

### A2. Lebar layar 375 (innerWidth = 375, innerHeight = 768)
| Objek | Lebar (px) |
|---|---|
| `.doc-lam` | 794 |
| `.doc-lam .doc-table` | 684 |
| Kolom 1 (KDRO) | 114 |
| Kolom 2 (NmRO) | 477 |
| Kolom 3 (JUMLAH) | 92 |

### A3. Perbandingan 1366 vs 375
- `.doc-lam`: 794 vs 794 → SAMA (selisih 0)
- `.doc-lam .doc-table`: 684 vs 684 → SAMA (selisih 0)
- Kolom 1 (KDRO): 114 vs 114 → SAMA (selisih 0)
- Kolom 2 (NmRO): 477 vs 477 → SAMA (selisih 0)
- Kolom 3 (JUMLAH): 92 vs 92 → SAMA (selisih 0)

**Status kolom 1/2/3 di 1366 dan 375: SAMA PERSIS (selisih 0 px pada ketiga kolom).**

Screenshot: `lam-1366.png`, `lam-375.png`

---

## BAGIAN B — Tab BKU

Selector tabel: `#data-table`. Kolom: baris pertama `tr.children[0..9]` (10 kolom).
Catatan: angka `thead tr` dan `tbody tr` identik pada setiap langkah.

### B1. Langkah 1 — BKU, 1366, sesudah muat
innerWidth = 1366. Lebar tabel `#data-table` = **1865.45** px (offsetWidth 1865, scrollWidth 1865).

| # | Kolom | Lebar (px) |
|---|---|---|
| 0 | NO | 41.02 |
| 1 | NPSN | 78.83 |
| 2 | TANGGAL | 90.72 |
| 3 | KODE KEGIATAN | 110.73 |
| 4 | KODE REKENING | 124.84 |
| 5 | NOMOR BUKTI | 101.22 |
| 6 | URAIAN | 1028.75 |
| 7 | PENERIMAAN | 94.55 |
| 8 | PENGELUARAN | 105.13 |
| 9 | SALDO | 88.67 |

### B2. Langkah 2 — BHP, 1366 (pembanding)
innerWidth = 1366. Lebar tabel `#data-table` = **1563.09** px (offsetWidth 1563, scrollWidth 1563). Tabel BHP memiliki 12 kolom.
Kolom (0..11): 38.8 | 78.83 | 118 | 96 | 92 | 118 | 92 | 270.83 | 443.72 | 41.34 | 92 | 80.58
Header: NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi

### B3. Langkah 3 — kembali ke BKU, 1366
innerWidth = 1366. Lebar tabel `#data-table` = **1865.45** px (offsetWidth 1865, scrollWidth 1865).

| # | Kolom | Lebar (px) |
|---|---|---|
| 0 | NO | 41.02 |
| 1 | NPSN | 78.83 |
| 2 | TANGGAL | 90.72 |
| 3 | KODE KEGIATAN | 110.73 |
| 4 | KODE REKENING | 124.84 |
| 5 | NOMOR BUKTI | 101.22 |
| 6 | URAIAN | 1028.75 |
| 7 | PENERIMAAN | 94.55 |
| 8 | PENGELUARAN | 105.13 |
| 9 | SALDO | 88.67 |

### B4. Langkah 4 — BKU, 375
innerWidth = 375. Lebar tabel `#data-table` = **1865.45** px (offsetWidth 1865, scrollWidth 1865).

| # | Kolom | Lebar (px) |
|---|---|---|
| 0 | NO | 41.02 |
| 1 | NPSN | 78.83 |
| 2 | TANGGAL | 90.72 |
| 3 | KODE KEGIATAN | 110.73 |
| 4 | KODE REKENING | 124.84 |
| 5 | NOMOR BUKTI | 101.22 |
| 6 | URAIAN | 1028.75 |
| 7 | PENERIMAAN | 94.55 |
| 8 | PENGELUARAN | 105.13 |
| 9 | SALDO | 88.67 |

### B5. Perbandingan yang diminta (angka mentah)
**Lebar tabel BKU:**
- Langkah 1 (1366, sesudah muat): 1865.45 px
- Langkah 3 (1366, setelah kembali tab): 1865.45 px
- Langkah 4 (375): 1865.45 px

**Langkah 1 vs Langkah 3 (tabel + 10 kolom): SAMA.**
Daftar kolom berbeda: tidak ada. Selisih tiap kolom: 0 px (NO 0; NPSN 0; TANGGAL 0; KODE KEGIATAN 0; KODE REKENING 0; NOMOR BUKTI 0; URAIAN 0; PENERIMAAN 0; PENGELUARAN 0; SALDO 0). Selisih lebar tabel: 0 px.

**Langkah 3 vs Langkah 4 (tabel + 10 kolom): SAMA.**
Daftar kolom berbeda: tidak ada. Selisih tiap kolom: 0 px. Selisih lebar tabel: 0 px.

**Lebar tabel BHP pada langkah 2 (pembanding): 1563.09 px @1366.**

Screenshot: `bku-1366-sesudahmuat.png`, `bku-1366-setelahkembalitab.png`, `bku-375.png`, `bhp-1366.png`

---

## Objek yang TIDAK TERUKUR
Tidak ada. Seluruh objek yang diminta berhasil diukur pada setiap lebar layar yang diminta.

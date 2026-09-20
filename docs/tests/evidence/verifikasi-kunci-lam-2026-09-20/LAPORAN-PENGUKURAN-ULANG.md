# Laporan Pengukuran Ulang — LAM BA REKON (setelah perubahan CSS)

- URL: https://kertas-kerja.my.id/ → tab **LAM BA REKON** (judul: REKAPITULASI REALISASI BOS REGULER SEMESTER I TAHUN 2026, SD NEGERI SIDAMEKAR)
- Metode: Ctrl+Shift+R (muat ulang paksa) dilakukan sebelum pengukuran
- Waktu: 2026-09-20
- Metode ukur: `getBoundingClientRect()` di peramban (Playwright viewport), lebar diatur ke 1366x800 lalu 375x800
- Tabel: `.doc-lam .doc-table` — 287 baris; baris 0 = baris header (th), baris 1 = baris data pertama (tbody); nilai kedua baris identik

## 1. Lebar kertas dan tabel

| Elemen | innerWidth 1366 | innerWidth 375 |
|---|---|---|
| Kertas `.doc-lam` width | 794 | 794 |
| Kertas `.doc-lam` left / right | 426 / 1220 | 13 / 807 |
| Tabel `.doc-lam .doc-table` width | 684 | 684 |
| Tabel left / right | 481 / 1165 | 68 / 752 |

## 2. Lebar kolom 1 / 2 / 3 (baris pertama tabel = header; sama dengan baris data)

| Kolom | 1366 (width) | 375 (width) | clientWidth 1366 | clientWidth 375 |
|---|---|---|---|---|
| Kolom 1 (KDRO) | 190 | 190 | 188 | 188 |
| Kolom 2 (NMRO) | 401 | 401 | 399 | 399 |
| Kolom 3 (JUMLAH) | 92 | 92 | 90 | 90 |

## 3. Apakah ketiga lebar kolom SAMA PERSIS di kedua lebar layar?

**SAMA**

- Kolom 1: 190 → 190, selisih **0**
- Kolom 2: 401 → 401, selisih **0**
- Kolom 3: 92 → 92, selisih **0**

## 4. Apakah tepi kanan tabel melewati tepi kanan kertas?

**TIDAK**

- 1366: tabel.right = 1165 vs kertas.right = 1220 → selisih 55 px (tabel masih di dalam)
- 375: tabel.right = 752 vs kertas.right = 807 → selisih 55 px (tabel masih di dalam)

## 5. Apakah wadah `#view-wrap` bisa digeser mendatar pada 375?

| | 1366 | 375 |
|---|---|---|
| `#view-wrap` width | 1028 | 349 |
| `#view-wrap` clientWidth | 1028 | 349 |
| `#view-wrap` scrollWidth | 1028 | **794** |
| scrollWidth > clientWidth? | TIDAK (1028 = 1028) | **YA** (794 > 349) |

**YA** — pada 375 wadah melimpah mendatar (scrollWidth 794 > clientWidth 349, lebih 445 px).

## 6. Apakah isi kolom 2 terpotong? (`cell.scrollWidth > cell.clientWidth`)

**TIDAK**

- 1366: kolom 2 scrollWidth 399 vs clientWidth 399 → tidak terpotong
- 375: kolom 2 scrollWidth 399 vs clientWidth 399 → tidak terpotong

## 7. Screenshot

- `ulang-1366.png` — https://sc02.alicdn.com/kf/A1197f16f3a7140a3839be106c0fc1044x.png
- `ulang-375.png` — https://sc02.alicdn.com/kf/Ae7dded5abd01471188696edf834904c0i.png

## Catatan batasan metode

- Pengukuran pada 375 dilakukan dengan viewport 375 px (`window.innerWidth` = 375), tetapi `window.outerWidth` tetap 1920 (jendela Chrome milik pengguna tidak ikut mengecil). Angka CSS viewport sudah tervalidasi 375.
- Seluruh nilai di atas terukur (TIDAK ADA yang TIDAK TERUKUR).
- Tidak ada data yang diubah; tidak ada tombol Simpan/Sinkron/Hapus yang ditekan; tidak ada berkas diunggah/diunduh; tidak ada pengaturan diubah; tidak ada sandi diisi.

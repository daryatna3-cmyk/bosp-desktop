# Hasil Pengukuran — Tab LAM BA REKON

- URL: https://kertas-kerja.my.id (reload paksa Ctrl+Shift+R sudah dilakukan)
- Elemen target: `.doc-lam` (kertas), `.doc-lam .doc-table` (tabel), `#view-wrap` (wadah)
- Hanya mengukur. Tidak ada perubahan data / simpan / sinkron / hapus / unggah / unduh.
- Sesi login aktif (tidak ada kontrol login yang terlihat: `visibleLoginControls: []`).

## 1. Lebar kertas & tabel (angka mentah)

| Lebar layar | Kertas `.doc-lam` (width / right) | Tabel `.doc-table` (width / right) |
|---|---|---|
| 1366 | 794 / 1220 | 684 / 1165 |
| 375  | 794 / 807  | 764 / 792  |

## 2. Apakah tepi kanan tabel MELEWATI tepi kanan kertas?

- 1366: `tabel.right` 1165 vs `kertas.right` 1220 → **TIDAK**
- 375 : `tabel.right` 792 vs `kertas.right` 807 → **TIDAK**

## 3. Lebar kolom 1 / 2 / 3

| Lebar layar | Kolom 1 (KdRO) | Kolom 2 (NmRO) | Kolom 3 (JUMLAH) |
|---|---|---|---|
| 1366 | 190 | 401 | 92 |
| 375  | 190 | 481 | 92 |

Status antar kedua lebar: **BERUBAH**
- Kolom 1: 190 → 190 (selisih 0)
- Kolom 2: 401 → 481 (selisih **+80**)
- Kolom 3: 92 → 92 (selisih 0)

## 4. Wadah `#view-wrap` bisa digeser mendatar pada 375?

- 1366: clientWidth 1028, scrollWidth 1028
- 375 : clientWidth 349, scrollWidth 794 (`overflow-x: auto`)

→ pada 375: scrollWidth (794) > clientWidth (349) → **YA**

## 5. Isi kolom 2 terpotong?

- 1366: kolom 2 scrollWidth 401, clientWidth 401 → tidak terpotong
- 375 : kolom 2 scrollWidth 479, clientWidth 479 → tidak terpotong

→ **TIDAK**

## 6. Screenshot

- lam-1366.png
- lam-375.png

## Catatan
- Viewport terukur: 1366 dan 375 (`window.innerWidth`), devicePixelRatio 1.
- Semua angka di atas diukur langsung via `getBoundingClientRect()` / `clientWidth` / `scrollWidth`.

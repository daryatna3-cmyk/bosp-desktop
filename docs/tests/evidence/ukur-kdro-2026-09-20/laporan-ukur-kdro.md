# Laporan Pengukuran Kolom Pertama (KDRO) — LAM BA REKON

URL: https://kertas-kerja.my.id (tab LAM BA REKON)
Selector tabel: .doc-lam .doc-table
Hard reload: Ctrl+Shift+R
Lebar viewport saat ukur: 1366 x 768 (window.innerWidth = 1366, documentElement.clientWidth = 1366)
Metode: canvas measureText (DOM tidak diubah), hanya membaca

## 1. getComputedStyle sel isi pertama (.doc-lam .doc-table tbody tr td)
fontFamily: Inter, "Segoe UI", system-ui, -apple-system, sans-serif
fontSize: 11px
fontWeight: 400
paddingLeft: 8px
paddingRight: 8px
borderLeftWidth: 1px
borderRightWidth: 1px

## 2. Pengukuran teks terpanjang kolom pertama (canvas)
max: 95.359375
teks: 5.2.04.04.02.0003
baris diperiksa: 286

## 3. Lebar kolom & tabel saat ini (viewport 1366)
lebar kolom pertama: 190
lebar seluruh tabel: 684
tableOffsetWidth: 684
tableClientWidth: 684
tableScrollWidth: 683
jumlah sel baris pertama: 3
jumlah kolom (colgroup): 0
table-layout: fixed

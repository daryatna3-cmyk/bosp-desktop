# Verifikasi Ulang Tampilan — Peran Admin Kecamatan (card SALDO & PENERIMAAN)

**URL** : http://localhost:3000/
**Akun** : ADMIN KECAMATAN Purwadadi (sudah login; akun TIDAK diganti, email TIDAK diisi, tombol unggah/hapus TIDAK ditekan)
**Berkas app.js** : `http://localhost:3000/app.js?v=68` (memuat perbaikan: `topRowEl.style.display = regionalEditor ? 'flex' : ''`)
**Viewport** : 1920 px — Tanggal uji: 2026-09-13
**Tab aplikasi** : targetId `tab-vtab-58411365`

## Catatan penting tentang muat ulang paksa
Ctrl+F5 lewat tool **tidak cukup** — `performance.getEntriesByType('navigation')[0].type` = `reload`, tetapi DOM masih memakai app.js versi LAMA
(terbukti: `.cards-row` sudah punya inline `display:grid` tetapi `.top-row` belum punya inline style).
Hanya setelah `/app.js?v=68` di-fetch ulang dengan `cache:'reload'` + navigasi dokumen baru, app.js versi BARU benar-benar dieksekusi.
→ Karena versi pada URL bundle masih `?v=68` (tidak di-bump), browser/page yang sudah meng-cache `app.js?v=68` lama akan **masih menampilkan 0 px**.

## Tabel hasil per tab (nilai DOM sebenarnya)

| Properti | PATOKAN BKU/BHP | RKAS | BKU | BHP |
|---|---|---|---|---|
| `#import-box` display | none (BKU/BHP) | **flex** (TAMPIL) | **none** | **none** |
| `#import-box` className | — | `import-box` | `import-box hidden` | `import-box hidden` |
| `#card-1` lebar (SALDO) | > 0 | **147 px** | **786 px** | **786 px** |
| `#card-2` lebar (PENERIMAAN) | > 0 | **231 px** | **786 px** | **786 px** |
| `.top-row` display | flex | flex | **flex** (inline flex) | **flex** (inline flex) |
| `.cards-row` display | grid | grid | **grid** (inline grid) | **grid** (inline grid) |
| `#btn-add-row` textContent | "Ganti PDF" | "Pilih/Unggah PDF" | **"Ganti PDF"** | **"Ganti PDF"** |
| `#btn-add-row` dataset.action | upload-pdf | upload-pdf | **upload-pdf** | **upload-pdf** |
| `#school-info` display | **none** | grid (tak dipatok) | **grid** (1584×170 px) | **grid** (1584×170 px) |
| Jumlah `<tr>` tbody | — | 1 (baris empty-state) | 309 | 89 |
| Galat console | tidak ada | tidak ada | tidak ada | tidak ada |

## LULUS / GAGAL per kriteria

| Kriteria | RKAS | BKU | BHP |
|---|---|---|---|
| `#import-box` = none | — | **LULUS** | **LULUS** |
| `#card-1` lebar > 0 | **LULUS** (147) | **LULUS** (786) | **LULUS** (786) |
| `#card-2` lebar > 0 | **LULUS** (231) | **LULUS** (786) | **LULUS** (786) |
| `.top-row` = flex | **LULUS** | **LULUS** | **LULUS** |
| `.cards-row` = grid | **LULUS** | **LULUS** | **LULUS** |
| Tombol "Ganti PDF" + action `upload-pdf` | **LULUS** | **LULUS** | **LULUS** |
| `#school-info` = none | — | **GAGAL** (grid) | **GAGAL** (grid) |
| `#import-box` TAMPIL | **LULUS** (flex) | — | — |

## Kesimpulan
1. **Kartu SALDO & PENERIMAAN sekarang TAMPIL di BKU dan BHP** — bukan 0 px lagi.
   - BKU: `#card-1` = **786 px**, `#card-2` = **786 px** (SALDO Rp 14.714.000 / PENERIMAAN Rp 65.550.000).
   - BHP: `#card-1` = **786 px**, `#card-2` = **786 px** (JUMLAH PDF 89 / REALISASI TOTAL Rp 14.689.500).
   - Penyebab 0 px sebelumnya: `.top-row` masih `display:none` (induk menyembunyikan kartu). Kini `.top-row` = `flex` (inline).
   - RKAS tidak berubah: `#import-box` tetap TAMPIL (`flex`), kartu 147 px / 231 px.
2. **Penyimpangan**: `#school-info` **TIDAK** tetap `none` di BKU/BHP — hasilnya `grid`, terlihat (1584×170 px).
   Penyebab: aturan `#panel-editor.regional-editor-compact .school-info { display:none }` (style.css:565) **kalah** oleh aturan `!important` yang lebih akhir,
   mis. `#school-info { display: grid !important }` di dalam `@media (screen and (min-width: 1101px))`. Jadi komentar di app.js ("`.school-info` tetap tersembunyi") tidak terbukti pada CSS saat ini.
3. **Peringatan deploy**: reload biasa (bahkan Ctrl+F5 via tool ini) masih menyajikan app.js lama karena URL bundle tetap `?v=68`. Perlu bump versi query bundle agar perbaikan langsung terpakai.

## Berkas tangkapan layar
- `rkas.png`, `bku.png`, `bhp.png` — di folder ini (D:\tes\docs\tests\evidence\shots\peran-card-2)

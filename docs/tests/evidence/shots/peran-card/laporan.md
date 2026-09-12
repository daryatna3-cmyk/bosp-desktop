# Laporan Uji Peran-Card — BOSP PDF Mapper

- **URL aplikasi**: http://localhost:3000/
- **Judul tab**: KERTAS KERJA BOSP 2026
- **Akun/login**: `kec.purwadadi@domain.com` (sudah terisi di form, TIDAK diubah) → tombol **Masuk** diklik
- **Peran yang tampil di aplikasi**: **ADMIN KECAMATAN** (Purwadadi)
- **Muat ulang paksa**: Ctrl+F5 dijalankan; `app.js?v=68` termuat (transfer 263.028 byte)
- **Galat console**: tidak ada (0 pesan)
- **Waktu pemeriksaan**: 13/09/2026

## 1. Tabel hasil per tab

| Tab | `#import-box` display | `.cards-row` display | lebar `#card-1` (SALDO) | lebar `#card-2` (PENERIMAAN) | label `#btn-add-row` | `.dataset.action` | jumlah baris data (`tbody tr`) | Verdict |
|-----|----------------------|----------------------|------------------------|-----------------------------|----------------------|-------------------|-------------------------------|---------|
| **RKAS** | `flex` (class `import-box`, TAMPIL) | `grid` | **147 px** | **231 px** | `Pilih/Unggah PDF` | `upload-pdf` | 1 | **LULUS** |
| **BKU** | `none` (class `import-box hidden`, tersembunyi) | `grid` (tapi lebar 0 karena ancestor `.top-row` `display:none`) | **0 px** | **0 px** | `Ganti PDF` | `upload-pdf` | 309 | **GAGAL** |
| **BHP** | `none` (class `import-box hidden`, tersembunyi) | `grid` (lebar 0 karena ancestor `.top-row` `display:none`) | **0 px** | **0 px** | `Ganti PDF` | `upload-pdf` | 89 | **GAGAL** |

Catatan: `#btn-add-row` selalu ber-className `btn-review-pdf`. Nilai `getComputedStyle('.cards-row').display` = `grid` pada KETIGA tab (tidak pernah `flex`).

## 2. Perbandingan dengan patokan benar

| Kriteria | Patokan | RKAS | BKU | BHP |
|----------|---------|------|-----|-----|
| Card unggah PDF (`#import-box`) | RKAS TAMPIL; BKU/BHP sembunyi | TAMPIL ✓ | sembunyi ✓ | sembunyi ✓ |
| Card SALDO & PENERIMAAN (`#card-1`,`#card-2`) | BKU/BHP TAMPIL | tampil (147/231) ✓ | **TIDAK tampil (0/0) ✗** | **TIDAK tampil (0/0) ✗** |
| Tombol toolbar `#btn-add-row` | "Ganti PDF" / "Pilih/Unggah PDF", action=`upload-pdf` | `Pilih/Unggah PDF` / `upload-pdf` ✓ | `Ganti PDF` / `upload-pdf` ✓ | `Ganti PDF` / `upload-pdf` ✓ |
| Bentuk `.cards-row` | `grid` | `grid` ✓ | `grid` ✓ | `grid` ✓ |

## 3. Kesimpulan

- **RKAS — LULUS.** Card unggah PDF (`#import-box`) tampil: `display:flex`, lebar 390 px. `.cards-row` = `grid`; `#card-1` = 147 px, `#card-2` = 231 px. Tombol `Pilih/Unggah PDF` (`data-action="upload-pdf"`).
- **BKU — GAGAL.** `#import-box` benar disembunyikan (`class="import-box hidden"`, `display:none`) dan tombol benar (`Ganti PDF`, `data-action="upload-pdf"`), TETAPI card SALDO (`#card-1`) dan PENERIMAAN (`#card-2`) TIDAK tampil: `getBoundingClientRect().width` = **0 px** (diharapkan tampil). Penyebab terukur: ancestor `.top-row` ber-`display:none` sehingga `.summary-col`/`.cards-row` ikut runtuh (lebar 0).
- **BHP — GAGAL.** Identik dengan BKU: `#import-box` disembunyikan (`import-box hidden`), tombol `Ganti PDF` (`upload-pdf`), tetapi `#card-1`/`#card-2` lebar **0 px** karena `.top-row` `display:none`.

**Ringkas**: hanya **RKAS yang LULUS**. **BKU dan BHP GAGAL** pada kriteria "card SALDO dan PENERIMAAN TAMPIL" — keduanya me-render lebar 0 px akibat `.top-row` ber-`display:none` (panel-editor ber-class `regional-editor-compact`).

## 4. Bukti tangkapan layar

- `rkas.png` — tab RKAS (card unggah PDF tampil, toolbar "Pilih/Unggah PDF")
- `bku.png` — tab BKU (toolbar "Ganti PDF", tanpa card SALDO/PENERIMAAN)
- `bhp.png` — tab BHP (toolbar "Ganti PDF", tanpa card SALDO/PENERIMAAN)

## 5. Detail mentah (getComputedStyle / getBoundingClientRect)

### RKAS
- `#import-box`: class `import-box`, display `flex`, w 390, h 72
- `#card-1`: class `sum-card`, display `grid`, w 147, h 86
- `#card-2`: class `sum-card`, display `grid`, w 231, h 86
- `.cards-row`: display `grid`, w 390, h 86
- `#btn-add-row`: text `Pilih/Unggah PDF`, action `upload-pdf`, class `btn-review-pdf`
- tbody `tr`: 1

### BKU
- `#import-box`: class `import-box hidden`, display `none`, w 0, h 0
- `#card-1`: class `sum-card`, display `grid`, **w 0**, h 0
- `#card-2`: class `sum-card`, display `grid`, **w 0**, h 0
- `.cards-row`: display `grid`, w 0 (ancestor `.top-row` display `none`)
- `#btn-add-row`: text `Ganti PDF`, action `upload-pdf`, class `btn-review-pdf`
- #sum-1-label "SALDO", #sum-2-label "PENERIMAAN"
- tbody `tr`: 309

### BHP
- `#import-box`: class `import-box hidden`, display `none`, w 0, h 0
- `#card-1`: class `sum-card`, display `grid`, **w 0**, h 0
- `#card-2`: class `sum-card`, display `grid`, **w 0**, h 0
- `.cards-row`: display `grid`, w 0 (ancestor `.top-row` display `none`)
- `#btn-add-row`: text `Ganti PDF`, action `upload-pdf`, class `btn-review-pdf`
- #sum-1-label "JUMLAH PDF", #sum-2-label "REALISASI TOTAL"
- tbody `tr`: 89

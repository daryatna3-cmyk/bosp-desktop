# Verifikasi Ulang — Kartu Identitas Sekolah vs Kartu Ringkasan (BKU & BHP)

Tanggal: 2026-09-13
URL akhir diuji: http://localhost:3000/?v=cek (sebelum cache-bust: http://localhost:3000/?cb=20260913b)
Akun: ADMIN KECAMATAN – Purwadadi (SD NEGERI BALEWINAYA, NPSN 20232585)
Catatan: tidak ada penggantian akun, tidak menekan tombol unggah/hapus.

---

## 1. Apakah kode terbaru termuat?

Uji langkah 3:
```
const t = await fetch('/app.js').then(r => r.text());
t.includes("setProperty('display', 'none', 'important')")
```
**Hasil: `true`**

Namun PENTING: pemeriksaan `fetch('/app.js')` saja TIDAK cukup. Pada render BKU pertama (sebelum
cache-bust) kartu identitas MASIH tampil (`#school-info` display = `grid`, inline style = null),
padahal `#import-box` sudah `hidden` dan `.top-row` sudah inline `display:flex`. Kombinasi ini
mustahil dari satu versi kode yang sama → browser sedang mengeksekusi salinan app.js dari
**singgahan (versi lama)**, sementara `fetch('/app.js')` sudah mengambil berkas jaringan terbaru.

Tindakan: buka `http://localhost:3000/?v=cek` lalu **Ctrl+F5**. Setelah itu fix benar-benar berlaku
(`#school-info` inline = `display: none !important`). Semua nilai di bawah diambil SETELAH cache-bust ini.

---

## 2. Tabel nilai per tab

| Pemeriksaan | RKAS | BKU | BHP | Ekspektasi | RKAS | BKU | BHP |
|---|---|---|---|---|---|---|---|
| `#school-info` display | `grid` (terlihat, w=1176) | `none` | `none` | none di BKU & BHP | LULUS | LULUS | LULUS |
| `#school-info` inline style | `""` (dibersihkan) | `display: none !important;` | `display: none !important;` | — | — | — | — |
| `#card-1` width (px) | 147 | **786** | **786** | >0 di BKU & BHP | LULUS | LULUS | LULUS |
| `#card-2` width (px) | 231 | **786** | **786** | >0 di BKU & BHP | LULUS | LULUS | LULUS |
| `#import-box` display | `flex` (TAMPIL) | `none` | `none` | none di BKU/BHP, TAMPIL di RKAS | LULUS | LULUS | LULUS |
| `.top-row` display | `flex` | `flex` | `flex` | flex | LULUS | LULUS | LULUS |
| `.cards-row` display | `grid` | `grid` | `grid` | grid (bukan flex) | LULUS | LULUS | LULUS |
| `#btn-add-row` textContent | `Pilih/Unggah PDF` | `Ganti PDF` | `Ganti PDF` | — | — | — | — |
| `#btn-add-row` dataset.action | `upload-pdf` | `upload-pdf` | `upload-pdf` | — | — | — | — |
| Jumlah baris data tabel | 0 | 309 | 89 | — | — | — | — |
| Galat console | — | — | — | tidak ada | LULUS | LULUS | LULUS |

### Label & nilai kartu ringkasan (di dalam `.cards-row`)
| Tab | `#card-1` | `#card-2` |
|---|---|---|
| RKAS | JUMLAH DATA = 0 | TOTAL RINCIAN = 0 |
| BKU | **SALDO = 14.714.000** | **PENERIMAAN = 65.550.000** |
| BHP | JUMLAH PDF = 89 | REALISASI TOTAL = 14.689.500 |

Struktur DOM (BKU/BHP): `.top-row` berisi `#school-info` (display none, width 0) + `.summary-col`
(flex, width 1584) yang berisi `.cards-row` (grid) dengan `#card-1` & `#card-2` masing-masing 786 px.

---

## 3. Tangkapan layar

- `rkas.png`
- `bku.png`
- `bhp.png`

---

## 4. Kesimpulan

**LULUS (setelah cache-bust).** Di tab **BKU** dan **BHP**:
- Kartu identitas sekolah (`#school-info`) SUDAH TERSEMBUNYI: `display: none` (inline
  `display: none !important;`), lebar 0 px, tinggi 0 px.
- Kartu ringkasan SUDAH TAMPIL: `#card-1` lebar **786 px**, `#card-2` lebar **786 px**
  (keduanya > 0), terbungkus `.top-row` (flex) + `.cards-row` (grid).

Di tab **RKAS** tidak ada regresi: kartu identitas tetap tampil (`grid`, w=1176), kotak unggah PDF
tetap tampil (`flex`), kedua kartu ringkasan tetap tampil (147 / 231 px).

### Catatan / temuan
1. **Jebakan singgahan:** uji `fetch('/app.js')` mengembalikan `true` bahkan ketika browser masih
   mengeksekusi salinan app.js lama (render BKU pertama GAGAL: `#school-info` = `grid`). Hanya
   setelah `?v=cek` + Ctrl+F5 hasilnya benar. Jangan menyimpulkan dari tampilan tanpa cache-bust.
2. **Label kartu BHP:** di BHP kartu `#card-1`/`#card-2` berlabel **JUMLAH PDF** dan
   **REALISASI TOTAL** — bukan SALDO/PENERIMAAN seperti di BKU (dan bukan seperti di permintaan
   pemilik). Lebar keduanya > 0 sehingga uji teknis LULUS, tetapi bila pemilik mengharapkan kartu
   SALDO & PENERIMAAN juga muncul di BHP, label/nilai ini perlu dikonfirmasi.
3. Tidak ada galat console pada ketiga tab.

# RAW MEASUREMENTS — Tata Letak Baris Judul (UI-17 / Nomor 14)

- Tanggal pengukuran: 2026-09-18
- Lingkungan: aplikasi lokal `http://localhost:3000` (sudah berjalan, tidak dijalankan/dimatikan oleh pengukur)
- Akun: sesi aktif sudah masuk sebagai **ADMIN KECAMATAN** (scope tampil di header: `Purwadadi`) — tidak ada email/sandi yang ditulis di berkas ini
- Metode: JavaScript di halaman (`getBoundingClientRect()`, `offsetParent`, `document.documentElement.scrollWidth/clientWidth`) + emulasi ukuran viewport (Playwright `setViewportSize`). **Bukan perkiraan mata.**
- Satuan: piksel (px), 1 desimal

## Definisi metrik

| Metrik | Rumus / definisi |
|---|---|
| `rightGap` | `rect(row).right − rect(input).right` — nilai ≈ 0 berarti input berdiri di SISI KANAN baris |
| `turun baris` (stacked) | `abs(rect(input).left − rect(row).left) < 2` **DAN** `abs(rect(input).width − rect(row).width) < 2` |
| `overlap judul` | irisan area `h2` judul (`#page-title` untuk editor, `#view-title` untuk viewer) dengan rect input/select: `!(a.right<=b.left \|\| b.right<=a.left \|\| a.bottom<=b.top \|\| b.bottom<=a.top)` |
| `gulir mendatar` | cacat bila `scrollWidth > clientWidth` |
| `tombol cetak` | `document.querySelector('#btn-print-document')` → `null` = sudah dihapus |

Ukuran viewport yang diuji: **1440, 900, 800 (rentang 900→761), 600, 375**
Tinggi viewport: 900 px untuk 1440/900/800/600; 800 px untuk 375.

---

## 1. Modul BKU (editor) — `#editor-regional-school-select`

| Lebar | Elemen ada di DOM | Terlihat (`offsetParent !== null`) | rightGap | left(input)−left(row) | width(input)−width(row) | Turun baris sendiri | Overlap judul (`h2#page-title`) | scrollWidth | clientWidth | Gulir mendatar | `#btn-print-document` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1440 | ya | ya | 0.0 | 266.0 | −266.0 | tidak | tidak | 1440 | 1440 | tidak | null |
| 900 | ya | ya | 0.0 | 524.0 | −524.0 | tidak | tidak | 900 | 900 | tidak | null |
| 800 | ya | ya | 0.0 | 424.0 | −424.0 | tidak | tidak | 800 | 800 | tidak | null |
| 600 | ya | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 600 | 600 | tidak | null |
| 375 | ya | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 375 | 375 | tidak | null |

Rincian rect (px, `left/top/width/height`):

| Lebar | `.editor-title-row` | `#editor-regional-school-select` | `h2#page-title` |
|---|---|---|---|
| 1440 | l=308, t=92, w=566, h=32 | l=574, t=92, w=300, h=32 | l=308, t=95, w=247.4, h=26 |
| 900 | l=80, t=84, w=804, h=32 | l=604, t=84, w=280, h=32 | l=80, t=84, w=247.4, h=26 |
| 800 | l=80, t=84, w=704, h=32 | l=504, t=84, w=280, h=32 | l=80, t=84, w=247.4, h=26 |
| 600 | l=12, t=187, w=576, h=61 | l=12, t=216, w=576, h=32 | l=12, t=187, w=202.4, h=21 |
| 375 | l=12, t=187, w=351, h=61 | l=12, t=216, w=351, h=32 | l=12, t=187, w=202.4, h=21 |

Catatan 600/375: judul berakhir di `bottom = 208`, input mulai di `top = 216` → tidak ada irisan area.

## 2. Viewer — `#regional-school-select` terhadap `.viewer-title-row`

### 2a. BA REKON

| Lebar | Terlihat | rightGap | left(sel)−left(row) | width(sel)−width(row) | Turun baris sendiri | Overlap judul (`#view-title`) | scrollWidth | clientWidth | Gulir mendatar | `#btn-print-document` |
|---|---|---|---|---|---|---|---|---|---|---|
| 1440 | ya | 0.0 | 824.0 | −824.0 | tidak | tidak | 1440 | 1440 | tidak | null |
| 900 | ya | 0.0 | 379.3 | −379.3 | tidak | tidak | 900 | 900 | tidak | null |
| 800 | ya | 0.0 | 379.3 | −379.3 | tidak | tidak | 800 | 800 | tidak | null |
| 600 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 600 | 600 | tidak | null |
| 375 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 375 | 375 | tidak | null |

Rincian rect:

| Lebar | `.viewer-title-row` | `#regional-school-select` | `#view-title` |
|---|---|---|---|
| 1440 | l=308, t=92, w=1104, h=34 | l=1132, t=92, w=280, h=34 | l=308, t=96, w=363.3, h=26 |
| 900 | l=80, t=84, w=804, h=34 | l=459.3, t=84, w=424.7, h=34 | l=80, t=84, w=363.3, h=26 |
| 800 | l=80, t=84, w=704, h=34 | l=459.3, t=84, w=324.7, h=34 | l=80, t=84, w=363.3, h=26 |
| 600 | l=12, t=187, w=576, h=68 | l=12, t=221, w=576, h=34 | l=12, t=187, w=345.8, h=26 |
| 375 | l=12, t=187, w=351, h=63 | l=12, t=216, w=351, h=34 | l=12, t=187, w=297.3, h=21 |

Jumlah opsi dropdown saat terukur: 36 (`Seluruh sekolah tersinkron`).

### 2b. LAM BA REKON

| Lebar | Terlihat | rightGap | left(sel)−left(row) | width(sel)−width(row) | Turun baris sendiri | Overlap judul | scrollWidth | clientWidth | Gulir mendatar | `#btn-print-document` |
|---|---|---|---|---|---|---|---|---|---|---|
| 1440 | ya | 0.0 | 824.0 | −824.0 | tidak | tidak | 1440 | 1440 | tidak | null |
| 900 | ya | 0.0 | 431.6 | −431.6 | tidak | tidak | 900 | 900 | tidak | null |
| 800 | ya | 0.0 | 431.6 | −431.6 | tidak | tidak | 800 | 800 | tidak | null |
| 600 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 600 | 600 | tidak | null |
| 375 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 375 | 375 | tidak | null |

Rincian rect:

| Lebar | `.viewer-title-row` | `#regional-school-select` |
|---|---|---|
| 1440 | l=308, t=92, w=1104, h=34 | l=1132, t=92, w=280, h=34 |
| 900 | l=80, t=84, w=804, h=34 | l=511.6, t=84, w=372.4, h=34 |
| 800 | l=80, t=84, w=704, h=34 | l=511.6, t=84, w=272.4, h=34 |
| 600 | l=12, t=187, w=576, h=63 | l=12, t=216, w=576, h=34 |
| 375 | l=12, t=187, w=351, h=63 | l=12, t=216, w=351, h=34 |

### 2c. SPTJM

| Lebar | Terlihat | rightGap | left(sel)−left(row) | width(sel)−width(row) | Turun baris sendiri | Overlap judul | scrollWidth | clientWidth | Gulir mendatar | `#btn-print-document` |
|---|---|---|---|---|---|---|---|---|---|---|
| 1440 | ya | 0.0 | 824.0 | −824.0 | tidak | tidak | 1440 | 1440 | tidak | null |
| 900 | ya | 0.0 | 342.8 | −342.8 | tidak | tidak | 900 | 900 | tidak | null |
| 800 | ya | 0.0 | 294.3 | −294.3 | tidak | tidak | 800 | 800 | tidak | null |
| 600 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 600 | 600 | tidak | null |
| 375 | ya | 0.0 | 0.0 | 0.0 | **YA** | tidak | 375 | 375 | tidak | null |

Rincian rect:

| Lebar | `.viewer-title-row` | `#regional-school-select` |
|---|---|---|
| 1440 | l=308, t=92, w=1104, h=34 | l=1132, t=92, w=280, h=34 |
| 900 | l=80, t=84, w=804, h=34 | l=422.8, t=84, w=461.2, h=34 |
| 800 | l=80, t=84, w=704, h=34 | l=374.3, t=84, w=409.7, h=34 |
| 600 | l=12, t=187, w=576, h=63 | l=12, t=216, w=576, h=34 |
| 375 | l=12, t=187, w=351, h=63 | l=12, t=216, w=351, h=34 |

---

## 3. Tombol "Tampilan Cetak" (`#btn-print-document`)

Diuji pada 20 kombinasi (4 modul × 5 lebar): **selalu `null`** → tombol sudah dihapus.

Catatan sumber (bukan hasil ukur): komentar di DOM viewer menyatakan tombol ini dihapus pada 2026-09-18 (keputusan 65 + 66) dan fungsinya digantikan `Ctrl+P`, dengan aturan `@media print` di `public/style.css`.

## 4. Gulir mendatar

`scrollWidth == clientWidth` pada **seluruh 20 kombinasi** (1440/1440, 900/900, 800/800, 600/600, 375/375) → tidak ada cacat gulir mendatar.

## 5. Emulasi media `print` — `.page-head` pada BA REKON

**TIDAK DIUKUR.** Tool yang tersedia pada sesi ini tidak menyediakan emulasi media (`emulateMedia`) — hanya `resize` viewport, screenshot, PDF, cookies, dialog, upload, highlight, errors, requests. Karena itu `getComputedStyle(document.querySelector('.page-head')).display` dalam mode `print` **tidak dapat diambil** dan tidak diperkirakan.

Bukti pendukung (inspeksi sumber, **bukan** hasil emulasi) — `D:\tes\public\style.css` baris 2022 dan 2047:

```css
@media print {
  ...
  /* Judul panel (BA REKON/SPTJM) tidak ikut tercetak; judul dokumen tetap tampil. */
  .page-head { display: none !important; }
  ...
}
```

## 6. Catatan kondisi pengukuran

- `.editor-title-row` / `.viewer-title-row` adalah flex container shrink-to-fit (judul + kontrol), sehingga `rightGap = 0` konsisten dengan definisi "kontrol mencari di sisi kanan baris".
- Breakpoint pembungkusan (`flex-wrap: wrap` + `flex-basis:100%`) ada di `@media (max-width: 900px)` dan `@media (max-width: 600px)` di CSS aplikasi; pada pengukuran, pembungkusan benar-benar terjadi pada **≤ 600 px**, sedangkan pada **800 px dan 900 px** kontrol masih satu baris dengan judul (pada 800 px jarak judul↔kontrol paling rapat, mis. BA REKON: judul berakhir `443.3`, select mulai `459.3` → celah 16 px, tanpa irisan).
- Saat modul viewer pertama dibuka, `#regional-school-select` sempat ber-class `hidden` (`display:none`) selama data sekolah belum selesai dimuat; nilai pada tabel di atas diambil **setelah** dropdown terisi (36 opsi) dan elemen terlihat.

## 7. Berkas bukti di folder ini

- `bku-1440.png`, `bku-900.png`, `bku-800.png`, `bku-600.png`, `bku-375.png`
- `viewer-1440.png`, `viewer-900.png`, `viewer-800.png`, `viewer-600.png`, `viewer-375.png` (modul BA REKON)
- `RAW-MEASUREMENTS.md` (berkas ini)

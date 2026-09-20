# ROLLING FINDINGS — Ukuran TEKS & IKON (DOM-only) — BKU / LAM BA REKON / BHP

Audit READ-ONLY. Semua angka diambil dari DOM browser pengguna (`getComputedStyle` + `getBoundingClientRect`), **bukan** dari screenshot. Tidak ada data yang diubah / diunggah / dihapus / disubmit. Tidak ada logout. Tidak ada kata sandi yang dibaca atau ditampilkan.

## 0. Konteks sesi

| Item | Nilai | Sumber |
|---|---|---|
| URL | `http://localhost:3000/` | `location.href` |
| Judul dokumen | KERTAS KERJA BOSP 2026 | tab |
| Chrome | Chrome milik pengguna (tab yang sudah terbuka, `targetId=tab-vtab-58412579`), sesi dipakai apa adanya | `browser_info` |
| **Peran (role)** | **SUPER ADMIN** | banner `.doc-block` (`innerText`) |
| **Scope** | **Wilayah kecamatan** | banner, baris kedua |
| Akun terlihat | `nextsstudio2026@gmail.com · Wilayah kecamatan` | tooltip/menu akun |
| `devicePixelRatio` | **1** pada 1920, 1366, dan 375 | `window.devicePixelRatio` |
| Properti yang dibaca | `font-size`, `font-weight`, `line-height`, `position`, `display`, `getBoundingClientRect().width`, `getBoundingClientRect().height`, `devicePixelRatio` | — |

### Meta viewport (dibaca apa adanya)

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

Nilai `content` = `width=device-width, initial-scale=1.0` (ADA). Tidak ada `maximum-scale` / `user-scalable=no`.

---

## 1. JAWABAN SINGKAT

**Ukuran TEKS di dalam TABEL: SAMA antara 375 px dan 1920 px.** Tidak ada satu pun sel `th`/`td` tabel yang berubah ukuran font di tiga lebar yang diuji.

| Elemen tabel | 1920 px | 1366 px | 375 px | Selisih |
|---|---|---|---|---|
| BKU `<th>` (header, sticky) | 11.5 px / 700 / normal | 11.5 px / 700 / normal | 11.5 px / 700 / normal | **0 px** |
| BKU `<td>` (isi) | 12.5 px / 400 / normal | 12.5 px / 400 / normal | 12.5 px / 400 / normal | **0 px** |
| LAM BA REKON `<th>` (`th` sticky `.doc-table`) | 11 px / 700 / 17.05 px | 11 px / 700 / 17.05 px | 11 px / 700 / 17.05 px | **0 px** |
| LAM BA REKON `<td>` (`td.ta-kd`) | 11 px / 400 / 17.05 px | 11 px / 400 / 17.05 px | 11 px / 400 / 17.05 px | **0 px** |
| BHP `<th>` (sticky) | 11.5 px / 700 / normal | TIDAK TERUKUR | 11.5 px / 700 / normal | **0 px** |
| BHP `<td>` (isi) | 12.5 px / 400 / normal | TIDAK TERUKUR | 12.5 px / 400 / normal | **0 px** |

Yang **BERBEDA** antar lebar adalah elemen di luar tabel (judul modul dan label menu sidebar) dan sebagian ikon banner:

| Elemen non-tabel | 1920 px | 1366 px | 375 px | Selisih 375 vs 1920 |
|---|---|---|---|---|
| Judul modul `h2#page-title` "BUKU KAS UMUM (BKU)" | 22 px / 800 | 22 px / 800 | **18 px** / 800 | **−4 px** |
| Judul modul `h2#view-title` (LAM BA REKON) | 22 px / 800 | 22 px / 800 | **18 px** / 800 | **−4 px** |
| Label menu sidebar `button.nav-item` | 13.5 px / 600 | 13.5 px / 600 | **0 px** / 600 (teks disembunyikan; ikon saja) | **−13.5 px** |
| Tombol toolbar `#btn-print-document` (LAM BA REKON) | 12.5 px / 600 | 12.5 px / 600 | 12.5 px / 600 | 0 px |
| Tombol toolbar BKU/BHP | hidden (`display:none`) 12.5 px / 600 | hidden 12.5 px / 600 | hidden 12.5 px / 600 | 0 px |

**Kesimpulan:** pada lebar HP (375 px) tabel BKU/LAM BA REKON/BHP **tidak** mengecil — teks tabel tetap 11–12.5 px dan justru relatif sangat kecil untuk layar HP (tidak ada penyesuaian ke atas). Yang mengecil hanya judul modul (−4 px), label sidebar (menjadi 0 px) dan ikon banner (lihat §3).

---

## 2. TABEL PENGUKURAN LENGKAP PER TAB × LEBAR

Legenda kolom: **fs** = `font-size`, **fw** = `font-weight`, **lh** = `line-height`, **rw/rh** = `getBoundingClientRect().width/height` (px).

### 2.1 Tab BKU — nav `BKU`, tabel utama 10 `<th>`, 3090 `<td>`

| Elemen (selector) | Lebar | fs | fw | lh | pos | rw × rh | Waktu (UTC) |
|---|---|---|---|---|---|---|---|
| `th` header "NO" | 1920 | 11.5px | 700 | normal | sticky | 44.02 × 37 | 2026-09-15T22:14:25.970Z |
| `th` header "NO" | 1366 | 11.5px | 700 | normal | sticky | 44.02 × 37 | 2026-09-15T22:15:03.366Z |
| `th` header "NO" | 375 | 11.5px | 700 | normal | sticky | 44.02 × 37 | 2026-09-15T22:15:15.029Z |
| `td` isi "1" | 1920 | 12.5px | 400 | normal | static | 44.02 × 28 | 2026-09-15T22:14:25.970Z |
| `td` isi "1" | 1366 | 12.5px | 400 | normal | static | 44.02 × 28 | 2026-09-15T22:15:03.366Z |
| `td` isi "1" | 375 | 12.5px | 400 | normal | static | 44.02 × 28 | 2026-09-15T22:15:15.029Z |
| `h2#page-title` "BUKU KAS UMUM (BKU)" | 1920 | 22px | 800 | normal | static | 247.39 × 26 | 2026-09-15T22:14:25.970Z |
| `h2#page-title` | 1366 | 22px | 800 | normal | static | 210.27 × 52 | 2026-09-15T22:15:03.366Z |
| `h2#page-title` | 375 | **18px** | 800 | normal | static | 202.42 × 21 | 2026-09-15T22:15:15.029Z |
| `button.nav-item` (sidebar "RKAS") | 1920 | 13.5px | 600 | normal | relative | 252 × 39 | 2026-09-15T22:14:25.970Z |
| `button.nav-item` | 1366 | 13.5px | 600 | normal | relative | 252 × 39 | 2026-09-15T22:15:03.366Z |
| `button.nav-item` | 375 | **0px** | 600 | normal | relative | 44 × 40 | 2026-09-15T22:15:15.029Z |
| Tombol toolbar | 1920/1366/375 | 12.5px | 600 | normal | static | 0 × 0 | — |

**Catatan header yang dipakai (BKU):** sel header yang diukur adalah **`<th>` asli di dalam `<table>`** (`thead th`) dengan `position: sticky` — jadi "sel header sticky" dan "`<th>`" di BKU adalah elemen yang **sama**; tidak ada elemen lain ber-`class` mengandung `sticky` (pencarian `[class*="sticky"]` = 0 hasil).

**Catatan tombol toolbar (BKU):** **TIDAK ADA tombol toolbar yang terlihat**. Di `div.toolbar-right` hanya ada `button#btn-add-row` dan `button#btn-green#btn-excel` yang keduanya ber-`class="hidden"` (`display:none`, rect 0×0). Angka 12.5 px/600 adalah hasil `getComputedStyle` saat elemen hidden; nilai visualnya **TIDAK TERUKUR**. Daftar tombol terlihat di area `main`/`#view-wrap` pada BKU = **kosong (0)**.

### 2.2 Tab LAM BA REKON — nav `LAM BA REKON`, `table.doc-table`, 3 `<th>`, 858 `<td>`

| Elemen (selector) | Lebar | fs | fw | lh | pos | rw × rh | Waktu (UTC) |
|---|---|---|---|---|---|---|---|
| `th` header "KdRO" (sticky) | 1920 | 11px | 700 | 17.05px | sticky | 190 × 28.59 | 2026-09-15T22:16:31.366Z |
| `th` header "KdRO" (sticky) | 1366 | 11px | 700 | 17.05px | sticky | 190 × 28.59 | 2026-09-15T22:16:18.840Z |
| `th` header "KdRO" (sticky) | 375 | 11px | 700 | 17.05px | sticky | 190 × 28.59 | 2026-09-15T22:15:52.107Z |
| `td.ta-kd` isi "4.1.4.17" | 1920 | 11px | 400 | 17.05px | static | 190 × 28.59 | 2026-09-15T22:16:31.366Z |
| `td.ta-kd` | 1366 | 11px | 400 | 17.05px | static | 190 × 28.59 | 2026-09-15T22:16:18.840Z |
| `td.ta-kd` | 375 | 11px | 400 | 17.05px | static | 190 × 28.59 | 2026-09-15T22:15:52.107Z |
| `h2#view-title` "LAM BA REKON SD NEGERI BALEWINAYA" | 1920 | 22px | 800 | normal | static | 367.13 × 26 | 2026-09-15T22:16:31.366Z |
| `h2#view-title` | 1366 | 22px | 800 | normal | static | 367.13 × 26 | 2026-09-15T22:16:18.840Z |
| `h2#view-title` | 375 | **18px** | 800 | normal | static | 340.02 × 21 | 2026-09-15T22:15:52.107Z |
| `button#btn-print-document.btn-outline` "Tampilan Cetak" | 1920 | 12.5px | 600 | normal | static | 121.47 × 32 | 2026-09-15T22:16:31.366Z |
| idem | 1366 | 12.5px | 600 | normal | static | 121.47 × 32 | 2026-09-15T22:16:18.840Z |
| idem | 375 | 12.5px | 600 | normal | static | 351 × 32 | 2026-09-15T22:15:52.107Z |
| `button.nav-item` (sidebar) | 1920 | 13.5px | 600 | normal | relative | 252 × 39 | 2026-09-15T22:16:31.366Z |
| `button.nav-item` | 1366 | 13.5px | 600 | normal | relative | 252 × 39 | 2026-09-15T22:16:18.840Z |
| `button.nav-item` | 375 | **0px** | 600 | normal | relative | 44 × 40 | 2026-09-15T22:15:52.107Z |

Catatan: pada lebar 375 px struktur `table.doc-table` berubah menjadi mode "compact" dan kolom pertama dipatok 190 px (`min-width/max-width: 190px`), sehingga tabel 319 px lebih lebar dari viewport 375 px dan hanya bisa dibaca dengan scroll horizontal — tetapi **ukuran fontnya tetap 11 px**.

### 2.3 Tab BHP — nav `BHP`, tabel utama 10 `<th>` (baris "NO"…), `td` isi "1"

| Elemen (selector) | Lebar | fs | fw | lh | pos | rw × rh | Waktu (UTC) |
|---|---|---|---|---|---|---|---|
| `th` "NO" | 1920 | 11.5px | 700 | normal | sticky | 35.02 × 41.44 | 2026-09-15T22:16:45.763Z |
| `th` "NO" | 375 | 11.5px | 700 | normal | sticky | 35.02 × 41.44 | 2026-09-15T22:16:57.857Z |
| `td` "1" | 1920 | 12.5px | 400 | normal | static | 35.02 × 28 | 2026-09-15T22:16:45.763Z |
| `td` "1" | 375 | 12.5px | 400 | normal | static | 35.02 × 28 | 2026-09-15T22:16:57.857Z |
| Judul modul | 1920 & 375 | **TIDAK TERUKUR** — tidak ada elemen `#page-title`/`#view-title`/heading modul yang cocok & terlihat di view BHP | — | — | — | — | — |
| `button.nav-item` (sidebar) | 1920 | 13.5px | 600 | normal | relative | 252 × 39 | 2026-09-15T22:16:45.763Z |
| `button.nav-item` | 375 | **0px** | 600 | normal | relative | 44 × 40 | 2026-09-15T22:16:57.857Z |
| Tombol toolbar | 1920/375 | hidden (`display:none`) 12.5px / 600 | — | — | — | 0 × 0 | — |
| **BHP @ 1366** | — | **TIDAK TERUKUR** — tidak diukur (BHP hanya diukur di 1920 dan 375) | — | — | — | — | — |

---

## 3. IKON — `getBoundingClientRect().width × height` + `devicePixelRatio`

Agregasi per ukuran (n = jumlah elemen). Semua ikon yang diukur adalah elemen **terlihat** (`display != none`, rect > 0).

### Sidebar (`aside.sidebar`)

| Ikon | 1920 px | 1366 px | 375 px | Selisih |
|---|---|---|---|---|
| `<svg>` ikon menu (13 buah: RKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, RESET EMAIL, PENGATURAN) | **19 × 19** | **19 × 19** | **19 × 19** | **0** |
| `img.logo-img` (logo aplikasi) | 56 × 56 | 56 × 56 | TIDAK TERUKUR (tidak terlihat di 375) | — |
| Jumlah ikon terlihat | 14 | 14 | 13 | −1 |

**Ukuran ikon sidebar TIDAK berubah** di 375 px. Yang berubah: 13 ikon 19×19 tetap 19×19, tetapi label teksnya hilang (`font-size: 0`), sehingga ikon 19 px itu kini berdiri sendiri dengan area tap 44 × 40 px — rasio ikon terhadap area tap menjadi kecil.

### Toolbar (`.table-toolbar` / `.toolbar`)

| Ikon | 1920 | 1366 | 375 |
|---|---|---|---|
| `<svg>` / `<img>` di toolbar | **0 elemen** (toolbar view ini tersembunyi; tombol "Unduh Excel" ber-`class="hidden"`) | 0 | 0 |
| Ikon pada tombol toolbar LAM BA REKON (`#btn-print-document` "Tampilan Cetak") | tidak ada `<svg>`/`<img>` anak — tombol teks saja | sama | sama |

### Banner/header (`header.banner`)

| Ikon | 1920 px | 1366 px | 375 px | Selisih 375 vs 1920 |
|---|---|---|---|---|
| `img.doc-ico-img` (ikon dokumen peran "SUPER ADMIN") | 40 × 40 | 40 × 40 | **28 × 28** | **−12 px (−30 %)** |
| `img.icon-img.icon-img-3d` (Notifikasi, Riwayat data, Sinkron) — 3 buah | 36 × 36 | 36 × 36 | **28 × 28** | **−8 px (−22 %)** |
| `img#avatar.avatar-image` (Akun pengguna) | 46 × 46 | 46 × 46 | **34 × 34** | **−12 px (−26 %)** |
| `<svg>` caret di tombol akun | 13 × 13 | 13 × 13 | **12 × 12** | **−1 px** |

| Properti | 1920 | 1366 | 375 |
|---|---|---|---|
| `devicePixelRatio` | 1 | 1 | 1 |

Catatan: `devicePixelRatio` tetap 1 pada semua lebar karena pengukuran dilakukan dengan emulasi viewport (`setDeviceMetricsOverride`) di Chrome pengguna, bukan dengan zoom halaman. Karena DPR = 1, semua nilai CSS px di atas identik dengan physical px.

---

## 4. ATURAN CSS YANG AKTIF PADA TABEL PER LEBAR (CSSOM, `document.styleSheets`)

Metode: telusuri seluruh `CSSMediaRule` dari 4 stylesheet (`style.css?v=60`, `account-settings.css?v=1`, 2 × inline `<style>`), evaluasi kecocokan dengan `window.matchMedia(rule.conditionText)` pada lebar saat itu, lalu laporkan rule yang menyentuh `th`/`td`/`table`/`tr`/`.table-wrap` **dan** mengandung `font-size`.

### Himpunan aturan `font-size` tabel yang AKTIF — **identik di 1920, 1366, dan 375**

| # | Selector | Nilai relevan | Media | Aktif di 1920 / 1366 / 375 |
|---|---|---|---|---|
| 1 | `#table-title` | `font-size: 15px; font-weight: 700` | `(top-level)` | ya / ya / ya |
| 2 | `table` | `font-size: 12.5px` | `(top-level)` | ya / ya / ya |
| 3 | `thead th` | `font-size: 11.5px; font-weight: 700; position: sticky` | `(top-level)` | ya / ya / ya |
| 4 | `#view-wrap td` | `font-size: 12px` | `(top-level)` | ya / ya / ya |
| 5 | `#view-wrap tr.hdr-title td` | `font-size: 14px; font-weight: 700` | `(top-level)` | ya / ya / ya |
| 6 | `#view-wrap.rekap-tpl td.vh` | `font-size: 12px; font-weight: 500` | `(top-level)` | ya / ya / ya |
| 7 | `#view-wrap.rekap-tpl tr.hdr-title td` | `font-size: 13px; font-weight: 500` | `(top-level)` | ya / ya / ya |
| 8 | `#view-wrap.ro-tpl td.vh` | `font-size: 11.5px` | `(top-level)` | ya / ya / ya |
| 9 | `#view-wrap.belanja-tpl td.vh` | `font-size: 12px; font-weight: 500` | `(top-level)` | ya / ya / ya |
| 10 | `#view-wrap.lam-compact-view .doc-table th:first-child, #view-wrap.lam-compact-view .doc-table td:first-child` | `font-size: 11px; width/min/max 190px` | `(top-level)` | ya / ya / ya |
| 11 | `.doc-lam .doc-table` | `font-size: 12px` | `(top-level)` | ya / ya / ya |
| 12 | `#view-wrap .doc-table th, #view-wrap .doc-table td` | `font-size: 12px` | `(top-level)` | ya / ya / ya |

**Jumlah rule `font-size` tabel yang aktif: 12 di 1920, 12 di 1366, 12 di 375 — semuanya di luar media query (`mediaIsWidth: 0`).** Perbandingan himpunan 1920 vs 375: **tidak ada perbedaan sama sekali**.

### Aturan `font-size` tabel yang TIDAK aktif

| Selector | Nilai | Media | Cocok di 1920/1366/375 |
|---|---|---|---|
| `table` | `font-size: 8.5pt` (≈11.33 px) | `@media print` | tidak / tidak / tidak |

→ **Tidak ada satu pun `@media` (lebar) yang mengubah `font-size` `th`, `td`, `.table-wrap`, atau tabel.** Dietahui dari CSSOM: `mediaActiveWidthRules = 0` pada ketiga lebar. Karena itu ukuran teks tabel identik.

### Sumber perubahan yang BUKAN tabel (untuk kelengkapan)

* Label sidebar menjadi 0 px: `style.css` **baris 1702** — `#nav .nav-item { font-size: 0; gap: 0; }`, berada di dalam `@media (max-width: 900px) {` (**baris 1694**) dan diikuti **baris 1703** `#nav .nav-item .nav-ico { font-size: initial; }`. Ini yang membuat label teks hilang dan hanya ikon 19 px tersisa pada 375 px (375 ≤ 900), sementara pada 1366/1920 (di atas 900 px) label tampil 13.5 px.
* Judul modul 22 px → 18 px: terukur di DOM (BKU & LAM BA REKON). Selector sumbernya **tidak dapat diidentifikasi** dari `#page-title`/`#view-title` — kedua id tersebut **tidak muncul sama sekali** di `D:\tes\public\style.css` (grep 5485 baris = 0 hasil) dan tidak ada rule dengan selectorText mengandung `page-title`/`view-title` di CSSOM. Artinya judul ditata oleh selector generik / di-set dari `app.js`; ini dicatat sebagai **belum terlacak** (angka DOM-nya sendiri valid).

---

## 5. PEMERIKSAAN BERKAS `D:\tes\public\style.css` (langsung, bukan grep terpotong)

* Jumlah baris berkas: **5485**; ukuran 267.989 byte (dibaca penuh, `Get-Content`).
* Jumlah blok `@media` ditemukan: **89** (baris 198 … 5482), termasuk banyak `@media (max-width: 760px)`, `(max-width: 900px)`, `(max-width: 600px)`, `(min-width: 1101px)` dsb.
* Baris yang memuat `font-size` **dan** menyebut `th`/`td`/`table`/`.table-wrap` (pencarian baris penuh atas seluruh 5485 baris):

| Baris | Isi |
|---|---|
| 662 | `#table-title { font-size: 15px; font-weight: 700; color: #0f172a; }` |
| 680 | `table { border-collapse: collapse; font-size: 12.5px; }` |
| 1074 | `#view-wrap.rekap-tpl td.vh { font-weight: 500; font-size: 12px; … }` |
| 1075 | `#view-wrap.rekap-tpl tr.hdr-title td { font-weight: 500; font-size: 13px; }` |
| 1098 | `#view-wrap.belanja-tpl td.vh { font-weight: 500; font-size: 12px; … }` |
| 1107 | `#view-wrap.lam-compact-view .doc-table td:first-child { … font-size: 11px; }` |
| **2072** | **`table { width: 100% !important; font-size: 8.5pt; }` — satu-satunya `font-size` tabel di dalam blok `@media`, dan blok itu adalah `@media print` (dibuka di baris 2006)** |

**Kesimpulan berkas:** satu-satunya blok `@media` di `style.css` yang menetapkan `font-size` untuk tabel adalah `@media print` (baris 2006 → aturan di baris 2072). **Tidak ada** `@media` berbasis lebar (max-width/min-width) yang menetapkan `font-size` untuk `th`, `td`, `.table-wrap`, atau tabel. Ini konsisten dengan hasil pemindaian CSSOM di browser pada 1920, 1366, dan 375.

---

## 6. KETERBATASAN / YANG TIDAK TERUKUR

1. **Tombol toolbar BKU dan BHP: TIDAK TERUKUR secara visual** — semua tombol di `.toolbar-right` ber-`class="hidden"` (`display:none`, rect 0×0). Nilai 12.5 px/600 hanya `getComputedStyle` saat hidden.
2. **Judul modul BHP: TIDAK TERUKUR** — tidak ada heading modul yang cocok & terlihat di view BHP.
3. **BHP pada 1366 px: TIDAK TERUKUR** (tidak diukur; BHP hanya diukur pada 1920 dan 375).
4. **Ikon toolbar: 0 elemen** pada ketiga lebar/tab — bukan gagal ukur, memang tidak ada `<svg>`/`<img>` di toolbar yang terlihat.
5. **`img.logo-img` sidebar pada 375 px: TIDAK TERUKUR** (tidak terlihat).
6. Pengukuran 375 px dilakukan via emulasi viewport (`setDeviceMetricsOverride`) pada Chrome pengguna, **bukan** perangkat HP asli; `devicePixelRatio` tetap 1 (bukan 2/3 seperti HP asli), jadi ukuran *physical* pixel di HP asli akan 2–3× lebih kecil dari angka CSS px di atas.

---

## 7. JEJAK FILE

* `raw/BKU-1920.json`, `raw/BKU-1366.json`, `raw/BKU-375.json`
* `raw/LAMBA-1920.json`, `raw/LAMBA-1366.json`, `raw/LAMBA-375.json`
* `raw/BHP-1920.json`, `raw/BHP-375.json`
* `font-ikon-dom.json` (agregat mentah, tiap angka disertai peran, tab, lebar viewport, waktu, dan nama properti)
* Skrip pengukuran: `measure.js` (detail penuh), `measure-lite.js` (ringkas). Keduanya hanya membaca DOM; tidak menulis ke aplikasi.

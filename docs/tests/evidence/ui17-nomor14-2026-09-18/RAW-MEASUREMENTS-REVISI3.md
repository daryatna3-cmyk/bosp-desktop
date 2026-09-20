# RAW MEASUREMENTS — UI-17 / NOMOR 14 — REVISI 3

- **Tanggal pengujian:** 2026-09-18 (Asia/Jakarta)
- **Aplikasi / URL:** `http://localhost:3000` (server pemilik, TIDAK dijalankan / dimatikan / di-restart)
- **Tab uji:** `tab-vtab-58414008` — tab **BARU** milik agen. Dua tab pemilik (`tab-vtab-58413999`, `tab-vtab-58414005`) **tidak pernah dinavigasi / direload**.
- **Label peran di bilah atas:** **`ADMIN KECAMATAN / Purwadadi`** (tombol akun menampilkan inisial "AK")
- **Login:** hanya **KLIK tombol "Masuk"** pada halaman login; tidak ada kredensial yang dibaca / diketik.
- **Berkas lama tidak dihapus.** Semua berkas baru memakai akhiran `-r3`.

---

## 0. RINGKASAN TEMUAN (versi singkat)

| # | Temuan | Bukti |
|---|---|---|
| 1 | Kartu identitas sekolah (`#school-info`) **TIDAK PERNAH TAMPIL** — pada BKU maupun BHP, di 4 hard reload, di seluruh sampel. `rect` selalu `0 × 0`, `offsetParent = null`. | Tugas A |
| 2 | Penyebab terukur: aturan **inline stylesheet** `#panel-editor .school-info, #panel-editor .cards-row, #panel-editor .top-row { display: none !important; }` — **tanpa syarat peran**. Ditambah `#panel-editor.regional-editor-compact .top-row { display:none !important; }` dari `style.css?v=60`. | Tugas A |
| 3 | Isi kartu awalnya **keropos** (`-NPSN: -  - KABUPATEN / KOTA - SUMBER DANA -`), lalu terisi **BENAR** (`SD NEGERI BALEWINAYAN / NPSN: 20232585`) setelah boot selesai — tetapi tetap tidak terlihat. | Tugas A |
| 4 | Penanda memuat **ADA**: pada fase boot teks `"Menyiapkan ruang admin..."` ada di DOM (`#panel-view`, hidden). | Tugas A |
| 5 | Setelah **hard reload**, modul yang dipulihkan **tidak konsisten**: `PENGATURAN AKUN` (3 run) atau `BKU` (1 run). **BHP tidak pernah dipulihkan.** | Tugas A |
| 6 | Durasi boot **sangat bervariasi**: selesai ~10,8 s (BKU run 1) dan ~11,6 s (BHP run 1), tetapi **belum selesai bahkan pada ~33 s** (BKU run 2 & BHP run 2). | Tugas A |
| 7 | Elemen kanan baris judul (`#editor-regional-school-select`) **turun ke barisnya sendiri** pada lebar **901 px dan lebih kecil**; masih berdampingan pada **960 px**. | Tugas B |
| 8 | **Tidak ada** lebar uji yang membuat judul dua baris (`#page-title` tinggi maksimum 26 px; ambang > 40 px tidak pernah tercapai). | Tugas B |
| 9 | `D:\tes\template\current.xlsx` **TIDAK berubah** (mtime & ukuran identik sebelum/sesudah). | Tugas C |

---

## 1. METODE & BATAS PENGUKURAN (penting — jangan dikira-kira)

1. **Hard reload** dilakukan dengan `browser_navigate` ke `http://localhost:3000/` (navigasi dokumen penuh), dan sekali dengan `location.reload()`.
2. **Sampling kartu** dilakukan **setiap 250 ms** dengan skrip di dalam halaman; setiap sampel mencatat `performance.now()` absolut (= ms sejak dokumen baru mulai). Nilai `tAbs` di tabel adalah ms sejak **dokumen baru**, bukan sejak skrip mulai.
3. **Batas alat (diakui, bukan estimasi):**
   - Sampel pertama yang berhasil tercatat berada pada **tAbs ≈ 475–800 ms** (BKU run 1: 743 ms; BKU run 2: 544 ms; BHP run 2: 475 ms; BHP run 1: **9 735 ms** karena panggilan sebelumnya adalah screenshot). Interval **0–475 ms tidak terukur**.
   - **Screenshot tepat ±300 ms TIDAK DAPAT diambil.** Percobaan screenshot saat navigasi berjalan gagal dengan `CDP command failed: Page.captureScreenshot: CDP command timed out after 30050ms`. Karena itu `*-load-300ms.png` adalah **pengambilan tercepat yang berhasil setelah reload**, dan **dokumen saat itu masih berada di fase boot** (lihat bukti: label periode di bilah atas belum ter-render, hanya bertuliskan "Periode").
   - Pendekatan alternatif (iframe same-origin untuk timeline t=0) **gagal/dikontaminasi**: dokumen iframe tidak pernah ter-attach (`contentDocument.body = null`) dan tab induk justru reload sendiri. Tidak dipakai.
4. **Tidak diukur:** nilai `t` untuk interval 0–475 ms; offset persis screenshot; titik ambang wrap antara 901–960 px (belum dipersempit).

---

## 2. TUGAS A — KARTU IDENTITAS SAAT MEMUAT DATA

Selektor yang diukur: `#school-info` (elemen yang sama juga berkelas `.school-info`; hanya ada **1** elemen, dipakai bersama oleh BKU & BHP karena keduanya memakai `#panel-editor` yang sama).

Definisi:
- **TAMPIL** = `rect.width > 0 && rect.height > 0 && display ≠ none && visibility ≠ hidden && opacity > 0`
- **TIDAK** = selain itu (termasuk elemen ada di DOM tetapi `rect = 0×0`)
- **parentDisplay** = `getComputedStyle(#school-info.parentElement).display` + kelas parent (parent = `.top-row`)
- **loadingMark** = teks `"Menyiapkan ruang admin"` / `"Memuat"` / `"Loading"` / `"Mohon tunggu"` ada di `document.body.innerText`

### A.1 BKU — RUN 1 (hard reload, poll mulai tAbs = 743 ms, berakhir 12 902 ms)

| tAbs (ms) | #panel-editor | boot-ready | panel aktif | Kartu | parentDisplay | teks kartu (nama + NPSN) | loadingMark | periodLabel |
|---|---|---|---|---|---|---|---|---|
| 743 | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | false | `Semester I 2026` |
| 5 347 | `panel active` | `false` | `panel-editor` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | **true** | `Semester I 2026` |
| 10 765 | `panel active regional-editor-compact` | `true` | `panel-editor` | **TIDAK** | `none@top-row` | `SD NEGERI BALEWINAYA` / NPSN `20232585` (**benar**) | false | `Semester I 2026` |

teks mentah:
- t=743 & t=5 347 → `-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-`
- t=10 765 → `SD NEGERI BALEWINAYANPSN: 20232585 Kec. PurwadadiKab. Subang, Prov. Jawa Barat KABUPATEN / KOTASubang SUMBER DANA-`

**Kesimpulan run 1:** data selesai dimuat pada **≈ 10,8 s**. Kartu **TIDAK TAMPIL** di ketiga titik. Teks berubah placeholder → benar. Ada penanda memuat pada t=5 347 ms.

### A.2 BKU — RUN 2 (hard reload, poll mulai tAbs = 544 ms, dua poll: 544–12 647 ms dan 20 532–32 665 ms)

| tAbs (ms) | #panel-editor | boot-ready | panel aktif | Kartu | parentDisplay | teks kartu | loadingMark | periodLabel |
|---|---|---|---|---|---|---|---|---|
| 544 | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | false | **`Periode`** (belum ter-render) |
| 798 | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | false | `Semester I 2026` |
| 20 532 (poll ke-2) | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | false | `Semester I 2026` |

**Kesimpulan run 2:** `#panel-editor` **tidak pernah aktif** dan boot **tidak selesai sampai ≈ 32,7 s** (pola berbeda dari run 1). Kartu **TIDAK TAMPIL** dan tetap placeholder selama seluruh pengamatan.

### A.3 BHP — RUN 1 (hard reload, poll mulai tAbs = 9 735 ms, berakhir 21 872 ms)

| tAbs (ms) | #panel-editor | boot-ready | panel aktif | Kartu | parentDisplay | teks kartu | loadingMark |
|---|---|---|---|---|---|---|---|
| 9 735 | `panel active` | `false` | `panel-editor` | **TIDAK** | `none@top-row` | `-` / NPSN `-` (placeholder) | **true** |
| 11 558 | `panel active regional-editor-compact` | `true` | `panel-editor` | **TIDAK** | `none@top-row` | `SD NEGERI BALEWINAYA` / NPSN `20232585` (**benar**) | false |

**Kesimpulan run 1:** data selesai dimuat pada **≈ 11,6 s**; kartu **TIDAK TAMPIL**; ada penanda memuat pada t=9 735 ms. (Jendela t ≈ 0–9,7 s run ini tidak tersampel karena panggilan sebelumnya adalah screenshot — fase itu didokumentasikan oleh `bhp-load-300ms.png`.)

### A.4 BHP — RUN 2 (hard reload, poll mulai tAbs = 475 ms, berakhir 12 647 ms)

| tAbs (ms) | #page-title | #panel-editor | boot-ready | panel aktif | Kartu | teks kartu | loadingMark | periodLabel | baris tabel |
|---|---|---|---|---|---|---|---|---|---|
| 475 | `BUKU KAS UMUM (BKU)` | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `-` / NPSN `-` (placeholder) | false | **`Periode`** | 1 |
| 734 | `BUKU KAS UMUM (BKU)` | `panel` (non-aktif) | `false` | `panel-admin-account` | **TIDAK** | `-` / NPSN `-` (placeholder) | false | `Semester I 2026` | 1 |

**Kesimpulan run 2:** reload **tidak memulihkan modul BHP** (halaman mendarat di `PENGATURAN AKUN`, judul statis masih `BUKU KAS UMUM (BKU)`); boot tidak selesai dalam 12 s; kartu **TIDAK TAMPIL** dan tetap placeholder.

### A.5 KESIMPULAN TUGAS A

1. **Kapan kartu muncul:** **TIDAK PERNAH** pada semua sampel (BKU run 1 & 2, BHP run 1 & 2). `rect` kartu selalu `0×0` dan `offsetParent = null`.
2. **Kapan hilang / tetap:** **tetap TIDAK TAMPIL** sepanjang waktu — bukan "muncul lalu hilang".
3. **Sebab terukur (bukan dugaan):** elemen `#school-info`/`.school-info` berada di dalam `#panel-editor`, dan disembunyikan **permanen** oleh aturan CSS:
   - inline stylesheet (ditemukan di `document.styleSheets`, `href = "inline"`):
     `#panel-editor .school-info, #panel-editor .cards-row, #panel-editor .top-row { display: none !important; }` → **tanpa kualifikasi peran**, berlaku juga untuk BKU/BHP biasa.
   - `style.css?v=60`: `#panel-editor.regional-editor-compact .school-info, ... .cards-row, ... .top-row { display: none; }`
   - `style.css?v=60`: `#panel-editor.regional-editor-compact .top-row { display: none !important; }`
   - Parent chain terukur: `#school-info` → parent `.top-row` (kelas `top-row`) → parent `section#panel-editor` (kelas `panel active regional-editor-compact`). `getComputedStyle(.top-row).display = "none"`.
4. **Apakah isinya benar:** **isi BENAR tetapi tidak terlihat.** Sebelum data termuat teks **keropos/placeholder**: `-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-`. Setelah boot selesai menjadi `SD NEGERI BALEWINAYAN / NPSN: 20232585 / Kec. Purwadadi / Kab. Subang, Prov. Jawa Barat` — **cocok dengan akun yang login** (ADMIN KECAMATAN Purwadadi, sekolah aktif SD NEGERI BALEWINAYAN NPSN 20232585).
5. **Penanda "memuat":** **ADA** — pada fase `bootReady="false"` teks `"Menyiapkan ruang admin..."` ada di DOM (di dalam `#panel-view` yang tersembunyi) → `loadingMark = true`; hilang setelah boot selesai. Tidak ada skeleton/shimmer (`hasSkeleton = false` di semua sampel).
6. **Konsistensi pola (repeat):**
   - Kartu **konsisten TIDAK TAMPIL** di semua run → pola konsisten.
   - **Yang tidak konsisten:** (a) durasi boot — selesai ~10,8 s / ~11,6 s, tetapi 2 run lain belum selesai pada ~33 s; (b) modul yang dipulihkan setelah hard reload — `PENGATURAN AKUN` (3 run) vs `BKU` (1 run); **BHP tidak pernah dipulihkan** (kunci `localStorage` yang terbaca saat reload: `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1 = "bku"`, `...:kecamatan:1c2f098b-... = "bhp"`).

---

## 3. TUGAS B — PENGUKURAN BARIS JUDUL

Kondisi uji (sama untuk kedua modul):
- Tinggi viewport tetap **900 px**; hanya **lebar** yang diubah.
- Elemen setelah resize **stabil** (dibuktikan: nilai 1440 dan 1200 berbeda → resize benar-benar diterapkan, bukan hasil basi).
- **Elemen pengisi sisi kanan yang benar-benar tampil selalu `#editor-regional-school-select`** (kotak pencarian "Cari nama sekolah / NPSN..."). Kotak unggah PDF `#editor-import-slot` **tidak pernah** menjadi pengisi kanan yang tampil: `getBoundingClientRect().height = 0` di **semua** lebar.
- `getComputedStyle('.editor-head-row').display = "flex"` dan **`flexWrap = "wrap"`** di **semua** lebar (kedua modul).
- `horizontalOverflow = false` di semua lebar: `document.documentElement.scrollWidth == clientWidth`, dan `document.body.scrollWidth == clientWidth`.
- `intersect judul × elemen kanan` = **false** di semua lebar (tidak pernah beririsan).

### 3.1 TABEL — TAB BKU (judul: `BUKU KAS UMUM (BKU)`)

| lebar (px) | `#page-title` w × h | tinggi > 40 px? | `.editor-head-row` w × h | elemen kanan | lebar elemen kanan | jarak tepi kanan head-row − tepi kanan elemen | berdampingan? | `#editor-import-slot` offsetWidth | `#panel-editor` class | scrollW vs clientW |
|---|---|---|---|---|---|---|---|---|---|---|
| 1920 | 247,4 × **26** | tidak | 1584 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 1920 = 1920 |
| 1440 | 247,4 × **26** | tidak | 1104 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 1440 = 1440 |
| 1200 | 247,4 × **26** | tidak | 880 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 1200 = 1200 |
| 1100 | 247,4 × **26** | tidak | 780 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 1100 = 1100 |
| 1024 | 247,4 × **26** | tidak | 704 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 1024 = 1024 |
| 960 | 247,4 × **26** | tidak | 640 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel active regional-editor-compact` | 960 = 960 |
| **901** | 247,4 × **26** | tidak | 581 × **95** | `#editor-regional-school-select` | 300 | **281** | **TIDAK — turun** | 0 | `panel active regional-editor-compact` | 901 = 901 |
| 800 | 247,4 × **26** | tidak | 704 × **113** | `#editor-regional-school-select` | 280 | **424** | **TIDAK — turun** | **704** (height 0) | `panel active regional-editor-compact` | 800 = 800 |
| 600 | 202,4 × **21** | tidak | 576 × **108** | `#editor-regional-school-select` | 576 (penuh) | **0** | **TIDAK — turun** | **576** (height 0) | `panel active regional-editor-compact` | 600 = 600 |
| 375 | 202,4 × **21** | tidak | 351 × **108** | `#editor-regional-school-select` | 351 (penuh) | **0** | **TIDAK — turun** | **351** (height 0) | `panel active regional-editor-compact` | 375 = 375 |

Catatan BKU: pada 901 px elemen kanan berada di `x = 300, y = 149` (kiri, di bawah judul yang `bottom = 112`); pada 800 px di `x = 80, y = 165`; pada 600 & 375 px di `x = 12, y = 263` (lebar penuh, `rightElemBelowTitle = true`).

### 3.2 TABEL — TAB BHP (judul: `BARANG HABIS PAKAI (BHP)`)

| lebar (px) | `#page-title` w × h | tinggi > 40 px? | `.editor-head-row` w × h | elemen kanan | lebar elemen kanan | jarak tepi kanan head-row − tepi kanan elemen | berdampingan? | `#editor-import-slot` offsetWidth | `#panel-editor` class | scrollW vs clientW |
|---|---|---|---|---|---|---|---|---|---|---|
| 1920 | 287,1 × **26** | tidak | 1584 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 1920 = 1920 |
| 1440 | 287,1 × **26** | tidak | 1104 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 1440 = 1440 |
| 1200 | 287,1 × **26** | tidak | 880 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 1200 = 1200 |
| 1100 | 287,1 × **26** | tidak | 780 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 1100 = 1100 |
| 1024 | 287,1 × **26** | tidak | 704 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 1024 = 1024 |
| 960 | 287,1 × **26** | tidak | 640 × 45 | `#editor-regional-school-select` | 300 | **0** | **ya** | 0 | `panel regional-editor-compact active` | 960 = 960 |
| **901** | 287,1 × **26** | tidak | 581 × **95** | `#editor-regional-school-select` | 300 | **281** | **TIDAK — turun** | 0 | `panel regional-editor-compact active` | 901 = 901 |
| 800 | 287,1 × **26** | tidak | 704 × **113** | `#editor-regional-school-select` | 280 | **424** | **TIDAK — turun** | **704** (height 0) | `panel regional-editor-compact active` | 800 = 800 |
| 600 | 234,9 × **21** | tidak | 576 × **108** | `#editor-regional-school-select` | 576 (penuh) | **0** | **TIDAK — turun** | **576** (height 0) | `panel regional-editor-compact active` | 600 = 600 |
| 375 | 234,9 × **21** | tidak | 351 × **108** | `#editor-regional-school-select` | 351 (penuh) | **0** | **TIDAK — turun** | **351** (height 0) | `panel regional-editor-compact active` | 375 = 375 |

### 3.3 KESIMPULAN TUGAS B

1. **Lebar mana yang judulnya masih dua baris: TIDAK ADA.** `#page-title` maksimum **26 px** (dan justru turun ke **21 px** di 600 & 375 px). Ambang "tinggi > 40 px = judul dua baris / terhimpit" **tidak pernah tercapai** di lebar 1920, 1440, 1200, 1100, 1024, 960, 901, 800, 600, 375 px — untuk **kedua** modul.
2. **Kapan elemen kanan turun ke barisnya sendiri:** mulai **901 px** dan semua lebar lebih kecil (901 → head-row **45 → 95 px**; 800 → **113 px**; 600 & 375 → **108 px**). Pada **960 px** masih **berdampingan**.
   → **Ambang peralihan ada di antara 901 px dan 960 px** (belum dipersempit lagi; **tidak diukur** titik persisnya).
3. **Menempel tepi kanan atau turun:** saat berdampingan (1920–960 px) elemen kanan **menempel persis** tepi kanan `.editor-head-row` (jarak = **0 px**). Saat turun (≤ 901 px) ia **rata kiri**: jarak 281 px (901), 424 px (800), dan 0 px pada 600 & 375 px karena lebarnya sudah penuh.
4. **Masih berdampingan atau sudah turun:** berdampingan pada 1920, 1440, 1200, 1100, 1024, 960 px; **sudah turun** pada 901, 800, 600, 375 px — identik untuk BKU dan BHP.
5. `getComputedStyle('.editor-head-row').flexWrap` = **`wrap`** di semua lebar. Kelas `#panel-editor` = `panel active regional-editor-compact` (BKU) / `panel regional-editor-compact active` (BHP) — keduanya memuat penanda `regional-editor-compact`, yaitu penanda yang sama yang mematikan `.top-row`.
6. `scrollWidth` **sama dengan** `clientWidth` di semua lebar → **tidak ada overflow horizontal**.
7. `rect` judul **tidak pernah beririsan** dengan `rect` elemen kanan.
8. `#editor-import-slot`: `offsetWidth = 0` pada 1920–901 px; `704` (800 px), `576` (600 px), `351` (375 px) — tetapi tingginya **selalu 0**, jadi kotak unggah PDF tidak pernah terlihat.

---

## 4. TUGAS C — STATUS BERKAS TEMPLATE

`D:\tes\template\current.xlsx` — **TIDAK BERUBAH.**

| | Ukuran (bytes) | LastWriteTime |
|---|---|---|
| **SEBELUM** pengujian | 8 838 575 | **08/09/2026 23.48.13** |
| **SESUDAH** pengujian | 8 838 575 | **08/09/2026 23.48.13** |

Tidak ada berkas yang diubah / dipulihkan / dihapus selama pengujian ini.

---

## 5. JSON MENTAH

### 5.1 Tugas A — timeline (mentah, apa adanya)

```json
{
  "role_label": "ADMIN KECAMATAN / Purwadadi",
  "card_selector": "#school-info (== .school-info, 1 elemen, dipakai bersama BKU & BHP di dalam #panel-editor)",
  "card_parent_chain": "#school-info > .top-row > section#panel-editor",
  "css_pemaksa_sembunyi": [
    "inline stylesheet: #panel-editor .school-info, #panel-editor .cards-row, #panel-editor .top-row { display: none !important; }",
    "style.css?v=60: #panel-editor.regional-editor-compact .school-info, #panel-editor.regional-editor-compact .cards-row, #panel-editor.regional-editor-compact .top-row { display: none; }",
    "style.css?v=60: #panel-editor.regional-editor-compact .top-row { display: none !important; }"
  ],
  "bku_run1": {
    "metode": "hard reload (browser_navigate) + poll 250 ms",
    "pollStartOffset": 743, "pollEndOffset": 12902, "readyState": "complete",
    "timeline": [
      { "tAbs": 743,   "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "periodLabel": "Semester I 2026", "hasSkeleton": false },
      { "tAbs": 5347,  "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel active", "bootReady": "false", "activePanel": "panel-editor", "loadingMark": true,  "periodLabel": "Semester I 2026", "hasSkeleton": false },
      { "tAbs": 10765, "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "SD NEGERI BALEWINAYA", "npsn": "20232585", "textRaw": "SD NEGERI BALEWINAYANPSN: 20232585 Kec. PurwadadiKab. Subang, Prov. Jawa Barat KABUPATEN / KOTASubang SUMBER DANA-", "editorClass": "panel active regional-editor-compact", "bootReady": "true", "activePanel": "panel-editor", "loadingMark": false, "periodLabel": "Semester I 2026", "hasSkeleton": false }
    ]
  },
  "bku_run2": {
    "metode": "hard reload (browser_navigate) + poll 250 ms, DUA poll",
    "poll1": { "pollStartOffset": 544, "pollEndOffset": 12647, "uniqueStates": 2 },
    "poll2": { "pollStartOffset": 20532, "pollEndOffset": 32665, "uniqueStates": 1 },
    "timeline": [
      { "tAbs": 544,  "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "periodLabel": "Periode", "hasSkeleton": false },
      { "tAbs": 798,  "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "periodLabel": "Semester I 2026", "hasSkeleton": false },
      { "tAbs": 20532,"tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "periodLabel": "Semester I 2026", "hasSkeleton": false }
    ]
  },
  "bhp_run1": {
    "metode": "hard reload (browser_navigate) + poll 250 ms (screenshot diambil lebih dulu sehingga poll baru mulai 9,7 s)",
    "pollStartOffset": 9735, "pollEndOffset": 21872, "readyState": "complete",
    "timeline": [
      { "tAbs": 9735,  "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "editorClass": "panel active", "bootReady": "false", "activePanel": "panel-editor", "loadingMark": true,  "periodLabel": "Semester I 2026", "hasSkeleton": false },
      { "tAbs": 11558, "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "SD NEGERI BALEWINAYA", "npsn": "20232585", "textRaw": "SD NEGERI BALEWINAYANPSN: 20232585 Kec. PurwadadiKab. Subang, Prov. Jawa Barat KABUPATEN / KOTASubang SUMBER DANA-", "editorClass": "panel active regional-editor-compact", "bootReady": "true", "activePanel": "panel-editor", "loadingMark": false, "periodLabel": "Semester I 2026", "hasSkeleton": false }
    ]
  },
  "bhp_run2": {
    "metode": "hard reload (browser_navigate) + poll 250 ms",
    "pollStartOffset": 475, "pollEndOffset": 12647, "readyState": "complete",
    "timeline": [
      { "tAbs": 475, "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "title": "BUKU KAS UMUM (BKU)", "subtitle": "Periode Januari s/d Juni 2026", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "rows": 1, "tableMeta": "", "periodLabel": "Periode", "hasSkeleton": false },
      { "tAbs": 734, "tampil": "TIDAK", "parentDisplay": "none@top-row", "nama": "-", "npsn": null, "textRaw": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "title": "BUKU KAS UMUM (BKU)", "subtitle": "Periode Januari s/d Juni 2026", "editorClass": "panel", "bootReady": "false", "activePanel": "panel-admin-account", "loadingMark": false, "rows": 1, "tableMeta": "", "periodLabel": "Semester I 2026", "hasSkeleton": false }
    ]
  },
  "observasi_terpisah_1": {
    "catatan": "hard reload lain (location.reload): pada tAbs=497 terukur tampil=TIDAK, teks placeholder, title='BUKU KAS UMUM (BKU)'; pada tAbs=18665 & 30479 masih panel-admin-account / bootReady=false, viewText='Viewer SD NEGERI BALEWINAYA Menyiapkan ruang admin... Menampilkan 0 dari 0 sekolah'; pada tAbs=47857 masih sama (boot tidak selesai)."
  },
  "observasi_terpisah_2": {
    "catatan": "Kartu terukur saat modul AKTIF & data termuat: cardRect = {w:0,h:0}, tampil=TIDAK, cardText='SD NEGERI BALEWINAYANPSN: 20232585 Kec. PurwadadiKab. Subang, Prov. Jawa Barat KABUPATEN / KOTASubang SUMBER DANA-', topRowDisplay='none', editorClass='panel active regional-editor-compact', bootReady='true', baris tabel BKU=309, baris tabel BHP=89."
  }
}
```

### 5.2 Tugas B — nilai mentah ringkas per lebar

`title` = `#page-title` (`w`,`h`), `headRow` = `.editor-head-row` (`w`,`h`), `right` = elemen kanan yang tampil (`w`,`x`,`y`), `gap` = `headRow.right − right.right`, `slotOW` = `#editor-import-slot.offsetWidth`, `sameRow` = judul & elemen kanan segaris, `ix` = beririsan.

```json
{
  "flexWrap": "wrap (semua lebar, kedua modul)",
  "rightElementVisible": "#editor-regional-school-select (semua lebar, kedua modul)",
  "importSlotHeight": 0,
  "BKU": {
    "panelEditorClass": "panel active regional-editor-compact",
    "1920": { "title": {"w":247.4,"h":26}, "headRow": {"w":1584,"h":45}, "right": {"w":300,"x":1592,"y":98.5},  "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1920, "clientW":1920 },
    "1440": { "title": {"w":247.4,"h":26}, "headRow": {"w":1104,"h":45}, "right": {"w":300,"x":1112,"y":98.5},  "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1440, "clientW":1440 },
    "1200": { "title": {"w":247.4,"h":26}, "headRow": {"w":880,"h":45},  "right": {"w":300,"x":880,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1200, "clientW":1200 },
    "1100": { "title": {"w":247.4,"h":26}, "headRow": {"w":780,"h":45},  "right": {"w":300,"x":780,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1100, "clientW":1100 },
    "1024": { "title": {"w":247.4,"h":26}, "headRow": {"w":704,"h":45},  "right": {"w":300,"x":704,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1024, "clientW":1024 },
    "960":  { "title": {"w":247.4,"h":26}, "headRow": {"w":640,"h":45},  "right": {"w":300,"x":640,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":960,  "clientW":960  },
    "901":  { "title": {"w":247.4,"h":26}, "headRow": {"w":581,"h":95},  "right": {"w":300,"x":300,"y":149},    "gap":281, "slotOW":0,   "sameRow":false, "ix":false, "scrollW":901,  "clientW":901  },
    "800":  { "title": {"w":247.4,"h":26}, "headRow": {"w":704,"h":113}, "right": {"w":280,"x":80,"y":165},     "gap":424, "slotOW":704, "sameRow":false, "ix":false, "scrollW":800,  "clientW":800  },
    "600":  { "title": {"w":202.4,"h":21}, "headRow": {"w":576,"h":108}, "right": {"w":576,"x":12,"y":263},    "gap":0,   "slotOW":576, "sameRow":false, "ix":false, "scrollW":600,  "clientW":600  },
    "375":  { "title": {"w":202.4,"h":21}, "headRow": {"w":351,"h":108}, "right": {"w":351,"x":12,"y":263},    "gap":0,   "slotOW":351, "sameRow":false, "ix":false, "scrollW":375,  "clientW":375  }
  },
  "BHP": {
    "panelEditorClass": "panel regional-editor-compact active",
    "1920": { "title": {"w":287.1,"h":26}, "headRow": {"w":1584,"h":45}, "right": {"w":300,"x":1592,"y":98.5},  "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1920, "clientW":1920 },
    "1440": { "title": {"w":287.1,"h":26}, "headRow": {"w":1104,"h":45}, "right": {"w":300,"x":1112,"y":98.5},  "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1440, "clientW":1440 },
    "1200": { "title": {"w":287.1,"h":26}, "headRow": {"w":880,"h":45},  "right": {"w":300,"x":880,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1200, "clientW":1200 },
    "1100": { "title": {"w":287.1,"h":26}, "headRow": {"w":780,"h":45},  "right": {"w":300,"x":780,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1100, "clientW":1100 },
    "1024": { "title": {"w":287.1,"h":26}, "headRow": {"w":704,"h":45},  "right": {"w":300,"x":704,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":1024, "clientW":1024 },
    "960":  { "title": {"w":287.1,"h":26}, "headRow": {"w":640,"h":45},  "right": {"w":300,"x":640,"y":92.5},   "gap":0,   "slotOW":0,   "sameRow":true,  "ix":false, "scrollW":960,  "clientW":960  },
    "901":  { "title": {"w":287.1,"h":26}, "headRow": {"w":581,"h":95},  "right": {"w":300,"x":300,"y":149},    "gap":281, "slotOW":0,   "sameRow":false, "ix":false, "scrollW":901,  "clientW":901  },
    "800":  { "title": {"w":287.1,"h":26}, "headRow": {"w":704,"h":113}, "right": {"w":280,"x":80,"y":165},     "gap":424, "slotOW":704, "sameRow":false, "ix":false, "scrollW":800,  "clientW":800  },
    "600":  { "title": {"w":234.9,"h":21}, "headRow": {"w":576,"h":108}, "right": {"w":576,"x":12,"y":263},    "gap":0,   "slotOW":576, "sameRow":false, "ix":false, "scrollW":600,  "clientW":600  },
    "375":  { "title": {"w":234.9,"h":21}, "headRow": {"w":351,"h":108}, "right": {"w":351,"x":12,"y":263},    "gap":0,   "slotOW":351, "sameRow":false, "ix":false, "scrollW":375,  "clientW":375  }
  },
  "tidak_diukur": [
    "titik ambang wrap yang persis (antara 901 px dan 960 px)",
    "tinggi viewport selain 900 px",
    "interval 0-475 ms pada timeline Tugas A",
    "offset waktu persis saat screenshot 300 ms diambil (CDP gagal saat navigasi)"
  ]
}
```

---

## 6. BERKAS YANG DISIMPAN

Semua di `D:\tes\docs\tests\evidence\ui17-nomor14-2026-09-18\` (berkas lama TIDAK dihapus).

**Laporan**
- `RAW-MEASUREMENTS-REVISI3.md` (berkas ini)

**Screenshot saat memuat & setelah selesai memuat (Tugas A)**
- `bku-load-300ms.png` (231 957 B) — diambil segera setelah hard reload; fase boot belum selesai (label periode belum ter-render)
- `bku-load-selesai.png` (269 002 B) — modul BKU aktif, data 309 baris
- `bhp-load-300ms.png` (231 957 B) — idem, hard reload untuk BHP
- `bhp-load-selesai.png` (269 002 B) — setelah boot; **halaman memulihkan BKU (bukan BHP)** — lihat catatan Tugas A

**Screenshot per lebar (Tugas B)** — `bku-<lebar>-r3.png` (20 berkas):
`bku-1920-r3.png` (268 812 B), `bku-1440-r3.png` (238 533), `bku-1200-r3.png` (233 289), `bku-1100-r3.png` (230 590), `bku-1024-r3.png` (219 876), `bku-960-r3.png` (206 459), `bku-901-r3.png` (184 080), `bku-800-r3.png` (177 958), `bku-600-r3.png` (112 396), `bku-375-r3.png` (100 364)

**Screenshot per lebar (Tugas B)** — `bhp-<lebar>-r3.png` (20 berkas):
`bhp-1920-r3.png` (349 011 B), `bhp-1440-r3.png` (311 755), `bhp-1200-r3.png` (259 144), `bhp-1100-r3.png` (249 749), `bhp-1024-r3.png` (240 433), `bhp-960-r3.png` (236 563), `bhp-901-r3.png` (220 089), `bhp-800-r3.png` (200 873), `bhp-600-r3.png` (142 539), `bhp-375-r3.png` (110 713)

**Skrip bantu (di luar folder bukti, tidak dipresentasikan sebagai bukti)**
- `D:\tes\tmp\ui17-poll.js`, `D:\tes\tmp\ui17-measure.js`, `D:\tes\tmp\ui17-probe-load.js` (yang terakhir gagal dipakai)

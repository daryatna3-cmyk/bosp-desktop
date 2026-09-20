# RAW MEASUREMENTS — UI17 nomor 14 — REVISI 5 (perbaikan "fase memuat", B.1 nomor 1)

- Tanggal/jam pengukuran: **2026-09-18, 20:25–20:28 WIB** (UTC 13:25–13:28)
- Subjek: `http://localhost:3000/` — "KERTAS KERJA BOSP 2026"
- Tab yang dipakai: **tab Chrome yang sudah terbuka** `tab-vtab-58414008` (`isRetained:true`). **Tidak ada tab/jendela baru dibuka, tidak ada tab ditutup.** Server tidak dijalankan/dimatikan/di-restart. Tidak ada kredensial yang diketik.
- Ruang lingkup perubahan yang diuji: (a) `<body class="role-pending">` selama peran belum terbaca, (b) app.js melepas → `role-admin`/`role-school`, (c) teks memuat disetujui `"Memuat data sekolah terpilih..."`, (d) tinggi card unggah PDF akun sekolah dikunci 72 px.

---

## 1. Keadaan SEBELUM reload (langkah 1)

| Item | Nilai terukur |
|---|---|
| `location.href` | `http://localhost:3000/` |
| `document.body.className` | `""` (**kosong**, atribut `class=""`) |
| `document.body.dataset` | `{ module: "bhp", theme: "light" }` |
| `#brand-title` | Kertas Kerja 2026 Semester I |
| `#brand-school` | SD NEGERI BALEWINAYA |
| Label peran tekstual di bilah atas | **tidak ada** label teks "Admin/Sekolah/Peran" (menu akun hanya memuat "Pengaturan Akun", "Profil Sekolah") → peran diidentifikasi dari kelas body + identitas akun |
| `#school-info` | tampil (`display:grid`, 1176×170, `offsetParent` ≠ null) |
| `.cards-row` | tampil (`display:grid`, 390×86) |
| `#import-box` | tampil (`display:flex`, **390×72**) |
| `.top-row` | tampil (`display:flex`, 1584×170) |
| `#app-shell` | tampil (`display:flex`, 1920×889) |
| `#login-screen` | tersembunyi (`display:none`, 0×0) |
| Teks `"Memuat data sekolah terpilih..."` | tidak ada |
| Teks `"Menyiapkan ruang admin"` | tidak ada |

Catatan: HTML yang disajikan server (di-fetch ulang saat pengukuran) memang memuat `<body class="role-pending">`, `<div id="app-shell" class="app-shell hidden">`, `<div id="login-screen" class="login-screen">`, `style.css?v=60`, `periode-resolver.js?v=1`, `app.js?v=68`. Dokumen yang sedang hidup di tab pra-reload punya `body.className = ""` (bukan `role-pending`/`role-school`) — yaitu dokumen lama; **versi app.js yang dimuat dokumen lama itu tidak dapat dipastikan** (tidak diukur). Inilah alasan reload dilakukan.

### Aturan CSS yang menyembunyikan (dari `style.css?v=60`, 923 rule, komentar dilepas)

```css
.role-pending #panel-editor .top-row, .role-pending #panel-editor #import-box { display: none !important; }
```

Struktur DOM terukur (jalur sebenarnya):

- `body > div#app-shell > div.main-col > main.content > section#panel-editor.active > div.top-row`
- `… > div.top-row > div#school-info.school-info`
- `… > div.top-row > div.summary-col > div.cards-row`
- `… > div.top-row > div.summary-col > div#school-import-slot > div#import-box`

→ Ketiga elemen sasaran (**#school-info, .cards-row, #import-box**) semuanya **turunan `.top-row`**, jadi satu rule `.role-pending … .top-row { display:none !important }` menahannya sekaligus. Untuk `#school-info` dan `.cards-row`, `display` miliknya sendiri tetap `grid` (hanya induknya `display:none`) sehingga bukti tersembunyinya adalah `offsetParent === null` (bukan `display:none` pada elemen itu).

Kutipan app.js?v=68:

- baris 1133–1136: `// B.1 nomor 1 … document.body.classList.replace('role-pending', admin ? 'role-admin' : 'role-school');`
- baris 123/125: teks `"Memuat data sekolah terpilih..."` disuntikkan sebagai `#bosp-admin-boot-state` (dipakai pada alur boot admin "data sekolah terpilih"), bukan pada `role-pending` awal.
- `"Menyiapkan ruang admin"` **hanya** muncul sebagai komentar (baris 112) — tidak ada lagi sebagai teks UI aktif.

---

## 2. Metode & keterbatasan (WAJIB dibaca sebelum menafsirkan angka)

1. **Iframe tidak bisa dipakai.** Respons `http://localhost:3000/` mengirim `x-frame-options: DENY` (terukur). Percobaan iframe same-origin → 0 sampel (frame tidak pernah navigasi). Karena itu teknik "iframe + sampler di halaman induk" dibatalkan.
2. **Tab awalnya background.** Pengukuran pertama: `document.visibilityState = "hidden"`, uji timer 5 ms → 30 tick tidak selesai dalam 30 s (throttling). Setelah `focus` tab → `visible`, timer 5 ms normal (tick 2–10 berjarak ≈5 ms). Karena itu **sampler berbasis `setInterval` tidak dapat diandalkan**; instrumen utama yang dipakai adalah **MutationObserver (microtask, tidak di-throttle) + event `load` resource + `DOMContentLoaded`/`load`**.
3. **Karena (1) dan (2), timeline resolusi tinggi diambil dengan "re-parse terinstrumentasi"**: HTML yang **persis** dari server (fetch `cache:'reload'`) disuntik perekam sebagai elemen pertama `<head>`, lalu dimuat ulang di tab yang sama dengan `document.open('text/html','replace'); document.write(...); document.close()`. Dokumen baru: HTML/CSS/app.js/localStorage/origin sama, URL tetap `http://localhost:3000/`. Waktu `t` diambil dari `performance.now()` dokumen itu (time origin dipertahankan global window yang sama).
4. **Reload asli tab tetap dilakukan** (langkah 2 diminta), tetapi **sampling dari luar terlalu lambat**: observasi pertama setelah reload jatuh pada `t = 5876,3 ms` (readyState `complete`) — boot sudah selesai jauh sebelumnya. Jadi reload asli dipakai untuk (a) keadaan akhir, (b) screenshot akhir, (c) memastikan kelas peran terpasang pada boot nyata; **bukan** untuk timeline.
5. **Yang diukur adalah state tata letak/DOM, bukan piksel**: `offsetParent === null` (tersembunyi) dan `getComputedStyle(...).display`. **Kapan piksel benar-benar dilukis TIDAK diukur** (lihat catatan sub-jendela pra-CSS di §4/§8).
6. Run terinstrumentasi dilakukan dua kali karena visibilitas tab berubah:
   - **R5** — tab dalam keadaan **background** (CSS datang lambat, fase memuat panjang ±146–330 ms).
   - **R6** — tab dalam keadaan **visible** (boot ±53,5 ms; kondisi "normal" pengguna).
7. Slot dinaikkan dari 3 elemen sasaran menjadi 6 pengukuran (+`.top-row`, `#app-shell`, `#login-screen`) untuk menafsirkan fase; tabel tetap menampilkan tiga elemen sasaran seperti diminta.

---

## 3. Kronologi R5 — re-parse terinstrumentasi, **tab background**

Trigger 2026-09-18T13:25:44.280Z (20:25:44 WIB). Sampel: 15 (init 1, mutasi 7, dcl 1, load 1, tick 5 — sampler 4 ms ter-throttle), mutasi tercatat 600 (kena cap; didominasi `childList` render tabel).

| t (ms) | tag | readyState | `body.className` | `#school-info` | `.cards-row` | `#import-box` | `.top-row` | `#app-shell` | `#login-screen` |
|---|---|---|---|---|---|---|---|---|---|
| 0,4 | init | loading | `(nobody)` | absen | absen | absen | absen | absen | absen |
| **63,6** | mut | loading | `role-pending` | **VIS/block 1889×144** | **VIS/block 1889×108** | **VIS/block 1889×75** | VIS/block 1889×252 | VIS/block 1889×4810 | VIS/block 1889×3366 |
| **146,6** | mut | loading | `role-pending` | **HID**/grid 0×0 | **HID**/grid 0×0 | **HID**/none 0×0 | HID/none 0×0 | HID/none 0×0 | VIS/flex 1920×889 |
| 218,4 | dcl | interactive | `role-pending` | HID/grid 0×0 | HID/grid 0×0 | HID/none 0×0 | HID/none 0×0 | HID/none 0×0 | VIS/flex 1920×889 |
| 220,2 | mut | interactive | `role-pending` | HID/grid 0×0 | HID/grid 0×0 | HID/none 0×0 | HID/none 0×0 | HID/none 0×0 | VIS/flex 1920×889 |
| **330,1** | mut | interactive | **`role-school`** | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×889 | HID/none 0×0 |
| 510,9 | load | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×889 | HID/none 0×0 |
| 974,4 / 1977,6 / 2981,8 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×889 | HID/none 0×0 |

Penting (R5): pada **t=63,6 ms** `role-pending` sudah ada tetapi **`style.css` belum terpasang** → semua elemen masih `display:block` bawaan UA (unstyled) dan `offsetParent !== null`, termasuk `#app-shell` yang kelas `.hidden`-nya belum berlaku. CSS terpasang di antara 63,6 ms dan 146,6 ms (dokumen ini **tidak** mencatat event `load` style.css — tidak ada instrumen resource di run R5 → batas atas/bawah saja). Dari 146,6 ms sampai sebelum 330,1 ms (fase memuat bergaya) ketiganya **HID**.

Agregat R5: `firstPresent` ketiga elemen 63,6 ms; `visibleSampleCount` = 10 dari 15 sampel untuk ketiga elemen; `newTextEver = false`, `oldTextEver = false`; `#bosp-admin-boot-state` tidak pernah ada; akhir (t=2981,8): `role-school`, ketiganya VIS, `#import-box` 1584×72.

---

## 4. Kronologi R6 — re-parse terinstrumentasi, **tab visible** (kondisi normal)

Trigger 2026-09-18T13:27:19.180Z (20:27:19 WIB). Sampel: **600** (sampler 4 ms berjalan normal ≈4,3 ms/sampel); mutasi tercatat 300 (kena cap, hanya atribut `class`/`style`/`hidden` + insert LINK/SCRIPT). Mark resource: `LINK:style.css?v=60` insert 9,4 ms → load **21,3 ms**; `SCRIPT:periode-resolver.js?v=1` insert 13,6 ms; `SCRIPT:app.js?v=68` insert 13,7 ms → load **28,0 ms**.

| t (ms) | tag | readyState | `body.className` | `#school-info` | `.cards-row` | `#import-box` | `.top-row` | `#app-shell` | `#login-screen` |
|---|---|---|---|---|---|---|---|---|---|
| 0,2 | init | loading | `(nobody)` | absen | absen | absen | absen | absen | absen |
| **13,8** | mut | loading | **`role-pending`** | **HID**/grid 0×0 | **HID**/grid 0×0 | **HID**/none 0×0 | **HID**/none 0×0 | HID/none 0×0 | VIS/flex 1920×945 |
| 21,3 | resload LINK style.css | loading | `role-pending` | — (state sama) | — | — | — | — | — |
| 28,0 | resload SCRIPT app.js | loading | `role-pending` | — (state sama) | — | — | — | — | — |
| **53,5** | mut (atribut `class`) | loading→ | **`role-pending` → `role-school`** (mutasi: `old:"role-pending"`) | — | — | — | — | — | — |
| **53,6** | mut | complete* | **`role-school`** | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 57,9 / 61,0 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 117,8 / 121,3 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 248,9 / 253,8 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 497,9 / 502,4 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 997,6 / 1001,4 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |
| 1999,1 / 2001,0 | tick | complete | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | **VIS/flex 390×72** | VIS/flex 1584×170 | VIS/flex 1920×945 | HID/none 0×0 |

\* `readyState` berubah `loading` → `complete` pada saat yang sama (boot R6 sangat cepat, ±53,5 ms, karena CSS/JS sudah di cache). `#import-box` sempat 1584×72 (lebar mengikuti `.top-row`) dan menyusut menjadi **390×72** setelah konten modul BKU termuat (±1,3–2 s); **tingginya tetap 72 px** di semua sampel setelah flip.

Agregat R6: fase memuat (`role-pending` + CSS terpasang) = **13,8 ms → 53,5 ms**; jumlah sampel pada fase itu **11**, dari jumlah itu **0** sampel memperlihatkan ketiga elemen tampil. `firstNT = null`, `firstOT = null`, `firstBootStateEl = null` (teks memuat tidak pernah ada, lihat §6). `visibleSampleCount` ketiga elemen = 588 (semuanya setelah t=53,6 ms). **Sub-jendela pra-CSS tidak teramati pada R6** (CSS sudah terpasang pada sampel pertama yang punya body, t=13,8 ms).

---

## 5. Tabel milestone yang diminta (±60 / ±120 / ±250 / ±500 / ±1000 / ±2000 ms)

Nilai = sampel terdekat sebelum (`≤ ms`) dan sesudah (`> ms`); HID = `offsetParent === null`, VIS = kebalikannya; format `status/display lebar×tinggi`.

### R6 — tab visible (kondisi normal; fase memuat berakhir 53,5 ms)

| Milestone | t sampel | body class | `#school-info` | `.cards-row` | `#import-box` |
|---|---|---|---|---|---|
| ±60 ms | 57,9 / 61,0 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 |
| ±120 ms | 117,8 / 121,3 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 |
| ±250 ms | 248,9 / 253,8 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 |
| ±500 ms | 497,9 / 502,4 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 |
| ±1000 ms | 997,6 / 1001,4 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 |
| ±2000 ms | 1999,1 / 2001,0 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | **VIS/flex 390×72** |

→ Pada R6 fase memuat sudah **selesai di 53,5 ms**; pada ±60 ms dan seterusnya kita sudah berada di keadaan akhir (bukan fase memuat). Fase memuatnya sendiri (13,8–53,5 ms) seluruhnya HID (§4).

### R5 — tab background (fase memuat panjang; hanya di sini jendela pra-CSS teramati)

| Milestone | t sampel | body class | `#school-info` | `.cards-row` | `#import-box` | Catatan |
|---|---|---|---|---|---|---|
| ±60 ms | 0,4 / 63,6 | `(nobody)` / `role-pending` | absen → **VIS/block 1889×144** | absen → **VIS/block 1889×108** | absen → **VIS/block 1889×75** | sampel 63,6 ms = **pra-CSS (unstyled, render-blocked)** |
| ±120 ms | 63,6 / 146,6 | `role-pending` | VIS/block → **HID/grid 0×0** | VIS/block → **HID/grid 0×0** | VIS/block → **HID/none 0×0** | CSS terpasang di antara kedua sampel ini |
| ±250 ms | 220,2 / 330,1 | `role-pending` → `role-school` | HID/grid 0×0 → VIS/grid 1176×170 | HID/grid 0×0 → VIS/grid 390×86 | HID/none 0×0 → VIS/flex 1584×72 | flip kelas antara 218,4 dan 330,1 ms |
| ±500 ms | 330,1 / 510,9 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | — |
| ±1000 ms | 974,4 / 1977,6 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | — |
| ±2000 ms | 1977,6 / 2981,8 | `role-school` | VIS/grid 1176×170 | VIS/grid 390×86 | VIS/flex 1584×72 | — |

---

## 6. Teks memuat (langkah 3)

| Pertanyaan | R5 (background) | R6 (visible) | Render beku | Kesimpulan |
|---|---|---|---|---|
| Teks `"Memuat data sekolah terpilih..."` ada di DOM pada fase memuat? | **Tidak** (`newTextEver=false`, semua 15 sampel) | **Tidak** (`firstNT=null`, semua 600 sampel) | **Tidak** | **Tidak pernah muncul** pada boot akun sekolah ini |
| `#bosp-admin-boot-state` (wadah teks itu) ada? | Tidak | Tidak (`firstBootStateEl=null`) | Tidak | — |
| Teks lama `"Menyiapkan ruang admin"` masih ada? | **Tidak** (`oldTextEver=false`) | **Tidak** (`firstOT=null`) | **Tidak** | **Sudah hilang** |

Penjelasan terukur + rujukan kode: teks disetujui itu hanya ditulis oleh `app.js?v=68` baris 123/125 ke `#bosp-admin-boot-state`, yaitu pada alur **boot admin saat memuat data sekolah terpilih**; pada boot `role-pending` akun sekolah (tab ini = akun sekolah) blok itu tidak dijalankan, sehingga memang tidak ada di DOM. String lama `"Menyiapkan ruang admin"` hanya tersisa sebagai **komentar** di baris 112 — tidak ada teks UI aktif. Karena itu "apakah teks baru ada pada fase itu" = **TIDAK (terukur)** — bukan berarti perbaikan gagal; teks itu milik fase lain (alur admin). Menguji tampilnya teks baru di alur admin **tidak diukur** di sesi ini.

---

## 7. Keadaan akhir setelah reload asli (langkah 2 & 5)

Reload asli dijadwalkan 2026-09-18T13:26:36.277Z; observasi pertama t=**5876,3 ms** (`readyState=complete`) — boot sudah selesai. Setelah semua eksperimen, tab di-reload ulang (13:28:15.247Z) dan diverifikasi t=**9670,7 ms**.

| Item | t=5876,3 ms | t=9670,7 ms (akhir sesi) |
|---|---|---|
| `document.body.className` | **`role-school`** | **`role-school`** |
| `document.body.dataset` | `{module:"bku", theme:"light"}` | `{module:"bku", theme:"light"}` |
| `#school-info` | **tampil** (`grid`, 1176×170, `offsetParent` ≠ null) | **tampil** (`grid`, 1176×170) |
| `.cards-row` | **tampil** (`grid`, 390×86) | **tampil** (`grid`, 390×86) |
| `#import-box` | **tampil** (`flex`, **390×72**) | **tampil** (`flex`, **390×72**) |
| `.top-row` | tampil (`flex`, 1584×170) | tampil (`flex`, 1584×170) |
| `#app-shell` | tampil (`flex`, 1920×945) | tampil (`flex`, 1920×945) |
| `#login-screen` | tersembunyi (`none`, 0×0) | tersembunyi (`none`, 0×0) |
| Teks memuat baru / lama | tidak ada / tidak ada | tidak ada / tidak ada |

**Tinggi `#import-box` akhir = 72 px** (rect `390 × 72` pada layar 1920×945). **Tepat 72 px → YA** (perbaikan (d) terverifikasi; juga 72 px di seluruh sampel pasca-flip, baik saat lebarnya 1584 maupun 390 — tinggi tidak ikut berubah).

---

## 8. Kesimpulan tegas

**Pertanyaan: apakah ketiga elemen (#school-info, .cards-row, #import-box) benar-benar TIDAK PERNAH tampil selama fase memuat?**

**YA** — untuk fase memuat sebagaimana didefinisikan perbaikan ini (`body.role-pending` **dengan CSS sudah terpasang**):

- R6 (tab visible, kondisi normal): fase memuat 13,8 → 53,5 ms; **11 sampel** di dalamnya; **0 sampel** dengan salah satu dari ketiga elemen tampil (`offsetParent === null` pada ketiganya di semua 11 sampel: `#school-info` HID/grid 0×0, `.cards-row` HID/grid 0×0, `#import-box` HID/none 0×0). Ketiganya baru tampil mulai t=**53,6 ms**, yaitu sesudah `role-pending` dilepas menjadi `role-school`.
- R5 (tab background): fase memuat bergaya 146,6 → <330,1 ms; **2 sampel**; **0 sampel** dengan elemen tampil. Ketiganya baru tampil mulai t=**330,1 ms** (setelah flip kelas).

**Dengan angka: 0 dari 13 sampel** pada fase memuat bergaya (11 di R6 + 2 di R5) memperlihatkan elemen tampil. Tidak ada satu pun sampel pada fase itu dengan `offsetParent !== null` untuk ketiga elemen sasaran.

**Pengecualian yang jujur harus dicatat (bukan pelanggaran perbaikan, tetapi terukur):** pada R5 ada sub-jendela **pra-CSS** t=63,6 ms → ±146,6 ms di mana ketiga elemen (dan seluruh `#app-shell`, termasuk kartu sekolah) sudah ter-layout tanpa gaya — `display:block` bawaan UA, `offsetParent !== null`, lebar 1889 (mis. `#import-box` 1889×75). Pada saat itu `style.css` belum terpasang sehingga baik rule `.role-pending … { display:none !important }` maupun kelas `.hidden` belum berlaku. Ini **tidak pernah dilukis** sebagai FOUC karena stylesheet di `<head>` bersifat render-blocking (inferensi dari perilaku browser; **kapan piksel dilukis TIDAK diukur**), dan sub-jendela ini **tidak teramati pada R6** (tab visible, CSS dari cache: sudah terpasang pada sampel pertama yang punya body, t=13,8 ms). Jadi: bila tab aktif normal, fase "unstyled" praktis nol; bila tab background (CSS tertunda), jendela pra-CSS itu ada tetapi tanpa paint.

**Yang tidak diukur / tidak dapat diukur di sesi ini (jangan dikira-kira):**

1. Waktu paint sebenarnya (hanya state DOM/tata letak + screenshot yang diukur).
2. Waktu pasti terpasangnya `style.css` pada R5 (hanya batas 63,6 ms < t < 146,6 ms; R5 tidak memasang instrumen event resource). Untuk R6 presisi: insert 9,4 ms → load 21,3 ms.
3. Waktu pasti flip kelas pada R5 (batas 218,4 ms < t < 330,1 ms; pada R5 array mutasi kena cap 600 oleh `childList` sehingga record atribut `class` tidak tertangkap). Untuk R6 presisi: 53,5 ms.
4. Screenshot pada **±120 ms boot alami**: tidak dapat diambil karena (a) durasi fase memuat alami R6 hanya 53,5 ms (sudah lewat sebelum 120 ms) dan (b) round-trip screenshot berorde detik. Digantikan render beku deterministik yang **terverifikasi identik** dengan state fase memuat terukur (lihat §9) — bukan bidikan waktu nyata.
5. Alur admin "Memuat data sekolah terverifikasi..." (teks baru) pada tab ini: tidak terjadi (tab = akun sekolah), jadi **tidak diukur**.
6. Versi app.js pada dokumen pra-reload: tidak diukur.

---

## 9. Berkas yang disimpan (dan artefak screenshot)

Ditulis ke `D:\tes\docs\tests\evidence\ui17-nomor14-2026-09-18\` (berkas lama **tidak dihapus / tidak diubah**):

| Berkas | Isi | Tautan bukti |
|---|---|---|
| `RAW-MEASUREMENTS-REVISI5.md` | dokumen ini (kronologi + tabel + JSON mentah) | — |
| `boot-120ms-r5.png` | **fase memuat** (render beku deterministik) | https://sc02.alicdn.com/kf/A365466fb00974d3eac3c21313989d05aV.png |
| `boot-selesai-r5.png` | keadaan akhir setelah reload asli (modul BKU) | https://sc02.alicdn.com/kf/Ac17d2561f41346eeaafa8f979b1f8e3cM.png |

**Bagaimana `boot-120ms-r5.png` dibuat & diverifikasi (penting):** HTML persis dari server dimuat ulang dengan **kedua tag `<script>` dihapus** (`<script` ditemukan 2 → dihapus 2; `scriptTags` sisa = 0) sehingga tidak ada JS yang melepas `role-pending`; CSS tetap utuh (terukur `style.css?v=60: 923 rule`, `account-settings.css?v=1: 31 rule`). Pengukuran dokumen beku itu:

```
bodyClassName          : "role-pending"
#app-shell             : HID / display none / 0×0
.top-row               : HID / display none / 0×0
#school-info           : HID / display grid / 0×0      (display sendiri tetap grid, tersembunyi karena induk)
.cards-row             : HID / display grid / 0×0      (idem)
#import-box            : HID / display none / 0×0
#login-screen          : VIS / display flex / 1920×945
Teks memuat baru/lama  : false / false
```

State itu **identik** dengan sampel fase memuat terukur di R6 (t=13,8 ms) dan R5 (t=146,6/220,2 ms) → screenshot ini merepresentasikan fase memuat, tetapi **label waktunya adalah "fase memuat (reproduksi beku)", bukan bidikan 120 ms yang nyata** (lihat §8 butir 4). Yang terlihat pada gambar = layar login (karena `#app-shell` masih `.hidden` di fase itu); ketiga elemen sasaran tidak terlihat.

---

## 10. Status template `D:\tes\template\current.xlsx` (langkah 6)

| | Sebelum (20:22:15 WIB) | Sesudah (20:28:24 WIB) |
|---|---|---|
| size | 8 838 575 byte | 8 838 575 byte |
| lastWrite | 2026-09-08 23.48.13.583 | **2026-09-08 23.48.13.583 (tidak berubah)** |
| sha256 | 2D4AAC96C4FA63D3BB113F0FF94E63D13D1047CBB872D35F202094F9932EDF79 | **2D4AAC96C4FA63D3BB113F0FF94E63D13D1047CBB872D35F202094F9932EDF79 (identik)** |

**Tidak ada berkas aplikasi/template yang diubah, dipulihkan, atau dihapus.** Tidak ada tab dibuka/ditutup; hanya tab `tab-vtab-58414008` yang dipakai (difokuskan sekali agar timer tidak di-throttle, lalu dikembalikan ke keadaan normal dengan reload asli).

---

## 11. JSON mentah

Catatan konvensi untuk blok "dipadatkan": nilai elemen ditulis `"(HID|VIS)/<display> <w>x<h>"` atau `"absent"` (elemen belum ada di DOM); `HID` ⇔ `offsetParent === null`. Semua angka/waktu di bawah adalah nilai yang benar-benar dikembalikan alat ukur (tidak dibulatkan ulang).

### 11.1 Respon HTTP (dasar aturan CSS & pemblokiran iframe)

```json
{
  "cache-control": "no-cache, no-store, must-revalidate",
  "content-length": "54250",
  "content-type": "text/html; charset=UTF-8",
  "etag": "W/\"d3ea-1a0b4ac7ddb\"",
  "last-modified": "Fri, 18 Sep 2026 13:19:58 GMT",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "frameAttempt": "ERR:Failed to read a named property 'href' from 'Location': Blocked a frame with origin \"http://localhost:3000\" from accessing a cross-origin frame.",
  "swController": false
}
```

```json
{
  "bodyTag": "<body class=\"role-pending\">",
  "htmlLen": 54215,
  "rolePendingCount": 2,
  "scripts": ["<script src=\"periode-resolver.js?v=1\">", "<script src=\"app.js?v=68\">"],
  "links": ["<link rel=\"stylesheet\" href=\"style.css?v=60\" />", "<link rel=\"stylesheet\" href=\"account-settings.css?v=1\" />"],
  "appShellTag": "<div id=\"app-shell\" class=\"app-shell hidden\">",
  "loginTag": "<div id=\"login-screen\" class=\"login-screen\">",
  "cssGateRule": ".role-pending #panel-editor .top-row, .role-pending #panel-editor #import-box { display: none !important; }",
  "jsRoleFlip": "1136: document.body.classList.replace('role-pending', admin ? 'role-admin' : 'role-school');",
  "jsLoadingNew": ["123: ... 'Memuat data sekolah terpilih...'", "125: ... <div id=\"bosp-admin-boot-state\">Memuat data sekolah terpilih...</div>"],
  "jsLoadingOld": "112: // dipasang setelah peran selesai dibaca — jadi selama \"Menyiapkan ruang admin...\"  (hanya KOMENTAR)"
}
```

### 11.2 Sebelum reload (20:25:26.744Z)

```json
{
  "measuredAt": "2026-09-18T13:25:26.744Z",
  "url": "http://localhost:3000/",
  "bodyClassName": "",
  "bodyClassAttr": "",
  "bodyDataset": { "module": "bhp", "theme": "light" },
  "brandTitle": "Kertas Kerja 2026 Semester I",
  "brandSchool": "SD NEGERI BALEWINAYA",
  "roleLabelCandidates": ["Pengaturan Akun", "Profil Sekolah", "NotifikasiAktivitas akun dan data terbaru"],
  "topRow":   { "hid": false, "display": "flex", "w": 1584, "h": 170 },
  "schoolInfo": { "hid": false, "display": "grid", "w": 1176, "h": 170 },
  "cardsRow": { "hid": false, "display": "grid", "w": 390, "h": 86 },
  "importBox": { "hid": false, "display": "flex", "w": 390, "h": 72 },
  "appShell": { "hid": false, "display": "flex", "w": 1920, "h": 889 },
  "loginScreen": { "hid": true, "display": "none", "w": 0, "h": 0 }
}
```

### 11.3 Reload asli — t = 5876,3 ms (13:26:36.277Z dijadwalkan)

```json
{
  "t": 5876.3, "readyState": "complete", "url": "http://localhost:3000/",
  "bodyClass": "role-school", "bodyAttrs": { "module": "bku", "theme": "light" },
  "newText": false, "oldText": false, "bootStateEl": false,
  "els": {
    "appShell":    { "hid": false, "d": "flex", "v": "visible", "w": 1920, "h": 945 },
    "topRow":      { "hid": false, "d": "flex", "v": "visible", "w": 1584, "h": 170 },
    "schoolInfo":  { "hid": false, "d": "grid", "v": "visible", "w": 1176, "h": 170 },
    "cardsRow":    { "hid": false, "d": "grid", "v": "visible", "w": 390,  "h": 86  },
    "importBox":   { "hid": false, "d": "flex", "v": "visible", "w": 390,  "h": 72  },
    "loginScreen": { "hid": true,  "d": "none", "v": "visible", "w": 0,    "h": 0   }
  }
}
```

### 11.4 R5 — re-parse terinstrumentasi, tab background (dipadatkan)

```json
{
  "triggerAt": "2026-09-18T13:25:44.280Z", "readAt": "2026-09-18T13:25:53.749Z",
  "sampleCount": 15, "tags": { "init": 1, "mut": 7, "dcl": 1, "load": 1, "tick": 5 },
  "mutCount": 600, "moAttached": true, "moErr": null,
  "firstSampleT": 0.4, "lastSampleT": 2981.8,
  "newTextEver": false, "oldTextEver": false, "firstNT": null, "firstOT": null,
  "firstPresent": { "appShell": 63.6, "cardsRow": 63.6, "importBox": 63.6, "loginScreen": 63.6, "schoolInfo": 63.6, "topRow": 63.6 },
  "firstVisibleT": { "appShell": 63.6, "cardsRow": 63.6, "importBox": 63.6, "loginScreen": 63.6, "schoolInfo": 63.6, "topRow": 63.6 },
  "visibleSampleCount": { "appShell": 10, "cardsRow": 10, "importBox": 10, "loginScreen": 5, "schoolInfo": 10, "topRow": 10 },
  "final": { "t": 2981.8, "tag": "tick", "rs": "complete", "cls": "role-school", "nt": false, "ot": false,
    "els": { "topRow": "VIS/flex 1584x170", "schoolInfo": "VIS/grid 1176x170", "cardsRow": "VIS/grid 390x86", "importBox": "VIS/flex 1584x72", "appShell": "VIS/flex 1920x889", "loginScreen": "HID/none 0x0" } },
  "transitions": [
    { "t": 0.4,   "tag": "init", "rs": "loading",     "cls": "(nobody)",     "els": { "topRow": "absent", "schoolInfo": "absent", "cardsRow": "absent", "importBox": "absent", "appShell": "absent", "loginScreen": "absent" } },
    { "t": 63.6,  "tag": "mut",  "rs": "loading",     "cls": "role-pending", "els": { "topRow": "VIS/block 1889x252", "schoolInfo": "VIS/block 1889x144", "cardsRow": "VIS/block 1889x108", "importBox": "VIS/block 1889x75", "appShell": "VIS/block 1889x4810", "loginScreen": "VIS/block 1889x3366" } },
    { "t": 146.6, "tag": "mut",  "rs": "loading",     "cls": "role-pending", "els": { "topRow": "HID/none 0x0", "schoolInfo": "HID/grid 0x0", "cardsRow": "HID/grid 0x0", "importBox": "HID/none 0x0", "appShell": "HID/none 0x0", "loginScreen": "VIS/flex 1920x889" } },
    { "t": 218.4, "tag": "dcl",  "rs": "interactive", "cls": "role-pending", "els": { "topRow": "HID/none 0x0", "schoolInfo": "HID/grid 0x0", "cardsRow": "HID/grid 0x0", "importBox": "HID/none 0x0", "appShell": "HID/none 0x0", "loginScreen": "VIS/flex 1920x889" } },
    { "t": 330.1, "tag": "mut",  "rs": "interactive", "cls": "role-school",  "els": { "topRow": "VIS/flex 1584x170", "schoolInfo": "VIS/grid 1176x170", "cardsRow": "VIS/grid 390x86", "importBox": "VIS/flex 1584x72", "appShell": "VIS/flex 1920x889", "loginScreen": "HID/none 0x0" } },
    { "t": 510.9, "tag": "load", "rs": "complete",    "cls": "role-school",  "els": { "topRow": "VIS/flex 1584x170", "schoolInfo": "VIS/grid 1176x170", "cardsRow": "VIS/grid 390x86", "importBox": "VIS/flex 1584x72", "appShell": "VIS/flex 1920x889", "loginScreen": "HID/none 0x0" } }
  ],
  "milestones": [
    { "ms": 60,   "before": { "t": 0.4,   "cls": "(nobody)",     "rs": "loading" },     "after": { "t": 63.6,  "cls": "role-pending", "rs": "loading" } },
    { "ms": 120,  "before": { "t": 63.6,  "cls": "role-pending", "rs": "loading" },     "after": { "t": 146.6, "cls": "role-pending", "rs": "loading" } },
    { "ms": 250,  "before": { "t": 220.2, "cls": "role-pending", "rs": "interactive" }, "after": { "t": 330.1, "cls": "role-school",  "rs": "interactive" } },
    { "ms": 500,  "before": { "t": 330.1, "cls": "role-school",  "rs": "interactive" }, "after": { "t": 510.9, "cls": "role-school",  "rs": "complete" } },
    { "ms": 1000, "before": { "t": 974.4, "cls": "role-school",  "rs": "complete" },    "after": { "t": 1977.6, "cls": "role-school", "rs": "complete" } },
    { "ms": 2000, "before": { "t": 1977.6, "cls": "role-school", "rs": "complete" },    "after": { "t": 2981.8, "cls": "role-school", "rs": "complete" } }
  ]
}
```

### 11.5 R6 — re-parse terinstrumentasi, tab visible (dipadatkan)

```json
{
  "triggerAt": "2026-09-18T13:27:19.180Z", "readAt": "2026-09-18T13:27:27.660Z",
  "sampleCount": 600, "mutCount": 300, "resCount": 9, "moAttached": true, "moErr": null,
  "firstSampleT": 0.2, "lastSampleT": 2649.2,
  "res": [
    { "t": 9.4,   "ev": "insert", "what": "LINK:style.css?v=60" },
    { "t": 13.6,  "ev": "insert", "what": "SCRIPT:periode-resolver.js?v=1" },
    { "t": 13.7,  "ev": "insert", "what": "SCRIPT:app.js?v=68" },
    { "t": 21.3,  "ev": "load",   "what": "LINK:style.css?v=60" },
    { "t": 28.0,  "ev": "load",   "what": "SCRIPT:app.js?v=68" }
  ],
  "roleFlipMutation": { "t": 53.5, "attr": "class", "old": "role-pending", "clsNow": "role-school", "tgt": ".role-school" },
  "classMutationsPenting": [
    { "t": 53.4, "tgt": "#admin-validation-menu", "old": "validation-menu hidden" },
    { "t": 53.5, "tgt": ".role-school",           "old": "role-pending" },
    { "t": 53.5, "tgt": "#login-screen",          "old": "login-screen" },
    { "t": 53.5, "tgt": "#app-shell",             "old": "app-shell hidden" }
  ],
  "firstNT": null, "firstOT": null, "firstBootStateEl": null,
  "firstPresent": { "appShell": 13.8, "cardsRow": 13.8, "importBox": 13.8, "loginScreen": 13.8, "schoolInfo": 13.8, "topRow": 13.8 },
  "firstVisibleT": { "appShell": 53.6, "cardsRow": 53.6, "importBox": 53.6, "loginScreen": 13.8, "schoolInfo": 53.6, "topRow": 53.6 },
  "visibleSampleCount": { "appShell": 588, "cardsRow": 588, "importBox": 588, "loginScreen": 11, "schoolInfo": 588, "topRow": 588 },
  "final": { "t": 2649.2, "tag": "tick", "rs": "complete", "cls": "role-school", "nt": false, "ot": false,
    "els": { "topRow": "VIS/flex 1584x170", "schoolInfo": "VIS/grid 1176x170", "cardsRow": "VIS/grid 390x86", "importBox": "VIS/flex 390x72", "appShell": "VIS/flex 1920x945", "loginScreen": "HID/none 0x0" } },
  "transitions": [
    { "t": 0.2,  "tag": "init", "rs": "loading",  "cls": "(nobody)",     "els": { "topRow": "absent", "schoolInfo": "absent", "cardsRow": "absent", "importBox": "absent", "appShell": "absent", "loginScreen": "absent" } },
    { "t": 13.8, "tag": "mut",  "rs": "loading",  "cls": "role-pending", "els": { "topRow": "HID/none 0x0", "schoolInfo": "HID/grid 0x0", "cardsRow": "HID/grid 0x0", "importBox": "HID/none 0x0", "appShell": "HID/none 0x0", "loginScreen": "VIS/flex 1920x945" } },
    { "t": 53.6, "tag": "mut",  "rs": "complete", "cls": "role-school",  "els": { "topRow": "VIS/flex 1584x170", "schoolInfo": "VIS/grid 1176x170", "cardsRow": "VIS/grid 390x86", "importBox": "VIS/flex 1584x72", "appShell": "VIS/flex 1920x945", "loginScreen": "HID/none 0x0" } }
  ],
  "milestones": [
    { "ms": 60,   "before": { "t": 57.9,   "cls": "role-school", "importBox": "VIS/flex 1584x72" }, "after": { "t": 61.0,   "cls": "role-school", "importBox": "VIS/flex 1584x72" } },
    { "ms": 120,  "before": { "t": 117.8,  "cls": "role-school", "importBox": "VIS/flex 1584x72" }, "after": { "t": 121.3,  "cls": "role-school", "importBox": "VIS/flex 1584x72" } },
    { "ms": 250,  "before": { "t": 248.9,  "cls": "role-school", "importBox": "VIS/flex 1584x72" }, "after": { "t": 253.8,  "cls": "role-school", "importBox": "VIS/flex 1584x72" } },
    { "ms": 500,  "before": { "t": 497.9,  "cls": "role-school", "importBox": "VIS/flex 1584x72" }, "after": { "t": 502.4,  "cls": "role-school", "importBox": "VIS/flex 1584x72" } },
    { "ms": 1000, "before": { "t": 997.6,  "cls": "role-school", "importBox": "VIS/flex 1584x72" }, "after": { "t": 1001.4, "cls": "role-school", "importBox": "VIS/flex 1584x72" } },
    { "ms": 2000, "before": { "t": 1999.1, "cls": "role-school", "importBox": "VIS/flex 390x72" },  "after": { "t": 2001.0, "cls": "role-school", "importBox": "VIS/flex 390x72" } }
  ],
  "catatan": "schoolInfo/cardsRow/topRow/appShell/loginScreen identik pada semua milestone di atas (VIS/grid 1176x170, VIS/grid 390x86, VIS/flex 1584x170, VIS/flex 1920x945, HID/none 0x0)."
}
```

### 11.6 Render beku fase memuat (yang difoto) + akhir sesi

```json
{
  "frozen": {
    "at": "2026-09-18T13:27:50.652Z",
    "outLen": 54251,
    "scriptCount": 2, "scriptsRemoved": 2, "hasRolePending": true, "scriptTags": 0,
    "readyState": "complete", "bodyClass": "role-pending", "bodyAttrs": {},
    "sheets": ["http://localhost:3000/style.css?v=60:923", "http://localhost:3000/account-settings.css?v=1:31"],
    "newText": false, "oldText": false, "bootStateEl": false,
    "els": {
      "appShell":    { "hid": true,  "d": "none", "v": "visible", "w": 0, "h": 0 },
      "topRow":      { "hid": true,  "d": "none", "v": "visible", "w": 0, "h": 0 },
      "schoolInfo":  { "hid": true,  "d": "grid", "v": "visible", "w": 0, "h": 0 },
      "cardsRow":    { "hid": true,  "d": "grid", "v": "visible", "w": 0, "h": 0 },
      "importBox":   { "hid": true,  "d": "none", "v": "visible", "w": 0, "h": 0 },
      "loginScreen": { "hid": false, "d": "flex", "v": "visible", "w": 1920, "h": 945 }
    }
  },
  "akhirSesi": {
    "restoreReloadScheduledAt": "2026-09-18T13:28:15.247Z",
    "t": 9670.7, "readyState": "complete", "url": "http://localhost:3000/",
    "bodyClass": "role-school", "bodyAttrs": { "module": "bku", "theme": "light" },
    "brandSchool": "SD NEGERI BALEWINAYA", "newText": false, "oldText": false, "bootStateEl": false,
    "els": {
      "appShell":    { "hid": false, "d": "flex", "v": "visible", "w": 1920, "h": 945 },
      "topRow":      { "hid": false, "d": "flex", "v": "visible", "w": 1584, "h": 170 },
      "schoolInfo":  { "hid": false, "d": "grid", "v": "visible", "w": 1176, "h": 170 },
      "cardsRow":    { "hid": false, "d": "grid", "v": "visible", "w": 390,  "h": 86  },
      "importBox":   { "hid": false, "d": "flex", "v": "visible", "w": 390,  "h": 72  },
      "loginScreen": { "hid": true,  "d": "none", "v": "visible", "w": 0,    "h": 0   }
    }
  }
}
```

### 11.7 Template (mtime/hash sebelum & sesudah)

```json
{
  "before": { "path": "D:\\tes\\template\\current.xlsx", "size": 8838575, "lastWrite": "2026-09-08 23.48.13.583", "sha256": "2D4AAC96C4FA63D3BB113F0FF94E63D13D1047CBB872D35F202094F9932EDF79" },
  "after":  { "path": "D:\\tes\\template\\current.xlsx", "size": 8838575, "lastWrite": "2026-09-08 23.48.13.583", "sha256": "2D4AAC96C4FA63D3BB113F0FF94E63D13D1047CBB872D35F202094F9932EDF79" },
  "changed": false
}
```

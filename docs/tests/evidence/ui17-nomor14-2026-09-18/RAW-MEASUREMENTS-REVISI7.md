# RAW MEASUREMENTS — REVISI 7 (ui17 "nomor 14") — 2026-09-18

- **Peran aktif:** `ADMIN KECAMATAN` — user **"Purwadadi"** (jalur peran *regional/kecamatan*, bukan peran sekolah).
- **Tab:** tab Chrome yang SUDAH terbuka `http://localhost:3000/` (`tab-vtab-58414008`). Tidak ada tab/jendela baru dibuka, tidak ada tab ditutup, server tidak dijalankan/dimatikan/di-restart.
- **Kondisi akhir sesi:** `document.body.className = ""` (kelas `role-pending` sudah dilepas), panel aktif `#panel-admin-account` (PENGATURAN AKUN), `#panel-editor { display: none }`, `#page-title` = `BUKU KAS UMUM (BKU)`.
- **Berkas mentah:** `r7-a.json`, `r7-b.json` (+ arsip run pertama `r7-a-run1-throttled.json`) di folder ini.

---

## BAGIAN A — ukur ulang fase memuat (perbaikan `d13774b`)

### Metode (penting untuk membaca tabel)
Reload **top-level sungguhan** (`location.reload()`, `type: "reload"`) lalu disampel beruntun.
Instrumentasi tidak bisa ditanam sebelum dokumen ada, jadi sampler dipasang pada poll pertama setelah dokumen baru hidup; `t` = `performance.now()` = **ms sejak navigation start dokumen**, sample gap **median 8 ms**.

Milestone navigasi yang terukur: `responseEnd 15,1 ms`; `domInteractive = domContentLoadedEnd 117,5 ms`; `loadEventEnd 231,1 ms`; `first-paint = first-contentful-paint 160 ms`.

### Tabel checkpoint
Kolom `offsetParent === null` → `1` = null (tidak ter-render), `0` = punya offsetParent. Ukuran dalam `[p,l,t]` = lebar, left, top (px).

| target | sampel terdekat | `document.body.className` | `#school-info` (offsetParent/rect) | `.cards-row` | `#import-box` | teks "Memuat data sekolah terpilih..." | teks lama "Menyiapkan ruang admin" |
|---|---|---|---|---|---|---|---|
| ±60 ms | **tidak tersampel** (sampel pertama 252 ms) | inferensi: `role-pending` | tidak ter-render (null) | tidak ter-render | tidak ter-render | ada (placeholder di DOM) | **tidak ada** |
| ±120 ms | **tidak tersampel** (sampel pertama 252 ms) | inferensi: `role-pending` | tidak ter-render (null) | tidak ter-render | tidak ter-render | ada | **tidak ada** |
| ±250 ms | t = 252 ms | `role-pending` | null, 0×0 | null, 0×0 | null, 0×0 | ada (`div.table-wrap.wide`) | tidak ada |
| ±500 ms | t = 502 ms | `role-pending` | null, 0×0 | null, 0×0 | null, 0×0 | ada | tidak ada |
| ±1000 ms | t = 998 ms | `role-pending` | null, 0×0 | null, 0×0 | null, 0×0 | ada | tidak ada |
| ±2000 ms | t = 1997 ms | `role-pending` | null, 0×0 | null, 0×0 | null, 0×0 | ada | tidak ada |

Dasar inferensi 60/120 ms (bukan hasil sampel): `public/index.html:12` — `<body class="role-pending">` sudah tertulis di markup awal, dan `first-contentful-paint` baru 160 ms; tidak ada kode yang menambah ulang kelas tsb (hanya dilepas), sedangkan kelas itu masih ada di seluruh sampel 252–6182 ms → pada 60/120 ms nilainya pasti `role-pending`. Untuk elemen: `public/style.css:1707-1708` — `.role-pending #panel-editor .top-row, .role-pending #panel-editor #import-box { display: none !important; }`.

### Jumlah sampel
| run | total sampel | sampel t ≤ 2000 ms | sampel pertama | sampel terakhir | median gap |
|---|---|---|---|---|---|
| run-1 (tab sempat background, sampler telat) | 733 | 198 | 278 ms | 6281 ms | 8 ms |
| run-2 (tab difokuskan — **dipakai di tabel**) | **1104** | **197** | **252 ms** | **9255 ms** | **8 ms** |

Total **1837 sampel**; **0 sampel** di antaranya memperlihatkan `#import-box` ter-render.

### Timeline `body.className`
- 252 ms → `role-pending`
- 6182 ms → `""` (kelas `role-pending` dilepas; **tidak** diganti `role-admin`)
- (run-1: `role-pending` 278→6153 ms, lalu `""`)

Selama seluruh rentang, `#bosp-admin-boot-state` ada di DOM, `#panel-editor[data-admin-boot-ready="false"]` belum pernah `true`, dan `tbody` masih berisi **1 baris placeholder** (`rows = 1`, teks "Memuat data sekolah terpilih...") → **pemuatan data sekolah tidak selesai dalam 9,26 s**.

### Kesimpulan (A)
1. **Apakah `#import-box` TIDAK PERNAH tampil selama fase memuat di jalur peran ini? → YA.**
   - Bukti: 0 dari **1104** sampel (run-2, 252–9255 ms) dan 0 dari **733** sampel (run-1, 278–6281 ms) punya `offsetParent !== null`; `getBoundingClientRect()` selalu **0×0** di semua sampel (elemen **ada di DOM**, bukan `absent`).
   - Tidak ada rentang waktu di mana kartu tampil → **tidak ada rect yang bisa dilaporkan** (rect = 0×0).
   - Konsisten dengan aturan CSS perbaikan `d13774b`: `.role-pending #panel-editor #import-box { display: none !important }`.
2. **Teks baru** "Memuat data sekolah terpilih..." **ada** sejak sampel pertama (252 ms) sampai akhir pengamatan (9255 ms); elemen terdalam yang memuatnya = `div.table-wrap.wide` (placeholder baris tabel) dan `#bosp-admin-boot-state`.
3. **Teks lama** "Menyiapkan ruang admin" **TIDAK ADA** di **seluruh** sampel (`0/1104`, `0/733`) → perbaikan label boot sudah bersih di jalur peran ini.
4. Tidak teramati kedipan kartu unggah PDF pada fase memuat (tidak ada 1 pun frame ter-render).

---

## BAGIAN B — verifikasi scope A-05 / A-06 (sidebar) pada peran ADMIN KECAMATAN

### A-05 — item menu sidebar: label / `title` / `aria-label` / ikon
Jumlah item di `aside.sidebar`: **13**. **`missing_title = []`, `missing_aria_label = []`, `missing_title_and_aria_label = []`** → **tidak ada satu pun item menu yang kehilangan `title`/`aria-label`**; tiap item punya ketiganya (`title`, `aria-label`, `data-tooltip`) dan sama dengan teks label.

| # | label | `data-module` | `id` | `title` | `aria-label` | ikon `<use href>` |
|---|---|---|---|---|---|---|
| 1 | RKAS | arkas | – | RKAS | RKAS | `#i-file` |
| 2 | BKU | bku | – | BKU | BKU | `#i-folder` |
| 3 | PAJAK | pajak | – | PAJAK | PAJAK | `#i-receipt` |
| 4 | REKAP SEMESTER | rekap | – | REKAP SEMESTER | REKAP SEMESTER | `#i-chart` |
| 5 | RO | ro | – | RO | RO | `#i-clipboard` |
| 6 | REKAP BELANJA | belanja | – | REKAP BELANJA | REKAP BELANJA | `#i-bag` |
| 7 | BA REKON | barekon | – | BA REKON | BA REKON | `#i-filesearch` |
| 8 | LAM BA REKON | lam | – | LAM BA REKON | LAM BA REKON | `#i-file` |
| 9 | SPTJM | sptjm | – | SPTJM | SPTJM | `#i-pencil` |
| 10 | BHP | bhp | – | BHP | BHP | `#i-box` |
| 11 | UNDUH | unduh | – | UNDUH | UNDUH | `#i-download` |
| 12 | RESET EMAIL | email-reset-admin | `nav-email-reset-admin` | RESET EMAIL | RESET EMAIL | `#i-mail` |
| 13 | PENGATURAN | pengaturan | – | PENGATURAN | PENGATURAN | `#i-gear` |

**Ikon kembar (RKAS vs LAM BA REKON): SAMA.** Keduanya memakai simbol `#i-file` → `twinIcons = [{ icon: "#i-file", modules: ["arkas", "lam"] }]`. (BA REKON tidak kembar, memakai `#i-filesearch`.)

Sampingan (di luar sidebar, di luar cakupan A-05): 2 tombol di `#admin-validation-menu` (container `hidden`, rect 0) berteks "Verified" & "Locked" **tanpa** `title` maupun `aria-label`.

### A-06 — reflow label RESET EMAIL & PENGATURAN vs rel sidebar

| vw | rel sidebar (left–right, w×h) | `scrollWidth`/`clientWidth` sidebar | punya gulir? | label RESET EMAIL (left–right, w) | label PENGATURAN (left–right, w) | keluar rel? |
|---|---|---|---|---|---|---|
| **1024** | 0–280, 280×900 | 280 / 280 | **tidak** (overflow hidden) | 55–146, w 90,8 | 55–149, w 94,3 | **tidak** (146/149 ≤ 280) |
| **900** | 0–64, 64×900 | 64 / 64 | **tidak** | 42–42, **w 0** (label disembunyikan) | 42–42, **w 0** | tidak (lebar 0) |
| **760** | 0–64, 64×900 | 64 / 64 | **tidak** | 42–42, **w 0** | 42–42, **w 0** | tidak (lebar 0) |
| **600** | 0–600, 600×105 (bar atas) | 600 / 600 | **tidak** | 579–579, **w 0** | 579–579, **w 0** | tidak (lebar 0) |
| **375** | 0–375, 375×105 (bar atas) | **481** / 375 | **tidak bisa digulir** (`overflow-x: hidden`, konten terpotong) | 370–370, **w 0** | 370–370, **w 0** | label tidak, **tombol ya** |

**Temuan A-06 (375 px):** tombol `.sidebar-settings` — **RESET EMAIL** dan **PENGATURAN** — ber-rect `left 339 → right 383` sedangkan tepi kanan rel sidebar = **375** → **8 px keluar dari rel sidebar sekaligus keluar viewport** (375), terpotong oleh `overflow-x: hidden` sidebar. Label **teks**-nya sendiri ber-lebar **0** (disembunyikan), jadi yang meluber adalah **tombol/ikon**, bukan teks label. Container `.sidebar-settings` sendiri hanya 26 px (339–365) sementara tombolnya 44 px. Item menu utama (11 item) tetap di dalam rel (`right ≤ 333`).

- **Menimpa area tabel?** **Tidak.** Pada 1024 px `main` mulai di x=280 (di kanan rel); pada ≤600 px rel berubah jadi bar atas 105 px sehingga konten/tabel ada **di bawah** bar (tidak ada tumpang tindih). Tidak teramati label/kartu menimpa `table-wrap`.
- Ringkas: pada 1024 px label **tampil penuh dan tidak keluar rel**; pada 900/760/600 px label **disembunyikan** (rect lebar 0) sehingga tidak ada label meluber; **hanya pada 375 px** tombol RESET EMAIL & PENGATURAN meluber 8 px melewati tepi rel.

### Screenshot sidebar
- 760 px: `sidebar-760-r7.png` — rel ikon 64 px, label tersembunyi.
- 375 px: `sidebar-375-r7.png` — bar atas, ikon ter-*wrap* 2 baris, grup setelan di kanan terpotong tepi.

---

## BAGIAN C — kartu unggah PDF (`#import-box`)

- **Pada peran ini kartu TIDAK TAMPIL** → **rect: tidak diukur** (semua sampel 0×0, `offsetParent === null`).
- **Tinggi tepat 72 px: tidak terverifikasi** (kartu tidak pernah tampil, jadi tidak ada tinggi untuk diukur — bukan 72 px yang gagal, melainkan tidak tampil).
- **Perpindahan posisi setelah selesai memuat: tidak terukur** — fase "selesai memuat" tidak tercapai dalam 9,26 s (`data-admin-boot-ready` tetap `false`, tbody masih 1 baris placeholder), dan pada kondisi akhir `#panel-editor` sendiri `display: none` (panel aktif `#panel-admin-account`) sehingga `#import-box` (ada di DOM, parent `.panel` ber-`display:none`) tetap tidak ter-render.
- Tidak ada satu pun frame di mana kartu tampil → tidak ada kedipan/perpindahan yang bisa dilaporkan.

---

## BAGIAN D — status `D:\tes\template\current.xlsx`

| | mtime (lokal) | mtime (UTC) | ukuran |
|---|---|---|---|
| sebelum pengukuran | 2026-09-08 23:48:13 | 2026-09-08 16:48:13 | 8.838.575 B |
| sesudah pengukuran | 2026-09-08 23:48:13 | 2026-09-08 16:48:13 | 8.838.575 B |

**Tidak berubah** — tidak ada berkas yang diubah/dipulihkan selama sesi ini (mtime & ukuran identik).

---

## Daftar berkas yang disimpan (folder `docs/tests/evidence/ui17-nomor14-2026-09-18/`)
- `r7-a.json` — hasil Bagian A (run-2, 1104 sampel; checkpoint + run + timeline kelas + timing navigasi).
- `r7-a-run1-throttled.json` — arsip run-1 (733 sampel, tab sempat background; bukti pembanding).
- `r7-b.json` — hasil Bagian B (A-05 13 item + peta ikon kembar, A-06 untuk 5 lebar).
- `sidebar-760-r7.png`, `sidebar-375-r7.png` — screenshot sidebar.
- `RAW-MEASUREMENTS-REVISI7.md` — ringkasan ini.
- Skrip probe (di luar folder bukti): `tmp/ui17-r7-probe.js`.

---

## Yang TIDAK diukur / keterbatasan (tidak dikira-kira)
1. **Sampel 0–251 ms tidak terukur langsung** (instrumentasi hanya bisa hidup setelah dokumen baru ada). Nilai 60/120 ms di tabel A adalah **inferensi bersumber kode** (`index.html:12`, `style.css:1707-1708`), **bukan hasil sampel**.
2. **Fase "selesai memuat" tidak tercapai** selama jendela pengamatan (9,26 s): `data-admin-boot-ready` tetap `false`, tbody tetap baris placeholder, dan `role-pending` baru dilepas pada 6182 ms tanpa diganti kelas peran.
3. **Rect kartu unggah PDF & tinggi 72 px: tidak diukur** (kartu tidak pernah tampil).
4. Klik/navigasi menu **tidak** dilakukan; pengukuran dilakukan pada kondisi halaman apa adanya.
5. Deteksi teks memakai `document.body.textContent`; elemen terdalam yang cocok = `div.table-wrap.wide` (placeholder baris tabel) — konsisten dengan jumlah baris `tbody = 1` sepanjang pengamatan.

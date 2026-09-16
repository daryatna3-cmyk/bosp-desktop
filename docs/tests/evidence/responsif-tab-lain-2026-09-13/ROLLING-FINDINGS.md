# Rolling Findings — Verifikasi Tata Letak Responsif (localhost:3000)

Folder: `docs/tests/evidence/responsif-tab-lain-2026-09-13`
Sesi: 2026-09-13 · Tab kerja: `tab-vtab-58411365` (Chrome milik pengguna; built-in browser DILARANG untuk tugas ini)
Catatan: bagian **kecamatan** & **sekolah** berada di folder sebelah
(`docs/tests/evidence/responsif-2026-09-13/ROLLING-FINDINGS.md`) dan TIDAK diubah.

---

# BAGIAN AKUN ADMIN KABUPATEN

## Identitas akun (terverifikasi)

- Login form terisi otomatis oleh Chrome: `kab.subang@domain.com` (kata sandi tidak dibaca/ditulis di sini).
- Topbar setelah login: **`ADMIN KABUPATEN` · `Kabupaten Subang` · `Semester I 2026`**.
- **Cakupan wilayah = Kabupaten Subang** (Provinsi Jawa Barat).
- Modul aktif pertama = `bku`. Sidebar menampilkan **12** tombol `.nav-item` terlihat:
  10 di `#nav` (bku, pajak, rekap, ro, belanja, barekon, lam, sptjm, bhp, unduh) — **`arkas` TIDAK terlihat** (offsetWidth/Height = 0) — plus 2 di `.sidebar-settings`
  (`email-reset-admin` = "RESET EMAIL", `pengaturan` = "PENGATURAN").

## Lingkungan ukur
- Tinggi viewport dipatok 1000 px untuk semua langkah; lebar dipastikan lewat `window.innerWidth` (dicatat di setiap rekaman).
- Harness: `probe_sidebar.js` (7 lebar, akumulasi ke `window.__kabSide`) dan `probe_tabs.js` (sapuan semua tab per lebar, akumulasi ke `window.__kabTab`).
- Berkas angka: `kabupaten__sidebar_measure.json`, `kabupaten__measure.json`.

## LEBIH DULU: SIDEBAR — 7 lebar SELESAI

Bentuk sidebar (terukur):

| iw | `.sidebar` lebar CSS | flex-direction | jumlah baris `.nav-item` | `.nav-item` terlihat | ovX |
|---|---|---|---|---|---|
| 1920 | 280 | column | 12 (rel vertikal) | 12 | 0 |
| 1280 | 280 | column | 12 (rel vertikal) | 12 | 0 |
| 900 | 64 | column | 12 (rel vertikal) | 12 | 0 |
| 768 | 64 | column | 12 (rel vertikal) | 12 | 0 |
| 600 | 600 | row | 3 | 12 | 0 |
| 480 | 480 | row | 4 | 12 | 0 |
| 375 | 375 | row | 4 | 12 | 0 |

- ≥1280 px: rel vertikal 280 px, label tampil, tiap tombol 252×39, `font-size: 13.5px`.
- 900 & 768 px: rel **64 px**; `#nav .nav-item` = 48×37 dengan `font-size: 0px` dan lebar teks ter-render **0.0 px** (label `#nav` mati).
  **Tetapi `.sidebar-settings` tetap `font-size: 13.5px` dan labelnya MASIH ter-render** — inilah cacatnya:
  - `RESET EMAIL` lebar teks **45.02 px** → tepi kanan **69.52 px** (rel berakhir di **64 px**) ⇒ **meluber 5.52 px**.
  - `PENGATURAN` lebar teks **94.25 px** → tepi kanan **94.13 px** (dan mulai di **−0.13 px**, keluar ke kiri rel) ⇒ **meluber 30.13 px**.
  - Kotak tombolnya sendiri tetap 48×48 / 48×37 (di dalam rel), jadi hanya TEKS yang keluar rel — persis dugaan, TERBUKTI untuk akun kabupaten.
- ≤600 px: sidebar jadi **bilah mendatar** (`flex-direction: row`): 600 px → 3 baris; 480 px → 4 baris; 375 px → 4 baris. Label `#nav` tetap `font-size: 0px` (0 px). Dua tombol `.sidebar-settings` ada di ujung kanan dan labelnya **keluar dari tepi viewport**:

| iw | RESET EMAIL tepi kanan | PENGATURAN tepi kanan | lebar viewport | meluber maks |
|---|---|---|---|---|
| 600 | 605.52 | 630.13 | 600 | 30.13 px |
| 480 | 485.52 | 510.13 | 480 | 30.13 px |
| 375 | 380.52 | 405.13 | 375 | 30.13 px |

- `document.documentElement.scrollWidth - innerWidth` = **0 di semua 7 lebar** → halaman tidak bisa di-scroll ke samping; teks yang meluber **terpotong** (terlihat di screenshot sebagai "PENGATU…").
- Tidak satu pun dari 12 tombol punya `title` atau `aria-label` (semuanya `null`) di semua lebar.
- Ikon: `arkas` → `#i-file`, `lam` → `#i-file` (**identik**), `barekon` → `#i-filesearch`. `arkas` tidak terlihat untuk role kabupaten, jadi duplikasi ikon itu tidak berpasangan di akun ini.
- Pencarian: `input.search-input` yang ada di DOM = `#editor-regional-school-select` (terlihat, mis. 375 px → x=12 … right=363, **tidak** melewati viewport), `#view-search` (`display:none`), `#ds-search` (0×0). Kelas `.search-pill` **tidak ada di DOM**. `#regional-school-select` ada di DOM tetapi 0×0 sepanjang sapuan sidebar.

Screenshot sidebar (prioritas 2): `kabupaten__sidebar__900.png`, `kabupaten__sidebar__768.png`, `kabupaten__sidebar__600.png`, `kabupaten__sidebar__375.png`.

## SAPUAN PER TAB
(bagian ini diperbarui menyusul — lihat berkas `kabupaten__measure.json`)

## SAPUAN PER TAB — 375 px SELESAI (10 tab; `arkas` disembunyikan untuk role ini)

Cara: klik tiap `.nav-item[data-module=...]`, tunggu 1,1 dtk, ukur lewat `probe_tabs.js`.
Modul aktif dibaca dari `document.body.dataset.module` + `.nav-item.active` (BUKAN dari `#page-title`).

| tab diklik | body.module | .nav-item.active | `#page-title` (sisa) | ovX | docH |
|---|---|---|---|---|---|
| bku | bku | bku | BUKU KAS UMUM (BKU) | 0 | 2056 |
| pajak | pajak | pajak | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| rekap | rekap | rekap | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| ro | ro | ro | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| belanja | belanja | belanja | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| barekon | barekon | barekon | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| lam | lam | lam | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| sptjm | sptjm | sptjm | **BUKU KAS UMUM (BKU)** (basi) | 0 | 1000 |
| bhp | bhp | bhp | BARANG HABIS PAKAI (BHP) | 0 | 2056 |
| unduh | unduh | unduh | BARANG HABIS PAKAI (BHP) (basi) | 0 | 1000 |

→ **Terkonfirmasi**: `#page-title` tertinggal di modul sebelumnya pada 7 dari 10 tab; `body.dataset.module` & `.nav-item.active` selalu benar.
→ **`ovX` = 0 di SEMUA 10 tab pada 375 px** (tidak ada scroll horizontal halaman). Isi yang lebih lebar dipotong wadahnya.

Catatan per tab pada 375 px:

- **bku**: `.table-wrap` 349×620, `scrollWidth 1480` vs `clientWidth 349`, `maxHeight 620px`, `overflowX/Y auto`, `scrollHeight 12246`. → tabel bisa di-scroll, **tidak** ada elemen di luar wadah scroll yang melewati viewport (0).
- **bhp**: `.table-wrap` 349×620, `scrollWidth 1563` vs `clientWidth 349`.
- **pajak**: `#regional-school-select` 280×34 di x=282,19 → tepi kanan **562,19** (**+187,19 px** di luar viewport 375).
- **rekap**: `#view-search` 280 lebar, tepi kanan **599,47** (**+224,47 px**).
- **ro**: `#regional-school-select` tepi kanan **532,53** (**+157,53 px**).
- **belanja**: `#view-search` tepi kanan **586,59** (**+211,59 px**).
- **barekon**: `#btn-print-document` 121,47 lebar, tepi kanan **704,34** (**+329,34 px**) + `#regional-school-select` +191,88 px. `.doc-sheet` 349 × **1248,81** (TIDAK terpotong: sw=347≤cw=347).
- **lam**: sama seperti barekon; `.doc-sheet` tinggi **8425,44 px** (dokumen sangat panjang).
- **sptjm**: `#btn-print-document` +327,31 px; `#regional-school-select` +189,84 px; `.doc-sheet` 349 × 1309,58 dengan **`scrollWidth 409 > clientWidth 347` → TERPOTONG** (`clipped:true`).
- **unduh**: `.sum-card` nyata pertama muncul di sini (3 kartu 351 lebar, tinggi 180/165/180) — `SALDO`/`PENERIMAAN` dkk. berukuran 0×0 di semua tab (kelas `.sum-card` yang 0×0 = kartu tersembunyi).
- `.toolbar-right` tidak pernah melewati tepi kanan `.table-card` (`beyond=false` di semua tab; `toolbar-right` tinggi 0 → tidak terlihat).
- `.doc-sheet` yang ada: bku & bhp 0×0 (tersembunyi), barekon 1248,81 px, lam 8425,44 px, sptjm 1309,58 px.

Screenshot 375 px per tab: `kabupaten__bku__375.png`, `kabupaten__pajak__375.png`, `kabupaten__rekap__375.png`, `kabupaten__ro__375.png`, `kabupaten__belanja__375.png`, `kabupaten__barekon__375.png`, `kabupaten__lam__375.png`, `kabupaten__sptjm__375.png`, `kabupaten__bhp__375.png`, `kabupaten__unduh__375.png`.

## SISA PEKERJAAN
1. Sapuan angka per tab pada 1280, 900, 600 px (prioritas 3).
2. Dump `kabupaten__measure.json`.
3. Logout.

## SAPUAN PER TAB — 1280, 900, 600 px SELESAI (prioritas 3)

Ringkas (angka lengkap ada di `kabupaten__measure.json` → `.tabs[].rows[]`):

| lebar | tab | ovX | `.table-wrap` (w×h, sw/cw) | `.doc-sheet` | `.sum-card` terlihat |
|---|---|---|---|---|---|
| 1280 | bku | 0 | 942×722, sw 1480 / cw 942, `overflowX auto` | 0×0 | 0 |
| 1280 | bhp | 0 | 942×722, sw 1563 / cw 942 | 0×0 | 0 |
| 1280 | barekon | 0 | – | 794×1247 (sw=792=cw) | 0 |
| 1280 | lam | 0 | – | 794×**8451,09** | 0 |
| 1280 | sptjm | 0 | – | 794×1247 | 0 |
| 1280 | unduh | 0 | – | 0×0 | **3** (305,33×180 @308 / @627,33 / @946,66) |
| 1280 | pajak/rekap/ro/belanja | 0 | – | – | 0 |
| 900 | bku | 0 | 802×260, sw 1480 / cw 802 | 0×0 | 0 |
| 900 | bhp | 0 | 802×260, sw 1563 / cw 802 | 0×0 | 0 |
| 900 | barekon | 0 | – | 794×1247 | 0 |
| 900 | lam | 0 | – | 794×**8411,09** | 0 |
| 900 | sptjm | 0 | – | 794×1247 | 0 |
| 900 | unduh | 0 | – | 0×0 | **3** (258,66×180) |
| 600 | bku | 0 | 574×620, sw 1480 / cw 574, `max-height 620px` | 0×0 | 0 |
| 600 | bhp | 0 | 574×620, sw 1563 / cw 574 | 0×0 | 0 |
| 600 | barekon/lam/sptjm | 0 | – | 574×(1247 / **8425,44** / 1247) | 0 |
| 600 | unduh | 0 | – | 0×0 | **3** (281×180; 2 sebaris @12 & @307, ketiga membungkus ke @12) |

- **`ovX` = 0 di SEMUA (lebar × tab)** yang disapu (375, 600, 900, 1280) — tidak pernah ada scroll horizontal halaman.
- **`.table-wrap` selalu punya `overflowX: auto`** dan `scrollWidth > clientWidth` (bku 1480 vs 942/802/574/349; bhp 1563 vs …) → tabel memang melebar dan dipotong/scroll di dalam wadahnya sendiri. `max-height` baru muncul 620px pada ≤600 px.
- **`.table-toolbar` / `.toolbar-right`**: `.toolbar-right` tingginya **0 px** di semua tab (tidak ada isinya); tidak pernah melewati tepi kanan `.table-card` (`beyond=false`).
- **Elemen yang tepinya melewati viewport (di luar wadah scroll)** — hanya pada 600 px untuk 3 tab dokumen, dan pada 375 px untuk 6 tab:

| lebar | tab | elemen | lebar | tepi kanan | meluber |
|---|---|---|---|---|---|
| 600 | barekon | `#btn-print-document` | 121,47 | 704,34 | +104,34 px |
| 600 | lam | `#btn-print-document` | 121,47 | 704,34 | +104,34 px |
| 600 | sptjm | `#btn-print-document` | 121,47 | 702,31 | +102,31 px |
| 375 | barekon/lam | `#btn-print-document` | 121,47 | 704,34 | +329,34 px |
| 375 | sptjm | `#btn-print-document` | 121,47 | 702,31 | +327,31 px |
| 375 | pajak | `#regional-school-select` | 280 | 562,19 | +187,19 px |
| 375 | ro | `#regional-school-select` | 280 | 532,53 | +157,53 px |
| 375 | barekon/lam | `#regional-school-select` | 280 | 566,88 | +191,88 px |
| 375 | sptjm | `#regional-school-select` | 280 | 564,84 | +189,84 px |
| 375 | rekap | `#view-search` | 280 | 599,47 | +224,47 px |
| 375 | belanja | `#view-search` | 280 | 586,59 | +211,59 px |
| 375 | sidebar (semua tab) | label `PENGATURAN` (`.sidebar-settings`) | 94,25 | 405,13 | +30,13 px |
| 375 | sidebar (semua tab) | label `RESET EMAIL` | 45,02 | 380,52 | +5,52 px |

  Pada 1280 dan 900 **tidak ada** elemen di luar wadah scroll yang melewati viewport (0).
- **`.topbar`**: pada ≥1280 mulai di x=0 (lebar 1000 karena sidebar 280) tinggi 68; pada 900 mulai x=64 lebar 836; pada ≤600 (sidebar mendatar) topbar turun ke **y=105**, lebar 600,`bottom=173` — **perpotongan dengan `.content` = 0** (tidak saling menimpa). `.page-head` hanya nyata di tab bku/bhp (overlap 0); di tab lain `.page-head` = 0×0 (tersembunyi) sehingga angka "overlap" 68/173 adalah artefak elemen tersembunyi, bukan tumpang tindih nyata.
- **Temuan tambahan (sama seperti sesi ADMIN kecamatan, terkonfirmasi di kabupaten)**: pada 900 px `.page-head` melar **589 px** (`{x:80,y:84,w:804,h:589}`) sementara `.table-card` akun ini menyusut jadi **129 px** (bku & bhp) dan `.table-wrap` jadi 802×260 — tabel nyaris tak terlihat walau `docH` tetap 1000.

## SISA PEKERJAAN
1. Screenshot tambahan per tab pada 1280 px (prioritas 4) — **TIDAK dikerjakan** (anggaran langkah).
2. Logout — dilakukan di akhir sesi.


---

# PENUTUP — 2026-09-13 (konsolidasi)

Sapuan tiga akun (ADMIN KECAMATAN Purwadadi, SEKOLAH SD NEGERI BALEWINAYA, ADMIN KABUPATEN Subang)
sudah selesai: **132 rekaman angka** (48 + 44 + 40) + 51 screenshot, semuanya di folder ini.

Temuan dari ketiga sapuan sudah dikonsolidasikan dan ditulis berdiri sendiri di:

**`docs/arsip/AUDIT-RESPONSIF-2026-09-13.md`** → **§11.2** (peta cakupan) dan **§11.3** (temuan **G1–G10**).

Ringkas **G1–G10**:

- **G1** — label menu `#nav` hilang mulai ≤900 px (`font-size: 0`), dan **tidak satu pun** dari 13 tombol punya
  `title` atau `aria-label` di lebar mana pun → nama menu tak bisa dibaca sama sekali.
- **G2** — `arkas` (RKAS) dan `lam` (LAM BA REKON) memakai simbol ikon **yang sama persis** (`#i-file`);
  `barekon` memakai `#i-filesearch` yang serupa. Terverifikasi dari DOM di dua sapuan terpisah.
- **G3** — **DIBATALKAN**: klaim lama ".search-pill hilang di ≤900 px" salah; kelas itu **tidak ada di DOM**
  (0× di HTML, 0× di JS, hanya 8× di CSS → selektor mati).
- **G4** — bentuk sidebar terukur: 280 px (≥1280) → 64 px (900/768) → bilah mendatar 105 px (≤600);
  sasaran sentuh tombol 48×37 px (900) dan 44×40 px (≤600) — tinggi di bawah 44 px.
- **G5** — **BARU**: `email-reset-admin` & `pengaturan` (di `.sidebar-settings`, di luar `#nav`) **tetap**
  `font-size: 13.5px` di rel 64 px → label meluber keluar sidebar dan menimpa kartu tabel (terlihat di
  `kabupaten__sidebar__900.png` dan `kecamatan__sidebar__375.png`). Akun sekolah tidak terkena (0×0).
- **G6** — **BARU**: di ≤600 px `#btn-print-document`, `#view-search`, `#regional-school-select` melewati tepi
  viewport (hingga +329 px) sementara `scrollWidth − innerWidth = 0` → terpotong, tidak bisa dijangkau.
- **G7** — tabel `pajak` **3982 px** (kecamatan) / **3924 px** (sekolah) vs wadah 349–942 px; memperkuat temuan
  lama T1. `#view-wrap` `scrollHeight` 12.246 px pada `bku@900`.
- **G8** — `lam` `.doc-sheet` 8425,44 px tinggi; `sptjm` `.doc-sheet` `scrollWidth` 409 > `clientWidth` 347 → terpotong.
- **G9** — cacat **F2** (`page-head` 589 px → `table-card` 129 px pada 900 px) **tereproduksi di akun kabupaten**,
  jadi bukan kekhasan satu akun.
- **G10** — `#page-title` tertinggal: 7 dari 10 tab @375 menampilkan judul tab sebelumnya.

Belum ada perbaikan yang dikerjakan. Yang belum diukur: panel PENGATURAN AKUN, modal RIWAYAT, 360 px
(daftar sisa di §11.4 dokumen itu). Perbaikan G1/G2/G4/G5 wajib membuka kunci `public/style.css`
(zona beku seluruh-berkas).

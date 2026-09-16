# Audit Tata Letak Responsif — Temuan 2026-09-13

> **Status arsip per 2026-09-14:** temuan audit ini **bukan pekerjaan aktif** dan tidak dihitung sebagai status STEP 0–9. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa. Lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`.

**Status dokumen ini:** temuan selesai dicatat, perbaikan **belum dikerjakan** (arsip; menunggu keputusan pemilik karena menyentuh berkas zona beku).
**Tugas asal:** task 69 (*Verifikasi transisi responsif akun SEKOLAH & ADMIN di browser*) dan task 70 (*Bandingkan hasil dua akun & simpulkan titik rusaknya tata letak*).
**Lingkungan ukur:** aplikasi lokal `http://localhost:3000`, sidik jari kode = commit `781b1af`.
**Bukti mentah:** `docs/tests/evidence/responsif-2026-09-13/` (46 screenshot + 3 berkas angka + catatan berjalan).

---

## 1. Ringkasan satu layar

| | Akun SEKOLAH | Akun ADMIN Kecamatan |
|---|---|---|
| Kartu SALDO & PENERIMAAN | **tampil di 18/18 lebar** (BKU) & 7/7 (BHP) | **tidak pernah tampil, di lebar mana pun** |
| Kartu identitas sekolah | tampil di semua lebar, wajar | **muncul di ≤1100 px, hilang di ≥1201 px** (terbalik) |
| Kotak unggah PDF | tampil di semua lebar | tidak tampil (memang keputusan) |
| Scroll horizontal | tidak ada (`ovX=0` di semua lebar) | tidak ada (`ovX=0` di semua lebar) |
| Titik rusak | **tidak ditemukan** | **≤900 px: header melar 589 px → tabel terjepit 129 px; ≤760 px tabel hilang seluruhnya** |

**Jawaban tegas yang diminta audit** (kartu SALDO & PENERIMAAN pada ADMIN BKU/BHP di 1920 & 1400): **tidak tampil**, dan bukan karena lebar layar — kartunya `0×0` di **semua** lebar dari 375 sampai 1920. Sebabnya ada di kode, bukan di viewport (§4, F1).

**BATAS CAKUPAN — baca dulu sebelum memakai dokumen ini.**
- Temuan **F1–F6** (§4) berasal dari audit pertama dan hanya mencakup tab **BKU, BHP, RKAS**.
- **Sidebar pada lebar kecil** dan **seluruh tab lain** awalnya tidak pernah masuk scope tertulis. Keduanya **sudah disapu langsung** pada 2026-09-13 sore: 3 akun (ADMIN KECAMATAN Purwadadi, SEKOLAH SD NEGERI BALEWINAYA, ADMIN KABUPATEN Subang), 132 rekaman angka, 51 screenshot → hasil di **§11.2**, temuan **G1–G10** di **§11.3**.
- Yang **masih** belum diaudit: panel **PENGATURAN AKUN**, modal **RIWAYAT**, dan lebar **360 px**. Daftar sisa lengkap di **§11.4**.

---

## 2. Cara ukur

Harness disuntikkan ke halaman sebagai `window.__M()`; setiap `resize` dicatat ke `window.__rec`. Tinggi viewport dikunci 1000 px. Medan per rekaman:

| Medan | Arti |
|---|---|
| `iw` | lebar viewport (px) |
| `ovX` | `documentElement.scrollWidth − innerWidth` (overflow horizontal; 0 = aman) |
| `docH` | tinggi dokumen (0 = tidak ada scroll vertikal, dokumen lebih tinggi dari viewport) |
| `c1`, `c2` | kartu `#card-1` (SALDO) & `#card-2` (PENERIMAAN): `s` tampil, `w` lebar, `h` tinggi |
| `si` | `#school-info` (kartu identitas sekolah): `s`, `w`, `h`, `y` posisi atas |
| `ib` | `#import-box` (kotak unggah PDF): `s`, `w` |
| `pe` | `#panel-editor` tinggi |
| `kids` | kotak anak `#panel-editor` yang terlihat, ditulis `nama@<posisi atas>h<tinggi>` |
| `truncN` | jumlah teks terpotong (8 di semua rekaman — tidak berubah, jadi bukan temuan) |

Lebar yang disapu: 1920, 1700, 1500, 1400, 1280, 1200, 1100, 1024, 960, 900, 860, 800, 760, 700, 640, 600, 480, 375 (18 langkah) untuk BKU; 1920, 1280, 1024, 900, 760, 600, 375 (7 langkah) untuk BHP.

**Beda kecil antar sesi (jangan sampai salah baca berkas):** harness berubah sedikit antara sesi SEKOLAH dan sesi ADMIN.

| | Rekaman SEKOLAH | Rekaman ADMIN |
|---|---|---|
| Penanda "tampil" | `c1.shown`, `si.shown`, `ib.shown` | `c1.s`, `si.s`, `ib.s` |
| Medan tambahan | `vp` (tinggi viewport), `trunc` | `rowCount`, `rows`, `c2.s`, `kids` berisi |

Karena itu di seluruh dokumen ini: `shown` (sekolah) dan `s` (admin) diperlakukan sebagai hal yang sama.

---

## 3. Bukti yang sudah terkumpul (dan yang belum)

| Akun / tab | Screenshot | Data angka | Status |
|---|---|---|---|
| SEKOLAH — BKU | 18 | `sekolah__bku__measure.json` (18) | **lengkap** |
| SEKOLAH — BHP | 7 | `sekolah__bhp__measure.json` (7) | **lengkap** |
| ADMIN — BKU | 18 | `admin__bku__measure.json` (17; baris 1920 hanya ada screenshot + diagnosa LANGKAH B) | praktis lengkap |
| ADMIN — BHP | 2 (1920, 1400) | **tidak ada** | **belum lengkap** |
| ADMIN — RKAS | 1 (1920) | tidak ada | **belum lengkap** |

Catatan jujur: rekaman SEKOLAH tidak menyimpan `kids` (array-nya kosong) — harness menulis nama anak hanya pada sesi ADMIN. Karena itu tinggi `page-head` akun sekolah dihitung dari `si.y` (lihat §5), bukan diukur langsung.

Data siswa/baris saat pengukuran: ADMIN memuat **309 baris** pada tab BKU (`rows: 309` di `admin__bku__measure.json`); data BKU sekolah terisi dan kartunya menampilkan angka nyata (terlihat pada `sekolah__bku__1920.png`: SALDO 11.116.818, PENERIMAAN 70.775.000).

---

## 4. Temuan

### F1 — TINGGI — Kartu SALDO & PENERIMAAN tidak pernah tampil untuk akun ADMIN (BKU & BHP), di semua lebar

**Bukti angka.** `admin__bku__measure.json`: `c1.s=false, c1.w=0` dan `c2.s=false, c2.w=0` pada **17 dari 17** rekaman (1700 → 375). Diagnosa LANGKAH B pada 1920 melengkapi: `getComputedStyle(.cards-row).display === "none"`, `#card-1`/`#card-2` berukuran `0×0`.

**Bukti visual.** `admin__bku__1920.png` — tidak ada kartu ringkasan sama sekali; yang ada hanya judul, kotak pencarian sekolah, baris kosong lebar, lalu tabel. `admin__bhp__1400.png` — sama, tanpa kartu.

**Sebab di kode.**
- `public/app.js:2033` — untuk akun admin BKU/BHP, kartu ringkasan **dipindahkan** ke slot tata letak: `slotKartuRingkas.appendChild(kartuRingkas)` yaitu `#editor-import-slot`.
- `public/style.css:566` — tetapi aturan `#panel-editor.regional-editor-compact .cards-row { display: none; }` tetap berlaku, **karena `#editor-import-slot` juga berada di dalam `#panel-editor`**. Selektor itu memakai keturunan (descendant), jadi memindahkan elemen ke slot lain di dalam panel yang sama tidak melepaskannya dari aturan.

**Akibat.** Maksud pemilik 2026-09-13 — *"kartu SALDO & PENERIMAAN MENGGANTIKAN POSISI card unggah PDF di mode ringkas"* — **belum tercapai**. Commit `781b1af` (yang memindahkan baris kartu ke `#editor-import-slot`) belum menyelesaikan masalah; pengukuran di atas diambil **sesudah** commit itu.

**Catatan penting.** Sementara kartu SALDO/PENERIMAAN disembunyikan, kotak unggah PDF (`#import-box`) untuk admin justru diberi kelas `hidden` (`public/app.js:2044`) dengan alasan fungsinya pindah ke tombol toolbar. Jadi di mode ringkas admin, **keduanya tidak tampil** dan `#editor-import-slot` menjadi slot kosong permanen — yang lalu memicu F2.

---

### F2 — TINGGI — Pada ≤900 px, header akun ADMIN melar ±589 px sehingga tabel terjepit (≤800) lalu hilang (≤760)

**Bukti angka** (`page-head` tinggi, dan `table-card` tinggi; dari `kids`):

| `iw` | tinggi `page-head` | tinggi `table-card` | keterangan |
|---|---|---|---|
| 1700 | 51 | 841 | normal |
| 1400 | 71 | 821 | normal |
| 1200 | 97 | 801 | normal |
| 1100 / 1024 / 960 | 123 | 593 | normal (sudah bertumpuk) |
| **900 / 860 / 800** | **589** | **129** | tabel tinggal seperlima |
| **760 / 700 / 640** | **589–631** | **0 (tidak terlihat)** | **tabel lenyap** |
| 600 / 480 | 626 | 791 | muncul lagi (dokumen jadi bisa di-scroll) |
| 375 | 626 | 808 | muncul lagi |

**Bukti visual.** `admin__bku__900.png` — ruang kosong ±60–70% tinggi layar di antara judul dan tabel; kartu identitas terdorong ke bawah; hanya kepala tabel yang terlihat. `admin__bku__760.png` — **tidak ada tabel sama sekali**; hanya judul, pencarian, ruang kosong besar, dan kartu identitas di bawah. `admin__bku__375.png` — ±60–70% ruang kosong.

**Sebab di kode.** Dua aturan bertabrakan, dan yang salah menang:
- `public/style.css:571-576` — `@media (max-width: 900px) { .editor-head-row { align-items: stretch; flex-direction: column; } #editor-import-slot { min-width: 0; flex-basis: auto; } }`
- `public/style.css:569` — `#panel-editor.regional-editor-compact #editor-import-slot { flex: 0 1 520px; }`

Aturan 569 ber-**spesifisitas lebih tinggi** (2 id + 1 kelas) daripada `#editor-import-slot` di dalam media query (1 id), jadi `flex: 0 1 520px` **tetap menang di mode ringkas**. Begitu `.editor-head-row` berubah menjadi `flex-direction: column` pada ≤900 px (baris 572), **`flex-basis: 520px` berpindah dari lebar ke TINGGI** — slot setinggi 520 px walau isinya kosong (kartu SALDO/PENERIMAAN `display:none` oleh F1, kotak PDF berkelas `hidden`).

**Bukti aritmetika:** 520 (slot) + 18 (jarak `.editor-head-row`, `style.css:423`) + 51 (tinggi `.editor-head-copy`, nilai terukur pada 1700) = **589** — sama persis dengan tinggi `page-head` yang terukur di 900/860/800/760/700.

**Akibat.** `#panel-editor` tetap flex setinggi 100% dengan `min-height: 0`; `page-head` (auto) + `top-row` (auto) = 980 px dari 916 px yang tersedia, maka `table-card` (`flex: 1 1 auto; min-height: 0`) **menyusut sampai 0** pada 760/700/640. Karena `docH` juga tetap 1000 (= tinggi viewport) di lebar-lebar itu, **tidak ada scroll vertikal** — tabel bukan hanya tak terlihat, tetapi **tidak bisa dicapai**.
Perbandingan: pada akun SEKOLAH di 900 px, `si.y=163` → tinggi `page-head` hanya ±63 px. Jadi ledakan 589 px ini **khas akun admin**, bukan masalah lebar layar semata.

---

### F3 — SEDANG — Kartu identitas sekolah di akun ADMIN muncul justru pada lebar kecil dan hilang pada lebar besar (kebalikan dari yang dikehendaki)

**Bukti angka** (`si.s`): `false` pada 1700, 1500, 1400, 1280, 1200 — lalu `true` pada 1100, 1024, 960, 900, 860, 800, 760, 700, 640, 600, 480, 375.

**Bukti visual.** `admin__bku__1920.png` — tidak ada kartu identitas. `admin__bku__900.png` dan `admin__bku__760.png` — ada kartu putih berisi identitas **SD NEGERI BALEWINAYA** (NPSN, alamat, kabupaten, sumber dana).

**Sebab di kode.** Mode ringkas menyembunyikan seluruh baris atas (`style.css:565-567`, termasuk `.top-row`) **tanpa `!important`**, sedangkan di lebar kecil ada aturan yang memunculkannya kembali **dengan `!important`**:
- `style.css:4451-4457` dan `4587-4592` — `@media screen and (min-width: 761px) and (max-width: 1100px) { .top-row { display: grid !important; } }`
- `style.css:4494-4499`, `4613-4616`, `4756` — `@media (max-width: 760px) { .top-row { display: flex !important; } }`

`!important` mengalahkan `display:none` tanpa `!important` → baris atas beserta kartu identitas muncul kembali. Yang terlihat adalah kombinasi setengah jadi: kartu identitas **ada**, kartu ringkasan **tidak ada** (F1), kotak PDF **tidak ada**.

**Akibat.** Di mode agregat admin (banyak sekolah), layar menampilkan identitas **satu** sekolah seolah itu konteks seluruh kecamatan — berpotensi menyesatkan, dan inilah yang memakan 150–379 px tinggi di 375–1100 px.

---

### F4 — SEDANG — Ruang kosong besar & tabel tak terjangkau pada akun ADMIN (≤900 px)

Kelanjutan F1–F3: dengan header 589 px + kartu identitas, akun admin menyisakan **±60–70% layar kosong** pada 800–900 px dan 375–760 px (nyata di `admin__bku__900.png`, `admin__bku__760.png`, `admin__bku__375.png`). Pada 640–760 px tabel berakhir 0 px dan dokumen tidak bisa di-scroll (F2), jadi petugas **tidak punya cara** melihat datanya pada lebar itu.

Ini persis keluhan pemilik 2026-09-13 yang memicu "mode ringkas" ("kelihatan banyak ruang kosong"): mode ringkas memang **berhasil** menghapus ruang kosong di ≥1201 px, tetapi **gagal** di ≤1100 px (aturan `!important` F3) dan **malah menambah** ruang kosong besar di ≤900 px (F2).

---

### F5 — RENDAH — Akun SEKOLAH: tidak ada kerusakan tata letak; hanya ruang kosong kosmetik

18/18 lebar BKU dan 7/7 lebar BHP: kartu SALDO & PENERIMAAN selalu tampil dengan lebar sepasang yang sama, kartu identitas selalu tampil, kotak PDF selalu tampil, `ovX=0` di semua lebar (tidak ada scroll kiri-kanan).

| `iw` | `c1`/`c2` masing-masing | `#school-info` | `#import-box` | `docH` |
|---|---|---|---|---|
| 1920 | 189 | 1176 | 390 | 1000 |
| 1700 | 189 | 956 | 390 | 1000 |
| 1500 | 189 | 756 | 390 | 1000 |
| 1400 | 189 | 656 | 390 | 1000 |
| 1280 | 189 | 536 | 390 | 1000 |
| 1200 | 154 | 542 | 320 | 1000 |
| 1100 | 384 | 780 | 780 | 1000 |
| 1024 | 346 | 704 | 704 | 1000 |
| 960 | 314 | 640 | 640 | 1000 |
| 900 | 396 | 804 | 804 | 1000 |
| 860 | 376 | 764 | 764 | 1000 |
| 800 | 346 | 704 | 704 | 1000 |
| 760 | 326 | 664 | 664 | 1000 |
| 700 | 296 | 604 | 604 | 1000 |
| 640 | 266 | 544 | 544 | 1000 |
| 600 | 282 | 576 | 576 | 1572 |
| 480 | 222 | 456 | 456 | 1618 |
| 375 | 170 | 351 | 351 | 1632 |

Perubahan bentuk: dua kolom (identitas kiri, kartu+PDF kanan) untuk ≥1280 → bertumpuk satu kolom pada ≤1100. Sidebar menjadi ikon-saja pada ≤900. `docH` mulai melebihi viewport pada ≤600 (dokumen jadi bisa di-scroll — sesuai rencana `@media (max-width:600px)`).
Satu-satunya catatan: pada 1920 ada ruang kosong cukup lebar di antara kartu identitas (kiri) dan kolom ringkasan 390 px (kanan) — perkiraan visual 30–40% dari area atas. Ini kosmetik, bukan kerusakan, dan inilah yang tampaknya memicu permintaan "mode ringkas".

---

### F6 — INFORMASI — Kotak unggah PDF memang tidak muncul untuk akun admin

`ib.s=false, ib.w=0` di seluruh 17 rekaman admin. Ini **sesuai keputusan** (card unggah PDF dihapus untuk peran admin; fungsi pindah ke tombol toolbar), bukan cacat. Konsekuensinya yang perlu disadari: `#editor-import-slot` menjadi slot kosong permanen → bahan bakar F2. Sedangkan pada akun sekolah `ib` selalu tampil (390 → 320 → bertumpuk 780 → 351).

---

## 5. Titik rusak: ringkas per pita lebar (akun ADMIN)

Pita lebar di bawah ini sengaja disamakan dengan **breakpoint CSS yang benar-benar ada** di `style.css` (1200/1100, 900, 760), bukan dibagi rata.

| Pita lebar | Kartu SALDO/PENERIMAAN | Kartu identitas sekolah | Slot PDF | Bentuk tata letak | Temuan |
|---|---|---|---|---|---|
| ≥1201 px | tidak tampil | tidak tampil | tidak tampil | 2 kolom, rapat (ruang kosong terhapus) | **F1** |
| 1101–1200 px | tidak tampil | tidak tampil | tidak tampil | rapat; `page-head` 97–123 px | **F1** |
| 901–1100 px | tidak tampil | **tampil** | tidak tampil | `top-row` muncul kembali; `page-head` 123 px; tabel 593 px | **F1, F3** |
| **761–900 px** | tidak tampil | **tampil** | tidak tampil | **`page-head` 589 px**; tabel 129 px; ~60–70% layar kosong | **F1, F2, F3, F4** |
| **≤760 px** | tidak tampil | **tampil** | tidak tampil | **tabel 0 px & tidak bisa di-scroll**; kartu identitas 379 px | **F1, F2, F3, F4 (paling parah)** |

Di bawah 600 px dokumen berubah menjadi bisa di-scroll (sesuai `@media (max-width:600px)`), sehingga tabel muncul lagi di bawah — tetapi F1 dan F3 tetap berlaku.

Penyebab tunggal yang paling menentukan: **mode ringkas (`regional-editor-compact`) bertabrakan dengan aturan responsif berbasis `!important` dan dengan `flex-basis` yang ikut berubah arti saat arah flex berubah.** Semua temuan di atas adalah tiga wajah dari tabrakan yang sama.

---

## 6. Zona beku — apa yang harus dibuka sebelum memperbaiki

Semua perbaikan F1/F2/F3 **wajib menyentuh `public/style.css`**, dan berkas itu berstatus **zona beku seluruh-berkas** (terdaftar di `docs/tests/tools/frozen-zone-baseline.json` pada daftar `files`, bersama `public/index.html`, `lib/*`, dan `template/*`).

- `renderEditor` di `public/app.js:2007` **tidak** berada di salah satu dari 12 region yang dikunci (region app.js hanya 564-616, 1859-1880, 2259-2290, 2304-2345, 2393-2413, 2848-2861, 2983-2993) — jadi perubahan JS masih mungkin.
- Tetapi masalah intinya adalah **spesifisitas & `!important` di CSS**, dan itu **tidak bisa** diselesaikan dari JS tanpa menulis properti tata letak inline — yang justru dilarang oleh aturan pemilik (lihat memori `feedback/ui-no-change.md`: *"JANGAN menambahkan `style.width`, `style.flex`, `style.position`, atau properti layout inline"*).

**Kesimpulan:** memperbaiki tata letak ini berarti **membuka kunci `public/style.css`** (dengan persetujuan pemilik, lalu baseline direkam ulang) — persis seperti yang pernah dilakukan pada `lib/lifetime-quota-contract.js`. Perbaikan app.js saja tidak cukup.

---

## 7. Yang masih belum terukur

1. **ADMIN BHP — 5 dari 7 lebar belum disapu** (baru 1920 & 1400), dan **belum ada data angka sama sekali** untuk BHP admin. Karena `regionalEditor = admin && (bku || bhp)` (`public/app.js:2019`), secara kode BHP pasti berperilaku sama dengan BKU — tetapi ini **belum dibuktikan dengan pengukuran**, jadi jangan dipakai sebagai bukti sampai diukur.
2. **ADMIN RKAS — 900 px belum diambil** (baru 1920). Catatan dari 1920: pada RKAS mode ringkas **tidak** aktif (`arkas` tidak termasuk), sehingga kartu ringkasan **tampil** dan kotak PDF pun tampil — berbeda dari BKU/BHP. Perlu dikonfirmasi apakah itu memang yang diinginkan.
3. **ADMIN BKU 1920 — baris angka belum masuk `measure.json`** (hanya screenshot + diagnosa LANGKAH B). Isinya sudah diketahui, tapi belum tercatat dalam bentuk yang sama dengan lebar lain.
4. **360 px belum pernah diukur** (rencana menyebut jangkauan 1920 → 360; yang terkumpul berhenti di 375).
5. Satu pengamatan yang belum disimpulkan: pada `admin__bhp__1400.png` tabel berbunyi "Belum ada data" sedangkan pada BKU admin lebar yang sama ada 309 baris. Belum cukup bukti untuk menyebut ini cacat — bisa jadi sekolah terpilih memang belum punya data BHP. Perlu diuji ulang.
6. ~~Cakupan yang jauh lebih luas dan belum pernah masuk scope~~ → **sudah disapu 2026-09-13 sore** (sidebar + seluruh tab, 3 akun). Sisa yang belum: panel PENGATURAN AKUN, modal RIWAYAT, dan 360 px. Lihat §11.4.

---

## 8. Pertanyaan untuk diskusi

1. **Kartu SALDO & PENERIMAAN untuk akun admin: memang harus tampil atau tidak?**
   - Jika **harus** (menggantikan posisi card PDF di mode ringkas): kunci `public/style.css` harus dibuka, dan `style.css:566` perlu dipecah — `.cards-row` dikeluarkan dari daftar `display:none`, sementara `.top-row`/`.school-info` tetap disembunyikan pada ≥1201 px.
   - Jika **tidak perlu**: F1 bukan cacat, cukup dicatat; tetapi `#editor-import-slot` yang kosong (F2) tetap harus dibereskan.
2. **Apakah kartu identitas sekolah pantas tampil di akun admin?** Kalau tidak, aturan `!important` di 761–1100 px dan ≤760 px perlu dibatasi agar hanya berlaku untuk akun sekolah (mis. lewat penanda pada `body`), bukan untuk semua peran.
3. **`#editor-import-slot` untuk admin: masih dipakai atau tidak?** Isinya kosong permanen. Membiarkannya ada berarti harus memperbaiki `flex-basis`; tidak memakainya sama sekali berarti cukup tidak merendernya. Mana yang dipilih?
4. **Aturan `.top-row` saling bertumpuk.** Ada minimal enam blok `.top-row { display: … !important }` berserakan (4440-4620 dan 4730-4760) berlabel "FINAL …" — sisa pekerjaan lama. Perlu keputusan mana yang dipertahankan sebelum menambah perbaikan baru, supaya tidak menambah lapisan `!important` lagi.
5. **Perlu tidak menyapu 5 lebar ADMIN BHP + 900 px ADMIN RKAS + 360 px** untuk melengkapi bukti? Ini memerlukan server hidup, login akun admin, dan sesi browser — jadi butuh persetujuan pemilik sebelum dijalankan.
6. **Sidebar di lebar kecil: diperbaiki atau dibiarkan?** Semua temuan sidebar (G1, G2, G4, G5) ada di `public/style.css` yang **berstatus zona beku** → perlu izin membuka kunci sebelum dikerjakan. Tiga pilihan yang mungkin: (a) kembalikan nama menu dengan menambah `title` pada 13 tombol (`index.html`, bukan CSS) — paling murah, tidak menyentuh CSS; (b) betulkan aturan `font-size: 0` agar juga mengenai `.sidebar-settings` (G5) — wajib sentuh CSS; (c) ganti ikon kembar `arkas`/`lam` (G2) — sentuh `index.html` saja.
7. **G5 (label meluber di rel 64 px) tampaknya paling layak didahulukan** karena terlihat dengan mata dan menimpa area konten, sedangkan G1/G2 soal keterbacaan. Setuju urutan ini?
8. **G6 (elemen terpotong di ≤600 px: `#btn-print-document`, `#view-search`, `#regional-school-select`)** — elemen yang melewati tepi viewport pada 600/375 px: mau dibuat menyempit, atau memang sengaja dibiarkan (mis. tombol cetak toh diakses dari tempat lain)?
9. **`docs/CHECKLIST-RILIS.md:206` ("Uji dari telepon") mau diberi kriteria** supaya tidak jadi butir kosong lagi menjelang rilis?

---

## 9. Cara memeriksa ulang (tanpa mengarang)

Semua angka di dokumen ini berasal dari tiga berkas, tidak ada yang dihitung dari perkiraan:

```
docs/tests/evidence/responsif-2026-09-13/sekolah__bku__measure.json   (18 rekaman)
docs/tests/evidence/responsif-2026-09-13/sekolah__bhp__measure.json   ( 7 rekaman)
docs/tests/evidence/responsif-2026-09-13/admin__bku__measure.json     (17 rekaman)
```

Untuk membuktikan F2 dalam satu baris di browser (setelah lebar ≤900 px, akun admin BKU): periksa `getComputedStyle(document.querySelector('#editor-import-slot')).flexBasis` — bila bernilai `520px` dan `.editor-head-row` ber-`flex-direction: column`, maka `page-head` akan setinggi ±589 px.
Untuk membuktikan F1: `getComputedStyle(document.querySelector('#editor-import-slot .cards-row')).display` bernilai `none`.

---

## 10. Pemeriksaan silang yang sudah dijalankan

Diperiksa ulang secara programatis langsung terhadap tiga berkas angka (bukan dibaca ulang dari dokumen ini). Hasil: **semua lolos** untuk 20 pemeriksaan; yang paling menentukan dirangkum di bawah.

| Yang diperiksa | Hasil |
|---|---|
| `admin__bku__measure.json` berisi 17 rekaman | cocok |
| `c1.s=false`, `c1.w=0`, `c2.s=false`, `ib.s=false` di **semua** rekaman admin | cocok |
| `ovX=0` di semua rekaman admin dan sekolah | cocok |
| Deret tinggi `page-head` admin: 51,51,71,71,97,123,123,123,589,589,589,589,589,631,626,626,626 | cocok persis |
| Deret tinggi `table-card` admin: 841,841,821,821,801,593,593,593,129,129,129, lalu **kosong** di 760/700/640, lalu 791,791,808 | cocok persis |
| Pola `si.s` admin: 5 rekaman pertama `false` (1700–1200), 12 rekaman berikutnya `true` (1100–375) | cocok |
| Tafsiran format `kids` = `nama@<y>h<tinggi>` diuji lewat pencocokan `@y` anak `top-row` dengan `si.y` di setiap rekaman admin | konsisten di 12 rekaman ber-`si` tampil |
| `sekolah__bku__measure.json` berisi 18 rekaman; `c1.w = c2.w` di semua rekaman | cocok |
| `c1.shown`, `si.shown`, `ib.shown` = `true` di **semua** rekaman sekolah (BKU 18, BHP 7) | cocok |
| Kolom `docH` sekolah: 1000 di 15 lebar pertama, 1572 / 1618 / 1632 di 600 / 480 / 375 | cocok |
| Tabel akun SEKOLAH §4-F5 (c1/c2, `si.w`, `ib.w`) | cocok seluruh 18 baris |
| `sekolah__bhp__measure.json`: 7 rekaman, lebar 1920/1280/1024/900/760/600/375 | cocok |
| Jumlah screenshot: 18 + 7 + 18 + 2 + 1 = 46 | cocok |

Catatan kejujuran: pemeriksaan silang oleh sub-agen **verifikasi independen tidak dapat dijalankan** (permintaan verifikasi ditolak dua kali oleh sistem karena format paket tidak diterima). Karena itu pemeriksaan di atas dilakukan sendiri, langsung terhadap berkas sumber. Yang **tidak** bisa diperiksa dari berkas adalah tafsiran aritmetika 520 + 18 + 51 = 589 dan sebab-akibat CSS pada F2 — keduanya berstatus **tafsiran yang konsisten dengan semua angka**, dan baru menjadi fakta setelah diuji hidup di browser (§9).

---

## 11. Cakupan yang belum diaudit — dan jawaban atas "apa lupa masuk scope?"

> **PEMBARUAN 2026-09-13 (sore): celah ini sudah DITUTUP.** Setelah pemilik menunjuk tiga akun yang tersimpan di peramban (ADMIN KECAMATAN Purwadadi, satu akun SEKOLAH, satu ADMIN KABUPATEN), penyapuan sidebar + seluruh tab dijalankan langsung di `http://localhost:3000`. Hasil terukurnya ada di **§11.2** (peta cakupan) dan **§11.3** (temuan G1–G10). Satu klaim gue sendiri di versi awal §11.3 **terbantah** — lihat G3. Bukti mentah: `docs/tests/evidence/responsif-tab-lain-2026-09-13/`.

### 11.1 Jawaban langsung: ya, ini celah di scope tertulis

Bukan sekadar langkah yang terlewat. Scope audit ini tertulis di dua tempat, dan **keduanya sempit**:

| Sumber scope | Bunyinya | Yang tidak disebut |
|---|---|---|
| **task 69** | "Lebar viewport dikurangi perlahan (1920 → 360 px) pada akun sekolah dan akun admin kecamatan. Catat di setiap langkah: kartu SALDO/PENERIMAAN tampak atau tidak, lebar efektifnya, ruang kosong, card identitas, card unggah PDF, overflow horizontal." | **sidebar**, dan **daftar tab** |
| **scope di `ROLLING-FINDINGS.md`** | "…for account SEKOLAH then ADMIN. Report: screenshots per account/tab/width, per-width observations, breakpoint where layout breaks, and the firm answer about SALDO & PENERIMAAN cards on ADMIN BKU/BHP at 1920 & 1400." | kata "per tab" ada, tetapi **hasil yang dijanjikan hanya kartu SALDO/PENERIMAAN di BKU/BHP** |
| **task 70** | "Bandingkan pengamatan akun sekolah vs admin, tentukan pada lebar berapa tata letak mulai bermasalah dan apa penyebabnya di kode." | apa saja yang harus dibandingkan |

Bukti bahwa ini celah scope, bukan kelalaian eksekusi:

1. Daftar **"Remaining"** di `ROLLING-FINDINGS.md` (langkah 1–6) tidak pernah memuat sidebar maupun tab lain — jadi memang tidak pernah direncanakan.
2. Satu-satunya butir soal ponsel di seluruh dokumen proyek: `docs/CHECKLIST-RILIS.md:206` — `- [ ] Uji dari **telepon** — banyak sekolah akan memakai ponsel` → **belum dicentang**, tanpa kriteria, dan tidak terhubung ke audit ini.
3. Hasil lapangan sesuai: 46 screenshot hanya mencakup **BKU, BHP, RKAS**. Nol screenshot sidebar, nol pengukuran untuk tab lain.

### 11.2 Hasil sapuan langsung: peta tab × lebar (2026-09-13)

Dijalankan di `http://localhost:3000` memakai Chrome pengguna, **tiga akun, satu per satu** (sesi disimpan di cookie bersama, jadi tidak boleh paralel). Lebar 1920/1280/900/768/600/480/375 untuk sidebar; 1280/900/600/375 untuk tiap tab.

| Akun | Sidebar | Sapuan tab | Screenshot |
|---|---|---|---|
| ADMIN KECAMATAN Purwadadi | 7 lebar | **12 tab × 4 lebar = 48 rekaman** | 12 tab @375 + 3 tambahan |
| SEKOLAH — SD NEGERI BALEWINAYA (NPSN 20232585) | 7 lebar | **11 tab × 4 lebar = 44 rekaman** | 11 tab @375 |
| ADMIN KABUPATEN Subang | 7 lebar | **10 tab × 4 lebar = 40 rekaman** | 10 tab @375 |

Total **132 rekaman angka**. Berkas: `kecamatan__measure.json`, `kecamatan__sidebar_measure.json`, `sekolah__measure.json`, `sekolah__sidebar_measure.json`, `kabupaten__measure.json`, `kabupaten__sidebar_measure.json`, `ROLLING-FINDINGS.md`, plus 51 PNG di `docs/tests/evidence/responsif-tab-lain-2026-09-13/`.

| Tab | Kecamatan | Sekolah | Kabupaten |
|---|---|---|---|
| `bku`, `bhp`, `pajak`, `rekap`, `ro`, `belanja`, `barekon`, `lam`, `sptjm`, `bhp`, `unduh` | terukur 4 lebar | terukur 4 lebar | terukur 4 lebar |
| `arkas` (RKAS) | terukur 4 lebar (tabel 1480 px) | terukur 4 lebar (1480 px) | **tersembunyi** 0×0 — sesuai `app.js:1017` |
| `pengaturan` | terukur (menu terlihat) | 0×0 (disembunyikan untuk non-admin) | terukur (menu terlihat) |
| `email-reset-admin` | **terlihat** di akun ini | 0×0 | terlihat |
| Panel PENGATURAN AKUN, modal RIWAYAT | belum disapu | belum disapu | belum disapu |

**Koreksi atas klaim gue sebelumnya:** di versi pertama §11.2 tabel ini berbunyi "belum diaudit" untuk 10 tab — itu sudah tidak berlaku. Satu klaim juga gugur: kelas `.search-pill` **tidak ada di DOM** (G3).

**Pemeriksaan silang yang gue jalankan sendiri terhadap berkas angka** (bukan membaca ulang laporan): jumlah rekaman 48/44/40 benar; `overflowX = 0` di **semua** rekaman ketiga akun; `pageHead.h = 589` dan `tableCard.h = 129` pada kabupaten `bku@900`; `tableWrap.scrollWidth` PAJAK 3982 (kecamatan) & 3924 (sekolah); `docSheet` `lam` tinggi 8425,44; `docSheet` `sptjm` `scrollWidth` 409 > `clientWidth` 347; daftar elemen yang melewati viewport di kabupaten `@375`; dan ikon `arkas` = `#i-file` dari `kecamatan__sidebar_measure.json`.

### 11.3 Temuan sidebar & tab pada lebar kecil — HASIL UKUR

**G1 — TINGGI — mulai ≤900 px label menu `#nav` hilang total, dan tidak ada nama pengganti.**
- `public/style.css:1700` → `.nav-item span:not(.nav-ico) { display: none; }`
- `public/style.css:1702` → `#nav .nav-item { font-size: 0; gap: 0; }` (label menu adalah simpul teks, jadi dimatikan lewat ukuran huruf)
- **Terukur** (kecamatan `@900`, dari `kecamatan__sidebar_measure.json`): entri `arkas` → kotak tombol **48×37**, ikon **19×19** (`iconHref: "#i-file"`), teks "RKAS", `fontSize: "0px"`, kotak label **0×0** `visible:false`, dan `title: null` **serta** `ariaLabel: null`. Semua tombol `#nav` bernilai sama polanya di 900, 768, 600, 480, 375.
- Terukur juga pada SEKOLAH (900/768/600/480/375 → lebar teks 0) dan KABUPATEN (10 tombol `#nav` 48×37, `font-size 0px`).
- **Tidak satu pun** dari 13 tombol menu, di akun mana pun dan lebar mana pun, punya `title` atau `aria-label`. Bandingkan dengan tombol topbar yang punya keduanya (`index.html:339-341`, `346`, `358`).
- Menu yang terlihat: **13 pada kecamatan** (RESET EMAIL ternyata **tidak** disembunyikan untuk akun ini), **11 pada sekolah** (PENGATURAN & RESET EMAIL 0×0), **12 pada kabupaten** (13 terdaftar, `arkas` 0×0).

**G2 — TINGGI — `arkas` (RKAS) dan `lam` (LAM BA REKON) memakai simbol ikon yang sama persis.**

| Menu (`index.html`) | Ikon | Simbol |
|---|---|---|
| RKAS (`arkas`, baris 309) | `#i-file` | `index.html:18` |
| BA REKON (`barekon`, baris 315) | `#i-filesearch` | `index.html:21` |
| LAM BA REKON (`lam`, baris 316) | `#i-file` | `index.html:18` — **simbol yang sama persis** |

- **Terukur:** pada kecamatan `@900`, entri `arkas` melaporkan `iconHref: "#i-file"`; dua penyapuan lain (sekolah & kabupaten) melaporkan `arkas` dan `lam` sama-sama `#i-file`, dan `barekon` `#i-filesearch`.
- `#i-file` dan `#i-filesearch` berbagi bentuk dasar dokumen yang sama (`M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z` + polyline sudut yang sama); bedanya hanya `#i-file` punya dua garis teks, `#i-filesearch` punya kaca pembesar kecil.
- Ikon lain unik: folder, receipt, chart, clipboard, bag, pencil, box, download, gear, mail. Pada 19×19 px (`style.css:385-386`) tanpa label, RKAS / BA REKON / LAM BA REKON jadi "ikon kertas" yang praktis tak bisa dibedakan.
- *Catatan kejujuran:* pembaca gambar otomatis di sesi sebelumnya menyebut 11 ikon sidebar "semuanya unik" — itu **dibantah** oleh bukti DOM dari dua penyapuan terpisah.

**G3 — DIBATALKAN: klaim gue sendiri di versi pertama §11.3 salah.**
- Versi pertama menulis "kotak pencarian sidebar hilang di ≤900 px (`style.css:1705` → `.search-pill { display: none }`)". **Yang benar: `.search-pill` tidak ada di DOM.** Kelas itu muncul **0×** di `index.html` dan **0×** di `app.js`; ia hanya tersisa **8×** di `style.css` → **selektor mati**.
- Pencarian yang nyata memakai `input.search-input`. Untuk akun sekolah, `#editor-regional-school-select` ada di DOM tetapi `display:none` (memang khusus admin), sedangkan `#regional-school-select` **ter-render 280×34 px** — dan justru itu yang meluber (lihat G6).
- Jadi **tidak ada** kehilangan kotak pencarian di sidebar. Kalau elemen tak terpakai itu mau dibersihkan, itu pekerjaan kerapian, bukan perbaikan tata letak.

**G4 — TERUKUR — bentuk sidebar per pita lebar.**

| Lebar | Kecamatan | Sekolah | Kabupaten |
|---|---|---|---|
| 1920 / 1280 | kolom 280 px | kolom 280 px | kolom 280 px |
| 900 / 768 | kolom **64 px** | kolom 64 px | kolom 64 px |
| 600 | bilah mendatar, tinggi 105 px | bilah **600×56** px | bilah mendatar, tinggi 105 px |
| 480 / 375 | bilah mendatar, tinggi 105 px | bilah 375×**102 px, 2 baris** | bilah mendatar, tinggi 105 px |

- Sasaran sentuh tombol `#nav`: **48×37 px** pada 900/768; `44×40 px` pada ≤600 (`style.css:1893`). Tinggi 37–40 px ada **di bawah** ambang 44 px yang lazim dipakai untuk sasaran sentuh — belum diuji dengan jari, hanya angkanya yang tercatat.

**G5 — TINGGI, BARU — dua tombol di `.sidebar-settings` tetap menampilkan label di dalam rel 64 px, keluar dari sidebar dan menimpa area konten.**
- Terukur: pada 900 & 768, `email-reset-admin` dan `pengaturan` **tetap `font-size: 13.5px`** padahal seluruh `#nav` sudah `0px`. Di screenshot `kabupaten__sidebar__900.png` terlihat "RESET EMAIL" dan "PENGATU"(RAN) berdesakan di dasar rel, terpotong, dan menimpa sudut kiri-bawah kartu tabel; di `kecamatan__sidebar__375.png` keduanya terpotong di tepi kanan bilah mendatar.
- Sebab di kode: `#nav .nav-item { font-size: 0 }` (`style.css:1702`) hanya mengenai anak `#nav`, sedangkan kedua tombol itu berada di `.sidebar-settings` (`index.html:321-324`) — **di luar `#nav`**.
- Akun sekolah **tidak** terkena karena kedua tombol itu 0×0 (`app.js:1009` menyembunyikan PENGATURAN untuk non-admin, dan RESET EMAIL hanya untuk admin).

**G6 — TINGGI, BARU — di 375 px beberapa elemen melewati tepi viewport, tetapi halaman tidak bisa di-scroll, jadi isinya terpotong dan tidak bisa dijangkau.**
Angka mentah dari `kabupaten__measure.json` (kolom "kelebihan" = tepi kanan − lebar viewport):

| Lebar | Tab | Elemen | Lebar | Tepi kanan | Kelebihan |
|---|---|---|---|---|---|
| 375 | rekap | `input#view-search.search-input` | 280 | 599,47 | **+224,47** |
| 375 | belanja | `input#view-search` | 280 | 586,59 | **+211,59** |
| 375 | barekon | `button#btn-print-document.btn-outline` | 121,47 | 704,34 | **+329,34** |
| 375 | lam | `button#btn-print-document` | 121,47 | 704,34 | **+329,34** |
| 375 | sptjm | `button#btn-print-document` | 121,47 | 702,31 | **+327,31** |
| 375 | pajak | `select#regional-school-select.search-input` | 280 | 562,19 | +187,19 |
| 375 | ro | `select#regional-school-select` | 280 | 532,53 | +157,53 |
| 375 | barekon, lam | `select#regional-school-select` | 280 | 566,88 | +191,88 |
| 375 | sptjm | `select#regional-school-select` | 280 | 564,84 | +189,84 |
| 600 | barekon, lam | `button#btn-print-document` | 121,47 | 704,34 | +104,34 |
| 600 | sptjm | `button#btn-print-document` | 121,47 | 702,31 | +102,31 |

Pada **1280 dan 900 px: tidak ada** elemen yang melewati viewport. Dan `documentElement.scrollWidth − innerWidth = **0** di seluruh 132 rekaman ketiga akun` → halaman **tidak** bisa digeser ke samping, sehingga yang meluber benar-benar **terpotong**. Catatan: `#btn-print-document` berada di tepi kanan 704,34 px baik pada 600 maupun 375 → posisinya tidak ikut menyempit.

**G7 — SEDANG, TERUKUR — tabel jauh lebih lebar dari wadahnya.**
`#view-wrap` (`.table-wrap`) selalu `overflow-x:auto`, jadi geser kiri-kanan itu memang rancangan; yang jadi catatan adalah besarnya:

| Tab | `scrollWidth` tabel | `clientWidth` wadah (1280/900/600/375) |
|---|---|---|
| `pajak` | **3982** (kecamatan) / **3924** (sekolah), 3409 @375 | 942 / 802 / 574 / 349 → ±4–11× |
| `bhp` | 1536 (kecamatan), 1563 (kabupaten) | idem |
| `rekap` | 1565–1631 | idem |
| `belanja` | 1577–1619 | idem |
| `bku`, `arkas` | 1480 | idem |
| `ro` | 954–1001 | idem |
| `sptjm` | 410 | 349 → terpotong |
| `barekon`, `lam` | 349 | 349 → muat |

`pajak` memperkuat temuan lama **T1** (`scrollWidth` 3.913 vs `clientWidth` 1.582) — cacat yang sudah tercatat sejak 2026-09-11 dan belum dikerjakan. Tambahan: `#view-wrap` `scrollHeight` **12.246 px** pada `bku@900` (kabupaten) — seluruh baris dirender sekaligus, sejalan dengan temuan T3.

**G8 — SEDANG, TERUKUR — dokumen panjang dan satu terpotong ke samping.**
- `lam` `.doc-sheet`: **349 × 8425,44 px** @375 (dan 794×8451,09 @1280) → satu lembar setinggi >8.000 px.
- `sptjm` `.doc-sheet`: `scrollWidth` **409** > `clientWidth` **347** @375 → **terpotong horizontal** (kabupaten `clipped:true`, sekolah `clippedH:true`).
- `barekon` `.doc-sheet`: 349×1248,81 → muat. Tab lain tidak punya `.doc-sheet`.

**G9 — KONFIRMASI — cacat F2 (`page-head` 589 px) tereproduksi di akun KABUPATEN, bukan cuma kecamatan.**
- kabupaten `bku@900`: `pageHead = { x:80, y:84, w:804, **h:589** }`, `tableCard = { y:871, **h:129** }`, `tableWrap` clientHeight **260**, `ovX = 0`.
- kabupaten `bku@375`: `pageHead.h = **626**`, `tableCard.h = 772`.
- Artinya F2 (§4) bukan kekhasan satu akun atau satu role; ia muncul di setiap akun admin pada 761–900 px. Penjelasan kodenya tetap seperti §4 (F2): `flex-basis: 520px` di `style.css:569` berubah arti menjadi tinggi saat `.editor-head-row` jadi kolom.

**G10 — SEDANG, BARU (ketemu saat pengukuran, bukan soal tata letak) — `#page-title` bisa menampilkan tab yang salah.**
- kabupaten `@375`: pada **7 dari 10** tab (pajak, rekap, ro, belanja, barekon, lam, sptjm) `#page-title` masih berbunyi "BUKU KAS UMUM (BKU)" padahal `document.body.dataset.module` dan `.nav-item.active` sudah benar.
- kecamatan `@1280`: hal yang sama terjadi pada render pertama untuk `bku`/`bhp`.
- Ukuran modul aktif hanya sah diambil dari `dataset.module` / `.nav-item.active`, bukan dari judul.

### 11.4 Yang masih tersisa setelah sapuan ini

Daftar ukur versi pertama §11.4 **sudah dijalankan** (sidebar, `.nav-item` + `title` + `<use href>`, overflow halaman, `.table-wrap`, toolbar, `.topbar`, `.doc-sheet`, screenshot + berkas angka per tab/lebar). Sisa yang jujur belum ada:

1. **Screenshot per tab pada 1280 px** untuk ketiga akun — angkanya sudah lengkap di JSON, tinggal gambar pendukungnya.
2. **Panel PENGATURAN AKUN dan modal RIWAYAT** belum disapu sama sekali (keduanya bukan tab sidebar, jadi tidak ikut loop).
3. **360 px belum pernah diuji** — sapuan berhenti di 375 px.
4. **KABUPATEN: angka `.table-wrap` pada tab penampil tidak terbaca** (0×0) karena harness-nya memotret elemen panel editor; geser-kiri-kanan untuk tab penampil di akun kabupaten baru terbukti lewat akun kecamatan & sekolah.
5. **`.toolbar-right` tinggi 0 px** di semua kombinasi → "tombol meluber keluar kartu" tidak bisa dinilai lebih jauh; yang terbukti hanyalah `beyond=false`.
6. **`.sum-card`** hanya terlihat di tab `unduh` (3 kartu; 305,33×180 @1280, 258,66×180 @900, 281×180 @600/375). Kartu SALDO/PENERIMAAN tetap 0×0 di semua lebar — konsisten dengan F1.
7. **Belum ada pengukuran ulang setelah perbaikan**, karena belum ada perbaikan yang dikerjakan.

Catatan alat: `scripts/verify-v31-mobile.js` mengukur sebagian hal di atas (overflow halaman, tumpang tindih topbar, kotak `.icon-btn`, `.sum-card`, `.table-wrap`, toolbar) tetapi (a) sudah gagal sejak sebelum perubahan terakhir dan (b) **tidak menyentuh `.nav-item`/`.nav-ico`** — sehingga temuan G1/G2/G4/G5 tidak akan pernah tertangkap oleh skrip itu. Harness baru yang dipakai sapuan ini tersimpan sebagai `kecamatan__sidebar_measure.json` + `_measure_sidebar.js` / `_measure_tab.js` dan `kabupaten__sidebar_measure.json` + `probe_sidebar.js` / `probe_tabs.js` di folder bukti, jadi bisa dijalankan ulang.

---

## 12. Audit waktu boot — kenapa akun admin menampilkan layar "kosong / seperti memuat" lebih dulu

**Pertanyaan pemilik:** "pertama kali masuk tampilannya seperti ini (kartu identitas sekolah berisi tanda `-`, kartu SALDO: 0 dan PENERIMAAN: 0, kotak 'Belum ada file PDF' + tombol 'Ganti PDF', tabel kosong, 'Menampilkan 1 - 0 dari 0 baris') — kenapa harus begitu dulu di semua akun admin?"

**Jawaban singkat:** layar itu **nyata terlihat**, bukan kesan. Ia **bukan layar memuat yang dirancang**, melainkan **markah bawaan aplikasi versi akun sekolah yang kebetulan tampil** sementara jalur admin menunggu dua permintaan API. Yang menahannya adalah **`/api/admin/region/editor-schools` (7–13 detik)**, bukan proses render.

### 12.1 Yang benar-benar dilihat pengguna (terukur)

Diukur dengan sampler `setInterval` 50 ms pada jalur **login** (bukan reload), memakai Chrome pengguna:

| Akun | Shell tampil (tMs) | Mode ringkas + data masuk (tMs) | **Jeda** |
|---|---|---|---|
| ADMIN KECAMATAN Purwadadi | 46.140,1 | 56.900,6 | **10.760,5 ms (≈10,8 detik)** |
| ADMIN KABUPATEN Subang | 109.897,3 | 126.905,3 | **17.008,0 ms (≈17,0 detik)** |

Selama jeda itu, keadaan yang tercatat identik di kedua akun:

| Yang diukur | Nilai selama jeda |
|---|---|
| `.top-row` (induk kartu identitas + kartu ringkasan) | `display: flex` — **terlihat** |
| `.cards-row` (kartu SALDO & PENERIMAAN) | `display: grid` — **terlihat** |
| `#card-1` | "SALDO 0", kotak **189 × 86** (kecamatan: x 862, y 179) |
| `#import-box` | `display: flex` — **terlihat** |
| `#import-file` | "Belum ada file PDF" |
| `#btn-upload` | "Ganti PDF" |
| `#empty-note` | **terlihat**, teks: *"Belum ada data. Upload file PDF untuk memetakan baris secara otomatis."* |
| `#row-count` | "0 baris" · `tbodyRows = 0` |
| `#editor-regional-school-select` | ada, terlihat, **opsi kosong, nilai kosong** |

Inilah persis layar pada gambar yang dikirim pemilik. Menit terakhirnya pun sama: baris tabel pertama (309 baris kecamatan / 436 baris kabupaten) muncul **pada milidetik yang sama** dengan terpasangnya mode ringkas — bukan sebelumnya.

### 12.2 Rantai sebabnya di kode

1. `#app-shell` dibuat dengan `class="app-shell hidden"` (`index.html:297`) dan **satu-satunya** markah yang ada adalah **tata letak akun sekolah**. Tidak ada markah per-peran, dan tidak ada penyembunyian awal selain `hidden` pada shell itu sendiri.
2. `app.js:4688` `await fetch('/api/auth/me')` → `showLoggedIn()` melepas `hidden` (`app.js:1039-1040`). **Pada titik ini isi shell sudah tampil apa adanya**: kartu identitas berisi `-`, SALDO 0, PENERIMAAN 0, kotak PDF terbuka, tabel kosong.
3. `bootApplication()` menunggu `await fetch('/api/settings')` (`app.js:4660`) — panggilan ini **selalu 403** untuk akun admin (lihat §12.3), lalu lanjut.
4. `switchModule('bku')` (`app.js:4664`). Di sinilah intinya, `app.js:1563-1580`:

   - untuk **editor regional** (`isRegionalEditorUser() && (bku || bhp)`, `app.js:1565`) yang dipanggil adalah `loadRegionalEditorDataset(mod)` (`app.js:1575`),
   - dan `renderEditor()` **hanya ada di cabang `else`** (`app.js:1579`) — jadi untuk akun admin, `renderEditor()` **tidak dipanggil sama sekali** selama data belum datang.

   Karena mode ringkas (`regional-editor-compact`, `app.js:2028-2044`) dipasang **di dalam `renderEditor()`**, tata letak versi sekolah bertahan utuh sampai data tiba.
5. `loadRegionalEditorDataset` (`app.js:1696-1735`): menunggu `/api/admin/region/editor-schools` (memilih sekolah pertama otomatis, `app.js:1688-1692`) lalu `/api/admin/region/editor-dataset?npsn=…`, baru di ujungnya memanggil `renderEditor()` (`app.js:1728`) → mode ringkas terpasang **bersamaan** dengan baris tabel muncul. Itu sebabnya `.top-row` berubah menjadi `none` tepat pada detik data masuk.
6. **Tidak ada indikator memuat.** `showEditorLoading(mod)` (`app.js:1568`) hanya jalan kalau `previousModule !== mod` — pada jalur boot/login modulnya sudah BKU, jadi dilewati. Dan saat jalan pun penandanya hanya catatan "Memuat …" di dalam tabel, bukan penanda global.

### 12.3 Angka jaringan (dari `PerformanceResourceTiming`)

| Permintaan | Kecamatan | Kabupaten |
|---|---|---|
| `/api/admin/region/editor-schools` | **10.682,5 ms** (200) — 11.190,4 & 13.215,8 ms saat reload | **7.264,0 ms** (200) |
| `/api/admin/region/editor-dataset?npsn=…` | 13,0 ms (200) | **9.568,1 ms** (200) |
| `/api/auth/login` | 1.002,7 ms | 2.852,5 ms |
| `/api/admin/periods` | 1.602,6 ms | 844,2 ms |
| **`/api/settings`** | **403** (10,0 ms) | **403** (17,6 ms) |

Catatan: `first-paint` / `first-contentful-paint` hanya **128 ms** (kecamatan) dan **172 ms** (kabupaten), `loadEventEnd` 177,7 ms dan 141,2 ms. Jadi yang lambat **bukan** memuat halaman, melainkan **panggilan API setelahnya**. Tidak ada entri `longtask`, tetapi ada celah sampling 366,7 ms saat merender 309 baris → main thread terblok sesaat.

### 12.4 Temuan sampingan yang ikut ketahuan

| # | Temuan | Bukti |
|---|---|---|
| S1 | **`/api/settings` selalu 403 di setiap boot akun admin** (kedua akun, jalur login) | `responseStatus: 403` di dua berkas jaringan |
| S2 | **`editor-schools` dipanggil dua kali** pada jalur reload | 13.215,8 ms dan 11.190,4 ms di `boot-network-login.json` |
| S3 | Pada jalur **reload**, akun admin mendarat di modul **PENGATURAN AKUN**, bukan BKU, dan mode ringkas tetap `false` | laporan pengukur (`activeModule = "admin-account"`, `compact` `false` selama 77 detik). Pemeriksaan ulang gue atas berkas `boot-timeline-reload2.json` **tidak konklusif** (medan `activeModule`/`rowCountText` kosong pada sampel terakhir) — jadi ini **dilaporkan, belum gue konfirmasi ulang** |
| S4 | Selama boot, `#editor-regional-school-select` ada tetapi **tanpa opsi dan tanpa nilai** — jadi admin tidak bisa memilih sekolah selama penantian itu, padahal itu satu-satunya kendali yang relevan | sampel timeline |
| S5 | Catatan kosong berbahasa **akun sekolah** ("Upload file PDF untuk memetakan baris secara otomatis") ditampilkan kepada akun admin, yang di mode ringkas justru tidak punya kotak unggah PDF | `#empty-note` terlihat + `index.html:541` |

### 12.5 Dugaan gue dari membaca kode — mana yang benar, mana yang salah

| Dugaan | Putusan |
|---|---|
| Shell tampil sebagai tata letak sekolah sebelum peran diterapkan | **BENAR** (terbukti di mata + sampler) |
| Mode ringkas diterapkan lebih dulu di `renderEditor()` awal, lalu tertimpa | **SALAH** — `renderEditor()` tidak dipanggil di cabang admin (`app.js:1565-1575` vs `1579`), jadi mode ringkas baru ada setelah data datang |
| Isi tabel menunggu dua panggilan API | **BENAR**, dan yang dominan `editor-schools` (7–13 detik) |
| Tidak ada indikator memuat khusus fase boot | **BENAR** |

### 12.6 Opsi perbaikan (untuk didiskusikan, belum dikerjakan)

1. **Terapkan mode ringkas lebih awal**, yaitu pindahkan pemasangan `regional-editor-compact` (dan pemindahan kartu/PDF ke slot) keluar dari `renderEditor()` sehingga berjalan **sebelum** permintaan data — dampak: layar tata letak sekolah tidak pernah terlihat. Titik sentuhnya `public/app.js` **di luar** 7 region yang dikunci (fungsi terkait ada di baris 1540-1600, 1696-1735, dan 2007-2045 — ketiganya di luar region 564-616, 1859-1880, 2259-2290, 2304-2345, 2393-2413, 2848-2861, 2983-2993), jadi **tidak** perlu membuka kunci.
2. **Tambahkan penanda memuat yang jujur** untuk fase boot (mis. baris tabel berbunyi "Memuat data sekolah terpilih…" dan kartu ringkasan dalam keadaan memuat), menggantikan catatan "Upload file PDF…" yang menyesatkan. `showEditorLoading()` sudah ada (`app.js:1524-1541`) — bisa dipakai ulang untuk kasus boot.
3. **Perbaiki `/api/settings` 403** — panggilan itu selalu gagal untuk admin; entah izinnya dibetulkan atau panggilannya tidak perlu dilakukan untuk peran admin (S1).
4. **Hilangkan panggilan ganda** `editor-schools` dan pertimbangkan cache dalam satu sesi (S2).
5. **Betulkan tujuan mendarat setelah reload** agar konsisten ke BKU, bukan Pengaturan Akun (S3) — perlu dipastikan dulu apakah itu memang perilaku yang diinginkan.
6. **Beri `title`/`aria-label`** pada 13 tombol menu (temuan G1 §11.3) — dipasang **dari `public/app.js`**, bukan dengan mengedit `public/index.html`.
   - **KOREKSI atas ucapan gua sebelumnya:** gua sempat bilang "cukup edit `index.html`, jadi tidak perlu membuka zona beku". Itu **salah** — `public/index.html` juga **dikunci seluruh-berkas** (lihat `files` di `frozen-zone-baseline.json`). Yang benar: memasang `title`/`aria-label` dari `app.js` **bisa** dilakukan **tanpa** membuka kunci apa pun, dan pola itu sudah dipakai proyek ini untuk penggantian nama ARKAS→RKAS (penyesuaian di lapisan tampilan). Memori proyek juga sudah mencatat pengecualian yang disetujui pemilik: menambah `title` untuk tooltip tidak mengubah tampilan sebelum di-hover.

Poin 1 adalah yang paling langsung menjawab keluhan pemilik; poin 2 melengkapinya. **Tidak ada satu pun poin di atas yang butuh membuka kunci** — poin 1, 2, 3, 4, dan 6 semuanya lewat `public/app.js`/`server.js` di luar region yang dikunci. Yang **benar-benar** butuh kunci `public/style.css` adalah perbaikan tata letak F2/F3/G5 (lihat `docs/arsip/SCOPE-PERBAIKAN-UI-2026-09-13.md` UI-04, UI-05, UI-07).

### 12.7 Bukti & cara memeriksa ulang

Semua angka di §12 berasal dari folder `docs/tests/evidence/responsif-boot-admin-2026-09-13/`:

```
admin-kecamatan-purwadadi__boot-timeline.json   (3.001 sampel, interval 50 ms)
admin-kecamatan-purwadadi__boot-network.json
admin-kabupaten-subang__boot-timeline.json      (5.374 sampel)
admin-kabupaten-subang__boot-network.json
admin-kecamatan-purwadadi__boot-timeline-reload2.json
admin-kecamatan-purwadadi__boot-network-login.json
boot-sampler.js, analyze.js  (alat ukur, bisa dijalankan ulang)
*.png (4 per akun)
```

Pemeriksaan silang yang gue jalankan sendiri: jeda shell→mode-ringkas 10.760,5 ms (kecamatan) dan 17.008,0 ms (kabupaten) cocok dengan laporan pengukur; keadaan selama jeda (`top-row=flex`, `cards-row=grid`, `import-box=flex`, `SALDO 0`, `#empty-note` terlihat dengan teksnya, `0 baris`) cocok dengan gambar pemilik; durasi API 10.682,5 / 7.264,0 / 9.568,1 ms dan status 403 pada `/api/settings` cocok.

**Yang belum terukur dan jujur gue sebutkan:** akun **sekolah** sebagai pembanding tidak sempat diukur (kredensial sekolah tidak ada di daftar autofill yang tersedia saat itu, dan mencari sandi di berkas proyek dilarang). Skenario reload untuk **kabupaten** juga belum dikerjakan. Jadi pertanyaan "apakah akun sekolah juga begitu" **belum terjawab**.

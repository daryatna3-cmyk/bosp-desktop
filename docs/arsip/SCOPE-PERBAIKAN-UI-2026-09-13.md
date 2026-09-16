# SCOPE PERBAIKAN UI/TAMPILAN — 2026-09-13 (versi 2, setelah keputusan pemilik)

> **Status arsip per 2026-09-14:** dokumen ini adalah jejak scope, **bukan pekerjaan aktif**. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa (lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`). Frasa "masih terbuka / menunggu / belum dikerjakan" di bawah berarti terbuka **di dokumen ini**, dan hanya dibuka kembali bila pemilik memberi keputusan eksplisit.

**Dokumen ini berdiri sendiri.** Semua isi scope ditulis lengkap di sini; tidak perlu membuka dokumen lain untuk memutuskan. Rujukan berkas/baris kode hanya bukti, bukan instruksi.

**Versi 2** menerapkan keputusan pemilik 2026-09-13 dan hasil penyisiran seluruh dokumen proyek. Bagian **§1** berisi daftar status seluruh scope — tujuannya supaya scope yang sudah beres/dibatalkan/diabaikan **tidak diungkit lagi**.

---

## 0. Arti penanda

| Penanda | Artinya |
|---|---|
| **[KEPUTUSAN LU]** | Gua berhenti; tidak dikerjakan sampai lu memilih arah. |
| **[VERIFIKASI LU — HASIL]** | Boleh dikerjakan; **lu yang memeriksa hasilnya** karena mengubah yang lu lihat. |
| **[TANPA VERIFIKASI TAMPILAN]** | Perbaikan teknis, tidak mengubah tampilan. |
| **[BUTUH IZIN ZONA BEKU]** | Menyentuh berkas/region yang dikunci. Gua **tidak** boleh membuka kunci atas inisiatif sendiri. |
| **[DITUTUP]** | Sudah diputuskan selesai/dibatalkan/diabaikan — **jangan diungkit lagi.** |

**Yang dikunci seluruh-berkas (20):** 9 berkas `lib/*`, **`public/index.html`**, **`public/style.css`**, `public/account-settings.css`, `public/periode-resolver.js`, 6 `template/*.xlsx`.
**Region terkunci (12):** `public/app.js` 564-616, 1859-1880, 2259-2290, 2304-2345, 2393-2413, 2848-2861, 2983-2993; `server.js` 2249-2295, 2618-2639, 2663-2675, 2972-3064, 3563-3583.
**Yang melegakan:** `public/app.js` **tidak** dikunci seluruh-berkas. Jadi UI-01, UI-02, UI-13, UI-14, UI-15, dan UI-16 bisa dikerjakan **tanpa** membuka kunci.

---

## 1. STATUS SELURUH SCOPE — mana yang sudah beres / dibatalkan / diabaikan

Disusun dari penyisiran: `docs/arsip/STATUS-PEKERJAAN-BOSP.md` (bagian 1.4, 1.9, 1.10, BAGIAN 2, 3, 3B, 4, 6.1), `docs/arsip/VALIDASI-SCOPE-LAMA.md` (A–G), `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`, `docs/arsip/RENCANA-KERJA-BOSP.md`, `docs/CHECKLIST-RILIS.md`, `docs/SCOPE-GABUNGAN-BOSP.md` (keputusan K.x/J.x), `docs/arsip/PEMBERSIHAN-2026-09-10.md`, `BOSP-PROJECT-CANONICAL-PLAN.md`.
Jumlah per status: **BERES 104 · DIBATALKAN 20 · DIABAIKAN/DITERIMA 6 · DITAHAN 10 · TERBUKA 20 · MENUNGGU KEPUTUSAN 3.**

### 1.1 DITUTUP — jangan diungkit lagi (beserta bunyi putusannya)

Ini yang paling penting. Termasuk **lima item yang gue sendiri salah ungkit** di versi 1 dokumen ini.

| Item | Bunyi putusan | Sumber |
|---|---|---|
| **T1 — tab PAJAK perlu scroll kiri-kanan** | *"BUKAN cacat — konsekuensi isi: 28 kolom." / "Tidak ada tindakan."* | STATUS 1.9/1.10 |
| **T2 — REKAP BELANJA meluber 10 px** | Sudah **BERES** — selisih jadi 0 | STATUS, `69550ac` |
| **T4 — elipsis URAIAN di tab BHP** | *"SENGAJA — agar tinggi baris rata." / "Tidak ada tindakan."* | STATUS 1.10 |
| **T5 (STATUS) — label "Menampilkan X–Y dari N baris"** | **BERES**, label ikut bergulir | `f30a3e0`, `dcd4c36`, `62c885c` |
| **T6 — "Belum ada file PDF" padahal ada isi** | **BERES** | `4ccd27d` |
| **T7 — teks bawaan `#page-info`** | **BERES** (dianggap usang, tidak tembus) | `d2972f2` |
| **D1 / G.2.4 / K.6 — berkas PDF asli disimpan permanen** | *"DIBATALKAN — lu putuskan 2026-09-12."* | DAFTAR-BUTUH Bag. 3 |
| **E1 — pilihan sekolah terbawa antar tab** | *"Yang sekarang ini sudah sesuai dengan tujuan gua." / "BUKAN cacat, dan Bapak benar."* | VALIDASI G.1/G.2 |
| **E2 — pengesahan perubahan zona beku** | *"Sahkan."* (disahkan, aturan baru) | VALIDASI G.1.1 |
| **E4 — simpan hasil pembacaan template** | *"Batal untuk akun sekolah; untuk admin tunda."* | VALIDASI G.1 |
| **C5 / C.8a / PV-SA — unggah banyak berkas Kabupaten & Super Admin** | *"DIBATALKAN 2026-09-12 … card unggahnya diganti pungsi."* | SCOPE; STATUS 2.5 |
| **C6 / G.4 — "tab PAJAK lambat, sebab belum diketahui"** | *"premisnya terbantah"* (salah ukur, bukan cacat aplikasi) | VALIDASI C6 |
| **G.5 — akun sekolah unggah 2 berkas** | *"DIBUANG 2026-09-12. Tidak dikerjakan."* | SCOPE G.5 |
| **PAJAK-INDEP / RO-INDEP** | *"Dibatalkan."* | STATUS 2.6 |
| **BUG-B-F6 / K2 — isolasi state antar tab** | *"SENGAJA TIDAK DIKERJAKAN — pilihan sekolah dibiarkan mengikuti saat pindah tab."* | STATUS 3B |
| **D.9 — kolom BANK di REKAP BELANJA** | *"TIDAK DIKERJAKAN."* | SCOPE baris 40 |
| **J.4 — data lama ARKAS menggantung** | *"DITUTUP — pemilik sudah menghapus sendiri."* | SCOPE J.4 |
| **K3 / Bug C-b (konteks riwayat setelah refresh)** | **BERES**, diverifikasi pemilik | SCOPE K.8 |
| **K10.1 — Review Data** | *"Review Data DIBATALKAN."* | SCOPE K.11 (2026-09-13) |
| **C.1–C.7 (7 butir), Bagian D (6 butir), Bagian E (5 butir), A1–A7, LOCK-1–6, STEP-0–8, T3-A, T6a/T6b, T7, G.2.2a, G.2.2b, G.3, I.1, J.1–J.3, J.7, K.1, K.3–K.14, K.7, K.9.3–K.9.5, K.10.2–K.10.4, K.11–K.11.2, D.1–D.4, D.9, Pager/unduhan/kerapian, BUG-A/B/C-a/BUG-B-F3/F4/F5/X1/X2, PERF-B/C.1/C.2/D** | **BERES** (104 item) | STATUS BAGIAN 2 + VALIDASI A/B |
| **DAFTAR 1.3 — bukti unduh RKAS** | **BERES** — *bukti sudah ada* | SCOPE K.9.5 |

### 1.2 Koreksi gua: lima item yang gue salah ungkit di versi 1

| Yang gue tulis di versi 1 | Yang benar |
|---|---|
| UI-10 — "tabel PAJAK terlalu lebar, rapikan seperti BKU / pangkas kolom" | **T1 sudah diputuskan BUKAN cacat** (PAJAK memang 28 kolom — konsekuensi isi). Usulan "pangkas kolom" itu **menyesatkan**. Diganti jadi UI-18 sesuai perintah lu. |
| LAMA-01 — "card unggah SA & Admin Kabupaten, Review Data pernah dikerjakan lalu dibatalkan, jadi terbuka lagi" | **Review Data sudah DIBATALKAN** (K.11), dan pungsi card per peran sudah **BERES**. Tidak boleh diungkit lagi. |
| LAMA-07 — "mohon buktikan hasil unduh RKAS" | Sudah **BERES**, buktinya sudah ada. |
| LAMA-08 — "sel URAIAN BHP pakai elipsis" | **SENGAJA**, tidak ada tindakan. |
| LAMA-09 — "REKAP BELANJA meluber +10 px" | Sudah **BERES** (selisih 0), bukan item terbuka. |

### 1.3 DITAHAN (menunggu lanjutan, bukan dikerjakan sekarang)

| Item | Status | Catatan |
|---|---|---|
| **T3-B / LANGKAH 7** — simpan hasil ukur lebar kolom | DITAHAN | *"belum perlu"* |
| **T3-C / PERF-E / E3** — render tabel besar secara bertahap | DITAHAN | *"baru dipertimbangkan bila T3-A dan T3-B masih terasa berat"* → **kini lu setujui asal ukuran tabel tidak berubah (UI-11)** |
| **VALIDASI-C2 / ARKAS-DATA / BUG-B-CAK** — jalur data RKAS per sekolah di akun admin | DITAHAN | ditunda sampai pengujian memuat data ARKAS 56 sekolah |
| **K.9.2** — tampilan/badge PRO | DITAHAN | tunggu migrasi |
| **E4b** — simpan hasil baca template (admin) | DITAHAN | tunggu data 56 sekolah |

### 1.4 TERBUKA (benar-benar belum dikerjakan)

| Item | Catatan |
|---|---|
| **STEP 9 — rilis, keamanan, cadangan, deployment** | scope lama terakhir, sengaja paling akhir |
| **TOOLS-CLEAN / C4** — bersih-bersih `docs/tests/tools/` | kecil |
| **C7 / H.3 / SINKRON-ULANG** — bentuk status "perbaikan" saat sekolah sinkron ulang | bentuk (b) sudah dipilih, belum dikerjakan — **sebabnya (pemilik, 2026-09-15):** keputusannya sudah valid sejak 2026-09-12, tetapi didahulukan bug-bug yang muncul sesudahnya; scope ini terlewat lalu terlupakan, bukan karena ambigu |
| **PERF-A** — cache server | perlu restart server agar aktif di sesi berjalan |
| **D.5 / D.6** — uji e2e rekening koran sesi sekolah & verifikasi visual Bagian D | kecil |
| **E5 (sisa)** — penghubung hak akses PRO untuk unggah banyak berkas | admin kecamatan selain Purwadadi |
| **K.9.1 + DAFTAR 1.2** — migrasi kuota & PRO belum dijalankan; cara catat pembayaran belum diputuskan | **ditahan lu** |
| **I.2** — `DATASET_IMMUTABLE` dilaporkan sebagai HTTP 500 | cacat pesan |
| **I.3** — `Warning: TT: undefined function: 32` belum ditelusuri | — |
| **K.5.2** — lama masa berlaku PRO belum ditetapkan | **ditahan lu** |

### 1.5 Catatan konflik antar dokumen (dilaporkan apa adanya, tidak gua simpulkan)

1. **ARKAS jalur data per sekolah:** VALIDASI C2 bilang *"terbuka"*, SCOPE-GABUNGAN H.1 bilang *"ditunda"* → yang lebih baru **H.1**.
2. **BUG-B-F6:** STATUS 2.6 bilang DIBATALKAN, blueprint bilang PENDING → diselesaikan **STATUS 3B (K2)** sebagai "sengaja tidak dikerjakan".
3. **Review Data:** K.10.1 bilang SELESAI, K.11 bilang DIBATALKAN → yang lebih baru **K.11**.
4. **D1 penyimpanan PDF:** VALIDASI D1 bilang "dihidupkan lagi", DAFTAR-BUTUH bilang DIBATALKAN → yang lebih baru **DAFTAR-BUTUH versi keempat**.
5. **Tahap D / C.1:** blueprint bilang BELUM, SCOPE bilang SELESAI → **STATUS 3B (K1)**.
6. **Bug C-b:** blueprint bilang NOT STARTED → **SCOPE K.8** bilang BERES.
7. **E4:** VALIDASI E4 menyarankan batalkan, G.1 memutuskan "batal untuk sekolah, tunda untuk admin".

---

## 2. SCOPE PERBAIKAN UI — dengan keputusan lu

### UI-01 — Akun admin tidak boleh lagi menampilkan tata letak akun sekolah saat masuk
- **Masalah:** saat login, akun admin melihat kartu identitas `-`, **SALDO 0**, **PENERIMAAN 0**, kotak PDF, dan tabel kosong selama **10,8–17 detik**.
- **Bukti:** jeda 10.760,5 ms (kecamatan), 17.008,0 ms (kabupaten) dari `boot-timeline.json`.
- **Perbaikan:** terapkan mode ringkas **sebelum** menunggu data, bukan di dalam `renderEditor()` yang baru jalan setelah data tiba. Tidak ada ukuran/posisi baru.
- **Berkas:** `public/app.js` (fungsi di baris 1540-1600, 1696-1735, 2007-2045 — **di luar** region terkunci).
- **Zona beku:** tidak perlu. **Risiko:** rendah.
- **Kriteria selesai:** akun admin tidak pernah melihat kartu identitas / SALDO 0 / kotak PDF sejak halaman tampil sampai data masuk.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-02 — Penanda memuat yang jujur untuk akun admin — **KEPUTUSAN LU: USULAN DITERIMA**
- **Perbaikan:** pakai penanda memuat yang sudah ada (dipakai saat pindah tab) dan ganti kalimatnya untuk peran admin menjadi **"Memuat data sekolah terpilih…"**, menggantikan kalimat milik akun sekolah *"Belum ada data. Upload file PDF untuk memetakan baris secara otomatis."*
- **Berkas:** `public/app.js`, di luar region terkunci. **Zona beku:** tidak perlu.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-03 — Kartu SALDO & PENERIMAAN untuk akun admin — **KEPUTUSAN LU: TIDAK**
- **Keputusan lu:** kartu itu **tidak** ditampilkan untuk akun admin. Jadi temuan F1 (kartu `0×0` di 17 rekaman) **bukan cacat yang harus diperbaiki** — melainkan perilaku yang benar.
- **Konsekuensi yang tetap harus dibereskan:** slot tempat kartu itu dulu bersarang (`#editor-import-slot`) menjadi **slot kosong permanen** yang, pada ≤900 px, membengkakkan kepala halaman menjadi 589 px (lihat UI-04). Jadi UI-04 wajib dikerjakan meski UI-03 "tidak".
- **[DITUTUP]** (tidak ada kartu untuk admin) — sisa pekerjaannya dipindah ke UI-04 dan UI-17.
- [ ] diperiksa lu

### UI-04 — Kepala halaman melar 589 px di lebar 761–900 px (tabel terjepit lalu hilang)
- **Masalah:** pada 761–900 px, kepala halaman melar **589 px** (dari 123 px), tabel tinggal **129 px**; pada 640–760 px tabel jadi **0 px** dan **tidak bisa digulir**.
- **Bukti:** `pageHead.h` 123 → **589**; `tableCard.h` 593 → **129** → **0**. Tereproduksi di kecamatan **dan** kabupaten.
- **Sebab (terbukti):** aturan mode ringkas untuk slot kartu (2 id + 1 kelas) mengalahkan aturan responsif (1 id), sehingga cadangan lebar `520 px` berubah arti menjadi **tinggi** saat susunan jadi kolom. Angka cocok persis: 520 + 18 + 51 = **589**.
- **Perbaikan:** selaraskan kedua aturan agar cadangan ukuran tidak ikut berlaku saat susunan jadi kolom. Tidak ada ukuran baru.
- **Berkas:** `public/style.css`. **[BUTUH IZIN ZONA BEKU]** **Risiko:** sedang — aturan yang sama dipakai akun sekolah, wajib diuji ulang di sana.
- **Kriteria selesai:** pada 761–900 px tinggi kepala halaman kembali ≈123 px dan tabel bisa digulir sampai baris terakhir.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-05 — Kartu identitas sekolah tidak boleh tampil untuk akun admin di tab BKU & BHP — **KEPUTUSAN LU: SETUJU**
- **Masalah:** di akun admin, kartu identitas sekolah justru **muncul** di ≤1100 px dan hilang di ≥1201 px — kebalikan dari yang dikehendaki.
- **Keputusan lu:** **tidak boleh tampil untuk admin di tab BKU dan BHP.**
- **Perbaikan:** batasi aturan pemunculan kembali baris atas agar tidak berlaku untuk peran admin pada tab BKU/BHP.
- **Berkas:** `public/style.css`. **[BUTUH IZIN ZONA BEKU]** **Risiko:** sedang — wajib dipastikan akun sekolah tetap menampilkannya.
- **Kriteria selesai:** akun admin di tab BKU & BHP, lebar 375–1920 px, tidak pernah menampilkan kartu identitas sekolah; akun sekolah tetap menampilkannya.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-06 — Tombol menu tanpa nama di ≤900 px + ikon kembar
- **Masalah:** (1) mulai ≤900 px semua tulisan menu hilang dan **tidak satu pun** dari 13 tombol punya keterangan nama; (2) **RKAS dan LAM BA REKON memakai simbol ikon yang sama persis**; BA REKON hampir sama.
- **Perbaikan:** (i) pasang `title`/`aria-label` dari **lapisan tampilan** (`app.js`) — pola yang sudah dipakai untuk nama ARKAS→RKAS, dan memori proyek sudah mencatat pengecualian `title` yang disetujui lu; (ii) ganti ikon LAM BA REKON agar tidak kembar (juga dari lapisan tampilan, atau lewat `index.html` bila lu mau lebih rapi).
- **Zona beku:** opsi (i) **tidak perlu**; opsi (ii) ada jalan tanpa kunci.
- **Kriteria selesai:** pada 900 px, menahan tetikus di tiap ikon menu memunculkan namanya; RKAS dan LAM BA REKON dapat dibedakan.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-07 — Label grup bawah sidebar meluber dan menimpa konten
- **Masalah:** **RESET EMAIL** dan **PENGATURAN** tetap menampilkan tulisan di rel **64 px** → tulisan keluar dari sidebar, terpotong, dan **menimpa sudut kartu tabel**. Di 375 px terbaca "PENGATU".
- **Bukti:** pada 900 & 768 px seluruh tombol menu utama sudah `font-size: 0px` **sementara dua tombol itu tetap ukuran normal**; terlihat di 2 screenshot. Akun sekolah tidak terkena.
- **Perbaikan:** perluas aturan penyembunyian label yang sudah ada agar mencakup kedua tombol tersebut.
- **Berkas:** `public/style.css`. **[BUTUH IZIN ZONA BEKU]** **Risiko:** rendah.
- **Usul urutan:** kerjakan **paling awal** di Tahap 2 karena paling kelihatan.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-08 — Ukuran sasaran sentuh tombol menu — **KEPUTUSAN LU: TIDAK**
- **Keputusan lu:** tidak diubah (44×40 px pada ≤600 px dan 48×37 px pada 900 px dibiarkan apa adanya).
- **[DITUTUP]** — jangan diungkit lagi.
- [ ] diperiksa lu

### UI-09 — Elemen melewati tepi layar di ≤600 px — **KEPUTUSAN LU: DIKECILKAN**
- **Masalah:** halaman tidak bisa digeser ke samping, jadi elemen yang melewati tepi benar-benar terpotong.
- **Bukti (kabupaten @375):** tombol cetak **+329 px**, kotak cari REKAP SEMESTER **+224 px**, pemilih sekolah **+192 px**. Pada 1280 & 900 px: tidak ada.
- **Keputusan lu:** **dikecilkan** (dibuat menyempit/membungkus pada ≤600 px) supaya tidak terpotong.
- **Berkas:** kemungkinan besar `public/style.css`; titik pastinya gua tentukan setelah memeriksa. **[KEMUNGKINAN BESAR BUTUH IZIN ZONA BEKU]**
- **Kriteria selesai:** pada 375–600 px, `#btn-print-document`, `#view-search`, dan `#regional-school-select` tidak melewati tepi layar.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-10 — Tabel PAJAK — **[DITUTUP]**
- **Keputusan lama (T1):** *"BUKAN cacat — konsekuensi isi: 28 kolom." / "Tidak ada tindakan."*
- **Koreksi gue:** usulan "rapikan seperti BKU / pangkas kolom" di versi 1 dokumen ini **menyesatkan dan ditarik**. Diganti oleh UI-18 sesuai perintah lu.
- **[DITUTUP]** — jangan diungkit lagi.
- [ ] diperiksa lu

### UI-11 — Render tabel besar secara bertahap — **KEPUTUSAN LU: BOLEH, asal ukuran tabel tidak berubah**
- **Masalah:** seluruh baris dirender sekaligus; tinggi gulir dalam mencapai **12.246 px** pada BKU 900 px (dan PAJAK: `#row-count` "211 baris" tetapi **1.451** baris benar-benar dirender).
- **Keputusan lu:** boleh dikerjakan **selama tidak mengubah ukuran tabel**.
- **Catatan:** item ini sebelumnya berstatus DITAHAN (T3-C / PERF-E / E3); keputusan lu ini menghidupkannya dengan syarat.
- **Berkas:** `public/app.js` di luar region terkunci — perlu dipastikan. **Risiko:** sedang (mengubah cara render, bukan tampilan).
- **Kriteria selesai:** jumlah baris yang dirender sekaligus turun nyata, **dan** lebar/tinggi tabel serta lebar tiap kolom tetap sama persis seperti sebelum perubahan.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-12 — Lembar dokumen: LAM 8425 px, SPTJM terpotong — **KEPUTUSAN LU: USULAN DITERIMA**
- **Perbaikan:** SPTJM dibuat menyempit/melipat agar tidak terpotong (409 px isi vs 347 px wadah); LAM ditangani sesuai temuan.
- **Berkas:** kemungkinan `public/style.css`. **[KEMUNGKINAN BESAR BUTUH IZIN ZONA BEKU]**
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-13 — Judul halaman tertinggal menampilkan tab sebelumnya — **KEPUTUSAN LU: USULAN DITERIMA**
- **Masalah:** 7 dari 10 tab pada 375 px masih menampilkan judul tab sebelumnya.
- **Berkas:** `public/app.js` di luar region terkunci — perlu dipastikan.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-14 — `#view-title` bawaan berbunyi "Sheet" — **KEPUTUSAN LU: USULAN DITERIMA**
- **Masalah:** `<h2 id="view-title">Sheet</h2>` (`index.html:554`) masih apa adanya. Ini **belum** termasuk perbaikan T7 (T7 hanya `#page-info`). Bukan sekadar hiasan DOM: `app.js:768` memakai teks itu sebagai cadangan judul dokumen → bisa muncul sebagai "Sheet".
- **Perbaikan:** ganti dari lapisan tampilan (`app.js`) → **tanpa** membuka zona beku.
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-15 — Perbaikan teknis tanpa perubahan tampilan — **KEPUTUSAN LU: PILIH YANG AMAN**
- **Dua hal, dan gua pisahkan mana yang aman:**
  - **(a) AMAN — dikerjakan:** `/api/admin/region/editor-schools` **dipanggil dua kali** pada jalur muat ulang (11.190,4 ms & 13.215,8 ms). Cukup sekali, simpan untuk sesi itu.
  - **(b) BELUM AMAN — tidak disentuh dulu:** `/api/settings` mengembalikan **403** di setiap boot akun admin (10,0–17,6 ms). Aplikasi mengabaikannya tanpa error. Bisa jadi **memang disengaja** (pengaturan bukan untuk peran admin). Gua **tidak** akan mengubah izin sebelum dipastikan niatnya — perubahan izin bisa membuka data yang seharusnya tertutup.
- **[TANPA VERIFIKASI TAMPILAN]** untuk (a) — cukup gua laporkan.
- [ ] diperiksa lu

### UI-16 — Setelah muat ulang harus kembali ke tab terakhir — **PERMINTAAN LU**
- **Masalah sekarang:** setelah muat ulang, akun admin mendarat di **PENGATURAN AKUN**, bukan di tab terakhir yang sedang dibuka.
- **Permintaan lu:** setelah muat ulang, aplikasi **kembali ke tab terakhir sebelum muat ulang**.
- **Catatan penting agar tidak bentrok dengan keputusan lama:** *"pilihan sekolah dibiarkan mengikuti saat pindah tab"* sudah diputuskan **BUKAN cacat** dan **tidak boleh diubah** (E1, BUG-B-F6/K2). Jadi yang diingat adalah **tab/modulnya**, **bukan** memisahkan state antar tab. Gua jaga agar perilaku pilihan sekolah tidak berubah.
- **Berkas:** `public/app.js` di luar region terkunci. **Zona beku:** tidak perlu.
- **Kriteria selesai:** buka tab RO → muat ulang → tetap di tab RO (data sekolah yang sama seperti sebelumnya).
- **[VERIFIKASI LU — HASIL]**
- [ ] diperiksa lu

### UI-17 — Pindahkan kolom pencarian ke sebelah kanan — **PERMINTAAN LU** (menyertai keputusan UI-03)
- **Konteks:** karena kartu SALDO/PENERIMAAN **tidak** ditampilkan untuk admin (UI-03), ruang di kepala halaman menjadi kosong. Permintaan lu: **kolom pencarian dipindahkan ke sebelah kanan** — mengisi ruang itu alih-alih menyisakan tempat kosong.
- **Bacaan gua (tolong dikoreksi kalau salah):** yang dipindah adalah **kotak "Cari nama sekolah / NPSN…"** di kepala halaman editor akun admin, dari sisi kiri ke sisi kanan (sejajar dengan tempat yang dulu ditempati kartu/kotak PDF), pada tab BKU & BHP.
- **Yang belum jelas dan gua tidak menebak:** (a) berlaku hanya untuk admin, atau juga akun sekolah? (b) hanya pada lebar besar, atau semua lebar? (c) kotak pemilih sekolah (`#editor-regional-school-select`) ikut pindah atau tetap?
- **[KEPUTUSAN LU]** — konfirmasi tiga hal di atas sebelum gua kerjakan.
- [ ] diperiksa lu

### UI-18 — Samakan tabel admin dengan tabel sekolah — **PERINTAH LU** (pengganti UI-10)
- **Perintah lu:** *"sebelum berasumsi lu cek dulu semua tabelnya … kalau mau lu samakan antara admin dengan sekolah agar sama."*
- **Sudah dicek — hasil ukur AKUN ADMIN KECAMATAN @1920 px** (dari `admin-kecamatan__tabel-1920.json`, **angka gue verifikasi sendiri langsung dari berkasnya**):

| Tab | Tabel | `table-layout` | Jml kolom | Lebar total | Wadah | Perlu geser? | Kolom terlebar |
|---|---|---|---|---|---|---|---|
| BKU | `#data-table` | **fixed** | 10 | 1582 | 1582 | tidak | URAIAN 705,438 |
| BHP | `#data-table` | auto | 12 | 1582 | 1582 | tidak | URAIAN 466,391 |
| RKAS | `#data-table` | **fixed** | 12 | 1582 | 1582 | tidak | URAIAN 505,938 |
| PAJAK | `table` | auto | **28** | **3982,344** | 1582 | **YA (+2400)** | URAIAN/BELANJA 1018,922 |
| REKAP SEMESTER | `table` | auto | 16 | 1630,969 | 1582 | YA (+49) | sel grup 1629,969 |
| RO | `table` | auto | 8 | 1582 | 1582 | tidak | sel grup 1581 |
| REKAP BELANJA | `table` | auto | 16 | 1619,234 | 1582 | YA (+37) | BELANJA 333 |
| LAM BA REKON | `table.doc-table` | **fixed** | 3 | 684 | 1582 | tidak | NMRO 401 |
| BA REKON / SPTJM | — | — | — | — | — | tidak ada tabel terlihat | — |

  Lebar kolom tetap BKU (dipasang sebagai `width` pada header **dan** sel): NO 44, NPSN 79, TANGGAL 92, KODE KEGIATAN 119, KODE REKENING 124, NOMOR BUKTI 119, **URAIAN 705**, PENERIMAAN 96, PENGELUARAN 106, SALDO 96 → jumlah 1580, pas dengan wadah 1582. Tidak ada kolom yang dipaku (sticky) di tab mana pun.
- **Kesimpulan yang bisa gua pegang sekarang:**
  1. Tab yang `table-layout: **fixed**` — **BKU, RKAS, LAM** — sudah punya lebar kolom tetap, jadi **otomatis sama** di akun mana pun. Tidak ada yang perlu disamakan.
  2. Tab yang `table-layout: **auto**` — **BHP, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA** — lebarnya **mengikuti isi**, jadi bisa berbeda antar akun walaupun strukturnya sama. **Inilah sumber perbedaan admin vs sekolah.**
  3. PAJAK memang **28 kolom** — sesuai putusan lama, lebarnya konsekuensi isi, bukan cacat.
  4. **Cara "menyamakan" yang benar** (kalau lu mau): beri lebar kolom tetap seperti BKU pada tab-tab `auto` itu — bukan memangkas kolom. Ini **mengubah ukuran tabel**, jadi harus lu putuskan; dan tidak boleh dicampur dengan UI-11 (yang mensyaratkan ukuran tabel tidak berubah).
- **SUDAH SELESAI — kedua akun terukur @1920.** Akun sekolah: **SD NEGERI KORANJI (NPSN 20232932)**, Kec. Purwadadi; akun admin: ADMIN KECAMATAN Purwadadi (konteks SD NEGERI BALEWINAYA). Angka di bawah gua ambil sendiri dari kedua berkas JSON, bukan dari ringkasan pengukur.

| Tab | `layout` | kolom | lebar tabel ADMIN | lebar tabel SEKOLAH | selisih | perlu geser (admin / sekolah) | terlebar ADMIN | terlebar SEKOLAH |
|---|---|---|---|---|---|---|---|---|
| BKU | fixed | 10 | 1582 | 1582 | **0** | tidak / tidak | URAIAN 705,438 | URAIAN 705,438 |
| BHP | auto | 12 | 1582 | 1582 | 0 | tidak / tidak | URAIAN 466,391 | URAIAN 460,391 |
| RKAS | fixed | 12 | 1582 | 1582 | **0** | tidak / tidak | URAIAN 505,938 | URAIAN 505,938 |
| PAJAK | auto | 28 | 3982,344 | 3913,25 | **69,094** | **YA (+2400)** / **YA (+2331)** | URAIAN/BELANJA 1018,922 | Pajak BOS yang sudah disetor 1010,844 |
| REKAP SEMESTER | auto | 16 | 1630,969 | 1582 | **48,969** | **YA (+49)** / tidak | sel grup 1629,969 | sel grup 1581 |
| RO | auto | 8 | 1582 | 1582 | **0** | tidak / tidak | sel grup 1581 | sel grup 1581 |
| REKAP BELANJA | auto | 16 | 1619,234 | 1582 | **37,234** | **YA (+37)** / tidak | BELANJA 333 | BELANJA 333 |
| LAM BA REKON | fixed | 3 | 684 | 684 | **0** | tidak / tidak | NMRO 401 | NMRO 401 |

  **Judul kolomnya sudah SAMA di semua tab.** Diperiksa programatis satu per satu: `bku`, `bhp`, `arkas`, `pajak`, `rekap`, `ro`, `belanja`, `lam` → identik. PAJAK sempat terbaca "beda" hanya karena pembacaan terakhir sisi admin kosong; judul dari pembacaan admin yang berhasil sama persis dengan sisi sekolah. **Tidak ada kolom yang hanya ada di satu pihak.**
- **Kesimpulan yang bisa dipegang sekarang:**
  1. **Struktur tabel sudah sama** antara admin dan sekolah — jumlah kolom dan judul kolom identik di seluruh 8 tab yang punya tabel.
  2. Yang **berbeda hanya lebar piksel**, dan hanya pada tab `table-layout: auto` (BHP, PAJAK, REKAP SEMESTER, REKAP BELANJA). Sebabnya lebar mengikuti isi: pada REKAP SEMESTER akun admin menampilkan 38 baris sekolah sedangkan akun sekolah hanya barisnya sendiri, sehingga kolom nama sekolah lebih lebar di sisi admin (1629,969) → tabel jadi 1630,969 dan perlu geser **+49 px**.
  3. Tab `fixed` (BKU, RKAS, LAM) **sudah pasti sama** karena lebar kolomnya dipasang eksplisit — BKU URAIAN **705,438** di kedua akun, sama sampai tiga desimal. RO juga kebetulan sama.
  4. PAJAK: selisih **69,094 px** dan kolom terlebar pun berbeda, tetapi tetap **28 kolom** — sesuai putusan lama, lebarnya konsekuensi isi, bukan cacat.
  5. **Cara "menyamakan" yang tersedia** (menunggu keputusan lu): **(a)** beri lebar kolom tetap seperti BKU pada tab `auto` → lebar tabel dijamin sama di semua akun, **konsekuensinya ukuran tabel berubah** dan teks panjang bisa terpotong/melipat; **(b)** biarkan `auto` — struktur dan judul sudah sama, perbedaan lebar semata mengikuti isi.
- **Bukti:** `docs/tests/evidence/perbandingan-tabel-2026-09-13/` — `admin-kecamatan__tabel-1920.json` + `sekolah__tabel-1920.json`, 18 screenshot @1920 (8 admin + 10 sekolah), plus `ROLLING-FINDINGS.md`.
- **[KEPUTUSAN LU]** pilih (a) beri lebar kolom tetap pada tab `auto` supaya lebar tabel dijamin sama, atau (b) biarkan `auto` karena struktur dan judul kolom sudah sama.
- [ ] diperiksa lu

---

## 3. Ringkasan: mana yang menunggu lu

| Scope | Menunggu apa | Kapan |
|---|---|---|
| **UI-18** | Pilih **(a)** beri lebar kolom tetap pada tab `auto` supaya lebar tabel dijamin sama, atau **(b)** biarkan `auto` karena struktur & judul kolom sudah sama | **sebelum** dikerjakan |
| **UI-17** | Konfirmasi 3 hal: untuk admin saja atau semua peran; lebar berapa; pemilih sekolah ikut pindah atau tidak | **sebelum** dikerjakan |
| UI-01, 02, 04, 05, 06, 07, 09, 11, 12, 13, 14, 16 | Memeriksa hasil | **sesudah** dikerjakan |
| UI-15(a) | — | cukup laporan |
| UI-15(b), UI-03, UI-08, UI-10 | **[DITUTUP]** | tidak ada |

**Izin zona beku yang akan gua mintakan (terpisah, tidak sekaligus):**
1. `public/style.css` — dibutuhkan UI-04, UI-05, UI-07, UI-09, dan kemungkinan UI-12/UI-18.
2. `public/index.html` — **hanya** kalau lu memilih jalan "rapi" untuk ikon kembar (UI-06 ii) dan UI-14; keduanya punya jalan tanpa kunci.

**Tahap 1 — tanpa izin apa pun:** UI-01, UI-02, UI-13, UI-14, UI-15(a), UI-16, UI-06 versi lapisan tampilan.
**Tahap 2 — butuh izin `style.css`:** UI-07 dulu, lalu UI-04, UI-05, UI-09, UI-12.
**Tahap 3 — butuh keputusan lu:** UI-17, UI-18; lalu UI-11 (boleh, asal ukuran tabel tidak berubah).

---

## 4. Yang belum terukur

1. **Perbandingan tabel admin vs sekolah @1920 — SELESAI** (`sekolah__tabel-1920.json`, akun SD NEGERI KORANJI NPSN 20232932). Hasil lengkapnya di UI-18.
2. **Lebar 360 px** belum pernah diuji (berhenti di 375 px).
3. **Panel PENGATURAN AKUN** dan **modal RIWAYAT** belum disapu.
4. **Screenshot per tab @1280** belum ada (angkanya lengkap).
5. **Akun sekolah untuk masalah waktu boot** tidak diukur — menurut lu akun sekolah aman, jadi gua anggap tidak perlu.
6. Catatan keandalan saat mengukur tabel: server lokal beberapa kali mengembalikan **502** (`/api/admin/region/editor-dataset`) dan beberapa tab sempat tertahan di teks "Memuat …", sehingga pembacaan pertama kadang kosong — angka yang dipakai adalah pembacaan terakhir yang berhasil; pembacaan sebelumnya tersimpan di dalam JSON sebagai `earlier_measurement`.

---

## 5. Bukti mentah

| Isi | Lokasi |
|---|---|
| Audit tata letak + waktu boot (F, G, S + §11, §12) | `docs/arsip/AUDIT-RESPONSIF-2026-09-13.md` |
| Sapuan sidebar + semua tab (3 akun, 132 rekaman, 51 screenshot) | `docs/tests/evidence/responsif-tab-lain-2026-09-13/` |
| Audit waktu boot (timeline 50 ms + jaringan) | `docs/tests/evidence/responsif-boot-admin-2026-09-13/` |
| Perbandingan tabel (admin @1920, 8 tabel + 8 screenshot) | `docs/tests/evidence/perbandingan-tabel-2026-09-13/` |
| Sapuan pertama (BKU/BHP/RKAS, 46 screenshot) | `docs/tests/evidence/responsif-2026-09-13/` |
| Daftar berkas & region zona beku | `docs/tests/tools/frozen-zone-baseline.json` |

Belum ada satu pun perbaikan yang dikerjakan dan belum ada yang gua commit — semuanya masih catatan scope untuk lu periksa.

---

## 6. Bukti tambahan: sapuan lebar BERTAHAP untuk tabel (2026-09-13)

Permintaan pemilik: perkecil layar sedikit demi sedikit, lalu bandingkan temuan tabel antara **akun sekolah** dan **semua akun admin**. Bukan hanya 1920 px.

**Status: akun SEKOLAH selesai (14 lebar × 8 tab = 112 rekaman). Tiga akun ADMIN belum** — setelah keluar dari sesi sekolah, autofill peramban hanya berisi kredensial sekolah (`sdn_balewinaya@gmail.com`), tidak ada kredensial admin. Menunggu pemilik login akun admin satu per satu.
Bukti: `docs/tests/evidence/perbandingan-tabel-semua-lebar-2026-09-13/` (`sekolah__tabel-sweep.json`, 10 screenshot, `LAPORAN-PERBANDINGAN-TABEL.md`).
Angka di bawah gua tarik sendiri dari `sekolah__tabel-sweep.json` (bukan ringkasan pengukur). Akun: **SD NEGERI BALEWINAYA, NPSN 20232585**.

### 6.1 Akun SEKOLAH — pada lebar berapa tabel mulai perlu digeser kiri-kanan

| Tab | lebar tabel @1920 | mulai perlu geser pada | lebar minimum sebelum berhenti mengecil |
|---|---|---|---|
| BKU | 1582 | **1680 px** | 1480 (lalu geser, tidak mengecil lagi sampai 375) |
| BHP | 1582 | **1680 px** | 1535,61 |
| RKAS | 1582 | **1680 px** | 1480 |
| PAJAK | 3923,91 | **1920 px — sudah perlu** | 3923,91 (tetap dari 1920 sampai 375) |
| REKAP SEMESTER | 1589,55 | **1920 px — sudah perlu** | 1589,55 (tetap) |
| RO | 1582 | **1280 px** | 1001,33 (lalu geser) |
| REKAP BELANJA | 1604,56 | **1920 px — sudah perlu** | 1604,56 (tetap) |
| LAM BA REKON | 684 | **tidak pernah** | mengecil mulus sampai 319 |

Pola yang terlihat: tabel **mengecil dulu mengikuti wadah**, dan begitu mencapai lebar minimumnya tabel **berhenti mengecil lalu mulai digeser** — jadi pengguna tidak kehilangan data, tetapi harus menggeser kiri-kanan. Yang penting: wadahnya sendiri tetap pas (tidak ada overflow halaman, `page_overflow_px` = 0).

### 6.2 Perbandingan pada 1920 px (satu-satunya lebar di mana KEDUA sisi sudah terukur)

Angka sisi admin dari `admin-kecamatan__tabel-1920.json`, sisi sekolah dari `sekolah__tabel-sweep.json`. Wadah kedua akun = **1582 px**.

| Tab | ADMIN KECAMATAN | SEKOLAH | selisih lebar | perlu geser |
|---|---|---|---|---|
| BKU | 1582 | 1582 | **0** | tidak / tidak |
| BHP | 1582 | 1582 | **0** | tidak / tidak |
| RKAS | 1582 | 1582 | **0** | tidak / tidak |
| PAJAK | 3982,344 (geser +2400) | 3923,91 (geser +2341,91) | **58,434** | ya / ya |
| REKAP SEMESTER | 1630,969 (geser +48,969) | 1589,55 (geser +7,55) | **41,419** | ya / ya |
| RO | 1582 | 1582 | **0** | tidak / tidak |
| REKAP BELANJA | 1619,234 (geser +37,234) | 1604,56 (geser +22,56) | **14,674** | ya / ya |
| LAM BA REKON | 684 | 684 | **0** | tidak / tidak |

**Jawaban untuk gambar yang dikirim pemilik:** pada gambar itu (ADMIN KECAMATAN, tab BKU) kolom paling kiri sudah masuk ke luar layar karena jendela lebarnya **di bawah 1680 px** — dan itu berlaku **sama** untuk akun sekolah (BKU sekolah juga mulai perlu digeser di 1680 px). Jadi untuk BKU tidak ada perbedaan perilaku antara admin dan sekolah. Yang benar-benar **sudah perlu digeser bahkan di 1920 px** adalah **PAJAK, REKAP SEMESTER, dan REKAP BELANJA** — di kedua jenis akun, bedanya hanya seberapa jauh (lihat tabel 6.2).

### 6.3 Yang belum bisa disimpulkan (jangan dipakai sebagai dasar keputusan)

- Perbandingan **admin vs sekolah pada 1440, 1280, 1100, 1024, 960, 900, 800, 768, 640, 480, 375 px belum ada**. Untuk BKU/BHP/RKAS sisi sekolah sudah perlu geser di semua lebar ≤1680, tetapi sisi admin belum terukur di lebar-lebar itu.
- Perbandingan dengan **ADMIN KABUPATEN** dan **SUPER ADMIN** belum ada sama sekali.
- Angka tabel kecamatan/kabupaten pada sapuan pagi (1280/900/600/375) **tidak dipakai** di sini karena ada indikasi tabel belum terisi saat diukur (mis. PAJAK terbaca 942 px di 1280 tetapi 3982 px di 900). Lebih aman diukur ulang dengan skrip yang sama.

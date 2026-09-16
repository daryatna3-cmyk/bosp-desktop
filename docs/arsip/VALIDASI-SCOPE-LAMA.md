# VALIDASI SCOPE LAMA — dokumen mandiri

Tanggal: 2026-09-12 · Kode terakhir: `d180516`

> **Status arsip per 2026-09-14:** dokumen validasi ini adalah **jejak keputusan**, bukan pekerjaan aktif. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa (lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`). Judul bagian seperti "BENAR-BENAR BELUM DIKERJAKAN" menggambarkan keadaan **saat dokumen ini disusun**, dan sebagian besar sudah ditutup lewat keputusan pemilik 2026-09-12 (lihat bagian G).

## Cara pakai dokumen ini

**Dokumen ini berdiri sendiri. Tidak perlu membuka berkas lain untuk memutuskan apa pun.**
Semua isi scope aslinya sudah ditulis di sini, bukan sekadar ditunjuk nomor barisnya.

- Kalau Bapak cuma punya waktu sedikit: baca **Ringkasan** lalu **Bagian E** (5 butir keputusan).
  Bagian E sudah lengkap: apa masalahnya, kalau dikerjakan apa yang berubah, pilihan yang ada,
  akibat tiap pilihan, dan saran gua.
- Bagian **A–D** sudah selesai diputuskan dan disertai bukti — tidak perlu ditimbang lagi.
- **Rujukan ke halaman dokumen lain sudah gua buang seluruhnya** dari dokumen ini, supaya tidak ada
  yang perlu dibuka. Rujukan yang masih ada hanyalah ke **kode program** (nama berkas + nomor
  baris), karena itu bukti yang bisa diperiksa langsung.
- Alasan rujukan ke dokumen lain gua buang: saat menyusun ulang dokumen ini, dua rujukan baris yang
  gua tulis sebelumnya **sudah meleset** dari isinya — nomor baris bergeser setiap kali dokumen
  disunting, sehingga petunjuknya jadi salah dan malah membingungkan.

**Yang TIDAK ada di sini:** pekerjaan perbaikan kecil 2026-09-11/12 (kolom SALDO, label pager,
nama berkas, teks bawaan, klik pager). Itu scope tambahan dan sengaja dipisah supaya tidak
mengaburkan penilaian scope asli.

## Ringkasan putusan

| Putusan | Jumlah | Maksudnya |
|---|---:|---|
| **A. Sudah selesai — status di dokumen usang** | 7 | Sudah jalan dan terbukti; catatannya yang belum diperbarui |
| **B. Selesai, bukti tipis** | 6 | Jalan, tetapi catatannya tidak menyebut bukti apa pun |
| **C. Benar-benar belum dikerjakan** | 5 | Memang belum, sebabnya sudah pasti — C5 dibatalkan 2026-09-12 |
| **D. Terhalang** | 1 | Butuh hal yang belum ada (penyimpanan berkas) — **dihidupkan lagi 2026-09-12** |
| **E. Butuh keputusan Bapak** | 4 | Hanya ini yang menunggu putusan — E5 sudah dijawab lewat konsep PRO |
| **Ditutup 2026-09-12** | 2 | C5 dibatalkan; E5 sudah dijawab konsep PRO — keduanya tidak lagi menunggu keputusan |
| **Total audit awal** | **25** | |
| **Tambahan 2026-09-12** | 1 | Butir **C7** — belum pernah tercatat sebelumnya; lihat SCOPE-GABUNGAN-BOSP.md Bagian H |
| **Total terkini** | **26** | |

**13 dari 25 ternyata sudah selesai atau jalan.** Pending-nya sebagian besar lahir dari catatan
yang tidak diperbarui, bukan dari pekerjaan yang tertinggal.

---

# A. SUDAH SELESAI — STATUS DI DOKUMEN USANG (7)

## A1. Kecepatan pindah tab (Performa Tahap A, B, C.2)

**Apa ini.** Tiga optimasi kecepatan saat berpindah tab:

1. **Tahap A — di server.** Hasil pembacaan yang mahal disimpan sementara selama 30 detik: daftar
   sekolah, periode aktif, data transaksi regional, seluruh dataset riwayat, sheet DAFTAR SEKOLAH,
   dan hasil hitungan engine. Supaya tidak basi, dipasang **12 titik pembatalan** di setiap jalur
   yang mengubah data.
2. **Tahap B — di aplikasi.** Hasil tampilan disimpan per alamat, klik berulang tidak lagi
   mengirim permintaan bertumpuk, dan tab PAJAK/RO/dokumen tidak lagi menembak server dua kali.
3. **Tahap C.2 — hasil hitungan.** Hasil engine disimpan per sekolah + periode + versi template.

**Kalau ini jalan, yang Bapak rasakan:** pindah tab jauh lebih cepat. Tidak ada perubahan tampilan,
tidak ada perubahan angka, tidak ada perubahan hasil unduhan.

**Status sebenarnya: SUDAH SELESAI dan sudah diukur.**

| Bukti | Isi |
|---|---|
| Modul cache | `lib/regional-cache.js` ada, 109 baris |
| Cache engine | `computedForEntry` dipanggil lewat cache (`server.js:188–202`) |
| Commit | `361a090` ada di riwayat |
| Hasil ukur | Permintaan per pindah tab **2 → 1**; data editor BKU/BHP dingin **3.299 → 1.428 ms (−57%)**, hangat **4.898 → 18–574 ms (−88% s/d −99%)**; error console 0 |

**Kenapa tercatat "belum":** dokumen lama menulis *"belum ada kode performa yang ditulis"* — padahal
di **berkas yang sama** ada baris lain yang menulis *"TERPASANG"*. Satu berkas memuat dua status
yang berlawanan. Status itu sudah gua perbaiki.

## A2. Bug B — pager dan navigasi akun admin

**Apa ini.** Lima perbaikan pada navigasi akun admin:

1. Kolom pencarian tidak lagi terisi sendiri.
2. Nama sekolah yang sedang aktif dipindah ke sebelah judul tabel.
3. `/api/sheet/RO` tidak lagi melewatkan daftar sekolah.
4. Daftar sekolah tidak lagi menyusut saat berpindah halaman.
5. Pager baris dipisahkan dari pager sekolah (dua hal berbeda yang dulu saling menimpa).

**Kalau ini jalan, yang Bapak rasakan:** pindah halaman sekolah di akun admin tidak lagi mengacak
daftar sekolah.

**Status sebenarnya: SUDAH SELESAI.** Buktinya bukan catatan, tapi perilaku nyata yang gua ukur
langsung di aplikasi 2026-09-12: akun sekolah memakai pager baris (34 halaman), akun admin
kecamatan memakai pager sekolah dan tertulis `Menampilkan 1 dari 7 sekolah`.

## A3. Satu test yang dinyatakan gagal permanen

**Apa ini.** `test-stage1-ro-aggregate-contract` — pengujian otomatis untuk perilaku tab RO di akun
admin. Dulu dinyatakan akan gagal terus dan dicatat sebagai pekerjaan tertinggal, karena
menuntut penulisan kode tertentu yang saat itu sudah tidak ada.

**Status sebenarnya: SUDAH LULUS.** Gua jalankan langsung: keluar `0`, hasil
`Stage 1 RO aggregate/layout contract tests: PASS`. Perilaku yang dimaksud memang ada di kode
(`server.js:2736` dan `:2740`).

**Efek kalau dibiarkan:** satu pekerjaan yang sebenarnya tidak ada, terus dihitung sebagai
tertinggal. Sudah gua tutup.

## A4. Template PAJAK

**Apa ini.** Agar unduhan Excel PAJAK bisa jalan, dibutuhkan berkas template PAJAK. Dulu
tercatat terhalang karena template yang ada hanya berisi sheet PAJAK, sementara mesin unduhan
mewajibkan ada sheet BKU.

**Status sebenarnya: SUDAH SELESAI lewat jalur lain.** Tidak perlu memecahkan kendala itu —
unduhan memakai template gabungan **BKU + PAJAK + BHP**, sehingga mesin unduhan bisa dipakai apa
adanya. Bukti: `test-pajak-export` lulus **5/5**, dan tombol **Unduh Excel** ada di tab UNDUH.

## A5. Zona beku & audit role (C.7)

**Apa ini.** "Zona beku" adalah berkas dan bagian kode yang dianggap kritis dan dijaga agar tidak
berubah tanpa sengaja — antara lain definisi kolom, cara tabel digambar, dan seluruh jalur
unduhan/ekspor.

**Status sebenarnya: terbukti aman secara teknis.** Di setiap commit 2026-09-11/12, tiga penjaga
otomatis melaporkan: zona beku **UTUH**, tidak ada UI yang terbuka untuk role sekolah, dan setiap
perubahan punya keterangan cakupan role. Yang belum ada hanyalah **persetujuan Bapak** bahwa
perubahan zona beku itu memang diinginkan → **butir E2**.

## A6. Verifikasi tampilan hasil perubahan UI 2026-09-11

**Apa ini.** Perubahan UI yang perlu dilihat langsung di layar: kolom URAIAN, hilangnya kolom
AKSI, tab TEMPLATE, dan jendela unggah template.

**Kenapa dulu tertunda:** alasan tertulisnya *"server yang berjalan masih memakai kode lama"*.

**Status sebenarnya: alasannya sudah tidak berlaku, dan sebagian sudah gua verifikasi.** Server
sudah dijalankan ulang 2026-09-11, dan pada 2026-09-12 gua ukur langsung di browser:

| Yang diperiksa | Hasil terukur |
|---|---|
| Kolom URAIAN menyerap sisa ruang | ya — selisih gulir **0 px**, tidak ada scroll kiri-kanan |
| Kolom AKSI hilang | ya — tidak ada |
| Sel tabel bisa disunting | **tidak** — `isContentEditable` = `false` pada RKAS, BKU, dan BHP |

**Sisa yang belum gua periksa:** tab TEMPLATE dan jendela unggah template (khusus akun admin).

## A7. Bukti commit yang disebut dokumen

**Apa ini.** Dokumen menyebut banyak kode commit sebagai bukti pekerjaan.

**Status sebenarnya: 21 dari 21 commit yang disebut benar-benar ADA** di riwayat. Tidak ada bukti
yang dikarang. Jumlah pengujian otomatis sekarang: **61 berkas** (51 `test-*` + 10 `verify-*`).

---

# B. ~~SELESAI, TAPI BUKTINYA TIPIS (6)~~ — **SUDAH DIBUKTIKAN LANGSUNG DI APLIKASI 2026-09-12**

**Kesimpulan: 5 dari 5 butir TIDAK ada kendala.** Butir ke-6 (zona beku) ditutup lewat pengesahan
pemilik. Seluruh angka di bawah diambil langsung dari DOM aplikasi yang berjalan — bukan dari
dokumen. Diperiksa pada sesi `ADMIN_KECAMATAN` kecamatan Purwadadi, sekolah aktif
**SD NEGERI BLENDUNG (NPSN 20232597)**.

| Butir | Yang diukur | Hasil terukur | Putusan |
|---|---|---|---|
| Susunan data **BKU** | baris / kolom / kolom kosong total | **405 baris**, **10 kolom**, kolom kosong: **0** | tidak ada kendala |
| Susunan data **BHP** | idem | **161 baris**, **12 kolom**, kolom kosong: **0** | tidak ada kendala |
| Susunan data **RO** | idem | **283 baris data** (+1 judul +1 header), **8 kolom**, kolom kosong: **0** | tidak ada kendala |
| **UI BKU/BHP untuk admin** | apakah berisi data | BKU 405 baris, BHP 161 baris — keduanya berisi data nyata | tidak ada kendala |
| **Daftar sekolah saat pindah halaman** | keterangan pager sekolah, 3 kali pindah | **"1 dari 7" → "2 dari 7" → "3 dari 7" → "4 dari 7"** — angka **7 tetap**, tidak menyusut | tidak ada kendala |
| **Pager baris vs pager sekolah** | visibilitas + apakah elemen sama | `#page-info` tersembunyi, `#pager` tersembunyi, `#school-page-info` terlihat, `#school-pager` terlihat, **elemen berbeda**, **tidak tumpang tindih**, **tidak pernah terlihat bersamaan** | tidak ada kendala |
| **Penanda "Memuat" saat pindah tab** | apakah muncul + durasinya | **muncul** — "Memuat Data BHP…" tampil pada **29 ms**, hilang pada **143 ms** (**≈115 ms**) | tidak ada kendala |

**Catatan pengamatan (bukan keluhan, hanya supaya tercatat):**

1. Tepat setelah login, layar sempat menampilkan keterangan baris bergaya *"Menampilkan 1 - 16 dari
   405 baris"* beserta tombol 1/2/26. Setelah data regional penuh dimuat, seluruh 405 baris
   ditampilkan sekaligus dan pager barisnya tersembunyi. Jadi itu **kilatan sesaat** sebelum konteks
   regional aktif — bukan angka yang bertahan di layar.
2. Ada sisa pesan tersembunyi di DOM berbunyi *"Gagal memuat PAJAK: Sesi login tidak ditemukan."*
   Saat diperiksa, **tersembunyi** (tidak terlihat pengguna) — kemungkinan sisa dari render sebelum
   login.

### Catatan lama (riwayat — sudah tidak berlaku)

Yang ini jalan dan tidak ada keluhan. Masalahnya cuma **catatannya menyebut "selesai" tanpa
menyertakan bukti apa pun**, sehingga sulit dipercaya saat divalidasi. Tidak perlu dikerjakan
ulang — cukup dicatat bahwa buktinya tipis.

| Item | Apa ini | Kenapa lemah |
|---|---|---|
| Query & susunan BKU/RO/BHP | cara data BKU, RO, dan BHP diambil dan disusun | tidak menyebut bukti apa pun |
| UI BKU/BHP untuk admin | tampilan tab BKU dan BHP di akun admin | tidak menyebut bukti apa pun |
| Bug B Fase 3 | daftar sekolah tidak lagi menyusut | hanya menulis "verifikasi browser", tanpa berkas bukti |
| Bug B Fase 4 | pager baris dan pager sekolah dipisah | tidak menyebut bukti |
| Penanda "Memuat …" saat pindah tab | penanda bahwa data sedang dimuat | buktinya ada di bagian lain dokumen, tidak disebut di tempat klaimnya |
| Zona beku dipersempit | jumlah bagian terkunci dikurangi jadi lebih presisi | buktinya ada di bagian lain dokumen, tidak disebut di tempat klaimnya |

Untuk dua baris terakhir, buktinya **ada** — hanya tidak disebut di tempat klaimnya ditulis. Itu
kesalahan penulisan, bukan pekerjaan yang kurang.

---

# C. BENAR-BENAR BELUM DIKERJAKAN (6)

## C1. STEP 9 — persiapan rilis, keamanan, dan cadangan

**Apa ini.** Tahap terakhir sebelum aplikasi dipakai sungguhan. Enam pekerjaan, gua jelaskan
satu-satu dalam bahasa awam:

| Butir | Apa maksudnya | Kenapa perlu |
|---|---|---|
| **Backup / restore** | kemampuan menyalin seluruh data secara berkala, dan memulihkannya bila terjadi kesalahan atau kerusakan | sekarang kalau data rusak atau terhapus, belum ada cara resmi mengembalikannya |
| **RLS dan akses silang** | aturan di **dalam basis data** supaya satu sekolah tidak bisa membaca data sekolah lain | sekarang pembatasan hanya dilakukan di aplikasi. Kalau ada celah di aplikasi, data bisa tembus. RLS menutupnya dari lapisan bawah |
| **Session persistence lintas restart** | supaya sesi login tidak hilang saat server dijalankan ulang | sekarang setiap server di-restart, semua pengguna terpaksa login lagi |
| **Staging** | ruang uji terpisah dari yang dipakai sekolah | supaya perubahan bisa dicoba dulu tanpa menyentuh data sungguhan |
| **Soft launch** | peluncuran bertahap dulu ke sebagian pengguna | supaya kalau ada masalah, yang terdampak sedikit |
| **Production** | pemindahan resmi ke lingkungan yang dipakai sehari-hari | penutup seluruh rangkaian |

**Status: belum satu butir pun dikerjakan.** Ini memang disengaja paling akhir — menunggu tidak ada
scope lain. Sekarang scope lain sudah hampir bersih, jadi ini tinggal dijalankan.

**Yang gua butuh dari Bapak sebelum mulai:** butir-butir ini menyangkut data sungguhan dan hak
akses. Gua tidak bisa menentukan sendiri kebijakannya (siapa boleh memulihkan cadangan, seberapa
sering, dan siapa boleh mengakses apa).

## C2. RKAS — data per sekolah di akun admin

**Apa ini.** Di akun admin kecamatan/kabupaten, tab **RKAS** belum bisa memuat data milik satu
sekolah tertentu. Yang tersedia untuk admin baru BKU dan BHP.

**Kalau dikerjakan, yang berubah:** admin bisa membuka tab RKAS lalu berpindah sekolah dengan
pager dan langsung melihat RKAS sekolah itu. **Sekarang tidak bisa** — RKAS untuk admin hanya bisa
dilihat lewat riwayat.

**Akibat yang bisa Bapak rasakan sekarang:** di tab RKAS akun admin, pager muncul tetapi
**tidak berguna** — jumlah barisnya 0. Gua ukur di aplikasi: admin RKAS menampilkan **1 baris**
(itu pun cuma baris "Jumlah"). Jadi tombolnya ada tapi tidak memindahkan data apa pun.

**Kenapa belum:** dulu ditahan dengan alasan *"dikerjakan setelah unduhan Excel PAJAK selesai"*.
**PAJAK sudah selesai**, jadi alasan penahannya sudah hilang dan item ini sekarang terbuka.

**Bukti bahwa memang belum ada:**

| Pemeriksaan | Hasil |
|---|---|
| Aplikasi saat memuat editor regional | hanya memuat `bku` dan `bhp` — bukan `arkas` (`public/app.js:1446`) |
| `GET /api/admin/region/editor-dataset` (mode satu sekolah) | mengembalikan `bku`, `bhp`, `datasets`, `schools`, `selectedNpsn` — **tidak ada medan `arkas`** (`server.js:1730–1744`) |
| Jalur ARKAS untuk admin | hanya pengiriman/validasi, bukan penyajian |
| Jalur ARKAS per sekolah yang ada | hanya untuk akun sekolah (`server.js:1105`) |

## C3. Konteks riwayat hilang setelah halaman dimuat ulang

**Apa ini.** Saat Bapak membuka data dari **folder riwayat** (misalnya memilih berkas periode
Semester I 2026), aplikasi masuk ke "mode riwayat" — menampilkan data dari berkas yang dipilih,
bukan data terkini.

**Masalahnya.** Kalau halaman dimuat ulang (refresh) atau dibuka lagi, aplikasi **selalu kembali ke
data terkini**, dan pilihan periode dari folder riwayat tadi hilang. Bapak harus memilih ulang.

**Status sebenarnya: TERBUKTI BELUM DIPERBAIKI — sekarang ada bukti kodenya.** Catatan lama
menyebut *"user menyatakan sudah beres 100%"*, tetapi kode menunjukkan sebaliknya, bukan karena
salah paham:

| Pemeriksaan | Hasil |
|---|---|
| Apakah pilihan riwayat disimpan di aplikasi? | ya, ada dua nilai penyimpan: `historyGroupId` dan `historyGroupPayload` (`public/app.js:44–45`) |
| Apakah ikut disimpan ke penyimpanan browser? | **TIDAK.** Fungsi penyimpanan hanya menulis 12 medan: `meta, bku, bhp, files, uploadStatus, arkas, arkasMeta, arkasFile, derivedSnapshot, current, viewEdits, documentEdits, regionalStaged` (`public/app.js:473–494`) — kedua nilai riwayat **tidak termasuk** |
| Apakah ada tempat lain yang menyimpannya? | tidak. Seluruh titik penyimpanan hanya di `public/app.js` baris 475, 718, 731, dan 797 — tidak satu pun menyimpan konteks riwayat |

**Kesimpulan:** karena tidak pernah disimpan, setiap muat ulang **pasti** kembali ke data terkini.
Ini bukan dugaan.

**Kalau diperbaiki, yang berubah:** setelah refresh, Bapak tetap berada di periode/berkas riwayat
yang sama — tidak perlu memilih ulang. **Perbaikannya kecil** (menyertakan dua nilai itu ke isi
simpanan lalu memulihkannya saat aplikasi mulai).

**Catatan:** bagian lain dari bug ini — "tabel kosong setelah refresh" — sudah hilang sendiri dan
sudah terverifikasi, jadi tidak perlu dikerjakan lagi.

## C4. Bersih-bersih folder alat pengujian

**Apa ini.** Folder `docs/tests/tools/` menyimpan alat bantu pengujian. Sebagian masih dipakai,
sebagian lagi skrip sekali pakai dari sesi lama.

**Isinya sekarang 25 berkas.** Yang **wajib dipertahankan**:

| Berkas | Kenapa wajib |
|---|---|
| `frozen-zone.js` | penjaga utama: memeriksa zona beku utuh dan memeriksa batas role |
| `frozen-zone-baseline.json` | catatan pembanding zona beku; tanpa ini penjaganya tidak bisa bekerja |
| `bench-template.js` | alat ukur kecepatan pembacaan template |

Sisanya — `_skin.js`, `_sub_probe_*.js` (5 berkas), `audit-walk.js`, `extra.js`, `goto.js`,
`measure_step8.js`, `probe-walk.js`, `reflow_step8*.js` (3 berkas), `sa_sweep.js`, `skin_audit.js`,
`skin_probe.js`, `step8_probe.js`, `step8-check.js`, `step8-structure.js`,
`sub_measure_rekapbelanja*.js` (2 berkas) — adalah skrip pemeriksaan sekali pakai dari sesi
Agustus–September 2026.

**Kenapa belum dikerjakan:** penahannya sama — *"dikerjakan setelah unduhan Excel PAJAK selesai"*.
PAJAK sudah selesai, jadi sekarang terbuka.

**Kalau dikerjakan, yang berubah:** folder jadi rapi dan lebih mudah dipahami. **Risikonya:**
kalau salah hapus, alat yang masih dipakai bisa ikut hilang — jadi perlu didata ulang dulu
sebelum dihapus, bukan dihapus borongan.

## C5. Unggah banyak berkas sekaligus untuk Kabupaten dan Super Admin

> **DIBATALKAN 2026-09-12.** Rencana membuka unggah banyak berkas untuk **Kabupaten dan Super Admin**
> **tidak dilanjutkan.** Untuk kedua role itu card unggahnya diganti pungsi **Review PDF**, sehingga
> keduanya tidak memakai jalur unggah sama sekali — lihat `docs/SCOPE-GABUNGAN-BOSP.md` **G.2.2b**.
>
> Soal siapa yang boleh mengunggah banyak berkas **sudah dijawab oleh konsep PRO**: Purwadadi terbuka
> permanen, admin kecamatan lain terbuka **bila akunnya PRO** — lihat **E5** dan **G.1**. Sisa isi C5
> dipertahankan sebagai riwayat.

**Apa ini.** Fitur unggah **banyak berkas PDF sekaligus** — beberapa berkas diunggah bersamaan,
lalu sistem otomatis mengelompokkannya per sekolah.

**Keadaannya sekarang:** fitur ini **hanya bisa dipakai Admin Kecamatan.** Kabupaten dan Super
Admin masih **satu berkas per unggahan**.

**Kenapa:** ada pemeriksa di server yang mensyaratkan role **persis `ADMIN_KECAMATAN`** dan wajib
punya kecamatan (`server.js:960–967`). Role lain ditolak dengan kode **HTTP 403**. Pemeriksa ini
dipakai di empat jalur: `upload-correction`, `upload-multi`, `forward`, dan `sync-multi`.

**Kalau dibuka, yang berubah:** Kabupaten dan Super Admin bisa mengunggah banyak berkas sekaligus
seperti Kecamatan. **Risikonya:** ini mengubah **hak akses**, jadi tidak gua lakukan tanpa
keputusan Bapak → **butir E5**.

## C6. Penyebab tab PAJAK masih lambat — belum diketahui

**Apa ini.** Tab PAJAK masih lambat: pengambilannya memakan **718–3.124 ms** (idealnya ratusan
milidetik). Tab lain sudah tertolong oleh perbaikan kecepatan di A1, PAJAK belum.

**Yang sudah dipastikan: dugaan lama SALAH.** Dokumen lama menduga penyebabnya adalah pembacaan
berkas template. Setelah diukur langsung, **ternyata bukan** — pembacaan template hanya 36–188 ms,
terlalu kecil untuk menjelaskan 718–3.124 ms:

| Sheet | Baca ulang template | Menyalin hasilnya | Hemat bila disimpan |
|---|---:|---:|---:|
| PAJAK (1.502 baris) | 85,7 ms | 37,2 ms | hanya ~48 ms |
| BA REKON (26 baris) | 35,6 ms | 0,2 ms | 178× |
| RO (285 baris) | 187,5 ms | 2,2 ms | 85× |

**Jadi penyebab sebenarnya belum diketahui.** Perlu diukur dulu — tidak boleh ditebak.

**Kalau dikerjakan:** ditemukan sebab sebenarnya, lalu bisa diputuskan apakah masih bisa
dipercepat atau memang sudah mentok. Gua usulkan pengukuran dulu sebagai langkah pertama, karena
tanpa itu perbaikannya cuma menebak.

---

## C7. Status "perbaikan" saat sekolah sinkron ulang — ditemukan 2026-09-12

**Apa ini.** Kalau **sekolah sinkron ulang**, pemilik meminta statusnya menjadi **perbaikan** —
sehingga **tidak ada lagi alur kabupaten harus menunggu dari sinkron kecamatan**.

**Keadaannya sekarang:** permintaan ini **belum dikerjakan**, dan **belum pernah tercatat** di dokumen
mana pun sebelum 2026-09-12. Yang terjadi justru sebaliknya: sinkron ulang **mengembalikan status ke
`SYNCED`** (`supabase/phase3a-period-dataset.sql:140-141`), sehingga **kabupaten kehilangan akses**
sampai kecamatan meneruskan lagi.

**Catatan:** butir ini **di luar 25 butir audit awal** — ia muncul saat menelusuri alur status untuk
scope penyimpanan berkas PDF. Rincian lengkap, dua pilihan bentuk, dan dua temuan sampingan ada di
`docs/SCOPE-GABUNGAN-BOSP.md` **Bagian H**.

---

# D. TERHALANG (1) — D1 dihidupkan lagi 2026-09-12

## D1. Berkas PDF asli tidak tersimpan permanen — **DIHIDUPKAN LAGI 2026-09-12**

> **BERLAKU KEMBALI.** Butir ini sempat dibuang pagi 2026-09-12 — pemilik menyatakan tidak
> membutuhkan berkas PDF aslinya. Pada hari yang sama pemilik **membalikkannya**: ditetapkan scope
> baru agar **berkas PDF disimpan utuh** sehingga semua akun bisa membukanya — lihat
> `docs/SCOPE-GABUNGAN-BOSP.md` **G.2.4**. Penelusuran di bawah karena itu berlaku lagi, dan
> ditambah hal yang belum ditetapkan: tempat penyimpanan, siapa yang boleh membuka berkas mana,
> batas ukuran & masa simpan, serta penautan berkas ke dataset.

### Catatan penelusuran (berlaku)

**Apa yang Bapak minta.** Kartu PDF di tab UNDUH harus mengeluarkan **berkas PDF asli yang
diunggah akun sekolah**, bukan hasil cetak ulang.

**Kenapa belum bisa.** Setelah ditelusuri, berkas PDF-nya memang **tidak pernah disimpan**:

| Pemeriksaan | Hasil |
|---|---|
| Apa yang disimpan basis data | hanya **nama berkas** dan **sidik jari** isinya (`source_filename` + `source_hash`) — berkas PDF-nya sendiri **tidak disimpan** |
| Penyimpanan sementara di server | `pdfReviewStore` hanya ada **di memori** (`server.js:108`) — isinya hilang begitu server dimulai ulang |
| Cadangan terakhir | hanya mencari berkas di folder proyek `Contoh File Pdf/` dan `sample/` |
| Penyimpanan berkas (bucket) | **tidak ada sama sekali** di seluruh kode — tidak ditemukan satu pun pemakaian penyimpanan berkas |

**Akibat nyata:** PDF asli hanya bisa disajikan selama unggahannya masih ada di memori. Begitu
server dimulai ulang, berkasnya hilang.

**Yang dibutuhkan:** satu tempat penyimpanan berkas permanen (bucket), yang diisi setiap kali
sekolah mengunggah PDF. Ini **scope baru** dan perlu keputusan Bapak.

**Catatan pembersihan:** satu hal yang dulu tercatat terhalang sekarang sudah tidak — template
PAJAK (lihat **A4**). Untuk batch Super Admin dan Kabupaten, jawabannya bukan membuka akses
melainkan mengganti card unggahnya menjadi Review PDF — lihat **C5** dan **E5**, keduanya ditutup
2026-09-12.

---

# E. YANG BUTUH KEPUTUSAN BAPAK (4)

Hanya empat ini. Tiap butir gua tulis lengkap: apa masalahnya, kalau dikerjakan apa yang berubah,
pilihan yang ada, akibat masing-masing, dan saran gua.

Kalau Bapak tidak mau menimbang satu-satu, lompat ke **E.6 Jawaban cepat** di akhir bagian ini.

---

## E1. Pilihan sekolah terbawa antar tab (akun admin)

### Apa masalahnya

Di akun admin, saat berpindah tab, **sekolah yang sedang dipilih ikut terbawa**. Jadi kalau di tab
BKU Bapak memilih sekolah ke-2, lalu pindah ke tab PAJAK, di sana pun sudah berada di sekolah
ke-2 — kadang tanpa disadari.

Akibat paling kentara: keterangan di kaki tabel bisa berbunyi **"2 dari 6"** yang sebenarnya
**warisan dari tab sebelumnya**, bukan karena Bapak memilih di tab itu.

### Kalau dikerjakan, apa yang berubah

Setiap tab **membuka halaman pager sesuai konteksnya sendiri**, tidak mewarisi diam-diam. Pilihan
sekolah tetap satu konteks bersama (tidak terpecah per tab), hanya **penunjuk halamannya** yang
dihitung ulang saat tab dibuka. Jadi Bapak tidak kehilangan kemampuan berpindah sekolah — yang
hilang hanya kebingungan "kenapa sudah di halaman 2".

### Kenapa butir ini muncul sebagai pertanyaan

Dua catatan lama saling bertentangan: satu menulis **"PENDING — user belum membaca scope-nya"**,
satu lagi menulis **"sengaja tidak dikerjakan — permintaan user: pilihan sekolah dibiarkan
mengikuti saat pindah tab"**. Jadi sebenarnya Bapak pernah meminta supaya dibiarkan; pertanyaannya
apakah permintaan itu masih berlaku.

### Pilihan

| Pilihan | Akibat |
|---|---|
| **(a) Biarkan apa adanya** | Pilihan sekolah mengikuti antar tab seperti sekarang. Catatan resminya ditutup supaya tidak lagi terhitung sebagai pekerjaan tertinggal. Sisa risikonya: keterangan "2 dari 6" warisan masih bisa muncul dan membingungkan |
| **(b) Kerjakan versi tengah** | Pilihan sekolah tetap mengikuti (sesuai permintaan Bapak), tetapi penunjuk halaman **dihitung ulang saat tab dibuka**. Perubahan kecil di fungsi pindah tab. "2 dari 6" warisan hilang |

### Saran gua

**Pilihan (b).** Alasannya: (b) tidak melanggar permintaan Bapak — pilihan sekolah **tetap**
mengikuti antar tab. Yang diperbaiki hanya angka halaman yang menyesatkan. Ini juga persis yang
disarankan oleh catatan scope-nya sendiri: *"satu konteks bersama, tapi indeks pager di-derive
ulang dari konteks saat tab dibuka, bukan diwarisi diam-diam."*

---

## E2. Pengesahan perubahan zona beku

### Apa yang perlu disahkan

"Zona beku" adalah berkas dan bagian kode yang dijaga agar tidak berubah tanpa sengaja — definisi
kolom, cara tabel digambar, dan **seluruh jalur unduhan/ekspor**. Penjaganya membandingkan kode
sekarang dengan catatan pembanding (baseline).

Pada 2026-09-11, **catatan pembandingnya direkam ulang**, karena pekerjaan Bagian C memang
mengubah hal-hal yang dikunci:

| Berkas/bagian | Kenapa harus berubah |
|---|---|
| `lib/xlsx-ops.js` | dibutuhkan oleh C.4 (perbaikan sheet BKU & BHP kosong saat unduhan admin) |
| `public/index.html` | dibutuhkan oleh C.3 dan C.6 (read-only + jalur unggah template di tab PENGATURAN) |
| `public/style.css` | dibutuhkan oleh C.3 dan C.6 (gaya tampilan untuk keduanya) |
| 1 bagian di `public/app.js` | penanda sel tabel, dibutuhkan oleh C.3 |

### Kenapa ini jadi pertanyaan

Perubahan itu terjadi **lewat pelaksanaan, bukan karena Bapak menyatakan setuju secara eksplisit**.
Dokumen sendiri menulisnya begitu, dan menambahkan bahwa perubahan itu *"masih boleh ditinjau
ulang"*.

### Kalau disahkan, apa artinya

Penjaga zona beku tetap bekerja seperti biasa — ia membandingkan dengan catatan yang **baru**, jadi
perubahan tak sengaja setelah ini tetap akan tertangkap. Yang berubah hanya: untuk empat hal di
atas, pembandingnya bukan catatan lama lagi.

**Yang perlu Bapak putuskan:** setuju perubahan itu dipertahankan (disahkan), atau ditinjau ulang?
Kalau ditinjau ulang, konsekuensinya fitur C.3/C.4/C.6 harus dibongkar — dan itu fitur yang Bapak
minta sendiri (tabel tidak bisa disunting, unduhan admin berisi, unggah template di PENGATURAN).

### Saran gua

**Sahkan.** Perubahannya memang diperlukan oleh fitur yang Bapak minta, penjaganya tidak dilumpuhkan
(hanya catatan pembandingnya diperbarui), dan setiap commit sepanjang 2026-09-11/12 tetap lulus
pemeriksaan zona beku.

---

## E3. Merender tabel besar secara bertahap

### Apa ini

Sekarang, saat sebuah tab dibuka, aplikasi **membangun seluruh baris tabel sekaligus** — walau yang
terlihat di layar hanya sebagian. Contoh nyata: 826 baris menjadi **10.825 elemen** di halaman.

"Render bertahap" berarti: yang dibangun dulu hanya baris yang **terlihat**, sisanya menyusul saat
Bapak menggulir. Halaman jadi jauh lebih ringan untuk tabel besar.

### Angka yang relevan sekarang

| Tab | Jumlah baris | Waktu bangun tabel |
|---|---:|---:|
| BKU | 544 | 447 ms |
| BHP | 211 | 334 ms |

Angka itu **sudah termasuk pemuatan data**, dan sejak 2026-09-12 **klik pager tidak lagi membangun
ulang tabel** — jadi biaya ini hanya muncul saat pertama membuka tab, bukan saat berpindah halaman.

### Pilihan

| Pilihan | Akibat |
|---|---|
| **(a) Kerjakan sekarang** | Tabel besar lebih ringan saat dibuka. **Risikonya:** mengubah cara halaman menyimpan tabel, sehingga pencarian, cetak, dan penyorotan teks perlu diuji ulang seluruhnya |
| **(b) Tunda, ukur ulang setelah dipakai beberapa hari** | Tidak ada risiko. Kalau ternyata masih terasa berat, baru dikerjakan dengan angka yang lebih nyata |

### Saran gua

**Pilihan (b) — tunda.** Alasannya: bagian yang paling boros (klik pager membongkar seluruh tabel)
sudah dibereskan 2026-09-12, dan sisanya 334–447 ms itu termasuk pemuatan data — tidak buruk untuk
tabel ratusan baris. Mengubah cara tabel disimpan berisiko mengganggu pencarian dan cetak, yang
sekarang sudah berjalan baik. Lebih baik diukur ulang setelah dipakai beberapa hari.

---

## E4. Menyimpan hasil pembacaan template

### Apa ini

Setiap kali sebuah sheet dibuka, aplikasi membaca dan menafsirkan berkas template Excel. Usulnya:
hasil bacaan itu disimpan supaya tidak dibaca ulang terus-menerus.

### Hasil ukurannya sudah ada

| Sheet | Baca ulang template | Menyalin hasilnya | Hemat bila disimpan |
|---|---:|---:|---:|
| PAJAK (1.502 baris) | 85,7 ms | 37,2 ms | **hanya ~48 ms** |
| BA REKON (26 baris) | 35,6 ms | 0,2 ms | 178× (tapi cuma 0,2 ms) |
| RO (285 baris) | 187,5 ms | 2,2 ms | 85× (tapi cuma 2,2 ms) |

Angka "178×" dan "85×" terlihat besar, tetapi **nilai aslinya sangat kecil** — sepersepuluh
milidetik. Yang paling besar pun hanya menghemat ~48 ms, sementara PAJAK masih lambat
718–3.124 ms — jadi **bukan ini penyebabnya**.

### Pilihan

| Pilihan | Akibat |
|---|---|
| **(a) Kerjakan** | Hemat ~48 ms pada PAJAK. **Risikonya:** menyentuh pembacaan template yang dipakai juga oleh **jalur unduhan** — kalau salah, unduhan bisa terpengaruh |
| **(b) Batalkan** | Tidak ada perubahan. Penyebab lambat PAJAK dicari lewat pengukuran (lihat C6) |

### Saran gua

**Pilihan (b) — batalkan.** Untungnya kecil, sementara yang dipertaruhkan jalur unduhan. Ini juga
sudah pernah direkomendasikan dibatalkan sebelumnya setelah diukur.

---

## E5. Siapa yang boleh mengunggah banyak berkas sekaligus

> **SUDAH DIJAWAB — dan jawabannya bukan pilihan (a) atau (b) di bawah, melainkan konsep PRO.**
>
> Jawaban pemilik (lihat **G.1**, baris E5): unggah banyak berkas **terbuka permanen untuk Admin
> Kecamatan Purwadadi**, sedangkan **admin kecamatan lain terbuka kalau akunnya PRO**. Jadi ini
> **bukan** "biarkan hanya Kecamatan tanpa perubahan" seperti pilihan (a) — untuk kecamatan di luar
> Purwadadi fitur ini memang **di-gate PRO**.
>
> **Yang berubah pada 2026-09-12:** bagian *"Super Admin"* pada putusan itu **dicabut**. Super Admin
> dan Admin Kabupaten **tidak memakai jalur unggah sama sekali** — card unggahnya diganti pungsi
> **Review PDF** (`docs/SCOPE-GABUNGAN-BOSP.md` G.2.2b). Karena itu **pilihan (b) di bawah tidak
> berlaku** (tidak ada perluasan ke Kabupaten/Super Admin), dan butir ini **tidak lagi menunggu
> keputusan**. Sisa isi dipertahankan sebagai riwayat.

### Apa ini

Fitur unggah **banyak berkas sekaligus** sekarang hanya bisa dipakai **Admin Kecamatan**. Kabupaten
dan Super Admin masih satu berkas per unggahan. Penyebabnya pemeriksa role di server: hanya
menerima `ADMIN_KECAMATAN` yang punya kecamatan; selain itu ditolak **HTTP 403** (dipakai di empat
jalur unggah).

### Pilihan

| Pilihan | Akibat |
|---|---|
| **(a) Biarkan hanya Kecamatan** | Tidak ada perubahan. Bapak dulu memang memutuskan *"super admin abaikan saja dulu"* — kalau masih berlaku, catatannya tinggal ditutup |
| **(b) Perluas ke Kabupaten dan Super Admin** | Mereka bisa mengunggah banyak berkas sekaligus. **Risikonya lebih besar:** satu kali unggah bisa menulis data **banyak sekolah** sekaligus, jadi salah berkas berdampak lebih luas. Perubahan ini juga menyentuh **hak akses** |

### Saran gua

> **Usulan di bawah TIDAK dipakai.** Jawaban Bapak ternyata bukan pilihan (a) maupun (b), melainkan
> memakai **konsep PRO** — lihat catatan di awal E5 dan **G.1**. Isi ini dipertahankan sebagai riwayat.

~~**Pilihan (a) untuk sekarang — biarkan hanya Kecamatan**, lalu catatannya ditutup supaya tidak
terus terhitung sebagai pekerjaan tertinggal.~~ Kalau nanti memang dibutuhkan (b), gua sarankan
dikerjakan **setelah cadangan/pemulihan ada** — yaitu bagian dari STEP 9 (C1). Alasannya: membuka
unggah massal ke lebih banyak role tanpa kemampuan memulihkan data lebih berisiko daripada
untungnya.

---

## E.6 Jawaban cepat

> Tabel ini **usulan gua sebelum Bapak memutuskan** — dipertahankan sebagai riwayat. Hasil
> keputusannya ada di **G.1**; dua baris di bawah (E5 dan D1) sudah berbeda dari usulan ini.

Kalau Bapak setuju semua saran gua, cukup bilang **"setuju semua"**, dan gua akan:

| Butir | Tindakan |
|---|---|
| E1 | kerjakan versi tengah — penunjuk halaman dihitung ulang saat tab dibuka |
| E2 | sahkan perubahan zona beku |
| E3 | tunda, diukur ulang setelah dipakai beberapa hari |
| E4 | batalkan penyimpanan hasil bacaan template |
| E5 | ~~biarkan hanya Kecamatan, catatannya ditutup~~ — **jawaban Bapak berbeda**: Purwadadi terbuka permanen, admin kecamatan lain terbuka **bila akunnya PRO** (lihat G.1) |
| C1 | mulai STEP 9 setelah E1 dikerjakan |
| C3 | kerjakan perbaikan konteks riwayat (kecil) |
| C6 | ukur dulu penyebab lambatnya PAJAK |
| D1 | perlu keputusan terpisah: mau dibuatkan penyimpanan berkas permanen atau tidak → **dijawab: JANGAN dibuat**, ditegaskan lagi **2026-09-15** dengan *"tidak butuh penyimpanan berkas PDF"* |

Kalau ada yang mau Bapak ubah, sebut saja nomornya.

---

# F. CATATAN STATUS LAMA YANG SUDAH DIPERBAIKI

Supaya bisa diperiksa ulang — status yang gua ubah karena sudah tidak sesuai kenyataan.

| Di mana | Isi lama | Isi baru | Dasarnya |
|---|---|---|---|
| Ringkasan tahap | Bug B pager "belum dikerjakan" | **selesai** | A2 |
| Ringkasan tahap | "performa C.1, D, E BELUM" | **C.1 dibatalkan · D selesai · E menunggu keputusan** | A1, E3, E4 |
| Diagnosa performa | "belum ada kode performa yang ditulis" | **selesai untuk A, B, C.2** | A1 |
| Catatan test | test RO "dibiarkan gagal" | **lulus** | A3 |
| Catatan test | "test mengikuti desain lama, perlu diselaraskan" | **tidak berlaku lagi** | A3 |
| Daftar verifikasi | 3 butir menunggu verifikasi | **2 butir tertutup, 1 naik jadi butir keputusan** | A6, E5 |
| Template PAJAK | "terhalang" | **selesai lewat jalur lain** | A4 |
| Verifikasi UI Bagian C | "belum, karena server masih kode lama" | **sebagian sudah diverifikasi** | A6 |

Selain itu, supaya scope asli tidak bercampur dengan perbaikan kecil:

- `docs/SCOPE-GABUNGAN-BOSP.md` **Bagian F** diberi penanda tegas: **TAMBAHAN — bukan bagian dari
  scope asli, lewati saat memvalidasi scope lama.**
- `docs/arsip/STATUS-PEKERJAAN-BOSP.md` Bagian 8–11 ditandai **TAMBAHAN**; Bagian 1–7 adalah latar audit.
- **Dokumen ini** adalah tempat validasi scope lama. Tidak perlu membuka yang lain.

---

# G. KEPUTUSAN BAPAK 2026-09-12 + HASIL AUDIT

## G.1 Ringkasan keputusan

| Butir | Keputusan Bapak | Tindak lanjut |
|---|---|---|
| **E1** | *"Yang sekarang ini sudah sesuai dengan tujuan gua"* | Item **ditutup** — perilakunya sudah benar (lihat G.2) |
| **E2** | Sahkan, **kecuali** perubahan yang menyentuh zona beku harus Bapak yang minta | Disahkan + **aturan baru dicatat** (lihat G.1.1) |
| **E3** | Tunda; khusus akun sekolah tunda dulu | Ditunda, tidak ada kode diubah |
| **E4** | Batal untuk akun sekolah; untuk admin tunda sampai data 56 sekolah masuk | Dibatalkan untuk sekolah; ditunda untuk admin |
| **E5** | Terbuka permanen untuk Admin Kecamatan Purwadadi; **admin kecamatan lain terbuka kalau akunnya PRO**. ~~Super Admin~~ — **diubah 2026-09-12**: Super Admin dan Admin Kabupaten **tidak memakai jalur unggah**, card-nya diganti pungsi Review PDF (lihat SCOPE-GABUNGAN-BOSP.md G.2.2b). **Plus scope baru: akun sekolah unggah 2 berkas (BKU+BHP) sekaligus** | Aturan hak akses dicatat; scope baru direncanakan (lihat G.5) |
| **C1** | Kerjakan setelah E1 beres dan ada hasil audit E5 | Syaratnya **sudah terpenuhi** — E1 ditutup, audit E5 ada di G.3 |
| **C3** | Kerjakan perbaikan konteks riwayat | **Ditahan sebentar** — hasil pemisahan bug ada di G.6, mohon satu konfirmasi |
| **C6** | Audit dulu | Audit selesai (lihat G.4) — **premisnya terbantah** |
| **D1** | ~~Buang scope PDF/penyimpanan berkas permanen~~ — **DIBALIKKAN 2026-09-12**, lalu **DIBATALKAN LAGI dan DITUTUP 2026-09-15**: pemilik menegaskan *"tidak butuh penyimpanan berkas PDF"* | **DIBATALKAN — DITUTUP.** Rujukan ke `SCOPE-GABUNGAN-BOSP.md` G.2.4 di kolom sebelumnya **tidak berlaku lagi**. Yang berlaku: `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 1 nomor 14** |

### G.1.1 Aturan baru yang mengikat

> **Perubahan yang menyentuh ZONA BEKU hanya boleh dilakukan kalau Bapak memintanya sendiri.**
> Gua tidak akan mengubahnya atas inisiatif sendiri, walau menurut gua perlu. Kalau gua menemukan
> sesuatu di zona beku, gua laporkan dulu — tidak langsung kerjakan.

Zona beku yang dimaksud: definisi kolom, cara tabel digambar, seluruh jalur unduhan/ekspor, dan
berkas-berkas yang dijaga penjaga zona beku.

---

## G.2 Hasil audit E1 — ternyata BUKAN cacat, dan Bapak benar

**Kesimpulan: perilaku sekarang sudah benar. Tidak ada yang perlu diubah.**

Dugaan lama (yang gua tulis sebelumnya) adalah: tab baru "mewarisi" angka halaman dari tab
sebelumnya, sehingga muncul "2 dari 6" yang menyesatkan. **Dugaan itu salah**, dan ini buktinya:

| Pemeriksaan | Hasil |
|---|---|
| Angka "N dari M" dihitung dari apa? | dari **pilihan sekolah yang memang sedang aktif** (`public/app.js:2345–2346`: `regionalSelectedNpsn`), lalu ditulis di `:2349` |
| Pilihan sekolah itu milik satu tab atau bersama? | **satu konteks bersama** — disetel saat memilih sekolah (`public/app.js:2245`) dan hanya direset saat login (`:900`) |
| Apakah saat pindah tab angkanya dihitung ulang? | ya, dihitung dari pilihan sekolah yang aktif. Jadi kalau di tab BKU Bapak memilih sekolah ke-2, di tab PAJAK angkanya **juga 2** — dan itu **benar**, karena sekolah yang aktif memang sekolah ke-2 |

**Jadi "2 dari 6" bukan angka warisan yang salah — itu angka yang jujur** dari satu konteks
sekolah yang sengaja dipakai bersama antar tab. Ini persis yang Bapak minta sejak awal: *"pilihan
sekolah dibiarkan mengikuti saat pindah tab"*.

Satu temuan teknis sebagai catatan: ada baris yang **mengatur ulang** indeks sekolah saat pindah
tab (`public/app.js:1429`), tetapi baris itu **tidak berpengaruh** — indeks tersebut tidak pernah
dibaca untuk menyusun angka yang tampil. Jadi tampilannya benar, hanya ada satu baris kode yang
sia-sia. Tidak gua utak-atik karena tidak mengganggu apa pun.

---

## G.3 Hasil audit E5 — unggah banyak berkas

### G.3.1 Cara akun sekolah mengunggah sekarang

| Hal | Keadaannya |
|---|---|
| Jalur | `POST /api/upload` (`server.js:2215`) dan `POST /api/upload-arkas` (`server.js:2244`) |
| Jumlah berkas sekali unggah | **1 berkas** — tombol berkasnya memang satu (`public/index.html:518`) |
| Jenis tabel ditentukan dari mana? | **dari isi berkas PDF-nya**, bukan dari nama berkas dan bukan dari tab yang dibuka (`lib/parser.js:116–122` dan `:573–583`) |
| Bagaimana hasilnya masuk ke tab yang benar? | `state.bku` dan `state.bhp` diisi terpisah beserta nama berkasnya masing-masing (`public/app.js:1764–1767`), lalu tab yang dibuka diarahkan ke BKU bila berkas berisi data BKU (`:1777`) |

**Artinya: satu berkas PDF yang berisi BKU sekaligus BHP sudah mengisi kedua tab dengan benar.**
Kebutuhannya muncul hanya kalau Bapak punya **dua berkas terpisah**.

### G.3.2 Temuan penting: mengunggah dua berkas terpisah membuat NAMA berkas pertama hilang

Ini yang menjawab kenapa permintaan Bapak masuk akal. Saat mengunggah dua berkas satu per satu:

1. Unggah berkas **BKU** → `state.bku` terisi, nama berkas BKU tercatat.
2. Unggah berkas **BHP** → `state.bhp` terisi, nama berkas BHP tercatat. Tetapi karena berkas BHP
   tidak memuat baris BKU, aplikasi **menghapus nama berkas BKU** (`public/app.js:1765`:
   `else state.files.bku = null;`).

**Yang perlu ditegaskan supaya tidak salah paham:** yang hilang **hanya nama berkasnya** — baris
datanya **tidak hilang** (`state.bku` tidak dikosongkan, hanya `state.files.bku`). Jadi kondisi
akhirnya: kedua tab berisi data, tetapi tab BKU mengaku berkasnya belum tercatat.

**Akibat lanjutannya nyata:** kalau setelah itu Bapak menekan Sinkron, yang tersimpan ke basis data
hanya nama berkas BHP. Asal-usul berkas BKU hilang dari catatan.

**Inilah yang diselesaikan oleh scope baru di G.5.**

### G.3.3 Cara jalur banyak-berkas yang sudah ada (acuan desain)

| Hal | Keadaannya |
|---|---|
| Jalur | `POST /api/admin/region/upload-multi` (`server.js:2062`), menerima sampai **50 berkas** sekaligus (`server.js:2002–2005`) |
| Bagaimana sekolah dikenali untuk tiap berkas? | **dari isi PDF-nya** — NPSN dan nama sekolah di dalam berkas dicocokkan ke daftar sekolah yang jadi kewenangan admin |
| Bagaimana jenis tabel dikenali? | **dari isi hasil pembacaan PDF-nya**, dibagi ke BKU dan BHP |
| Apakah ada aturan penamaan berkas? | **tidak ada** — nama berkas hanya dijadikan label. Ini disengaja, agar tidak menebak dari nama |
| Pengelompokan | per sekolah + tahun + semester (`lib/regional-upload-contract.js:92–96`) |

**Bagian yang bisa dipakai ulang untuk akun sekolah:** pembacaan PDF, pengelompokan per jenis, dan
pola penanganan di sisi tampilan (`public/app.js:1657–1699`) — semuanya sudah ada.

**Bagian yang perlu dibuat:** akun sekolah butuh jalur penerima **banyak berkas** (sekarang hanya
satu), dan tombol berkasnya perlu bisa memilih lebih dari satu.

### G.3.4 Temuan hak akses: tampilannya sudah menawarkan, servernya masih menolak

| Pemeriksaan | Hasil |
|---|---|
| Syarat di server | role **persis `ADMIN_KECAMATAN`** (`server.js:963`) **dan** wajib punya kecamatan (`server.js:964`). Selain itu **HTTP 403** |
| Dipakai di | 4 jalur: `upload-correction`, `upload-multi`, `forward`, `sync-multi` |
| Apa yang terjadi pada Super Admin | **ditolak di DUA baris** — bukan hanya gagal di syarat role, tapi juga gagal di syarat kecamatan karena Super Admin tidak punya kecamatan |
| Apa yang ditampilkan aplikasi | **tombol banyak berkas justru SUDAH muncul** untuk Super Admin dan untuk kecamatan Purwadadi (`public/app.js:1496–1501`) |

**Jadi ada ketidakcocokan:** untuk Super Admin, aplikasi menampilkan tombolnya tetapi server
menolaknya. Ini perlu dibereskan supaya keduanya sejalan dengan keputusan Bapak.

**Soal akun PRO:** konsep PRO **sudah ada** di kode (`FREE`/`PRO`, dipakai untuk kuota unggah/unduh
seumur hidup), **tetapi belum dipakai untuk menentukan siapa yang boleh mengunggah banyak berkas**.
Jadi rencana "admin lain terbuka kalau akunnya PRO" **perlu dibuat** penghubungnya.

---

## G.4 Hasil audit C6 — premisnya terbantah

**Kesimpulan: tab PAJAK BUKAN yang paling lambat di sisi server. Yang paling lambat justru BKU dan
BHP.** Angka lama "PAJAK 718–3.124 ms" tidak terulang dalam pengukuran ini.

Diukur pada aplikasi yang berjalan, memakai sesi akun sekolah, 5 kali berturut-turut per sheet:

| Sheet | Besar jawaban | Pengambilan ke-1 (dingin) | Rata-rata ke-2..5 (hangat) |
|---|---:|---:|---:|
| **PAJAK** | 2.169.773 byte | **212,8 ms** | **188,6 ms** |
| **BKU** | 11.926 byte | 637,2 ms | **665,5 ms** |
| **BHP** | 65.227 byte | 628,1 ms | **673,3 ms** |
| **RO** | 204.086 byte | 378,6 ms | 402,9 ms |
| **REKAP BELANJA** | 5.629 byte | 128,9 ms | 135,2 ms |

**Yang paling mencolok:** BKU dan BHP **~3,5× lebih lambat** dari PAJAK, padahal jawabannya
**jauh lebih kecil** (11,9 KB vs 2,17 MB). Jadi lambatnya bukan karena besar jawaban.

**Kenapa bisa begitu — dari mengukur tahapnya langsung:**

| Tahap | Waktu | Catatan |
|---|---:|---|
| Membuka berkas template (8,84 MB) | **57,7 ms** | dibaca dan dibuka ulang **setiap permintaan**, tidak disimpan |
| Membaca + menafsir isi sheet PAJAK | 161,5 ms | XML-nya 1.169 KB, 1.503 baris |
| Membaca + menafsir isi sheet BKU | **495,3 ms** | XML-nya 8.629 KB, **31.413 baris** |
| Membaca + menafsir isi sheet BHP | **446,9 ms** | XML-nya 9.049 KB, **26.631 baris** |
| Menyusun jawaban PAJAK (2,17 MB) | 14,8 ms | paling besar di antara semua |

**Penyebab sebenarnya:** berkas template memuat **jauh lebih banyak baris** di sheet BKU/BHP
(31.413 dan 26.631 baris) daripada PAJAK (1.503 baris), dan **seluruh baris itu tetap dibaca walau
yang dikirim hanya sedikit**. Jadi biayanya ditentukan oleh **isi berkas template**, bukan oleh
banyaknya baris yang ditampilkan.

**Kenapa dingin dan hangat sama saja:** penyimpanan sementara Tahap A **tidak mencakup pembacaan
sheet** pada jalur ini. Yang disimpan hanya daftar sekolah dan hasil hitungan engine. Jadi
pembacaan template selalu dikerjakan ulang.

**Catatan jujur:** pengukuran ini memakai server yang baru dijalankan ulang dan akun sekolah. Kalau
Bapak merasa PAJAK lambat **di layar**, penyebabnya kemungkinan besar di sisi tampilan browser —
jawaban PAJAK berukuran 2,17 MB, paling besar di antara semua sheet, dan itu harus diurai dulu oleh
browser sebelum tampil. Itu belum gua ukur, jadi belum bisa gua pastikan.

**Tersangka yang perlu ditangani, urut pengaruhnya:**

1. Pembacaan + penafsiran seluruh isi sheet, walau yang dikirim hanya sedikit (`lib/xlsx-ops.js:158`
   dan `:171–214`).
2. Berkas template (8,84 MB) dibaca dan dibuka ulang setiap permintaan, tanpa penyimpanan sementara
   (`lib/xlsx-ops.js:31–34`, dipanggil `server.js:2755`).
3. Jawaban PAJAK 2,17 MB — perlu diukur di sisi browser sebelum disimpulkan.

---

## G.5 ~~SCOPE BARU — akun sekolah mengunggah 2 berkas sekaligus~~ — **DIBUANG 2026-09-12**

> **Tidak dikerjakan.** Keputusan Bapak: scope unggah multi-berkas untuk akun sekolah **dibuang**.
> Yang dikerjakan hanya penghubung untuk admin (lihat G.8). Isi di bawah disimpan sebagai catatan
> kenapa dahulu diusulkan.

### Catatan riwayat (sudah tidak berlaku)

**Permintaan Bapak:** akun sekolah bisa mengunggah 2 berkas (BKU dan BHP) sekaligus, dengan
pemetaan/render yang tepat ke tab masing-masing.

**Masalah yang diselesaikan:** hilangnya nama berkas pertama saat dua berkas diunggah berurutan
(lihat G.3.2) — yang berlanjut ke catatan asal-usul data saat Sinkron.

**Rancangannya (ringkas):**

| Bagian | Yang dikerjakan |
|---|---|
| Sisi server | Menambah jalur penerima **banyak berkas** untuk akun sekolah (sekarang hanya satu), memakai ulang pembacaan PDF dan pengelompokan yang sudah ada |
| Sisi aplikasi | Tombol berkas akun sekolah bisa memilih lebih dari satu berkas; hasilnya diletakkan ke tab masing-masing tanpa menghapus nama berkas tab lain |
| Aturan yang dijaga | Jenis tabel tetap ditentukan **dari isi berkas** (bukan nama berkas, bukan tab) — mengikuti cara yang sudah dipakai, supaya tidak menebak |
| Batas | Tetap diverifikasi bahwa berkas memang milik sekolah yang sedang login (aturan yang sudah ada) |

**Status:** rencana. Belum ada kode yang diubah. Dikerjakan setelah Bapak menyetujui rancangan ini.

---

## G.6 C3 — dua bug yang tercampur, dipisahkan

Bapak benar: dokumen mencampur dua hal berbeda menjadi satu nama "konteks riwayat". Ini pemisahan
yang benar:

| | **Bug 1 — yang Bapak alami** | **Bug 2 — yang tercatat di dokumen** |
|---|---|---|
| **Gejalanya** | saat memilih data di folder riwayat pada tab BKU/BHP, **sebagian kolom kosong**; setelah refresh semua data normal kembali | setelah halaman dimuat ulang, aplikasi **kembali ke data terkini** sehingga pilihan periode dari folder riwayat hilang |
| **Kapan terjadi** | saat memilih data riwayat | saat refresh |
| **Status kenyataannya** | **SUDAH HILANG** — Bapak sudah pastikan kembali normal | **masih berlaku**, dan kali ini ada bukti kodenya |
| **Bukti** | pengamatan Bapak langsung | `historyGroupId` dan `historyGroupPayload` (`public/app.js:44–45`) **tidak ikut disimpan** oleh fungsi penyimpanan (`:473–494`), jadi tidak mungkin bertahan setelah refresh |
| **Sifatnya** | cacat — perlu diperbaiki | **bukan cacat**, tapi perilaku: konteks sengaja tidak disimpan |

**Kesimpulan pemisahan:** Bug 1 **tidak perlu dikerjakan lagi** (sudah beres). Bug 2 bukan cacat,
melainkan perilaku yang bisa diubah kalau Bapak mau.

**Yang gua butuh satu konfirmasi:** apakah Bapak memang mau konteks riwayat **bertahan setelah
refresh**? Kalau ya, gua kerjakan (kecil: menyertakan dua nilai itu ke isi simpanan lalu
memulihkannya saat aplikasi mulai). Kalau tidak, item ini gua tutup dan tidak diusulkan lagi.

**Catatan pertimbangan:** kalau konteks riwayat dipertahankan, setelah refresh Bapak akan **tetap
berada di data riwayat** — bukan kembali ke data terkini. Bagi sebagian orang itu justru
membingungkan saat hendak bekerja dengan data terbaru. Karena itu gua tanya dulu, bukan langsung
kerjakan.

---

## G.7 D1 dibuang

**Keputusan Bapak:** buang scope penyimpanan berkas PDF permanen. Bapak **tidak membutuhkan berkas
PDF aslinya** — usulan itu muncul dari gua, dan ketika disahkan malah membuat pekerjaan berputar
tidak perlu.

**Yang gua lakukan:**

- Permintaan "unduhan PDF harus mengeluarkan berkas asli sekolah" **dicabut** sebagai kebutuhan.
- Item D1 **dihapus** dari daftar scope. Yang tetap berlaku: **hanya nama berkas dan sidik jarinya**
  yang disimpan, dan itu sudah cukup.
- Gua tidak akan mengusulkan penyimpanan berkas PDF lagi.

**Catatan supaya tidak terulang:** ke depan gua tidak akan mengajukan scope yang menambah kebutuhan
baru tanpa dasar permintaan Bapak.

---

# H. KEPUTUSAN LANJUTAN 2026-09-12 (kedua)

## H.1 Keputusan yang dicatat

| Butir | Keputusan Bapak | Akibat |
|---|---|---|
| **NO 4 — konteks riwayat** | *"sudah aman bro, ga usah masukin dalam sisa scope lagi"* | **DITUTUP.** Tidak dikerjakan dan tidak diusulkan lagi |
| **Zona beku** | *"sudah gua kasih keputusan bahwa disahkan dan pertahankan zona itu dengan yang sekarang"* | **DITUTUP.** Tetap seperti sekarang |
| **ARKAS jalur data per sekolah** | tunda **sampai pengujian aplikasi memuat data ARKAS 56 sekolah**, supaya kelihatan berat-tidaknya | **DITUNDA** dengan pemicu yang jelas |
| **Bagian B (6 butir catatan tanpa bukti)** | *"cek saja sendiri lewat web langsung"* | **SUDAH DIBUKTIKAN** — lihat bagian B di atas (5 dari 5 tidak ada kendala) |
| **Sisa audit C6** | *"audit saja dulu biar jelas"* | **SELESAI** — lihat H.2 |

## H.2 Hasil audit ukuran jawaban sheet — dan ini kesalahan pengukuran GUA

**Kesimpulan: bukan ada masalah di aplikasi. Selisih ukuran jawaban itu akibat parameter `max`
yang tidak sama, dan pengukuran gua yang lupa menyertakannya.**

Mekanismenya, dari kode:

| Hal | Keterangan |
|---|---|
| Bawaan `max` di server | **200 baris** kalau permintaan tidak menyebutkannya |
| Batas keras | 5.000 baris |
| Dari aplikasi | aplikasi **selalu** menyertakan `max`: RO **5000**, rekap **3000**, dokumen **400**, sisanya memakai nilai tersimpan yang **bawaannya 200** dan berubah jadi **3000** begitu ada pencarian |
| `totalRows` | **tidak** dipangkas `max`; yang dipangkas hanya isi `rows` — jadi `totalRows` bisa sama walau ukuran jawaban berbeda |

**Bukti bahwa ini memang sebabnya — rasionya cocok:**

```text
RO     204.086 / 143.930 = 1,42   ≈ 285 / 200   (template RO berisi 285 baris)
PAJAK 2.169.773 / 289.613 = 7,5   ≈ ~1500 / 200
BKU        11.926 / 11.926 = 1,0  → BKU/BHP TIDAK bergantung max, karena barisnya
                                     diganti dari data sekolah, bukan dari template
```

Itu persis menjelaskan kenapa **BKU dan BHP cocok persis** di dua pengukuran sementara PAJAK dan RO
tidak: BKU/BHP tidak terpengaruh `max`, sedangkan PAJAK/RO terpengaruh penuh.

**Koreksi untuk pernyataan gua sebelumnya:** gua sempat menulis bahwa PAJAK mengirim **2,17 MB** ke
browser dan itu harus diurai dulu. Itu **menyesatkan**: 2,17 MB hanya terjadi kalau `max` besar.
**Dalam pemakaian biasa, aplikasi meminta 200 baris** (`viewMax` bawaan), jadi jawaban PAJAK normal
sekitar **290 KB**, bukan 2,17 MB. Permintaan besar baru muncul setelah pengguna mengetik pencarian
(`max` jadi 3000).

**Agar pengukuran berikutnya bisa dibandingkan setara**, parameter yang WAJIB sama: `max` (dan
catat apakah permintaan datang dari aplikasi atau dari perintah mentah), `npsn`, `q`,
`historyGroupId`, akun yang sama, status data (tersinkron vs belum), dan **catat `totalRows` di
samping ukuran byte** — kalau `totalRows` sama tapi byte berbeda, berarti bedanya di `max`.

## H.3 Yang tersisa sekarang

| # | Item | Status |
|---|---|---|
| 1 | **Penghubung hak akses admin** (Super Admin + akun PRO) | **berikutnya** — dimulai dari sini |
| 2 | **STEP 9** — release, security, backup, deployment | setelah nomor 1 |
| 3 | ARKAS jalur data per sekolah | ditunda sampai data ARKAS 56 sekolah masuk |
| 4 | Bersih-bersih `docs/tests/tools/` | belum, kecil |
| 5 | Verifikasi rekening koran end-to-end dengan sesi sekolah | belum, kecil |

**Sudah ditutup dan tidak akan diusulkan lagi:** NO 4 (konteks riwayat), zona beku, T1, T4,
D1 (berkas PDF asli), unggah multi-berkas akun sekolah, E3, E4.

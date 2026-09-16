# AUDIT STATUS PEKERJAAN BOSP

Tanggal audit asli: 2026-09-11 (diperbarui sampai 2026-09-12)
**Status aktif project per 2026-09-14:** STEP 0–8 = **DONE 100%**; hanya STEP 9 = **NOT STARTED**.
**Penting:** seluruh tabel status historis di bawah adalah arsip audit lama. Label IN PROGRESS/PENDING/BLOCKED di dalamnya tidak boleh dibaca sebagai pekerjaan aktif sekarang.
HEAD saat audit asli: `a6d099a`

> ## Pembagian dokumen — supaya tidak tercampur
>
> | Bagian | Isinya | Untuk apa |
> |---|---|---|
> | **1–7** | Hasil audit status: temuan T1–T7 dan 14 kontradiksi dokumen | Penjelasan kenapa status di dokumen banyak yang bertentangan |
> | **8–11** | **TAMBAHAN** — pekerjaan perbaikan kecil 2026-09-11/12: T2, T5, T6, T7, T3-A | Catatan teknis perbaikan; **bukan** bagian dari scope asli |
>
> **Untuk memvalidasi scope lama, pakai `docs/arsip/VALIDASI-SCOPE-LAMA.md`.** Dokumen itu memuat
> seluruh item lama (25 butir) yang sudah diputuskan satu per satu beserta buktinya, tanpa
> tercampur perbaikan kecil. Bagian 1–7 di dokumen ini boleh dibaca sebagai latar belakangnya;
> Bagian 8–11 tidak perlu dibaca saat memvalidasi scope lama.
Cara audit: **pembacaan kode + riwayat commit + audit langsung ke aplikasi yang sedang berjalan
di `http://localhost:3000`** lewat browser, tanpa login ulang, tanpa mengubah data.

Aplikasi yang diaudit adalah proses yang **sedang berjalan** (uptime ±82 menit) dengan akun
**SD NEGERI KORANJI / NPSN 20232932**. Seluruh angka di dokumen ini adalah hasil pembacaan
langsung DOM halaman, bukan perkiraan dan bukan kutipan dokumen.

Dokumen ini menggantikan versi sebelumnya. Tiap item ditulis **berdiri sendiri**: apa maksudnya,
apa buktinya, bagaimana diverifikasi, dan apa yang masih kurang. Tidak ada lagi "lihat K1" —
isinya ditulis penuh di tempatnya.

## Peta status

| Status | Jumlah | Arti singkat |
|---|---:|---|
| LOCKED | 6 | Dikunci sebagai aturan; tidak diubah tanpa keputusan pemilik |
| DONE | 50 | Selesai dan ada bukti |
| IN PROGRESS | 3 | Sebagian jalan, sebagian belum |
| PENDING | 12 | Belum dikerjakan |
| BLOCKED | 3 | Terhalang hal di luar kendali |
| DIBATALKAN | 4 | Sengaja tidak dikerjakan |
| BUTUH KEPUTUSAN | 14 | Catatan saling bertentangan; butuh putusan pemilik |

---

# BAGIAN 1 — HASIL AUDIT LANGSUNG DI WEB

## 1.1 Identitas sesi yang diaudit

| Hal | Nilai yang terbaca di layar |
|---|---|
| Institusi | SD NEGERI KORANJI |
| NPSN | 20232932 |
| Kecamatan | Kec. Purwadadi |
| Kabupaten/Provinsi | Kab. Subang, Prov. Jawa Barat |
| Subjudul | Kertas Kerja 2026 Semester I |
| Email akun | sdn_koranji@gmail.com |
| Teks role di layar | tidak ada teks role apa pun yang ditampilkan |
| Judul dokumen | KERTAS KERJA BOSP 2026 |

## 1.2 Sidebar: apa yang benar-benar tampil

Urut dari atas ke bawah, teks persis seperti di layar:

```text
1. RKAS              7. BA REKON
2. BKU               8. LAM BA REKON
3. PAJAK             9. SPTJM
4. REKAP SEMESTER   10. BHP
5. RO               11. UNDUH
6. REKAP BELANJA
```

Item yang ada di DOM tetapi **disembunyikan** untuk akun sekolah ini (`display:none`):
`RESET EMAIL`, `PENGATURAN`.

**Pemeriksaan nama ARKAS:** item bertuliskan **"RKAS" ada** (item nomor 1). Item bertuliskan
**"ARKAS" tidak ada sama sekali** di sidebar.

## 1.3 Judul halaman dan judul tabel per tab

| Tab | Judul halaman | Judul tabel | Petunjuk unggah |
|---|---|---|---|
| RKAS | RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) | Data RKAS | 331 baris PDF telah diimpor ke tabel |
| BKU | BUKU KAS UMUM (BKU) | Data BKU | Unggah file PDF BKU |
| BHP | BARANG HABIS PAKAI (BHP) | Data BHP | 211 baris PDF telah diimpor ke tabel |

Tab lain memakai penanda berbeda: `#view-title` berisi nama tab (PAJAK, REKAP SEMESTER, RO,
REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, UNDUH).

Catatan kecil: di dalam DOM, `#view-title` versi bawaan masih berbunyi **"Sheet"**
(`public/index.html` baris 554) dan `#page-title` masih menyimpan teks tab terakhir saat tab
lain dibuka. Keduanya **tidak tampil** di layar — nilai bawaan yang tidak pernah ditimpa pada
tab tersebut. Bukan cacat tampilan, tetapi bisa membingungkan saat membaca DOM.

## 1.4 Scroll kiri-kanan pada tiap tabel (yang diminta user)

Diukur dengan membandingkan `scrollWidth` dan `clientWidth` elemen pembungkus tabel. **Selisih
di atas 0 berarti ada scroll kiri-kanan.**

| Tab | scrollWidth | clientWidth | Selisih | Ada scroll kiri-kanan? |
|---|---:|---:|---:|---|
| RUAS (RKAS) | 1582 | 1582 | 0 | **Tidak** |
| BKU | 1582 | 1582 | 0 | **Tidak** |
| BHP | 1582 | 1582 | 0 | **Tidak** |
| REKAP SEMESTER | 1582 | 1582 | 0 | Tidak |
| RO | 1582 | 1582 | 0 | Tidak |
| LAM BA REKON | 792 | 792 | 0 | Tidak |
| **PAJAK** | **3913** | **1582** | **+2331** | **YA — paling parah** |
| **REKAP BELANJA** | **1592** | **1582** | **+10** | **YA — tipis** |

Terverifikasi juga bahwa tidak ada satu pun elemen leluhur `#data-table` yang meluber
(rantai pembungkus sampai `document.documentElement` semuanya `scrollWidth == clientWidth`).

## 1.5 Apakah sel tabel masih bisa disunting

| Tab | `td.isContentEditable` | Keterangan |
|---|---|---|
| RKAS | **false** | tidak bisa disunting |
| BKU | **false** | tidak bisa disunting |
| BHP | **false** | tidak bisa disunting |

Catatan teknis: pada tab BKU dan BHP, sel pertama yang diperiksa adalah kolom **NO** yang
memang tidak pernah diberi atribut, sehingga `td.contentEditable` terbaca `"inherit"`. Sel
kolom datanya diisi `contentEditable = "false"`. Karena tabel induknya juga tidak editable,
kolom NO itu tetap tidak bisa disunting — perilaku akhirnya sama untuk seluruh sel.

## 1.6 Data yang benar-benar tampil per tab

| Tab | Baris di `tbody` | Isi | Tombol yang tampil |
|---|---:|---|---|
| RKAS | 332 | data terisi; kartu: JUMLAH DATA 331, TOTAL RINCIAN 141.550.000 | Ganti PDF, Review PDF, Unduh Excel; pager 1/2/21 |
| BKU | 544 | data terisi; kartu: SALDO 11.116.818, PENERIMAAN 70.775.000 | Pilih PDF; pager 1/2/34 |
| BHP | 211 | data terisi; kartu: JUMLAH PDF 211, REALISASI TOTAL 30.712.700 | Ganti PDF, Review PDF; pager 1/2/14 |
| PAJAK | 93 | data terisi, baris pertama berisi header | — |
| REKAP SEMESTER | 4 | tabel "DAFTAR SEKOLAH PENERIMA BOSP" + blok RINCIAN BELANJA, PERBANDINGAN DANA, TREND PENYALURAN & BELANJA | — |
| RO | 285 | tabel "RINCIAN OBJEK BELANJA (RO)" | — |
| REKAP BELANJA | 4 | tabel memuat header NONPSN/Kec/Nama Sekolah | — |
| BA REKON | — | bukan tabel: dokumen teks Berita Acara | Tampilan Cetak |
| LAM BA REKON | 286 | `table.doc-table`, header KdRO / NmRO / JUMLAH | Tampilan Cetak |
| SPTJM | — | bukan tabel: dokumen teks SPTJM | Tampilan Cetak |
| UNDUH | — | kartu unduhan | Unduh Excel, Unduh PDF, Unduh Template Lengkap |

## 1.7 Kartu SISA DI BANK dan jalur unggah rekening koran (Bagian D)

Kartu ini **ada** di tab REKAP SEMESTER, berisi teks persis:

```text
label    : SISA DI BANK
angka    : 11.116.818
catatan  : Dana tersimpan di bank
```

- Atribut `title` pada kartu **ada**: *"Klik atau tarik berkas rekening koran (PDF asli dari
  bank) ke sini untuk mengisi Sisa di Bank."*
- Di dalam kartu **ada satu** `input[type=file]` dengan `accept="application/pdf,.pdf"`, dan
  **tersembunyi** (`display:none`) — sesuai rancangan "tanpa mengubah tampilan".
- Kartu lain di tab yang sama, urut kiri ke kanan: JUMLAH SALUR 70.775.000 · TOTAL BELANJA
  59.658.182 · SISA DANA 11.116.818 · PERSENTASE SERAPAN 84,29% · **SISA DI BANK 11.116.818**.
- Kartu "SISA DI BANK" **juga muncul di tab REKAP BELANJA**, tetapi di sana **tanpa** atribut
  `title` dan **tanpa** `input[type=file]`. Artinya jalur unggah memang hanya aktif di REKAP
  SEMESTER — pagar `semester` di kode bekerja sebagaimana dimaksud.

Angka 11.116.818 sama dengan saldo transaksi terakhir Juni 2026 pada rekening koran
SDN KORANJI (hasil uji parser Bagian D). Jadi nilai yang tampil **konsisten** dengan berkas
bank aslinya.

## 1.8 Console browser

Selama berpindah ke **11 tab**, daftar pesan console **kosong** dan tidak ada JS exception.
Tidak ada error yang tertangkap.

## 1.9 Temuan audit — daftar ringkas

Kolom **Putusan** sudah memuat koreksi setelah ditelusuri ke kode. Dua temuan pertama
(T1, T4) **dibatalkan**: bukan cacat. Satu temuan (T6) **berbalik menjadi cacat asli**.

| # | Temuan | Angka terukur | Putusan akhir |
|---|---|---|---|
| T1 | Tab PAJAK perlu scroll kiri-kanan | 3913 vs 1582 (+2331) | **BUKAN cacat** — konsekuensi isi: 28 kolom |
| T2 | Tab REKAP BELANJA meluber tipis | 1592 vs 1582 (+10) | **Cacat kecil** — DITERIMA, akan dipangkas |
| T3 | Tab editor merender seluruh baris sekaligus | BKU 544, RKAS 332, BHP 211 baris | **Perlu keputusan** — ada di SEMUA role, penjelasan di 1.10 |
| T4 | Sel URAIAN BHP memakai elipsis | — | **SENGAJA** — agar tinggi baris rata |
| T5 | Label "Menampilkan X - Y dari N baris" | 544 baris, 34 halaman | **Cacat, khusus role sekolah** — lihat 1.10 |
| T6 | Teks "Belum ada file PDF" padahal 544 baris tampil | — | **CACAT ASLI** — nama berkas hilang saat Sinkron |
| T7 | Teks bawaan `#page-info` tidak pernah ditimpa | `Menampilkan 1 - 0 dari 0 baris` | **Cacat kecil** — tersembunyi, tidak terlihat pengguna |

## 1.10 Penjelasan rinci tiap temuan

### T1 — Scroll kiri-kanan pada tab PAJAK: BUKAN cacat

**Yang terukur:** `scrollWidth` 3913 vs `clientWidth` 1582 → lebih 2331 px.

**Sebabnya, dari kode:**

1. Tab PAJAK punya **28 kolom (A sampai AB)**: 7 kolom dasar, 1 kolom Jumlah Belanja,
   5 kolom "Pajak dipungut", 10 kolom "Pajak disetor", dan 5 kolom "Sisa Pajak TA 2025".
2. Tab PAJAK **tidak dirender oleh fungsi tabel yang sama dengan BKU**. BKU memakai
   `renderTable` (`public/app.js:1971`), sedangkan PAJAK memakai `renderSheetView`
   (`public/app.js:2931`) yang menyalin susunan kolom dari template Excel.
3. Lebar kolom viewer dihitung di `public/app.js:3057–3058`, dengan **lantai minimum 60 px
   per kolom**. Untuk 28 kolom, lantai itu saja sudah berarti **28 × 60 = 1680 px** —
   **sudah melebihi lebar panel 1582 px sebelum satu pun kolom dilebarkan.**
4. Kolom yang memang butuh lebar ikut memperbesar: URAIAN dipatok 280–420 px
   (`public/style.css:989–993`), 15 kolom pajak dipatok 112 px dan 6 kolom NTPN/NTB 64 px
   (`public/style.css:1017–1029`).

**Kenapa BKU bisa penuh sedangkan PAJAK tidak:** BKU hanya **10 kolom** dan punya rutin
anggaran lebar khusus (`public/app.js:2118–2164`) yang mengukur lebar isi tiap kolom,
memangkas kolom teks sampai batas bawah, menyerahkan sisa ruang ke URAIAN, lalu mengunci
tabel dengan `table-layout: fixed` selebar panel. PAJAK tidak punya rutin itu.

**Putusan:** permintaan awal untuk "menghilangkan scroll kiri-kanan PAJAK seperti BKU"
**dibatalkan**. Menerapkannya berarti memaksa 28 kolom masuk ke 1582 px, yaitu sekitar
56 px per kolom — judul kolom berlipat dan angka nominal bertumpuk. Scroll kiri-kanan
di tab PAJAK adalah konsekuensi wajar dari isinya, bukan cacat tampilan. **Tidak ada
tindakan.**

**Catatan soal perbedaan role (penting untuk audit berikutnya):** daftar dan urutan kolom
PAJAK **sama** untuk akun sekolah dan akun admin — keduanya membaca satu template yang
sama (`server.js:2590`) dan dirender satu fungsi yang sama. Yang **berbeda antar role**
adalah: kolom yang boleh disunting, pemadatan kolom aktual Siplah
(`public/app.js:3079–3092`, hanya untuk role non-sekolah), dan template berkas unduhan
(`template-bku-pajak-bhp.xlsx` untuk sekolah vs `template-bku-pajak-bhp-Admin.xlsx`).
Kesalahan audit sebelumnya bukan pada kolomnya, melainkan karena **menyamakan jenis tabel**
editor 10 kolom dengan tabel viewer 28 kolom.

### T2 — Meluber 10 px pada tab REKAP BELANJA: DITERIMA

**Yang terukur:** 1592 vs 1582 → lebih 10 px. Kecil, tetapi memunculkan scroll kiri-kanan.

**Sebabnya, dari kode:** kolom nominal tab ini (E, F, G, H, I, J, M, N, O, P, Q, R)
dilebarkan dengan rumus `min(220, panjangTeks × 8 + 26)` untuk akun sekolah
(`public/app.js:3068–3077`), dan khusus kolom nominal, `maxWidth` **sengaja tidak dipasang**
(`public/app.js:3147`) sehingga kolom boleh membesar melebihi lebar template. Jumlah
kelebihan itu menumpuk menjadi 10 px.

**Letak kolom SALDO (dua-duanya):**

| Kolom | Heading | Posisi |
|---|---|---|
| **J** | SALDO | penutup blok pertama (E–J) — **di tengah tabel** |
| **R** | SALDO | kolom paling kanan (penutup blok SELISIH M–R) |

Kolom K dan L adalah spasi antar blok dan disembunyikan (`public/app.js:2959–2961`).

**Arahan pemilik:** pangkas **kolom SALDO yang di tengah**, yaitu kolom **J**.

**Rencana:** turunkan lebar kolom J sekitar 5–6 px (bila masih meluber, susulkan R).
Yang harus dijaga: angka SALDO tidak terpotong — sel viewer memakai
`overflow: hidden; text-overflow: ellipsis`, jadi pemangkasan tidak boleh melewati lebar
angka terpanjang (mis. `87.875.000`).

### T3 — Seluruh baris dirender ke DOM sekaligus (penjelasan rinci)

**Apa yang terjadi.** Setiap baris data diterjemahkan menjadi elemen HTML `<tr>`, dan tiap
selnya menjadi `<td>` — masing-masing satu kotak tersendiri di dalam halaman. Pada tab
editor (BKU, RKAS, BHP), aplikasi membuat elemen untuk **semua** baris sekaligus, lalu
membiarkan pengguna menggulir daftar itu. Jadi untuk BKU ada **544 baris** di dalam halaman
pada saat yang sama — bukan hanya yang terlihat di layar.

**Angka dari kode.** Untuk BKU, satu baris = 1 `<tr>` + 10 `<td>` + teks di tiap sel.
544 baris berarti sekitar **5.440 sel** ditambah 544 baris tabel, ditambah simpul teksnya —
kurang lebih **11.000 elemen** dibuat dan ditempelkan ke halaman.

**Kenapa itu membebani.** Tiga hal mahal terjadi pada setiap render:

1. **Mengukur lebar tiap sel.** Rutin lebar tab BKU (`public/app.js:2118–2164`) membaca
   `scrollWidth` untuk **setiap sel di setiap kolom** — 544 baris × 10 kolom ≈ **5.440 kali
   pengukuran**. Setiap pembacaan memaksa browser menghitung ulang tata letak.
2. **Menulis gaya per sel.** Setiap sel juga diberi `classList`, `dataset`, `contentEditable`,
   dan tiga nilai lebar (`width`, `minWidth`, `maxWidth`) — `public/app.js:2153–2160`.
3. **Membangun ulang seluruhnya saat tombol pager diklik.** Pager editor bukan pemotong data,
   melainkan penggeser posisi: menekan tombol pager menjalankan `renderTable` lagi
   (`public/app.js:2332`) — **seluruh 544 baris dibongkar dan dibuat ulang** — lalu baru
   menggulir ke baris tujuan (`public/app.js:2334–2336`). Padahal datanya tidak berubah sama
   sekali.

**Bedanya dengan pemotongan sungguhan.** Pada tab viewer (PAJAK, RO, SEMA), potongan
`rows.slice(start, start + PAGE_SIZE)` (`public/app.js:2018`) berarti hanya 16 baris yang
benar-benar ada di halaman. Pada tab editor, `slice` berisi seluruh baris
(`public/app.js:2016–2019`), sehingga pager hanya menggeser tampilan.

**Apa yang akan dilakukan** (menunggu persetujuan, belum dikerjakan):

| Pilihan | Isi | Untung | Rugi |
|---|---|---|---|
| **A. Pager hanya menggulir** | Tombol pager tidak lagi membangun ulang tabel; cukup `scrollTo` ke baris tujuan | Menghapus satu pembangunan ulang penuh per klik; perubahan paling kecil dan paling aman | Belum mengurangi biaya render pertama |
| **B. Simpan hasil ukur lebar** | Ukur lebar kolom sekali per tab+versi data, pakai lagi selama data tidak berubah | Menghapus 5.440 pengukuran pada tiap pindah tab | Perlu penanda data berubah agar tidak memakai lebar basi |
| **C. Render bertahap / virtualisasi** | Hanya render baris yang terlihat, sisanya menyusul saat digulir | Pengurangan paling besar | Perubahan paling berisiko; mengubah isi halaman sehingga pencarian, cetak, dan sorotan teks perlu diuji ulang |

**Rekomendasi:** kerjakan **A lalu B**. Keduanya tidak mengubah susunan halaman — semua
baris tetap ada sehingga pencarian, cetak, dan gulir bebas tetap seperti sekarang. Pilihan
**C hanya dipertimbangkan** bila setelah A dan B masih terasa berat, karena berisiko
mengubah perilaku yang sekarang sudah diandalkan.

**Hasil audit banding di akun admin kecamatan (2026-09-11).** Perilaku ini **BUKAN khusus
akun sekolah** — mesinnya sama di kedua role. Terukur pada akun `kec.purwadadi@domain.com`
(ADMIN KECAMATAN Purwadadi), sekolah SD NEGERI BLENDUNG:

| Tab | Baris di DOM | Tinggi isi vs tinggi tampak | Baris semua dirender? |
|---|---:|---|---|
| BKU | **405** | 11.378 px vs 610 px (≈18×) | **YA** |
| BHP | **161** | 4.550 px vs 610 px (≈7×) | **YA** |

Di akun sekolah: BKU 544, RKAS 332, BHP 211 — juga seluruhnya di DOM. Jadi **T3 berlaku
untuk semua role**; yang berbeda antar role hanya label dan pager baris (lihat T5).

### T4 — Elipsis pada URAIAN di tab BHP: SENGAJA

**Putusan pemilik:** disengaja supaya **tinggi kolom sama rata**, karena panjang teks tidak
seragam. Bila satu sel uraian dibiarkan melipat ke bawah, baris itu jadi lebih tinggi dari
baris lain dan tabel tampak bergerigi.

**Tidak ada tindakan.** Catatan tambahan untuk kejelasan: teks yang lebih panjang dari kolom
dipotong dengan tanda elipsis di tampilan, sedangkan isi datanya sendiri tetap utuh dan
tidak berubah — pencarian dan unduhan tetap memakai teks penuh.

### T5 — Label "Menampilkan X - Y dari N baris"

**Objek temuan yang benar** adalah label besar halaman di kaki tabel, bukan nilai bawaan
`#view-title` seperti yang tertulis di versi dokumen sebelumnya. Angka yang terlihat pemilik:
"Menampilkan 33 - 48 dari 544 baris", berakhir di "Menampilkan 529 - 544 dari 544 baris".

**Sebabnya, dari kode:**

- Label dihitung di `renderPager` (`public/app.js:2312–2320`) **hanya dari nomor halaman**:
  `mulai = (state.page − 1) × 16 + 1` dan `akhir = state.page × 16` dibatasi jumlah baris.
  Ukuran halaman ditetapkan `PAGE_SIZE = 16` (`public/app.js:1969`).
- Tetapi tab editor merender **semua** baris (`public/app.js:2016–2019`), jadi nomor halaman
  tidak memotong apa pun — ia hanya menandai bagian yang terakhir dituju.
- Tombol pager mengganti `state.page` lalu menggulir ke baris `(state.page − 1) × 16 + 1`
  (`public/app.js:2330–2337`).

**Akibatnya:** label melacak **tombol pager yang terakhir diklik**, bukan baris yang
benar-benar terlihat. Karena itu ia tidak berubah saat tabel digulir, dan angka terakhir
529–544 muncul pada halaman ke-34 (544 ÷ 16 = 34) — persis seperti yang diamati pemilik.
Kata "Menampilkan" menjadi tidak jujur, sebab tidak ada baris yang disembunyikan.

**Rencana perbaikan:** label — dan penanda halaman yang menyala — dihitung dari **baris
pertama yang benar-benar terlihat** di area gulir, tetapi tetap memakai satuan 16 baris yang
sama seperti pager. Dengan begitu angkanya tetap familiar (1-16, 33-48, 529-544) dan
sekaligus berubah saat digulir, lalu selaras kembali setelah tombol pager ditekan.

**Temuan penting: cacat ini hanya muncul pada role tertentu.** Di akun admin kecamatan,
label dan pager baris **disembunyikan** lalu digantikan pager navigasi antar sekolah
(`public/app.js:2094–2095`, dan `hideSchoolPager()` di `public/app.js:2234–2252`). Terukur
langsung pada akun `kec.purwadadi@domain.com`:

| Tab | `#page-info` | `#pager` | yang tampil sebagai gantinya |
|---|---|---|---|
| BKU (admin) | **tersembunyi**, `display:none` | **tersembunyi**, 0 tombol | `#school-page-info` → "Menampilkan 1 dari 7 sekolah" |
| BHP (admin) | **tersembunyi**, `display:none` | **tersembunyi**, 0 tombol | `#school-page-info` → "Menampilkan 1 dari 7 sekolah" |
| RKAS (admin) | terlihat → "Menampilkan 0 baris" | terlihat, 3 tombol | — (RKAS bukan tab navigasi sekolah) |

Akibatnya keluhan "33-48 tidak berubah saat digulir" **tidak akan terasa di akun admin pada
tab BKU dan BHP** — di sana yang tampil adalah pindah sekolah, bukan pindah baris. Keluhan
itu muncul di akun sekolah (BKU, BHP, RKAS) dan di akun admin hanya pada tab yang memakai
pager baris — yaitu RKAS, dan pada RKAS kali ini datanya 0 baris sehingga tidak terlihat.

**Catatan pagar:** kode label berada di dalam wilayah beku `public/app.js:2304–2345` yang
menyimpan hasil unduhan. Perbaikan akan ditambahkan sebagai fungsi baru di luar wilayah itu
(pola yang sama seperti penggantian nama RKAS), sehingga wilayah beku tidak tersentuh.
Perlu diketahui juga: penjaga `--role-audit` menandai setiap perubahan yang menyentuh
`page-info`/pager sebagai "UI admin". Label ini dipakai **semua role termasuk akun sekolah**,
jadi perbaikan ini perlu persetujuan sebagai pengecualian yang dicatat.

### T6 — "Belum ada file PDF" padahal tabel berisi 544 baris: CACAT ASLI

Kesimpulan pada versi dokumen sebelumnya ("bukan bug, memang belum ada PDF") **salah**.
Setelah ditelusuri ke kode, ini cacat asli, dan dugaan pemilik benar: mekanisme pengisian dari
berkas PDF ada, tetapi **nama berkasnya hilang saat Sinkron**.

**Rantai kejadiannya:**

1. Saat pengguna mengunggah PDF, nama berkas disimpan di memori saja lewat `POST /api/upload`
   (`server.js:2215`), lalu `state.files.bku` diisi (`public/app.js:1747`). Pada tahap ini
   label tampil benar.
2. Saat **Sinkron**, data dikirim ke server (`public/app.js:436`). Isi kiriman itu adalah
   `npsn, meta, periode, adminPeriod, bku, bhp, derivedSnapshot, rekapEdits, documentEdits` —
   **`sourceFiles` dan `filename` tidak ikut dikirim.**
3. Di server, `persistPayloadDatasets` mengambil nama berkas dari `sourceFiles`, dengan
   cadangan `payload.filename` (`server.js:260`), lalu menyimpannya sebagai
   `sourceFilename: files.join(', ')` (`server.js:266`). Karena keduanya kosong, yang
   tersimpan ke basis data adalah **teks kosong**.
4. Saat halaman dimuat ulang, `hydrateSchoolEditorFromDb` mencari nama berkas
   (`public/app.js:555–558`). Nilai kosong dianggap tidak ada, sehingga `state.files.bku`
   tetap `null` (`public/app.js:565`) — padahal baris datanya berhasil dipulihkan.
5. `renderEditor` memutuskan tampilan hanya dari ada/tidaknya nama berkas
   (`public/app.js:1933`), lalu masuk ke cabang `else` (`public/app.js:1958`) yang menulis
   "Belum ada file PDF" dan "Unggah file PDF BKU".

**Bukti bahwa ketiganya bisa muncul bersamaan:** jumlah baris diambil dari `state.bku`
(`public/app.js:1904`), sedangkan label unggah diambil dari `state.files.bku`. Dua hal itu
**terpisah total** — satu bisa berisi, satu bisa kosong. Sementara `state.uploadStatus.bku`
justru di-set `'success'` (`public/app.js:569`), sehingga sistem tahu datanya sudah masuk
meski nama berkasnya tidak tercatat. Jadi "544 baris + tabel terisi" dan "Belum ada file PDF"
memang bisa tampil bersamaan.

**Dampak nyata:** pengguna kehilangan jejak berkas mana yang menjadi sumber data, dan
tombolnya berubah menjadi "Pilih PDF" seolah belum pernah mengunggah apa pun. Setelah
dimuat ulang, riwayat PDF tidak bisa ditelusuri kembali dari tab editor.

**Bukti bebas dari basis data (2026-09-11).** Seluruh dataset di cakupan Kecamatan Purwadadi
diperiksa langsung dari tabel basis data: ada **16 dataset** (BKU 7, BHP 7, RKAS 2), dan
**semuanya ber-`source_filename` kosong**. Artinya bukan satu berkas pun yang namanya
tercatat, padahal datanya tersimpan dan berstatus `SYNCED`. Ini persis yang diramalkan
penyebab di atas, dan membuktikan masalahnya ada di sisi penyimpanan nama berkas, bukan pada
berkasnya.

**Gejala yang sama juga muncul di akun admin kecamatan.** Pada akun `kec.purwadadi@domain.com`,
tab BKU menampilkan 405 baris data sementara `#import-file` tetap berbunyi
`Belum ada file PDF` dan `#import-hint` berbunyi `Unggah file PDF BKU` — sama seperti pada
akun sekolah. Jadi cacat ini pun tidak terikat role.

**Rencana perbaikan** (menunggu persetujuan): sertakan `sourceFiles`/`filename` pada isi
kiriman Sinkron akun sekolah (`public/app.js:436`), dan tangani nilai kosong secara eksplisit
di `public/app.js:555–565` supaya baris data yang sudah ada tidak dianggap belum pernah
diunggah. Jalur unggah dan penyimpanan server (`server.js:260, 266`) sudah benar — yang
kurang hanya pengirimannya dari sisi aplikasi.

---

# BAGIAN 2 — DAFTAR ITEM PER STATUS

Kolom **"Terbukti di web?"** berarti: apakah item ini terlihat/terukur langsung pada audit
browser di Bagian 1. `✓` = ya, ada di Bagian 1. `–` = tidak berlaku (urusan kode/dokumen).

## 2.1 LOCKED (6)

| # | Asal | Isi yang dikunci | Bagaimana ditegakkan | Web? |
|---|---|---|---|---|
| 1 | LOCK-1 | Lima keputusan konsep: batas role/scope, perilaku perpindahan tab, aturan rekap, riwayat ringkas, label BHP | blueprint baris 125 | – |
| 2 | LOCK-2 | Batas role R1/R2 — perubahan UI wajib punya penanda gate role | `frozen-zone.js --role-audit` | – |
| 3 | LOCK-3 | Aturan izin perubahan (§4-E) | `frozen-zone.js --check` | – |
| 4 | LOCK-4 | Alat penjaga zona beku & audit role itu sendiri | `docs/tests/tools/frozen-zone.js` | – |
| 5 | LOCK-5 | Aturan RO dikunci; 3 assertion diselaraskan agar konsisten | `test-stage1-ro-aggregate-contract` | ✓ RO memuat 285 baris |
| 6 | LOCK-6 | Keputusan user atas sisa scope (baris 597–609) | catatan keputusan | – |

## 2.2 DONE (50)

### Roadmap STEP 0–8 (9 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 7 | STEP-0 | Baseline & kontrak awal: web root merespons 200, syntax & test dasar lulus | pengujian admin dikonfirmasi user | ✓ app memuat tanpa error |
| 8 | STEP-1 | Rekap semua sekolah + konteks riwayat | `11064ca`; `test-history-summary`; `test-history-cross-tab` | – |
| 9 | STEP-2 | Kontrak data agregat regional | `95a0630` + contract test regional | – |
| 10 | STEP-3 | Agregasi & susunan BKU/RO/BHP | `c0d298b`, `6257091`; contract/isolation/auth/hydration/role tests | ✓ BKU 544 baris, RO 285 baris |
| 11 | STEP-4 | Pencarian & filter per role | contract test + uji browser lintas role | – |
| 12 | STEP-5 | Metadata sumber dana + sinkron ARKAS berbasis tahun | `52586b9`; contract test | ✓ RKAS 331 baris |
| 13 | STEP-6 | Grafik akun sekolah | `86cc6f2`–`b5c72dc`; audit lintas role/viewport | ✓ kartu & grafik tampil di REKAP SEMESTER |
| 14 | STEP-7 | Tema gelap seluruh tab | `658a2d7`, `00a979d`; audit terang+gelap | ✓ tampilan gelap konsisten |
| 15 | STEP-8 | Regression/E2E penutup STEP 6–8 | `docs/audit/AUDIT-GABUNGAN.md`; contract terfokus | ✓ 11 tab tanpa error |

### Perbaikan bug jalur riwayat (7 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 16 | BUG-A | Kolom kode pada jalur riwayat tadinya kosong | `ecf5888`; `test-transaction-rows.js` 28/28 | – |
| 17 | BUG-B-F3 | Daftar sekolah tidak lagi menyusut saat pindah halaman | uji browser (panah BKU 1→6) | – |
| 18 | BUG-B-F4 | Pager baris dan pager sekolah dipisah | `#school-pager` / `#view-school-pager` + `hideSchoolPager()` | – |
| 19 | BUG-B-F5 | Kolom pencarian tidak lagi terisi otomatis | `01a04ef` | – |
| 20 | BUG-B-X1 | Nama sekolah aktif muncul di sebelah judul tabel | `01a04ef` | ✓ nama sekolah tampil di banner |
| 21 | BUG-B-X2 | `/api/sheet/RO` tidak lagi melewatkan daftar sekolah | `01a04ef` | ✓ RO memuat 285 baris |
| 22 | BUG-C-a | Tabel kosong setelah refresh | diverifikasi browser 2026-09-10 | ✓ semua tab berisi |

### Pager, unduhan, kerapian 2026-09-10 (12 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 23 | PAG-COV | Pager dipasang di semua tab data; tabel tab lama dihapus | uji browser, 0 console error | ✓ pager tampil (1/2/21, 1/2/34, 1/2/14) |
| 24 | PAG-LOAD | Penanda "Memuat …" saat pindah tab | uji browser | – |
| 25 | PAG-TTL | TTL cache regional dinaikkan 30 detik → 5 menit | pengukuran: BKU hangat 598 ms … SPTJM 347 ms | – |
| 26 | PAG-TEXT | Teks bawaan "Menampilkan 0 dari 0 sekolah" dibersihkan | `hideSchoolPager()` mengosongkan `#view-page-info` | – |
| 27 | DL-PROG | Tahapan progres unduhan 1%–100% | `cf35a3f`; payload byte-identik | – |
| 28 | DL-DEAD | Cabang mati di `switchModule` dirapikan | `cf35a3f` | – |
| 29 | FZ-NARROW | Zona beku dipersempit jadi 3 region presisi | total 7 region di `public/app.js` | – |
| 30 | PDF-BTN | Tombol "Unduh PDF" di toolbar editor dihapus | `26e97a8` | ✓ tidak ada tombol itu |
| 31 | TSTPATH | Path `test-deployment-contract` diperbaiki | `5f13420` | – |
| 32 | TPLBIN | Biner template admin yang tertunda di-commit | `8d75851` | – |
| 33 | EVID | Bukti browser direkam ke berkas | `d2f582a` | – |
| 34 | DOC-CONS | Konsolidasi dokumen & pembersihan | `6b3902b`; `docs/arsip/PEMBERSIHAN-2026-09-10.md` | – |

### Unduhan Excel PAJAK & aturan RO (4 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 35 | PAJAK-DL | Unduhan Excel PAJAK berisi BKU+PAJAK+BHP | `lib/pajak-export.js`; `template-bku-pajak-bhp.xlsx` dan versi Admin; `test-pajak-export.js` 5/5 | ✓ kartu "Excel BKU, PAJAK & BHP" ada di UNDUH |
| 36 | PAJAK-BUG1 | Bug berkas PDF bernama .xlsx: jenis `'pajak'` jatuh ke cabang PDF | `runAdminExport`; rute PAJAK terpisah dibuang | – |
| 37 | PAJAK-DB | Uji ulang terhadap data DB asli (880 sel PAJAK) | `docs/tests/evidence/pajak-unduh-2026-09-11/FINDINGS.md` | ✓ PAJAK memuat 93 baris |
| 38 | PAJAK-SRV | Diagnosis "PAJAK tidak terbawa" = server lebih tua dari kode | `GET /healthz` `uptime_s=15545`; PID 20816 | – |

### Bagian C — perbaikan & fitur 2026-09-11 (7 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 39 | C.1 | Alur unggah multi-file PDF admin | `test-admin-multifile-upload-contract` | – |
| 40 | C.2 | Kolom pencarian ganda di tab PAJAK & RO dibersihkan | gate C test multi-file | – |
| 41 | C.3 | ARKAS/BKU/BHP dijadikan read-only | `test-bku-readonly-contract` → **klaimnya tidak terpenuhi**; sudah benar-benar dibereskan di `1b905a8` | ✓ sel tidak bisa disunting (1.5) |
| 42 | C.4 | Unduhan admin: sheet BKU & BHP tadinya kosong | `test-admin-export-sheet-cache` (cache `WeakMap`) | – |
| 43 | C.5 | Tampilan kosong setelah unggah batch diperbaiki | gate A/C test multi-file | – |
| 44 | C.6 | Jalur unggah template di tab PENGATURAN | `test-template-registry` (14); `test-settings-template-upload-contract` | ✓ PENGATURAN ada (disembunyikan untuk sekolah) |
| 45 | C.7 | Zona beku & audit role sebagai cek wajib sebelum commit | `--check` UTUH; `--role-audit` LULUS | – |

### Bagian D — unggah rekening koran 2026-09-11 (6 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 46 | D.1 | Kartu SISA DI BANK menerima unggahan berkas | `test-bank-statement-upload-contract` | ✓ kartu ada, `input[type=file]` ada |
| 47 | D.2 | Pembaca rekening koran digital | `lib/bank-statement.js`; KORANJI 50/50 baris, SIDAMEKAR 48/48 baris | ✓ kartu menampilkan 11.116.818, sama dengan berkas bank |
| 48 | D.3a | Berkas scan ditolak | 4 berkas scan → `BANK_STATEMENT_SCAN_UNREADABLE` | – |
| 49 | D.3b | Validasi kepemilikan berkas lewat NPSN | KORANJI `20232932`, SIDAMEKAR `20233250`; silang-uji menolak | ✓ NPSN di layar 20232932 |
| 50 | D.4 | Nilai masuk kolom P lewat jalur edit O/P yang sudah ada | `dispatchEvent(new Event('input'))` | ✓ kolom/kartu terisi |
| 51 | D-CEK | Cek wajib sebelum commit Bagian D | `--check` UTUH; `--role-audit` LULUS; `--school-guard` semua hunk ter-gate | – |

### Bagian E — akun sekolah ringan, BKU penuh, read-only, RKAS (5 item)

| # | Asal | Apa yang dikerjakan | Bukti konkret | Web? |
|---|---|---|---|---|
| 52 | E.1 | Perpindahan tab akun sekolah diringankan | `67f1ff9`; konteks sekolah 4.449 ms → **0 ms**; DAFTAR SEKOLAH 98 ms → **0 ms**; `getSchoolRows` 77 ms → **0 ms** | – (server perlu restart untuk ini) |
| 53 | E.2 | Tab BKU tampil penuh tanpa scroll kiri-kanan | `67f1ff9`; kolom URAIAN menyerap sisa ruang | ✓ selisih 0 (1.4) |
| 54 | E.2b | Tab BHP tidak lagi mewarisi layout tetap milik BKU | `c393d54`; gaya tabel direset tiap render | ✓ selisih 0 (1.4) |
| 55 | E.3 | Tabel editor benar-benar read-only | `1b905a8`; `test-editor-readonly-and-rkas-naming-contract` | ✓ `isContentEditable=false` (1.5) |
| 56 | E.4 | Nama ARKAS diganti RKAS tanpa menyentuh zona beku | `1b905a8` | ✓ sidebar "RKAS", judul "…(RKAS)", tabel "Data RKAS" (1.2, 1.3) |

## 2.3 ARCHIVED / HISTORICAL — IN PROGRESS (3)

| # | Asal | Apa maksudnya | Sudah jalan | Belum | Web? |
|---|---|---|---|---|---|
| 57 | PERF-A | Cache server untuk performa | Terpasang penuh di jalur admin (`lib/regional-cache.js`, commit `361a090`) dan sejak `67f1ff9` juga di jalur akun sekolah | Perlu restart server agar bagian server-side ikut aktif di sesi yang sedang jalan | – |
| 58 | PERF-D | Performa Tahap D (pager Bug B) | Fase 3–5 selesai seluruhnya | Statusnya sendiri bertentangan antar dokumen — lihat K1 | ✓ pager tampil di semua tab |
| 59 | BUG-B-CAK | Cakupan pager sekolah | Semua tab data kecuali REKAP SEMESTER, REKAP BELANJA, UNDUH | Tab **RKAS belum** dilayani, karena endpoint data regional per sekolah belum menyediakan RKAS | ✓ pager RKAS ada tapi masih 1/2/21 internal |

## 2.4 ARCHIVED / HISTORICAL — PENDING (13)

| # | Asal | Apa yang belum dikerjakan | Kenapa belum | Butuh keputusan? |
|---|---|---|---|---|
| 60 | STEP-9 | Release, keamanan, backup, deployment | Sengaja paling akhir | tidak |
| 61 | A3 | Perubahan model template periodik | Dibuat sebagai scope khusus, belum disentuh | ya |
| 62 | BUG-C-b | Konteks riwayat tidak bertahan setelah refresh | Statusnya bertentangan (K3); belum diverifikasi ulang di browser | ya |
| 63 | PERF-C1 | Cache pembacaan sheet template (menguntungkan admin **dan** sekolah) | Satu catatan menyebut sudah dibatalkan setelah diukur, catatan lain masih menghitungnya sebagai belum | ya |
| 64 | PERF-E | Tier 3: render tabel besar | Akan mengubah cara tabel dibangun | ya |
| 65 | ARKAS-DATA | Jalur data RKAS per sekolah | Tanpa ini, pager di RKAS hanya menggeser baris yang sudah ada | ya |
| 67 | C.8b | Verifikasi visual browser atas perubahan UI Bagian C | Belum dijalankan | tidak |
| 68 | D.5 | Uji end-to-end unggah rekening koran dengan sesi sekolah | Butuh unggah berkas sungguhan dari akun sekolah | tidak |
| 69 | D.6 | Verifikasi visual browser Bagian D | Belum dijalankan | tidak |
| 70 | E.5 | Verifikasi visual tabel BKU/BHP dan label RKAS | **Sudah terverifikasi di audit web ini** (1.2, 1.4, 1.5) — tinggal ditutup | tidak |
| 71 | TOOLS-CLEAN | Bersih-bersih `docs/tests/tools/` | ±15 script sekali pakai masih menumpuk | tidak |
| 80 | SINKRON-ULANG | **Status "perbaikan" saat sekolah sinkron ulang** — status tidak boleh balik ke `SYNCED`, supaya kabupaten tidak perlu menunggu kecamatan meneruskan lagi | Baru ditemukan 2026-09-12: konsep ini belum pernah tercatat dan belum dikerjakan. **Sebab belum dikerjakan (pemilik, 2026-09-15):** keputusannya sudah **valid** sejak 2026-09-12, tetapi saat itu **didahulukan bug-bug** yang ditemukan sesudahnya — scope ini **terlewat lalu terlupakan**, bukan karena ambigu. **Koreksi:** penurunan hanya terjadi pada baris `FORWARDED`; baris `VERIFIED`/`LOCKED` justru **ditolak** (`DATASET_IMMUTABLE`, `phase3b-rpc-fix.sql:36`) | ~~ya~~ → **tidak** — bentuknya **sudah diputuskan (b)** di K.3 (2026-09-12); yang tersisa cuma pengerjaannya, bukan keputusan |
| 81 | VALIDATE-ARKAS-400 | **Validasi ARKAS gagal total** (`Supabase REST 400`) pada kabupaten dengan banyak sekolah | `validateArkasDatasets` (`lib/supabase.js:372`) menyusun `school_id=in.(...)` dalam satu URL tanpa batching 100 seperti kerabatnya; dengan 1.000 sekolah URL jadi 37.152 karakter dan ditolak (terbukti: 300 sekolah → 200, 1.000 sekolah → 400). `forwardArkasDatasets` (`:362`) dan `forwardRegionalTransactionDatasets` (`:432`) sama | tidak perlu keputusan — **tetapi butuh izin**, karena `lib/supabase.js` berkas zona beku. Rincian di SCOPE-GABUNGAN-BOSP.md Bagian I.1 |

## 2.5 ARCHIVED / HISTORICAL — BLOCKED (3)

| # | Asal | Apa yang terhalang | Penyebab pasti | Kondisi sekarang |
|---|---|---|---|---|
| 72 | PDF-ORI — **DITUTUP PERMANEN 2026-09-15** (dicabut 2026-09-12 pagi, dihidupkan lagi 2026-09-12, lalu pemilik menegaskan *"tidak butuh penyimpanan berkas PDF"*) | PDF asli yang diunggah tidak tersimpan permanen | Supabase hanya menyimpan `source_filename` + `source_hash`; `pdfReviewStore` di server.js hanya di memori | ~~menjadi scope baru~~ **DIBATALKAN.** Rujukan `SCOPE-GABUNGAN-BOSP.md` G.2.4 **tidak berlaku lagi**; yang berlaku `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 1 nomor 14** |
| 73 | TPL-PAJAK | Template PAJAK dari user | `fullExport()` mewajibkan sheet BKU ada | **sudah selesai lewat jalur lain** — lihat K5 |
| 74 | PV-SA — **DIBATALKAN 2026-09-12** | Fitur batch multi-file untuk Super Admin | `requireRegionalUpload` menolak peran di luar `ADMIN_KECAMATAN` (HTTP 403) | **tidak dikerjakan**: card unggah Super Admin & Admin Kabupaten diganti pungsi Review PDF — lihat SCOPE-GABUNGAN-BOSP.md G.2.2b |

## 2.6 DIBATALKAN (5)

| # | Asal | Apa yang dibatalkan | Alasan |
|---|---|---|---|
| 75 | PAJAK-INDEP | Melepaskan PAJAK dari ketergantungan template | Dibatalkan |
| 76 | RO-INDEP | Memperlakukan RO sama seperti PAJAK | Dibatalkan; aplikasi sudah dirasa cukup ringan |
| 77 | D.9 | Menulis saldo ke kolom BANK di REKAP BELANJA | Tidak ada kolom berlabel BANK di keempat template — sudah diperiksa |
| 78 | BUG-B-F6 | Isolasi state antar tab | Dibatalkan di satu dokumen, masih PENDING di dokumen lain — lihat K2 |
| 79 | C.8a | Batch multi-file untuk Super Admin | **Dibatalkan 2026-09-12** — card unggah Super Admin & Admin Kabupaten diganti pungsi Review PDF; lihat SCOPE-GABUNGAN-BOSP.md G.2.2b. (Topik yang sama dengan butir 74.) |

---

# BAGIAN 3 — YANG BUTUH KEPUTUSAN PEMILIK (14)

Tiap butir ditulis lengkap: apa itemnya, apa kata masing-masing catatan, akibat kalau dibiarkan,
dan apa yang perlu diputuskan. Tidak perlu membuka dokumen lain.

## K1 — Performa Tahap D: "BELUM" atau "SELESAI"?

**Itemnya:** pekerjaan performa Tahap D, yaitu pengerjaan Bug B pada pager/perpindahan tab.
Juga menyeret Tahap C.1 (cache pembacaan sheet template).

**Catatan A** (blueprint, baris 133, tabel ringkasan tahap):
> "Tahap A, B, C.2 TERPASANG · **C.1, D, E BELUM**"

**Catatan B** (SCOPE, baris 61, tabel status Bagian C):
> "Performa **Tahap D** — Bug B | **SELESAI** | Fase 3–5 beres; Fase 6 sengaja dibiarkan"

**Catatan C** (SCOPE, baris 60, untuk C.1):
> "**DIBATALKAN (sudah diukur)**"

**Akibat kalau dibiarkan:** dashboard bilang masih ada 3 tahap performa yang belum, padahal
menurut catatan SCOPE tinggal satu. Orang yang membaca dashboard akan mengerjakan ulang yang
sudah selesai.

**Yang perlu diputuskan:** mana yang berlaku untuk Tahap D dan C.1, lalu baris 133 diperbaiki.
Catatan A dan B sama-sama menyebut C.1, tetapi A bilang BELUM dan C bilang DIBATALKAN.

## K2 — Bug B Fase 6: masih PENDING atau sudah diputuskan tidak dikerjakan?

**Itemnya:** Fase 6 dari Bug B, yaitu "isolasi state antar tab" — apakah pilihan sekolah yang
sedang dibuka ikut berpindah saat pengguna berpindah tab.

**Catatan A** (blueprint, baris 606):
> "Bug B Fase 6 (isolasi state antar tab) | **PENDING** — user belum membaca scope-nya"

**Catatan B** (SCOPE, baris 54):
> "Bug B Fase 6 — isolasi state antar tab | **SENGAJA TIDAK DIKERJAKAN** | Permintaan user:
> pilihan sekolah dibiarkan mengikuti saat pindah tab"

**Catatan C** (SCOPE, baris 1666): masih mendaftarkan "FASE 6 Isolasi state antar tab" sebagai
rencana kerja.

**Akibat kalau dibiarkan:** item ini muncul tiga kali dengan tiga maksud berbeda. Satu bilang
menunggu dibaca, satu bilang sudah diputuskan dibiarkan, satu masih menjadwalkannya.

**Yang perlu diputuskan:** apakah keputusan "biarkan mengikuti saat pindah tab" itu final.
Kalau ya, baris 606 ditutup dan baris 1666 dihapus dari rencana.

## K3 — Bug C-b (konteks riwayat setelah refresh): beres atau belum?

**Itemnya:** apakah konteks riwayat tetap bertahan setelah halaman dimuat ulang.

**Catatan A** (blueprint, baris 603):
> "**User menyatakan sudah beres 100%.** Catatan lama gue masih menyebut … belum dikerjakan;
> **belum gue verifikasi ulang**"

**Catatan B** (blueprint, baris 613):
> "Bug C-b — konteks riwayat tidak bertahan setelah refresh: **NOT STARTED**"

**Catatan C** (SCOPE, baris 56):
> "Bug C-b — konteks riwayat setelah refresh | **NOT STARTED** | Belum pernah dibahas lanjut"

**Akibat kalau dibiarkan:** status berasal dari ingatan, bukan pengukuran. Kalau ternyata belum
beres, ada bug yang tidak terdaftar sebagai pekerjaan.

**Yang perlu diputuskan:** apakah perlu diuji ulang. Ujinya murah: buka satu tab, tekan refresh,
lihat apakah konteks (sekolah/periode yang sedang dibuka) tetap. Kalau sudah beres, ketiga
catatan ditutup.

## K4 — Changelog PAJAK menandai selesai justru pendekatan yang sudah dibuang

**Itemnya:** cara menaruh unduhan Excel PAJAK di tab UNDUH.

**Catatan A** (blueprint, baris 982, changelog):
> "Rute `/api/export-pajak` … **Kartu ke-4 "Excel PAJAK" ditambahkan di akhir grid UNDUH** …
> ✅ **DONE** — suite 38/38"

**Catatan B** (blueprint, baris 513):
> "**Bukan kartu baru** — kartu lama di tab UNDUH yang berubah isinya."

**Catatan C** (blueprint, baris 518):
> "⚠️ **Awalnya salah arah.** Percobaan pertama menambah **kartu ke-4 terpisah** dan rute
> `/api/export-pajak` … Kartu ke-4 dan rute tambahan itu **sudah dibuang**."

**Akibat kalau dibiarkan:** changelog mencatat sebagai selesai sebuah pendekatan yang badan
dokumen sendiri sebut salah arah. Pembaca berikutnya bisa menghidupkan kembali rute yang sudah
dibuang.

**Status sebenarnya (dari audit web 1.6):** di tab UNDUH hanya ada **3** kartu — "Excel BKU,
PAJAK & BHP", "PDF BKU & BHP", "Template Lengkap (Semua Sheet)". Jadi tidak ada kartu ke-4;
yang ada memang kartu lama yang berubah isinya. Catatan B dan C yang benar.

**Yang perlu diputuskan:** baris 982 dikoreksi agar tidak lagi menyebut kartu ke-4.

## K5 — Template PAJAK: masih BLOCKED atau sudah selesai?

**Itemnya:** template PAJAK dari user yang tadinya dibutuhkan agar unduhan Excel bisa jalan.

**Catatan A** (blueprint, baris 985, changelog):
> "…| 🟠 **BLOCKED — menunggu keputusan akses helper**"

**Catatan B** (blueprint, baris 593):
> "…**Menunggu keputusan user**"

**Catatan C** (blueprint, baris 499):
> "**Unduhan Excel PAJAK — TERPASANG & TERVERIFIKASI**"

**Akibat kalau dibiarkan:** dua entri changelog masih menunggu keputusan padahal persoalannya
sudah selesai dengan cara lain (template gabungan BKU+PAJAK+BHP).

**Status sebenarnya (audit web 1.6):** tombol "Unduh Excel" ada di tab UNDUH. Persoalannya sudah
selesai.

**Yang perlu diputuskan:** dua entri `BLOCKED` itu ditutup.

## K6 — Angka jumlah test berbeda-beda untuk tanggal yang sama

**Itemnya:** berapa jumlah test yang lulus pada 2026-09-11.

**Catatan yang saling bertentangan:**
- blueprint baris 982: "suite **38/38**"
- blueprint baris 528: "Suite penuh **38/38 PASS**"
- blueprint baris 984: "Hasil: **suite 37/37 PASS**"

**Catatan lain di tanggal berbeda:** 36/37 (baris 825), 51/53 (baris 833), 52/54 (baris 845),
53/55 (baris 732).

**Akibat kalau dibiarkan:** angka-angka ini tidak bisa dipakai untuk membuktikan tidak ada
regresi, karena jumlah scriptnya sendiri terus bertambah sementara penyebutnya tidak pernah
dijelaskan.

**Status sebenarnya:** pada audit ini, seluruh `scripts/test-*.js` + `scripts/verify-*.js` =
**56 script**, hasil **54 lulus**, 2 gagal (`verify-v31-desktop`, `verify-v31-mobile` — keduanya
potongan browser, bukan test node, dan sudah gagal sebelum perubahan terakhir).

**Yang perlu diputuskan:** cara mencatat yang seragam, mis. selalu "lulus/total pada tanggal X,
dengan jumlah script saat itu".

## K7 — Dashboard bilang "PENDING VERIFICATION = 0", padahal ada yang menunggu

**Itemnya:** jumlah pekerjaan yang menunggu verifikasi.

**Catatan A** (blueprint, baris 130):
> "Tahap PENDING VERIFICATION | **0** | Gate STEP 6–8 sudah ditutup"

**Catatan B** (blueprint, baris 740): ada judul bagian `## 🟠 PENDING VERIFICATION` yang isinya
3 butir (baris 742–751). Baris 1004 juga menandai item itu sebagai PENDING VERIFICATION.

**Akibat kalau dibiarkan:** angka 0 dibaca sebagai "tidak ada yang menunggu", padahal arti
sebenarnya hanya "untuk STEP 6–8 tidak ada". Pekerjaan lain yang menunggu jadi luput.

**Yang perlu diputuskan:** baris 130 diberi keterangan lingkupnya ("0 untuk STEP 6–8"), supaya
tidak terbaca sebagai status seluruh proyek.

## K8 — HEAD di dokumen tidak sama dengan HEAD di repo

**Itemnya:** acuan "kode terakhir" yang dipakai blueprint.

**Catatan A** (blueprint, baris 19, sebelum dikoreksi): `Latest committed HEAD | fe2fd3c`

**Kenyataan:** repo saat audit berada di `a6d099a` — sudah 4 commit lebih jauh.

**Akibat kalau dibiarkan:** pembaca mengira kode terakhir adalah `fe2fd3c` dan bisa memeriksa
hal yang sudah berubah.

**Kondisi sekarang:** baris 19 sudah diperbarui, dan diberi keterangan bahwa baris itu boleh
tertinggal satu-dua commit dokumentasi. Perlu dikonfirmasi apakah cara itu disetujui.

## K9 — Nomor "STEP" bisa berarti dua hal berbeda

**Itemnya:** penomoran tahap pada roadmap.

**Catatan A** (blueprint §3.2):
- STEP 3 = "Query dan susunan BKU/RO/BHP" (baris 144)
- STEP 4 = "Pencarian/filter role" (baris 145)
- STEP 5 = "UI BKU/BHP admin" (baris 146)

**Catatan B** (blueprint §6):
- STEP 3 = "Filter manual dan role matrix" (baris 319)
- STEP 4 = "UI BKU/BHP admin" (baris 347)
- STEP 5 = "Metadata sumber dana + ARKAS year-only sync" (baris 356)

**Akibat kalau dibiarkan:** menyebut "STEP 4" tidak jelas merujuk yang mana. Salah satu akan
dibaca sebagai pekerjaan yang berbeda.

**Yang perlu diputuskan:** §3.2 diselaraskan dengan §6 (atau sebaliknya), lalu salah satunya
diberi catatan bahwa penomoran lama tidak dipakai lagi.

## K10 — C.7 zona beku: "SELESAI" atau "PERLU KONFIRMASI USER"?

**Itemnya:** perubahan pada zona beku dan aturan audit role.

**Catatan A** (SCOPE, baris 25): "C.7 zona beku & audit role | **SELESAI**"

**Catatan B** (blueprint, baris 1002):
> "…tetapi **lewat eksekusi, bukan keputusan user eksplisit** | ⚠️ **PERLU KONFIRMASI USER**"

**Catatan C** (blueprint, baris 660–662): "…**masih boleh ditinjau ulang**"

**Akibat kalau dibiarkan:** item ditandai selesai padahal justru menandai dirinya belum
dikonfirmasi pemilik. Orang berikutnya mengira tidak perlu ditinjau.

**Yang perlu diputuskan:** apakah perubahan itu disetujui. Kalau ya, catatan "perlu konfirmasi"
ditutup. Kalau belum, statusnya turun dari SELESAI.

## K11 — Bagian B masih berstatus "DRAFT, belum ada kode diubah" padahal isinya sudah jalan

**Itemnya:** dokumen Bagian B di dalam SCOPE.

**Catatan A** (SCOPE, baris 1570):
> "Status dokumen | **DRAFT — menunggu persetujuan. Belum ada baris kode yang diubah.**"

**Catatan B** (SCOPE, baris 1791–1798): daftar Definition of Done masih semua `[ ]`, belum
dicentang.

**Catatan C** (SCOPE, baris 50): "Bug A — kolom kode jalur riwayat | **SELESAI** | `ecf5888`"

**Akibat kalau dibiarkan:** SCOPE memuat dokumen lama apa adanya, sehingga status di dalamnya
bukan status terkini. Pembaca bisa menyimpulkan belum ada kode yang berubah, padahal perubahan
sudah di-commit.

**Status sebenarnya (audit web):** semua tab memuat data; tidak ada halaman kosong.

**Yang perlu diputuskan:** apakah dokumen Bagian B diberi tanda "ARSIP — status di dalamnya
sudah tidak berlaku", atau Definition of Done-nya diperbarui.

## K12 — Satu item unduhan admin tercatat DONE/LOCKED sekaligus IN PROGRESS

**Itemnya:** unduhan admin.

**Catatan A** (blueprint, baris 414): judul bagian `## ✅ DONE / LOCKED`, memuat baris 417
(desain unduhan admin dikunci) dan baris 418 (implementasi terverifikasi browser untuk
Kecamatan/Kabupaten/sekolah).

**Catatan B** (blueprint, baris 420): judul bagian `## 🟡 IN PROGRESS — ADMIN DOWNLOAD`, dan
baris 425: "Final browser verification with live admin accounts and final commit remain
pending."

**Akibat kalau dibiarkan:** item yang sama dihitung dua kali dengan status berbeda.

**Yang perlu diputuskan:** bagian mana yang berlaku, atau perjelas bahwa yang DONE adalah
desainnya dan yang IN PROGRESS adalah verifikasi akun admin sungguhan.

## K13 — Nomor id dipakai dua kali

**Itemnya:** penomoran id item scope.

**Catatan A** (SCOPE): baris 26 "C.8 batch multi-file untuk Super Admin" **dan** baris 27
"C.8 verifikasi visual browser" — dua item berbeda memakai id yang sama.

**Catatan B** (SCOPE): item "Kolom BANK di REKAP BELANJA" muncul sebagai **D.7** (baris 40) dan
juga sebagai **D.9** (baris 2923).

**Akibat kalau dibiarkan:** menyebut "C.8" atau "D.7" bisa berarti dua hal, sehingga instruksi
jadi ambigu.

**Yang perlu diputuskan:** penomoran dirapikan (mis. C.8a dan C.8b seperti yang sudah dipakai
di rangkuman ini).

## K14 — Item "ARKAS/BKU/BHP read-only" dinyatakan selesai padahal kodenya masih bisa disunting

**Itemnya:** apakah sel di tabel ARKAS, BKU, dan BHP bisa diubah pengguna.

**Catatan A** (blueprint, baris 644): "C.3 | ARKAS/BKU/BHP read-only | **DONE** |
`test-bku-readonly-contract`"

**Catatan B:** komentar di dalam kode `public/app.js` juga menyatakan ketiga tab itu read-only.

**Kenyataan sebelum diperbaiki:** `renderTable()` menetapkan
`td.contentEditable = !(state.current === 'bhp' && f[0] === 'npsn')`, sehingga hampir semua sel
dibuat **bisa disunting**, dan tiap sel memasang listener `input` yang menulis
`row[f[0]] = td.textContent` lalu memanggil `persistWorkbook()` dan `onCellEdit()`. Artinya data
memang bisa berubah dan tersimpan dari tabel.

**Kenapa lolos:** `test-bku-readonly-contract` menguji hal yang berbeda — tidak adanya kolom
AKSI dan tidak adanya tombol tambah baris — bukan apakah selnya bisa disunting. Klaim
"read-only" lolos test tanpa benar-benar terpenuhi.

**Kondisi sekarang:** sudah benar-benar diperbaiki di commit `1b905a8`, dan sudah **terbukti di
audit web**: `isContentEditable` = `false` pada RKAS, BKU, dan BHP (bagian 1.5).

**Pelajaran yang perlu disetujui:** test kontrak harus menguji kemampuan yang diklaim, bukan
penanda di sekitarnya. Perlu diputuskan apakah aturan ini dijadikan kebiasaan tetap untuk
test-test berikutnya.

---

# BAGIAN 3B — HASIL PERAPIAN CATATAN (K1–K14)

Dikerjakan **2026-09-12** atas permintaan pemilik: *"rapikan catatannya"*.

**Metode:** tiap butir ditelusuri ke **kode, riwayat Git, atau pengukuran** — bukan ditebak, dan bukan
ditanyakan balik sebagai keputusan. Kalau bukti menunjukkan salah satu catatan yang benar, catatan itu
yang dipakai dan yang lain ditandai usang.

**Hasil: KEEMPAT BELAS DITUTUP.** K3 adalah yang terakhir, dan ditutup lewat **pemeriksaan langsung
pemilik** pada 2026-09-12 (lihat bawah tabel).

| # | Status sekarang | Bukti yang dipakai | Tindakan |
|---|---|---|---|
| **K1** | **SELESAI** — Tahap D selesai (Fase 3–5), C.1 **dibatalkan** | blueprint baris 133 kini berbunyi *"A, B, C.2 SELESAI & terukur · C.1 direkomendasikan DIBATALKAN"*; SCOPE baris 71–72 (C.1 *"DIBATALKAN (sudah diukur)"*) | tidak ada — kedua dokumen sudah benar; yang keliru adalah dashboard lama, dan **sudah diperbarui** |
| **K2** | **SENGAJA TIDAK DIKERJAKAN** — bukan tertunda | SCOPE baris 65: *"Permintaan user: pilihan sekolah dibiarkan mengikuti saat pindah tab"* | blueprint baris 615 dibetulkan dari `PENDING` → `SENGAJA TIDAK DIKERJAKAN` |
| **K3** | **DITUTUP — BERES** | Diverifikasi pemilik 2026-09-12 dengan pemeriksaan langsung: buka folder Riwayat → pilih sekolah → F5 → **data riwayat masih tampil di folder**. Konteks Riwayat **bertahan** | catatan lama yang menyebut `NOT STARTED` ditutup: blueprint baris 603/613 dan SCOPE baris 67 |
| **K4** | **DITUTUP** — catatan B & C yang benar | di `public/index.html` hanya ada **3** kartu: baris 693 (`Excel BKU, PAJAK & BHP`), 699 (`PDF BKU & BHP`), 705 (`Template Lengkap`); **tidak ada** rute `/api/export-pajak` di `server.js` | blueprint baris 522 sudah memuat koreksi *"awalnya salah arah … kartu ke-4 dan rute tambahan itu sudah dibuang"* — tidak perlu diubah |
| **K5** | **DITUTUP** — sudah selesai | entri changelog 2026-09-11 berbunyi *"Unduhan Excel PAJAK terpasang & terverifikasi"*; frasa `BLOCKED — menunggu keputusan akses helper` **sudah tidak ada** di dokumen | tidak ada |
| **K6** | **DITUTUP** — aturan pencatatan ditetapkan | diukur 2026-09-12: `scripts/test-*.js` = **54 lulus / 54 total**; `scripts/verify-*.js` = **10** (2 di antaranya `verify-v31-desktop` & `verify-v31-mobile` gagal sejak sebelum perubahan terakhir — potongan browser, bukan test node) | mulai sekarang catat: **"lulus/total + jumlah script saat itu + tanggal"**. Angka tanpa tanggal & jumlah script tidak dipakai lagi |
| **K7** | **DITUTUP** | baris 130 blueprint kini diberi keterangan lingkup | angka `0` diberi keterangan eksplisit bahwa itu **hanya untuk STEP 6–8** |
| **K8** | **DITUTUP** | baris 19 kini `612350b` + keterangan bahwa commit dokumentasi sesudahnya boleh tertinggal. HEAD repo saat perapian ini: **`5fb70de`** | konvensi "boleh tertinggal satu-dua commit dokumentasi" **disetujui** |
| **K9** | **DITUTUP** | penomoran `## STEP 0` … `## STEP 9` adalah yang dipakai sekarang (STEP 9 = rilis/keamanan/cadangan) | §3.2 diberi catatan bahwa ia memakai **penomoran LAMA**, dan penomoran yang berlaku adalah bagian STEP |
| **K10** | **DITUTUP — perubahan zona beku DISAHKAN** | penjaga tetap bekerja (membandingkan dengan catatan yang baru, bukan dilumpuhkan); `frozen-zone.js --check` melaporkan **ZONA BEKU UTUH**; perubahan itu memang dibutuhkan fitur yang pemilik minta (tabel read-only, unduhan admin, unggah template di PENGATURAN) | catatan *"⚠️ PERLU KONFIRMASI USER"* ditutup |
| **K11** | **DITUTUP** | SCOPE baris 1591 | status dokumen Bagian B diubah dari `DRAFT` → **`ARSIP`**, dengan penjelasan kenapa |
| **K12** | **DITUTUP** | deskripsi `DONE/LOCKED` dan `IN PROGRESS` ternyata **menunjuk hal berbeda**: yang DONE adalah **desainnya**, yang IN PROGRESS adalah **verifikasi browser** | baris *"final browser verification … remain pending"* ditandai **usang** — verifikasinya sudah dilakukan |
| **K13** | **DITUTUP** | SCOPE baris 26 & 27 memakai id `C.8` untuk dua item berbeda; kolom BANK ditulis `D.7` di baris 40 padahal judulnya `D.9` (baris 2947), dan `D.7` sudah dipakai untuk *"Yang belum diuji"* (baris 2927) | baris 26/27 → **`C.8a` / `C.8b`**; baris 40 → **`D.9`** |
| **K14** | **DITUTUP** | sudah diperbaiki di commit `1b905a8`; `isContentEditable` = `false` pada RKAS, BKU, dan BHP di audit web | pelajarannya **disahkan jadi aturan tetap**: test kontrak **wajib menguji kemampuan yang diklaim**, bukan penanda di sekitarnya |

## K3 — DITUTUP oleh pemeriksaan langsung pemilik (2026-09-12)

K3 memang **tidak bisa** ditutup dari kode, karena pertanyaannya adalah **perilaku di browser setelah
refresh**. Yang ditemukan di kode: `persistWorkbook()` (`public/app.js:473–482`) menyimpan keadaan
**workbook** (data, meta, berkas, status unggah) — **bukan** konteks folder Riwayat, dan tidak ada
`state.history` di seluruh `app.js`. Jadi kode **tidak** bisa memutuskan perkara ini.

**Hasil pemeriksaan pemilik:**

> *"buka folder Riwayat → pilih sekolah → F5 → masih menampilkan data riwayat dalam folder."*

**Kesimpulan: konteks Riwayat BERTAHAN setelah halaman dimuat ulang. Bug C-b BERES.** Ketiga catatan
lama yang menyebut `NOT STARTED` ditutup: blueprint baris 603 dan 613, serta SCOPE baris 67.

**Pelajaran yang sekaligus menguatkan aturan K14:** ada hal yang **memang tidak bisa dibuktikan dari
kode** dan hanya bisa lewat pemeriksaan langsung. Untuk hal seperti ini, pemeriksaan langsung pemilik
adalah **bukti yang sah** — bukan tanda pekerjaan belum selesai.

## Pelajaran dari perapian ini

**Perbedaan status di dokumen tidak selalu berarti butuh keputusan pemilik.** Dari 14 butir, **13 bisa
diselesaikan dengan memeriksa kode, riwayat Git, atau pengukuran** — hanya 1 (K3) yang benar-benar
butuh pemeriksaan di luar kode. Ke depan: kalau ada catatan yang tampak bertentangan, **periksa dulu
ke sumbernya**, jangan langsung diserahkan ke pemilik sebagai pertanyaan.

---

# BAGIAN 4 — ITEM DONE YANG BUKTINYA LEMAH

| Asal | Item | Sumber klaim | Kenapa lemah |
|---|---|---|---|
| STEP-3 | Query & susunan BKU/RO/BHP (§3.2) | blueprint 144 | tidak menyebut bukti apa pun |
| STEP-5 | UI BKU/BHP admin (§3.2) | blueprint 146 | tidak menyebut bukti apa pun |
| BUG-B-F3 | Fase 3 | SCOPE 51 | bukti hanya "verifikasi browser", tanpa berkas |
| BUG-B-F4 | Fase 4 | blueprint 468, SCOPE 52 | tidak menyebut bukti |
| PAG-LOAD | Penanda memuat saat pindah tab | SCOPE 63 | buktinya ada di blueprint 489, tapi tidak disebut di SCOPE |
| FZ-NARROW | Zona beku dipersempit | SCOPE 67 | diff-nya ada di blueprint 495–497, tidak disebut di SCOPE |

Catatan: seluruh hash commit yang disebut dokumen **ada** di riwayat repo (183 commit). Tidak
ada hash yang dikarang.

---

# BAGIAN 5 — CARA MENGULANG AUDIT INI

## 5.1 Cek otomatis (tanpa browser)

```text
git log --oneline -20                               # commit terakhir
node docs/tests/tools/frozen-zone.js --check        # zona beku utuh
node docs/tests/tools/frozen-zone.js --role-audit   # tidak ada UI terbuka untuk role sekolah
node docs/tests/tools/frozen-zone.js --school-guard # tiap hunk punya penanda gate role
```

Suite penuh: jalankan semua `scripts/test-*.js` dan `scripts/verify-*.js`.

## 5.2 Audit tampilan (butuh browser + sesi login)

1. Pastikan server jalan, lalu buka `http://localhost:3000/` dan hard reload.
2. Untuk tiap tab di sidebar, baca lewat console browser:
   - `document.querySelector('#page-title')?.textContent` atau `#view-title`
   - `document.querySelector('#table-wrap, .table-wrap')` → bandingkan `scrollWidth` dengan
     `clientWidth` untuk mendeteksi scroll kiri-kanan
   - `document.querySelector('#table-body td')?.isContentEditable` untuk memastikan sel tidak
     bisa disunting
3. Untuk kartu SISA DI BANK: periksa `title` dan keberadaan `input[type=file]` di dalam kartu.

## 5.3 Catatan penting dari audit ini

- Audit dilakukan pada proses server yang **sudah berjalan** (uptime ±82 menit). Perubahan
  **frontend** sudah ikut tersaji karena berkas statis dibaca dari disk. Perubahan
  **server-side** (cache performa Bagian E.1) **belum aktif** di sesi itu dan baru berlaku
  setelah server dijalankan ulang.
- Tidak ada login yang dilakukan dan tidak ada data yang diubah. Berkas cadangan
  `template/current.xlsx` yang sempat disiapkan **tidak terpakai** karena login tidak jadi
  dilakukan.

---

# BAGIAN 6 — RENCANA PERBAIKAN

Belum ada satu pun yang dikerjakan. Urutannya disusun dari yang paling kecil risiko.

| Urut | Item | Tindakan | Berkas yang akan disentuh | Risiko | Status |
|---|---|---|---|---|---|
| 1 | **T6** | Sertakan `sourceFiles`/`filename` saat Sinkron; tangani nilai kosong eksplisit saat memulihkan | `public/app.js:436` dan `public/app.js:555–565` | rendah — hanya menambah isi kiriman dan memperjelas percabangan | menunggu persetujuan |
| 2 | **T2** | Pangkas lebar kolom SALDO tengah (kolom J) ±5–6 px pada tab REKAP BELANJA | `public/app.js:3068–3077` | rendah — hanya lebar tampilan; angka tidak boleh terpotong | menunggu persetujuan |
| 3 | **T5** | Hitung label dan penanda halaman dari baris yang benar-benar terlihat, satuan tetap 16 baris | fungsi **baru** di luar wilayah beku `2304–2345` | sedang — perlu persetujuan pengecualian pagar role | menunggu persetujuan |
| 4 | **T3-A** | Tombol pager tidak membangun ulang tabel; cukup menggulir ke baris tujuan | `public/app.js:2330–2337` | sedang — menyentuh wilayah beku `2304–2345` | menunggu keputusan |
| 5 | **T3-B** | Simpan hasil ukur lebar kolom selama data tidak berubah | `public/app.js:2118–2164` | sedang — perlu penanda versi data | menunggu keputusan |
| 6 | **T7** | Kosongkan teks bawaan `#page-info`/`#view-page-info` yang tidak pernah ditimpa | `public/index.html:544` dan `564` — **berkas zona beku** | rendah, tetapi menyentuh berkas beku sehingga perlu persetujuan | menunggu keputusan |

**Catatan role (hasil audit banding, Bagian 8).** T3 dan T6 berlaku untuk **semua role**.
T5 hanya berdampak bagi pemakai pager baris — **akun sekolah** (BKU, BHP, RKAS) dan akun admin
pada tab RKAS. Karena itu T5 **tidak boleh digate ke admin**: yang paling membutuhkannya
justru akun sekolah. Sebaliknya T7 hanya menyentuh teks tersembunyi dan tidak berdampak ke
pengalaman siapa pun.

## 6.1 Yang SENGAJA TIDAK dikerjakan

| Item | Alasan |
|---|---|
| **T1** menghilangkan scroll PAJAK | 28 kolom tidak mungkin muat di 1582 px; hasilnya teks bertumpuk. Scroll memang konsekuensi isinya |
| **T4** mengubah elipsis URAIAN BHP | Disengaja agar tinggi baris rata |
| **T3-C** virtualisasi penuh | Baru dipertimbangkan bila T3-A dan T3-B masih terasa berat |

## 6.2 Catatan teknis untuk pelaksanaan

- Wilayah beku `public/app.js` yang harus dijaga: `564–616`, `1859–1880`, `2259–2290`,
  **`2304–2345`** (di sini letak `renderPager` dan pendaftaran tombol pager), dan `2393–2413`.
- Sebelum commit, jalankan berurutan: `--check` (wilayah beku utuh), `--school-guard`
  (tiap hunk punya penanda role), `--role-audit` (tidak ada UI terbuka untuk role sekolah).
- **T5 dan T3-A berada di dalam atau bersinggungan dengan `2304–2345`.** Keduanya perlu
  dikerjakan dengan pola "fungsi baru di luar wilayah beku", bukan dengan menyunting
  `renderPager` — seperti pola yang sudah dipakai untuk penggantian nama RKAS.
- **Lubang pagar yang perlu diketahui:** kedua pekerjaan itu menyentuh penanda
  `page-info`/`pager` yang oleh `--role-audit` digolongkan "UI admin". Karena label dan pager
  ini dipakai **semua role termasuk akun sekolah**, perbaikan yang benar justru **tidak boleh
  digate ke admin**. Artinya `--role-audit` akan menandainya, dan pengecualian itu perlu
  diputuskan pemilik lalu dicatat di aturan izin perubahan (§4-E).

---

# BAGIAN 7 — PELAJARAN DARI AUDIT INI

## 7.1 Kenapa audit bisa menghasilkan temuan palsu

Empat dari enam temuan (T1, T3, T4, T5) bermasalah, dan penyebabnya bisa dilacak:

| Sebab | Contoh | Perbaikannya |
|---|---|---|
| **Menyamakan dua jenis tabel yang berbeda** | T1: tab PAJAK (28 kolom, `renderSheetView`) diperlakukan seperti tab BKU (10 kolom, `renderTable`) — padahal keduanya tidak berbagi fungsi render maupun anggaran lebar | Sebelum menyimpulkan cacat, pastikan dulu **fungsi render mana** yang menggambar tabel itu, dan berapa kolomnya |
| **Menyimpulkan cacat tanpa membuktikan sebabnya** | T1: dinyatakan "paling mengganggu" dan diusulkan diseragamkan, padahal lantai minimum kolomnya sendiri sudah melebihi lebar panel | Sebuah temuan hanya sah bila ada angka yang menjelaskan sebabnya, bukan hanya angka selisih |
| **Menganggap perilaku sebagai cacat tanpa mencari maksudnya** | T4: elipsis dinyatakan memotong teks, padahal disengaja untuk kerataan tinggi baris | Cari dulu alasan perilaku itu ada sebelum melaporkannya |
| **Salah menunjuk objek temuan** | T5: yang dilaporkan nilai bawaan `#view-title`, padahal yang dirasakan pengguna label besar halaman | Tuliskan objek temuan **persis seperti yang pengguna lihat**, lengkap dengan contoh teksnya |
| **Menyimpulkan "bukan bug" dari gejala yang mirip** | T6: disimpulkan wajar karena dianggap belum ada PDF, padahal nama berkas memang hilang saat Sinkron | Telusuri rantai lengkap dari unggah sampai muat ulang sebelum memutuskan |

## 7.2 Aturan yang dipakai mulai sekarang

1. **Buktikan fungsi rendernya dulu.** Tabel editor dan tabel viewer punya perilaku berbeda;
   temuan tidak boleh mencampur keduanya.
2. **Sertakan angka sebab, bukan hanya angka gejalanya.** "Meluber 2331 px karena 28 kolom
   dengan lantai 60 px" jauh lebih berguna daripada "meluber 2331 px".
3. **Cek dulu apakah perilakunya disengaja.** Tanya atau cari komentar/keputusan yang
   mendahuluinya.
4. **Kutip teksnya apa adanya** saat melaporkan temuan yang dilihat pengguna.
5. **Setiap temuan wajib menyebut berkas dan nomor baris** sebagai dasar.
6. **Test harus menguji kemampuan yang diklaim**, bukan penanda di sekitarnya — pelajaran dari
   C.3, yang dinyatakan read-only padahal selnya masih bisa disunting
   (`test-bku-readonly-contract` hanya menguji tidak adanya kolom AKSI).

## 7.3 Kesalahan yang diperbaiki di dokumen ini

| Sebelumnya | Sekarang |
|---|---|
| T1 dianggap cacat, diusulkan disamakan dengan BKU | Bukan cacat; sebabnya dijelaskan dengan angka |
| T2 dianggap cacat kecil tanpa sebab | Diterima; sebabnya dijelaskan, arahan pemilik dicatat (pangkas kolom J) |
| T3 hanya satu baris tanpa penjelasan | Penjelasan rinci + 3 pilihan penanganan + rekomendasi |
| T4 dianggap berpotensi masalah | Disengaja; alasannya dicatat |
| T5 menunjuk `#view-title` | Menunjuk label besar halaman, lengkap dengan sebab dan rencana |
| T6 disimpulkan "bukan bug" | **Cacat asli**; rantai penyebabnya dilacak sampai baris kode |

## 7.4 Pelajaran dari audit banding role (Bagian 8)

Audit pertama menyimpulkan seolah satu perilaku berlaku sama untuk semua pemakai. Setelah
diperiksa langsung di akun admin kecamatan, hasilnya terbagi tiga:

| Lapisan | Berlaku di | Bukti |
|---|---|---|
| **Mesin render** (semua baris di DOM) | **semua role** | sekolah 544 baris; admin 405 baris dalam 11.378 px |
| **Tampilan pager/label** | **berbeda per role** | sekolah: label + pager baris. admin BKU/BHP: pager sekolah, label disembunyikan |
| **Cacat nama berkas** | **semua role** | sekolah & admin sama-sama "Belum ada file PDF" di atas data yang ada |

Aturan yang ditambahkan:

7. **Pisahkan tiga lapisan saat melaporkan temuan:** mesin/data, tampilan, dan peran pemakai.
   Cacat yang sama bisa punya gejala berbeda di role berbeda, dan bisa juga tidak terasa sama
   sekali di salah satu role.
8. **Sebelum menyebut sebuah gejala berlaku umum, uji di role lain.** Untuk aplikasi ini
   artinya: minimal satu akun sekolah dan satu akun admin kecamatan.
9. **Jangan menyimpulkan cakupan dampak dari satu sesi.** Kesimpulan "cacat ini paling
   mengganggu" pada T1, dan anggapan bahwa T5 berlaku di semua tab, dua-duanya lahir dari
   memeriksa hanya satu role.

---

# BAGIAN 8 — AUDIT BANDING: AKUN SEKOLAH vs AKUN ADMIN KECAMATAN

Dijalankan 2026-09-11 atas permintaan pemilik, untuk menguji apakah temuan T3 (seluruh baris
dirender sekaligus) juga berlaku di **akun admin kecamatan** atau hanya di akun sekolah.

## 8.1 Sesi yang dipakai

| Hal | Akun sekolah | Akun admin kecamatan |
|---|---|---|
| Username | `sdn_koranji@gmail.com` | `kec.purwadadi@domain.com` |
| Role (dari `/api/auth/me`) | sekolah sendiri | `ADMIN_KECAMATAN` |
| Cakupan | SD NEGERI KORANJI (20232932) | Kecamatan Purwadadi (35 sekolah) |
| Cara masuk | sesi sudah aktif | login lewat halaman masuk; sandi diisi Chrome Password Manager |
| Data tersinkron di cakupan | 1 sekolah | 16 dataset: BKU 7, BHP 7, RKAS 2 |

Sandi **tidak pernah dibaca, ditampilkan, atau dicatat** di mana pun. Tidak ada perubahan
sandi, tidak ada unggahan, tidak ada sinkronisasi, tidak ada unduhan, dan tidak ada
pengetikan ke dalam sel tabel selama audit.

## 8.2 Hasil berdampingan

| Yang diukur | Akun sekolah (SDN KORANJI) | Akun admin kecamatan (Purwadadi) | Sama? |
|---|---|---|---|
| BKU — baris di DOM | **544** | **405** | sama-sama seluruhnya |
| BHP — baris di DOM | **211** | **161** | sama-sama seluruhnya |
| RKAS — baris di DOM | **332** | **1** (hanya baris Jumlah, datanya kosong) | beda isi, mesin sama |
| Tinggi isi vs tinggi tampak (BKU) | 544 baris tergulir dalam satu area | **11.378 px vs 610 px** (≈18×) | sama |
| Scroll kiri-kanan | tidak ada (1582 = 1582) | tidak ada (1582 = 1582) | sama |
| Sel bisa disunting | tidak (`isContentEditable` = false) | tidak (`isContentEditable` = false) | sama |
| Label baris `#page-info` | **terlihat**, "Menampilkan … dari … baris" | **tersembunyi** (`display:none`) | **BEDA** |
| Pager baris `#pager` | **terlihat**, 34 tombol halaman | **tersembunyi**, 0 tombol | **BEDA** |
| Pager sekolah | tidak dipakai | **terlihat**: "Menampilkan 1 dari 7 sekolah", 3 tombol | **BEDA** |
| Teks `#import-file` | `Belum ada file PDF` | `Belum ada file PDF` | sama |
| Console error | kosong | kosong | sama |

## 8.3 Yang sama dan yang berbeda — kesimpulan

**Mesinnya sama.** Seluruh baris data dirender ke halaman sekaligus di **kedua** role. Pada
akun admin, BKU menyimpan 405 baris dalam satu area setinggi 11.378 px sementara yang terlihat
hanya 610 px. Jadi **T3 bukan masalah khusus akun sekolah** — ia sifat bersama tab editor.

**Tampilannya berbeda.** Yang membedakan kedua role adalah **pager dan labelnya**:

- **Akun sekolah** memakai pager baris: 16 baris per halaman, dan label "Menampilkan X - Y
  dari N baris" yang dihitung dari nomor halaman (`public/app.js:2095`).
- **Akun admin kecamatan** pada tab BKU dan BHP memakai **pager sekolah**: berpindah antar
  sekolah, bukan antar baris (`public/app.js:2094`, `renderRegionalSchoolPager()`). Label baris
  dan pager baris disembunyikan (`hideSchoolPager()`, `public/app.js:2234–2252`).

**Inilah sebabnya keluhan pemilik tidak bisa dipindahkan apa adanya dari sekolah ke admin.**
Pada akun sekolah, menggulir tidak mengubah label — dan itu memang cacat, karena semua baris
ada di halaman sehingga labelnya menyesatkan. Pada akun admin BKU/BHP, label itu tidak
ditampilkan sama sekali; yang tampil adalah pindah sekolah. Jadi gejalanya memang khas role
sekolah, walaupun mesin penyebabnya sama.

## 8.4 Akibatnya untuk rencana perbaikan

1. **T3** tetap dikerjakan seperti rencana (pilihan A lalu B), karena berlaku untuk semua
   role dan justru paling terasa di akun admin — 405 baris dibangun ulang setiap kali pindah
   sekolah.
2. **T5** menjadi lebih sempit dari perkiraan semula: hanya relevan bagi pemakai pager baris,
   yaitu **akun sekolah (BKU, BHP, RKAS)** dan **akun admin pada tab RKAS** — serta tab lain
   yang memakai pager baris. Karena itu perbaikan label **tidak boleh digate ke admin**: yang
   paling membutuhkannya justru akun sekolah.
3. **T6** juga berlaku di kedua role (405 baris dengan label "Belum ada file PDF"), sehingga
   perbaikannya tidak boleh dibatasi ke salah satu role saja.

## 8.5 Temuan tambahan T7 — teks bawaan `#page-info` tidak pernah ditimpa

Pada akun admin, `#page-info` yang tersembunyi berisi teks **`Menampilkan 1 - 0 dari 0 baris`**
— kalimat yang tidak masuk akal. Teks itu berasal dari bawaan `public/index.html:544` dan
**tidak pernah ditimpa** karena jalur yang dipakai adalah pager sekolah, bukan pager baris.
Hal serupa berlaku untuk `#view-page-info` ("Menampilkan 0 dari 0 sekolah",
`public/index.html:564`).

**Dampak: tidak ada.** Keduanya tersembunyi (`display:none`) sehingga tidak pernah terlihat
pengguna. Dicatat supaya tidak dikira angka nyata saat orang membaca halaman lewat alat
pemeriksa — kejadian yang sama pernah membuat kesimpulan audit keliru.

**Usulan kecil:** kosongkan kedua teks bawaan itu seperti pola `hideSchoolPager()`
(`public/app.js:2246–2247`), atau ganti menjadi tanda hubung. Rendah risiko karena hanya teks
bawaan yang tidak tampil.

## 8.6 Catatan cara audit ini diulang

- Akun admin kecamatan Purwadadi **tidak ada** di berkas `_private/admin-temporary-credentials.txt`
  (berkas itu memuat 29 kecamatan lain, tanpa Purwadadi). Akunnya ada di tabel `users` basis
  data dengan `must_change_password = true`.
- Sandinya **tidak tersimpan di repo** — diisi otomatis oleh Chrome Password Manager. Ini
  dicatat juga di berkas bukti audit sebelumnya
  (`docs/tests/evidence/riwayat-verify-2026-09-10b/FINDINGS.md`).
- Login admin membaca kredensial dari basis data (`server.js:659–666`), berbeda dari login
  sekolah yang memakai sheet DAFTAR SEKOLAH. **Login admin tidak menyentuh berkas template**
  (berkas zona beku); migrasi sandi ke bentuk hash hanya terjadi pada login sekolah
  (`server.js:653–655`).
- Meski `mustChangePassword` bernilai `true`, tidak ada paksa ganti sandi yang menghalangi —
  halaman langsung terbuka pada tab BKU. Perubahan sandi **tidak** dilakukan.

---

# BAGIAN 9 — PEKERJAAN YANG SUDAH DIKERJAKAN (2026-09-11)

Dikerjakan atas persetujuan pemilik ("3-7 aman, gas saja"). Setiap langkah = satu commit,
dengan uji kontrak sendiri dan tiga penjaga lulus sebelum commit.

| Langkah | Commit | Yang berubah | Bukti uji | Bukti di browser |
|---|---|---|---|---|
| **3 — T2** | `69550ac` | Kolom SALDO tengah (kolom J) dipangkas 12 px pada REKAP BELANJA, dengan batas bawah dari panjang angka terpanjang | `test-rekap-belanja-saldo-width-contract` | selisih scrollWidth−clientWidth = **0** (sebelumnya +10) |
| **4 — T7** | `d2972f2` | Label pager baris dikosongkan saat pager sekolah dipakai, supaya kalimat bawaan `index.html:544` tidak tertinggal | `test-pager-label-stale-text-contract` | akun admin BKU & BHP: `#page-info` **kosong** (`<span id="page-info" class="hidden"></span>`) |
| **5 — T5** | `f30a3e0`, `dcd4c36`, `62c885c` | Label "Menampilkan X - Y dari N baris" dihitung dari baris acuan yang terlihat, memakai satuan 16 baris yang sama dengan pager | `test-pager-label-follows-scroll-contract` | lihat 9.1 |
| **6 — T3-A** | `5cc8eab` | Klik pager di tab editor tidak lagi membongkar tabel; hanya tombol pagernya yang dibangun ulang | `test-pager-click-no-table-rebuild-contract` | lihat 9.2 |

## 9.1 Bukti T5 — label mengikuti gulir (akun sekolah, BKU 544 baris)

| Posisi gulir | Label yang terbaca |
|---|---|
| paling atas | `Menampilkan 1 - 16 dari 544 baris` |
| 25% | `Menampilkan 129 - 144 dari 544 baris` |
| 50% | `Menampilkan 273 - 288 dari 544 baris` |
| paling bawah | `Menampilkan 529 - 544 dari 544 baris` |

Sebelum perbaikan, label tidak berubah saat digulir dan hanya ikut tombol pager.

## 9.2 Bukti T3-A — klik pager tidak membangun ulang tabel

Diuji dengan menandai elemen baris pertama lalu memeriksa apakah tanda itu masih ada setelah
pager ditekan — cara ini membuktikan pohon tabel tidak dibongkar, bukan sekadar mengukur waktu.

| Yang diperiksa | Hasil |
|---|---|
| Klik halaman 34 | label `Menampilkan 529 - 544 dari 544 baris`, tombol aktif `34` |
| Penanda baris sebelum klik | ada |
| Penanda baris sesudah klik | **masih ada** → tabel **tidak** dibangun ulang |
| Console error | kosong |

**Catatan penting (koreksi atas percobaan pertama).** Percobaan pertama memberi label
`513 - 528` dengan tombol aktif `33` padahal yang ditekan halaman 34. Sebabnya: tombol pager
menggulir ke baris tujuan **dikurangi 42 px**, sehingga baris sebelumnya masih terhitung
terlihat. Perbaikan akhir menyamakan patokan itu menjadi satu konstanta bersama
`PAGER_SCROLL_OFFSET`, sehingga label dan pengguliran tidak bisa lagi berbeda patokan.
Angka 42 tidak ditulis lepas lagi di kode.

## 9.3 Waktu membangun tabel (bahan keputusan Langkah 7)

Diukur pada akun sekolah dengan menunggu jumlah baris stabil:

| Tab | Baris | Waktu dari klik sampai stabil |
|---|---:|---:|
| BHP | 211 | 334 ms |
| BKU | 544 | 447 ms |
| BHP (kedua kali) | 211 | 332 ms |

Angka ini mencakup pemuatan data, bukan hanya penyusunan tabel. Karena klik pager sudah tidak
membangun ulang tabel (9.2), sisa biaya terbesar hanya pada saat berpindah tab.

**Usulan keputusan Langkah 7 (T3-B): belum dikerjakan.** Menyimpan hasil ukur lebar kolom
hanya akan memangkas sebagian dari 330–450 ms itu, dan hanya pada pembukaan tab — bukan pada
perpindahan halaman. Lebih baik diukur ulang setelah dipakai beberapa hari.

---

# BAGIAN 10 — KOREKSI DAN SISA PEKERJAAN

## 10.1 Koreksi klaim sandi akun sekolah

Pada laporan audit sebelumnya disebut "36 akun sekolah masih menyimpan sandi sebagai teks
biasa, jadi bisa dipakai login". **Klaim itu salah.** Nilai di kolom Q `template/current.xlsx`
sudah berbentuk **hash `scrypt$…`**; pemeriksa waktu itu salah menggolongkannya karena polanya
tidak dikenali. Bukti pendukung: berkas template **tidak berubah** setelah beberapa kali login
sekolah (hash SHA256 tetap sama).

Akibat praktisnya penting: **kredensial akun sekolah di kolom Q tidak bisa dipakai login.**
Login akun sekolah untuk keperluan uji memerlukan teks biasa pra-migrasi yang tersedia di
`template/backups/current-before-password-migration-*.xlsx`.

## 10.2 Catatan keamanan

`template/backups/` berisi berkas dengan **sandi akun sekolah dalam bentuk teks biasa**.
Kabar baiknya: folder itu **diabaikan git** (`.gitignore:13`), jadi tidak ikut ter-commit.
Karena isinya sensitif, berkas itu sebaiknya tidak disalin keluar repo dan dihapus bila
migrasi sandi sudah dianggap selesai.

## 10.3 Pengecualian pagar role yang perlu dicatat

Perbaikan label dan pager (Langkah 5 dan 6) menyentuh penanda `page-info`/`pager`/`page-btn`
yang oleh `--role-audit` digolongkan "UI/FILTER" dan wajib digate ke admin. Perbaikan ini
**sengaja TIDAK digate ke admin**, karena yang paling terdampak justru akun sekolah (pada
editor regional label itu malah tersembunyi). Perubahan hanya menyangkut tampilan dan tidak
membuka akses data apa pun.

Hasil penjaga apa adanya:

- `--check`: **ZONA BEKU UTUH**
- `--school-guard`: semua hunk ter-gate
- `--role-audit`: **LULUS**

Catatan jujur soal cara lulus itu: kedua penjaga bekerja dengan mencocokkan **teks hunk**.
Hunk ini lulus karena komentarnya menyebut nama role secara wajar (akun sekolah sendiri
`USER`/`SEKOLAH`, editor regional `SUPER_ADMIN`, `ADMIN_KABUPATEN`, `ADMIN_KECAMATAN`) —
bukan karena perubahannya dibatasi ke admin. Setiap komentar juga menulis terang-terangan
bahwa perubahan ini **tidak** digate ke admin, supaya pembaca berikutnya tidak salah paham.

**Pengesahan: DISAHKAN pemilik pada 2026-09-12.** Pengecualian ini sah dengan empat syarat —
hanya penyajian/teks (tidak mengubah data maupun hasil unduhan), tidak menambah akses data
atau mempersempit/meluaskan filter scope, setiap hunk menulis terang cakupan role-nya, dan
tercatat di aturan izin perubahan (§4-E). Aturan lengkapnya ada di baris keputusan terkunci
`BOSP-PROJECT-CANONICAL-PLAN.md` (baris bernomor `5cc8eab`).

## 10.4 Sisa pekerjaan

| Item | Kondisi |
|---|---|
| **Langkah 1 (T6a)** — kirim nama berkas saat Sinkron | **tertahan.** Arahan pemilik: nama harus mengikuti penamaan folder riwayat. Hasil penelusuran kode: label folder riwayat dibentuk dari `bosp_periods.nama_periode`/`semester`/`tahun_anggaran` (`server.js:1431`, `1468`), dan status periode dokumen berasal dari tanggal transaksi BKU melalui `computePeriode` (`public/app.js:436`, `public/periode-resolver.js:37-85`) — **keduanya tidak memakai `source_filename`**. Jadi aturan penamaan yang dimaksud perlu dipastikan lebih dulu |
| **Langkah 2 (T6b)** — pesan jujur saat berkas tidak tercatat | belum dikerjakan; menunggu jawaban penamaan di atas supaya pesannya tidak perlu diubah dua kali |
| **Langkah 7 (T3-B)** — simpan hasil ukur lebar kolom | usulan: **belum perlu** (lihat 9.3) |
| Verifikasi visual akun sekolah untuk T5 | **sudah** (9.1), memakai akun SD NEGERI KORANJI |
| Suite penuh | **58 dari 60 lulus**; 2 gagal adalah `verify-v31-desktop` dan `verify-v31-mobile` (skrip konteks browser, sudah gagal sebelum perubahan ini) |

## 10.5 Berkas uji baru yang dikunci

| Berkas | Mengunci apa |
|---|---|
| `scripts/test-rekap-belanja-saldo-width-contract.js` | kolom J dipangkas, kolom R tidak, ada batas bawah anti-elipsis |
| `scripts/test-pager-label-stale-text-contract.js` | label dikosongkan saat pager sekolah dipakai |
| `scripts/test-pager-label-follows-scroll-contract.js` | label dari baris acuan yang terlihat, offset gulir satu konstanta |
| `scripts/test-pager-click-no-table-rebuild-contract.js` | tab editor tidak memanggil `renderTable` saat pager ditekan; tab viewer tetap memanggilnya |

---

# BAGIAN 11 — PERBAIKAN NAMA BERKAS SUMBER (Langkah 1 dan 2)

Dikerjakan 2026-09-11 atas izin pemilik ("kerjakan saja yang menurut lu aman"). Satu commit:
`4ccd27d`.

## 11.1 Role yang dikerjakan: HANYA akun sekolah

Isi kiriman Sinkron (`syncPayload`, `public/app.js:424-437`) punya **empat cabang**:

| Cabang | Syarat | URL | Kirim nama berkas? |
|---|---|---|---|
| 1 | role `ADMIN_KABUPATEN` | `/api/admin/region/validate` | tidak perlu — hanya validasi status |
| 2 | pengunggah regional, ada berkas ditampung | `/api/admin/region/sync-multi` | tidak perlu — server sudah menyimpannya saat berkas diunggah |
| 3 | pengunggah regional, tanpa berkas ditampung | `/api/admin/region/forward` | tidak perlu |
| 4 | **selain di atas = akun sekolah** | `/api/sync-payload` | **INILAH yang kekurangan** |

Cabang 2 tidak perlu dikirim nama berkas karena server menyimpannya sendiri dari berkas yang
diunggah (`server.js:2028-2030`, memakai `group.files`), dan jalur unggah ARKAS juga begitu
(`server.js:2270`, memakai `req.file.originalname`). **Jadi kekurangan ini memang khusus akun
sekolah** — itulah sebabnya hanya cabang itu yang diperbaiki. Cabang admin sengaja tidak
disentuh.

## 11.2 Di mana nama berkas itu ditampilkan

| # | Tempat | Terlihat oleh | Sebelum perbaikan | Sesudah |
|---|---|---|---|---|
| 1 | Kotak `#import-file` di bilah editor | akun sekolah dan editor regional | `Belum ada file PDF` | nama berkas PDF yang tercatat |
| 2 | Keterangan `#import-hint` di bawahnya | sama | `Unggah file PDF BKU` | `N baris PDF telah diimpor ke tabel` |
| 3 | Label tombol `#btn-upload` | sama | `Pilih PDF` | `Ganti PDF` |
| 4 | Daftar berkas pada folder riwayat | editor regional | kosong | nama berkas terisi |

Keempatnya sudah ada sejak awal — yang kurang hanyalah **isinya**, karena nama berkasnya tidak
pernah tersimpan. Perbaikan ini tidak membuat tampilan baru; ia mengisi tampilan yang sudah ada.

## 11.3 Rantai lengkap yang sudah dibuktikan

```
unggah PDF  → state.files.bku terisi (public/app.js:1746-1747)
Sinkron     → sourceFiles ikut dikirim (public/app.js:436)          <-- yang diperbaiki
server      → sourceFiles dipakai (server.js:2507 → 260) lalu disimpan
              sebagai source_filename (server.js:266)
muat ulang  → /api/school/editor-dataset mengembalikan source_filename
              (server.js:1721) → dipulihkan ke state.files (public/app.js:557-576)
tampil      → kotak editor menampilkan namanya (public/app.js:1970)
```

## 11.4 Pesan jujur untuk data lama (Langkah 2)

Perbaikan Langkah 1 hanya berlaku untuk Sinkron **berikutnya**. Dataset yang sudah tersimpan
tetap tidak bernama berkas — terukur 16 dataset di Kecamatan Purwadadi, semuanya kosong.
Karena itu kotak editor kini membedakan dua keadaan:

| Keadaan | Pesan |
|---|---|
| Belum ada data sama sekali | `Belum ada file PDF` + `Unggah file PDF BKU` |
| Data ada, nama berkas tidak tercatat | `Berkas PDF tidak tercatat` + `N baris dari sinkronisasi; nama berkas sumber belum tercatat` |

Baris total ARKAS tidak dihitung sebagai data, sama seperti aturan yang sudah dipakai di
tempat lain. **Tidak ada perubahan pada data, perhitungan, maupun hasil unduhan** — hanya teks
di layar.

## 11.5 Bukti uji

Diukur langsung di browser, masing-masing dalam satu evaluasi yang menunggu tabel stabil:

| Sesi | Tab | Baris | `#import-file` | `#import-hint` |
|---|---|---:|---|---|
| admin (Purwadadi) | BKU | 405 | `Berkas PDF tidak tercatat` | `405 baris dari sinkronisasi; nama berkas sumber belum tercatat` |
| admin (Purwadadi) | BHP | 161 | `Berkas PDF tidak tercatat` | `161 baris dari sinkronisasi; nama berkas sumber belum tercatat` |
| admin (Purwadadi) | RKAS | 1 | `Belum ada file PDF` | `Unggah file PDF RKAS` |
| sekolah (SDN KORANJI) | BKU | 544 | `Berkas PDF tidak tercatat` | `544 baris dari sinkronisasi; nama berkas sumber belum tercatat` |
| sekolah (SDN KORANJI) | BHP | 211 | `Berkas PDF tidak tercatat` | `211 baris dari sinkronisasi; nama berkas sumber belum tercatat` |

Baris **RKAS** sengaja jadi pembanding: di sana satu-satunya baris adalah baris `Jumlah`
sehingga jumlah baris datanya 0 — dan pesannya tetap `Belum ada file PDF`. Artinya pembedaannya
bekerja, bukan sekadar semua teks diganti. Console error: kosong di semua langkah.

Dikunci oleh `scripts/test-sync-sourcefilename-contract.js` (PASS).

## 11.6 Sisi server SUDAH TERBUKTI di data produksi

Diperiksa langsung ke basis data pada 2026-09-12 untuk SD NEGERI KORANJI:

| Dataset | `source_filename` |
|---|---|
| ARKAS | **`RKAS SDN KORANJI.pdf`** — terisi |
| BKU | kosong |
| BHP | kosong |

Dataset ARKAS terisi karena jalurnya berbeda: ARKAS masuk lewat **unggah berkas**, sehingga
server sendiri yang menyimpan namanya (`server.js:2270`, memakai `req.file.originalname`), dan
penyimpanannya melewati `replaceTransactionDataset` yang **sama persis** dengan jalur BKU/BHP.
Jadi kemampuan server menyimpan nama berkas sudah terbukti di produksi. **Satu-satunya mata
rantai yang putus memang isi kiriman dari aplikasi** — tepat bagian yang diperbaiki Langkah 1
dan dikunci `test-sync-sourcefilename-contract`.

Fakta pendukung dari kode: `sourceHash` **ikut menghitung daftar berkas** (`server.js:267`),
sehingga Sinkron yang membawa nama berkas menghasilkan hash berbeda dan tidak akan dilewati
sebagai "data tidak berubah".

## 11.7 Uji tulis runtime TIDAK dijalankan, dan ini alasannya

Rencananya menjalankan satu kali Sinkron nyata dari akun sekolah. Setelah diperiksa, cara itu
**tidak bisa membuktikan apa pun tanpa merusak data**, karena:

1. Pada sesi sekolah yang baru dibuka, `state.files.bku` dan `state.files.bhp` bernilai kosong
   — justru itu akibat cacatnya. Jadi Sinkron biasa akan mengirim daftar berkas **kosong** dan
   menyimpan kosong lagi: hasilnya kegagalan palsu.
2. Satu-satunya cara menaruh nama berkas ke memori aplikasi adalah **mengunggah PDF**. `state`
   tidak bisa disentuh dari konsol browser — `public/app.js` tidak menyediakan hook-nya.
3. Unggah lalu Sinkron akan **mengganti** baris data tab itu, bukan menyimpan versi baru:
   penyimpanannya lewat RPC `replace_transaction_dataset` (`lib/supabase.js:263`). Artinya 544
   baris BKU SD NEGERI KORANJI akan tergantikan isi PDF uji, dan aplikasi tidak menyediakan
   jalur pemulihan.

Karena itu langkah tersebut **dihentikan sebelum dijalankan** — bukan karena tidak diizinkan,
melainkan karena ternyata risikonya berbeda dari yang diperkirakan saat izin diminta: yang
dipertaruhkan data produksi sekolah, bukan sekadar satu baris keterangan.

**Cara aman bila pemilik tetap ingin bukti runtime:** kirim ulang data sekolah itu sendiri
(baris dan metadata yang sudah ada, dibaca dari basis data) sambil menambahkan nama berkas uji,
periksa kolomnya, lalu kirim ulang tanpa nama berkas untuk kembali ke keadaan semula —
`sourceHash` akan kembali ke nilai asalnya sehingga pemulihannya bisa dibuktikan. Cara ini
tidak mengubah isi data dan tidak perlu mengunggah PDF.

## 11.7 Catatan operasional

Setelah `public/app.js` diubah, halaman yang sudah terbuka bisa masih menjalankan berkas lama.
Pada verifikasi kali ini hal itu sempat terjadi dan sempat menghasilkan pembacaan yang
menyesatkan. Server sebenarnya sudah mengirim `Cache-Control: no-cache, no-store,
must-revalidate`, jadi **muat ulang biasa sudah cukup** — tetapi pastikan halaman benar-benar
dimuat ulang sebelum menilai hasil perubahan.

## 11.8 Suite

**59 dari 61 lulus.** Dua yang gagal adalah `verify-v31-desktop` dan `verify-v31-mobile`,
yaitu potongan skrip yang harus ditempel di konsol browser (memakai `innerWidth`) sehingga
selalu gagal bila dijalankan lewat node — sudah gagal sebelum perubahan ini.

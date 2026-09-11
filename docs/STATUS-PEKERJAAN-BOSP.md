# AUDIT STATUS PEKERJAAN BOSP

Tanggal audit: 2026-09-11
HEAD: `a6d099a`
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

## 1.9 Temuan baru dari audit web (tidak ada di dokumen mana pun sebelumnya)

| # | Temuan | Angka | Dampak |
|---|---|---|---|
| T1 | Tab **PAJAK** masih perlu scroll kiri-kanan | 3913 vs 1582 (+2331) | Paling mengganggu; tabel 2,5× lebih lebar dari layar |
| T2 | Tab **REKAP BELANJA** meluber tipis | 1592 vs 1582 (+10) | Kecil, tapi tetap memunculkan scrollbar |
| T3 | Tab editor merender **seluruh** baris, bukan per halaman | BKU 544 baris, RKAS 332, BHP 211 di DOM sekaligus | Pager berfungsi sebagai penggeser posisi, bukan pemotong data. Beban render sisi browser besar — relevan dengan keluhan lambat |
| T4 | Sel URAIAN pada **BHP** memakai `overflow:hidden; text-overflow:ellipsis; white-space:nowrap` | — | Teks uraian panjang terpotong dengan elipsis, bukan melipat. Perlu diketahui pengguna saat mencetak/membaca |
| T5 | `#view-title` bawaan berbunyi "Sheet" | index.html:554 | Tidak tampil di layar, tetapi menyesatkan saat orang membaca DOM |
| T6 | Teks "Belum ada file PDF" muncul di tab BKU | index.html:514 | Bukan bug: memang belum ada PDF BKU yang diunggah, datanya dari sinkronisasi |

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

## 2.3 IN PROGRESS (3)

| # | Asal | Apa maksudnya | Sudah jalan | Belum | Web? |
|---|---|---|---|---|---|
| 57 | PERF-A | Cache server untuk performa | Terpasang penuh di jalur admin (`lib/regional-cache.js`, commit `361a090`) dan sejak `67f1ff9` juga di jalur akun sekolah | Perlu restart server agar bagian server-side ikut aktif di sesi yang sedang jalan | – |
| 58 | PERF-D | Performa Tahap D (pager Bug B) | Fase 3–5 selesai seluruhnya | Statusnya sendiri bertentangan antar dokumen — lihat K1 | ✓ pager tampil di semua tab |
| 59 | BUG-B-CAK | Cakupan pager sekolah | Semua tab data kecuali REKAP SEMESTER, REKAP BELANJA, UNDUH | Tab **RKAS belum** dilayani, karena endpoint data regional per sekolah belum menyediakan RKAS | ✓ pager RKAS ada tapi masih 1/2/21 internal |

## 2.4 PENDING (12)

| # | Asal | Apa yang belum dikerjakan | Kenapa belum | Butuh keputusan? |
|---|---|---|---|---|
| 60 | STEP-9 | Release, keamanan, backup, deployment | Sengaja paling akhir | tidak |
| 61 | A3 | Perubahan model template periodik | Dibuat sebagai scope khusus, belum disentuh | ya |
| 62 | BUG-C-b | Konteks riwayat tidak bertahan setelah refresh | Statusnya bertentangan (K3); belum diverifikasi ulang di browser | ya |
| 63 | PERF-C1 | Cache pembacaan sheet template (menguntungkan admin **dan** sekolah) | Satu catatan menyebut sudah dibatalkan setelah diukur, catatan lain masih menghitungnya sebagai belum | ya |
| 64 | PERF-E | Tier 3: render tabel besar | Akan mengubah cara tabel dibangun | ya |
| 65 | ARKAS-DATA | Jalur data RKAS per sekolah | Tanpa ini, pager di RKAS hanya menggeser baris yang sudah ada | ya |
| 66 | C.8a | Batch multi-file untuk Super Admin | Terhalang: `requireRegionalUpload` menolak peran selain `ADMIN_KECAMATAN` (HTTP 403) | ya |
| 67 | C.8b | Verifikasi visual browser atas perubahan UI Bagian C | Belum dijalankan | tidak |
| 68 | D.5 | Uji end-to-end unggah rekening koran dengan sesi sekolah | Butuh unggah berkas sungguhan dari akun sekolah | tidak |
| 69 | D.6 | Verifikasi visual browser Bagian D | Belum dijalankan | tidak |
| 70 | E.5 | Verifikasi visual tabel BKU/BHP dan label RKAS | **Sudah terverifikasi di audit web ini** (1.2, 1.4, 1.5) — tinggal ditutup | tidak |
| 71 | TOOLS-CLEAN | Bersih-bersih `docs/tests/tools/` | ±15 script sekali pakai masih menumpuk | tidak |

## 2.5 BLOCKED (3)

| # | Asal | Apa yang terhalang | Penyebab pasti | Kondisi sekarang |
|---|---|---|---|---|
| 72 | PDF-ORI | PDF asli yang diunggah tidak tersimpan permanen | Supabase hanya menyimpan `source_filename` + `source_hash`; `pdfReviewStore` di server.js hanya di memori | masih terhalang |
| 73 | TPL-PAJAK | Template PAJAK dari user | `fullExport()` mewajibkan sheet BKU ada | **sudah selesai lewat jalur lain** — lihat K5 |
| 74 | PV-SA | Fitur batch multi-file untuk Super Admin | `requireRegionalUpload` menolak peran di luar `ADMIN_KECAMATAN` (HTTP 403) | masih terhalang |

## 2.6 DIBATALKAN (4)

| # | Asal | Apa yang dibatalkan | Alasan |
|---|---|---|---|
| 75 | PAJAK-INDEP | Melepaskan PAJAK dari ketergantungan template | Dibatalkan |
| 76 | RO-INDEP | Memperlakukan RO sama seperti PAJAK | Dibatalkan; aplikasi sudah dirasa cukup ringan |
| 77 | D.9 | Menulis saldo ke kolom BANK di REKAP BELANJA | Tidak ada kolom berlabel BANK di keempat template — sudah diperiksa |
| 78 | BUG-B-F6 | Isolasi state antar tab | Dibatalkan di satu dokumen, masih PENDING di dokumen lain — lihat K2 |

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

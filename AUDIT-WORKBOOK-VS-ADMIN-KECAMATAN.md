# Audit Read-only Workbook Referensi vs Aplikasi Admin Kecamatan

## 1. Ruang lingkup dan batasan

Audit ini hanya membaca dan membandingkan:

- Workbook referensi: `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`
- Source aplikasi: `server.js`, `public/index.html`, `public/app.js`, `lib/engine.js`, `lib/xlsx-ops.js`, `lib/supabase.js`
- Dokumen konteks: `README.md`, `Kondisi aplikasi sekarang.txt`, `ANALISIS-RILIS-STATUS-TERKINI.md`

Tidak dilakukan:

- Perubahan workbook.
- Perubahan kode aplikasi.
- Upload, sinkronisasi, edit, penyimpanan, approval, reset, atau perubahan data produksi.
- Perubahan Supabase atau `template/current.xlsx`.

Catatan teknis audit: workbook cukup besar/kompleks untuk dimuat penuh dengan ExcelJS dalam satu proses; audit struktur dilakukan menggunakan pembacaan XML/XLSX read-only melalui parser `lib/xlsx-ops.js` dan inspeksi source.

---

## 2. Ringkasan eksekutif

### Kesimpulan utama

Workbook referensi adalah **model kerja terintegrasi berbasis formula Excel**. Ia bukan sekadar kumpulan tabel. Alur bisnisnya adalah:

```text
Daftar Sekolah + Kode Rekening
              │
              ▼
             BKU ───────► PAJAK
              │
              ▼
              RO
              │
              ▼
     Rekap Semester I
              │
              ▼
        Rekap Belanja
              │
              ▼
          BA Rekon
              │
              ▼
       Lampiran BA Rekon
              │
              ▼
            SPTJM
              │
              ▼
             BHP
```

Aplikasi sekarang sudah meniru sebagian besar **nama tab, layout dasar, parser PDF, dan mesin komputasi sheet turunan**, tetapi viewer Admin Kecamatan belum setara dengan workbook dalam beberapa fungsi penting:

1. **Workbook memiliki pemilih sekolah berbasis NPSN/formula VLOOKUP; aplikasi Admin Kecamatan belum memiliki pemilih sekolah yang jelas untuk dokumen BA/LAM/SPTJM.**
2. **Workbook memiliki formula lintas sheet yang lengkap; aplikasi menghitung ulang melalui `lib/engine.js`, tetapi hanya dari payload runtime sekolah yang tersedia.**
3. **Workbook memiliki data agregat seluruh sekolah dalam satu file; aplikasi Admin Kecamatan seharusnya memakai query scoped dari master/data transaksi, tetapi transaksi BKU/BHP masih in-memory dan belum menjadi sumber kebenaran Supabase.**
4. **Workbook referensi berisi data tahun 2025 Semester I; aplikasi berjalan pada konteks 2026 Semester I. Periode, tahun, dan sumber data belum menjadi model periode persisten yang setara workbook.**
5. **Workbook memuat BHP sebagai data transaksi besar; aplikasi memiliki tab BHP, tetapi data kerja masih berasal dari upload/payload sekolah, bukan repositori transaksi terpusat.**
6. **Workbook mendukung kalkulasi formula dan referensi Excel; viewer web hanya menampilkan hasil yang sudah dibaca/di-override server dan tidak menjadi mesin spreadsheet penuh.**

### Status kesenjangan

| Area | Penilaian |
|---|---|
| Daftar tab utama | Sebagian besar sudah ada |
| Header/struktur visual dasar | Ada, tetapi tidak selalu sama dengan workbook referensi |
| Parser/upload PDF | Ada untuk BKU/BHP |
| Kalkulasi sheet turunan | Ada melalui `lib/engine.js` |
| Viewer Admin Kecamatan | Ada, tetapi belum lengkap sebagai workflow multi-sekolah |
| Pemilihan sekolah untuk dokumen | Belum memadai |
| Persistence BKU/BHP | Belum selesai; masih runtime/local/browser |
| Formula Excel penuh | Tidak sepenuhnya tersedia di viewer web |
| Audit perubahan transaksi | Belum menyeluruh |
| Export berdasarkan scope regional | Belum setara kebutuhan final |
| Periode 2025 vs 2026 | Belum dimodelkan sebagai dataset/version yang tegas |

---

## 3. Inventaris workbook referensi

Workbook memiliki **11 sheet**:

| Sheet workbook | Ukuran/indikator audit | Fungsi bisnis |
|---|---:|---|
| `Daftar Sekolah` | 1.064 baris XML; 15 kolom; 18 formula | Master sekolah, NPSN, nama, status, kecamatan, pagu, salur, rekening, kepala sekolah, bendahara |
| `Kode_Rekening` | 281 baris; 3 kolom; tanpa formula | Referensi kode rekening, uraian objek, blok belanja |
| `BKU` | 51.971 baris XML; 13.675 baris data; 10 kolom | Sumber transaksi utama: tanggal, kode, uraian, penerimaan, pengeluaran, saldo |
| `Pajak` | 129 baris; 22 kolom terdeteksi; 47 formula | Pajak dipungut, disetor, NTPN/NTB, dan sisa pajak |
| `Rekap_Semester_I` | 927 baris; 12 kolom; 71 formula | Agregat per sekolah: salur, saldo awal, belanja, total belanja, sisa, selisih |
| `RO` | 9.910 baris XML; 9.907 baris data; 6 kolom; 14.994 formula | Rincian objek belanja per NPSN dan kode rekening |
| `Rekap Belanja` | 924 baris; 11 kolom; 13.708 formula | Rekap pendapatan/belanja/saldo dan perbandingan rekap |
| `BA_Rekon` | 35 baris XML; 9 merge; 16 formula | Berita acara rekonsiliasi per sekolah |
| `Lamp.BA_Rekon` | 305 baris XML; 8 kolom; 299 formula | Lampiran rincian KdJns, KdRO, NmRO, jumlah, dan selisih |
| `SPTJM` | 34 baris XML; 11 kolom; 16 formula | Surat pernyataan tanggung jawab mutlak per sekolah |
| `BHP` | 27.620 baris XML; 23.319 baris data; 13 kolom; 102 formula | Rincian barang habis pakai, bukti, jumlah, harga, realisasi |

### Detail struktur penting workbook

#### `Daftar Sekolah`

Header utama yang ditemukan:

- `NO`
- `NPSN`
- `Nama Sekolah`
- `Status`
- `Alamat`
- `Kecamatan`
- `Pagu`
- `Salur Tahap I`
- `Nomor Rekening`
- `Nama Rekening`
- `Nama Kepala Sekolah`
- `NIP Kepala Sekolah`
- `Nama Bendahara`
- `NIP Bendahara`

Workbook referensi memuat sekolah lintas kecamatan dalam satu master. Contoh awal adalah `SD NEGERI BANTAR`, NPSN `20232589`, Kecamatan Binong. Ini menjelaskan mengapa penyajian langsung workbook tanpa filter scope akan membocorkan sekolah antar-kecamatan.

#### `BKU`

Struktur header transaksi yang terdeteksi mencakup:

- NPSN
- Tanggal
- Kode Kegiatan
- Kode Rekening
- Nomor Bukti
- Uraian
- Penerimaan
- Pengeluaran
- Saldo

BKU menjadi sumber formula untuk sheet turunan. Workbook memakai rentang formula besar sampai baris Excel maksimum, misalnya `BKU!$G$12:$G$1048576`.

#### `Pajak`

Struktur header bertingkat:

- Identitas transaksi: NPSN, Nama Sekolah, Tanggal, Kode Kegiatan, Kode Rekening, Nomor Bukti, Uraian/Belanja, Jumlah Belanja.
- Pajak dipungut: Nilai PPN, PPh 21, PPh 22, PPh 23, Pajak Daerah.
- Pajak disetor: Nilai PPN, No. NTPN, PPh 21, No. NTPN, PPh 22, No. NTPN, PPh 23, No. NTPN, Pajak Daerah, No. NTB.
- Sisa Pajak TA 2025: Nilai PPN, PPh 21, PPh 22, PPh 23, Pajak Daerah.

Formula utama PAJAK adalah selisih pajak dipungut dan disetor, misalnya:

```text
X4  = I4 - N4
Y4  = J4 - P4
Z4  = K4 - R4
AA4 = L4 - T4
AB4 = M4 - V4
```

#### `RO`

Header:

- NPSN
- KDJNS
- KODE REKENING
- RINCIAN OBJEK
- BLOK BELANJA
- JML
- NMSKL
- KECAMATAN

Formula contoh menunjukkan RO dikelompokkan menurut **kode rekening dan NPSN**, bukan hanya total wilayah:

```text
SUMIFS(BKU!G, BKU!D, kode_rekening, BKU!A, NPSN)
VLOOKUP(NPSN, Daftar Sekolah, nama sekolah)
VLOOKUP(NPSN, Daftar Sekolah, kecamatan)
```

#### `Rekap_Semester_I` dan `Rekap Belanja`

Keduanya menyajikan agregat per sekolah dengan identitas:

- Nomor
- NPSN
- Nama Sekolah
- Status
- Alamat
- Kecamatan
- Saldo Awal
- Jumlah Salur
- Komponen Belanja
- Total Belanja
- Sisa
- Rincian Sisa Dana
- Selisih/Keterangan

`Rekap Belanja` menggunakan formula `SUMIFS` terhadap RO berdasarkan kode rekening dan NPSN. Contoh formula workbook:

```text
SUMIFS(RO!F, RO!C, kode_rekening, RO!A, NPSN)
Saldo = Pendapatan + Saldo Awal - Belanja
```

#### `BA_Rekon`, `Lamp.BA_Rekon`, `SPTJM`

Ketiga sheet adalah dokumen per sekolah. Workbook memilih sekolah menggunakan sel NPSN/nomor urut, lalu mengisi data melalui VLOOKUP dan formula antar-sheet.

Contoh referensi:

```text
BA_Rekon!L4 -> VLOOKUP ke Rekap_Semester_I
BA_Rekon!E7 -> nama sekolah berdasarkan NPSN
BA_Rekon!E9 -> kecamatan berdasarkan NPSN
Lamp.BA_Rekon!E4 -> BA_Rekon!L4
Lamp.BA_Rekon!C5:C7 -> BA_Rekon!E7:E9
SPTJM!E4/E5/L5 -> BA_Rekon
```

Implikasinya: dokumen tidak dirancang sebagai daftar seluruh sekolah sekaligus. Dokumen dirancang sebagai **dokumen sekolah terpilih**.

#### `BHP`

BHP adalah data transaksi besar, bukan hanya kartu ringkasan. Workbook memuat sekitar 23 ribu baris data dengan kolom seperti:

- NPSN
- KdJns
- Tanggal
- Kode Kegiatan
- Kode Rekening
- Nomor Bukti
- ID Barang
- Uraian
- Jumlah
- Harga Satuan
- Realisasi

Ada formula seperti `LEFT(G16,11)` untuk menurunkan identitas/jenis dari uraian atau data sumber.

---

## 4. Inventaris aplikasi Admin Kecamatan sekarang

### Tab yang terlihat di UI

Dari `public/index.html`, menu utama aplikasi memuat:

1. ARKAS
2. BKU
3. PAJAK
4. REKAP SEMESTER
5. RO
6. REKAP BELANJA
7. BA REKON
8. LAM BA REKON
9. SPTJM
10. BHP
11. UNDUH

Menu `PENGATURAN` dan `RESET EMAIL` ada pada layout, tetapi pengaturan master dibatasi Super Admin dan reset email mengikuti role admin.

### Pemetaan tab aplikasi vs workbook

| Tab aplikasi | Sumber/implementasi sekarang | Status terhadap workbook |
|---|---|---|
| ARKAS | Editor/import PDF ARKAS; terkait `template RKAS.xlsx`/parser ARKAS | Tambahan aplikasi; bukan sheet utama workbook referensi |
| BKU | Editor data hasil parser PDF; state browser + payload runtime | Ada fungsi dasar; belum persistence DB |
| PAJAK | Viewer sheet template + override engine dari transaksi `Terima` di BKU | Struktur utama ada; belum semua aturan formula/metadata workbook dipastikan setara |
| REKAP SEMESTER | Viewer `REKAP TRIWULAN` dengan label UI `REKAP SEMESTER` | Ada; engine mengisi satu baris sekolah dari payload |
| RO | Viewer sheet RO; engine agregasi per kode rekening untuk payload aktif | Ada untuk payload; viewer regional memerlukan scope/payload yang benar |
| REKAP BELANJA | Viewer rekap dengan allowlist master regional dan reset cache | Ada; formula regional belum menjadi query transaksi persisten |
| BA REKON | Renderer dokumen HTML dari data sheet | Ada visual; pemilihan sekolah regional belum setara selector workbook |
| LAM BA REKON | Renderer HTML; KDRO diberi fixed/nowrap | Ada visual; belum setara formula/detail workbook dalam seluruh kondisi |
| SPTJM | Renderer HTML dari data sheet | Ada visual; belum setara workflow dokumen sekolah terpilih |
| BHP | Editor data hasil parser PDF | Ada fungsi dasar; belum terpusat/persisten |
| UNDUH | Export Excel/PDF/template lengkap | Ada, tetapi scope/export source perlu audit lanjutan sebelum public |

### Jalur otorisasi Admin Kecamatan

Aplikasi sudah memiliki middleware:

- `requireRegionalRead()` untuk endpoint regional master/summary.
- `requireScopedSheetViewer()` untuk akses viewer sheet.
- `listSchoolsInScope()` dari Supabase untuk scope kecamatan/kabupaten.
- `schoolAllowedForRegionalRole()` untuk aturan jenjang/status.

Aturan jenjang yang sudah tertulis:

- Admin Kecamatan: Negeri + SD/SDN.
- Admin Kabupaten: Negeri + SD/SDN/SMP.

Namun viewer sheet dan dokumen masih berbeda sifatnya:

- `RO`, `REKAP TRIWULAN`, `REKAP BELANJA` diberi allowlist sekolah master regional.
- `BA REKON`, `LAM BA REKON`, `SPTJM` bukan daftar seluruh sekolah; dokumen membutuhkan sekolah terpilih/payload aktif.
- Admin Kecamatan tidak memiliki selector sekolah yang setara sel pemilih NPSN di workbook.
- Transaksi masih dicari dari `payloadStore` in-memory, bukan tabel `bku`/`bhp` Supabase.

### Mesin komputasi aplikasi

`lib/engine.js` menghitung:

1. PAJAK dari baris BKU dengan uraian `Terima`, kecuali `Terima Dana`.
2. RO dari agregasi kode rekening dan penerimaan/pengeluaran BKU.
3. Rekap semester dari saldo awal, salur, dan belanja.
4. Rekap belanja dari komponen BBJ/BMM/BMA.
5. BA Rekon dari hasil agregasi.
6. LAM BA Rekon dari detail kode rekening dan subtotal.
7. SPTJM dari hasil BA Rekon.

Ini adalah pendekatan yang benar secara arah, tetapi berbeda dari workbook dalam hal persistence, selector, formula coverage, dan data lineage.

---

## 5. Gap fungsi dan struktur

### P0 — harus diperbaiki sebelum dianggap setara untuk operasional regional

#### Gap P0.1 — Tidak ada model periode/dataset yang setara workbook

**Bukti workbook:**

- Workbook jelas berlabel `Semester I Tahun 2025`.
- BKU, Rekap Semester, BA Rekon, Lampiran, dan SPTJM saling mengacu pada semester/tahun yang sama.
- Formula dan teks dokumen mengambil periode dari dataset yang sama.

**Aplikasi sekarang:**

- UI menampilkan konteks 2026.
- Payload memakai key `sekolah + periode + owner session`, tetapi masih berada di `Map` runtime.
- Belum ada tabel transaksi persisten per `school_id + periode` sebagai sumber kebenaran.

**Risiko:**

- Data tahun/semester dapat tercampur.
- Restart server menghilangkan payload runtime.
- Dokumen dan rekap tidak memiliki versi dataset yang dapat diaudit.

**Usulan:**

- Tambahkan entitas periode resmi: `tahun_anggaran`, `semester`, `periode_id`.
- Simpan setiap BKU/BHP dengan `school_id`, `periode_id`, `source_filename`, `source_hash`, `uploaded_by`, `uploaded_at`.
- Semua sheet turunan harus menerima `periode_id` dari server, bukan menebak dari state browser.
- Beri status dataset: `DRAFT`, `SYNCED`, `VERIFIED`, `LOCKED`.

#### Gap P0.2 — Dokumen BA/LAM/SPTJM belum memiliki selector sekolah regional

**Bukti workbook:**

- `BA_Rekon!L4` adalah NPSN sekolah terpilih.
- `Lamp.BA_Rekon` dan `SPTJM` mengambil identitas dari BA Rekon.
- Dokumen workbook adalah dokumen satu sekolah.

**Aplikasi sekarang:**

- Admin Kecamatan dapat membuka tab dokumen, tetapi UI tidak menunjukkan mekanisme pemilihan NPSN sekolah yang setara workbook.
- Server mengandalkan `npsn` query/payload atau membersihkan template lama.
- Tanpa payload aktif, dokumen tidak memiliki dataset sekolah yang jelas.

**Risiko:**

- Dokumen bisa kosong, memakai template lama, atau tidak jelas sekolah mana yang sedang diproses.
- User tidak dapat menghasilkan BA/LAM/SPTJM per sekolah secara terkontrol.

**Usulan:**

- Tambahkan selector `Sekolah` khusus untuk tab dokumen.
- Selector hanya berisi sekolah sesuai scope role dan jenjang role.
- Setelah sekolah dipilih, server membuat `document_context` dari `school_id + periode_id`.
- Tampilkan identitas aktif: nama sekolah, NPSN, kecamatan, periode, status sinkronisasi.
- Jika belum sinkron, tampilkan template lengkap dengan nilai dinamis kosong/nol—bukan menghapus layout dan bukan memakai baris pertama workbook.

#### Gap P0.3 — Transaksi BKU/BHP belum persisten dan belum menjadi sumber kebenaran Admin Kecamatan

**Bukti workbook:**

- RO, Pajak, Rekap Semester, Rekap Belanja, BA, Lampiran, dan SPTJM diturunkan dari BKU/BHP.
- Workbook memiliki satu hubungan formula yang jelas dari transaksi ke laporan.

**Aplikasi sekarang:**

- `payloadStore` adalah `Map` in-memory.
- Browser juga menyimpan data kerja pada `localStorage`.
- Schema Supabase sudah memiliki `bku` dan `bhp`, tetapi adapter CRUD transaksi belum menjadi jalur utama.

**Risiko:**

- Admin Kecamatan tidak benar-benar membaca seluruh transaksi sekolah dari DB.
- Data hilang saat restart atau tidak konsisten antar browser.
- Rekap tidak memiliki audit trail yang lengkap.

**Usulan:**

- Implementasikan CRUD/import transaksi Supabase.
- Upload PDF menjadi proses ingest idempotent berdasarkan `source_hash`.
- Simpan transaksi atomik per sekolah/periode.
- Hitung rekap server-side dari transaksi tersimpan.
- `localStorage` hanya menyimpan preferensi UI, bukan BKU/BHP.

#### Gap P0.4 — Formula workbook belum seluruhnya dimodelkan sebagai formula teruji

**Bukti workbook:**

- RO sekitar 14.994 formula.
- Rekap Belanja sekitar 13.708 formula.
- Lampiran sekitar 299 formula.
- Formula memakai `SUMIFS`, `VLOOKUP`, referensi antar-sheet, dan subtotal.

**Aplikasi sekarang:**

- `lib/engine.js` melakukan kalkulasi manual/override untuk pola utama.
- Ada asumsi/pemetaan kode tertentu, misalnya klasifikasi BBJ/BMM/BMA dan deteksi uraian `Terima`.
- Belum ada golden test yang membandingkan output engine dengan workbook referensi per sheet dan per contoh transaksi.

**Risiko:**

- Nilai terlihat benar pada sample sederhana, tetapi berbeda pada transaksi pajak, saldo, kode rekening, BHP, subtotal, atau sekolah lain.
- Perubahan template dapat membuat engine diam-diam tidak setara.

**Usulan:**

- Buat corpus golden: payload BKU/BHP + expected cell output dari workbook.
- Bandingkan nilai per sheet dan cell penting.
- Uji kasus: saldo awal, penerimaan, pajak, BHP, BBJ, BMM, BMA, saldo akhir, semester, dan sekolah tanpa transaksi.
- Versioning template dan engine bersama.

---

### P1 — fungsi penting yang belum setara atau masih terbatas

#### Gap P1.1 — PAJAK belum memiliki audit formula dan alur data selengkap workbook

Workbook PAJAK memiliki kolom pajak dipungut, disetor, NTPN/NTB, dan sisa dengan formula selisih. Aplikasi sudah membuat override dari BKU, tetapi perlu dipastikan:

- pemetaan jenis pajak terhadap kolom PPN/PPh/Pajak Daerah;
- nomor NTPN/NTB berasal dari sumber transaksi yang benar;
- koreksi manual tetap tersimpan per sekolah/periode;
- formula sisa tidak tertimpa oleh nilai default;
- data PAJAK lintas sekolah hanya tampil sesuai scope Admin Kecamatan.

**Usulan:** buat modul pajak terstruktur dengan tabel/detail evidence, bukan hanya mendeteksi teks uraian.

#### Gap P1.2 — BHP hanya tersedia sebagai editor/parser, belum sebagai rekap regional

Workbook BHP berisi lebih dari 23 ribu baris data dan memiliki formula turunan. Aplikasi memiliki tab BHP, tetapi belum ada:

- daftar BHP seluruh sekolah dalam scope kecamatan;
- filter sekolah/periode/kode rekening;
- agregasi jumlah dan realisasi per sekolah;
- hubungan server-side yang persisten dengan BKU dan lampiran.

**Usulan:** tambahkan viewer BHP regional setelah persistence transaksi selesai; jangan mengandalkan workbook gabungan sebagai database.

#### Gap P1.3 — Rekap Semester dan Rekap Belanja belum menyediakan status rekonsiliasi yang eksplisit

Workbook memiliki `Selisih` dan `Keterangan`, termasuk konsep validasi apakah saldo/rekap seimbang. Aplikasi menampilkan hasil tabel dan beberapa status, tetapi perlu model status formal:

- `BELUM_SINKRON`
- `SYNCED`
- `VALID`
- `SELISIH`
- `PERLU_REVIEW`

**Usulan:** status dihitung server-side dan ditampilkan per sekolah, bukan hanya diturunkan dari sel tampilan browser.

#### Gap P1.4 — Master workbook dan master Supabase berpotensi berbeda

Workbook `Daftar Sekolah` memuat 1.061 baris data dan data historis lintas kecamatan. Supabase adapter memiliki master sekolah dan filter role. Belum ada audit rekonsiliasi rutin:

- NPSN di workbook vs Supabase.
- Nama sekolah.
- Status Negeri/Swasta.
- Kecamatan.
- Kepala sekolah/bendahara.
- Pagu/salur.

**Usulan:** buat laporan `master_diff` read-only dan proses approval sebelum perubahan master.

#### Gap P1.5 — Export belum dibuktikan setara scope dan periodenya

Workbook adalah output laporan yang saling terhubung. Aplikasi menyediakan export Excel/PDF/template lengkap, tetapi audit ini belum menemukan golden comparison antara:

- export sekolah;
- export Admin Kecamatan;
- export Admin Kabupaten;
- workbook referensi dengan periode yang sama.

**Usulan:** export harus menerima `scope` dan `periode_id` yang berasal dari session/server; tambahkan watermark metadata sumber dan audit log export.

---

### P2 — perbedaan UI/operasional dan kualitas data

#### Gap P2.1 — Nama sheet workbook dan nama tab aplikasi tidak identik

Contoh:

- `Pajak` vs `PAJAK`.
- `Rekap_Semester_I` vs `REKAP SEMESTER`/`REKAP TRIWULAN`.
- `Rekap Belanja` vs `REKAP BELANJA`.
- `BA_Rekon` vs `BA REKON`.
- `Lamp.BA_Rekon` vs `LAM BA REKON`.
- `Kode_Rekening` vs `KODE REKENING`.

Perbedaan ini wajar untuk UI, tetapi perlu dictionary mapping resmi agar tidak menimbulkan kesalahan endpoint, export, dan audit.

#### Gap P2.2 — Workbook memiliki formula/cache; viewer web harus menyatakan sumber nilai

Workbook menyimpan formula dan cached values. Viewer web membaca XML dan memberi override. Perlu indikator apakah nilai berasal dari:

- master;
- payload sinkron;
- formula engine;
- cache template;
- input manual;
- hasil verifikasi.

**Usulan:** tambahkan metadata `source` per dataset/cell atau minimal badge sumber pada tab.

#### Gap P2.3 — Validasi kualitas data belum menjadi fitur audit

Workbook berpotensi mengandung nilai kosong, placeholder, formula, dan data historis. Aplikasi perlu mendeteksi:

- NPSN tidak ditemukan.
- NPSN di luar scope.
- Kecamatan tidak cocok dengan master.
- Kode rekening tidak ada di `Kode_Rekening`.
- Nomor bukti duplikat.
- Saldo akhir tidak sama dengan saldo berjalan.
- Pajak dipungut tidak sama dengan pajak disetor + sisa.

---

## 6. Perbandingan fungsi per tab Admin Kecamatan

| Tab | Workbook referensi | Aplikasi Admin Kecamatan | Gap utama |
|---|---|---|---|
| BKU | Sumber transaksi sekolah, saldo berjalan | Editor/upload PDF sekolah; admin regional bukan pemilik transaksi | Belum ada viewer regional transaksi persisten + filter sekolah/periode |
| PAJAK | Detail pajak 22 kolom, formula sisa, NTPN/NTB | Viewer + engine override dari BKU | Mapping pajak/evidence dan audit formula belum setara penuh |
| REKAP SEMESTER | Rekap seluruh sekolah dalam satu periode | Rekap web terscope; engine runtime | Belum DB/persisten, status validasi formal belum lengkap |
| RO | Ribuan baris formula per NPSN/kode rekening | Engine agregasi + viewer scope | Belum query transaksi DB dan selector/dataset periode resmi |
| REKAP BELANJA | Formula SUMIFS RO per NPSN dan komponen | Viewer scope master + nilai runtime | Belum rekap transaksi regional persisten; perlu golden comparison |
| BA REKON | Dokumen satu sekolah via NPSN selector | Renderer dokumen, selector regional belum jelas | Gap workflow pemilihan sekolah dan sumber identitas |
| LAM BA REKON | Detail KdJns/KdRO/NmRO/subtotal/selisih | Renderer dokumen dengan KDRO UI compact | Formula/subtotal belum dibuktikan setara seluruh baris |
| SPTJM | Dokumen satu sekolah dari BA Rekon | Renderer dokumen | Selector sekolah/periode dan sumber tanda tangan belum formal |
| BHP | Data transaksi detail besar | Editor/upload PDF BHP | Belum persistence/review/rekap regional |
| ARKAS | Tidak termasuk sheet utama workbook referensi | Modul tambahan aplikasi | Perlu dipisahkan sebagai workflow berbeda, bukan dianggap bagian formula workbook |
| UNDUH | Workbook adalah hasil laporan | Export Excel/PDF/template | Scope, periode, audit log, dan kesetaraan output perlu diuji |

---

## 7. Hal yang sudah ada dan tidak perlu dibuat ulang

Audit menemukan beberapa fondasi yang sudah tersedia:

1. Role `SUPER_ADMIN`, `ADMIN_KABUPATEN`, `ADMIN_KECAMATAN`, dan sekolah.
2. Scope wilayah berbasis `kecamatan_id`/`kabupaten_id` di Supabase.
3. Filter jenjang regional: Admin Kecamatan SD/SDN Negeri; Admin Kabupaten SD/SDN/SMP Negeri.
4. Parser PDF BKU/BHP.
5. Mesin engine untuk PAJAK, RO, rekap, BA, lampiran, dan SPTJM.
6. Viewer web untuk tab utama.
7. Export Excel/PDF/template.
8. Audit log dasar untuk reset email.
9. Test isolasi dua sekolah dan test authorization.

Perbaikan berikutnya sebaiknya memperkuat fondasi tersebut, bukan membuat dashboard baru sebelum persistence dan formula verification selesai.

---

## 8. Rekomendasi roadmap perbaikan

### Tahap 1 — Kunci model data

1. Tetapkan `periode_id` untuk setiap dataset.
2. Migrasikan BKU/BHP ke Supabase dengan `school_id + periode_id`.
3. Tambahkan source metadata: filename, hash, uploader, timestamp, parser version.
4. Tetapkan status dataset dan status validasi.

### Tahap 2 — Samakan engine dengan workbook

1. Buat golden fixture dari workbook referensi.
2. Uji formula RO dan Rekap Belanja per NPSN/kode rekening.
3. Uji PAJAK per jenis pajak dan bukti setor.
4. Uji subtotal Lampiran BA Rekon.
5. Uji saldo dan selisih Rekap Semester.
6. Jalankan regression test setiap perubahan template/engine.

### Tahap 3 — Lengkapi workflow Admin Kecamatan

1. Tambahkan selector sekolah scoped pada BA Rekon, LAM, SPTJM.
2. Tambahkan selector periode.
3. Tambahkan halaman status sinkronisasi dan validasi per sekolah.
4. Tampilkan `source: master/runtime/database` secara eksplisit.
5. Sediakan viewer BHP regional setelah transaksi tersimpan.

### Tahap 4 — Export dan audit

1. Export harus ditentukan server dari role, scope, dan periode.
2. Catat audit log untuk upload, edit, sinkronisasi, export, dan perubahan master.
3. Tambahkan laporan perbedaan master workbook vs Supabase.
4. Tambahkan backup/restore dan uji pemulihan.

### Tahap 5 — Baru finalisasi dashboard

Setelah tahap 1–4 lulus:

- Dashboard Sekolah.
- Dashboard Admin Kecamatan.
- Dashboard Admin Kabupaten.
- Dashboard Super Admin.

Dashboard hanya lapisan tampilan; aturan akses, periode, dan sumber data harus tetap diputuskan server.

---

## 9. Prioritas backlog yang disarankan

| Prioritas | Item | Alasan |
|---|---|---|
| P0 | Persistence BKU/BHP per sekolah/periode | Sumber kebenaran dan pencegah kehilangan/tertukar data |
| P0 | Selector sekolah + periode untuk BA/LAM/SPTJM | Dokumen workbook memang satu sekolah terpilih |
| P0 | Golden test engine vs workbook | Formula workbook sangat banyak dan saling terhubung |
| P0 | Server-side scope pada semua query/export | Mencegah kebocoran lintas kecamatan/kabupaten |
| P1 | Modul validasi rekonsiliasi | Mendeteksi selisih dan data belum lengkap |
| P1 | Modul PAJAK berbasis evidence | NTPN/NTB dan jenis pajak tidak cukup aman jika hanya dari teks uraian |
| P1 | Viewer BHP regional | Workbook memiliki BHP besar, aplikasi belum punya rekap regional setara |
| P1 | Master diff workbook vs Supabase | Menghindari NPSN/nama/kecamatan berbeda |
| P2 | Dictionary nama sheet UI ↔ workbook | Mengurangi kesalahan mapping dan maintenance |
| P2 | Metadata sumber nilai | Membantu audit dan membedakan formula/cache/input |
| P2 | Penyempurnaan UI/dashboard | Dilakukan setelah data dan otorisasi stabil |

---

## 10. Kesimpulan akhir

Aplikasi sekarang sudah memiliki bentuk UI dan mesin awal yang menyerupai workbook, tetapi belum merupakan pengganti penuh workbook untuk workflow Admin Kecamatan. Perbedaan paling penting bukan kosmetik, melainkan:

- workbook memiliki dataset periode dan hubungan formula lintas sheet;
- workbook memiliki selector sekolah untuk dokumen;
- aplikasi belum memiliki persistence transaksi terpusat;
- aplikasi belum memiliki pembuktian formula setara dengan workbook;
- viewer regional belum sepenuhnya menjadi workflow rekap dan dokumen multi-sekolah yang dapat diaudit.

Urutan perbaikan yang paling aman adalah:

```text
Model periode + persistence transaksi
→ scope server-side
→ selector sekolah/periode
→ golden test formula
→ validasi dan audit log
→ export scoped
→ dashboard final
```

**Status audit: selesai, read-only, tidak ada perubahan pada workbook, kode, atau data.**

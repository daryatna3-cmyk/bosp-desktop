# BOSP PDF Mapper — Dokumen Kanonik Proyek

**Status dokumen:** Satu-satunya acuan instruksi, konsep, urutan implementasi, status pekerjaan, dan handover proyek.  
**Tanggal dibuat:** 2026-09-03  
**Workspace:** `D:\tes`  
**Baseline source saat dibuat:** branch `master`, HEAD `a1bffca Enforce one active session per account`.

> Aturan utama: setelah ada perubahan source, schema, test, UI, konfigurasi, deployment, atau hasil audit, dokumen ini **wajib diperbarui pada perubahan yang sama**. Task tidak boleh dianggap selesai jika status dan bukti perubahan belum ditulis di sini.

---

## 0. Hierarki sumber kebenaran

### 0.1 Dokumen yang menjadi acuan instruksi

Hanya file ini yang boleh dipakai untuk menjawab:

- konsep produk;
- urutan tahap kerja;
- status `planned / in progress / implemented / locally verified / live verified / E2E verified / production-ready`;
- pekerjaan yang sudah selesai dan tidak boleh diulang;
- pekerjaan yang masih terbuka;
- aturan pembaruan dokumentasi.

Jika ada dokumen lain yang berbeda dengan file ini, gunakan file ini setelah status source/test terbaru diverifikasi.

### 0.2 Artefak yang tetap dipertahankan sebagai bukti atau referensi

Artefak berikut **bukan acuan roadmap** dan tidak boleh mengubah urutan kerja tanpa keputusan baru yang dicatat di dokumen ini:

- Workbook struktur: `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`.
- Audit dan hasil verifikasi di folder/root `audit*`, `AUDIT-*.md`, `WEB-AUDIT*.md`, dan JSON hasil audit.
- Golden fixture dan baseline di folder `golden/`.
- Gambar referensi di `sample/ref/rencana perubahan UI/`.
- `ANALISIS-STYLE-REFERENSI-ARKAS.md` dan `sample/ref/ui-design-spec.md` sebagai bahan teknis visual, bukan urutan kerja.
- Spesifikasi teknis atau sample lain yang hanya dipakai untuk membandingkan hasil.

Workbook hanya ditiru **struktur, susunan kolom, pengelompokan, urutan sekolah, dan hubungan data**. Workbook tidak menjadi sumber data transaksi live dan tidak menjadi acuan tampilan/UI.

### 0.3 Dokumen instruksi lama yang sudah dipindahkan ke Recycle Bin

Dokumen berikut langsung tergantikan oleh file kanonik ini dan sudah dipindahkan ke Windows Recycle Bin, bukan dihapus permanen:

| File lama | Alasan |
|---|---|
| `HANDOVER.md` | Handover operasional lama; status dan urutan kini berada di dokumen kanonik |
| `PROJECT-STATUS-AKTUAL.md` | Status tunggal lama; digantikan status dan gate di dokumen kanonik |
| `NEXT-STEPS-HANDOVER-2026-09-02.md` | Handover tahapan lama; konsep baru dan roadmap kini berada di dokumen kanonik |
| `STATUS-COMPARE-2026-09-01.md` | Perbandingan status lama; bukan lagi instruksi aktif |

Dokumen audit, workbook, golden, dan gambar tidak dipindahkan karena masih menjadi bukti/referensi yang diperlukan untuk implementasi dan verifikasi.

---

## 1. Konsep produk yang dikunci

Aplikasi memiliki empat jenis pengalaman role:

1. **Akun Sekolah** — mengunggah, memeriksa, menyimpan/sinkronkan, dan melihat data sekolahnya sendiri.
2. **Admin Kecamatan** — membaca seluruh sekolah yang sudah sinkron dalam kecamatan yang menjadi scope-nya, meneruskan workflow sesuai kewenangan, dan dapat memfilter nama sekolah.
3. **Admin Kabupaten** — membaca sekolah dalam scope kabupaten, dapat memfilter nama sekolah dan kecamatan, serta menjalankan validasi sesuai kewenangan.
4. **Super Admin** — membaca lintas kabupaten/kecamatan sesuai guard, dengan filter nama sekolah, kecamatan, dan kabupaten.

### Aturan data lintas role

- Scope selalu ditentukan server-side dari session dan master wilayah.
- Input filter dari client hanya mempersempit hasil; tidak boleh memperluas scope.
- Dataset yang ditampilkan harus memiliki `school_id`, `periode_id`, status workflow, dan metadata sumber.
- **BKU, PAJAK, RO, BHP, REKAP SEMESTER, dan REKAP BELANJA pada akun admin tetap menampilkan seluruh daftar sekolah dalam scope**, bukan hanya sekolah yang sudah sinkron.
- Sekolah yang belum sinkron tetap tampil pada REKAP SEMESTER dan REKAP BELANJA dengan nilai 0/kosong sesuai struktur workbook.
- **BKU, PAJAK, RO, dan BHP** memakai pola tabel transaksi/agregat lintas sekolah seperti PAJAK saat kondisi normal; filter sekolah hanya mempersempit tampilan tanpa menghapus dataset sekolah lain.
- **REKAP SEMESTER dan REKAP BELANJA** memakai pola daftar sekolah lintas wilayah seperti sheet `Rekap_Semester_I` dan `Rekap Belanja` pada workbook: semua baris tetap ada, termasuk baris 0.
- Saat user memilih satu dataset dari Folder Riwayat, pilihan itu menjadi **konteks sekolah terpilih lintas tab**, bukan pengganti atau penghapusan data sekolah lain.
- Pada **BKU, PAJAK, RO, dan BHP**, kolom search/filter sekolah otomatis aktif pada sekolah yang dipilih dari riwayat; user dapat menghapus/reset filter untuk kembali melihat seluruh sekolah dalam scope.
- Pada **REKAP SEMESTER dan REKAP BELANJA**, baris sekolah terpilih tidak difilter keluar dari tabel. Sistem melakukan scroll/fokus dan menandai/mewarnai baris tersebut agar terlihat, sementara semua sekolah lain tetap tampil.
- Pengurutan default daftar sekolah: nama sekolah alfabetis; jika nama sama, gunakan NPSN sebagai tie-breaker. Urutan workbook boleh dipertahankan sebagai mapping sumber bila diperlukan, tetapi UI konsep baru memakai alfabetis kecuali ada keputusan lain.
- Nilai 0/kosong untuk sekolah belum sinkron bukan empty-state seluruh tabel; hanya nilai baris sekolah tersebut yang 0/kosong.

---

## 2. Baseline aktual sebelum konsep baru dikerjakan

### Sudah tersedia dan tidak boleh dibuat ulang

- Login username/password dan Google OAuth.
- Role dan guard dasar sekolah, Admin Kecamatan, Admin Kabupaten, dan Super Admin.
- Master relasional kabupaten → kecamatan → sekolah.
- Periode aktif admin dan gate periode.
- Dataset/persistence BKU dan BHP yang sudah memiliki jalur regional.
- Workflow dasar `SYNCED → FORWARDED → VERIFIED/LOCKED`.
- Endpoint/loader daftar sekolah regional dan payload transaksi regional.
- Renderer PAJAK, RO, REKAP SEMESTER/TRIWULAN, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, dan BHP.
- Filter dasar pada sebagian viewer, serta selector satu sekolah pada alur editor regional.
- Theme selector `light/dark/system` dan sebagian aturan dark mode.
- Parser, engine, export, audit log, dan test contract yang sudah ada.

### Kondisi yang harus dianggap sebagai gap, bukan alasan untuk mengulang fondasi

- BKU, RO, dan BHP pada akun admin belum menjadi tampilan agregat/transaksi seluruh sekolah dalam scope sebagai mode default.
- REKAP SEMESTER dan REKAP BELANJA saat ini perlu dikembalikan/dipastikan sebagai daftar semua sekolah termasuk baris 0; pemilihan riwayat hanya fokus/highlight baris, bukan mengganti daftar.
- Konteks sekolah terpilih dari Folder Riwayat belum diterapkan lintas tab sesuai kontrak baru: filter aktif pada BKU/PAJAK/RO/BHP, highlight/scroll tanpa filter pada REKAP SEMESTER/REKAP BELANJA.
- PAJAK menjadi referensi pola data lintas sekolah, sedangkan workbook menjadi referensi struktur dua tab rekap.
- Filter tab BKU, PAJAK, RO, dan BHP belum seragam sesuai matriks role baru.
- UI BKU/BHP admin belum diselaraskan dengan gambar referensi terbaru.
- Grafik baru untuk akun sekolah pada REKAP SEMESTER dan REKAP BELANJA belum menjadi fitur final sesuai referensi.
- Skin tema gelap untuk semua tab belum menjadi implementasi final.
- Regression test khusus agregasi, filter bertingkat, chart, dan visual role masih perlu dibuat.
- Backup/restore, RLS/akses silang, session persistence lintas restart, dan deployment production tetap merupakan gate terpisah.

---

## 3. Referensi konsep baru yang disetujui

### 3.1 Workbook struktur

File `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` memiliki struktur lintas sekolah pada sheet seperti:

- `PAJAK` — data transaksi dengan NPSN dan Nama Sekolah.
- `BA_Rekon` dan `Lamp.BA_Rekon` — dokumen/rekap berbasis identitas sekolah.
- `Rekap_Semester_I` — daftar sekolah dengan NPSN, Nama Sekolah, Kecamatan, salur, belanja, saldo, rincian sisa, selisih, dan keterangan.
- `Rekap Belanja` — daftar sekolah dengan Kecamatan, Nama Sekolah, pendapatan, belanja, saldo, dan blok selisih.

Yang ditiru untuk konsep regional:

- satu tabel berisi banyak sekolah;
- kolom identitas `NPSN`, `Nama Sekolah`, dan `Kecamatan`;
- urutan sekolah alfabetis untuk UI baru;
- pengelompokan/subtotal bila diperlukan;
- hubungan angka rekap dengan transaksi/dataset sekolah-periode.

Yang tidak ditiru:

- tampilan Excel;
- format visual workbook;
- formula sebagai sumber runtime;
- data tahun 2025 sebagai data aktif aplikasi 2026.

### 3.2 Gambar referensi yang wajib dipakai saat implementasi UI

Folder: `sample/ref/rencana perubahan UI/`

1. `tampilan BKU untuk semua admin.png`
2. `tampilan BHP untuk semua admin.png`
3. `GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png`
4. `THEMA GELAP UNTUK SEMUA TAB.png`

Gambar dipakai sebagai referensi visual. Data, scope, permission, dan angka tetap berasal dari kontrak aplikasi.

---

## 4. Urutan implementasi wajib

Urutan ini sengaja memisahkan data, query, UI, grafik, tema, dan release agar perubahan tampilan tidak menutupi kesalahan agregasi.

### Tahap 0 — Baseline dan kontrak perubahan

**Tujuan:** mengunci kondisi sebelum coding.

1. Jalankan `git status`, `git log`, syntax check, dan test baseline.
2. Catat HEAD aktual, test yang PASS/FAIL, dan file yang berubah di bagian status dokumen ini.
3. Jangan mengubah data live.
4. Tetapkan kontrak response regional sebelum menyentuh renderer UI.

**Lulus jika:** baseline dapat diulang dan kontrak role/tab disetujui.

### Tahap 1 — Kontrak rekap semua sekolah dan konteks riwayat lintas tab

**Tujuan:** memperbaiki fondasi yang dipakai semua tab sebelum mengubah tampilan BKU/RO/BHP. Rekap tidak boleh berubah menjadi satu sekolah hanya karena satu riwayat dipilih.

Kontrak daftar sekolah untuk REKAP SEMESTER dan REKAP BELANJA harus memuat setiap sekolah dalam scope, minimal:

- `school_id`, `npsn`, `nama_sekolah`, `status`, `alamat`, `kecamatan`, `kabupaten`;
- `periode_id`/periode aktif;
- status dataset sekolah: belum sinkron, `SYNCED`, `FORWARDED`, `VERIFIED`, atau `LOCKED`;
- angka rekap dengan nilai 0/kosong untuk sekolah yang belum memiliki dataset sinkron;
- metadata `selectedSchoolId`/`selectedNpsn` yang berasal dari Folder Riwayat, terpisah dari daftar seluruh sekolah.

Perilaku wajib saat memilih riwayat:

1. Simpan sekolah/periodenya sebagai `selected school context`.
2. Jangan mengganti atau menghapus daftar semua sekolah pada REKAP SEMESTER/REKAP BELANJA.
3. Pada REKAP SEMESTER dan REKAP BELANJA, pertahankan semua baris lalu scroll/fokus ke baris sekolah terpilih dan beri penanda visual yang jelas.
4. Pada BKU, PAJAK, RO, dan BHP, aktifkan search/filter sekolah pada sekolah terpilih.
5. Filter aktif tersebut tidak boleh menghapus dataset dari state global dan dapat di-reset untuk kembali ke seluruh scope.
6. Saat berpindah tab, konteks sekolah terpilih tetap sama sampai user memilih sekolah/riwayat lain atau meresetnya.
7. Jika riwayat dipilih untuk sekolah yang belum ada datanya di role admin, baris rekap tetap ada dengan nilai 0/kosong dan status yang jelas.

**Lulus jika:** fixture dua sekolah sinkron + minimal satu sekolah belum sinkron menunjukkan semua baris di kedua tab rekap; memilih salah satu sekolah menandai barisnya tanpa menghilangkan baris lain, serta mengaktifkan filter sekolah pada BKU/PAJAK/RO/BHP.

### Tahap 2 — Kontrak data agregat regional

**Tujuan:** membuat BKU, RO, dan BHP mampu membaca seluruh sekolah tersinkron secara benar setelah konteks rekap lintas tab stabil.

Buat satu kontrak agregat yang minimal memuat:

- `school`: `school_id`, `npsn`, `nama_sekolah`, `kecamatan`, `kabupaten`;
- `periode`: `periode_id`, tahun anggaran, semester, label periode;
- `workflow`: status dataset dan timestamp penting;
- `rows`: transaksi/rekap tab yang sudah dinormalisasi;
- `totals`: total baris dan total nominal per sekolah bila diperlukan;
- `source`: source file/hash/metadata yang dapat diaudit.

Aturan dataset:

- Admin Kecamatan: hanya sekolah dalam kecamatan scope; default seluruh sekolah dalam daftar scope, dengan data 0/kosong bila belum sinkron.
- Admin Kabupaten: hanya sekolah dalam kabupaten scope; default seluruh sekolah dalam daftar scope, dengan data 0/kosong bila belum sinkron.
- Super Admin: lintas kecamatan/kabupaten sesuai master dan guard, dengan data 0/kosong bila belum sinkron.
- Dataset transaksi sinkron tetap dibatasi oleh status/periode yang sesuai; row master sekolah belum sinkron tidak boleh diberi transaksi palsu.

**Catatan desain:** endpoint yang saat ini memuat daftar sekolah dan payload regional boleh dipakai sebagai fondasi, tetapi mode baru harus mengembalikan daftar semua sekolah + data sinkron yang tersedia; jangan sekadar memilih NPSN pertama lalu me-render satu sekolah.

**Lulus jika:** fixture dua atau lebih sekolah sinkron dan satu sekolah belum sinkron menghasilkan daftar gabungan, identitas tidak tertukar, nominal tidak terduplikasi, dan status/scope tervalidasi server-side.

### Tahap 3 — Query dan urutan tab agregat admin

**Tujuan:** menyamakan susunan **BKU, RO, dan BHP** dengan pola tabel multi-sekolah seperti PAJAK, bukan dengan tampilan detail REKAP SEMESTER/REKAP BELANJA.

Untuk BKU, RO, dan BHP pada semua role admin:

1. Ambil seluruh dataset yang memenuhi role + scope + periode aktif.
2. Gabungkan hasil per sekolah.
3. Urutkan sekolah berdasarkan `nama_sekolah` alfabetis, lalu NPSN.
4. Tampilkan identitas sekolah pada setiap baris atau pada group header yang tidak ambigu.
5. Pertahankan kolom transaksi asli; jangan mengubah formula/nominal hanya karena penggabungan.
6. Tampilkan total/row count yang dapat dilacak per sekolah dan total keseluruhan.
7. Sediakan drill-down/pemilihan satu sekolah sebagai detail tambahan.

Untuk REKAP SEMESTER dan REKAP BELANJA:

1. Pertahankan daftar semua sekolah dalam scope, termasuk sekolah belum sinkron dengan nilai 0/kosong.
2. Saat riwayat dipilih, jangan memfilter atau menghapus baris lain.
3. Scroll/fokus dan tandai baris sekolah yang dipilih agar user diarahkan ke sekolah tersebut.
4. Grafik pada Tahap 6 membaca data detail sekolah yang sedang dipilih.
5. Struktur daftar tetap mengikuti kontrak workbook dan tidak berubah menjadi satu baris saja.

**Lulus jika:** BKU, RO, dan BHP menampilkan semua sekolah yang memenuhi scope untuk agregat/transaksi; REKAP SEMESTER/REKAP BELANJA tetap menampilkan seluruh daftar sekolah dan hanya menandai baris yang dipilih.

### Tahap 4 — Filter role pada BKU, PAJAK, RO, dan BHP

**Tujuan:** memberi filter yang tepat tanpa melemahkan authorization.

| Role | Filter nama sekolah | Filter kecamatan | Filter kabupaten |
|---|---:|---:|---:|
| Admin Kecamatan | Ya | Tidak ditampilkan; scope sudah satu kecamatan | Tidak ditampilkan |
| Admin Kabupaten | Ya | Ya | Tidak ditampilkan; scope sudah satu kabupaten |
| Super Admin | Ya | Ya | Ya |
| Akun Sekolah | Tidak memakai filter regional | Tidak | Tidak |

Tab yang wajib memiliki filter sesuai matriks:

- BKU;
- PAJAK;
- RO;
- BHP.

Perilaku filter:

- pencarian nama sekolah boleh partial match dan case-insensitive;
- dropdown kecamatan/kabupaten hanya berisi wilayah yang tersedia dalam scope role;
- filter dijalankan terhadap dataset yang sudah di-scope server-side;
- state filter tidak boleh membuat data sekolah lain masuk;
- tombol reset mengembalikan seluruh data yang diizinkan;
- empty-state menyebut filter yang aktif;
- filter, urutan, periode, dan status harus tetap konsisten saat berpindah tab.

**Lulus jika:** matriks role pass untuk kombinasi filter kosong, satu nilai, kombinasi nilai, reset, scope di luar kewenangan, dan dataset kosong.

### Tahap 5 — UI BKU dan BHP untuk semua akun admin

**Tujuan:** menerapkan gambar referensi `tampilan BKU...png` dan `tampilan BHP...png` sebagai UI, tanpa mengubah logika data.

Yang diselaraskan:

- judul tab, periode, dan konteks regional;
- kartu/status sumber data;
- toolbar review dan download;
- header tabel biru/royal sesuai referensi;
- kolom tabel dan alignment angka;
- row count, overflow, pagination, dan empty-state;
- identitas sekolah pada mode multi-sekolah;
- filter role dari Tahap 3;
- responsive layout untuk tabel lebar.

Perbedaan penting dari gambar referensi yang harus dihormati:

- gambar menampilkan contoh satu sekolah/PDF; mode admin baru menampilkan dataset regional banyak sekolah;
- jangan menampilkan satu nama/PDF sekolah sebagai identitas seluruh agregat;
- jangan mengubah permission, workflow, parser, engine, atau endpoint hanya untuk mengejar tampilan;
- jangan menyembunyikan kolom yang dibutuhkan data regional.

Implementasi UI sebaiknya dimulai setelah Tahap 1–4 lulus. Perubahan CSS tidak boleh menjadi workaround untuk data yang belum benar.

**Lulus jika:** BKU dan BHP pada ketiga role admin memiliki struktur visual konsisten, seluruh data agregat tetap terbaca, filter berfungsi, dan tidak ada overflow/kolom hilang pada viewport target.

### Tahap 6 — Grafik akun sekolah pada REKAP SEMESTER dan REKAP BELANJA

**Scope:** hanya akun sekolah, bukan dashboard admin regional.

**Sumber referensi:** `GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png`.

Komponen yang direncanakan:

1. Ringkasan angka:
   - Jumlah Salur;
   - Total Belanja;
   - Sisa Dana;
   - Persentase Serapan;
   - Sisa di Bank.
2. Grafik rincian belanja berbentuk komposisi kategori belanja.
3. Grafik perbandingan Jumlah Salur dan Total Belanja.
4. Grafik tren Penyaluran, Belanja, dan Sisa Dana berdasarkan periode yang tersedia.
5. Tabel sumber tetap dipertahankan sebagai detail/audit angka.

Aturan perhitungan:

- chart memakai hasil engine/dataset sekolah-periode yang sama dengan tabel;
- jangan membuat angka kedua yang hanya hidup di frontend;
- data kosong menghasilkan empty-state chart, bukan grafik dengan angka palsu;
- persentase serapan harus menangani saldo salur nol tanpa pembagian nol;
- tooltip/label harus memakai format angka aplikasi;
- chart tidak boleh mengubah nominal atau payload export.

**Lulus jika:** angka kartu = angka tabel = angka engine, fixture sekolah dengan transaksi dan tanpa transaksi pass, chart tidak bocor ke role admin, dan responsive layout tidak memotong legenda/label.

### Tahap 7 — Tema gelap untuk semua tab

**Scope:** seluruh tab dan role yang memang dapat mengakses tab tersebut.

**Sumber referensi:** `THEMA GELAP UNTUK SEMUA TAB.png`.

Target visual:

- frame gelap konsisten;
- sidebar/topbar gelap dengan active state jelas;
- surface/card/tabel memiliki kontras berlapis;
- header tabel dan status workflow tetap terbaca;
- tombol, ikon, filter, dropdown, chart, dokumen, dan empty-state memiliki pasangan warna dark;
- tidak ada teks hitam di atas surface gelap;
- fokus keyboard, hover, disabled, error, dan status `SYNCED/FORWARDED/VERIFIED/LOCKED` tetap dibedakan.

Aturan implementasi:

1. Terapkan setelah Tahap 1–6 lulus agar tema tidak menyamarkan bug fungsi.
2. Pertahankan struktur HTML dan logika data jika tidak ada kebutuhan aksesibilitas yang memaksa perubahan.
3. Utamakan token CSS dan `public/style.css`; perubahan JS hanya jika selector/theme state memang membutuhkan perbaikan.
4. Uji semua tab, bukan hanya ARKAS/BKU.
5. Setelah dark stabil, pastikan `light` dan `system` tidak rusak.
6. Uji kontras, responsive, scroll tabel, modal, dropdown, chart, dan dokumen.

**Lulus jika:** setiap tab yang tersedia dapat dibuka dalam dark mode tanpa error, konten/angka/ikon terbaca, tidak ada horizontal overflow yang baru, dan light/system tetap lulus regression.

### Tahap 8 — Regression dan verifikasi E2E fitur baru

Wajib menambah atau memperbarui test untuk:

- agregasi dua atau lebih sekolah;
- urutan alfabetis dan tie-breaker NPSN;
- scope Kecamatan/Kabupaten/Super Admin;
- filter nama sekolah;
- filter kecamatan;
- filter kabupaten;
- filter reset dan empty-state;
- BKU/RO/BHP semua sekolah;
- PAJAK dengan filter yang sama;
- angka kartu/chart sekolah;
- chart empty-state;
- dark/light/system semua tab;
- responsive tabel dan pagination;
- tidak adanya akses silang.

Urutan verifikasi:

1. syntax check;
2. unit/contract test query dan agregasi;
3. engine/golden test;
4. authorization/scope test;
5. UI smoke test tiap role;
6. E2E read-only semua filter dan tab;
7. baru uji workflow write seperti Forward/Validate dengan dataset uji dan rollback.

### Tahap 9 — Security, backup, dan release

Setelah Tahap 8 lulus:

1. backup staging;
2. restore ke staging terpisah;
3. review RLS dan uji akses silang;
4. uji session persistence lintas restart;
5. verifikasi persistence ARKAS bila masih terbuka;
6. controlled E2E DB-first + export + audit log;
7. staging;
8. soft launch;
9. production dengan HTTPS, monitoring, rollback, dan SOP.

Tidak boleh melakukan migration live, validasi/lock data produksi, atau deployment sebelum gate dan rollback plan dicatat di dokumen ini.

---

## 5. Acceptance matrix fitur konsep baru

| Fitur | Data/API | UI | Test | Status |
|---|---|---|---|---|
| BKU agregat semua sekolah admin | Endpoint editor aggregate implemented; browser smoke pending login ulang | Admin compact implemented; visual smoke pending | `test-stage1-regional-editor`, scope/upload/empty tests PASS | Implemented / local verified |
| RO agregat semua sekolah admin | Jalur regional kini memakai entries semua sekolah dalam scope | Filter nama sekolah regional ditambahkan | `test-stage1-ro-aggregate`, scope/upload/empty tests PASS | Implemented / local verified |
| BHP agregat semua sekolah admin | Endpoint editor aggregate implemented; browser smoke pending login ulang | Admin compact implemented; visual smoke pending | `test-stage1-regional-editor`, scope/upload/empty tests PASS | Implemented / local verified |
| REKAP SEMESTER/REKAP BELANJA semua sekolah + highlight riwayat | Kontrak dikunci; implementasi highlight lintas tab belum ditutup | Belum final | Parity/highlight test planned | Planned |
| Filter nama sekolah Admin Kecamatan | Kontrak perlu ditegaskan | Belum seragam | Planned | Planned |
| Filter nama + kecamatan Admin Kabupaten | Kontrak perlu ditegaskan | Belum seragam | Planned | Planned |
| Filter nama + kecamatan + kabupaten Super Admin | Kontrak perlu ditegaskan | Belum seragam | Planned | Planned |
| UI BKU admin sesuai referensi | Memakai data Tahap 1–4 | Header title + selector + upload card disiapkan; visual smoke pending login ulang | Visual regression planned | Implemented / local verified |
| UI BHP admin sesuai referensi | Memakai data Tahap 1–4 | Header title + selector + upload card disiapkan; visual smoke pending login ulang | Visual regression planned | Implemented / local verified |
| Label BHP semua akun | Identifier teknis tetap `BHP` | Label UI `BARANG HABIS PAKAI (BHP)` | `test-bhp-title` PASS | Implemented / local verified |
| Grafik REKAP SEMESTER akun sekolah | Memakai engine sekolah-periode | Belum final | Chart/data parity planned | Planned |
| Grafik REKAP BELANJA akun sekolah | Memakai engine sekolah-periode | Belum final | Chart/data parity planned | Planned |
| Tema gelap semua tab | Tidak mengubah data | Sebagian ada, final belum | Accessibility/visual planned | Planned |

---

## 6. Prosedur pembaruan dokumen yang wajib

Setiap perubahan harus memperbarui bagian yang relevan di file ini dengan format berikut:

```text
Tanggal:
Tahap:
Perubahan:
File source/schema/UI yang berubah:
Status sebelum:
Status sesudah:
Test yang dijalankan:
Hasil test:
Bukti live/E2E jika ada:
Risiko atau pekerjaan lanjutan:
Commit:
```

Aturan:

1. Satu perubahan source + satu pembaruan dokumen dalam commit/change set yang sama bila memungkinkan.
2. Jika test gagal, tulis sebagai `FAIL`/`BLOCKED`; jangan menulis `implemented` sebagai seolah-olah selesai.
3. Jika hanya diuji lokal, tulis `Local verified`, bukan `Live verified` atau `E2E verified`.
4. Jika hasil berasal dari laporan user, tulis `E2E user-reported`.
5. Setelah perubahan schema/deployment, tulis migration, environment, hasil probe, dan rollback.
6. Setelah perubahan UI, tulis role/tab, viewport, screenshot/baseline, dan hasil accessibility.
7. Setelah perubahan angka/grafik, tulis fixture dan parity tabel–engine–chart.
8. Sebelum memulai task berikutnya, baca bagian `Status terbaru` dan `Next pointer` di bawah.

---

## 7. Status terbaru dan next pointer

### Status terbaru

- Dokumen kanonik ini dibuat untuk menggantikan dokumen status/handover/roadmap yang tersebar.
- Konsep baru user sudah dimasukkan ke Tahap 1–7.
- Tahap 1 implementasi BKU/BHP admin sudah dilakukan secara lokal: endpoint aggregate editor, default semua scope, detail opsional, compact UI admin, dan header title/selector/upload card.
- RO regional sudah dialihkan ke agregat semua sekolah dalam scope dan memakai search/filter regional.
- Label tampilan BHP sudah menjadi `BARANG HABIS PAKAI (BHP)` untuk editor dan viewer; identifier teknis/sheet tetap `BHP`.
- Source yang berubah: `server.js`, `public/app.js`, `public/index.html`, `public/style.css`, `package.json`, `scripts/verify-regional-empty-state.js`, `scripts/test-stage1-regional-editor-contract.js`, `scripts/test-stage1-ro-aggregate-contract.js`, `scripts/test-bhp-title-contract.js`.
- Workbook dan gambar referensi sudah diinventarisasi dan dipertahankan.
- Agregasi regional BKU/RO/BHP belum dianggap live-verified sampai Browser Relay login ulang dan dua sekolah terlihat dalam mode aggregate.
- Temuan aktif: metadata **SUMBER DANA** belum terbawa ke payload sinkron Admin Kecamatan untuk dua sekolah uji; jangan memperbaiki ini di UI saja.

### Next pointer

Mulai pekerjaan berikutnya dari **Tahap 0**, lalu **Tahap 1 kontrak rekap semua sekolah dan konteks riwayat lintas tab**. Jangan mulai dari CSS, grafik, atau perubahan template sebelum daftar semua sekolah, highlight/fokus riwayat, filter lintas tab, dan test scope disetujui/lulus.

### Gate saat ini

- Database/persistence regional: endpoint editor aggregate sudah diimplementasikan; live browser verification tertunda login ulang.
- Authorization/scope: test regional PASS; filter role penuh masih terbuka.
- UI BKU/BHP admin: compact UI + header title/selector/upload card implemented; visual smoke Browser Relay tertunda login ulang.
- Label BHP UI: `BARANG HABIS PAKAI (BHP)` implemented; identifier teknis tetap `BHP`.
- RO regional: aggregate renderer + search/filter implemented; browser smoke tertunda login ulang.
- Tahap berikutnya local implementation: `selectedHistoryNpsn` disimpan saat Folder Riwayat dipilih; BKU/PAJAK/RO/BHP memakai konteks itu sebagai filter sekolah, sedangkan REKAP SEMESTER/REKAP BELANJA mempertahankan semua baris dan memberi highlight + scroll ke NPSN terpilih.
- Backend tidak lagi mempersempit payload ke satu history group saat merender dua tab rekap; sekolah tersinkron lain tetap dipakai untuk angka rekap.
- Source tahap berikutnya berubah: `server.js`, `public/app.js`, `public/style.css`, `package.json`, `scripts/test-history-cross-tab-contract.js`.
- Grafik akun sekolah: terbuka.
- Tema gelap semua tab: terbuka.
- Backup/RLS/session persistence/deployment: tetap terbuka dan dikerjakan setelah fitur baru lulus regression.
- Cross-tab history context: local implementation + contract verified; browser smoke read-only masih perlu dilakukan setelah sesi Admin Kecamatan tersedia.
- History summary/manual search: local implementation + contract verified; browser smoke belum dilakukan.
- Konsep popup riwayat diperbarui: akun Admin Kecamatan menampilkan ringkasan ARKAS SD + Kertas Kerja SD; Admin Kabupaten menampilkan ARKAS SD + Kertas Kerja SD + ARKAS SMP + Kertas Kerja SMP. Group dibuat dari kategori/jenjang/periode, bukan satu item per sekolah.
- Klik ringkasan memuat seluruh dataset sekolah yang termasuk kategori tersebut. Label menampilkan jumlah sekolah sinkron, jumlah sekolah dalam scope, jumlah kecamatan bila relevan, status tertinggi, dan waktu update terakhir.
- Selector sekolah diubah menjadi input pencarian manual. BKU/PAJAK/RO/BHP mempersempit hasil transaksi; REKAP SEMESTER/REKAP BELANJA tetap menampilkan semua baris lalu mencari, highlight, dan scroll ke baris yang cocok.
- Popup history diperpendek: Kecamatan memakai format `2/35 sekolah`; Kabupaten `1 kec. • 2/839 sekolah • 30 kec.`. Petunjuk klik panjang dihapus; status dipendekkan menjadi `Terkunci` dan waktu menjadi `Update`.
- Tahap ringkasan riwayat dan manual search sudah local implemented + contract verified; browser smoke belum dilakukan dan belum di-commit.

### Tahap 0 — hasil pengecekan web 2026-09-03

#### Baseline server

- `http://localhost:3000` merespons `HTTP 200` dan mengirim halaman utama aplikasi.
- `http://localhost:3000/health` merespons `HTTP 404`; route health belum tersedia atau memakai path lain. Ini dicatat sebagai temuan baseline, bukan langsung dianggap kegagalan aplikasi.
- `http://localhost:3000/api/auth/config` dan `http://localhost:3000/api/session` merespons `HTTP 401` tanpa session; ini konsisten dengan endpoint yang memerlukan autentikasi.

#### Baseline web melalui Accio Browser Relay

- Browser Relay berhasil terhubung ke tab aktif `http://localhost:3000/`.
- Judul halaman: `KERTAS KERJA BOSP 2026`.
- Session yang sedang aktif adalah akun sekolah **SD NEGERI KORANJI**, NPSN **20232932**, konteks Purwadadi, Kab. Subang.
- Tidak ada login ulang, password, upload, sinkronisasi, forward, validasi, lock, hapus, atau perubahan data.
- Console/runtime: tidak ditemukan console message atau uncaught exception pada navigasi read-only yang diuji.
- Tab yang berhasil dibuka secara read-only: BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, dan BHP.
- Setelah user memilih dataset sinkron dari Folder Riwayat, dataset **Semester I 2026 — BHP + BKU** berstatus **FORWARDED** dengan waktu sinkron yang tampil **2/9/2026 22.34.47**.
- BKU setelah restore: **544 baris**, SALDO **11.116.818**, PENERIMAAN **70.775.000**.
- BHP setelah restore: **211 baris**, JUMLAH PDF **211**, REALISASI TOTAL **30.712.700**.
- PAJAK setelah restore: **93 baris terisi** dengan detail pajak dipungut/disetor/sisa.
- RO setelah restore: **285 baris**, termasuk Pendapatan Dana BOS Tahun Berjalan **70.775.000**.
- REKAP SEMESTER setelah restore: **1 sekolah**, salur **70.775.000**, total belanja **59.658.182**, sisa **11.116.818**, selisih **0**, status **VALID**.
- REKAP BELANJA setelah restore: **1 baris Koranji**, salur **70.775.000**, komponen belanja **41.171.382 + 3.660.000 + 14.826.800**, saldo **11.116.818**.
- Konsistensi baseline sekolah: Penerimaan BKU = Salur REKAP dan Saldo BKU = Sisa Bank REKAP. Semua modul ter-render; tidak ditemukan console message atau uncaught exception.
- Pada akun sekolah tidak terlihat filter regional; filter nama sekolah/kecamatan/kabupaten memang untuk role admin.
- Tab terakhir dikembalikan ke BKU.

#### Audit Admin Kecamatan — dua sekolah sinkron

- Session role: **ADMIN KECAMATAN (Purwadadi)**; periode aktif **Semester I 2026**.
- Selector regional menampilkan dua sekolah sinkron: **SD NEGERI KORANJI (20232932)** dan **SD NEGERI SIDAMEKAR (20233250)**.
- Pada kartu identitas BKU kedua sekolah, label `SUMBER DANA` tampil tetapi nilainya **`-`**.
- Nilai yang teramati sebagai pembanding:
  - Koranji: saldo **11.116.818**, penerimaan **70.775.000**, BKU **544 baris**.
  - Sidamekar: saldo **6.903.636**, penerimaan **69.825.000**, BKU **436 baris**.
  - Sidamekar BHP: **136 baris**, realisasi **23.408.000**.
- PAJAK, RO, REKAP SEMESTER, dan REKAP BELANJA tidak mengekspos label/kolom `SUMBER DANA`; nilai tersebut tidak tersedia untuk dibandingkan pada modul-modul itu.
- Inspeksi read-only endpoint regional menunjukkan objek `school`, objek `editor-schools`, metadata dataset, dan row BKU/BHP tidak memiliki field `sumber_dana`/`sumber dana`.
- **Verdict:** temuan adalah **omission payload/metadata sinkron**, bukan sekadar UI. Dua sekolah mengalami gejala yang sama.
- Console/runtime tetap bersih; tidak ada upload, sinkron, forward, validasi, lock, hapus, atau simpan yang dilakukan.

**Status Tahap 0:** `PASS untuk baseline server + read-only smoke akun sekolah dengan dataset sinkron terpilih; PARTIAL untuk cakupan role karena Admin Kecamatan baru teruji pada dua sekolah dan Admin Kabupaten/Super Admin belum teruji.`

**Input untuk melanjutkan cakupan Tahap 0:**

1. Buka sesi browser relay yang sama untuk akun Admin Kecamatan, Admin Kabupaten, dan Super Admin, atau login sendiri pada tab tersebut tanpa mengirim password di chat.
2. Untuk tiap role admin, gunakan dataset/periode uji yang sama bila memungkinkan agar hasil dapat dibandingkan.
3. Tetapkan dataset/periode uji yang boleh dibaca; tahap berikut tetap read-only dan tidak menyentuh workflow write.

---

## 8. Riwayat perubahan dokumen kanonik

| Tanggal | Perubahan | Status |
|---|---|---|
| 2026-09-03 | Dokumen kanonik dibuat; konsep agregasi regional, filter role, UI BKU/BHP admin, grafik sekolah, tema gelap, urutan implementasi, cleanup dokumen, dan aturan update dimasukkan | Active |
| 2026-09-03 | Tahap 0 web baseline: root HTTP 200; auth/session tanpa session HTTP 401; route `/health` HTTP 404; visual browser tertunda karena remote-debugging 9222 tidak tersedia | Partial |
| 2026-09-03 | Tahap 0 dilanjutkan melalui Accio Browser Relay: akun sekolah SD NEGERI KORANJI dapat membuka BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, dan BHP secara read-only tanpa console/uncaught error; cakupan admin masih terbuka | Partial |
| 2026-09-03 | Dataset sinkron dipilih user dari Folder Riwayat; baseline lintas modul direkam: BKU 544, BHP 211, PAJAK 93, RO 285, REKAP SEMESTER 1 sekolah, REKAP BELANJA 1 baris; angka salur/saldo konsisten | Partial |
| 2026-09-03 | Audit Admin Kecamatan read-only untuk Koranji dan Sidamekar: selector dua sekolah; SUMBER DANA '-' pada keduanya; endpoint school/dataset/metadata/BKU/BHP tidak membawa field sumber_dana; root cause payload/metadata omission | Open bug |
| 2026-09-03 | Koreksi konsep berdasarkan workbook: REKAP SEMESTER/REKAP BELANJA tetap menampilkan semua sekolah termasuk nilai 0; riwayat hanya fokus/menandai baris terpilih, sedangkan BKU/PAJAK/RO/BHP mengaktifkan filter sekolah terpilih lintas tab | Concept corrected |
| 2026-09-03 | Tahap 1 local implementation: endpoint editor BKU/BHP aggregate semua sekolah scope, detail opsional, compact admin tanpa kartu identitas/saldo/penerimaan, contract test + regional regression PASS; Browser Relay pending login ulang setelah restart server | Implemented / local verified |
| 2026-09-03 | Penyelarasan lanjutan: upload card dipindah ke header title/selector admin; RO regional tidak lagi single-school dan memakai aggregate + search; label UI BHP menjadi BARANG HABIS PAKAI (BHP); seluruh test lokal PASS, browser pending login ulang | Implemented / local verified |
| 2026-09-03 | Cross-tab history context: selected NPSN disimpan; filter transaksi BKU/PAJAK/RO/BHP, highlight+scroll tanpa filter pada REKAP SEMESTER/REKAP BELANJA, backend rekap tidak dipersempit history group; contract/regression PASS, browser pending | Implemented / local verified |
| 2026-09-03 | History summary/manual search: popup admin digroup per ARKAS/Kertas Kerja + SD/SMP + periode, klik memuat semua dataset kategori, hitungan scope dinamis, input pencarian manual, rekap highlight/scroll; seluruh test lokal PASS, browser pending, belum commit | Implemented / local verified |

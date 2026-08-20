# UI DIFF REPORT — KERTAS KERJA BOSP 2026
**Referensi vs App Live (http://localhost:3000) — verify3d v3**
Tanggal: 15 Agu 2026 · Metode: baca PNG referensi (file:///D:/tes/sample/ref/*.png) → klik menu sidebar di app → screenshot → bandingkan per-tab.

---

## 0. GLOBAL — Topbar & Sidebar (konsisten di semua tab)

**Sama dengan referensi (SEMUA TAB):**
- Sidebar: background navy gradient gelap, blok logo (emblem shield/buku emas-biru) + teks "KERTAS KERJA BOSP 2026" + sub "SD NEGERI ...", label "MENU UTAMA", 11 item menu dengan ikon SVG putih, **active pill biru terang** (rounded) pada item aktif, kotak keamanan bawah "Sistem Aman & Terpercaya / Data tersimpan dengan aman dan terenkripsi" dengan shield hijau + dot hijau.
- Topbar putih: brand chip (logo + nama app) di kiri, blok dokumen "Kertas Kerja 2026 Semester I / SD NEGERI ...", search pill "Cari menu, data, atau dokumen...", ikon bell (badge merah "3"), folder kuning, grafik/chart, avatar lingkaran biru "SD" + caret.
- Urutan menu sidebar: BKU, PAJAK, REKAP TRIWULAN, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, PENGATURAN — sama persis dengan referensi.

**Catatan penting (data, bukan layout):**
- App sedang login dengan sekolah **SD NEGERI SIDAMEKAR (NPSN 20233250)**. Referensi BKU/BHP/PAJAK/REKAP TRIWULAN/BA REKON/LAM BA REKON/STPJM adalah untuk **SD NEGERI KORANJI (NPSN 20232932)**; referensi RO adalah untuk SIDAMEKAR. Struktur UI chrome identik; hanya nama sekolah/isi data yang beda.
- **Console/JS errors: TIDAK ADA** (console log kosong, JS exceptions kosong — dicek setelah semua navigasi).

---

## 1. BKU — **HAMPIR SAMA**

### Cocok (MATCHED)
- Judul "BUKU KAS UMUM (BKU)" + subjudul "Periode Januari s/d Juni 2026" ✓
- Panel info sekolah 6 field (NPSN, NAMA SEKOLAH, DESA/KECAMATAN, KABUPATEN/KOTA, PROVINSI, SUMBER DANA) 2 kolom ✓
- Kartu ringkasan: **SALDO** (ikon wallet biru) & **PENERIMAAN** (ikon dompet oranye) ✓
- Import box PDF (ikon PDF merah + teks + tombol) ✓
- "Data BKU" + badge pill biru muda jumlah baris ✓
- Tombol: "+ Tambah Baris", "Unduh Excel" (hijau), "Unduh PDF" (biru) ✓
- Kolom tabel: #, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO ✓ (10 kolom identik)
- Header tabel biru gelap teks putih, footer pagination "Menampilkan ... baris" + kontrol halaman (panah + nomor, halaman aktif biru) ✓

### Beda (DIFFERENCES)
1. **Kolom AKSI header KOSONG** — referensi menampilkan teks header "AKSI"; app merender kolom ke-11 tanpa teks header (hanya tombol Hapus di baris).
2. **Semua data kosong** — app: "SALDO 0", "PENERIMAAN 0", import box "Belum ada file PDF / Unggah file PDF BKU / Pilih PDF" (tombol "Pilih PDF", bukan "Ganti PDF"), badge "Data BKU 0 baris", body tabel "Belum ada data. Upload file PDF untuk memetakan baris secara otomatis.", footer "Menampilkan 0 baris". Referensi: SALDO 0, PENERIMAAN **310.798.057**, "KORANJI.pdf / 455 baris PDF telah diimpor ke tabel / Ganti PDF", badge **455 baris**, 455 baris data (Saldo Kas Bank, Terima dana BOSP, Tarik Tunai, dll), footer "Menampilkan 1 - 16 dari 455 baris", pagination 1..29.
3. **Field info sekolah kosong (dash "-")** di app — referensi terisi (NPSN 20232932, SD NEGERI KORANJI, Koranji Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat, SUMBER DANA BOSP Reguler Perubahan).
4. Data baris tidak bisa dibandingkan (app kosong); kolom isi (format tanggal dd-mm-yyyy, nilai, tombol "Hapus" ikon trash merah) hanya ada di referensi.

---

## 2. BHP — **HAMPIR SAMA**

### Cocok (MATCHED)
- Judul halaman "BUKU PEMBANTU HARGA (BHP)" (referensi menampilkan konten BHP dengan sidebar aktif BHP) ✓
- Kartu ringkasan **JUMLAH PDF** (biru) & **REALISASI TOTAL** (oranye) ✓ — label sama persis
- Import box PDF + tombol ✓; "Data BHP" + badge pill ✓
- Tombol "+ Tambah Baris", "Unduh Excel", "Unduh PDF" ✓
- Kolom tabel (12): #, NPSN, KdJns, Tanggal, Kode Kegiatan, Kode Rekening, Nomor Bukti, ID Barang, Uraian, Jumlah Barang, Harga Satuan, Realisasi ✓ — referensi membacanya "KdIns", tapi referensi RO menunjukkan "KDJNS" → "KdJns" app kemungkinan benar (OCR referensi ambigu).
- Footer "Menampilkan ... baris" + pagination ✓

### Beda (DIFFERENCES)
1. **Kolom AKSI header kosong** di app (referensi: "Aksi").
2. **Data kosong** — app: JUMLAH PDF 0, REALISASI TOTAL 0, "Belum ada file PDF / Unggah file PDF BHP / Pilih PDF", badge "0 baris", body kosong, footer "Menampilkan 0 baris". Referensi: JUMLAH PDF **310**, REALISASI TOTAL **40.097.800**, "KORANJI.pdf / 310 baris PDF telah diimpor ke tabel / Ganti PDF", badge 310 baris, 310 baris (Paving blok natural 6 cm, Ballpoint, Buku Agenda, dll), footer "Menampilkan 1 - 10 dari 310 baris".
3. Field info sekolah dash "-" (referensi terisi).
4. **Di bawah fold app ada panel tambahan** yang tidak terlihat di referensi: tabel konfigurasi "DAFTAR SEKOLAH" (kolom KODE REKENING, RINCIAN OBJEK, BLOK BELANJA) dan tabel data sekolah (NO, NPSN, Nama Sekolah, Status, Alamat, Kecamatan, Pagu, No Rekening, Nama Rekening, Kepala Sekolah, NIP, Bendahara, NIP) + tombol "Tambah Kode", "Simpan Perubahan" (×2), "Unduh Template Lengkap". Referensi adalah tangkapan viewport → tidak bisa memastikan apakah ada di referensi juga.

---

## 3. PAJAK — **BELUM SAMA**

### Cocok (MATCHED)
- Judul "PAJAK" + subjudul "Tampilan sesuai template — formula dipertahankan (klik sel untuk melihat formula)" ✓ (teks identik)
- Status bar: "PAJAK — N baris (ditampilkan N)" + tombol "Muat 200 baris lagi" ✓
- 7 kolom dasar: NPSN, NAMA SEKOLAH, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN/BELANJA ✓ (urutan & nama sama)

### Beda (DIFFERENCES)
1. **App menambahkan BANYAK kolom** yang tidak ada di referensi — total 28 kolom dengan header bertingkat:
   - "Jumlah Belanja"
   - **"Pajak BOS yang sudah dipungut"** → Nilai PPN, Nilai PPh 21, Nilai PPh 22, Nilai PPh 23, Pajak Daerah
   - **"Pajak BOS yang sudah disetor"** → Nilai PPN, No. NTPN, Nilai PPh 21, No. NTPN, Nilai PPh 22, No. NTPN, Nilai PPh 23, No. NTPN, Pajak Daerah, No. NTB
   - **"Sisa Pajak TA 2025"** → Nilai PPN, Nilai PPh 21, Nilai PPh 22, Nilai PPh 23, Pajak Daerah
   Referensi hanya 7 kolom datar tanpa grup PPN/PPh.
2. Header "NOMOR. BUKTI" (ada titik) vs referensi "NOMOR BUKTI".
3. **Data**: app menampilkan **33 baris** berisi angka 0 pada grup "Sisa Pajak TA 2025"; referensi menampilkan baris KOSONG (tanpa nilai) dan jumlah "1000 baris (ditampilkan 200)". Jumlah baris berbeda (33 vs 1000).
4. Warna/garis zebra row sama ✓, tapi struktur kolom ekstra mengubah tampilan keseluruhan vs referensi.

---

## 4. REKAP TRIWULAN — **BELUM SAMA**

### Cocok (MATCHED)
- Judul "REKAP TRIWULAN" + subjudul template ✓ (identik)
- Status bar "REKAP TRIWULAN — N baris (ditampilkan N)" ✓
- **Filter Kecamatan** dropdown ("Semua Kecamatan", 33 opsi) ✓ — posisi kanan status bar sama
- Tombol "Muat 200 baris lagi" ✓
- Judul tabel "DAFTAR SEKOLAH PENERIMA BOSP" (colspan lebar) ✓
- 7 kolom dasar: NOMOR, NPSN, Nama Sekolah, Status, Alamat, Kecamatan, Saldo Awal, Jumlah Salur ✓ (nama & urutan sama)
- Data: sekolah SD NEGERI Kec. Binong, Status "Negeri", Saldo Awal 0 ✓ (BANTAR 87.875.000, BINONG I 70.775.000, dst. — nilai sama dgn referensi)

### Beda (DIFFERENCES)
1. **App punya kolom EKSTRA** (total 19 vs 10 referensi):
   - Referensi: ... SALDO AWAL | JUMLAH SALUR | **BELANJA** | **TOTAL** (datar, 10 kolom)
   - App: BELANJA dipecah **3 sub-kolom** (Bel. Barjas | Belanja Modal Peralatan | Belanja Modal Aset Tetap) + **Total Belanja** + **Sisa** + **Rincian Sisa Dana** (Tunai | Bank | Jumlah Saldo) + **Selisih** + **Kterangan** → layout tabel jauh lebih lebar dari referensi.
2. **Typo "Kterangan"** (seharusnya "Keterangan").
3. **Angka tanpa format ribuan** — app menampilkan "87875000", "70775000" (raw), referensi "87.875.000", "70.775.000" (dengan titik pemisah).
4. Jumlah baris: app 922 vs referensi 1000 (ditampilkan 922 vs 1000).
5. **Sel header aneh**: ada sel berisi "0" di area header tabel (baris ke-2, antara kolom Jumlah Salur & Belanja) — kemungkinan artifact render sticky header.
6. Di app kolom "Sisa"/"Selisih" terisi nilai sama dengan Jumlah Salur (87875000) — referensi tidak punya kolom ini sehingga tidak bisa dibandingkan.

---

## 5. RO — **HAMPIR SAMA**

### Cocok (MATCHED)
- Judul "RO" + subjudul template ✓
- Status bar "RO — N baris (ditampilkan N)" + "Muat 200 baris lagi" ✓
- Judul tabel "RINCIAN OBJEK BELANJA (RO)" ✓
- **8/8 kolom IDENTIK dengan referensi**: NPSN, KDJNS, KODE REKENING, RINCIAN OBJEK, BLOK BELANJA, JML, NMSKL, KECAMATAN ✓
- Data sejenis: NPSN 20233250, KDJNS 4.1.4 / 4.1.04.05.04.001 / 5.1.4.17.004, RINCIAN OBJEK (Pendapatan Dana BOS Tahun Berjalan, Bunga Bank, Pajak Bunga, Belanja Bahan-Bahan Kimia, dll), NMSKL "SD NEGERI SIDAMEKAR" ✓ — referensi juga SIDAMEKAR (NPSN 20233250) ✓

### Beda (DIFFERENCES)
1. **Filter Kecamatan HILANG di app** — referensi menampilkan "Kecamatan: [Semua Kecamatan]" di status bar; app RO tidak punya dropdown Kecamatan sama sekali.
2. Jumlah baris: app 285 (ditampilkan 285) vs referensi 21.793 (ditampilkan 200).
3. Kolom KECAMATAN app berisi alamat lengkap "Kp. Sidamukti, Kec. Purwadadi" vs referensi "Kec. Purwadadi".
4. Angka JML tanpa pemisah ribuan di app (69825000) vs referensi "6.982.500".
5. BLOK BELANJA di referensi terisi "BHP" pada sebagian baris; di app baris terlihat kosong (belum terisi).

---

## 6. REKAP BELANJA — **BELUM SAMA / REFERENSI TIDAK VALID**

### Temuan penting
- **File referensi `REKAP BELANJA.png` ternyata menampilkan halaman REKAP TRIWULAN** (judul "REKAP TRIWULAN", tabel "DAFTAR SEKOLAH PENERIMA BOSP", status "REKAP TRIWULAN — 1000 baris (ditampilkan 1000)") — identik dengan `REKAP TRIWULAN.png`. Kemungkinan file referensi salah label/duplikat. **Tidak ada baseline yang valid untuk membandingkan halaman REKAP BELANJA.**
- Deskripsi app (untuk catatan): judul "REKAP BELANJA" + subjudul template; status "REKAP BELANJA — 922 baris (ditampilkan 922)"; filter Kecamatan ✓; "Muat 200 baris lagi" ✓; tabel header bertingkat: grup **SELISIH** (colspan 6), lalu NOMOR, NPSN, Kec, Nama Sekolah, **PENDAPATAN** (SALUR | Saldo Awal), **BELANJA** (Bel. Barjas | Belanja Modal Peralatan & Mesin | Belanja Modal Aset Tetap Lainnya), SALDO, kemudian blok kedua PENDAPATAN/BELANJA/SALDO (dua periode), dengan baris kode rekening di header (4.2.01.01.04.001, 4.1.4.17.002, 5.1., BMM, BMA); data baris: 0 di kolom salur/belanja, nilai SELISIH raw tanpa format (87875000).

### Verdict: tidak dapat diverifikasi "sama" — perlu referensi REKAP BELANJA yang benar.

---

## 7. BA REKON — **SUDAH SAMA** (struktur & layout)

### Cocok (MATCHED)
- Header "BA REKON — dokumen" + tombol "Muat 200 baris lagi" ✓
- Dokumen "BERITA ACARA REKONSILIASI REALISASI BOS REGULER TRIWULAN I TAHUN ..." ✓
- Paragraf pembuka ("Pada hari ini, ... Kami Pengelola BOS Kabupaten Subang telah melakukan Rekonsiliasi...") ✓ — struktur kalimat identik
- Info: Nama Satuan Pendidikan / KodeOrganisasi / Alamat-Kecamatan (format titik dua) ✓
- Blok A (Saldo Awal), B (Tahap I, Tahap II, **Jumlah Penerimaan Triwulan I — highlight biru muda**) ✓
- Blok C (1. Jenis Belanja Barang dan Jasa, 2. Jenis Belanja Modal Peralatan dan Mesin, 3. Jenis Belanja Modal Aset tetap Lainnya, **Jumlah — highlight biru muda**) ✓
- D. Sisa Dana BOS (A + B - C) ✓ + "Terdiri Atas : 1. Sisa Kas Tunai 2. Sisa di Bank" ✓
- Paragraf penutup bukti-bukti belanja (Satdikdas Negeri) ✓
- Tanda tangan: kiri "Tim BOS Kecamatan / NIP.", kanan "Bendahara / Nama / NIP." ✓

### Beda (DIFFERENCES — data, bukan UI)
1. Tahun: app "TRIWULAN I TAHUN **2026**" (Selasa, Tiga Puluh Bulan Mei 2026) vs referensi "TAHUN **2025**" (Kamis, Sepuluh Bulan April 2025) — data tahun anggaran app memang 2026.
2. Sekolah: app SD NEGERI SIDAMEKAR / 20233250 / Kp. Sidamukti, Kec. Purwadadi vs referensi SD NEGERI BALEWINAYA / 20232585 / Kec. Purwadadi.
3. Angka: app Tahap I 69.825.000, Belanja 38.304.364 + 9.400.000 + 15.217.000, Sisa 6.903.636 vs referensi Tahap I 67.925.000, Belanja semua 0, Sisa 67.925.000.
4. Nama Bendahara: app "KOKOM KOMALASARI, S.Pd.I / NIP. 19850405 202321 2 013" vs referensi "RAHYA, S.Pd, M.Pd / NIP. 19781020 202221 1 004".

---

## 8. LAM BA REKON — **SUDAH SAMA** (struktur & layout)

### Cocok (MATCHED)
- Header "LAM BA REKON — dokumen" + "Muat 200 baris lagi" ✓
- Dokumen "REKAPITULASI REALISASI BOS REGULER ..." + baris "JENJANG PENDIDIKAN ..." ✓
- Info: Nama Satuan Pendidikan / KodeOrganisasi / Alamat-Kecamatan ✓
- **Tabel 3 kolom: KDRO | NMRO | JUMLAH ✓** (nama kolom persis)
- Baris-baris akun identik: PENDAPATAN DANA BOS (4.1.4.17), Pendapatan Dana BOS Tahun Berjalan (4.2.01.01.04.001), Saldo Tahun Lalu (4.1.4.17.002), Bunga Bank (4.1.04.05.04.001), BELANJA BARANG DAN JASA (5.1.02), Belanja Bahan-Bahan Bangunan (5.1.02.01.01.0001), Kimia (…0002), Bakar & Pelumas (…0004), Bahan Baku Praktek KBM (…0005), Bibit Tanaman (…0008), Isi Tabung Pemadam (…0009), Isi Tabung Gas (…0010), Bibit Ternak/Ikan (…0011) ✓ — kode & nama sama dengan referensi.

### Beda (DIFFERENCES)
1. Judul: app "REKAPITULASI REALISASI BOS REGULER **Triwulan I Tahun 2026**" (huruf campuran) vs referensi "TRIWULAN I TAHUN 2025" (kapital semua, tahun berbeda).
2. Jenjang: app "JENJANG PENDIDIKAN **SEKOLAH DASAR**" vs referensi "SEKOLAH **MENENGAH PERTAMA**" — app konsisten dengan data SD-nya (referensi pakai jenjang SMP untuk sekolah SD — data config berbeda).
3. Sekolah: SIDAMEKAR/20233250 vs BALEWINAYA/20232585; Alamat app "Kp. Sidamukti, Kec. Purwadadi" vs "Kec. Purwadadi".
4. Kolom JUMLAH: app terisi nilai nyata (69.825.000, 38.304.364, 86.000, dst.) & "-" untuk nol; referensi semua "-".
5. Kode baris pertama: app "4.1.4.17" tanpa titik dua vs referensi "4.1.4.17.:" (app menghilangkan titik dua penutup).

---

## 9. SPTJM (file referensi STPJM.png) — **SUDAH SAMA** (struktur & layout)

### Cocok (MATCHED)
- Header "SPTJM — dokumen" + "Muat 200 baris lagi" ✓
- Judul dokumen "SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK" ✓ + baris "Nomor : ...................." ✓
- Info: Nama Satuan Pendidikan / KodeOrganisasi / Nomor/tanggal DPA-SKPD ("-") / Sub Kegiatan Dana BOS ✓ (format titik dua sama)
- Paragraf pernyataan tanggung jawab formal & material ✓
- Blok A/B/C/D + "Terdiri Atas :" (Sisa Kas Tunai, Sisa di Bank) ✓ — struktur identik dengan BA REKON ✓
- Dua paragraf penutup (bukti disimpan di Satdikdas; tanggung jawab atas kerugian daerah) ✓
- Tanda tangan kanan: "Kepala Sekolah / Nama / NIP." ✓

### Beda (DIFFERENCES)
1. Sub Kegiatan: app "1.01.02.2.02.42 Pengelolaan Dana BOS **Sekolah Dasar**" vs referensi "1.01.02.03.04.14 ... **Sekolah Menengah Pertama**" — data jenjang berbeda.
2. Sekolah: SIDAMEKAR/20233250 vs BALEWINAYA/20233585; tahun anggaran 2026 vs 2025.
3. Angka: app Tahap I 69.825.000, Belanja terisi (38.304.364/9.400.000/15.217.000), Sisa 6.903.636 vs referensi Tahap I 67.925.000, Belanja 0, Sisa 67.925.000.
4. Garis titik "Nomor": app ~29 titik vs referensi ~48 titik (lebih pendek).
5. Tanggal: app "Subang, **Mei 2026**" (tanpa hari) vs referensi "Subang, **15 Juli 2024**" (dengan hari).

---

## 10. GAMBAR LAMPIRAN USER (https://sc04.alicdn.com/kf/Sec51a4e1134a403d8b485790c6af9681N.jpg / image-1786806374756.png)

- Menampilkan **screenshot app yang sama** (KERTAS KERJA BOSP 2026) pada **tab BKU** untuk sekolah **SD NEGERI SIDAMEKAR (NPSN 20233250, Desa Kp. Sidamukti, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat, SUMBER DANA: BOSP Reguler Revisi Ke 1)**.
- Isi: topbar & sidebar identik dengan app (bell badge "3", avatar "SD", menu lengkap, BKU aktif); SALDO **6.903.636**, PENERIMAAN **280.086.162**; import box "**SAMPEL BKU SIDA.pdf / 436 baris PDF telah diimpor ke tabel / Ganti PDF**"; "Data BKU" badge **436 baris**; baris #321–331 (03-06-2026, kode kegiatan, BBU174/BNU88/BBU175/BNU89, uraian PPN & belanja, kolom PENERIMAAN/PENGELUARAN/SALDO terisi), tombol Hapus tiap baris.
- **TIDAK ada instruksi/annotasi tentang UI** — gambar adalah screenshot murni.
- Implikasi: gambar ini menunjukkan **state BKU yang terisi (436 baris, PDF SAMPEL BKU SIDA.pdf)** untuk sekolah yang SAMA dengan app (SIDAMEKAR), sedangkan **app saat ini menampilkan BKU kosong ("Belum ada file PDF", 0 baris)** → data BKU SIDAMEKAR di app sedang hilang/belum di-import (bukan perbedaan UI).

---

## 11. RINGKASAN VERDICT PER TAB

| Tab | Verdict | Catatan singkat |
|---|---|---|
| BKU | **HAMPIR SAMA** | Shell UI & 10 kolom cocok; AKSI header tanpa teks; seluruh data kosong (0 baris vs 455, info sekolah dash, SALDO/PENERIMAAN 0, belum ada PDF) |
| BHP | **HAMPIR SAMA** | 12 kolom cocok (KdJns), kartu JUMLAH PDF/REALISASI TOTAL cocok; AKSI header tanpa teks; data kosong (0 vs 310); panel tambahan di bawah fold (tidak ada baseline) |
| PAJAK | **BELUM SAMA** | 7 kolom dasar cocok, tapi app menambah 21 kolom grup PPN/PPh bertingkat (dipungut/disetor/Sisa Pajak), "NOMOR. BUKTI" vs "NOMOR BUKTI", 33 baris angka 0 vs referensi 1000 baris kosong |
| REKAP TRIWULAN | **BELUM SAMA** | Kontrol & 7 kolom dasar cocok; app menambah 9+ kolom (Belanja 3 sub, Total Belanja, Sisa, Rincian Sisa Dana 3, Selisih, Kterangan), typo "Kterangan", angka tanpa format ribuan, sel "0" nyasar di header |
| RO | **HAMPIR SAMA** | 8/8 kolom identik, judul/subtitle/load-more cocok; **filter Kecamatan hilang** (ada di referensi), 285 vs 21.793 baris, angka tanpa format, KECAMATAN berisi alamat lengkap |
| REKAP BELANJA | **BELUM SAMA (referensi tidak valid)** | File referensi ternyata screenshot REKAP TRIWULAN (duplikat) — tidak ada baseline; app punya tabel 2-periode + grup SELISIH, filter Kecamatan ada, angka raw |
| BA REKON | **SUDAH SAMA** | Struktur dokumen, highlight biru muda, blok A-D, tanda tangan identik; hanya data beda (tahun 2026, sekolah SIDAMEKAR, angka) |
| LAM BA REKON | **SUDAH SAMA** | 3 kolom KDRO/NMRO/JUMLAH & baris akun identik; beda data (tahun, jenjang SD vs SMP, sekolah, nilai JUMLAH terisi vs "-") |
| SPTJM (STPJM.png) | **SUDAH SAMA** | Struktur dokumen & tanda tangan identik; beda data (tahun, jenjang, sekolah, garis titik lebih pendek, tanggal tanpa hari) |

## 12. TEMUAN LINTAS-TAB (untuk pass implementasi berikutnya)
1. **Header kolom AKSI tanpa teks** di tabel data (BKU, BHP) — referensi menampilkan "AKSI"/"Aksi".
2. **Angka tanpa pemisah ribuan** di REKAP TRIWULAN, REKAP BELANJA, RO (JML) — referensi memakai titik (87.875.000). LAM BA REKON sudah format dengan titik → inkonsisten antar halaman.
3. **Filter Kecamatan hilang di RO** (ada di referensi RO, dan ada di REKAP TRIWULAN/REKAP BELANJA app).
4. **Data tab data-utama kosong** (BKU, BHP: 0 baris, info sekolah dash, import box empty-state) — state app berbeda dgn referensi; untuk sekolah SIDAMEKAR, lampiran user menunjukkan BKU seharusnya 436 baris (SAMPEL BKU SIDA.pdf) — data belum ter-import di app yang berjalan.
5. **PAJAK & REKAP TRIWULAN** menampilkan kolom ekstra jauh di luar struktur referensi — perlu keputusan: pertahankan kolom ekstra (sesuai template asli?) atau samakan dgn referensi 7/10 kolom.
6. Typo: "Kterangan" → "Keterangan"; "NOMOR. BUKTI" → "NOMOR BUKTI".
7. Tidak ada error console/JS di seluruh sesi.

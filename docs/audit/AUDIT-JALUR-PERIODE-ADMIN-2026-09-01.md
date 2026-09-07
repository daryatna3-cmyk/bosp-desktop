# Audit Jalur Periode Admin → Teks Merah Dokumen

Tanggal: 2026-09-01
Mode: read-only — tidak ada perubahan kode.

## Kesimpulan

**Bisa disambungkan, tetapi jalurnya saat ini baru lengkap untuk Semester/Tahun.**

Jalur periode Admin Kecamatan/Kabupaten sudah tersedia dan dipakai untuk memilih dataset sekolah. Namun objek periode admin saat ini menyimpan:

- `tahun_anggaran`
- `semester`
- `nama_periode`

Belum ada field `triwulan` pada periode admin. Karena itu, satu periode admin `Semester I` dapat mencakup Triwulan I dan Triwulan II; sistem tidak bisa menentukan satu triwulan BA/LAM secara langsung hanya dari setting semester admin.

## Jalur yang sudah ada

1. Admin memilih periode melalui:
   - `POST /api/admin/active-period`
2. Setting disimpan di:
   - `admin_period_settings`
   - referensi ke `bosp_periods`
3. Akun sekolah mengambil periode aktif melalui:
   - `activePeriodForSchool(school)`
   - prioritas Admin Kecamatan;
   - fallback Admin Kabupaten.
4. Payload sekolah dimuat berdasarkan `periode.id` melalui:
   - `loadSchoolDbPayload()`
   - `getSchoolTransactionPayload()`
5. Renderer tiga dokumen memakai payload tersebut melalui:
   - `/api/sheet/BA%20REKON`
   - `/api/sheet/LAM%20BA%20REKON`
   - `/api/sheet/SPTJM`
   - `computeEngine()`

## Batasan yang ditemukan

### 1. Semester/Tahun
Bisa langsung dihubungkan ke setting admin karena `bosp_periods` sudah memiliki tahun dan semester.

### 2. Triwulan
Belum bisa diambil secara langsung dari setting admin karena tidak ada field triwulan. Untuk BA REKON dan LAM BA REKON, triwulan harus tetap ditentukan dari tanggal BKU atau admin perlu memiliki pilihan triwulan tambahan.

### 3. Cache sesi sekolah
Pada `/api/sheet/:name`, payload sesi sekolah yang sudah tersimpan diprioritaskan sebelum fallback ke database. Jadi setelah admin mengganti periode, sesi sekolah yang masih aktif dapat menampilkan payload periode sebelumnya sampai payload sesi dimuat ulang.

## Scope perubahan yang diperlukan nanti

Jika diteruskan, perubahan harus dibatasi hanya pada:

- renderer teks merah BA REKON;
- renderer teks merah LAM BA REKON;
- renderer teks merah SPTJM;
- pemilihan payload periode aktif untuk tiga tab tersebut.

Tidak perlu mengubah:

- nominal;
- Tahap I/Tahap II;
- BHP;
- BKU;
- PAJAK;
- RO;
- REKAP;
- tab atau formula lain.

## Rekomendasi teknis

Ada dua pilihan yang valid:

### Pilihan A — tanpa perubahan database
- Semester/Tahun dokumen mengikuti periode admin.
- Triwulan BA/LAM tetap diambil dari tanggal BKU pada payload periode admin.
- Saat admin mengganti periode, tiga dokumen memuat ulang payload periode aktif dan tidak memakai cache sesi lama.

### Pilihan B — periode admin ditambah Triwulan
Tambahkan field/setting triwulan pada periode admin jika Admin Kecamatan/Kabupaten memang harus menentukan Triwulan secara eksplisit. Ini membutuhkan perubahan schema dan UI admin.

## Implementasi setelah audit

Implementasi dilakukan pada commit `83ac286`:

- Kontrol select periode admin diganti icon `sample/ref/Icon Top Bar/PERIODE.png`.
- Icon membuka popup kalender dengan tanggal mulai dan tanggal akhir.
- Endpoint `/api/admin/active-period` menerima rentang tanggal dan membuat/menggunakan periode Tahun + Semester yang sesuai.
- Rentang tanggal disimpan pada `admin_period_settings.tanggal_mulai` dan `tanggal_akhir`.
- BA REKON, LAM BA REKON, dan SPTJM menerima `adminPeriod` terbaru.
- Cache sesi lama tidak mengalahkan `adminPeriod` terbaru untuk tiga tab tersebut.
- Fungsi periode admin lama tetap dipertahankan untuk pemilihan dataset BKU/BHP, sinkronisasi, validasi regional, riwayat, dan ARKAS.
- Kalender baru hanya menambahkan penentuan rentang tanggal aktual.
- Rentang admin hanya memengaruhi teks merah dokumen; nominal, Tahap I/II, BHP, dan tab lain tidak diubah.
- Popup kalender disempurnakan menjadi layout 3D dua panel sesuai referensi visual: card form kiri, kalender mengambang kanan, tombol timbul, shadow berlapis, hari/rentang terpilih.

### Catatan kompatibilitas sebelum migration

Pada uji live sebelum migration dijalankan, REST API mengembalikan error `42703` karena kolom `admin_period_settings.tanggal_mulai` belum ada. Ini menyebabkan semua tab admin gagal dimuat, bukan hanya kalender.

Perbaikan emergency sudah dibuat pada commit `44e16a9`:

- pembacaan periode aktif fallback ke schema lama jika kolom tanggal belum ada;
- penyimpanan periode fallback ke schema lama jika kolom tanggal belum ada;
- data periode lama tetap bisa dimuat;
- setelah migration dijalankan, kolom tanggal akan dipakai penuh.

Test lokal setelah perbaikan: PASS.

### Prasyarat deployment

Jalankan migration `supabase/phase4-admin-active-period.sql` pada Supabase live/staging untuk mengaktifkan persistence rentang tanggal penuh. Sebelum migration, aplikasi tetap kompatibel tetapi rentang tanggal hanya hidup pada response/session saat ini dan belum persisten penuh di kolom tanggal.

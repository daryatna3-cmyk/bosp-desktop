# Laporan Perbandingan Baris BKU/BHP

Tanggal: 2026-08-26
Sekolah: SD NEGERI SIDAMEKAR (NPSN 20233250)

## 1. Jumlah baris per sumber

| Sumber | BKU | BHP | Cara cek |
|---|---:|---:|---|
| File asli `sample/SAMPEL BKU SIDA.pdf` / `sample/SAMPEL BHP SIDA.pdf` | 436 | 136 | Parse langsung dengan `lib/parser.js` |
| Akun sekolah | 436 | 136 | Angka badge/tampilan pada screenshot user |
| Akun Admin Kecamatan | 436 | 136 | Angka badge/tampilan pada screenshot user |
| Payload Supabase yang dibaca Admin Kecamatan | 436 | 136 | `listRegionalTransactionPayloads()` |

Kesimpulan jumlah: tidak ada selisih jumlah baris. BKU dan BHP sama-sama berjumlah 436 dan 136 pada semua jalur.

## 2. Isi baris

### BHP

Perbandingan multiset baris setelah normalisasi tanggal dan angka:

- File asli: 136 baris
- Supabase: 136 baris
- Baris hilang: 0
- Baris tambahan: 0
- Kesimpulan: isi BHP identik; perbedaan hanya format tampilan tanggal/angka pada editor.

Contoh baris awal file dan database sama-sama dimulai dari:

- 26-03-2026 / 03.01.01. / 5.1.02.01.01.0026 / BNU30 / Brosur Kecil- / 120 / 5.000 / 600.000
- 26-03-2026 / 07.05.01. / 5.1.02.01.01.0027 / BNU30 / Materai-Materai 10.000 / 5 / 10.000 / 50.000

### BKU

Perbandingan multiset baris setelah normalisasi tanggal dan angka:

- File asli: 436 baris
- Supabase: 436 baris
- Perbedaan pasangan baris: 88 baris dari file tidak sama dengan 88 baris pada payload database.
- Kesimpulan: jumlah sama, tetapi isi/mapping/urutan sebagian BKU berbeda.

Contoh perbedaan urutan awal:

- File asli dimulai dengan `Saldo Bank Bulan Desember 2025`, `Saldo Tunai Bulan Desember 2025`, `Terima Dana BOSP Tahap 1 2026`.
- Payload Supabase yang dibaca Admin Kecamatan dimulai dengan `Bunga Bank` tanggal 2026-04-30, lalu saldo awal, pajak bunga, dan penerimaan dana.

Contoh perbedaan mapping:

- File parser asli menyimpan sebagian baris saldo awal tanpa kode rekening.
- Payload Supabase menyimpan kode rekening `4.1.4.17.002` pada saldo awal.
- Payload Supabase juga memuat baris `Terima PPN` dengan kode rekening dan saldo yang berasal dari hasil sinkronisasi sebelumnya.

Semua baris terakhir yang terlihat pada screenshot tetap berjumlah sama, sehingga perbedaan ini tidak terlihat dari badge jumlah saja.

## 3. Kesimpulan teknis

1. Tidak ada masalah pada penghitung jumlah baris di tampilan: 436 BKU dan 136 BHP benar.
2. BHP sudah konsisten antara file asli dan Supabase.
3. BKU belum konsisten secara isi antara file asli dan dataset Supabase.
4. Akun sekolah kemungkinan menampilkan payload lokal hasil parse file yang sedang dipakai, sedangkan Admin Kecamatan menampilkan payload tersimpan di Supabase dari sinkronisasi sebelumnya.
5. Memperbaiki layout saja tidak akan menyamakan data BKU. Dataset BKU Supabase perlu dibandingkan atau diganti dengan hasil parse file asli yang benar.

## 4. Tindakan yang seharusnya dilakukan

- Jangan mengubah jumlah baris secara manual.
- Jangan mengambil data dari hasil render sheet.
- Tetapkan satu sumber kebenaran untuk BKU: hasil parser PDF yang disinkronkan terakhir.
- Saat Admin Kecamatan membuka sekolah, tampilkan metadata sumber file, hash/source filename, dan waktu sinkronisasi.
- Jika file sumber dan dataset Supabase berbeda, lakukan koreksi satu PDF lalu sinkron ulang; setelah itu akun sekolah dan Admin Kecamatan harus membaca dataset Supabase yang sama.
- Tambahkan regression test yang membandingkan jumlah dan fingerprint baris BKU/BHP antara upload sekolah dan pembacaan Admin Kecamatan.

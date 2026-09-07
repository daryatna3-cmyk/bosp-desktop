# Audit E2E Role dan Handover

Tanggal: 2026-09-02  
Workspace: `D:\tes`  
Mode audit web: read-only; tidak melakukan upload, Sinkron, Forward, Validasi, Lock, Hapus, atau perubahan periode.

## Aturan bisnis yang dikunci

1. Setelah akun sekolah login, BKU sampai BHP dan data turunan tidak dipulihkan dari database atau riwayat.
2. Header, tabel, dan teks template tetap ditampilkan.
3. Data transaksi baru muncul setelah upload PDF atau pengguna memilih folder riwayat yang sudah tersinkron.
4. ARKAS juga tidak perlu dipulihkan saat login Super Admin; Super Admin melihatnya melalui folder/riwayat.
5. Sekolah normal diteruskan melalui Admin Kecamatan.
6. Admin Kabupaten tidak menerima sekolah SD secara langsung dari jalur sekolah; pengecualian direct berlaku untuk sekolah SMP.
7. Status template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM dicatat sebagai **template bisnis yang belum dibenahi**, bukan error runtime.

## Akun sekolah 1 — SD Negeri Sidamekar

- Login dan dashboard berhasil.
- Kondisi awal setelah login diuji tanpa memilih riwayat: BKU/BHP/ARKAS kosong; PAJAK kosong; RO/LAM berupa struktur template; BA REKON/SPTJM nominal kosong/0.
- Setelah jalur riwayat dibuka, audit mencatat payload transaksi dan ARKAS tersedia pada folder.
- Temuan template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM tidak dimasukkan sebagai bug runtime.
- Satu catatan runtime yang pernah terlihat: request `/api/settings` mendapat 403 pada sesi sekolah; perlu dibedakan dari guard role yang memang membatasi endpoint tersebut.
- Status detail sebelum/sesudah memilih riwayat perlu diulang bila dibutuhkan dengan periode yang sudah tersedia, tanpa menyimpan periode baru.

## Akun sekolah 2 — SD Negeri Koranji

- Login dan dashboard berhasil.
- Kondisi awal diuji tanpa upload dan tanpa memilih folder: BKU, BHP, ARKAS, PAJAK kosong; RO/LAM mempertahankan struktur template; BA REKON/SPTJM nominal kosong; REKAP BELANJA kosong.
- Riwayat yang tersedia: BHP+BKU Semester I 2026 berstatus `FORWARDED`; ARKAS tidak terlihat pada hasil awal akun ini.
- Catatan runtime: endpoint ARKAS pernah menghasilkan HTTP 500 ketika belum ada dataset aktif.
- Catatan runtime: `/api/settings` pernah menghasilkan 403; perlakukan sebagai guard role/endpoint sampai dibuktikan sebaliknya.
- Temuan template lama pada REKAP SEMESTER, BA REKON, LAM BA REKON, dan SPTJM bukan error runtime.

## Admin Kecamatan

- Login, role, scope Purwadadi, dan periode aktif Semester I 2026 sesuai.
- Scope sekolah memuat SD Negeri Koranji dan SD Negeri Sidamekar.
- Dataset BKU/BHP dan ARKAS sekolah terbaca pada history dengan status workflow `FORWARDED` pada sesi audit.
- Tidak ada perubahan status dilakukan.
- UI history pada sesi baru dapat membuka modal Atur Periode; ini perlu dibedakan antara gate pemilihan periode dan bug daftar history.
- Console/JS pada sesi audit tidak menunjukkan error.

## Admin Kabupaten — koreksi temuan penting

Kesimpulan sebelumnya bahwa data Sidamekar tidak diterima Kabupaten **ditarik kembali**. Data ditemukan melalui kolom pencarian/filter sekolah.

Bukti visual terbaru menunjukkan:

- Dropdown sekolah Kabupaten menampilkan SD Negeri Koranji dan SD Negeri Sidamekar.
- REKAP SEMESTER Kabupaten menampilkan baris Koranji dan Sidamekar ketika difilter `purwadadi`.
- REKAP BELANJA Kabupaten juga menampilkan baris Koranji dan Sidamekar pada filter yang sama.
- Karena pencarian/filter belum digunakan pada pemeriksaan awal, ketiadaan data pada tampilan awal tidak boleh dianggap sebagai kegagalan penerimaan.

Status yang harus diverifikasi pada akun pengganti:

1. Cari `SD NEGERI KORANJI` pada picker/kolom pencarian Kabupaten.
2. Cari `SD NEGERI SIDAMEKAR` pada picker/kolom pencarian Kabupaten.
3. Cocokkan status history dan status tabel untuk masing-masing sekolah.
4. Pastikan jalur SD berasal dari Admin Kecamatan.
5. Uji direct exception hanya jika tersedia sekolah SMP; pada dataset audit sekarang belum ada SMP sehingga pengecualian belum terbukti.
6. Dropdown Validasi menampilkan `Verified` dan `Locked`; audit sebelumnya tidak mengeksekusi pilihan tersebut.

## Temuan runtime yang masih terbuka

- HTTP 500 pada endpoint ARKAS saat belum ada dataset aktif perlu ditutup dengan empty-state yang konsisten.
- HTTP 403 `/api/settings` perlu dipastikan sebagai guard role yang disengaja atau endpoint yang salah dipanggil oleh role tertentu.
- Modal Atur Periode saat membuka history pada sesi baru perlu dicocokkan dengan desain gate periode.
- REKAP SEMESTER sempat membaca data otomatis sebelum folder dipilih; ini perlu diuji ulang pada akun pengganti dengan request/network log yang lengkap.
- Single-session perlu diuji dua browser/device setelah akun pengganti tersedia; test lokal kontrak sudah ada, tetapi bukti E2E web belum ada.
- OAuth Google sudah melewati callback dan dashboard sekolah berhasil tampil pada audit terakhir; uji lintas role tetap diperlukan.

## Bukan bug runtime — template bisnis menunggu pembenahan

Item berikut sengaja ditunda sampai seluruh akun uji dan workflow selesai:

- Template REKAP SEMESTER.
- Template BA REKON.
- Template LAM BA REKON.
- Template SPTJM.
- Teks periode, jenjang, dan field dokumen yang masih memakai template lama.

## Tahap berikutnya setelah ganti akun

1. Login akun sekolah 1 dan 2 hanya untuk memastikan kondisi kosong awal; jangan mengubah data.
2. Buka riwayat dengan periode yang sudah tersedia, lalu cocokkan sebelum/sesudah pada semua tab.
3. Login Admin Kecamatan; gunakan scope dan pencarian sekolah; catat status dataset tanpa Forward.
4. Login Admin Kabupaten; wajib gunakan kolom pencarian untuk Koranji dan Sidamekar; catat status tabel/history.
5. Jika ada akun SMP uji, verifikasi direct exception Kabupaten.
6. Uji dropdown Validasi tanpa mengeksekusi status, kecuali ada instruksi terpisah.
7. Setelah seluruh temuan runtime dipisahkan dari template bisnis, lakukan perbaikan sekaligus dan buat regression test.
8. Baru setelah itu benahi template dokumen dan jalankan audit ulang end-to-end.

## Batasan audit

Audit ini tidak membuktikan status `VERIFIED` atau `LOCKED` karena tidak ada aksi validasi yang dijalankan. Audit ini juga belum membuktikan direct SMP karena tidak ada sekolah SMP pada data yang diuji.

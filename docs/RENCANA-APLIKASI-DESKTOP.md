# Rencana: BOSP PDF Mapper → Aplikasi Desktop (EXE, luring penuh)

Disusun 2026-11-24. Dasar penilaian: kode yang ada di repo ini (bukan perkiraan umum).

## 1. Titik awal yang sebenarnya

| Bagian | Kondisi sekarang | Dampak ke versi desktop |
|---|---|---|
| Server | `server.js` **4.331 baris**, Express, 1 proses | Bisa dipakai ulang hampir utuh, jalan lokal di `127.0.0.1` |
| Halaman | `public/app.js` **5.847 baris** + `index.html` + `style.css` (zona beku) | Tidak perlu ditulis ulang — cukup dibungkus |
| Modul | **28 berkas** di `lib/` (parser PDF, xlsx-ops, pajak-export, sppd, periode, sesi) | Sebagian besar tetap, yang dibongkar hanya lapisan data & fitur daring |
| Database | Supabase (Postgres) lewat REST `/rest/v1`, **24 berkas `.sql`** migrasi, **5 RPC** (`consume_lifetime_quota`, `replace_transaction_dataset`, `activate_pro`, `approve_email_reset_request`, `reject_email_reset_request`) | **Ini pekerjaan terbesar**: ganti ke SQLite lokal |
| Login | Cookie sesi + password hash + **Google OAuth** (`passport-google-oauth20`) | Google OAuth dibuang; login lokal |
| Pembayaran | Midtrans PRO (`lib/midtrans.js`, `pro_orders`) | Dibuang seluruhnya (tidak relevan luring) |
| Kuota | `BOSP_ENFORCE_LIFETIME_QUOTA`, `consume_lifetime_quota` | Dibuang (tidak ada server yang menghitung) |
| Berkas | `template/*.xlsx`, `public/data/*.json`, `data/` | Harus ikut dipaketkan, dan ditulis ke folder data pengguna |
| Uji | Puluhan uji kontrak (`scripts/test-*.js`) + uji golden | Dipertahankan; sebagian harus disesuaikan |

Kesimpulan: **ini bukan pekerjaan "bungkus jadi EXE"**, tapi **penggantian lapisan database + penghapusan fitur daring**, lalu dibungkus. Pembungkusan sendiri hanya ±2-3 hari; sisanya data layer.

## 2. Pilihan teknologi

| Opsi | Cara kerja | Kelebihan | Kekurangan | Putusan |
|---|---|---|---|---|
| **Electron + electron-builder** | Node & Chromium ikut di dalam installer; Express jalan sebagai proses lokal | Kode hampir tak berubah; PDF & Excel tetap; installer NSIS familiar | Ukuran ±120-180 MB | **Disarankan** |
| Tauri (Rust) | WebView bawaan Windows + sidecar Node | Installer kecil (±15 MB) | Perlu Rust, sidecar Node tetap besar, lebih rumit | Cadangan bila ukuran berkas jadi masalah |
| Node SEA / `pkg` | Satu `exe` berisi Node, UI dibuka di browser | Paling sederhana | Terasa "bukan aplikasi"; tak ada ikon/jendela sendiri | Tidak disarankan |
| Tetap server lokal + shortcut | `node server.js` dijalankan otomatis | 1-2 minggu saja | Bukan EXE yang bisa diinstal rapi | Opsi sementara bila butuh cepat |

## 3. Keputusan yang harus diambil SEBELUM menulis kode

1. **Siapa pemakainya?** Hanya sekolah (1 PC = 1 sekolah) atau juga kecamatan/kabupaten? Kalau kecamatan masih perlu rekap, harus ada mekanisme "berkas setoran" (ekspor `.bosp` per sekolah, diimpor di PC kecamatan) — karena tanpa server tidak ada sinkronisasi otomatis.
2. **Data lama** dari Supabase: ikut dimigrasikan (butuh sekali internet + skrip ekspor), atau mulai dari nol?
3. **Login**: satu akun per PC, atau banyak akun sekolah dalam satu PC?
4. **Anti-virus / SmartScreen**: mau beli sertifikat code signing (±Rp3-6 jt/tahun) atau terima peringatan "Unknown publisher" saat instal?

## 4. Tahapan kerja

### Tahap 0 — Inventaris & pembekuan ruang lingkup (1-2 hari)
- Daftar semua rute dan fitur yang menyentuh jaringan: Supabase, Google, Midtrans, kuota, email reset, backup cloud.
- Tetapkan daftar fitur yang **dibuang** vs **dipertahankan**.
- Keluaran: dokumen ruang lingkup + daftar rute yang dinonaktifkan.

### Tahap 1 — Lapisan data lokal (SQLite) — **paling berat** (5-8 hari)
- Buat `lib/db-local.js` dengan antarmuka **sama** seperti `lib/supabase.js` (`request`, `rpc`, `createAuditLog`, dst.), sehingga `server.js` tidak perlu ditulis ulang.
- Terjemahkan 24 berkas SQL menjadi satu berkas skema SQLite (`schema.sqlite.sql`) + migrasi berversi.
- Ganti 5 RPC dengan fungsi JS biasa (transaksi SQLite): kuota dibuang, `replace_transaction_dataset`, `activate_pro` (kalau PRO dibuang, ikut hilang).
- Uji: seluruh uji kontrak & golden harus lulus dengan basis data SQLite.
- Keluaran: aplikasi jalan penuh tanpa internet, data di satu berkas `bosp.db`.

### Tahap 2 — Login lokal & pembuangan fitur daring (3-4 hari)
- Login username/password lokal (tabel `users` sudah ada; hashing tetap).
- Hapus/ matikan: Google OAuth, lupa-password via email, email reset request, PRO + Midtrans, kuota unduhan, `keepalive` Supabase.
- Sediakan **reset admin**: berkas `reset-password.txt` di folder data yang dibaca saat startup (jalur darurat tanpa internet).
- Keluaran: tidak ada satu pun panggilan keluar jaringan (diverifikasi dengan firewall).

### Tahap 3 — Berkas & jalur penyimpanan (2-3 hari)
- Semua tulisan ke `%APPDATA%\BOSP\` (bukan folder instalasi — `Program Files` tidak bisa ditulis).
- `template/*.xlsx`, `public/data/*.json` dibaca dari `resources/` dengan `extraResources` (jangan di dalam `app.asar`).
- Backup otomatis harian: salinan `bosp.db` + folder `data/`, simpan 7 versi terakhir.
- Keluaran: aplikasi bisa dipindah/restore tanpa kehilangan data.

### Tahap 4 — Cangkang Electron (3-4 hari)
- `main.js`: pilih port bebas, jalankan Express lokal, buka `BrowserWindow`, satu instance saja (`requestSingleInstanceLock`).
- Menu: Buka folder data, Backup sekarang, Tentang, Cetak.
- Matikan `nodeIntegration`, aktifkan `contextIsolation` (keamanan).
- Tangani unduhan (Excel/PDF) ke folder `Downloads` pengguna.
- Keluaran: aplikasi terbuka seperti aplikasi desktop biasa.

### Tahap 5 — Migrasi data lama (2-3 hari, opsional)
- Skrip `ekspor-supabase.js` (butuh internet sekali) → berkas `.bosp` → `impor` di aplikasi desktop.
- Uji dengan 3 sekolah contoh: jumlah baris BKU/BHP, angka rekap, dan hasil unduhan Excel harus identik dengan versi daring.
- Keluaran: sekolah lama tidak perlu mengetik ulang.

### Tahap 6 — Pengujian (3-4 hari)
- Uji kontrak & golden (otomatis).
- Uji manual matriks: unggah PDF → review → unduh Excel/PDF/Template Lengkap → tutup-buka aplikasi → data tetap.
- Uji di 3 mesin berbeda (Windows 10 & 11, RAM 4 GB, tanpa internet).
- Uji kasus pinggir: PDF rusak, PDF hasil pindai (tidak ada OCR — harus dinyatakan ke pengguna), nama sekolah dengan karakter aneh, kuota disk penuh.
- Keluaran: daftar bug nol untuk jalur utama.

### Tahap 7 — Paket & distribusi (3-5 hari)
- `electron-builder` → `BOSP-Setup-1.0.0.exe` (NSIS, x64) + opsi portable `.zip`.
- Ikon, versi, nama penerbit, lisensi.
- Code signing (kalau diputuskan) untuk menghindari SmartScreen.
- Distribusi luring: USB / Google Drive; sertakan README pemasangan 1 halaman.
- Keluaran: installer teruji, bisa dipasang tanpa internet.

### Tahap 8 — Pemeliharaan versi (berkelanjutan)
- Nomor versi + migrasi DB otomatis saat naik versi (`user_version` SQLite).
- Tanpa auto-update (luring): kirim installer baru, data tidak tersentuh.
- Jalur rollback: backup sebelum migrasi.

## 5. Perkiraan waktu

| Lingkup | Perkiraan |
|---|---|
| Penuh (semua peran, migrasi data lama, installer rapi) | **5-6 minggu** untuk 1 orang |
| Sekolah saja, tanpa migrasi data lama, tanpa signing | **3-4 minggu** |
| Versi "cepat": server lokal + SQLite, tanpa Electron (bukan EXE installer) | **1,5-2 minggu** |

## 6. Risiko utama & penanganan

| Risiko | Dampak | Penanganan |
|---|---|---|
| Perbedaan perilaku SQL Postgres → SQLite (tipe, `ON CONFLICT`, fungsi tanggal) | Angka rekap bisa berbeda diam-diam | Uji golden membandingkan angka, bukan sekadar "jalan" |
| Data hilang di PC pengguna (tidak ada server) | Fatal | Backup otomatis + tombol "Backup sekarang" + peringatan saat tutup |
| Kehilangan rekap kecamatan | Alur kerja berubah | Berkas setoran `.bosp` (ekspor/impor) sejak Tahap 1 |
| Anti-virus memblokir installer | Sekolah gagal memasang | Code signing atau panduan pengecualian |
| PDF hasil pindai tidak terbaca | Keluhan "tidak bisa unggah" | Sudah begitu sejak versi daring (tidak ada OCR); tulis jelas di panduan |
| Ukuran installer besar | Distribusi lambat | Terima (±150 MB) atau pertimbangkan Tauri |

## 7. Yang TIDAK perlu diubah

- Parser PDF (`pdfjs-dist`) dan seluruh logika BKU/BHP/RKAS.
- `lib/xlsx-ops.js`, `lib/pajak-export.js`, template Excel.
- Tampilan (index.html, app.js, style.css) — hanya penyesuaian kecil untuk pesan "luring".
- Uji kontrak & golden yang sudah ada.

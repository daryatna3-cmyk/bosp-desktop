# Cabang kerja: BOSP versi DESKTOP / LURING

Folder ini adalah **duplikat terpisah** dari aplikasi yang sudah hidup di
`https://kertas-kerja.my.id`. Tujuannya membuat versi desktop (EXE) yang bisa dipasang
dan dipakai **tanpa internet**.

Asal duplikat: commit `7137ef3`, dibuat 2026-11-24. Repo asli **tidak disentuh**.

## Aturan wajib (supaya aplikasi produksi tidak terganggu)

1. **JANGAN pernah menaruh kunci produksi di folder ini.** Tidak ada `.env` di sini —
   dan memang harus tetap begitu. Yang terlarang: `MIDTRANS_SERVER_KEY` produksi,
   `SUPABASE_SERVICE_ROLE_KEY` produksi, `DATABASE_URL` produksi, `GOOGLE_CLIENT_SECRET`
   produksi.
2. **Jangan arahkan ke Supabase produksi.** Sumber data versi desktop adalah berkas
   SQLite lokal `data/bosp.db`.
3. **Jangan menjalankan skrip migrasi/seed** (`supabase/*.sql`, `scripts/seed-*`) ke project
   Supabase mana pun.
4. **Port lokal: pakai 3100 atau lebih**, jangan 3000 (port itu dipakai server lokal repo asli).
5. **Jangan `git push` ke mana pun.** Repo ini tanpa remote — biarkan begitu.

## Peta pekerjaan

Rencana lengkap ada di [`docs/RENCANA-APLIKASI-DESKTOP.md`](docs/RENCANA-APLIKASI-DESKTOP.md).

| Tahap | Inti | Status |
|---|---|---|
| 0 | Inventaris + ruang lingkup | ✅ selesai — inventaris kode, 24 SQL, kontrak adapter, dan batas keamanan dicatat |
| 1 | `lib/db-local.js` (SQLite) menggantikan Supabase | ✅ selesai — schema, adapter, kontrak export, uji read/write, dan smoke test browser lulus |
| 2 | Login lokal, buang Google/Midtrans/kuota | ✅ selesai — login SQLite, verifikasi + registrasi sekolah lokal, admin lokal, fitur daring ditutup |
| 3 | Jalur data `%APPDATA%\BOSP\` + backup otomatis | ✅ selesai — data, template kerja, dan cadangan pindah ke APPDATA; cadangan harian 7 versi |
| 4 | Cangkang Electron | ✅ selesai — jendela aplikasi sendiri, port otomatis, menu Data/Cetak, unduhan ke Downloads |
| 5 | Migrasi data lama (opsional) | ✅ selesai — 20.091 baris data produksi masuk ke SQLite lokal |
| 6 | Uji kontrak + golden + uji manual | 🟡 otomatis lulus (golden 46 · kontrak 6 · mesin 52 sel); sisa: uji 3 mesin, Template Lengkap, disk penuh |
| 7 | Installer NSIS | ✅ `dist\BOSP-Setup-1.0.1.exe` (223 MB) — ikon ikut, 18 pemeriksaan lulus |

## Status Tahap 1 (checkpoint 2026-11-24)

- `supabase/schema.sqlite.sql` adalah schema lokal; file ini **tidak boleh** dijalankan ke Supabase.
- `lib/db-local.js` memakai `node:sqlite` bawaan Node 22 dan tidak melakukan request jaringan.
- `server.js` dan `lib/pro-orders.js` memakai adapter lokal.
- Database default `data/bosp.db`; override pengujian memakai `BOSP_LOCAL_DB`.
- Smoke test browser: `http://localhost:3100/` terbuka, `GET /healthz` HTTP 200, error console 0.

## Status Tahap 2 (checkpoint 2026-11-24)

### Yang sudah jadi

- **Login lokal** membaca tabel `users` di SQLite (hash `scrypt`, sama dengan versi daring).
  Akun nonaktif ditolak; password salah ditolak; role `SUPER_ADMIN` / `ADMIN_KABUPATEN` /
  `ADMIN_KECAMATAN` / `SEKOLAH` dihormati.
- **Sesi desktop** memakai cookie + `data/sessions.json`. Login ulang di komputer yang sama
  mengambil alih sesi lama (tidak lagi memunculkan "akun aktif di perangkat lain"), karena
  desktop dipakai satu orang di satu mesin.
- **Verifikasi Daftar Sekolah** memakai master lokal (tabel `schools`):
  NPSN wajib ada; nama sekolah harus cocok; NPSN tidak terdaftar → 404; nama tidak cocok → 409.
- **Registrasi akun sekolah** berjalan offline: akun dibuat di tabel `users`, nama/NIP kepala
  sekolah & bendahara **boleh diedit saat pendaftaran** dan langsung memperbarui master
  `schools` dalam **satu transaksi**. Field yang dikosongkan **tidak** menghapus data master.
  Setelah simpan, sesi login langsung dibuat seperti versi daring.
- **Menu Pengaturan Akun tidak diubah.** Fungsinya tetap seperti versi live (hanya untuk akun
  yang sudah jadi), dan pembaruan profil dari menu itu kini menulis ke master lokal.
- **Google OAuth nonaktif**: tanpa kredensial, tombol login Google disembunyikan dari layar login.
- **Reset email daring nonaktif**: `/api/auth/verify-school?mode=email-reset` dan
  `/api/auth/email-reset-request` menjawab `503 OFFLINE_FEATURE_DISABLED` dengan pesan jelas.
- **Midtrans / PRO nonaktif**: `/healthz` melaporkan `proPayment: false`; rute pembayaran
  menolak dengan `PRO_PAYMENT_NOT_CONFIGURED`. Tidak ada request keluar.
- **Kuota unduhan daring tidak dipaksakan**: `BOSP_ENFORCE_LIFETIME_QUOTA` default `false`,
  adapter lokal selalu mengembalikan `allowed: true`.
- **Jalur darurat reset akun lokal** (tanpa internet) — lihat bagian di bawah.

### Bukti uji

```text
node scripts/test-desktop-auth.js
→ LULUS: 58 pemeriksaan
```

Cakupan: verifikasi NPSN (valid / tidak terdaftar / nama tidak cocok), registrasi
(termasuk editan kepala sekolah + bendahara), password tersimpan sebagai hash,
master tidak terhapus saat field kosong, login benar/salah, akun nonaktif,
registrasi ganda ditolak, scope sekolah (`SCHOOL_SCOPE_FORBIDDEN`), akun sekolah
ditolak di rute admin, reset email daring 503, kuota tidak memblokir, admin lokal
bisa login dan membuka rute admin.

Uji memakai basis data sementara dan port `3199`; `data/bosp.db`, `localhost:3100`,
dan `localhost:3000` tidak disentuh.

## Status Tahap 3 (checkpoint 2026-11-24)

### Di mana data sekarang

Semua tulisan runtime pindah keluar folder aplikasi (supaya nanti aman dipasang di
`Program Files` yang read-only):

| Isi | Lokasi |
|---|---|
| Basis data, sesi, kwitansi, SPPD, pegawai | `%APPDATA%\BOSP\data\` |
| `current.xlsx` kerja + versi template unggahan admin | `%APPDATA%\BOSP\template\` |
| Cadangan harian | `%APPDATA%\BOSP\backup\` |
| Template master & aset (read-only) | folder aplikasi (`template/`, `public/`, `sample/`) |

`lib/app-paths.js` adalah satu-satunya tempat yang menentukan jalur itu. Pada start
pertama, data lama di `<folder aplikasi>\data\` **dipindahkan otomatis** (salin) ke
`%APPDATA%\BOSP\data\`; berkas sesi sengaja tidak dibawa supaya semua pengguna login ulang.

Setelah migrasi, folder `<folder aplikasi>\data\` hanya berfungsi sebagai **benih** dan
tidak dipakai lagi saat aplikasi berjalan. Jangan mengedit basis data di sana — yang aktif
adalah `%APPDATA%\BOSP\data\bosp.db`.

Override untuk pengujian: `BOSP_APPDATA`, `BOSP_DATA_DIR`, `BOSP_TEMPLATE_DIR`,
`BOSP_BACKUP_DIR`, `BOSP_RESOURCES`, `BOSP_APP_ROOT`.

### Cadangan otomatis

- Dibuat **sekali sehari**, tepat saat aplikasi start; dicek ulang tiap 6 jam.
- Isi: `%APPDATA%\BOSP\backup\<YYYY-MM-DD-THhmmss>\` dengan `bosp.db` (salinan konsisten
  lewat `VACUUM INTO`), `manifest.json` (jumlah baris per tabel), dan folder `data/`.
- Hanya **7 cadangan terbaru** yang disimpan; yang lebih lama dihapus otomatis.
- Berkas sesi (`sessions.json`, `revoked-sessions.json`) **tidak** dicadangkan.
- Cadangan manual tanpa menunggu jadwal: klik `backup.bat`, atau

```text
node scripts/backup-now.js
node scripts/backup-now.js --keep 14
```

### Memulihkan cadangan

Aplikasi harus mati dulu (Ctrl+C). Keadaan sekarang otomatis diselamatkan dulu.

```text
node scripts/restore-backup.js                       (lihat daftar cadangan)
node scripts/restore-backup.js --from 2026-11-24T101500
```

Restore mengembalikan `bosp.db` + berkas `data/` dari cadangan. Berkas yang dibuat
setelah tanggal cadangan **tidak dihapus** — hanya ditimpa bila namanya sama.

### Bukti uji Tahap 3

```text
node scripts/test-desktop-paths.js
→ LULUS: 36 pemeriksaan
```

Cakupan: jalur data/template/backup berada di bawah APPDATA, `bosp.db` project tidak
tersentuh, migrasi data lama (dan sesi tidak ikut), backup konsisten dengan isi DB aktif,
tidak dobel per hari, rotasi 7 cadangan, dan restore mengembalikan isi DB yang sama.

## Status Tahap 4 (checkpoint 2026-11-24)

Aplikasi sekarang bisa dibuka sebagai **jendela sendiri**, bukan tab browser.

| Cara buka | Perintah | Port |
|---|---|---|
| Aplikasi desktop (jendela sendiri) | klik `desktop.bat` atau `npm run desktop` | otomatis 3100, 3101, … (port kosong pertama) |
| Mode browser (untuk pengembangan) | klik `start.bat` | 3100 |

### Cara kerja cangkang

- `main.js` mencari port kosong mulai **3100**; kalau `start.bat` sedang memakai 3100,
  aplikasi desktop otomatis pindah ke 3101 tanpa bentrok.
- Server Express dijalankan sebagai **proses anak** (Electron dipakai sebagai Node).
  Pekerjaan berat Excel/PDF tidak membekukan jendela, dan server mati total saat
  aplikasi ditutup.
- Port dianggap milik sendiri hanya kalau `/healthz` menjawab `instanceId` yang cocok —
  ini mencegah aplikasi menempel ke server lain di port yang sama.
- Server hanya mendengar di **127.0.0.1** (tidak terbuka ke jaringan lokal). Kalau suatu
  saat perlu diakses dari perangkat lain, jalankan dengan `BOSP_HOST=0.0.0.0` — hanya
  untuk keperluan uji di jaringan tepercaya.
- Satu instance saja (`requestSingleInstanceLock`); membuka `desktop.bat` lagi hanya
  memfokuskan jendela yang sudah ada.

### Keamanan jendela

`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, tanpa preload.
Jendela hanya boleh membuka `http://127.0.0.1:<port>`; tautan luar dibuka di browser
default, `window.open` ditolak.

### Menu

| Menu | Isi |
|---|---|
| Aplikasi | Tentang (versi, port, folder data), Keluar |
| Data | Buka Folder Data, Buka Folder Cadangan, Backup Sekarang |
| Tampilan | Muat Ulang, Zoom, Layar Penuh, Alat Pengembang (hanya saat pengembangan) |
| Cetak | Cetak Halaman (Ctrl+P) |

### Unduhan

Berkas Excel/PDF dari aplikasi langsung disimpan ke folder **Downloads** pengguna tanpa
dialog. Kalau nama berkas sudah ada, otomatis menjadi `(1)`, `(2)`, dan seterusnya.

### Log

`%APPDATA%\BOSP\logs\desktop.log` mencatat start aplikasi, port yang dipakai, keluaran
server, dan hasil unduhan. Kalau aplikasi gagal dibuka, periksa berkas ini.

### Bukti uji Tahap 4

```text
node scripts/test-desktop-shell.js   → LULUS: 35 pemeriksaan
electron . --smoke                   → SMOKE_OK judul="Kertas Kerja BOSP" url=http://127.0.0.1:3101/
```

Uji menutup: pemilihan port (3100 sibuk → 3101), resolusi folder resources
(pengembangan vs terpaket), env proses server, nama berkas unduhan yang tidak menimpa,
serta kontrak keamanan `main.js` (contextIsolation, nodeIntegration mati, sandbox aktif,
satu instance, navigasi keluar diblokir, unduhan ke Downloads, isi menu).

Catatan untuk Tahap 7: karena server dijalankan sebagai proses anak, paket Electron
**tidak boleh memakai `asar: true`** untuk `server.js`/`lib/` (proses Node tidak bisa
membaca isi asar). Template dan aset tetap lewat `extraResources`.

## Hasil migrasi (2026-11-24)

Berkas `bosp-export-2026-11-24.bosp` (1,73 MB, 20.091 baris) sudah masuk ke
`%APPDATA%\BOSP\data\bosp.db`:

| Tabel | Baris |
|---|---|
| kabupaten | 1 |
| kecamatan | 30 |
| schools | 1.058 |
| users | 68 (67 produksi + 1 admin lokal) |
| bosp_periods | 2 |
| transaction_datasets | 70 |
| bku | 13.279 |
| bhp | 5.574 |
| arkas_datasets | 8 |
| admin_period_settings | 2 |

**Pelajaran penting: id lokal ≠ id produksi.** Impor master awal membuat id
`school-<hash>`, sedangkan Supabase memakai UUID. Kalau digabung biasa, 1.058 sekolah
akan dobel (npsn sama, id beda). Karena itu ada mode `--replace`: seluruh tabel migrasi
dihapus lalu diisi ulang dengan id produksi, dalam satu transaksi.

Yang dijaga mode `--replace`:
- cadangan otomatis dibuat lebih dulu (`backup\sebelum-impor-<waktu>\`);
- akun `SUPER_ADMIN` lokal tanpa sekolah (akun darurat desktop) dipertahankan lengkap
  dengan hash kata sandinya, dan dilepas dari sekolah yang sudah dihapus;
- sesi login dikosongkan (id pengguna berubah) → semua pengguna login ulang.

Pemeriksaan setelah impor: 0 relasi yatim pada 9 kaitan (schools→kecamatan,
users→schools, datasets→schools/periods, bku/bhp→datasets, arkas→schools,
admin_period_settings→periods), npsn & username tetap unik, dan dataset terbesar
(SD NEGERI MITRABAKTI) berisi **1.004 baris** — tepat kasus yang dulu terpotong di 1.000.

### Ganti password & tautan Google

- **Ganti password berlaku untuk semua peran.** Dulu rutenya memakai pemeriksaan admin
  sehingga akun sekolah selalu ditolak "Akses admin diperlukan." — sekarang siapa pun yang
  sedang login bisa mengganti sandinya sendiri (sandi lama tetap diminta).
- **Bagian "Hubungkan Akun Google" dihapus** dari Pengaturan Akun. Di desktop tidak ada OAuth,
  jadi tombolnya hanya membuka halaman kosong. Akun yang sudah tertaut tetap bisa masuk
  memakai alamat Gmail-nya (lihat bagian login di atas).

### Paket PRO: aktivasi dengan kode per sekolah

Pembayaran Midtrans tidak mungkin di desktop (tanpa internet). Penggantinya **kode aktivasi**
yang dibuat pemilik aplikasi untuk satu sekolah. Kode ditandatangani dengan kunci privat
Ed25519 yang hanya ada di komputer pemilik; aplikasi hanya membawa kunci publik, sehingga
kode tidak bisa dipalsukan walau berkas aplikasi dibongkar.

Alur pemilik (sekali setup, lalu per sekolah):

```powershell
# 1. Buat pasangan kunci (sekali saja). Kunci privat disimpan di
#    %APPDATA%\BOSP\kunci-pro\privat.pem — CADANGKAN berkas itu.
npm run kunci-pro

# 2. Buat kode untuk satu sekolah
npm run kode-pro -- --npsn 20233250 --sampai 2027-12-31
npm run kode-pro -- --npsn 20233250 --bulan 12
```

Alur sekolah: login → menu **Paket PRO** → tempel kode di kotak **Aktivasi** → **Aktifkan PRO**.
Tanpa internet. Setelah aktif, tab **PERSEDIAAN** terbuka sampai tanggal pada kode, dan
riwayatnya tercatat di `pro_orders` (metode `KODE`) serta `audit_log`.

Yang ditolak dan pesannya: kode asal-asalan, kode untuk sekolah lain
(`KODE_SEKOLAH_LAIN`), kode kedaluwarsa (`KODE_KEDALUWARSA`), dan kode yang isinya diubah
(`KODE_TIDAK_SAH`).

Catatan keamanan yang jujur: siapa pun yang memegang `privat.pem` bisa membuat kode untuk
sekolah mana pun. Simpan berkas itu di komputer pemilik, jangan ikut dibagikan bersama
installer. Kalau kunci dibuat ulang (`--paksa`), kunci publik di `lib/pro-license.js` harus
diganti juga — kode lama akan ditolak.

### Profil Sekolah

Menu dan popup **Profil Sekolah sudah ada bawaan di aplikasi** (dipasang dari JavaScript oleh
`pasangMenuProfilSekolah()` + `openSchoolProfile()`), lengkap dengan kartu Identitas Sekolah,
Kepala Sekolah, Bendahara Sekolah, dan tombol Simpan. Tidak perlu dibuat ulang.

Yang pernah rusak: pemanggilan `pasangMenuProfilSekolah()` terkurung di dalam blok bagian
Google di Pengaturan Akun. Saat bagian Google dihapus (karena OAuth tidak ada di desktop),
menu Profil Sekolah ikut hilang. Sekarang pemanggilannya dipindah keluar blok itu.

Catatan alamat: master lokal hanya menyimpan `alamat` (contoh "Kp. Sidamukti") tanpa kolom
desa/kode pos, jadi tampilannya lebih pendek daripada versi web.

### Avatar akun

Avatar dibiarkan seperti bawaan aplikasi (`Penggantian Icon/3.png`, ikon orang).
Percobaan menggantinya dengan ikon jenjang sempat dilakukan lalu dibatalkan atas
permintaan pemilik. Jangan diubah lagi tanpa diminta.

## Kalau `desktop.bat` gagal di laptop lain

Gejala yang paling sering: `start.bat` (mode browser) jalan normal, tapi `desktop.bat`
berhenti dengan galat saat memasang/menjalankan Electron. Penyebabnya hampir selalu
lingkungan, bukan aplikasinya — karena `start.bat` hanya butuh Node, sedangkan
`desktop.bat` butuh **Node 22.5+ dan paket Electron (±250 MB)**.

Sejak versi ini `desktop.bat` memeriksa sendiri dan memberi pesan jelas:

| Pesan | Arti | Tindakan |
|---|---|---|
| `Node.js tidak ditemukan di PATH` | Node belum terpasang / tidak masuk PATH | install Node LTS dari nodejs.org |
| `Versi Node.js v18.x, terlalu lama` | butuh 22.5+ untuk `node:sqlite` | install Node LTS terbaru |
| `"npm install" gagal` | internet/proxy/antivirus memblokir unduhan | lihat jalan pintas di bawah |
| `Electron tetap tidak ditemukan` | unduhan Electron terputus | jalankan `npm install electron --save-dev` |
| `Aplikasi berhenti dengan kode …` | Electron crash saat start | kirim 15 baris terakhir `%APPDATA%\BOSP\logs\desktop.log` |

Syarat sistem: **Windows 10 versi 1809 atau lebih baru** (atau Windows 11). Electron 38
tidak bisa jalan di Windows 7/8.

### Jalan pintas tanpa internet di laptop tujuan

1. Di laptop yang sudah berhasil: pastikan `desktop.bat` bisa membuka jendela.
2. Salin **seluruh folder aplikasi** (termasuk `node_modules`) ke laptop tujuan —
   flashdisk/HDD eksternal. Ukurannya ±400 MB.
3. Di laptop tujuan: klik `desktop.bat`. Tidak perlu `npm install` lagi.
4. Kalau tetap gagal, berarti Node di laptop itu terlalu lama — pasang Node LTS, lalu ulangi.

Yang tidak boleh dilakukan: menyalin hanya `node_modules\electron` tanpa sisa folder
`node_modules` (pustaka lain ikut dibutuhkan), atau menaruh aplikasi di
`C:\Program Files` (tidak bisa ditulis; data sudah pindah ke `%APPDATA%`, tapi installer
pemasangan tetap butuh folder yang bisa ditulis).

### Kasus nyata: `Electron failed to install correctly`

Pesan ini muncul kalau folder `node_modules\electron` ada tetapi `dist\electron.exe`
tidak ada — unduhan Electron gagal/diskip saat `npm install` (proxy, antivirus, atau
`--ignore-scripts`).

Perbaikan:

```powershell
perbaiki-electron.bat            # hapus + pasang ulang Electron (~110 MB)
```

Tanpa internet: dari laptop yang sudah berhasil, salin folder
`node_modules\electron\dist` ke folder yang sama di laptop tujuan.

`desktop.bat` sekarang mendeteksi kasus ini sendiri dan mencoba memperbaikinya
lewat `node node_modules\electron\install.js` sebelum menyerah.

### Tombol jendela hilang setelah dipasang (1.0.2)

Jendela tanpa bingkai, jadi tombol minimize/maksimize/tutup dipasang oleh halaman lewat
`preload.js`. Berkas itu belum masuk daftar `files` electron-builder, sehingga jembatan
`window.bospDesktop` tidak ada: jendela tanpa bingkai tanpa tombol sama sekali.
1.0.3 menyertakan `preload.js`; `npm run uji:paket` sekarang memeriksanya.

### Ikon hilang setelah dipasang (1.0.0)

Penyebab: seluruh ikon dilayani dari `sample/ref` lewat `/ref-assets`, dan folder itu
tidak ikut masuk daftar `files` electron-builder. Di 1.0.1 folder `sample/ref`
sudah disertakan (menambah ±62 MB) dan diperiksa oleh `npm run uji:paket`.

## Status Tahap 7 — installer (2026-11-25)

- Build: `npm run dist` → `dist\BOSP-Setup-1.0.0.exe` (162 MB), `asar: false`.
- Pemeriksaan paket: `npm run uji:paket` → **17 PASS** (isi paket lengkap + aplikasi hasil paket
  membuka jendela, server siap, lalu menutup sendiri).
- Berkas unggahan pembaruan disiapkan di `rilis\` (installer + `latest.json`).
- Installer belum ditandatangani; Windows bisa menampilkan "Windows protected your PC" →
  **More info → Run anyway**. Untuk menghilangkannya perlu sertifikat code signing (berbayar).

## Rilis pembaruan lewat GitHub Releases

Hosting CloudHost belum punya layanan (domain saja), dan server aplikasi akan dihentikan.
Karena itu berkas pembaruan dititipkan di GitHub Releases — gratis, tanpa langganan.

Alur sekali setup:

1. Buat repo **public** baru, mis. `bosp-desktop` (kosong, tanpa README).
2. Tiap rilis: buat **Release** dengan tag `v1.0.x`, unggah DUA berkas:
   `BOSP-Setup-1.0.x.exe` dan `latest.json`.
3. Alamat manifest selalu bentuknya:
   `https://github.com/<user>/<repo>/releases/latest/download/latest.json`
4. Di komputer sekolah, `%APPDATA%\BOSP\update.json`:
   `{ "url": "<alamat manifest di atas>" }`
5. Cek pembaruan dengan **Ctrl+Shift+U** (menu bar sudah dihapus).

Membuat manifest untuk GitHub:

```powershell
node scripts\siapkan-rilis.js --exe "dist\BOSP-Setup-1.0.4.exe" --versi 1.0.4 --repo USER/bosp-desktop --catatan "Perbaikan ..."
```

Hasil di `rilis\`: installer + `latest.json` dengan `url` GitHub dan `sha256`.
Unggah keduanya ke release yang sama.

Syarat: repo **public** (unduhan aset tanpa login), dan jangan pernah mengunggah folder
proyek mentah — cukup `.exe` dan `latest.json`. Batas aset GitHub 2 GB per berkas.

## Memindahkan aplikasi ke laptop lain

Cara paling ribet-free: salin SELURUH folder aplikasi (termasuk `node_modules`).

| Yang disalin | Ukuran | Perlu? |
|---|---|---|
| folder aplikasi tanpa `.git` | ±1,1 GB | ya |
| `node_modules` (di dalamnya `electron\dist` 327 MB) | 457 MB | **wajib** — ini yang bikin laptop lain gagal |
| `.git` | 737 MB | tidak |
| `verifikasi-ui` (tangkapan layar uji) | 8 MB | tidak |
| `data\bosp.db` di folder aplikasi | 0,7 MB | ya — benih: 1.058 sekolah + akun `admin`, tanpa data transaksi |

Langkah:

1. Tutup aplikasi (jendela + jendela konsol) supaya tidak ada berkas terkunci.
2. Salin folder ke laptop tujuan di path pendek, mis. `D:\bosp-desktop`.
   Jangan ke `C:\Program Files`.
3. Laptop tujuan tetap butuh **Node.js 22.5+** (dicek otomatis oleh `desktop.bat`).
4. Klik `desktop.bat`. Tidak perlu `npm install`.

Data pemakaian TIDAK ikut karena tinggal di `%APPDATA%\BOSP`. Kalau ingin data sama
persis, salin juga `%APPDATA%\BOSP\data\` (basis data 13 MB + berkas kwitansi/SPPD)
ke laptop tujuan. Jangan sertakan `%APPDATA%\BOSP\kunci-pro` ke komputer sekolah —
kunci privat itu bisa membuat kode aktivasi PRO untuk sekolah mana pun.

### Simpan password (isi otomatis)

Karena desktop tidak punya menu "lupa password", halaman login bisa menyimpan sandi:
centang **Simpan password** saat login, maka login berikutnya tinggal klik **Masuk**.

| Aspek | Isi |
|---|---|
| Tempat simpan | `%APPDATA%\BOSP\data\bosp.db`, tabel `kredensial_lokal` |
| Bentuk | AES-256-GCM (`v1:iv:tag:ciphertext`), **bukan** teks asli |
| Kunci | `%APPDATA%\BOSP\data\kunci-kredensial.bin` (32 byte, izin 0600) |
| Berbagi komputer | **tidak disarankan** — siapa pun yang bisa membuka folder data bisa membukanya |
| Hapus | buka centang lalu login; atau hapus baris `kredensial_lokal` |

Endpoint `GET /api/auth/kredensial` menolak permintaan yang datang dari situs lain
(header `Origin` bukan localhost), dan server hanya mendengar di 127.0.0.1.

### Satu instalasi, satu akun

Akun pertama yang berhasil login mengikat perangkat. Login akun lain ditolak
`403 PERANGKAT_TERIKAT`, dan pendaftaran akun baru ditutup (`REGISTRASI_DITUTUP`).
Ikatan disimpan di tabel `ikatan_perangkat` (ikut tercadang).

Halaman login menampilkan "Aplikasi ini terikat ke akun …" dan menyembunyikan tombol
**Daftar di Sini**.

Melepas ikatan (dipindah tangan / salah login):

```powershell
node scripts/lepas-ikatan-akun.js            # lihat ikatan
node scripts/lepas-ikatan-akun.js --lepas    # lepas (cadangan otomatis dibuat)
```

### Pembaruan dari dalam aplikasi

Menu **Aplikasi → Cek Pembaruan…** membaca manifest JSON, mengunduh installer,
memeriksa sha256, lalu menawarkan **Instal sekarang** (aplikasi ditutup, installer
berjalan dengan `/S`).

Alamat manifest diatur di `%APPDATA%\BOSP\update.json`:

```json
{ "url": "https://kertas-kerja.my.id/update/bosp/latest.json" }
```

Bentuk manifest yang disajikan di server:

```json
{
  "version": "1.1.0",
  "url": "https://kertas-kerja.my.id/update/bosp/BOSP-Setup-1.1.0.exe",
  "sha256": "<hash sha256 berkas exe>",
  "notes": "Perbaikan tampilan dan bug kecil."
}
```

Tanpa `sha256` unduhan ditolak. Berkas rusak dihapus otomatis.

### Tampilan ikatan di halaman login

Kalau ada yang mencoba masuk dengan akun lain, halaman login menampilkan notifikasi galat
berisi akun terikat, nama sekolah, dan NPSN. Tidak ada tombol atau popup tambahan —
semua keterangan sudah ada di notifikasi itu.

### Di mana folder berkas pembaruan diletakkan

`panduan.html` yang sudah ada di domain itu dilayani dari folder `public/` aplikasi
(Express static). Cara yang sama berlaku untuk berkas pembaruan:

```text
public/update/bosp/latest.json
public/update/bosp/BOSP-Setup-1.1.0.exe
```

URL: `https://kertas-kerja.my.id/update/bosp/latest.json`

Kalau nanti langganan server dihentikan, pindahkan DUA berkas yang sama ke hosting
(cPanel `public_html/update/bosp`, atau subdomain `update.kertas-kerja.my.id`),
lalu ubah `url` di manifest sesuai alamat barunya.

### Menyimpan berkas pembaruan di Google Drive

Boleh, dengan dua catatan:

| Bagian | Di Drive? | Keterangan |
|---|---|---|
| `latest.json` (manifest) | bisa | pakai tautan unduhan langsung |
| installer < 100 MB | bisa | `updater.js` otomatis mengubah tautan Drive menjadi `uc?export=download&confirm=t&id=…` |
| installer > 100 MB | **tidak disarankan** | Drive menampilkan halaman peringatan pemindaian virus, bukan berkasnya |

Untuk installer besar, taruh di hosting statis yang tetap dipertahankan (mis. `kertas-kerja.my.id`)
atau GitHub Releases. Server aplikasi daring tidak diperlukan untuk pembaruan.
Drive tetap berguna sebagai arsip/cadangan berkas.

## Status Tahap 6 — uji kontrak, golden, dan uji manual

### Yang otomatis dan lulus

| Uji | Cakupan | Hasil |
|---|---|---|
| `node scripts/test-golden.js` | mesin hitung: 52 sel + 12 field info dibandingkan dengan baseline 2026 | PASS |
| `node scripts/test-desktop-golden.js` | 3 contoh PDF + jalur HTTP penuh + kasus pinggir | LULUS 46 |
| `test-export-staged-contract.js` | unduhan sebelum Sinkron | LULUS 6 |
| `test-download-metadata.js` / `test-document-metadata.js` / `test-sync-period-gate.js` / `test-transaction-adapter.js` | metadata unduhan, metadata dokumen, gerbang periode, adapter transaksi | PASS |
| `test-desktop-*.js` (auth, paths, shell, migrasi, ekspor, diagnosa, periode) | Tahap 2–5 | LULUS (lihat tiap berkas) |

Isi `test-desktop-golden.js`:

1. **Golden parser** — tiga contoh PDF dikunci angkanya: `sample-bku-bhp.pdf` (5 BKU, 4 BHP), `BKU KORANJI.pdf` (544 baris), `BHP KKORANJI.pdf` (211 baris), termasuk total penerimaan/pengeluaran/BHP dan cuplikan baris pertama.
2. **Jalur utama lewat HTTP** — login sekolah → unggah PDF → jumlah baris benar → ekspor Excel (berkas xlsx sah, sheet BKU berisi) → ekspor PDF (`%PDF`) → Sinkron → isi basis data sama dengan hasil parsing → dibaca ulang dari disk (meniru aplikasi ditutup–dibuka).
3. **Kasus pinggir** — berkas bukan PDF (400), PDF rusak (400 `PDF_INVALID`, server tetap hidup), PDF milik sekolah lain (403 `PDF_SCHOOL_MISMATCH`), PDF tanpa lapisan teks / hasil pindai (422 `PDF_TIDAK_TERBACA`), dan nama sekolah berkarakter aneh (`SD "UJI" & <CO> Negeri 2`) tersimpan utuh.

Fixture golden ada di `docs/tests/golden/desktop/*.json`. Menyegarkannya hanya kalau perubahan hasil parsing memang diinginkan:

```powershell
npm run golden:desktop:fixture
```

### Yang masih harus diuji manual

| Butir | Status |
|---|---|
| Unduh **Template Lengkap** lalu bandingkan dengan versi daring | belum |
| Uji di 3 mesin (Windows 10 & 11, RAM 4 GB, tanpa internet) | belum — butuh perangkat fisik |
| Kuota disk penuh saat menulis basis data/cadangan | belum — sulit disimulasikan tanpa merusak data |
| PDF pindai asli (bukan buatan) | perilaku sudah dinyatakan (422 + pesan OCR); belum dicoba dengan hasil scan nyata |
| Ganti password kedua akun tertaut | menunggu pengguna |

Catatan: sebelumnya PDF rusak menghasilkan `500 Error` mentah dari pustaka; sekarang `parsePdf` menerjemahkannya menjadi `400 PDF_INVALID` dengan kalimat yang bisa dibaca pengguna. PDF tanpa teks juga tidak lagi tampil sebagai tabel kosong.

## Login, akun tertaut Google, dan pratinjau PDF

### Review PDF tanpa pop-up

Tombol Review PDF dulu membuka tab baru (`window.open`). Di desktop itu selalu gagal:
browser memblokir pop-up, dan cangkang Electron memang menolak jendela baru.

Percobaan kedua memakai iframe ke `/api/review-pdf` — tetap kosong di jendela Electron,
karena Electron tidak membawa penampil PDF bawaan Chromium. Solusi akhirnya **pdf.js**:
PDF dirender ke `<canvas>` di dalam aplikasi, jadi tidak bergantung pada penampil bawaan
maupun izin pop-up. Berlaku sama di browser dan di aplikasi desktop, tetap tanpa internet.

Fitur pratinjau: daftar semua halaman (gulir), indikator `hal N / total`, tombol zoom −/+,
**Unduh**, **Tutup**, dan Esc. Halaman digambar bertahap saat digulir; tinggi tiap halaman
dihitung sejak awal sehingga tidak ada lompatan tata letak.

Berkas pdf.js disalin ke `public/vendor/pdfjs` (bukan diambil dari CDN). Setelah `npm install`
atau saat memperbarui pustaka, jalankan:

```powershell
npm run vendor:pdfjs
```

### Akun yang sudah ditautkan ke Google

Saat akun ditautkan, kolom `username` diganti menjadi alamat Gmail. Karena OAuth dimatikan di
desktop, alamat Gmail itu yang dipakai sebagai nama masuk:

```text
username : nextsstudio2026@gmail.com      (akun tertaut, role SUPER_ADMIN)
password : kata sandi akun tersebut
```

Username sebelum penautan **memang sudah tidak ada** — efek penautan di versi daring, bukan
bug. Login sekarang menerima username **atau** `google_email` (tidak peka huruf besar/kecil),
jadi akun yang username-nya bukan email tetap bisa masuk memakai emailnya.

Kalau kata sandi akun itu tidak diketahui, reset lokal:

```powershell
node scripts/desktop-reset-password.js --user nextsstudio2026@gmail.com
```

### Agar tidak mengetik ulang saat login

- Nama akun terakhir disimpan di `localStorage` dan **diisi otomatis** di form login
  (kursor langsung pindah ke kolom sandi).
- Centang **Ingat saya** membuat sesi berlaku **30 hari**; tanpa centang tetap **7 hari**.
- Sesi hilang kalau: (a) `sessions.json` sengaja dikosongkan — mis. setelah impor data yang
  mengubah id pengguna, atau (b) berpindah alamat: cookie `localhost` dan `127.0.0.1` adalah
  dua tempat berbeda. Aplikasi desktop selalu memakai `127.0.0.1`.
- Kata sandi **tidak** disimpan di browser; yang diingat hanya nama akunnya.

## Periode di desktop: siapa yang menetapkan?

Di versi daring, hanya admin yang boleh mengubah periode aktif — masuk akal karena satu basis
data dipakai banyak sekolah dan admin yang menentukan periode pengumpulan. Di desktop,
**tiap sekolah memasang aplikasinya sendiri**, jadi tidak ada admin yang bisa menetapkan
periode lebih dulu. Kalau aturan daring dipakai apa adanya, sekolah tidak akan pernah bisa
menyimpan hasil unggahannya.

Karena itu perilaku desktop dibedakan lewat `BOSP_PERIOD_GATE`:

| Mode | Perilaku | Dipakai untuk |
|---|---|---|
| `auto` (bawaan desktop) | Periode diambil dari **isi berkas**. Saat Sinkron, aplikasi membuat/memakai periode itu lalu menjadikannya periode aktif untuk kecamatan sekolah tersebut, dan mencatatnya di `audit_log` (`PERIOD_AUTO_SET`). Data langsung tersimpan. | tiap sekolah memasang sendiri |
| `strict` | Seperti versi daring: unggahan ditolak (`409 PERIOD_MISMATCH`) kalau periode data bukan periode aktif admin. | satu komputer/server dipakai banyak sekolah, atau periode dikunci pusat |

Yang tetap berlaku di mode `auto`:

- **Satu berkas hanya boleh satu semester.** Kalau BKU dan BHP bercampur dua semester,
  sinkron ditolak `422 PERIOD_MIXED_IN_FILE` — bukan diam-diam dipecah.
- **Data per periode tidak saling menimpa.** Kunci unik `(school_id, periode_id, dataset_type)`
  membuat unggahan semester lain tersimpan terpisah.
- **Sinkron ulang periode yang sama mengganti** baris lama (bukan menambah dobel).
- **Perubahan periode tercatat** di `audit_log`, jadi tetap bisa ditelusuri.

Setelah Sinkron, notifikasi berbunyi *"Data tersimpan periode Semester II 2026"* — bukan
"dikirim ke server", karena di desktop datanya masuk ke `%APPDATA%\BOSP\data\bosp.db`.

Kalau nanti mau mengunci periode (mis. sekolah hanya boleh mengumpulkan 2026-S2), jalankan
aplikasi dengan `BOSP_PERIOD_GATE=strict` lalu atur periode lewat akun `ADMIN_KABUPATEN` /
`ADMIN_KECAMATAN`.

## Status Tahap 5 — migrasi data lama (opsional)

Tujuannya: sekolah yang sudah punya data di versi daring tidak perlu mengetik ulang.
Alurnya dua langkah, dan **hanya langkah pertama yang butuh internet**.

### 1. Ekspor dari Supabase (di mesin yang punya akses)

**Cara termudah:** klik `ekspor.bat`, lalu ikuti dua pertanyaan di layar
(Project URL + service role key; ketikan kunci tidak ditampilkan). Kunci hanya dipakai
di memori proses itu dan dihapus setelah selesai. Hasilnya:
`%USERPROFILE%\Desktop\bosp-export-<tanggal>.bosp`.

### Kalau muncul "401 Invalid API key"

Jalankan `cek.bat` (atau `ekspor.bat`, yang otomatis memeriksa dulu). Layar hanya
menampilkan **bentuk** kunci — jenis, panjang, sidik jari, klaim `role`/`ref` — bukan isinya:

```text
URL        : https://abcdefgh.supabase.co  (ref: abcdefgh)
Kunci      : jenis=JWT, panjang=219, sidik=3f9a1c2b7d40
Klaim JWT  : role=service_role, ref=abcdefgh
Uji akses  : 200
  - Kunci dan URL cocok — siap ekspor.
```

Penyebab 401 yang paling sering, berurutan:

| Gejala di layar | Artinya |
|---|---|
| `panjang=45`, `role=-` | kunci tersalin sebagian / terpotong |
| `role=anon` | yang disalin kunci `anon`, bukan `service_role` |
| `jenis=publishable (format baru)` | itu kunci `sb_publishable_...` (dibatasi RLS) |
| `ref` kunci ≠ `ref` URL | kunci dan URL dari project berbeda |
| `role=service_role` tapi 401 | kunci sudah di-rotate/dinonaktifkan — salin ulang |
| `Panjang kunci hanya ...` | JWT normal 200+ karakter, sisanya hilang saat menyalin |

**URL yang benar = Project URL**, bentuknya `https://<kode>.supabase.co`
(Settings → API → Project URL). Yang **bukan**:

| Ditolak | Contoh | Seharusnya |
|---|---|---|
| Connection string database | `postgresql://postgres:...@db.abc.supabase.co:5432/postgres` | `https://abc.supabase.co` |
| Host database | `https://db.abc.supabase.co` | `https://abc.supabase.co` |
| URL aplikasi | `https://kertas-kerja.my.id` | `https://abc.supabase.co` |

Kalau lebih suka baris perintah, kredensial diberikan lewat environment saat perintah
dijalankan — **jangan** ditulis ke `.env` di folder ini, dan jangan dikirim lewat chat:

```powershell
$env:SUPABASE_URL="https://xxxx.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="<service role key>"
node scripts/ekspor-supabase.js --out "D:\bosp-export.bosp"
```

- Skrip hanya **membaca** (GET). Tidak ada INSERT/UPDATE/DELETE.
- Tanpa kredensial, skrip berhenti tanpa menghubungi jaringan.
- Yang diekspor (10 tabel, urut sesuai kunci asing): `kabupaten`, `kecamatan`, `schools`,
  `users`, `bosp_periods`, `transaction_datasets`, `bku`, `bhp`, `arkas_datasets`,
  `admin_period_settings`.
- Hasilnya satu berkas `.bosp` (ZIP berisi `manifest.json` + `tables/*.ndjson`,
  lengkap dengan jumlah baris dan sha256 per tabel).

### 2. Impor di komputer desktop

Tutup aplikasi dulu (supaya tidak ada dua penulis ke basis data), lalu:

```text
node scripts/impor-bosp.js --from "D:\bosp-export.bosp" --dry-run
node scripts/impor-bosp.js --from "D:\bosp-export.bosp"
```

- `--dry-run` hanya menghitung, tidak menulis apa pun.
- Sebelum menulis, cadangan otomatis dibuat (`backup\sebelum-impor-<waktu>\`).
- Impor ditolak kalau tabel tujuan sudah berisi data — pakai `--force` kalau memang mau
  menimpa data desktop.
- Impor bersifat **idempoten**: baris dengan `id` sama diperbarui, bukan diduplikasi.
- Hash password ikut terbawa, jadi sekolah bisa login dengan password lamanya.
- `--tables schools,users` untuk impor sebagian.

### Yang belum bisa diuji tanpa berkas asli

Uji "3 sekolah contoh" (jumlah baris BKU/BHP, angka rekap, hasil unduh Excel identik
dengan versi daring) **butuh berkas `.bosp` dari data produksi**. Sudah diuji dengan data
sintetis: format berkas, deteksi berkas rusak, urutan kunci asing, dry-run, tolak impor
ganda, idempotensi, dan cadangan sebelum impor.

```text
node scripts/test-bosp-migration.js   → LULUS: 46 pemeriksaan
node scripts/test-ekspor-mock.js      → LULUS: 18 pemeriksaan
node scripts/test-supabase-diag.js    → LULUS: 22 pemeriksaan
```

`test-ekspor-mock.js` menjalankan seluruh jalur ekspor terhadap server REST tiruan:
validasi URL (connection string & host `db.` ditolak), paginasi 1.200 baris terbaca utuh
(termasuk baris ke-1001), isi berkas `.bosp` benar, dan tabel kosong tidak menggagalkan ekspor.

Berkas baru: `lib/bosp-file.js`, `lib/bosp-import.js`, `scripts/ekspor-supabase.js`,
`scripts/impor-bosp.js`, plus `ekspor.bat`, `cek.bat`, dan panduan interaktifnya
(`scripts/ekspor-panduan.ps1`, `scripts/cek-panduan.ps1`).

## Master sekolah (data awal)

Sumber: `template/current.xlsx`, sheet `DAFTAR SEKOLAH`.

```text
node scripts/import-desktop-master.js
```

Hasil impor terakhir:

```text
sourceRows: 1058
schoolCount: 1058
userCount: 35      (akun sekolah yang sudah punya username+password)
districtCount: 30
```

Pemetaan kolom yang benar (importer sempat bergeser satu kolom dan sudah diperbaiki
2026-11-24): `B` NPSN · `C` Nama Sekolah · `D` Status · `E` Alamat · `F` Kecamatan ·
`J` Nomor Rekening · `K` Nama Rekening · `L` Nama Kepala · `M` NIP Kepala ·
`N` Nama Bendahara · `O` NIP Bendahara · `P` Akun Sekolah · `Q` Password (hash) · `R` Role.

Catatan data: 117 sekolah pada master belum punya nama kepala sekolah. Ini kekurangan
data sumber, bukan bug aplikasi. Saat sekolah mendaftar, field itu bisa langsung diisi
dan akan tersimpan ke master lokal.

## Akun admin lokal

Desktop tidak mewarisi akun admin Supabase. Akun admin lokal dibuat dengan:

```text
node scripts/desktop-reset-password.js --user admin
node scripts/desktop-reset-password.js --user admin --password "PasswordBaru123"
node scripts/desktop-reset-password.js --user kadis --role ADMIN_KABUPATEN
```

Tanpa `--password`, password acak dicetak **sekali** di konsol. Perintah ini hanya
menulis ke SQLite lokal.

## Jalur darurat reset akun (tanpa terminal)

1. Buat berkas `%APPDATA%\BOSP\data\reset-password.txt`
   (sebelum Tahap 3 berkas ini ada di `<folder aplikasi>\data\`).
2. Isi satu akun per baris: `username|password|ROLE`
   (`ROLE` dipakai hanya bila akun belum ada; default `SUPER_ADMIN`).
3. Jalankan `start.bat`. Berkas dibaca **sekali** saat startup lalu diganti nama menjadi
   `reset-password.applied-<waktu>.txt`.
4. Hapus berkas `.applied-*.txt` setelah password dicatat.

Berkas ini tidak pernah disajikan lewat HTTP dan tidak dikirim ke jaringan. Folder `data/`
tidak masuk git.

## Matriks fitur: daring vs desktop

| Fitur | Daring (`kertas-kerja.my.id`) | Desktop (`localhost:3100`) |
|---|---|---|
| Login username/password | Supabase | SQLite lokal |
| Login Google | aktif bila kredensial ada | tidak tersedia (tombol disembunyikan) |
| Verifikasi + daftar sekolah | Excel/Supabase | master lokal + satu transaksi |
| Edit kepala sekolah/bendahara saat daftar | ya | ya, langsung ke master lokal |
| Pengaturan Akun (setelah punya akun) | ya | ya (fungsi tidak diubah) |
| Lupa akun / reset email | pengajuan + persetujuan admin | tidak tersedia → reset lokal |
| Paket PRO / Midtrans | ya | tidak tersedia |
| Kuota unduhan | ya (bila diaktifkan) | tidak berlaku |
| Sumber data BKU/BHP/RKAS | Supabase | SQLite lokal |

## Yang belum dikerjakan (tahap berikutnya)

- Tahap 5: migrasi data lama dari Supabase (opsional, butuh internet sekali).
- Tahap 6: uji golden seluruh fitur (unggah PDF → review → unduh Excel/PDF/Template).
- Tahap 7: installer NSIS.

## Perbaikan 2026-11-25 (setelah 1.0.4 terbit)

- **Cetak: halaman → PDF → penampil PDF Windows (dikembalikan, keputusan pemilik).**
  Electron tidak menyertakan modul pratinjau cetak Chromium, jadi dialog bawaannya
  selalu menulis *"Aplikasi ini tidak mendukung pratinjau cetak"*
  ([electron#4890](https://github.com/electron/electron/issues/4890)); tidak ada flag
  yang bisa menyalakannya.
  - Percobaan **panel pratinjau buatan sendiri + cetak langsung (silent)** dibatalkan
    pemilik: hasil cetaknya kacau. Bukti dari `kw.pdf` yang dikirim pemilik: satu
    halaman **Letter 612×792 pt**, isinya **gambar/raster tanpa font sama sekali** —
    artinya yang tercetak adalah DOM aplikasi pada ukuran kertas bawaan printer, bukan
    PDF kwitansi F4 210×330 mm. Mencetak DOM lewat `webContents.print()` memang tidak
    membawa `@page` dokumen, jadi jangan diulang.
  - Alur yang dipakai sekarang: `window.bospCetak()` (tombol **Cetak F4** di
    `kwitansi-ui.js`, tombol cetak `sppd-ui.js`, dan Ctrl+P) → IPC `cetak:pdf`
    merender halaman ke PDF → ditulis ke `%TEMP%\Kertas Kerja BOSP` →
    `shell.openPath()` membukanya di penampil PDF bawaan (Edge). Di Edge, Ctrl+P
    memakai pratinjau Chromium lengkap dan hasil cetak mengikuti ukuran PDF-nya.
  - `preferCSSPageSize` hanya aktif untuk kwitansi/SPPD (punya `@page` sendiri);
    dokumen lain tetap A4 supaya tabel BKU tidak melebar.
  - `preload.js` **wajib meneruskan opsi** ke `cetak:pdf`; tanpa itu
    `preferCSSPageSize` selalu `false` dan kwitansi ikut A4 (dijaga pemeriksaan
    "preload meneruskan opsi cetak" di `scripts/test-desktop-shell.js`).
  - PDF cetak lebih tua dari sehari dibersihkan otomatis saat mencetak lagi.
- **Unggah template untuk akun sekolah (desktop saja).** `server.js` memakai
  `requireTemplateAccess`: `BOSP_DESKTOP=1` + role `SEKOLAH`/`USER` boleh GET/POST
  `/api/admin/templates*`. Di web (`BOSP_DESKTOP` kosong) aturan lama tetap: admin saja.
  UI: menu PENGATURAN muncul untuk sekolah di desktop, tetapi hanya sub-tab TEMPLATE
  (`pasangPengaturanSekolah()`), kartu ringkasan dan tab admin disembunyikan.
  Uji: `node scripts/test-template-akses.js --mode desktop|web` (harus LULUS keduanya).
- **Tombol jendela dihapus, ukuran header kembali seperti semula.** Percobaan pertama
  (menaikkan topbar + side-logo ke 96px) dibatalkan: `.desktop-shell .topbar` dan
  `.side-logo` tidak lagi ditimpa, jadi tinggi 68px bawaan dipakai lagi dan ikon kanan
  atas tidak menumpuk karena tidak ada tombol jendela di sana.
  `.shell-window-controls` dihapus dari `public/app.js` dan `public/style.css`.
  Kendali jendela sekarang lewat pintasan (`before-input-event` di `main.js`):
  `Ctrl+Shift+M` perkecil, `Ctrl+Shift+F` perbesar/kembalikan, `Alt+F4` tutup (bawaan
  Windows), `Ctrl+Shift+U` cek pembaruan, `Ctrl+P` cetak (PDF dibuka di penampil PDF
  bawaan supaya pratinjaunya nyata).
- `scripts/test-desktop-shell.js` diperbarui: preload WAJIB ada (dulu diuji
  kebalikannya), menu "Pratinjau Cetak…", pintasan
  `Ctrl+P`/`Ctrl+Shift+M`/`Ctrl+Shift+F`, tidak ada lagi `shell-window-controls` di UI,
  `preload.js` meneruskan opsi pratinjau, dan `preload.js` ikut `build.files`.

## Yang belum boleh dilakukan

Jangan menyalin `.env` produksi, jangan menjalankan SQL di folder `supabase/` ke project mana pun,
dan jangan menjalankan migrasi data lama sebelum rencana Tahap 5 disetujui. Versi desktop saat ini
memakai SQLite lokal dan tidak terhubung ke Supabase.

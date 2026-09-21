# DAFTAR PERIKSA RILIS — BOSP

Tanggal: 2026-09-12 · **disinkronkan terakhir 2026-09-21**

> 🧭 **Sisa yang SENGAJA masih `- [ ]` setelah sinkron 2026-09-21:** Bagian **2.3** (batas paket Supabase, 4 butir) · **2.4** satu butir (*berapa sering & berapa lama cadangan disimpan* — keputusan 49/D-c) · **2.6** (dua butir: siapa memegang rahasia & kapan diganti) · **Bagian 5** (bahaya yang belum dibereskan) · **Bagian 6** (uji satu sekolah ujung-ke-ujung; uji dari telepon) · **Bagian 7** (kesiapan mengoperasikan) · **Bagian 8** (pemantauan setelah rilis).
> **Selebihnya sudah beres dan DICENTANG 2026-09-21**, buktinya dari B.7 dan dari server langsung. Kalau centang di sini berbenturan dengan B.7, **B.7 yang menang**.

> ⚠️ **Centang `- [ ]` di berkas ini = daftar PEKERJAAN, bukan status.** Kotak yang belum dicentang **bukan** bukti pekerjaannya belum jadi. **Status resmi per baris STEP 9 ada di `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` bagian B.7** (sisiran berbukti 2026-09-19), dan roadmap-nya di `../BOSP-PROJECT-CANONICAL-PLAN.md`. Jangan memutuskan apa pun (termasuk menyebut sesuatu "belum dikerjakan") hanya dari centang di sini.
Cara pakai: ubah `- [ ]` jadi `- [x]` begitu selesai. ⚠️ **Berkas ini TIDAK berdiri sendiri** — kalimat itu dulu ada di sini dan **menyesatkan**. Ia hanya **daftar pekerjaan**; **status resmi tetap B.7**, dan aturan membacanya di `README.md` **§6.0**.

> **Pembaruan 2026-09-21 — bagian KEPUTUSAN sudah dijawab semua; pekerjaan teknis sebagian besar sudah beres.**
> Seluruh butir keputusan di berkas ini sudah diputuskan pemilik. Rujukan resmi:
> `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`. Ringkasannya — **tempat menaruh aplikasi**: keputusan **42**
> (platform terkelola) lalu **84** (Biznet Gio) — ⚠️ **KEMUDIAN DIGANTI: keputusan 101 → IDCloudhost Cloud VPS
> eXtreme 2 Core / 2 GB / 20 GB (Jakarta), Rp149.000/bln, dan SUDAH BERJALAN DI PRODUKSI sejak 2026-09-20**;
> OS/HTTPS/restart jadi tanggungan kita) · **reset sandi**: keputusan **6** · **PRO dijual**: keputusan **5**, harga
> **86** (Rp14.900/bln · Rp149.900/thn) · **siapa mengoperasikan**: keputusan **43** · **janji saat server
> mati**: keputusan **58** + **71** · **rincian penagihan PRO**: keputusan **68**.
> Yang **belum** dari berkas ini tinggal: **2.3** · **2.4** (frekuensi & retensi) · **2.6** · **Bagian 5** · **Bagian 6** (2 butir) · **Bagian 7** · **Bagian 8**. **Bagian 4 sudah selesai 2026-09-21.**

Seluruh isinya diambil dari keadaan aplikasi yang sudah diperiksa langsung (berkas `.env`, kode
`server.js`, skrip `scripts/deployment-check.js`, `scripts/backup-restore.js`, dan
`docs/analysis/DEPLOYMENT-CHECKLIST.md`). Bukan daftar karangan.

---

# BAGIAN 1 — DUA PILIHAN TEMPAT MENARUH APLIKASI

Ini harus dibaca lebih dulu, karena **jawabannya menentukan seluruh daftar belanja** di Bagian 2.

## Apa bedanya

**Pilihan A — sewa server sendiri.** Lu menyewa satu komputer di pusat data. Sistem operasinya
polos. Lu yang memasang Node, pengelola proses, sertifikat HTTPS, pembaruan keamanan, dan
cadangan. **Kelebihannya:** kendali penuh dan biasanya paling murah. **Kekurangannya:** semua
perawatan jadi tanggung jawab lu — termasuk saat ada pembaruan keamanan tengah malam.

**Pilihan B — layanan yang mengurus itu (platform terkelola).** Lu menyerahkan kode, platformnya
yang mengurus sistem operasi, pembaruan, jaringan, dan sertifikat. **Kelebihannya:** jauh lebih
sedikit yang harus lu urus. **Kekurangannya:** biasanya lebih mahal, dan **ada satu jebakan besar
untuk aplikasi ini** — lihat daftar di bawah.

## Empat kenyataan aplikasi ini yang membatasi pilihan

| Kenyataan | Bukti | Akibat pada pilihan |
|---|---|---|
| Sesi login disimpan **di memori proses** | `server.js:94` | **Harus satu instance saja.** Kalau dijalankan dua, pengguna terlempar keluar di instance lain. Jadi "otomatis menambah instance saat ramai" **tidak boleh dipakai** |
| Berkas template **8,84 MB** harus ada di diska | dibaca dari `template/current.xlsx` | Butuh **diska permanen**. Banyak platform terkelola memakai diska yang **hilang setiap kali aplikasi dijalankan ulang** — kalau begitu, data master ikut hilang |
| Tugasnya proses Node yang **hidup terus** | `server.js` jalan terus | **Layanan berbasis fungsi (sekali jalan lalu mati) tidak cocok.** Aplikasi ini butuh proses yang tidak dimatikan |
| Penguraian PDF itu **berat di CPU dan memori** | `pdfjs-dist`, berkas sampai 30 MB | Butuh memori yang cukup. Kalau kekurangan, unggahan sekolah gagal dengan pesan yang membingungkan |

## Perbandingan singkat

| | A. Sewa server sendiri | B. Platform terkelola |
|---|---|---|
| Yang mengurus sistem operasi | **Lu** | platform |
| Yang mengurus pembaruan keamanan | **Lu** | platform |
| Yang mengurus sertifikat HTTPS | **Lu** | biasanya platform |
| Diska permanen | **selalu bisa** | **harus dipastikan dulu** |
| Menjalankan proses terus-menerus | bisa | bisa (pilih jenis container, bukan fungsi) |
| Kenaikan saat ramai | lu atur sendiri | **jangan dipakai** untuk aplikasi ini |
| Perkiraan besar biaya | lebih kecil, tapi lu menambah waktu perawatan | lebih besar, waktu perawatan lebih sedikit |

**Pilihan yang gua sarankan:** **B (platform terkelola) dengan satu container dan satu diska
permanen.** Alasannya: aplikasi ini harus satu instance dan tidak butuh menambah instance — jadi
keunggulan utama platform (menambah instance otomatis) memang tidak akan terpakai, sementara
keunggulan keduanya (sistem operasi diurus platform) sangat terasa untuk tim kecil. Kalau lu atau
ada orang yang memang senang mengurus server, **A** juga sah dan lebih hemat.

> **Harga terkini sudah dicari** — lihat **BAGIAN 9** di bawah berkas ini. Semua angkanya dari
> halaman harga resmi masing-masing penyedia, diambil 12 September 2026, lengkap dengan URL.

- [x] **Tentukan pilihan A atau B — SUDAH DIPUTUSKAN:** keputusan **42** (platform terkelola) → **84** (Biznet Gio) → ⚠️ **diganti keputusan 101: IDCloudhost Cloud VPS eXtreme `2 Core / 2 GB / 20 GB` (Jakarta), Rp149.000/bln**. Konsekuensinya dicatat: OS, HTTPS, pengelola proses, dan deploy jadi tanggungan kita — **dan semuanya sudah terpasang** (systemd `bosp`, certbot, cadangan 01:30). Diambil **1 bulan dulu** untuk uji 1 kecamatan (keputusan 89)
- [x] Diska permanen — **wajib**; keharusan ini sempat tercabut lalu **dipulihkan keputusan 72**. IDCloudhost memberi **20 GB**, terpakai **27%** (verifikasi 2026-09-21)
- [x] Jumlah instance dikunci **satu** — keharusan teknis, bukan pilihan: sesi login dan muatan unggahan disimpan di memori proses (`server.js:93`, `:94`, `:106`, `:107`)

---

# BAGIAN 2 — LAYANAN YANG HARUS DISIAPKAN

## 2.1 Tempat menjalankan aplikasi

- [x] Server / container tersedia — VPS **IDCloudhost**, layanan `bosp` berjalan lewat **systemd** (verifikasi 2026-09-21: `active`)
- [x] Pengelola proses yang **menyalakan ulang otomatis** kalau aplikasi mati — ⚠️ catatan lama *"belum ada pengelola proses"* **sudah tidak berlaku**: **systemd** yang memasang `Restart`
- [x] Diska permanen untuk `template/current.xlsx` dan folder berkas — `/srv/bosp/template/current.xlsx` (8.838.575 byte) ada di diska VPS
- [x] Ukuran memori mencukupi untuk mengurai PDF (unggahan sampai 30 MB) — **dibuktikan**: unggahan 30 MB berhasil di akun Mitrabakti & Netrabudaya (log nginx: **0 permintaan `413`**, semuanya `200`)
- [x] Jumlah instance dikunci **satu** (karena sesi di memori) — satu layanan `bosp`

## 2.2 Domain dan HTTPS

- [x] Domain dibeli dan diarahkan ke server — `kertas-kerja.my.id` → `103.55.37.172` (verifikasi 2026-09-21)
- [x] Sertifikat HTTPS aktif — Let's Encrypt/certbot, berlaku sampai **2026-12-18**; cron-job.org juga memantau tanggal kedaluwarsanya (peringatan 7 hari sebelum)
- [x] `BASE_URL` diisi alamat **`https://`** yang sebenarnya — `BASE_URL=https://kertas-kerja.my.id`; `Deployment env check PASS (production)`
- [x] Alamat balikan Google OAuth didaftarkan memakai domain produksi — **diverifikasi 2026-09-21:** `curl -i /auth/google` → `redirect_uri=https://kertas-kerja.my.id/auth/google/callback`; login Google di produksi berjalan

## 2.3 Supabase (basis data dan akun)

- [ ] Periksa batas paket sekarang: ukuran basis data, jumlah koneksi bersamaan
- [ ] Periksa **berapa lama cadangan disimpan** di paket sekarang
- [ ] Pastikan `SUPABASE_SERVICE_ROLE_KEY` **tidak pernah** sampai ke browser atau terkirim ke siapa pun
      *(kunci ini kunci induk: sekali bocor, seluruh data sekolah terbuka)*
- [ ] Naikkan paket kalau batasnya kurang

> **Catatan sinkron 2026-09-21:** dua butir di atas **sudah terjawab di dokumen lain** (ukurannya di `HITUNGAN-UKURAN-DATA-SUPABASE.md`, kebijakan paket di `SUPABASE-FREE-DAN-KEEPALIVE.md`): paket **Free** kini dipakai, dan **keputusan 48** menyatakan Free cukup sampai semua kecamatan masuk. Yang **belum benar-benar diperiksa dari sini** hanya dua: kunci `SERVICE_ROLE_KEY` tidak pernah sampai ke browser, dan keputusan menaikkan paket (menyangkut cadangan otomatis — terkait **keputusan 49/D-c**).

## 2.4 Cadangan dan pemulihan

Skripnya **sudah ada** (`scripts/backup-restore.js`, memakai `pg_dump`/`psql`, ada checksum,
wajib `--confirm`, menolak memulihkan ke sumber yang sama). Yang belum ada:

- [x] `DATABASE_URL` diisi di `.env` — **sudah terisi 2026-09-17** (keputusan 98/99)
- [x] **Penjadwal** yang menjalankan cadangan berkala — **JALAN**: cron server `30 1 * * *` (cadangan harian **01:30 WIB**); set pertama `20260920183001` benar-benar dibuat otomatis **2026-09-21 01:30** (`cron.log`: *"Backup selesai"*). ⚠️ catatan lama *"aplikasi tidak punya cron"* benar untuk **di dalam aplikasi**, tapi penjadwalnya memang di **server** — dan itu sudah terpasang
- [ ] Tentukan **berapa sering** dan **berapa lama cadangan disimpan** — ⚠️ **sebagian sudah berubah**: **frekuensi** sudah berjalan (harian 01:30), yang **belum** diputuskan tinggal **retensi** dan kelanjutan frekuensi tambahan. Masih **keputusan 49/D-c**
- [x] Tentukan **siapa saja yang boleh memulihkan** — keputusan **51**: **akun sekolah**, atas datasetnya sendiri, selama belum dikunci admin *(pemulihan menimpa data — jangan sembarang orang)*
- [x] Simpan salinan cadangan **di tempat lain**, bukan hanya di server yang sama — **selesai 2026-09-21**: salinan kedua = **unduh mingguan ke laptop** (`D:\BOSP-CADANGAN\`), mekanismenya sudah terbukti jalan (set `20260920183001` tersimpan)
- [x] **Latihan memulihkan** — **sudah dilakukan 2026-09-17**: pemulihan penuh ke project kedua, **12 dari 12 tabel** berjumlah baris identik dengan sumber (keputusan 99). Jangan menunggu darurat sungguhan

## 2.5 Pemantauan dan pemberitahuan

- [x] Pemeriksa berkala memanggil `/healthz` — **JALAN dua lapis**: cron server `*/5` (dalam VM) **dan** tugas cron-job.org `jobId 8482282` tiap 5 menit dari **luar VM** (menutup kasus VM mati). Terbukti: eksekusi pertama `status OK / HTTP 200`
- [x] Pemberitahuan otomatis ke lu **kalau aplikasi mati atau lambat** — **jalan lewat EMAIL** (cron-job.org: `onFailure` aktif, `onFailureCount: 2`, plus `onSuccess` saat pulih, plus peringatan sertifikat TLS). **Jalurnya sudah diuji betulan** (tugas uji ber-URL salah → 3× tercatat `404 "Not Found"`). ⚠️ **Kanal WA belum ada** — CallMeBot belum aktif; pemilik memutuskan **sementara pakai email saja**
- [x] Tempat melihat log galat — **journald** (`journalctl -u bosp`) + `/srv/bosp-backup/cron.log`. ⚠️ catatan lama *"log hanya menempel di jendela terminal"* **sudah tidak berlaku**. Catatan: log nginx belum mencatat `$request_time`, jadi waktu respons per permintaan belum terekam

## 2.6 Penyimpanan rahasia

- [x] `.env` produksi diisi lengkap (lihat Bagian 4) — **selesai 2026-09-21**: `Deployment env check PASS (production)` (B.7 baris 8)
- [ ] `.env` **tidak** ikut ke repo, cadangan, atau obrolan
- [ ] Tentukan siapa yang memegang rahasia itu, dan kapan diganti

## 2.7 Surel — **TIDAK PERLU** (sudah diputuskan 2026-09-12)

- [x] **Keputusan: reset sandi lewat persetujuan admin saja.** Layanan surel tidak disiapkan
- [x] Aplikasi memang tidak mengirim surel sama sekali — tidak ada nodemailer/sendgrid apa pun
- [x] Reset email berjalan lewat tabel + **persetujuan admin**
- **Konsekuensinya yang perlu diterima:** sekolah yang lupa sandi **harus menunggu admin**, dan
  **tidak ada cara memulihkan sendiri di luar jam kerja admin**. Ini masuk ke janji layanan (Bagian 3)

---

# BAGIAN 3 — KEPUTUSAN YANG HARUS DIAMBIL LEBIH DULU

Bagian ini bukan belanja, tapi **menentukan** belanjanya.

## 3.1 Sudah diputuskan

- [x] **Reset sandi: lewat persetujuan admin saja** (2026-09-12) → layanan surel tidak perlu (Bagian 2.7)
- [x] **PRO: DIJUAL** (2026-09-12) → butuh penagihan; rinciannya di 3.2

## 3.2 PRO dijual — yang harus disiapkan

**Keadaan sekarang:** konsep FREE/PRO **sudah ada** di kode (`lib/lifetime-quota-contract.js`,
`supabase/lifetime-quota.sql`, fungsi `consume_lifetime_quota`). **Kode pembayaran masih belum ada** —
tidak ada stripe/midtrans/xendit di `package.json`, dan sandbox Midtrans baru diisi di `.env`
(keputusan 96e). Migrasi kuota PRO **sudah dijalankan** 2026-09-17 (keputusan 94/95).

- [x] **Model penagihan** — keputusan **55**: **tahunan per sekolah**, kuota unduh tanpa batas
- [x] **Harga & isi PRO** — keputusan **86**: **Rp14.900/bln · Rp149.900/thn**; PRO = kuota unduh Excel tanpa batas (keputusan 55)
- [x] **Cara pembayaran** — keputusan **56** & **90**: **VA/QRIS lewat Midtrans**. Kode pembayarannya sendiri **belum ditulis**; sandbox sudah terisi (keputusan 96e)
- [x] **Aktivasi setelah dibayar** — keputusan **4**: **otomatis**, dan cukup ditandai di tampilan akun. ⚠️ **Koreksi 2026-09-21:** pernyataan lama *"penegakan kuota FREE masih mati"* **sudah tidak berlaku** — `BOSP_ENFORCE_LIFETIME_QUOTA=true` (diverifikasi langsung di `.env` server, B.7 baris 8), jadi PRO sudah punya gigi (keputusan 68)
- [x] **Memperbarui & menghentikan** — keputusan **68(e)(f)**: **tidak ada tombol berhenti**; berhenti = tidak memperpanjang. Perpanjangan manual (keputusan 46)
- [x] **Kuitansi/bukti bayar** — keputusan **68(f)**: otomatis saat status PAID — nomor · sekolah · NPSN · kecamatan · periode · nominal · tanggal · **LUNAS**
- [x] **Tampilkan batas & sisa** — keputusan **68(g)**: tampilkan **masa berlaku**, **bukan** bar kuota (PRO tak terbatas); sisa kuota hanya untuk FREE
- [x] **Kalau kuota/masa berlaku habis** — keputusan **68(h)**: akun **turun ke FREE**, **data tidak dihapus**, plus **unduhan darurat 1× per periode**
- [x] **Catatan hukum / pajak** — keputusan **68(i)**: aplikasi **tidak** menghitung atau melaporkan pajak. Kalau nanti perlu PPN, cukup satu angka di Pengaturan yang dicetak di kuitansi

## 3.3 Dulu menunggu keputusan — sudah terjawab semua (2026-09-18)

✅ **Sudah tidak ada yang menunggu di bagian ini.**

- [x] **Siapa yang mengoperasikan?** — keputusan **43**: **hanya admin**; jam kesiapan **tidak perlu** ditetapkan; sekolah menghubungi adminnya masing-masing. Konsekuensinya (input data awal, pembaruan template tiap periode, jalur bantuan) juga di admin (keputusan 47)
- [x] **Kalau server mati, janji ke sekolah apa?** — keputusan **58** + **71**: kerangkanya disetujui, **enam jenis kendala** dibedakan. **Bukan angka, tapi aturan tetap:** kendala **1–3 ditanyakan langsung ke pelaksana saat kejadian** — pelaksana yang memastikan perbaikannya butuh berapa jam/hari — dan **4–6 diurus pemilik sendiri** (keputusan 80, ditegaskan ulang 2026-09-17). Jadi **tidak ada** butir yang menggantung
- [x] **Pilihan A atau B** — sudah diputuskan: keputusan **42** → **84** (Biznet Gio) → **diganti keputusan 101: IDCloudhost 2C/2GB/20GB (Jakarta), jalan di produksi sejak 2026-09-20**

---

# BAGIAN 4 — VARIABEL LINGKUNGAN PRODUKSI

Pemeriksa rilis **menolak jalan** di mode produksi kalau ini tidak lengkap.

✅ **SELESAI 2026-09-21 — seluruh butir di bagian ini terpenuhi di `.env` server.** Bukti: `Deployment env check PASS (production)` (B.7 baris 8).

- [x] `BASE_URL` — alamat produksi, **wajib https** *(aplikasi hidup di `https://kertas-kerja.my.id`)*
- [x] `COOKIE_SECURE=true`
- [x] `BOSP_TEST_MODE` — **jangan** `true` *(terpasang `false`)*
- [x] `BOSP_ENFORCE_LIFETIME_QUOTA=true`
- [x] `SUPABASE_URL`
- [x] `SUPABASE_ANON_KEY`
- [x] `SUPABASE_SERVICE_ROLE_KEY`
- [x] `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` — **kredensial produksi**, bukan yang uji
- [x] `DATABASE_URL` — untuk cadangan
- [x] `PORT` — kalau tidak memakai bawaan *(terpasang `3000`)*

*Catatan (diperbarui 2026-09-17): `.env.example` **sudah dilengkapi** `COOKIE_SECURE`,
`BOSP_ENFORCE_LIFETIME_QUOTA`, `BOSP_TEST_MODE`, dan `DATABASE_URL` — plus contoh kunci Midtrans
(keputusan 95c). Tetap **jangan hanya menyalin dari situ**: nilai produksinya harus yang sebenarnya,
terutama `BASE_URL` (wajib `https://`) dan kredensial Google produksi.*

---

# BAGIAN 5 — BAHAYA YANG HARUS DIBERESKAN SEBELUM RILIS

- [x] **`.env` ada di akar repo** — pastikan tidak pernah ikut terkirim/terbagi/ter-commit — **terbukti aman**: `git log -- .env` kosong (B.7 baris 11) dan `.gitignore` memuatnya
- [x] **`template/backups/` berisi sandi sekolah dalam TEKS BIASA** (cadangan pra-migrasi) — **dipindahkan ke Recycle Bin 2026-09-21**. Bahayanya dibuktikan sendiri, bukan dari catatan: penanda `scrypt` di berkas itu = **0** (tanpa hash), sedangkan `template/current.xlsx` = **36**. **Sumber pembuatnya sudah ditutup** (`scripts/migrate-passwords.js` kini menghapus salinannya setelah migrasi berhasil). B.7 baris **12**
- [x] Berkas kredensial sementara yang memuat sandi — **dipindahkan ke Recycle Bin 2026-09-21**: `_private/admin-temporary-credentials.txt` dan `_private/audit-login.txt`. B.7 baris **13**
- [x] Pahami konsekuensi sesi di memori: **setiap kali aplikasi dijalankan ulang, semua pengguna harus login ulang** — ⚠️ **SUDAH DIPERBAIKI 2026-09-21:** sesi kini **bertahan lintas restart** (`lib/session-store.js` → `data/sessions.json`, izin 0600). ⚠️ **Belum dipasang ke VPS.** Untuk **memaksa semua pemakai login ulang** (mis. setelah insiden): hapus `data/sessions.json` lalu jalankan ulang layanan. B.7 baris **15**
- [x] Pastikan `/healthz` tidak membocorkan keterangan sensitif — **diverifikasi 2026-09-21**: responsnya hanya `{"ok":true,"service":"bosp-pdf-mapper","dbConfigured":true,"uptime_s":…}` — tanpa kredensial dan tanpa data sekolah

---

# BAGIAN 6 — PENGUJIAN SEBELUM RILIS

- [x] Jalankan `node scripts/deployment-check.js` — **LULUS 2026-09-21**: `Deployment env check PASS (production)`. ⚠️ catatan lama *"belum bisa: menunggu 10 variabel Bagian 4 terisi"* **sudah tidak berlaku**
- [x] Jalankan seluruh skrip uji di `scripts/` — **61 dari 61 lulus** (2026-09-17, keputusan 95b)
- [x] **Uji cadangan sungguhan:** buat cadangan → pulihkan ke basis data lain → pastikan isinya utuh — **sudah** 2026-09-17: **12 dari 12 tabel** berjumlah baris identik, `verify` PASS (keputusan 98/99)
- [ ] **Uji satu sekolah dari awal sampai selesai** di lingkungan produksi: login → unggah PDF →
      render ke tab yang benar → Sinkron → periksa tersimpan di basis data
- [x] Uji **login Google** memakai domain produksi — **berhasil**; alamat balikannya juga sudah terverifikasi (`redirect_uri=https://kertas-kerja.my.id/auth/google/callback`) dan sesi produksi memang sudah aktif
- [x] Uji unggah berkas besar (mendekati 30 MB) dan pastikan tidak gagal karena memori — **dibuktikan**: unggahan 30 MB berhasil (nginx mencatat **0 permintaan `413`**, semuanya `200`); hasilnya terbaca di tab yang benar
- [ ] Uji dari **telepon** — banyak sekolah akan memakai ponsel

---

# BAGIAN 7 — KESIAPAN MENGOPERASIKAN

> ⚠️ **DISINKRONKAN 2026-09-21 — empat dari enam butir di bawah SUDAH DIJAWAB, bukan menunggu.** Pemilik menegur karena butir-butir ini muncul lagi padahal sudah dijelaskan di dokumen: *"asli gua ga paham padahal sudah jelas dari dokumen semuanya sudah dijelaskan ko sekarang muncul lagi pada saat mau rillis heran gua."* **Teguran itu benar.** Semuanya dijawab **keputusan 47** (2026-09-15): *"memasukkan data awal tiap sekolah, memperbarui template setiap periode, dan jalur bantuan sekolah — semuanya dijalankan admin; sekolah tidak menghubungi pusat."*

- [x] **Daftar sekolah yang ikut rilis beserta akunnya — TIDAK ADA yang perlu dibuat lagi.** Akun sekolah **sudah ada** dan tersimpan **di `template/`**, bukan di tabel `users` (**keputusan 96b**); untuk Purwadadi sudah **35 akun sekolah**, ditambah **32 akun admin** (**keputusan 96a**). Cakupan rilis juga sudah ditetapkan: **1 kecamatan** — kecamatan lain masuk lewat **sesi verifikasi** (**keputusan 52**, diperjelas **keputusan 75**). ⚠️ **KOREKSI atas tulisan saya sendiri:** butir ini dulu berbunyi *"rencana lu: 56 sekolah"* — **angka 56 itu BUKAN rencana rilis.** Angka itu berasal dari **jalur data ARKAS** (*"ditunda sampai pengujian memuat data ARKAS 56 sekolah"*, **keputusan 14** & **34**). Saya memindahkannya ke konteks yang salah — itu keliru
- [x] **Siapa yang memasukkan data awal tiap sekolah — SUDAH DIJAWAB: admin (keputusan 47).** ⚠️ **Pemilik juga benar bahwa butirnya sendiri keliru:** *"data sekolah kan sudah ada ko dimasukan lagi sih bro"* — data sekolah **memang sudah ada** di `template/current.xlsx` lembar `DAFTAR SEKOLAH` (35 baris Purwadadi). Jadi tidak ada "pemasukan data awal" yang tertunda
- [x] **Siapa yang mengurus pembaruan template setiap periode — SUDAH DIJAWAB: admin (keputusan 47).** Bukan antrean baru
- [x] **Jalur bantuan: sekolah menghubungi siapa — SUDAH DIJAWAB: admin masing-masing.** Kata pemilik: *"pihak sekolah kalau ada kendala pasti menghubungi adminnya masing masing."* Sejalan dengan **keputusan 47** (sekolah **tidak** menghubungi pusat)
- [x] **Panduan satu halaman untuk sekolah — SUDAH DIBUAT 2026-09-21** → **[`PANDUAN-SEKOLAH.md`](PANDUAN-SEKOLAH.md)** (alur harian: masuk → unggah PDF → Review PDF → Sinkron → unduh Excel → kendala hubungi admin)
- [x] **Rilis bertahap — DINILAI TIDAK PERLU oleh pemilik 2026-09-21.** Kata pemilik: *"dah gua tes bro dan selama ini tidak ada kendala."* Sekolah boleh dimasukkan sekaligus. **Dengan ini Bagian 7 TUNTAS seluruhnya** — tidak ada lagi butir yang menunggu pemilik

---

# BAGIAN 8 — SETELAH RILIS

> ⛔ **DITOLAK PEMILIK 2026-09-21 — JANGAN DIUSULKAN LAGI.** Kata pemilik: *"rilis bertahap (Bagian 8) ternyata tentang uji coba. dah gua tes bro dan selama ini tidak ada kendala. dan jikalau ada kendala pun nanti gua minta sama lu/asist AI yang memperbaikinya."*
>
> Jadi **sekolah boleh dimasukkan sekaligus**; kendala ditangani sambil jalan. **Rencana di 8.1 disimpan hanya sebagai jejak usulan** — **bukan** antrean, **bukan** syarat, dan **jangan diangkat lagi**. **Yang tetap berguna dan tidak memberatkan:** 8.2 (pemeriksaan harian ±10 menit) dan 8.3 (jangan mengubah kode/template di tengah penambahan) — pakai atau tidak, terserah pemilik.
>
> *(Asalnya: usulan agen 2026-09-21 atas permintaan pemilik "gua minta saran dari lu". Angka di bawah adalah usulan, bukan keputusan.)*

## 8.1 Gelombang rilis — mulai kecil, tambah pelan

| Gelombang | Sekolah | Kapan | Syarat naik ke gelombang berikut |
|---|---|---|---|
| **0 · Uji coba** | **1 sekolah** | Hari 1 | satu siklus penuh selesai **tanpa keluhan**: masuk → unggah PDF → Review PDF → Sinkron → unduh Excel |
| **1 · Awal** | **3 sekolah** | Hari 2–4 | dua hari berturut-turut tanpa masalah |
| **2 · Meluas** | **8 sekolah** | Minggu 2 | tidak ada angka salah baca yang lolos ke server |
| **3 · Sisa kecamatan** | sisanya (~35) | Minggu 3–4 | seluruh kecamatan lewat satu siklus penuh |
| **4 · Kecamatan berikutnya** | — | setelah gelombang 3 **stabil satu siklus penuh** | — |

**Syarat BERHENTI sementara (jangan naik gelombang):** ada sekolah melaporkan **angka salah** · ada unggahan gagal berulang · ada keluhan **"data sekolah lain terlihat"**.

## 8.2 Rutin harian minggu pertama (±10 menit)

- [ ] Buka `https://kertas-kerja.my.id/healthz` — harus `{"ok":true,...}`
- [ ] Periksa email dari **cron-job.org** — notifikasi merah = VM/aplikasi bermasalah
- [ ] Tanya tiap sekolah gelombang aktif: **sudah Sinkron hari ini?**
- [ ] Catat di satu tempat: **tanggal · sekolah · masalah · tindakan** — ini bahan perbaikan
- [ ] Ada laporan angka salah? Minta **tangkapan layarnya**; jangan menyimpulkan sendiri

## 8.3 Yang DILARANG selama masa rilis

- **Mengubah kode aplikasi** — bekukan dulu; kecuali ada kerusakan yang menghalangi
- **Mengganti template** di tengah masa penambahan sekolah

*(Butir lama "jangan menambah semua sekolah sekaligus" **dicabut** 2026-09-21 sesuai keputusan pemilik di atas.)*

## 8.4 Butir lama

- [ ] Pantau setiap hari pada minggu pertama
- [ ] Catat setiap masalah yang dilaporkan sekolah
- [x] Periksa cadangan benar-benar terbentuk — **2026-09-21**: cron membuat set `20260920183001` **sendiri** (bukan dijalankan manual) dan `cron.log` menulis *"Backup selesai"*
- [ ] Jadwalkan pembaruan template periode berikutnya

---

# YANG DULU MASIH MENUNGGU KEPUTUSAN LU — sekarang sudah terjawab semua

✅ **Ketiganya sudah dijawab** (diperbarui 2026-09-18) — tidak ada lagi yang menggantung di sini:

```text
1. Pilihan A atau B (Bagian 1)          -> keputusan 42, lalu 84 (Biznet Gio),
   DIGANTI keputusan 101: IDCloudhost 2C/2GB/20GB (Jakarta) — jalan di produksi sejak 2026-09-20
2. Reset sandi                          -> keputusan 6 (lewat persetujuan admin, tanpa surel)
3. PRO dijual atau tidak?               -> keputusan 5 (DIJUAL), harga di keputusan 86
```

**Tidak ada satu pun keputusan yang tertunda — di berkas ini maupun di seluruh dokumen.**

Soal **angka janji layanan**: itu **aturan tetap, bukan keputusan** — kendala jenis **1–3 ditanyakan
langsung ke pelaksana saat kejadian** (pelaksana yang memastikan perbaikannya butuh berapa jam/hari),
dan **4–6 diurus pemilik sendiri** (keputusan 58 + 71 + 80).

Begitu pula **izin zona beku**: **diberikan pemilik pada saat scope-nya dikerjakan** — bukan izin yang
harus ditagih lebih dulu, dan tidak perlu diungkit.

Sisa daftar di berkas ini sekarang **seluruhnya pekerjaan teknis** — bisa dikerjakan berurutan tanpa
ada yang menggantung.

---

# BAGIAN 9 — HASIL RISET HARGA (diambil 12 September 2026)

Semua angka di bagian ini berasal dari **halaman harga resmi** masing-masing penyedia yang dibuka
pada **12 September 2026**, URL dicantumkan. Yang tidak tertulis jelas ditandai **"tidak bisa
dipastikan"** — bukan ditebak. **Harga bisa berubah**, jadi periksa ulang sebelum memutuskan.

> **Pembaruan 2026-09-21:** riset ini **sudah dipakai**, dan penyedianya **berpindah dua kali** —
> **Biznet Gio NEO Lite `SS 2.2`** (keputusan **84** & **88**) → ⚠️ **DIGANTI oleh keputusan 101: IDCloudhost
> Cloud VPS eXtreme `2 Core / 2 GB / 20 GB` (Jakarta) Rp149.000/bln, SUDAH DIPESAN dan BERJALAN di produksi
> sejak 2026-09-20**. Jadi Bagian 9 kini **jejak riset**, bukan
> daftar pilihan yang masih terbuka. Dua catatan yang tetap berlaku: (1) **Supabase Pro tetap kewajiban**
> (keputusan 41) — bukan demi ruang, tapi demi cadangan; (2) **harga bisa berubah**, periksa ulang sebelum bayar.

## 9.1 Jawaban singkat untuk pertanyaan "harga vs keribetan"

| | Pilihan A — sewa server sendiri | Pilihan B — platform terkelola |
|---|---|---|
| Kisaran termurah yang ditemukan | **US$4,54/bulan** (OVHcloud, bayar 12 bulan di muka) | **US$21,40/bulan** (Fly.io, `shared-cpu-2x` 4 GB) + diska |
| Kisaran menengah | US$20–24/bulan (Vultr / DigitalOcean / AWS Lightsail / Akamai) | US$48/bulan (Northflank) |
| Kisaran atas | US$28,80/bulan (Akamai Jakarta) | **US$85/bulan** (Render 2 CPU/4 GB) + diska US$0,25/GB |
| Yang lu urus sendiri | sistem operasi, pembaruan keamanan, firewall, pengelola proses, pembaruan sertifikat HTTPS, putar log, pantau diska, atur cadangan, **dan siap dihubungi saat rusak** | unggah kode, pasang diska, pilih region, sambungkan domain. Sistem operasi & sertifikat diurus platform |
| Risiko terbesar | salah urus keamanan/konfigurasi — **dan tidak ada yang membetulkan kecuali lu** | diska permanen harus dipastikan ada, dan **instance harus dikunci satu** |

**Temuan yang paling penting untuk lu:** **platform terkelola TIDAK harus jauh lebih mahal.**
Fly.io menawarkan 4 GB RAM dengan **US$21,40/bulan** — hanya sekitar **satu dolar** di atas
DigitalOcean Droplet (US$24) yang harus lu urus sendiri. Selisih "keribetan" antara Rp dan dolar di
situ cukup besar dibanding beda harganya.

## 9.2 Platform terkelola (Pilihan B)

| Platform | Paket 2 vCPU / 4 GB | Model | Diska permanen? | Harga diska | Harga paket (asli) | Region Asia dekat Indonesia |
|---|---|---|---|---|---|---|
| **Fly.io** | `shared-cpu-2x` 4 GB | container | **ADA** | **US$0,15/GB/bln** | ~~US$21,40/bln~~ ⚠️ **KOREKSI 2026-09-16: US$21,40 adalah harga region AS (`iad`), bukan Singapura. Region Singapura (`sin`) = US$27,16/bln.** Untuk spek yang dipakai proyek (2 GB) harga Singapura = **US$14,46/bln** — lihat `SCOPE-GABUNGAN-BOSP` **Bagian R.0** | bisa pilih region — **dan ternyata bisa dirinci per region** |
| **Northflank** | `nf-compute-200` | container | **ADA** | US$0,15/GB/bln | **US$48,00/bln** | **Asia East tersedia** |
| **Railway** | Hobby/Pro (usage-based) | container | **ADA** (Volumes) | ≈US$0,156/GB/bln | Hobby **US$5/bln** min. spend; Pro **US$20/bln** min. spend. Hitungan dari tarif resmi untuk 2 vCPU/4 GB ≈ **US$80/bln** | "Global regions" (tidak dirinci) |
| **Render** | Web Service 2 CPU / 4 GB | container | **ADA** | **US$0,25/GB/bln** | **US$85,00/bln** | "Global regions & CDN" (tidak dirinci) |
| **Koyeb** | `large` 4 vCPU/4 GB | container | ADA **tapi terbatas** | **tidak bisa dipastikan** | **US$42,85/bln** | volume **hanya Washington & Frankfurt** → **Singapura tidak dapat** |
| **DigitalOcean App Platform** | Shared 2 vCPU / 4 GiB | container | **TIDAK ADA** | — | US$50,00/bln | — |
| **Zeabur** | Plan Pro | container | ADA | **tidak bisa dipastikan** | **US$19/bln** (harga runtime tidak dirinci) | tidak dirinci |

**Dua yang perlu dicoret dari daftar lu:**

- **DigitalOcean App Platform** — halaman resminya menyatakan *"App Platform does not support
  volumes"* dan sistem berkasnya sementara, terbatas 4 GiB. Aplikasi ini **butuh diska permanen**
  untuk template 8,84 MB. **Gugur.**
- **Koyeb** — volumenya masih pratinjau publik, **hanya 1–10 GB**, dan **hanya di Washington &
  Frankfurt** (bukan Singapura). Untuk pemakai di Indonesia itu terlalu jauh. **Gugur.**

**Satu catatan yang sering luput:** di **Render** dan **Zeabur**, memasang diska permanen membuat
**aplikasi tidak lagi bisa dijalankan ulang tanpa putus sesaat** (kehilangan "zero-downtime
deploy"). Artinya setiap pembaruan akan memutus pengguna yang sedang memakai — jadi lakukan di luar
jam sekolah.

## 9.3 Sewa server sendiri (Pilihan A)

| Penyedia | Paket | Spesifikasi | Harga asli | Region Indonesia/Singapura | Cadangan |
|---|---|---|---|---|---|
| **OVHcloud** | VPS-1 2027 | 2 vCore / 4 GB / 40 GB NVMe | **US$4,54/bln** (komitmen 12 bulan, ex. GST) | Singapura ada; Jakarta tidak | **cadangan harian termasuk** |
| **Contabo** | Cloud VPS 4 | 4 vCPU / 8 GB / 100 GB SSD | **US$5,28/bln** (24 bulan pertama) · juga tertulis US$6,60 · EUR €4,40–5,50 | Singapura ada; Jakarta tidak | 1 snapshot termasuk; ada biaya lokasi Singapura |
| **IDCloudHost** (Indonesia) | Cloud VPS — **dua paket spec identik**: Basic Standard · Intel/AMD eXtreme | **2 core / 2 GB / 20 GB** | ⚠️ **TERBUKTI DARI CONSOLE PEMILIK 2026-09-20: harga ditentukan UKURAN, bukan kelas server** — 2 CPU / 2 GB / 20 GB = **Rp149.000/bln** (Rp204/jam) **untuk kelas manapun** (`Dasar Standar` / `Intel eXtreme` / `AMD eXtreme`). Halaman harga menulis *Basic Standard Rp87.000*, tapi itu **simulasi** dan **tidak cocok** dengan console. ✅ **SUDAH DIPESAN dan BERJALAN di produksi sejak 2026-09-20**; ✅ **stop VM = hanya bayar penyimpanan** (2026-09-19) | **Jakarta ada** (South-JKT), Singapura juga | tidak disebutkan |
| **Biznet Gio** (Indonesia) | Neo Lite Pro MS.4.2 | 2 Core / 4 GB / 60 GB NVMe | **Rp609.000/bln** (diskon tercantum Rp559.000) | **Jakarta** | tidak disebutkan |
| **Vultr** | Cloud Compute Regular | 2 vCPU / 4 GB / 80 GB SSD | **US$20,00/bln** | Singapura ada; Jakarta tidak | cadangan otomatis **+20%** |
| **DigitalOcean** | Droplet Basic | 2 vCPU / 4 GiB / 80 GiB | **US$24,00/bln** | tidak bisa dipastikan dari halaman harga | tidak tertulis |
| **Akamai (Linode)** | Linode 4 GB | 2 CPU / 4 GB / 80 GB | **US$24,00/bln** · **Jakarta US$28,80/bln** | **Jakarta ada** | tidak tertulis |
| **AWS Lightsail** | General Purpose | 2 vCPU / 4 GB / 80 GB | **US$24,00/bln** | tidak bisa dipastikan dari halaman harga | tidak tertulis |
| **UpCloud** | Starter | 2 core / 4 GB / 30 GB | **€12,00/bln** | Singapura (APAC hanya Singapura & Sydney) | harga tidak tertulis |
| **Hetzner** | Cloud CPX22 | 2 vCPU / 4 GB / 80 GB NVMe | **€19,99/bln** (EU) · **€26,99/bln** (Singapura) | Singapura ada; Jakarta tidak | tidak tertulis |

## 9.4 Yang benar-benar lu kerjakan sendiri di Pilihan A

Ini jawaban jujur untuk "keribetan" — di Pilihan A, semuanya ini tanggung jawab lu:

```text
1. memasang dan menyetel sistem operasi + pengelola proses (belum ada satu pun di repo)
2. pembaruan keamanan berkala — kalau telat, server bisa dibobol
3. firewall dan penutupan port
4. sertifikat HTTPS + pembaruannya (kalau lupa, situs dianggap tidak aman)
5. memutar log supaya diska tidak penuh
6. memantau diska dan memori — aplikasi ini mengurai PDF, memori bisa habis
7. memasang cadangan + menguji pemulihannya
8. siap dihubungi saat aplikasi mati, termasuk di luar jam kerja
```

Di Pilihan B, nomor 1–5 diurus platform. Nomor 6–8 **tetap** tanggung jawab lu di dua pilihan.

## 9.5 Supabase — temuan yang WAJIB lu perhatikan

Sumber: https://supabase.com/pricing (diambil 12 September 2026)

| Paket | Harga | Batas basis data | Cadangan otomatis |
|---|---|---|---|
| **Free** | US$0 | **500 MB** | **TIDAK ADA cadangan otomatis** |
| **Pro** | **dari US$25/bln** | 8 GB, lalu US$0,125/GB | **harian, disimpan 7 hari** |
| Team | dari US$599/bln | 8 GB, lalu US$0,125/GB | harian, disimpan 14 hari |

> **Ini yang paling penting di seluruh berkas ini:** paket **Free tidak punya cadangan otomatis
> sama sekali**, dan **project Free dijeda kalau tidak aktif seminggu**. Untuk layanan yang dipakai
> sekolah, **paket Pro wajib** — bukan demi ruang, tapi demi **cadangan**. Kalau tidak, kesalahan
> sekali saja bisa menghapus data yang tidak bisa dikembalikan.
>
> Tambahan: pemulihan sampai titik waktu tertentu (*point-in-time recovery*) **US$100/bulan per 7
> hari retensi** (opsi tambahan, Pro ke atas). Domain sendiri di Supabase **US$10/bulan**.
> Compute ditagih per jam: Micro US$10/bln, Small US$15/bln, Medium US$60/bln. Paket berbayar
> memberi kredit compute US$10/bulan — cukup untuk satu instance Micro.

## 9.6 Hitungan kasar per bulan untuk profil aplikasi ini

Angka di baris ini **penjumlahan sederhana dari tabel di atas** (bukan penawaran resmi penyedia).

| Susunan | Perkiraan per bulan |
|---|---|
| A termurah (OVHcloud US$4,54) + Supabase Pro US$25 | **≈ US$30** |
| A menengah (Vultr US$20) + Supabase Pro US$25 | **≈ US$45** |
| **B termurah (Fly.io US$21,40 + diska ±US$1–2) + Supabase Pro US$25** | **≈ US$48** |
| B menengah (Northflank US$48) + Supabase Pro US$25 | **≈ US$73** |
| B atas (Render US$85 + diska) + Supabase Pro US$25 | **≈ US$115** |

**Belum termasuk:** domain (harga tahunan, belum dicari), penyimpanan cadangan tambahan, dan
**waktu lu sendiri** mengurus server di Pilihan A.

Gua sengaja **tidak mengubah dolar ke rupiah**, karena kurs hari ini tidak gua cek — kalau mau, gua
carikan kursnya sekalian.

## 9.7 Yang belum dicari

- [ ] Harga **domain** tahunan
- [ ] Biaya **penyedia pembayaran** untuk jual PRO (QRIS/VA/e-wallet) — belum dicari
- [ ] Harga **penyimpanan cadangan** tambahan di luar penyedia

# DAFTAR PERIKSA RILIS — BOSP

Tanggal: 2026-09-12
Cara pakai: ubah `- [ ]` jadi `- [x]` begitu selesai. Berkas ini **berdiri sendiri** — tidak perlu
membuka dokumen lain.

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

> Gua **belum mencari harga dan penyedia terkini**, jadi gua tidak nyebut angka atau nama dari
> ingatan. Bilang saja kalau mau gua carikan opsi terbaru beserta kisaran harganya.

- [ ] Tentukan pilihan A atau B
- [ ] Kalau B: pastikan penyedianya memberi **diska permanen** dan **bukan** layanan berbasis fungsi
- [ ] Kalau B: pastikan jumlah instance dikunci **satu**

---

# BAGIAN 2 — LAYANAN YANG HARUS DISIAPKAN

## 2.1 Tempat menjalankan aplikasi

- [ ] Server / container tersedia
- [ ] Pengelola proses yang **menyalakan ulang otomatis** kalau aplikasi mati
      *(sekarang satu-satunya peluncur hanya `start.bat` di Windows — belum ada pengelola proses)*
- [ ] Diska permanen untuk `template/current.xlsx` dan folder berkas
- [ ] Ukuran memori mencukupi untuk mengurai PDF (unggahan sampai 30 MB)
- [ ] Jumlah instance dikunci **satu** (karena sesi di memori)

## 2.2 Domain dan HTTPS

- [ ] Domain dibeli dan diarahkan ke server
- [ ] Sertifikat HTTPS aktif
- [ ] `BASE_URL` diisi alamat **`https://`** yang sebenarnya
      *(`scripts/deployment-check.js` menolak jalan kalau `BASE_URL` bukan https pada mode produksi)*
- [ ] Alamat balikan Google OAuth didaftarkan memakai domain produksi
      *(`BASE_URL` juga dipakai menyusun alamat balikan login Google)*

## 2.3 Supabase (basis data dan akun)

- [ ] Periksa batas paket sekarang: ukuran basis data, jumlah koneksi bersamaan
- [ ] Periksa **berapa lama cadangan disimpan** di paket sekarang
- [ ] Pastikan `SUPABASE_SERVICE_ROLE_KEY` **tidak pernah** sampai ke browser atau terkirim ke siapa pun
      *(kunci ini kunci induk: sekali bocor, seluruh data sekolah terbuka)*
- [ ] Naikkan paket kalau batasnya kurang

## 2.4 Cadangan dan pemulihan

Skripnya **sudah ada** (`scripts/backup-restore.js`, memakai `pg_dump`/`psql`, ada checksum,
wajib `--confirm`, menolak memulihkan ke sumber yang sama). Yang belum ada:

- [ ] `DATABASE_URL` diisi di `.env` *(belum ada sekarang — tanpa ini skrip cadangan tidak bisa jalan)*
- [ ] **Penjadwal** yang menjalankan cadangan berkala
      *(aplikasi sama sekali tidak punya cron/setInterval — jadi ini harus dari luar)*
- [ ] Tentukan **berapa sering** dan **berapa lama cadangan disimpan**
- [ ] Tentukan **siapa saja yang boleh memulihkan** *(pemulihan menimpa data — jangan sembarang orang)*
- [ ] Simpan salinan cadangan **di tempat lain**, bukan hanya di server yang sama
- [ ] **Latihan memulihkan** sekali sebelum rilis — jangan pertama kali saat sedang darurat

## 2.5 Pemantauan dan pemberitahuan

- [ ] Pemeriksa berkala memanggil `/healthz` *(endpoint-nya sudah ada)*
- [ ] Pemberitahuan otomatis ke lu **kalau aplikasi mati atau lambat**
      *(checklist project sendiri sudah menyebut "health/error monitoring")*
- [ ] Tempat melihat log galat *(sekarang log hanya menempel di jendela terminal)*

## 2.6 Penyimpanan rahasia

- [ ] `.env` produksi diisi lengkap (lihat Bagian 4)
- [ ] `.env` **tidak** ikut ke repo, cadangan, atau obrolan
- [ ] Tentukan siapa yang memegang rahasia itu, dan kapan diganti

## 2.7 Surel — HANYA kalau diputuskan perlu (lihat Bagian 3)

- [ ] **Sekarang aplikasi tidak mengirim surel sama sekali** — tidak ada nodemailer/sendgrid apa pun
- [ ] Reset email berjalan lewat tabel + **persetujuan admin**
- [ ] Kalau mau otomatis: baru perlu layanan surel + domain pengirim

---

# BAGIAN 3 — KEPUTUSAN YANG HARUS DIAMBIL LEBIH DULU

Bagian ini bukan belanja, tapi **menentukan** belanjanya.

- [ ] **Reset sandi:** cukup lewat persetujuan admin seperti sekarang, atau harus otomatis lewat surel?
- [ ] **PRO dijual atau tidak?** *(belum ada kode pembayaran sama sekali — tidak ada stripe/midtrans)*
      Kalau dijual: butuh penagihan, kuitansi, dan aturan batas pemakaian
- [ ] **Siapa yang mengoperasikan?** Siapa menyetujui reset, siapa menjawab sekolah, jam berapa siap
- [ ] **Kalau server mati, janji ke sekolah apa?** Berapa lama boleh mati, dan diberitahu bagaimana

---

# BAGIAN 4 — VARIABEL LINGKUNGAN PRODUKSI

Pemeriksa rilis **menolak jalan** di mode produksi kalau ini tidak lengkap.

- [ ] `BASE_URL` — alamat produksi, **wajib https**
- [ ] `COOKIE_SECURE=true`
- [ ] `BOSP_TEST_MODE` — **jangan** `true`
- [ ] `BOSP_ENFORCE_LIFETIME_QUOTA=true`
- [ ] `SUPABASE_URL`
- [ ] `SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` — **kredensial produksi**, bukan yang uji
- [ ] `DATABASE_URL` — untuk cadangan
- [ ] `PORT` — kalau tidak memakai bawaan

*Catatan: `.env.example` yang ada sekarang belum memuat `COOKIE_SECURE`, `BOSP_ENFORCE_LIFETIME_QUOTA`,
`BOSP_TEST_MODE`, maupun `DATABASE_URL`. Jadi jangan hanya menyalin dari situ.*

---

# BAGIAN 5 — BAHAYA YANG HARUS DIBERESKAN SEBELUM RILIS

- [ ] **`.env` ada di akar repo** — pastikan tidak pernah ikut terkirim/terbagi/ter-commit
- [ ] **`template/backups/` berisi sandi sekolah dalam TEKS BIASA** (cadangan pra-migrasi) —
      kalau migrasi sandi sudah dianggap beres, **hapus**
- [ ] Berkas kredensial sementara yang memuat sandi — hapus
- [ ] Pahami konsekuensi sesi di memori: **setiap kali aplikasi dijalankan ulang, semua pengguna
      harus login ulang**, dan pernah membuat satu akun terkunci sampai server dijalankan ulang
- [ ] Pastikan `/healthz` tidak membocorkan keterangan sensitif

---

# BAGIAN 6 — PENGUJIAN SEBELUM RILIS

- [ ] Jalankan `node scripts/deployment-check.js` — **wajib lulus** dengan env produksi
- [ ] Jalankan seluruh skrip uji di `scripts/` — catat lulus/gagal
- [ ] **Uji cadangan sungguhan:** buat cadangan → pulihkan ke basis data lain → pastikan isinya utuh
- [ ] **Uji satu sekolah dari awal sampai selesai** di lingkungan produksi: login → unggah PDF →
      render ke tab yang benar → Sinkron → periksa tersimpan di basis data
- [ ] Uji **login Google** memakai domain produksi
- [ ] Uji unggah berkas besar (mendekati 30 MB) dan pastikan tidak gagal karena memori
- [ ] Uji dari **telepon** — banyak sekolah akan memakai ponsel

---

# BAGIAN 7 — KESIAPAN MENGOPERASIKAN

- [ ] Daftar sekolah yang ikut rilis beserta akunnya *(rencana lu: 56 sekolah)*
- [ ] Tentukan siapa yang memasukkan data awal tiap sekolah
- [ ] Siapa yang mengurus **pembaruan template setiap periode** baru
- [ ] Jalur bantuan: sekolah menghubungi siapa, lewat apa
- [ ] Tulis satu halaman panduan singkat untuk sekolah (unggah PDF → Sinkron)
- [ ] **Rilis bertahap:** beberapa sekolah dulu, bukan 56 sekaligus

---

# BAGIAN 8 — SETELAH RILIS

- [ ] Pantau setiap hari pada minggu pertama
- [ ] Catat setiap masalah yang dilaporkan sekolah
- [ ] Periksa cadangan benar-benar terbentuk (jangan hanya merasa sudah dijadwalkan)
- [ ] Jadwalkan pembaruan template periode berikutnya

---

# YANG MASIH MENUNGGU KEPUTUSAN LU

Tiga hal ini yang paling menentukan bentuk rilisnya:

```text
1. Pilihan A atau B (Bagian 1)
2. Reset sandi: lewat persetujuan admin, atau otomatis lewat surel?
3. PRO dijual atau tidak?
```

Begitu ketiganya dijawab, sisa daftar ini bisa dikerjakan berurutan tanpa ada yang menggantung.

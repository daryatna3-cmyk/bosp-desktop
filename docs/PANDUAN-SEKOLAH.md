# PANDUAN SEKOLAH — pindah ke halaman web

> **Diperbarui 2026-09-22.** Panduan untuk sekolah **bukan lagi dokumen di sini**, melainkan
> **halaman web di dalam aplikasi**: **`public/panduan.html`** → dibuka di
> **`https://kertas-kerja.my.id/panduan.html`**.

## Kenapa dipindah

Pemilik mengira panduan ini akan dibuat sebagai **halaman di web** — dan itu memang lebih tepat:
sekolah cukup dikirimi **satu tautan**, tidak perlu berkas. Halaman statis di `public/` juga
**tidak menyentuh `server.js`** (zona beku) — sama polanya dengan `/privacy.html` dan `/terms.html`
yang sudah jalan.

## ATURAN: satu sumber saja

**`public/panduan.html` adalah SATU-SATUNYA sumber panduan sekolah.** Berkas `.md` ini **sengaja
tidak lagi memuat isinya**, supaya tidak ada dua salinan yang bisa saling bertentangan — persis
penyakit yang sedang kita bereskan di dokumen lain.

Kalau panduan perlu diubah: **ubah `public/panduan.html`**, lalu unggah ulang. Jangan menyalin
isinya ke sini.

## Isi halaman itu (ringkas, untuk memudahkan pencarian)

1. Masuk ke aplikasi (Username + Password, atau Login dengan Google)
2. **Belum punya akun — buat sendiri lewat verifikasi:** klik tulisan *"Belum punya akun? Hubungi
   administrator"* di bawah tombol **Masuk** → isi **NPSN** → **Cek Data** → periksa **Data Sekolah**
   (sesuai Dapodik) → lengkapi **Kepala Sekolah** & **Bendahara Sekolah** → isi **Email/Username** +
   **Password** (acak otomatis, boleh diganti, min. 6 karakter) → **Simpan**
3. Alur kerja harian: pilih tab → unggah PDF (**batas 30 MB**) → **Review PDF** → **Sinkron** →
   unduh Excel lewat tab **UNDUH**
   - ⚠️ **Nama tabnya `RKAS`, bukan `ARKAS`.** Sumber label di `public/index.html` masih menulis
     `ARKAS`, tetapi `public/app.js:2278` **mengganti tulisan itu menjadi `RKAS` saat aplikasi
     berjalan** — jadi yang dilihat sekolah adalah **RKAS**. Jangan menyalin label mentah dari
     `index.html` untuk panduan.
   - ⚠️ **Sinkron = cukup SEKALI** untuk tiap data baru. **Jangan** menulis "Sinkron sebelum
     menutup aplikasi" — itu terbaca sebagai perintah mengklik Sinkron setiap kali menutup, dan
     bisa mengubah data yang sudah benar. Perbaikan hanya bila **diminta admin**. Menekan Sinkron
     berulang dengan data berbeda berbahaya karena **kunci penguncian hanya ada di akun admin
     kabupaten**. (Ditegaskan pemilik 2026-09-22.)
4. Yang perlu diingat: satu semester sekaligus · **Sinkron cukup SEKALI** untuk tiap data baru (jangan
   diulang dengan data yang berbeda) · jangan unggah berulang · datamu hanya untuk sekolahmu
5. Kalau ada kendala: hubungi **admin kecamatan** dengan lima hal yang disiapkan

## Tampilan

Halaman itu bergaya **3D dengan aset aplikasi sendiri** — *tidak* membuat ikon baru. Gambarnya
diambil dari pustaka yang sudah dipakai aplikasi (`/ref-assets/…`, disajikan dari `sample/ref`):
ikon 3D per langkah dan ikon peringatan.

**Logonya memakai `/icons/logo.png`** — berkas yang **sama persis** dengan yang dipakai halaman
login dan aplikasi (terbukti identik dengan `sample/ref/logo Asli.png`, hash `6efc7d4c…`).
⚠️ **Jangan** memakai `/ref-assets/logo Asli.png`: berkas itu **tidak ada di server**, jadi akan 404.

**Dua gambar contoh** disisipkan supaya sekolah tidak menebak-nebak — **berdampingan dengan teks**
(bukan di bawahnya), dengan ukuran yang disesuaikan tinggi teksnya:

| Berkas | Asalnya | Ditampilkan |
|---|---|---|
| `/panduan/sesi-login.png` | `sample/ref/SESI LOGIN.png` | **140 px** (kelas `figure sm`) |
| `/panduan/sesi-verifikasi.png` | `sample/ref/SESI VERIFIKASI.png` | **260 px** (kelas `figure lg`) |

⚠️ **Asal gambarnya 6,0 MB dan 8,7 MB — terlalu berat untuk HP sekolah**, jadi diperkecil ke lebar
**440 px**: hasilnya **348 KB** dan **355 KB** (4–6% dari asli). Kalau mengganti gambar, perkecil
juga.

⚠️ **Jangan memakai `/panduan/contoh-halaman-masuk.webp` lagi** — gambar lama itu (dibuat agen)
memperlihatkan **username akun admin** di kolom Username. Gambar itu **sudah dikeluarkan dari web**
2026-09-22; sumbernya diganti gambar dari pemilik yang kolomnya masih placeholder kosong.

Banner ilustrasi gedung **sudah dihapus** 2026-09-22 atas permintaan pemilik, dan bagian
"Yang perlu diingat" disusun **satu kolom memanjang** (dulu banyak kolom sehingga menyisakan
ruang kosong).
Sudah diuji pada lebar **1440 px** dan **390 px**: **25 gambar · 0 gagal**, tanpa guliran mendatar,
tanpa teks terpotong, dan bisa dicetak rapi (**Ctrl+P**). Ruang kosong di dalam kartu terukur
**≈60 px** (bagian 1) dan **≈38 px** (bagian 2) per sisi.

**Label tombol di halaman itu diambil dari `public/index.html`** — bukan dikira-kira: *Masuk* ·
*Login dengan Google* · *Cek Data* · *Simpan* · ikon *Sinkron* (`#btn-sync`) · *Review PDF* ·
*Unggah file PDF BKU atau BHP*.

## Perubahan 2026-09-22 (permintaan pemilik, dijalankan 22 Sep)

1. **Pemasangan gambar diluruskan.** `transform:perspective(900px) rotateY(-6deg)` pada `.figure`
   **dihapus** — gambar kini lurus. Kemiringan lembut kartu (`--lift` = `rotateX(1.3deg)` pada
   `.hero`/`.card`/`.step`/`.flow-step`/`.note`) **sengaja dibiarkan**: itu bukan gambar, dan
   pemilik memang minta halaman tetap terasa 3D.
2. **Gambar bisa diklik → tampil besar di tengah.** Lightbox **tanpa pustaka luar** (harus tetap
   jalan di HP sekolah tanpa akses CDN): 2 gambar sesi diberi `data-zoom` + `tabindex`/`role=button`,
   lapisan `.zoombar` + skrip kecil di dalam `panduan.html` sendiri. Tutup lewat tombol ×, klik latar,
   atau `Esc`. Batas ukuran `min(838px, 96vw)`.
   - **Ada DUA ukuran berkas — jangan tertukar.** Yang tampil di dalam teks tetap **440 px**
     (**340 KB** & **347 KB**, ikut terunduh saat halaman dibuka); yang dipakai **saat gambar diklik**
     adalah berkas besar **838 px**: **`/panduan/sesi-login-besar.webp`** (**79,6 KB**, 838×1112)
     dan **`/panduan/sesi-verifikasi-besar.webp`** (**122,3 KB**, 838×1011) — **hanya diunduh saat
     diklik**, jadi halaman tidak menjadi berat. Batas tampil `min(838px, 96vw)` dan `92vh`.
     Keempat berkas gambar ada di **satu folder `/panduan/`** (folder sementara `/panduan-besar/`
     sudah dihapus 2026-09-22).
   - ⚠️ **Kalau mengganti gambar: berkas baru TIDAK bisa ditulis tanpa `sudo`.** Folder
     `/srv/bosp/public/panduan/` milik user `bosp` mode **755**, sedangkan `/srv/bosp/public/` mode
     **777**. Pagar keamanan agen menolak perintah `sudo`, jadi untuk **menambah** berkas baru di
     `/panduan/` pemilik harus menjalankan sendiri satu baris, mis.
     `sudo install -o bosp -g bosp -m 644 <berkas-baru> /srv/bosp/public/panduan/`. Mengganti isi
     `panduan.html` sendiri tetap bisa dilakukan agen (folder induknya 777) — tetapi pemilik berkasnya
     akan berubah menjadi `daryatna`, kembalikan dengan `sudo chown bosp:bosp /srv/bosp/public/panduan.html`.
3. **Tiga kalimat diganti** dengan kata-kata pemilik: kotak **"Perhatikan"** · langkah **"Unggah
   berkas PDF"** (menyebut tab **RKAS, BKU dan BHP** + batas 30 MB per berkas) · langkah **"Periksa
   dulu — jangan langsung menyimpan"**.
   - ⚠️ **Label wajib dicek ke aplikasi, bukan disalin dari teks mana pun.** Dua koreksi nyata:
     *"Email Baru"* (`index.html:277`) hanyalah judul bagian, yang **diklik** sekolah adalah tautan
     **"Lupa email akun sekolah?"** (`index.html:122`); dan tombol unggah tertulis `Ganti PDF` di
     `index.html:533` tetapi **`app.js:2440` menggantinya menjadi `Pilih PDF` saat berjalan** — jadi
     tombol itu sengaja **tidak disebut namanya** di panduan sampai bunyinya dipastikan.

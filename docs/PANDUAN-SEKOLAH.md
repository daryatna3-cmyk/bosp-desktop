# PANDUAN SEKOLAH — pindah ke halaman web

> **Diperbarui 2026-09-21.** Panduan untuk sekolah **bukan lagi dokumen di sini**, melainkan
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
4. Yang perlu diingat: satu semester sekaligus · selalu Sinkron sebelum menutup · jangan unggah berulang
5. Kalau ada kendala: hubungi **admin kecamatan** dengan lima hal yang disiapkan

## Tampilan

Halaman itu bergaya **3D dengan aset aplikasi sendiri** — *tidak* membuat ikon baru. Gambarnya
diambil dari pustaka yang sudah dipakai aplikasi (`/ref-assets/…`, disajikan dari `sample/ref`):
logo, ikon 3D per langkah, ikon peringatan, dan **ilustrasi sekolah sebagai banner lebar** di bawah
judul. Sudah diuji tampilannya pada lebar **1440 px** dan **390 px**: 24 gambar, **0 gagal**,
tanpa guliran mendatar, tanpa teks terpotong, dan bisa dicetak rapi (**Ctrl+P**).

**Label tombol di halaman itu diambil dari `public/index.html`** — bukan dikira-kira: *Masuk* ·
*Login dengan Google* · *Cek Data* · *Simpan* · ikon *Sinkron* (`#btn-sync`) · *Review PDF* ·
*Unggah file PDF BKU atau BHP*.

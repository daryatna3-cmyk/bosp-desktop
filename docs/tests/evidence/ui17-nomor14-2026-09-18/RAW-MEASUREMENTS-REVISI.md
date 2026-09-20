# RAW MEASUREMENTS (REVISI) — Tata Letak Baris Judul UI-17

- Tanggal: **2026-09-18** (revisi setelah koreksi kedua)
- Lingkungan: aplikasi lokal `http://localhost:3000` — server milik pemilik, uptime 3,8 jam, `healthz` 200
- Akun: Admin Kecamatan Purwadadi
- Cara: peramban Chrome (sesi pemilik), hard reload sebelum setiap pengukuran

## Kenapa ada revisi

Pengukuran pertama (`RAW-MEASUREMENTS.md`) memakai **patokan yang salah**: `rightGap` diukur terhadap
`.editor-title-row`, bukan terhadap tepi kanan kepala halaman. Nilai `0.0` itu benar secara teknis,
tetapi baris itu hanya selebar blok judul — jadi kotak pencarian tetap **berhenti di tengah halaman**.
Ini yang dilihat pemilik.

## Perubahan kedua (yang diukur di sini)

`#editor-regional-school-select` dipindahkan menjadi **anak langsung `.editor-head-row`** (anak terakhir,
sesudah `#editor-import-slot`) di `public/index.html`; aturan `justify-content: space-between` yang
sempat saya tambahkan ke `.editor-title-row` **dikembalikan ke bentuk asal**. Posisi kanan sekarang
datang dari `justify-content: space-between` milik `.editor-head-row` yang memang sudah ada.

## Hasil yang sudah terverifikasi (lewat screenshot)

| Lebar | Modul | Berkas | Hasil |
|---|---|---|---|
| 1920 | BKU | `bku-1920-revisi.png` | ✅ kolom pencarian menempel **tepi kanan** area konten, sebaris dengan judul |
| 1440 | BKU | `bku-1440-revisi.png`, `bku-1440-revisi-head-kanan.png` | ✅ idem — potongan kepala halaman menampilkan kotak di tepi kanan |
| 1440 | BHP | `bhp-1440-revisi.png`, `bhp-1440-revisi-head-kanan.png` | ✅ idem |
| 600 | BKU | `bku-600-revisi.png` | ✅ kolom pencarian **turun ke barisnya sendiri** di bawah judul, lebar penuh, judul tidak tertimpa |
| 900, 800, 375 | BKU & BHP | `bku-<lebar>-revisi.png`, `bhp-<lebar>-revisi.png` | 📄 tersimpan; **belum saya periksa satu per satu** |

## Yang BELUM terverifikasi — jangan dianggap beres

- **Angka mentah tidak tersimpan.** Agen pengukur mati di tengah jalan karena galat jaringan/proxy pada
  2026-09-18 17.47 (pesan terakhir: *"The network request failed. Please check your network connection or
  proxy and try again."*). Yang belum tercatat: `rightGapHead`, `rightGapPage`, `scrollWidth/clientWidth`,
  serta sweep viewer (BA REKON / LAM BA REKON / SPTJM pada 1440 & 375).
- Skrip ukur yang sempat dibuat sebelum mati: `measure-ui17-revisi.js`, `measure-ui17-revisi-v2.js`
  (ada di folder ini).
- Screenshot 375 px untuk BKU & BHP **ada**, tetapi belum diperiksa.

## Kesimpulan

- Permintaan **"kolom pencarian dipindah ke kanan"** → **TERPENUHI secara visual** pada 1920 & 1440 px,
  dan **turun ke baris sendiri** pada ≤600 px tanpa menumpuk judul.
- **Angka pendukung menyusul** bila pengukuran diulang saat peramban pemilik bebas.

# Menandatangani Installer (menghilangkan peringatan SmartScreen)

Status 2026-12-11: **belum bisa dikerjakan** — belum ada sertifikat. Build 3.1.2
terbukti belum ditandatangani (`node scripts/cek-tanda-tangan.js`), jadi guru masih
melihat "Windows melindungi PC Anda" dan harus memilih **More info → Run anyway**.

Kenapa begini: tanda tangan digital bukan pengaturan yang bisa dinyalakan di kode.
Yang dibutuhkan adalah **identitas penerbit yang diverifikasi pihak ketiga**
(certificate authority), dan itu berbayar serta butuh berkas identitas pemilik.

## Pilihan jalur

| Jalur | Yang harus disiapkan | Catatan |
| --- | --- | --- |
| **OV/EV certificate** (mis. Sectigo, DigiCert, GlobalSign lewat reseller lokal) | KTP/akta/NIB usaha, verifikasi telepon/email domain, kunci privat `.pfx` | EV butuh token USB; OV kadang bisa tanpa token. Perkiraan biaya di `docs/RENCANA-APLIKASI-DESKTOP.md`: ±Rp3–6 juta/tahun — harga terbaru harus dikonfirmasi ke penerbit. |
| **Azure Trusted Signing** | Langganan Azure + verifikasi identitas (perusahaan atau perorangan, tergantung kelayakan) | Tidak perlu token USB, tanda tangan dilakukan di cloud. Rincian harga & kelayakan cek dokumentasi Microsoft. |

Sertifikat **self-signed tidak menolong**: Windows tetap menampilkan penerbit tak
dikenal, dan justru lebih mencurigakan.

## Kalau sertifikatnya sudah ada

electron-builder membaca dua variabel lingkungan ini tanpa perubahan kode:

```
$env:CSC_LINK = "D:\kunci\bosp-signing.pfx"     # atau isi base64 dari .pfx
$env:CSC_KEY_PASSWORD = "<sandi pfx>"
npm run dist
node scripts/cek-tanda-tangan.js
```

`cek-tanda-tangan.js` harus berakhir dengan `Status : Valid` dan menyebut nama
penerbit. Kalau masih `NotSigned`, berarti variabelnya tidak terbaca proses build —
bukan masalah installernya.

Untuk EV yang memakai token USB, electron-builder perlu `win.signtoolOptions` dan
custom signing hook; itu belum dipasang di repo ini karena sertifikatnya belum ada.
Jangan memasang konfigurasi itu berdasarkan tebakan — pasang setelah tokennya ada
dan sudah dicoba sekali dengan `signtool sign /debug`.

## Selama belum ditandatangani

- Halaman unduhan sebaiknya menyebut bahwa peringatan itu muncul karena penerbit
  belum membeli sertifikat, bukan karena berkasnya berbahaya (`DESKTOP-OFFLINE.md`
  sudah memuat langkah **More info → Run anyway**).
- Jangan menambahkan trik "bypass SmartScreen" ke installer: memalsukan reputasi
  lebih berbahaya daripada peringatan aslinya.

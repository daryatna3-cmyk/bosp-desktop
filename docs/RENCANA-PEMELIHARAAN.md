# Rencana pemeliharaan

Daftar ini berasal dari 9 saran pemeliharaan yang disetujui pemilik pada 2026-12-06.
Tujuannya satu: tidak ada catatan yang tertinggal. Setiap butir punya status, alasan,
dan cara memakainya — bukan sekadar daftar keinginan.

Aturan main: **rilis baru (build + unggah) baru dilakukan kalau semua butir yang masih
terbuka sudah beres dan tidak ada catatan tertinggal.** Jadi menambah butir di sini
berarti menunda rilis berikutnya; jangan mencatat hal yang tidak akan dikerjakan.

Butir 4 (code signing) dibatalkan atas keputusan pemilik 2026-12-06 — tidak dihitung
sebagai penghalang rilis.

## 1. Skrip verifikasi rilis — SELESAI

`scripts/verifikasi-rilis.js` (`npm run rilis:cek`). Memeriksa dari sisi publik, persis
seperti aplikasi pengguna: manifest di `releases/latest/download/latest.json` bisa diambil,
isi manifest lengkap, versi cocok, URL installer https dan namanya sesuai versi, installer
di URL itu benar-benar ada (HTTP 200, ukuran wajar), sha256 manifest = sha256 berkas, ukuran
di server = ukuran lokal, dan catatan rilis bisa diurai jadi judul + butir.

Alasan: v3.0.20 terbit dengan manifest yang menunjuk `kertas-kerja.my.id` — hosting mati.
Manifest sah, installer tidak ada, dan tidak ada pemeriksaan yang menangkapnya. Pengguna
melihat "Pembaruan gagal: connect ETIMEDOUT".

Cara pakai setelah mengunggah aset rilis:

```
npm run rilis:cek -- --versi 3.0.21
npm run rilis:cek -- --versi 3.0.21 --tanpa-exe   (kalau installer lokal sudah dibuang)
```

Diuji oleh `scripts/test-verifikasi-rilis.js` (16 pemeriksaan, server lokal, tanpa internet):
sehat, installer 404, sha256 salah, catatan kosong, versi berbeda, `--tanpa-exe`, dan
server mati.

## 2. CI di GitHub Actions — SIAP, MENUNGGU IZIN TOKEN

Berkasnya sudah ada di pohon kerja dan sudah diuji lokal, tetapi **belum bisa didorong**:
GitHub menolak commit yang membuat `.github/workflows/*` bila token tidak punya cakupan
`workflow` (token sekarang: `gist`, `read:org`, `repo`). Untuk mengaktifkannya, jalankan
sekali di laptop:

```
gh auth refresh -s workflow
```

lalu dorong berkas `.github/workflows/uji.yml` dan `.github/workflows/verifikasi-rilis.yml`
(tidak perlu diubah isinya).

- `.github/workflows/uji.yml` — setiap dorongan ke `desktop-offline` dan setiap pull request:
  zona beku, `node --check` berkas utama, lalu seluruh uji kontrak.
- `scripts/uji-semua.js` (`npm run uji:semua`) — penyapu uji portabel, pengganti
  `temp/sapu-semua.ps1` yang hanya ada di laptop dan kolom ringkasannya pernah menyesatkan.
  Bisa dipakai lokal: `node scripts/uji-semua.js --hanya pembaruan` atau
  `--lewati pembaruan,verifikasi` atau `--verbose`.

Alasan: sebelumnya nol otomasi. Pemeriksaan yang sudah basi (bentuk dialog pembaruan
berubah, tetapi uji masih mencari `dialog.showMessageBox`) hanya ketahuan kalau seseorang
kebetulan menjalankan uji itu.

## 3. Update diferensial (blockmap) — BELUM

Installer 215,8 MB dan setiap pembaruan mengunduh seluruhnya. electron-builder sudah
menghasilkan `BOSP-Setup-<versi>.exe.blockmap`, tetapi belum dipakai karena pengunduh kita
sendiri (`lib/updater.js`). Kalau pindah ke `electron-updater`, unduhan biasanya turun ke
5–20 MB. Perlu uji di satu perangkat lebih dulu; jangan digabung dengan rilis darurat.

## 4. Code signing — DIBATALKAN (keputusan pemilik 2026-12-06)

Alasan asalnya tetap berlaku: tanpa sertifikat, setiap guru melihat "Windows melindungi
PC Anda" dan harus memilih More info → Run anyway. Tetapi sertifikat OV berbayar tahunan
dan pemilik memutuskan melewatinya. **Jangan dikerjakan lagi** kecuali diminta ulang.

Yang bisa dilakukan tanpa sertifikat: menyebutkan di halaman unduhan bahwa peringatan itu
muncul karena penerbit belum membeli sertifikat, bukan karena berkasnya berbahaya.

## 5. Kanal rilis + kembali ke versi sebelumnya — BELUM

Sekarang semua pengguna selalu mendapat versi terbaru; kalau versi itu bermasalah, tidak ada
jalan pulang. Rencana: tambah `channel` dan `minimum` di `latest.json`, dan tombol
"pasang versi sebelumnya" yang memakai pemasang lama (kebijakan retensi 2 versi sudah
menyediakan berkasnya).

## 6. Pangkas ukuran installer (asar) — BELUM

`asar: false` di `package.json` membuat ribuan berkas kecil ikut terpasang; log build
sendiri memperingatkan ini. Mengaktifkan asar mengecilkan ukuran, mempercepat pemasangan,
dan menyulitkan orang mengubah kode aplikasi. Perlu daftar `asarUnpack` untuk berkas yang
harus tetap di luar (templat, pdfjs).

## 7. Kelola Akun: aksi massal + audit — BELUM

Untuk kecamatan dengan 30+ sekolah, menyetujui satu per satu melelahkan. Rencana: tombol
"setujui semua yang menunggu" / "aktifkan semua", dan tampilan `audit_log` per wilayah.

## 8. Backup yang diuji, bukan cuma dibuat — SELESAI

`lib/cek-backup.js` memeriksa cadangan yang sudah ada dengan tiga tingkat:

- `periksaCadangan(dir)` — `manifest.json` cocok dengan berkas (ukuran `bosp.db`, daftar
  berkas data tidak ada yang hilang), `PRAGMA integrity_check`, `PRAGMA foreign_key_check`,
  jumlah tabel/baris masuk akal, dan tabel yang dicatat manifest benar-benar ada.
- `periksaSemua()` — semua cadangan yang tersimpan.
- `ujiPulihkan()` — memulihkan sungguhan ke folder sementara lalu memeriksanya, lalu
  folder itu dibuang. Ini yang membuktikan cadangan bisa dipakai, bukan cuma tidak rusak.

`runBackup` sekarang memeriksa hasil tulisannya SENDIRI: kalau cacat, hasilnya
`ok: false` dengan alasan `CADANGAN_RUSAK: …` dan dicatat di log, bukan dilaporkan
"cadangan dibuat" seolah aman.

Perintah:

```
npm run backup:cek                        # cadangan terbaru
npm run backup:cek -- --semua             # semua cadangan (cepat, hanya membaca)
npm run backup:cek -- --semua --uji-pulihkan   # semua + pemulihan sungguhan
npm run backup:sekarang                   # buat cadangan baru di luar jadwal
```

Diuji `scripts/test-cek-backup.js` (24 pemeriksaan): cadangan sehat lolos, berkas rusak
terdeteksi, ukuran manifest tidak cocok terdeteksi, berkas data hilang terdeteksi,
pemulihan mengembalikan tabel+baris, folder sementara dibuang, dan `runBackup` menolak
mengaku sukses bila pemeriksaan gagal.

Hasil pada mesin ini (2026-12-06): 7 cadangan diperiksa, semuanya utuh; 7 uji pemulihan
lulus (16 tabel · 27.501 baris pada cadangan terbaru).

Catatan perbaikan kecil yang ikut: `manifest.json` dulu mencatat berkas di subfolder
tanpa nama foldernya (`contoh.txt`, bukan `kwitansi/contoh.txt`), sehingga daftar itu
tidak bisa dipakai memeriksa kelengkapan. Sekarang jalurnya relatif terhadap folder
`data` cadangan. Cadangan LAMA tetap terbaca karena pemeriksa mencocokkan nama berkas
sebagai cadangan terakhir.

## 9. Kirim laporan masalah dari dalam aplikasi — BELUM

Sekarang penelusuran masalah bergantung pengguna mengirim berkas `.zip` hasil
`ekspor-diagnostik` secara manual. Rencana: satu tombol yang mengunggah paket itu dan
memberi kode tiket.

---

## Ritual rilis (setelah semua butir di atas selesai)

```
npm run uji:semua                 # seluruh uji harus LULUS
npm run zona-beku                 # harus mencetak ZONA BEKU UTUH
# naikkan versi + tulis docs/rilis/v<versi>.md
npx electron-builder --win nsis --publish never
node scripts/siapkan-rilis.js --exe "dist\BOSP-Setup-<versi>.exe" --versi <versi> --tanpa-salin
gh release create v<versi> "dist\BOSP-Setup-<versi>.exe" "rilis\latest.json" --notes-file docs\rilis\v<versi>.md
npm run rilis:cek -- --versi <versi>     # WAJIB: buktikan unduhan hidup
node scripts/bersihkan-pemasang.js --jalankan --hapus   # sisakan 2 versi
```

`npm run rilis:cek` adalah langkah yang paling mudah terlupa dan paling mahal akibatnya:
tanpa langkah itu, rilis bisa terbit sementara semua pengguna gagal memperbarui.

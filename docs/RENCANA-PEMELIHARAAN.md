# Rencana pemeliharaan

Daftar ini berasal dari 9 saran pemeliharaan yang disetujui pemilik pada 2026-12-06.
Tujuannya satu: tidak ada catatan yang tertinggal. Setiap butir punya status, alasan,
dan cara memakainya — bukan sekadar daftar keinginan.

Aturan main: **rilis baru (build + unggah) baru dilakukan kalau semua butir yang masih
terbuka sudah beres dan tidak ada catatan tertinggal.** Jadi menambah butir di sini
berarti menunda rilis berikutnya; jangan mencatat hal yang tidak akan dikerjakan.

Butir 4 (code signing) dibatalkan atas keputusan pemilik 2026-12-06 — tidak dihitung
sebagai penghalang rilis.

Butir 3 (update diferensial) dilewati atas keputusan pemilik 2026-12-06 ("lewat saja dulu")
— juga tidak dihitung sebagai penghalang rilis. Alasannya ada di butir 3.

**Keadaan 2026-12-06 malam: 7 dari 9 butir SELESAI, 1 dibatalkan, 1 dilewati. Tidak ada
butir terbuka — rilis boleh jalan.**

## 1. Skrip verifikasi rilis — SELESAI

`scripts/verifikasi-rilis.js` (`npm run rilis:cek`). Memeriksa dari sisi publik, persis
seperti aplikasi pengguna: manifest di `releases/latest/download/latest.json` bisa diambil,
isi manifest lengkap, versi cocok, URL installer https dan namanya sesuai versi, installer
di URL itu benar-benar ada (HTTP 200, ukuran wajar), sha256 manifest = sha256 berkas, ukuran
di server = ukuran lokal, dan catatan rilis bisa diurai jadi judul + butir. Sejak item 5,
kunci opsional `channel` / `minimum` / `sebelumnya` juga diperiksa bila ada.

Alasan: v3.0.20 terbit dengan manifest yang menunjuk `kertas-kerja.my.id` — hosting mati.
Manifest sah, installer tidak ada, dan tidak ada pemeriksaan yang menangkapnya. Pengguna
melihat "Pembaruan gagal: connect ETIMEDOUT".

```
npm run rilis:cek -- --versi 3.0.21
npm run rilis:cek -- --versi 3.0.21 --tanpa-exe
```

Diuji `scripts/test-verifikasi-rilis.js` (16 pemeriksaan, server lokal, tanpa internet).

## 2. CI di GitHub Actions — SELESAI

`.github/workflows/uji.yml` berjalan pada setiap dorongan ke `desktop-offline` dan setiap
pull request: zona beku, `node --check` berkas utama, lalu seluruh uji kontrak lewat
`scripts/uji-semua.js`.

Berkas workflow dikelola lewat web GitHub: token `gh` di laptop ini hanya punya cakupan
`gist`, `read:org`, `repo` — tanpa `workflow`, sehingga dorongan yang membuat atau
mengubah `.github/workflows/*` ditolak. Untuk mengubahnya: sunting langsung di GitHub,
atau jalankan sekali `gh auth refresh -s workflow` (butuh `git` di PATH).

**Yang membuat CI merah bukan kode, melainkan bahan yang memang privat.** Sejak awal
`.gitignore` mengecualikan `sample/*.pdf` dan `seed/bosp.db` karena berisi dokumen sekolah
NYATA (nama sekolah, angka anggaran). Di klon baru berkas itu tidak ada, sehingga:

- `template/current.xlsx` (workbook hidup) — delapan uji membacanya langsung. Sekarang
  `scripts/_fixture.js` menyediakan salinan dari template induk yang ikut repo.
- `sample/*.pdf` — `test-api-flow`, `test-isolation`, `test-desktop-golden` menyatakan
  **DILEWATI** dengan alasan, bukan gagal. Bagian WIRING tetap berjalan.
- `seed/bosp.db` — `test-data-awal-installer` menjalankan WIRING, bagian FUNGSI DILEWATI.
- `%APPDATA%\BOSP\data\bosp.db` yang dibuat uji lain (tanpa master kecamatan) —
  `test-rekap-admin-bank-scope` DILEWATI, bukan digagalkan.

Aturan privasi tidak dilonggarkan: bahan itu tetap tidak boleh masuk repo.

`scripts/uji-semua.js` (`npm run uji:semua`) — penyapu uji portabel, pengganti
`temp/sapu-semua.ps1` yang hanya ada di laptop dan kolom ringkasannya pernah menyesatkan.
Flag: `--hanya`, `--lewati`, `--semua`, `--verbose`.

## 3. Update diferensial (blockmap) — DILEWATI (keputusan pemilik 2026-12-06)

Pemilik memilih "lewat saja dulu". Butir ini **tidak menghalangi rilis** dan tidak boleh
dikerjakan setengah jalan. Bila nanti diambil lagi, mulai dari catatan di bawah.

Installer 215,8 MB dan setiap pembaruan mengunduh seluruhnya. `electron-builder` sudah
menghasilkan `BOSP-Setup-<versi>.exe.blockmap`, tetapi belum dipakai karena pengunduh kita
sendiri (`lib/updater.js`).

**Kenapa belum dikerjakan:** satu-satunya jalan yang benar adalah pindah ke
`electron-updater`, dan itu mengganti seluruh alur pembaruan yang sekarang sudah bekerja
(popup di dalam halaman, `lib/catatan-rilis.js`, verifikasi sha256 sendiri, jalur pemasangan
`lib/pasang-ui.ps1`, penanda `--force-run`). Perubahan sebesar itu **wajib diuji di satu
perangkat lebih dulu dengan rilis sungguhan** — tidak bisa dibuktikan dari uji unit, dan
tidak boleh digabung dengan rilis biasa. Menggantinya tanpa uji perangkat berisiko membuat
semua pengguna gagal memperbarui, persis kegagalan yang baru saja diperbaiki.

Langkah aman bila nanti dikerjakan: terbitkan satu rilis uji di kanal `beta` (item 5 sudah
menyediakan kanalnya), pasang di satu laptop, lalu ukur unduhan dan pemasangannya sebelum
kanal `stable` disentuh.

## 4. Code signing — DIBATALKAN 2026-12-06, DIBUKA LAGI 2026-12-11 (menunggu sertifikat)

Tanpa sertifikat, setiap guru melihat "Windows melindungi PC Anda" dan harus memilih
More info → Run anyway. Sertifikat OV berbayar tahunan dan pemilik memutuskan melewatinya
pada 2026-12-06. Pada 2026-12-11 pemilik meminta dikerjakan lagi, tetapi **belum ada
sertifikat**, jadi tidak ada yang bisa ditandatangani: build 3.1.2 masih `NotSigned`
(dibuktikan `node scripts/cek-tanda-tangan.js`). Langkah yang sudah disiapkan ada di
`docs/PENANDATANGANAN-INSTALLER.md`; pekerjaan baru bisa lanjut setelah `.pfx` atau akun
Azure Trusted Signing tersedia.

Yang bisa dilakukan tanpa sertifikat: menyebutkan di halaman unduhan bahwa peringatan itu
muncul karena penerbit belum membeli sertifikat, bukan karena berkasnya berbahaya.

## 5. Kanal rilis + kembali ke versi sebelumnya — SELESAI

Manifest sekarang boleh memuat tiga kunci tambahan, semuanya opsional supaya rilis lama
tetap terbaca:

| Kunci | Arti |
| --- | --- |
| `channel` | `stable` atau `beta`. Perangkat hanya menerima kanalnya sendiri; manifest tanpa kunci ini dianggap `stable`. |
| `minimum` | Versi terendah yang masih didukung. Di bawahnya pembaruan **wajib**: "Nanti" tidak dihormati dan kotak tawaran hanya punya satu tombol. |
| `sebelumnya` | `{ version, url, sha256 }` — installer versi sebelumnya untuk menu **Aplikasi → Pasang Versi Sebelumnya…** |

Kanal perangkat dibaca dari `BOSP_KANAL` (diagnosa) lalu `channel` di `update.json`.
Alur "kembali ke versi sebelumnya" mengunduh, memverifikasi sha256, lalu memakai jalur
pemasangan yang sama seperti pembaruan biasa. Data, template, dan hasil unduhan tidak
disentuh.

`scripts/siapkan-rilis.js` menulis kunci itu dan menolak kombinasi salah: kanal asing,
`--minimum` di atas versi yang dirilis, `--sebelumnya` tanpa sha256, atau `--sebelumnya`
yang sama dengan versi rilis.

Diuji `scripts/test-kanal-rilis.js` (36 pemeriksaan, server manifest lokal).

## 6. Pangkas ukuran installer (asar) — SELESAI

`asar: true` dengan `asarUnpack` untuk `node_modules/pdfjs-dist/**` (worker-nya ditunjuk
lewat jalur berkas biasa, bukan jalur di dalam arsip), `seed/**`, dan `template/**`.

Tiga hal yang ikut rusak kalau asar dinyalakan tanpa penyesuaian — semuanya diperbaiki:

1. `resolveResourceRoot` memaksa `resources\app`, folder yang tidak ada lagi. Sekarang
   memakai jalur bundel (`app.asar`) bila folder itu tidak ada.
2. Proses server di-`spawn` dengan `cwd` di dalam `app.asar`; Windows menolak folder itu
   sebagai cwd, jadi server tidak pernah siap dan jendela menggantung. Sekarang cwd memakai
   folder induk, dan kegagalan spawn dicatat.
3. Menu **Backup Sekarang** menjalankan `scripts/backup-now.js` padahal `build.files`
   memuat `!scripts/**` — menu itu tidak pernah bekerja pada aplikasi terpasang. Sekarang
   cadangan dibuat di dalam proses lewat `lib/local-backup`.

`scripts/uji-paket.js` (23 pemeriksaan pada build `--dir`) mengenali `app.asar` maupun
`resources/app`, memeriksa hasil `asarUnpack`, dan membuktikan mesin pembaca PDF benar-benar
dimuat dari dalam paket. Dijaga juga oleh `scripts/test-asar-paket.js` (17 pemeriksaan).

## 7. Kelola Akun: aksi massal + audit — SELESAI

- `POST /api/kecamatan/pengajuan/setujui-massal` — setujui semua yang menunggu
- `POST /api/kecamatan/akun/aktif-massal` — aktifkan semua yang nonaktif
- `GET /api/kecamatan/audit-log` — jejak audit wilayah sendiri

Batas wilayah tetap dari sesi: sasaran selalu berasal dari `daftarAkun(user.kecamatanId)`,
tidak ada id dari badan permintaan, dan setiap item dicek ulang. Satu item gagal tidak
menggagalkan permintaan: hasil per sekolah `{ ok, code }` + jumlah berhasil/gagal/sisa, dan
setiap item menulis satu jejak audit. Batas 200 item per permintaan.

Di panel Kelola Akun ada tiga tombol baru: **Setujui Semua yang Menunggu**,
**Aktifkan Semua**, dan **Jejak Audit Wilayah**. `public/style.css` dan `public/index.html`
tidak disentuh (zona beku utuh).

Diuji `scripts/test-akun-massal.js` (33 pemeriksaan).

## 8. Backup yang diuji, bukan cuma dibuat — SELESAI

`lib/cek-backup.js` memeriksa cadangan yang sudah ada dengan tiga tingkat:
`periksaCadangan(dir)` (manifest vs berkas, `PRAGMA integrity_check`,
`PRAGMA foreign_key_check`, jumlah tabel/baris, tabel yang dicatat manifest benar-benar ada),
`periksaSemua()`, dan `ujiPulihkan()` (memulihkan sungguhan ke folder sementara lalu
membuangnya). `runBackup` memeriksa hasil tulisannya SENDIRI: kalau cacat, hasilnya
`ok: false` dengan `CADANGAN_RUSAK: …`, bukan laporan sukses palsu.

```
npm run backup:cek                        # cadangan terbaru
npm run backup:cek -- --semua             # semua cadangan
npm run backup:cek -- --semua --uji-pulihkan
npm run backup:sekarang
```

Diuji `scripts/test-cek-backup.js` (24 pemeriksaan). Catatan perbaikan kecil:
`manifest.json` dulu mencatat berkas di subfolder tanpa nama foldernya; sekarang jalurnya
relatif terhadap folder `data` cadangan (cadangan lama tetap terbaca).

## 9. Kirim laporan masalah dari dalam aplikasi — SELESAI

Isi paket diagnostik disusun `lib/diagnostik.js` dan dipakai dua-duanya: skrip CLI dan
menu **Aplikasi → Kirim Laporan Masalah…**. Menu itu menyimpan paket di
`%APPDATA%\BOSP\laporan\<kode>.zip`, mencoba mengirimnya ke server laporan bila
dikonfigurasi (`BOSP_LAPORAN_URL` + `BOSP_LAPORAN_KEY`, atau `SUPABASE_URL` +
`SUPABASE_SERVICE_ROLE_KEY`), lalu menampilkan **kode tiket** (`BOSP-YYYYMMDD-XXXX`),
status terkirim/belum, dan tombol **Buka Folder**.

Yang dijaga: laporan tetap tersimpan dan kode tiket tetap diberikan walau luring atau
server laporan belum dikonfigurasi; paket tidak memuat isi BKU/BHP maupun sandi (nilai
lingkungan sensitif disamarkan, kueri URL dibuang); pemeriksaan zona beku dilewati dengan
catatan karena `docs/` tidak ikut dipaket.

Diuji `scripts/test-diagnostik.js` (37 pemeriksaan, termasuk fetch tiruan untuk luring dan
HTTP 403).

---

## Ritual rilis (setelah butir 3 selesai atau diputuskan dilewati)

```
npm run uji:semua                 # seluruh uji harus LULUS
npm run zona-beku                 # harus mencetak ZONA BEKU UTUH
# naikkan versi + tulis docs/rilis/v<versi>.md
npx electron-builder --win nsis --publish never
node scripts/uji-paket.js         # asar, smoke, dan mesin pembaca PDF dari dalam paket
node scripts/siapkan-rilis.js --exe "dist\BOSP-Setup-<versi>.exe" --versi <versi> --tanpa-salin ^
     --kanal stable --sebelumnya <versi-lama> --sebelumnya-sha256 <sha-lama>
gh release create v<versi> "dist\BOSP-Setup-<versi>.exe" "rilis\latest.json" --notes-file docs\rilis\v<versi>.md
npm run rilis:cek -- --versi <versi>     # WAJIB: buktikan unduhan hidup
node scripts/bersihkan-pemasang.js --jalankan --hapus   # sisakan 2 versi
```

`npm run rilis:cek` adalah langkah yang paling mudah terlupa dan paling mahal akibatnya:
tanpa langkah itu, rilis bisa terbit sementara semua pengguna gagal memperbarui.

Job `verifikasi-rilis` di workflow GitHub **belum** ditambahkan — berkas workflow hanya
bisa diubah lewat web GitHub (lihat butir 2), dan `npm run rilis:cek` tetap dijalankan
manual sesudah aset diunggah.

Blok YAML yang siap ditempel ada di `docs/ci-job-verifikasi-rilis.yml` (dibuat
2026-12-12). Ia menjalankan `verifikasi-rilis.js --tanpa-exe`, sebab di runner tidak ada
`dist/`. Perlu ditempel lewat web GitHub karena token `gh` di laptop ini tidak punya
cakupan `workflow`.

# Catatan Rilis

Satu berkas per versi: `v<versi>.md` (contoh `v3.0.20.md`). Isinya yang dibaca
`scripts/siapkan-rilis.js` ketika `--catatan` tidak diberikan, lalu ditulis ke
`rilis/latest.json` sebagai `notes` — jadi teks yang dilihat pengguna saat pembaruan
aplikasi berasal dari git, bukan dari ingatan orang yang mengetik di terminal.

## Kenapa di git

Sebelumnya catatan rilis hanya hidup di argumen `--catatan` dan di `latest.json`
hasil build. Akibatnya riwayat "versi ini berubah apa" hilang begitu folder `rilis`
dibersihkan, dan tidak ada yang bisa menelusuri kapan sebuah perilaku berubah.
Dengan berkas markdown per versi, catatan rilis ikut ter-commit, ikut ter-diff, dan
bisa ditautkan ke commit.

## Aturan penerbitan (berlaku mutlak)

Tiga aturan ini lahir dari keluhan pemilik **2026-12-14**: build dan rilis dikerjakan
tanpa aba-aba, hasil build menumpuk di `dist/`, rilis lama masih menggantung di
GitHub, dan judul dua rilis terakhir tidak mengikuti pola rilis sebelumnya.

**1. Jangan build atau menerbitkan rilis tanpa perintah pemilik.**
`npm run dist` dan `gh release create` hanya dijalankan setelah pemilik mengatakan
supaya dijalankan. Perbaikan kecil pun tidak menjadi alasan untuk langsung build.
Menyiapkan kode, uji, dan catatan rilis boleh; menerbitkan tidak.

**2. Sisakan dua versi saja.**
"Versi sebelumnya" + "versi terbaru" — itu batasnya, di semua tempat:

| Tempat | Yang disimpan |
|---|---|
| `dist/` | installer + blockmap versi sebelumnya dan versi terbaru |
| `rilis/` | `latest.json` + installer versi terbaru saja |
| GitHub Releases | dua rilis terakhir, beserta tag-nya |
| `docs/rilis/` | berkas catatan per versi tetap (kecil, ikut git, jadi riwayat) |

Membersihkan `dist/` dan `rilis/` wajib dilakukan **setiap kali setelah build**.
Menghapus installer lama memakai Recycle Bin, bukan hapus permanen. Menghapus rilis
di GitHub memakai `gh release delete <tag> --cleanup-tag --yes`, dan hanya untuk
rilis yang sudah keluar dari dua versi terakhir.

**3. Nama rilis di GitHub = judul di catatan rilis.**
Judul rilis harus `vX.Y.Z — <ringkas satu baris>`, sama persis dengan baris pertama
`v<versi>.md` (tanpa tanda `#`). Contoh yang benar:
`v3.1.5 — Kartu unduhan tidak lagi menutupi aplikasi lain`. Tanpa awalan `vX.Y.Z —`
rilis terlihat berbeda dari yang lain, dan itu pernah terjadi pada 3.1.4 dan 3.1.5.

## Aturan penulisan

- Judul: `# vX.Y.Z — <ringkas satu baris>`.
- Bagian yang dipakai sebagai `notes` cukup butir-butir singkat; jangan tempel log build.
- Tulis dari sudut pandang pemakai aplikasi (sekolah/admin kecamatan), bukan nama fungsi.
- Sebutkan bila ada perubahan yang **tidak** mengubah hasil unduhan (penting untuk
  janji "hasil unduhan tidak berubah").

## Membuat berkas baru

```
node scripts/catat-rilis.js --versi 3.0.20        # buat kerangka dari versi di package.json
node scripts/catat-rilis.js --periksa 3.0.20      # pastikan berkasnya ada & tidak kosong
```

`siapkan-rilis.js` menolak membuat `latest.json` tanpa catatan: kalau berkas versi
itu belum ada, perintah berhenti dengan pesan yang jelas (bukan diam-diam memakai
teks "Versi X.Y.Z").

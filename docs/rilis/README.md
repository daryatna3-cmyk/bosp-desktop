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

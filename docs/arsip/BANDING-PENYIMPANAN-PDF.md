# PENYIMPANAN BERKAS PDF — BANDING DAN SARAN

> **TIDAK DIPAKAI.** Pemilik sudah memutuskan: **tidak butuh penyimpanan berkas PDF**. Keputusan ditegaskan ulang **2026-09-15** dan ditutup di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 1 nomor 14**. Dokumen ini disimpan **hanya sebagai riwayat pertimbangan** — jangan dijadikan dasar mengusulkan scope ini lagi.

Disusun: **2026-09-12**. Menjawab permintaan pemilik: *"minta saran mana yang aman dan jelaskan
perbandingan keduanya"*.

Angka batas dan harga di dokumen ini **diambil dari halaman resmi** penyedia pada **12 September 2026**
— sumbernya dicantumkan di tiap bagian. **Harga bisa berubah**, jadi periksa ulang sebelum memutuskan.

---

## 1. Keadaan sekarang — berkas PDF tidak disimpan sama sekali

Ini titik awalnya, dan sebab kenapa butir ini dulu sempat dibatalkan.

| Yang terjadi | Bukti di kode |
|---|---|
| Berkas ditahan di **memori**, bukan di diska | `server.js:2037`, `2041`, `2199`, `2343` — semuanya `multer.memoryStorage()` |
| Yang disimpan hanya **hasil urai** + **nama berkas** | `server.js:2086` `parsePdf(req.file.buffer)`; `source_filename` disimpan di basis data |
| Batas ukuran per berkas sekarang | unggah sekolah **30 MB** (`server.js:2038`); unggah regional 30 MB per berkas + batas total; template **60 MB**; satu rute lain **20 MB** |

Artinya: begitu proses selesai, **berkas PDF-nya hilang**. Basis data hanya menyimpan angka hasil
urai dan nama berkasnya. Itu sebabnya "Review PDF" hanya bisa menampilkan data, bukan berkas aslinya.

**Ukuran berkas nyata** — diukur dari **101 berkas PDF yang ada di repo** (bukan perkiraan):

```text
RKAS        : 35 berkas, 0,21 – 0,75 MB
BKU / BHP   : 65 berkas, 0,46 – 2,96 MB, rata-rata 2,24 MB
Seluruhnya  : rata-rata 1,64 MB per berkas
```

Batas unggah sekarang 30 MB, jadi berkas nyata masih **jauh di bawah batas** — ukuran bukan masalah.
Yang perlu diperhatikan justru **jumlahnya**, bukan satuannya (lihat §2.2).

---

## 2. Perbandingan

| | **Supabase Storage** | **Disk server sendiri** |
|---|---|---|
| Bentuk | bucket objek, terpisah dari basis data | folder di diska yang menempel ke aplikasi |
| Ketergantungan hosting | **tidak ada** — jalan di Pilihan A maupun B | **ada** — wajib diska permanen |
| Kalau host tanpa diska permanen | tetap jalan | **berkas hilang tiap deploy** |
| Batas ruang (paket berbayar) | **100 GB** termasuk, lalu **US$0,0213/GB** | ikut ukuran diska; Render **US$0,25/GB**, Fly.io/Northflank **US$0,15/GB** |
| Batas ukuran per berkas | Free **50 MB**; berbayar **500 GB** | tak ada batas per berkas |
| Batas ruang (paket gratis) | **1 GB** saja | — |
| Kuota lalu lintas | Free **5 GB**; berbayar **250 GB** lalu **US$0,03/GB** (lewat cache) atau **US$0,09/GB** (langsung) | memakai lalu lintas server sendiri — tidak ada kuota terpisah |
| **Ikut cadangan basis data otomatis?** | **TIDAK** | **TIDAK** |
| Akses berkas | lewat **URL bertanda tangan** berbatas waktu, atau lewat server | selalu lewat server (tidak ada URL publik) |
| Beban operasi | nyaris nol | memantau diska terisi, memindahkan berkas, mengurus cadangan |
| Risiko kehilangan | kecil — disimpan penyedia, tahan mati server | **diska rusak / salah hapus = berkas hilang**, kecuali dicadangkan |
| Kalau pindah penyedia | berkas ikut tanpa dipindah (terpisah dari server) | berkas **harus dipindah manual** |
| Tambahan waktu di deploy | tidak ada | Render/Zeabur: **deploy memutus sesaat** kalau ada diska permanen |

Sumber angka: **https://supabase.com/pricing** (bagian Storage + Egress) dan
**`docs/CHECKLIST-RILIS.md` Bagian 9** yang sudah lebih dulu meriset harga diska tiap platform —
keduanya diambil **12 September 2026**.

### 2.1 Catatan yang paling menentukan: cadangan

Dari dokumen resmi Supabase (**https://supabase.com/docs/guides/platform/backups**):

> *"Database backups do not include objects you store via the Storage API, as the database only
> includes metadata about these objects."*

Jadi **keduanya sama-sama TIDAK ikut cadangan otomatis**. Ini penting supaya jangan ada yang merasa
aman karena "sudah pakai Supabase" — berkasnya **tetap tidak tercadangkan** kalau tidak diurus.

Bedanya: Supabase Storage bisa diekspor lewat **titik akhir yang setara S3**, jadi berkas bisa ditarik
keluar seperti bucket biasa dan dicadangkan dengan alat biasa. Diska server juga bisa dicadangkan,
tapi caranya harus dibuat sendiri dan **diuji** — bagian dari STEP 9.

### 2.2 Kebutuhan ruang: kecil, tapi tidak muat di paket gratis

Hitungan di bawah memakai **rata-rata ukur 1,64 MB per berkas** dari §1 — jadi BKU dan BHP dihitung
lebih berat (2,24 MB) daripada RKAS (0,48 MB rata-rata):

```text
1 sekolah 1 tahun ≈ BKU 2,24 + BHP 2,24 + RKAS 0,48  ≈ 5 MB
1.000 sekolah      ≈ 5 GB per tahun
1.000 sekolah selama 10 tahun ≈ 50 GB
```

- **Paket gratis (1 GB)** → penuh **dalam beberapa bulan** untuk seribu sekolah. Gugur untuk serius.
- **Paket Pro (100 GB)** → cukup untuk **±20 tahun** pada laju 5 GB/tahun, dan **Pro memang sudah
  wajib** demi cadangan basis data (lihat `CHECKLIST-RILIS` 9.5: paket Free **tidak punya cadangan
  otomatis**).

Jadi dari sisi biaya, penyimpanan PDF **tidak menambah biaya apa pun** kalau memang sudah di Pro.
Biaya barunya hanya **lalu lintas** saat sekolah mengunduh berkas.

---

## 3. Saran gua: **Supabase Storage**, bucket TERTUTUP + URL bertanda tangan

Alasan utamanya satu: **ia tidak bergantung pada keputusan hosting yang belum lu ambil.**

```text
1. Pilihan A/B belum ditetapkan. Cara disk TERGANTUNG pada pilihan itu — dan beberapa platform
   sudah gugur karena tidak punya diska permanen (DigitalOcean App Platform: "tidak mendukung
   volume"). Cara Storage jalan di dua-duanya.
2. Aturan siapa boleh membuka berkas sudah ada (tangga status di G.2.4.1). Aturan itu bisa
   ditetapkan di SATU tempat — di server — bukan tersebar di URL publik.
3. Beban operasi nyaris nol. Nomor 1–5 di CHECKLIST 9.4 sudah jadi beban STEP 9; tidak perlu
   menambah "memantau diska penuh" dan "memindahkan berkas" ke daftar itu.
4. Biaya tambahan nol selain lalu lintas, karena Pro sudah diambil demi cadangan.
```

**Syarat wajib supaya aman:**

| # | Syarat | Kenapa |
|---|---|---|
| 1 | Bucket **TERTUTUP** (private), **tidak pernah** publik | berkas berisi keuangan sekolah; tidak boleh bisa ditebak siapa pun |
| 2 | Akses hanya lewat **URL bertanda tangan berbatas waktu**, diterbitkan server setelah hak akses diperiksa | supaya aturan tangga status tetap satu-satunya penentu |
| 3 | Nama berkas di bucket **tidak memuat nama sekolah** — pakai id | supaya nama sekolah tidak bocor lewat nama berkas |
| 4 | Kunci **service role** hanya di server, tidak pernah sampai ke aplikasi browser | kalau bocor, seluruh bucket terbuka |
| 5 | **Ekspor berkala** keluar dari Supabase + **uji pemulihannya** | menutup satu-satunya kelemahan cara ini (§2.1) |
| 6 | Batas ukuran & jumlah berkas per unggahan **tetap** seperti sekarang | jangan sampai jalur ini menjadi pintu masuk berkas raksasa |

### 3.1 Kalau lu lebih memilih disk

Cara disk **boleh dipakai**, dengan syarat sadar konsekuensinya:

```text
1. Hosting WAJIB Pilihan A (VPS) atau platform B yang benar-benar punya diska permanen.
   DigitalOcean App Platform: gugur. Koyeb: volumenya tidak tersedia di Singapura — gugur.
2. Berkas harus dicadangkan KELUAR dari server itu. Diska yang rusak = berkas hilang.
3. Pindah penyedia = berkas harus dipindah manual.
4. Render/Zeabur: setiap deploy akan memutus pengguna sesaat — lakukan di luar jam sekolah.
```

Kalau nanti lu memilih **Pilihan A (VPS)**, gua tetap menyarankan urutan ini: **simpan di Supabase
Storage sebagai tempat utama, lalu tarik salinannya ke diska VPS sebagai cadangan** — bukan
sebaliknya. Alasannya: server yang rusak adalah hal yang paling mungkin terjadi, dan berkas di
dalamnya ikut rusak; sedangkan menyimpan di luar server membuat berkas selamat dari kejadian itu.

---

## 4. Yang perlu lu putuskan

1. **Setuju pakai Supabase Storage, bucket tertutup + URL bertanda tangan?** (saran gua)
2. Kalau ya — **paket Supabase jadi Pro?** Bukan karena ruang (5 GB/tahun muat di 100 GB), tapi
   karena paket Free **tidak punya cadangan otomatis** sama sekali. Ini menyeret keputusan lama di
   `CHECKLIST-RILIS` 9.5.
3. **Seberapa lama URL bertanda tangan berlaku?** Saran gua **pendek** (mis. 5–15 menit) karena
   berkas berisi data keuangan; berkas bisa diminta ulang kapan saja kalau kedaluwarsa.
4. **Seberapa sering ekspor cadangan berkas?** Saran gua **harian**, disimpan di luar Supabase.

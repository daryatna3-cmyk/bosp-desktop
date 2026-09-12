# DAFTAR YANG MENUNGGU KEPUTUSAN / IZIN PEMILIK

Diperbarui: **2026-09-12 (versi keempat)**.

> **Aturan:** dokumen ini **memuat scope baru saja**. Scope lama tidak dicampur.
> **Scope lama sekarang tinggal STEP 9** — scope penyimpanan PDF sudah **selesai diputuskan
> (dibatalkan)**.

---

# BAGIAN 1 — yang masih menunggu lu

## 1.1 Card unggah di akun SA & Admin Kabupaten — **gua butuh rencana lu**

**Keputusan lu 2026-09-12:**

```text
Review PDF TIDAK dipakai untuk role admin, karena butuh scope penyimpanan berkas.
Card unggah SA & Admin Kabupaten TETAP akan diubah pungsi dan tampilannya, tapi
lu belum punya rencana — dan menyembunyikan tabnya bukan pilihan karena tampilan jadi kacau.
```

Jadi butir ini **menunggu rencana lu**, bukan menunggu keputusan gua. Gua siapkan **tiga usulan** yang
semuanya **tidak memerlukan penyimpanan berkas**, jadi tidak menghidupkan scope yang sudah dibatalkan:

| # | Usulan | Isinya | Kenapa cocok |
|---|---|---|---|
| **a** | **Review Data** (bukan Review PDF) | panel yang menampilkan hasil mapping **ANGKA** milik satu sekolah — yang memang lu bilang dibutuhkan | sejalan dengan alasan lu sendiri: "yang dibutuhkan hanya data angka yang dimapping ke template" |
| **b** | **Ringkasan Wilayah** | kartu berisi angka ringkas: jumlah sekolah, dataset masuk, status per kecamatan | mengisi ruang yang sama tanpa menambah alur baru |
| **c** | **Pintu laporan wilayah** | kartu berisi jalan cepat ke rekap/unduhan tingkat kecamatan-kabupaten | memanfaatkan yang sudah ada |
| ~~d~~ | ~~dibiarkan tampil tapi non-aktif~~ | — | **tidak gua sarankan**: tombol mati selalu memicu pertanyaan dan laporan "kok tidak bisa diklik" |

**Saran gua: (a) Review Data.** Tempatnya tetap sama (tidak ada yang disembunyikan, jadi tampilan tidak
kacau), fungsinya sesuai kebutuhan asli, dan **tidak menyentuh scope penyimpanan** sama sekali.

**Yang gua butuh dari lu:** pilih arahnya. Setelah itu baru gua kerjakan — gua **tidak** akan menebak
desainnya, karena ini soal tampilan yang lu lihat sendiri tiap hari.

## 1.2 Jalankan migrasi + pilih cara mencatat pembayaran PRO

**Dua hal, keduanya butuh perintah lu:**

```text
1. JALANKAN MIGRASI  supabase/phase6-free-excel-quota-pro.sql
   Gua tidak menjalankannya: itu mengubah basis data produksi.
   Isinya aman — tidak menghapus dan tidak mereset akun yang sudah ada.
   Tanpa ini: batas 3x DAN masa berlaku PRO belum aktif.

2. NYALAKAN PENEGAKAN  BOSP_ENFORCE_LIFETIME_QUOTA=true
   Tanpa ini pungsi kuota sengaja dilewati (perilaku lama).
```

**Pilih cara mencatat pembayaran** (karena mesin pembayaran belum ada):

| | (a) Jalankan `activate_pro` dari Supabase | (b) Gua buatkan tombol admin "tandai sudah bayar" |
|---|---|---|
| Kerja | **nol** — satu baris SQL tiap ada yang bayar | perlu membuka `public/index.html` (berkas zona beku) |
| Cocok untuk | jumlah pembayaran masih sedikit | kalau sudah ramai |
| Risiko | salah jalankan SQL manual | membuka berkas beku untuk perubahan tampilan |

**Saran gua: (a) dulu**, baru (b) ketika pembayaran sudah tidak nyaman dikerjakan manual.

## 1.3 Mohon buktikan sekali hasil unduh RKAS-nya

Perbaikannya **sudah dikerjakan** (commit `d9a9964`) dan penyebabnya sudah hilang. Yang belum bisa gua
lakukan sendiri: **mengunduh dari akun sekolah sungguhan** — itu butuh login dan basis data produksi.

```text
Mohon: unduh RKAS dari akun sekolah, lalu bandingkan dengan berkas 19 Agustus yang sudah benar.
Kalau ada yang kurang, bilang — gua benahi.
```

Satu perbedaan kecil dari perbaikan ini: untuk `kabupaten` dan `provinsi`, yang menang sekarang
**nilai basis data** (`"Subang"`, `"Jawa Barat"`), bukan teks bawaan template (`"Kab. Subang"`,
`"Prov. Jawa Barat"`). Kalau lu mau teks persis seperti dulu, tinggal bilang.

---

# BAGIAN 2 — sudah diputuskan dan **sudah dikerjakan**

| # | Yang dikerjakan | Bukti |
|---|---|---|
| 1 | **Bug unduh RKAS** — payload basis data kini mengikutkan RKAS + alamat | `d9a9964` · 56/56 uji lulus · zona beku UTUH |
| 2 | **Kunci jalur unduhan tab UNDUH** (3 card) | 5 region terkunci; **diuji**: disisipi 1 baris → penjaga GAGAL, dikembalikan → UTUH |
| 3 | **Kuota FREE 3× seumur hidup** untuk Excel BKU/PAJAK/BHP, berdampingan dengan batas template lengkap | `f9f2452` · uji kontrak khusus membuktikan dua batas berdampingan |
| 4 | **PRO: bagian basis data** — masa berlaku 12 bulan + `activate_pro` (otomatis jadi PRO saat pembayaran dicatat) | ada di migrasi yang sama |
| 5 | **Catatan keputusan** Review PDF batal + card SA/Kab menunggu rencana | `SCOPE-GABUNGAN` K.6, K.9 |
| 6 | **A2** batching pungsi penerusan | `5fb70de` |
| 7 | **A3** 1 baris ARKAS lama | lu hapus sendiri |
| 8 | **B12** rapikan catatan K1–K14 | 14/14 ditutup |
| 9 | **K3 / Bug C-b** konteks Riwayat setelah refresh | beres, lewat pemeriksaan lu |
| 10 | **Tab RKAS** dibiarkan seperti sekarang | J.7, `app.js` tidak disentuh |

---

# BAGIAN 3 — SCOPE LAMA

| # | Item | Status |
|---|---|---|
| 1 | **STEP 9** — rilis, keamanan, cadangan, deployment | **belum dikerjakan** — memang sengaja paling akhir |
| ~~2~~ | ~~Penyimpanan berkas PDF~~ | **DIBATALKAN** — lu putuskan 2026-09-12. Scope lama kini **tinggal STEP 9** |

---

# LAMPIRAN — koreksi gua sendiri

1. **`lib/supabase.js` bukan zona beku.** Gua sempat bilang begitu; setelah menjalankan penjaganya,
   ternyata tidak ada di daftar berkas yang di-hash utuh.
2. **B10 keliru** — gua menyamakan **E4** (cache pembacaan template) dengan **Langkah 7 / T3-B**
   (simpan hasil ukur lebar kolom). Dua hal berbeda.
3. **Daftar versi pertama terlalu luas** — menarik butir dari dokumen scope lama yang catatannya basi.
4. **`§4-E` ada** — di root `BOSP-PROJECT-CANONICAL-PLAN.md`, bukan di `docs/`.
5. **Pemeriksaan pertama gua atas berkas RKAS salah.** Gua sempat menyimpulkan identitas sekolah ikut
   kosong, karena hanya menghitung sel bertipe `<v>` sementara penulis ekspor memakai *inline string*.
   Setelah dihitung ulang: identitasnya **ada**, yang kosong hanya baris datanya.
6. **Uji "perubahan nyata" gua sempat keliru.** Gua menyimpulkan penjaga tidak membaca diff, padahal
   string yang gua cari memang tidak ada di berkas — jadi berkasnya tidak pernah berubah. Setelah
   diuji ulang dengan perubahan sungguhan, penjaganya membaca diff dengan benar.

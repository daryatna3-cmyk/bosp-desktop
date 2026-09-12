# DAFTAR YANG MENUNGGU KEPUTUSAN / IZIN PEMILIK

Diperbarui: **2026-09-12 (versi ketiga)**.

> **Aturan yang gua pegang di dokumen ini:** **scope baru saja**. Scope lama tidak dicampur lagi.
> Scope lama dinyatakan pemilik **tinggal STEP 9**, dan status scope penyimpanan PDF **sedang
> disarankan untuk dibatalkan** (lihat bagian 1.1).

---

# BAGIAN 1 — SCOPE BARU: yang masih menunggu lu

## 1.1 Penyimpanan berkas PDF — saran gua berubah: **BATALKAN**

Semula gua menyarankan **Supabase Storage**. Setelah lu menjelaskan alasannya, **gua mencabut saran itu
dan sekarang menyarankan: BATALKAN** — biarkan seperti keputusan lu semula.

**Alasan lu yang gua pakai:** tidak ada akun yang butuh berkasnya lagi; yang dibutuhkan hanya **data
angka yang dimapping ke template**; kalau sewaktu-waktu butuh berkas aslinya, **tinggal unduh dari
aplikasi ARKAS bawaan**. Aplikasi BOSP PDF Mapper dibuat **untuk mengambil angka-nya saja**.

**Yang membuat gua yakin Review PDF tidak memaksa scope ini hidup** — gua periksa kodenya:

```text
Berkas unggahan disimpan di pdfReviewStore = MEMORI, bukan disk   (server.js:2274-2275, 2301-2302)
/api/review-pdf membaca dari memori, kunci = pemilik sesi          (server.js:2480-2488)
Kalau tidak ada → cari berkas contoh di proyek, kalau tidak ada → 404 "upload ulang"  (2489-2491)
```

Jadi **Review PDF sudah jalan tanpa penyimpanan permanen**, karena yang mereview adalah **pengunggahnya
sendiri** dan berkasnya masih ada di memori selama sesinya hidup.

**Dua akibat yang perlu lu sadari kalau dibatalkan** (bukan keberatan, cuma akibat):

```text
1. Berkas hasil review hilang saat server dijalankan ulang atau sesinya berakhir
   → yang muncul pesan "upload ulang PDF", bukan halaman rusak. Ini perilaku sekarang.
2. Review PDF hanya untuk berkas yang diunggah di sesi itu — tidak bisa membuka berkas
   milik sekolah, atau berkas yang diunggah kemarin.
```

**Yang tetap aman:** penelusuran asal data tetap ada tanpa berkasnya, karena **nama berkas + sidik isi**
(`source_filename`, `source_hash`) sudah tersimpan di basis data.

**Yang perlu lu putuskan:** setuju **dibatalkan**? Kalau ya, scope lama kembali **tinggal STEP 9 saja**,
dan `BANDING-PENYIMPANAN-PDF.md` berubah status jadi bahan pertimbangan yang tidak dipakai.

## 1.2 BUG: hasil unduh RKAS kosong — butuh **izin perbaikan**

Kalau ini lu anggap scope perbaikan, gua butuh izinnya sebelum menyunting, karena meski **tidak ada
region zona beku yang disentuh**, §4-E mewajibkan konfirmasi untuk apa pun yang **mengubah hasil
unduhan**.

**Sebabnya sudah ketemu dan terbukti** — lengkap di **[BUG-UNDUH-RKAS-KOSONG.md](BUG-UNDUH-RKAS-KOSONG.md)**.
Ringkas:

```text
Berkas hari ini : identitas TERISI (NPSN, nama sekolah, kabupaten, provinsi, triwulan)
                  baris data 18 ke bawah KOSONG (0 sel)
Unduhan 19 Agu  : 3.552 sel di baris data → dulu ADA isinya

Sebab  : jalur unduhan memakai payload dari BASIS DATA, dan pemuat payload itu
         (loadSchoolDbPayload, server.js:1150) TIDAK PERNAH mengisi `arkas`,
         sedangkan penulis berkasnya membaca `payload.arkas` (lib/xlsx-ops.js:873)
Layar  : tetap normal, karena rute layar menambahkan RKAS lewat pungsi terpisah
         (loadSchoolArkasFromDb, server.js:1143) — jalur unduhan tidak
```

**Kenapa terasa baru rusak:** berkas lama dibuat di **mode uji** (`BOSP_TEST_MODE === 'true'`), dan di
mode itu kiriman browser yang dipakai — datanya ikut terbawa. Di mode produksi, jalur basis data yang
berlaku, dan cacatnya muncul.

**Dampaknya hanya `/api/export-arkas`** — tiga unduhan lain tidak membaca `payload.arkas`, dan template
lengkap tidak punya sheet RKAS.

**Sekalian ketemu:** `C6` (Alamat) **selalu kosong** pada unduhan jalur basis data, karena `alamat`
tidak pernah diikutkan ke `meta` — padahal kolomnya ada di master sekolah.

Usulan perbaikan + rencana ujinya sudah tertulis di dokumen bug. **Perbaikannya belum gua kerjakan.**

## 1.3 Lama masa berlaku PRO — saran gua: **12 bulan**

Cara naik PRO **sudah lu putuskan** (otomatis setelah membayar + ditandai di tampilan akun) — tercatat
di **K.5.1**. Yang belum: **lamanya**. Bahan dari lu: template lengkap **2–4 kali setahun**, Excel
BKU/PAJAK/BHP akun sekolah **sekitar 1 kali sebulan (4 kali setahun)**.

**Saran: 12 bulan, dihitung dari tanggal pembayaran.** Alasannya:

```text
1. Ikut siklus TAHUNAN sekolah, bukan siklus unduhan → tidak akan habis di tengah pekerjaan
2. Frekuensinya kecil; kalau dijual per semester, sekolah bayar 2x untuk pemakaian sesekali
3. Satu perpanjangan per tahun per sekolah → beban mengurus paling kecil
4. Paling mudah dijelaskan ke sekolah
5. Kuota FREE 3x seumur hidup sudah jadi pintu masuk murah → PRO tidak perlu dibuat murah-murah
```

**Sekalian, saran gua untuk tiga hal yang belum ditetapkan:**

```text
Pengingat     : 30 hari sebelum berakhir, tampil di akun + ke admin
PRO habis     : TURUN ke FREE (batas template lengkap + sisa kuota 3x tetap berlaku)
                DATA TIDAK PERNAH DIHAPUS karena langganan habis
Perpanjangan  : manual — "otomatis" di sini berarti otomatis SAAT pembayaran masuk,
                bukan menagih sendiri
Masa tenggang : saran gua TIDAK perlu
```

---

# BAGIAN 2 — SCOPE BARU: sudah lu putuskan

| # | Keputusan lu | Status pengerjaan |
|---|---|---|
| 1 | **Kuota FREE** = batas template lengkap **tetap berlaku** + **3× seumur hidup** untuk Excel BKU/PAJAK/BHP | tercatat — **K.5** |
| 2 | **Cara naik PRO** = otomatis setelah membayar + ditandai di tampilan akun | tercatat — **K.5.1** |
| 3 | **B5** status "perbaikan" = **kolom penanda terpisah** | tercatat — K.3, belum dikerjakan |
| 4 | **B6** Super Admin **tidak melihat ARKAS** (cakupan hanya ARKAS) | tercatat — K.4, belum dikerjakan |
| 5 | **A2** izin batching pungsi penerusan | **SELESAI** — `5fb70de`, uji 54/54, tiga penjaga lulus |
| 6 | **A3** 1 baris ARKAS lama | **SELESAI** — lu hapus sendiri; gua tidak menyentuh data produksi |
| 7 | **B12** rapikan catatan K1–K14 | **SELESAI — 14 dari 14 ditutup** |
| 8 | **K3 / Bug C-b** konteks Riwayat setelah refresh | **SELESAI — BERES**, dibuktikan pemeriksaan lu langsung |
| 9 | **Tab RKAS** dibiarkan seperti sekarang | tetap — **J.7** di `SCOPE-GABUNGAN-BOSP.md`, `app.js` tidak disentuh |

---

# BAGIAN 3 — SCOPE LAMA: tinggal satu, atau dua

| # | Item | Status |
|---|---|---|
| 1 | **STEP 9** — rilis, keamanan, cadangan, deployment | **belum dikerjakan** — memang sengaja paling akhir |
| 2 | **Penyimpanan berkas PDF** | **sedang disarankan dibatalkan** (bagian 1.1). Kalau lu setuju batal, baris ini hilang dan scope lama **tinggal STEP 9** |

---

# LAMPIRAN — yang sudah tertutup, jangan ditanyakan lagi

| Butir | Kenapa tertutup |
|---|---|
| **E1** pilihan sekolah antar tab | = Bug B Fase 6 → **sengaja tidak dikerjakan** (permintaan lu) |
| **E2** pengesahan zona beku | **Disahkan** — `STATUS-PEKERJAAN` K10 |
| **E3** render tabel bertahap | = Tahap E (Tier 3) → **scope lama**; bagian paling boros sudah dibereskan |
| **E4** simpan hasil pembacaan template | = **C.1** → **DIBATALKAN (sudah diukur)** |
| **RENCANA KERJA §E** butir 1, 2, 3 | butir 1 **sudah dikerjakan** (`4ccd27d`); butir 2 **usang**; butir 3 **sudah disahkan** |
| **RENCANA KERJA Langkah 1 & 2** | **sudah dikerjakan** (`4ccd27d`) — header yang menyebut "tertahan" sudah dibetulkan |
| **CHECKLIST-RILIS §3.3 & penutup** | **scope lama**; lu nyatakan sudah dibahas |
| **item 66 & 74**, **C5/E5/D1** | sudah ditutup/dibatalkan 2026-09-12 |
| **K1–K14** | **semuanya ditutup** — 13 lewat bukti kode/Git/pengukuran, K3 lewat pemeriksaan lu langsung |

## Koreksi gua sendiri

1. **`lib/supabase.js` bukan zona beku.** Gua sempat bilang begitu; setelah menjalankan penjaganya,
   berkas itu tidak ada di daftar yang di-hash utuh.
2. **B10 keliru** — gua menyamakan **E4** (cache pembacaan template) dengan **Langkah 7 / T3-B**
   (simpan hasil ukur lebar kolom). Dua hal berbeda.
3. **Daftar versi pertama terlalu luas** — menarik butir dari dokumen scope lama yang catatannya sudah
   basi. Versi ini memperbaikinya.
4. **`§4-E` ada** — di root `BOSP-PROJECT-CANONICAL-PLAN.md`, bukan di `docs/`.
5. **Pemeriksaan pertama gua atas berkas RKAS salah.** Gua sempat menyimpulkan "identitas sekolah pun
   kosong". Ternyata gua hanya menghitung sel bertipe `<v>`, sedangkan penulis ekspor menulis teks
   sebagai *inline string* yang tidak punya `<v>`. Setelah dihitung ulang: **identitasnya ADA**, yang
   kosong **hanya baris datanya**. Kesimpulan di dokumen bug memakai hasil hitung ulang.

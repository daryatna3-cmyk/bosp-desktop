# HITUNGAN UKURAN DATA MAPPING DI SUPABASE

Disusun: **2026-09-15**. Permintaan pemilik: *"coba lu hitung di 35 sekolah data mapping sekolah yang tersimpan ke supabase berapa Mb ukurannya. itu diluar penyimpanan file pdf ya bro."*

**Di luar penyimpanan PDF** — dan memang tidak ada PDF yang tersimpan. Berkas PDF ditahan di memori (`multer.memoryStorage()`, `server.js:2037`) lalu hilang setelah diurai; yang masuk basis data hanya **angka hasil urai** + nama berkasnya.

---

## 1. Cara mengukur

Semua angka di bawah **diukur langsung dari basis data produksi** pada **2026-09-15**, lewat REST Supabase memakai kunci `service_role` yang ada di `.env` proyek. Yang dijalankan hanya **permintaan baca** (`HEAD` untuk menghitung baris, `GET` untuk mengukur ukuran baris). Tidak ada tulis, tidak ada ubah, tidak ada hapus.

Dua hal yang diukur:

1. **Jumlah baris** tiap tabel, dari tajuk `Content-Range`.
2. **Ukuran per baris**, dari sampel 1.000 baris nyata yang ditarik lalu diukur panjangnya.

Yang **tidak** bisa diukur dari sini: ukuran halaman di diska (`pg_total_relation_size` tidak dapat dipanggil lewat REST). Karena itu §3 memuat **perkiraan**, dan ditandai jelas sebagai perkiraan.

---

## 2. Hasil terukur

| Tabel | Jumlah baris | Ukuran per baris | Total |
|---|---:|---:|---:|
| `bku` | **13.043** | 643,7 B | **8,40 MB** |
| `bhp` | **5.498** | 663,0 B | **3,65 MB** |
| `audit_log` | **11.239** | 392,4 B | **4,41 MB** |
| `transaction_datasets` | **68** | 46.529 B | **3,16 MB** |
| `arkas_datasets` | **2** | 106.732 B | **0,21 MB** |
| `schools` (master) | **1.058** | 593,3 B | **0,63 MB** |
| `users` | 32 | kecil | ~0,01 MB |
| `bosp_periods` | **1** | — | ~0 MB |
| `email_reset_requests` | **0** | — | 0 MB |
| **Jumlah** | | | **≈ 20,5 MB** |

### 2.1 Sudah ada 34 sekolah, bukan 35

`transaction_datasets` berisi **68 baris** = **34 sekolah × 2 jenis** (BKU + BHP), dengan rincian status: **64 VERIFIED**, 2 LOCKED, 2 SYNCED.

Jadi permintaan *"35 sekolah"* itu **hampir persis keadaan basis data sekarang**. Selisihnya satu sekolah, dan satu sekolah hanya menambah **≈ 0,4 MB**.

### 2.2 Barisnya berapa banyak per sekolah

| | Total baris | Sekolah | Rata-rata per sekolah |
|---|---:|---:|---:|
| BKU | 13.043 | 34 | **≈ 384 baris** |
| BHP | 5.498 | 34 | **≈ 162 baris** |

Hanya ada **satu periode** di basis data (`bosp_periods` = 1 baris: **Semester I 2026**). Jadi angka ini adalah **satu semester**, bukan satu tahun.

---

## 3. Perkiraan ruang di diska

JSON lewat REST bukan bentuk penyimpanan di diska — JSON mengulang nama kolom di tiap baris, menulis UUID 36 karakter, dan menulis tanggal sebagai teks. Postgres menyimpannya jauh lebih padat: UUID jadi 16 byte, `timestamptz` jadi 8 byte, nama kolom tidak disimpan sama sekali.

Hitung mundur dari angka terukur: satu baris `bku` kehilangan **≈ 425 B** saat pindah dari JSON ke bentuk kolom (≈ 257 B nama kolom, ≈ 120 B dari 6 UUID, ≈ 48 B dari 2 tanggal). Jadi heap ≈ 250 B/baris, ditambah indeks (primary key + 3 indeks) ≈ 240 B/baris.

| Tabel | Heap | Indeks | Perkiraan |
|---|---:|---:|---:|
| `bku` | 3,3 MB | 3,1 MB | **6,4 MB** |
| `bhp` | 1,4 MB | 1,3 MB | **2,7 MB** |
| `audit_log` | 2,6 MB | 1,6 MB | **4,2 MB** |
| `transaction_datasets` | 2,7 MB | kecil | **2,7 MB** |
| `arkas_datasets` | 0,2 MB | kecil | **0,2 MB** |
| `schools` | 0,4 MB | 0,1 MB | **0,5 MB** |
| **Jumlah** | | | **≈ 17 MB** |

**Kesimpulan: sekitar 17 MB, kisarannya 15–20 MB.**

Ditambah WAL, indeks internal, dan overhead halaman, Supabase akan melaporkan angka yang **lebih besar** dari ini — tapi di paket yang batasnya 8 GB, **tidak ada bedanya**.

### 3.1 Harga per sekolah

| Satuan | Perkiraan |
|---|---:|
| 1 sekolah × 1 semester | **≈ 0,4 MB** |
| 1 sekolah × 1 tahun (2 semester) | **≈ 0,8 MB** |
| **35 sekolah × 1 semester** | **≈ 14 MB** |
| **35 sekolah × 1 tahun** | **≈ 28 MB** |

---

## 4. Satu temuan yang perlu diperhatikan

**`transaction_datasets.metadata.derived_snapshot` = 38.828 B (≈ 38 KB) per dataset.** Isinya:

```text
derived_snapshot   38.828 B   <-- dominan
document_edits          2 B
rekap_edits            22 B
source_files           25 B
nama_sekolah           23 B
sumber_dana            14 B
npsn                   10 B
```

Satu snapshot **38 KB** hanya untuk satu dataset — padahal tabel `bku` untuk satu sekolah rata-rata cuma 0,19 MB. Artinya snapshot turunan ini **menyimpan ulang data yang sudah ada**, dan ia tumbuh **linear mengikuti jumlah sekolah × periode × jenis**, bukan mengikuti pemakaian.

Hitungan bila seluruh Kabupaten Subang diisi:

| | 1 semester | 1 tahun |
|---|---:|---:|
| Snapshot turunan saja (`derived_snapshot`) | **± 165 MB** | **± 330 MB** |
| Seluruh data mapping | **± 500 MB** | **± 1.000 MB** |

Untuk 35 sekolah ini **tidak masalah sama sekali** (14 MB). Tapi kalau nanti naik ke 1.058 sekolah, snapshot itu sendirian menghabiskan **165 MB per semester** — dan `audit_log` sudah menujukkan gejala serupa: **11.239 baris (4,4 MB) hanya dari 34 sekolah** selama pengujian, hampir sebanding satu-satu dengan 13.043 baris BKU.

**Belum ada keputusan apa pun soal ini di sini** — ini baru temuan, bukan usulan.

---

## 5. Yang perlu diingat saat memakai angka ini

1. **Ini satu semester, satu kecamatan (Purwadadi, 34 sekolah).** Bukan satu kabupaten, bukan satu tahun.
2. **`schools` = 1.058 baris sudah seluruh Kabupaten Subang.** Yang masih 34 sekolah itu datanya, bukan daftar sekolahnya.
3. **Angka per baris dari sampel 1.000 baris.** Untuk `arkas_datasets` yang cuma 2 baris, sampelnya ya kedua baris itu.
4. **Perkiraan diska di §3 bukan pengukuran.** Yang terukur adalah §2 (20,5 MB sebagai JSON). Kalau perlu angka pasti dari Supabase, buka **Dashboard → Reports → Database size**.
5. **`audit_log` bukan data mapping.** Ia tumbuh mengikuti jumlah tindakan pengguna, bukan jumlah sekolah. Kalau nanti jadi besar, itu bukan tanda datanya membengkak.

---

## 6. Artinya untuk batas paket

`CHECKLIST-RILIS` bagian 9.5 mencatat batas paket Supabase: **Free 500 MB**, **Pro 8 GB lalu US$0,125/GB**.

- **35 sekolah (Purwadadi): 14 MB** → muat di paket **Free** dengan sangat lega. Alasan lama "Free tidak dipakai" adalah **cadangan otomatis yang tidak ada** (keputusan Bagian A nomor 41) — ⚠️ **catatan 2026-09-21:** alasan itu **sudah tidak berlaku sebagai penghalang**, karena cadangan sekarang **dijalankan sendiri**: cron harian 01:30 di server (set `20260920183001` terbukti dibuat 2026-09-21) + salinan mingguan ke laptop. Status paket yang sekarang berlaku ada di **`DAFTAR-BUTUH-KEPUTUSAN` B.7 + Bagian D**, bukan di baris ini.
- **Seluruh Subang, 1 tahun (± 1 GB)** → **tidak muat** di Free (500 MB), muat nyaman di **Pro (8 GB)**.

> ⚠️ **Konteks yang harus dibaca bersama (2026-09-16, keputusan 73).** Baris di atas adalah skenario **kabupaten penuh SETAHUN (2 semester)**. **Retensi pemilik = 1 semester**, jadi batas atas yang benar-benar relevan adalah **± 500 MB per semester** — yaitu **tepat di garis batas Free**, bukan "tidak muat". Dan menurut baris §6 sebelumnya, yang menahan pemilik dari Free **bukan ruang**, melainkan **cadangan otomatis**. Rincian per skenario ada di `SCOPE-GABUNGAN-BOSP` **Bagian N**.

Jadi keputusan **Supabase Pro wajib** tetap berdiri pada alasannya yang lama: **cadangan**, bukan ruang. ⚠️ **Catatan 2026-09-21:** alasan itu kini **lemah** karena cadangan sudah dijalankan sendiri (cron harian + salinan ke laptop), sementara **keputusan 48** justru menahan Pro sampai semua kecamatan masuk. **Pertentangan ini belum diputuskan pemilik** dan berkaitan langsung dengan **D-c / keputusan 49** — jangan disimpulkan dari baris ini.

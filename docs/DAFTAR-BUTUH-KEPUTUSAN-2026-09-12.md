# DAFTAR YANG MENUNGGU KEPUTUSAN / IZIN PEMILIK

Disusun: **2026-09-12**. Dikumpulkan dari lima dokumen supaya tidak perlu dibuka satu-satu:
`docs/RENCANA-KERJA-BOSP.md`, `docs/SCOPE-GABUNGAN-BOSP.md`, `docs/VALIDASI-SCOPE-LAMA.md`,
`docs/STATUS-PEKERJAAN-BOSP.md`, `docs/CHECKLIST-RILIS.md`.

Dokumen ini **hanya daftar** — tidak ada keputusan yang diambil di sini, dan tidak ada yang
dikerjakan diam-diam.

## Cara pakai

| Kelompok | Artinya |
|---|---|
| **A. Butuh IZIN** | pekerjaannya sudah jelas dan siap; yang kurang cuma izin lu |
| **B. Butuh KEPUTUSAN** | gua butuh lu pilih arah; tanpa itu gua tidak bisa mulai |
| **C. Sudah selesai / usang** | **jangan dibuang waktu** — catatannya ketinggalan, bukan menunggu lu |

---

## A. Butuh IZIN saja

### A1 — ~~Menjalankan satu siklus Sinkron nyata ke basis data~~ **TIDAK LAGI MENGHALANGI**

**Koreksi 2026-09-12.** Kode Langkah 1 (T6a) **sudah dikerjakan** — commit `4ccd27d`, bersama uji
kontrak `scripts/test-sync-sourcefilename-contract.js`. Bukti di kode sekarang:
`public/app.js:448–453` (nama berkas ikut dikirim saat Sinkron).

Yang tersisa hanyalah **pilihan verifikasi opsional**: mau menjalankan **satu siklus Sinkron nyata**
untuk membuktikan `source_filename` benar-benar terisi pada data baru? Kalau tidak, buktinya hanya dari
uji kontrak — dan itu **tidak menghalangi** apa pun.

**Catatan:** menjalankan siklus itu tetap **menulis ke basis data produksi**, jadi tetap butuh izin
kalau lu memang mau dijalankan. Tapi ia **bukan lagi syarat** untuk apa pun.

### A2 — Menyunting `lib/supabase.js` (berkas ZONA BEKU)

**Asal:** `SCOPE-GABUNGAN-BOSP.md` Bagian I.1.
**Yang diminta:** izin menyamakan pola **batching per 100** pada pungsi yang tertinggal.
**Kenapa perlu izin:** `lib/*` termasuk **zona beku**, dan aturan §4-E menyatakan perubahan zona beku
hanya boleh atas **permintaan pemilik**.

**Penting — kebutuhan ini menyusut setelah perubahan alur ARKAS (Bagian J):**

| Pungsi | Batching | Status sekarang |
|---|---|---|
| `validateArkasDatasets` (`lib/supabase.js:372`) | TIDAK | **sudah tidak dipanggil lagi** — permintaan ARKAS di rute `validate` sudah dihapus |
| `forwardArkasDatasets` (`lib/supabase.js:362`) | TIDAK | **sudah tidak dipanggil lagi** — penerusan ARKAS sudah dimatikan |
| `forwardRegionalTransactionDatasets` (`lib/supabase.js:432`) | TIDAK | **masih dipanggil** untuk BKU/BHP |

Jadi yang **benar-benar tersisa** hanya `forwardRegionalTransactionDatasets`. Risikonya juga lebih
kecil: dipanggil dengan sekolah **satu kecamatan** (terbesar **88 sekolah** ≈ 3.300 karakter), jauh di
bawah titik gagal (terbukti 37.152 karakter yang bikin gagal). Tetap cacat laten, tapi tidak lagi
mendesak.

### A3 — Nasib 1 baris ARKAS lama (butuh izin karena mengubah data produksi)

**Asal:** `SCOPE-GABUNGAN-BOSP.md` J.4.
**Keadaannya:** **1 baris** `arkas_datasets` berstatus `FORWARDED` masih terlihat Kabupaten, sehingga
celah Riwayat masih terjadi untuk data itu.
**Catatan pemilik:** lu menyatakan akan **menghapus sendiri data riwayat ARKAS** di folder. **Kalau itu
dijalankan, butir ini tertutup sendiri** dan tidak perlu izin apa pun. Gua tidak menyentuh data
produksi sampai ada kepastian.

---

## B. Butuh KEPUTUSAN

### Langganan PRO — `SCOPE-GABUNGAN-BOSP.md` G.3

| # | Yang belum ditetapkan |
|---|---|
| B1 | **Lama masa berlaku PRO** — belum ditetapkan. (Migrasi `lifetime-quota.sql` juga belum jalan, dan isinya masih mengunci maksimal 1 unggahan — bertabrakan dengan konsep "unggahan bebas") |
| B2 | **Konfirmasi** bahwa batas FREE memang **hanya** pada unduh template lengkap, sedangkan unduhan lain (per-sheet, PDF, RKAS) bebas dan **unggahan bebas** |
| B3 | **Cara naik PRO setelah membayar** — otomatis, atau ditandai admin? |

### Penyimpanan berkas PDF — G.2.4 butir 1

| # | Yang belum ditetapkan |
|---|---|
| B4 | **Tempat penyimpanan** — Supabase Storage (bucket) atau disk server. Catatan: cadangan otomatis **bukan** alasan memilih salah satu, karena cadangan basis data Supabase **tidak** memuat objek Storage. Keduanya butuh cadangan terpisah |

### Status "perbaikan" saat sekolah sinkron ulang — H.3

| # | Yang belum ditetapkan |
|---|---|
| B5 | **Bentuknya:** (a) status baru `CORRECTED`, atau (b) kolom penanda terpisah dengan `status` tetap di tingkat tertinggi. Saran gua **(b)** — pada (a), satu tempat yang terlewat ditambahi `CORRECTED` akan membuat **semua orang kehilangan akses** |

### Pembacaan RKAS oleh Super Admin — J.3

| # | Yang belum ditetapkan |
|---|---|
| B6 | **Aturan baca RKAS untuk SA:** (a) SA memakai aturan Kabupaten **khusus untuk ARKAS**, atau (b) SA **tidak melihat ARKAS** sama sekali. Sebabnya: SA membaca di anak tangga yang **sama dengan kecamatan**, jadi mematikan penerusan **tidak cukup**. Saran gua **(b)** |

### Zona beku & performa — `VALIDASI-SCOPE-LAMA.md` E1–E4

| # | Butir | Saran gua |
|---|---|---|
| B7 | **E2 — pengesahan perubahan zona beku 2026-09-11** (`lib/xlsx-ops.js`, `index.html`, `style.css`, 1 bagian `app.js`). Perubahan itu terjadi **lewat pelaksanaan**, bukan persetujuan eksplisit | **Sahkan** — perubahan itu memang dibutuhkan fitur yang lu minta, dan penjaganya tidak dilumpuhkan |
| B8 | **E1 — pilihan sekolah terbawa antar tab (akun admin).** Sama topik dengan `STATUS` K2 (Bug B Fase 6) | **Pilihan (b)** — pilihan sekolah tetap mengikuti; yang diperbaiki hanya angka halaman yang menyesatkan |
| B9 | **E3 — merender tabel besar secara bertahap** | **Tunda (b)** — bagian paling boros sudah dibereskan 2026-09-12; sisanya 334–447 ms termasuk pemuatan data, tidak buruk |
| B10 | **E4 — menyimpan hasil pembacaan template** (juga = `RENCANA-KERJA` Langkah 7 / T3-B) | **Batalkan (b)** — untungnya kecil, yang dipertaruhkan jalur unduhan |

### Operasional & rilis — `CHECKLIST-RILIS.md` §3.3 dan penutup

Tiga yang paling menentukan bentuk rilis:

```text
B11a  Pilihan A atau B untuk hosting (harga lengkap ada di CHECKLIST Bagian 9)
B11b  Reset sandi: lewat persetujuan admin, atau otomatis lewat surel?
B11c  PRO dijual atau tidak?
```

Tambahan dari §3.3:

```text
B11d  Siapa yang mengoperasikan? Siapa menyetujui reset, siapa menjawab sekolah, jam berapa siap
B11e  Kalau server mati, janji ke sekolah apa? Berapa lama boleh mati, dan diberitahu bagaimana
```

### B12 — 14 butir catatan saling bertentangan

**Asal:** `STATUS-PEKERJAAN-BOSP.md` Bagian 3 (**K1–K14**).
Ini **bukan pekerjaan kode** — isinya keputusan "**catatan mana yang benar**", mis. satu dokumen
bilang "BELUM", dokumen lain bilang "SELESAI" untuk hal yang sama (K1, K2, K5, K10, K11, K12, K14).
Tiap butir sudah ditulis lengkap di dokumen asalnya, lengkap dengan akibat kalau dibiarkan.
**Gua sarankan dibaca satu-satu** karena banyak di antaranya bisa ditutup hanya dengan satu kata
dari lu, lalu gua rapikan catatannya.

---

## C. Sudah selesai / usang — jangan dibuang waktu

| # | Butir | Kenapa tidak perlu ditunggu |
|---|---|---|
| C1 | `RENCANA-KERJA` **§E butir 2** — Langkah 4 pilih cara (a) atau (b) | **SUDAH dikerjakan dengan cara (a).** Commit `d2972f2` **hanya** menyentuh `public/app.js` + uji kontrak; `public/index.html` **tidak disentuh**. Catatan di §E belum diperbarui → **usang**, bukan menunggu lu |
| C2 | `RENCANA-KERJA` **§E butir 3** — Langkah 5 pengecualian pagar role | **Sudah disahkan 2026-09-12**, sudah dicatat di §4-E |
| C3 | `VALIDASI-SCOPE-LAMA` **C5, E5, D1** | Sudah ditutup/dibatalkan 2026-09-12; D1 justru **dihidupkan lagi** sebagai scope penyimpanan PDF |
| C4 | `STATUS-PEKERJAAN` **item 66 dan 74** | Sudah **dibatalkan** 2026-09-12 — diganti pendekatan Review PDF |
| C5 | `RENCANA-KERJA` **Langkah 1 dan 2** (T6a & T6b) | **Sudah dikerjakan** lewat commit `4ccd27d`, padahal header masih menulis "tertahan". Sudah gua betulkan di dokumen asalnya 2026-09-12 |

---

## D. Catatan gua atas dokumen RENCANA KERJA

### D1 — Header RENCANA KERJA keliru menyebut Langkah 1–2 "tertahan"

Header `RENCANA-KERJA-BOSP.md` menyatakan Langkah 1 (T6a) dan 2 (T6b) **tertahan**, padahal
**keduanya sudah dikerjakan** dalam satu commit `4ccd27d`. Bukti di kode sekarang:

```text
public/app.js:448-453   nama berkas PDF ikut dikirim saat Sinkron   (Langkah 1 / T6a)
public/app.js:1984-2001 pesan "Berkas PDF tidak tercatat" dibedakan
                        dari "Belum ada file PDF"                   (Langkah 2 / T6b)
```

**Sudah gua betulkan 2026-09-12** langsung di dokumen asalnya: header, tabel status, dan §E —
sekaligus menandai §E butir 2 sebagai usang.

Sekaligus gua perbaiki rujukan baris yang salah: cabang pesan Langkah 2 ada di
**`public/app.js:1984–2001`**, **bukan** `1958–1963` seperti yang tertulis di §B.3 dokumen itu.
Nomor baris di dokumen itu direkam saat baseline dan sudah bergeser — yang berlaku potongan kodenya.

### D2 — Letak §4-E "aturan izin perubahan"

Ternyata §4-E **ada**, tapi di **root** `BOSP-PROJECT-CANONICAL-PLAN.md:217`
(*"E. Aturan izin perubahan (LOCKED 2026-09-10)"*), **bukan** di dalam `docs/`. Dokumen-dokumen di
`docs/` merujuk §4-E **tanpa menyebut letaknya**, jadi orang yang mencari di `docs/` tidak akan
menemukannya. Gua catat di sini supaya tidak bingung.

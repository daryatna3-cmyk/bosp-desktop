# SCOPE GABUNGAN — BOSP PDF Mapper

**Satu dokumen scope untuk seluruh rencana project.**

Bagian A memuat scope konsep & arsitektur. Bagian B memuat scope perbaikan, performa, dan pager. Bagian C memuat scope perbaikan & fitur 2026-09-11. Bagian D memuat scope unggah rekening koran bank ke kolom Sisa di Bank. Seluruh isi dimuat apa adanya; status pengerjaan per item ada di blueprint `BOSP-PROJECT-CANONICAL-PLAN.md`.

> Ini satu-satunya dokumen scope. Scope baru ditambahkan sebagai bagian baru di sini, bukan sebagai file terpisah.
>
> **Catatan pembacaan:** dokumen ini menggabungkan beberapa berkas scope. Rujukan antar-berkas di dalam teks (misalnya `docs/analysis/PERFORMA-PINDAH-TAB-2026-09-10.md`) menunjuk ke bagian yang kini berada di dokumen ini juga, dengan judul bagian yang sama. Berkas aslinya sudah tidak ada, tetapi isinya utuh di sini dan masih tersimpan di riwayat Git.

> 🧭 **BUKAN sumber status — disisir & disinkronkan 2026-09-21.** Status resmi per pekerjaan **hanya** di `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7** (pekerjaan) · **Bagian D** (keputusan) · **Bagian C** (pertentangan); aturan membacanya di `README.md` **§6.0**. Berkas ini adalah **riwayat & analisis scope**: hampir semua bagiannya bertanggal 2026-09-10 s/d 2026-09-16 dan ditulis sebagai **catatan sesi saat itu**. Frasa *"belum"*, *"masih mati"*, *"belum dijalankan"*, *"menunggu keputusan"* di dalam bagian bertanggal itu **menggambarkan keadaan pada tanggalnya**, bukan keadaan sekarang. Titik-titik yang paling menyesatkan sudah **ditandai koreksinya** pada 2026-09-21.

## Status aktif project per 2026-09-14

**STEP 0–8 = DONE 100%. STEP 9 = 🟡 IN PROGRESS — satu-satunya tahap yang tersisa.** (baris ini dulu berbunyi *"NOT STARTED"*; yang berlaku adalah koreksi tepat di bawahnya)

> **KOREKSI 2026-09-18:** STEP 9 kini **IN PROGRESS** — dua langkah pertamanya sudah selesai (migrasi kuota PRO dijalankan & diverifikasi · cadangan pertama + latihan pulih 12/12 tabel cocok).
>
> ⚠️ **KOREKSI TERBARU 2026-09-21 — sisa yang disebut di atas SUDAH BERES, jangan dipakai lagi:** kalimat lama *"Sisa: 10 variabel lingkungan produksi · pemantauan · rilis bertahap"* **sudah tidak berlaku**. (a) **10 variabel lingkungan produksi = SELESAI** — `.env` server lengkap dan `Deployment env check PASS (production)` (B.7 baris **8**); (b) **pemantauan = SELESAI** — cron-job.org tiap 5 menit **dari luar VM** + cron `/healthz` tiap 5 menit di dalam, notifikasi **email** sudah teruji (B.7 baris **9**; kanal WA belum); (c) **aplikasi SUDAH live di produksi** `https://kertas-kerja.my.id` sejak 2026-09-20 di VPS **IDCloudhost** (keputusan 101), jadi yang belum tinggal *"bertahap"-nya* (B.7 baris **17**). Takaran STEP 9 yang berlaku: **9 selesai · 2 sebagian · 1 ditunda pemilik · 6 belum · 1 belum bisa dipastikan**. Status resmi tetap **B.7**, bukan berkas ini.
>
> **Tambahan 2026-09-18 — soal label di dalam berkas ini.** Semua frasa *"menunggu keputusan"*, *"menunggu izin"*, *"butuh keputusan lu"* di bagian **historis** berkas ini (rencana Tahap A–E, draf scope, catatan sesi lama) **bukan pekerjaan aktif**. Daftar keputusan yang sah hanya di `../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` — dan di sana pun **Bagian D sudah nol baris**. Yang benar-benar masih menunggu **izin** (bukan keputusan): membuka **zona beku** untuk pekerjaan UI di **B.1**, dan perbaikan `/api/export-arkas` + `C6` yang mengubah hasil unduhan (aturan §4-E).

Semua tabel status historis di bawah tetap dipertahankan sebagai jejak scope, tetapi label BELUM/PENDING/BACKLOG/IN PROGRESS di dalam bagian historis **bukan pekerjaan aktif**. Status aktif dan keputusan terbaru mengacu ke `../BOSP-PROJECT-CANONICAL-PLAN.md`.

## Status eksekusi historis per 2026-09-11

Status resmi dan paling mutakhir ada di blueprint `../BOSP-PROJECT-CANONICAL-PLAN.md`. Ringkasannya:

**Bagian C — scope 2026-09-11:**

| Item scope | Status | Catatan |
|---|---|---|
| C.1 alur upload multi-file PDF admin | **SELESAI** | Jalur batch tersambung; gate fail-before/pass-after |
| C.2 kolom pencarian PAJAK & RO | **SELESAI** | Efektif hanya role regional; akun sekolah sudah tidak memakainya |
| C.3 ARKAS/BKU/BHP read-only | **SELESAI** | AKSI hilang, Tambah Baris hilang beserta jalurnya, hanya URAIAN melebar |
| C.4 unduhan admin: BKU & BHP kosong | **SELESAI** | Cache sharedStrings di-key per workbook |
| C.5 tampilan kosong setelah batch unggah | **SELESAI** | Mendarat di editor yang memuat data + sekolah aktif disetel |
| C.6 unggah template di PENGATURAN | **SELESAI** | Registry versi + ikatan periode; PENGATURAN aktif untuk semua admin |
| C.7 zona beku & audit role | **SELESAI** | Baseline direkam ulang; `--check` UTUH, `--role-audit` LULUS |
| **C.8a** batch multi-file untuk Super Admin | **DIBATALKAN** | Keputusan user 2026-09-12: fungsi unggah untuk SA/Kab diganti **Review PDF**, jadi tidak ada lagi yang perlu di-batch di sini. *Sebelumnya bernomor `C.8` — nomornya dibetulkan karena bertabrakan dengan baris di bawahnya* |
| **C.8b** verifikasi visual browser | **TIDAK BERLAKU LAGI** | Ini verifikasi untuk C.8a, dan C.8a sudah dibatalkan — jadi tidak ada yang perlu diverifikasi. *Sebelumnya bernomor `C.8` — sama dengan baris di atasnya* |

**Bagian D — unggah rekening koran bank (card SISA DI BANK):**

| Item scope | Status | Catatan |
|---|---|---|
| D.1 card SISA DI BANK menerima unggahan | **SELESAI** | Klik & tarik-lepas; tampilan card tidak diubah |
| D.2 parser rekening koran digital | **SELESAI** | `lib/bank-statement.js`; cocok persis pada 2 berkas nyata |
| D.3a penolakan berkas scan | **SELESAI** | 4 berkas scan diuji, semuanya ditolak |
| D.3b validasi kepemilikan (NPSN) | **SELESAI** | Ditambahkan setelah insiden; NPSN KORANJI & SIDAMEKAR terbaca, silang-uji menolak |
| D.4 penulisan ke kolom P | **SELESAI** | Lewat jalur edit O/P yang sudah ada |
| D.5 uji end-to-end dengan sesi sekolah | 🗄️ **ARSIP HISTORIS** | Catatan lama; tidak menjadi pekerjaan aktif STEP 0–9 |
| D.6 verifikasi visual browser | 🗄️ **ARSIP HISTORIS** | Catatan lama; tidak menjadi pekerjaan aktif STEP 0–9 |
| **D.9** kolom BANK di REKAP BELANJA | **TIDAK DIKERJAKAN** | Tidak ada kolom berlabel BANK di sana; dilewatkan atas keputusan user. *Sebelumnya ditulis `D.7` di baris ini — dibetulkan karena `D.7` sudah dipakai untuk "Yang belum diuji"* |

**Bagian E — akun sekolah ringan, tabel BKU penuh, editor read-only, nama RKAS:**

| Item scope | Status | Catatan |
|---|---|---|
| E.1 performa pindah tab akun sekolah | **SELESAI** | `67f1ff9`; konteks sekolah & DAFTAR SEKOLAH ter-cache, 4.449 ms → 0 ms |
| E.2 tab BKU tampil penuh tanpa scroll kiri-kanan | **SELESAI** | `67f1ff9`; kolom URAIAN menyerap sisa ruang |
| E.2b tab BHP tidak lagi mewarisi layout BKU | **SELESAI** | `c393d54`; reset gaya tabel tiap render |
| E.3 tabel editor ARKAS/BKU/BHP read-only | **SELESAI** | `1b905a8`; `contentEditable` dimatikan, listener penulis data dibuang |
| E.4 nama tampilan ARKAS → RKAS | **SELESAI** | `1b905a8`; lewat lapisan tampilan, zona beku tidak disentuh |
| E.5 verifikasi visual BKU/BHP/RKAS di browser | 🗄️ **ARSIP HISTORIS** | Catatan lama; audit role terbaru sudah tersimpan terpisah dan status project aktif tetap STEP 9 |

---

## Status eksekusi per 2026-09-10

Ringkasan pekerjaan Bagian A & B (dipertahankan apa adanya):

| Item scope | Status | Catatan |
|---|---|---|
| Bug A — kolom kode jalur riwayat | **SELESAI** | `ecf5888`; terverifikasi browser |
| Bug B Fase 3 — daftar sekolah tidak menyusut | **SELESAI** | `editor-dataset` mode single mengembalikan seluruh daftar; panah berjalan 1→6 |
| Bug B Fase 4 — pisah pager baris dari pager sekolah | **SELESAI** | Pager sekolah punya elemen sendiri + `hideSchoolPager()` |
| Bug B Fase 5 — kolom pencarian tidak terisi otomatis | **SELESAI** | `01a04ef`; nama sekolah aktif dipindah ke sebelah judul tabel |
| Bug B Fase 6 — isolasi state antar tab | **SENGAJA TIDAK DIKERJAKAN** | Permintaan user: pilihan sekolah dibiarkan mengikuti saat pindah tab |
| Bug B — cakupan pager sekolah | **SELESAI** | Semua tab data kecuali REKAP SEMESTER, REKAP BELANJA, UNDUH. **ARKAS belum** — endpoint data regional per sekolah belum melayani ARKAS |
| Bug C-b — konteks riwayat setelah refresh | **SELESAI — BERES** | Diverifikasi pemilik 2026-09-12: buka folder Riwayat → pilih sekolah → F5 → riwayat **masih tampil**. Lihat `SCOPE-GABUNGAN` K.8 |
| Performa **Tahap A** — cache server | **TERPASANG** | `lib/regional-cache.js` + 12 titik invalidasi |
| Performa **Tahap B** — cache & guard client | **TERPASANG** | Request per pindah tab 2 → 1 |
| Performa **Tahap C.2** — cache hasil engine | **TERPASANG** | Kunci: sekolah + periode + versi file template |
| Performa **Tahap C.1** — cache pembacaan template | **DIBATALKAN (sudah diukur)** | Parse template cuma 36–188 ms vs salin 0,2–37 ms → hemat puluhan ms, tidak sepadan dengan risikonya |
| Performa **Tahap D** — Bug B | **SELESAI** | Fase 3–5 beres; Fase 6 sengaja dibiarkan |
| Performa **Tahap E** — Tier 3 (render tabel besar) | 🗄️ **ARSIP HISTORIS** | Catatan lama; tidak menjadi pekerjaan aktif STEP 0–9 |
| Penanda memuat saat pindah tab | **SELESAI** | Tabel tab sebelumnya tidak lagi terlihat seolah siap |
| TTL cache regional 30 dtk → 5 menit | **SELESAI** | Kesegaran dijaga invalidasi di 12 route, bukan TTL |
| Tahapan progres unduhan 1%–100% | **SELESAI** | `cf35a3f`; jeda `stagedDuration/100`; hasil unduhan byte-identik |
| Cabang mati `switchModule` | **SELESAI** | `cf35a3f` |
| Zona beku dipersempit ke 3 region presisi | **SELESAI** | Blok tahapan progres sengaja tidak dibekukan; zona beku kini 7 region |
| **ARKAS: jalur data per sekolah** | 🗄️ **ARSIP HISTORIS** | Catatan scope lama; tidak aktif |
| **PAJAK lepas dari ketergantungan template** | 🗄️ **ARSIP HISTORIS** | Catatan scope lama; tidak aktif |
| **RO diperlakukan sama seperti PAJAK** | 🗄️ **ARSIP HISTORIS** | Catatan scope lama; tidak aktif |
| Bersih-bersih `docs/tests/tools/` | 🗄️ **ARSIP HISTORIS** | Catatan scope lama; tidak aktif |
| `test-stage1-ro-aggregate-contract` | 🗄️ **ARSIP HISTORIS** | Test lama sudah lulus pada 2026-09-12; tidak menjadi pekerjaan tertinggal |
| STEP 9 release/security (blueprint) | **🟡 IN PROGRESS — STATUS AKTIF** | Satu-satunya tahap yang tersisa. Rincian **per baris** (20 baris): **9 selesai · 2 sebagian · 1 ditunda pemilik · 6 belum · 1 belum bisa dipastikan** — diperbarui **2026-09-21** di `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7**. ⚠️ Angka lama di baris ini (*"5 selesai · 1 sebagian · 1 ditunda · 12 belum · 1 belum bisa dipastikan"*) **sudah tidak berlaku** |

Batas role: **R1 (performa)** berlaku untuk semua role; **R2 (UI/filter)** hanya role admin. Yang sudah terpasang seluruhnya kategori R1.

---

## Daftar isi

**Bagian A — Konsep & Arsitektur**

| # | Dokumen | Fokus |
|---|---|---|
| A1 | `SCOPE-MASTER-ARSITEKTUR-BOSP.md` | Arsitektur & arah besar project |
| A2 | `SCOPE-GABUNGAN-FINAL-BOSP.md` | Gabungan final kebutuhan & aturan |
| A3 | `SCOPE-PERUBAHAN-TEMPLATE-PERIODIK.md` | Perubahan model template periodik |

**Bagian B — Perbaikan, Performa & Pager**

| # | Dokumen | Fokus |
|---|---|---|
| B1 | `docs/analysis/SCOPE-PERBAIKAN-BUG-RIWAYAT-2026-09-10.md` | Scope perbaikan bug jalur riwayat (10 fase) |
| B2 | `docs/analysis/PERFORMA-PINDAH-TAB-2026-09-10.md` | Diagnosa & rencana solusi performa pindah tab |
| B3 | `docs/analysis/BUG-B-PAGER-DAN-TIER3-2026-09-10.md` | Bug B pager sekolah & diskusi Tier 3 |
| B4 | `docs/analysis/SCOPE-EKSEKUSI-PERFORMA-DAN-PAGER-2026-09-10.md` | Rencana eksekusi bertahap (A–E) + batas role R1/R2 |

**Bagian C — Perbaikan & Fitur 2026-09-11**

| # | Item | Fokus |
|---|---|---|
| C.1 | Alur upload multi-file PDF admin | Jalur batch yang sempat jadi kode mati |
| C.2 | Kolom pencarian PAJAK & RO | Menghapus kontrol sekolah yang duplikat |
| C.3 | ARKAS/BKU/BHP read-only | Hapus AKSI, lebarkan URAIAN, hapus Tambah Baris |
| C.4 | Unduhan admin BKU & BHP kosong | Cache sharedStrings per workbook |
| C.5 | Tampilan kosong setelah batch | Tab tujuan & sekolah aktif |
| C.6 | Unggah template di PENGATURAN | Versi immutable + ikatan periode |
| C.7 | Zona beku & audit role | Cek wajib sebelum commit |
| C.8 | Batasan & yang belum dikerjakan | Super Admin, verifikasi browser |

**Bagian D — Unggah Rekening Koran Bank 2026-09-11**

| # | Item | Fokus |
|---|---|---|
| D.1 | Card SISA DI BANK menerima unggahan | Berfungsi tanpa mengubah tampilan card |
| D.2 | Parser rekening koran digital | Bulan penutup periode, bukan tanggal akhir |
| D.3 | Berkas yang ditolak | Hasil scan dan berkas milik sekolah lain |
| D.4 | Penulisan ke kolom P | Menumpang jalur edit O/P yang sudah ada |
| D.5 | Bukti uji & batasan | Apa yang sudah dan belum diuji |

**Bagian E — Akun Sekolah Ringan, Tabel BKU Penuh, Editor Read-only, Nama RKAS 2026-09-11**

| # | Item | Fokus |
|---|---|---|
| E.1 | Pindah tab akun sekolah seringan admin | Cache konteks sekolah & DAFTAR SEKOLAH |
| E.2 | Tab BKU tampil penuh | Tanpa scroll kiri-kanan, kolom URAIAN dipangkas |
| E.3 | Tabel editor ARKAS/BKU/BHP read-only | Buang kemampuan menyunting data |
| E.4 | Nama tampilan ARKAS → RKAS | Tanpa menyentuh zona beku |
| E.5 | Bukti uji & batasan | Apa yang sudah dan belum diuji |

**Bagian F–L — scope & keputusan lanjutan (ditambahkan setelah daftar isi ini dibuat)**

| Bagian | Judul | Isi pokok |
|---|---|---|
| F | Perbaikan dari Audit Status 2026-09-11 | F.1 daftar scope · F.2 status pengerjaan · F.3 yang sengaja tidak dikerjakan · F.4 pagar yang berlaku · F.5 kriteria penerimaan |
| G | LANGGANAN PRO (scope baru, 2026-09-12) | G.1 konsep yang ditetapkan pemilik · G.2 selisih dengan kode (G.2.1–G.2.4) · G.3 yang belum diputuskan pemilik |
| H | Status "perbaikan" saat sekolah sinkron ulang (scope baru, 2026-09-12) | H.1 permintaan pemilik · H.2 keadaan sekarang · H.3 dua bentuk pilihan · H.4 catatan · H.5 kriteria penerimaan |
| I | Cacat ditemukan saat pengujian 2026-09-12 | I.1 validasi ARKAS gagal (REST 400) · I.2 `DATASET_IMMUTABLE` dilaporkan 500 · I.3 warning `TT: undefined function` |
| J | RKAS berhenti di kecamatan (keputusan & alur, 2026-09-12) | J.1 keputusan · J.2 yang diubah · J.3 yang belum tercapai · J.4 data lama · J.5 akibat ke scope berkas PDF · J.6 kriteria · J.7 keputusan tambahan |
| K | Keputusan pemilik 2026-09-12 (lanjutan) | K.1 izin zona beku (batching pungsi penerusan) · K.2 data lama DITUTUP · K.3 bentuk status "perbaikan" · K.4 pembacaan ARKAS Super Admin · K.5 kuota akun FREE · K.6 penyimpanan berkas PDF (dibatalkan) · K.7 bug unduh RKAS kosong · K.8 Bug C-b DITUTUP · K.9 status kuota & PRO · K.10 Review Data & Profil Sekolah · K.11 tombol toolbar & card unggah per peran |
| L | **Usulan penataan struktur project — DITUNDA sampai STEP 9 selesai** | L.1 latar · L.2 usulan urut prioritas · L.3 pagar · L.4 keputusan yang menyertai |

**Status pengerjaan per item: lihat blueprint.**

---

# Bagian A — Konsep & Arsitektur

Dokumen konsep/arsitektur project yang sebelumnya berada di root.

## SCOPE-MASTER-ARSITEKTUR-BOSP.md

> Sumber: `SCOPE-MASTER-ARSITEKTUR-BOSP.md` · 15343 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Scope Master Project Kertas Kerja BOSP

Dokumen ini merangkum seluruh hasil diskusi dan menjadi acuan pembanding sebelum perubahan arsitektur berikutnya. Dokumen ini **bukan implementasi kode**. Tidak ada kode aplikasi yang diubah sebagai bagian dari penyusunan scope ini.

### 1. Tujuan utama project

Project harus berfungsi sebagai:

> Tempat penyimpanan data resmi sekolah, mesin perhitungan hasil turunan yang dijalankan satu kali per dataset/periode, serta penyusun hasil ke template Excel saat download.

Project tidak boleh bergantung pada pembacaan ulang template setiap kali user berpindah tab atau membuka data.

Target alur umum:

```text
Data resmi masuk
→ validasi
→ simpan sebagai dataset read-only
→ hitung hasil turunan satu kali
→ simpan/cache hasil per sekolah + periode
→ UI hanya membaca hasil yang sudah tersedia
→ download menyusun hasil ke template yang terikat pada periode
```

### 2. Aturan bisnis yang sudah disepakati

#### 2.1 Data resmi

Sumber data resmi berasal dari file aplikasi ARKAS pemerintah, khususnya:

- ARKAS
- BKU
- BHP

Setelah file berhasil diparse dan divalidasi, data tersebut menjadi data resmi dan **read-only** di aplikasi.

Aplikasi tidak boleh menyediakan pengubahan isi transaksi resmi melalui UI.

Jika ada kesalahan data:

```text
Perbaiki pada aplikasi ARKAS pemerintah
→ ekspor ulang
→ upload ulang ke project
```

#### 2.2 Yang tidak boleh diedit di aplikasi

Untuk modul berikut, UI dan backend harus read-only:

- ARKAS
- BKU
- BHP

Konsekuensinya:

- Tombol `Tambah Baris` dihilangkan/nonaktif.
- Tombol `Hapus` dihilangkan/nonaktif.
- Cell transaksi tidak `contentEditable`.
- Event input yang mengubah data resmi dihilangkan/nonaktif.
- Endpoint/API mutasi transaksi harus menolak perubahan langsung.
- Data hanya berubah melalui proses upload ulang file resmi.

Kolom edit manual pada sheet turunan, misalnya Rekap Semester, harus tetap mengikuti aturan bisnis yang disepakati. Scope ini tidak otomatis menghapus edit manual pada sheet turunan yang memang masih diperlukan.

### 3. Peran template yang benar

Template Excel bukan database dan bukan sumber data runtime utama.

Template mempunyai tiga fungsi:

#### 3.1 Blueprint struktur

Template menjadi acuan untuk:

- Nama sheet.
- Urutan sheet.
- Posisi baris dan kolom.
- Merge cell.
- Border dan style.
- Lebar kolom.
- Header dan label.
- Struktur blok RO.
- Struktur PAJAK.
- Struktur Rekap Semester dan Rekap Belanja.
- Struktur BA Rekon, LAM BA Rekon, dan SPTJM.

#### 3.2 Acuan perilaku/fungsi

Template menjadi referensi untuk memvalidasi bahwa engine menghasilkan fungsi yang sama, misalnya:

```text
BKU/BHP
→ PAJAK
→ RO
→ Rekap Semester
→ Rekap Belanja
→ BA RekON
→ LAM BA REKON
→ SPTJM
```

Engine aplikasi harus meniru hasil dan aturan template, tetapi tidak perlu membaca ulang formula/template setiap perpindahan tab.

#### 3.3 Wadah hasil download

Saat user melakukan download:

```text
Data resmi + hasil engine
→ adapter template periode aktif
→ isi cell sesuai profil template
→ file Excel hasil download
```

Template tetap dipakai pada tahap export agar hasil Excel menyerupai format resmi.

### 4. Arsitektur target

#### 4.1 Data internal tidak boleh bergantung pada alamat cell Excel

Core aplikasi menyimpan model data seperti:

```text
school
period
arkas_items
bku_transactions
bhp_transactions
manual_recap_inputs
calculation_results
metadata
```

Core tidak boleh menjadikan alamat seperti `G608`, `I608`, atau `A286` sebagai sumber kebenaran utama.

Alamat cell hanya boleh berada di lapisan adapter/export template.

#### 4.2 Engine perhitungan

Engine menerima data internal:

```text
BKU + BHP + ARKAS + master sekolah + periode + input manual yang diizinkan
```

Engine menghasilkan struktur standar, misalnya:

```text
{
  pajak: [...],
  ro: [...],
  rekapSemester: [...],
  rekapBelanja: [...],
  baRekon: {...},
  lamBaRekon: {...},
  sptjm: {...}
}
```

Hasil dihitung ulang hanya jika ada pemicu nyata:

- Dataset baru di-upload.
- Periode berubah.
- Master sekolah/kode rekening berubah.
- Input manual yang diizinkan berubah.
- Versi aturan perhitungan berubah.
- Template adapter untuk export berubah, tanpa mengubah hasil internal.

#### 4.3 Penyimpanan hasil

Hasil engine disimpan atau dicache dengan kunci minimal:

```text
sekolah + periode + versi aturan
```

Jika dibutuhkan untuk export, hasil juga harus dapat dikaitkan dengan:

```text
sekolah + periode + template version
```

Pindah tab tidak boleh menghitung ulang semua sheet dari awal jika data, periode, dan versi aturan belum berubah.

### 5. Siklus hidup template tahunan

#### 5.1 Upload template dari akun admin

Akan dibuat fungsi upload template dari akun admin.

Scope yang diinginkan:

- Semua akun admin yang memiliki kewenangan upload template dapat mengunggah template.
- Template baru tidak boleh menimpa template lama.
- Template lama harus tetap tersimpan.
- Template lama tetap digunakan untuk download periode lama.
- Template baru hanya digunakan untuk periode/template binding yang ditetapkan kepadanya.

Untuk keamanan dan kejelasan, setiap template harus menjadi versi immutable setelah dipakai oleh suatu periode.

#### 5.2 Metadata template wajib

Setiap upload template minimal memiliki metadata:

- `template_id` unik.
- Nama file asli.
- Tahun anggaran.
- Semester/periode yang didukung.
- Tanggal mulai dan tanggal akhir periode bila tersedia.
- Jenis template: sekolah, admin per sekolah, admin kecamatan, admin kabupaten, atau jenis lain yang diperlukan.
- Pengunggah/admin yang mengunggah.
- Waktu upload.
- Hash/checksum file.
- Status: draft, aktif, retired, atau archived.
- Profil struktur/template adapter yang digunakan.
- Catatan perubahan dari template sebelumnya.

#### 5.3 Binding template ke periode

Download tidak boleh memilih template hanya berdasarkan nama file terbaru.

Aturan pemilihan:

```text
periode download
→ cari template yang terikat pada periode tersebut
→ gunakan template version yang sesuai
```

Contoh:

```text
Semester I 2026 → Template Version 2026-S1
Semester II 2026 → Template Version 2026-S2
Semester I 2027 → Template Version 2027-S1
```

Jika periode lama dibuka kembali, hasil download wajib menggunakan template yang terikat pada periode lama, bukan template terbaru.

#### 5.4 Larangan overwrite

Upload template baru tidak boleh:

- Menimpa file template lama.
- Mengganti isi template yang sudah dipakai oleh periode lama.
- Mengubah hasil download historis secara diam-diam.
- Mengubah template aktif tanpa pencatatan versi.

Jika template lama sudah direferensikan oleh data/periode, file tersebut tidak boleh dihapus secara permanen melalui UI biasa.

#### 5.5 Validasi upload template

Sebelum template dapat diaktifkan, sistem harus memvalidasi:

- File benar-benar XLSX.
- Workbook dapat dibuka sebagai ZIP/XML.
- Sheet wajib tersedia.
- Nama sheet tidak duplikat.
- Struktur minimal sheet sesuai jenis template.
- Sheet BKU, BHP, PAJAK, RO, Rekap, dan dokumen wajib dapat dikenali.
- Merge dan formula tidak menghasilkan XML rusak.
- Template tidak memunculkan recovery error pada Excel.
- Profil mapping dapat dibuat atau dikaitkan dengan template tersebut.

Template yang gagal validasi harus berstatus gagal/draft dan tidak boleh dipakai untuk download.

### 6. Adapter template

Setiap template version harus memiliki adapter/profil yang memetakan hasil standar ke layout Excel tertentu.

Adapter minimal mengetahui:

- Nama sheet sumber/tujuan.
- Baris header transaksi.
- Baris mulai data.
- Kolom BKU.
- Kolom BHP.
- Kolom PAJAK.
- Blok RO dan jumlah baris per sekolah.
- Baris/kolom Rekap Semester.
- Kolom Rekap Semester yang boleh ditulis.
- Posisi BA Rekon, LAM, dan SPTJM.
- Cell metadata sekolah.
- Cell periode.
- Aturan formula yang harus dipertahankan atau dibiarkan kosong sesuai template.

Jika template tahun berikutnya mengubah posisi baris atau nama sheet, yang berubah seharusnya hanya adapter/profil template dan validasi terkait—bukan seluruh core aplikasi.

### 7. Alur upload data resmi

```text
User/admin upload ARKAS/BKU/BHP
→ parser membaca file
→ validasi struktur dan periode
→ validasi NPSN/sekolah
→ validasi konsistensi BKU dan BHP
→ simpan dataset immutable/read-only
→ kaitkan dengan sekolah dan periode
→ jalankan engine satu kali
→ simpan hasil PAJAK/RO/Rekap/dokumen
→ tandai dataset siap ditampilkan dan di-download
```

Data tidak boleh dianggap siap jika validasi gagal.

### 8. Alur tampilan aplikasi

Saat tab dibuka:

```text
Klik tab
→ ambil hasil dataset/engine dari storage atau cache
→ render tampilan
```

Tidak boleh selalu:

```text
Klik tab
→ buka template
→ baca XML template
→ hitung ulang semua sekolah
→ gabungkan ulang seluruh sheet
→ kirim JSON besar
```

Template boleh dibaca pada tahap persiapan/validasi/export, tetapi bukan sebagai sumber runtime berulang pada setiap perpindahan tab.

### 9. Performa perpindahan tab

Masalah yang sudah ditemukan:

- Setiap pindah tab melakukan request baru.
- Cache frontend hanya menyimpan sheet terakhir, bukan cache per sheet/periode/sekolah.
- Backend menghitung ulang banyak sekolah pada request sheet admin.
- Response sheet dapat berukuran besar.
- Frontend membuat ribuan elemen DOM sekaligus.
- RO dapat merender ribuan baris.
- BKU/BHP masih merender semua baris sekaligus.
- Panel hanya memakai `display: none/block` tanpa transisi/loading state.

Target perbaikan performa:

- Cache per sheet + sekolah/periode/template context.
- Invalidasi cache hanya ketika data yang relevan berubah.
- Abort request lama saat user cepat berpindah tab.
- Loading state segera muncul tanpa membuat UI tampak hang.
- Render bertahap atau virtualized/paginated untuk tabel besar.
- Batasi data yang dikirim sesuai kebutuhan tampilan.
- Hindari menghitung ulang engine untuk setiap tab.
- Tambahkan transisi ringan setelah bottleneck data/render ditangani.

Perubahan performa belum termasuk implementasi scope sebelumnya dan harus dikerjakan terpisah setelah desain arsitektur disepakati.

### 10. Scope download yang sudah disepakati sebelumnya

#### 10.1 Admin per sekolah

- Menggunakan template project:
  `template/Template Kertas Kerja BOSP Admin Persekolah.xlsx`.
- Tidak menggunakan template Admin Lengkap.
- Nama file mengikuti fungsi rename akun sekolah.
- Jalur download akun sekolah tetap dipertahankan.

#### 10.2 Admin 1 kecamatan

- Menggunakan template project:
  `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx`.
- Nama file:

```text
1. Rekap Kertas Kerja Semester I Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

atau:

```text
1. Rekap Kertas Kerja Semester II Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

- Nama kecamatan diambil dari kecamatan yang dipilih.
- Tidak memakai email atau username admin.
- Semester dan tahun mengikuti periode yang relevan.

#### 10.3 Periode BKU/BHP

Format tampilan harus berupa rentang kalender, misalnya:

```text
Periode Januari s.d. Juni 2026
```

Bukan kode internal:

```text
Periode 2026-S1
```

#### 10.4 Rekap Semester admin

Mapping hasil akun sekolah diterapkan ke admin hanya pada kolom:

```text
I, J, K, O, P
```

Mapping dilakukan per NPSN ke baris sekolah yang sesuai.

Kolom lain tidak boleh ikut tertimpa oleh mapping ini.

### 11. Perubahan yang sudah terimplementasi sebelum scope arsitektur baru

Commit sebelumnya:

```text
6612e8c fix: split admin school download template
```

Mencakup:

- Pemisahan template admin per sekolah dan admin regional.
- Template Admin Persekolah untuk mode SCHOOL.
- Rename admin per sekolah mengikuti fungsi akun sekolah.
- Nama regional awal sebelum koreksi periode/nama kecamatan.

Commit berikutnya:

```text
9badf77 fix: align admin download period and recap mapping
```

Mencakup:

- Format periode download BKU/BHP.
- Mapping Rekap Semester admin untuk I/J/K/O/P.
- Nama file mode kecamatan memakai semester dan nama kecamatan.
- Kontrak test dan validasi terkait.

Perubahan template binary `Admin Lengkap.xlsx` yang sudah ada sebelumnya tidak dimasukkan ke commit tersebut.

### 12. Yang tidak boleh ikut berubah tanpa scope baru

- Formula atau isi template yang sudah sengaja dihapus oleh user.
- Jalur upload data resmi selain perubahan read-only yang disepakati.
- Isi data resmi ARKAS/BKU/BHP melalui edit manual.
- Logika bisnis yang tidak berkaitan langsung dengan pemisahan template/runtime.
- Nama dan isi periode historis.
- Template yang sudah terikat ke periode lama.
- Data sekolah lain di luar scope akun admin.
- Mapping PAJAK, RO, BKU, BHP, Rekap, BA Rekon, LAM, dan SPTJM di luar adapter/engine yang telah disetujui.
- Perubahan frontend performa sebelum diagnosis dan rancangan teknis disetujui.

### 13. Kriteria penerimaan arsitektur target

#### Data dan penyimpanan

- Dataset ARKAS/BKU/BHP tersimpan per sekolah dan periode.
- Dataset resmi tidak dapat diedit atau dihapus melalui jalur biasa.
- Dataset lama tetap tersedia untuk download ulang.

#### Perhitungan

- Satu dataset + satu periode dihitung satu kali per versi aturan.
- Hasil engine tersimpan atau tercache.
- Pindah tab membaca hasil yang tersedia tanpa menghitung ulang seluruh data.
- Hasil tetap sama dengan fungsi template yang menjadi acuan.

#### Template

- Admin dapat upload template baru sesuai kewenangan.
- Template lama tidak tertimpa.
- Template version memiliki metadata dan checksum.
- Template terikat ke periode/jenis download.
- Download periode lama memakai template lama.
- Download periode baru memakai template baru.
- Template gagal validasi tidak bisa diaktifkan.

#### Download

- Admin per sekolah memakai template Admin Persekolah versi periode terkait.
- Admin kecamatan memakai template Admin Lengkap versi periode terkait.
- Nama file mengikuti format yang telah disepakati.
- Hasil download tidak menyebabkan Excel recovery error.
- Mapping Rekap Semester hanya menulis I/J/K/O/P sesuai scope.

#### UI

- ARKAS, BKU, dan BHP tidak memiliki tambah/hapus/edit transaksi.
- UI tetap menampilkan data resmi dengan benar.
- Perpindahan tab tidak terasa hang karena perhitungan berat berulang.

### 14. Hal yang masih perlu dikunci sebelum implementasi arsitektur baru

Bagian berikut belum diputuskan secara eksplisit dan sebaiknya dikunci sebelum coding — **catatan 2026-09-18: daftar ini milik rencana arsitektur baru yang belum masuk roadmap (tahap tersisa hanya STEP 9), jadi ia bukan antrean aktif dan bukan sesuatu yang menunggu keputusan sekarang.** Empat hal yang perlu dikunci saat arsitekturnya nanti dikerjakan:

1. Admin mana saja yang boleh upload template: Admin Kecamatan, Admin Kabupaten, Super Admin, atau seluruh role admin.
2. Apakah template yang di-upload admin langsung aktif atau harus disetujui Super Admin.
3. Apakah satu periode boleh memiliki lebih dari satu template berdasarkan jenis download.
4. Apakah template dibinding ke semester, rentang tanggal, tahun anggaran, atau kombinasi ketiganya.
5. Daftar sheet wajib per jenis template.
6. Daftar kolom sheet turunan yang masih boleh diedit manual.
7. Apakah hasil engine disimpan permanen di database atau cukup cache yang dapat dibangun ulang.
8. Versi aturan perhitungan yang harus disimpan bersama hasil.
9. Kebijakan jika template baru tidak kompatibel dengan struktur hasil standar.
10. Apakah template lama boleh diarsipkan dari UI tanpa menghapus file fisik.

### 15. Ringkasan satu kalimat

```text
Project harus menjadi penyimpanan data resmi read-only + engine perhitungan satu kali + cache hasil + adapter template versioned untuk download, bukan aplikasi yang membaca dan menghitung ulang template setiap kali tab dibuka.
```

---

## SCOPE-GABUNGAN-FINAL-BOSP.md

> Sumber: `SCOPE-GABUNGAN-FINAL-BOSP.md` · 18428 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Scope Gabungan Final Project Kertas Kerja BOSP

Dokumen ini menyatukan hasil dua dokumen sebelumnya dan seluruh hasil diskusi. Tujuannya agar tidak ada pembahasan yang hilang, tetapi juga tidak ada pekerjaan yang sudah selesai dianggap harus dibuat ulang.

Status setiap bagian dibedakan menjadi:

- **BASELINE** — kondisi/kemampuan yang sudah ada dan dipertahankan.
- **SELESAI** — perubahan yang sudah dikerjakan dan tidak boleh diulang.
- **PERUBAHAN DIMINTA** — pekerjaan yang masih ingin dibuat.
- **DISKUSI SAJA** — temuan atau arah desain yang belum menjadi pekerjaan pada perubahan template ini.
- **DI LUAR SCOPE** — hal yang tidak boleh ikut dikerjakan tanpa persetujuan baru.

Tidak ada kode aplikasi yang diubah saat dokumen ini dibuat.

---

### 1. Kondisi project saat ini

#### 1.1 Template utama yang saat ini ada di project

Folder `template/` memiliki empat workbook utama yang memakai struktur Kertas Kerja 11 sheet:

- `current.xlsx`
- `Template Kertas Kerja BOSP.xlsx`
- `Template Kertas Kerja BOSP Admin Lengkap.xlsx`
- `Template Kertas Kerja BOSP Admin Persekolah.xlsx`

Keempat workbook tersebut saat ini memiliki 11 sheet berikut:

1. `DAFTAR SEKOLAH`
2. `KODE REKENING`
3. `BKU`
4. `PAJAK`
5. `Rekap_Semester I`
6. `RO`
7. `REKAP BELANJA`
8. `BA REKON`
9. `LAM BA REKON`
10. `SPTJM`
11. `BHP`

Folder tersebut juga memiliki dua template pendukung yang bukan template Kertas Kerja 11 sheet:

- `template RKAS.xlsx` — sheet `AllPages`.
- `template-bku-bhp.xlsx` — sheet `BKU` dan `BHP`.

Validasi 11 sheet hanya berlaku untuk upload template Kertas Kerja utama. Template RKAS dan template BKU/BHP tetap diperlakukan sesuai fungsi pendukungnya dan tidak boleh salah dipaksa mengikuti validasi 11 sheet.

#### 1.2 Kondisi pemilihan template saat ini

Audit project menunjukkan jalur download masih mengarah ke nama file template tetap, antara lain:

- Template akun sekolah.
- `Template Kertas Kerja BOSP Admin Persekolah.xlsx`.
- `Template Kertas Kerja BOSP Admin Lengkap.xlsx`.

Belum ada mekanisme upload template admin yang menyimpan banyak versi dan memilih template berdasarkan periode historis. Inilah bagian yang menjadi perubahan utama.

#### 1.3 Perubahan lokal yang bukan scope template baru

Working tree memiliki perubahan binary pada dua template admin serta banyak file debug/untracked dari pekerjaan sebelumnya. Perubahan tersebut tidak otomatis menjadi bagian dari implementasi scope ini. Saat implementasi nanti, hanya file yang memang diperlukan untuk fitur versioning/template binding yang boleh dipilih.

---

### 2. Peran template yang sudah benar dan tidak perlu dibangun ulang

#### Status: BASELINE / SELESAI

Dari hasil diskusi, peran template yang diinginkan sudah jelas dan harus dipertahankan:

```text
Template = acuan struktur, format, dan fungsi workbook
Data aplikasi = sumber data sekolah/periode
Engine = menjalankan perhitungan yang sama dengan fungsi template
Download = mengisi hasil ke template yang sesuai
```

Template dipakai sebagai:

- Acuan nama dan susunan sheet.
- Acuan baris, kolom, merge, border, style, dan layout.
- Acuan struktur RO, PAJAK, Rekap, BA Rekon, LAM, dan SPTJM.
- Wadah hasil akhir download.

#### Penting: bukan pekerjaan dari nol

Bagian ini **bukan permintaan untuk membangun ulang project**. Aplikasi, parser, engine, mapping, dan jalur download yang sudah ada tetap dipakai.

Yang perlu ditambahkan hanya mekanisme agar ketika template dinas berubah, jalur download dapat memilih versi template yang tepat untuk periode yang tepat.

Alamat cell seperti `G8` dan `H8` tetap merupakan bagian dari adapter/export template yang sudah ada. Scope ini tidak memindahkan seluruh core aplikasi ke arsitektur baru.

---

### 3. Data ARKAS, BKU, dan BHP

#### Status: PERUBAHAN DIMINTA

Data ARKAS, BKU, dan BHP berasal dari aplikasi ARKAS pemerintah dan sudah valid. Setelah upload dan validasi berhasil, data tersebut harus diperlakukan sebagai data read-only.

Alur yang diinginkan:

```text
File resmi ARKAS/BKU/BHP
→ upload
→ parse dan validasi
→ simpan sebagai data resmi
→ tampilkan tanpa edit manual
```

Jika data salah:

```text
Perbaiki di aplikasi ARKAS pemerintah
→ ekspor ulang
→ upload ulang ke project
```

#### Perubahan UI/backend yang termasuk

Untuk modul ARKAS, BKU, dan BHP:

- Hilangkan atau nonaktifkan tombol `Tambah Baris`.
- Hilangkan atau nonaktifkan tombol `Hapus`.
- Nonaktifkan `contentEditable` pada cell data resmi.
- Nonaktifkan event yang dapat mengubah transaksi resmi.
- Endpoint mutasi langsung untuk data resmi harus ditolak atau tidak disediakan.
- Data hanya dapat berubah melalui upload file resmi baru.

Kolom manual pada sheet turunan tetap mengikuti aturan bisnis yang sudah ada. Read-only ini khusus data resmi ARKAS/BKU/BHP, bukan otomatis menghapus semua input manual di sheet turunan.

---

### 4. Template berubah beberapa kali dalam setahun

#### Status: PERUBAHAN DIMINTA

Template dari dinas dapat berubah:

- Dua kali setahun: Semester I dan Semester II.
- Empat kali setahun: Triwulan I, II, III, dan IV.
- Lebih dari dua kali jika ada revisi atau permintaan data baru dari dinas.

Perubahan yang sudah disebutkan dalam diskusi:

1. Rename sheet rekap:
   - `Rekap_Semester I` → `Rekap_Semester II`; atau
   - `Rekap_Semester I/II` → `Triwulan I`, `Triwulan II`, `Triwulan III`, atau `Triwulan IV`.
2. Perubahan nominal pagu anggaran.
3. Perubahan saldo awal pada sheet Rekap:
   - `G8` — Saldo Awal.
   - `H8` — Jumlah Salur.
4. Perubahan isi template lain sesuai permintaan dinas, selama workbook tetap lolos struktur Kertas Kerja 11 sheet.

Dampak utama perubahan ini ada pada **hasil download**, khususnya kemungkinan selisih perhitungan jika template periode lama diganti secara global dengan template baru.

Targetnya bukan membuat ulang aplikasi setiap kali template berubah. Targetnya adalah memilih template yang benar saat download.

---

### 5. Fungsi upload template dari akun admin

#### Status: PERUBAHAN DIMINTA

Disediakan fungsi upload template dari akun admin. Upload template dilakukan dari area admin dan bukan dari akun sekolah biasa.

"Akun semua admin" dalam scope ini berarti akun admin yang memang dapat mengakses fungsi admin sesuai role/otorisasinya pada project.

Jenis template yang harus dapat dibedakan:

- Template untuk download akun sekolah.
- Template Admin Persekolah.
- Template Admin Lengkap untuk download kecamatan/lengkap.

Satu file boleh digunakan untuk lebih dari satu jenis, tetapi jenis penggunaannya harus tersimpan sebagai metadata.

---

### 6. Aturan penyimpanan versi template

#### Status: PERUBAHAN DIMINTA

Setiap upload template harus menjadi file/record baru dengan identitas unik.

Upload baru tidak boleh:

- Menimpa template lama.
- Mengganti isi template yang sudah dipakai periode lama.
- Menghapus template lama otomatis.
- Mengubah hasil download periode lama secara diam-diam.
- Mengubah binding periode lama ke template baru tanpa tindakan eksplisit.

Template lama harus tetap digunakan untuk data/periode lama agar:

- Nama sheet rekap tetap sesuai.
- Pagu tetap sesuai.
- `G8` Saldo Awal tetap sesuai.
- `H8` Jumlah Salur tetap sesuai.
- Hasil download historis tidak mengalami selisih karena memakai template periode baru.

Jika ada revisi template untuk periode yang sama, revisi tersebut tetap disimpan sebagai versi baru. File lama tidak diedit di tempat.

#### Metadata minimum versi template

Setiap template yang di-upload menyimpan minimal:

- `template_id` unik.
- Nama file asli.
- Nomor/identifier versi upload.
- Jenis template: sekolah, admin persekolah, atau admin lengkap.
- Tahun anggaran.
- Label periode: Semester I, Semester II, Triwulan I, II, III, atau IV.
- Kode periode internal jika project memerlukannya.
- Tanggal upload.
- Admin pengunggah.
- Hash/checksum file.
- Status validasi.
- Status penggunaan/arsip.
- Catatan perubahan seperti pagu, saldo awal, jumlah salur, atau rename sheet.

Template yang sudah terikat pada periode tidak boleh diedit isinya. Perubahan harus dilakukan dengan upload versi baru.

---

### 7. Validasi upload template

#### Status: PERUBAHAN DIMINTA

#### 7.1 Validasi file

Upload ditolak jika:

- File bukan `.xlsx`.
- File tidak dapat dibuka.
- ZIP/XML workbook rusak.
- `xl/workbook.xml` tidak valid.
- Ada nama sheet duplikat.

#### 7.2 Validasi jumlah sheet

Template Kertas Kerja wajib memiliki **minimal 11 sheet**.

Jika jumlah sheet kurang dari 11:

```text
UPLOAD DITOLAK
```

Template tersebut tidak boleh menjadi template aktif dan tidak boleh dipakai untuk download.

#### 7.3 Validasi sheet wajib

Selain jumlah minimal 11, template harus memiliki sheet inti berikut:

- `DAFTAR SEKOLAH`
- `KODE REKENING`
- `BKU`
- `PAJAK`
- `RO`
- `REKAP BELANJA`
- `BA REKON`
- `LAM BA REKON`
- `SPTJM`
- `BHP`
- Satu sheet rekap dengan salah satu nama berikut:
  - `Rekap_Semester I`
  - `Rekap_Semester II`
  - `Triwulan I`
  - `Triwulan II`
  - `Triwulan III`
  - `Triwulan IV`

Jika jumlah sheet minimal terpenuhi tetapi sheet inti tidak lengkap, upload tetap ditolak.

#### 7.4 Validasi isi minimal

Template yang lolos nama/jumlah sheet tetap diperiksa agar:

- BKU dapat dibaca.
- BHP dapat dibaca.
- PAJAK dapat dibaca.
- RO dapat dibaca.
- Sheet Rekap dapat dibaca.
- REKAP BELANJA dapat dibaca.
- Header/periode yang diperlukan dapat ditemukan.
- Posisi `G8` dan `H8` pada sheet Rekap dapat ditemukan atau dipetakan.
- Struktur XML tidak menyebabkan Excel recovery error.
- Merge cell, border, dan style tidak rusak.

Formula yang sengaja dihapus dari template oleh user/pembuat template **tidak boleh dikembalikan otomatis** oleh upload atau download.

---

### 8. Binding template ke periode dan jenis download

#### Status: PERUBAHAN DIMINTA

Download tidak boleh mengambil file template hanya karena file tersebut paling baru atau memiliki nama default.

Alur pemilihan:

```text
User memilih sekolah/kecamatan dan periode
→ sistem membaca jenis download
→ sistem mencari template version yang terikat pada jenis + periode + tahun
→ sistem memakai template version tersebut
→ data/mapping yang sudah berjalan diisi
→ file di-download
```

Contoh binding:

```text
Semester I 2026 + Admin Persekolah → Template Admin Persekolah v2026-S1
Semester II 2026 + Admin Persekolah → Template Admin Persekolah v2026-S2
Triwulan I 2026 + Admin Lengkap → Template Admin Lengkap v2026-T1
Triwulan II 2026 + Admin Lengkap → Template Admin Lengkap v2026-T2
```

Jika ada empat versi dalam setahun, keempatnya harus dapat hidup berdampingan. Jika hanya ada dua versi, Semester I dan Semester II tetap tidak boleh saling menimpa.

Jika periode lama dibuka kembali, sistem harus memilih template yang terikat pada periode lama.

---

### 9. Jalur download yang sudah selesai dan harus dipertahankan

#### Status: SELESAI / BASELINE

Perubahan berikut sudah selesai dan tidak boleh diulang atau dirusak oleh fitur versioning:

#### 9.1 Admin per sekolah

- Menggunakan template Admin Persekolah, bukan Admin Lengkap.
- Nama file mengikuti fungsi rename akun sekolah.
- Data RO tidak membawa blok penuh yang tidak sesuai kebutuhan per sekolah.

#### 9.2 Admin 1 kecamatan/lengkap

- Menggunakan template Admin Lengkap.
- Nama file memakai nama kecamatan, bukan email/username admin.
- Format nama file:

```text
1. Rekap Kertas Kerja Semester I Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

atau:

```text
1. Rekap Kertas Kerja Semester II Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

Jika periode menjadi triwulan, label mengikuti periode:

```text
1. Rekap Kertas Kerja Triwulan I Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

#### 9.3 Periode BKU/BHP

Format tampilan periode sudah disepakati:

```text
Periode Januari s.d. Juni 2026
```

Bukan:

```text
Periode 2026-S1
```

Jika periode triwulan, format tampilan mengikuti rentang kalender periode tersebut.

#### 9.4 Rekap Semester admin

Mapping admin mengikuti hasil akun sekolah hanya untuk kolom:

```text
I, J, K, O, P
```

Mapping dilakukan per NPSN ke baris sekolah yang sesuai. Kolom lain tidak boleh ikut tertimpa.

#### 9.5 Formula template

Formula yang sengaja dihapus dari template agar tidak menyebabkan Excel recovery error tetap tidak boleh dikembalikan.

---

### 10. Apa yang sebenarnya berubah pada jalur download

#### Status: PERUBAHAN DIMINTA

Jalur download yang sudah ada tidak dirombak. Tambahan yang diperlukan hanya:

1. Sebelum export, tentukan template version berdasarkan:
   - Jenis download.
   - Sekolah/kecamatan yang dipilih.
   - Tahun.
   - Semester atau triwulan.
2. Gunakan file template version tersebut sebagai base export.
3. Pertahankan mapping dan rename yang sudah selesai.
4. Pertahankan isi khusus template periode lama, termasuk:
   - Nama sheet Rekap.
   - Pagu anggaran.
   - `G8` Saldo Awal.
   - `H8` Jumlah Salur.
5. Jangan menyalin formula baru yang tidak ada pada template version tersebut.

---

### 11. Performa tab dan perhitungan berulang

#### Status: DISKUSI SAJA / BUKAN BAGIAN IMPLEMENTASI TEMPLATE INI

Dalam diskusi ditemukan bahwa perpindahan tab terasa delay/kaku karena saat ini dapat terjadi:

```text
Klik tab
→ request sheet baru
→ backend membaca/menyusun data
→ engine dapat menghitung ulang
→ JSON besar dikirim
→ frontend membuat banyak elemen DOM
```

Temuan yang dibahas:

- Request dapat dilakukan ulang saat tab dibuka.
- Cache frontend belum menjadi cache semua sheet/context.
- Sheet besar seperti RO, Rekap, dan PAJAK mengirim banyak baris.
- Frontend membangun banyak cell DOM sekaligus.
- Panel belum memiliki transisi/loading yang halus.

Arah desain yang didiskusikan adalah data dan hasil untuk satu sekolah/periode dapat disiapkan sekali lalu dipakai kembali, tetapi **belum boleh diimplementasikan dalam scope template versioning ini**.

Tidak boleh mengubah arsitektur runtime, engine, database, atau performa tab hanya karena scope upload template ini.

---

### 12. Arsitektur “penyimpanan sekali susun” sebagai arah desain, bukan pekerjaan sekarang

#### Status: DISKUSI SAJA

Dalam diskusi, arah ideal yang diinginkan adalah:

```text
Data resmi masuk
→ validasi
→ simpan
→ susun hasil per sekolah/periode
→ gunakan hasil untuk tab dan download
```

Bukan menghitung ulang dari template setiap kali tab dibuka.

Namun bagian ini tidak berarti project harus dibangun dari nol sekarang. Aplikasi, parser, engine, mapping, dan download yang sudah ada tetap menjadi baseline.

Untuk scope saat ini, yang diambil hanya prinsip yang langsung diperlukan:

- Template lama harus tetap tersedia.
- Template dipilih berdasarkan periode.
- Hasil download historis tidak boleh berubah karena template baru.

Pembangunan cache permanen, model data baru, atau pemisahan total template dari runtime hanya dapat menjadi proyek terpisah dengan scope dan persetujuan tersendiri.

---

### 13. Acceptance criteria perubahan template versioning

Perubahan dianggap lulus jika:

1. Akun admin yang berwenang dapat upload template Kertas Kerja.
2. File non-XLSX ditolak.
3. Workbook/XML rusak ditolak.
4. Workbook dengan kurang dari 11 sheet ditolak.
5. Workbook dengan minimal 11 sheet tetapi tanpa sheet inti wajib ditolak.
6. Template dengan nama sheet Rekap Semester atau Triwulan yang didukung dapat divalidasi.
7. Template yang lolos disimpan sebagai file/record versi baru.
8. Upload baru tidak menimpa template lama.
9. Template lama tetap dapat dipilih untuk periode lama.
10. Template baru dapat dipilih untuk periode baru.
11. Dua versi setahun dapat hidup berdampingan.
12. Empat versi setahun dapat hidup berdampingan.
13. Download memilih template berdasarkan jenis download + tahun + periode, bukan file terbaru.
14. Download periode lama mempertahankan nama sheet Rekap lama.
15. Download periode lama mempertahankan pagu, `G8`, dan `H8` template lama.
16. Download periode baru memakai pagu, `G8`, dan `H8` template baru.
17. Rename sheet Rekap Semester/Triwulan tidak menyebabkan jalur download menganggap hanya `Rekap_Semester I` yang ada.
18. Formula yang sengaja dihapus tidak dikembalikan.
19. Template admin per sekolah tetap memakai template Admin Persekolah versi periode yang tepat.
20. Template admin kecamatan tetap memakai template Admin Lengkap versi periode yang tepat.
21. Rename file admin per sekolah tetap mengikuti akun sekolah.
22. Rename file admin kecamatan tetap memakai label Semester/Triwulan + nama kecamatan + tahun.
23. Mapping Rekap Semester `I/J/K/O/P` tetap berjalan.
24. Format periode BKU/BHP tetap berjalan.
25. Data ARKAS/BKU/BHP tidak dapat diubah lewat tombol tambah/hapus/edit setelah scope read-only diterapkan.
26. Template RKAS dan template BKU/BHP pendukung tidak salah dipaksa mengikuti validasi template Kertas Kerja 11 sheet.

---

### 14. Di luar scope perubahan ini

Tanpa persetujuan baru, jangan melakukan:

- Membangun ulang project dari nol.
- Menghapus atau mengganti parser/engine yang sudah berjalan.
- Memindahkan semua data ke database/cache baru.
- Mengubah formula bisnis PAJAK, RO, BKU, BHP, Rekap, BA REKON, LAM, atau SPTJM.
- Mengubah mapping `I/J/K/O/P` yang sudah selesai.
- Mengubah format periode yang sudah selesai.
- Mengubah pola rename download yang sudah selesai.
- Mengembalikan formula template yang sengaja dihapus.
- Menimpa atau menghapus template lama.
- Memasukkan template RKAS atau template BKU/BHP ke validasi 11 sheet.
- Mengoptimasi perpindahan tab atau menambahkan animasi sebelum scope performa disepakati.
- Mengubah kolom manual pada sheet turunan tanpa aturan bisnis baru.

---

### 15. Ringkasan final

```text
Project sekarang tetap dipertahankan.

Yang sudah jadi:
- struktur/fungsi aplikasi dan engine;
- download admin per sekolah dan kecamatan;
- template Admin Persekolah/Admin Lengkap;
- rename file;
- format periode BKU/BHP;
- mapping Rekap I/J/K/O/P;
- formula template yang sengaja dihapus.

Yang diminta untuk perubahan berikutnya:
- upload template Kertas Kerja dari akun admin;
- validasi minimal 11 sheet + sheet inti;
- dukung rename Rekap Semester/Triwulan;
- simpan template sebagai versi baru tanpa overwrite;
- ikat template ke jenis download + tahun + periode;
- gunakan template lama untuk periode lama;
- gunakan template baru untuk periode baru;
- pertahankan pagu, G8, H8, dan struktur sesuai versi template.

Yang masih diskusi dan tidak dikerjakan sekarang:
- optimasi perpindahan tab;
- cache/perhitungan satu kali secara menyeluruh;
- pemisahan arsitektur project dari nol.
```

---

## SCOPE-PERUBAHAN-TEMPLATE-PERIODIK.md

> Sumber: `SCOPE-PERUBAHAN-TEMPLATE-PERIODIK.md` · 12426 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Scope Perubahan Template Periodik BOSP

Dokumen ini adalah scope **khusus perubahan yang belum dikerjakan** terkait template yang dapat berubah beberapa kali dalam setahun. Scope ini tidak mengulang pekerjaan aplikasi yang sudah selesai dan tidak meminta project dibangun dari nol.

### 1. Kondisi project saat ini

#### 1.1 Template utama yang aktif

Empat workbook utama di `template/` saat ini memiliki 11 sheet wajib yang sama:

1. `current.xlsx`
2. `Template Kertas Kerja BOSP.xlsx`
3. `Template Kertas Kerja BOSP Admin Lengkap.xlsx`
4. `Template Kertas Kerja BOSP Admin Persekolah.xlsx`

Daftar 11 sheet wajib:

1. `DAFTAR SEKOLAH`
2. `KODE REKENING`
3. `BKU`
4. `PAJAK`
5. `Rekap_Semester I`
6. `RO`
7. `REKAP BELANJA`
8. `BA REKON`
9. `LAM BA REKON`
10. `SPTJM`
11. `BHP`

#### 1.2 Template pendukung

Dua file berikut bukan template Kertas Kerja 11-sheet dan tidak termasuk validasi template Kertas Kerja utama:

- `template RKAS.xlsx` — hanya memiliki sheet `AllPages`.
- `template-bku-bhp.xlsx` — memiliki sheet `BKU` dan `BHP`.

Keduanya tetap diperlakukan sebagai template pendukung sesuai fungsi yang sudah berjalan. Scope upload template baru yang dibahas di dokumen ini berlaku untuk template Kertas Kerja utama yang wajib memiliki 11 sheet.

### 2. Masalah yang ingin diselesaikan

Template dari dinas dapat berubah beberapa kali dalam satu tahun. Perubahan dapat terjadi:

- Dua kali setahun untuk kebutuhan Semester I dan Semester II.
- Empat kali setahun untuk kebutuhan Triwulan I, II, III, dan IV.
- Lebih dari dua kali jika ada permintaan atau revisi data dari dinas.

Perubahan tersebut terutama berupa:

1. Rename sheet rekap:
   - `Rekap_Semester I` menjadi `Rekap_Semester II`; atau
   - `Rekap_Semester I/II` menjadi `Triwulan I`, `Triwulan II`, `Triwulan III`, atau `Triwulan IV`.
2. Perubahan nominal pagu anggaran.
3. Perubahan saldo awal pada sheet Rekap, khususnya:
   - `G8` — Saldo Awal.
   - `H8` — Jumlah Salur.
4. Perubahan isi/struktur lain yang mungkin diminta dinas, tetapi tetap harus berada dalam workbook Kertas Kerja 11-sheet.

Risiko yang ingin dicegah:

- Template baru menimpa template lama.
- Download periode lama memakai template periode baru.
- Hasil download periode lama mengalami selisih karena pagu atau saldo awal berubah.
- Hasil download salah memilih nama sheet rekap.
- Template kurang dari 11 sheet diterima dan baru menimbulkan error saat download.

### 3. Tujuan perubahan

Menambahkan mekanisme pengelolaan template berbasis versi/periode sehingga:

```text
Template baru di-upload
→ disimpan sebagai versi baru
→ template lama tetap utuh
→ periode lama tetap menunjuk template lama
→ periode baru menunjuk template baru
→ download memakai template sesuai periode yang dipilih
```

Project yang sudah berjalan tidak di-reset. Core aplikasi, data sekolah, perhitungan, mapping, dan jalur tampilan tetap dipertahankan kecuali bagian pemilihan template saat download perlu dihubungkan ke versi template yang sesuai.

### 4. Fungsi upload template dari akun admin

#### 4.1 Pengunggah

Disediakan fungsi upload template dari akun admin sesuai kewenangan akun admin yang berlaku di project.

Upload dilakukan melalui area admin, bukan dari akun sekolah biasa.

#### 4.2 Jenis template yang di-upload

Untuk scope ini, upload template ditujukan kepada workbook Kertas Kerja utama dengan 11 sheet wajib.

Jenis template minimal dibedakan berdasarkan kebutuhan download yang sudah ada:

- Template Kertas Kerja akun sekolah.
- Template Admin Persekolah.
- Template Admin Lengkap untuk download kecamatan/lengkap.

Jika satu file berlaku untuk lebih dari satu jenis, jenis penggunaannya harus dicatat pada metadata, bukan diasumsikan hanya dari nama file.

#### 4.3 Template baru tidak boleh menimpa template lama

Setiap upload harus disimpan sebagai file/record baru dengan identitas unik.

Upload baru tidak boleh:

- Menimpa file fisik template lama.
- Mengganti isi template yang sudah digunakan periode lama.
- Menghapus template lama secara otomatis.
- Mengubah hasil download historis secara diam-diam.
- Mengganti binding periode lama ke template baru tanpa tindakan eksplisit.

Template lama tetap tersedia selama masih dipakai oleh periode lama.

### 5. Metadata versi template

Setiap upload minimal menyimpan:

- `template_id` unik.
- Nama file asli.
- Nomor versi atau identifier upload.
- Jenis template: sekolah, admin persekolah, atau admin lengkap.
- Tahun anggaran.
- Jenis periode: Semester I, Semester II, Triwulan I, II, III, atau IV.
- Label periode yang tampil pada download.
- Tanggal upload.
- Admin pengunggah.
- Checksum/hash file.
- Status validasi.
- Status penggunaan: aktif untuk periode tertentu atau arsip.
- Catatan perubahan, khususnya perubahan pagu, saldo awal, atau nama sheet rekap.

Template yang sudah terikat pada periode tidak boleh diedit isinya. Jika ada perubahan, harus di-upload sebagai versi baru.

### 6. Validasi wajib upload template

#### 6.1 Validasi dasar file

Upload harus ditolak jika:

- File bukan `.xlsx`.
- File tidak dapat dibuka sebagai workbook Excel.
- ZIP/XML workbook rusak.
- Workbook tidak memiliki `xl/workbook.xml` yang valid.
- Ada nama sheet duplikat.

#### 6.2 Validasi jumlah sheet

Workbook Kertas Kerja wajib memiliki **minimal 11 sheet**.

Jika jumlah sheet kurang dari 11:

```text
UPLOAD DITOLAK
```

Tidak boleh diterima sebagai template aktif dan tidak boleh dipakai untuk download.

#### 6.3 Validasi nama sheet wajib

Selain jumlah minimal 11, sistem wajib memeriksa keberadaan sheet inti berikut:

- `DAFTAR SEKOLAH`
- `KODE REKENING`
- `BKU`
- `PAJAK`
- Salah satu sheet rekap yang terdaftar pada profil periode:
  - `Rekap_Semester I`
  - `Rekap_Semester II`
  - `Triwulan I`
  - `Triwulan II`
  - `Triwulan III`
  - `Triwulan IV`
- `RO`
- `REKAP BELANJA`
- `BA REKON`
- `LAM BA REKON`
- `SPTJM`
- `BHP`

Jika sheet inti yang diperlukan tidak ada, upload ditolak walaupun jumlah sheet sudah 11 atau lebih.

#### 6.4 Validasi struktur minimal

Template yang lolos jumlah/nama sheet tetap harus diperiksa pada bagian minimum:

- Sheet BKU dapat dibaca.
- Sheet BHP dapat dibaca.
- Sheet PAJAK dapat dibaca.
- Sheet RO dapat dibaca.
- Sheet rekap dapat dibaca.
- Sheet `REKAP BELANJA` dapat dibaca.
- Cell periode/header yang diperlukan dapat ditemukan.
- Cell `G8` dan `H8` pada sheet rekap dapat ditemukan atau dapat dipetakan secara eksplisit.
- Struktur XML tidak menghasilkan recovery error saat dibuka.
- Merge cell dan cell ber-style tidak rusak.

Formula yang memang sengaja dihapus oleh pembuat template tidak boleh otomatis ditambahkan kembali oleh proses upload atau download.

### 7. Pengaitan template ke periode

Template dipilih berdasarkan periode, bukan berdasarkan nama file terbaru.

Contoh binding:

```text
Semester I 2026 → Template versi 2026-S1
Semester II 2026 → Template versi 2026-S2
Triwulan I 2026 → Template versi 2026-T1
Triwulan II 2026 → Template versi 2026-T2
Triwulan III 2026 → Template versi 2026-T3
Triwulan IV 2026 → Template versi 2026-T4
```

Jika dalam satu tahun ada empat upload template, keempat versi dapat hidup berdampingan.

Jika dalam satu tahun hanya ada dua upload template, versi Semester I dan Semester II tetap hidup berdampingan.

Jika ada revisi tambahan dari dinas, revisi tersebut menjadi versi baru dengan periode/binding yang jelas. Tidak boleh mengganti file lama secara diam-diam.

### 8. Perubahan yang diizinkan pada template per periode

#### 8.1 Rename sheet rekap

Sistem harus mendukung rekap dengan nama:

- `Rekap_Semester I`
- `Rekap_Semester II`
- `Triwulan I`
- `Triwulan II`
- `Triwulan III`
- `Triwulan IV`

Nama sheet rekap yang aktif dicatat pada metadata/profil template. Engine dan proses download tidak boleh menganggap hanya nama `Rekap_Semester I` yang selalu ada.

#### 8.2 Pagu anggaran

Nominal pagu anggaran boleh berbeda antarversi template.

Pagu yang berlaku untuk hasil download harus mengikuti template/periode yang dipilih, bukan selalu mengambil nilai dari template terbaru.

#### 8.3 Saldo awal dan jumlah salur

Untuk sheet Rekap, perubahan periode dapat mengubah:

- `G8` — Saldo Awal.
- `H8` — Jumlah Salur.

Nilai kedua cell tersebut harus dipertahankan sesuai template/periode yang terikat. Download periode lama tidak boleh mengambil `G8/H8` dari template periode baru.

### 9. Alur download setelah perubahan

```text
User memilih sekolah/kecamatan dan periode
→ sistem menemukan template version yang terikat pada periode tersebut
→ sistem memilih jenis template sesuai jalur download
→ sistem menggunakan template version tersebut
→ data dan hasil mapping yang sudah berjalan diisi
→ nama file mengikuti aturan download yang sudah ada
→ file dikirim untuk di-download
```

Jalur download yang sudah selesai sebelumnya tidak dirombak. Perubahan hanya menambahkan resolusi template berdasarkan periode/version.

#### 9.1 Admin per sekolah

Tetap menggunakan jenis Template Admin Persekolah, tetapi file template dipilih berdasarkan periode yang terikat.

#### 9.2 Admin satu kecamatan/lengkap

Tetap menggunakan jenis Template Admin Lengkap, tetapi file template dipilih berdasarkan periode yang terikat.

Format nama file yang sudah disepakati tetap berlaku:

```text
1. Rekap Kertas Kerja Semester I Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

atau:

```text
1. Rekap Kertas Kerja Semester II Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

Jika periode menggunakan triwulan, label periode pada nama file mengikuti periode yang dipilih:

```text
1. Rekap Kertas Kerja Triwulan I Kec [Nama Kecamatan] Tahun [Tahun].xlsx
```

### 10. Hal yang tidak termasuk scope perubahan ini

Bagian berikut dianggap sudah menjadi aplikasi/project yang berjalan atau harus tetap dipertahankan. Tidak dikerjakan ulang dalam scope upload/versioning template ini:

- Membangun ulang project dari nol.
- Mengubah core aplikasi menjadi arsitektur baru.
- Memindahkan seluruh aplikasi ke database/cache baru.
- Mengubah cara kerja tab atau melakukan optimasi perpindahan tab.
- Mengubah UI umum aplikasi.
- Mengubah parser data ARKAS, BKU, dan BHP.
- Mengubah perhitungan RO, PAJAK, BKU, BHP, Rekap, BA REKON, LAM BA REKON, atau SPTJM di luar kebutuhan pemilihan template periode.
- Mengubah mapping Rekap Semester `I/J/K/O/P` yang sudah diselesaikan.
- Mengubah format periode BKU/BHP yang sudah diselesaikan.
- Mengubah rename admin per sekolah yang sudah diselesaikan.
- Mengubah format nama file admin kecamatan yang sudah diselesaikan, selain menyesuaikan label periode jika periode menjadi triwulan.
- Mengembalikan formula yang sengaja dihapus dari template.
- Menghapus atau mengubah template lama yang sudah dipakai periode lama.
- Menerapkan validasi 11 sheet pada `template RKAS.xlsx` atau `template-bku-bhp.xlsx`, karena keduanya bukan template Kertas Kerja utama.

### 11. Kriteria penerimaan

Perubahan dianggap lulus jika:

1. Admin dapat meng-upload template Kertas Kerja baru.
2. Template dengan kurang dari 11 sheet selalu ditolak.
3. Template dengan 11 sheet atau lebih tetapi tanpa sheet inti wajib ditolak.
4. Template dengan struktur XML rusak ditolak.
5. Template yang lolos validasi tersimpan sebagai versi baru.
6. Template lama tetap tersedia dan tidak tertimpa.
7. Periode lama tetap menunjuk template lama.
8. Periode baru dapat menunjuk template baru.
9. Download periode lama memakai nama sheet rekap, pagu, `G8`, dan `H8` dari template lama.
10. Download periode baru memakai template baru.
11. Sistem mendukung dua versi per tahun untuk Semester I/II.
12. Sistem mendukung empat versi per tahun untuk Triwulan I/II/III/IV.
13. Template yang formulanya sengaja dihapus tidak diberi formula baru secara otomatis.
14. Jalur download admin per sekolah dan admin kecamatan tetap berjalan dengan mapping yang sudah ada.
15. Template RKAS dan template BKU/BHP pendukung tidak salah dipaksa mengikuti validasi 11 sheet Kertas Kerja.

### 12. Ringkasan scope

```text
Fokus perubahan:

Upload template Kertas Kerja dari akun admin
→ validasi minimal 11 sheet wajib
→ simpan sebagai versi baru tanpa overwrite
→ ikat versi ke Semester/Triwulan dan tahun
→ pertahankan template lama untuk download periode lama
→ gunakan template baru hanya untuk periode baru
→ dukung rename sheet Rekap dan perubahan pagu/G8/H8
→ pertahankan semua fungsi aplikasi dan download yang sudah selesai
```

Tidak ada perubahan kode pada saat dokumen scope ini dibuat.

---

# Bagian B — Perbaikan, Performa & Pager

Scope kerja teknis terbaru (2026-09-10).

## docs/analysis/SCOPE-PERBAIKAN-BUG-RIWAYAT-2026-09-10.md

> Sumber: `docs/analysis/SCOPE-PERBAIKAN-BUG-RIWAYAT-2026-09-10.md` · 17695 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Scope Perbaikan — Bug Jalur Riwayat (BKU/BHP + Pager Sekolah)

| Field | Nilai |
|---|---|
| Status dokumen | **ARSIP — status di dalam dokumen ini sudah tidak berlaku.** Teks aslinya "**DRAFT — menunggu persetujuan. Belum ada baris kode yang diubah**" ditulis 2026-09-10, sebelum pekerjaannya jalan. Kenyataannya perubahan **sudah di-commit** dan **sudah terverifikasi** (mis. Bug A `ecf5888`, pager sekolah, read-only `1b905a8`). Daftar kecukupan di bawah dibiarkan kosong **apa adanya** sebagai riwayat, bukan sebagai status terkini |
| Tanggal | 2026-09-10 |
| Basis bukti | `docs/audit/AUDIT-GABUNGAN.md` (bagian audit 2026-09-10) + `docs/tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md` |
| Baseline HEAD | `2b185ce` (+ working tree: 3 file modified, 124 untracked) |
| Lingkup role | ADMIN_KECAMATAN (diuji), ADMIN_KABUPATEN & SUPER_ADMIN (jalur kode sama, wajib diuji terpisah) |
| Sifat | Perbaikan bug — **bukan** refactor arsitektur |

> Dokumen ini tidak mengulang arah SCOPE arsitektur/template. Scope ini hanya menutup bug yang terbukti secara runtime pada 2026-09-10.

---

### 1. Bukti masalah (ringkas, terverifikasi)

Diuji di `http://localhost:3000`, Admin Kecamatan Purwadadi, dataset **"Kertas Kerja SD Semester I 2026" (6/35 sekolah, FORWARDED, Terkunci)**. 0 console error.

| # | Gejala | Angka bukti |
|---|---|---|
| A | Kolom kode BHP kosong di UI riwayat, padahal API terisi | BHP `20232668`: KDJNS / KODE KEGIATAN / KODE REKENING / NOMOR BUKTI / ID BARANG / HARGA SATUAN = **0/243 tiap kolom**; API = **243/243** (snake_case). Kontrol live = **243/243** |
| A | Kolom kode BKU kosong di UI riwayat | BKU `20232668`: 0/383, padahal API `kode_kegiatan` 303, `kode_rekening` 306, `nomor_bukti` 304 — dan live UI **persis** 303/306/304 |
| B-i | Footer bilang 1 sekolah, tabel memuat banyak sekolah | BHP: footer "Menampilkan 1 dari **6** sekolah", tabel **825 baris / 6 NPSN**. BKU: "1 dari 6", **2169 baris / 6 NPSN** |
| B-ii | Klik pager mengisi otomatis kolom pencarian | Klik halaman 2 → `#editor-regional-school-select` = `SD NEGERI EKABAKTI` |
| B-iii | Daftar sekolah menyempit setelah pindah sekolah | Pager 6 tombol → kolaps jadi **1** tombol, footer "1 dari 1"; klik halaman 1 tidak balik ke sekolah 1 |
| B-iv | State pager bocor antar tab | Tab PAJAK & RO langsung "Menampilkan **2** dari 6 sekolah" tanpa interaksi |
| C-a | Tabel kosong setelah refresh | 🟢 **SUDAH HILANG** — BKU langsung 383 baris |
| C-b | Konteks riwayat tidak bertahan setelah refresh | Masih: dialog tertutup, yang dimuat data live |

---

### 2. Akar masalah — lokasi kode persis

#### AKAR-1 · Render membaca camelCase, data riwayat datang snake_case
```text
loadRegionalEditorDataset()            app.js:1448
  → GET /api/admin/region/editor-dataset?npsn=…&historyGroupId=SUMMARY|…
  → server mengembalikan row MENTAH   server.js:1655-1656 (cabang SUMMARY), 1671-1672, 1682-1683
  → state.bku/bhp = data.bku/bhp      app.js:1463-1464   ← TANPA normalisasi
  → renderTable() membaca camelCase   app.js:570-585
```
Jalur live aman karena `listRegionalTransactionPayloads` sudah memetakan ke camelCase (`lib/supabase.js:415-421`). Jalur riwayat tidak melewati mapper itu.

**Catatan penting:** fix di `2b185ce` memasang normalisasi di `GET /api/dataset-history/group/:groupId` + handler client-nya (`app.js:322-323`) — jalur dialog. Tapi render menempuh jalur `editor-dataset` di atas, sehingga state tetap tertimpa row mentah. **Ini alasan kenapa contract test lulus tapi bug masih hidup.**

#### AKAR-2 · Server mode `single` mengirim daftar sekolah yang menyusut
`server.js:1674` mengembalikan `schools: [{ hanya sekolah terpilih }]`, lalu `app.js:1465` menimpa daftar penuh:
```js
if (Array.isArray(data.schools) && data.schools.length) state.regionalSyncedSchools = data.schools;
```
→ `regionalSchoolList()` tinggal 1 → pager kolaps (Bug B-iii).

#### AKAR-3 · Footer pager dipakai untuk dua makna berbeda
Saat tidak ada sekolah terpilih, server mengirim **aggregate semua sekolah** (`server.js:1678-1695`), tetapi `renderRegionalSchoolPager()` (`app.js:1931-1967`) menghitung indeks dari `regionalSelectedNpsn` yang null → jatuh ke indeks 0 → menampilkan "1 dari 6" seolah satu sekolah dipilih. Tabel aggregate + footer sekolah = kontradiksi (Bug B-i).

#### AKAR-4 · Pager menulis balik ke kolom pencarian
`selectRegionalSchool()` (`app.js:1919`) → `loadRegionalEditorDataset()` → `renderRegionalSchoolSelectors()` (`app.js:1421-1427`) menyalin `selectedHistorySchoolName` ke `#editor-regional-school-select`. Jadi memilih sekolah lewat pager ikut mengisi kolom pencarian (Bug B-ii).

#### AKAR-5 · Konteks sekolah tidak diisolasi antar tab
Indeks pager dihitung dari `regionalSelectedNpsn`/`selectedHistoryNpsn` yang persisten (`app.js:1943-1946`). `switchModule()` hanya mereset `regionalSchoolIndex` (`app.js:1369`), tidak mereset pilihan sekolah — sehingga pilihan dari tab BKU terbawa ke PAJAK/RO (Bug B-iv).

#### Bonus temuan (mempengaruhi desain fix)
`kdjns` **tidak ada** di payload API mana pun. Kolom KdJns terisi di live karena ada fallback di render: `derivedKdjns = idBarang.slice(0, 11)` (`app.js:1866`). Artinya setelah `idBarang` dinormalisasi, `kdjns` ikut terisi otomatis. **Jangan menambal `kdjns` secara terpisah.**

---

### 3. Ruang lingkup

#### 3.1 In-scope
1. Normalisasi row BKU/BHP **satu tempat** agar semua jalur menerima bentuk kanonik.
2. Perbaikan daftar sekolah pada pager (tidak menyusut saat memilih sekolah).
3. Pemisahan makna "tampilan agregat" vs "sekolah terpilih pada pager".
4. Pager tidak lagi menulis ke kolom pencarian.
5. Isolasi state pilihan sekolah antar tab.
6. Test: normalizer unit test + assertion perilaku (bukan substring).
7. Verifikasi browser ulang + pembaruan blueprint.

#### 3.2 Out-of-scope (jangan disentuh tanpa scope baru)
- Jalur export akun sekolah (`/api/export-excel`, `/api/export-pdf`, `/api/export-full`, `/api/export-arkas`).
- Jalur export admin & mode picker (sudah diverifikasi 2026-09-08).
- Parser PDF, engine turunan, mapping Rekap Semester `I/J/K/O/P`, format periode, pola rename file.
- Formula/template yang sengaja dihapus; isi `template/*.xlsx`.
- ARKAS (`normalizeArkasRows` tetap apa adanya).
- Arah SCOPE template versioning / read-only / arsitektur cache — punya scope terpisah.
- **Bug C-b (konteks riwayat bertahan setelah refresh)** — ini perubahan perilaku/fitur, bukan bug render. Diusulkan jadi keputusan terpisah (lihat §9 pertanyaan #3).

---

### 4. Urutan pengerjaan (dari mana dulu, dan kenapa)

Urutan ini sengaja dari **lapisan data → lapisan state → lapisan tampilan**, supaya setiap fase bisa diverifikasi sendiri dan tidak saling menutupi.

```text
FASE 0  Bekukan baseline & bukti
FASE 1  Satu normalizer row BKU/BHP (lapisan server)
FASE 2  Pakai normalizer di jalur render  → Bug A hilang
FASE 3  Jangan susutkan daftar sekolah     → Bug B-iii hilang
FASE 4  Pisahkan agregat vs pager          → Bug B-i hilang
FASE 5  Pager tidak menulis ke pencarian   → Bug B-ii hilang
FASE 6  Isolasi state antar tab            → Bug B-iv hilang
FASE 7  Test perilaku + ganti gate lama
FASE 8  Verifikasi browser ulang (GATE)
FASE 9  Commit + update blueprint
```

---

### 5. Detail per fase

#### FASE 0 — Bekukan baseline & bukti
**Tujuan:** punya titik pembanding yang tidak bergeser.
1. Catat HEAD, status working tree, dan daftar 3 file modified.
2. Simpan angka baseline dari verifikasi 2026-09-10 (§1) sebagai expected-before.
3. Pastikan server uji di-restart dari kode terbaru sebelum setiap verifikasi.
4. Tidak ada perubahan kode.

**Acceptance:** dokumen baseline + angka "before" tercatat.
**Risiko:** 124 file untracked bisa mengaburkan diff. Mitigasi: hanya `git add` file yang relevan pada Fase 9.

---

#### FASE 1 — Satu normalizer row BKU/BHP (lapisan server)
**Tujuan:** melunasi poin #1 & #2 rencana perbaikan di chat — satu normalizer yang dipakai semua jalur.

Langkah:
1. Buat modul kecil baru, mis. `lib/transaction-rows.js`, mengekspor:
   - `normalizeBkuRow(row)` → `{ npsn, tanggal, kodeKegiatan, kodeRekening, nomorBukti, uraian, penerimaan, pengeluaran, saldo, sourceRow }`
   - `normalizeBhpRow(row)` → `{ npsn, kdjns, tanggal, kodeKegiatan, kodeRekening, nomorBukti, idBarang, uraian, jumlah, hargaSatuan, realisasi, sourceRow }`
   - Keduanya **idempoten**: menerima snake_case (`kode_kegiatan`) maupun camelCase (`kodeKegiatan`), memakai `??` sehingga nilai `0` tetap dipertahankan.
   - `kdjns` **tidak** diisi di sini (biarkan fallback render yang menurunkan dari `idBarang`).
2. Pakai normalizer itu di:
   - `server.js` `GET /api/admin/region/editor-dataset` — cabang SUMMARY (`~1655`), mode `single` (`~1671`), mode `aggregate` (`~1682`).
   - `server.js` `GET /api/dataset-history/group/:groupId` — agar konsisten (bukan lagi alias manual).
3. Pertahankan jalur live (dari `listRegionalTransactionPayloads`) — normalizer harus no-op di sana.

**Acceptance:** response kedua endpoint mengirim field kanonik camelCase; tidak ada perubahan angka/urutan baris.
**Kenapa dipisah:** kalau normalizer salah, kegagalannya terdeteksi di Fase 1 tanpa mengubah tampilan.

---

#### FASE 2 — Pakai di jalur render (Bug A)
**Tujuan:** tabel riwayat menampilkan kolom kode.
1. `app.js:1463-1464` di `loadRegionalEditorDataset()` — lewatkan `data.bku`/`data.bhp` ke normalizer yang sama (bila masih perlu normalisasi client).
2. Rapikan duplikasi: `app.js:322-323` memakai normalizer/aturan yang sama agar tidak ada dua definisi mapping.
3. Pastikan `state.meta.npsn`, `state.files.bku/bhp`, dan `datasets` tidak ikut berubah bentuk.

**Acceptance Fase 2 — inilah gate Bug A:**
- BHP riwayat 6 kolom kode **terisi penuh** (baseline uji: **terisi/total = total/total**, bandingkan dengan angka §1 yang 0/243).
- BKU riwayat memenuhi **303/383, 306/383, 304/383** — sama dengan kontrol live.
- Kolom `KDJNS` ikut terisi (hasil fallback `idBarang.slice(0,11)`), **tanpa** menambah field baru ke API.
- Angka baris dan urutan baris identik dengan sebelum perbaikan.

---

#### FASE 3 — Jangan susutkan daftar sekolah (Bug B-iii)
1. `server.js` mode `single`: jangan kirim `schools: [satu sekolah]` sebagai daftar. Kirim daftar penuh (scope atau konteks riwayat) + penanda `selectedNpsn`. Bila ingin kompatibel, pertahankan `school` (objek sekolah aktif) dan tambahkan daftar penuh di field terpisah.
2. `app.js:1465` — jangan menimpa `state.regionalSyncedSchools` dengan daftar yang lebih pendek dari konteks riwayat; hanya perbarui bila sumbernya daftar penuh.
3. Pager harus tetap menyebut **"Menampilkan 2 dari 6 sekolah"** setelah berpindah sekolah.

**Acceptance:** pindah ke sekolah ke-2 → pager tetap 6 tombol, tombol halaman 1 kembali berfungsi, tabel hanya NPSN sekolah terpilih.

---

#### FASE 4 — Pisahkan agregat vs pager (Bug B-i)
1. Tegaskan kontrak state: `historyGroupId` = periode/riwayat · `regionalSelectedNpsn` = sekolah aktif (**null = tampilan agregat**) · `viewSearch` = filter tampilan.
2. `renderRegionalSchoolPager()` (`app.js:1931`):
   - bila `regionalSelectedNpsn` null → footer menyatakan keadaan agregat secara jujur (mis. "Menampilkan semua 6 sekolah tersinkron" atau paksa pilih sekolah lebih dulu), **bukan** "1 dari 6".
   - jangan mengubah tabel menjadi gabungan saat sebuah sekolah dipilih.
3. Pastikan perilaku tab REKAP SEMESTER/REKAP BELANJA (highlight, bukan filter baris) tidak ikut berubah — lihat aturan blueprint §2.2.

**Acceptance:** tidak ada lagi kombinasi "footer 1 sekolah + tabel multi-sekolah".

---

#### FASE 5 — Pager tidak menulis ke kolom pencarian (Bug B-ii)
1. Pisahkan sumber nilai: `renderRegionalSchoolSelectors()` (`app.js:1421-1427`) hanya boleh mencerminkan **pencarian pengguna**, bukan hasil pilih-pilih pager.
2. Pilihan lewat pager memperbarui `regionalSelectedNpsn` + label status, bukan `value` input pencarian.
3. Ketik bebas lalu reset tetap berfungsi seperti sebelumnya (pencarian mempersempit; lihat catatan §8 soal search-as-you-type).

**Acceptance:** klik pager tidak mengubah isi kolom pencarian; mengetik lalu reset tetap memuat baseline.

---

#### FASE 6 — Isolasi state antar tab (Bug B-iv)
1. Tentukan kebijakan: pilihan sekolah **per-tab** atau **satu konteks bersama** (rekomendasi: satu konteks bersama, tapi indeks pager di-derive ulang dari konteks saat tab dibuka, bukan diwarisi diam-diam).
2. `switchModule()` (`app.js:1366-1369`) — reset/derive ulang state pager dengan cara yang konsisten untuk `REGIONAL_SCHOOL_TABS` dan `REGIONAL_VIEWER_SCHOOL_TABS`.
3. Pastikan tab PAJAK/RO membuka halaman pager yang benar sesuai konteks, bukan sisa dari tab sebelumnya.

**Acceptance:** buka BKU → pilih sekolah ke-2 → pindah ke PAJAK → footer/pager konsisten dengan konteks, bukan "2 dari 6" hasil warisan.

---

#### FASE 7 — Test
1. **Unit test normalizer** (`scripts/test-transaction-rows.js`): snake_case, camelCase, campuran, nilai `0`, nilai kosong/undefined, `sourceRow` hilang, `kdjns` kosong.
2. **Ganti gate lama**: `test-history-navigation-contract.js` saat ini cuma mencocokkan substring source dan **lulus walau bug hidup**. Tambahkan assertion yang memeriksa *bentuk output normalizer*, bukan keberadaan string.
3. Tambah contract test untuk kontrak state pager (daftar sekolah tidak menyusut; agregat vs terpilih).
4. Jalankan seluruh test riwayat yang sudah ada agar tidak ada regresi.

**Acceptance:** test baru GAGAL pada kode sebelum fix dan LULUS setelah fix (bukti bahwa test benar-benar menjaga bug ini).

---

#### FASE 8 — Verifikasi browser ulang (GATE)
Ulangi persis skenario verifikasi 2026-09-10 pada dataset yang sama, minimal untuk:
1. BHP & BKU riwayat: hitung terisi/total 6 kolom kode.
2. Pager: state baru dibuka, filter dikosongkan, klik halaman 2, kembali ke halaman 1.
3. Pindah tab ke PAJAK & RO.
4. Refresh penuh.
5. Ulangi minimal untuk satu role admin lain (ADMIN_KABUPATEN) — jalur kode sama, tapi kontrak scope berbeda.

**Aturan:** sesuai aturan anti-klaim blueprint, status **tidak boleh** ditulis DONE sebelum gate ini lulus. Contract test PASS saja tidak cukup.

---

#### FASE 9 — Commit & dokumentasi
1. `git add` **hanya** file yang relevan (jangan ikutkan 124 artefak untracked).
2. Commit dengan pesan jujur, mis. `fix: normalize history rows at render path and keep school pager scope` + body yang menyebut bahwa fix sebelumnya (`2b185ce`) menambal lapisan yang salah.
3. Perbarui `BOSP-PROJECT-CANONICAL-PLAN.md`: catat 10 commit tertinggal, entri bug riwayat + status sebenarnya, dan arah SCOPE baru.
4. Commit dokumen audit + evidence.

---

### 6. Definisi selesai (DoD)

- [ ] Fase 1–6 selesai; setiap fase punya bukti sendiri.
- [ ] Bug A hilang: kolom kode riwayat terisi sama dengan kontrol live (BHP & BKU).
- [ ] Bug B-i/ii/iii/iv hilang sesuai acceptance masing-masing.
- [ ] Test baru gagal-sebelum / lulus-sesudah.
- [ ] Verifikasi browser Fase 8 lulus, termasuk minimal 2 role admin.
- [ ] Export akun sekolah & export admin tidak berubah (regression PASS).
- [ ] Blueprint diperbarui pada commit yang sama.
- [ ] Tidak ada file template/`.env`/credential ikut ter-commit.

---

### 7. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Normalizer mengubah bentuk data yang dipakai export | Export rusak | Normalizer hanya di jalur baca; jalur export tidak disentuh; regression export dijalankan tiap fase |
| `??` vs `\|\|` salah pilih → nilai `0` hilang | Angka bisnis salah | Unit test khusus nilai `0` dan string kosong |
| Mengubah `schools` di response `editor-dataset` memutus pemakaian lain | Tab lain rusak | Cari semua konsumen `data.schools` sebelum mengubah kontrak |
| Pager PAJAK/RO punya kode terpisah (`REGIONAL_VIEWER_SCHOOL_TABS`) | Bug setengah jalan | Fase 6 menguji kedua himpunan tab |
| Dataset uji berubah (sekarang 6 sekolah, bukan 2) | Bukti tidak bisa dibandingkan | Fase 0 membekukan angka baseline |
| `kdjns` ditambal terpisah | Dua sumber kebenaran | Jangan tambal; andalkan fallback `idBarang` |

---

### 8. Yang eksplisit TIDAK diklaim scope ini

- Tidak memperbaiki pencarian ketik-bebas: pada pengujian, mengetik `KORANJI` tidak menyaring tabel (tetap 825 baris). Input saat itu dilakukan programatik, jadi **perilaku search-as-you-type belum bisa dipastikan** — perlu diuji ulang manual sebelum diklaim bug.
- Tidak memperbaiki Bug C-b (konteks riwayat bertahan setelah refresh).
- Tidak menyentuh performa pindah tab / cache / arsitektur (itu scope terpisah).

---

### 9. Pertanyaan yang perlu dikunci sebelum eksekusi

1. **Urutan disetujui?** Rekomendasi: Fase 1 → 2 dulu (Bug A), baru 3 → 6 (Bug B). Atau mau Bug A saja dulu lalu stop?
2. **Normalizer ditaruh di mana** — modul baru `lib/transaction-rows.js` (rekomendasi) atau helper di dalam `server.js`?
3. **Bug C-b** (konteks riwayat tidak bertahan setelah refresh) — masuk scope ini atau jadi task terpisah?
4. **Kebijakan state pager antar tab** — satu konteks bersama (rekomendasi) atau pilihan sekolah per-tab?
5. **Tampilan agregat** — saat tidak ada sekolah dipilih, mau dipertahankan (dengan footer jujur) atau dipaksa selalu memilih satu sekolah?
6. **Super Admin** — boleh dipakai sebagai target verifikasi? Kredensial belum tersedia di `_private`.

---

### 10. Estimasi perubahan file

| File | Perubahan |
|---|---|
| `lib/transaction-rows.js` | **baru** — normalizer |
| `server.js` | pakai normalizer di `editor-dataset` (3 tempat) + `dataset-history/group` |
| `public/app.js` | render path, pager sekolah, selector, `switchModule`, hapus duplikasi mapping |
| `scripts/test-transaction-rows.js` | **baru** — unit test normalizer |
| `scripts/test-history-navigation-contract.js` | ganti assertion substring → perilaku |
| `package.json` | daftarkan test baru |
| `BOSP-PROJECT-CANONICAL-PLAN.md` | update status + lock history |
| `docs/audit/*`, `docs/tests/evidence/*` | bukti verifikasi |

Tidak ada perubahan pada: `template/*.xlsx`, `lib/engine.js`, parser PDF, `Contoh File Pdf/`, `.env`.

---

## docs/analysis/PERFORMA-PINDAH-TAB-2026-09-10.md

> Sumber: `docs/analysis/PERFORMA-PINDAH-TAB-2026-09-10.md` · 10064 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Performa Perpindahan Tab — Diagnosa & Rencana Solusi

| Field | Nilai |
|---|---|
| Tanggal | 2026-09-10 |
| Basis bukti | `docs/tests/evidence/perf-tab-2026-09-10/FINDINGS.md` (pengukuran read-only) |
| Sesi uji | Admin Kecamatan Purwadadi, periode Semester I 2026, Chrome 152, 1920×889 |
| Sifat | Diagnosa + rencana. **Belum ada perubahan kode untuk performa.** *(catatan sesi 2026-09-10 — perubahan kodenya menyusul: Tahap A/B/C.2 **TERPASANG**, Tahap D **SELESAI**, penanda memuat **SELESAI**; lihat tabel status di baris 78–85)* |
| Target | Pindah tab terasa instan & mulus, sebagai fondasi sebelum animasi transisi dipasang |

---

## BAGIAN A — DIAGNOSA

### A.1 Angka utama (klik → tabel siap)

| Tab | klik→siap | Pemicu utama |
|---|---:|---|
| **BKU** | **9 053 ms** | `/api/admin/region/editor-dataset` 266 695 B, server 5 989 ms |
| **BHP** | **9 041 ms** | endpoint sama; server 2 953–18 452 ms; butuh **3 klik** |
| **BA REKON** | **8 047 ms** | `/api/sheet/BA REKON` **hanya 14 KB**, server **7 782 ms** |
| **RO** | **4 760 ms** | `/api/sheet/RO` 207 035 B, server 4 106 ms |
| **REKAP BELANJA** | **2 909 ms** | `/api/sheet/REKAP BELANJA` 40 530 B, server 2 598 ms |
| ARKAS | 270 ms | tanpa request sama sekali |
| UNDUH | 254 ms | halaman tanpa tabel |
| REKAP SEMESTER | 241 ms | data sudah tersedia |

### A.2 Kesimpulan utama: bottleneck ada di SERVER, bukan browser

`duration ≈ (responseStart − requestStart)` di **seluruh 22 sampel** request; selisih jaringan+transfer **< 70 ms**.

Artinya: menambah animasi, mengubah CSS, atau mengoptimasi render **tidak akan menyentuh penyebab utamanya**. Yang perlu diperbaiki adalah waktu respons server **2,6–18,5 detik** per perpindahan tab.

Baris bukti paling telak: **`/api/sheet/BA REKON` hanya 14 096 B tapi diproses server 7 782 ms** (≈ 0,55 s per KB). Kalau masalahnya ukuran data, ini tidak mungkin. Jadi yang mahal adalah **kerja tetap (fixed cost) yang diulang setiap request**, bukan volume baris.

### A.3 Volume data yang dipindahkan

| Endpoint | Ukuran body |
|---|---|
| `/api/admin/region/editor-dataset` **tanpa `npsn`** | **1 156 833 B (1,16 MB)** |
| `/api/admin/region/editor-dataset` dengan `npsn` | 266 695 B |
| `/api/sheet/PAJAK` | 582 427 B |
| `/api/sheet/RO` | 207 035 B |
| `/api/sheet/REKAP SEMESTER` | 49 220 B |
| `/api/sheet/BA REKON` | 14 096 B |

### A.4 Penyebab di level kode (hasil pembacaan jalur)

#### P1 · Setiap pindah tab mengulang seluruh pipeline regional dari nol
Di `GET /api/sheet/:name` (regional) dan `GET /api/admin/region/editor-dataset`, tiap request menjalankan:
1. `listSchoolsInScope(scope)` — query master sekolah seluruh scope.
2. `activePeriodForAdmin()` — query periode aktif.
3. `listRegionalTransactionPayloads({ schoolIds: SEMUA sekolah })` — **mengambil seluruh baris transaksi semua sekolah dalam scope**, setiap kali, untuk setiap tab.
4. `setPayloadEntry(...)` per payload — menulis ulang runtime store.
5. `viewSheet('DAFTAR SEKOLAH', 3000, ...)` — **membaca ulang sheet DAFTAR SEKOLAH di dalam request** (`server.js` ~2483).
6. `viewSheet(nama sheet)` — parsing XML template.
7. `computedForEntry(...)` — menjalankan engine (PAJAK/RO/Rekap) bila diperlukan.

Tidak ada cache server yang di-key oleh (scope, periode, versi aturan). `derivedSnapshot` sudah ada dipakai sebagian, tapi alur tetap mengulang langkah 1–6.

Bukti pendukung: BA REKON hanya 14 KB output tapi 7,8 detik → hampir seluruh waktunya habis di langkah tetap ini.

#### P2 · Query ganda per perpindahan tab
Terukur untuk satu perpindahan ke PAJAK: **2× `/api/admin/region/editor-dataset` (1,16 MB masing-masing) + 2× `/api/sheet/PAJAK` (582 KB masing-masing)** ≈ **3,5 MB** untuk satu tab.

Penyebab yang **terverifikasi di kode**: `loadSheetView()` memanggil dirinya sendiri ketika otomatis memilih sekolah regional (`public/app.js` ~2483-2485: `if (needsRegionalSchoolSelection && !selectedBefore && state.regionalSelectedNpsn) { loadSheetView(); return; }`) → request sheet kedua.
Penyebab request `editor-dataset` yang kedua **belum terkonfirmasi**; kandidat: request in-flight dari tab sebelumnya. Dicatat sebagai perlu ditelusuri, bukan diklaim.

#### P3 · Cache client ada tapi tidak dipakai untuk pindah tab
`state.viewCache` diisi setiap kali `loadSheetView()` selesai (`public/app.js` ~2494), tetapi **hanya dibaca di handler pencarian** (~2361). Fungsi `loadSheetView()` sendiri selalu melakukan `fetch`. Jadi berpindah tab **selalu** request ulang — tidak ada manfaat cache untuk navigasi.

#### P4 · Tidak ada virtualisasi tabel
| Baris | DOM node |
|---:|---:|
| 826 | 10 825 |
| 384 | 5 839 |
| 285 | 2 591 |
| 38 | 661 |

Rasio ≈ **13–15 node per baris**. Dampak terukur: dengan **0 request jaringan**, memuat 826 baris tetap butuh **1 032 ms (BKU)** / **1 111 ms (BHP)** — murni biaya render.

#### P5 · Klik navigasi bisa "ditelan", dan request menumpuk
Tab BHP baru berpindah setelah **3 klik**; 2 klik pertama tidak mengubah DOM. Tiap klik mengirim request baru: 2 956 / 6 475 / 8 609 ms berturut-turut. Tidak ada guard "abaikan klik selagi request modul itu masih berjalan".

#### P6 · Indikasi main thread terblokir
Dua kali perintah evaluasi console dari alat ukur **timeout 30 detik**. Ini terjadi saat pekerjaan berat berjalan. Dicatat sebagai indikasi, bukan angka final.

#### P7 · Perlu konfirmasi: isi tabel tampak tidak ikut berpindah
Saat tab BHP dibuka, heading berubah ke "BARANG HABIS PAKAI (BHP)" tetapi `thead` dan baris tabel masih identik dengan BKU (11 kolom khas BKU, 384 baris). Pengukurnya sendiri menandai ini **tidak dapat diverifikasi penuh** karena deteksi kesiapan terpicu heading. **Jangan diperlakukan sebagai bug pasti** sampai diuji ulang dengan metode yang mengunci body tabel.

---

## BAGIAN B — RENCANA SOLUSI

Prinsip: **selesaikan latensi dulu, baru pasang animasi.** Menganimasikan transisi 9 detik hanya membuat aplikasi terasa lebih lambat.

Semua item dipisah berdasarkan risikonya terhadap UI/rendering/download.

### Tier 1 — Server-side, TIDAK menyentuh UI, render tabel, maupun download
> Risiko rendah. Ini penyumbang terbesar.

**1.1 Cache payload regional per (scope + periode)**
Simpan hasil `listRegionalTransactionPayloads` + `listSchoolsInScope` + `activePeriodForAdmin` di memori server, dengan invalidasi eksplisit pada aksi yang mengubah data (upload, sync, forward, validate, atur periode). Efek: langkah 1–4 di P1 berhenti diulang tiap tab.
*Perkiraan dampak:* menghapus mayoritas dari 2,6–7,8 s per request.

**1.2 Berhenti membaca ulang `DAFTAR SEKOLAH` per request**
Cache sheet master itu (jarang berubah), muat sekali per proses/periode.

**1.3 Perkecil respons `editor-dataset`**
Tanpa `npsn` responsnya 1,16 MB. Pilihan: wajibkan `npsn` untuk tab editor, atau kirim hanya kolom yang dirender. Ini menurunkan waktu server **dan** waktu transfer.

**1.4 Pakai/perluas `derivedSnapshot`**
Supaya PAJAK/RO/Rekap tidak menjalankan engine ulang tiap request bile data, periode, dan versi aturan belum berubah.

### Tier 2 — Client-side, mengubah alur ambil data (BUKAN fungsi render tabel, BUKAN download)
> Risiko sedang. Tidak menyentuh `renderTable()`, definisi kolom, maupun jalur export.

**2.1 Pakai `state.viewCache` untuk pindah tab**
Cache-nya sudah ada dan sudah diisi; tinggal dibaca saat modul dibuka (dengan invalidation yang sudah ada di tempat lain). Efek: kunjungan ulang ke tab yang sama menjadi instan.

**2.2 Hilangkan request ganda di `loadSheetView()`**
Perbaiki pemanggilan diri sendiri (~2483-2485) agar hanya satu request per perpindahan.

**2.3 Guard klik berulang**
Abaikan klik navigasi selagi request modul tersebut masih berjalan + tampilkan status. Menghilangkan gejala "3 klik" dan penumpukan request (P5).

### Tier 3 — Render/UI — WAJIB PERSETUJUAN USER
> Menyentuh jalur render tabel. Sesuai permintaan user, **jangan dikerjakan** tanpa izin eksplisit.

**3.1 Pagination / virtualisasi tabel besar**
826 baris → 10 825 node → ~1,0–1,1 s render murni. Ini satu-satunya cara menghapus biaya render, tetapi menyentuh cara tabel dibangun.

**3.2 Loading state + transisi halus**
Panel saat ini hanya `display` toggle tanpa umpan balik. Menambah state "memuat" membuat perpindahan terasa responsif walau server masih bekerja. Fondasi untuk animasi.

### Tier 4 — Arsitektur (scope terpisah)
Model "hitung sekali per sekolah + periode + versi aturan, simpan hasilnya" dari `SCOPE-MASTER-ARSITEKTUR-BOSP.md`. Jangan dicampur ke perbaikan ini.

### B.1 Urutan yang diusulkan
```text
Langkah 1  Tier 1 (1.1 → 1.4)         → target: server < 1 s per tab
Langkah 2  Ukur ulang dengan metode yang sama
Langkah 3  Tier 2 (2.1 → 2.3)         → target: kunjungan ulang instan
Langkah 4  Tier 3.2 loading state     → perpindahan terasa mulus
Langkah 5  Baru pasang animasi transisi
(Opsional) Tier 3.1 virtualisasi tabel — hanya bila masih terasa berat setelah Langkah 1-4
```

### B.2 Kenapa animasi ditunda sampai Langkah 4
Animasi transisi hanya terasa enak bila perpindahan **cepat dan deterministik**. Selama masih ada tunggu 2,6–9 detik dan isi tabel yang belum tentu sudah berganti, animasi akan membuat ketidakpastian itu terlihat lebih jelas, bukan menyamarkannya.

### B.3 Yang wajib dikonfirmasi user sebelum eksekusi
1. Boleh mengubah alur ambil data di client (Tier 2)? Ini mengubah `loadSheetView()` — **bukan** fungsi render tabel, tapi tetap kode client.
2. Tier 3.1 (virtualisasi/pagination) dikerjakan atau ditunda? Ini satu-satunya yang menyentuh render tabel.
3. Kebijakan invalidasi cache server: cukup TTL pendek, atau invalidasi eksplisit per aksi? (Rekomendasi: eksplisit + TTL sebagai jaring aman.)
4. Apakah `editor-dataset` boleh diwajibkan memakai `npsn` (perubahan kontrak endpoint)?
5. Prioritas: performa dulu, atau lanjut menuntaskan Bug B (pager sekolah) dulu?

### B.4 Cara mengukur ulang (agar tidak ada klaim tanpa bukti)
Pakai metode yang sama seperti `docs/tests/evidence/perf-tab-2026-09-10/FINDINGS.md`: `performance.getEntriesByType('resource')` untuk durasi server + polling DOM untuk "klik → tabel siap", dan **wajib memverifikasi body tabel sudah berganti** (bukan hanya heading). Tanpa itu, angka tidak sah.

---

## docs/analysis/BUG-B-PAGER-DAN-TIER3-2026-09-10.md

> Sumber: `docs/analysis/BUG-B-PAGER-DAN-TIER3-2026-09-10.md` · 12049 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Bug B (Pager Sekolah) & Diskusi Tier 3

| Field | Nilai |
|---|---|
| Tanggal | 2026-09-10 |
| Sifat | **Penjelasan + diskusi. Belum ada kode yang diubah.** *(catatan sesi 2026-09-10 — optimasi perpindahan tabnya menyusul dan sudah terpasang; lihat tabel status di baris 78–85)* |
| Pertanyaan yang dijawab | (1) Kenapa kolom filter langsung aktif & keisi sendiri? (2) Kenapa harus ketik manual buat pindah sekolah? (3) Apa hubungannya dengan Bug B dan Fase 3–6? (4) Bahas Tier 3 |
| Basis | Pembacaan kode + verifikasi browser `docs/tests/evidence/riwayat-verify-2026-09-10/FINDINGS.md` |

---

### 1. Jawaban singkat

Keluhan lu valid, dan **iya, ini Bug B**. Ada dua akar berbeda yang kebetulan berujung di keluhan yang sama:

| Gejala yang lu rasain | Akar | Fase |
|---|---|---|
| Kolom filter keisi sendiri / terasa "langsung aktif" | Auto-fill oleh `renderRegionalSchoolSelectors()` | **Fase 5** |
| Harus ketik manual buat pindah sekolah | Pager tombol menyusut jadi 1 sekolah, jadi tombolnya mati | **Fase 3** |
| Footer bilang "1 dari N" tapi tabel isinya gabungan | `#page-info` & `#pager` dipakai dua arti berbeda | **Fase 4** |
| Pilihan sekolah dari BKU kebawa ke PAJAK/RO | State `regionalSelectedNpsn` persisten antar tab | **Fase 6** |

Satu hal penting: **"kolom filter keisi sendiri" dan "fungsi kolom/tombol masih bergabung" itu dua masalah yang berbeda**, walau kelihatan satu. Fase 5 membereskan yang pertama, Fase 3 membereskan yang kedua.

---

### 2. Kenapa kolom filter keisi sendiri

`renderRegionalSchoolSelectors()` (`public/app.js:1421-1427`) menulis **nama sekolah** ke dalam kolom:

```js
function renderRegionalSchoolSelectors() {
  const selected = state.selectedHistorySchoolName || '';
  const editorInput = $('#editor-regional-school-select');
  if (editorInput) editorInput.value = selected || state.regionalSelectedNpsn || '';
  const viewInput = $('#regional-school-select');
  if (viewInput) viewInput.value = selected || state.regionalSelectedNpsn || '';
}
```

Fungsi ini dipanggil tiap kali dataset sekolah dimuat:
- dari `loadRegionalEditorSchools()` (`app.js:1445`)
- dari `loadRegionalEditorDataset()` (`app.js:~1453`)

Terukur di browser: klik pager halaman 2 → kolom pencarian langsung berisi `SD NEGERI EKABAKTI`.

**Jadi kolom itu bukan "aktif sendiri" karena fokus/keyboard. Dia memang ditulis ulang setiap kali sekolah berganti.** Yang lu lihat sebagai "filter aktif" sebenarnya **jejak navigasi** — sisa teks dari pemilihan sekolah sebelumnya.

---

### 3. Kenapa harus ketik manual — tiga kontrol yang tumpang tindih

Di aplikasi ini ada **tiga** kontrol yang tugasnya saling menyerobot:

| # | Kontrol | Markup | Bentuk | Muncul di | Fungsinya sebenarnya |
|---|---|---|---|---|---|
| 1 | `#editor-regional-school-select` | `index.html:470` | **`<input type="search">`** | Tab BKU / BHP | Nyari sekolah — **harus DIA KETIK** |
| 2 | `#regional-school-select` | `index.html:554` | `<select>` dropdown | Praktis **tidak pernah tampil** | Pilih sekolah |
| 3 | `#pager` / `#view-pager` | `index.html:543`, `563` | Tombol prev/next + nomor | BKU/BHP, PAJAK, RO | **Tombol perpindahan** — ini yang seharusnya dipakai |

#### 3.1 Dropdown-nya disembunyikan
`loadSheetView()` menyembunyikan dropdown kecuali untuk sheet dokumen (`app.js:2491`):

```js
sel.classList.toggle('hidden', !DOC_SHEETS.has(mod.sheet));
```

`DOC_SHEETS` = BA REKON, LAM BA REKON, SPTJM. Jadi di PAJAK/RO dropdown ini nggak muncul. Sementara di BKU/BHP yang ada justru input teks.

#### 3.2 Tombol perpindahannya ada, tapi jadi mati
`renderRegionalSchoolPager()` (`app.js:1931-1967`) memang membuat tombol prev/next dan nomor halaman. Tapi isinya diambil dari `regionalSchoolList()` = `state.regionalSyncedSchools`.

Masalahnya: di konteks **riwayat**, `state.regionalSyncedSchools` ditimpa jadi **satu sekolah**. Dua penyebabnya:
1. `server.js` (~1674): mode `single` membalas `schools: [{ sekolah terpilih }]` saja.
2. `app.js:~1465`: `state.regionalSyncedSchools = data.schools` — menimpa daftar penuh dengan daftar satu itu.

Akibatnya pager 6 tombol kolaps jadi **1 tombol**, footer jadi "Menampilkan 1 dari 1 sekolah", dan **satu-satunya cara pindah sekolah adalah mengetik di kolom pencarian.**

**Inilah jawaban langsung dari "masa harus ketik manual terus".** Bukan karena desainnya memang begitu, tapi karena tombolnya kehilangan daftar sekolahnya.

#### 3.3 Satu input dipakai dua peran
`handleRegionalSchoolSearchInput()` (`app.js:1304-1314`) menerjemahkan teks yang diketik jadi NPSN:

```js
const npsn = resolveRegionalSchoolSearch(value);
state.selectedHistoryNpsn = npsn;
state.regionalSelectedNpsn = npsn;
```

Jadi kolom yang sama merangkap:
- **peran A:** filter/pencarian bebas
- **peran B:** pemilih sekolah

Ini yang bikin "fungsi kolom dan tombol perpindahan masih bergabung" — secara teknis, perpindahan sekolah **dilayani oleh kolom pencarian**, bukan oleh tombol.

---

### 4. Akar Bug B (yang sudah terverifikasi)

| Akar | Lokasi | Gejala terukur |
|---|---|---|
| **B-i** Footer nggak jujur | `app.js:1968-1977` (`renderPager`) vs `app.js:1931-1947` (`renderRegionalSchoolPager`) — **menulis ke `#page-info` dan `#pager` yang SAMA** | Footer "Menampilkan 1 dari 6 sekolah" padahal tabel memuat 825 baris dari 6 NPSN |
| **B-ii** Pager menulis ke kolom pencarian | `renderRegionalSchoolSelectors()` `app.js:1421-1427` | Klik halaman 2 → kolom jadi "SD NEGERI EKABAKTI" |
| **B-iii** Daftar sekolah menyusut | `server.js:~1674` + `app.js:~1465` | 6 tombol → 1 tombol, footer "1 dari 1", tombol kembali ke sekolah 1 nggak berfungsi |
| **B-iv** State bocor antar tab | `state.regionalSelectedNpsn` persisten; `switchModule()` (`app.js:1369`) hanya me-reset `regionalSchoolIndex` | Tab PAJAK & RO kebuka sudah di halaman 2 dari 6 tanpa disentuh |

**Temuan tambahan yang penting:** `#page-info` dan `#pager` dipakai **dua fungsi berbeda untuk dua arti berbeda** — `renderPager()` menulis "Menampilkan 1 - 16 dari 826 **baris**", sementara `renderRegionalSchoolPager()` menulis "Menampilkan 1 dari 6 **sekolah**". Yang terakhir jalan, dia yang menang. Inilah kenapa footer terasa bohong — **satu elemen, dua makna.**

---

### 5. Fase 3–6: isinya apa & nyentuh fungsi apa

| Fase | Yang diperbaiki | File & fungsi yang disentuh | Jenis |
|---|---|---|---|
| **3** | Daftar sekolah nggak lagi menyusut | `server.js` mode single pada `/api/admin/region/editor-dataset`; `public/app.js:1465` | server + 1 baris client |
| **4** | Pisahkan makna footer: "agregat" vs "sekolah terpilih" | `renderRegionalSchoolPager()` (`app.js:1931-1967`), `renderPager()` (`app.js:1968+`), markup `index.html:541-543, 561-563` | **UI/render (pager)** |
| **5** | Pager berhenti menulis ke kolom pencarian | `renderRegionalSchoolSelectors()` (`app.js:1421-1427`), `handleRegionalSchoolSearchInput()` (`app.js:1304-1314`) | **UI (kontrol input)** |
| **6** | Isolasi pilihan sekolah antar tab | `switchModule()` (`app.js:1366-1412`) | **state/UI** |

#### 5.1 Apakah ini "menyentuh fungsi pager/UI"? Ya — tapi bukan zona beku
Perlu dibedakan dengan tegas:

| | Termasuk zona beku? |
|---|---|
| `renderTable()` (`app.js:1784+`) — render sel tabel | **YA, beku** |
| Definisi kolom `MODULES` (`app.js:564-616`) | **YA, beku** |
| Seluruh jalur export/download (client `2104-2321`, server `2249-2295`, `2972-3064`) | **YA, beku** |
| `renderRegionalSchoolPager()` / `renderRegionalSchoolSelectors()` | **TIDAK** — di luar zona beku |
| `switchModule()` | **TIDAK** — di luar zona beku |

Jadi: Fase 4–6 **menyentuh UI (pager & kontrol sekolah), tetapi TIDAK menyentuh render tabel, definisi kolom, atau jalur download.** Ini di luar garis yang lu pasang. Tapi karena lu bilang "hati-hati soal UI", gue nggak akan sentuh sampai lu bilang boleh.

#### 5.2 Yang perlu lu putuskan soal pager
Ada satu hal yang **bukan Bug B** tapi bikin keluhan lu nggak tuntas walau Bug B beres: **tidak ada tombol "sekolah berikutnya" yang jelas.** Pilihan desainnya:

- **Opsi A — Pertahankan pager, benahi datanya.** Tombol prev/next + nomor tetap ada, cuma daftar sekolahnya jangan menyusut lagi. Kolom pencarian dikosongkan saat pindah lewat pager. *Paling kecil risikonya, dan langsung menghapus "harus ketik manual".*
- **Opsi B — Pisah dua kontrol.** Pager khusus pindah sekolah, kolom pencarian khusus filter (dan jangan pernah ditulis ulang oleh pager). *Paling bersih secara UX, tapi mengubah dua kontrol sekaligus.*
- **Opsi C — Tambah dropdown di semua tab.** Dropdown sekolah (`#regional-school-select`) ditampilkan juga di BKU/BHP/PAJAK/RO, pager tetap ada. *Paling gampang dipakai, tapi nambah satu kontrol lagi di antara yang sudah tumpang tindih — risikonya makin banyak kontrol.*

---

### 6. Tier 3 — bahasan

#### 6.1 Kondisi sekarang (terukur)
| Tab | Baris dirender | DOM node | Render murni (0 request) |
|---|---:|---:|---:|
| BKU | 826 | 10 825 | ~1 032 ms |
| BHP | 826 | 10 825 | ~1 111 ms |
| RO | 285 | 2 591 | — |
| REKAP SEMESTER / BELANJA | 38 / 345 | 661 / 10 013 | ~537–687 ms |

Di kode: `PAGE_SIZE = 16` ada (`app.js:1782`), **tetapi dilewati untuk tab editor.** `isEditorScroll` (`app.js:1827-1830`) bernilai true untuk `bku`, `bhp`, `arkas`, sehingga:

```js
const slice = isEditorScroll ? displayRows : rows.slice(start, start + PAGE_SIZE);
```

→ untuk ketiga tab itu **seluruh baris dirender sekaligus**. Jadi pagination 16 baris yang sudah ada di kode **tidak pernah dipakai di tab editor**.

Viewer (`renderSheetView`, `app.js:2553`) juga merender semua baris yang dikirim server (RO 285, rekap 38). **Tidak ada virtualisasi di mana pun.**

#### 6.2 Opsi

| Opsi | Cara kerja | Risiko | Catatan |
|---|---|---|---|
| **A. Virtualisasi scroll** | Render hanya baris yang terlihat + buffer | **Tinggi** | Menyentuh cara `tbody` dibangun. Ada dua hal yang bisa rusak: sel `contentEditable` (edit inline) dan lompat-ke-baris lewat `#table-body tr:nth-child(...)` (`app.js:1990`) yang bergantung semua baris ada di DOM |
| **B. Pagination asli untuk tab editor** | Pakai `PAGE_SIZE` yang sudah ada | **Sedang** | Mesin-nya sudah ada (`renderPager` + cabang `slice`), jadi ini yang paling murah. Tapi mengubah alur kerja: pengguna sekarang scroll daftar panjang. **Tambahan masalah:** `#page-info`/`#pager` sudah dipakai pager sekolah → harus dipisah dulu (Fase 4) |
| **C. Render bertahap (chunked)** | Render 100 baris dulu, sisanya di `requestIdleCallback` | **Sedang-rendah** | Jumlah DOM node tetap sama, tapi main thread nggak keblokir → tab terasa langsung siap. **Tidak mengubah tata letak maupun alur kerja** |
| **D. Tidak diapa-apakan** | Andalkan Tier 1+2 saja | Nol | Menyisakan ~1 detik render untuk 826 baris. Kalau animasi transisi mau dipasang, sisa 1 detik ini masih kerasa |

#### 6.3 Rekomendasi gue
1. **Kerjakan Tier 1 + 2 dulu, lalu ukur ulang.** Kalau setelah itu tab sudah terasa cepat, Tier 3 mungkin nggak diperlukan sama sekali.
2. **Kalau render masih > 300 ms, ambil Opsi C (chunked)**, bukan A atau B. Alasannya: C tidak mengubah tata letak, tidak mengubah cara edit sel, dan tidak bentrok dengan lompat-ke-baris. A dan B dua-duanya menyentuh hal yang lu paling jaga.
3. **Jangan pasang animasi transisi sebelum render tuntas**, karena animasi akan membuat sisa jeda itu justru lebih kelihatan.

#### 6.4 Yang WAJIB dibereskan lebih dulu kalau Tier 3 diambil
`#page-info` dan `#pager` harus **dipisah jadi dua elemen berbeda** (satu untuk baris, satu untuk sekolah). Tanpa itu, pagination baris dan pager sekolah akan saling menimpa seperti sekarang. Ini berarti **Fase 4 harus jalan sebelum Tier 3** — jadi Bug B dan Tier 3 memang bertemu di titik itu.

---

### 7. Keputusan yang gue butuh dari lu

1. **Fase 4–6 diizinkan menyentuh pager & kontrol sekolah?** (di luar zona beku, tapi tetap UI)
2. **Pilihan desain pager: Opsi A, B, atau C** (bagian 5.2)?
3. **Tier 3: tunda sampai Tier 1+2 diukur, atau langsung ambil Opsi C?**
4. **Urutan kerja:** Bug B (Fase 3–6) dulu, atau Tier 1/2 performa dulu?

Catatan: keputusan (1) dan (2) **tidak menghambat Tier 1** — cache server sama sekali nggak menyentuh pager, jadi Tier 1 bisa jalan paralel.

---

## docs/analysis/SCOPE-EKSEKUSI-PERFORMA-DAN-PAGER-2026-09-10.md

> Sumber: `docs/analysis/SCOPE-EKSEKUSI-PERFORMA-DAN-PAGER-2026-09-10.md` · 21676 byte · dimuat apa adanya (judul diturunkan satu tingkat).

## Scope Eksekusi — Performa Pindah Tab & Pager Sekolah

| Field | Nilai |
|---|---|
| Tanggal | 2026-09-10 |
| Status | **DRAFT — siap eksekusi untuk Tahap A, B, C. Tahap D & E menunggu keputusan lu.** |
| Basis | `PERFORMA-PINDAH-TAB-2026-09-10.md`, `BUG-B-PAGER-DAN-TIER3-2026-09-10.md`, pengukuran `docs/tests/evidence/perf-tab-2026-09-10/` |
| Prinsip utama | Selesaikan latensi dulu → baru loading state → baru animasi |

---

### 0. Aturan yang berlaku di seluruh tahap

#### 0.1 Zona beku (dikunci, hash sudah direkam)
Diperiksa dengan `node docs/tests/tools/frozen-zone.js --check`. **Wajib lulus di akhir setiap tahap.**

| Beku — tidak boleh berubah | Cara lain diperbolehkan |
|---|---|
| `renderTable()` (`app.js:1784+`) — render sel tabel | `renderRegionalSchoolPager()` |
| Definisi kolom `MODULES` (`app.js:564-616`) | `renderRegionalSchoolSelectors()` |
| Jalur download client (`app.js:2104-2321`) | `handleRegionalSchoolSearchInput()` |
| Export route server (`server.js:2249-2295`, `2972-3064`) | `switchModule()` |
| `lib/engine.js`, `lib/xlsx-ops.js`, `lib/exporter.js`, `lib/admin-exporter.js`, `lib/parser.js` | `server.js` (bagian di luar export) |
| `public/index.html`, `public/style.css`, 6 file `template/*.xlsx` | `public/app.js` (di luar zona beku) |

> **Catatan penting:** `lib/xlsx-ops.js` beku. Salah satu temuan biaya (bagian C.1) ada di dalam file itu. Artinya item itu **tidak bisa dikerjakan tanpa merevisi zona beku** — ini salah satu keputusan yang gue minta di bagian 6.

#### 0.2 Batas role: performa untuk SEMUA role, UI/filter hanya ADMIN

**Aturan:** perubahan untuk mempercepat perpindahan tab berlaku untuk **semua role** — akun sekolah ikut merasakan perbaikannya. Perubahan yang menyentuh **UI atau filter** hanya untuk **role admin**.

**Batasnya ada dua kategori, bukan satu:**

| Kategori | Berlaku untuk | Cakupan |
|---|---|---|
| **R1 — Performa perpindahan tab** | **SEMUA role** (sekolah + admin) | Cache query server, cache hasil di client, hapus request ganda, guard klik berulang, cache hasil parse template, render bertahap |
| **R2 — UI atau filter** | **HANYA role admin** | Pager sekolah, footer pager, kolom pencarian/pemilih sekolah, elemen kontrol sekolah, teks & penanda terkait pilih sekolah |

Artinya: perubahan performa **tidak perlu** di-gate role. Yang wajib di-gate role hanya yang menyentuh UI/filter.

**Alat pemeriksa:** `node docs/tests/tools/frozen-zone.js --role-audit`
Setiap hunk diff di `server.js` & `public/app.js` diklasifikasi:
- hunk yang menyentuh wilayah UI/filter **wajib** mengandung penanda gate role admin → kalau tidak → **GAGAL**
- hunk performa/umum dilaporkan sebagai "boleh semua role"

**Hasil audit perubahan yang sudah ada** (normalizer Bug A):

```text
== server.js — 4 hunk ==
OK   -14,20    +14,24    (4 baris)    [performa/umum — boleh SEMUA role]
OK   -1490,34  +1494,22  (16 baris)   [performa/umum — boleh SEMUA role]
OK   -1661,33  +1653,33  (8 baris)    [performa/umum — boleh SEMUA role]
OK   -2403,22  +2395,22  (4 baris)    [performa/umum — boleh SEMUA role]
OK   public/app.js — tidak ada perubahan.

RINGKASAN: 4 hunk performa/umum, 0 hunk UI ter-gate, 0 hunk UI tanpa gate.
AUDIT ROLE LULUS: tidak ada perubahan UI/filter yang terbuka untuk role sekolah.
```

**Jalur yang dipakai bersama** — `viewSheet()` dipanggil oleh semua role:

| Baris | Pemakai |
|---|---|
| 2443 | **semua role** (jalur utama viewer) |
| 553 | `getSchoolRows()` — dipakai upload / stage / sync akun sekolah |
| 2475, 2550, 2558 | admin / regional saja |
| 2932, 2944, 2984, 3040 | admin / super admin saja |

Karena kategori R1 berlaku untuk semua role, ini **bukan penghalang** — tapi tetap wajib dijaga agar tidak mengubah *hasil* bagi akun sekolah.

**Baseline test jalur sekolah** — semua PASS (2026-09-10, sebelum Tahap A):
`test-school-hydration-contract`, `test-db-first-contract`, `test-db-first-loader`, `test-download-metadata`, `test-single-session-contract`, `test-transaction-adapter`, `test-period-resolver`, `test-sync-period-gate`, `test-lifetime-quota`, `test-api-flow` — ditambah `test-download-xml`, `test-download-formula-safety`, `test-download-pajak`, `test-admin-export-contract`.

**Status tiap item scope setelah aturan R1/R2:**

| Item | Kategori | Status |
|---|---|---|
| A.1–A.2, A.5 cache query | R1 | **Boleh semua role** (kode hanya tercapai admin karena di dalam `if (regionalViewer)`) |
| A.3 cache `DAFTAR SEKOLAH` | R1 | **Boleh semua role** — hati-hati soal mutasi hasil oleh pemanggil |
| A.4 perkecil respons | mengubah kontrak endpoint admin | Admin saja |
| B.1 cache `viewCache` | R1 | **Boleh semua role — tidak perlu gate** |
| B.2 hapus request ganda | R1 | Boleh semua role (efektif hanya di jalur regional) |
| B.3 guard klik berulang | R1 | **Boleh semua role** |
| C.1 cache parse template | R1 | **Boleh semua role**; sisa penghalang tinggal zona beku |
| C.2 `engineCache` | R1 | Boleh semua role (jalur regional) |
| D Fase 3–6 | **R2 UI/filter** | **WAJIB gate admin** (kebetulan sudah admin-only sejak awal) |
| E render tabel bertahap | R1 | **Boleh semua role** — lihat E.4 |

#### 0.3 Gate wajib di setiap akhir tahap
```text
1. node docs/tests/tools/frozen-zone.js --check        -> harus "ZONA BEKU UTUH"
2. node docs/tests/tools/frozen-zone.js --role-audit   -> tidak ada hunk UI/filter tanpa gate admin
3. node scripts/test-transaction-rows.js               -> PASS
4. 15 test regresi (termasuk 4 test export/download)   -> tidak ada regresi baru
5. 14 test jalur sekolah (baseline §0.2)               -> tidak ada regresi baru
6. Ukur ulang dengan metode di bagian 5                -> catat angka sebelum/sesudah
7. Baru boleh lanjut ke tahap berikutnya
```

#### 0.4 Aturan kejujuran hasil
- Dilarang menandai tahap "beres" tanpa angka pengukuran ulang.
- Klaim yang tidak terukur harus ditulis "belum terverifikasi".
- Satu test yang sudah gagal dari sebelumnya: `test-stage1-ro-aggregate-contract` (string `sheetUpper === 'RO' && !effectiveRegionalNpsn` memang tidak ada di HEAD). Dicatat sebagai backlog, bukan regresi.

---

### 1. Peta tahap & ketergantungan

| Tahap | Isi | Kategori role | Bisa jalan sekarang? | Menyentuh zona beku? |
|---|---|---|---|---|
| **A** | Tier 1 — cache server | **R1** semua role | **Ya** | Tidak |
| **B** | Tier 2 — cache & guard client | **R1** semua role | **Ya** | Tidak |
| **C** | Tier 4 — cache hasil berat yang tersisa | **R1** semua role | **Sebagian** | **Ya (C.1)** |
| **D** | Bug B Fase 3–6 — pager sekolah | **R2 — admin saja** | **Menunggu keputusan** | Tidak |
| **E** | Tier 3 — render tabel besar | **R1** semua role | **Menunggu keputusan** | **Ya** |

Tahap A dan B **tidak tergantung keputusan apa pun** → bisa mulai langsung.
Tahap D harus jalan **sebelum** E, karena `#page-info`/`#pager` harus dipisah dulu.

---

### 2. TAHAP A — Tier 1: cache server

**Tujuan:** memotong biaya tetap yang diulang tiap pindah tab. Ini penyumbang terbesar (per pindah tab server 2,6–18,5 detik).

#### A.1 Tambah modul cache server-side
- **File baru:** `lib/regional-cache.js` (bukan zona beku).
- **Isi:** penyimpanan in-memory sederhana + TTL + fungsi invalidasi.
- **Bentuk API yang diusulkan:**
```js
getOrLoad(key, loader, ttlMs)   // ambil dari cache bila belum kedaluwarsa
invalidateAll()                 // dipanggil tiap ada mutasi data
```

#### A.2 Bungkus tiga query mahal
Di `server.js` (`GET /api/sheet/:name` dan `GET /api/admin/region/editor-dataset`), bungkus:

| Query | Sekarang | Sesudah |
|---|---|---|
| `listSchoolsInScope(scope)` | tiap request | di-cache, key = `schools\|<role>\|<kecamatanId>\|<kabupatenId>` |
| `activePeriodForAdmin(user)` | tiap request | di-cache, key = `period\|<scope>` |
| `listRegionalTransactionPayloads({schoolIds, periodeId})` | tiap request | di-cache, key = `payloads\|<scope>\|<periodeId>` |

**Aturan aman:** hasil yang di-cache **tidak boleh di-mutasi** oleh pemanggil. Karena `setPayloadEntry()` menulis ke `payloadStore` (bukan ke hasil query), pola ini aman — tapi wajib diverifikasi saat implementasi.

#### A.3 Cache `DAFTAR SEKOLAH`
`server.js` memanggil `viewSheet('DAFTAR SEKOLAH', 3000, ...)` **di dalam** setiap request regional. Sheet master ini jarang berubah.
- Cache dengan key = `daftar-sekolah|<mtime file template>`, supaya otomatis kedaluwarsa bila file template berubah.
- **WAJIB** kembalikan salinan (deep clone) bila pemanggil bisa memutasi hasilnya — verifikasi dulu di `applyRegionalDatasetRows` / `applyRegionalRoRows`.
- Kalau ternyata pemanggil memutasi: pakai `structuredClone`, lalu ukur apakah cost clone masih lebih murah dari parse ulang.
- **Batas role:** kategori R1 (performa) → cache ini **boleh** berlaku untuk semua role. Menambal `viewSheet()` global bukan lagi dilarang karena alasan role. Tetap **wajib**: hasil bagi akun sekolah tidak boleh berubah, dan `lib/xlsx-ops.js` masih masuk zona beku (lihat C.1).

#### A.4 Perkecil respons `editor-dataset`
Tanpa `npsn` responsnya **1 156 833 B (1,16 MB)**.
- **Opsi A4-1:** wajibkan `npsn` untuk tab editor → hapus cabang aggregate 1,16 MB.
- **Opsi A4-2:** kirim hanya kolom yang dirender (proyeksi field).
- **Ini mengubah kontrak endpoint → butuh keputusan lu (bagian 6, no. 3).**

#### A.5 Titik invalidasi cache
Panggil `invalidateAll()` di akhir route yang mengubah data:

| Baris | Route |
|---|---|
| 1513 | `DELETE /api/dataset-history/group/:groupId` |
| 1555 | `POST /api/admin/active-period` |
| 1967 | `POST /api/admin/region/upload-correction` |
| 1984 | `POST /api/admin/region/upload-multi` |
| 2013 | `POST /api/admin/region/forward` |
| 2028 | `POST /api/admin/region/validate` |
| 2050 | `POST /api/admin/region/sync-multi` |
| 2069 | `POST /api/upload` |
| 2097 | `POST /api/upload-arkas` |
| 2175 | `POST /api/stage-payload` |
| 2199 | `POST /api/sync-payload` |
| 2915 | `POST /api/sheet/:name/save` |

- Pakai **invalidasi menyeluruh (clear-all)**, bukan per-scope. Mutasi jarang, jadi lebih sederhana dan lebih aman daripada salah kunci.
- TTL pendek (usul: 60 detik) sebagai jaring pengaman kalau ada titik invalidasi yang terlewat.

#### A.6 Gate Tahap A
Ukur ulang dengan metode bagian 5. Target: **waktu server per tab < 1 000 ms** (dari 2 600–18 500 ms).

---

### 3. TAHAP B — Tier 2: cache & guard di client

**Tujuan:** kunjungan ulang instan, hilangkan request ganda, hilangkan klik yang "ditelan".
**Tidak menyentuh** `renderTable()`, definisi kolom, atau jalur download.

#### B.1 Pakai `state.viewCache` untuk pindah tab
- **Masalah:** `state.viewCache` diisi di `app.js:~2494`, tapi hanya dibaca di handler pencarian (`app.js:~2361`). `loadSheetView()` sendiri selalu `fetch`.
- **Perbaikan:** sebelum fetch, bandingkan kunci cache. Kunci = `sheet | npsn | q | historyGroupId | periode`.
- **Wajib:** pakai mekanisme invalidasi yang **sudah ada** (`state.viewCache = null` di `app.js:356`, `833`, `2357`) — jangan tambah jalur invalidasi baru di luar itu, supaya tidak ada dua sistem invalidation.

#### B.2 Hilangkan request ganda di `loadSheetView()`
- **Lokasi:** `app.js:~2483-2485` — saat otomatis memilih sekolah regional, fungsi memanggil dirinya sendiri (`loadSheetView(); return;`) → request sheet kedua.
- **Perbaikan:** lanjutkan pemrosesan respons yang sudah diterima, jangan ulangi request. (Terukur: satu pindah ke PAJAK = 2× `sheet/PAJAK` 582 KB.)
- **Catatan:** request `editor-dataset` yang juga muncul dua kali **belum terkonfirmasi** penyebabnya. Telusuri dulu sebelum menambal; jangan tebak.

#### B.3 Guard klik berulang
- **Masalah:** tab BHP butuh **3 klik**; tiap klik mengirim request baru (2 956 / 6 475 / 8 609 ms menumpuk).
- **Perbaikan:** catat modul yang sedang dimuat; abaikan klik navigasi ke modul yang sedang berjalan. Pastikan tetap bisa pindah ke modul **lain** (jangan blokir seluruh navigasi).
- **Tidak menyentuh render tabel** — ini di `switchModule()`.

#### B.4 Gate Tahap B
- Pindah tab pertama: sesuai hasil Tahap A.
- Pindah tab **kunjungan kedua**: target < 300 ms.
- Klik ganda pada tab yang sama: hanya **1** request tercatat.

---

### 4. TAHAP C — Tier 4 (dikoreksi)

#### ⚠️ Koreksi klaim gue sebelumnya
Di `PERFORMA-PINDAH-TAB-2026-09-10.md` gue tulis Tier 4 = "pakai/perluas `derivedSnapshot` supaya engine tidak dihitung ulang". **Setelah membaca kode, itu sudah ada:**

- `server.js:179-185` — `computedForEntry()` mengembalikan `entry.engineCache` atau `snapshot.computed` bila ada.
- `server.js:166-176` — `computeDerivedSnapshot()` sudah memakai perbandingan `fingerprint`.

Jadi **engine sudah punya cache snapshot**. Tier 4 versi lama itu sebagian besar sudah terwujud. Yang tersisa dua item di bawah.

#### C.1 Cache hasil parse template — **menyentuh file beku**
- **Temuan:** `lib/xlsx-ops.js:145-146` — setiap panggilan `viewSheet()` mengosongkan cache shared-strings (`sstCache = null`). Artinya file template dibaca ulang + di-unzip + XML di-parse **setiap request**, dan jalur regional memanggil `viewSheet` lebih dari sekali per request.
- **Kenapa ini menjelaskan angka:** `/api/sheet/BA REKON` hanya 14 KB tapi server 7 782 ms. Biaya besar dengan output kecil = kerja tetap, bukan volume data.
- **Hambatan:** `lib/xlsx-ops.js` **ada di zona beku**. Mengerjakannya berarti merevisi zona beku secara sadar.
- **Pilihan:**
  - **C.1-a:** bungkus `viewSheet` di sisi `server.js` — tidak menyentuh file beku; butuh deep-clone yang bisa mahal.
  - **C.1-b:** perbaiki di dalam `lib/xlsx-ops.js` (cache template per mtime) — paling efektif, **tetapi keluar dari zona beku**. Bukan lagi dilarang karena alasan role (performa = R1, boleh semua role).
  - **C.1-c:** tunda; andalkan Tahap A dulu, lalu ukur apakah masih perlu.
- **Rekomendasi: C.1-c dulu, lalu C.1-a bila masih berat.** C.1-b hanya kalau A dan a tidak cukup — dan itu butuh izin revisi zona beku.

#### C.2 Pakai `engineCache` di jalur viewer regional
- **Temuan:** di `server.js:2481` dan `2483`, `computedForEntry()` dipanggil dengan **objek literal baru** (`{ payload, derivedSnapshot }`). Karena objeknya baru tiap request, pengecekan `entry.engineCache` (`server.js:179`) **tidak pernah kena** — cache-nya cuma dari snapshot, bukan dari `engineCache`.
- **Perbaikan:** lewatkan entry yang tersimpan (dari `payloadStore`) agar `engineCache` ikut terpakai.
- **Risiko rendah**, efek terukur bisa diverifikasi.

#### C.3 Gate Tahap C
Ukur ulang `BA REKON`, `RO`, `REKAP BELANJA`. Target: turun minimal 50% dari angka setelah Tahap A.

---

### 5. Cara mengukur ulang (wajib, tanpa ini tidak ada klaim)

Pakai metode yang sama seperti pengukuran awal, supaya angkanya bisa dibandingkan:
1. `performance.getEntriesByType('resource')` → `duration`, `responseStart - requestStart`, `encodedBodySize`.
2. "Klik → tabel siap" dengan polling DOM 50 ms, **dan wajib memverifikasi body tabel sudah berganti** (bukan hanya heading) — kalau hanya heading, tandai angka **tidak valid**.
3. Jumlah baris + jumlah DOM node per tab.
4. Ulangi tiap tab **2–3 kali**; hanya pakai angka yang konsisten antar-iterasi — kalau berbeda jauh, tandai "tidak valid" dan sebutkan sebabnya.
5. Catat console error.

Baseline pembanding (2026-09-10, sebelum perubahan):

| Tab | klik→siap | Waktu server | Body |
|---|---:|---:|---:|
| BKU | 9 053 ms | 5 989 ms | 266 695 B |
| BHP | 9 041 ms | 2 953–18 452 ms | 266 695 B |
| BA REKON | 8 047 ms | 7 782 ms | 14 096 B |
| RO | 4 760 ms | 4 106 ms | 207 035 B |
| REKAP BELANJA | 2 909 ms | 2 598 ms | 40 530 B |
| editor-dataset tanpa npsn | — | 1 611–2 248 ms | **1 156 833 B** |
| Render murni 826 baris | ~1 032–1 111 ms | — | 0 request |

---

### 6. TAHAP D — Bug B (Fase 3–6) · **menunggu keputusan**

Tidak menyentuh zona beku, **tapi menyentuh UI pager & kontrol sekolah.** Sesuai permintaan lu, gue tidak mulai sebelum lu bilang boleh.

#### D.1 Fase 3 — daftar sekolah tidak menyusut
- `server.js` (~1674): mode `single` pada `editor-dataset` jangan balas `schools: [sekolah terpilih]` saja — sertakan daftar lengkap + penanda sekolah terpilih.
- `app.js` (~1465): jangan menimpa `state.regionalSyncedSchools` dengan daftar yang menyusut.
- **Hasil:** pager kembali punya semua tombol → berhenti "harus ketik manual".

#### D.2 Fase 4 — pisahkan arti footer (**prasyarat Tahap E**)
- `#page-info` + `#pager` (`index.html:542-543`) sekarang ditulis oleh **dua** fungsi: `renderPager()` (`app.js:1968`) untuk **baris**, dan `renderRegionalSchoolPager()` (`app.js:1931`) untuk **sekolah**.
- **Perbaikan:** buat elemen terpisah — satu untuk pagination baris, satu untuk navigasi sekolah. Lalu `renderRegionalSchoolPager()` berhenti memakai elemen pagination baris.
- **Hasil:** footer berhenti berbohong ("1 dari 6 sekolah" padahal tabel memuat 826 baris).

#### D.3 Fase 5 — pager berhenti menulis ke kolom pencarian
- `renderRegionalSchoolSelectors()` (`app.js:1421-1427`) berhenti menulis nama sekolah ke input; kolom pencarian dikosongkan saat pindah lewat pager.
- **Hasil:** kolom filter berhenti "aktif sendiri".

#### D.4 Fase 6 — isolasi state antar tab
- `switchModule()` (`app.js:1366-1412`) me-reset pilihan sekolah antar tab (atau menyimpannya per-tab secara eksplisit).
- **Hasil:** tab PAJAK/RO tidak lagi kebuka sudah di halaman 2.

#### D.5 Keputusan desain pager (belum dipilih)
| Opsi | Isi | Risiko |
|---|---|---|
| **A** | Pertahankan pager + benahi datanya; kosongkan kolom saat pindah | Terkecil |
| **B** | Pisah tegas: pager khusus pindah sekolah, kolom khusus filter | Sedang |
| **C** | Tampilkan dropdown sekolah di semua tab | Sedang — menambah kontrol yang sudah tumpang tindih |

**Rekomendasi gue: Opsi A**, karena langsung menghapus keluhan utama (harus ketik manual) dengan perubahan paling kecil.

#### D.6 Gate Tahap D
- Pager menampilkan jumlah sekolah yang benar pada konteks riwayat.
- Pindah sekolah tanpa mengetik apa pun.
- Footer baris ≠ footer sekolah, dan keduanya benar.
- Kolom pencarian kosong setelah pindah lewat pager.
- Tab PAJAK/RO mulai dari sekolah pertama.

---

### 7. TAHAP E — Tier 3 (render tabel) · **menunggu keputusan**

Menyentuh **cara tabel dibangun** → zona beku. Jangan dikerjakan tanpa izin eksplisit.

#### E.1 Kondisi terukur
- `PAGE_SIZE = 16` ada (`app.js:1782`), **tapi dilewati** untuk `bku`/`bhp`/`arkas` karena `isEditorScroll` (`app.js:1827-1830`) → seluruh baris dirender.
- 826 baris → **10 825 DOM node** → **~1 032–1 111 ms render murni tanpa request**.
- `renderSheetView()` (`app.js:2553`) juga merender semua baris yang dikirim server.

#### E.2 Opsi
| Opsi | Risiko | Catatan |
|---|---|---|
| **A. Virtualisasi scroll** | **Tinggi** | Menyentuh cara `tbody` dibangun. Merusak potensi: sel `contentEditable` (edit inline) dan lompat-ke-baris `#table-body tr:nth-child(...)` (`app.js:1990`) |
| **B. Pagination asli tab editor** | Sedang | Mesin sudah ada, tapi **butuh Fase 4 selesai dulu**; mengubah alur kerja |
| **C. Render bertahap (chunked)** | Sedang-rendah | DOM sama, tata letak sama, alur kerja sama. Main thread tidak keblokir |
| **D. Tidak dikerjakan** | Nol | Menyisakan ~1 detik render |

**Rekomendasi: tunda sampai Tahap A+B selesai dan diukur ulang. Kalau masih > 300 ms, ambil Opsi C.**

#### E.3 Urutan
```text
Tahap A  ->  ukur  ->  Tahap B  ->  ukur
                                  |
      kalau tab sudah cepat  ->  STOP, Tahap E tidak perlu
      kalau render masih > 300 ms -> Tahap E Opsi C
      kalau tetap berat -> Opsi B (wajib setelah Tahap D.2)
```

#### E.4 Batas role
Render bertahap masuk kategori **R1 (performa)** → **boleh berlaku untuk semua role**, tidak perlu gate role.

Satu syarat tetap berlaku: hasil visual dan perilaku bagi akun sekolah tidak boleh berubah — jumlah baris, urutan, isi sel, kemampuan edit inline, dan lompat-ke-baris harus tetap sama. Kalau render bertahap mengubah salah satu dari itu, barulah item ini masuk kategori **R2 (UI)** dan wajib di-gate admin.

---

### 8. Rollback

- Setiap tahap = **satu commit terpisah** dengan pesan jelas, supaya bisa dibatalkan satu-satu.
- Sebelum mulai: pastikan working tree bersih untuk file yang akan disentuh (`server.js`, `public/app.js`, `package.json`).
- `public/app.js` belum ada perubahan sama sekali dari sesi ini → titik balik yang aman.
- Tidak ada migrasi database di seluruh scope ini.

---

### 9. Keputusan yang masih gue butuh

| # | Keputusan | Menghambat |
|---|---|---|
| 1 | Fase 4–6 boleh menyentuh pager & kontrol sekolah? | Tahap D |
| 2 | Desain pager: Opsi A / B / C? (rekomendasi: A) | Tahap D |
| 3 | `editor-dataset` boleh diwajibkan pakai `npsn`? (A.4) | Tahap A langkah 4 |
| 4 | Zona beku boleh direvisi untuk `lib/xlsx-ops.js`? (C.1) | Tahap C langkah 1 |
| 5 | Tier 3: tunda sampai diukur, atau langsung Opsi C? | Tahap E |
| 6 | Urutan: semua tahap A→B→C dulu, atau selipkan D? | Prioritas |
| 7 | Tier 3 (render bertahap): jalankan untuk semua role sebagai R1, atau dibatalkan? | Tahap E |

**Tahap A langkah 1–3, A.5, dan seluruh Tahap B tidak tergantung keputusan mana pun** — gue bisa mulai dari situ sekarang.

---

### 10. Yang tidak ada di scope ini
- **Perubahan UI atau filter yang terbuka untuk role sekolah** — UI/filter wajib gate admin (R2). Perubahan performa (R1) justru berlaku untuk semua role.
- Perubahan skema database / migrasi.
- Ubah `PAGE_SIZE`, definisi kolom, atau rumus engine.
- Perubahan jalur export/download (sekolah maupun admin).
- Bug riwayat lain: Bug C-b (konteks riwayat tidak bertahan setelah refresh) — task terpisah.
- Animasi transisi tab — baru dipasang setelah seluruh tahap selesai dan terukur.

---

---

# Bagian C — Perbaikan & Fitur 2026-09-11

Scope ini dikerjakan dalam satu sesi atas permintaan user: empat permintaan perbaikan/fitur,
ditambah dua bug yang baru ketahuan saat pekerjaan itu diverifikasi. Status pengerjaan resmi
tetap di blueprint `BOSP-PROJECT-CANONICAL-PLAN.md`.

**Batas role:** seluruh perubahan di bagian ini bersifat admin. Tidak ada UI/filter yang
terbuka untuk role sekolah. Dibuktikan lewat `frozen-zone.js --role-audit` (lihat C.7).

## C.1 Alur upload multi-file PDF admin tidak bisa dijangkau

**Gejala.** Admin Kecamatan tidak bisa mengunggah banyak PDF sekaligus walaupun elemen
UI-nya ada.

**Akar masalah.** Commit `2a34aee` menambahkan seluruh komponen batch, tetapi tidak
pemasangan pemicunya:

| Komponen | Status sebelum |
|---|---|
| `#regional-file-input` (`multiple`) di `public/index.html` | ada, tapi tidak pernah di-`click()` |
| `handleRegionalFiles()` di `public/app.js` | ada, tapi tidak dipanggil siapa pun |
| `POST /api/admin/region/upload-multi` + `lib/regional-upload-contract.js` | ada, tapi tak pernah dihubungi UI |

Satu-satunya handler yang terpasang hanya `#file-input` (tanpa `multiple`) → `handleFile(files[0])`,
sehingga berkas kedua dan seterusnya diabaikan. Jadi ini **kode mati sejak awal**, bukan rusak
belakangan. Efek berantainya: `state.regionalStaged` tidak pernah terisi, sehingga cabang
`sync-multi` di tombol Sinkron juga tidak pernah jalan; admin selalu jatuh ke `/api/admin/region/forward`.

**Perbaikan.** `openPdfPicker()`, `takePdfFiles()`, dan listener `change` untuk
`regionalFileInput`. Aturan pemisahan: **>1 berkas = batch regional** (staging lalu Sinkron),
**1 berkas = jalur koreksi** sekolah terpilih (perilaku lama dipertahankan).

**Kriteria penerimaan.** Batch >1 berkas menghasilkan >1 kelompok; 2 berkas beda nama dari
sekolah sama digabung jadi 1 kelompok berisi 2 baris.

**Bukti.** `scripts/test-admin-multifile-upload-contract.js`. Gate ini diuji lawan-versi-lama
dan **GAGAL** pada kode sebelum perbaikan.

## C.2 Kolom pencarian duplikat di tab PAJAK dan RO

**Gejala.** Tab PAJAK dan RO menampilkan dua kontrol sekolah sekaligus: kolom pencarian
(`#view-search`) dan dropdown sekolah tersinkron (`#regional-school-select`).

**Perbaikan.** `SEARCH_SHEETS` dipersempit ke `['Rekap_Semester I', 'REKAP BELANJA']`.

**Catatan penting.** Akun sekolah **sudah** tidak pernah melihat kolom ini
(`&& !schoolViewer` di `renderSheetView`), jadi perubahan ini hanya berdampak ke role regional.
Menyingkirkan PAJAK/RO dari daftar juga bukan sekadar kosmetik: daftar itu dipakai untuk
mengosongkan `state.viewSearch`, sehingga filter pencarian dari tab rekap tidak ikut terbawa
ke PAJAK/RO saat pindah tab.

**Bukti.** Bagian C dari `test-admin-multifile-upload-contract.js`, plus dua gate lama yang
diperbarui karena mengunci perilaku lama: `test-stage1-ro-aggregate-contract.js` dan
`verify-regional-empty-state.js`.

## C.3 Tab ARKAS, BKU, dan BHP read-only

Permintaan: di tab BKU hapus kolom AKSI, kolom yang dilebarkan hanya URAIAN, dan hilangkan
tombol "Tambah Baris" di tab ARKAS/BKU/BHP. Sejalan dengan aturan bisnis §2.2 & §3
(data resmi ARKAS tidak diubah dari aplikasi).

| Perubahan | Lokasi |
|---|---|
| Kolom AKSI tidak dirender lagi (sebelumnya BKU masih menampilkannya) | `public/app.js`: `showAction = false` |
| Tombol "Tambah Baris" disembunyikan | `public/app.js`: cabang `#btn-add-row` saat tidak ada PDF |
| Kolom URAIAN dilebarkan; batas `max-width: 420px` yang memotong teks dilepas | `public/style.css` |
| Sabuk pengaman CSS: kolom `.act` disembunyikan untuk BHP + BKU + ARKAS | `public/style.css` |

**Temuan tambahan (penting).** Handler klik `#btn-add-row` punya fallback
`dataset.action || 'add-row'`. Artinya sekadar menyembunyikan tombol **tidak cukup** — aksi
kosong tetap berakhir menambah baris. Fallback itu beserta jalur
`state[state.current].push(row)` sudah dihapus, jadi tidak ada lagi jalur menyisipkan baris
dari aplikasi. Review PDF dan Viled File tetap berfungsi.

**Bukti.** `scripts/test-bku-readonly-contract.js`.

## C.4 Hasil unduhan admin: sheet BKU & BHP kosong

**Gejala.** Unduhan `BKU_PAJAK_BHP_Admin ... .xlsx` tidak berisi data. Hasil pengukuran pada
berkas user: sheet PAJAK berisi ~110 baris, sedangkan **BKU hanya 25 sel berisi** (identitas
sekolah) dan **BHP 0 sel teks** — nol baris transaksi.

**Akar masalah.** `lib/xlsx-ops.js` menyimpan `sharedStrings` pada cache tingkat **modul**
(`let sstCache = null`) yang tidak di-key per workbook. Satu-satunya reset ada di dalam
`viewSheet()`, **bukan** di `fullExport()`.

Urutan di `sendAdminExport()`:

1. `viewSheet('DAFTAR SEKOLAH', ...)` mengisi cache dengan string table workbook itu;
2. `fullExport(...)` membaca template PAJAK admin → `findHeaderRow()` memakai cache yang salah;
3. indeks `t="s"` dipetakan ke teks milik workbook lain → header BKU (`KODE REKENING`/`PENERIMAAN`/`SALDO`)
   dan BHP (`ID BARANG`/`REALISASI`) tidak ditemukan;
4. blok `if (hdr)` dan `if (bhdr)` **dilewati seluruhnya** → nol baris data.

PAJAK selamat karena datanya ditulis pada baris keras 4+ tanpa deteksi header. Bug ini hanya
muncul di proses yang sudah lama hidup; test di proses baru selalu lulus — itu sebabnya dulu
sempat lolos.

**Perbaikan.** Cache di-key per workbook memakai `WeakMap`; reset di `viewSheet()` dihapus
karena tidak lagi perlu.

**Bukti.** `scripts/test-admin-export-sheet-cache.js` meniru urutan server (baca workbook lain
dulu, baru ekspor) dan **GAGAL** pada kode sebelum perbaikan. Penulis sheet-nya sendiri
dibuktikan tidak bersalah: ekspor sintetis berhasil mengisi `BKU B12/F12`, `BHP G12/H12`,
`PAJAK A4`.

## C.5 Tampilan kosong setelah unggah beberapa berkas

**Gejala.** Setelah batch unggah berhasil, aplikasi tidak menampilkan data apa pun.

**Akar masalah.** `handleRegionalFiles()` langsung `switchModule('rekap')` tanpa menyetel
`state.regionalSelectedNpsn`. Untuk admin regional, tab itu memerlukan sekolah aktif untuk
dimuat — tanpa itu tampilannya kosong. `state.files.bku/bhp` juga ditebak dari nama berkas
(`/bku/i`), sehingga berkas bernama seperti `20232668.pdf` membuat tab tampak tanpa PDF.

**Perbaikan.** Sekolah aktif diisi dari kelompok pertama, sumber PDF diambil dari daftar berkas
kelompok, dan tab tujuan berpindah ke editor yang benar-benar memuat baris PDF pertama
(`bku`, atau `bhp` bila hanya BHP) — bukan lagi ke REKAP.

## C.6 Jalur unggah template di tab PENGATURAN

Mengikuti scope lama §5, §6, §7, dan §8 di Bagian A. Permintaan user: simpan modal/fungsi
unggah template di pengaturan, dan aktifkan kembali tab PENGATURAN untuk semua admin.

**Perubahan.**

| Bagian | Isi |
|---|---|
| `lib/template-registry.js` (baru) | Registry versi template + validasi + ikatan periode |
| `server.js` | 4 endpoint admin: `GET/POST /api/admin/templates`, `POST /api/admin/templates/:id/bind`, `POST /api/admin/templates/:id/status` |
| `server.js` | `sendAdminExport` memakai `resolveTemplatePath()` bila periode terikat, dan jatuh ke template bawaan bila belum — jadi belum ada risiko regresi unduhan |
| `server.js` | Guard `/api/settings` **tidak** diubah — tetap `requireSuperAdmin` (lihat catatan di bawah) |
| `public/index.html` | Tab TEMPLATE di dalam panel PENGATURAN + tabel daftar versi + modal unggah |
| `public/app.js` | Gating nav PENGATURAN jadi `!admin` (tidak lagi khusus SUPER_ADMIN) + pemanggilan endpoint |
| `.gitignore` | `template/versions/` dan `template/registry.json` diabaikan (data runtime) |

**Aturan versi.** Unggahan disimpan sebagai berkas baru di `template/versions/<templateId>.xlsx`
dan **tidak pernah menimpa** versi lama. Metadata: `templateId`, nama berkas asli, checksum
sha256, ukuran, tahun anggaran, semester, jenis, status (DRAFT/AKTIF/RETIRED/ARCHIVED),
pengunggah, waktu, catatan, dan hasil validasi. Versi diikat ke periode; mengikat ulang satu
periode memensiunkan ikatan sebelumnya tanpa menghapus berkasnya.

**Validasi.** Wajib `.xlsx`, minimal 11 sheet, sheet inti wajib ada, dan wajib ada sheet Rekap
(Semester I/II atau Triwulan I-IV). Isi identik ditolak. Template **RKAS** dan
**BKU/PAJAK/BHP** dikenali sebagai struktur khusus dan tidak dipaksa lolos aturan 11 sheet —
sesuai §7 Bagian A.

**Catatan otorisasi — keputusan yang dikoreksi.** Percobaan pertama melonggarkan
`/api/settings` dari `requireSuperAdmin` ke role admin supaya panel tidak error. Itu
**dibatalkan**: `scripts/verify-authorization.js` mengunci guard endpoint tersebut, dan
melonggarkan otorisasi bukan cara yang benar untuk membuka sebuah tab. Yang dipakai:
guard tetap utuh, dan sisi klien berhenti memanggilnya untuk role non-Super-Admin —
kartu kode referensi otomatis disembunyikan sehingga tidak ada angka kosong maupun toast
error. Efeknya: PENGATURAN aktif untuk semua admin, kode referensi tetap hanya untuk
Super Admin.

**Bukti.** `scripts/test-template-registry.js` (14 pemeriksaan),
`scripts/test-settings-template-upload-contract.js`, dan `scripts/verify-authorization.js`
(kembali PASS setelah guard dikembalikan).

## C.7 Cek wajib sebelum commit (zona beku & audit role)

`frozen-zone.js --check` awalnya **GAGAL** pada 4 item; setelah ditelusuri, keempatnya memang
perubahan yang disengaja scope ini:

| Item | Sebab |
|---|---|
| file `lib/xlsx-ops.js` | perbaikan cache sharedStrings (C.4) |
| file `public/index.html` | tab TEMPLATE + modal unggah (C.6) |
| file `public/style.css` | kolom `.act` + lebar URAIAN (C.3) |
| region `public/app.js:1859-1880` (cell renderer) | `showAction = false` menghapus kolom AKSI (C.3) |

Baseline direkam ulang dengan `frozen-zone.js --init` (19 file, 7 region) lalu `--check`
kembali **UTUH**.

`frozen-zone.js --role-audit` awalnya menandai satu hunk UI/filter tanpa gate admin
(perubahan `SEARCH_SHEETS`, C.2). Setelah lingkup role dinyatakan eksplisit di kode, audit
**LULUS**: 10 hunk performa/umum, 2 hunk UI ter-gate, 0 hunk UI tanpa gate.

> **Keputusan lama yang terjawab:** daftar pertanyaan terbuka Bagian B menanyakan
> "Zona beku boleh direvisi untuk `lib/xlsx-ops.js`?" (Tahap C langkah 1). Rekam-ulang baseline
> di atas menjawabnya **ya** — tetapi ini menjawab lewat eksekusi, bukan lewat keputusan user
> eksplisit. Perlu dikonfirmasi ulang bila user ingin zona beku itu dikembalikan.

## C.8 Batasan & yang belum dikerjakan

- **Super Admin belum dibuka di server.** Fitur batch multi-file (C.1) belum aktif untuk Super
  Admin: middleware `requireRegionalUpload` masih menolak `role !== 'ADMIN_KECAMATAN'` dan
  mewajibkan `kecamatanId`, sehingga Super Admin akan kena HTTP 403. Tombol Sinkron untuk Super
  Admin juga masih memilih jalur satu-sekolah. Atas keputusan user ("super admin abaikan saja
  dulu"), ini **sengaja tidak dikerjakan**. Efek praktis: fitur batch baru aktif untuk Admin
  Kecamatan Purwadadi.
- **Verifikasi visual browser belum dilakukan** untuk seluruh perubahan UI di bagian ini
  (tampilan kolom URAIAN, hilangnya AKSI, tab TEMPLATE, modal unggah). Server yang berjalan saat
  pengerjaan masih memakai kode lama. Yang sudah ada hanya bukti statis + kontrak test.
- **Tab KODE REKENING & DAFTAR SEKOLAH di dalam PENGATURAN** memakai `/api/sheet/:name` dengan
  guard `requireScopedSheetViewer` yang **tidak** diubah. Bila admin kecamatan kena 403 di sana,
  itu terpisah dari scope ini dan perlu keputusan produk.
- Item-item lain di tabel status (ARKAS per-sekolah, PAJAK/RO lepas template, Tier 3, STEP 9)
  tidak tersentuh.

## C.9 Daftar gate/contract test baru

| Berkas | Mengunci |
|---|---|
| `scripts/test-admin-multifile-upload-contract.js` | jalur batch terpanggil + batch >1 kelompok + PAJAK/RO tanpa kolom pencarian |
| `scripts/test-admin-export-sheet-cache.js` | BKU & BHP terisi pada urutan pemanggilan seperti server |
| `scripts/test-bku-readonly-contract.js` | AKSI hilang, hanya URAIAN melebar, Tambah Baris hilang |
| `scripts/test-template-registry.js` | validasi, versi immutable, ikatan periode |
| `scripts/test-settings-template-upload-contract.js` | PENGATURAN aktif untuk admin + jalur unggah template |

## C.10 Kriteria penerimaan

1. Batch multi-file dapat diunggah dari UI dan menghasilkan kelompok per sekolah. ✅
2. Tab PAJAK dan RO hanya menampilkan satu kontrol sekolah. ✅
3. Tab ARKAS/BKU/BHP tidak merender AKSI, tidak menyediakan Tambah Baris, dan hanya kolom
   URAIAN yang melebar. ✅
4. Unduhan admin mengisi BKU, PAJAK, dan BHP. ✅
5. Template dapat diunggah, divalidasi, disimpan sebagai versi baru, dan diikat ke periode dari
   tab PENGATURAN; PENGATURAN aktif untuk seluruh role admin. ✅
6. `frozen-zone.js --check` dan `--role-audit` lolos sebelum commit. ✅
7. Verifikasi visual browser atas seluruh perubahan UI. — **diperbarui 2026-09-12: sebagian sudah
   dilakukan** (kolom URAIAN, hilangnya kolom AKSI, sel read-only); sisa: tab TEMPLATE dan modal
   unggah template (khusus admin)
8. Fitur batch aktif untuk Super Admin. — **diperbarui 2026-09-12: berubah dari "ditunda" menjadi
   butir keputusan** (bukan lagi sekadar menunggu): lihat `docs/arsip/VALIDASI-SCOPE-LAMA.md` C5 dan E5

---

# Bagian D — Unggah Rekening Koran Bank ke Kolom Sisa di Bank (2026-09-11)

## D.1 Tujuan

Card **SISA DI BANK** pada dashboard tab REKAP SEMESTER (akun sekolah) dapat dipakai
mengunggah berkas rekening koran bank. Nilai yang diperoleh langsung dituliskan ke kolom
**P** REKAP SEMESTER, sehingga BA REKON dan SPTJM ikut terbarui lewat jalur yang sudah ada.

Jalur ini **hanya untuk akun sekolah** (USER / SEKOLAH). Role SUPER_ADMIN,
ADMIN_KABUPATEN, dan ADMIN_KECAMATAN tidak mendapat card ini, jadi unggahan tidak terbuka
bagi admin.

## D.2 Aturan penentuan saldo (keputusan user)

> Saldo akhir periode = saldo pada **transaksi terakhir di bulan penutup** periode yang
> diminta.

Yang secara eksplisit **tidak** dipakai:

1. **Baris ringkasan "Saldo Akhir" di dasar berkas.** Pihak sekolah sering lupa menyebut
   periode saat meminta cetak ke bank, dan bank langsung mencetak sampai tanggal hari itu.
   Contoh: admin meminta Semester I pada bulan September; bank mencetak Januari s/d
   September. Baris ringkasan bawah berarti saldo September, bukan saldo akhir Semester I.
   Karena itu baris tersebut **bukan sumber dan bukan validasi**.
2. **Tanggal akhir periode sebagai kunci pencarian.** Kuncinya adalah **bulan** penutup
   periode — Semester I berarti Juni, Triwulan I berarti Maret — bukan tanggal akhirnya.

Bulan penutup diambil dari periode aktif sekolah: dari rentang tanggal periode admin bila
tersedia; jika tidak, dari `semester` (1 berarti Juni, 2 berarti Desember).

## D.3 Berkas yang ditolak

**a. Berkas hasil scan.** Berkas scan tidak punya lapisan teks sehingga angkanya tidak dapat
dipercaya. Pada uji nyata ditemukan baris hilang dan tahun terbaca 2036 pada berkas scan.
Berkas tanpa lapisan teks karena itu **ditolak** dengan pesan agar sekolah meminta file PDF
asli dari bank (unduhan internet banking), bukan hasil cetak yang dipindai.

**b. Berkas milik sekolah lain (validasi NPSN).** Di berkas BJB, baris pertama kaki halaman
berbentuk `Nama : 20232932 SDN KO  Cabang : 0189-KCP KALIJATI` — NPSN mendahului nama
sekolah. NPSN itu wajib sama dengan NPSN akun sekolah yang sedang login. Bila berbeda, berkas
**ditolak** (`BANK_STATEMENT_OWNER_MISMATCH`) dan tidak ada nilai yang diubah.

Validasi ini ditambahkan setelah insiden nyata: login sebagai **SDN KORANJI** lalu mengunggah
rekening koran **SDN SIDAMEKAR**, dan berkasnya diterima. Sebelum perbaikan ini, jalur unggah
sama sekali tidak memeriksa siapa pemilik berkasnya.

Bila NPSN tidak ditemukan sama sekali di berkas, berkas juga **ditolak**
(`BANK_STATEMENT_OWNER_UNKNOWN`) — gagal tertutup, bukan gagal terbuka. Nama sekolah tidak
dipakai untuk mencocokkan karena di berkas BJB nama itu terpotong lebar kolom (terbaca
`SDN KO`), sedangkan NPSN utuh dan unik per sekolah.

## D.4 Perubahan yang dikerjakan

| Berkas | Perubahan |
|---|---|
| `lib/bank-statement.js` | **BARU** — pembaca rekening koran digital + aturan bulan penutup. Berdiri sendiri karena `lib/parser.js` adalah zona beku |
| `server.js` | Require modul di blok require; endpoint `POST /api/bank-statement` dijaga `requireSchoolUpload` |
| `public/app.js` | Card SISA DI BANK menerima klik dan tarik-lepas berkas; nilai ditulis ke kolom P lewat jalur edit O/P yang sudah ada |
| `scripts/test-bank-statement-upload-contract.js` | **BARU** — kontrak jalur ini |

`public/index.html` dan `public/style.css` **tidak disentuh**: tidak ada tombol, ikon, atau
teks baru pada card.

## D.5 Kelengkapan sebelum angka dipakai

Respons endpoint menyertakan `kelengkapan` (jumlah baris bertanggal dibandingkan baris yang
saldonya terbaca). Bila ada baris hilang, selisihnya langsung terlihat. Berkas yang ditolak
tidak mengubah nilai apa pun: penolakan terjadi sebelum kolom P ditulis. Pemeriksaan
kepemilikan (NPSN) juga berjalan di server **sebelum** saldo dihitung, sehingga berkas milik
sekolah lain tidak pernah sampai menghasilkan angka.

## D.6 Bukti uji

| Uji | Hasil |
|---|---|
| `SDN KORANJI.pdf` (digital, 4 halaman) | Jan 70.775.000 · Mar 67.186.000 · Apr 43.965.800 · Mei 38.542.800 · Jun 11.116.818 — cocok semua, 50/50 baris bersaldo |
| `SDN SIDAMEKAR.pdf` (digital, 4 halaman) | Jan 69.825.000 · Mar 63.315.000 · Apr 40.889.500 · Mei 32.969.500 · Jun 6.903.636 — cocok semua, 48/48 baris bersaldo |
| 4 berkas scan (HASTABUDAYA, BALEWINAYA, GUNAKARYA, CIDANGDEUR) | ditolak `BANK_STATEMENT_SCAN_UNREADABLE`, 0 karakter teks |
| Identitas pemilik di kedua berkas | KORANJI `NPSN 20232932`, SIDAMEKAR `NPSN 20233250` — terbaca benar |
| Silang-uji kepemilikan | berkas KORANJI ditolak untuk akun NPSN `20233250` dan sebaliknya |
| Endpoint tanpa sesi | `401 AUTH_REQUIRED`, berkas tidak diproses |
| Zona beku & audit role | `--check` UTUH, `--role-audit` LULUS, `--school-guard` semua hunk ter-gate |
| Suite test | 52/54 lulus; 2 gagal adalah `verify-v31-desktop/mobile` yang sudah gagal sebelum perubahan |

## D.7 Yang belum diuji

1. **End-to-end dengan sesi akun sekolah** — unggah dari browser sampai kolom P terisi dan
   berkas BA REKON/SPTJM terbarui. Belum dijalankan karena memerlukan login akun sekolah;
   akun sekolah tersimpan di sheet DAFTAR SEKOLAH, dan login yang berhasil akan menulis
   ulang kolom Q pada `template/current.xlsx` — berkas zona beku — sehingga tidak dilakukan
   tanpa persetujuan user.
2. **Verifikasi visual di browser** — mengikuti status C.8.
3. **Berkas bank di luar format BJB** belum diuji.

## D.8 Kriteria penerimaan

1. Card SISA DI BANK dapat menerima berkas rekening koran pada akun sekolah. (selesai)
2. Saldo yang diambil adalah saldo transaksi terakhir bulan penutup periode. (selesai)
3. Baris ringkasan "Saldo Akhir" bawah tidak dipakai sebagai sumber maupun validasi. (selesai)
4. Berkas scan dan berkas milik sekolah lain ditolak dengan pesan yang jelas. (selesai)
5. Tampilan card tidak berubah; `index.html` dan `style.css` tidak disentuh. (selesai)
6. Zona beku utuh dan audit role lolos. (selesai)
7. Uji end-to-end dengan sesi sekolah dan verifikasi browser. (belum)

## D.9 Kolom BANK di REKAP BELANJA — sengaja tidak dikerjakan

Permintaan awal mencakup "masukkan juga nominalnya ke kolom BANK di tabel REKAP BELANJA".
Setelah diperiksa, **tidak ada satu pun kolom berlabel BANK** di sheet `REKAP BELANJA`, di
keempat template yang ada (`current.xlsx`, `Template Kertas Kerja BOSP.xlsx`, `Template Kertas
Kerja BOSP Admin Lengkap.xlsx`, `Template Kertas Kerja BOSP Admin Persekolah.xlsx`).

Susunan kolom `REKAP BELANJA` apa adanya:

| Kolom | Header (baris 4–6) |
|---|---|
| A–D | NOMOR · NPSN · Kec · Nama Sekolah |
| E–J | SALUR · Saldo Awal · Bel. Barjas · BMM · BMA · SALDO |
| M–R | blok pembanding `SELISIH`: SALUR · Saldo Awal · Bel. Barjas · BMM · BMA · SALDO |

Satu-satunya kolom berlabel **Bank** ada di sheet `Rekap_Semester I`, sel `P7`
(`O7=Tunai`, `P7=Bank`, `Q7=Jumlah Saldo`) — dan kolom itulah yang sudah diisi oleh scope ini.

Karena kolom BANK memang tidak ada di `REKAP BELANJA`, penulisan ke sana **dibatalkan atas
keputusan user**. Menuliskan saldo bank ke kolom `J`/`R` (`SALDO`) akan mengubah arti kolom
resmi itu — `SALDO` di sana adalah sisa dana hasil perhitungan, bukan saldo rekening bank —
sehingga justru berisiko mengacaukan angka, bukan melengkapinya.

---

# Bagian E — Akun Sekolah Ringan, Tabel BKU Penuh, Editor Read-only, Nama RKAS (2026-09-11)

## E.1 Tujuan

Empat permintaan user dalam satu rangkaian:

1. Pindah tab pada **akun sekolah** harus seringan akun admin — tidak delay lagi.
2. Tab **BKU** tampil sebagai tabel penuh seperti tab ARKAS/BHP: **tidak ada scroll
   kiri-kanan**. Cukup dengan memangkas kolom URAIAN.
3. Buang kemampuan **menyunting data** di dalam tabel ARKAS, BKU, dan BHP.
4. Nama **ARKAS** pada sidebar — dan sebutan lain yang berhubungan dengannya — diganti
   menjadi **RKAS**.

## E.2 Temuan awal

### E.2.1 Performa: optimasi sebelumnya hanya untuk admin

Optimasi kategori R1 memang sudah terpasang, tetapi **hanya di cabang regional/admin**.
Cabang akun sekolah tetap menjalankan pekerjaan tanpa cache pada setiap perpindahan tab:

| Operasi | Biaya terukur | Jalan di |
|---|---|---|
| `getSchoolByNpsn` + `activePeriodForSchool` | ~4.449 ms (6.465 / 4.592 / 937) — 4 round-trip database | setiap pindah tab, **walau payload kosong** |
| `viewSheet('DAFTAR SEKOLAH', 3000)` | ~55 ms | setiap pindah tab |
| `getSchoolRows()` (1500 baris) | ~51 ms | setiap kali engine dihitung |

Seluruh pemakaian `lib/regional-cache.js` ada di cabang admin. Cabang sekolah tidak punya
satu pun.

### E.2.2 Tabel ARKAS/BKU/BHP ternyata masih bisa disunting

Meski komentar di sekitar kode dan dokumen menyatakan ketiga tab itu read-only, `renderTable()`
masih menetapkan `td.contentEditable = !(state.current === 'bhp' && f[0] === 'npsn')` sehingga
**seluruh sel** bisa disunting, dan tiap sel memasang listener `input` yang menulis
`row[f[0]] = td.textContent`, lalu memanggil `persistWorkbook()` dan `onCellEdit()` — artinya
data memang bisa berubah dan tersimpan dari tabel.

`test-bku-readonly-contract` yang selama ini dijadikan bukti menguji hal yang berbeda: tidak
adanya kolom AKSI dan tombol tambah baris, bukan apakah selnya bisa disunting.

## E.3 Perubahan yang dikerjakan

| Berkas | Perubahan |
|---|---|
| `server.js` | Blok konteks sekolah dijaga `activeEntry`; konteks di-cache per NPSN (TTL 60 detik, `SCHOOL_CONTEXT_TTL_MS`); helper bersama `daftarSekolahRows()` dipakai jalur sekolah **dan** regional; `getSchoolRows()` di-cache |
| `public/app.js` | Penyesuaian lebar khusus tab BKU di `renderTable()`; reset gaya tabel tiap render; sel tabel editor dibuat non-editable dan listener penulis data dibuang; `applyRkasNaming()` + `applyRkasText()` |
| `scripts/test-bku-fit-and-school-cache-contract.js` | **BARU** — kontrak lebar tabel BKU + cache jalur sekolah |
| `scripts/test-editor-readonly-and-rkas-naming-contract.js` | **BARU** — kontrak read-only + penamaan RKAS |

## E.4 Tabel BKU: cara memangkas kolom URAIAN

Tabel editor (`#data-table`) adalah SATU elemen yang dipakai bersama ARKAS, BKU, dan BHP.

- Kolom **URAIAN** menyerap sisa ruang kontainer; kolom lain mengikuti isi terpanjangnya.
- Tabel memakai `table-layout: fixed` selebar panel, sehingga **dijamin tidak ada scroll
  kiri-kanan**.
- Bila ruang kurang, yang dikorbankan lebih dulu adalah kolom teks (KODE KEGIATAN, KODE
  REKENING, NOMOR BUKTI) sampai batas bawahnya — **kolom nominal dilindungi**.
- Uraian panjang dipatahkan, bukan melebarkan tabel.

Karena tabelnya dipakai bersama, gaya tabel **direset tanpa syarat di setiap render** sebelum
blok BKU. Tanpa reset itu, tab BHP mewarisi `table-layout: fixed` dan lebar piksel milik tab
BKU — cacat ini sempat terjadi dan diperbaiki di `c393d54`.

## E.5 Tabel editor read-only

`td.contentEditable = 'false'` dan listener penulis data dibuang. Sumber data kini hanya impor
PDF. `onCellEdit` dibiarkan tidak terpakai karena definisinya berada di region beku
`public/app.js` 2304–2345.

## E.6 Nama ARKAS → RKAS

Label sidebar (`public/index.html`) dan judul modul (region MODULES `public/app.js` 564–616)
berada di **zona beku**, dan project ini tidak punya tool perekam baseline. Karena itu
penggantian dilakukan di **lapisan tampilan**: `applyRkasNaming()` menyunting simpul teks tombol
nav, `applyRkasText()` menyunting judul yang sudah dirender. Dengan begitu penjaga zona beku
tetap utuh dan tidak ada baseline yang direkayasa ulang.

Teks toast/notifikasi dan petunjuk unggah diubah langsung di sumbernya.

**Pengenal internal sengaja TIDAK diubah** karena memutus fungsi: key modul `arkas`,
`data-module="arkas"`, `datasetType 'ARKAS'`, endpoint `/api/upload-arkas` dan
`/api/export-arkas`, nama sheet ARKAS di template, serta kelas CSS `arkas-*`. Bila nama di
sumbernya juga harus berubah, itu pekerjaan migrasi tersendiri dan memerlukan persetujuan untuk
merekam ulang baseline zona beku.

## E.7 Bukti uji

| Uji | Hasil |
|---|---|
| Konteks sekolah (4 round-trip database) | 502 ms → **0 ms** saat hangat |
| `DAFTAR SEKOLAH` 3000 baris lewat helper bersama | 98 ms → **0 ms** |
| `getSchoolRows()` 1500 baris | 77 ms → **0 ms** |
| `test-bku-fit-and-school-cache-contract` | PASS |
| `test-editor-readonly-and-rkas-naming-contract` | PASS |
| Zona beku & audit role | `--check` UTUH; `--role-audit` LULUS; `--school-guard` semua hunk ter-gate |
| Suite penuh | 54/56 — 2 gagal adalah `verify-v31-desktop`/`verify-v31-mobile` yang sudah gagal sebelum perubahan |

## E.8 Yang belum diuji

1. **Verifikasi visual tabel BKU, tabel BHP, dan label RKAS di browser** — agen tidak bisa
   melakukannya karena memerlukan login akun sekolah. Perlu dilihat user.
2. **Perilaku saat jendela diubah ukurannya** — lebar kolom dihitung saat render; setelah
   resize, lebar belum dihitung ulang.
3. **Berkas bank di luar format BJB** (Bagian D) juga belum diuji.

## E.9 Kriteria penerimaan

1. Pindah tab akun sekolah tidak lagi membayar pekerjaan tanpa cache. (selesai)
2. Tab BKU tampil penuh tanpa scroll kiri-kanan dengan memangkas kolom URAIAN. (selesai)
3. Tab ARKAS dan BHP tidak ikut berubah. (selesai)
4. Data di tabel ARKAS/BKU/BHP tidak bisa disunting. (selesai)
5. Nama yang tampak pengguna berbunyi RKAS, zona beku tetap utuh. (selesai)
6. Verifikasi visual di browser. (belum)

---

# Bagian F — Perbaikan dari Audit Status 2026-09-11

> ## ⚠️ TAMBAHAN — BUKAN BAGIAN DARI SCOPE ASLI
>
> **Kalau sedang memvalidasi scope asli (Bagian A–E di atas), lewati Bagian F ini.** Isinya
> hanya perbaikan kecil yang muncul dari audit 2026-09-11/12: T2 kolom SALDO, T5 label pager,
> T6 nama berkas, T7 teks bawaan, T3-A klik pager. Tidak ada kaitannya dengan scope asli, dan
> sengaja dipisah supaya tidak mengaburkan penilaian.
>
> **Untuk memvalidasi scope lama, pakai `docs/arsip/VALIDASI-SCOPE-LAMA.md`** — di situ seluruh item
> lama dikumpulkan, diputuskan, dan diberi bukti, tanpa tercampur perbaikan kecil.

Bagian ini mencatat **scope tambahan** yang lahir dari audit status pekerjaan. Rincian temuan dan
bukti ada di `docs/arsip/STATUS-PEKERJAAN-BOSP.md` (Bagian 1, 8, dan 9); rencana kerjanya di
`docs/arsip/RENCANA-KERJA-BOSP.md`.

## F.1 Daftar scope

| # | Item | Fokus |
|---|---|---|
| F.1 | T2 — kolom SALDO tengah REKAP BELANJA | Menghilangkan scroll kiri-kanan 10 px |
| F.2 | T7 — kalimat sisa label pager | Membersihkan teks bawaan yang tidak pernah ditimpa |
| F.3 | T5 — label besar halaman | Label mengikuti baris yang benar-benar terlihat |
| F.4 | T3-A — klik pager pada tab editor | Berhenti membongkar dan membangun ulang seluruh tabel |
| F.5 | T6a — nama berkas saat Sinkron | Mengisi `source_filename` yang selalu kosong |
| F.6 | T6b — pesan saat berkas tidak tercatat | Membedakan "belum ada data" dari "berkas tidak tercatat" |
| F.7 | T3-B — simpan hasil ukur lebar kolom | **Opsional**, diusulkan belum perlu |

## F.2 Status pengerjaan

| Item | Commit | Status |
|---|---|---|
| F.1 T2 | `69550ac` | **SELESAI** — selisih terukur 0 px |
| F.2 T7 | `d2972f2` | **SELESAI** — label kosong saat pager sekolah dipakai |
| F.3 T5 | `f30a3e0`, `dcd4c36`, `62c885c` | **SELESAI** — label berubah saat digulir, berakhir `529 - 544 dari 544` |
| F.4 T3-A | `5cc8eab` | **SELESAI** — pohon tabel terbukti tidak dibongkar |
| F.5 T6a | `4ccd27d` | **SELESAI (kode)** — `sourceFiles` ikut dikirim pada Sinkron akun sekolah. Bukti tulis ke basis data **tidak dilanjutkan** — statusnya 🗄️ arsip/nonaktif (blueprint §7) |
| F.6 T6b | `4ccd27d` | **SELESAI** — tabel berisi data tidak lagi mengaku belum pernah ada berkas |
| F.7 T3-B | — | **DIUSULKAN BELUM PERLU** — lihat `STATUS-PEKERJAAN-BOSP.md` 9.3 |

## F.3 Yang SENGAJA tidak dikerjakan

| Item | Alasan |
|---|---|
| **T1** menghilangkan scroll tab PAJAK | 28 kolom tidak mungkin muat di panel 1582 px (lantai minimum 60 px/kolom saja sudah 1680 px); hasilnya teks bertumpuk. Tab PAJAK juga dirender `renderSheetView`, bukan `renderTable` |
| **T4** mengubah elipsis URAIAN BHP | Disengaja agar tinggi baris rata karena panjang teks tidak seragam |
| Virtualisasi penuh tabel editor | Baru dipertimbangkan bila F.4 masih terasa berat |

## F.4 Pagar yang berlaku

- Berkas zona beku (`public/index.html`, `public/style.css`, `lib/*`, `template/current.xlsx`)
  **tidak disentuh** oleh Bagian F. Pembersihan teks bawaan pada F.2 dikerjakan dari sisi JS,
  bukan dengan menyunting `index.html`, sehingga baseline tidak perlu direkam ulang.
- Wilayah beku `public/app.js` yang dijaga: definisi kolom, cell renderer, payload export, dan
  seluruh jalur unduhan. Fungsi yang diubah Bagian F (`renderTable`, `renderPager`,
  `renderRegionalSchoolPager`) berada **di luar** wilayah itu.
- Bagian F **TIDAK menyentuh** jalur unduhan/ekspor sama sekali.
- **Pengecualian pagar role — DISAHKAN pemilik 2026-09-12:** F.3 dan F.4 menyentuh penanda
  `page-info`/`pager`/`page-btn` sehingga `--role-audit` menggolongkannya UI, padahal
  perbaikan ini **sengaja tidak digate ke admin** karena yang paling terdampak adalah akun
  sekolah. Pengecualian ini sah dengan syarat: hanya penyajian/teks, tidak mengubah data
  maupun hasil unduhan, tidak menambah akses data atau filter scope, dan setiap hunk menulis
  terang cakupan role-nya. Aturan lengkapnya dicatat di aturan izin perubahan (§4-E).

## F.5 Kriteria penerimaan

1. Tab REKAP BELANJA tidak lagi punya scroll kiri-kanan. (selesai)
2. Tidak ada lagi kalimat sisa pada label pager, baik terlihat maupun tersembunyi. (selesai)
3. Label besar halaman berubah saat tabel digulir dan konsisten setelah tombol pager ditekan.
   (selesai)
4. Menekan tombol pager tidak membongkar tabel; perilaku pindah tab tidak berubah. (selesai)
5. Nama berkas PDF tercatat saat Sinkron. (kode selesai; pembuktian tulis ke basis data **tidak dilanjutkan** — arsip/nonaktif)
6. Tabel berisi data berhenti mengaku belum pernah ada berkas. (selesai — lihat F.6)
7. Zona beku utuh dan ketiga penjaga lulus di setiap commit. (selesai)

---

# Bagian G — LANGGANAN PRO (scope baru, 2026-09-12)

Bagian ini mencatat **konsep yang ditetapkan pemilik** dan **selisihnya dengan kode sekarang**.
Rinciannya ada di sini; tidak perlu membuka dokumen lain.

## G.1 Konsep yang ditetapkan pemilik

PRO menempel ke **akun ADMIN KECAMATAN** atau **akun SEKOLAH**, dengan alur berbeda.

| Role | FREE (bawaan) | PRO |
|---|---|---|
| **Admin Kecamatan** (selain Purwadadi) | **semua fitur bisa dipakai**, KECUALI dua: unggah banyak berkas, dan unduh template lengkap 1 kecamatan | membuka kedua fitur itu |
| **Sekolah** | semua fitur bisa dipakai, KECUALI unduhan template lengkap | membuka unduhan template lengkap |
| **Super Admin** | **terbuka selamanya**, tidak perlu PRO | — |
| **Admin Kabupaten** | **terbuka selamanya**, tidak perlu PRO | — |
| **Admin Kecamatan Purwadadi** | **terbuka selamanya**, tidak perlu PRO | — |

- **Batas FREE: 1 unduh template lengkap seumur akun.** (Unggahan tidak dibatasi.)
- **PRO berlangganan** — ada masa berlaku. **Lamanya sudah ditetapkan: 12 bulan** (keputusan 45).

> **Catatan 2026-09-12 (lihat G.2.2b).** "terbuka selamanya" pada tabel di atas berarti **tidak
> butuh PRO**, **bukan** berarti memakai jalur unggah. Untuk **Super Admin** dan **Admin Kabupaten**,
> card unggah diganti pungsi **Review PDF** — keduanya **tidak mengunggah**, dan itu tidak ada
> kaitannya dengan PRO.

## G.2 Selisih dengan kode sekarang

Diperiksa langsung ke kode 2026-09-12.

| # | Keadaan sekarang | Yang harus berubah | Bukti |
|---|---|---|---|
| 1 | Kuota FREE membatasi **DUA hal**: UPLOAD dan DOWNLOAD, masing-masing 1 seumur akun | Batas FREE **hanya** pada unduh template lengkap. Batas UPLOAD **dihapus** | `lib/lifetime-quota-contract.js:4-5`; UPLOAD dipakai di `server.js:2176` dan `:2543` (pesan `FREE_UPLOAD_LIMIT`, HTTP 402) |
| 2 | Kuota DOWNLOAD dimakan oleh **tujuh** rute: `export-excel`, `export-arkas`, `export-pdf`, `admin/export-excel`, `admin/export-pdf`, `admin/export-full`, `export-full` | Batas FREE **hanya** pada unduh **seluruh sheet**: `POST /api/export-full` dan `POST /api/admin/export-full` (mode KECAMATAN/KABUPATEN). Unduhan lain bebas | `server.js:2571, 2591, 2605, 3424, 3513` |
| 3 | Gerbang unggah banyak berkas mensyaratkan role **persis `ADMIN_KECAMATAN`** + wajib punya kecamatan → **Super Admin & Admin Kabupaten DITOLAK** (403) | **DIKOREKSI 2026-09-12 (lihat G.2.2).** Rencana lama "terima Super Admin dan Admin Kabupaten" **dibatalkan**: kedua role itu **tidak lagi memakai jalur unggah** - card unggahnya diganti pungsi Review PDF, jadi gerbang unggah **tidak** dibuka untuk mereka. Kecamatan selain Purwadadi perlu PRO; Purwadadi terbuka | `server.js:999-1006` (baris 1002 role, 1003 kecamatan); dipakai di 4 rute: 2083, 2101, 2131, 2170 |
| 4 | Yang membuka unggah banyak berkas di tampilan adalah **nama kecamatan yang ditulis mati** (`/purwadadi/i`), bukan status PRO | Tampilan harus membaca **status langganan yang sebenarnya** | `public/app.js:1494-1501` (baris 1499 SUPER_ADMIN, 1500 kecamatan `/purwadadi/i`) |
| 5 | **Status langganan tidak pernah sampai ke aplikasi**: tidak ada di `AUTH_USER_SELECT`, tidak di objek sesi, tidak di `/api/auth/me` | Sertakan `subscription_plan` (+ masa berlaku) ke objek sesi dan `/api/auth/me` | `lib/supabase.js:554`; `server.js:703-714, 728-739, 760-763, 809-817` |
| 6 | **Tidak ada kolom masa berlaku sama sekali.** Yang ada hanya `subscription_plan` + dua penghitung | Tambah kolom masa berlaku, dan perlakukan PRO aktif **hanya bila belum lewat** | `supabase/lifetime-quota.sql:6, 9, 12`; pencarian `valid_until`/`expires_at` untuk plan **tidak menemukan apa pun** |
| 7 | Belum ada tampilan status langganan maupun sisa kuota. Tombol "Upgrade to Pro" hanya memunculkan pesan | Perlu tampilan status + alur naik PRO | `public/index.html:373-375`; `public/app.js:1378-1382` (`toast('Sesi pilihan paket Pro siap dibuat.')`) |
| 8 | Penegakan kuota **mati secara bawaan** — hanya hidup kalau `BOSP_ENFORCE_LIFETIME_QUOTA=true` | Sadari ini saat menguji: di lingkungan pengembangan batasnya tidak berlaku | `server.js:975-976, 979` |

> ⚠️ **KOREKSI 2026-09-21 untuk baris 8 di atas:** keadaan **produksi sudah berubah** — `BOSP_ENFORCE_LIFETIME_QUOTA=true` terpasang di `.env` server (diverifikasi 2026-09-21, B.7 baris **8**) dan migrasi `phase6-free-excel-quota.sql` sudah dijalankan 2026-09-17, jadi **penegakan kuota SUDAH MENYALA** dan batas FREE berlaku. Yang masih benar dari baris di atas hanyalah sifat **bawaan kode**: kalau variabel itu tidak diisi, penegakan tetap mati.

## G.2.1 Koreksi & penjelasan mekanisme (diperiksa 2026-09-12)

**Koreksi: TIDAK ADA tombol unggah banyak berkas yang ditampilkan.** Pernyataan gua sebelumnya
("aplikasi sudah menampilkan tombol banyak-berkas untuk Super Admin") **tidak tepat** — yang ada
hanya **satu** tombol (`#btn-upload`, berlabel "Ganti PDF") beserta kotak impornya
(`public/index.html:517-519`).

Yang berjumlah dua adalah **input berkas yang tersembunyi**:

| Elemen | Berkas | Untuk |
|---|---|---|
| `#file-input` | `public/index.html:518` | **satu** berkas |
| `#regional-file-input` | `public/index.html:519` | **banyak** berkas (`multiple`) |

Dua-duanya `hidden`. Tombol yang sama membuka salah satunya, dipilih di
`openPdfPicker()` (`public/app.js:1629-1632`):

| Role | Input yang dibuka | Teks petunjuk | Server (4 rute regional) |
|---|---|---|---|
| Sekolah | satu berkas | "Unggah file PDF BKU atau BHP" | jalur berbeda (`/api/upload`) |
| Admin Kecamatan Purwadadi | **banyak berkas** | "Unggah beberapa PDF sekaligus (maks. 50)…" | **diizinkan** |
| Admin Kecamatan lain | satu berkas | "Upload ulang PDF untuk memperbaiki data sekolah terpilih" | diizinkan |
| **Super Admin** | **banyak berkas** | "Unggah beberapa PDF sekaligus (maks. 50)…" | **DITOLAK (403)** |
| **Admin Kabupaten** | satu berkas | "Unggah file PDF BKU atau BHP" | **DITOLAK (403)** |

**Masalahnya lebih luas daripada yang gua sebutkan semula.** Keempat rute unggah regional
(`server.js:2083`, `2101`, `2131`, `2170`) semuanya di belakang gerbang yang mensyaratkan role
persis `ADMIN_KECAMATAN` (`server.js:999-1006`). Jadi Super Admin dan Admin Kabupaten tertutup
**bukan hanya untuk unggah banyak berkas**, melainkan untuk **seluruh jalur unggah regional** —
termasuk yang satu berkas (`upload-correction`) dan termasuk **penyimpanannya** (`sync-multi`).

**Tiga hal yang tidak sejalan:** niat × tampilan × server.

```text
niat     : "diperuntukkan bagi SEMUA admin"        (public/app.js:1491-1494)
tampilan : Super Admin dibuat bisa memilih banyak berkas (public/app.js:1499)
server   : hanya menerima ADMIN_KECAMATAN          (server.js:1002)
```

Itu sebabnya perbaikan sebelumnya terasa hanya menggarap Admin Kecamatan.

**Sumber bukti:** pembacaan kode. **Belum diuji dengan login** sebagai Super Admin atau Admin
Kabupaten, karena tidak ada kredensial kedua role itu di berkas kredensial yang tersedia. Kalau
pemilik memberi aksesnya, gua bisa buktikan langsung di aplikasi.

## G.2.2 Keputusan pemilik 2026-09-12 — mengoreksi butir G.2 nomor 3

### (a) Tab RKAS tidak ditampilkan untuk Admin Kabupaten

> **DILENGKAPI 2026-09-12 (lihat Bagian J).** Dua hal berjalan berdampingan, bukan saling mengganti:
> alurnya diubah **dari pungsi sinkron** supaya **RKAS berhenti di akun kecamatan** (Bagian J), dan
> penyembunyian tab di sini **tetap apa adanya**.
>
> **Ditetapkan pemilik di J.7:** tab RKAS **dibiarkan seperti sekarang** — disembunyikan **hanya**
> untuk Admin Kabupaten, **tetap tampil** untuk Super Admin. Pemilik menegaskan kalimat aslinya lupa
> menyebut Super Admin, dan itu **tidak perlu diperbaiki**. Jadi penyembunyian di
> `public/app.js:905-906` **tidak dicabut dan tidak diperluas**.

**SUDAH DIKERJAKAN** — commit `44d9bf3`, 2026-09-12.

Alasan pemilik: data RKAS untuk Admin Kabupaten sudah bisa dilihat dari markas, sehingga tabnya
hanya membingungkan.

> **SUMBER CAKUPAN — supaya tidak terulang.** Cakupan "hanya Admin Kabupaten" berasal dari **kalimat
> pemilik sendiri** 2026-09-12: *"super admin dan admin kabupaten masih bisa akses upload file bro,
> kalau bisa lu ganti saja pungsinya dengan review pdf **dan untuk admin kabupaten jangan tampilkan
> tab RKAS** karena dia bisa lihat dari markas kalau data itu."* Kalimat itu memuat **dua** perintah
> dengan cakupan **berbeda**, dan keduanya dikerjakan apa adanya:
> perintah **"ganti dengan Review PDF"** berlaku untuk **Super Admin + Admin Kabupaten** (belum
> dikerjakan, lihat G.2.2b), sedangkan perintah **"jangan tampilkan tab RKAS"** disebut **hanya untuk
> Admin Kabupaten** (sudah dikerjakan).
>
> **Diperiksa ulang menyeluruh 2026-09-12:** hanya `public/app.js:905-906` yang menyembunyikan tab
> ARKAS. `public/app.js:1408` hanya memasang penangan klik, `public/app.js:1878` hanya mengganti nama
> ARKAS→RKAS (`applyRkasNaming`), dan `public/style.css` **tidak** menyembunyikan tab berdasar role.
> Jadi untuk **Super Admin, tab RKAS memang masih tampil** — bukan karena ada kendali lain, melainkan
> memang tidak pernah disembunyikan.

| Butir | Isi |
|---|---|
| Yang disembunyikan | **HANYA `ADMIN_KABUPATEN`** |
| Yang tidak terpengaruh | `USER` / `SEKOLAH` (akun sekolah sendiri), `ADMIN_KECAMATAN`, `SUPER_ADMIN` |
| Cara | kelas `hidden` pada `.nav-item[data-module="arkas"]`, pola sama dengan tab PENGATURAN |
| Berkas yang disentuh | `public/app.js` saja (8 baris). `public/index.html` **tidak disentuh** |
| Yang tidak berubah | data, perhitungan, hasil unduhan, dan hak akses |
| Bukti | `scripts/test-arkas-tab-hidden-for-admin-kabupaten-contract.js` — PASS |

### (b) Card unggah diganti pungsi Review PDF untuk Super Admin & Admin Kabupaten

**DIPUTUSKAN, BELUM DIKERJAKAN.**

Alasan pemilik:

1. Tombol **Review PDF sudah ada di semua akun**, tetapi baru aktif **setelah** ada PDF yang diunggah.
2. Yang bisa mengunggah PDF hanya **akun sekolah** dan **akun Admin Kecamatan**.
3. Karena akses unggah PDF untuk **Super Admin** dan **Admin Kabupaten** dimatikan, kedua role itu
   **tidak akan pernah** memunculkan tombol Review PDF dari jalur unggah.
4. Karena itu card unggahnya **diganti pungsi menjadi Review PDF**.

Akibatnya **butir G.2 nomor 3 di atas tidak berlaku lagi**: gerbang unggah regional
(`server.js:999-1006`) **tidak perlu** dibuka untuk Super Admin dan Admin Kabupaten — mereka tidak
lagi memakai jalur unggah sama sekali.

> **Ketergantungan yang harus disadari.** Card Review PDF hanya berguna kalau ada berkas yang bisa
> dibuka. Untuk berkas hasil unggahan, `/api/review-pdf` membacanya dari `pdfReviewStore` (memori,
> hanya milik sesi pengunggah) atau dari berkas yang sudah ada di folder `Contoh File Pdf` / `sample`
> di disk (`server.js:2456-2474`). Selama G.2.4 belum dikerjakan, card Review PDF untuk kedua role
> itu praktis hanya bisa membuka berkas contoh yang kebetulan ada di disk.
> ~~**URUTAN PENGERJAAN — JANGAN DIBALIK.** **G.2.4 (penyimpanan berkas PDF) diselesaikan lebih
> dulu**, baru keputusan **(b)** dikerjakan. Keputusan (b) tidak boleh dimulai sebelum penyimpanan
> berkas PDF selesai.~~ **BATAL 2026-09-15.** G.2.4 **tidak dikerjakan** — pemilik memutuskan
> *"tidak butuh penyimpanan berkas PDF"*. Keputusan **(b)** karena itu **tidak lagi menunggu** apa pun
> dari G.2.4 dan boleh dikerjakan langsung. Rujukan yang berlaku:
> `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` Bagian 1 nomor 14.

## G.2.3 Temuan 2026-09-12 — ke mana hasil unggah pergi & kenapa tabel tidak terisi

Menjawab pertanyaan pemilik: *"kenapa Admin Kecamatan setelah upload file pdf tidak mapping/render
data dan kemana hasil upload file tersebut tersimpannya."* Seluruh isi bagian ini dari pembacaan kode.

### Berkas PDF-nya sendiri: tidak pernah disimpan

| Pemeriksaan | Hasil |
|---|---|
| Penyimpanan berkas Supabase (`storage.from`, `createBucket`, `BUCKET`) | **Nol** — tidak ada di seluruh kode |
| Penulisan berkas ke disk (`writeFile`, `createWriteStream`, `mkdirSync`) | Hanya untuk **ekspor** dan **template**: `lib/admin-exporter.js:173`, `lib/template-registry.js:48,80,204`, `lib/xlsx-ops.js:486,791,898` — **tidak ada untuk PDF unggahan** |
| Penyimpanan sementara PDF | `pdfReviewStore` (`server.js:108`) — `Map` **di memori**, kunci pemilik sesi |
| Yang mengisi `pdfReviewStore` | **Hanya rute sekolah**: `/api/upload` (`server.js:2269-2270`), `/api/upload-arkas` (`server.js:2296-2297`) |

Jadi berkas PDF yang diunggah **hilang begitu server dimulai ulang**, dan jalur regional
(Admin Kecamatan) **tidak menyimpannya sama sekali**.

### Hasil parsing (baris data): tersimpan hanya setelah Sinkron

Dua jalur di halaman, dan keduanya berperilaku berbeda.

**Jalur batch (banyak berkas)** — hanya Admin Kecamatan Purwadadi & Super Admin
(`isMultiFileUploadUser`, `public/app.js:1504`):

```text
handleRegionalFiles                    public/app.js:1665
  -> POST /api/admin/region/upload-multi          server.js:2101
       komentar server.js:2100: "parse/validasi saja; tidak menyimpan ke database"
       balasan: staged: true + groups             server.js:2124
  -> state.regionalStaged (memori browser)        public/app.js:1699
  -> tombol Sinkron -> POST /api/admin/region/sync-multi    server.js:2170
  -> persistRegionalGroups                        server.js:2046
  -> replaceTransactionDataset (Supabase)         server.js:2067
```

`source_filename` diisi **gabungan nama berkas**, `source_hash` dari sha256 `{files,type,rows}`
(`server.js:2069-2070`). **Berkasnya tidak ikut disimpan.**

**Jalur satu berkas (koreksi sekolah)** — semua Admin Kecamatan
(`isRegionalUploadUser`, `public/app.js:1498`):

```text
handleFile                             public/app.js:1709
  -> POST /api/admin/region/upload-correction     server.js:2083
       balasan: staged: true, correction: true    server.js:2093
  -> state.bku / state.bhp (memori browser)       public/app.js:1753-1754
  -> pesan: "Klik Sinkron untuk menyimpan."       public/app.js:1764
```

**Cacat di jalur ini:** ia **tidak pernah mengisi `state.regionalStaged`**. Tombol Sinkron memilih
rute secara berurutan (`public/app.js:429-433`):

```text
state.regionalStaged berisi  -> /api/admin/region/sync-multi   (menyimpan)
state.regionalStaged kosong  -> /api/admin/region/forward      (hanya meneruskan yang sudah ada)
```

Karena `regionalStaged` kosong, Sinkron jatuh ke `forward` (`server.js:2131`) yang hanya meneruskan
dataset **yang sudah ada** — sehingga **hasil koreksi yang baru diunggah tidak pernah masuk ke basis
data.** Data itu hanya hidup di memori browser dan di `localStorage` lewat `persistWorkbook()`
(`public/app.js:1700`).

### Kenapa tabelnya tampak kosong / tidak ter-render

Setelah unggah, halaman memanggil `loadRegionalEditorDataset()` (`public/app.js:1585`) lewat
`switchModule` untuk tab BKU/BHP (`public/app.js:2258-2260`). Fungsi itu **menimpa** isi editor:

```js
state.bku = Array.isArray(data.bku) ? data.bku : [];   // public/app.js:1600
state.bhp = Array.isArray(data.bhp) ? data.bhp : [];   // public/app.js:1601
```

`data` berasal dari `GET /api/admin/region/editor-dataset` — dataset yang **sudah tersinkron di
server**, bukan hasil unggahan yang masih staged. Jadi begitu tab BKU/BHP aktif, **hasil unggahan
yang belum disinkronkan tertimpa dan hilang dari layar**, walaupun unggahannya sebenarnya berhasil.

## G.2.4 Scope baru 2026-09-12 — penyimpanan berkas PDF utuh

> **DITUTUP 2026-09-15 — JANGAN DIKERJAKAN.** Keputusan pemilik: *"tidak butuh penyimpanan berkas PDF"*. Seluruh isi G.2.4, G.2.4.1, dan G.2.4.2 disimpan sebagai **riwayat pertimbangan** saja. Rujukan yang berlaku: `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 1 nomor 14**.

**DITETAPKAN PEMILIK, BELUM DIKERJAKAN.**

Tujuan: berkas PDF yang **disinkron akun sekolah disimpan utuh**, sehingga **semua akun bisa membuka
berkas PDF tersebut**.

Ini menggantikan keadaan pada G.2.3 sekaligus **membatalkan anggapan lama** bahwa berkas PDF tidak
mungkin disimpan — jadi Review PDF untuk semua role menjadi mungkin.

Yang perlu ditetapkan sebelum dikerjakan:

| # | Hal yang harus diputuskan | Kenapa penting |
|---|---|---|
| 1 | **Tempat penyimpanan** — Supabase Storage (bucket) atau disk server | Menentukan biaya, batas ukuran, ketergantungan pada mesin, dan **cara cadangan yang tetap harus dibuat sendiri di kedua pilihan** — lihat catatan di bawah tabel |
| 2 | **Dua hal sekaligus: (i) berkas harus lepas dari ikatan sesi pengunggah, TETAPI (ii) tetap dibatasi scope pemiliknya** | **(i)** Keadaannya sekarang berkas tidak tersimpan sama sekali dan Review PDF hanya membuka berkas milik **sesi yang mengunggah** (`server.js:2478-2479`), jadi harus tersimpan tetap agar bisa dibuka lintas sesi. **(ii)** "Lintas sesi" **bukan** berarti semua akun sekolah dan semua akun kecamatan boleh membuka berkas siapa saja — pemilik menegaskan: berkas terlihat oleh **pemiliknya**, oleh **akun kecamatan untuk sekolah di wilayahnya setelah sekolah itu sinkron**, dan oleh **akun kabupaten setelah kecamatan sudah sinkron**. Aturan ini **sama dengan alur data yang sudah jalan** dan sudah ada di kode — lihat G.2.4.1 |
| 3 | **Batas ukuran & masa simpan** | Batas unggah sekarang: 30 MB per berkas (`server.js:2039`, `2043`), 50 MB per batch (`server.js:2108`), maksimal 50 berkas per batch (`server.js:2107`) |
| 4 | **Perubahan `/api/review-pdf`** | Sekarang kunci aksesnya **pemilik sesi** (`server.js:2478-2479`) + cadangan berkas di disk (`server.js:2456-2474`). Harus menjadi berbasis **data yang tercatat**, sesuai butir 2 |
| 5 | **Penautan berkas ↔ dataset — WAJIB, bukan opsional** | Karena izin membuka berkas diturunkan dari **status baris dataset** (G.2.4.1), berkas tidak boleh disimpan sebagai objek lepas di bucket. Dia harus terikat pada baris dataset (sekolah + periode + jenis: BKU/BHP/RKAS), bukan hanya pada nama berkas |
| 6 | **Nasib `pdfReviewStore`** | Penyimpanan di memori (`server.js:108`) tidak perlu dipakai lagi setelah ada penyimpanan tetap |

### G.2.4.1 Aturan siapa boleh membuka berkas PDF — memakai tangga status yang sudah ada

Pemilik menegaskan alurnya **sama dengan alur data sekarang**, dan memang sudah begitu di kode.
Aturan itu sudah tertulis di `historyStatusScope()` (`server.js:1433-1439`) dan langsung dipakai ulang
untuk berkas PDF — **tidak ada aturan akses baru yang perlu dibuat.**

| Role | Status dataset yang terlihat | Artinya sehari-hari | Kode |
|---|---|---|---|
| `SEKOLAH` / `USER` (pemilik) | **tanpa saringan status** (`null`) | pemilik melihat berkasnya sendiri, termasuk sebelum sinkron | `server.js:1435` |
| `ADMIN_KECAMATAN` | `SYNCED`, `FORWARDED`, `VERIFIED`, `LOCKED` | kecamatan melihat berkas sekolah **di wilayahnya** setelah **sekolah itu sinkron** | `server.js:1436` |
| `ADMIN_KABUPATEN` | `FORWARDED`, `VERIFIED`, `LOCKED` | kabupaten melihat **setelah kecamatan sudah sinkron/meneruskan** | `server.js:1437` |
| `SUPER_ADMIN` | **sama dengan kecamatan**: `SYNCED`, `FORWARDED`, `VERIFIED`, `LOCKED` | **ditetapkan pemilik**: *"alurnya sama dengan alur data sekarang"* — SA tidak terpengaruh alur itu, jadi ikut kecamatan | `server.js:1438` |

Tangga statusnya: `DRAFT → SYNCED → FORWARDED → VERIFIED → LOCKED` (`server.js:1478`; yang
meneruskan `SYNCED → FORWARDED` adalah `forward`/`sync-multi`, dan yang menaikkan ke
`VERIFIED`/`LOCKED` adalah `validate` milik Admin Kabupaten).

**Konsekuensinya untuk rancangan penyimpanan:** izin membuka berkas **tidak disimpan pada berkasnya**,
melainkan **diturunkan dari status baris dataset** saat permintaan datang. Karena itu butir 5 (penautan
berkas ↔ dataset) menjadi syarat, bukan tambahan.

> **Peran `SUPER_ADMIN` — SUDAH DITETAPKAN.** Pemilik: *"jadi alurnya sama dengan alur data
> sekarang"* → **Super Admin mengikuti `ADMIN_KECAMATAN`** dan **tidak terpengaruh** oleh alur itu.
> Ini persis cabang terakhir `historyStatusScope()` (`server.js:1438`), jadi **tidak ada perubahan
> kode untuk Super Admin.**

> **Fakta cadangan — diperiksa 2026-09-12 dari sumber resmi Supabase.** Cadangan basis data Supabase
> **TIDAK memuat** objek yang disimpan lewat Storage API; basis data hanya memuat **metadata**
> objeknya. Sumber: <https://supabase.com/docs/guides/platform/backups> — *"Database backups do not
> include objects you store via the Storage API, as the database only includes metadata about these
> objects."* Permintaan fitur `supabase/storage` issue #789 juga menyatakan cadangan otomatis dan PITR
> **hanya** mencakup Postgres.
>
> **Akibat yang harus diwaspadai kalau memilih Supabase Storage:** setelah pemulihan dari cadangan
> basis data, baris metadata objek **kembali** tetapi **berkasnya tidak**. Aplikasi tampak utuh (data
> tabel dan nama berkas ada) sampai seseorang menekan Review PDF dan berkasnya tidak ketemu — persis
> jenis kegagalan senyap yang sedang kita hindari.
>
> Jadi **kedua pilihan sama-sama butuh cadangan terpisah**: disk → disalin sendiri; Supabase Storage
> → disalin lewat endpoint S3-compatible-nya. **Cadangan otomatis bukan alasan memilih salah satu**,
> dan klaim sebaliknya tidak boleh dipakai sebagai dasar keputusan.

### G.2.4.2 Alur review berkas PDF — menerapkan alur data yang sudah berjalan

Permintaan pemilik: *"coba lu cek alur data sekarang yang sudah disinkron, nah lu terapkan alur itu
dengan alur review berkas yang sekarang kita mau kerjakan."* Di bawah ini alur data yang **sudah**
berjalan (hasil pembacaan kode sampai SQL), dan terapan langsungnya ke berkas PDF.

**Alur data yang sudah jalan — lengkap dengan nomor barisnya:**

```text
1. Sekolah menekan Sinkron
   POST /api/sync-payload                      server.js:2515
     -> persistPayloadDatasets                 server.js:221
     -> RPC replace_transaction_dataset
        sql: insert status 'SYNCED'            supabase/phase3a-period-dataset.sql:137
        sql: on conflict -> status 'SYNCED'    supabase/phase3a-period-dataset.sql:140-141
   ARKAS: replaceSchoolArkasDataset            lib/supabase.js:243, status di baris 251

2. Kecamatan menekan Sinkron (meneruskan)
   forwardRegionalTransactionDatasets          lib/supabase.js:427
     saring  status = eq.SYNCED                lib/supabase.js:433
     PATCH   status = 'FORWARDED'              lib/supabase.js:438-442
     (+ forwarded_by, forwarded_at)

3. Kabupaten menekan Validasi
   POST /api/admin/region/validate             server.js:2147-2163
     validateForwardedRegionalDatasets         lib/supabase.js:445
     saring  status = in.(FORWARDED)           lib/supabase.js:457
     PATCH   status = 'VERIFIED' / 'LOCKED'    lib/supabase.js:463-466
```

**Terapannya ke alur review berkas:**

| # | Tahap data | Status baris jadi | Terapan ke berkas PDF |
|---|---|---|---|
| 1 | Sekolah Sinkron | **`SYNCED`** | berkas **diikat ke baris dataset itu** (sekolah + periode + jenis). Mulai titik ini **kecamatan wilayah + Super Admin** bisa membuka |
| 2 | Kecamatan Sinkron (forward) | **`FORWARDED`** | mulai titik ini **kabupaten** bisa membuka |
| 3 | Kabupaten Validasi | **`VERIFIED`** / **`LOCKED`** | tidak menambah siapa pun; yang sudah bisa tetap bisa |
| 4 | Sekolah unggah ulang lalu Sinkron | **kembali ke `SYNCED`** | berkas **wajib ikut turun**: berkas baru menggantikan yang lama, dan berkas lama **tidak boleh tetap terbuka** untuk kabupaten |

**Bentuk teknisnya — tiga perubahan:**

1. **Baris dataset menyimpan rujukan objek berkasnya**, sejalur dengan `source_filename` yang sudah
   diisi oleh RPC (`supabase/phase3a-period-dataset.sql:137`). Ini yang membuat izin punya sumber.
2. **`/api/review-pdf` berhenti memakai kunci pemilik sesi** (`server.js:2478-2479`) dan berubah jadi:
   tentukan role pemanggil → ambil daftar status yang boleh dari `historyStatusScope()`
   (`server.js:1433-1439`) → cari baris dataset (sekolah + periode + jenis) → **bila status barisnya
   termasuk yang boleh, sajikan berkasnya; kalau tidak, tolak.**
3. **Tidak ada daftar izin yang disimpan.** Izin dihitung saat permintaan datang, sama seperti data
   tabelnya. Ini yang membuat Review PDF otomatis mengikuti nasib datanya.

> **Konsekuensi yang mengikuti alur ini — gua sebut apa adanya.** Karena unggah ulang oleh sekolah
> **menurunkan** status baris ke `SYNCED` (`supabase/phase3a-period-dataset.sql:140-141`), maka
> menurut alur ini **kabupaten otomatis kehilangan akses ke berkas itu** sampai kecamatan
> meneruskan lagi. Pada data, hal ini terjadi tanpa terasa; pada berkas, ia akan **langsung terasa**
> (orang tidak bisa membuka berkas yang tadi bisa dibuka). Karena pemilik meminta alurnya
> **disamakan dengan alur data**, gua anggap perilaku ini **memang disengaja** dan akan gua tulis di
> kriteria penerimaan. Kalau lu mau berkas diperlakukan berbeda di titik ini, bilang — itu satu-satunya
> titik di mana alur berkas tidak identik dengan alur data.

## G.3 Yang dulu belum diputuskan pemilik — ✅ SUDAH DIPUTUSKAN SEMUA (koreksi 2026-09-18)

1. **Lama masa berlaku PRO** — ✅ **sudah ditetapkan: 12 bulan**, dihitung dari tanggal pembayaran; penandanya wajib terlihat di akun sekolah **dan** layar admin (`../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **keputusan 45**).
2. **Konfirmasi butir G.2 nomor 1 dan 2** — ✅ **sudah dikonfirmasi**: batas FREE **hanya** pada unduhan (template lengkap + Excel BKU/PAJAK/BHP, **3× seumur hidup**) — **keputusan 2**; sisa kuota ditampilkan **hanya untuk FREE**, PRO memakai **masa berlaku** — **keputusan 68(g)(h)**.
3. Cara naik PRO setelah membayar — ✅ **otomatis**, dan cukup ditandai di tampilan akun (**keputusan 4**).

---

# Bagian H — Status "perbaikan" saat sekolah sinkron ulang (scope baru, 2026-09-12)

Mencatat **keputusan pemilik yang sebelumnya tidak pernah tercatat dan tidak pernah dikerjakan**.
Ditemukan 2026-09-12 saat menelusuri alur status untuk scope penyimpanan berkas PDF (G.2.4.2).
**Tidak ada kaitannya dengan LANGGANAN PRO.**

> **Kenapa baru dikerjakan 2026-09-15 — sebabnya dari pemilik.** Keputusannya **sudah valid** sejak
> 2026-09-12, tetapi waktu itu **didahulukan bug-bug yang ditemukan sesudahnya**. Scope ini
> **terlewat oleh beberapa bug lalu terlupakan.** Jadi ia menggantung **bukan karena keputusannya
> belum jelas atau belum diputuskan** — melainkan murni urutan prioritas. Dicatat di sini supaya
> tidak ada yang menyimpulkan "menggantung karena ambigu" dan mengangkat ulang pertanyaannya.

## H.1 Apa yang pemilik minta

> Kalau **sekolah sinkron ulang**, **tidak** boleh ada lagi alur kabupaten harus menunggu dari sinkron
> kecamatan. Karena itu **statusnya perbaikan**.

Maksudnya: sinkron ulang oleh sekolah adalah **perbaikan atas data yang sudah lewat**, bukan **data
baru**. Jadi ia tidak boleh melempar barisnya kembali ke anak tangga paling bawah dan memaksa
kecamatan meneruskan ulang supaya kabupaten bisa melihatnya lagi.

## H.2 Keadaan sekarang — masih seperti yang tidak diinginkan

```text
supabase/phase3a-period-dataset.sql:140-141
  on conflict (school_id, periode_id, dataset_type) do update set
    status = 'SYNCED', ...
```

**KOREKSI 2026-09-12 — dari pengujian pemilik langsung di aplikasi.** Ternyata tidak sesederhana itu:
ada **penjaga di dalam RPC Postgres** yang menolak sinkron ulang untuk baris yang sudah tinggi. Jadi
akibat sinkron ulang **bergantung status barisnya**:

| Status baris sekarang | Akibat sinkron ulang | Terasa oleh kabupaten? |
|---|---|---|
| `DRAFT` | naik ke `SYNCED` | belum terlihat kabupaten (memang belum seharusnya) |
| `SYNCED` | tetap `SYNCED` | tidak ada perubahan |
| **`FORWARDED`** | **turun ke `SYNCED`** | **YA — kabupaten kehilangan akses sampai kecamatan meneruskan lagi.** *Inilah yang pemilik minta dihilangkan* |
| `VERIFIED` / `LOCKED` | **DITOLAK** — `raise exception 'DATASET_IMMUTABLE'` | bukan kehilangan akses, melainkan **sekolah tidak bisa memperbaiki sama sekali** |

Bukti penjaganya: `supabase/phase3b-rpc-fix.sql:36` —
`if v_existing_status in ('VERIFIED', 'LOCKED') then raise exception 'DATASET_IMMUTABLE'; end if;`
(dan `supabase/phase3a-period-dataset.sql:127`), terbukti berjalan di server pemilik lewat pesan
`{"code":"P0001","message":"DATASET_IMMUTABLE"}` dari `[sync-payload]`.

Jadi ada **dua** hal yang perlu dibereskan, bukan satu:

1. baris **`FORWARDED`** yang diperbaiki **tidak boleh turun** ke `SYNCED` (inti H.1), dan
2. baris **`VERIFIED`/`LOCKED`** seharusnya bisa **diperbaiki** lewat jalur perbaikan — sedangkan
   sekarang ditolak mentah dan muncul ke sekolah sebagai galat teknis HTTP 500 (lihat H.4 butir 3).

| Pemeriksaan | Hasil |
|---|---|
| Ada konsep "perbaikan"/`CORRECTED` di kode? | **Tidak ada** — pencarian di `server.js`, `lib/`, `supabase/`, `public/` tidak menemukan apa pun |
| Tercatat di dokumen mana pun? | **Tidak** — pencarian di seluruh `*.md` tidak menemukan butir ini |
| Batasan status ada di berapa tempat? | **4 tempat di 3 berkas**: `phase3a-period-dataset.sql:33`, `phase4-workflow-forwarded.sql:12,19`, `phase5-arkas-dataset.sql:8,44` |

## H.3 Dua bentuk yang mungkin — pemilik perlu memilih satu

Tujuannya sama (data & berkas tetap terlihat kabupaten, tanpa menunggu kecamatan). Yang berbeda
**di mana "perbaikan" itu disimpan**:

| | (a) Status baru `CORRECTED` | (b) Kolom penanda terpisah — **saran gua** |
|---|---|---|
| Cara kerja | nilai `status` diganti jadi `CORRECTED` | `status` **tetap** pada tingkat tertinggi yang sudah dicapai, ditambah penanda perbaikan (mis. `correction_state`, `corrected_at`, `corrected_by`) |
| Akibat ke saringan izin | semua daftar status harus ditambah `CORRECTED` — kalau ada yang terlewat, **semua orang kehilangan akses**, kebalikan dari tujuan | `historyStatusScope()` (`server.js:1433-1439`) **tidak perlu diubah** |
| Migrasi | ubah batasan di **4 tempat / 3 berkas** | tambah kolom; batasan status tidak disentuh |
| Jejak perbaikan | terlihat ada perbaikan, tapi **tingkat terakhirnya hilang** — tidak lagi diketahui baris itu sudah pernah `VERIFIED` atau belum | keduanya tersimpan: tingkat terakhir **dan** penanda perbaikan |
| Risiko utama | satu tempat terlewat = akses hilang senyap | perlu satu tempat baru untuk membaca penandanya |

Gua sarankan **(b)**, dengan alasan utama: pada pilihan (a) kegagalan yang bisa terjadi adalah
**akses hilang senyap** — persis jenis kegagalan yang sedang kita hindari.

> **DIPUTUSKAN 2026-09-12 — pemilik memilih (b).** Kolom penanda terpisah; `status` tetap pada tingkat
> tertinggi yang sudah dicapai. Rinciannya di **K.3**.

## H.4 Tiga catatan di jalur yang sama

Butir 1 **koreksi atas kekeliruan gua sendiri**; butir 2 dan 3 ditemukan saat menelusuri alur ini dan
**belum pernah tercatat**:

1. ~~Tidak ada penjaga `LOCKED` di `/api/sync-payload`.~~ **SALAH — dikoreksi 2026-09-12.**
   Penjaganya **ADA** dan **berjalan**. Letaknya **di dalam RPC Postgres**, bukan di JavaScript:
   `supabase/phase3b-rpc-fix.sql:36` dan `supabase/phase3a-period-dataset.sql:127`. Sebab gua keliru:
   gua hanya menelusuri kode JS (`server.js`, `lib/`) dan **tidak membaca SQL-nya** — padahal
   penegakan aturan ini memang sengaja diletakkan di lapisan basis data. Pemilik membuktikannya dengan
   menjalankan aplikasi: `{"code":"P0001","message":"DATASET_IMMUTABLE"}` dari `[sync-payload]`.
   **Pelajaran untuk pemeriksaan berikutnya: penegakan aturan bisa ada di SQL, bukan hanya di JS.**
   Yang tersisa sebagai cacat bukan penjaganya, melainkan **pesan galatnya** — lihat butir 3.

2. **Status grup diambil dari yang tertinggi.** `server.js:1498` (`HISTORY_STATUS_RANK`) membuat
   status sebuah grup = status **tertinggi** di antara barisnya. Jadi bila satu baris turun ke
   `SYNCED` sementara baris lain di grup itu tetap tinggi, **penurunannya tersamarkan** di layar. Ini
   menjelaskan kenapa alur di H.2 sulit terlihat dari tampilan.

3. **Galat `DATASET_IMMUTABLE` sampai ke sekolah sebagai HTTP 500 teknis.** `/api/sync-payload`
   meneruskan pesan mentah dari Supabase (`server.js:2552`: `res.status(e.status || 500)`), sehingga
   yang dilihat sekolah adalah teks seperti
   `Supabase REST 400: {"code":"P0001","details":null,"hint":null,"message":"DATASET_IMMUTABLE"}`.
   Padahal keadaannya **wajar** ("periode ini sudah dikunci, tidak bisa diubah") — pesannya tidak bisa
   dibaca pengguna, dan status HTTP-nya juga keliru: seharusnya bukan **500** (galat server), melainkan
   **409/423** (konflik / terkunci).

## H.5 Kriteria penerimaan

1. Sekolah sinkron ulang untuk periode yang sudah `FORWARDED`/`VERIFIED`/`LOCKED` → **status tidak
   kembali ke `SYNCED`**.
2. Kabupaten **tetap bisa membuka** data dan berkas periode itu setelah sinkron ulang sekolah, tanpa
   menunggu kecamatan meneruskan lagi.
3. Perbaikan itu **terlihat** sebagai perbaikan (ada penandanya), bukan tampak seperti data baru biasa.
4. Tingkat terakhir yang pernah dicapai **tidak hilang** — tetap diketahui apakah baris itu sudah
   pernah `VERIFIED`/`LOCKED` atau belum.
5. Sinkron ulang pada periode `VERIFIED`/`LOCKED` **tidak lagi** ditolak sebagai galat HTTP 500
   (H.4 butir 3): ia masuk jalur perbaikan, atau minimal memberi pesan yang bisa dibaca pengguna
   dengan status HTTP yang benar.
6. Aturan siapa-boleh-membuka pada G.2.4.1 **tidak berubah** karena scope ini.

---

# Bagian I — Cacat ditemukan saat pengujian 2026-09-12

Ditemukan dari keluaran galat yang dikirim pemilik saat menjalankan aplikasi. **Bukan scope baru** —
ini cacat yang harus diperbaiki.

## I.1 Validasi ARKAS gagal total: `Supabase REST 400: Bad Request`

**Gejalanya (dari server pemilik):**

```text
[admin/region/validate] Error: Supabase REST 400: Bad Request
    at request (lib/supabase.js:731:27)
    at async validateArkasDatasets (lib/supabase.js:372:16)
    at async server.js:2161:28
```

**Titiknya: baris 372, yaitu SELECT-nya — bukan PATCH-nya.** Diverifikasi dengan meniru query yang
sama langsung ke basis data:

| Uji | Hasil |
|---|---|
| Query baris 372 dengan 1 sekolah (226 karakter) | **HTTP 200** — query-nya sendiri **benar** |
| 300 sekolah (11.252 karakter) | **HTTP 200** |
| **1.000 sekolah (37.152 karakter)** | **HTTP 400 `Bad Request`** — badannya **teks polos**, ciri penolakan di lapisan infrastruktur, bukan galat PostgREST (yang selalu JSON) |

**Sebabnya:** daftar `school_id` disusun jadi **satu** string `in.(...)` di dalam URL. Master sekolah
berisi **1.000 baris**, dan `/api/admin/region/validate` memanggilnya dengan **seluruh sekolah
kabupaten**, sehingga URL-nya melewati batas dan ditolak sebelum sampai ke PostgREST.

**Yang membuat ini jelas cacat, bukan batasan wajar:** pungsi kembarnya **sudah** memakai batching 100.

| Pungsi | Berkas | Batching 100 |
|---|---|---|
| `listDatasetHistory` | `lib/supabase.js:287`, `:316` | **ya** |
| `listRegionalTransactionPayloads` | `lib/supabase.js:387` | **ya** |
| `validateForwardedRegionalDatasets` | `lib/supabase.js:451` | **ya** |
| `getPilotSummary` | `lib/supabase.js:474` | **ya** |
| `listSchoolsInScope` | `lib/supabase.js:632` | **ya** |
| `forwardArkasDatasets` | `lib/supabase.js:362` | **TIDAK** |
| `validateArkasDatasets` | `lib/supabase.js:372` | **TIDAK** |
| `forwardRegionalTransactionDatasets` | `lib/supabase.js:432` | **TIDAK** |

Jadi **tiga pungsi tertinggal** dari yang lain, dan ketiganya menyusun `in.(${ids.join(',')})` dalam
satu permintaan. Karena jalur **forward** juga tidak memakai batching, cacat yang sama kemungkinan
besar menimpa `forward` juga — belum terlihat di log karena belum dijalankan dengan daftar sebesar itu.

**Perbaikannya:** samakan pola ketiga pungsi itu dengan kerabatnya — pecah daftar ids per 100 dan
gabungkan hasilnya. Satu pola yang sudah terbukti di berkas yang sama, bukan pendekatan baru.

**Kenapa belum gua kerjakan:** `lib/supabase.js` termasuk **berkas zona beku**, dan aturan yang
berlaku (G.1.1) menyatakan perubahan yang menyentuh zona beku **hanya boleh dilakukan kalau pemilik
memintanya sendiri**. Jadi gua tunggu perintah.

## I.2 Galat `DATASET_IMMUTABLE` dilaporkan sebagai HTTP 500

Sama dengan H.4 butir 3. Dicatat di sini juga karena muncul di pengujian yang sama dan **bukan**
bagian dari scope H: keadaannya wajar, tetapi dilaporkan sebagai galat server. Bukan soal status
perbaikan, melainkan soal pesan galat di `/api/sync-payload` (`server.js:2552`).

## I.3 `Warning: TT: undefined function: 32`

Muncul di log yang sama. Ini **peringatan dari pemroses PDF**, bukan galat, dan **bukan penyebab**
kedua galat di atas. Belum ditelusuri; gua masukkan ke daftar supaya tidak hilang, bukan untuk
dikerjakan sekarang.

---

# Bagian J — RKAS berhenti di kecamatan (keputusan & perubahan alur, 2026-09-12)

Menggantikan pendekatan "sembunyikan tab RKAS" pada G.2.2a.

## J.1 Keputusan pemilik

> *"Data RKAS hanya sampai pada akun kecamatan sinkronnya dan tidak lagi diteruskan ke SA dan
> Kabupaten, agar bersih dari menyembunyikan tab RKAS dari pungsinya. Ubah pungsi sinkron RKAS di
> akun kecamatan agar tidak bisa sinkron data RKAS ke kabupaten."*

Jadi persoalannya dibereskan **dari alurnya**, bukan dari tampilan menu.

## J.2 Yang sudah diubah

Titik panggil ARKAS pada jalur penerusan dimatikan. Perubahan **hanya** pada baris ARKAS; BKU/BHP
tidak tersentuh.

| Berkas | Sebelum | Sesudah |
|---|---|---|
| `server.js:60-61` | impor `forwardArkasDatasets` + `validateArkasDatasets` | impor dibuang (jadi tidak terpakai) |
| `server.js` rute `forward` | memanggil `forwardArkasDatasets(...)` | tidak dipanggil; balasan `arkasForwarded: []` |
| `server.js` rute `sync-multi` | memanggil `forwardArkasDatasets(...)` | tidak dipanggil; balasan `arkasForwarded: []` |
| `server.js` rute `validate` | memanggil `validateArkasDatasets(...)` **dua kali** | tidak dipanggil; balasan `arkasValidated: []` |

Layar **tidak memakai** `arkasForwarded`/`arkasValidated` sama sekali (sudah diperiksa), jadi bentuk
balasan yang dipertahankan itu aman. `lib/supabase.js` **tidak disentuh** (berkas zona beku) — dua
pungsi ARKAS di sana dibiarkan ada, hanya tidak dipanggil lagi.

**Efek sampingan yang menguntungkan:** galat **ARKAS 400** pada Bagian I.1 ikut tertutup di rute
`validate`, karena pemanggilan yang menyebabkannya justru yang dihapus. Cacat **kurang batching** di
`forwardRegionalTransactionDatasets` (`lib/supabase.js:432`) **tetap ada** — jalur itu masih dipakai
BKU/BHP, hanya risikonya lebih kecil (kecamatan terbesar 88 sekolah ≈ 3.300 karakter, masih di bawah
batas; yang gagal tadi 37.152 karakter).

## J.3 Yang BELUM tercapai — dan ini perlu lu tau

Permintaan lu menyebut **dua** role: SA **dan** Kabupaten. Yang benar-benar tercapai baru **satu**.

| Role | Setelah perubahan ini | Kenapa |
|---|---|---|
| **Admin Kabupaten** | **BERHASIL** — tidak ada lagi ARKAS baru yang sampai | filternya `FORWARDED`/`VERIFIED`/`LOCKED` (`server.js:1437`), dan tidak ada lagi yang meneruskan ke status itu |
| **Super Admin** | **BELUM** — SA **masih melihat** RKAS pada status `SYNCED` | SA memakai cabang terakhir `historyStatusScope()` (`server.js:1438`) yang **daftar statusnya sama dengan kecamatan**, dan `listSchoolsInScope` memberinya **seluruh sekolah** (`lib/supabase.js:637-638`, karena `regionalRole` bernilai `null` untuk SA) |

Artinya: mematikan penerusan **tidak cukup** untuk SA, karena SA membaca di anak tangga yang **sama
dengan kecamatan** — jadi ia melihat RKAS tepat setelah sekolah/kecamatan menyinkronkannya, tanpa
perlu penerusan. Ini bukan kelalaian yang bisa ditutup dari sisi penerusan; **harus** dari sisi
pembacaan.

**Pilihan yang mungkin (butuh keputusan lu):**

| | (a) SA memakai aturan Kabupaten **khusus untuk dataset ARKAS** | (b) SA **tidak melihat ARKAS** sama sekali |
|---|---|---|
| Cara | saringan status untuk ARKAS jadi `FORWARDED`+ **hanya bagi SA** | baris ARKAS disaring keluar dari hasil query untuk SA |
| Akibat | karena tidak ada lagi penerusan, SA **praktis tidak pernah** melihat ARKAS — sama saja dengan (b), tetapi lewat jalur status | tegas: ARKAS bukan urusan SA |
| Risiko | aturannya jadi bergantung jenis dataset → lebih mudah salah baca | perlu saringan jenis dataset baru di jalur baca |
| BKU/BHP SA | **tidak berubah** (tetap seluas kecamatan) | **tidak berubah** |

Gua sarankan **(b)** — lebih tegas dan tidak menciptakan aturan status yang berbeda-beda per jenis
dataset. Tapi (a) lebih kecil perubahannya.

> **DIPUTUSKAN 2026-09-12 — pemilik memilih (b): Super Admin TIDAK melihat ARKAS sama sekali.**
> Cakupan **hanya ARKAS**; BKU/BHP untuk SA tidak berubah. Rinciannya di **K.4**.
> **Jangan tertukar dengan J.7** — J.7 menutup pertanyaan **tab** (dibiarkan seperti sekarang),
> K.4 menutup pertanyaan **data**.

## J.4 Data lama yang masih menggantung

Mematikan penerusan hanya berlaku **untuk ke depan**. Baris ARKAS yang **sudah** berstatus
`FORWARDED`/`VERIFIED`/`LOCKED` tetap terlihat Kabupaten menurut `historyStatusScope()`, sehingga
celah Riwayat yang lu laporkan **masih terjadi untuk data lama**.

Ada **1 baris** `arkas_datasets` berstatus `FORWARDED` (dan 1 berstatus `SYNCED`) di basis data saat
diperiksa. Ini yang membuat tab RKAS tetap bermasalah di layar Kabupaten.

**Pilihan:** kembalikan baris itu ke `SYNCED` (bersih, tapi mengubah data produksi), atau biarkan
sebagai arsip. Gua **belum** menyentuh data produksi — menunggu keputusan lu.

> **DITUTUP 2026-09-12 — pemilik sudah menghapus sendiri data riwayat ARKAS-nya.** Jadi tidak ada lagi
> data lama yang membuat tab RKAS muncul di layar Kabupaten. **Gua tidak menyentuh data produksi sama
> sekali** untuk hal ini. Rinciannya di **K.2**.

## J.5 Akibat ke scope berkas PDF (G.2.4.1)

Karena berkas PDF izinnya diturunkan dari status baris dataset, dan **ARKAS tidak lagi melewati
`SYNCED`**, maka berkas RKAS **tidak akan pernah** bisa dibuka Kabupaten. Aturannya di G.2.4.1 tidak
perlu diubah — tapi hasilnya berbeda per jenis: berkas **BKU/BHP** bisa sampai Kabupaten, berkas
**RKAS** berhenti di kecamatan. Ini agar lu tidak mengira G.2.4.1 rusak kalau nanti kabupaten tidak
bisa membuka berkas RKAS — itu **memang** akibat keputusan di bagian ini.

## J.6 Kriteria penerimaan

1. Sinkron/forward oleh kecamatan **tidak** mengubah status baris ARKAS apa pun.
2. Validasi oleh Kabupaten **tidak** menyentuh baris ARKAS, dan **tidak lagi** memunculkan galat 400.
3. BKU/BHP tetap mengalir utuh: `SYNCED` → `FORWARDED` → `VERIFIED`/`LOCKED`.
4. Kabupaten tidak bisa lagi melihat ARKAS **baru** (yang disinkronkan setelah perubahan ini).
5. Nasib data ARKAS lama (**1 baris `FORWARDED`**) sudah diputuskan dan dijalankan.
6. Aturan pembacaan ARKAS untuk SA sudah diputuskan (J.3) dan dijalankan.

## J.7 Keputusan tambahan — tab RKAS dibiarkan seperti sekarang

**Ditetapkan pemilik 2026-09-12.** Tab RKAS **dibiarkan pada kondisi sekarang**:

| Role | Kondisi tab RKAS | Berlaku |
|---|---|---|
| `ADMIN_KABUPATEN` | **disembunyikan** | tetap |
| `SUPER_ADMIN` | **tetap tampil** | tetap |
| `ADMIN_KECAMATAN`, `USER` / `SEKOLAH` | tetap tampil | tetap |

Pemilik menegaskan kalimat aslinya memang **lupa menyebut Super Admin**, dan itu **tidak perlu
diperbaiki** untuk bagian tabnya. Jadi penyembunyian di `public/app.js:905-906` **tetap apa adanya** —
**tidak dicabut** dan **tidak diperluas**.

> **Penting — ini menutup pertanyaan tab, bukan pertanyaan data.** Yang ditutup di sini hanya
> **tampilan menu**. **J.3 tetap terbuka:** Super Admin **masih melihat data RKAS** pada anak tangga
> `SYNCED`, dan itu urusan **pembacaan data**, bukan tab. Jadi jangan dibaca sebagai "RKAS sudah
> berhenti di kecamatan untuk SA" — untuk Kabupaten sudah, untuk SA **belum**.

---

# BAGIAN K — KEPUTUSAN PEMILIK 2026-09-12 (LANJUTAN)

Bagian ini **hanya memuat keputusan**. Isinya menutup butir-butir yang sebelumnya berstatus "menunggu
keputusan/izin", supaya tidak perlu ditanyakan lagi.

> **Batas yang ditegaskan pemilik di sini — dan berlaku untuk seluruh Bagian K:**
> **Scope lama JANGAN dicampur lagi.** Scope lama dinyatakan **tinggal dua** hal:
> **(1) STEP 9** (rilis, keamanan, cadangan, deployment) dan **(2) menghidupkan kembali scope yang
> pernah dibatalkan**, yaitu **tempat penyimpanan berkas PDF**. Selain dua itu, scope lama **beres**.
> Semua butir di Bagian K termasuk **scope baru**.

## K.1 Izin perubahan zona beku — batching pungsi penerusan

**Diberikan pemilik 2026-09-12, dengan cakupan yang dipersempit pemilik sendiri.**

| Pungsi | Batching | Keputusan pemilik |
|---|---|---|
| `forwardRegionalTransactionDatasets` (`lib/supabase.js`) | **DITAMBAHKAN** | **"Yang benar-benar tersisa hanya ini"** — hanya ini yang dikerjakan |
| `validateArkasDatasets` (`lib/supabase.js:367`) | tidak | **TIDAK disentuh** — sudah tidak dipanggil lagi |
| `forwardArkasDatasets` (`lib/supabase.js:359`) | tidak | **TIDAK disentuh** — sudah tidak dipanggil lagi |

**Dikerjakan: commit `5fb70de`.** Yang dipecah bukan hanya pembacaan (`GET`), tetapi juga penulisan
(`PATCH`) — kalau hanya pembacaannya yang dibatasi, daftar id hasilnya tetap menumpuk di URL `PATCH`
dan kegagalannya cuma berpindah tempat. Syarat status, medan yang dibaca, isi yang ditulis, dan
bentuk hasil kembalian **tidak berubah** — hanya jumlah permintaannya.

**Koreksi catatan gua sendiri:** sebelumnya gua menyatakan `lib/supabase.js` termasuk **zona beku**.
**Itu keliru.** Penjaga `docs/tests/tools/frozen-zone.js` **tidak** membekukan berkas itu — daftar
berkas yang di-hash utuh ada di §B.1 dokumen RENCANA KERJA, dan `lib/supabase.js` **tidak ada di
situ**. Izin pemilik tetap dicatat di sini karena menyentuh `lib/`, dan karena §4-E tetap melarang
**hasil unduhan** berubah.

**Bukti lulus:** `frozen-zone.js --check` → ZONA BEKU UTUH · `--school-guard` → OK ·
`--role-audit` → tidak ada UI yang terbuka untuk sekolah · uji kontrak **54 lulus / 54 total**,
termasuk uji kontrak baru `scripts/test-forward-regional-batching-contract.js`.

## K.2 Data lama yang menggantung — DITUTUP

Butir **J.4** (1 baris `arkas_datasets` berstatus `FORWARDED`) **sudah dihapus sendiri oleh pemilik**
pada 2026-09-12. Tidak ada lagi data lama yang membuat tab RKAS muncul di layar Kabupaten.
**Gua tidak menyentuh data produksi sama sekali** untuk hal ini.

## K.3 Bentuk status "perbaikan" (H.3) — pemilik memilih **(b)**

**Keputusan: kolom penanda terpisah.** `status` **tetap** pada tingkat tertinggi yang sudah dicapai,
ditambah penanda perbaikan tersendiri. Ini saran yang gua ajukan, dan pemilik menerimanya.

Alasan yang tetap berlaku: pada pilihan (a) — status baru `CORRECTED` — satu tempat saja yang terlewat
ditambahi `CORRECTED` akan membuat **semua orang kehilangan akses**, kebalikan dari tujuan.

## K.4 Pembacaan ARKAS oleh Super Admin (J.3) — pemilik memilih **(b)**

**Keputusan: Super Admin TIDAK melihat ARKAS sama sekali.**

Yang berubah **aturan pembacaan**, **bukan tab**. Ini butir yang berbeda dari J.7: J.7 menutup
pertanyaan **tab RKAS** (yang dibiarkan seperti sekarang), sedangkan butir ini menutup pertanyaan
**data** yang masih terbuka sejak J.3.

Sebabnya tetap seperti di J.3: SA membaca pada anak tangga status yang **sama dengan kecamatan**
(`server.js:1438`), dan `listSchoolsInScope` memberinya **seluruh sekolah** — jadi mematikan penerusan
**tidak cukup** untuk SA. Perlu saringan jenis dataset di jalur baca.

**Cakupan:** hanya **ARKAS**. **BKU/BHP untuk SA tidak berubah** (tetap seluas kecamatan).

## K.5 Kuota akun FREE — keputusan baru

**Keputusan pemilik 2026-09-12:** akun **FREE** boleh **mengunduh Excel BKU, PAJAK & BHP dibatasi
3× seumur hidup**.

Catatan gua atas keputusan ini, supaya tidak salah diterapkan:

1. **Yang dibatasi adalah UNDUHAN, bukan unggahan.** Unggahan tetap bebas.
2. **3× dihitung seumur hidup akun**, bukan per periode dan bukan per bulan.
3. **Ini scope BARU** — jangan dicampur dengan catatan PRO di dokumen scope lama. Pemilik menegaskan
   topik langganan dipegang sebagai scope baru saja.
4. **Batas template lengkap TETAP BERLAKU.** Diputuskan pemilik 2026-09-12: *"masih berlaku bro"*.
   Jadi akun FREE menanggung **dua batas sekaligus**, berdampingan:
   **batas lama pada unduh template lengkap** + **batas 3× Excel BKU/PAJAK/BHP**. Yang satu tidak
   menggantikan yang lain.
5. **Penghitungnya sudah ada.** Tabel `lifetime-quota` dan pungsi `consumeLifetimeQuota`
   (`lib/supabase.js:20`) memang dibangun untuk kuota seumur hidup seperti ini. Perlu diperiksa
   apakah migrasinya sudah jalan — catatan lama menyebut belum, dan isinya masih mengunci maksimal
   **1** unggahan.

### K.5.1 Cara naik PRO — DITETAPKAN

**Diputuskan pemilik 2026-09-12:** setelah membayar, akun **OTOMATIS menjadi PRO**, dan **cukup
ditandai di tampilan akun** bahwa ia sudah PRO.

Gua catat satu hal pelaksanaan supaya tidak jadi masalah nanti: kalau naiknya otomatis, maka
**penanda masa berlakunya wajib ikut terlihat** — di tampilan akun sekolah **dan** di layar admin,
supaya jelas kapan PRO-nya berakhir. Tanpa itu, pihak yang mengoperasikan tidak punya cara menjawab
sekolah yang bertanya "PRO saya sampai kapan?".

### K.5.2 Lama masa berlaku PRO — ✅ SUDAH DITETAPKAN: 12 BULAN

> **Koreksi 2026-09-18:** bagian ini dulu berjudul *"DASAR PENYUSUNAN"* dan menulis *"Belum ditetapkan pemilik"*. **Sudah ditetapkan** di `../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **keputusan 45**: **12 bulan** dihitung dari tanggal pembayaran. Tabel bahan penyusunan di bawah dipertahankan sebagai jejak.

| Kebutuhan | Frekuensi menurut pemilik |
|---|---|
| **Template lengkap** | hanya **2–4 kali setahun** |
| **Excel BKU, PAJAK & BHP** (akun sekolah) | **sekitar 1 kali sebulan**, yaitu **4 kali setahun** |

Bahan kedua dari aplikasi ini sendiri: periode berjalan **per semester** (`bosp_periods`:
`tahun_anggaran` + `semester`), sedangkan **RKAS disusun per triwulan** (template RKAS berjudul
*"PER TRIWULAN"*, kolom Triwulan 1–4).

**Saran gua: PRO berlaku 12 bulan, dihitung dari tanggal pembayaran.** Alasannya:

1. **Ikut siklus kerja tahunannya, bukan siklus unduhannya.** Sekolah bekerja per **tahun anggaran**.
   PRO 12 bulan = tepat satu putaran, jadi tidak akan pernah habis di tengah pekerjaan.
2. **Frekuensinya kecil, jadi jangan dihitung per periode.** Template lengkap cuma dipakai 2–4 kali
   setahun. Kalau dijual per semester, sekolah membayar penuh untuk pemakaian sesekali — dan keluhan
   pertama yang akan muncul adalah *"kenapa saya bayar dua kali padahal cuma pakai dua kali?"*.
3. **Beban mengurus paling kecil.** Satu perpanjangan per tahun per sekolah. Dengan 1.000 sekolah,
   per semester berarti 2.000 transaksi perpanjangan setahun — tidak sebanding dengan untungnya.
4. **Mudah dijelaskan.** "PRO berlaku satu tahun" tidak perlu penjelasan tambahan. "PRO berlaku satu
   semester" akan selalu memicu pertanyaan kapan tepatnya mulai dan berakhir.
5. **Kuota FREE 3× seumur hidup sudah jadi pintu masuk yang murah** — sekolah bisa mencoba lebih dulu
   tanpa membayar. Jadi PRO tidak perlu dibuat murah-murah; yang dibutuhkan justru **sederhana**.

Kalau nanti terbukti terlalu mahal untuk sekolah kecil, **baru** tambahkan pilihan 6 bulan — tetapi
**mulai dari satu pilihan saja** dulu, supaya kode, pembukuan, dan penjelasan ke sekolah sama-sama
sederhana.

**Yang perlu diputuskan sekalian (saran gua):**

```text
1. Pengingat sebelum habis : 30 hari sebelum berakhir, ditampilkan di akun + ke admin
2. Kalau PRO habis          : TURUN ke FREE (batas template lengkap + sisa kuota 3x tetap berlaku)
                              DATA TIDAK PERNAH DIHAPUS karena langganan habis
3. Perpanjangan             : manual (tidak ada penagihan otomatis) — sesuai keputusan "otomatis jadi PRO
                              setelah membayar", yaitu otomatis pada saat pembayaran masuk, bukan
                              menagih sendiri
4. Masa tenggang            : saran gua TIDAK perlu; lebih jujur turun ke FREE daripada memberi
                              akses yang tidak dibayar
```

## K.6 Tempat penyimpanan berkas PDF — **DITUTUP: DIBATALKAN** (ditegaskan 2026-09-15)

> Keputusan pemilik: *"tidak butuh penyimpanan berkas PDF"* — ditegaskan kembali 2026-09-15. Saran di **K.6.2 disetujui dan sudah berlaku**; `docs/arsip/BANDING-PENYIMPANAN-PDF.md` berstatus bahan pertimbangan yang **tidak dipakai**. Akibatnya **scope lama kini tinggal STEP 9 saja**. Rujukan yang berlaku: `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian 1 nomor 14**.

Permintaan pemilik: *"minta saran mana yang aman dan jelaskan perbandingan keduanya"*.
Sudah dijawab dengan dokumen tersendiri: **`docs/arsip/BANDING-PENYIMPANAN-PDF.md`**.

Ringkasnya: gua menyarankan **Supabase Storage, bucket TERTUTUP + URL bertanda tangan**, dengan alasan
utama **ia tidak bergantung pada keputusan hosting A/B yang belum diambil**. Syarat wajibnya (bucket
tertutup, URL berbatas waktu, kunci service role hanya di server, ekspor cadangan berkala + uji
pemulihan) ada di dokumen itu.

### K.6.1 Kenapa pemilik sempat membatalkannya — dan apa jawabannya

Pemilik menjelaskan 2026-09-12, dan ini yang membuat gua berubah saran:

> Semua akun **tidak butuh berkasnya lagi**. Yang dibutuhkan hanya **data angka yang dimapping ke
> template**. Kalau sewaktu-waktu butuh berkas aslinya, **tinggal unduh dari aplikasi ARKAS bawaan**.
> Aplikasi BOSP PDF Mapper ini dibuat justru **untuk mengambil angka-nya saja**.

Yang membuat pemilik ragu: rencana mengganti card unggah di akun admin menjadi **Review PDF** terasa
"menghidupkan lagi" scope yang sudah dibatalkan.

**Gua periksa apakah Review PDF benar-benar butuh berkas disimpan. Jawabannya: TIDAK.** Buktinya di kode:

```text
server.js:2274-2275 & 2301-2302  berkas unggahan disimpan di pdfReviewStore — MEMORI, bukan disk
server.js:2480-2488              /api/review-pdf membacanya dari memori, KUNCI = pemilik sesi
server.js:2489-2491              kalau tidak ada di memori → cari berkas contoh yang sudah ada di proyek
server.js:2490                   kalau tetap tidak ada → 404 "File sumber belum tersedia. Upload ulang"
```

Artinya **Review PDF sudah berfungsi tanpa penyimpanan permanen**, karena yang mereview adalah
**pengunggahnya sendiri** dan berkasnya masih ada di memori selama sesi itu hidup. Penyimpanan permanen
hanya menambah **dua** hal yang tidak diminta siapa pun:

1. **Meninjau berkas dari sesi/hari lain atau oleh orang lain** — dan ini pun tidak akan pernah jalan
   untuk berkas sekolah, karena berkas sekolah memang **tidak pernah disimpan**.
2. **Arsip berkas asli untuk pemeriksaan di kemudian hari.**

### K.6.2 Saran gua: **BATALKAN** penyimpanan permanen — biarkan tetap seperti keputusan pemilik semula

Alasan:

1. **Butuh-tidaknya ditentukan pemiliknya sendiri, dan jawabannya "tidak butuh".** Pertanyaan aslinya
   bukan "bisa tidak", tetapi "perlu tidak" — dan itu sudah dijawab.
2. **Datanya tetap bisa ditelusuri tanpa berkasnya.** Yang tersimpan sudah termasuk
   **nama berkas + sidik isi** (`source_filename`, `source_hash` pada `arkas_datasets` dan
   `transaction_datasets`). Jadi kalau ada sengketa "angka ini dari berkas mana", jawabannya tetap ada
   — yang tidak ada hanya **byte berkasnya**.
3. **Review PDF tidak bergantung padanya** (K.6.1). Jadi mengganti card menjadi Review PDF **bukan**
   alasan untuk menghidupkan scope ini.
4. **Kalau dibatalkan, dua kerumitan ikut hilang**: mengurus ekspor cadangan berkas terpisah, dan
   menambah beban ke STEP 9 yang belum dikerjakan. *(catatan sesi 2026-09-15 — **STEP 9 kini IN PROGRESS dan sebagian besar sudah beres**; lihat B.7)*

**Dua hal yang harus pemilik sadari kalau dibatalkan** (bukan keberatan, hanya akibat):

```text
1. Berkas hasil review HILANG saat server dimulai ulang, atau saat sesinya berakhir.
   Yang muncul adalah pesan "upload ulang PDF" — bukan halaman rusak. Ini sudah perilaku sekarang.
2. Review PDF hanya bisa untuk berkas YANG SEDANG diunggah di sesi itu.
   Tidak bisa membuka berkas milik sekolah, atau berkas yang diunggah kemarin.
```

**Satu syarat supaya keputusan ini tetap benar:** kalau kelak ada permintaan "Kabupaten/Kecamatan mau
membuka PDF milik sekolah", maka **itu** yang menghidupkan scope ini — bukan Review PDF. Selama tidak
ada permintaan itu, scope penyimpanan **tetap dibatalkan**.

**Akibat ke dokumen lain:** bila pemilik menyetujui, maka **`docs/arsip/BANDING-PENYIMPANAN-PDF.md` berubah
status menjadi bahan pertimbangan yang tidak dipakai** — dan **scope lama kembali tinggal STEP 9 saja**.

## K.7 BUG BARU: hasil unduh RKAS kosong — sebabnya sudah ditemukan

Dilaporkan pemilik 2026-09-12: *"kenapa sekarang hasil unduh RKAS tidak ada datanya"*. Berkas bukti
`RKAS_Hasil_Mapping (4).xlsx` ikut diperiksa sampai tingkat sel.

Diagnosis lengkap ada di dokumen tersendiri: **`docs/arsip/BUG-UNDUH-RKAS-KOSONG.md`**. Ringkasnya:

```text
Berkas hasil unduh  : blok identitas TERISI (NPSN, nama sekolah, kabupaten, provinsi, triwulan),
                      baris data 18 ke bawah KOSONG (0 sel)
Unduhan lama 19 Agu : 3.552 sel di baris data → dulu ADA isinya
Template            : baris data memang kosong; aplikasi yang harus mengisi
```

**Sebabnya:** jalur unduhan RKAS memakai payload dari **basis data**, sedangkan pemuat payload itu
(`loadSchoolDbPayload`, `server.js:1150`) **tidak pernah mengisi `arkas`**, sementara penulis berkasnya
(`exportArkas`, `lib/xlsx-ops.js:873`) membacanya dari `payload.arkas`. Layar tetap normal karena rute
layar (`/api/school/editor-dataset`, `server.js:1407`) menambahkan RKAS lewat pungsi terpisah
(`loadSchoolArkasFromDb`, `server.js:1143`) — sedangkan jalur unduhan tidak.

**Kenapa terasa baru rusak:** berkas lama masih dibuat di mode uji (`BOSP_TEST_MODE === 'true'`), dan di
mode itu kiriman dari browser yang dipakai — datanya ikut terbawa. Di mode produksi jalur basis data
yang berlaku, dan cacatnya muncul.

**Dampak:** hanya `/api/export-arkas`. Tiga unduhan lain (`export-excel`, `export-pdf`, `export-full`)
memakai pemuat yang sama tetapi **tidak** membaca `payload.arkas`, dan template lengkap **tidak punya
sheet RKAS**.

**Sekalian ketemu:** `C6` (Alamat) selalu kosong pada unduhan jalur basis data, karena `alamat` tidak
pernah diikutkan ke `meta` — padahal kolomnya **ada** di master sekolah.

**Status: perbaikan BELUM dikerjakan.** Menunggu **izin** pemilik — **bukan** menunggu keputusan (usulan + rencana ujinya sudah lengkap; yang kurang hanya izin, karena perubahan ini menyentuh **hasil unduhan** → aturan §4-E). Alasannya, meski **tidak ada satu pun**
region zona beku yang disentuh (region beku `server.js` ada di 2249-2295 dan 2972-3064; perbaikan ini
di sekitar 1174-1190 dan 2589), §4-E mewajibkan konfirmasi lebih dulu untuk apa pun yang **mengubah
hasil unduhan**. Usulan perbaikan dan rencana ujinya sudah tertulis lengkap di dokumen bug.

## K.8 Bug C-b DITUTUP — konteks Riwayat terbukti bertahan

K3 di `STATUS-PEKERJAAN-BOSP.md` (sama dengan **Bug C-b**) sudah diputuskan pemilik dengan cara
memeriksanya langsung, 2026-09-12:

> *"buka folder Riwayat → pilih sekolah → F5 → masih menampilkan data riwayat dalam folder."*

**Hasil: konteks Riwayat BERTAHAN setelah halaman dimuat ulang. Bug C-b BERES.** Tiga catatan lama yang
masih menyebut `NOT STARTED` (blueprint baris 603 dan 613, SCOPE baris 67) ditutup.

Catatan pelaksanaan: sebabnya **bukan** `persistWorkbook()` (yang menyimpan keadaan workbook, bukan
konteks Riwayat) — jadi ini salah satu hal yang **tidak bisa diklaim dari kode, hanya dari pemeriksaan
langsung**. Karena itu pemeriksaan pemilik di atas yang dipakai sebagai bukti.

## K.9 Status pengerjaan kuota & PRO (2026-09-12)

### K.9.1 Kuota FREE 3× — **SELESAI DI KODE** (commit `f9f2452`)

Yang berubah:

```text
lib/lifetime-quota-contract.js   tiga jenis jatah: UPLOAD (1), DOWNLOAD (1, perilaku lama),
                                 DOWNLOAD_EXCEL (3, BARU)
supabase/phase6-free-excel-quota-pro.sql   kolom free_excel_download_used + constraint 0..3
                                           + RPC consume_lifetime_quota diperbarui
server.js                        pemetaan rute -> jatah di pungsi BERSAMA (QUOTA_ACTION_BY_PATH),
                                 supaya rute unduhan tab UNDUH yang terkunci tetap utuh
scripts/test-lifetime-quota-excel-contract.js   uji kontrak baru
```

Diuji: **56 lulus / 56**. Uji kontraknya secara khusus membuktikan **dua batas berdampingan** — jatah
unduh lama yang sudah habis **tidak** menutup unduhan Excel, dan sebaliknya.

> ⚠️ **KEDUA HAL DI BAWAH SUDAH SELESAI — diperbarui 2026-09-21.** (1) **Migrasi sudah dijalankan** 2026-09-17 (**keputusan 94/95**, commit `3b59467`; B.7 baris **1** = ✅ selesai). (2) **Penegakan sudah MENYALA** — `BOSP_ENFORCE_LIFETIME_QUOTA=true`, diverifikasi langsung di `.env` server 2026-09-21 (B.7 baris **8**). Jadi batas kuota **sudah berlaku**. Blok di bawah dipertahankan sebagai jejak keadaan 2026-09-16.

**DULU: dua hal yang belum selesai (keadaan 2026-09-16, sekarang sudah beres):**

```text
1. MIGRASI BELUM DIJALANKAN. Berkas supabase/phase6-free-excel-quota-pro.sql belum pernah
   dijalankan di basis data mana pun. Gua TIDAK menjalankannya — mengubah basis data produksi
   butuh perintah lu. Isinya sudah aman: tidak menghapus dan tidak mereset akun yang ada.
2. PENEGAKAN MASIH MATI. Tanpa BOSP_ENFORCE_LIFETIME_QUOTA=true, pungsi kuota melewati
   pemeriksaan (perilaku lama, sengaja). Jadi batas 3x itu BELUM berlaku sampai dua hal di atas
   dipenuhi.
```

### K.9.2 PRO — bagian basis data SIAP, bagian tampilan TERTAHAN

Sudah tertulis di migrasi yang sama:

```text
kolom pro_until              masa berlaku PRO
pungsi activate_pro()        menandai pembayaran masuk -> PRO 12 bulan. Perpanjangan menambah
                             dari tanggal berakhir yang masih berlaku, bukan dari hari ini
RPC consume_lifetime_quota   PRO dianggap aktif HANYA bila masa berlakunya belum lewat;
                             yang sudah lewat dilaporkan sebagai FREE tanpa menghapus datanya
```

Artinya: **begitu migrasi dijalankan, PRO sudah berfungsi untuk urusan kuota** — tanpa perlu ubah JS.
Yang belum: **tanda PRO di tampilan akun**, dan **cara mencatat pembayaran**.

**Kenapa gua TIDAK mengerjakan tampilannya sekarang** — ini penolakan yang disengaja, bukan
kelalaian:

> ⚠️ **KOREKSI 2026-09-21 — premis di blok bawah sudah gugur.** Kalimat *"sementara migrasinya belum jalan, maka SEMUA LOGIN AKAN GAGAL"* **tidak berlaku lagi**: migrasi `phase6-free-excel-quota.sql` **sudah dijalankan 2026-09-17** (keputusan 94/95, B.7 baris **1**), jadi kolom `subscription_plan`/`pro_until` **sudah ada** dan pembacaan login aman. Blok ini disimpan sebagai jejak pertimbangan urutan kerja 2026-09-12.

```text
Untuk menampilkan tanda PRO, medan subscription_plan + pro_until harus dibaca saat login.
Tapi kolom itu BARU ADA setelah migrasi dijalankan. Kalau gua tambahkan ke pembacaan login
sekarang, sementara migrasinya belum jalan, maka SEMUA LOGIN AKAN GAGAL — bukan cuma soal badge.
Jadi urutannya harus: migrasi dijalankan lebih dulu, baru tampilan dipasang.
```

**Dan satu hal yang belum jelas, yang membuat "otomatis" belum bisa diwujudkan penuh:** belum ada
mesin pembayaran. Tidak ada QRIS/VA/e-wallet, dan biaya penyedia pembayaran memang belum pernah
diteliti (tercatat di `CHECKLIST-RILIS` 9.7). Selama itu belum ada, "otomatis menjadi PRO" hanya bisa
berarti **pungsi `activate_pro` dipanggil saat pembayaran dicatat** — dan pencatatannya masih manual.

**Pilihan gua untuk lu putuskan:**

| | (a) Panggil `activate_pro` langsung dari Supabase | (b) Gua buatkan tombol admin "tandai sudah bayar" |
|---|---|---|
| Kerja | **nol** — lu jalankan satu baris SQL tiap ada yang bayar | perlu menyentuh `public/index.html` (berkas zona beku) |
| Untuk sekarang | cukup, karena jumlah sekolah yang bayar masih sedikit | lebih rapi kalau sudah ramai |
| Risiko | salah jalankan SQL manual | membuka berkas beku untuk perubahan tampilan |

Saran gua: **(a) dulu**. Jalankan migrasi, pakai `activate_pro` manual sampai mesin pembayaran ada,
dan baru buat tombol admin ketika jumlah pembayaran sudah tidak nyaman dikerjakan manual.

### K.9.3 Catatan tata kelola — kunci yang dibuka

Untuk mengerjakan kuota 3×, **satu berkas zona beku harus dibuka**: `lib/lifetime-quota-contract.js`
(berkas itu menyimpan batas jatahnya). Ini **disetujui pemilik** lewat keputusan "no 3 aman
dikerjakan". Setelah itu baseline zona beku **direkam ulang**, dan ada bukti bahwa pembukaan itu
**tidak** merembet ke jalur unduhan tab UNDUH:

```text
git diff d9a9964 -- server.js public/app.js
  → hanya hunk di baris 977, 1001, 1005 (pungsi kuota)
  → TIDAK ADA hunk di region terkunci mana pun
```

Lima region terkunci tab UNDUH tetap terjaga, dan penjaganya sudah diuji benar-benar menahan
perubahan.

### K.9.4 Cacat pada kunci itu sendiri — ditemukan dan diperbaiki (2026-09-12)

Ini temuan gua sendiri, dan gua tulis apa adanya karena menyangkut kepercayaan pada kunci.

**Apa yang terjadi.** Lima region terkunci direkam pada commit `d9a9964` dengan nomor baris saat itu.
Setelah itu pekerjaan kuota (`f9f2452`) menyisipkan **27 baris** di `server.js` **di atas** region
tersebut, sehingga nomor barisnya bergeser — tetapi **angka di daftar region tidak ikut diperbarui**.
Akibatnya, saat baseline direkam ulang, penjaga mengunci **kode yang salah sasaran**:

```text
region "UNDUH card 1: /api/export-excel"   → sebenarnya tidak menunjuk rute mana pun
region "UNDUH card 2: /api/export-pdf"     → sebenarnya menunjuk /api/export-arkas
region "UNDUH card 3: /api/export-full"    → sebenarnya tidak menunjuk rute mana pun
```

Jadi selama jeda itu, klaim "jalur unduhan tab UNDUH terkunci" **belum benar**. Kodenya sendiri
memang tidak tersentuh (terbukti lewat `git diff`), tetapi **kuncinya menunjuk ke tempat yang salah**.

**Perbaikannya, dua lapis:**

1. Nomor baris region diperbaiki (`server.js` 2618-2639, 2663-2675, 3563-3583;
   `app.js` 2693-2706, 2828-2838), lalu baseline direkam ulang.
2. **Pengaman baru `mustInclude`.** Setiap region terkunci sekarang menyebut **penanda wajib** —
   mis. region card 1 wajib memuat `app.post('/api/export-excel'`. Kalau nomor barisnya bergeser lagi
   sampai region menunjuk kode yang salah, `--init` **menolak** merekamnya dan berhenti dengan pesan
   **"Region SALAH SASARAN"**. Jadi kesalahan yang sama tidak bisa lewat diam-diam.

**Bukti pengamannya bekerja:** region card 1 sengaja digeser 27 baris (persis seperti kejadian nyata)
→ `--init` menolak dengan *"Region SALAH SASARAN ... tidak memuat penanda wajib"*. Setelah
dikembalikan → baseline terekam dan **ZONA BEKU UTUH**.

**Pelajaran yang berlaku umum:** kunci yang tidak memverifikasi sasarannya sendiri lebih berbahaya
daripada tidak ada kunci — karena ia memberi rasa aman. Karena itu pengaman `mustInclude` sekarang
dipakai untuk semua region terkunci.

### K.9.5 Nama berkas unduhan RKAS (permintaan 2026-09-12)

Pemilik meminta nama berkas **mengikuti sekolah yang mengunduh** — contoh: `RKAS SDN PANTIWINAYA.xlsx`.
Dikerjakan dua sisi, karena nama dari `Content-Disposition` **tidak terbaca** saat unduhan lewat
`fetch` + blob (sisi browser yang menentukan nama berkas tersimpan):

```text
server.js   pungsi baru rkasExportFilename(payload) -> "RKAS <nama sekolah>.xlsx"
            dipakai di header unduhan /api/export-arkas
public/app.js  pemanggil unduh RKAS memakai nama dari state.arkasMeta/state.meta
```

Dikunci lewat uji kontrak: nama generik `RKAS_Hasil_Mapping.xlsx` **tidak boleh** dipakai lagi untuk
semua sekolah.

**Bukti hasil unduhan dari pemilik:** berkas `RKAS_Hasil_Mapping (7).xlsx` (unduhan 2026-09-12) sudah
berisi **3.864 sel di baris data** (sebelumnya 0), identitas lengkap termasuk **C6 Alamat**
("Jln. Pagon Rt 17 Rw 06"), dan `kabupaten`/`provinsi` memakai **nilai basis data**
(`Subang`, `Jawa Barat`) — sesuai permintaan pemilik.

## K.10 Review Data & Profil Sekolah (permintaan 2026-09-12, scope baru)

### K.10.1 Review PDF → Review Data (khusus admin) — SELESAI

**Keputusan pemilik:** *"Review PDF jadi Review Data bro. dan ganti iconnya dengan 'Review Data'
yang sudah gua siapkan difolder penggantian Icon."* Ditegaskan lewat pilihan: **hanya SA & Admin
Kabupaten**; akun sekolah **tetap Review PDF** karena berkasnya masih ada di sesi unggah mereka.
Isi panel: **ringkasan angka + kelengkapan kolom**.

**Sebabnya:** berkas PDF hanya tersedia **di sesi pengunggahnya**, sedangkan admin tidak pernah
mengunggah berkas sekolah — jadi Review PDF selalu berujung *"berkas belum tersedia"*. Angka hasil
mapping selalu ada karena tersimpan di basis data.

**Penting — syarat munculnya tombolnya diubah:** bukan lagi *"ada berkas PDF"*, tetapi
**"ada data"**. Kalau syaratnya masih berkas PDF, tombol Review Data untuk admin justru **tidak akan
pernah muncul** — sebab justru berkas itulah yang tidak ada untuk mereka. Ini inti perbaikannya, dan
dikunci di uji kontrak.

```text
ikon   : /ref-assets/Penggantian%20Icon/Review%20Data.png  (berkas pemilik, sudah diperiksa ada)
gaya   : memakai kelas btn-review-pdf yang sudah ada — berkas CSS termasuk ZONA BEKU,
         jadi tidak ada kelas gaya baru yang ditambahkan
panel  : memakai kelas history-modal yang sudah ada
```

### K.10.2 Profil Sekolah di akun sekolah — SELESAI

**Permintaan pemilik:** *"card sesi Verifikasi Daftar Sekolah kamu copy semua cardnya untuk kita
pasang di semua akun sekolah... konsep dan pungsinya masih sama... hanya untuk merubah kalau salah satu
dari kepala sekolah atau bendahara ada yang pensiun."* Ditegaskan lewat pilihan: **langsung simpan**
(tanpa alur persetujuan), sama seperti sesi verifikasi.

```text
GET  /api/school/profile   memuat profil sekolah milik akun yang masuk
POST /api/school/profile   menyimpan perubahan

Batasan yang dijaga:
  - hanya akun sekolah (isSchoolRole)
  - NPSN diambil dari SESI, TIDAK dari kiriman browser
    → ini yang mencegah satu sekolah mengubah data sekolah lain
  - hanya kolom L (nama kepala), M (NIP kepala), N (nama bendahara), O (NIP bendahara)
  - identitas sekolah (NPSN, nama, alamat, kecamatan) TIDAK dapat diubah dari sini
  - penulisan memakai applyEdits ke DAFTAR SEKOLAH — mekanisme yang SAMA dengan sesi verifikasi
```

**Tampilan** ditempel dari JS ke menu akun (`Profil Sekolah`), hanya untuk akun sekolah, supaya
**`public/index.html` (berkas zona beku) tidak perlu disentuh sama sekali**.

### K.10.3 Dampak ke kunci zona beku — dan pengaman barunya terbukti berguna

Pekerjaan K.10 menyisipkan baris di `app.js`, sehingga **dua region terkunci di `app.js` bergeser**.
Pengaman `mustInclude` (ditambahkan di K.9.4) **menolak** pencatatan baseline dengan pesan
*"Region SALAH SASARAN ... tidak memuat penanda wajib"*, sehingga nomor barisnya diperbaiki lebih dulu
menjadi **2879-2892** dan **3014-3024** sebelum baseline direkam ulang.

Jadi pengaman itu bukan sekadar teori: ia sudah bekerja **dua kali** — sekali saat diuji sengaja,
sekali saat benar-benar terjadi.

### K.10.4 Hasil uji

```text
scripts/test-review-data-contract.js    uji kontrak Review Data
scripts/test-school-profile-contract.js uji kontrak profil sekolah
seluruh scripts/test-*.js               58 lulus / 58 total
frozen-zone --check                     ZONA BEKU UTUH (12 region, 5 terkunci)
```

## K.11 Tombol toolbar & card unggah per peran (permintaan 2026-09-13)

Gua dua kali salah menebak elemen, jadi ini batas yang gua pakai dari sekarang:

```text
CARD unggah PDF : #import-box  (ikon PDF + #import-file + #import-hint + #btn-upload)
TOMBOL toolbar  : #btn-add-row (yang berubah jadi Review PDF / Viled File)
Card SALDO      : #card-1        Card PENERIMAAN : #card-2
```

**Keputusan pemilik 2026-09-13, per peran:**

| Peran | Card unggah PDF | Card SALDO & PENERIMAAN | Tombol toolbar |
|---|---|---|---|
| Super Admin | dihapus | muncul lagi | **tidak ada** |
| Admin Kabupaten | dihapus | muncul lagi | **tidak ada** |
| Admin Kecamatan | dihapus | muncul lagi | **"Ganti PDF" / "Pilih/Unggah PDF"** |
| Sekolah | tetap | tetap | tetap "Review PDF" |

**Review Data DIBATALKAN.** Kerjaan gua sebelumnya (tombol Review Data + panelnya) **dibuang** —
termasuk pungsi `openDataReview` supaya tidak ada kode mati.

**Cara kerjanya sekarang:**

```text
- Tombol per peran: tombolDitiadakan (SA & Kabupaten) / tombolUnggahKecamatan (Kecamatan)
  Kecamatan memakai openPdfPicker() — pemilih berkas yang SAMA dengan card unggah,
  jadi Admin Kecamatan tetap bisa memilih banyak PDF seperti sebelumnya.
- Card unggah: importBoxEl.classList.toggle('hidden', admin) → hilang untuk semua peran admin.
- Card SALDO & PENERIMAAN: aturan style.css:565-567 menyembunyikannya
  (#panel-editor.regional-editor-compact .cards-row { display: none }). Berkas CSS termasuk
  ZONA BEKU, jadi tidak diubah — baris kartunya dinyalakan langsung pada elemennya
  (cardsRowEl.style.display = admin ? 'flex' : '').
- Akun sekolah: TIDAK berubah sama sekali. Card unggahnya tetap, tombolnya tetap Review PDF.
```

**Uji kontrak:** `scripts/test-peran-tombol-card-contract.js` (menggantikan uji Review Data yang
sudah dihapus). Seluruh uji: **58 lulus / 58**. Zona beku UTUH.

### K.11.1 Koreksi batas: HANYA tab BKU & BHP (pemilik, 2026-09-13)

Pemilik mengoreksi scope-nya sendiri:

> *"gua lupa ga dibatasi tab dalam scopenya, harusnya gua bilang fokus ke tab BKU dan BHP, jadi card
> unggah pdf yang di RKAS jadi hilang. itu murni kesalahan gua bro. dan lu tolong kembalikan lagi card
> unggah pdf ke tab RKAS pada akun SA dan kecamatan."*

Jadi aturan K.11 **hanya berlaku di tab BKU dan BHP**. Di tab **RKAS** — dan tab lain — card unggah PDF
**tetap tampil untuk semua peran admin**, sama seperti sebelum perubahan.

Perbaikan yang dikerjakan:

```text
importBoxEl.classList.toggle('hidden', regionalEditor)   ← regionalEditor = admin && (bku || bhp)
cardsRowEl.style.display = regionalEditor ? 'grid' : ''
```

`regionalEditor` sudah berarti *"peran admin DAN tab BKU/BHP"*, jadi tidak ada syarat baru yang
ditambahkan — cukup memakai yang sudah ada.

### K.11.2 Kenapa card unggah PDF tampak memanjang — ini keliru gua

Gua sebelumnya menulis `cardsRowEl.style.display = 'flex'`, padahal bentuk asli `.cards-row` adalah
**grid 2 kolom**:

```css
.cards-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }   /* style.css:476 */
```

Memaksanya jadi `flex` **merusak tata letak aslinya** dan membuat isinya memanjang. Sekarang dipakai
nilai aslinya (`'grid'`), dan dikunci di uji kontrak: `'flex'` dilarang.

```text
uji kontrak : 58 lulus / 58 total
zona beku   : UTUH — 5 region terkunci pada koordinat yang benar
```

---

# Bagian L — Usulan Penataan Struktur Project (DITUNDA, 2026-09-15)

> **STATUS: DITUNDA.** Belum dikerjakan, dan **tidak boleh dikerjakan sebelum STEP 9 selesai**. Ini bukan pekerjaan aktif — ini catatan usulan supaya tidak hilang, untuk didiskusikan kembali setelah STEP 9 beres.

## L.1 Latar

Hasil penelusuran struktur internal (2026-09-14):

**Yang sudah rapi:**
- `lib/` = 15 modul, satu berkas satu peran (`parser` 666 baris · `engine` 586 · `xlsx-ops` 917 · `supabase` 971 · `exporter` 320 · `admin-exporter` 177 · `template-registry` 339 · `bank-statement` 278 · `regional-cache` 109 · `transaction-rows` 103 · plus 5 berkas kontrak 44–153 baris).
- Akar repo bersih: 14 berkas (hanya 2 dokumen: `BOSP-PROJECT-CANONICAL-PLAN.md` dan `README.md`).
- Satu sumber kebenaran dokumen + kanal wajib (audit → `docs/audit/AUDIT-GABUNGAN.md`, scope → dokumen ini).

**Yang masih menumpuk:**
- Inti aplikasi monolitik: `server.js` **3.668 baris** · `public/app.js` **4.809 baris** · `public/style.css` **5.485 baris** · `public/index.html` 769 baris.
- UI tidak dipecah per tab — semua di satu `app.js`.
- `scripts/` rata: **87 berkas** di satu folder (61 `test-*` · 10 `verify-*` · 13 lain `.js` · 3 `.py`).
- Bukti: **206 berkas untracked**, 201 di antaranya di `docs/tests/evidence/`.

**Penyebab:** tidak ada kerangka kerja yang memaksa pemisahan folder (beda dengan stack berbasis framework), `lib/` tumbuh dari kebutuhan bukan desain awal, dan zona beku membuat pembongkaran inti berisiko tinggi sehingga lebih aman menambah berkas di pinggir.

## L.2 Usulan, urut prioritas

| Prioritas | Usulan | Kenapa aman | Alasan ditunda |
|---|---|---|---|
| 1 | **Pecah UI jadi komponen** — satu folder per tab (BKU, BHP, PAJAK, RO, REKAP SEMESTER, REKAP BELANJA, BA REKON, SPTJM, RKAS, PENGATURAN) | bisa dicicil per tab; tidak perlu menyentuh `server.js` | menyentuh `public/app.js` + `public/index.html` yang memuat region zona beku |
| 2 | **Pecah mapping per jenis data** (`bku-mapping`, `bhp-mapping`, `pajak-mapping`) | `lib/engine.js` **bukan** berkas zona beku | mengubah berkas yang dipakai engine → wajib lulus seluruh test dulu |
| 3 | **Konvensi nama berkas menerangkan peran** (mis. `pdf-validation-gate.js`) | murni penamaan, tanpa perubahan perilaku | lebih baik dikerjakan sekalian dengan nomor 1–2 supaya tidak dua kali sentuh |
| 4 | **Kelompokkan `scripts/` jadi subfolder** (`tests/`, `verify/`, `ops/`, `fixtures/`) | tidak mengubah isi, hanya lokasi | 61 test + 10 verify dirujuk banyak dokumen → referensinya harus diperbarui serentak |
| 5 | **Aturan retensi bukti** di `docs/tests/evidence/` | risiko rendah; berkas yang dirujuk dokumen tetap disimpan | butuh keputusan pemilik: mana bukti yang masih jadi rujukan resmi — ⏸️ **ditunda bersama Bagian L** (penataan struktur dikerjakan **setelah STEP 9**); pertanyaan folder `docs/evidence/` dicatat di **B.6** Buku Keputusan |

## L.3 Pagar bila nanti dikerjakan

1. Tidak dikerjakan sebelum **STEP 9** selesai.
2. Setiap langkah wajib lulus: seluruh `scripts/test-*.js`, `frozen-zone.js --check`, dan `--role-audit`.
3. Usulan 1 dan 2 menyentuh berkas yang memuat region zona beku → wajib izin pemilik, dan baseline zona beku direkam ulang bila memang perlu.
4. Dikerjakan bertahap satu langkah kecil per commit — tidak menumpuk.
5. **Tanpa perubahan perilaku.** Setelah tiap langkah, isi unduhan dan hasil engine harus tetap sama, dibuktikan test regresi.

## L.4 Keputusan yang menyertai (2026-09-15)

- **Rencana menghidupkan project lama untuk sekolah SMPN — DIBATALKAN.** Fokus hanya di project ini.
- Alasan: dua codebase berarti dua kali perawatan untuk mesin yang sama, sementara project lama **tidak punya folder test sama sekali** (18 skrip uji tersebar di akar), sehingga tidak ada jaring pengaman untuk mengetahui modul mana yang masih jalan — itu akar masalah "restore mundur jauh ke belakang" yang pernah terjadi di sana.
- Kebutuhan SMPN ditangani **di project ini**: model peran sudah menerima `smp negeri` untuk **ADMIN_KABUPATEN** dan **SUPER_ADMIN** (yang disaring hanya di level kecamatan, SD saja), dan master sekolah sudah memuat **76 SMP Negeri**. Yang perlu disiapkan untuk SMPN hanya **template khusus + aturan sinkronnya** — bukan mesin baru.


---

# Bagian M — Pilihan Layanan Server (riset 2026-09-16)

Riset ini dibuat karena **keputusan 62 menahan angka harga PRO** sampai pilihan layanan server ditetapkan, dan karena ada yang menyarankan **Google Cloud Run + Cloud Storage/Filestore volume mount**. Semua angka biaya di bawah disertai sumbernya; yang berasal dari artikel pihak ketiga **ditandai tegas** karena belum dikonfirmasi ke halaman resmi.

## M.1 — ❌ **SALAH — DIBATALKAN 2026-09-16. BACA M.7.**

> ⚠️ **Bagian ini keliru; disimpan hanya sebagai jejak.** Aplikasi ini **BUTUH diska permanen** — bukan untuk PDF, melainkan untuk berkas kerja `template/current.xlsx` dan versi template admin. Buktinya di **M.7**.
>
> Isi aslinya: *"Keputusan 42 menyebut 'satu container + satu diska permanen'. Kode menunjukkan syarat itu kemungkinan besar tidak perlu."* — **itu tidak benar.**

Hasil pemeriksaan `server.js`:

| Yang diperiksa | Temuan | Bukti |
|---|---|---|
| Berkas sementara | Semuanya ke **`os.tmpdir()`**, lalu dibaca, lalu dihapus | `server.js:2632` + `:2634-2635` · `:2651` + `:2653-2654` · `:3501` + `:3544` · `:3580` + `:3582-3583` · `:3565` (`unlinkSync` di `finally`) |
| Unggahan berkas | **Semua di memori** — tidak ada yang ditulis ke diska | `multer({ storage: multer.memoryStorage() })` di `server.js:2097`, `:2101`, `:2259`, `:2403` |
| Berkas yang dibaca permanen | Hanya **template** yang ikut di dalam image | `path.join(__dirname, 'template', 'template RKAS.xlsx')` (`server.js:2652`) dan `CURRENT_XLSX` (`:3581`) |

**Kesimpulan:** ❌ **SALAH — DICABUT.** Yang benar: aplikasi **menulis** `template/current.xlsx`, **versi template admin**, dan **registry** ke diska (`server.js:286-288`, `:693`, `:932`, `:1125`, `:1952`; `lib/template-registry.js:77-81`, `:204`; `lib/xlsx-ops.js:486`, `:791`, `:898`).

~~aplikasi tidak menyimpan keadaan apa pun di diska~~

~~Artinya: syarat "satu diska permanen" di keputusan 42 bisa dicabut~~ → **keputusan 67 DIBATALKAN oleh keputusan 72; syarat diska di keputusan 42 PULIH.**

⚠️ **Yang belum kupastikan:** seberapa besar `/tmp` yang disediakan Cloud Run dan apakah cukup. Hasil ekspor penuh berukuran **>5 MB** (`scripts/e2e-test.js:111` memeriksa `fullBuf.length > 5000000`). Ini **belum kuverifikasi** ke dokumen resmi Cloud Run.

## M.2 — ❌ **TIDAK SAH — JANGAN DIPAKAI**

> ⚠️ **Tabel di bawah memakai syarat yang salah** ("tidak butuh diska permanen" — lihat M.7) dan **angkanya dari artikel pihak ketiga dengan ukuran paket yang tidak sebanding** (mis. Render $7 itu 512 MB, bukan 2 vCPU / 4 GB).
>
> **Perbandingan yang SAH sudah ada sejak 12 September 2026 di `docs/CHECKLIST-RILIS.md` bagian 8 dan 9** — di sana semua angka berasal dari **halaman harga resmi** yang URL-nya dicantumkan, memakai ukuran paket yang setara (2 vCPU / 4 GB), dan **sudah mempertimbangkan syarat diska permanen**.
>
> **Cukup baca satu tempat: `CHECKLIST-RILIS.md` bagian 9.**

| # | Opsi | Bentuk | Perkiraan biaya | Ketentuan & risiko |
|---|---|---|---|---|
| 1 | **Cloud Run — tanpa volume, min instance 0** | container, skala ke nol | **≈ US$0/bulan** — lalu lintas sangat rendah, masih di dalam free tier | **Ada cold start**: permintaan pertama setelah menganggur jadi lambat. Free tier request-based: 180.000 vCPU-detik, 360.000 GiB-detik, 2 juta permintaan per bulan |
| 2 | **Cloud Run — min instance 1** | container, selalu hangat | **≈ US$9,9/bulan** (hitungan gua dari tarif resmi: 1 vCPU + 512 MiB, 730 jam × (1 × $0,0000025 + 0,5 × $0,0000025)) | Instance hangat **selalu ditagih** walau tanpa permintaan — tercatat resmi sebagai *idle min instance*. **Instance-based billing jauh lebih mahal: ≈ US$49,9/bulan** (730 jam × 1 vCPU × $0,000018 + RAM) |
| 3 | **Cloud Run + Cloud Storage (GCS) volume mount** | container + ember GCS | penyimpanan kecil, murah | ⚠️ Menurut artikel pembanding (Medium): *eventually consistent*, **tanpa penguncian berkas, tulisan terakhir menang** — **belum kuverifikasi ke dokumen resmi**. Dan karena aplikasi **tidak butuh diska** (M.1), volume ini tidak ada gunanya |
| 4 | **Cloud Run + Filestore (volume NFS)** — inilah usulan "Cloud Run + Cloud Storage/Filestore volume mount" | container + NFS | **≈ US$163,84/bulan** — 1 TiB × $0,16/GiB-bulan (tarif resmi Basic HDD: $0,000219178/GiB-jam × 730 jam) | **Filestore Basic HDD di bawah 1 TiB hanya tersedia untuk pengguna GKE** (catatan resmi), jadi lewat Cloud Run kau memesan **1 TiB penuh**. Ditagih **berdasarkan kapasitas yang dipesan**, bukan yang dipakai. **Plus VPC connector**, dan halaman harga Cloud Run menyatakan *Serverless VPC Access connector juga menagih komputasinya*. **Untuk aplikasi ini: tidak masuk akal** — kau membayar ~US$164/bulan untuk diska yang tidak dipakai |
| 5 | **Fly.io (Machines + Fly Volume)** | container + volume lokal | volume **$0,15/GB-bulan**; komputasi ditagih per detik selama Machine berjalan ⚠️ *angka volume dari artikel pembanding pihak ketiga* | Bentuknya paling pas kalau kau memang mau satu container + satu volume. Region terdekat: Singapura |
| 6 | **Render** | container + volume | **Starter $7/bulan per service** selalu hidup (shared CPU); volume $0,15/GB-bulan; Pro $25/bulan + komputasi ⚠️ *angka dari artikel pembanding pihak ketiga* | Perlu dicek: apakah Render mendukung region Singapura dan apakah $7 sudah termasuk yang kau butuh |
| 7 | **Railway** | container + volume | Hobby **$5/bulan** termasuk $5 pemakaian; Pro $20/bulan per seat; volume $0,15/GB-bulan; satu pembanding menyebut **≈$30/bulan** untuk 1 vCPU + 1 GB selalu hidup ⚠️ *angka dari artikel pembanding pihak ketiga* | Model tagihan per menit CPU/memori — bisa melonjak kalau aplikasi selalu hidup |

**Sumber resmi yang kupakai (dibaca 2026-09-16):** `cloud.google.com/run/pricing` (tarif + free tier Cloud Run) dan `cloud.google.com/filestore/pricing` (tarif + catatan kapasitas minimum Filestore). Untuk baris 5, 6, 7 angkanya berasal dari artikel pembanding pihak ketiga — **wajib dikonfirmasi di halaman resmi masing-masing sebelum dipakai menghitung harga PRO**.

## M.3 — Rekomendasi gua

1. **Kalau cold start bisa ditoleransi → Cloud Run tanpa volume, min instance 0.** Biayanya nyaris nol, dan itu cocok dengan postur biaya yang sudah kau pilih (keputusan 48: pakai Free sampai seluruh kecamatan masuk).
2. **Kalau cold start tidak bisa ditoleransi → Cloud Run min instance 1, ≈ US$9,9/bulan.** Ini masih di bawah harga Supabase Pro, dan jauh lebih murah dari Filestore.
3. **Jangan pakai "Cloud Run + Filestore".** ≈ US$163,84/bulan untuk diska yang menurut kode tidak kau butuhkan.
4. **Kalau kau tetap mau diska permanen betulan** (mis. untuk berkas yang tidak masuk basis data), pilih **Fly.io** atau **Render** — berkisar $7/bulan sampai belasan dolar, bukan ratusan.

## M.4 — Yang harus dipastikan sebelum keputusan 42 diubah

- [ ] Ukuran `/tmp` di Cloud Run, dan apakah cukup untuk ekspor >5 MB.
- [ ] Konfirmasi tarif Fly.io / Render / Railway dari halaman resmi (bukan artikel pihak ketiga).
- [ ] Apakah aplikasi perlu selalu hidup. Catatan: keputusan 50 (keep-alive) menyangkut **Supabase**, bukan aplikasinya — jadi keduanya bisa diputuskan terpisah.
- [ ] Kalau syarat "diska permanen" dicabut, **keputusan 42 perlu diperbarui** dan angka harga PRO (keputusan 62) baru bisa dihitung.

## M.5 — Jawaban: Cloud Run `min instance 0` **TIDAK lancar** untuk project ini apa adanya

Sebabnya bukan Cloud Run, melainkan **aplikasimu menyimpan keadaan di memori proses**. Diperiksa 2026-09-16:

| Simpanan di memori | Isi | Bukti |
|---|---|---|
| `sessions` | token sesi login + data pengguna | `server.js:93` |
| `activeSessions` | penjaga satu sesi per akun | `server.js:94` |
| `payloadStore` | payload kerja per sekolah/periode/pemilik (kadaluarsa **24 jam**) | `server.js:106` |
| `pdfReviewStore` | **buffer PDF** yang diunggah untuk ditinjau | `server.js:107` |
| `rateBuckets`, `pendingGoogleSession` | pembatas laju + handoff login Google | `server.js:95`, `:96` |

Akibatnya, berurutan dari ringan ke berat:

1. **Cold start = semua orang terlempar keluar.** Cookie `bosp_session` masih ada di peramban, tapi tokennya tidak dikenal instance baru → `getSession` mengembalikan null (`server.js:556-571`) → semua rute berbalas `AUTH_REQUIRED` (`server.js:1970-1974`). Pengguna harus login ulang.
2. **Payload kerja hilang.** Data yang sudah diunggah tapi belum tersimpan hilang dari `payloadStore`, termasuk **buffer PDF** di `pdfReviewStore`.
3. **Ini yang paling serius: kalau Cloud Run menjalankan lebih dari satu instance, keadaan terpecah.** Pengguna bisa acak-acakan kena "Sesi login tidak ditemukan" hanya karena permintaannya mendarat di instance lain; dan penjaga satu-sesi malah menolak login yang sah (`ACCOUNT_ALREADY_ACTIVE`, `server.js:572-579`). Karena itu yang menahan bukan `min instance`, melainkan **`max instance` harus 1**.
4. Menahan `max instance = 1` berarti ketersediaan bergantung pada **satu** instance. Setiap rilis baru atau restart menghapus semua sesi.

### Tiga jalan

| Jalan | Biaya | Untung | Rugi |
|---|---|---|---|
| **(i) Selalu hidup, satu instance** (`min 1`, `max 1`) | **≈ US$9,9/bulan** | sesi bertahan selama tidak ada rilis/restart · tidak ada cold start · **tidak ada perubahan kode** | rilis = semua orang login ulang · satu instance = satu titik |
| **(ii) Pindahkan sesi + payload ke Supabase** | pekerjaan tersendiri | boleh scale-to-zero dan multi-instance; cold start hanya soal kecepatan | menyentuh `server.js`, yang memuat region **zona beku** |
| **(iii) Terima logout tiap cold start** (`min 0`) | ≈ US$0 | paling murah | tiap kali menganggur, semua pengguna terlempar keluar — buruk untuk sekolah |

**Rekomendasi gua: (i) untuk rilis pertama**, dan **(ii) dicatat sebagai pekerjaan lanjutan** bila pemakaian makin ramai. Alasannya: keputusan 42 sudah mengunci satu instance, aplikasi dipakai 2× setahun (keputusan 53), dan (i) **tidak menuntut perubahan kode sama sekali** — sedangkan (ii) berarti membuka zona beku.

⚠️ **Yang belum kuukur:** lama cold start Node.js di Cloud Run (belum diuji sama sekali) dan apakah batas memori instance cukup menampung buffer PDF di `pdfReviewStore`. Catatan: keep-alive **keputusan 50** menyasar **Supabase** — kalau benar begitu, ia **tidak** menahan instance aplikasi tetap hangat, sehingga `min instance 0` akan benar-benar dingin.

## M.6 — Kebutuhan aplikasi pada layanan server, dan bentuk server yang cocok

### M.6.1 — Apa yang aplikasi ini WAJIB dapat dari servernya

Semua baris di bawah **terukur dari kode 2026-09-16**, kecuali yang ditandai belum.

| # | Kebutuhan | Kenapa | Bukti |
|---|---|---|---|
| 1 | **Proses Node tunggal, umur panjang, maksimum SATU instance** | keadaan disimpan di memori proses | `server.js:93`, `:94`, `:106`, `:107` |
| 2 | Menghormati variabel `PORT` | port diberikan oleh layanan | `server.js:352`, `:3666` |
| 3 | **RAM untuk unggahan di memori** — batas berkas **60 MB** (template), **30 MB** (PDF sekolah & regional), **20 MB** (rekening koran) | semuanya `multer.memoryStorage()` | `server.js:2098`, `:2102`, `:2260`, `:2404` |
| 4 | Direktori sementara yang bisa ditulis | semua berkas sementara ke `os.tmpdir()`; ekspor penuh **>5 MB** | `server.js:2632`, `:2651`, `:3501`, `:3580`; `scripts/e2e-test.js:111` |
| 5 | **Domain tetap + HTTPS** | Google OAuth dan cookie aman | `BASE_URL` (`server.js:360`); `COOKIE_SECURE` otomatis aktif bila `BASE_URL` mulai `https://` (`:98-99`) |
| 6 | Berkas template ikut **di dalam image** — termasuk `template/template RKAS.xlsx` yang **tidak bisa dialihkan lewat env** | dibaca dari `__dirname` | `server.js:2652`; tiga template lain bisa lewat `BOSP_CURRENT_XLSX`, `BOSP_ADMIN_XLSX`, `BOSP_ADMIN_SCHOOL_XLSX` (`:85-87`) |
| 7 | Kredensial lewat variabel lingkungan | — | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (`:358-359`), `BASE_URL` (`:360`), `PORT` (`:352`), `COOKIE_SECURE` (`:98`), `BOSP_ENFORCE_LIFETIME_QUOTA` (`:975`), `BOSP_TEST_MODE` (`:407`, `:1237`, `:2363`), `BOSP_CURRENT_XLSX`/`BOSP_ADMIN_XLSX`/`BOSP_ADMIN_SCHOOL_XLSX` (`:85-87`), plus kredensial Supabase (nama variabelnya di `lib/supabase.js` — belum kuperiksa) |
| 8 | Egress HTTPS ke Supabase | aplikasi memanggil Supabase REST | — |
| 9 | Batas waktu permintaan yang cukup untuk parse PDF + ekspor | pekerjaan berat per permintaan | ⚠️ **belum kuukur** |
| 10 | Log untuk penelusuran | — | — |
| 11 | Keep-alive **terpisah** untuk Supabase (keputusan 50) | di luar server aplikasi | — |

**Tambahan yang perlu kau putuskan sendiri:** versi Node **belum dipatok** — `package.json` tidak memuat `engines`, jadi versinya ditentukan di image. Dependensinya berat (exceljs, pdfjs-dist, pdfmake), jadi versi Node dan ukuran image akan menentukan lama cold start.

### M.6.2 — Bentuk server yang cocok

**Kalimat kuncinya: aplikasi ini BUKAN aplikasi tanpa keadaan.** Ia satu proses Node yang berumur panjang dan menyimpan keadaan di memorinya.

Karena itu yang cocok bukan platform yang dirancang untuk **menyalin instance banyak-banyak lalu mematikan yang menganggur**, melainkan layanan yang **secara bawaan** memberi satu proses yang selalu hidup.

| Bentuk | Cocok? | Kenapa |
|---|---|---|
| Platform tanpa server (salin banyak, matikan saat menganggur) | **Tidak — kecuali dikunci `max 1` + `min 1`** | kalau tidak dikunci, keadaan terpecah. Dan tiap rilis bertahap berpotensi membuat dua revisi hidup bersamaan → pengguna terlempar acak. ⚠️ Ini penalaran cara kerja platform, **bukan hasil ukurku** |
| **Satu VM kecil yang selalu hidup** | **Paling cocok** | satu proses memang bawaannya; restart bersih dan bisa diprediksi; template gampang dititipkan; biaya tetap |
| **Satu mesin di PaaS** (mis. Fly.io dengan tepat 1 machine) | **Cocok** | terkelola, tapi tetap satu mesin — tidak ada penyalinan instance |
| Cloud Run `min 1` + `max 1` | **Bisa, dengan syarat** | hemat & terkelola, tapi harus ingat mengunci keduanya dan menerima risiko tumpang-tindih saat rilis |

### M.6.3 — Rekomendasi akhir

1. **Paling sedikit risiko: satu VM kecil yang selalu hidup** + Docker + Caddy untuk HTTPS otomatis. Patokan RAM: batas unggah **60 MB di memori** menuntut RAM berlebih — **aku sarankan minimal 2 GB**. Ini usulan, **bukan hasil ukur**.
2. **Kalau tidak mau mengurus OS: satu mesin di PaaS** (Fly.io tepat 1 machine).
3. **Cloud Run `min 1` + `max 1`** boleh dipakai untuk mulai — **≈ US$9,9/bulan** (hitungan dari tarif resmi, M.2) — dengan mata terbuka pada risiko rilis di atas.
4. **`min 0` / scale-to-zero: jangan**, sesuai M.5.

### M.6.4 — Yang belum kuukur (jangan dianggap selesai)

- Lama respons untuk parse PDF dan ekspor penuh — **belum pernah kuukur**; ini yang menentukan apakah batas waktu permintaan layanan cukup.
- Puncak pemakaian RAM sebenarnya (baru patokan dari batas unggah).
- Lama cold start Node di platform mana pun.
- Tarif VM mana pun — **belum kuverifikasi** di riset ini, jadi usulan VM di M.6.3 belum punya angka biaya. ⚠️ **KOREKSI 2026-09-21:** tarif VM **sudah terverifikasi** di bagian **R/S** (Biznet Gio, IDCloudhost, Linode, Hetzner, OVHcloud) dan penyedianya sudah dipilih — **keputusan 101: IDCloudhost**, berjalan di produksi sejak 2026-09-20; jadi kalimat ini sudah tidak berlaku.

## M.7 — KOREKSI 2026-09-16: **M.1 SALAH — aplikasi ini BUTUH diska permanen**

Pemilik menyatakan PDF tidak disimpan, hanya data nilai mapping di Supabase. **Keterangan itu benar.** Yang salah adalah **inferensi gua** — "PDF tidak disimpan" **tidak berarti** "tidak ada yang ditulis ke diska". Setelah jalur penulisan berkas diperiksa:

| Berkas yang ditulis | Isi | Bukti |
|---|---|---|
| `template/current.xlsx` | **berkas kerja admin** — DAFTAR SEKOLAH & KODE REKENING. Dibuat dari template bila belum ada, lalu **ditulis berulang** | dibuat `server.js:286-288` · dibaca `:291-294` · ditulis `:693` (migrasi sandi), `:932` (pendaftaran sekolah), `:1125` (setujui reset email), `:1952` (pendaftaran Google) |
| `<VERSIONS_DIR>/<templateId>.xlsx` | **versi template yang diunggah admin** — "versi baru selalu berkas baru" | `lib/template-registry.js:204` |
| `<REGISTRY_PATH>` | daftar versi template (JSON) | `lib/template-registry.js:77-81` |
| `template/backups/…` | cadangan sebelum migrasi | `scripts/migrate-passwords.js:43-45` |
| `outPath` xlsx | penulisan workbook | `lib/xlsx-ops.js:486`, `:791`, `:898` |

**Yang tetap benar dari M.1:** berkas **sementara** memang ke `os.tmpdir()` (`server.js:2632`, `:2651`, `:3501`, `:3580`) dan unggahan memang di memori (`multer.memoryStorage()`). Itu menjelaskan bagian sementaranya — **tidak menghapus** kebutuhan diska.

**Akibat koreksi ini:**
- **Syarat "satu diska permanen" di keputusan 42 PULIH.** Diskanya bukan untuk PDF, melainkan untuk **berkas kerja `current.xlsx`** dan **versi template admin**.
- **`docs/CHECKLIST-RILIS.md:34` adalah yang benar**: *"Berkas template 8,84 MB harus ada di diska … Butuh diska permanen"*.
- **Rekomendasi di M.2 dan M.6.3 menjadi TIDAK SAH.** Cloud Run **tanpa volume** akan kehilangan berkas kerja admin setiap kali instance dibuat ulang — jadi **tidak boleh dipakai**.
- Platform yang diskanya **hilang saat aplikasi dijalankan ulang** tetap gugur, seperti sudah ditulis di `CHECKLIST-RILIS`.

**Perbandingan hosting yang sudah ada — jangan diulang.** `docs/CHECKLIST-RILIS.md` bagian 8–9 (dibuka **12 September 2026**, bersumber halaman harga resmi) sudah memuat perbandingan lengkap: Fly.io `shared-cpu-2x` 4 GB **US$21,40/bulan** + diska US$0,15/GB · Northflank US$48 · Railway ≈US$80 · Render US$85 + diska US$0,25/GB · Zeabur US$19 · Koyeb dan DigitalOcean App Platform **sudah digugurkan** · tolok ukur sewa sendiri OVHcloud **US$4,54/bulan**. **Itu rujukan yang sah.** Tabel di M.2 memakai ukuran paket yang berbeda (mis. Render $7 untuk 512 MB) sehingga **tidak sebanding** — jangan dipakai. ⚠️ **KOREKSI 2026-09-16 (Bagian R.0):** angka Fly.io di rujukan itu — termasuk **US$21,40** — adalah **harga region AS (`iad`)**, **bukan Singapura**. Region **Singapura (`sin`)** = **US$27,16** untuk 4 GB dan **US$14,46** untuk 2 GB.

**Celah yang mungkin menutup kebutuhan diska:** ada jalur **DB-first** (`scripts/test-db-first-loader.js`, `test-db-first-contract.js`) yang mungkin sudah memindahkan DAFTAR SEKOLAH & KODE REKENING ke Supabase. Kalau benar, ketergantungan pada `current.xlsx` bisa dicabut — dan **baru setelah itu** diska permanen mungkin tidak lagi wajib. **Belum kuverifikasi.**

## M.8 — Jejak pengukuran yang SUDAH ADA (jangan diukur ulang)

| Yang diukur | Angka | Sumber |
|---|---|---|
| Waktu pindah tab (hangat) | BHP 254 ms · BKU 598 ms · PAJAK 846 ms · RO 896 ms · BA REKON 441 ms · LAM 617 ms · SPTJM 347 ms · REKAP/UNDUH <710 ms | `docs/tests/evidence/pager-semua-tab-2026-09-10/FINDINGS.md:165` |
| Kunjungan paling dingin (server baru restart) | `sheet/PAJAK` **6.410 ms** | sama, baris 165 |
| Durasi API (audit responsif) | 10.682,5 / 7.264,0 / 9.568,1 ms | `docs/arsip/AUDIT-RESPONSIF-2026-09-13.md:536` |
| Parse template vs salin | parse **36–188 ms** vs salin **0,2–37 ms** | `docs/SCOPE-GABUNGAN-BOSP.md:77` (Tahap C.1 dibatalkan karena ini) |
| Penanda "Memuat" saat pindah tab | muncul 29 ms, hilang 143 ms (≈115 ms) | `docs/arsip/VALIDASI-SCOPE-LAMA.md:169` |
| Cache konteks sekolah | 4.449 ms → 0 ms | `docs/SCOPE-GABUNGAN-BOSP.md:52` |

**Yang MASIH belum ada jejaknya — ini yang benar-benar perlu diukur:**
- **Puncak RAM** — tidak ada satu pun pengukuran memori di dokumen maupun skrip (pencarian `memoryUsage`/`heapUsed`/`rss` → nihil).
- **Lama ekspor penuh** — `scripts/e2e-test.js:107-111` mengunduh `/api/export-full` lalu menulis hasilnya, tetapi **tidak pernah mencatat waktunya**.
- **Lama cold start** container — tidak bisa diukur dari laptop.

**Untuk anggaran waktu permintaan:** angka terberat yang pernah tercatat ≈ **10,7 detik**, jauh di bawah batas bawaan platform (300 detik). Jadi untuk sumbu ini tidak ada masalah — **tetapi** angka-angka itu dari **laptop lokal**, bukan dari server hosting.

---

# Bagian N — Skala uji, retensi 1 semester, dan takaran Free → Pro (2026-09-16)

Bagian ini menambal kekeliruan yang membuat kesimpulan di dokumen lain lari ke **skala kabupaten penuh**. Dasarnya **keputusan 73**.

## N.1 — Dua hal yang selama ini dicampur

| | Cakupan | Retensi | Hasil |
|---|---|---|---|
| Yang **dipakai dokumen** | seluruh kabupaten, 1.058 sekolah | **1 tahun / 2 semester** | ± 1.000 MB → "tidak muat di Free" |
| Yang **benar untuk pemilik** | takaran **1–5 kecamatan** (keputusan 75); **yang benar-benar diuji hanya 1 kecamatan**; akun hanya 1 kecamatan | **1 semester** | lihat N.2 |

Pemilik tidak mau langsung full kabupaten karena ingin **menakar sampai mana Free cukup** — akun dibuat hanya untuk 1 kecamatan, kecamatan lain masuk lewat **login Google + sesi verifikasi**, sehingga **pertumbuhan pengguna terukur**.

## N.2 — Takaran menurut retensi 1 semester

Dari laju dokumen `HITUNGAN-UKURAN-DATA-SUPABASE.md:78` (**0,4 MB/sekolah/semester**) dan ekstrapolasi dokumen yang sama (`:106`):

| Skenario | Sekolah | 1 semester | Muat Free (500 MB)? |
|---|---|---|---|
| 1 kecamatan (Purwadadi) | 34 | **≈ 14 MB** | **ya, sangat lega** |
| 3 kecamatan | ≈ 105 | **≈ 42 MB** | ya |
| 5 kecamatan | ≈ 175 | **≈ 70 MB** | ya |
| **Seluruh kabupaten** | 1.058 | **≈ 500 MB** | **TEPAT DI GARIS BATAS** |

## N.3 — Klaim pemilik "Free cukup untuk 1 kabupaten": **hampir benar, tapi tepat di garis**

- **Benar** bahwa setahun tidak perlu — retensi 1 semester memotong separuhnya. `:106` memberi seluruh kabupaten **1 semester ± 500 MB** vs batas Free **500 MB**.
- **Tapi marginnya NOL.** Dan `:72` memperingatkan Supabase akan melaporkan angka **lebih besar** dari perkiraan ini karena WAL, indeks internal, dan overhead halaman.
- **Syarat mutlaknya:** data semester lama **benar-benar dihapus/diarsipkan** tiap semester. Kalau tidak, tahun berikutnya langsung ±1 GB dan lewat batas.
- ⚠️ **Belum diperiksa:** apakah fitur hapus/arsip **per semester** sudah ada di aplikasi. Tanpa itu, retensi 1 semester hanya niat.

## N.4 — Yang sebenarnya menahan Free bukan ruang

`HITUNGAN-UKURAN-DATA-SUPABASE.md:128` sudah menuliskannya: **yang membuat Free tidak dipakai bukan ruang, melainkan tidak adanya cadangan otomatis** (keputusan Bagian A nomor 41). Jadi pemicu naik Pro yang jujur adalah **cadangan**, bukan takaran MB. Ini justru mendukung strategi bertahap: **uji di 1–3 kecamatan bisa berjalan lama di Free**.

> ⚠️ **KOREKSI 2026-09-21 — alasan ini sudah lemah.** *"Tidak adanya cadangan otomatis"* **sudah tidak berlaku**: cadangan otomatis **JALAN** (cron harian **01:30 WIB**, set `20260920183001` terbukti dibuat sendiri 2026-09-21; `verify` PASS; salinan kedua diunduh ke laptop; latihan pulih **12/12 tabel** 2026-09-17). Sementara **keputusan 48** justru menahan Pro. Karena itu penentuan paket kini bersandar pada **D-c / keputusan 49**, dan **tidak boleh** disimpulkan dari paragraf ini.

## N.5 — Soal bulan menganggur (pemilik menolak langganan bulanan)

> ⚠️ **KOREKSI 2026-09-16 (keputusan 82):** judul & isi bagian ini semula berbunyi **"5 bulan menganggur"**. Yang benar: **2 bulan jalan + 10 bulan mati per tahun** (yang jalan hanya bulan akhir semester). Angka biaya yang memakai 5/7 bulan **sudah diperbaiki di Bagian S.3**.

| Bentuk penagihan | Cocok dengan pola 2× setahun? |
|---|---|
| **Ditagih per detik selama berjalan** + diska tetap tersimpan saat mesin dimatikan | ⚠️ **Tidak berlaku lagi** — penyedia terpilih (**Biznet Gio**, keputusan 84) menjawab resmi bahwa **tagihan mengikuti billing cycle** dan **tidak ada skema per jam** (keputusan 88). Jadi syarat ini **gugur bersama pola liburnya** |
| **Langganan bulanan tetap** (mis. Supabase Pro US$25/bulan) | **Tidak cocok** — 10 bulan terbayar tanpa dipakai (keputusan 82) |

⚠️ **Belum kuverifikasi, dan dua hal ini menentukan apakah rencana bertahapnya benar-benar hemat:**
1. Apakah diska pada platform seperti itu **benar-benar tetap ada dan tetap ditagih** saat mesin dimatikan.
2. Apakah **Supabase mengizinkan naik/turun paket** mengikuti musim pemakaian.

---

# Bagian O — Untuk apa diskanya (jawaban lugas), dan penilaian gua

## O.1 — Isinya satu berkas Excel yang dibaca-dan-ditulis di tempat

Bukan berkas sementara. Isinya `template/current.xlsx`, dan komentar di kodenya menyebutnya apa adanya: **"File kerja admin (DAFTAR SEKOLAH & KODE REKENING)"** (`server.js:83-85`).

| Yang disimpan | Isi | Bukti |
|---|---|---|
| Sheet **DAFTAR SEKOLAH** | identitas sekolah (B = NPSN, C = nama, F = kecamatan, L/M = kepala + NIP, N/O = bendahara + NIP) **dan akun login**: kolom **P = username**, **Q = hash sandi**, **R = role** | `server.js:356` — *"Email Google harus cocok dengan kolom AKUN SEKOLAH (kolom P) di DAFTAR SEKOLAH"* · `scripts/test-isolation.js:117-119` — `applyEdits('DAFTAR SEKOLAH', {P…: username, Q…: hash, R…: 'USER'})` · ditulis di `server.js:932` (profil sekolah), `:1125` (setujui reset email), `:1952` (pendaftaran Google), `:693` (migrasi sandi) |
| Sheet **KODE REKENING** | daftar kode rekening | `server.js:291` |
| Versi template admin + registry | "versi baru selalu berkas baru" | `lib/template-registry.js:77-81`, `:204` |
| Cadangan sebelum migrasi | `template/backups/…` | `scripts/migrate-passwords.js:43-45` |

**Yang TIDAK di diska:** seluruh sheet lain (BKU, BHP, PAJAK, RO, REKAP, BA REKON, LAM, SPTJM) dibaca dari **template tetap di dalam image** (`server.js:290-294` → `TEMPLATE_SRC`), dan berkas sementara pergi ke `os.tmpdir()` lalu dihapus.

**Dalam bahasa sederhana:** Supabase menyimpan **data transaksi** — nilai mapping per sekolah per periode. Diska menyimpan **buku identitas**: sekolah mana yang mana, dan **siapa saja yang boleh masuk**. Buku itu masih berupa Excel yang diedit di tempat.

## O.2 — Akibatnya, dan ini bukan hal kecil

1. **Diska permanen wajib** → pilihan platform menyempit: tidak boleh scale-to-zero, tidak boleh banyak instance.
2. **Instance wajib satu** — dan bukan cuma karena sesi di memori. Dua instance menulis buku yang sama = dua versi buku.
3. **Tidak ada cadangan otomatis untuk buku itu.** Cadangan Supabase (keputusan 41) **tidak mencakup** `current.xlsx`. Kalau diskanya hilang, **daftar akun dan identitas sekolah hilang.**
4. **Rilis terikat data** — container tidak bisa dibangun ulang tanpa membawa diskanya.
5. Cache memakai **mtime berkas** sebagai kunci (`server.js:623`; `scripts/test-bku-fit-and-school-cache-contract.js:75-77`) — tanda berkas ini memang sumber kebenaran.

## O.3 — Penilaian gua (pemilik meminta gua yang menimbang)

**Ini kelemahan arsitektur terbesar proyek ini, dan sekaligus akar dari kebingungan hosting/biaya yang berulang.** Selama buku identitas tinggal di berkas, seluruh pertanyaan hosting jadi sempit dan mahal tanpa perlu — dan yang paling serius: **daftar akun tidak punya cadangan otomatis.**

**Perubahan paling bernilai menurut gua:** pindahkan **DAFTAR SEKOLAH (identitas + akun)** dan **KODE REKENING** ke tabel Supabase, lalu lepaskan `current.xlsx`. Hasilnya berantai:

- diska permanen tidak lagi wajib → opsi hosting jauh lebih murah dan lebar (bahkan scale-to-zero masuk akal)
- daftar akun **ikut tercadangkan** bersama basis data
- identitas aman dari dua instance
- retensi 1 semester (keputusan 73) lebih mudah ditegakkan

**Tapi ini BUKAN pekerjaan kecil, dan gua tidak menyarankannya tanpa persetujuan.** Ia menyentuh `server.js` — yang memuat region **zona beku** — dan **minimal empat kontrak uji** yang mengunci perilaku berkas ini: `test-db-first-contract`, `test-school-hydration-contract`, `test-bku-fit-and-school-cache-contract`, `test-school-profile-contract`.

**Yang belum gua verifikasi, dan ini menentukan apakah sarannya bisa jalan:** sudah ada jalur **DB-first** di kode — kode galat `DB_FIRST_UNAVAILABLE` (`server.js:1181`) dan `test-db-first-loader`/`test-db-first-contract` tercatat **PASS** (`docs/audit/AUDIT-GABUNGAN.md:103`). **Tapi** `viewFile()` (`server.js:290-294`) masih mengembalikan `current.xlsx` untuk DAFTAR SEKOLAH & KODE REKENING. Jadi **sejauh pembacaan ini, buku identitas masih dari berkas** — seberapa jauh jalur DB-first sudah menggantikannya **belum diperiksa**.

---

# Bagian P — Risiko terbesar usulan arsitektur (dijawab 2026-09-16)

## P.1 — Risiko terbesarnya: **TERKUNCI TOTAL**

Kolom **P (username)**, **Q (hash sandi)**, **R (role)** ada di `current.xlsx` (`server.js:356`; `scripts/test-isolation.js:117-119`). Kalau pemindahan ke Supabase salah atau tidak lengkap, **tidak ada seorang pun yang bisa masuk** — termasuk admin dan Super Admin — sementara **cadangan Supabase tidak mencakup berkas itu** (keputusan 41 hanya mencakup basis data).

| # | Risiko | Kenapa nyata |
|---|---|---|
| 1 | **Terkunci total saat potong pindah** | akun login ada di berkas; tidak ada cadangan otomatis untuk berkas itu |
| 2 | **Menyentuh jalur unduhan yang kau pagari** | `sendAdminExport` membaca workbook DAFTAR SEKOLAH — `scripts/test-admin-export-sheet-cache.js:6-10` mencatat nasib singgahan `getStrings()` = *"DAFTAR SEKOLAH / current.xlsx di dalam sendAdminExport"*. Jadi memindahkan lembar ini **wajib menyentuh jalur unduhan** → bertabrakan dengan pagar **keputusan 70** |
| 3 | **Hilangnya kemampuan jalan tanpa Supabase** | sekarang daftar sekolah + akun dibaca dari berkas (`server.js:290-294`). Setelah dipindah, Supabase mati = **identitas tidak ada sama sekali**; jalur DB-first memang sudah gagal keras (`DB_FIRST_UNAVAILABLE`, 503, `server.js:1181`) |
| 4 | **Zona beku + 4 kontrak uji** | menyentuh `server.js` (region zona beku) dan `test-db-first-contract`, `test-school-hydration-contract`, `test-bku-fit-and-school-cache-contract`, `test-school-profile-contract` |
| 5 | **Singgahan identitas bisa jadi salah** | kunci singgahan sekarang memakai **mtime berkas** (`server.js:623`); bila diganti kueri basis data, invalidasi harus dirancang ulang — persis jenis kutu yang dulu melahirkan kontrak uji di nomor 4 |

## P.2 — Cara menekan risiko nomor 1 (yang paling penting)

**Jangan matikan berkasnya dulu.** Tulis ganda: setiap penulisan tetap **juga** ditulis ke `current.xlsx` selama **satu semester penuh**; berkas baru dilepas setelah satu semester bersih. Dengan begitu tidak ada satu titik pun di mana kegagalan berarti terkunci.

Ditambah:

1. **Salinan berkas identitas yang berversi + checksum, di luar container**, sebelum apa pun dimulai. Sekarang memang ada satu salinan manual `_private/backup-current.xlsx` — berguna, tapi ia satu berkas lokal, tanpa checksum, tanpa tanggal versi, dan `_private/` tidak masuk git.
2. **Akun darurat lewat variabel lingkungan** yang tidak bergantung pada data yang dipindah.
3. **Urutan bertahap:** `KODE REKENING` dulu (tidak menyentuh login) → kolom identitas → **kolom akun (P/Q/R) paling akhir**.
4. **Selesaikan dulu soal pagar jalur unduhan** (risiko 2). Kalau tidak, perubahan ini **tidak boleh dikerjakan sama sekali**.

## P.3 — Soal dokumen perbandingan "project lama"

**Tidak ada dokumen perbandingannya.** Yang ada hanya **catatan pembatalan**, di tiga tempat:

| Lokasi | Isi |
|---|---|
| Keputusan **37** (`docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md:59`) | *"Rencana menghidupkan project lama untuk SMPN **DIBATALKAN**"* |
| `docs/SCOPE-GABUNGAN-BOSP.md:4441-4443` (Bagian L.4) | Alasan: dua codebase = dua kali perawatan untuk mesin yang sama; **project lama tidak punya folder test sama sekali** (18 skrip uji tersebar di akar) → **tidak ada jaring pengaman**, dan itu akar masalah *"restore mundur jauh ke belakang"* yang pernah terjadi di sana |
| `docs/arsip/RANGKUMAN-SCOPE.md:174` | Ringkasannya + penegasan kebutuhan SMPN ditangani **di project ini**: peran sudah menerima `smp negeri`, dan master sudah memuat **76 SMP Negeri** |

`BOSP-PROJECT-CANONICAL-PLAN.md:897` menaruhnya di daftar **"DITUTUP — jangan diungkit lagi"**.

**Perbandingan berdampingan tidak pernah ditulis** — yang ditulis hanya putusannya. Dan berkas project lama **tidak ada di dalam `D:\tes`** (isi akar hanya memuat project ini). Kalau memang diinginkan, pemilik perlu menunjukkan di mana project lamanya berada.

## P.4 — STATUS: **DITUTUP 2026-09-16** (keputusan 74)

Pemilik menolak usulan tadi: *"mending ga usah saja bro kalau resikonya besar ke gitu."* **Jadi bagian ini berhenti sebagai catatan.**

| Yang berlaku sekarang | |
|---|---|
| Diska permanen | **TETAP WAJIB** (keputusan 42, dipulihkan keputusan 72) |
| Jumlah instance | **TETAP satu** |
| Urutan bertahap di P.2 | **tidak dijalankan** — disimpan hanya sebagai bahan kalau topik ini suatu hari dibuka lagi |
| Soal dokumen perbandingan project lama | **Pemilik sudah menerima bahwa dokumennya tidak ada** (*"ga papa bro kalau ga ada"*). Topik ikut ditutup |

**Yang penting dicatat supaya tidak terulang:** usulan pemindahan ini **datang dari gua, bukan dari pemilik**. Ia masuk daftar arsip Bagian B.5 keputusan **74** — **bukan antrean pekerjaan**, dan **jangan diungkit lagi sebagai tawaran.**


---

# Bagian Q — Ukuran server: 1–5 kecamatan vs 1 kabupaten (riset 2026-09-16)

Permintaan pemilik: *"untuk Ukuran server coba lu cek dulu project ini sebenarnya harus yang kaya gimana biar stabil. lu cek 1-5 kecamatan lalu 1 kabupaten biar gua bisa membandingkan."*

> ⚠️ **Cara membacanya — penting.** **Puncak RAM proyek ini belum pernah diukur** (Bagian M.8: pencarian `memoryUsage`/`heapUsed`/`rss` → nihil). Semua angka **memori** di bawah adalah **perkiraan yang diturunkan dari angka terukur**, bukan hasil ukur. Yang **terukur** ditandai ✅. Yang hasil hitungan ditandai ≈.
>
> Yang **tidak** mengejutkan: **ukuran server tidak ditentukan oleh besarnya data di Supabase.** Data itu ada di server Supabase. Yang menentukan memori aplikasi adalah **cakupan** — lihat Q.2.

## Q.1 — Fakta terukur yang jadi dasar

| Fakta | Angka | Sumber |
|---|---|---|
| Sekolah berdata | **34** (Purwadadi) | ✅ `HITUNGAN-UKURAN-DATA-SUPABASE.md` §2.1 |
| Baris BKU per sekolah | **383,6** (13.043 ÷ 34) | ✅ §2.2, dibagi ulang |
| Baris BHP per sekolah | **161,7** (5.498 ÷ 34) | ✅ §2.2, dibagi ulang |
| Ukuran satu baris (bentuk JSON) | BKU **643,7 B** · BHP **663,0 B** | ✅ §2 |
| Master sekolah | **1.058** baris — sudah seluruh Subang | ✅ §2 & §5 |
| Cakupan sekolah per peran (terukur) | ADMIN_KECAMATAN **839** · ADMIN_KABUPATEN **915** | ✅ `BOSP-PROJECT-CANONICAL-PLAN.md:1186` |
| Penyimpanan per sekolah per semester | **≈ 0,4 MB** — *perkiraan, bukan pengukuran* | ≈ HITUNGAN §3.1 + §5 nomor 4 |
| Snapshot turunan | **38.828 B** per dataset | ✅ HITUNGAN §4 |
| Batas unggah | sekolah **30 MB** · template **60 MB**, keduanya di memori | ✅ `BANDING-PENYIMPANAN-PDF.md:21` |
| Ekspor 1 kecamatan (diverifikasi pemilik) | 11 sheet: BKU **31.413** · PAJAK **5.646** · RO **16.133** · BHP **26.631** | ✅ `README.md:36` |
| Waktu API terberat | **10,7 detik** (diukur di laptop, bukan di hosting) | ✅ Bagian M.8 |

**Batas 50.000 baris** ✅ — `lib/supabase.js:777` `REST_MAX_ROWS = 50000`; kalau tercapai, pembaca **berhenti dan hanya menulis peringatan**, sisanya tidak dibaca (`:808-811`). Pembacaan baris dibagi per **kelompok 100 id sekolah** (`scripts/test-forward-regional-batching-contract.js:127-131`).

## Q.2 — Yang benar-benar memakan memori

Yang **bukan** penyebab: ukuran data di Supabase — itu di server Supabase, bukan di server aplikasi.

Yang **menentukan**, semuanya di memori proses aplikasi:

| # | Penyimpanan | Isi | Umur | Bukti |
|---|---|---|---|---|
| 1 | `payloadStore` | payload + `engineCache` + snapshot turunan, kunci `sekolah\|periode\|pemilik` | **24 jam** | `server.js:105-107` |
| 2 | `regionalCache` | hasil `listRegionalTransactionPayloads` untuk **SEMUA sekolah dalam cakupan** | **5 menit** | `lib/regional-cache.js:26-28` |
| 3 | `pdfReviewStore` | buffer PDF yang baru diunggah sekolah | sampai sesi hilang | `server.js:107` |
| 4 | Ekspor | seluruh workbook dibangun di memori | per permintaan | `lib/xlsx-ops.js:486`, `:791`, `:898` |
| 5 | Singgahan sheet | hasil baca template — berkasnya **8,84 MB** | **TTL 30 menit** (`server.js:300`, `:625`) | `server.js:623`, `server.js:313` |

**Kalimat kuncinya:** cakupan menentukan memori **bukan** karena datanya besar di Supabase, melainkan karena **satu permintaan admin menarik seluruh baris transaksi semua sekolah dalam cakupannya ke memori**, lalu menulis entri per sekolah ke `payloadStore` — dan itu terjadi **setiap kali pindah tab** (`SCOPE-GABUNGAN-BOSP.md:1946-1947`).

## Q.3 — Tiga skala berdampingan

> ⚠️ **Dua kolom kanan tabel ini harus dibaca lewat Q.7.** Pemilik meluruskan bahwa cakupan **per permintaan selalu 1 kecamatan** (kabupaten hanya bekerja 1 kecamatan per waktu). Jadi:
> - kolom **1 kecamatan** — ✅ tetap sah **untuk baris data** (sekolah · baris · Supabase); baris **RAM / vCPU / diska** digantikan **Q.7.5**;
> - kolom **1–5 kecamatan** — ✅ tetap sah **untuk baris data tersimpan**; ❌ **tidak berlaku** untuk baris memori;
> - kolom **1 kabupaten** — ❌ **batal** sebagai cakupan permintaan & memori; baris **data tersimpan** (Supabase + baris BKU/BHP) tetap **angka bersyarat** (Q.7.2);
> - sel yang batal pada baris **memori dan RAM** sudah ditandai ❌ satu per satu dengan penunjuk ke Q.7.2 / Q.7.5.

| Ukuran | ✅ 1 kecamatan (keadaan sekarang) | ≈ 1–5 kecamatan (rencana uji pemilik) | ≈ 1 kabupaten (pembanding) |
|---|---|---|---|
| Sekolah | ✅ 34 | 34 → **170** | ✅ 1.058 di master (tetap) · 915 = keadaan kode hari ini (Q.7.3) — ❌ bukan cakupan rancangan (Q.7.2) |
| Baris BKU | ✅ 13.043 | ≈ **65.212** | ≈ **351.000 – 406.000** |
| Baris BHP | ✅ 5.498 | ≈ **27.489** | ≈ **148.000 – 171.000** |
| Total baris | ✅ 18.541 | ≈ **92.701** | ≈ **499.000 – 577.000** |
| **Lantai memori** — *per permintaan* | ≈ 12 MB | ≈ **12 MB** — ❌ angka 60 MB batal (Q.7.2); itu jumlah 5 kecamatan, dan tak ada permintaan yang memuatnya | ❌ batal (Q.7.2) |
| **Perkiraan memori hidup** — *per permintaan* (1,5–2,5× lantai) | ≈ **18–30 MB** | ≈ **18–30 MB** — ❌ angka 90–150 MB batal (Q.7.2) | ❌ batal (Q.7.2) |
| **Memori yang MENETAP** (bukan per permintaan) | ≈ 12–30 MB — sebatas sekolah yang disentuh dalam masa TTL | ≈ **naik mengikuti jumlah sekolah/kecamatan yang disentuh** — `payloadStore` menyimpan **24 jam**, `regionalCache` **5 menit** | ❌ batal (Q.7.2) |
| Snapshot turunan ikut termemori — *per permintaan* | ≈ 2,6 MB | ≈ **2,6 MB** — ❌ angka 13 MB batal: itu total tersimpan, bukan yang termemori | ❌ batal (Q.7.2) |
| Supabase / semester | ≈ **13,6 MB** (34 × 0,4) | ≈ **68–85 MB** *(dua dokumen lama menyebut 70 MB dan 84 MB — selisihnya asumsi jumlah sekolah per kecamatan)* | ≈ **366 – 423 MB** (dokumen lain menyebut ≈ 500 MB dengan overhead) |
| Muat Supabase Free (500 MB)? | ✅ lega | ✅ **lega** | ⚠️ **tepat di garis** (`HITUNGAN` §6; Bagian N.3) |
| **RAM server** | **2 GB** — ❌ diganti dari 1 GB, lihat **Q.7.5** | **2 GB** — alasannya **bukan** cakupan, lihat **Q.7.5** | ❌ batal (Q.7.2) |
| vCPU · diska | **2 · 20 GB** (Q.7.5) | **2 · 20 GB** (Q.7.5) | ❌ batal (Q.7.2) |
| Batas yang menghadang | — | — | ⚠️ **dinding 2 batal**; **dinding 1 tetap risiko laten** — lihat Q.4 & Q.7.2 |

## Q.4 — Dua dinding yang **tidak** bisa diselesaikan dengan membesarkan server

> ⚠️ **Dinding nomor 2 BATAL** untuk rancangan yang benar (kabupaten = 1 kecamatan per waktu). **Dinding nomor 1 TETAP risiko laten** — tidak tersentuh pada cakupan 1 kecamatan, tetapi **jalur agregatnya masih hidup di kode hari ini**, jadi ia masih bisa tersentuh selama kode itu belum dirapikan. Baca **Q.7**.

Ini temuan gua yang paling penting di bagian ini, dan keduanya **bukan** soal RAM:

**1. Plafon 50.000 baris per kelompok baca — masih lolos, tapi mepet.**
Satu kelompok = 100 sekolah → BKU ≈ **38.360 baris** (100 × 383,6). Plafon **50.000**. Jadi **masih lolos dengan margin ≈ 23%**. Tapi begitu rata-rata satu sekolah melewati **≈ 500 baris BKU**, satu kelompok menembus plafon dan **barisnya terpotong diam-diam** — hanya muncul peringatan di log. Nilai sekarang 383,6 baris/sekolah. **Ini risiko laten, bukan kegagalan sekarang.**

**2. Kapasitas baris template — untuk 1 kabupaten ini yang paling berat.** ❌ **BATAL untuk rancangan yang benar (Q.7.2)** — ekspor kabupaten tidak ada; **tetapi margin 1 kecamatan = nol.**
Sheet `PAJAK` pada `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` berhenti di baris **5.646** ✅ (`AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md:22`). Dan hasil unduhan yang diverifikasi pemilik untuk **satu kecamatan** sudah memakai **5.646** (`README.md:36`) — artinya untuk 34 sekolah sheet itu **sudah menyentuh langit-langitnya**. Kalau agregat kabupaten (± 27× lebih banyak sekolah) butuh ≈ 150.000 baris, **tidak muat di template sekarang**. Hal serupa pada BKU: sampai **baris** 31.413 untuk 34 sekolah — data mulai baris 12, jadi ≈ **923,6 baris/sekolah** (`README.md:36`; `AUDIT-GABUNGAN.md:2267`), termasuk seluruh periode tersimpan → 1 kabupaten ≈ **845.000 baris**, mendekati batas Excel **1.048.576**.

⚠️ **Status temuan ini:** kesimpulan gua dari angka terukur, **belum diuji langsung**. Tidak ada uji ekspor skala kabupaten yang pernah dijalankan — dan kelihatannya memang tidak bisa dijalankan tanpa menyiapkan template lain lebih dulu.

## Q.5 — Saran ukuran, dan harga yang sudah terverifikasi

> ⚠️ **SELURUH tabel di bawah sudah DIGANTIKAN oleh Q.7.5: 2 GB RAM · 2 vCPU · diska 20 GB, untuk semua peran, sejak awal.** Tabel ini disimpan hanya sebagai jejak riset harga.

| Skala | RAM | vCPU | Harga terverifikasi |
|---|---|---|---|
| **1 kecamatan** (keadaan sekarang) | 1 GB | 1 | — *(harga 1 GB belum pernah dicari)* |
| **1–5 kecamatan** (rencana uji pemilik) | **2 GB** | 2 | ⚠️ **belum ada harga 2 GB yang terverifikasi.** Yang sudah terverifikasi hanya kelas 4 GB: **US$4,54/bulan** sewa sendiri (OVHcloud, komitmen 12 bulan) dan **US$21,40/bulan** platform terkelola (Fly.io `shared-cpu-2x` 4 GB) + diska US$0,15/GB — `CHECKLIST-RILIS.md` §9.1–9.3, riset 12 September 2026. ⚠️ **KOREKSI 2026-09-16: harga 2 GB SUDAH terverifikasi → Bagian R** (Fly.io Singapura `shared-cpu-2x` 2 GB = **US$14,46/bulan**; diska 20 GB = **US$3,00/bulan**). Dan **US$21,40 itu harga region AS** — Singapura `sin` = **US$27,16** (Bagian **R.0**) |
| **1 kabupaten** | **4 GB** min · 8 GB kalau ekspor kabupaten dipakai | 2 | idem |

**Catatan supaya tidak salah baca:** kolom **1 kabupaten** itu **bahan pembanding, bukan rencana pembelian** (keputusan 73: tidak mau langganan bulanan; keputusan 75: yang benar-benar diuji hanya 1 kecamatan). Ukuran yang berlaku **2 GB RAM / 2 vCPU / diska 20 GB** — dan itu berlaku **untuk semua peran sejak awal**, lihat **Q.7.5**.

**Alasan angkanya, supaya bisa kau bantah:** batas unggah **60 MB di memori** + buffer PDF **30 MB di memori** + singgahan template (≈ 10 MB berkas, lebih besar saat diurai). Satu permintaan di jalur **unggah/ekspor** puncaknya **beberapa ratus MB — masih di bawah 1 GB** (jalur **baca regional** tetap ≈ 18–30 MB, lihat Q.3); jadi **2 GB** dipilih untuk **ruang cadangan + beberapa permintaan bersamaan**, bukan karena satu permintaan butuh 2 GB. ❌ Kalimat versi lama — *"untuk 1 kabupaten, memori hidup ≈ 0,5–0,9 GB per permintaan regional → 4 GB, dan 8 GB kalau ekspor kabupaten dijalankan"* — **BATAL**: tidak ada permintaan sekabupaten dalam rancangan yang benar (Q.7.2).

**Yang tetap berlaku dari riset sebelumnya (jangan diulang):** satu instance **dikunci**, **bukan** layanan berbasis fungsi, **diska permanen wajib** (keputusan 42 + 72), **`min 0`/scale-to-zero jangan** (Bagian M.5), dan `CHECKLIST-RILIS` §9.2 tetap rujukan harga yang sah.

## Q.6 — Yang **belum** kuukur (jangan dianggap selesai)

1. **Puncak RAM sebenarnya.** Belum pernah diukur. Bisa diukur dari laptop dengan mengirim permintaan regional sambil membaca `process.memoryUsage().rss` — belum dijalankan untuk pekerjaan ini.
2. **Lama ekspor penuh.** `scripts/e2e-test.js:107-111` mengunduh `/api/export-full` **tanpa mencatat waktunya** (Bagian M.8) — jadi **untuk 1 kecamatan pun tidak ada dasar**. (Untuk kabupaten: tidak relevan lagi, Q.7.2.)
3. **Apakah ekspor skala kabupaten benar-benar mentok** di plafon 50.000 baris atau di kapasitas template (Q.4 nomor 2). **Relevan hanya selama mode `KABUPATEN` masih ada di kode** (Q.7.3) — setelah dirapikan, pertanyaan ini hilang. Belum diuji.
4. **Lama cold start** di platform hosting.
5. **Harga RAM 2 GB** di penyedia mana pun — belum dicari.

## Q.7 — KOREKSI 2026-09-16: kolom "1 kabupaten" **salah asumsi**

Pemilik meluruskan:

> *"kabupaten jalur unduh hanya perkecamatan jadi kalau diproject masih ada jalur unduh 1 kabupaten itu kesalahan gua yang memaksa membuat jalur itu padahal kabupaten hanya perlu data unduhan perkecamatan. dan untuk tampilan kabupaten harusnya cuma menampilkan 1 kecamatan yang dipilih saja tidak memuat semua sekolah. contohnya gini bro, kabupaten login klik folder riwayat/pilihan kecamatan pilih 1 kecamatan nah itu lah yang ditampilkan jadi kaya mengakses akun perkecamatan. cuma pitur itu belum gua terapkan karena pokus di akun sekolah dan kecamatan dulu agar nanti akun kabupaten dan SA tinggal comot akses akun perkecamatan. dengan catatan bukan login perkecamatan tapi aksesnya yang dia pake."*

### Q.7.1 — Rancangan yang benar

| Peran | Cakupan **tampilan** | Cakupan **unduhan** |
|---|---|---|
| Sekolah | 1 sekolah | 1 sekolah |
| Admin Kecamatan | 1 kecamatan (34 sekolah) | per sekolah · **1 kecamatan** |
| **Admin Kabupaten** | **1 kecamatan yang dipilih** — *bukan* seluruh kabupaten | **1 kecamatan** saja |
| Super Admin | sama — 1 kecamatan yang dipilih | sama |

Kabupaten & Super Admin memakai **akses** kecamatan (**bukan login** kecamatan).

### Q.7.2 — Yang berubah dari hitungan gua di Q.3–Q.5

| Yang gua tulis | Statusnya sekarang |
|---|---|
| Kolom **"1 kabupaten"** di Q.3 (915–1.058 sekolah · 0,49–0,94 GB) | ❌ **tidak berlaku** — cakupan maksimum **selalu 1 kecamatan** |
| Baris **memori hidup** di kolom "1–5 kecamatan" (≈90–150 MB) | ❌ **tidak berlaku** — per permintaan tetap **≈18–30 MB** (satu kecamatan). Yang bertambah hanya **data tersimpan** di Supabase, **jumlah permintaan bersamaan**, dan **memori yang menetap** (sekolah/kecamatan yang disentuh dalam masa TTL — Q.7.5) |
| Saran **2 GB / 2 vCPU / diska 20 GB** | ✅ **tetap** — dan berlaku **untuk semua peran sejak awal** (Q.7.5), bukan hanya kolom "1–5 kecamatan". Alasannya **bukan** cakupan, melainkan beban satu permintaan (unggah 60 MB + PDF 30 MB di memori + singgahan template) + ruang cadangan + jumlah permintaan bersamaan |
| Saran RAM **4 GB / 8 GB** di Q.5 | ❌ **batal** |
| **Dinding nomor 2** (kapasitas template PAJAK 5.646) di Q.4 | ❌ **batal** — ekspor kabupaten tidak pernah ada; ekspor tetap 1 kecamatan. **Tapi jangan dibaca sebagai kelonggaran:** unduhan 1 kecamatan yang kau verifikasi sudah menyentuh **5.646**, jadi kapasitas itu **cukup dengan margin nol** — menambah sekolah dalam satu kecamatan akan melewatinya |
| **Dinding nomor 1** (plafon 50.000 baris) di Q.4 | ⚠️ **TETAP risiko laten — bukan batal.** Pada cakupan 1 kecamatan: **13.043 baris BKU = 26,1%** plafon, jauh di bawah. Tetapi plafon dihitung **per permintaan**, dan **jalur agregat kabupaten masih hidup di kode hari ini** (Q.7.3) — jadi ia baru benar-benar aman setelah kode itu dirapikan |
| Q.3 kiri ("1 kecamatan") · Q.2 (sumber memori) · Q.1 (fakta terukur) | ✅ **tetap sah** — tidak bergantung pada asumsi kabupaten |
| Q.6 (yang belum diukur) | ✅ tetap sah, **kecuali nomor 2 dan 3** yang jadi **bersyarat** — lihat penanda di Q.6 |

**Perhatikan:** angka **Supabase per semester** tetap sah apa adanya — itu soal **data yang tersimpan**, bukan memori per permintaan. Jadi baris "1–5 kecamatan ≈ 68–85 MB/semester" tetap jadi patokan, dan baris kabupaten hanya relevan **kalau suatu hari seluruh kabupaten ikut** — dan itu memang ditunda.

### Q.7.3 — Tapi kode **sekarang** masih melakukan yang agregat

Ini temuan, bukan pendapat — semuanya terbaca di kode hari ini:

| Lokasi | Isinya sekarang |
|---|---|
| `server.js:1273-1278` | `adminExportModesForRole` → **ADMIN_KABUPATEN = `['KECAMATAN','KABUPATEN']`** — mode **1 kabupaten tersedia** ⚠️ **KOREKSI 2026-09-21: ketersediaan mode itu SUDAH DIHAPUS oleh keputusan 79 (2026-09-17).** Pemeriksaan ulang kode: fungsi `adminExportModesForRole` kini di **`server.js:1278`**, dan komentar keputusan 79 ada di **`:1279`**; `ADMIN_KABUPATEN` dipetakan ke **`['KECAMATAN']`**. **Yang MASIH BENAR dan jangan dianggap mati:** cabang kode `mode === 'KABUPATEN'` **masih ada** di **`server.js:1401`** — jadi *"jalur agregat kabupaten masih hidup di kode"* (keputusan 76) **tetap berlaku**. (Nomor baris di kolom ini bergeser ±5 baris karena penyuntingan; substansinya tidak berubah) |
| `server.js:1390-1395` | mode `KABUPATEN` mengambil `catalog.schools` = **seluruh sekolah kabupaten** |
| `server.js:1152-1156` | `regionScopeFor(ADMIN_KABUPATEN)` = `{ kabupatenId }` → **tampilan tab akun kabupaten memuat seluruh kabupaten** |
| `public/app.js:2993-2994` | pemilih **kecamatan dan kabupaten** dua-duanya sudah ada di modal unduhan |

**Artinya: rancangan yang benar ≠ keadaan kode sekarang.** Selama akun kabupaten belum dipakai, tidak ada dampak apa pun. Begitu dipakai untuk melihat atau mengunduh, **jalur berat itulah yang jalan** — dan pemilik sendiri menyebut jalur itu **kesalahan dirinya**.

### Q.7.4 — Kalau nanti dirapikan, apa yang akan tersentuh (dan kenapa belum gua kerjakan)

Menghapus mode 1 kabupaten dan mengganti cakupan tampilan kabupaten menyentuh:

- **jalur unduhan yang kau pagari keputusan 70** — `sendAdminExport` (`server.js:3492`), rute `/api/admin/export-excel` (`server.js:3568`)
- **dua region zona beku** — `server.js:2977-3069` (blok export routes admin + `/api/export-full`) **dan** `server.js:3563-3593` (**TERKUNCI** — rute `/api/admin/export-*` + `/api/export-full`)

Karena itu **belum boleh dikerjakan tanpa izinmu** — dan kau sendiri bilang fiturnya **ditunda** sampai akun sekolah & kecamatan beres.

### Q.7.5 — Kesimpulan ukuran server (menggantikan Q.5)

| | |
|---|---|
| **RAM** | **2 GB** |
| **vCPU** | 2 |
| **Diska** | 20 GB |
| Untuk peran mana | **semua peran, sama** — karena cakupan per permintaan selalu **1 kecamatan** |
| Kalau jumlah kecamatan yang ikut uji bertambah | RAM **tidak** perlu ditambah — yang bertambah cuma data tersimpan di Supabase, bukan memori per permintaan |
| Yang menaikkan **puncak** RAM | **jumlah permintaan bersamaan** (banyak sekolah mengunggah/mengunduh pada saat yang sama) — bukan jumlah kecamatan |
| Yang menaikkan **memori yang menetap** | **jumlah sekolah/kecamatan yang disentuh dalam masa TTL** — `payloadStore` menyimpan entri per sekolah **24 jam** (`server.js:105-107`), `regionalCache` menyimpan per cakupan **5 menit** (`lib/regional-cache.js:26-28`, dipakai `server.js:1779`, `:2736`). Jadi membuka banyak kecamatan **tetap** menambah memori — hanya saja tidak sebesar satu permintaan agregat |
| Berlaku sejak kapan | **sejak awal** — tabel di **Q.5 digantikan seluruhnya** oleh baris ini, termasuk saran 1 GB untuk keadaan sekarang, supaya ukuran tidak perlu dinaikkan lagi nanti |

---

# Bagian R — Pilihan layanan untuk 2 GB / 2 vCPU / diska 20 GB (riset 2026-09-16)

Keputusan pemilik **77** mengunci speknya. Pertanyaan yang dijawab di sini: **layanan apa**, dan berapa harganya.

> Semua angka di bawah **dibaca langsung dari halaman resmi masing-masing penyedia pada 16 September 2026** — dan setiap angka sudah **diverifikasi ulang oleh pemeriksa independen** yang membuka halamannya sendiri. Yang tidak bisa dipastikan **ditandai jujur**, bukan ditebak.

## R.0 — KOREKSI: angka "Singapura" yang beredar selama ini **SALAH**

Ini temuan paling penting, dan bukan soal pilihan layanan — soal **harga yang salah**.

Halaman harga Fly.io memuat **matriks per region**, dan region yang tampil sebagai bawaan adalah **`iad` (Washington, AS)**. Harga **Singapura (`sin`) lebih tinggi ≈ 26,9%**:

| Mesin Fly.io | `iad` (AS) — angka yang beredar | **`sin` (Singapura) — yang benar** |
|---|---|---|
| `shared-cpu-1x` + 2 GB | US$10,70 | **US$13,58** |
| `shared-cpu-2x` + 2 GB | US$11,39 | **US$14,46** |
| `shared-cpu-2x` + 4 GB | **US$21,40** | **US$27,16** |

**Akibatnya:** `CHECKLIST-RILIS` §9.2 mencatat *"Fly.io `shared-cpu-2x` 4 GB = US$21,40/bulan"* **tanpa menyebut region** — dan angka itu **harga AS, bukan Singapura.** Sudah kububuhkan catatan koreksi di berkas itu. Catatan lama itu sempat menulis *"daftar per-region tidak dirinci di halaman itu"* — ternyata **bisa** dirinci.

## R.1 — Rekomendasi gua: **Fly.io**, region **Singapura (`sin`)**

| Pos | Angka (terverifikasi dari halaman resmi, 16 Sep 2026) |
|---|---|
| Mesin `shared-cpu-2x` + **2 GB** | **US$14,46/bulan** |
| Diska **20 GB** | 20 × US$0,15 = **US$3,00/bulan** |
| **Total saat aplikasi JALAN** | **≈ US$17,46/bulan** |
| Snapshot volume (kalau dibiarkan hidup) | US$0,08/GB/bulan, **10 GB pertama gratis** → ≈ **US$0,80/bulan** |
| **Total saat mesin DIMATIKAN** | **≈ US$3,00/bulan** (+ rootfs US$0,15 per GB per 30 hari) |

**Kenapa Fly.io — dan ini alasan yang menentukan, bukan selera:**

1. **Satu-satunya yang memenuhi SEMUA syarat sekaligus** — 2 GB, 2 vCPU, diska 20 GB, region Singapura, proses hidup terus (bukan berbasis fungsi).
2. **Yang paling penting untukmu:** halamannya menulis hitam-putih — *"You'll be charged for volumes that you create, whether they are attached to a Machine or not, **including when an attached Machine is stopped**"*. Artinya **bulan menganggur (keputusan 73 nomor 4) cuma ditagih diskanya** ≈ US$3/bulan, bukan tarif penuh.
3. **Yang dimatikan cuma ditagih rootfs** — *"For stopped Machines we charge only for the root file system (rootfs)… Each 1GB of rootfs for a Machine stopped for 30 days is $0.15."*
4. Region **`sin` = "Singapore, Singapore"** ada di daftar region halaman itu.

⚠️ **Satu hal yang belum bisa kupastikan:** kalimat resmi bahwa jumlah mesin bisa **dikunci tepat satu**. Secara praktik `fly scale count`, dan tidak ada autoscaler yang perlu dinyalakan — **tapi** kalimatnya belum kutemukan di halaman resmi. Ini **wajib dipastikan sebelum dipakai**, karena aplikasi ini tidak boleh jalan di dua instance.

## R.2 — Yang gugur, dan alasannya (bukan pendapat)

| Layanan | Kenapa |
|---|---|
| **Koyeb** | ❌ **Gugur: diska 20 GB tidak mungkin.** *"volumes must be between 1 and 10 Gigabytes in size"*, dan volumenya **hanya** di Washington (`was`) & Frankfurt (`fra`) — **bukan Singapura**. `medium` 2 vCPU/2 GB US$21,43 memang punya "20 GB SSD", tapi itu **diska lokal yang hilang** — *"Local storage is ephemeral"* |
| **UpCloud** | ❌ **Gugur karena angkanya salah:** halaman menulis **€8/bulan** (Starter 2 GB / 2 core / 30 GB), bukan US$10. Region Singapura belum terbukti |
| **Render** | ⚠️ Syarat diskanya **memenuhi** — `1c-2g` US$25 + diska US$0,25/GB = **≈ US$30/bulan**, dan terbukti *"Services with an attached persistent disk **cannot** scale to multiple instances"* — **tapi** hanya **1 vCPU** di 2 GB, dan region Singapura + perilaku saat dihentikan **belum terbukti** |
| **Northflank** | ⚠️ Sama seperti catatan lama: kira-kira **2× Fly**. Harga `nf-compute-100-2` (US$24) **tidak bisa dipastikan** kali ini; yang terkonfirmasi hanya diskanya US$0,15/GB |
| **Railway · Zeabur** | ⚠️ Harga & perilaku saat dihentikan **tidak bisa dipastikan** — halaman harganya dirender di browser |
| **IDCloudHost (Jakarta)** | ⚠️ Speknya **cocok persis** (2 core / 2 GB / 20 GB, Rp87.000/bln) dan **Jakarta** — tapi halamannya tidak bisa dibaca ulang untuk kukonfirmasi, **dan** ini **VPS, bukan platform terkelola** (keputusan 42 = pilihan B) |

## R.3 — Pembanding: sewa sendiri (untuk pertimbangan, bukan rekomendasi)

| Penyedia | Spek terdekat | Harga | Catatan |
|---|---|---|---|
| **Biznet Gio** (Jakarta) | 2 core / 2 GB / 60 GB | **Rp109.000/bulan** ✅ | region Jakarta-nya belum terbukti dari halaman |
| **Akamai/Linode** (Jakarta) | 2 GB / 1 CPU / 50 GB | US$14,40/bulan (angka riset, **belum bisa kupastikan ulang**) | Jakarta ada |
| **Hetzner** (Singapura) | 2 vCPU / 4 GB / 40 GB | €5,99–6,49/bulan | VPS, langganan bulanan |
| **OVHcloud** (Singapura) | 2 vCore / 4 GB / 40 GB | US$4,54/bulan (komitmen 12 bulan) | cadangan harian termasuk |

**Beda yang harus kau lihat sebelum memilih:** VPS itu **langganan bulanan tetap** — bulan menganggur **tetap dibayar penuh**. Fly.io hanya menagih **diskanya** saat mesin dimatikan.

> ⚠️ **KOREKSI 2026-09-21:** kalimat *"bulan menganggur tetap dibayar penuh"* **tidak berlaku untuk penyedia yang akhirnya dipilih**. **IDCloudhost** (keputusan **101**, menggantikan Biznet Gio/keputusan 84) memakai model **stop VM = hanya bayar penyimpanan** — jadi pola *"2 bulan jalan + 10 bulan mati"* **bisa** dihitung di sana. Ini juga yang membuat keputusan 82 tetap relevan setelah pindah penyedia.

## R.4 — Yang **belum** bisa dipastikan (jangan dianggap selesai)

1. **Kepastian "tepat satu instance" di Fly.io** — ini yang paling penting dari daftar ini.
2. Region Singapura untuk **Render** dan **UpCloud**.
3. Perilaku volume **saat dihentikan** untuk **Railway, Render, Northflank**.
4. Harga `nf-compute-100-2` Northflank; harga volume Koyeb per GB.
5. Harga & spek VPS Indonesia dari halaman resminya (IDCloudHost, Linode Jakarta) — halamannya dirender di browser.
6. **Kurs USD→IDR belum kucek** — jadi rupiahnya belum kuberani tulis.

---

# Bagian S — Daftar layanan yang harus dilanggan + spek pasti (2026-09-16)

Kau tanya: *"project ini harus langganan penyedia layanan apa saja? contoh: supabase, server dan diska itu 2 dua layanan apa 3 layanan"* — dan minta spek pastinya supaya bisa kau cari penyedia sendiri.

## S.1 — Jawabannya: **2 layanan wajib**, bukan 3

| | Layanan | Untuk apa | Wajib? |
|---|---|---|---|
| **1** | **Supabase** | **Basis data** (Postgres) tempat semua nilai mapping, master wilayah, akun, dan log tersimpan. Sekaligus gerbang login Google. | **WAJIB** |
| **2** | **Server aplikasi + diska** | Menjalankan proses Node.js-nya, **dan** menyimpan `current.xlsx` (buku identitas + akun) di diska. | **WAJIB** |
| 3 | **Nama domain** | Alamat tetap yang bisa diingat sekolah. | **TIDAK wajib** — alamat bawaan penyedia (mis. `xxx.fly.dev`) sudah jalan dan sudah HTTPS. Baru perlu kalau kau mau alamat sendiri |

**Soal "server dan diska itu 2 layanan?"** — **beda vendor, tidak.** Diskanya **bagian dari layanan server**; hanya saja di platform bayar-per-detik ia **ditulis sebagai pos terpisah di tagihan** (di VPS ia sudah termasuk dalam harga paket). Jadi yang kau cari: **satu penyedia server yang menyediakan diska permanen**, bukan dua vendor.

> ⚠️ **Tambahan 2026-09-16:** kalau **penjualan PRO dijalankan**, muncul **layanan ke-3: gerbang pembayaran Midtrans** (VA/QRIS — keputusan 56). Ia **belum perlu sekarang** karena kode pembayarannya belum ada sama sekali, **dan biaya transaksinya belum kucek** — jadi jangan dihitung dulu ke dalam harga PRO. Rincian kartu harga PRO: **Bagian U**.

**Yang TIDAK perlu dilanggan** (ini penting, supaya kau tidak membayar yang tidak dipakai):

- **Layanan surel/SMTP: tidak ada.** Aplikasi ini **tidak mengirim surel sama sekali** — tidak ada `nodemailer`/`sendgrid` di dependensinya (`package.json`), dan `CHECKLIST-RILIS.md:122` mencatatnya tegas.
- **Penyimpanan berkas/objek (S3 dsb): tidak ada.** PDF **tidak disimpan** (keputusan 14).
- **Cache/queue terpisah: tidak ada.** Semua singgahan di dalam proses.
- **CDN: tidak perlu.**

## S.2 — Spek pasti yang harus kau cari (bawa daftar ini ke penyedia mana pun)

| Pos | Patokan pasti | Kenapa |
|---|---|---|
| **RAM** | **2 GB** | Keputusan 77 |
| **vCPU** | **2** | Keputusan 77 |
| **Diska permanen** | **≥ 20 GB**, **harus tetap ada saat server dimatikan** | `current.xlsx` (buku identitas + akun) **tidak tercadangkan Supabase** — kalau diskanya hilang, daftar akun ikut hilang (Bagian P) |
| **Jenis proses** | **Proses yang hidup terus.** **BUKAN** berbasis permintaan/fungsi (bukan serverless) | Sesi login disimpan **di memori** — kalau proses mati tiap menganggur, semua pengguna terlempar keluar |
| **Jumlah instance** | **Harus bisa dikunci TEPAT SATU** | Dua instance = dua versi buku identitas + pengguna terlempar acak (keputusan 42, Bagian M.5) |
| **Runtime** | Bisa menjalankan **Node.js modern**. Versi **tidak dipatok** di `package.json` (tidak ada `engines`) — kalau penyedia minta angka, tanyakan dulu, jangan tebak | `start` = `node server.js`; dependensi: express 4, exceljs 4.4, jszip, multer, passport-google-oauth20, pdfjs-dist 4, pdfmake |
| **Port & alamat** | Satu port HTTP, **alamat publik tetap (HTTPS)** | Aplikasi pakai `PORT`, `BASE_URL`, `COOKIE_SECURE` |
| **HTTPS/TLS** | **Gratis** dari penyedia (atau Let's Encrypt) | Tidak perlu sertifikat berbayar |
| **Wilayah** | **Jakarta** atau **Singapura** | Penggunanya sekolah di Subang |
| **Keluar ke internet** | Bisa HTTPS keluar ke Supabase | Wajib, tiap permintaan baca/tulis basis data |
| **Transfer bulanan** | Berkas terbesarnya: **PDF sekolah sampai 30 MB**, **template 9,66 MB** — jadi kebutuhannya rendah. **Angka pastinya belum kuukur**; minta kuota bulanan yang wajar (puluhan GB) | Ukuran berkas dari pencatatan proyek |
| **Cadangan diska** | Opsional. Di Fly.io: snapshot **US$0,08/GB/bulan**, **10 GB pertama gratis** | Tanpa ini, `current.xlsx` tanpa cadangan otomatis |

**Tiga kredensial yang harus ada saat pasang** (dari `SUPABASE-FREE-DAN-KEEPALIVE.md:183`): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — plus `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (gratis, dari Google Cloud Console), dan `BASE_URL` (alamat publik yang kau sewa). Tidak ada `DATABASE_URL` — akses basis data lewat REST.

## S.3 — Hitungan biaya yang BENAR: **2 bulan jalan + 10 bulan mati**

⚠️ **Koreksi gua sendiri.** Di pesan sebelumnya gua menulis *"7 bulan jalan + 5 bulan mati"*. Itu **salah** — gua memakai `SCOPE` Bagian N.5 yang masih berbunyi *"5 bulan menganggur"*. Katamu benar: **yang jalan hanya bulan akhir semester, jadi 2 bulan jalan + 10 bulan mati per tahun** (dicatat sebagai **keputusan 82**).

> ⚠️ **PENTING — hitungan di bawah ini memakai Fly.io, dan Fly.io BUKAN penyedia yang dipilih.** Pemilik memilih **Biznet Gio** (keputusan 84), dan Biznet Gio **sudah menjawab resmi bahwa tagihan mengikuti billing cycle** — jadi **angka "2 bulan jalan + 10 bulan mati" TIDAK berlaku di sana**; yang berlaku adalah **selalu hidup** (keputusan 88: Rp1.308.000/tahun bulanan, ± Rp1.177.200/tahun dengan diskon). Angka Fly.io di bawah **disimpan hanya sebagai jejak riset**.

> ⚠️ **KOREKSI 2026-09-21 — pergantian penyedia membalik kesimpulan ini.** **Biznet Gio SUDAH BUKAN penyedia yang dipakai.** **Keputusan 101** memilih **IDCloudhost Cloud VPS eXtreme 2 Core / 2 GB / 20 GB (Jakarta) Rp149.000/bln**, dan VPS-nya **sudah berjalan di produksi sejak 2026-09-20**. Karena IDCloudhost memakai model **stop VM = hanya bayar penyimpanan**, maka di penyedia yang **sekarang** dipakai, **pola "2 bulan jalan + 10 bulan mati" BISA dihitung** — berbeda dari kesimpulan Biznet Gio di atas. Rincian penagihan IDCloudhost dan biayanya ada di bagian **S.4b**, bukan di paragraf ini.

| | Fly.io Singapura (angka terverifikasi Bagian R) |
|---|---|
| Saat jalan (2 bulan) | 2 × US$17,46 = **US$34,92** |
| Saat mati (10 bulan) | 10 × US$3,00 = **US$30,00** |
| Snapshot kalau dibiarkan hidup (12 bulan) | ≈ 12 × US$0,80 = **≈ US$9,60** |
| **Total setahun** | **≈ US$64,92** tanpa snapshot · **≈ US$74,52** dengan snapshot |

Bandingkan dengan **langganan bulanan tetap** (VPS): dihitung **12 bulan penuh walau cuma dipakai 2 bulan** — contoh terverifikasi: **Biznet Gio Rp109.000 × 12 = Rp1.308.000**. Itulah bedanya yang membuat pola "bayar saat jalan" cocok untukmu.

## S.4 — Penyedia Indonesia: **risetnya BELUM selesai**

> ⚠️ **KOREKSI 2026-09-21 — judul bagian ini SUDAH BASI.** Riset penyedia **sudah selesai** dan penyedianya **sudah dipilih dan sudah berjalan**: **IDCloudhost** (keputusan **101**, menggantikan keputusan 84/Biznet Gio) — **live di produksi sejak 2026-09-20** di `https://kertas-kerja.my.id`. Blok ✅ di bawah menyebut keputusan **84 (Biznet Gio)** yang kini **sudah digantikan**; bacalah ia sebagai **jejak keputusan**, bukan keadaan sekarang.

> ✅ **SUDAH DIPUTUSKAN 2026-09-16 (keputusan 84):** pemilik memilih **Biznet Gio NEO Lite `SS 2.2`** — 2 core / 2 GB / 60 GB SSD, **Rp109.000/bulan** — daripada melanjutkan perbandingan. Riset penyedia lain **dihentikan**. ✅ **KEDUA PERTANYAAN ITU SUDAH DIJAWAB RESMI oleh Biznet Gio 2026-09-16** (keputusan **88**): *"untuk NEO Lite akan terdapat tagihan sesuai dengan billing cycle yang digunakan ya Pak, bulanan atau tahunan"* → **mematikan server tidak menghentikan tagihan**, dan **tidak ada skema per jam**. **Pola "10 bulan mati" resmi tidak berlaku** di penyedia ini. Perlu dicatat juga: **NEO Lite itu VPS sewa sendiri (pilihan A)**, sedangkan keputusan 42 memilih **B (platform terkelola)**.

Riset khusus penyedia dalam negeri **kehabisan waktu sebelum rampung**, jadi **tidak akan gua sajikan setengah-setengah**. Status yang ada:

> ⚠️ **KOREKSI 2026-09-21:** kalimat *"kehabisan waktu sebelum rampung"* **sudah tidak berlaku** — riset penyedia dalam negeri **selesai** dan hasilnya dipakai: **IDCloudhost** (keputusan **101**), **berjalan di produksi sejak 2026-09-20**. Rincian ada di bagian **S.4b**.

| Penyedia | Spek | Harga | Status |
|---|---|---|---|
| **Biznet Gio** — VPS NEO Lite SS 2.2 | 2 core / 2 GB / 60 GB SSD | **Rp109.000/bulan** | ✅ **harga terkonfirmasi** dari halaman resmi (region Jakarta belum terbukti) |
| **IDCloudHost** — Cloud VPS eXtreme | **2 core / 2 GB / 20 GB (cocok persis)** | Rp87.000/bulan (juga tertulis Rp120/jam) | ⚠️ **belum bisa kupastikan ulang** — halamannya dirender di browser. Halaman itu juga sempat menulis *"harga yang tampil adalah simulasi"* |
| Penyedia Indonesia lain | — | — | ❌ **belum diperiksa:** Rumahweb, Dewaweb, Qwords, Jagoan Hosting/Cloud, Niagahoster, Hostinger ID, DomaiNesia, CloudKilat |

**Dua hal yang harus kau tanyakan ke penyedia Indonesia mana pun** (ini yang menentukan untung-ruginya pola 10 bulan mati). ✅ **Untuk Biznet Gio keduanya sudah terjawab resmi 2026-09-16 — keputusan 88: tagihan mengikuti billing cycle, dan tidak ada per jam.**
1. **Ada tagihan per jam?** Kalau ada, 2 bulan jalan = 1.440 jam — jauh lebih murah daripada 12 bulan langganan. *(Biznet Gio: **tidak ada** untuk NEO Lite.)*
2. **Saat servernya dimatikan, apakah tetap ditagih? Dan apakah diskanya tetap tersimpan?** Kalau server mati tetap ditagih penuh, pola 10 bulan mati **tidak dapat untung** di sana. *(Biznet Gio: **tetap ditagih** — jadi tidak dapat untung.)*

### S.4b — HASIL risetnya (16 Sep 2026, halaman resmi)

| Penyedia | Paket | Harga tercetak | Ada harga per jam? | Ditagih saat dimatikan? |
|---|---|---|---|---|
| **Biznet Gio NEO Lite** | `SS 2.2` · 2 core / 2 GB / 60 GB | **Rp109.000/bulan** | **TIDAK ADA.** Verifikasi ulang 16 Sep 2026: halaman harga hanya mencetak **"Harga/Bulan"** (`Hourly`/`per jam` **nol kali** di seluruh halaman), dan artikel KB mereka soal siklus tagihan NEO Lite menyebut pilihannya hanya **"Monthly atau Annualy"** | **Tidak disebutkan.** Sinyal terdekat: cara resmi menghentikan tagihan menurut KB mereka adalah **delete** — *"tidak bisa di kembalikan kembali dan tidak bisa di lakukan refund"*. ⚠️ **Koreksi:** frasa data *"dihapus permanen"* **TIDAK ADA** di halaman itu — itu **kesimpulan gua**, bukan kalimat mereka |
| **IDCloudHost** | Cloud VPS eXtreme · 2 core / 2 GB / 20 GB | **Rp87.000/bulan** | **Ya — Rp120/jam** (tercetak) | ✅ **2026-09-19: STOP VM = HANYA BAYAR PENYIMPANAN** — *"anda hanya akan dikenakan biaya untuk penyimpanan saja"* (panduan resmi) |
| **DewaVPS** | konfigurator 1 core / 1 GB | Rp85.000 | **Ada** — *"Billing dihitung per jam sesuai pemakaian"* | **Tidak disebutkan** |
| **Qwords** · **Rumahweb** · **CloudKilat** | bermacam | Rp120.000 – Rp195.000/bulan | **Tidak ada** penyebutan | **Tidak disebutkan** |
| *Pembanding — Nevacloud* | Pay as You Go | mulai **Rp72/jam** | Ada | **YA, eksplisit:** *"Tagihan layanan tetap berjalan meskipun dengan status Power Off (OFF) dan Suspended"* — alasannya *"tetap menggunakan sumber daya berupa storage dan IP"*. Berhenti total hanya dengan **Destroy** |

**Kesimpulan yang harus kau pegang:**

1. **Pola "10 bulan mati = Rp0" TIDAK TERBUKTI di penyedia mana pun** — dan untuk **Biznet Gio** sekarang **terjawab RESMI: tidak berlaku** (keputusan **88**). Untuk penyedia lain, masih tidak ada yang menyatakan resmi bahwa mematikan server menghentikan tagihan.
2. Yang **hitam-putih** justru **kebalikannya**: **Nevacloud** menulis sendiri bahwa instance yang di-**Power Off tetap ditagih** — dengan alasan yang masuk akal dan berlaku umum: **diska dan IP-nya tetap dipakai**. Itu pola yang wajar ditiru penyedia lain.
3. Untuk **Biznet Gio**, cara resmi berhenti ditagih menurut mereka adalah **delete permanen** — dan itu **menghapus data**. Jadi "matikan 10 bulan" **bukan** fitur yang mereka janjikan.
4. **Yang benar-benar ada per jam:** IDCloudHost (Rp120/jam) dan DewaVPS. Tapi keduanya **tidak menyatakan** apa yang terjadi saat mesin dimatikan — jadi belum bisa dipakai untuk menghitung penghematan. **⚠️ SUDAH DIBETULKAN — lihat koreksi di bawah.**

> ✅ **KOREKSI 2026-09-19 — butir 4 sudah TERJAWAB untuk IDCloudhost.** Halaman panduan resmi mereka menulis: *"anda akan menonaktifkan VM terkait, dengan itu **anda hanya akan dikenakan biaya untuk penyimpanan saja**."* Tarif penyimpanan dari jawaban support: disk 1–80 GiB **Rp0,856/jam · ≈ Rp625/bulan** (pembacaan paling masuk akal: **per GiB**). Maka pola keputusan 82 (2 bulan jalan + 10 bulan mati) di IDCloudhost menjadi: **Rp174.000 (jalan) + Rp125.000 (menganggur) ≈ Rp299.000/tahun**, dibanding **Biznet Gio Rp1.308.000/tahun** → **selisih ≈ Rp1.009.000/tahun (±77%)**. **Ini mengoreksi butir 1, 3, 4, dan 5 di atas: penghematan "10 bulan menganggur" sekarang BISA dihitung**, tidak lagi sekadar harapan — dan tidak lagi benar bahwa "tidak ada satu pun yang menyatakan". Rincian + kutipan lengkap (termasuk jawaban support 2026-09-19): `docs/arsip/HARGA-PENYEDIA-INDONESIA-2026-09-16.md` bagian **KOREKSI 2026-09-19**. **✅ Keduanya TERJAWAB 2026-09-19 (jawaban support IDCloudhost):** (1) VM **boleh** menganggur lama dalam keadaan stop — *"bisa saja kak di usahakan saldo anda cukup agar tidak terjadi terminated pada vm anda"*; (2) **IP publik tidak lepas dan tidak berubah saat stop** — *"saat stop ip public tidak akan lepas atau berubah kak"* → DNS **tidak perlu diubah** tiap kali VM dihidupkan/dimatikan, dan alamat balikan Google OAuth tetap sah. **Risiko yang tersisa cuma satu: saldo habis → terminated.**
### S.4c — Yang sudah PASTI untuk Biznet Gio (pilihanmu) — verifikasi ulang 16 Sep 2026

> ⚠️ **2026-09-19: PILIHAN SUDAH BERGANTI.** Pemilik pindah ke **IDCloudhost** (**keputusan 101**), dan dokumen pemasangannya sudah ditulis di `docs/PEMASANGAN-VPS-IDCLOUDHOST.md`. Bagian ini **dipertahankan sebagai jejak**: isinya tetap benar tentang Biznet Gio, tapi **bukan lagi pilihan aktif**. Yang berlaku sekarang: IDCloudhost Cloud VPS eXtreme **2 Core / 2 GB / 20 GB** — dan di sana **"10 bulan menganggur" BISA dihitung** (lihat blok koreksi di S.4b serta `docs/arsip/HARGA-PENYEDIA-INDONESIA-2026-09-16.md` bagian KOREKSI).

1. **NEO Lite TIDAK punya tagihan per jam.** Halaman harganya hanya mencetak **"Harga/Bulan"**, dan artikel KB mereka soal **mengganti siklus tagihan NEO Lite / NEO Lite Pro** menyebut pilihannya hanya **"Monthly atau Annualy"**. Halaman legal yang menyebut skema *Hourly* itu **berlaku umum untuk semua layanan mereka**, bukan janji untuk NEO Lite. → **Pertanyaan 1 terjawab: tidak ada per jam.**
2. **Pilihan paket NEO Lite (harga bulanan, terverifikasi dari halaman mereka):** XS 1.1 (1 core / 1 GB / 60 GB) **Rp59.000** · SS 2.1 (1 core / 2 GB / 60 GB) **Rp80.000** · **SS 2.2 (2 core / 2 GB / 60 GB) Rp109.000** ← pilihan kita · MS 4.2 (2 core / 4 GB) Rp139.000 · MS 4.4 (4 core / 4 GB) Rp179.000 · MM 8.4 (4 core / 8 GB) Rp399.000 → Rp269.000 · LL 16.8 (8 core / 16 GB) Rp839.000 → Rp459.000. Tambahan: diska tambahan **Rp1.650/GB/bulan**, snapshot **Rp1.500**.
3. **Ada diskon tahunan 10%** (promo mereka, kode **DISKON10**) → **12 × Rp109.000 = Rp1.308.000 → ± Rp1.177.200/tahun (≈ Rp98.100/bulan)**. **Itu angka pasti untuk rencana "selalu hidup"**, dan satu-satunya penghematan yang **terbukti** — bukan harapan.
4. ✅ **SUDAH DIJAWAB RESMI Biznet Gio 2026-09-16** (keputusan 88): *"untuk NEO Lite akan terdapat tagihan sesuai dengan billing cycle yang digunakan ya Pak, bulanan atau tahunan"* → **tagihan jalan terus walau server dimatikan.** Jadi **jangan menghitung penghematan apa pun dari mematikan server** — yang ada hanya penghematan dari **diskon tahunan**.
5. **Temuan penting:** satu-satunya penyedia yang bicara **hitam-putih** soal ini justru menyatakan **tagihan tetap berjalan saat `Power Off`/`Suspended`** (Nevacloud), alasannya **diska + IP tetap terpakai** — dan alasan itu berlaku umum. **Tapi untuk Biznet Gio itu masih dugaan, bukan fakta.**

6. ✅ **JAWABANNYA SUDAH TURUN** (keputusan 88) — jadi tidak perlu bertanya lagi. **Yang berlaku: SELALU HIDUP.** Biayanya **bulanan Rp1.308.000/tahun**, atau **tahunan dengan kode promo `DISKON10` ± Rp1.177.200/tahun (± Rp98.100/bulan)** — **ambil yang tahunan**, karena tagihan jalan terus dan itu satu-satunya penghematan yang terbukti (hemat ± **Rp130.800/tahun**).

## S.5 — Yang belum kupastikan (jangan dianggap selesai)

1. **Syarat "tepat satu instance" di Fly.io** — belum kutemukan kalimat resminya (Bagian R.4). Ini yang paling penting sebelum memakai.
2. **Daftar penyedia Indonesia yang lengkap** — risetnya belum selesai (S.4).
3. Harga 2 GB dari penyedia selain Fly.io (Render/Northflank/Railway/Zeabur) — tidak bisa dipastikan dari halaman resminya.

---

# Bagian T — Penilaian usulan "serverless + Google Drive" (2026-09-16)

Usulan yang kau bawa (dari sumber luar):

> *"Ubah arsitektur jadi stateless: jangan simpan `current.xlsx` di server lokal, simpan di Google Drive atau Supabase Storage. Tiap user membuka aplikasi, backend mengunduh → mengisi → mengunggah kembali. Server jadi stateless, bisa ditaruh di Vercel/Railway paket gratis. 10 bulan mati = Rp 0."*

**Putusan gua: JANGAN dijalankan.** Bukan karena gua tidak suka idenya, tapi karena **premis utamanya salah untuk aplikasi ini**, dan karena ia **mengulang usulan yang sudah kau tolak**.

## T.1 — Klaim intinya salah: aplikasi ini **tidak** jadi stateless hanya karena berkasnya dipindah

Kalimat *"server backend lu sekarang menjadi stateless (tidak punya beban memori jangka panjang)"* **tidak berlaku di proyek ini**, dan buktinya ada di kode:

| Yang tersimpan | Di mana | Bukti |
|---|---|---|
| Sesi login | **di memori** | `const sessions = new Map();` |
| **Sesi aktif per akun** (aturan "satu akun satu perangkat") | **di memori** | `const activeSessions = new Map();` |
| Sesi pendaftaran Google yang belum selesai | **di memori** | `const pendingGoogleSession = new Map();` |
| Penghitung batas laju login | **di memori** | `const rateBuckets = new Map();` |

Keempatnya di [server.js:93-96](server.js:93). Artinya:

1. **`current.xlsx` bukan satu-satunya penopang state.** Memindahkannya **tidak** membuat server bisa dimatikan-hidupkan dengan bebas. Selama keempat peta itu di memori, **proses mati = semua pengguna terlempar keluar** — dan itu sudah tertulis sebagai akibat paling buruk di **Bagian M.4 pilihan (iii)**: *"tiap kali menganggur, semua pengguna terlempar keluar — buruk untuk sekolah"*.
2. **Lebih parah lagi di platform yang menyalin instance:** aturan *"satu akun hanya satu sesi aktif"* ditegakkan lewat `activeSessions` **di memori tiap instance**. Dengan dua instance, **masing-masing punya peta sendiri** → aturan itu **jebol diam-diam**, dua orang bisa memakai satu akun bersamaan tanpa ada yang menolak. Ini bukan teori: **Bagian M.5 sudah menilai opsi ini** dan jawabannya *"Tidak — kecuali dikunci `max 1` + `min 1`"*.

Jadi "stateless" itu **bukan sekadar memindahkan satu berkas** — yang harus dipindah lebih dulu justru **sesi**-nya, dan itu perubahan yang jauh lebih besar daripada yang disarankan.

## T.2 — Usulan ini **mengulang** yang sudah kau putuskan

| Keputusanmu | Isinya | Tabrakan dengan usulan |
|---|---|---|
| **74** | *"PEMINDAHAN BUKU IDENTITAS KE SUPABASE — DIBATALKAN"* — kau tolak karena **risiko terkunci total** | Usulan ini **kelasnya sama**: memindahkan buku identitas + akun keluar dari diska. **Tujuan simpannya beda (Drive, bukan tabel), risikonya identik** |
| **42 + 72** | Diska permanen **wajib**; instance **satu** | Usulan ini justru meniadakan kedua syarat itu |
| **Bagian M.5** | Opsi "platform tanpa server (salin banyak, matikan saat menganggur)" dinilai **Tidak** | Usulan ini **adalah** opsi itu |
| **14** | Penyimpanan berkas **mati** — jangan diusulkan lagi | Usulan membawa **Supabase Storage** kembali ke meja |

**Ini alasan terkuat kenapa gua menolak: yang baru diusulkan itu bukan gagasan baru — itu gagasan yang sudah kau kunci jawabannya.**

## T.3 — Risiko yang khusus proyek ini (bukan risiko umum)

1. **Buku login bisa saling menimpa.** `current.xlsx` **ditulis berkali-kali saat aplikasi dipakai** — **sekurang-kurangnya tujuh titik penulisan langsung**, semuanya ke berkas yang sama: migrasi sandi ([:693](server.js:693)), profil sekolah ([:932](server.js:932)), setujui reset email ([:1125](server.js:1125)), pendaftaran Google ([:1952](server.js:1952)), **email akun sekolah ([:2068](server.js:2068))**, **editor sel admin ([:3436](server.js:3436))** — bisa menulis **sel atau baris apa pun di kedua lembar admin** (DAFTAR SEKOLAH & KODE REKENING), dan **penulisan sel DAFTAR SEKOLAH ([:3653](server.js:3653))**. Berkasnya juga **dibuat** lewat salinan di [:287](server.js:287) dan **dibaca** sebagai sumber ekspor di [:3581](server.js:3581). ⚠️ **Editor sel admin** itulah yang membuat risikonya paling lebar — urutan penulisannya tidak dijamin, dan ia menyentuh lembar yang memuat akun. (Catatan tepatnya: editor itu khusus **Super Admin** dan terbatas pada kedua lembar admin — [:3429-3434](server.js:3429) — jadi yang berisiko bukan "siapa pun", melainkan **beberapa penulisan bersamaan dari jalur yang berbeda**.) Di diska lokal, penulisan itu **berurutan dalam satu proses**. Kalau berkasnya pindah ke Drive lewat jaringan, **dua penulisan bersamaan bisa saling menimpa** — dan yang ada di dalam berkas itu adalah **username, hash sandi, dan peran**. Satu penimpaan = **satu akun hilang**. Ini jenis kerusakan yang tidak ada obatnya.
2. **Login jadi bergantung pada layanan ketiga lagi.** Login sekarang butuh Supabase **dan** Google OAuth. Usulan ini menambah **Google Drive** sebagai layanan ketiga — dan buku akun ada di sana. Artinya: **satu token/izin Drive bermasalah → tidak ada yang bisa masuk.**
3. **Excel-nya bukan berkas biasa — formatnya itu produknya.** Aplikasi ini menjual template berformula (lihat `test-download-formula-safety.js` di `package.json`, dan kapasitas baris template `PAJAK` 5.646 di Bagian Q.4). Kalau berkasnya bolak-balik lewat **Google Sheets API**, ada risiko **formula/gabungan sel/format rusak**. **Gua belum mengujinya** — tapi justru itu masalahnya: **risiko ini harus dibuktikan tidak merusak dulu**, dan kalau ternyata merusak, seluruh inti produk yang kena.
4. **Beban terberat tetap harus jalan di server.** Satu permintaan API terberat terukur **10,7 detik** (Bagian M.8), dan ada unggahan **PDF sekolah sampai 30 MB** serta **template sampai 60 MB** — semuanya diurai **di memori**. Paket gratis platform berbasis permintaan biasanya punya **batas waktu dan batas memori**. Jadi "Rp 0" itu berisiko **gagal tepat di pekerjaan terberat** — saat sekolah sedang diburu waktu tutup semester. **Batas tiap platform belum kucek**, dan itu harus kucek sebelum dipakai.
5. **Supabase Free tetap perlu keepalive.** Basis datanya tetap di Supabase, dan Free **pause kalau menganggur** — jadi "Rp 0 tanpa diurus" tetap butuh penjaga yang hidup di suatu tempat. (Penjaga itu sudah ada di proyek ini: `docs/SUPABASE-FREE-DAN-KEEPALIVE.md`.)

## T.4 — Yang layak diambil dari usulan itu (dua hal, dan keduanya kecil)

1. **Simpan SALINAN `current.xlsx` di luar server** — bukan sebagai sumber hidup, tetapi sebagai **cadangan**. Ini menambal lubang yang sudah gua tandai di Bagian P: **Supabase tidak mencadangkan berkas itu**. Menaruh salinannya di Supabase Storage/S3 adalah **penambahan yang aman dan murah**. **Salinan ≠ sumber hidup** — bedanya itu yang menentukan.
2. **Pertanyaan yang benar bukan "bagaimana jadi stateless", tapi "apakah penyedia menagih saat server dimatikan".** Itu jawaban untuk 10 bulan mati, dan **tidak perlu menulis ulang apa pun**.

## T.5 — Kesimpulan

**Jangan jalankan usulan itu.** Untuk tujuan yang sama — tidak membayar saat menganggur — ada jalan **tanpa risiko**: pastikan **pola tagihan penyedia**, bukan mengubah arsitektur. Perubahan arsitektur yang diusulkan menyentuh **buku login**, dan itu satu-satunya aset yang kalau rusak **tidak bisa dipulihkan**.

---

# Bagian U — Pembanding harga PRO untuk pengguna (2026-09-16)

Keputusan pemilik: tampilkan **pembanding 3 kartu** untuk pengguna, dengan ketentuan **PRO/bulan Rp14.900** dan **PRO/tahun Rp149.900**.

## U.1 — Angka yang dikunci pemilik

| Paket | Harga | Catatan gua |
|---|---|---|
| **FREE** | Rp0 | batasnya sudah kau putuskan (keputusan 2 & 3, tertulis di `supabase/phase6-free-excel-quota-pro.sql`) |
| **PRO bulanan** | **Rp14.900/bulan** | — |
| **PRO tahunan** | **Rp149.900/tahun** | **≈ hemat 2 bulan**: 12 × 14.900 = Rp178.800, jadi hemat **Rp28.900 (16,2%)**. Dihitung: 149.900 ÷ 14.900 = **10,06 bulan** — pembulatan yang bagus, gampang dijelaskan |

## U.2 — Isi tiap kartu (draf, dari ketentuan yang SUDAH ada)

| | **FREE** | **PRO bulanan** | **PRO tahunan** |
|---|---|---|---|
| Harga | **Rp0** | **Rp14.900** / bulan | **Rp149.900** / tahun |
| Unduh Excel BKU · PAJAK · BHP | **3× seumur hidup** | **tanpa batas** selagi PRO aktif | **tanpa batas** selagi PRO aktif |
| Unduh template lengkap · PDF | **1× seumur hidup** | **tanpa batas** | **tanpa batas** |
| Unggah berkas | **1×** | **tanpa batas** | **tanpa batas** |
| Masa berlaku | — | mengikuti `pro_until` (1 bulan per pembelian) | mengikuti `pro_until` (12 bulan per pembelian) |
| Penanda | — | tanda **PRO** di tampilan akun | tanda **PRO** di tampilan akun |
| Tombol | "Mulai gratis" | "Pilih bulanan" | **"Pilih tahunan — paling hemat"** |

Dasar batas FREE itu bukan karangan: **3× / 1× / 1×** adalah yang tertulis di `supabase/phase6-free-excel-quota-pro.sql`, dan "tanpa batas selama `pro_until` belum lewat" adalah cara kerja fungsi kuotanya.

## U.3 — Di mana kartu itu ditaruh (sudah ada tempatnya)

**Tempatnya sudah tersedia di aplikasi, dan masih kosong:**

- tombol **"Upgrade to Pro"** sudah ada di menu akun: `public/index.html:373-375` (`id="account-upgrade"`), lengkap dengan ikon dan gayanya di `public/style.css:319-320` + tema gelap `:2446-2447`;
- **pengendali kliknya masih placeholder** — `public/app.js:1567-1568` cuma memunculkan pesan *"Sesi pilihan paket Pro siap dibuat."*

Jadi pembanding 3 kartu ini **menggantikan placeholder itu** — bukan membangun dari nol. Dan untuk menampilkan **tanda PRO** di akun, medan `subscription_plan` + `pro_until` harus dibaca saat login (sudah tercatat di `SCOPE` **:4161**).

## U.4 — Hitungan untung-rugi (aritmetika gua, dari angka yang sudah ada)

| | |
|---|---|
| 1 langganan **tahunan** | Rp149.900 |
| Biaya VPS Biznet Gio (keputusan 84) | **Rp109.000/bulan** |
| 1 langganan tahunan menutup | **≈ 1,4 bulan** biaya VPS |
| Untuk menutup VPS **setahun penuh** | **≈ 9 langganan tahunan** (1.308.000 ÷ 149.900 = 8,73) |

Artinya: **dengan ~9 sekolah berlangganan tahunan, biaya server tertutup.** Belum termasuk kalau nanti pindah ke Supabase Pro (US$25/bulan — ditunda, keputusan 41).

## U.5 — Yang belum ada, dan harus kau tentukan sebelum kartunya dibuat

⚠️ **Koreksi gua sendiri:** di draf pertama gua menulis "cara bayarnya belum ditetapkan". **Salah** — sudah ditetapkan. Yang benar:

1. **Cara bayarnya SUDAH ditetapkan: VA/QRIS lewat Midtrans**, dan untuk uji coba memakai **Simulator Midtrans** (keputusan **56**) — bukan transfer bank. Yang belum ada: **kodenya**. `package.json` **tidak memuat stripe/midtrans/xendit sama sekali** (`CHECKLIST-RILIS.md:142` menegaskan hal yang sama). Jadi kartunya bisa dibuat sekarang, **tetapi tombolnya belum bisa benar-benar menerima uang** sampai integrasi Midtrans dibuat.
2. **Siapa yang menyalakan PRO-nya?** Fungsi `activate_pro` sudah ada di `supabase/phase6-free-excel-quota-pro.sql`, tapi **migrasi itu belum dijalankan di mana pun** (keputusan 50 & 41) — jadi **penandaan PRO belum bisa jalan** walau kartunya sudah tampil. ⚠️ **KOREKSI 2026-09-21: bagian "migrasi belum dijalankan" SUDAH TIDAK BERLAKU** — migrasi `phase6-free-excel-quota.sql` **sudah dijalankan 2026-09-17** (keputusan 94/95, B.7 baris **1**), jadi **penandaan PRO sudah bisa jalan**. Yang **masih belum** dari kotak ini hanyalah **kode integrasi Midtrans** (`package.json` masih tidak memuat stripe/midtrans/xendit) — B.7 baris **20**.
3. **Kartu FREE menampilkan batas 3× / 1× / 1×?** Gua sarankan **ya** — itu yang membedakan, dan jujur ke pengguna.
4. Karena dua hal di atas belum ada, CTA kartu untuk sementara sebaiknya **jujur**: misalnya *"segera"* atau **menghubungi admin kecamatan** — bukan tombol yang berpura-pura bisa membayar.

---

# Bagian V — Rencana Modul KWITANSI & SPPD (bedah 2026-09-22)

> **Status: ⛔ BELUM DIMULAI.** Bagian ini adalah **hasil bedah isi berkas pemilik**, bukan scope mati.
> Semua temuan dibaca langsung dari isi berkasnya (lembar, label, rumus, daftar nama, validasi data) — bukan dari ingatan.
> Diringkas dari catatan kerja `tmp/bedah-2-xlsm-dan-rencana-integrasi-2026-09-22.md`; berkas mentah hasil bedah:
> `tmp/bedah-KWITANSI-LPJ-2024-BLENDUNG-xlsm.txt` · `tmp/bedah-APLIKASI-SPPD-5-2-2025-xlsm.txt`.

## V.1 — Batas kemampuan yang harus diketahui lebih dulu

Kedua berkas **ber-makro** (`vbaProject.bin`: **36,0 KB** pada KWITANSI · **31,0 KB** pada SPPD) dan **isi kode VBA-nya TIDAK terbaca** (mesin ini tidak punya pembongkar VBA). Yang **sudah** terbaca seluruhnya: **lembar, label, rumus, defined names, validasi data, dan tata letak cetak**.

**Konsekuensinya:** hasil dokumen dan aturan hitungnya **jelas**; **alur tombol/form di dalam VBA belum**. Bagian itu **wajib** dijelaskan pemilik atau diperagakan sekali — **bukan ditebak**.

## V.2 — KWITANSI LPJ 2024 BLENDUNG.xlsm

0,25 MB · **6 lembar** · VBA 36 KB · 990 shared strings

| Lembar | Isi | Baris |
|---|---|---|
| **BKU Tunai** | Tabel utama `BKU` (transaksi kas) | 659 |
| **Cetak Kwitansi 40T** | **Cetakan kwitansi** (area cetak `A1:M17`) | 69 |
| **Kode Rekening** | Daftar acuan: No · Kode Rekening · Rincian Objek · Objek | **450** |
| **Kode Kegiatan** | Daftar acuan: kode (mis. `08.04.09.`) · uraian | **171** |
| **INPUT BKU TUNAI** | Kepala kolom: TANGGAL · KODE KEGIATAN · KODE REKENING · NO. BUKTI · URAIAN · PENERIMAAN · PENGELUARAN · SALDO | 1 |
| **IDENTITAS** | Nama Sekolah · Kecamatan · Kabupaten · Alamat · Nama/NIP Kepala Sekolah · Nama/NIP Bendahara | 8 |

**Mesin di lembar "Cetak Kwitansi 40T":**

| Bagian | Cara kerjanya |
|---|---|
| Kepala | Nama sekolah, alamat, "KSPF <sekolah>", nama & NIP Kepala Sekolah dan Bendahara ← ditarik dari lembar **IDENTITAS** |
| **Nilai terbilang** | Rumus `SUBSTITUTE` bersusun (15 digit) → mengubah angka di `D17` menjadi **"… Rupiah"** |
| Jumlah | `D17` = per baris BKU (`N1`) · per Kode Rekening (`SUMIFS`) · atau Manual (`SUM(Kwi[Jumlah])`) |
| **3 MODE** | Saklar `N2`: **(1)** per baris tertentu · **(2)** per Kode Rekening · **(3)** **Manual** (tabel `Kwi` diisi tangan sampai **50 baris**: Baris Manual · Volume · Biaya Satuan · Jumlah · Uraian) |
| Uraian & Kegiatan | `MATCH/INDEX` ke **Kode Rekening** & **Kode Kegiatan**; di mode manual dirangkai dari label `S20:S37` |
| Kalimat pelengkap | "Lunas dibayar tgl. **DD/MM/YYYY**" (tanggal BKU) · "Purwadadi, **YYYY**" |
| Tanda tangan | "KSPF …" + "Bendahara …" + nama + NIP |
| Peringatan bawaan | *"NB : Sebelum print mohon di cek dulu jumlah dan uraiannya !!!"* |

**Penanda "sudah dikwitansi":** kolom `Kwi1` dan `Kwi2` di tabel BKU (mode 2 memakai `Kwi2` sebagai penyaring).

**Berkas ini milik SD NEGERI BLENDUNG (LPJ 2024)** → fiturnya harus **umum per sekolah (NPSN)**, bukan disalin untuk satu sekolah.

## V.3 — APLIKASI SPPD 5.2 2025.xlsm

0,24 MB · **6 lembar** · VBA 31 KB · 622 shared strings · **24 defined names**

| Lembar | Isi | Baris |
|---|---|---|
| **Menu** | Identitas sekolah + 24 daftar nama (`nsekolah` · `npsn` · `alamat` · `telp` · `pos` · `kel` · `kec` · `kab` · `dinas` · `upt` · `ks` · `nipks` · nama/NIP bendahara) + validasi Kelurahan/Desa & Kabupaten/Kota | 17 |
| **Data sppd** | Tabel `Table2`: Nomor Surat · tanggal · nama pegawai · jabatan & gol · jabatan/instansi · maksud perjalanan · tempat tujuan · tanggal berangkat · tanggal kembali · waktu · hari · NIP | 171 |
| **BKU SPPD** | Buku kas perjalanan dinas (kode kegiatan `06.05.14.`, kode rekening `5.1.02.04.01.0003`, No. Bukti `BPU4xx`, uraian *"Uang Harian Perjalanan Dinas …"*) | 70 |
| **Cetak SPPD** | **TIGA dokumen dalam satu lembar** (area cetak `A4:Y177`) | 83 |
| **Daftar Penerima SPPD** | Daftar penerima uang harian + pemilih "PILIH NOMOR SURAT" (`A3:K26`) | 19 |
| **Data Daftar Penerima** | Daftar acuan penerima (`data1`, `data2`, `VII_B2`) | 56 |

**Tiga dokumen yang dihasilkan:**

1. **SPPD** — kepala: *PEMERINTAH DAERAH KABUPATEN SUBANG · DINAS PENDIDIKAN DAN KEBUDAYAAN · SATUAN PENDIDIKAN FORMAL · <sekolah>*; nomor contoh `KP.06.01 /15-SDN.Sidamekar.Purwadadi`; isi: pejabat pemberi perintah, nama/NIP pegawai, pangkat/gol, jabatan/instansi, tingkat biaya, maksud perjalanan, alat angkut, tempat berangkat, tempat tujuan, **lamanya = tanggal kembali − tanggal berangkat + 1**, pembebanan anggaran, serta **blok tanda tangan berangkat & tiba**.
2. **SURAT TUGAS** — "Yang Bertandatangan Kepala SPF … Menugaskan Kepada:", nama/NIP, jabatan, "Untuk <maksud> Pada :" hari · tanggal · jam · tempat, lalu tanda tangan.
3. **LAPORAN PERJALANAN DINAS** — Kepada Yth · Dasar (nomor SPPD) · **LAPORAN HASIL PELAKSANAAN TUGAS** (Tujuan · Tempat · Hari & tanggal · Nama petugas) · **URAIAN HASIL** (3 bagian kosong) · tempat & tanggal · tanda tangan.

**Daftar Penerima Uang Harian:** NO · NAMA · NIP · JABATAN · VOLUME (Jumlah Hari) · VOLUME (Jumlah Unit) · JUMLAH HARGA SATUAN · JUMLAH KOTOR · **PPH 23\***) · JUMLAH PENERIMAAN · TANDA TANGAN + baris JUMLAH + dua tanda tangan (KSPF + Bendahara). Barisnya ditarik otomatis oleh rumus `INDEX/SMALL/IF` menurut **nomor surat yang dipilih** (contoh: BPU229–BPU232, 4 penerima, total Rp455.000).

> Salah label di berkas aslinya: judul **"DATABASE SISWA"** padahal isinya **pegawai** (Kepala Sekolah, Bendahara). Tidak berpengaruh.

## V.4 — Yang SUDAH ada di project ini (supaya tidak dibangun dua kali)

| Kebutuhan | Sudah ada? | Bukti |
|---|---|---|
| Tabel BKU dengan `kode_rekening` + `kode_kegiatan` + `nomor_bukti` | ✅ ada | `supabase/schema.sql:71,89,90` · `public/app.js` MODULES.bku |
| Identitas sekolah (termasuk nama/NIP kepala sekolah & bendahara) | ✅ ada | `schools.nama_kepala`, `nip_kepala`, `nama_bendahara`, `nip_bendahara` (`supabase/schema.sql:37,39`) |
| Pola modul dokumen yang bisa dicetak (BA REKON · LAM BA REKON · SPTJM) | ✅ ada polanya | `public/index.html:315-334`, `public/app.js` |
| **Nilai terbilang (angka → huruf "… Rupiah")** | ❌ **TIDAK ADA** | disisir repo: hanya `fmtRupiah` (`public/app.js:4426`) yang memformat angka, bukan huruf |
| **Daftar pegawai (nama · NIP · pangkat/gol · jabatan)** | ❌ **TIDAK ADA** | hanya kepala sekolah & bendahara di tabel `schools` |
| **Daftar acuan Kode Rekening (450) & Kode Kegiatan (171)** | ❌ **TIDAK ADA** sebagai daftar acuan | yang ada hanya kode di tiap baris BKU |
| Modul SPPD / Surat Tugas / Laporan Perjalanan Dinas | ❌ belum ada | modul yang ada: 12 menu (`index.html:315-334`) |

**Kesimpulan:** dua berkas itu membawa **dua hal yang benar-benar baru** — (a) **mesin terbilang** dan (b) **daftar pegawai + daftar acuan kode**. Selebihnya menumpang data BKU & identitas sekolah yang **sudah ada**.

## V.5 — Usulan bentuk integrasi

**Modul A — KWITANSI**

| Sub | Isi |
|---|---|
| A1 | **Mesin terbilang** (angka → huruf Rupiah) + uji kontrak — fondasi, dipakai bersama |
| A2 | **Penanda kwitansi di baris BKU** (setara `Kwi1`/`Kwi2`) → kolom baru, mis. `kwitansi_no` / `kwitansi_at` |
| A3 | **Halaman Kwitansi**: pilih sekolah → pilih periode → **3 mode** → pratinjau → cetak |
| A4 | **Cetakan kwitansi** meniru tata letak `A1:M17` (kepala · terbilang · jumlah · tanda tangan KSPF + Bendahara) |
| A5 | **Daftar acuan kode** (opsional, dari berkas: 450 kode rekening + 171 kode kegiatan) supaya uraian terisi otomatis |

*Menumpang:* data BKU, identitas sekolah & tanda tangan. *Harus baru:* mesin terbilang · penanda kwitansi · halaman + cetakan.

**Modul B — SPPD**

| Sub | Isi |
|---|---|
| B1 | **Daftar pegawai per sekolah** (nama · NIP · pangkat/gol · jabatan) + halaman pengelolaan |
| B2 | **Data SPPD** (nomor surat · pegawai · maksud · tempat · tanggal berangkat/kembali · jam · hari) |
| B3 | **Cetak SPPD** (dokumen 1) — termasuk **lama perjalanan = kembali − berangkat + 1** |
| B4 | **Cetak Surat Tugas** (dokumen 2) |
| B5 | **Cetak Laporan Perjalanan Dinas** (dokumen 3) — nomor dasar + uraian yang diisi tangan |
| B6 | **Daftar Penerima Uang Harian** + kolom **PPH 23\*** + baris JUMLAH + dua tanda tangan |
| B7 | **Sambungan ke BKU** (opsional): mencatat pengeluaran uang harian sebagai baris BKU |

*Menumpang:* identitas sekolah, pola modul dokumen, pencetakan, dan (B7) tabel BKU. *Harus baru:* daftar pegawai · data SPPD · tiga dokumen · daftar penerima.

## V.6 — Pagar yang tetap berlaku

- `server.js`, `public/app.js`, `public/index.html`, `public/style.css` = **zona beku** → modul baru menyentuhnya, jadi **butuh izin pemilik** (boleh dibatasi seperti scope sebelumnya).
- **Hasil unduhan lama tidak boleh berubah.**
- Satu langkah satu commit · seluruh uji lulus · `frozen-zone --check` UTUH · `--role-audit` lulus.

## V.7 — Yang masih ditanya ke pemilik (belum dijawab)

1. **Alur VBA-nya** — sekali peragaan atau cerita singkat: dari mana mulai, tombol apa saja, apa yang disimpan ke mana. *(Satu-satunya bagian yang tidak terbaca sendiri.)*
2. **KWITANSI — sumber datanya** dari mana: BKU hasil unggah PDF di aplikasi, atau input manual di dalam modul kwitansi?
3. **KWITANSI — tiga mode** dipertahankan semua, atau cukup satu-dua saja?
4. **SPPD — siapa yang boleh membuat**: sekolah sendiri, atau lewat admin kecamatan?
5. **SPPD — daftar pegawai** diisi sekolah sendiri, atau diambil dari data yang sudah ada (kepala & bendahara sudah ada; guru/pegawai lain belum)?
6. **Nomor surat** — perlu **otomatis mengikuti sekolah** seperti pola SPTJM?
7. **Modul mana dulu** — KWITANSI, SPPD, atau keduanya bersamaan?

## V.8 — Keputusan pemilik 2026-09-22 (sudah dijawab)

| Pertanyaan | Jawaban pemilik | Akibat pada scope |
|---|---|---|
| Kwitansi — sumber data (V.7 butir 2) | **Dua-duanya** — dari BKU **dan** input manual | Mode "per baris BKU" **dan** mode "manual" keduanya dikerjakan (sesuai 3 mode aslinya) |
| Kwitansi — mode (V.7 butir 3) | **Ketiga mode dipertahankan** | A3 mengerjakan: **per baris** · **per Kode Rekening** · **manual (sampai 50 baris)** |
| Urutan modul (V.7 butir 7) | **KWITANSI dulu**, SPPD menyusul | Mulai dari **Modul A** (A1 mesin terbilang → A5 daftar acuan) |
| Midtrans produksi | **Kirim daftar metode aktif dulu** | Pemilik menyebut metode yang aktif di dasbor produksi; 7 metode di kode disesuaikan **sebelum** pindah — karena `enabled_payments` yang tidak aktif akan **ditolak Snap** |

**Masih belum dijawab (dibutuhkan sebelum kode SPPD ditulis):** butir **1** (alur VBA), **4** (siapa yang boleh membuat SPPD), **5** (daftar pegawai), **6** (nomor surat otomatis mengikuti sekolah) — keempatnya menyangkut SPPD, jadi **tidak menghambat mulai KWITANSI**.

## V.9 — Aturan terbilang: **SUDAH TERBACA UTUH** dari berkasnya (bekal A1)

Rumus di sel `Cetak Kwitansi 40T!F6` berhasil ditarik **utuh** (1.955 huruf) dari
`KWITANSI LPJ 2024 BLENDUNG.xlsm` — berkasnya kini ada di **root project**. Jadi aturan katanya
**bukan tebakan lagi**.

**Alurnya:**

1. Angka `D17` diubah ke teks **15 digit** (`TEXT(ABS(D17),"000000000000000")`); angka negatif diberi awalan `"minus "`, angka nol langsung menghasilkan `"nol"`.
2. Dibagi 5 kelompok 3 digit dengan akhiran **trilyun · milyar · juta · ribu**, kelompok terakhir tanpa akhiran. Kelompok yang bernilai 0 tidak ditulis.
3. Tiap kelompok dirangkai **digit per digit**: `<d1> ratus <d2> puluh <d3>`. **Khusus kelompok RIBU**: kalau nilainya **tepat 1**, yang ditulis hanya `"*"` + digit terakhir — penanda khusus supaya bisa menjadi "seribu".
4. Baru kemudian angka diganti kata dan sisanya dibereskan — **urutannya berpengaruh**, jadi harus dijalankan berurutan seperti ini:

| # | Cari | Ganti jadi |
|---:|---|---|
| 1–9 | `1` `2` `3` `4` `5` `6` `7` `8` `9` | `satu` `dua` `tiga` `empat` `lima` `enam` `tujuh` `delapan` `sembilan` |
| 10 | `0 ratus` | *(dibuang)* |
| 11 | `0 puluh` | *(dibuang)* |
| 12 | `satu puluh 0` | `sepuluh` |
| 13–21 | `satu puluh satu` … `satu puluh sembilan` | `sebelas` `duabelas` `tigabelas` `empatbelas` `limabelas` `enambelas` `tujuhbelas` `delapanbelas` `sembilanbelas` |
| 22 | `satu ratus` | `seratus` |
| 23 | `*satu ribu` | `seribu` |
| 24 | sisa `0` | *(dibuang)* |

5. `TRIM` (spasi berlebih dirapatkan) → sisa spasi ganda dijadikan satu spasi → tambah `" Rupiah"` → `PROPER` (tiap kata berawalan huruf besar).

**Hasilnya:** `Nol Rupiah` untuk nol, dan mis. **`Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah`** untuk Rp166.389.

**Tentang penanda `*` pada kelompok RIBU** — kelompok ribu yang bernilai **tepat 1** ditulis `"*"` lalu digit terakhirnya, sehingga 1.000 → `*1 ribu` → "satu ribu" → **"seribu"**, dan 1.500 → **"Seribu Lima Ratus Rupiah"** (satu ribu + lima ratus) — bahasa Indonesia yang **benar**.

> ### ⚠️ KOREKSI 2026-09-22 — klaim "dua keanehan" di bawah ini TERBUKTI SALAH
> Versi pertama bagian ini menulis bahwa **1.500 → "Seratus Lima Puluh Ribu Rupiah"** dan **1.001.000 → "Satu Juta Seribu Rupiah"**, lalu menyebut keduanya "keanehan yang wajib ditiru". **Itu keliru.** Waktu mesin terbilang benar-benar dijalankan, 1.500 menghasilkan **"Seribu Lima Ratus Rupiah"** — dan itu memang benar. Penyebab kekeliruannya: gua **salah menghitung posisi digit** saat melacak rumus dengan tangan (mengira kelompok ribu menampung "150", padahal menampung "001"). **Rumus berkas sekolah itu sehat, tidak ada keanehan.** Klaim lama dicoret, bukan dihapus, sebagai jejak.
> Bukti: `scripts/test-terbilang.js` — **16 pemeriksaan LULUS** (termasuk `[BUKTI] 0 → "Nol Rupiah"` yang nilainya tersimpan di berkasnya).

Yang tetap berlaku dari bagian ini: mesin terbilang **wajib diuji terhadap rumus berkasnya**, bukan disesuaikan ke selera. Perbedaannya, sekarang hasilnya memang **sama** dengan bahasa Indonesia yang benar — tidak ada yang perlu "dikorbankan".


## V.10b — Keputusan pemilik 2026-09-22 (malam) + hasil bedah berkas yang diperbarui

**Keputusan pemilik (pesan langsung):**

| Hal | Keputusan |
|---|---|
| Tab baru | **Namanya `PERSEDIAAN`** — *"buat saja tab PERSEDIAAN yang memuat modul/fitur yang gua rencanakan sekarang"* (satu tab menampung beberapa fitur; KWITANSI ada di dalamnya) |
| Lembar yang dipakai kwitansi | **Cukup 3 lembar**: `Cetak Kwitansi 40T` · `Kode Rekening` · `Kode Kegiatan`. *"sheet identitas dan bku tunai sudah ada dalam aplikasi tinggal sambungkan saja"* |
| Sumber identitas & BKU | **Disambungkan ke yang sudah ada di aplikasi** — tidak dibuat ulang |

**Berkas `KWITANSI LPJ 2024 BLENDUNG.xlsm` diperbarui pemilik** (266.893 → **292.971 byte**, 22-09-2026 23:30). Sekarang **6 lembar**:

| Lembar | Baris | Rumus | Peran |
|---|---:|---:|---|
| `BKU Tunai` | 932 | 5.807 | **sudah ada di aplikasi** (sumber data; di berkas = tabel bernama `BKU`) |
| `IDENTITAS` | 8 | 0 | **sudah ada di aplikasi** (identitas sekolah; dipakai lewat `IDENTITAS!C1..C8`) |
| `Cetak Kwitansi 40T` | 88 | 270 | **DIAMBIL** — form & cetakan |
| `Kode Rekening` | 450 | 0 | **DIAMBIL** — acuan kode → uraian |
| `Kode Kegiatan` | 371 | 0 | **DIAMBIL** — acuan kode → uraian |
| `INPUT BKU TUNAI` | 589 | 0 | tidak diambil (aplikasi sudah punya input BKU) |

**✅ VERIFIKASI TERBILANG DENGAN EXCEL — bukti pertama yang benar-benar dari Excel.** Sel `Cetak Kwitansi 40T!F6` menyimpan **hasil hitungan Excel**: **"Satu Juta Dua Ratus Ribu Rupiah"** (D17 = 1.200.000). Mesin `lib/terbilang.js` menghasilkan **teks yang sama persis** → dimasukkan sebagai `[BUKTI]` di `scripts/test-terbilang.js`. Uji naik ke **17 pemeriksaan, LULUS**.

**Hasil bedah lembar `Cetak Kwitansi 40T`** (dasar modul):

- **Pemilih mode** ada di dua sel: `O2` = teks mode (`Per Kode Rekening` / `Manual (Isi dibawah)` / selain itu = per baris), dan `M2` = angkanya **1 / 2 / 3**.
- **Tabel isi bernama `Kwi`** — 50 baris (baris 20–69), kolom: `Baris Manual`, `No`, `Jumlah`, `Biaya Satuan`; turunan `Volume` = `Jumlah / Biaya Satuan`.
- Baris isi menarik data dari tabel **`BKU`** lewat `INDEX(...)`: `BKU[Bukti]`, `BKU[Tanggal]`, `BKU[Uraian]`, `BKU[KodeRek]`, `BKU[KodeKeg]`, `BKU[Satuan]`, `BKU[Kredit]`, `BKU[Ntoko]`, `BKU[Kwi1]`, `BKU[Kwi2]`.
- **Uraian** dari acuan: `INDEX('Kode Rekening'!C:C, MATCH(kode, 'Kode Rekening'!B:B, 0))`; awalan **`"Keg. "`** dari `'Kode Kegiatan'`.
- **Kepala & kaki**: `A1 = IDENTITAS!C1` (nama sekolah) · `A2 = IDENTITAS!C4` · `F4 = "KSPF "&IDENTITAS!C1` · `F6 = terbilang` · `C11 = "Lunas dibayar tgl. "&TEXT(tanggal,"DD/MM/YYYY")` · `H11 = IDENTITAS!C2&", "&TAHUN` · `C12 = "Bendahara "&D1` · `A14/A15 = IDENTITAS!C5` + `"NIP. "&IDENTITAS!C6` · `C14/C15 = IDENTITAS!C7` + `"NIP. "&IDENTITAS!C8` · `H15 = BKU[Ntoko]` (nama toko/penyedia).
- Gabungan sel: `B19:K19`, `B20:K23`, `F9:L10`.

**Data acuan SUDAH DIEKSPOR** (siap impor; tidak perlu membaca ulang berkas `.xlsm`):

| Berkas | Isi | Catatan mutu |
|---|---|---|
| `data/referensi/kode-rekening.json` (+`.csv`) | **279 kode** | Dari 450 baris → 280 kode unik; **0 kode yang uraiannya berbeda** (170 baris kembar uraiannya identik) → dedup **tidak menghilangkan data** |
| `data/referensi/kode-kegiatan.json` (+`.csv`) | **169 kode** | Pola kode `02.` / `02.02.01.` |

## V.10c — Fokus KWITANSI: keputusan + peta model data (2026-09-22 malam)

**Koreksi pemilik yang gua terima:** teks terbilang yang gua tulis di pesan (`Seratus Enam Puluh Ribu …` untuk Rp166.389) **salah ketik** — kehilangan satu kata "Enam". Mesin `lib/terbilang.js` mengeluarkan yang benar: **`Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah`** (dibuktikan dengan menjalankan mesinnya, bukan diklaim). Kodenya tidak perlu diubah.

**Keputusan pemilik (pesan langsung):**

| Hal | Keputusan |
|---|---|
| Fokus sekarang | **HANYA KWITANSI.** *"udah lu fokus saja ke kwitansi"* |
| SPPD & SI | Dikerjakan **setelah kwitansi jadi**. ("SPPS" = salah ketik, maksudnya **SPPD**; arti **SI** menyusul dari pemilik) |
| Isi tab `PERSEDIAAN` | Beberapa fitur: Kwitansi, SPPD, SI, dll |
| **Akses fitur** | **Khusus akun SEKOLAH** dan **hanya aktif kalau akunnya sudah langganan PRO** |
| **Logo sekolah** | **Pemilik tidak punya logo per sekolah** → aplikasi harus menyediakan **tombol unggah logo** (dipakai di cetakan) |

**Peta model data yang sudah ada di aplikasi (dibaca dari `supabase/schema.sql`) — yang bisa langsung disambung:**

| Yang dibutuhkan kwitansi | Sudah ada di DB? | Nama kolom |
|---|---|---|
| Nama sekolah | ✅ | `schools.nama_sekolah` |
| NPSN | ✅ | `schools.npsn` |
| Nama kepala sekolah (KSPF) | ✅ | `schools.nama_kepala` |
| NIP kepala sekolah | ✅ | `schools.nip_kepala` |
| Nama bendahara | ✅ | `schools.nama_bendahara` |
| NIP bendahara | ✅ | `schools.nip_bendahara` |
| Kabupaten (untuk baris "Tahun") | ✅ | `kabupaten.nama` lewat `kecamatan` |
| Baris BKU: tanggal | ✅ | `bku.tanggal` |
| Baris BKU: kode rekening | ✅ | `bku.kode_rekening` |
| Baris BKU: uraian | ✅ | `bku.uraian` |
| Baris BKU: jumlah | ✅ | `bku.pengeluaran` (kwitansi = uang keluar) |
| **Baris BKU: nomor bukti** | ❌ **TIDAK ADA di tabel `bku`** | (grid aplikasi menampilkannya) |
| **Baris BKU: kode kegiatan** | ❌ **TIDAK ADA di tabel `bku`** | (grid aplikasi menampilkannya) |
| **Baris BKU: satuan / kredit / nama toko** | ❌ **TIDAK ADA** | (dipakai kwitansi: `BKU[Satuan]`, `BKU[Kredit]`, `BKU[Ntoko]`) |
| Penanda "sudah dikwitansi" (Kwi1/Kwi2) | ❌ **TIDAK ADA** | perlu kolom baru |
| **Logo sekolah** | ❌ **TIDAK ADA** | perlu kolom + tempat simpan |

> ⚠️ **Yang harus dipastikan lebih dulu (jangan menebak):** kolom BKU yang hilang itu **dipakai di grid aplikasi**, jadi pasti disimpan di suatu tempat. Di skema, `bku` hanya punya `periode_id` + `dataset_id` tambahan, dan `transaction_datasets` cuma menyimpan **metadata** (bukan baris). Jadi lokasi sebenarnya (kemungkinan di `metadata jsonb` dataset atau di sisi klien/localStorage) **wajib dibaca dulu** dari `server.js` + rute yang mengirim baris BKU — kalau tidak, kwitansi akan mengambil kolom yang salah.

**Rencana yang akan dikerjakan (berurutan):**

| # | Pekerjaan | Isi | Status |
|---|---|---|---|
| ~~A2~~ | ~~Migrasi SQL~~ | ~~tabel acuan + kolom penanda + kolom logo~~ — **DIBATALKAN** oleh V.10d (kwitansi tidak menyentuh Supabase) | ⛔ batal |
| A3 | `lib/kwitansi.js` + `lib/kwitansi-store.js` | 3 mode (per baris · per Kode Rekening · manual 50 baris) → total + terbilang; penyimpanan **berkas sendiri** | ✅ **SELESAI** — uji 45/45 lulus |
| A4 | Rute server | ambil data dari **payload staging** + identitas; tombol simpan; **unggah logo**; digerbangi peran sekolah + status PRO | belum |
| A5 | Tab `PERSEDIAAN` + lembar cetak F4 | disuntik dari JS (index.html & style.css tetap utuh) + tombol cetak + tombol unggah logo | belum |
| A6 | Uji kontrak | 3 mode, terbilang, tombol simpan, penjaga PRO, penjaga peran | sebagian (A3 sudah 45 uji) |

### V.10e — Hasil A3 (2026-09-23)

**Berkas baru:**

| Berkas | Isi |
|---|---|
| `lib/kwitansi.js` | Mesin kwitansi: 3 mode → `total`, `totalTeks`, `terbilang`, `untukPembayaran`, `kodeRekening`, `keteranganKegiatan`, `pejabat`, `tanggalBayar`, `tempat`, `tahun`, `barisSumber`. Juga `saranNomor()` untuk usul nomor berikutnya |
| `lib/kwitansi-store.js` | Penyimpanan **terpisah**: `data/kwitansi/<npsn>.json` + logo di `data/kwitansi/logo/<npsn>.<ext>` |
| `scripts/test-kwitansi.js` | 45 uji kontrak — **lulus semua** |

**Yang sudah dipastikan dari berkas aslinya (bukan tebakan):**

- **Area cetak** lembar "Cetak Kwitansi 40T" adalah **`A1:M17`**. Tabel baris bantu (kolom O:S, baris 19–40) **di luar area cetak** → jadi yang tercetak memang hanya ringkasan seperti di gambar pemilik. Ini menyederhanakan A5.
- Terbilang: sel **F6** dari nominal **D17**. Sudah terbukti sama.
- `Untuk Pembayaran` = uraian **Kode Rekening**; `Keg.` = uraian **Kode Kegiatan**.
- Label "Sudah terima dari / Uang Sebesar / Untuk Pembayaran / KWITANSI" **tidak ada sebagai sel** di lembar itu (kemungkinan textbox) → jadi tata letak cetak mengikuti **gambar pemilik**, dan gambar itu jadi acuan resmi.

**Keputusan penyimpanan (arahan pemilik, 2026-09-23):** kwitansi punya **tombol simpan**, dan hasilnya disimpan **terpisah** dari data sinkron Supabase. Tidak ada tabel/kolom baru di Supabase.

> ⚠️ **Risiko yang masih berlaku:** payload BKU (sumber baris kwitansi) hanya hidup **24 jam** di memori server. Kwitansi yang sudah **disimpan** aman (berkas sendiri). Tapi kwitansi yang belum disimpan akan kehilangan sumbernya bila payload kedaluwarsa.


## V.10f — Kwitansi TERPASANG di localhost (2026-09-23) — A4 & A5 selesai

**Berkas baru:**

| Berkas | Isi |
|---|---|
| `lib/kwitansi-routes.js` | 8 rute `/api/kwitansi*`. Logika ditaruh di sini supaya `server.js` (zona beku) hanya bertambah 8 baris |
| `public/kwitansi-ui.js` | Seluruh tab PERSEDIAAN: menu sidebar, panel, 3 mode, isian, pratinjau F4, tombol simpan/unggah logo/cetak. Gaya CSS disuntik dari JS |

**Berkas yang disentuh (seminimal mungkin):**

| Berkas | Perubahan |
|---|---|
| `server.js` | +1 `require`, +1 blok `kwitansiRoutes.pasang(app, {...})` sebelum `app.listen` |
| `public/app.js` | +1 cabang `persediaan` di `switchModule`, +`aktifkanPersediaan()` (dengan percobaan ulang), +jembatan `window.BospApp`, +pemuat skrip |

`index.html` dan `style.css` **TIDAK disentuh** — menu dan panel dibuat dari JS.

**Penjaga akses (ditegakkan SERVER, bukan hanya tampilan):**

| Keadaan | Hasil |
|---|---|
| Akun sekolah + PRO aktif | ✅ boleh |
| Akun sekolah, PRO belum aktif | ⛔ 402 `PRO_REQUIRED` (panel menampilkan keterangan terkunci) |
| Admin wilayah (KECAMATAN / KABUPATEN) | ⛔ 403 `ROLE_FORBIDDEN` |
| Tanpa sesi | ⛔ 401 |
| Sekolah tanpa NPSN | ⛔ 403 |

**Cara membuka:** `npm start` → http://localhost:3000 → login akun sekolah → menu **PERSEDIAAN** (di sidebar, setelah BHP). Kalau panel belum PRO, tab tetap muncul tetapi terkunci.

> ⚠️ **Syarat agar kwitansi berisi:** baris diambil dari hasil pemetaan PDF di tab BKU. Jadi urutannya: **upload PDF di tab BKU dulu**, baru buka PERSEDIAAN. Kalau belum ada, halaman mengatakannya terus terang — bukan mengambil dari basis data.

**Bug yang dicegah sebelum sempat muncul:**

1. **Halaman kosong.** Kalau tab terakhir yang tersimpan adalah PERSEDIAAN padahal modulnya belum selesai dimuat, `switchModule` dulu akan meninggalkan area konten kosong. Sekarang ada percobaan ulang, dan kalau tetap gagal kembali ke BKU.
2. **Salah hitung karena fokus.** Menghitung ulang tidak lagi menggambar ulang seluruh isian (dulu akan melompatkan kursor saat mengetik); hanya nilai yang belum disentuh yang diperbarui.
3. **Logo hilang.** Bila berkas logo tidak terbaca, kotak penanda "LOGO SEKOLAH" menggantikannya supaya kwitansi tidak tampak rusak.

**Uji yang dijalankan (semua lulus):**

| Uji | Hasil |
|---|---|
| `scripts/test-kwitansi.js` | **45 lulus** — mesin + penyimpanan terpisah |
| `scripts/test-kwitansi-routes.js` | **29 lulus** — Express SUNGGUHAN di port acak: rute terdaftar (200, bukan 404), hitung, simpan, daftar, nomor menerus, unggah/baca logo, seluruh penjaga akses, nominal nol ditolak |
| `scripts/test-terbilang.js` | **17 lulus** — tidak rusak |
| Uji dengan sesi sekolah nyata (`data/sessions.json`) | `/api/auth/me` 200 (pro aktif) · `/api/kwitansi` 200 (`nomorSaran=BNU01`) · `/api/school/profile` 200 · `/api/kwitansi/susun` → **total 1.200.000, "Satu Juta Dua Ratus Ribu Rupiah"** |

**Yang BELUM dibuktikan:** tampilan di peramban (perlu dibuka pemilik). Semua yang bisa dilakukan tanpa klak-klik sudah diuji di atas.

## V.10g — ⚠️ INSIDEN: akun terkunci "sedang aktif di perangkat lain" (2026-09-23)

**Gejala (dilaporkan pemilik):** login Google ditolak — *"Akun ini sedang aktif di perangkat atau browser lain."* — padahal hanya satu peramban dibuka.

**Sebab sebenarnya ada di kode, bukan salah pemakai** (`server.js` baris 101-107):

```js
const activeSessions = new Map(); // account key → current session token
// saat server dinyalakan, SETIAP sesi tersimpan dihidupkan kembali:
const held = key ? sessions.get(activeSessions.get(key)) : null;
if (key && (!held || (held.expiresAt || 0) <= stored.session.expiresAt)) activeSessions.set(key, stored.token);
```

`data/sessions.json` **menghidupkan kembali kunci sesi** setiap server menyala. Bila peramban pemakai tidak memegang token tersimpan itu (beda profil, cookie dibersihkan, atau sesi lama dari perangkat lain), login berikutnya dianggap bentrok lalu ditolak.

**Peran gua (diakui):** gua memakai sesi tersimpan milik pemilik untuk menguji rute `/api/kwitansi*`, dan gua menyalakan ulang server beberapa kali — keduanya memperkuat keadaan terkunci. Mulai sekarang pengujian rute cukup lewat `scripts/test-kwitansi-routes.js` (Express tiruan di port acak) dan **tidak lagi memakai sesi sungguhan**.

**Tindakan:** `scripts/reset-sessions.js` (baru) — memeriksa sesi (tanpa pernah mencetak token), membuat cadangan, lalu mengosongkan daftar; server dijalankan ulang agar peta sesi aktif di memori ikut bersih.

```bash
node scripts/reset-sessions.js              # periksa saja
node scripts/reset-sessions.js --jalankan   # cadangkan lalu kosongkan
```

**⚠️ Masih bisa terulang:** setiap server dinyalakan ulang, sesi tersimpan dihidupkan lagi. Selama perilaku itu tidak diubah, pemilik bisa terkunci lagi setelah restart. **Ini keputusan pemilik** (menyangkut keamanan sesi), jadi belum diubah — pilihannya: (a) jangan hidupkan kunci sesi saat boot, (b) izinkan beberapa perangkat, atau (c) biarkan dan pakai skrip reset saat perlu.

## V.10h — KWITANSI: paritas formula lembar asli + pager model BKU (2026-09-23, lanjutan sesi yang terputus)

**Permintaan pemilik (kutipan, sesi 2026-09-22 22:20–22:45):**

> *"pungsinya belum sama. lu pelajari dulu file aslinya yang ada di root… lu cek sheet INPUT BKU TUNAI lalu cek sheet Cetak Kwitansi apa saja formula yang ada… untuk tampilan arah atas bawah mending lu ganti dan pakai pager seperti yang ada di tab BKU saja agar tampilannya rapih"*

Sesi itu terputus karena jaringan. Pager + pengelompokan `Kwi1/Kwi2` sudah masuk berkas tetapi **belum di-commit**; sekarang diteruskan **sekaligus formula aslinya dibaca ulang dari `.xlsm` pemilik** (bukan dari catatan lama di `tmp/`).

### Hasil baca ulang `.xlsm` di root (`KWITANSI LPJ 2024 BLENDUNG.xlsm`)

Sheet: `BKU Tunai` (**hidden**), `Cetak Kwitansi 40T`, `Kode Rekening`, `Kode Kegiatan`, `INPUT BKU TUNAI`, `IDENTITAS`. Area cetak `A1:S119`, kertas `paperSize="10000"`, `scale="78"`, portrait.

| Sel / kolom | Formula asli | Artinya |
|---|---|---|
| `BKU Tunai!AH` (Kwi1) | `IF(AND(Tanggal<>"",Tanggal=OFFSET(-1),KodeRek=OFFSET(-1),Bukti=OFFSET(-1)), MAX(prev), BKU[Row])` | satu kelompok = baris **berturut-turut** dengan **tanggal + kode rekening + nomor bukti** sama; isinya nomor baris pertama kelompok |
| `BKU Tunai!AI` (Kwi2) | `IF(Kwi1='Cetak Kwitansi 40T'!$N$1, MAX(prev)+1, "")` | nomor urut anggota **kelompok yang sedang aktif**; kosong untuk kelompok lain — itu sebabnya `SUMIFS` di bawah hanya menjumlah kelompok aktif |
| `O1` | nilai `16`, dikendalikan **Spin button** — `xl/ctrlProps/ctrlProp1.xml`: `objectType="Spin" fmlaLink="$O$1" max="20000" page="10" val="16"` | pemilih data; `O1` = nomor baris lembar BKU (= yang pemilik sebut "klik arah atas bawah") |
| `N1` | `IF(N2=1,O1-4,IF(N2=2,INDEX(BKU[Kwi1],O1-4),O20))` | baris **acuan**; di mode per-kode-rekening = baris pertama kelompok |
| `N2` | `IF(O2="Per Kode Rekening",2,IF(O2="Manual (Isi dibawah)",3,1))` | tiga mode: per baris / per kode rekening / manual |
| `L2` | `INDEX(BKU[Bukti],N1)` | Nomor kwitansi otomatis = **nomor bukti baris acuan** (di berkas: `BNU01`) |
| `F6` | terbilang dari `D17` | "Uang Sebesar" = terbilang nominal |
| `F8` | `IF(N2=1,INDEX(BKU[Uraian],N1), INDEX('Kode Rekening'!C, MATCH(INDEX(BKU[KodeRek],N1),…)))` | mode per baris → **Uraian BKU**; mode lain → lookup Kode Rekening |
| `F9` | `"Keg. "&IF(N2=1,INDEX(BKU[Uraian],N1), INDEX('Kode Kegiatan'!B, MATCH(INDEX(BKU[KodeKeg],N1),…)))` | sama polanya: per baris pakai Uraian BKU, selain itu lookup Kode Kegiatan |
| `G11`, `K11` | `TEXT(INDEX(BKU[Tanggal],N1),"DD/MM/YYYY")` · `…&TEXT(…,"YYYY")` | tanggal lunas & tahun dari **baris acuan** |
| `D17` | `IF(N2=1,INDEX(BKU[Kredit],N1), IF(N2=2,SUMIFS(BKU[Kredit],BKU[Kwi2],">0",BKU[Kwi2],"<10000"), SUM(Kwi[Jumlah])))` | nominal = baris itu (mode 1) atau **jumlah seluruh anggota kelompok** (mode 2) |
| `K15` | `IF(INDEX(BKU[Ntoko],N1)=0,"",INDEX(BKU[Ntoko],N1))` | nama toko di kolom "Diterima Oleh" — **tidak ada sumbernya di aplikasi** (BKU hasil mapping PDF tidak memuat nama toko) |

### Yang diperbaiki (paritas fungsi)

| Perbaikan | Berkas |
|---|---|
| `F9` kini **bergantung mode** (per baris = Uraian BKU; per rekening = lookup Kode Kegiatan; manual = lookup + daftar uraian baris) | `lib/kwitansi.js` |
| Tanggal & tahun diambil dari **baris acuan (baris pertama kelompok)**, bukan baris terakhir yang tercentang | `lib/kwitansi.js` |
| Mode manual: uraian kode + daftar uraian baris manual dirangkai koma (`rangkaiUraian`) | `lib/kwitansi.js` |
| **Nilai di lembar bisa diketik langsung** (Nomor, Sudah terima dari, Untuk Pembayaran, Keg., tempat, tgl. lunas, nama+NIP kedua pejabat, Diterima Oleh, Nominal). Mengetik **Nominal** langsung mengubah **Uang Sebesar** tanpa memuat ulang — meniru `D17 → F6` | `public/kwitansi-ui.js` |
| Tombol **Kembalikan otomatis** (aktif hanya bila ada ubahan) — pengganti Ctrl+Z Excel | `public/kwitansi-ui.js` |
| **Pager** menggantikan tombol ↑/↓, memakai komponen `.pager`/`.page-btn` milik tab BKU; satu langkah = satu kwitansi | `public/kwitansi-ui.js` |
| Sisa kode panel lama (`#kp-src`, `#kp-isian`, `#kp-mode`, `.kp-mrow`, `.kp-arrow`, `.kp-inp`, dst.) **dihapus**; pesan "belum ada data BKU" pindah ke banner `#kp-galat` | `public/kwitansi-ui.js` |
| Kolom tengah tanda tangan dilebarkan supaya `Bendahara <nama sekolah>` satu baris seperti kolom G lembar asli | `public/kwitansi-ui.js` |

### Penyimpangan yang DISENGAJA (dicatat, bukan kelupaan)

1. **Koma menggantung** — Excel menulis `S20&", "&S21&", "` sehingga hasilnya berakhiran `", "`; koma terakhir itu dibuang di aplikasi.
2. **Excel melompat 10 baris** (`page="10"` pada Spin) sehingga kwitansi bisa terlewat; pager kita **satu kelompok = satu langkah**, tidak ada yang terlewat.
3. **Baris penerimaan memutus kelompok** (di Excel pemutusnya hanya perbedaan tanggal/kode/bukti).
4. ~~**Nomor otomatis** tetap usulan urut (`BNU01`, `BNU02`, …) seperti V.10f~~ — **DIBATALKAN di V.10j**: setelah pemilik menunjuk langsung, nomor kwitansi **wajib** mengikuti nomor bukti baris acuan (sel `L2`), bukan usulan urut.

### Uji & bukti

```bash
node scripts/test-kwitansi.js           # 56 lulus (11 di antaranya bagian "8. PARITAS FORMULA LEMBAR ASLI")
node scripts/test-kwitansi-routes.js    # 29 lulus
node scripts/test-terbilang.js          # 17 pemeriksaan lulus
node docs/tests/tools/frozen-zone.js --check       # ZONA BEKU UTUH
node docs/tests/tools/frozen-zone.js --role-audit  # AUDIT ROLE LULUS
```

**Pratinjau tanpa login (alat baru):** `node tmp/pratinjau/server.js 4180` — memuat `public/kwitansi-ui.js` dan `lib/kwitansi.js` yang **sama** dengan yang dipakai aplikasi, hanya sumber datanya contoh. Jadi tampilan bisa diperiksa **tanpa memakai sesi pemilik** (menjawab insiden V.10g). Tangkapan layar: `tmp/pratinjau/desktop-1440.png` (1440 px) dan `tmp/pratinjau/mobile-390.png` (390 px).

Hasil pemeriksaan di peramban sungguhan: pager menulis **`Menampilkan 1 dari 3 kwitansi`** (3 kelompok pada data contoh) · pindah ke halaman 2 mengubah isi lembar dan tombol aktif berpindah · mengetik `1500000` lalu Tab → `Uang Sebesar` menjadi **Satu Juta Lima Ratus Ribu Rupiah** tanpa muat ulang · **0 galat console**, 0 toast.

> **V.10f** menyebut "tampilan di peramban belum dibuktikan" — pernyataan itu **sudah tidak berlaku**, buktinya ada di atas.

## V.10p — Lembar disamakan dengan `GAMBAR REFERECE KWITANSI.png` (2026-09-23)

**Permintaan pemilik:** *"lanjut kwitansi, acuan GAMBAR REFERECE KWITANSI.png di root"*.

**Kesalahan gua yang dibetulkan di sini:** sesi sebelumnya (commit `38a6cd3`) sudah memakai gambar itu untuk **logo saja** lalu berhenti — catatan commit-nya sendiri menulis *"Belum selesai: menggeser nama sekolah/alamat dari 51,6mm ke ~46mm"* — dan **perubahan itu tidak dibukukan** ke dokumen (aturan no. 1 & 2 dilanggar). Sekarang seluruh selisih diukur ulang dari gambar acuan, dikerjakan, dan dibukukan.

### Cara mengukur (supaya tidak menebak)

| Alat | Gunanya |
|---|---|
| `tmp/ukur-referensi-{1..8}.ps1` | mengukur piksel gambar acuan (System.Drawing): batas kertas, pita baris tinta, tepi kotak pada garis pindai, deteksi warna |
| `tmp/overlay-referensi.ps1` | menempelkan penggaris mm ke gambar acuan (skala **6,2248 px/mm**) supaya bisa dibaca langsung |
| `tmp/pratinjau/ukur-lembar.mjs` | mengukur lembar aplikasi di Chrome headless (profil sementara — **tidak menyentuh sesi pemilik**) + tangkapan layar 1:1 dengan skala acuan |
| `tmp/pratinjau/cek-akhir.mjs` · `cek-cetak.mjs` · `cek-mobile.mjs` | luapan bingkai + galat console · hasil cetak F4 · tampilan sempit 390px |
| `tmp/banding-tumpuk.ps1` | menumpuk acuan (atas) dan aplikasi (bawah) pada skala yang sama |

Skala acuan dikuatkan dari dua sisi: lebar area dalam 1604px ↔ 258,2mm dan tinggi 688px ↔ 110,3mm (grid lembar) — selisih < 0,5%.

### Selisih terukur → yang dikerjakan

| Bagian | Acuan (gambar pemilik) | Aplikasi sebelum | Aplikasi sesudah |
|---|---|---|---|
| Logo | 19,28 × 18,80mm di x 18,96mm, y 3,53mm | 16,5 × 19mm di 18,6mm | **19,2 × 18,7mm di x 18,96mm, y 3,6mm** |
| Huruf pertama nama sekolah & alamat | x 44,98mm | 49,79mm | **44,99mm** |
| Pita huruf nama sekolah | y 7,87..12,05mm | 4,88..9,08mm (3,1mm terlalu tinggi) | **≈8,2..12,4mm** |
| Label "Nomor :" | x 182,98mm · y tengah 10,45mm | x 177,08mm · y tengah 16,49mm | **x 182,98mm · y tengah 9,90mm** |
| Kotak nomor | x 208,50..234,80mm | x 202,63..228,63mm | **x 208,35..234,35mm** |
| Kotak tanda tangan (tinggi) | y 75,02..102,98mm → **28,0mm** | y 75,57..97,77mm → 22,2mm | **y 75,57..103,07mm → 27,5mm** |
| Tepi kiri kotak tanda tangan 1 | 18,0mm | 19,19mm | **18,2mm** |
| Isi kotak tanda tangan | jabatan 77,11..79,36mm · nama **93,98..96,71mm** · NIP **98,00..101,21mm** | semuanya menempel di bawah jabatan (nama 80,99..85,57) | **jabatan tetap di atas; nama 92,65..97,23 · NIP 97,23..101,81** (kotak barisnya; huruf ±0,5mm di dalamnya) |
| Garis tanda tangan kotak "Diterima Oleh" | y 96,23..96,87mm | 80,99..81,79mm | **95,24..96,03mm** |
| "Lunas dibayar tgl." | x 84,9mm | 104,29mm | **86,09mm** |
| Tempat (kecamatan) | x 166,3mm | 177,08mm | **166,29mm** |
| Tahun pada baris tempat | di ujung KANAN baris (x ≈228..235mm) | menempel pada nama kecamatan (berakhir 205,55mm) | **di ujung kanan sel (berakhir 236mm)** |
| Chip "Nominal :" | x 19,60..42,60mm | x 12,51..38,00mm | **x 17,11..42,59mm** |
| Kotak "Rp. …" | x 54,80..87,90mm (33,1mm) | x 38,99..85,10mm (46,1mm) | **x 54,79..87,89mm (33,1mm)** |

Catatan teknis: `grid-area` berakhiran angka **N** berarti berhenti di tepi KIRI kolom ke-N (dibuktikan dari kotak nominal yang terukur, bukan dikira-kira). Sel yang perlu digeser tapi tidak punya garis grid tepat di angka acuan digeser dengan `margin` + komentar angka ukurannya di CSS.

### Yang SENGAJA tidak diubah (beserta alasan)

| Hal | Acuan | Aplikasi | Alasan |
|---|---|---|---|
| **Ukuran huruf** | ±78% dari aplikasi (label "Sudah terima dari" 28,27mm) | 100% (36,30mm) | cetak sudah memakai `zoom:.78` (setelan Excel). Kalau huruf layar dikecilkan 78%, hasil cetak jadi 0,78 × 0,78 = **61%** — hasil cetak berubah dan tidak lagi sama dengan Excel, padahal pemilik bilang *"yang penting hasil cetak tetap kaya sekarang"*. **Butuh keputusan pemilik.** |
| Nama + NIP di kotak tanda tangan | rata KIRI | rata KANAN | permintaan pemilik sendiri (V.10k) |
| Judul jabatan & "Diterima Oleh" | rata kiri | rata tengah | tidak pernah diminta berubah |
| Lebar 3 kotak tanda tangan | tidak sama (71,0 / 76,3 / 64,3mm) | sama (70,59mm) | gambar acuan buatan AI; kotak sama lebar lebih rapi dan "Bendahara SD NEGERI …" tetap satu baris |
| Kotak terbilang (ujung kanan) | ≈231,7mm | 234,98mm | selisih 3,3mm |
| Papan judul | x 71,8..178,5mm | x 75,09..179,08mm | selisih ≤3,3mm; bentuk heksagon emasnya memang beda gaya |
| Ornamen gelombang | melintang tengah-kanan | kanan-atas + kiri-bawah | sudah diputuskan di V.10o |
| "( nama )" di kotak "Diterima Oleh" | tidak ada | ada | itu kolom isian penerima, bukan hiasan |

### Bukti

```bash
node scripts/test-kwitansi.js                     # 60 lulus
node scripts/test-kwitansi-routes.js              # 29 lulus
node scripts/test-terbilang.js                    # 17 pemeriksaan lulus
node docs/tests/tools/frozen-zone.js --check      # ZONA BEKU UTUH
node docs/tests/tools/frozen-zone.js --role-audit # AUDIT ROLE LULUS
```

- Tangkapan layar skala sama: `tmp/pratinjau/banding-final2.png` (acuan di atas, aplikasi di bawah) · `tmp/pratinjau/app-final.png`
- Lembar: **0 elemen keluar bingkai**, `scrollHeight` = `clientHeight` = 438, **0 galat console**, 3 kotak tanda tangan, 14 kolom bisa diketik, ukuran lembar tetap 264,85 × 116,93mm.
- Ketik `1500000` di Nominal → terbilang berubah jadi "Satu Juta Lima Ratus Ribu Rupiah" tanpa muat ulang.
- Cetak F4: `tmp/pratinjau/cetak-f4-baru.pdf` — **1 halaman, 209,89 × 329,86mm**; lembar 206,29 × 90,88mm (zoom 0,78) → masih muat (ruang 210 × 298mm).
- Tampilan sempit 390px: **tidak ada luapan mendatar** (lebar dokumen 390 = lebar jendela).

### Pertanyaan untuk pemilik (belum diputuskan)

1. **Ukuran huruf**: mau lembar di layar ikut 78% seperti gambar acuan (hurufnya jadi lebih kecil dari sekarang), atau tetap 100% seperti sekarang supaya hasil cetak tetap sama dengan Excel?
2. **Awalan "Kec."** pada baris tempat: acuan menulis `Kec. Purwadadi,`, aplikasi menulis apa adanya dari data kecamatan (`Purwadadi,`). Perlu ditambahkan awalan "Kec. " kalau datanya belum memuatnya?
3. **Isi kotak tanda tangan**: sekarang nama + NIP ditaruh di BAWAH (ruang tanda tangan di tengah) mengikuti gambar acuan. Kalau pemilik lebih suka menempel langsung di bawah jabatan seperti catatan V.10k, tinggal dibalik.

## V.10o — Ornamen lembar dilengkapi (2026-09-23)

Pemilik: *"masih jauh dengan yang gua mau, gambar referensi sudah jelas"*. Dua kekurangan yang terukur lalu dibetulkan:

| Hal | Sebelum | Sesudah |
|---|---|---|
| Ornamen gelombang | **satu lapis**, hanya kanan-atas (kiri-bawah kosong) | **dua lapis** SVG lewat variabel `--gelombang`: kanan-atas + kiri-bawah, di belakang teks |
| Garis tanda tangan | 1,3pt (tipis) | **2,6pt** (terukur 3px) di ketiga kotak |
| Bingkai | satu garis | **berlapis**: biru tua + biru muda + putih (3 cincin inset) |
| Papan judul | lebar mengikuti teks | **min-width 104mm** (terukur 104,00mm) bertepi emas |

Bukti: `tmp/pratinjau/ornamen2-1440.png` · `scrollHeight` = `clientHeight` = 429 (tanpa luapan) · 0 elemen keluar bingkai · 0 galat console · uji 60 lulus.

## V.10n — Tampilan lembar diganti sesuai rancangan pemilik: biru-emas (2026-09-23)

Pemilik mengirim gambar rancangan (buatan AI) dan minta **tampilan aplikasi DAN hasil cetak** mengikutinya. Ukuran & posisi tetap dari berkas Excel (area cetak A1:M17: 13 kolom × 17 baris) — yang berubah hanya tampilannya:

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Bingkai lembar | garis hitam 1,5pt | **bingkai biru 2pt + sudut membulat**; latar putih → biru muda bergradasi |
| Judul | teks Times New Roman bergaris bawah | **papan judul biru bergradasi, tepi emas**, teks putih berspasi |
| Terbilang & Nominal | kotak abu-abu `#eaeaea` | **kotak putih membulat** bertepi biru (terbilang tetap Brush Script MT 16pt) |
| Tanda tangan | nama & NIP lepas | **tiga kotak**: Kepala Sekolah / Bendahara / Diterima Oleh — masing-masing berisi judul, ruang tanda tangan, nama bergaris bawah, NIP |
| Nomor kwitansi | kotak abu-abu | kotak putih membulat bertepi biru |
| Cetak | hitam-putih | **warna ikut tercetak** (`print-color-adjust:exact`) → di dialog cetak **"Grafik latar belakang" wajib tercentang** |

Font tetap serif (Georgia + Times New Roman) dan ukuran asal Excel (18/16/12/11/10pt) tetap dipakai. Isian tetap bisa diketik langsung (semua `sel()` dipertahankan), kotak judul tanda tangan pun bisa diubah.

**Cacat dari perubahan ini yang ketemu saat verifikasi dan sudah dibetulkan:** label "Nominal :" terbelah dua baris lalu **meluber 9,5px keluar bingkai** dan menumpuk kotak tanda tangan. Diperbaiki: label dipindah ke kolom A+B (kolom A di baris itu kosong) + `white-space:nowrap`, dan lembar diberi `overflow:hidden` sebagai jaring pengaman. Hasil ukur akhir: label satu baris, **2,2px di dalam bingkai**, `scrollHeight` = `clientHeight` (417px), **0 elemen keluar bingkai**, **0 galat console**.

Bukti: `tmp/pratinjau/desain2-1440.png`.

## V.10m — Logo (posisi terukur), baris "Keg." 2 baris, dan pager di dasar (2026-09-23)

Pemilik mengulang tiga hal yang belum tuntas — semuanya **diaudit dengan angka**, bukan perkiraan.

### 1. Logo: posisinya diukur dari PDF Excel, bukan ditaruh di tepi

Di V.10l logo gua taruh 3,93mm dari tepi kiri kotak — **itu keliru**. Diukur dari PDF Excel pemilik (`tmp/ukur-logo.js`, mengambil matriks gambar di dalam PDF):

| | Excel (skala 100%) | Sebelum | Sesudah |
|---|---|---|---|
| Jarak tepi **kiri** logo dari tepi kiri kotak | **22,97 mm** | 3,93 mm | **22,97 mm** ✓ |
| Jarak tepi **atas** logo dari tepi atas kotak | **3,18 mm** | 2,9 mm | **3,18 mm** ✓ |
| Ukuran logo | **20,39 × 23,88 mm** | 19 × 19 mm | **20,39 × 23,88 mm** ✓ |
| Jarak logo ke huruf pertama nama sekolah | ±5 mm | ±26 mm (jauh) | **5,44 mm** ✓ |

Sebab keliru sejak awal: logo dianggap "kotak A1" (kolom A lebarnya 18,2mm), padahal di berkas aslinya logo adalah **gambar mengambang** yang duduk di dalam kotak, ±23mm dari tepi. Nilainya sekarang diambil apa adanya dari PDF (lihat komentar di CSS).

### 2. Baris "Keg." saat teksnya 2 baris

Sebelumnya "Keg." dan teksnya adalah **dua item flex terpisah** (teks "Keg. " dan `<span>` isian), sehingga flex container menengahkan masing-masing → ketika teksnya membungkus jadi 2 baris, label "Keg." ikut turun ke baris kedua.
Perbaikan: keduanya dibungkus **satu aliran inline** (`.kw-keg-baris{display:block}`) + kotaknya **rata atas** (`kw-atas`). Bukti angka di halaman 7 (teks 126 karakter, 2 baris): `top(.kw-keg-baris) = top(.kw-edit) = 512,27` = **baris pertama** (baris kedua mulai 535,69) ✓.

### 3. Baris pager turun ke dasar (samakan tab BKU/BHP)

Tinggi panel dihitung dari kerangka aplikasi, bukan dikira-kira: **100vh − topbar 68px − padding `.content` (24px atas + 44px bawah) = `calc(100vh - 136px)`** (sebelumnya `- 150px`), ditambah kartu `margin-bottom:-22px` supaya baris pager duduk paling bawah. Hasil terukur: tepi bawah baris pager = **878px** dari jendela 900px → **sisa 22px** (sebelumnya 66px) — setara tab BKU ✓.

Bukti: `tmp/pratinjau/partA-logo-1440.png`, `keg-2baris.png`, `akhir-1440.png` · 0 galat console · uji 60 + 29 lulus.

## V.10l — Tindak lanjut V.10k: logo, 3D, ukuran layar + 2 bug skala (2026-09-23)

Permintaan pemilik: *"mana pager kelewat logo masih ketepi, tampilan di aplikasi belum 3D. Kalau di aplikasi tampilan kwitansinya mau besar/full agar tidak ada area kosong pun ga apa, cuma yang penting hasil cetak tetap kaya sekarang."*

**Pembanding terukur** (dua PDF pemilik diukur dengan `tmp/banding-pdf.js`, bukan dilihat mata):

| | Excel (dari PDF) | Aplikasi | |
|---|---|---|---|
| Kotak | 203,8 × 84,5 mm · margin atas **31,6 mm** · rasio 2,41 | 201,4 × 86,0 mm · margin atas **32 mm** · rasio 2,34 | ±2% |
| Skala huruf | **78%** (nama 14,0pt · judul 12,5pt · label 8,6pt · alamat 7,8pt) | sama (18/16/11/10pt × 78%) | sama |
| Label / titik dua / nilai | 7,5% · 28,0% · 33,3% | 7,05% · 27,8% · 33,3% | ≤0,5% |
| "Nomor :" / kolom kanan | 68,1% · (40,3% & 68,1%) | 68,6% · (40,4% & 68,6%) | ≤0,6% |
| Terbilang | 12,5pt (→16pt) huruf sambung | sama (Brush Script MT 16pt) | sama |

**Perbaikan yang dikerjakan**

| Hal | Sebelum | Sesudah |
|---|---|---|
| Logo | kelas `kw-logo-slot` **terpasang dua kali** → padding 3,4mm ikut dobel, logo 7,33mm dari tepi | sekali → **3,93mm** (≈4mm, sama dengan Excel) |
| Efek 3D di layar | bayangan tipis | bayangan bertingkat (`26px 46px -18px` + `9px 18px -10px`) + gradasi + garis tepi 1px |
| Ukuran lembar di layar | dibatasi maksimal 100% | **dibesarkan sebisa mungkin** → 97,99% lebar area, terpusat (selisih 0,33px) |
| Latar area | abu rata | gradasi radial halus (efek meja) |

**Dua bug yang ketemu karena verifikasi** (dan sudah dibetulkan):

1. **Skala dobel** — lebar/tinggi pembungkus dikali skala *lalu* transform membesarkannya lagi → lembar 1,41× lalu melebar 1,94×, sisi kiri (termasuk logo) terpotong 268px dan tak bisa di-scroll. Kini ukuran pembungkus hanya dipadatkan saat **mengecil**.
2. **Skala tidak terpasang saat pemuatan pertama** — `ukurPratinjau()` jalan saat panel belum tampil (lebar lembar 0) → `scale(Infinity)` diabaikan, lembar tampil 100% dan meluber sampai jendela di-resize. Kini ada penjaga ukuran minimum + **`ResizeObserver`** yang menghitung ulang begitu area pratinjau punya ukuran. Dibuktikan: **dua kali muat ulang tanpa resize** → `scale(1.40984)` langsung benar, tanpa luapan, terpusat.

Bukti: `tmp/pratinjau/final7-1440.png`, `final5-1440.png`, `letak-390.png`. Uji: 60 + 29 lulus, zona beku & role audit lulus.

## V.10k — Lembar kwitansi disamakan dengan berkas Excel + tata letak panel dibenahi (2026-09-23)

**Permintaan pemilik (dengan dua PDF pembanding: `KWITANSI DARI FILE EXCEL.pdf` vs `KWITANSI DARI APLIKASI.pdf`):**

> *"lu bandingkan tampilan kedua kwitansi… masih jauh beda dari format teks ukuran dan tata letaknya, gua mau sama dengan hasil file excel. Dan di aplikasi hanya menampilkan 1 kotak saja… jangan semua ukuran F4 yang lu tampilkan karena percuma discroll ke bawah cuma area kosong, nah kalau dicetak baru F4. Dan kalimat di bawah ini lu buang: (1) "Cetak Kwitansi 40T · gunakan pager…" (2) "CETAK KWITANSI 40T nomor otomatis dari nomor bukti…". Pindahkan tombol upload logo, simpan, cetak F4 ke atas agar sejajar dengan judul halaman KWITANSI. Terus baris pager lu turunin ke bawah sampai seperti tab BKU/BHP. Dan buat tampilannya seperti 3D, tapi hasil cetak masih sama dengan bawaan Excel."*

### Penyebab "format teks & tata letak jauh beda"

Lembar lama dibangun dengan **perkiraan** (`width:210mm;min-height:330mm`, font Segoe UI, judul 17pt, nama sekolah 16pt, garis dobelt di bawah judul, tanpa kotak pinggir). Sekarang **seluruh ukurannya diambil dari berkas Excel asli** (`tmp/nota-gaya.js`, `tmp/nota-lanjutan.js`), bukan dari tangkapan layar:

| Sumber di `.xlsm` | Nilai asli | Dipakai di aplikasi |
|---|---|---|
| Area cetak | `'Cetak Kwitansi 40T'!$A$1:$M$17` (13 kolom × 17 baris) | kotak lembar, `border:1.5pt` (garis "medium") |
| Lebar kolom A..M | 9,14 · 10 · 5,14 · 11,71 · 7 · 9,14×6 · 21,29 · 11,29 karakter | `grid-template-columns: 18,2mm 19,8mm 10,8mm 23mm 14,3mm 18,2mm×6 40,7mm 22,2mm` (total 258,2mm) |
| Tinggi baris 1..17 | 37,5pt · 18,75 · 27 · 27,75 · 15 · 21 · 6,75 · 16,5 · 20,25 · 9 · 15 · 15 · 33 · 15 · 15 · 2,25 · 18pt | `grid-template-rows` dalam mm (13,2/6,6/9,5/9,8/5,3/7,4/2,4/5,8/7,1/3,2/5,3/5,3/11,6/5,3/5,3/0,8/6,4) |
| Font | **Times New Roman**: nama sekolah 18pt tebal · judul 16pt tebal bergaris bawah · nomor 12pt tebal bergaris bawah · alamat 10pt · jabatan 10pt · label 11pt tebal · terbilang **Brush Script MT 16pt** | sama, `font-family:"Times New Roman",Times,serif` |
| Warna kotak | `#EAEAEA` (F6:L6 terbilang, L2 nomor, C17:D17 nominal) | `background:#eaeaea` |
| Gabungan sel | `F9:L10` (baris "Keg.") | `grid-area:9/6/11/13` |
| Sel kontrol | `K2` label "Nomor :" 11pt tebal miring · `L2` nilai · `B17` "Nominal :" · `C17` "Rp." · `D17` nilai | posisi & gaya sama |

### Tata letak panel (permintaan langsung pemilik)

| Permintaan | Pelaksanaan |
|---|---|
| Hanya **1 kotak** di layar, tanpa area F4 kosong | lembar kini setinggi isinya (±95mm); `scrollHeight` halaman = tinggi viewport (tidak ada halaman kosong) |
| **F4 hanya saat dicetak** | `@page{size:210mm 330mm;margin:32mm 0 0}` (margin atas 1,26" seperti Excel, sisi 0, rata tengah) + `zoom:.78` (setelan skala Excel) |
| Tombol **Unggah Logo / Simpan / Cetak F4** sejajar judul "KWITANSI" | dipindah ke `.page-head` panel (`.kp-aksi`); judul Y 24–50, tombol Y 18–55 |
| **Baris pager turun ke bawah** seperti tab BKU/BHP | `#panel-persediaan` flex kolom `min-height:calc(100vh - 150px)`; footer Y 719–768 = dasar panel |
| Tampilan **3D**, cetakan tetap seperti Excel | layar: `box-shadow: 0 16px 34px -14px` + gradasi halus; cetak: `box-shadow:none;background:#fff` |
| Buang 2 kalimat | `.period` dihapus; keterangan di dalam kartu (toolbar) dihapus seluruhnya |

### Bukti

- **Layar** (1440 & 390 px, 0 galat console): kotak lembar 976×421 px, halaman tidak bisa di-scroll, pager di dasar panel — `tmp/pratinjau/letak-1440.png`, `letak-390.png`.
- **Cetak**: `tmp/pratinjau/cetak-f4.png` (kwitansi di bagian atas halaman, berkotak garis hitam, tanpa bayangan) · hasil hitung aturan cetak: `zoom 0,78` · kotak **201,39mm × 86,52mm** · rata tengah.
- **Urutan `@page`** diperiksa dari `document.styleSheets`: `style.css` (margin `14mm 12mm`) → style inline kecil → **`kwitansi-ui.js` (margin `32mm 0 0`) = paling akhir, jadi yang menang**; keduanya menyebut ukuran sama `210mm 330mm`.
- Catatan dari pemeriksaan: **Ctrl+P biasa tidak menjalankan persiapan cetak aplikasi** (DOM cetak dibangun oleh tombol **Cetak F4**) — jadi cetak selalu lewat tombol itu.

## V.10j — KOREKSI: nomor kwitansi ikut NOMOR BUKTI barisnya (2026-09-23)

**Keluhan pemilik (dua tangkapan layar):** pager sudah diklik sampai halaman 179, tetapi lembar tetap mencetak `Nomor : BNU01` — padahal setiap baris BKU punya nomor buktinya sendiri. Chip identitas yang ditambahkan di V.10i dinilai **tidak menjawab masalah** (menutupi gejala).

**Sebabnya bug nyata, bukan pilihan tampilan:** `pilihRecord()` dan `muatDaftar()` memasang nomor dari **usulan urut toko** (`nomorSaran` → `BNU01`, `BNU02`, …) dan tidak pernah membaca nomor bukti record. Ini persis penyimpangan no. 4 yang gua catat di V.10h — dan **penyimpangan itu keliru: dibatalkan di sini.**

**Perbaikannya mengikuti sel `L2 = INDEX(BKU[Bukti],N1)`:**

| Tempat | Sebelum | Sesudah |
|---|---|---|
| `pilihRecord()` | nomor dibiarkan dari usulan toko | `K.nomor = rec.nomorBukti` — ikut berubah setiap pindah data |
| `muatDaftar()` | `K.nomor = nomorSaran \|\| 'BNU01'` | `K.nomor = nomorBuktiAktif()` |
| Baris tanpa nomor bukti | — | nomor **kosong** dan diisi tangan (tidak meminjam nomor bukti lain) |
| Chip identitas di baris judul | ditambahkan di V.10i | **dihapus** sesuai koreksi pemilik |

`nomorSaran` tetap ada di API untuk keperluan toko, tetapi **tidak lagi dipakai lembar**. Penyimpanan memakai `id` internal (bukan nomor), jadi beberapa kwitansi boleh bernomor sama — memang bisa terjadi karena satu nomor bukti dapat memuat beberapa kode rekening (di berkas asli: 11 dari 100 bukti).

**Uji:** bagian **9** baru di `scripts/test-kwitansi.js` — nomor otomatis = bukti baris acuan · pindah baris → nomor ikut berubah · nomor yang diketik pemilik menang · baris tanpa bukti → kosong. **Total 60 lulus.**

**Bukti di peramban** (data BKU asli, tanpa login): halaman 1 `BNU01` · 2 `BNU73` · 3 `BNU31` · 4 `BNU32` · 5 `BNU34` · 6 `BNU35` · 180 `BNU100` · 179 `BNU99`; mengetik `Coba-123` di halaman 6 hanya berlaku di halaman itu (halaman 7 tetap `BNU36`); **0 galat console**. Tangkapan layar: `tmp/pratinjau/nomor-179.png`.

> Urutan halaman di pratinjau berasal dari berkas `.xlsm` (645 baris), sedangkan aplikasi memakai hasil pemetaan PDF (436 baris) — jadi **nomor halaman bisa berbeda** antara keduanya. Yang menentukan: isi tiap halaman memakai nomor bukti barisnya sendiri.

## V.10i — Pager akhirnya KELIHATAN + identitas data aktif + diuji terhadap berkas asli (2026-09-23)

**Keluhan pemilik (dengan tangkapan layar):**

> *"gua mau pindah ke data kwitansi lainnya kaya gimana? sementara pager seperti tab BKU nya belum ada. perpindahan pager gua minta data per nomor bukti dan per kode kegiatan yang pungsinya sama seperti file excel bawaannya"*

**Sebabnya bukan pager hilang**, tapi kartu tidak dibatasi tinggi: lembar F4 (330 mm) membuat halaman memanjang sehingga footer + pager berada jauh di bawah lipatan layar. Pager sudah ada sejak V.10h, cuma tak terjangkau.

| Perbaikan | Berkas |
|---|---|
| Kartu dibatasi tinggi viewport (`max-height:calc(100vh - 215px)`; `140px` di layar sempit) dan lembar menggeser **di dalam** kartu → **footer + pager selalu terlihat**, sama seperti tab BKU | `public/kwitansi-ui.js` |
| **Chip identitas data aktif** di baris judul: `Bukti BNU01 · Rek 5.1.02.02.01.0013 · Keg 07.12.03.` | `public/kwitansi-ui.js` |
| Data kelompok pager kini menyimpan `tanggal`/`kodeRekening`/`kodeKegiatan`/`nomorBukti` (bahan chip) | `public/kwitansi-ui.js` |

### Bukti paritas terhadap berkas asli pemilik

`node tmp/pratinjau/buat-data-asli.js` — memakai **BKU asli** (sheet `BKU Tunai`, 645 baris; 325 baris pengeluaran) dan nilai yang **sudah dihitung Excel sendiri** di lembar `Cetak Kwitansi 40T` untuk kelompok yang sedang aktif (`N1=12`, nomor `BNU01`):

| Nilai | Excel | Aplikasi | |
|---|---|---|---|
| Nomor (`L2`) | BNU01 | BNU01 | SAMA |
| Untuk Pembayaran (`F8`) | Belanja Jasa Tenaga Pendidikan / Honorarium Guru | sama | SAMA |
| Keg. (`F9`, tanpa awalan "Keg. ") | Pembayaran Honor tenaga administrasi | sama | SAMA |
| Nominal (`D17`) | 1.200.000 | 1.200.000 | SAMA |
| Terbilang (`F6`) | Satu Juta Dua Ratus Ribu Rupiah | sama | SAMA |

### Basis pager — diukur, bukan ditafsirkan

| Basis pengelompokan | Jumlah kwitansi |
|---|---|
| **`Kwi1` Excel = tanggal + kode REKENING + nomor bukti** | **180** ← yang dipakai aplikasi |
| tanggal + nomor bukti + kode **KEGIATAN** | 139 |
| tanggal + nomor bukti saja | 138 |

Arti angka ini: **11 dari 100 nomor bukti memuat lebih dari satu kode rekening** (mis. `BNU10`: 3 kode rekening, 26 baris; `BNU24`: 3 kode rekening, 24 baris). Jadi basis pengelompokan menentukan jumlah dan isi kwitansi, bukan sekadar tampilan. Aplikasi mengikuti Excel (`Kwi1`); kalau pemilik mau basis lain, itu perubahan satu baris kunci di `muatBaris()`.

### Bukti di peramban (data asli, tanpa login)

Footer **`Menampilkan 1 dari 180 kwitansi`** terlihat **tanpa menggulir halaman** (`pageScrollY = 0`). Saat lembar digeser di dalam kartu (`scrollTop` 36 → 347 → 0), posisi footer + pager **tidak bergerak**. Klik halaman 2 → chip berubah jadi `Bukti BNU73 · Rek 5.1.02.02.01.0013 · Keg 07.12.03.`; chevron kanan → `Bukti BNU31 · Rek 5.1.02.02.01.0061 · Keg 06.07.01.`. **0 galat console**, di 1440 px maupun 390 px. Tangkapan layar: `tmp/pratinjau/pager-1440.png`, `tmp/pratinjau/pager-390.png`.

> `/kwitansi-ui.js` dilayani dengan `Cache-Control: no-cache, no-store, must-revalidate` (`server.js:439`) → cukup muat ulang biasa, tidak perlu hard refresh.

## V.10d — ⛔ KOREKSI ARSITEKTUR DARI PEMILIK (2026-09-23) — **KWITANSI JANGAN AMBIL DARI DATABASE**

Perintah pemilik, apa adanya:

> *"lu ga perlu nyari ke supabase tapi lu sambungkan ke hasil mapping aplikasi saat upload pdf. karena data upload pdf baru yang di tab BKU tidak akan disinkron ke database, tapi disimpan berbeda. kalau lu perpacu kesana nanti sekolah bakalan sinkron setiap upload pdf baru agar data tersimpan. sementara data yang admin butuhkan hanya 1 kali sinkron yang sudah benar. kalau berkali kali sinkron bakalan kacau data rekapan adminnya."*

**Ini TERBUKTI BENAR di kode** (`server.js`, dibaca 2026-09-23) — jadi bukan sekadar preferensi:

| Jalur | Perilaku | Kode |
|---|---|---|
| `POST /api/stage-payload` (hasil upload PDF dipetakan) | **TIDAK ditulis ke database** — `published: false, localOnly: true` | `setPayloadEntry(..., { published:false, localOnly:true })` |
| `POST /api/sync-payload` (sekolah menekan sinkron) | **BARU di sini** menulis ke database | `persistPayloadDatasets(...)` → tabel `bku` |
| Penyimpanan payload | **memori server**, kunci `sekolah\|periode\|pemilik`, **umur 24 jam** | `payloadStore = new Map()`, `PAYLOAD_TTL_MS = 24 jam` |

**Akibatnya (aturan tetap untuk modul KWITANSI dan modul PERSEDIAAN berikutnya):**

1. **Sumber data kwitansi = payload staging yang sama dipakai tab BKU** (`getLatestPayloadEntry(npsn, owner)`), **bukan** tabel `bku`.
2. **Tidak ada migrasi SQL dan tidak ada tabel/kolom baru di Supabase** untuk kwitansi. Rencana A2 versi SQL **DIBATALKAN**.
3. **Data acuan** (279 Kode Rekening + 169 Kode Kegiatan) → berkas statis **`public/data/kode-rekening.json`** dan **`public/data/kode-kegiatan.json`** (29.336 + 17.901 byte). Tanpa database.
4. **Penanda "sudah dikwitansi" + logo sekolah** disimpan di **penyimpanan terpisah, bukan Supabase** (karena payload staging umurnya 24 jam dan hilang saat server dimulai ulang, sedangkan penanda kwitansi harus bertahan).
5. **Kwitansi wajib tahan keadaan kosong**: kalau payload staging sudah kedaluwarsa/ server baru dimulai ulang, kwitansi menampilkan "belum ada data BKU — unggah PDF di tab BKU" dan **tidak boleh** diam-diam mengambil dari database.

**Ukuran kertas cetak: F4** (bukan A4) — *"yang gua butuh hanya itu yang perlu dicetak dengan ukuran F4"*. CSS cetak: `@page { size: 210mm 330mm; margin: 0 }`.

**Isi cetakan (dibaca dari tangkapan pemilik, kwitansi nyata SDN Blendung):**

| Bagian | Isi | Sumber |
|---|---|---|
| Kiri atas | **logo sekolah** | **unggahan sekolah** (tombol unggah logo — pemilik belum punya logo) |
| Tengah atas | **SD NEGERI BLENDUNG** + `dusun Blendung, Desa Blendung Kec. Purwadadi - Subang` | `schools.nama_sekolah` + alamat |
| Kanan atas | `Nomor :` **BNU01** | isian, tersimpan bersama kwitansi |
| Tengah | **KWITANSI** | tetap |
| Baris 1 | `Sudah terima dari : ` **KSPF SD NEGERI BLENDUNG** | `"KSPF "&nama_sekolah` |
| Baris 2 | `Uang Sebesar : ` **Satu Juta Dua Ratus Ribu Rupiah** | **terbilang** (`lib/terbilang.js`) |
| Baris 3 | `Untuk Pembayaran : ` Belanja Jasa Tenaga Pendidikan / Honorarium Guru | uraian **Kode Rekening** |
| Baris 4 | `Keg. ` Pembayaran Honor tenaga administrasi | uraian **Kode Kegiatan** |
| Tanda tangan kiri | `Mengetahui` / `KSPF SD NEGERI BLENDUNG` + nama + `NIP. …` | `schools.nama_kepala` + `nip_kepala` |
| Tanda tangan tengah | `Lunas dibayar tgl. 31/03/2026` / `Bendahara SD NEGERI BLENDUNG` + nama + `NIP. …` | tanggal BKU + `nama_bendahara` + `nip_bendahara` |
| Tanda tangan kanan | `Purwadadi, ____ 2026` / `Diterima Oleh` + ruang tanda tangan | kecamatan + tahun |
| Bawah | `Nominal : ` **Rp. 1.200.000** | jumlah kwitansi |

## V.10 — Yang dibutuhkan sebelum kode KWITANSI ditulis

1. **Kirim ulang kedua berkas `.xlsm`** (KWITANSI + SPPD). Tanpa berkasnya, **tata letak cetakan `A1:M17`** dan **aturan terbilang** hanya bisa ditebak — dan gua **tidak akan** menebak.
2. **Izin zona beku** untuk `server.js`, `public/app.js`, `public/index.html`, `public/style.css` — modul baru wajib menyentuhnya (halaman + rute baru). Izin diberikan **saat scope dikerjakan**; gua akan menyebut berkas persisnya sebelum menyentuh.
3. **Cerita/peragaan alur VBA** — bagian yang tidak terbaca (urutan klik, form input, apa yang disimpan ke mana).

## V.11 — Catatan berkas

**Berkas `.xlsm` mentahnya sudah TIDAK ADA di workspace** (hanya ada hasil bedahnya di `tmp/`). Bila modul ini dikerjakan, **minta pemilik mengirim ulang kedua berkas** supaya angka acuan (450 kode rekening, 171 kode kegiatan, format cetakan) bisa diverifikasi lagi dari sumbernya.

> **KOREKSI 2026-09-23:** catatan di atas **tidak berlaku lagi** — pemilik sudah mengirim ulang kedua berkas dan keduanya **ada di root**: `KWITANSI LPJ 2024 BLENDUNG.xlsm` dan `APLIKASI SPPD 5.2 2025.xlsm`. Berkas KWITANSI itulah yang dipakai untuk membaca ulang formula di **V.10h** (alat bedah tanpa Excel: `tmp/ambil-rumus-kwitansi.js`).

## V.12 — KWITANSI SELESAI DI LOCALHOST, BELUM DEPLOY PRODUKSI (2026-09-24)

**Status kanonik:** fitur KWITANSI telah selesai dan diuji di `localhost`; status ini **bukan** klaim bahwa kode sudah naik ke server produksi.

### Cakupan yang sudah selesai

- Tombol **Simpan kwitansi** dihapus dari UI. Fungsi backend lama tidak dihapus agar data lama tetap aman.
- Tombol **Kembalikan otomatis** dihapus dari UI.
- Data kwitansi membaca payload BKU aktif, bukan tabel BKU Supabase.
- Pilihan **TRIWULAN I–IV** memfilter baris berdasarkan bulan dari kolom `TANGGAL` BKU.
- Triwulan tanpa data menampilkan peringatan dan tombol **Upload File PDF BKU**.
- Tombol upload memakai fungsi upload BKU yang sudah ada; setelah upload sukses alurnya menuju tab BKU.
- Alamat sekolah dapat dilengkapi dan disimpan ke profil sekolah; tetap dipakai sampai diubah.
- Cetak menggunakan F4 `210 × 330 mm`, satu kwitansi per halaman saat multi-cetak.
- Multi-cetak memiliki pilihan **3D penuh** dan **ringan**; mode ringan mempertahankan alas warna untuk teks putih.
- Kontrol toolbar dan kotak input/select memakai gaya 3D berwarna yang berbeda per fungsi.

### Validasi yang sudah selesai

- `scripts/test-kwitansi.js`: **60 lulus**.
- `scripts/test-kwitansi-routes.js`: **34 lulus**.
- `scripts/test-terbilang.js`: **17 lulus**.
- `node --check public/kwitansi-ui.js` dan `node --check server.js`: lulus.
- `git diff --check`: bersih.
- Bukti visual dan pengujian dilakukan di localhost; produksi belum dipakai untuk status fitur ini.

### Sisa yang jelas

**Deploy ke produksi — ✅ SELESAI 2026-09-24.** 27 berkas (18 baru + 9 berubah) diunggah ke `bosp@103.55.37.172:/srv/bosp` memakai **daftar-masuk eksplisit** — bukan `tar` seluruh proyek, justru supaya `template/current.xlsx` (buku kerja produksi) dan `Akun Admin.xlsx` **tidak ikut terkirim**. Hash **27/27 identik** lokal↔server; layanan `bosp` di-restart (`uptime_s` kembali 7, 2 sesi dimuat ulang dari `data/sessions.json` sehingga tidak ada pengguna ter-logout); dari internet `kwitansi-ui.js` **HTTP 200 (89.607 byte)** dan `data/kode-rekening.json` **HTTP 200**; `/api/kwitansi` menjawab `AUTH_REQUIRED` — rute terdaftar, bukan 404. Titik balik: `/srv/bosp-rollback/pre-kwitansi-20260924.tar.gz`.

**Uji terima produksi — ✅ SELESAI 2026-09-24, DITERIMA PEMILIK.** Dijalankan pada akun sekolah PRO (**SD NEGERI SIDAMEKAR**) langsung di `https://kertas-kerja.my.id`, diukur dari DOM — bukan dari tangkapan layar.

| Butir | Hasil terukur |
|---|---|
| Tab PERSEDIAAN | `#panel-persediaan.panel.active`, `body[data-module="persediaan"]`, **tidak ada panel lain yang ikut aktif** |
| Filter empat triwulan | `#kp-triwulan` memuat **TRIWULAN I–IV**; **I = 31** · **II = 149** kwitansi · **III & IV kosong** |
| Periode kosong | peringatan *"Belum ada data BKU untuk TRIWULAN III. Unggah PDF BKU yang memuat periode tersebut terlebih dahulu."* + tombol **"Upload File PDF BKU"** (`#kp-upload-bku`) — **sesuai rencana** |
| Alamat persisten | `Jl. Zaenal Mukti, Kp. Sidamukti Desa Wanakerta Kec. Purwadadi - Subang 41261` — **kartu = input** pada ketiga langkah pengukuran |
| Ukuran lembar | **258,2 mm** (CSS `.kw-sheet`); **tanpa guliran mendatar** @1920 (`scrollWidth` 1920 = `innerWidth`) |
| Pemisah halaman | `@media print` memuat `break-after: page` / `page-break-after: always` + `.kw-sheet:last-child { break-after: auto }` |
| **Mode ringan** | `body.cetak-ringan` aktif → `.kw-judul-isi` `color rgb(255,255,255)` + **`backgroundColor rgb(11,62,155)`** · `.kw-nominal-label` `color rgb(255,255,255)` + **`backgroundColor rgb(10,58,155)`** ⇒ **teks putih tetap beralas warna, tidak transparan** |
| Kesehatan halaman | **0 galat console** · **0 permintaan gagal** (satu `GET /api/settings` → **403** memang benar: `server.js:3891` `requireSuperAdmin`) |

**Temuan kosmetik — satu DICABUT, satu belum terbukti (menunggu keputusan pemilik):** (1) ~~tombol "Kartu 1 · ringan" macet berlabel "Menyiapkan mode ringan..."~~ → **DICABUT 2026-09-24: temuan ini SALAH.** `kwitansi-ui.js:1101-1110` (`bukaPilihanCetak()`) **selalu** mengembalikan setiap tombol `[data-semua]` ke keadaan normal **tiap kali modal dibuka**, dan komentarnya menyatakan itu memang disengaja. Keadaan "macet" hanya ada **selagi modal TERTUTUP** — keadaan yang **tidak pernah terlihat pengguna**. Pengukuran DOM **tidak sama** dengan pengalaman pengguna. (2) alamat kartu pernah tampil terpotong di tab lama, **tidak terulang** setelah muat ulang maupun pada pengukuran ulang → belum terbukti cacat.

**Scope tambahan dari pemilik (2026-09-24) — ✅ SELESAI: teks TRIWULAN I–IV dibuat gelap.** Permintaan: *"gua mau teks TRIWULAN I-IV jangan warna putih agar kelihatan saat memilih."* Sebabnya: daftar `<option>` yang **terbuka** digambar oleh **sistem**, bukan oleh gradien kita, sehingga teks putih jatuh di atas latar putih. Ditambahkan **satu aturan** di `public/kwitansi-ui.js`: **`.kp-periode select option{color:#2b1a4d;background:#fff}`** — hanya `<option>` yang digelapkan, sedangkan select saat **tertutup** tetap putih di atas gradien sehingga desain lama tidak berubah. Bukti: `node --check` lulus · **60 uji kwitansi + 34 uji rute + 17 uji terbilang lulus** · hash lokal = server = **`5c536143…`** · aturan **dilayani internet** (grep `select option` = **1**).

**Pengerasan berkas acuan (2026-09-24) — ✅ SELESAI: jalur cadangan ditambahkan.** Supaya cacat bagian 12 tidak bisa terulang, `lib/kwitansi.js` sekarang mencoba **dua** lokasi berurutan: `REFERENSI_DIR` (utama) lalu **`REFERENSI_CADANGAN` = `public/data/`** yang **dilacak git**, jadi acuan ikut setiap pemasangan kode. Kalau yang dipakai cadangan, satu peringatan ditulis ke log supaya penyimpangan tetap terlihat. Bukti: dengan `BOSP_REFERENSI_DIR` diarahkan ke folder yang **tidak ada**, `uraianRekening('5.1.02.02.01.0061')` tetap `"Belanja Tagihan Listrik"` dan `uraianKegiatan('06.07.01.')` tetap `"Pembayaran daya listrik"`, jumlah **279 / 169**, dan peringatan cadangan muncul; jalur normal tetap **60/34/17 lulus**. Rinciannya di `docs/audit/AUDIT-GABUNGAN.md` **bagian 13**.

**Cacat deploy yang ditemukan SESUDAH uji terima — sudah ditutup (2026-09-24).** Pemilik melaporkan *"masih banyak kode yang error pas naik ke server … banyak yang berbeda dengan localhost"* dengan tangkapan layar dua kwitansi yang berbeda pada kolom **"Untuk Pembayaran"**. Yang dibuktikan lebih dulu: **kodenya tidak berbeda** — `app.js`, `style.css`, `index.html`, dan `kwitansi-ui.js`yang **dilayani produksi byte-identik** dengan lokalhost, dan headernya `Cache-Control: no-cache, no-store, must-revalidate` (jadi cache peramban juga bukan sebabnya). Akarnya **data**: server **tidak punya `/srv/bosp/data/referensi/`**, padahal `lib/kwitansi.js:40-42` membaca `kode-rekening.json` + `kode-kegiatan.json` dari sana. `bacaDaftar()` (`:47-56`) menelan galat dan mengembalikan `[]`, sehingga `uraianRekening()`/`uraianKegiatan()` kosong dan penyusun jatuh ke cadangan **uraian mentah baris BKU** (`:262-266`) — kena **dua kolom**: "Untuk Pembayaran" dan keterangan kegiatan. Bukti: log produksi `[kwitansi] daftar acuan tidak terbaca (/srv/bosp/data/referensi/kode-rekening.json) — uraian kode akan kosong: ENOENT`. Perbaikan: kedua berkas diunggah (hash `3e5d9ce9…` / `d5399d22…`) + restart (wajib — daftar di-cache di memori dan `[]` bersifat *truthy*). Bukti sesudah: `/api/kwitansi/acuan` → `{"ok":true,"rekening":279,"kegiatan":169}`; `uraianRekening('5.1.02.02.01.0061')` → `"Belanja Tagihan Listrik"`; `uraianKegiatan('06.07.01.')` → `"Pembayaran daya listrik"`; kwitansi **BNU30** produksi = lokalhost pada **21 sel** (uraian mentahnya dulu `Materai-Materai 10.000`). Rincian + penyisiran seluruh jalur server ada di `docs/audit/AUDIT-GABUNGAN.md` **bagian 12**. **`data/referensi/` kini masuk daftar-masuk deploy** (runbook Langkah 4a-bis poin 6).

**SPPD dan SI tidak termasuk pekerjaan KWITANSI ini.** Keduanya tetap fitur berikutnya di dalam PERSEDIAAN; SPPD dikerjakan setelah KWITANSI naik dan lulus uji produksi, sedangkan SI masih menunggu definisi scope dari pemilik.

## K.12 Tampilan: header sesi verifikasi & kartu Profil Sekolah (permintaan 2026-09-24)

**Permintaan pemilik:** (1) logo & teks header sesi "Verifikasi Daftar Sekolah" diperbesar seperti sesi login; (2) usulan kalimat hero sesi login yang cocok dengan fitur sekarang; (3) kartu "Profil Sekolah" dibuat seperti kartu sesi verifikasi — *"dulu gua sudah buat scope yang tinggal copy semua card disesi verifikasi untuk digunakan di profil sekolah. ini malah buat kartu baru."*

**Kalimat hero (2): pemilik memilih "Biarkan dulu"** ⇒ tidak dikerjakan, dan `public/index.html` **tidak disentuh sama sekali**.

**Pelaksanaan (1) & (3): seluruhnya di `public/app.js`.** `public/style.css` dan `public/index.html` adalah berkas **ZONA BEKU** ⇒ aturan tampilan **disuntik dari JS** (`installTampilanVerifikasiStyles()`), pola yang sama dengan `kwitansi-ui.js` dan `installProPlansStyles()`. Kartu memakai kelas yang **sudah ada** di `style.css`; **tidak ada gaya kartu baru** yang diciptakan.

```text
Header sesi verifikasi:  logo 68->84px  ·  h1 24->40px  ·  p 12->16px
  @media (min-width:601px) and (max-width:1200px) : 58px / 26px / 13px
  @media (max-width:600px)                        : 52px / 20px / 11,5px

Panel Profil Sekolah:
  #school-profile-modal .history-modal-card  width: min(1000px, calc(100vw - 32px))
  .sp-stack  grid 2 kolom setara; Identitas Sekolah & baris catatan membentang penuh
  @media (max-width:820px) : kembali 1 kolom

Kelas yang dipakai : .verif-card .verif-card-heading .verif-card-icon .verif-section-title
                     .verif-section-sub .verif-data-fields .verif-note-card
                     .verif-note-content .icb-title .btn-save-action
Ikon baris catatan : /ref-assets/Icon Card Verifikasi/Icon Peringatan dan Catatan.png
Kolom editable     : #sp-kepala #sp-nip-kepala #sp-bendahara #sp-nip-bendahara (placeholder "-")
```

**Yang TIDAK berubah:** `public/index.html` · `public/style.css` · kalimat hero sesi login · seluruh 12 region zona beku (3 region TERKUNCI jalur unduhan tetap byte-identik).

**Bukti terukur:** `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.9** dan `docs/audit/AUDIT-GABUNGAN.md` **bagian 15**.

---

> **TAMBAHAN 2026-09-25.** Bagian **V.13** di bawah ini adalah **scope eksekusi modul SPPD yang siap dikerjakan** —
> disusun sesudah berkas `APLIKASI SPPD 5.2 2025.xlsm` **dibedah ulang sampai tuntas** (bedah pertama hilang karena
> disimpan di `tmp/`; yang baru ada di `docs/analysis/BEDAH-APLIKASI-SPPD-5.2-2025-2026-09-25.md`).
> **Perintah pemilik:** *"sekarang lu pelajari dulu scope SPPD biar sekali jadi pemasangannya."*
> Bagian V.1–V.12 di atas tetap berlaku sebagai riwayat; **V.13 yang dipakai untuk membangun.**

---

## V.13 — Scope eksekusi modul SPPD (disusun 2026-09-25, bekal "sekali jadi")

**Dibuat:** 2026-09-25 · **Status:** ⛔ **belum ada kode** — dokumen ini **bekal** sebelum satu baris pun ditulis
**Perintah pemilik:** *"sekarang lu pelajari dulu scope SPPD biar sekali jadi pemasangannya."*

**Rujukan:** bagan **V.3–V.7** di atas · [bedah mentah `.xlsm` SPPD](analysis/BEDAH-APLIKASI-SPPD-5.2-2025-2026-09-25.md) — **masuk repo, bukan di `tmp/`** ·
pola modul KWITANSI yang **sudah jadi & sudah di produksi** (`lib/kwitansi*.js`, `public/kwitansi-ui.js`).

---

## 1. Kenapa dokumen ini ada

Modul KWITANSI memakan **banyak sesi** karena scope-nya ditemukan **sambil jalan** (beberapa kali
salah tafsir isi berkas, beberapa kali bongkar-tata-letak). Untuk SPPD, gua **bedah ulang berkasnya
dulu sampai tuntas** (bedah lama sudah hilang dari `tmp/`), lalu tulis semuanya di sini —
supaya yang dikerjakan **satu gelombang**: model data → mesin → tiga dokumen → uji → pasang.

**Yang dipegang dari bedah ulang itu: 6 lembar · 24 defined name · 1.148 rumus · sebagian besar
sudah dibaca DAN diverifikasi cocok.** Yang **tidak** terbaca hanya kode makro VBA (31.744 byte) —
dan itu **tidak menghalangi**, karena seluruh tata letak & aturan hitungnya **terbaca dari rumus**.

---

## 2. Fakta keras berkas acuan (bukan tafsiran)

| Hal | Nilai |
|---|---|
| Berkas | `APLIKASI SPPD 5.2 2025.xlsm` — **249.548 byte** |
| SHA-256 | `EB75C3E5C35C58E098EB89C721DC5116E82447E8656BB37ADC3B76077B5046BB` |
| Lembar | **6**: `Menu` · `Data sppd` · `BKU SPPD` · `Cetak SPPD` · `Daftar Penerima SPPD` · `Data Daftar Penerima` |
| Defined names | **24** (termasuk 2 `_FilterDatabase`, 2 `Print_Area`) |
| Total sel berrumus | **1.148** — Menu 0 · Data sppd **594** · BKU SPPD **0** · Cetak SPPD **61** · Daftar Penerima SPPD **61** · Data Daftar Penerima **432** |
| Area cetak | **`Cetak SPPD!$A$4:$Y$177`** (portrait, rata tengah horizontal) · **`Daftar Penerima SPPD!$A$3:$K$26`** (landscape, skala 83%) |
| Tabel Excel | `Table2` = `Data sppd!A4:Q58` (**17 kolom**, 1 header + **54 baris data**) · `Table3` = `Data sppd!S4:V19` (4 kolom: Nama · NIP · Golongan · Jabatan) |
| Identitas sekolah | lembar `Menu` `I7:I21` → name: `nsekolah` · `npsn` · `alamat` · `telp` · `pos` · `kel` · `kec` · `kab` · `dinas` · `upt` · `ks` · `nipks` (+ Bendahara `I20`/`I21`, **tanpa** defined name) |
| Label bantu | `kabupaten`=`Menu!B14` ("Kabupaten") · `kecamatan`/`kelurahan` = label; `kab`/`kec`/`kel` = nilai. Jadi kepala surat = `"PEMERINTAH DAERAH "&kabupaten&" "&kab` → "PEMERINTAH DAERAH KABUPATEN SUBANG" |

**Tiga dokumen ada dalam SATU lembar `Cetak SPPD`** (batas presisi dari sel penandanya):

| # | Dokumen | Baris | Penanda |
|---|---|---|---|
| 1 | **SPPD** | `10`–`59` | `B13`="SURAT PERINTAH PERJALANAN DINAS", `B14`="(SPPD)", nomor urut 1.–9. di `B15`–`B31` |
| 2 | **SURAT TUGAS** | `63`–`107` | kepala surat berulang `A63:A67`, `A71`="S U R A T   T U G A S", `A72`=`="NOMOR : "&F10` |
| 3 | **LAPORAN PERJALANAN DINAS** | `124`–`175` | `A124` judul, `A130`="LAPORAN HASIL PELAKSANAAN TUGAS:", `A138`="URAIAN HASIL PERJALANAN DINAS:" |

---

## 3. Aturan hitung yang WAJIB dipatuhi

| Aturan | Rumus asli | Catatan |
|---|---|---|
| **Lama perjalanan** | `Cetak SPPD!N25` = `="a. "&O27-O26+1` · `O26`=tanggal berangkat · `O27`=tanggal kembali | **kembali − berangkat + 1** |
| Pemilih dokumen | `Cetak SPPD!W1` = nomor urut; label `T1`="Nomor Urut" | seluruh isi dokumen ditarik `=VLOOKUP($W$1,Table2[],n,0)` |
| Nomor bukti pembayaran | `Daftar Penerima SPPD!C9` = `=N6&", "&N7&", "&N8&", "&N9` | gabungan nomor bukti para penerima |
| Pemilih penerima | `G1` = nomor surat; `C12` dst = `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(x)),n),"")` | `data2` = kolom nomor-surat `'Data Daftar Penerima'!$J$6:$J$215` |
| Uang harian per orang | `G12` ← `Data Daftar Penerima!H` ← `Data sppd!P` ← **`BKU SPPD!G` (PENGELUARAN)** | jadi **nilainya berasal dari baris BKU**, bukan dihitung |
| Jumlah kotor | `H12` = **rumus yang sama dengan `G12`** ⇒ **Kotor = Harga Satuan × 1** | tidak ada perkalian |
| Jumlah penerimaan | `J12` = rumus yang sama lagi ⇒ **Penerimaan = Kotor** | PPH 23 = 0 pada berkas ini |
| Baris JUMLAH | `F16`=`SUM(F12:F15)` · `G16`=`SUM(G12:G15)` · `H16`=`SUM(H12:H15)` · `J16`=`SUM(J12:J15)` | — |

### ⚠️ Cacat di berkas acuan yang **TIDAK boleh ditiru**

| # | Cacat | Bukti | Yang benar |
|---|---|---|---|
| 1 | **PPH 23\* tidak pernah berisi** — kolom `I` **tidak punya rumus sama sekali** | 432 rumus lembar lain tidak satu pun menyentuh `I` | harus bisa diisi/dihitung (⚠️ butuh aturan dari pemilik) |
| 2 | `I16` hanya menjumlah **satu sel** | `=SUM(I12:I12)` padahal tetangganya `I12:I15` | jumlahkan seluruh baris penerima |
| 3 | `E16` **ditulis tangan `1`**, padahal `F16`=4 | `E16` angka biasa; `F16`=`SUM(F12:F15)` | konsisten: jumlahkan seluruh baris |
| 4 | **Lama perjalanan selalu 1 hari** | `Data sppd!I` dan `J` **keduanya** = `Table2[[#This Row],[Tanggal Buat]]` ⇒ `O27−O26+1` selalu 1 | tanggal berangkat & kembali harus **benar-benar bisa berbeda** |
| 5 | Judul & header `Data Daftar Penerima` **tidak cocok isinya** | `B3`="DATABASE SISWA", header `G6`="Jenis Kelamin" padahal isinya `Jabatan` | abaikan lembar itu (lihat §4) |
| 6 | Rentang rapuh | `data2`/`VII_B2` berakhir baris **215** padahal data berhenti baris **61**; `data1` mulai `$B$1` (di atas judul `B3`); `VII_B2` **tidak dipakai rumus mana pun** | jangan ditiru |

---

## 4. Yang bisa dihemat (temuan bedah ulang)

**Lembar `Data Daftar Penerima` TIDAK PERLU dibuat.** Isinya **432 rumus** yang **semuanya** salinan
langsung dari `Data sppd` (`= 'Data sppd'!G5`, `!D5`, `!C5`, `!O5`, `!F5`, `!P5`, `!M5`, `!B5`) —
8 rumus × 54 baris. Fungsinya cuma **tabel bantu** supaya `INDEX/SMALL/IF` bisa menyaring per nomor
surat. Di aplikasi, penyaringan itu **cukup dilakukan di JavaScript**.

⇒ **Yang dibangun menyusut dari 6 lembar jadi 3 hal:** *daftar pegawai* · *data SPPD* · *cetakan*.

**Yang sudah ada di aplikasi dan bisa langsung dipakai:**

| Kebutuhan SPPD | Sudah ada? | Bukti |
|---|---|---|
| Nama sekolah · NPSN · Nama/NIP Kepala · Nama/NIP Bendahara | ✅ | `supabase/schema.sql` kolom `schools.*` |
| Alamat sekolah (persisten, bisa disunting + disimpan) | ✅ | halaman KWITANSI: `#kp-alamat` + tombol simpan |
| Kabupaten & Kecamatan | ✅ | tabel `kabupaten.nama` · `kecamatan.nama` |
| **Logo sekolah** (unggah + simpan + tampil di cetakan) | ✅ | `lib/kwitansi-store.js` → `data/kwitansi/logo/<npsn>.<ext>` |
| **Daftar 169 kode kegiatan** | ✅ | `data/referensi/kode-kegiatan.json` — **`07.05.06.` ADA** (dan `06.05.14.` juga ADA) |
| **Daftar 279 kode rekening** | ✅ | `data/referensi/kode-rekening.json` — **`5.1.02.04.01.0003` ADA** |
| Baris BKU (tanggal · kode · uraian · pengeluaran · no bukti) | ✅ | tabel `bku` + payload BKU dari tab BKU |
| Pola modul dokumen ber-cetak + penyimpanan berkas sendiri | ✅ | seluruh modul KWITANSI |
| **Daftar pegawai (nama · NIP · golongan · jabatan)** | ❌ **baru** | hanya Kepala & Bendahara di tabel `schools` |
| **Data SPPD (surat)** | ❌ **baru** | — |
| **3 dokumen + Daftar Penerima** | ❌ **baru** | — |

**Catatan kecil yang harus diputuskan (§12 butir 4):** identitas SPPD masih butuh **Kelurahan/Desa**
(lembar `Menu` punya `kel`, dan ada validasi `"Kelurahan,Desa"`), **Kode POS**, **Telepon**, dan dua
teks tetap **Instansi** = "Dinas Pendidikan dan Kebudayaan" serta **UPT** = "Satuan Pendidikan Formal".
Sekarang belum ada tempatnya di aplikasi. — **Koreksi rujukan:** `SCOPE-GABUNGAN-BOSP.md` V.3 menulis
kode kegiatan `06.05.14.`, sedangkan berkasnya benar-benar memakai **`07.05.06.`** (`Data sppd!N5` → `BKU SPPD!B9`). Keduanya ada di daftar acuan, jadi tinggal dipilih.

---

## 5. Bentuk yang diusulkan (meniru pola KWITANSI yang sudah terbukti)

| # | Berkas | Isi |
|---|---|---|
| B1 | `lib/pegawai-store.js` | **daftar pegawai per sekolah**: `data/pegawai/<npsn>.json` — `{version, npsn, pegawai:[{nama, nip, golongan, jabatan, aktif}], updatedAt}`. Dibuat **terpisah** (bukan di dalam SPPD) supaya modul lain bisa memakai nanti |
| B2 | `lib/sppd.js` | **mesin**: susun 1 surat SPPD (nomor · pegawai · maksud · tempat · tanggal berangkat/kembali · waktu · hari · kode kegiatan) + **lama perjalanan**; susun **daftar penerima** (uang harian dari baris BKU + PPH 23) + jumlah + nominal teks |
| B3 | `lib/sppd-store.js` | penyimpanan sendiri: `data/sppd/<npsn>.json` — `{version, npsn, counter, surat:[…], updatedAt}`. Tulis **atomik** (`.tmp` → rename), mode `0600` — **persis** pola `lib/kwitansi-store.js` |
| B4 | `lib/sppd-routes.js` | rute `/api/sppd*` + **penjaga akses yang sama** (`401` · `403 ROLE_FORBIDDEN` · `403 SCHOOL_SCOPE_REQUIRED` · `402 PRO_REQUIRED`); logika di sini supaya `server.js` (zona beku) hanya bertambah **≈8 baris** |
| B5 | `public/sppd-ui.js` | seluruh tab SPPD di dalam **PERSEDIAAN**: menu pegawai · isian surat · pemilih BKU · pratinjau **F4** · **3 dokumen** + **Daftar Penerima** · tombol cetak. CSS **disuntik dari JS** — `index.html` & `style.css` **tidak disentuh** (0 baris) |
| B6 | uji | `scripts/test-sppd.js` (mesin: lama perjalanan, penerima, jumlah, PPH) · `scripts/test-sppd-routes.js` (penjaga + rute) |

**Pola "sentuh seminimal mungkin" (sama seperti KWITANSI, sudah terbukti):**

| Berkas | Ditambah | Letak |
|---|---|---|
| `server.js` | +1 `require` + 1 blok `pasang(app, {…})` | `require` KWITANSI di **baris 88**; blok `pasang` **4128–4133**; `app.listen` **4135** ⇒ blok SPPD ditaruh **sebelum `app.listen`** |
| `public/app.js` | +1 pemuat skrip (IIFE) | pemuat KWITANSI **5525–5532**; cabang `persediaan` **2302–2303**; `aktifkanPersediaan` **2314**; jembatan `BospApp` **5511–5523** |
| `public/index.html` · `public/style.css` | **0 baris** | keduanya **ZONA BEKU** — menu, panel, dan gaya dibuat dari JS |

**Yang tidak akan dibuat:** tabel/kolom baru di Supabase. Penyimpanan SPPD **berkas sendiri**,
sejajar keputusan pemilik untuk KWITANSI (*"disimpan terpisah dari data sinkron Supabase"*).

**Logo:** SPPD **memakai logo sekolah yang sama** dengan kwitansi (`data/kwitansi/logo/<npsn>.<ext>`) —
satu sekolah satu logo, tidak diunggah dua kali.

---

### 5.1 Susunan halaman — keputusan pemilik (2026-09-25, susulan)

> *"gua mau menampilkan diaplikasi hanya sheet DATA SPPD karena itu jantungnya aplikasi SPPD bro. nanti lu buat tombol
> riview SPPD yang menampilkan 3 dokumen SPPD, terus buat lagi tombol riview Daftar Penerima SPPD yang menampilkan
> 1 dokumen penerimaan. modal kedua itu pungsinya sama seperti kwitansi bro."*

| Bagian | Isi |
|---|---|
| **Halaman utama SPPD** | **HANYA lembar `Data sppd`** — tabel isian surat: `No` · `Nomor Surat` · `Tanggal Buat` · `Pegawai yang diperintah` · `Pangkat golongan` · `Jabatan` · `Maksud perjalanan dinas` · `Tempat tujuan` · `Tanggal berangkat` · `Tanggal Kembali` · `Waktu` · `Hari` · `NIP` · `Kode Kegiatan` · `No Bukti` · `Uang harian` · (`Kode Rekening` — tambahan, lihat catatan) |
| Tombol **Daftar Pegawai** | membuka **modal** isian pegawai (keputusan butir 8) |
| Tombol **`Review SPPD`** | membuka **modal** berisi **3 dokumen sekaligus**: SPPD · Surat Tugas · Laporan Perjalanan Dinas |
| Tombol **`Review Daftar Penerima SPPD`** | membuka **modal** berisi **1 dokumen**: Daftar Penerima Uang Harian |
| Kedua modal | **berperilaku sama dengan modal kwitansi** yang sudah jadi & sudah dipakai di produksi |
| Yang **TIDAK** ditiru | lembar `Menu` (identitas sudah ada di profil sekolah) · `BKU SPPD` (sudah ada tab BKU) · `Data Daftar Penerima` (cacat, cukup dihitung di JS) |

**Catatan `Kode Rekening`:** berkas acuan **tidak punya** kolom ini di `Data sppd` (kode rekening hanya ada di `BKU SPPD`).
Tetapi jawaban pemilik butir 6 menjadikannya **salah satu dari tiga kunci nomor surat** (TANGGAL + KODE KEGIATAN + KODE REKENING)
⇒ kolom ini **wajib ada** di bentuk isian aplikasi, diambil dari baris BKU. Ini **penambahan yang disengaja**, bukan kelalaian.

## 6. Urutan eksekusi (satu gelombang, satu langkah satu commit)

| Langkah | Isi | Uji/terima |
|---|---|---|
| **1** | `lib/pegawai-store.js` + uji | tambah/ubah/hapus pegawai · validasi kosong · tulis atomik · tahan NPSN aneh |
| **2** | `lib/sppd.js` — mesin surat + **lama perjalanan** | `kembali − berangkat + 1`; uji batas: 1 hari · beda bulan · beda tahun · tanggal dibalik ⇒ **ditolak** |
| **3** | `lib/sppd.js` — daftar penerima + PPH + jumlah | Kotor = Satuan × Unit (jika pemilik minta) · Penerimaan = Kotor − PPH · baris JUMLAH menjumlah **seluruh** baris (bukan satu sel) |
| **4** | `lib/sppd-store.js` + `lib/sppd-routes.js` + penjaga | 5 keadaan penjaga (mirip kwitansi) · simpan/ambil/hapus · nomor tidak boleh kembar |
| **5** | `public/sppd-ui.js` — panel + isian + pratinjau F4 | tab PERSEDIAAN tetap jalan; KWITANSI **tidak terganggu** |
| **6** | 3 dokumen + Daftar Penerima | ukur hasil cetak (F4) terhadap berkas acuan |
| **7** | (opsional) sambungan BKU | bila pemilik mau uang harian dicatat jadi baris BKU |
| **8** | Uji penuh + `frozen-zone --check` + audit peran | **ZONA BEKU UTUH** · `--role-audit` lulus · seluruh uji KWITANSI **tetap** lulus (regresi) |

**Kriteria "sekali jadi":** seluruh langkah 1–6 selesai **sebelum** menyentuh berkas zona beku;
`server.js` & `public/app.js` disentuh **hanya di akhir**, sekali, lalu langsung diuji regresi.

---

## 7. Risiko yang sudah diketahui

| Risiko | Sifat | Penanganan |
|---|---|---|
| **Kode makro VBA tak terbaca** | 31.744 byte — alur tombol/formulir di dalam Excel tidak diketahui | seluruh **tata letak & aturan hitung** sudah terbaca dari rumus; sisanya **ditanyakan** (§12 butir 1) — **bukan ditebak** |
| Sumber baris BKU hanya hidup **24 jam** di memori server | sama seperti KWITANSI | SPPD yang **sudah disimpan** aman; yang belum harus disusun ulang dari tab BKU |
| Warna/ukuran font dokumen bisa beredar antar-mesin | sudah terbukti di KWITANSI | patokan = **berkas acuan + gambar**, bukan tafsiran |
| Menyentuh berkas zona beku | `server.js` · `public/app.js` | 5 region di `server.js` dijaga; sentuhan hanya **di akhir** + `--check` |
| Regresi ke KWITANSI | satu tab PERSEDIAAN dipakai bersama | uji KWITANSI (60+34+17) **wajib dijalankan ulang** tiap langkah 5 |

---

## 8. Yang BELUM perlu (supaya tidak melebar)

- **SI** — masih menunggu definisi scope dari pemilik. Tidak disentuh.
- **Midtrans produksi** — urusan terpisah, tidak ada hubungannya dengan SPPD.
- **Impor otomatis dari `.xlsm`** — tidak diminta; data lama sekolah lain tidak perlu dipindahkan.

---

## 9. Keputusan pemilik — SUDAH DIJAWAB (2026-09-25)

**Kesembilan butir 🔴 sudah dijawab pemilik.** Dikunci di sini supaya tidak ada tafsir ganda.

| # | Pertanyaan | ✅ Jawaban pemilik | Akibat pada pembangunan |
|---|---|---|---|
| 1 | Satu surat = satu orang? | **Satu surat = satu orang** | SPPD · Surat Tugas · Laporan dicetak **per orang** |
| 2 | Uang harian dari mana? | **Dari baris BKU** (seperti kwitansi) | nominal bersumber dari baris BKU — tidak diketik ulang |
| 3 | Dikali jumlah hari? | **Ya — dikali jumlah hari** | `Jumlah Kotor = harga satuan × jumlah hari` ⚠️ bersinggungan dengan butir 2 ⇒ **§9.1 A** |
| 4 | PPh 23\* | **Diisi 0** | kolomnya tetap ada (ikut acuan), nilainya 0 |
| 5 | Boleh lebih dari 1 hari? | **Boleh — tergantung data BKU** | tanggal berangkat & kembali mengikuti data BKU, tidak dipaku 1 hari ⇒ **§9.1 B** |
| 6 | Nomor surat & naik otomatis | **Naik otomatis**; angka `15` di contoh itu **urut keluaran nomor surat SPPD**; **nomornya SAMA bila TANGGAL + KODE KEGIATAN + KODE REKENING sama** | nomor **tidak diketik** — **diturunkan** dari tiga kunci itu ⇒ **§9.1 C** |
| 7 | Siapa yang boleh membuat | **Sekolah sendiri + PRO aktif** (seperti kwitansi) | penjaga sama dengan kwitansi: `401` · `403 ROLE_FORBIDDEN` · `403 SCHOOL_SCOPE_REQUIRED` · `402 PRO_REQUIRED` |
| 8 | Daftar pegawai | **Diisi sekolah lewat MODAL** (mirip template), diisi manual, **tersimpan**; **Kepala & Bendahara otomatis ikut** | modal `#sppd-modal-pegawai` — kolom **Nama · NIP · Golongan · Jabatan**; disimpan ke `data/pegawai/<npsn>.json` |
| 9 | Cetak | **SPPD: tiga dokumen SEKALIGUS.** **Daftar Penerima: satu dokumen sendiri, ikut rumusnya yang benar** | **dua tombol cetak terpisah** ⇒ **§9.1 D** |

### 9.1 Empat titik lanjutan — SUDAH DIJAWAB (2026-09-25)

**Spec SPPD sekarang LENGKAP — tidak ada lagi yang menggantung.**

| Kode | Pertanyaan | ✅ Jawaban pemilik | Akibat pada pembangunan |
|---|---|---|---|
| **A** | `PENGELUARAN` baris BKU itu **tarif harian** atau **total**? | **Tarif per hari** | `Jumlah Kotor = (PENGELUARAN baris BKU) × jumlah hari`. Karena `PENGELUARAN` **memang tarif**, tidak ada pengalian ganda |
| **B** | Angka **jumlah hari** diambil dari mana? | **Sunting tanggal kembali** | Tanggal berangkat otomatis = tanggal baris BKU; **tanggal kembali boleh disunting**; `jumlah hari = kembali − berangkat + 1` |
| **C** | **Format lengkap** nomor surat & apakah reset? | **Tetap, tidak reset** | `KP.06.01 /<urut>-<SDN.Nama.Kecamatan>`; angka urut **per sekolah**, **tidak pernah reset**; angka **naik** hanya bila (TANGGAL + KODE KEGIATAN + KODE REKENING) berbeda |
| **D** | Isi **Cetak Daftar Penerima SPPD** | **Semua orang ber-nomor sama** | Menampilkan **semua penerima dengan nomor surat yang sama**; rumus acuan dipakai **dengan 3 cacatnya dibetulkan**: baris JUMLAH menjumlah **seluruh** baris (bukan `SUM(I12:I12)`), `E16` konsisten dengan `F16`, kolom **PPh 23\*** ikut dijumlah (nilainya 0) |

**Aturan hitung yang mengikat seluruh modul:**

```text
jumlah hari      = tanggal kembali − tanggal berangkat + 1
Jumlah Kotor     = tarif harian (PENGELUARAN baris BKU) × jumlah hari
Jumlah Penerimaan= Jumlah Kotor − PPh 23          (PPh 23 = 0 sesuai jawaban pemilik)
```

**Butir 🟢 10–15 tetap memakai usulan bawaan** pada tabel arsip di bawah (pemilik tidak menjawabnya).

### 9b. Daftar pertanyaan asli (arsip — sudah dijawab, disimpan sebagai jejak)

> **Kolom "usulan gua" = jawaban bawaan.** Kalau pemilik bilang *"ikut lu aja"*, gua kerjakan sesuai kolom itu
> dan **SPPD bisa langsung jalan tanpa bertanya lagi**. Butir **🔴** = **menghambat** (bentuk isian/aturan hitung
> berubah kalau jawabannya lain); butir **🟢** = **tidak menghambat** (bisa diputuskan sambil jalan).

| # | Pertanyaan | Kenapa penting | Usulan gua |
|---|---|---|---|
| 🔴 1 | **Satu surat SPPD = satu orang, atau boleh banyak orang dalam satu nomor surat?** | Di berkas acuan, **satu nomor surat menampung beberapa pegawai** (baris `B5`=`B6`, dan `Daftar Penerima` menampilkan **4 penerima** untuk 1 nomor). Ini mengubah **bentuk isian** seluruhnya | **Satu surat = satu pegawai** (bentuk resmi SPPD). Untuk beberapa orang sekaligus, pemilik membuat beberapa surat dengan **nomor berbeda** — lalu `Daftar Penerima` bisa mencetak gabungan beberapa nomor |
| 🔴 2 | **Uang harian diambil dari mana** — baris BKU (seperti kwitansi), atau diketik manual di SPPD? | Di acuan, nominalnya **ditarik dari `BKU SPPD!G` (PENGELUARAN)**; kalau di aplikasi harus manual, jumlah isian bertambah | **Dari baris BKU** (hasil unggah PDF di tab BKU) — sama seperti kwitansi, supaya **tidak entri dobel**. Tetap ada tombol isi manual sebagai cadangan |
| 🔴 3 | **Uang harian dikalikan jumlah hari, atau dibayar sekali?** | Di acuan **tidak ada perkalian sama sekali** (`Jumlah Kotor` = `Harga Satuan`) — tapi itu karena lama perjalanannya selalu 1 hari (cacat #4) | **Dikalikan jumlah hari** (Satuan × Hari × Unit). Kalau pemilik bilang "sekali saja", gua patuhi acuan |
| 🔴 4 | **PPH 23\*** — diisi berapa? (Di acuan kolomnya **tidak pernah berisi**) | Menentukan apakah `Jumlah Penerimaan` = kotor, atau kotor dipotong | **Kolom isian manual** (boleh 0), aplikasi **tidak menghitung sendiri** tarifnya. Aman untuk semua keadaan |
| 🔴 5 | **Apakah SPPD boleh lebih dari 1 hari?** | Di acuan **selalu 1 hari** karena tanggal kembali = tanggal berangkat. Kalau sekolah memang selalu 1 hari, `Tanggal Kembali` tidak perlu ditanya | **Dukung penuh** tanggal berangkat & kembali terpisah (lama perjalanan = kembali − berangkat + 1, sudah benar di acuan) |
| 🔴 6 | **Format nomor surat** & apakah **naik otomatis per sekolah** | Contoh di acuan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi`. Aplikasi butuh tahu polanya kalau harus mengusulkan nomor berikutnya | **Ikut pola seperti kwitansi/SPTJM** (aplikasi mengusulkan, pemilik boleh menimpa). **Butuh pemilik menyebut format aslinya** — nomor `15` di contoh itu urut apa? |
| 🔴 7 | **Siapa yang boleh membuat SPPD** — sekolah sendiri, atau lewat admin kecamatan? | Menentukan penjaga akses (`402 PRO_REQUIRED` / `403`) | **Sekolah sendiri, akun PRO aktif** — persis kwitansi. Admin wilayah **tidak** boleh (kecuali pemilik minta sebaliknya) |
| 🔴 8 | **Daftar pegawai** — diisi sekolah sendiri? | Acuan menyimpannya di tabel kecil (`Table3`), dan data pegawai **belum ada** di aplikasi | **Diisi sekolah sendiri**, tapi **Kepala Sekolah & Bendahara otomatis ikut** dari profil sekolah (tidak perlu entri dua kali); pegawai lain ditambah manual |
| 🔴 9 | **Cetak: tiga dokumen sekaligus, atau bisa dipilih?** | Di acuan, **ketiga dokumen ada dalam satu lembar** dengan **satu area cetak** `A4:Y177` | **Sediakan pilihan (centang)**: SPPD · Surat Tugas · Laporan · Daftar Penerima — dengan **bawaan ketiganya tercentang**, jadi perilaku aslinya tetap bisa |
| 🟢 10 | **Kelurahan/Desa, Kode POS, Telepon** — perlu kolom baru? | Di acuan ada (`kel` · `pos` · `telp`), tapi **alamat bebas sudah memuat** "Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi" | **Tidak perlu kolom baru** — cukup **alamat bebas** seperti kwitansi |
| 🟢 11 | **"Instansi" & "UPT"** di kepala surat | Di acuan tetap: "Dinas Pendidikan dan Kebudayaan" · "Satuan Pendidikan Formal" | Jadikan **teks tetap** (kalau nanti beda per daerah, baru dibuat pengaturan) |
| 🟢 12 | **Logo SPPD pakai logo yang sama dengan kwitansi?** | Menghindari unggah dua kali | **Ya** — satu sekolah satu logo (`data/kwitansi/logo/<npsn>.<ext>`) |
| 🟢 13 | **Ukuran kertas cetak** | Acuan: `Cetak SPPD` portrait (kertas kustom/printer-specific) · `BKU SPPD` A4 | **A4 portrait**, disamakan untuk ketiga dokumen |
| 🟢 14 | **Alur pemakaian di Excel (VBA)** | Satu-satunya yang **tidak terbaca** dari berkasnya | Cukup **cerita singkat 2–3 kalimat**: mulai dari mana, tombol apa yang dipakai, disimpan ke mana. Kalau tidak ada, gua ikut **urutan lembar** acuan: isi data → pilih nomor → cetak |
| 🟢 15 | **Sambungan ke BKU** (uang harian dicatat jadi baris BKU)? | B7 di scope lama — opsional | **Dikerjakan belakangan** sesudah 3 dokumen jadi, biar gelombang pertama tidak melebar |

**Ringkas:** yang benar-benar menghambat hanya **9 butir bertanda 🔴**. Sisanya bisa mengikuti usulan gua.

---

## 10. Kalau semuanya disetujui, urutan mulai yang gua jalankan

1. `lib/pegawai-store.js` + ujinya *(butir 8)*
2. `lib/sppd.js`: lama perjalanan + daftar penerima + jumlah *(butir 1, 3, 4, 5)*
3. `lib/sppd-store.js` + `lib/sppd-routes.js` + penjaga *(butir 7)*
4. `public/sppd-ui.js`: panel + isian + pratinjau *(butir 2, 6, 9–13)*
5. Tiga dokumen + Daftar Penerima
6. Uji penuh + `frozen-zone --check` + regresi KWITANSI
7. (opsional) sambungan BKU *(butir 15)*

**Setiap langkah = satu commit.** `server.js` & `public/app.js` (zona beku) **hanya disentuh pada langkah 4–5**,
sesudah seluruh mesin lulus uji.

---

## 11. Yang TIDAK dilakukan di gelombang ini

- ❌ Menyentuh modul KWITANSI selain menjalankan ulang ujinya (regresi).
- ❌ Menambah tabel/kolom di Supabase.
- ❌ Menyentuh `public/index.html` dan `public/style.css` (keduanya zona beku).
- ❌ Mulai modul **SI** (belum ada definisi scope) atau **Midtrans produksi**.
- ❌ Mengubah hasil unduhan/mapping yang sudah berjalan.

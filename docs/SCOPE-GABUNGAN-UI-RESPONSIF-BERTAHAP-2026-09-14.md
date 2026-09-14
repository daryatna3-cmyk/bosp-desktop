# Scope Gabungan UI/Responsif Bertahap — 2026-09-14

> **Status arsip per 2026-09-14:** NEXT-01…NEXT-06 dan TAHAP 1–6 adalah **scope tambahan di luar roadmap STEP 0–9**, dan sekarang berstatus **arsip/non-aktif**. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa (lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`). Frasa "menunggu validasi" di bagian bawah adalah jejak penyusunan dokumen, bukan antrean pekerjaan sekarang.

## Tujuan dokumen

Dokumen ini menjadi jejak tunggal untuk menggabungkan:

1. scope `NEXT-01` sampai `NEXT-06`;
2. dokumen dan evidence UI/responsive lama yang masih untracked;
3. audit transisi tabel yang sudah menemukan masalah Admin Kecamatan.

Tujuannya adalah mencegah scope yang sama dikerjakan dua kali, mencegah scope yang sudah dibatalkan hidup kembali, dan menjaga pekerjaan tetap bertahap.

> **Status penting:** `NEXT-01` sampai `NEXT-06` memiliki perubahan kode pada commit `da5cb04`, tetapi **belum dianggap selesai/diterima** karena user baru melihat perubahan `NEXT-02` dan `NEXT-03`. Tahap berikutnya harus memvalidasi gabungan hasil nyata dan evidence lama terlebih dahulu.

---

## 1. Aturan scope

- Satu masalah hanya boleh memiliki satu ID scope aktif.
- Evidence lama adalah bahan bukti, bukan otomatis perintah untuk mengubah kode.
- Perubahan kode yang sudah ada tetapi belum dilihat user berstatus **IMPLEMENTED — BELUM DIVALIDASI**, bukan BERES.
- Scope yang ditolak, dibatalkan, sengaja dipertahankan, atau sudah ditutup tidak masuk tahap aktif.
- Jalur unduhan dan template PAJAK/BHP sudah ditutup pada commit `f30a2c1`; tidak masuk scope UI berikutnya.
- Perubahan visual yang menyentuh `public/style.css`, `public/index.html`, atau file zona beku tidak dilakukan tanpa keputusan eksplisit.
- Setiap tahap menghasilkan daftar hasil, bukti, dan keputusan; tahap berikutnya tidak dimulai sebelum tahap sebelumnya divalidasi.

---

## 2. Inventaris untracked saat penyusunan

Pemeriksaan Git pada 2026-09-14 menghasilkan:

```text
213 file untracked aktual
17 entri Git tingkat atas
```

### 2.1 Bahan UI/responsive yang relevan dengan scope aktif

| Kelompok | Jumlah file | Fungsi | Scope gabungan |
|---|---:|---|---|
| `responsif-2026-09-13` | 51 | Audit resize akun sekolah dan Admin Kecamatan, termasuk ukuran header, card, overflow, dan tabel | NEXT-01, NEXT-04, NEXT-07 |
| `responsif-boot-admin-2026-09-13` | 18 | Bukti boot/loading Admin | NEXT-01 |
| `responsif-tab-lain-2026-09-13` | 62 | Sweep sidebar dan tab lain pada lebar kecil | NEXT-02, NEXT-04, NEXT-05, NEXT-07 |
| `perbandingan-tabel-2026-09-13` | 39 | Perbandingan tabel/responsive lintas kondisi | NEXT-07, NEXT-08 |
| `perbandingan-tabel-semua-lebar-2026-09-13` | 16 | Pengukuran seluruh lebar viewport | NEXT-07, NEXT-08 |
| `audit-transisi-role-2026-09-14` | 11 | Bukti turun-naik viewport Sekolah dan Admin Kecamatan; Kabupaten/Super Admin masih pending | NEXT-07, NEXT-08, NEXT-09 |
| Dokumen scope UI | 4 | `AUDIT-RESPONSIF`, `AUDIT-TRANSISI-TABEL`, `SCOPE-PERBAIKAN-UI`, `SCOPE-VALIDASI-PER-ROLE` | Semua item UI aktif |
| Helper audit XLSX | 3 | Parser sementara untuk audit workbook lama | Tidak menjadi scope UI; jangan dijalankan sebagai runtime |

Total kelompok UI/responsive yang relevan: **204 file** (4 dokumen + 197 evidence + 3 helper).

### 2.2 Untracked yang dipisahkan dari scope UI aktif

| Kelompok | Jumlah | Status |
|---|---:|---|
| `audit-unduh-admin-kecamatan-2026-09-14` + 2 dokumen audit unduhan | 8 | **DITUTUP**; tidak masuk tahap UI |
| `AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md` | 1 | **DITUTUP**; hanya jejak audit template |

Rekonsiliasi: 204 file UI/responsive relevan + 8 file audit unduhan tertutup + 1 dokumen audit template = 213 file untracked.

Tidak ada file yang dihapus atau dipindahkan saat penyusunan dokumen ini.

---

## 3. Pemetaan NEXT-01 sampai NEXT-06 terhadap scope lama

| Scope aktif | Padanan scope lama | Status saat ini | Batasan |
|---|---|---|---|
| **NEXT-01 — boot admin** | UI-01, UI-02, A-01, A-02; evidence `responsif-boot-admin` | **IMPLEMENTED — BELUM DIVALIDASI** | Admin tidak boleh terlihat seperti akun sekolah saat boot. Jangan mengubah perilaku akun sekolah. |
| **NEXT-02 — label sidebar** | UI-06, A-05; evidence `responsif-tab-lain` | **IMPLEMENTED — DILIHAT USER** | `title`/`aria-label`; RKAS dan LAM BA REKON dibedakan. Fungsi/target sentuh tidak diubah. |
| **NEXT-03 — label RESET EMAIL/PENGATURAN** | UI-07, A-06; evidence responsive/sidebar | **IMPLEMENTED — DILIHAT USER** | Hanya cegah label meluber/menimpa konten. Tidak mengubah fungsi. |
| **NEXT-04 — toolbar kecil** | UI-09, A-07, SEK-05; evidence responsive/tab-lain | **IMPLEMENTED — BELUM DIVALIDASI** | `#btn-print-document`, `#view-search`, dan pemilih sekolah tidak melewati viewport. Tidak menghapus elemen. |
| **NEXT-05 — judul/fallback/reload** | UI-13, UI-14, UI-16, A-09, A-10, A-11, SEK-07 | **IMPLEMENTED — BELUM DIVALIDASI** | Mengingat modul/tab, bukan mengisolasi pilihan sekolah antar-tab. Fallback `Sheet` menjadi `Viewer`. |
| **NEXT-06 — cache sekolah** | UI-15(a), A-12 | **IMPLEMENTED — BELUM DIVALIDASI** | Cache request/result endpoint sekolah selama sesi. Tidak mengubah hak akses, payload, atau UI. |

### Perubahan kode yang sudah ada

Commit `da5cb04` memuat:

```text
public/app.js
scripts/test-next-ui-admin-contract.js
```

Commit tersebut bukan bukti penerimaan visual. Penerimaan tetap menunggu validasi user pada tahap gabungan.

---

## 4. Status scope lama yang tidak boleh dihidupkan kembali

Item berikut dikeluarkan dari tahap aktif dan tidak boleh dipetakan ulang ke ID baru:

- kartu SALDO/PENERIMAAN untuk Admin;
- UI-08 perubahan ukuran target sentuh;
- UI-10/T1 pemangkasan atau penyamaan tabel PAJAK karena PAJAK memang lebar;
- Review Data;
- card unggah banyak berkas Kabupaten/Super Admin;
- isolasi pilihan sekolah antar-tab;
- penyimpanan PDF asli permanen;
- elipsis Uraian BHP;
- overflow REKAP BELANJA yang sudah beres;
- bukti unduh RKAS yang sudah beres;
- kolom BANK REKAP BELANJA;
- data lama ARKAS yang sudah ditutup;
- mengembalikan kolom AKSI;
- memangkas kolom BKU agar muat mobile;
- jalur unduhan/template PAJAK/BHP yang sudah ditutup.

---

## 5. Tahap gabungan

### TAHAP 1 — Validasi gabungan NEXT-01 sampai NEXT-06

**Status:** kandidat tahap berikutnya; menunggu validasi user.

**Tujuan:** memeriksa perubahan yang sudah ada bersama evidence lama, tanpa menambah perubahan kode baru.

**Cakupan:**

- boot Admin pada desktop dan lebar kecil;
- sidebar label/tooltip;
- RESET EMAIL dan PENGATURAN;
- toolbar/search/pemilih sekolah pada lebar kecil;
- judul modul, fallback viewer, dan reload tab terakhir;
- request cache daftar sekolah;
- perbandingan dengan evidence `responsif-boot-admin`, `responsif-tab-lain`, dan dokumen scope lama.

**Bukti yang diperlukan:**

- test contract yang sudah ada;
- pemeriksaan `git diff`/commit;
- hasil uji langsung user pada tampilan;
- catatan item yang terlihat, tidak terlihat, atau masih bermasalah.

**Non-goals:**

- tidak memperbaiki BKU 12→10;
- tidak mengubah `public/style.css` atau `public/index.html`;
- tidak mengubah scope sekolah yang sudah stabil;
- tidak mengubah data, endpoint, hak akses, atau jalur unduhan.

**Kriteria selesai:** user menyatakan setiap NEXT-01..06 diterima, ditolak, atau perlu revisi. Item yang ditolak tidak otomatis dikerjakan ulang; harus dibuat keputusan baru.

### TAHAP 2 — Audit ulang responsif hasil Tahap 1

**Status:** menunggu Tahap 1.

- Audit lebar 375, 600, 768/900, 1024, 1280, dan desktop.
- Bandingkan screenshot/evidence lama dengan kondisi setelah Tahap 1.
- Audit hanya item yang benar-benar berubah; jangan mengulang semua audit lama tanpa alasan.
- Pisahkan Admin Kecamatan, Admin Kabupaten, Super Admin, dan Sekolah.

### TAHAP 3 — Audit transisi tabel lintas role

**Status:** menunggu akses dan keputusan.

- Admin Kecamatan sudah punya temuan nyata 12→10 dan inline width stale.
- Admin Kabupaten dan Super Admin belum boleh dianggap sama sebelum sesi aktif tersedia.
- Akun Sekolah menjadi baseline stabil, bukan target perubahan otomatis.

### TAHAP 4 — Keputusan dan perbaikan tabel BKU

**Status:** menunggu keputusan pemilik.

- Konfirmasi apakah BKU Admin semua role wajib 10 kolom seperti baseline Sekolah.
- Baru setelah konfirmasi, tentukan perbaikan struktur kolom, reset inline width, dan wrapper horizontal-scroll.
- Tidak memangkas kolom dan tidak mengembalikan kolom AKSI.

### TAHAP 5 — Validasi tab lain setelah perbaikan tabel

**Status:** menunggu Tahap 4.

- BHP, RKAS, PAJAK, REKAP, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM.
- Hanya memeriksa efek samping dari perbaikan yang benar-benar disetujui.

### TAHAP 6 — Penataan dokumen/evidence

**Status:** menunggu semua tahap teknis terkait selesai.

- Mengelompokkan dokumen lama menjadi aktif, historis, closed, dan helper.
- Tidak menghapus tanpa keputusan terpisah.
- Tidak memasukkan dokumen audit tertutup ke backlog aktif.

---

## 6. Tahap yang sedang dimintakan validasi

Hanya **TAHAP 1 — Validasi gabungan NEXT-01 sampai NEXT-06** yang boleh dikerjakan berikutnya.

Tidak ada implementasi baru sebelum tahap ini disetujui dan hasil visualnya diperiksa user.

Format validasi:

```text
Boleh: TAHAP 1
Tunda: TAHAP 1
Catatan: NEXT-01 ..., NEXT-04 ...
```

---

## 7. Jejak keputusan terbaru

- Jalur unduhan: **DITUTUP**, commit `f30a2c1`.
- NEXT-01..06: **sudah ada perubahan kode, belum diterima user**.
- NEXT-02 dan NEXT-03: **sudah dilihat user**, belum otomatis berarti seluruh tahap diterima.
- Dokumen ini: menjadi pemetaan gabungan agar untracked lama tidak berjalan bersamaan atau membuat scope duplikat.

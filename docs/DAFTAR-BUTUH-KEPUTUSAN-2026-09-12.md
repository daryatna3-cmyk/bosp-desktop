# BUKU KEPUTUSAN — satu halaman validasi

Diperbarui: **2026-09-15 (versi kelima)**. Menggantikan versi keempat (2026-09-12).
Nama berkas tetap `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` supaya tautan lama tidak putus.

> ## Cara pakai — 3 langkah, tidak perlu buka dokumen lain
> 1. **Bagian A** — 43 butir yang **jejak keputusanmu sudah ada**. Kalau setuju, cukup bilang "tutup semua A". Kalau ada yang ingin diubah, sebut nomornya.
> 2. **Bagian B** — 37 butir yang **belum ada keputusanmu**. Yang benar-benar menghambat rilis cuma **7 butir** di **B.1** — sisanya boleh nanti.
> 3. **Bagian C** — 10 hal yang **dokumennya saling bertabrakan**. Untuk 8 di antaranya sudah jelas mana yang berlaku; tinggal 2 yang perlu lu putuskan.
>
> Kolom terakhir sengaja kosong untuk lu isi: **tutup / lanjut / tunggu**.

**Dari mana angka ini.** Seluruh dokumen scope, audit, dan rencana di `docs/` disisir, lalu setiap butir yang masih berlabel "menunggu keputusan", "butuh izin", atau "belum beres" dilacak jejak keputusannya ke seluruh dokumen.

**Kenapa masih terlihat banyak yang menggantung.** Karena dokumen pintu (`RANGKUMAN-SCOPE.md` dkk) dibangun sebagai **indeks**: ia menyalin tally dari dokumen sumber apa adanya, termasuk label historis. Jadi butir yang di dokumen sumber sudah kau putuskan tetap tercetak "terbuka" di tempat lain. Halaman ini yang menutup celah itu.

**Soal lokasi.** Lokasi ditulis sebagai **nama dokumen + judul bagian**. Nomor baris sengaja tidak dipakai karena banyak yang sudah bergeser (dan beberapa dokumen sendiri mengakui nomornya basi). Butir yang perlu dikonfirmasi ulang ditandai **(perlu dikonfirmasi)**.

---

# BAGIAN A — sudah kau putuskan, tinggal dikonfirmasi tutup (43 butir)

| # | Butir | Jejak keputusanmu tercatat di | Usulanku | ← isi |
|---|---|---|---|---|
| A1 | UI-02 penanda "Memuat" di admin | `SCOPE-PERBAIKAN-UI-2026-09-13`, bagian UI-02 (ditandai keputusan pemilik) | TUTUP | |
| A2 | UI-03 kartu SALDO/PENERIMAAN admin | bagian UI-03 (ditutup) + `SCOPE-VALIDASI-PER-ROLE` bagian A butir A-03 | TUTUP | |
| A3 | UI-05 kartu identitas admin di BKU/BHP | bagian UI-05 (keputusan pemilik: setuju) | TUTUP — implementasinya butuh izin `style.css` | |
| A4 | UI-08 ukuran target sentuh | bagian UI-08 (ditutup) | TUTUP | |
| A5 | UI-09 elemen melewati tepi ≤600 px | bagian UI-09 (keputusan pemilik: dikecilkan) | TUTUP — implementasinya butuh izin zona beku | |
| A6 | UI-10 pangkas kolom PAJAK | bagian UI-10 (ditutup) | TUTUP | |
| A7 | UI-11 render tabel bertahap | bagian UI-11 (keputusan pemilik: boleh, syarat ukuran tabel tidak berubah) | TUTUP | |
| A8 | UI-12 LAM/SPTJM terpotong | bagian UI-12 + `SCOPE-VALIDASI-PER-ROLE` butir SEK-09 | TUTUP | |
| A9 | UI-13 judul halaman tertinggal | bagian UI-13 | TUTUP | |
| A10 | UI-14 fallback `#view-title` "Sheet" | bagian UI-14 | TUTUP | |
| A11 | UI-15 endpoint ganda | bagian UI-15 (keputusan pemilik) | TUTUP untuk bagian (a); bagian (b) → B | |
| A12 | UI-16 kembali ke tab terakhir | bagian UI-16 (permintaan langsung pemilik) | TUTUP | |
| A13 | KEC-04 tombol "Ganti PDF" | `SCOPE-VALIDASI-PER-ROLE` bagian B + `SCOPE-GABUNGAN-BOSP` §K.11 | TUTUP | |
| A14 | KAB-06 card Review Data / unggah Kab+SA | `SCOPE-VALIDASI-PER-ROLE` bagian C + `SCOPE-GABUNGAN-BOSP` §K.11 | TUTUP | |
| A15 | SEK-01 kartu sekolah (identitas/saldo/PDF) | `SCOPE-VALIDASI-PER-ROLE` bagian D — pemilik sudah menyatakan akun sekolah aman | TUTUP | |
| A16 | K.1 izin zona beku — batching pungsi penerusan | `SCOPE-GABUNGAN-BOSP` §K.1 (diberikan pemilik dengan cakupan dipersempit; dikerjakan) | TUTUP | |
| A17 | K.2 / J.4 data lama ARKAS menggantung | §K.2 — ditutup, pemilik menghapus sendiri | TUTUP | |
| A18 | K.3 / H.3 bentuk status "perbaikan" | §H.3 & §K.3 — pemilik memilih bentuk (b), kolom penanda terpisah | TUTUP untuk keputusannya (implementasinya belum) | |
| A19 | K.4 / J.3 pembacaan ARKAS oleh Super Admin | §J.3 & §K.4 — pemilik memilih (b), SA tidak melihat ARKAS | TUTUP untuk keputusannya (implementasinya belum) | |
| A20 | K.5 kuota FREE 3× | §K.5 (keputusan 2026-09-12) + §K.9.1 (selesai di kode) | TUTUP | |
| A21 | K.6 / D1 / G.2.4 penyimpanan berkas PDF | §K.6 + versi keempat Bagian 3 — dibatalkan 2026-09-12 | TUTUP — lihat tabrakan C.1 | |
| A22 | K.7 bug unduh RKAS kosong | §K.9.5 (bukti hasil unduhan dari pemilik) | TUTUP — lihat tabrakan C.6 | |
| A23 | K.8 / Bug C-b konteks Riwayat setelah refresh | §K.8 — ditutup lewat pemeriksaan langsung pemilik | TUTUP | |
| A24 | K.10.1 Review Data (Review PDF → Review Data) | §K.10.1 ditutup, lalu §K.11 membatalkannya | TUTUP — lihat tabrakan C.2 | |
| A25 | K.10.2 Profil Sekolah di akun sekolah | §K.10.2 | TUTUP | |
| A26 | K.11 tombol toolbar & card unggah per peran | §K.11 + §K.11.1 (koreksi pemilik: hanya tab BKU & BHP) | TUTUP | |
| A27 | Card unggah di akun SA & Admin Kabupaten | §K.10.1 lalu §K.11 (Review Data dibatalkan) | TUTUP — tapi versi keempat masih menulis "butuh rencana lu", jadi **konfirmasi**: tetap butuh rencana, atau sudah tertutup oleh §K.11? | |
| A28 | Mohon buktikan sekali hasil unduh RKAS | §K.9.5 + `SCOPE-PERBAIKAN-UI` bagian 1 (bukti dianggap sudah ada) | TUTUP | |
| A29 | Tab RKAS — diubah atau tidak | §J.7 — dibiarkan seperti sekarang, tidak dicabut, tidak diperluas | TUTUP | |
| A30 | G.2.2a sembunyikan tab RKAS untuk Admin Kabupaten | §G.2.2a — sudah dikerjakan | TUTUP | |
| A31 | G.2.2b card unggah diganti Review PDF | §G.2.2b dinyatakan diputuskan, lalu tak berlaku lagi oleh §K.11 | TUTUP — lihat tabrakan C.5 | |
| A32 | I.1 / VALIDATE-ARKAS-400 — izin menyentuh `lib/supabase.js` | §K.1 memberi izin terbatas; dua pungsi ARKAS dinyatakan tidak disentuh | TUTUP (izinnya terbatas, bukan menyeluruh) | |
| A33 | F.3/F.4 pengecualian pagar role | §F.4 — disahkan pemilik 2026-09-12 | TUTUP | |
| A34 | D.9 kolom BANK di REKAP BELANJA | `SCOPE-GABUNGAN-BOSP` bagian D — tidak dikerjakan atas keputusan pemilik | TUTUP | |
| A35 | Bagian L — penataan struktur project | §L.4 + blueprint — ditunda 2026-09-15 | TUNGGU (setelah STEP 9) — sudah punya urutan internal 1–5 | |
| A36 | Menghidupkan project lama untuk SMPN | §L.4 — dibatalkan | TUTUP | |
| A37 | Rekam ulang baseline zona beku (template) | blueprint 2026-09-15 + `audit/AUDIT-GABUNGAN.md` bagian 30 — selesai tanpa `--init` | TUTUP | |
| A38 | 3 + 9 region `TERKUNCI` salah sasaran | `AUDIT-GABUNGAN` bagian 30 — diselaraskan 2026-09-15, 9/9 ditegakkan ulang | TUTUP (sisanya metode `--check` → B37) | |
| A39 | Pemotongan 1000 baris pada pembacaan dataset | blueprint — ditutup 2026-09-14 | TUTUP | |
| A40 | CHECKLIST-RILIS §3.1 — reset sandi & PRO dijual | `CHECKLIST-RILIS` bagian 2.7 & 3.1 — sudah dicentang | TUTUP | |
| A41 | PAJAK/RO dilepas dari template | `STATUS-PEKERJAAN-BOSP` bagian 2.6 — dibatalkan | TUTUP | |
| A42 | K2 / Bug B Fase 6 — isolasi pilihan sekolah antar tab | `STATUS-PEKERJAAN-BOSP` bagian 3B — sengaja tidak dikerjakan + `VALIDASI-SCOPE-LAMA` bagian G.1 | TUTUP | |
| A43 | E1/E2 zona beku & pilihan sekolah | `VALIDASI-SCOPE-LAMA` bagian G.1 — disahkan | TUTUP | |

---

# BAGIAN B — belum ada keputusanmu (37 butir)

## B.1 Yang benar-benar menghambat rilis — 7 butir, jawab ini dulu

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B1 | Pilihan hosting A atau B | Sewa server sendiri atau pakai platform terkelola? | `CHECKLIST-RILIS` bagian 3.3 + `RANGKUMAN-SCOPE` §F.3 | |
| B2 | Cara mencatat pembayaran PRO | (a) jalankan `activate_pro` manual dari Supabase, atau (b) dibuatkan tombol admin "tandai sudah bayar"? | versi keempat §1.2 + `SCOPE-GABUNGAN-BOSP` §K.9.2 | |
| B3 | Lama masa berlaku PRO | 12 bulan? Basis datanya sudah menyiapkan 12 bulan, jadi ini tinggal konfirmasi | §K.5.2 | |
| B4 | Siapa yang mengoperasikan | Siapa yang pegang reset sandi/jam layanan, dan janji apa ke sekolah kalau server mati? | `CHECKLIST-RILIS` bagian 3.3 | |
| B5 | Kebijakan cadangan | Seberapa sering disimpan, berapa lama disimpan, siapa saja yang boleh memulihkan? | `CHECKLIST-RILIS` bagian 2.4 | |
| B6 | Rincian PRO yang dijual | Model penagihan, harga, kanal bayar, kuitansi | `CHECKLIST-RILIS` bagian 3.2 | |
| B7 | Migrasi kuota dijalankan | Jalankan `supabase/phase6-free-excel-quota-pro.sql` + nyalakan `BOSP_ENFORCE_LIFETIME_QUOTA=true`. Tanpa ini batas 3× dan masa berlaku PRO belum aktif | versi keempat §1.2 | |

## B.2 Perbaikan UI yang belum kau putuskan — 6 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B8 | UI-01 boot admin | Boleh mode admin dipakai sebelum data tiba? | `SCOPE-PERBAIKAN-UI` bagian UI-01 | |
| B9 | UI-04 kepala halaman melar 589 px | Beri izin buka `public/style.css` untuk ini? | bagian UI-04 | |
| B10 | UI-06 label sidebar + ikon kembar | Label/ikon menu diperbaiki? (sudah dilihat, belum dinyatakan diterima) | bagian UI-06 | |
| B11 | UI-07 label RESET EMAIL/PENGATURAN | Boleh sentuh `style.css` untuk ini? | bagian UI-07 | |
| B12 | UI-17 pindah kolom pencarian ke kanan | Untuk admin saja atau semua peran? Lebar berapa? Pemilih sekolah ikut pindah? | bagian UI-17 + `RANGKUMAN-SCOPE` §F.3 | |
| B13 | UI-18 samakan tabel admin vs sekolah | (a) kunci lebar kolom pada tab `auto`, atau (b) biarkan `auto`? — catatan: di dokumen per-role butir ini sudah **digantikan** T-01…T-05 **(perlu dikonfirmasi)** | bagian UI-18 + `RANGKUMAN-SCOPE` §F.3 | |

## B.3 Butir per-role — 7 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B14 | A-14 / KEC-01 struktur BKU 10 kolom | BKU admin semua peran wajib 10 kolom seperti baseline sekolah? Ini yang membuka 3 butir lain di bawahnya | `SCOPE-VALIDASI-PER-ROLE` bagian A & B | |
| B15 | KEC-02 + A-15/A-16/A-17 | Kunci lebar kolom & reset inline width — hanya jalan setelah B14 diputuskan | bagian A & B, bagiannya sendiri | |
| B16 | KEC-06 audit ulang Kecamatan seluruh tab | Audit ulang dijalankan? | bagian B | |
| B17 | A-18 / KAB-01 / KAB-05 audit transisi Kabupaten & Super Admin | Audit 4 role 2026-09-14 sudah **dilakukan**, tapi temuannya belum diperbaiki — apa yang mau dikerjakan dari temuan itu? | bagian A & C + lihat tabrakan C.3 | |
| B18 | SEK-03 kunci lebar tabel sekolah selain BKU | Semua tabel sekolah ikut dikunci, atau hanya BKU? | bagian D + `RANGKUMAN-SCOPE` §F.3 | |
| B19 | SEK-04 LAM BA REKON kolom tengah | Dikunci + bisa di-scroll, atau dibiarkan? | bagian D | |
| B20 | SEK-09 bentuk akhir SPTJM/LAM | Bentuk lipat/sempitnya seperti apa? | bagian D | |

## B.4 Perbaikan responsif / NEXT — 3 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B21 | TAHAP 1 — validasi NEXT-01…06 | Lanjut divalidasi, atau ditutup sebagai arsip? | `SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP` bagian 5 | |
| B22 | TAHAP 2–6 | Kapan dikerjakan, atau ditutup? | dokumen yang sama | |
| B23 | NEXT-01, NEXT-04, NEXT-05, NEXT-06 | Diterima, ditolak, atau direvisi? (NEXT-02 & NEXT-03 sudah kau lihat) | dokumen yang sama, bagian 3 | |

## B.5 Sisa teknis kecil — 6 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B24 | I.2 `DATASET_IMMUTABLE` dilaporkan sebagai HTTP 500 | Pesan galatnya diperbaiki? | `SCOPE-GABUNGAN-BOSP` §I.2 | |
| B25 | I.3 warning `TT: undefined function: 32` | Ditelusuri? | §I.3 | |
| B26 | F.5/F.6 verifikasi tulis `source_filename` ke basis data | Jalankan 1 siklus Sinkron nyata untuk membuktikan? | §F.2 + `RENCANA-KERJA-BOSP` bagian E.1 | |
| B27 | TOOLS-CLEAN — bersih-bersih `docs/tests/tools/` | Dikerjakan? | `SCOPE-PERBAIKAN-UI` bagian 1.4 | |
| B28 | D.5/D.6 uji end-to-end + verifikasi visual rekening koran | Jalankan uji dari sesi sekolah sungguhan? | bagian 1.4 | |
| B29 | E5 sisa — penghubung hak akses untuk unggah banyak berkas (admin kecamatan selain Purwadadi) | Dibuat? | bagian 1.4 + `VALIDASI-SCOPE-LAMA` | |

## B.6 Butir yang hanya hidup di dokumen lain — 6 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B30 | Fixture pasangan tahun 2025 untuk golden test | Disediakan? | `RANGKUMAN-RENCANA-KERJA-BERTAHAP` bagian E | |
| B31 | Laporan beda UI — kolom ekstra PAJAK & REKAP TRIWULAN | Dipertahankan atau disamakan dengan referensi? | `docs/analysis/reference/ui-diff-report.md` | |
| B32 | Laporan gap skin STEP 7–11 tab | Surface verifikasi diubah? | `docs/analysis/LAPORAN-GAP-SKIN-STEP7-11-TAB-2026-09-04.md` | |
| B33 | Audit responsif — bagian administratif (RKAS 900 px, `.top-row` bertumpuk) | Mode ringkas & konsolidasi dikerjakan? | `docs/AUDIT-RESPONSIF-2026-09-13.md` | |
| B34 | Bukti akses akun Kabupaten & Super Admin | Akunnya diaktifkan supaya audit bisa lanjut? | `SCOPE-VALIDASI-PER-ROLE` bagian G | |
| B35 | Render seluruh baris tabel (T3) | Perlu keputusan? (tumpang-tindih dengan B7/UI-11) | `STATUS-PEKERJAAN-BOSP` bagian 1.4 | |

## B.7 Dua temuan dari kerja hari ini — 2 butir

| # | Butir | Pertanyaannya | Tercatat di | ← isi |
|---|---|---|---|---|
| B36 | Celah uji penjaga zona beku | `--check` hanya mencari teks snippet di mana saja, tidak memeriksa rentang baris — jadi region bisa `OK` sambil salah alamat. Ditutup (mengubah perilaku penjaga) atau dibiarkan? | `AUDIT-GABUNGAN` bagian 30 | |
| B37 | Label region `server.js` 2972-3064 menyesatkan | Labelnya diperbaiki, atau rentangnya dipersempit? | `AUDIT-GABUNGAN` bagian 30 | |

---

# BAGIAN C — dokumennya saling bertabrakan (10 hal)

| # | Hal | Yang bertabrakan | Yang berlaku | ← isi |
|---|---|---|---|---|
| C1 | Penyimpanan berkas PDF permanen | `VALIDASI-SCOPE-LAMA` & §G.2.4 bilang dihidupkan/ditetapkan; versi keempat Bagian 3 & §K.6 bilang dibatalkan | **DIBATALKAN** (versi keempat, paling baru) | |
| C2 | Review Data | §K.10.1 bilang selesai, §K.11 bilang dibatalkan | **§K.11** (paling baru) — Review Data dibatalkan | |
| C3 | Audit transisi Kabupaten & Super Admin | dokumen per-role masih "menunggu akses"; blueprint + evidence audit 4 role bilang auditnya sudah selesai | **audit sudah selesai**; yang belum adalah **perbaikan temuannya** → B17 | |
| C4 | Zona beku | bagian 30 audit bilang "temuan terbuka"; blueprint bilang "topik ditutup" | **bukan tabrakan**: yang ditutup = region-nya, yang masih terbuka = metode `--check` → B36 | |
| C5 | Card unggah SA/Kabupaten | §G.2.2b bilang diputuskan jadi Review PDF; §K.11 membatalkan | **§K.11** (paling baru) | |
| C6 | Unduh RKAS | §K.7 bilang belum dikerjakan; §K.9.5 sudah ada bukti dari pemilik | **§K.9.5** (paling baru) — K.7 sudah usang | |
| C7 | Render tabel besar | `STATUS-PEKERJAAN` bilang perlu keputusan; bagian UI-11 bilang boleh asal ukuran tidak berubah; `VALIDASI-SCOPE-LAMA` bilang tunda | **UI-11 untuk sisi sekolah**; penundaan lama tidak lagi berlaku → B35 | |
| C8 | NEXT-01…06 / TAHAP 1–6 | dokumen UI bilang "menunggu validasi, hanya TAHAP 1 boleh lanjut"; blueprint + `RANGKUMAN-SCOPE` menaruhnya arsip/non-aktif | **arsip/non-aktif** (paling baru) — dibuka lagi hanya kalau kau minta → B21–B23 | |
| C9 | ARKAS jalur data per sekolah | `VALIDASI-SCOPE-LAMA` bilang terbuka; bagian H.1 bilang ditunda sampai data ARKAS 56 sekolah masuk | **ditunda** (H.1, paling baru) | |
| C10 | K1–K14 (14 kontradiksi dokumen) | tabel lama masih tampak terbuka | **sudah ditutup semua** di `STATUS-PEKERJAAN-BOSP` bagian 3 — historis | |

---

# BAGIAN D — ringkasan

| Kelompok | Jumlah | Yang perlu lu lakukan |
|---|---|---|
| A — sudah kau putuskan, masih tercetak menggantung | **43** | konfirmasi "tutup" (atau sebut yang ingin diubah) |
| B.1 — menghambat rilis | **7** | jawab ini dulu |
| B.2–B.7 — sisanya | **30** | boleh nanti, tidak menghambat |
| C — tabrakan | **10** | 8 sudah jelas yang berlaku, 2 perlu lu putuskan (C3 → B17, dan B36) |

**Cukup balas seperti ini:** "A: tutup semua. B1: jawabannya begini…" — tidak perlu menyebut yang lain.

---

# LAMPIRAN 1 — pilihan yang sudah disiapkan untuk lu

**Untuk B2 (cara mencatat pembayaran PRO):**

| | (a) Jalankan `activate_pro` dari Supabase | (b) Dibuatkan tombol admin "tandai sudah bayar" |
|---|---|---|
| Kerja | nol — satu baris SQL tiap ada yang bayar | perlu membuka `public/index.html` (berkas zona beku) |
| Cocok untuk | jumlah pembayaran masih sedikit | kalau sudah ramai |
| Risiko | salah jalankan SQL manual | membuka berkas beku untuk perubahan tampilan |

Saran: **(a) dulu**, baru (b) ketika pembayaran sudah tidak nyaman dikerjakan manual.

**Untuk B1 (pilihan hosting):** `CHECKLIST-RILIS` menyatakan keputusan ini **menentukan seluruh daftar belanja** di bagian berikutnya — karena itu ia ditaruh paling depan, dan tidak bisa dijawab belakangan.

---

# LAMPIRAN 2 — koreksi gua sendiri (dipertahankan dari versi keempat)

1. **`lib/supabase.js` bukan zona beku.** Sempat dinyatakan begitu; setelah penjaganya dijalankan, berkas itu tidak ada di daftar yang di-hash utuh.
2. **B10 keliru** — sempat menyamakan E4 (cache pembacaan template) dengan Langkah 7 / T3-B (simpan hasil ukur lebar kolom). Dua hal berbeda.
3. **Versi pertama daftar ini terlalu luas** — menarik butir dari dokumen scope lama yang catatannya basi.
4. **§4-E ada**, di `BOSP-PROJECT-CANONICAL-PLAN.md` di akar repo, bukan di `docs/`.
5. **Pemeriksaan pertama atas berkas RKAS salah** — sempat menyimpulkan identitas sekolah ikut kosong karena hanya menghitung sel bertipe `<v>`, sementara penulis ekspor memakai *inline string*. Setelah dihitung ulang: identitasnya ada, yang kosong hanya baris datanya.
6. **Uji "perubahan nyata" pada penjaga sempat keliru** — sempat menyimpulkan penjaga tidak membaca diff, padahal string yang dicari memang tidak ada di berkas. Setelah diuji dengan perubahan sungguhan, penjaganya membaca diff dengan benar.

---

# CATATAN METODE

- Halaman ini **tidak menambah scope baru** dan **tidak menghidupkan kembali** scope yang sudah dibatalkan/ditutup.
- Setiap baris Bagian A dan B wajib punya lokasi sumber berupa nama dokumen + judul bagian. Bila lokasinya tidak bisa dipastikan, ditandai **(perlu dikonfirmasi)**.
- Nomor baris tidak dipakai sebagai penunjuk karena beberapa dokumen sendiri mencatat nomornya sudah bergeser.
- Status resmi tetap mengacu ke `BOSP-PROJECT-CANONICAL-PLAN.md`; daftar scope resmi tetap `SCOPE-GABUNGAN-BOSP.md`.

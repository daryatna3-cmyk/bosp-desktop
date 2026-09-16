# RANGKUMAN SCOPE — SEMUA DOKUMEN SCOPE BOSP

- **Dibuat:** 2026-09-14
- **Fungsi:** satu halaman masuk ke seluruh dokumen scope project, supaya tidak perlu membuka folder satu per satu.
- **Cara pakai:** setiap bagian punya **pemisah** dan **tautan ke dokumen aslinya**. Rangkuman ini pintu masuk saja — dokumen asli tetap sumber kebenaran.
- **Aturan:** rangkuman ini **tidak menambah scope baru** dan **tidak menghidupkan kembali scope yang sudah dibatalkan**. Status mengikuti isi dokumen aslinya.
- **Aturan resmi project:** scope baru **ditambahkan ke `docs/SCOPE-GABUNGAN-BOSP.md`** sebagai bagian baru, **bukan** sebagai file baru. Status resmi mengacu ke `BOSP-PROJECT-CANONICAL-PLAN.md`.
- **Cara baca "masih terbuka" pada dokumen ini:** frasa itu berarti **terbuka di dokumen sumber**, bukan pekerjaan yang sedang berjalan. Pekerjaan aktif project hanya **STEP 9** — lihat F.2 dan F.2a.

## Peta cepat

| Dokumen | Fungsi | Status dominan |
|---|---|---|
| [SCOPE-GABUNGAN-BOSP.md](SCOPE-GABUNGAN-BOSP.md) | Kanal scope resmi (A–L) | campuran |
| [STATUS-PEKERJAAN-BOSP.md](STATUS-PEKERJAAN-BOSP.md) | Audit status pekerjaan | 14 kontradiksi sudah ditutup |
| [VALIDASI-SCOPE-LAMA.md](VALIDASI-SCOPE-LAMA.md) | Validasi 26 butir scope lama | mayoritas beres |
| [SCOPE-PERBAIKAN-UI-2026-09-13.md](SCOPE-PERBAIKAN-UI-2026-09-13.md) | Scope UI terperinci (UI-01…UI-18) | campuran |
| [SCOPE-VALIDASI-PER-ROLE-2026-09-14.md](SCOPE-VALIDASI-PER-ROLE-2026-09-14.md) | Scope dipisah per role (A/KEC/KAB/SEK) | campuran |
| [SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md) | Gabungan NEXT-01…06 + untracked lama, bertahap | 🗄️ arsip/nonaktif di luar STEP 0–9 |
| [DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md) | Butir menunggu keputusan pemilik | sebagian sudah diputuskan |
| [BUG-UNDUH-RKAS-KOSONG.md](BUG-UNDUH-RKAS-KOSONG.md) | Diagnosis bug unduh RKAS | sudah diperbaiki |
| [BANDING-PENYIMPANAN-PDF.md](BANDING-PENYIMPANAN-PDF.md) | Banding penyimpanan PDF | bahan pertimbangan, tidak dipakai |
| [CHECKLIST-RILIS.md](CHECKLIST-RILIS.md) | Daftar periksa rilis | 75 belum, 5 sudah dicentang |

---

# A. DOKUMEN SCOPE RESMI

## [docs/SCOPE-GABUNGAN-BOSP.md](SCOPE-GABUNGAN-BOSP.md)

- **Judul:** SCOPE GABUNGAN — BOSP PDF Mapper
- **Isi:** Bagian A konsep/arsitektur, B perbaikan-performa-pager, C perbaikan & fitur 2026-09-11, D unggah rekening koran, E akun sekolah, F perbaikan audit, G langganan PRO, H status sinkron ulang, I cacat pengujian, J alur RKAS, K keputusan lanjutan, L usulan penataan struktur **(ditunda sampai STEP 9 selesai)**.
- **Tally historis yang tertulis di dokumen:** 38 selesai/terpasang, 6 dibatalkan/tidak dikerjakan, 3 ditahan, 10 masih terbuka pada ringkasan lama. Angka ini dipertahankan sebagai jejak dokumen, bukan dashboard aktif.
- **Status aktif project:** STEP 0–8 sudah DONE 100%; hanya STEP 9 yang tersisa. Item tambahan di bawah adalah arsip/nonaktif sampai pemilik membuka scope baru.
- **Kutipan aturan penting:**
  - "Ini satu-satunya dokumen scope. Scope baru ditambahkan sebagai bagian baru di sini, bukan sebagai file terpisah."
  - Scope lama **tinggal satu: STEP 9**. Scope penyimpanan berkas PDF **DIBATALKAN PERMANEN** (ditegaskan pemilik 2026-09-15: *"tidak butuh penyimpanan berkas PDF"*) — jangan diusulkan lagi. Selain itu scope lama beres.
- **Status:** kanal scope aktif.

---

# B. DOKUMEN STATUS DAN VALIDASI SCOPE

## [docs/arsip/STATUS-PEKERJAAN-BOSP.md](STATUS-PEKERJAAN-BOSP.md)

- **Judul:** AUDIT STATUS PEKERJAAN BOSP (audit 2026-09-11, diperbarui sampai 2026-09-12; HEAD `a6d099a`)
- **Isi:** temuan langsung di web T1–T7, 14 kontradiksi dokumen K1–K14, audit banding role, dan catatan perbaikan kecil 2026-09-11/12.
- **Tally historis dokumen:** LOCKED 6, DONE 50, IN PROGRESS 3, PENDING 12, BLOCKED 3, DIBATALKAN 4, BUTUH KEPUTUSAN 14.
- **Penting:** K1–K14 seluruhnya sudah ditutup ("KEEMPAT BELAS DITUTUP").
- **Status aktif project:** hanya STEP 9 yang tersisa. Semua item lain yang masih tertulis sebagai terbuka pada dokumen historis ini diberi perlakuan arsip/nonaktif dan tidak dihitung sebagai pekerjaan aktif STEP 0–9.
- **Kutipan aturan:** "tiap butir ditelusuri ke kode, riwayat Git, atau pengukuran — bukan ditebak".

## [docs/arsip/VALIDASI-SCOPE-LAMA.md](VALIDASI-SCOPE-LAMA.md)

- **Judul:** VALIDASI SCOPE LAMA (2026-09-12; kode terakhir `d180516`)
- **Tally:** sudah selesai (status dokumen usang) **7**; selesai bukti tipis **6**; benar-benar belum dikerjakan **5**; terhalang **1**; butuh keputusan **4**; ditutup 2026-09-12 **2**; total audit awal **25** + tambahan **1** = **26**.
- **Status aktif dari dokumen ini:** STEP 9 (backup/restore, RLS, session persistence, staging, soft launch, production).
- **Temuan terbuka pada dokumen (arsip/non-aktif):** ARKAS data per sekolah, bersih-bersih tools, penyebab PAJAK lambat, status "perbaikan" saat sinkron ulang.
- **Sudah ditutup:** C5 unggah banyak berkas Kabupaten/Super Admin, E5 (dijawab lewat konsep PRO), G.5 unggah 2 berkas sekolah, konteks riwayat setelah refresh, zona beku.
- **Kutipan:** "Perubahan yang menyentuh ZONA BEKU hanya boleh dilakukan kalau Bapak memintanya sendiri."

## [docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md)

- **Judul:** DAFTAR YANG MENUNGGU KEPUTUSAN / IZIN PEMILIK (versi keempat)
- **Tally:** masih menunggu **3** (1.1, 1.2, 1.3); sudah diputuskan & dikerjakan **10**; scope lama **1** (belum dikerjakan = STEP 9; penyimpanan berkas PDF sudah dibatalkan permanen 2026-09-15); lampiran koreksi **6**.
- **Menunggu pemilik (arsip/non-aktif — bukan antrean STEP 9):**
  - **1.1** Card unggah di akun Super Admin & Admin Kabupaten — butuh rencana, bukan keputusan.
  - **1.2** Menjalankan migrasi `supabase/phase6-free-excel-quota-pro.sql` dan menyalakan `BOSP_ENFORCE_LIFETIME_QUOTA=true`, plus cara mencatat pembayaran PRO.
  - **1.3** Membuktikan hasil unduh RKAS dari akun sekolah (perbaikan sudah ada di `d9a9964`).
- **Kutipan:** "Scope lama sekarang tinggal STEP 9 — scope penyimpanan PDF sudah selesai diputuskan (dibatalkan)."

---

# C. SCOPE PERBAIKAN UI

## [docs/arsip/SCOPE-PERBAIKAN-UI-2026-09-13.md](SCOPE-PERBAIKAN-UI-2026-09-13.md)

- **Isi:** daftar UI-01…UI-18 dengan penanda keputusan (**[KEPUTUSAN LU]**, **[VERIFIKASI LU]**, **[BUTUH IZIN ZONA BEKU]**, **[DITUTUP]**), plus §1 status seluruh scope (BERES 104 · DIBATALKAN 20 · DIABAIKAN 6 · DITAHAN 10 · TERBUKA 20 · MENUNGGU KEPUTUSAN 3).
- **Temuan terbuka pada dokumen (arsip/non-aktif):** UI-04 (kepala halaman melar 589 px), UI-05 (kartu identitas admin), UI-06 (label sidebar), UI-07 (label RESET EMAIL/PENGATURAN), UI-09 (elemen melewati tepi ≤600 px), UI-11 (render bertahap), UI-12 (SPTJM/LAM), UI-13/UI-14/UI-16 (judul & tab terakhir), UI-15a (endpoint ganda), UI-17 (pindah kolom pencarian — butuh keputusan), UI-18 (samakan tabel).
- **Sudah ditutup:** UI-03 (kartu SALDO/PENERIMAAN admin), UI-08 (ukuran target sentuh), UI-10 (pangkas kolom PAJAK).
- **Zona beku:** sebagian item butuh izin karena menyentuh `public/style.css`.

## [docs/arsip/SCOPE-VALIDASI-PER-ROLE-2026-09-14.md](SCOPE-VALIDASI-PER-ROLE-2026-09-14.md)

- **Isi:** scope dipisah supaya bisa divalidasi per role: **A** semua admin (A-01…A-18), **B** hanya Admin Kecamatan (KEC-01…KEC-06), **C** hanya Super Admin + Admin Kabupaten (KAB-01…KAB-07), **D** hanya akun Sekolah (SEK-01…SEK-09), **E** scope lintas role, **F** daftar jangan diungkit lagi, **G** validasi yang diminta.
- **Temuan terbuka pada dokumen (arsip/non-aktif):** A-14/KEC-01 (struktur BKU 12→10), A-15/A-16/A-17 (kunci lebar kolom, reset inline width), A-08 render bertahap, KAB-01/KAB-05 (audit Kabupaten & Super Admin), SEK-03/SEK-04 (tabel sekolah lain & LAM).
- **Tidak dikerjakan/ditutup:** A-03, A-13, KAB-06, KEC-04, SEK-01, dan 15 butir di §F.

## [docs/arsip/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md)

- **Isi:** penggabungan `NEXT-01`…`NEXT-06` dengan dokumen & evidence UI lama agar tidak dikerjakan dua kali; memuat inventaris untracked (213 file: 204 UI/responsive + 8 audit unduhan tertutup + 1 audit template tertutup) dan pembagian **TAHAP 1…TAHAP 6**.
- **Status NEXT-01…NEXT-06:** implementasi ada di commit `da5cb04`, tetapi scope ini sekarang **ARSIP / NON-AKTIF** di luar STEP 0–9. Tidak dihitung sebagai `PENDING VERIFICATION` project.
- Tidak ada tahap UI tambahan yang aktif; hanya dibuka kembali jika pemilik memberikan validasi eksplisit.
- **Dokumen ini tidak boleh** dijadikan alasan menghidupkan scope tertutup.

---

# D. SCOPE YANG SUDAH DIPERBAIKI

## [docs/arsip/BUG-UNDUH-RKAS-KOSONG.md](BUG-UNDUH-RKAS-KOSONG.md)

- **Isi:** diagnosis hasil unduh RKAS kosong sampai tingkat sel; akar masalah: baris RKAS tidak pernah ditulis ke template.
- **Status:** **SUDAH DIPERBAIKI** pada commit `d9a9964` (`forRkasExport`); cacat C6 Alamat ikut diperbaiki pada commit yang sama.
- **Uji:** `scripts/test-rkas-export-payload-contract.js`; seluruh `scripts/test-*.js` 56 lulus / 56; `frozen-zone --check` utuh.
- **Temuan terbuka pada dokumen (arsip/non-aktif):** pembuktian hasil unduh dari akun sekolah sungguhan; keputusan teks `kabupaten`/`provinsi`.

---

# E. SCOPE YANG DIBATALKAN / TIDAK DIPAKAI

## [docs/arsip/BANDING-PENYIMPANAN-PDF.md](BANDING-PENYIMPANAN-PDF.md)

- **Isi:** banding Supabase Storage vs disk server sendiri, 6 syarat wajib, 4 butir keputusan; angka dari 101 berkas PDF (rata-rata 1,64 MB).
- **Status:** penyimpanan permanen PDF **DIBATALKAN** (keputusan 2026-09-12). Dokumen ini berubah status menjadi bahan pertimbangan yang tidak dipakai.
- **Hidup kembali hanya jika** ada permintaan "Kabupaten/Kecamatan mau membuka PDF milik sekolah".

## [docs/CHECKLIST-RILIS.md](CHECKLIST-RILIS.md)

- **Isi:** daftar periksa rilis: pilihan hosting A/B, layanan yang harus disiapkan, bahaya yang harus dibereskan, pengujian, kesiapan operasional, riset harga 2026-09-12.
- **Tally:** **75 item belum dicentang**, **5 sudah dicentang** (3 di 2.7 dan 2 di 3.1).
- **Sudah ditutup:** layanan email — **TIDAK PERLU** (reset sandi lewat persetujuan admin). Dua platform gugur: DigitalOcean App Platform dan Koyeb.
- **Menunggu — bagian dari STEP 9:** pilihan A/B, domain & HTTPS, Supabase Pro & cadangan, backup/restore drill, monitoring, 9 butir PRO dijual, operasional, 10 variabel lingkungan produksi, keamanan `.env`.

---

# F. DAFTAR TERKONSOLIDASI

## F.1 Sudah beres / ditutup — jangan diungkit lagi

1. Kartu SALDO/PENERIMAAN untuk admin (UI-03).
2. Ukuran target sentuh (UI-08).
3. Pangkas kolom PAJAK (UI-10/T1) — PAJAK memang lebar karena isi.
4. Review Data (K.11).
5. Card unggah banyak berkas Kabupaten/Super Admin (C.8a, PV-SA).
6. Isolasi pilihan sekolah antar tab (Bug B Fase 6, K2) — sengaja dipertahankan.
7. Penyimpanan berkas PDF asli permanen (dibatalkan 2026-09-12).
8. Unggah 2 berkas di akun sekolah (G.5).
9. Elipsis Uraian BHP (T4) — sengaja.
10. Overflow REKAP BELANJA 10 px (T2) — sudah beres.
11. Bukti unduh RKAS (K.9.5) — sudah ada.
12. Kolom BANK di REKAP BELANJA (D.9).
13. Data lama ARKAS menggantung (J.4).
14. Kolom AKSI — tidak ada scope menghidupkannya.
15. Memangkas kolom BKU agar muat mobile.
16. Jalur unduhan & template PAJAK/BHP — ditutup pada commit `f30a2c1`.
17. K1–K14 (14 kontradiksi dokumen) — seluruhnya ditutup.
18. Layanan email untuk reset sandi — tidak perlu.

## F.2 STATUS AKTIF

1. **STEP 9** — rilis, keamanan, cadangan, deployment.

## F.2a ARSIP / NON-AKTIF

Item di bawah ini berasal dari backlog/scope tambahan historis. Tidak dihitung sebagai pekerjaan aktif dan tidak boleh diangkat kembali tanpa validasi eksplisit pemilik:

1. Struktur BKU 12→10 kolom dan reset inline width.
2. Audit/perbaikan UI responsif dan render tabel bertahap.
3. Performa PAJAK/editor-dataset.
4. Bug pager sekolah, blank screen, popup periode.
5. Jalur data ARKAS per sekolah.
6. Validasi hasil unduh RKAS sungguhan.
7. Migrasi kuota PRO dan card unggah SA/Kabupaten.
8. Bersih-bersih `docs/tests/tools/`.
9. Transisi viewport modul yang belum diukur.
10. NEXT-01…NEXT-06 / TAHAP 1–6 UI responsif.

## F.2b DITUNDA — dikerjakan setelah STEP 9 selesai

1. **Usulan penataan struktur project** — `docs/SCOPE-GABUNGAN-BOSP.md` **Bagian L** (2026-09-15), belum dikerjakan dan tidak boleh dikerjakan sebelum STEP 9. Urut prioritas: (1) pecah UI jadi komponen per tab · (2) pecah mapping per jenis data (`bku-mapping`, `bhp-mapping`, `pajak-mapping`) · (3) konvensi nama berkas menerangkan peran · (4) kelompokkan `scripts/` jadi subfolder · (5) aturan retensi bukti di `docs/tests/evidence/`. Pagar: satu langkah satu commit, seluruh test + `frozen-zone --check` + `--role-audit` wajib lulus, tanpa perubahan perilaku.

## F.2c KEPUTUSAN DITUTUP — jangan diungkit lagi

1. **Menghidupkan project lama untuk sekolah SMPN — DIBATALKAN (2026-09-15).** Fokus hanya di project ini. Kebutuhan SMPN ditangani di sini: model peran sudah menerima `smp negeri` untuk ADMIN_KABUPATEN dan SUPER_ADMIN, dan master sekolah sudah memuat 76 SMP Negeri — yang perlu disiapkan hanya template khusus + aturan sinkronnya, bukan mesin baru.

## F.3 Butuh keputusan pemilik dulu

> **Satu pintu validasi.** Seluruh butir keputusan — yang **sudah** diputuskan maupun yang **belum** — kini terpusat di **[DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md)** (versi ketujuh, bentuk **Buku Keputusan**).
> **Versi kesepuluh — "DOKUMEN TUNGGAL BOSP".** Dokumen itu sekarang menggantikan seluruh dokumen pintu untuk urusan membaca dan memutuskan. Strukturnya: **A** 53 keputusan yang berlaku · **B** apa yang masih hidup (12 siap dikerjakan · 4 butuh izin · 2 butuh akun · 7 kelompok arsip) · **C** 14 pertentangan (12 sudah beres) · **D** yang benar-benar menunggu keputusanmu (**9 baris**, 3 menghambat rilis; 1 baris ditunda di **D-c**) · **E** urutan kerja · **F** dokumen yang boleh dilupakan · **G/H** lampiran.
> **Aturan blueprint nomor 15:** setiap balasan sesudah mengerjakan sesuatu wajib memuat scope tahap selanjutnya, daftar keputusan yang belum diputuskan pemilik, dan dokumen pegangan yang diperbarui.
> Daftar di bawah ini hanya **ringkas**. Kalau ada perbedaan, **Buku Keputusan yang berlaku.**

- Struktur kolom BKU admin (10 kolom sekolah vs skema sekarang).
- Apakah tabel sekolah selain BKU juga dikunci lebarnya (SEK-03/SEK-04).
- Posisi kolom pencarian admin (UI-17).
- Pilihan hosting A atau B (CHECKLIST-RILIS).
- Cara mencatat pembayaran PRO.
> Validasi NEXT-01…NEXT-06 tidak lagi terdaftar di sini karena scope itu sudah berstatus **arsip/non-aktif** — lihat F.2a.

---

# G. DOKUMEN RANGKUMAN LAIN

- [RANGKUMAN-AUDIT.md](RANGKUMAN-AUDIT.md) — pintu masuk seluruh dokumen audit.
- [RANGKUMAN-RENCANA-KERJA-BERTAHAP.md](RANGKUMAN-RENCANA-KERJA-BERTAHAP.md) — pintu masuk seluruh dokumen rencana + urutan tahap.
- [docs/README.md](README.md) — peta isi folder `docs/`.

# RANGKUMAN SCOPE — SEMUA DOKUMEN SCOPE BOSP

- **Dibuat:** 2026-09-14
- **Fungsi:** satu halaman masuk ke seluruh dokumen scope project, supaya tidak perlu membuka folder satu per satu.
- **Cara pakai:** setiap bagian punya **pemisah** dan **tautan ke dokumen aslinya**. Rangkuman ini pintu masuk saja — dokumen asli tetap sumber kebenaran.
- **Aturan:** rangkuman ini **tidak menambah scope baru** dan **tidak menghidupkan kembali scope yang sudah dibatalkan**. Status mengikuti isi dokumen aslinya.
- **Aturan resmi project:** scope baru **ditambahkan ke `docs/SCOPE-GABUNGAN-BOSP.md`** sebagai bagian baru, **bukan** sebagai file baru. Status resmi mengacu ke `BOSP-PROJECT-CANONICAL-PLAN.md`.

## Peta cepat

| Dokumen | Fungsi | Status dominan |
|---|---|---|
| [SCOPE-GABUNGAN-BOSP.md](docs/SCOPE-GABUNGAN-BOSP.md) | Kanal scope resmi (A–K) | campuran |
| [STATUS-PEKERJAAN-BOSP.md](docs/STATUS-PEKERJAAN-BOSP.md) | Audit status pekerjaan | 14 kontradiksi sudah ditutup |
| [VALIDASI-SCOPE-LAMA.md](docs/VALIDASI-SCOPE-LAMA.md) | Validasi 26 butir scope lama | mayoritas beres |
| [SCOPE-PERBAIKAN-UI-2026-09-13.md](docs/SCOPE-PERBAIKAN-UI-2026-09-13.md) | Scope UI terperinci (UI-01…UI-18) | campuran |
| [SCOPE-VALIDASI-PER-ROLE-2026-09-14.md](docs/SCOPE-VALIDASI-PER-ROLE-2026-09-14.md) | Scope dipisah per role (A/KEC/KAB/SEK) | campuran |
| [SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md) | Gabungan NEXT-01…06 + untracked lama, bertahap | menunggu validasi |
| [DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md) | Butir menunggu keputusan pemilik | sebagian sudah diputuskan |
| [BUG-UNDUH-RKAS-KOSONG.md](docs/BUG-UNDUH-RKAS-KOSONG.md) | Diagnosis bug unduh RKAS | sudah diperbaiki |
| [BANDING-PENYIMPANAN-PDF.md](docs/BANDING-PENYIMPANAN-PDF.md) | Banding penyimpanan PDF | bahan pertimbangan, tidak dipakai |
| [CHECKLIST-RILIS.md](docs/CHECKLIST-RILIS.md) | Daftar periksa rilis | 75 belum, 5 sudah dicentang |

---

# A. DOKUMEN SCOPE RESMI

## [docs/SCOPE-GABUNGAN-BOSP.md](docs/SCOPE-GABUNGAN-BOSP.md)

- **Judul:** SCOPE GABUNGAN — BOSP PDF Mapper
- **Isi:** Bagian A konsep/arsitektur, B perbaikan-performa-pager, C perbaikan & fitur 2026-09-11, D unggah rekening koran, E akun sekolah, F perbaikan audit, G langganan PRO, H status sinkron ulang, I cacat pengujian, J alur RKAS, K keputusan lanjutan.
- **Tally status yang tertulis di dokumen:**
  - selesai/terpasang: **38** (C.1–C.7, D.1–D.4, E.1–E.4, kelompok 2026-09-10, F.1–F.6)
  - dibatalkan/tidak dikerjakan: **6** (C.8a, C.8b, D.9, Bug B Fase 6, Performa Tahap C.1, Review Data)
  - ditahan: **3** (F.7 T3-B, G.2.2b, K.9.2 tampilan PRO)
  - masih terbuka: **10** pada ringkasan status (D.5, D.6, E.5, Performa Tahap E, ARKAS jalur data per sekolah, PAJAK-INDEP, RO-INDEP, bersih-bersih `docs/tests/tools/`, `test-stage1-ro-aggregate-contract`, STEP 9)
- **Kutipan aturan penting:**
  - "Ini satu-satunya dokumen scope. Scope baru ditambahkan sebagai bagian baru di sini, bukan sebagai file terpisah."
  - Scope lama **tinggal dua**: (1) STEP 9, (2) menghidupkan kembali scope yang pernah dibatalkan yaitu tempat penyimpanan berkas PDF. Selain dua itu scope lama beres.
- **Status:** kanal scope aktif.

---

# B. DOKUMEN STATUS DAN VALIDASI SCOPE

## [docs/STATUS-PEKERJAAN-BOSP.md](docs/STATUS-PEKERJAAN-BOSP.md)

- **Judul:** AUDIT STATUS PEKERJAAN BOSP (audit 2026-09-11, diperbarui sampai 2026-09-12; HEAD `a6d099a`)
- **Isi:** temuan langsung di web T1–T7, 14 kontradiksi dokumen K1–K14, audit banding role, dan catatan perbaikan kecil 2026-09-11/12.
- **Tally status:** LOCKED **6**, DONE **50**, IN PROGRESS **3**, PENDING **12**, BLOCKED **3**, DIBATALKAN **4**, BUTUH KEPUTUSAN **14**.
- **Penting:** **K1–K14 seluruhnya sudah ditutup** ("KEEMPAT BELAS DITUTUP").
- **Masih terbuka di dokumen ini:** STEP 9, perubahan model template periodik, PERF-C1, PERF-E Tier 3, ARKAS-DATA, D.5/D.6/E.5, PERF-A (perlu restart server), BUG-B-CAK, TOOLS-CLEAN, SINKRON-ULANG, VALIDATE-ARKAS-400.
- **Kutipan aturan:** "tiap butir ditelusuri ke kode, riwayat Git, atau pengukuran — bukan ditebak".

## [docs/VALIDASI-SCOPE-LAMA.md](docs/VALIDASI-SCOPE-LAMA.md)

- **Judul:** VALIDASI SCOPE LAMA (2026-09-12; kode terakhir `d180516`)
- **Tally:** sudah selesai (status dokumen usang) **7**; selesai bukti tipis **6**; benar-benar belum dikerjakan **5**; terhalang **1**; butuh keputusan **4**; ditutup 2026-09-12 **2**; total audit awal **25** + tambahan **1** = **26**.
- **Masih terbuka:** STEP 9 (backup/restore, RLS, session persistence, staging, soft launch, production), ARKAS data per sekolah, bersih-bersih tools, penyebab PAJAK lambat, status "perbaikan" saat sinkron ulang.
- **Sudah ditutup:** C5 unggah banyak berkas Kabupaten/Super Admin, E5 (dijawab lewat konsep PRO), G.5 unggah 2 berkas sekolah, konteks riwayat setelah refresh, zona beku.
- **Kutipan:** "Perubahan yang menyentuh ZONA BEKU hanya boleh dilakukan kalau Bapak memintanya sendiri."

## [docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md](docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md)

- **Judul:** DAFTAR YANG MENUNGGU KEPUTUSAN / IZIN PEMILIK (versi keempat)
- **Tally:** masih menunggu **3** (1.1, 1.2, 1.3); sudah diputuskan & dikerjakan **10**; scope lama **2** (1 belum dikerjakan = STEP 9, 1 dibatalkan = penyimpanan PDF); lampiran koreksi **6**.
- **Masih menunggu:**
  - **1.1** Card unggah di akun Super Admin & Admin Kabupaten — butuh rencana, bukan keputusan.
  - **1.2** Menjalankan migrasi `supabase/phase6-free-excel-quota-pro.sql` dan menyalakan `BOSP_ENFORCE_LIFETIME_QUOTA=true`, plus cara mencatat pembayaran PRO.
  - **1.3** Membuktikan hasil unduh RKAS dari akun sekolah (perbaikan sudah ada di `d9a9964`).
- **Kutipan:** "Scope lama sekarang tinggal STEP 9 — scope penyimpanan PDF sudah selesai diputuskan (dibatalkan)."

---

# C. SCOPE PERBAIKAN UI

## [docs/SCOPE-PERBAIKAN-UI-2026-09-13.md](docs/SCOPE-PERBAIKAN-UI-2026-09-13.md)

- **Isi:** daftar UI-01…UI-18 dengan penanda keputusan (**[KEPUTUSAN LU]**, **[VERIFIKASI LU]**, **[BUTUH IZIN ZONA BEKU]**, **[DITUTUP]**), plus §1 status seluruh scope (BERES 104 · DIBATALKAN 20 · DIABAIKAN 6 · DITAHAN 10 · TERBUKA 20 · MENUNGGU KEPUTUSAN 3).
- **Masih terbuka/aktif:** UI-04 (kepala halaman melar 589 px), UI-05 (kartu identitas admin), UI-06 (label sidebar), UI-07 (label RESET EMAIL/PENGATURAN), UI-09 (elemen melewati tepi ≤600 px), UI-11 (render bertahap), UI-12 (SPTJM/LAM), UI-13/UI-14/UI-16 (judul & tab terakhir), UI-15a (endpoint ganda), UI-17 (pindah kolom pencarian — butuh keputusan), UI-18 (samakan tabel).
- **Sudah ditutup:** UI-03 (kartu SALDO/PENERIMAAN admin), UI-08 (ukuran target sentuh), UI-10 (pangkas kolom PAJAK).
- **Zona beku:** sebagian item butuh izin karena menyentuh `public/style.css`.

## [docs/SCOPE-VALIDASI-PER-ROLE-2026-09-14.md](docs/SCOPE-VALIDASI-PER-ROLE-2026-09-14.md)

- **Isi:** scope dipisah supaya bisa divalidasi per role: **A** semua admin (A-01…A-18), **B** hanya Admin Kecamatan (KEC-01…KEC-06), **C** hanya Super Admin + Admin Kabupaten (KAB-01…KAB-07), **D** hanya akun Sekolah (SEK-01…SEK-09), **E** scope lintas role, **F** daftar jangan diungkit lagi, **G** validasi yang diminta.
- **Masih terbuka:** A-14/KEC-01 (struktur BKU 12→10), A-15/A-16/A-17 (kunci lebar kolom, reset inline width), A-08 render bertahap, KAB-01/KAB-05 (audit Kabupaten & Super Admin), SEK-03/SEK-04 (tabel sekolah lain & LAM).
- **Tidak dikerjakan/ditutup:** A-03, A-13, KAB-06, KEC-04, SEK-01, dan 15 butir di §F.

## [docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md)

- **Isi:** penggabungan `NEXT-01`…`NEXT-06` dengan dokumen & evidence UI lama agar tidak dikerjakan dua kali; memuat inventaris untracked (213 file: 204 UI/responsive + 8 audit unduhan tertutup + 1 audit template tertutup) dan pembagian **TAHAP 1…TAHAP 6**.
- **Status NEXT-01…NEXT-06:** **IMPLEMENTED — BELUM DIVALIDASI** (perubahan ada di commit `da5cb04`), kecuali NEXT-02 & NEXT-03 yang sudah dilihat pemilik.
- **Tahap berikutnya yang menunggu validasi:** **TAHAP 1 — Validasi gabungan NEXT-01…06**.
- **Dokumen ini tidak boleh** dijadikan alasan menghidupkan scope tertutup.

---

# D. SCOPE YANG SUDAH DIPERBAIKI

## [docs/BUG-UNDUH-RKAS-KOSONG.md](docs/BUG-UNDUH-RKAS-KOSONG.md)

- **Isi:** diagnosis hasil unduh RKAS kosong sampai tingkat sel; akar masalah: baris RKAS tidak pernah ditulis ke template.
- **Status:** **SUDAH DIPERBAIKI** pada commit `d9a9964` (`forRkasExport`); cacat C6 Alamat ikut diperbaiki pada commit yang sama.
- **Uji:** `scripts/test-rkas-export-payload-contract.js`; seluruh `scripts/test-*.js` 56 lulus / 56; `frozen-zone --check` utuh.
- **Masih terbuka:** pembuktian hasil unduh dari akun sekolah sungguhan; keputusan teks `kabupaten`/`provinsi`.

---

# E. SCOPE YANG DIBATALKAN / TIDAK DIPAKAI

## [docs/BANDING-PENYIMPANAN-PDF.md](docs/BANDING-PENYIMPANAN-PDF.md)

- **Isi:** banding Supabase Storage vs disk server sendiri, 6 syarat wajib, 4 butir keputusan; angka dari 101 berkas PDF (rata-rata 1,64 MB).
- **Status:** penyimpanan permanen PDF **DIBATALKAN** (keputusan 2026-09-12). Dokumen ini berubah status menjadi bahan pertimbangan yang tidak dipakai.
- **Hidup kembali hanya jika** ada permintaan "Kabupaten/Kecamatan mau membuka PDF milik sekolah".

## [docs/CHECKLIST-RILIS.md](docs/CHECKLIST-RILIS.md)

- **Isi:** daftar periksa rilis: pilihan hosting A/B, layanan yang harus disiapkan, bahaya yang harus dibereskan, pengujian, kesiapan operasional, riset harga 2026-09-12.
- **Tally:** **75 item belum dicentang**, **5 sudah dicentang** (3 di 2.7 dan 2 di 3.1).
- **Sudah ditutup:** layanan email — **TIDAK PERLU** (reset sandi lewat persetujuan admin). Dua platform gugur: DigitalOcean App Platform dan Koyeb.
- **Masih terbuka:** pilihan A/B, domain & HTTPS, Supabase Pro & cadangan, backup/restore drill, monitoring, 9 butir PRO dijual, operasional, 10 variabel lingkungan produksi, keamanan `.env`.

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

## F.2 Masih terbuka — kandidat pekerjaan

1. **STEP 9** — rilis, keamanan, cadangan, deployment.
2. **Struktur BKU 12→10 kolom** di Admin Kecamatan (A-14/KEC-01) — butuh keputusan.
3. **Kunci lebar kolom + reset inline width** (A-15/A-16/A-17) — setelah A-14.
4. **Audit & perbaikan UI responsif** (UI-04, UI-05, UI-09, UI-12) — sebagian butuh izin zona beku.
5. **Render tabel bertahap** tanpa mengubah ukuran (UI-11/A-08).
6. **Performa** — penyebab PAJAK lambat, `editor-dataset` BKU yang belum membaik.
7. **Bug B pager sekolah** — verifikasi lanjutan.
8. **Cacat A & B blank screen** (`REPORT-CEK-BLANK-SCREEN`).
9. **Popup "Atur Periode"** terpotong pada desktop sempit.
10. **ARKAS jalur data per sekolah** di akun admin.
11. **Validasi hasil unduh RKAS** dari akun sekolah sungguhan (butir 1.3).
12. **Migrasi kuota PRO + enforcement** (butir 1.2) — butuh perintah pemilik.
13. **Card unggah SA/Kabupaten** (butir 1.1) — butuh rencana.
14. **NEXT-01…NEXT-06** — menunggu validasi pemilik.
15. **Bersih-bersih `docs/tests/tools/`** (TOOLS-CLEAN).
16. **Transisi viewport modul yang belum diukur** (RKAS, REKAP, RO, REKAP BELANJA, BA REKON, LAM, SPTJM).

## F.3 Butuh keputusan pemilik dulu

- Struktur kolom BKU admin (10 kolom sekolah vs skema sekarang).
- Apakah tabel sekolah selain BKU juga dikunci lebarnya (SEK-03/SEK-04).
- Posisi kolom pencarian admin (UI-17).
- Pilihan hosting A atau B (CHECKLIST-RILIS).
- Cara mencatat pembayaran PRO.
- Validasi NEXT-01…NEXT-06 (TAHAP 1).

---

# G. DOKUMEN RANGKUMAN LAIN

- [RANGKUMAN-AUDIT.md](docs/RANGKUMAN-AUDIT.md) — pintu masuk seluruh dokumen audit.
- [RANGKUMAN-RENCANA-KERJA-BERTAHAP.md](docs/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md) — pintu masuk seluruh dokumen rencana + urutan tahap.
- [docs/README.md](docs/README.md) — peta isi folder `docs/`.

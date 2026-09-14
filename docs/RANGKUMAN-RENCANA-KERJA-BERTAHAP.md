# RANGKUMAN RENCANA KERJA BERTAHAP — BOSP

- **Dibuat:** 2026-09-14
- **Fungsi:** satu halaman masuk ke seluruh dokumen rencana pekerjaan bertahap, plus satu tampilan gabungan urutan tahap yang bisa dipakai untuk memutuskan langkah berikutnya.
- **Cara pakai:** setiap bagian punya **pemisah** dan **tautan ke dokumen aslinya**. Rangkuman ini pintu masuk saja — dokumen asli tetap sumber kebenaran.
- **Aturan:** rangkuman ini **tidak menambah tahap baru**. Urutan resmi tetap mengikuti `BOSP-PROJECT-CANONICAL-PLAN.md` sebagai single source of truth.

## Peta cepat

| Dokumen | Bentuk rencana | Status dominan |
|---|---|---|
| [BOSP-PROJECT-CANONICAL-PLAN.md](BOSP-PROJECT-CANONICAL-PLAN.md) | STEP 0–9 (roadmap induk) | STEP 0–8 selesai, STEP 9 belum |
| [docs/RENCANA-KERJA-BOSP.md](docs/RENCANA-KERJA-BOSP.md) | Langkah 0–8 (perbaikan temuan) | hampir seluruhnya selesai |
| [docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md) | TAHAP 1–6 (UI/responsif) | menunggu validasi TAHAP 1 |
| [docs/analysis/DEPLOYMENT-CHECKLIST.md](docs/analysis/DEPLOYMENT-CHECKLIST.md) | Gate staging & production | belum ada yang tercentang |
| [docs/tests/GOLDEN-TEST-BASELINE-2026-08-28.md](docs/tests/GOLDEN-TEST-BASELINE-2026-08-28.md) | Baseline pengujian engine | selesai |
| [docs/CHECKLIST-RILIS.md](docs/CHECKLIST-RILIS.md) | Daftar periksa rilis | 75 belum, 5 sudah |

---

# A. BLUEPRINT INDUK — STEP 0 s/d STEP 9

## [BOSP-PROJECT-CANONICAL-PLAN.md](BOSP-PROJECT-CANONICAL-PLAN.md)

- **Judul:** BOSP PDF Mapper — MASTER PROJECT BLUEPRINT FINAL (Version 1.0)
- **Peran:** **Single Source of Truth** project. "Jika ada perbedaan antara source code, chat lama, audit lama, asumsi AI, atau file lain, gunakan dokumen ini setelah diverifikasi dengan Git dan test terbaru."
- **Status resmi yang diizinkan:** LOCKED / DONE 100% / IN PROGRESS / PENDING VERIFICATION / NOT STARTED / BLOCKED.
- **Aturan anti-klaim:** dilarang menulis `DONE 100%` hanya karena syntax/contract test PASS; kalau browser/data live/user acceptance belum lulus → tulis `PENDING VERIFICATION`.

### Daftar STEP dan statusnya

| STEP | Nama | Status |
|---|---|---|
| STEP 0 | Baseline | DONE 100% |
| STEP 1 | Rekap dan konteks riwayat | DONE 100% |
| STEP 2 | Agregasi regional | DONE 100% |
| STEP 3 | Filter manual dan role matrix | DONE 100% (untuk role yang diaudit) |
| STEP 4 | UI BKU/BHP admin | DONE 100% |
| STEP 5 | Metadata sumber dana + ARKAS year-only sync | COMMITTED & BROWSER VERIFIED |
| STEP 6 | Grafik sekolah | DONE 100% |
| STEP 7 | Tema gelap | DONE 100% |
| STEP 8 | Full regression/E2E | DONE 100% (scope STEP 6–8) |
| **STEP 9** | **Release — security, backup, deployment** | **NOT STARTED** |

### Aturan dokumentasi yang mengikat

1. Blueprint wajib diperbarui pada commit yang sama, bukan menyusul.
2. Audit baru → `docs/audit/AUDIT-GABUNGAN.md`; scope baru → `docs/SCOPE-GABUNGAN-BOSP.md`. **Dilarang** membuat dokumen audit/scope baru terpisah.
3. Sebelum commit `server.js` atau `public/app.js`: jalankan `frozen-zone.js --check` dan `--role-audit`.
4. Perubahan yang menyentuh zona beku hanya boleh kalau pemilik memintanya sendiri.

### Masih terbuka di blueprint

STEP 9; Bug C-b (butuh satu konfirmasi); Performa Tahap C.1 (direkomendasikan dibatalkan); Tahap E / Tier 3 render bertahap (menunggu keputusan); penyebab lambat `/api/sheet/PAJAK`; Bug B Fase 6 (sengaja tidak dikerjakan); jalur data ARKAS per sekolah; 3 butir PENDING VERIFICATION.

---

# B. RENCANA PERBAIKAN TEMUAN — LANGKAH 0 s/d 8

## [docs/RENCANA-KERJA-BOSP.md](docs/RENCANA-KERJA-BOSP.md)

- **Judul:** RENCANA KERJA PERBAIKAN BOSP
- **Sifat:** **bukan scope baru** — hanya cara mengerjakan temuan yang sudah tercatat di `docs/STATUS-PEKERJAAN-BOSP.md`.
- **Prinsip urutan (§A):** risiko terkecil dulu; satu langkah = satu commit; tiap langkah punya uji kontrak sendiri; tiap langkah lulus tiga penjaga (`--check`, `--school-guard`, `--role-audit`); langkah yang menunggu keputusan ditandai **BUTUH KEPUTUSAN** dan dilewati.

| Langkah | Isi | Status |
|---|---|---|
| Langkah 0 | Persiapan dan pengaman | selesai |
| Langkah 1 | T6a — kirim nama berkas saat Sinkron | selesai (`4ccd27d`) |
| Langkah 2 | T6b — pesan jujur bila berkas tidak tercatat | selesai (`4ccd27d`) |
| Langkah 3 | T2 — pangkas kolom SALDO tengah REKAP BELANJA | selesai (`69550ac`) |
| Langkah 4 | T7 — bersihkan teks bawaan | selesai (`d2972f2`) |
| Langkah 5 | T5 — label ikut gulir | selesai (`f30a3e0`, `dcd4c36`, `62c885c`) |
| Langkah 6 | T3-A — pager tanpa bangun ulang | selesai (`5cc8eab`) |
| **Langkah 7** | **T3-B — simpan hasil ukur lebar kolom** | **diusulkan belum perlu** |
| **Langkah 8** | **Verifikasi & dokumentasi** | **sedang ditutup** |

- **Aturan penting:** nomor baris kode sudah bergeser — yang berlaku adalah **potongan kodenya**, bukan nomornya.
- **Koreksi 2026-09-12:** header lama yang menyatakan Langkah 1–2 "tertahan" dinyatakan **keliru**; keduanya sudah dikerjakan.
- **Masih terbuka:** Langkah 7 dan penutupan Langkah 8, plus verifikasi opsional Langkah 1 (satu siklus Sinkron nyata).

---

# C. RENCANA UI/RESPONSIF — TAHAP 1 s/d 6

## [docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md](docs/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md)

- **Sifat:** menggabungkan `NEXT-01`…`NEXT-06` dengan dokumen & evidence UI lama supaya **tidak dikerjakan dua kali**.
- **Aturan tahap:** tahap berikutnya tidak dimulai sebelum tahap sebelumnya divalidasi pemilik.

| Tahap | Isi | Status |
|---|---|---|
| **TAHAP 1** | **Validasi gabungan NEXT-01…NEXT-06** (tanpa perubahan kode baru) | **kandidat berikutnya, menunggu validasi** |
| TAHAP 2 | Audit ulang responsif hasil Tahap 1 | menunggu Tahap 1 |
| TAHAP 3 | Audit transisi tabel lintas role | menunggu akses & keputusan |
| TAHAP 4 | Keputusan & perbaikan tabel BKU | menunggu keputusan pemilik |
| TAHAP 5 | Validasi tab lain setelah perbaikan tabel | menunggu Tahap 4 |
| TAHAP 6 | Penataan dokumen/evidence | menunggu tahap teknis selesai |

- **Status NEXT-01…NEXT-06:** perubahan kode sudah ada di commit `da5cb04`, status **IMPLEMENTED — BELUM DIVALIDASI**; hanya NEXT-02 dan NEXT-03 yang sudah dilihat pemilik.
- **Non-goals Tahap 1:** tidak memperbaiki BKU 12→10; tidak mengubah `public/style.css` atau `public/index.html`; tidak mengubah data/hak akses/jalur unduhan.

---

# D. RENCANA RILIS DAN DEPLOYMENT

## [docs/analysis/DEPLOYMENT-CHECKLIST.md](docs/analysis/DEPLOYMENT-CHECKLIST.md)

- **Sifat:** checklist gate untuk staging & production, plus prosedur rollback.
- **Staging gate:** seluruh butir **belum** tercentang (`npm ci`, `deployment-check.js`, `/healthz`, Supabase staging, `npm run test-golden`, uji kontrak DB-first/audit-log/backup-restore/security-hardening, controlled E2E, backup + drill restore).
- **Production gate:** seluruh butir **belum** tercentang (`BASE_URL` HTTPS, `COOKIE_SECURE=true`, `BOSP_ENFORCE_LIFETIME_QUOTA=true`, `BOSP_TEST_MODE` mati, kunci service role hanya di server, review RLS, monitoring, backup otomatis + restore drill, rollback plan, soft launch).
- **Rollback:** prosedur 5 langkah sudah lengkap.

## [docs/CHECKLIST-RILIS.md](docs/CHECKLIST-RILIS.md)

- **Sifat:** daftar periksa kesiapan rilis yang lebih luas (hosting, layanan, bahaya, pengujian, operasional, harga).
- **Tally:** 75 item belum dicentang, 5 sudah dicentang.
- **Sudah diputuskan:** saran hosting **B (platform terkelola, satu container + satu diska permanen)**; Supabase **Pro wajib** (bukan demi ruang, tapi demi cadangan); layanan email **tidak perlu**.
- **Catatan yang dilaporkan apa adanya:** bagian "YANG MASIH MENUNGGU KEPUTUSAN LU" menyebut tiga hal, padahal dua di antaranya sudah diputuskan di Bagian 3.1.

---

# E. BASELINE PENGUJIAN

## [docs/tests/GOLDEN-TEST-BASELINE-2026-08-28.md](docs/tests/GOLDEN-TEST-BASELINE-2026-08-28.md)

- **Sifat:** baseline regression parser/engine 2026.
- **Status:** inventaris fixture selesai; comparator golden selesai (`PASS bosp-2026-sample: 52 cells + 12 info fields`); **engine produksi tidak diubah**.
- **Keputusan fixture:** **Opsi B — regression baseline 2026** (menguji stabilitas parser, bukan kesamaan dengan workbook 2025).
- **Catatan:** nama berkas menyebut 2026-08-28 sedangkan isi menyebut tanggal baseline 2026-08-30.
- **Masih terbuka:** fixture pasangan 2025 (hanya bila payload 2025 terekonkiliasi tersedia).

---

# F. CATATAN ARSIP

## [docs/arsip/PEMBERSIHAN-2026-09-10.md](docs/arsip/PEMBERSIHAN-2026-09-10.md)

- **Isi:** catatan berkas yang dipindahkan ke Recycle Bin pada 2026-09-10 — **total 169 item** (158 berkas + node-compile-cache).
- **Alasan:** konsolidasi dokumen audit/scope + hapus artefak sekali pakai.
- **Status:** selesai; tidak ada yang menggantung.

---

# G. TAMPILAN GABUNGAN — URUTAN TAHAP YANG DISARANKAN

Ini **bukan tahap baru**, hanya pembacaan ulang dari empat dokumen rencana di atas supaya urutannya jelas dan tidak tumpang tindih.

| Urutan | Pekerjaan | Sumber rencana | Prasyarat |
|---|---|---|---|
| 1 | **Validasi NEXT-01…NEXT-06 (TAHAP 1)** | SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP | keputusan pemilik |
| 2 | Audit ulang responsif (TAHAP 2) | SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP | Tahap 1 selesai |
| 3 | Keputusan struktur BKU 10 kolom + kunci lebar kolom | SCOPE-VALIDASI-PER-ROLE (A-14/A-15) | keputusan pemilik |
| 4 | Perbaikan tabel BKU & audit transisi tab lain (TAHAP 3–5) | AUDIT-TRANSISI-TABEL + SCOPE-GABUNGAN-UI | langkah 3 |
| 5 | Sisa perbaikan UI yang butuh izin zona beku (UI-04, UI-05, UI-09, UI-12) | SCOPE-PERBAIKAN-UI | izin pemilik |
| 6 | Performa lanjutan (PAJAK, `editor-dataset`) | AUDIT-GABUNGAN + perf-tab | — |
| 7 | Butir keputusan pemilik (1.1, 1.2, 1.3) | DAFTAR-BUTUH-KEPUTUSAN | keputusan pemilik |
| 8 | Penataan dokumen/evidence (TAHAP 6) | SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP | tahap teknis selesai |
| 9 | **STEP 9 — rilis, keamanan, cadangan, deployment** | CANONICAL-PLAN + DEPLOYMENT-CHECKLIST + CHECKLIST-RILIS | semua di atas |

## Batasan yang berlaku untuk semua tahap

- Zona beku hanya dibuka kalau pemilik memintanya sendiri.
- Hasil unduhan tidak boleh berubah tanpa konfirmasi pemilik.
- Satu langkah = satu commit; blueprint diperbarui pada commit yang sama.
- Audit baru masuk `docs/audit/AUDIT-GABUNGAN.md`; scope baru masuk `docs/SCOPE-GABUNGAN-BOSP.md`.
- Scope yang sudah dibatalkan tidak boleh dihidupkan kembali.

---

# H. KONTRAK PENDUKUNG PER TAHAP

Kontrak yang mengikat tampilan/aturan pada tahap tertentu. Bukan rencana baru — hanya rujukan supaya aturan tidak hilang.

| Dokumen | Mengikat tahap | Isi |
|---|---|---|
| [docs/analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md](docs/analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md) | **STEP 7 — Tema gelap** (DONE 100%) | Token warna dark scoped `body[data-theme="dark"]`, daftar acceptance check lintas tab & role, dan non-goal (tidak mengubah logic/data/layout). Catatan: kontrak ini menyimpan gap historis desain, bukan blocker acceptance final |
| [docs/analysis/reference/ui-design-spec.md](docs/analysis/reference/ui-design-spec.md) | Lintas tahap UI | Spesifikasi desain acuan (shared frame + toolkit 3D + checklist konsistensi) |
| [docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md](docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md) | Lintas tahap UI | Analisis style referensi ARKAS + catatan keputusan warna/kategori yang sudah disepakati |

> Catatan status: skin visual navy 3D pada dokumen ANALISIS-STYLE-REFERENSI-ARKAS **masih ditunda**, dan dokumen STEP 7 sudah dinyatakan selesai dengan user acceptance. Jangan membaca keduanya sebagai pekerjaan aktif yang sama.

---

# I. DOKUMEN RANGKUMAN LAIN

- [RANGKUMAN-AUDIT.md](docs/RANGKUMAN-AUDIT.md) — pintu masuk seluruh dokumen audit.
- [RANGKUMAN-SCOPE.md](docs/RANGKUMAN-SCOPE.md) — pintu masuk seluruh dokumen scope.
- [docs/README.md](docs/README.md) — peta isi folder `docs/`.

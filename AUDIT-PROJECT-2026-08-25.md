# AUDIT PROYEK BOSP PDF MAPPER — 25 Agustus 2026

Audit menyeluruh sebelum commit: status aktual vs dokumentasi, hasil tes, dan daftar kejanggalan.
Workspace: `D:\tes` | Server live: localhost:3000 (berjalan, kode terbaru).

---

## 1. Ringkasan eksekutif

- Fondasi aplikasi sekolah **sehat**: semua tes unit/kontrak PASS, kode lolos `node --check`, keamanan dasar (gitignore, hash password, guard route) baik.
- **1 blocker KRITIS**: schema Supabase live tidak sinkron dengan kode → fitur Sinkron (commit payload) **pasti gagal 500** untuk semua sekolah. Ini juga membuat `test-isolation.js` gagal 6 item, padahal PROJECT-STATUS.md mengklaim "lulus".
- **Dokumentasi basi** di beberapa titik (status tes isolasi, instruksi patch yang tidak cukup).
- Perbaikan blank putih viewer (sesi sebelumnya) sudah tuntas, terverifikasi, dan live.

---

## 2. Yang sudah beres (terverifikasi hari ini)

| Item | Hasil |
|---|---|
| `node --check` server.js, app.js, lib/*.js (8 file) | LULUS |
| `verify-authorization.js` — 13 route + 8 helper | PASS |
| `test-regional-scope.js` — scope SD/SMP negeri per role | SEMUA PASS |
| `test-period-resolver.js` | PASS |
| `test-transaction-adapter.js` | PASS |
| `test-phase3a-model.js` | PASS |
| `test-phase3b-sql-contract.js` | PASS |
| `test-lifetime-quota.js` | PASS |
| `test-regional-upload-contract.js` | PASS |
| `verify-pajak-original.js` | SEMUA PASS |
| `verify-regional-empty-state.js` | SEMUA PASS |
| `verify-supabase.js` — koneksi + 1.058 sekolah | PASS |
| `verify-email-reset.js` — 1.058 sekolah, tabel reset siap | PASS |
| Fix blank putih viewer (serial guard + cache per sheet + render exception-safe) | Terpasang & live |
| `.gitignore` | Lengkap: `.env`, `_private/`, seed, artifacts, xlsx besar di-ignore |
| Secret/credential di git | Tidak ada yang bocor (hanya `.env.example` ter-track) |
| Server live vs kode | Sinkron (server.js mtime 14:56 < start 15:08) |
| Backup database | Ada: `backup/*` 23-08-2026 |

## 3. Yang belum beres / blocker

1. **KRITIS — Schema drift Supabase (sync rusak)**
   - `test-isolation.js` → **6 FAIL** (dokumen bilang lulus). Penyebab di stderr:
     `Supabase REST 400: column "kode_kegiatan" of relation "bku" does not exist`.
   - Fakta live (dicek via API): tabel `bku` **tidak punya kolom `kode_kegiatan` dan `nomor_bukti`** (schema.sql sudah punya keduanya); tabel `bhp` **0 baris**; `bosp_periods` ada 1 baris (fase 3A sudah sebagian diterapkan).
   - **Tidak ada file migration yang berisi `ALTER TABLE ... ADD COLUMN` untuk kolom itu** (grep seluruh `supabase/*.sql` = 0 hasil). Artinya instruksi "jalankan ulang patch sebelum sinkron" TIDAK akan memperbaiki masalah ini.
   - Akibat: endpoint Sinkron (`/api/sync-payload`) dan upload regional yang memanggil `persistPayloadDatasets` → error 500. Semua sekolah yang mencoba sinkron gagal.
   - Fix yang dibutuhkan (SQL editor Supabase):
     ```sql
     alter table public.bku add column if not exists kode_kegiatan text;
     alter table public.bku add column if not exists nomor_bukti text;
     -- cek juga bhp: pastikan kolom kode_kegiatan, nomor_bukti, id_barang ada
     alter table public.bhp add column if not exists kode_kegiatan text;
     alter table public.bhp add column if not exists nomor_bukti text;
     alter table public.bhp add column if not exists id_barang text;
     ```
   - Setelah itu tambahkan DDL tersebut ke `supabase/phase3b-rpc-fix.sql` (atau file migration baru) agar kondisi ini tidak terulang di environment lain.

2. **e2e-test.js belum dijalankan** — butuh `E2E_USERNAME`/`E2E_PASSWORD` (env). Ini "tes akhir frontend" yang disebut Ahli Pembuat Situs belum sempat dijalankan.

## 4. Kejanggalan (anomalies)

### TINGGI
1. **PROJECT-STATUS.md mengklaim "Test isolasi: lulus" — sekarang FAIL.** Dokumen harus diperbarui setelah schema diperbaiki.
2. **`verify-admins.js` EXIT 1** walau jumlah akun cocok (32 = 1 Super + 1 Kab + 30 Kec). Penyebab tunggal: **1 akun admin punya `google_email` ter-link**, dan script menganggapnya invalid. Semua akun aktif & `must_change_password=true`. Perlu keputusan: disengaja (Super Admin pakai Google?) → sesuaikan kriteria script; atau tidak disengaja → cabut link.
3. **Instruksi patch tidak lengkap** (lihat blocker #1): docs menyuruh "jalankan ulang patch" tapi patch tidak menambahkan kolom yang hilang.

### SEDANG
4. **Alur berjenjang belum lengkap (temuan setelah diskusi pemilik project)**: rencana pemilik: Sekolah staging → Sinkron → Admin Kecamatan (hanya sekolah yang sudah sinkron) → verifikasi → Sinkron → Admin Kabupaten; Super Admin langsung menerima dari sinkron sekolah. Kode saat ini baru punya langkah 1–2 (upload staging + sync-publish, dan sync rusak live) dan langkah 5 (Super Admin lihat semua published). **Langkah "Admin Kecamatan verifikasi + teruskan ke kabupaten" BELUM ADA** — Admin Kabupaten saat ini langsung melihat data published semua sekolah di kabupatennya tanpa gerbang kecamatan. Ini masuk cakupan Fase 4 yang memang belum dikerjakan. Rencana lengkap sudah dicatat di PROJECT-STATUS.md (bagian "Rencana alur sinkronisasi berjenjang").
5. **WIP besar belum di-commit**: 13 file, +1.207/−588 baris (server.js +398, lib/supabase.js +154, app.js +170, plus penulisan ulang besar 3 dokumen — bukan sekadar line-ending; `git diff -w` masih 551+/440-). Commit sekarang berarti meng-commit kondisi dengan tes gagal — tidak disarankan sebelum schema live beres.
5. **Repo bloat**: 2 file XLSX ~8,75 MB ter-track di git (`template/Template Kertas Kerja BOSP (Asli).xlsx`, `template/Template Kertas Kerja BOSP.xlsx`). Pertimbangkan Git LFS atau hapus salah satu.
6. **`_private/admin-temporary-credentials.txt`** — kredensial admin sementara plaintext di disk (4,2 KB). Sudah di-gitignore (tidak bocor ke git), tapi sebaiknya dihapus setelah masa pakainya selesai.

### RENDAH
7. **PROJECT-STATUS.md baris 67–68**: dua baris "Kuota Free/Pro lifetime" duplikat.
8. **`emptyState` branch di frontend = dead code** — server tidak pernah mengirim `emptyState` (sudah dikonfirmasi verify-regional-empty-state). Tidak berbahaya, tapi bisa dirapikan.
9. **`verify-template.js` menampilkan `[object Object]`** untuk sel rich-text template (artefak exceljs, bukan bug aplikasi — aplikasi memakai parser XML sendiri yang menghasilkan string bersih). BHP sheet punya penanda `BHP - ALL` di baris 5–9.
10. **`.env.example` tidak mendokumentasikan variabel Supabase** (hanya 3 var Google). Tambahkan placeholder Supabase agar setup environment baru lebih mudah.
11. **Sampah workspace** (semua sudah di-gitignore, tinggal dibersihkan): `pip-unpack-rognkqrx/`, `shots/` (3 PNG), `chat_check_ocr.jpg`.
12. **`entry.engineCache` non-atomik** di server.js — dua request dependen pertama yang bersamaan sama-sama menjalankan `computeEngine` (kerja ganda, hasil sama). Minor.

---

## 5. Rekomendasi urutan tindakan

1. Perbaiki schema live Supabase (SQL di atas) → jalankan ulang `test-isolation.js` → pastikan SEMUA PASS.
2. Perbarui PROJECT-STATUS.md: status tes isolasi, tambahkan DDL ke file migration.
3. Putuskan nasib 1 akun admin dengan google_email (verify-admins).
4. Hapus kredensial sementara di `_private/` bila sudah tidak dipakai; bersihkan sampah workspace.
5. Baru commit — idealnya pecah menjadi beberapa commit logis (fix blank viewer, fase 3B, docs) daripada satu commit raksasa.

## 6. Hasil tes lengkap (25-08-2026)

```
verify-authorization       PASS (13 route)
test-regional-scope        SEMUA PASS
test-period-resolver       PASS
test-transaction-adapter   PASS
test-phase3a-model         PASS
test-phase3b-sql-contract  PASS
test-lifetime-quota        PASS
test-regional-upload       PASS
verify-pajak-original      SEMUA PASS
verify-regional-empty      SEMUA PASS
verify-supabase            PASS (1.058 sekolah)
verify-email-reset         PASS (1.058 sekolah)
verify-template            OK (diagnostik; ada rich-text object — bukan bug)
verify-admins              EXIT 1 (1 akun google-linked)
test-isolation             6 FAIL (schema Supabase live kurang kolom)
e2e-test                   TIDAK DIJALANKAN (butuh kredensial env)
```

# Nama query tersimpan di Supabase SQL Editor

**Project:** `srjvzhywfpsqeoczddnx` (NextS Studio Project, branch `main`)
**Tanggal penamaan:** 2026-12-01
**Hasil:** 46 query yang sebelumnya bernama `Untitled query` sudah diberi nama. 0 sisa, 0 gagal. Tiga query yang sudah bernama (`Purwadadi`, `Verifikasi Schema Fase 1`, `NextS Studio`) tidak diubah.
**Batas perubahan:** hanya nama. Isi SQL tidak diubah, tidak ada query yang dijalankan (`Run`) atau disimpan ulang (`Save`).

## Pola nama

```
NN · fase/topik · keterangan
```

- `NN` = nomor urut dua digit, mengikuti urutan daftar di panel PRIVATE. Fungsinya supaya urutan tidak berubah saat diurutkan menurut abjad.
- `fase/topik` diambil dari **baris komentar pertama** di dalam SQL bila ada. Nomor fase di header selalu menang atas kata kunci lain.
- Awalan `cek ·` berarti query hanya membaca (tidak mengubah apa pun).
- Awalan `hak akses ·` berarti berisi `grant`/`revoke` atau pemeriksaan privilege.

## Daftar nama final

| # | Nama | Bukti header / isi |
|---|---|---|
| 01 | `01 · cek · versi fungsi` | `select unnest(p.proacl)::text as acl from pg_proc …` |
| 02 | `02 · phase6 · cek kolom koreksi` | memuat `correction_state` (pemeriksaan pemakaian penanda koreksi) |
| 03 | `03 · cek · versi fungsi` | `select n.nspname as schema_name, p.proname as function_name …` |
| 04 | `04 · cek · kolom tabel` | `select column_name, data_type, column_default from information_schema.columns …` |
| 05 | `05 · phase8 · akun dari template` | `-- BOSP PDF Mapper — MIGRASI AKUN SEKOLAH dari template ke Supabase` |
| 06 | `06 · cek · isi tabel` | `select role, count(*) as jumlah from public.users group by role` |
| 07 | `07 · phase7 · tabel pro_orders` | `-- BOSP PDF Mapper — PESANAN PEMBAYARAN PRO` |
| 08 | `08 · phase4 · cek periode admin` | berkas periode aktif scope admin |
| 09 | `09 · cek · jumlah baris` | `select count(*) as jumlah_akun from public.users;` |
| 10 | `10 · kuota · kolom pro & excel` | `select username, role, subscription_plan, pro_until, free_…` |
| 11 | `11 · kuota · excel & pro` | `-- BOSP PDF Mapper — kuota Excel 3x seumur hidup + masa berlaku PRO` |
| 12 | `12 · hak akses · grants` | `create or replace function public.keepalive() …` + grant |
| 13 | `13 · akun · kolom profil` | `select u.id, u.username, u.role, u.google_email, u.active …` |
| 14 | `14 · akun · kolom profil` | `select id, username, role, google_email, active, created_at …` |
| 15 | `15 · cek · akun google tertaut` | `-- Audit read-only akun yang sudah ditautkan ke email Google.` |
| 16 | `16 · phase4 · cek periode admin` | `select scope_type, scope_id, periode_id, tanggal_mulai …` |
| 17 | `17 · phase4 · cek periode admin` | `select scope_type, scope_id, periode_id, updated_at from public…` |
| 18 | `18 · phase4 · periode admin` | `-- BOSP PDF Mapper — Fase 4: periode aktif scope admin` |
| 19 | `19 · cek · folder riwayat` | `-- Validasi read-only folder riwayat Supabase.` |
| 20 | `20 · phase5 · arkas` | `-- Fase 5: persistence ARKAS per sekolah + periode.` |
| 21 | `21 · phase4 · workflow kecamatan` | `-- BOSP PDF Mapper — Fase 4: workflow Kecamatan → Kabupaten` |
| 22 | `22 · phase4 · periode admin` | `-- BOSP PDF Mapper — Fase 4: periode aktif scope admin` |
| 23 | `23 · cek · isi tabel` | `select u.id, u.username, u.role, u.school_id, u.kecamatan_id …` |
| 24 | `24 · cek · isi tabel` | `select td.id, td.status, td.dataset_type, td.school_id, s.np…` |
| 25 | `25 · cek · isi tabel` | `select td.id, td.status, td.dataset_type, td.school_id, s.np…` |
| 26 | `26 · cek · isi tabel` | `select status, count(*) as jumlah from public.transaction_da…` |
| 27 | `27 · cek · constraint tabel` | `select conname, pg_get_constraintdef(oid) … where conrelid='public.transaction_datasets'::regclass` |
| 28 | `28 · cek · kolom dataset` | `select column_name, data_type, column_default from information_schema…` |
| 29 | `29 · cek · kolom tabel` | `select table_name, column_name from information_schema.columns …` |
| 30 | `30 · phase3a · kolom bku` | `alter table public.bku add column if not exists kode_kegiatan text;` (+ `nomor_bukti`, lalu `bhp.id_barang`) |
| 31 | `31 · phase3b · RPC fix` | `-- BOSP PDF Mapper — Fase 3B RPC fix` |
| 32 | `32 · phase3b · RPC fix` | `-- BOSP PDF Mapper — Fase 3B RPC fix` |
| 33 | `33 · phase3b · RPC fix` | `-- BOSP PDF Mapper — Fase 3B RPC fix` |
| 34 | `34 · hak akses · grants` | `select routine_schema, routine_name, privilege_type from information_schema.routines …` |
| 35 | `35 · hak akses · grants` | `select table_name, privilege_type from information_schema.role_…` |
| 36 | `36 · phase3b · deployment grants` | `-- BOSP PDF Mapper — Fase 3B deployment grants` |
| 37 | `37 · cek · constraint tabel` | `select conrelid::regclass as table_name, conname as constraint_name, contype from pg_constraint …` |
| 38 | `38 · cek · kolom tabel` | `select table_name, column_name, data_type from information_schema.columns …` |
| 39 | `39 · cek · daftar tabel` | `select table_name from information_schema.tables where table_…` |
| 40 | `40 · phase3a · periode & dataset` | `-- BOSP PDF Mapper — Fase 3A: periode dan dataset transaksi` |
| 41 | `41 · akun · kolom profil` | `-- BOSP PDF Mapper — kolom akun admin dan linking Google` |
| 42 | `42 · reset email · tabel/cek` | `-- BOSP PDF Mapper — pengajuan reset email sekolah` |
| 43 | `43 · cek · rekap wilayah` | `select kab.nama as kabupaten, count(distinct k.id) as jumlah_kecamatan, count(s.id) as jumlah_sekolah …` |
| 44 | `44 · cek · akun sekolah ganda` | `-- Pastikan satu sekolah hanya punya satu akun role SEKOLAH.` + `create unique index users_one_school_account` |
| 45 | `45 · hak akses · grants` | `-- BOSP PDF Mapper — izin akun sekolah otomatis` |
| 46 | `46 · hak akses · grants` | `-- BOSP PDF Mapper — grant read-only untuk validator/server` |

## Catatan penting

- **`44` bukan sekadar pembacaan.** Isinya membuat `unique index users_one_school_account` pada `public.users` (`school_id` unik untuk `role = 'SEKOLAH'`). Namanya diberi awalan `cek ·` karena tidak mengubah data, tetapi ia mengubah skema. Jangan dijalankan ulang tanpa membaca isinya.
- **`30` mengubah skema** (`alter table public.bku/bhp add column if not exists`). Idempoten, tetapi tetap bukan query baca.
- **Query bernomor 31, 32, 33 isinya sama** (semua berkas `phase3b-rpc-fix.sql`). Disimpan tiga kali pada waktu berbeda; kalau mau dirapikan, sisakan satu.
- Nama bersumber dari baris header di dalam SQL, bukan dari tebakan. Kecocokan nama ↔ berkas sumber di `D:\tes\supabase\*.sql` diverifikasi lewat header, bukan lewat pencocokan isi per baris.
- Kalau ada migrasi baru dijalankan, beri nama dengan pola yang sama supaya tidak menumpuk `Untitled query` lagi.

## Hubungan dengan dokumen lain

Status pemasangan migrasi di project aktif dicatat di [`Rencana-Sinkron-Desktop-Supabase.md`](../Rencana-Sinkron-Desktop-Supabase.md) — Temuan audit #6. Per 2026-12-01 phase6 sudah terpasang dan terverifikasi; kueri pemeriksaannya ada di bagian "Cara memastikan phase6 benar-benar terpasang".

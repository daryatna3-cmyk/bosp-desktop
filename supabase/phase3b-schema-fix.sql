-- BOSP PDF Mapper — Fase 3B schema fix
-- Ditambahkan 25-08-2026 hasil audit (AUDIT-PROJECT-2026-08-25.md).
--
-- Masalah: tabel `bku`/`bhp` di Supabase live tidak memiliki kolom yang
-- dibutuhkan oleh RPC `replace_transaction_dataset` (phase3a/phase3b) dan
-- insert langsung lib/supabase.js. Akibatnya `/api/sync-payload` (tombol
-- Sinkron sekolah) gagal dengan error:
--   REST 400: column "kode_kegiatan" of relation "bku" does not exist
--
-- Kolom ini tidak ada di file migration fase 3 mana pun (hanya ada di
-- fase 1 schema.sql untuk bhp, dan tidak ada untuk bku), sehingga
-- "jalankan ulang patch" tidak pernah memperbaiki masalah.
--
-- Cara pakai: jalankan seluruh isi file ini di Supabase SQL Editor.
-- Idempoten: aman dijalankan berulang (IF NOT EXISTS).

alter table public.bku add column if not exists kode_kegiatan text;
alter table public.bku add column if not exists nomor_bukti text;

alter table public.bhp add column if not exists kode_kegiatan text;
alter table public.bhp add column if not exists nomor_bukti text;
alter table public.bhp add column if not exists id_barang text;

-- Verifikasi setelah dijalankan:
--   select table_name, column_name
--   from information_schema.columns
--   where table_name in ('bku','bhp')
--     and column_name in ('kode_kegiatan','nomor_bukti','id_barang')
--   order by table_name, column_name;

-- Setelah kolom tersedia, jalankan ulang tes regresi:
--   node scripts/test-isolation.js

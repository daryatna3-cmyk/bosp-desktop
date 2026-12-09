-- BOSP — IDENTITAS PERANGKAT SEKOLAH UNTUK SINKRON
-- Tanggal: 2026-12-10
--
-- MASALAH YANG DISELESAIKAN
-- Versi web membuat akun langsung di public.users, jadi tiap sekolah punya
-- school_id. Versi desktop membuat akun DI MESIN SEKOLAH saja (bosp.db lokal),
-- jadi Supabase tidak pernah tahu sekolah itu ada dan tidak punya cara memetakan
-- "mesin ini sekolah mana" saat sinkron.
--
-- Yang TIDAK diubah: alur buat akun tetap seperti sekarang — wajib kode aktivasi
-- 8 karakter, diverifikasi luring di aplikasi, dan tetap menjadi catatan pemilik
-- tentang sekolah mana yang sudah membuat akun. Tabel ini BUKAN pengganti users;
-- ia hanya menyimpan izin perangkat untuk menulis data.
--
-- AMAN DIULANG: seluruh pernyataan memakai if not exists / create or replace.

-- ── 1. Tabel perangkat ───────────────────────────────────────────────────────
create table if not exists public.perangkat_sekolah (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  npsn text not null,
  /* Yang disimpan hanya sidik SHA-256 dari token. Token aslinya dipegang
   * perangkat sekolah dan tidak pernah bisa dihitung ulang dari sini. */
  token_hash text not null unique,
  status text not null default 'MENUNGGU'
    check (status in ('MENUNGGU', 'AKTIF', 'DICABUT')),
  /* Nama mesin (komputer sekolah), hanya untuk membedakan perangkat. */
  sidik text,
  dibuat_pada timestamptz not null default now(),
  disetujui_pada timestamptz,
  dicabut_pada timestamptz,
  terakhir_lihat timestamptz
);

create index if not exists perangkat_sekolah_school_idx
  on public.perangkat_sekolah (school_id);
create index if not exists perangkat_sekolah_npsn_idx
  on public.perangkat_sekolah (npsn);
create index if not exists perangkat_sekolah_status_idx
  on public.perangkat_sekolah (status);

comment on table public.perangkat_sekolah is
  'Izin perangkat untuk menulis dataset sekolah. Status MENUNGGU = menunggu persetujuan admin kecamatan.';
comment on column public.perangkat_sekolah.token_hash is
  'SHA-256 dari token perangkat. Token asli tidak disimpan.';

-- ── 2. RLS: tidak ada kebijakan, jadi anon/authenticated tidak bisa apa pun ──
alter table public.perangkat_sekolah enable row level security;

-- ── 3. Hak akses: hanya service_role (dipakai Edge Function) ─────────────────
revoke all on table public.perangkat_sekolah from public;
revoke all on table public.perangkat_sekolah from anon;
revoke all on table public.perangkat_sekolah from authenticated;
grant select, insert, update, delete on table public.perangkat_sekolah to service_role;

-- ── 4. Rekap: inilah daftar "sekolah mana yang sudah menyala" ────────────────
-- Pemilik mengeluhkan Supabase tidak punya rekapan akun baru. View ini menutup
-- itu: satu baris per sekolah, dengan jumlah perangkat aktif dan waktu aktivasi
-- terakhir. Sekolah yang belum pernah aktivasi tetap muncul (perangkat_aktif 0),
-- jadi yang belum jalan ikut terlihat.
create or replace view public.rekap_perangkat_sekolah as
select s.npsn,
       s.nama_sekolah,
       s.kecamatan_id,
       count(p.id) filter (where p.status = 'AKTIF')   as perangkat_aktif,
       count(p.id) filter (where p.status = 'MENUNGGU') as perangkat_menunggu,
       max(p.dibuat_pada)                              as aktivasi_pertama,
       max(p.terakhir_lihat)                           as sinkron_terakhir
  from public.schools s
  left join public.perangkat_sekolah p on p.school_id = s.id
 group by s.npsn, s.nama_sekolah, s.kecamatan_id;

revoke all on table public.rekap_perangkat_sekolah from public;
revoke all on table public.rekap_perangkat_sekolah from anon;
revoke all on table public.rekap_perangkat_sekolah from authenticated;
grant select on table public.rekap_perangkat_sekolah to service_role;

-- ── 5. Beri tahu PostgREST supaya tabel baru langsung dikenali ───────────────
-- Tanpa ini REST bisa menjawab PGRST205 ("Could not find the table ... in the
-- schema cache") sampai cache-nya kedaluwarsa sendiri. Edge Function membaca
-- lewat /rest/v1, jadi ini wajib.
notify pgrst, 'reload schema';

-- ── 6. PEMERIKSAAN SETELAH DIJALANKAN (jalankan terpisah, hanya membaca) ─────
-- select count(*) as total_sekolah,
--        count(*) filter (where perangkat_aktif > 0) as sudah_aktivasi
--   from public.rekap_perangkat_sekolah;
--
-- select npsn, nama_sekolah, status, dibuat_pada, sidik
--   from public.perangkat_sekolah
--  order by dibuat_pada desc
--  limit 20;

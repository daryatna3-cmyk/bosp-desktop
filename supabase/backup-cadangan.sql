-- ============================================================================
-- CADANGAN MANUAL SUPABASE (paket FREE) — BOSP PDF Mapper
-- Dibuat: 2026-09-17
--
-- UNTUK APA BERKAS INI
--   Paket Free tidak punya cadangan otomatis. Berkas ini cara mencadangkan
--   sendiri: akun + peran + kuota + data yang sudah disinkronkan.
--
-- ⚠️ DUA HAL YANG HARUS KAU TAHU DULU
--   1. Cara TERBAIK mencadangkan paket Free BUKAN kueri ini, melainkan pg_dump:
--          node scripts/backup-restore.js backup
--      pg_dump BOLEH dipakai di paket Free — yang tidak ada di Free hanya
--      cadangan OTOMATIS, bukan kemampuan mencadangkan. Syaratnya cuma
--      DATABASE_URL diisi di .env. Kueri di berkas ini dipakai kalau kau
--      tidak punya kata sandi basis data dan hanya bisa membuka SQL Editor.
--   2. Hasil cadangan memuat kolom `users.password_hash` (sidik sandi).
--      Simpan berkasnya di tempat aman, jangan dikirim lewat obrolan.
--
-- CARA PAKAI: Supabase Dashboard → SQL Editor → tempel satu bagian → Run.
-- ============================================================================


-- ============================================================================
-- BAGIAN 1 — PERIKSA DULU: berapa baris yang akan dicadangkan
-- Hanya membaca. Jalankan ini paling awal.
-- Ukuran terukur 2026-09-15: seluruh isi ≈ 20,5 MB (satu kecamatan, 34 sekolah).
-- ============================================================================
select 'kabupaten'             as tabel, count(*) as baris from public.kabupaten
union all select 'kecamatan',            count(*) from public.kecamatan
union all select 'schools',              count(*) from public.schools
union all select 'users',                count(*) from public.users
union all select 'bosp_periods',         count(*) from public.bosp_periods
union all select 'admin_period_settings',count(*) from public.admin_period_settings
union all select 'transaction_datasets', count(*) from public.transaction_datasets
union all select 'arkas_datasets',       count(*) from public.arkas_datasets
union all select 'bku',                  count(*) from public.bku
union all select 'bhp',                  count(*) from public.bhp
union all select 'audit_log',            count(*) from public.audit_log
union all select 'email_reset_requests', count(*) from public.email_reset_requests
order by tabel;


-- ============================================================================
-- BAGIAN 2 — AKUN + PERAN + KUOTA  (permintaan langsung pemilik)
-- Ini yang paling penting: kalau tabel users hilang, SEMUA akun, peran,
-- paket, dan penghitung kuota hilang bersama.
--   peran  -> kolom `role`
--   kuota  -> `subscription_plan`, `pro_until`,
--             `free_upload_used`, `free_download_used`, `free_excel_download_used`
-- ============================================================================
select
  u.username,
  u.role,
  u.active,
  u.subscription_plan,
  u.pro_until,
  u.free_upload_used,
  u.free_download_used,
  u.free_excel_download_used,
  s.npsn            as npsn_sekolah,
  s.nama_sekolah,
  kc.nama           as kecamatan,
  u.last_login_at,
  u.created_at
from public.users u
left join public.schools   s  on s.id  = u.school_id
left join public.kecamatan kc on kc.id = u.kecamatan_id
order by u.role, u.username;


-- ============================================================================
-- BAGIAN 3 — CADANGAN PENUH sebagai JSON (satu hasil, satu kolom)
-- Hasilnya besar (≈ 20 MB dalam bentuk JSON). Kalau SQL Editor kehabisan
-- waktu atau hasilnya terpotong, pakai BAGIAN 4 — per tabel.
-- ============================================================================
select jsonb_build_object(
  'dibuat_pada', now(),
  'versi', 1,
  'tabel', jsonb_build_object(
    'kabupaten',             (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.kabupaten t),
    'kecamatan',             (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.kecamatan t),
    'schools',               (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.schools t),
    'users',                 (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.users t),
    'bosp_periods',          (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.bosp_periods t),
    'admin_period_settings', (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.admin_period_settings t),
    'transaction_datasets',  (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.transaction_datasets t),
    'arkas_datasets',        (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.arkas_datasets t),
    'bku',                   (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.bku t),
    'bhp',                   (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.bhp t),
    'audit_log',             (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.audit_log t),
    'email_reset_requests',  (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.email_reset_requests t)
  )
) as cadangan;


-- ============================================================================
-- BAGIAN 4 — CADANGAN PER TABEL
-- Jalankan satu per satu, ubah nama tabelnya. Ini yang paling aman di paket
-- Free karena tiap hasilnya kecil dan tidak kehabisan waktu.
-- Urutannya mengikuti kunci penghubung: induk dulu, anak kemudian —
-- supaya hasilnya bisa dipulihkan tanpa melanggar relasi.
--
--   1. public.kabupaten              8. public.arkas_datasets
--   2. public.kecamatan              9. public.bku
--   3. public.schools               10. public.bhp
--   4. public.users                11. public.audit_log
--   5. public.bosp_periods         12. public.email_reset_requests
--   6. public.admin_period_settings
--   7. public.transaction_datasets
-- ============================================================================

-- Contoh untuk tabel `users` — ganti 'users' dan public.users sesuai daftar di atas.
select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) as cadangan_users
from public.users t;

-- Contoh untuk data yang sudah disinkronkan (`bku`).
select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) as cadangan_bku
from public.bku t;

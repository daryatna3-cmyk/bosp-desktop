-- ============================================================================
-- HITUNG JUMLAH BARIS PER TABEL — hanya membaca, tidak mengubah apa pun.
-- Aman dijalankan berulang.
--
-- Cara pakai (dari folder proyek D:\tes):
--   psql --dbname "<DATABASE_URL>" --file supabase/verify-row-counts.sql
-- atau tempel isinya ke Supabase SQL Editor.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- BAGIAN A — tabel mana saja yang BENAR-BENAR ada di basis data ini.
-- Bagian ini selalu berhasil, jadi bisa dipakai untuk memastikan migration
-- fase mana yang sudah dijalankan.
-- ---------------------------------------------------------------------------
select c.relname as tabel_yang_ada
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'kabupaten', 'kecamatan', 'schools', 'users',
    'bosp_periods', 'admin_period_settings', 'transaction_datasets', 'arkas_datasets',
    'bku', 'bhp', 'audit_log', 'email_reset_requests'
  )
order by c.relname;

-- ---------------------------------------------------------------------------
-- BAGIAN B — jumlah baris per tabel.
-- ---------------------------------------------------------------------------
select 'kabupaten'              as tabel, count(*) as baris from public.kabupaten
union all select 'kecamatan',               count(*) from public.kecamatan
union all select 'schools',                 count(*) from public.schools
union all select 'users',                   count(*) from public.users
union all select 'bosp_periods',            count(*) from public.bosp_periods
union all select 'admin_period_settings',   count(*) from public.admin_period_settings
union all select 'transaction_datasets',    count(*) from public.transaction_datasets
union all select 'arkas_datasets',          count(*) from public.arkas_datasets
union all select 'bku',                     count(*) from public.bku
union all select 'bhp',                     count(*) from public.bhp
union all select 'audit_log',               count(*) from public.audit_log
union all select 'email_reset_requests',    count(*) from public.email_reset_requests
order by tabel;

-- ---------------------------------------------------------------------------
-- BAGIAN C — rincian akun: peran + paket + kuota terpakai.
-- Ini isi yang paling penting untuk dicadangkan (keputusan 98).
-- ---------------------------------------------------------------------------
select role, subscription_plan, count(*) as jumlah_akun
from public.users
group by role, subscription_plan
order by role, subscription_plan;

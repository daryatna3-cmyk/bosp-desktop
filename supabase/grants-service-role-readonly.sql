-- BOSP PDF Mapper — grant read-only untuk validator/server tahap awal
-- Jalankan di Supabase SQL Editor.
-- service_role hanya dipakai backend; jangan pernah dikirim ke frontend.

grant usage on schema public to service_role;

grant select on table
  public.kabupaten,
  public.kecamatan,
  public.schools,
  public.users,
  public.bku,
  public.bhp,
  public.audit_log
 to service_role;

-- Validasi hak akses setelah grant:
select has_table_privilege('service_role', 'public.schools', 'select') as service_role_can_read_schools;

-- BOSP PDF Mapper — Fase 3B deployment grants
-- Jalankan di Supabase SQL Editor sebelum memakai upload multi-file/persistence.
-- Tidak menghapus, mereset, atau mengubah isi data.

begin;

grant select, insert, update, delete on table public.bosp_periods to service_role;
grant select, insert, update, delete on table public.transaction_datasets to service_role;
grant select, insert, update, delete on table public.bku to service_role;
grant select, insert, update, delete on table public.bhp to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.replace_transaction_dataset(uuid, uuid, text, jsonb, text, text, text, uuid, jsonb) to service_role;

commit;

-- Verifikasi read-only:
-- select table_name, privilege_type
-- from information_schema.role_table_grants
-- where grantee = 'service_role'
--   and table_schema = 'public'
--   and table_name in ('bosp_periods', 'transaction_datasets', 'bku', 'bhp')
-- order by table_name, privilege_type;

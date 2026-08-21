-- BOSP PDF Mapper — izin akun sekolah otomatis
-- Jalankan setelah grants-service-role-readonly.sql.
-- Hanya backend service_role yang boleh menjalankan insert ke users.
-- Jangan expose service_role key ke browser/frontend.

grant insert on table public.users to service_role;

grant usage, select on all sequences in schema public to service_role;

select has_table_privilege('service_role', 'public.users', 'insert') as service_role_can_create_school_users;

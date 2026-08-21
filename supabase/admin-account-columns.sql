-- BOSP PDF Mapper — kolom akun admin dan linking Google
-- Aman dijalankan ulang; tidak menghapus data.

alter table public.users
  add column if not exists must_change_password boolean not null default false;

alter table public.users
  add column if not exists google_email text;

create unique index if not exists users_google_email_unique
  on public.users(lower(google_email))
  where google_email is not null;

grant select, insert, update on table public.users to service_role;
grant usage, select on all sequences in schema public to service_role;

select column_name
from information_schema.columns
where table_schema = 'public'
  and table_name = 'users'
  and column_name in ('must_change_password', 'google_email')
order by column_name;

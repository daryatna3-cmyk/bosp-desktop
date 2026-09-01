-- BOSP PDF Mapper — Fase 4: periode aktif scope admin
-- Jalankan setelah phase3a-period-dataset.sql.
-- Migration idempotent: tidak menghapus atau mengubah data transaksi lama.

begin;

create table if not exists public.admin_period_settings (
  scope_type text not null check (scope_type in ('KABUPATEN', 'KECAMATAN')),
  scope_id uuid not null,
  periode_id uuid not null references public.bosp_periods(id) on update cascade on delete restrict,
  tanggal_mulai date,
  tanggal_akhir date,
  set_by uuid references public.users(id) on update cascade on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (scope_type, scope_id)
);

alter table public.admin_period_settings add column if not exists tanggal_mulai date;
alter table public.admin_period_settings add column if not exists tanggal_akhir date;

create index if not exists idx_admin_period_settings_period
  on public.admin_period_settings(periode_id);

drop trigger if exists admin_period_settings_set_updated_at on public.admin_period_settings;
create trigger admin_period_settings_set_updated_at
  before update on public.admin_period_settings
  for each row execute function public.set_updated_at();

grant select, insert, update, delete
  on table public.admin_period_settings to service_role;

grant usage, select on all sequences in schema public to service_role;

commit;

-- Verifikasi read-only setelah menjalankan migration:
-- select scope_type, scope_id, periode_id, updated_at
-- from public.admin_period_settings;

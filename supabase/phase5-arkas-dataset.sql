-- Fase 5: persistence ARKAS per sekolah + periode.
-- Jalankan setelah phase3a-period-dataset.sql pada environment staging/live.

create table if not exists public.arkas_datasets (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on update cascade on delete restrict,
  periode_id uuid not null references public.bosp_periods(id) on update cascade on delete restrict,
  status text not null default 'SYNCED' check (status in ('DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED')),
  rows jsonb not null default '[]'::jsonb check (jsonb_typeof(rows) = 'array'),
  source_filename text,
  source_hash text,
  parser_version text,
  uploaded_by uuid references public.users(id) on update cascade on delete set null,
  uploaded_at timestamptz,
  forwarded_by uuid references public.users(id) on update cascade on delete set null,
  forwarded_at timestamptz,
  verified_by uuid references public.users(id) on update cascade on delete set null,
  verified_at timestamptz,
  locked_by uuid references public.users(id) on update cascade on delete set null,
  locked_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, periode_id)
);

alter table public.arkas_datasets
  add column if not exists forwarded_by uuid references public.users(id) on update cascade on delete set null;
alter table public.arkas_datasets
  add column if not exists forwarded_at timestamptz;
alter table public.arkas_datasets
  add column if not exists verified_by uuid references public.users(id) on update cascade on delete set null;
alter table public.arkas_datasets
  add column if not exists verified_at timestamptz;
alter table public.arkas_datasets
  add column if not exists locked_by uuid references public.users(id) on update cascade on delete set null;
alter table public.arkas_datasets
  add column if not exists locked_at timestamptz;

alter table public.arkas_datasets
  drop constraint if exists arkas_datasets_status_check;
alter table public.arkas_datasets
  add constraint arkas_datasets_status_check
  check (status in ('DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'));

create index if not exists idx_arkas_dataset_scope on public.arkas_datasets(school_id, periode_id);
create index if not exists idx_arkas_dataset_status on public.arkas_datasets(status);
drop trigger if exists arkas_datasets_set_updated_at on public.arkas_datasets;
create trigger arkas_datasets_set_updated_at before update on public.arkas_datasets
  for each row execute function public.set_updated_at();
grant select, insert, update, delete on table public.arkas_datasets to service_role;

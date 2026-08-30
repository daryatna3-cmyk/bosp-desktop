-- BOSP PDF Mapper — Fase 4: workflow Kecamatan → Kabupaten
-- Jalankan setelah phase3a-period-dataset.sql dan phase4-admin-active-period.sql.
-- Tidak menghapus data transaksi.

begin;

alter table public.transaction_datasets
  drop constraint if exists transaction_datasets_status_check;

alter table public.transaction_datasets
  add constraint transaction_datasets_status_check
  check (status in ('DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'));

alter table public.transaction_datasets
  drop constraint if exists transaction_datasets_status_check;

alter table public.transaction_datasets
  add constraint transaction_datasets_status_check
  check (status in ('DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'));

alter table public.transaction_datasets
  add column if not exists forwarded_by uuid references public.users(id) on update cascade on delete set null;
alter table public.transaction_datasets
  add column if not exists forwarded_at timestamptz;

create index if not exists idx_dataset_forwarded_period
  on public.transaction_datasets(status, periode_id, school_id);

grant select, insert, update, delete
  on table public.transaction_datasets to service_role;

commit;

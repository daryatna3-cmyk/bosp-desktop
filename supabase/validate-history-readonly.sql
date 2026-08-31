-- Validasi read-only folder riwayat Supabase.
-- Tidak INSERT/UPDATE/DELETE; aman dijalankan berulang kali.

select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in ('bosp_periods', 'transaction_datasets', 'arkas_datasets')
order by table_name, ordinal_position;

select tablename as table_name, indexname
from pg_indexes
where schemaname = 'public'
  and tablename in ('transaction_datasets', 'arkas_datasets')
order by tablename, indexname;

select status, count(*) as jumlah
from public.transaction_datasets
group by status
order by status;

select status, count(*) as jumlah
from public.arkas_datasets
group by status
order by status;

select dataset_type, status, count(*) as jumlah
from public.transaction_datasets
group by dataset_type, status
order by dataset_type, status;

select count(*) as locked_dataset
from public.transaction_datasets
where status = 'LOCKED';

select count(*) as locked_arkas
from public.arkas_datasets
where status = 'LOCKED';

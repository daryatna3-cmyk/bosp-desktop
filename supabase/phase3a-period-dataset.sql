-- BOSP PDF Mapper — Fase 3A: periode dan dataset transaksi
-- READ/DEPLOY NOTE: migration ini backward-aware. Jalankan hanya setelah review.
-- Tidak menghapus/menimpa baris bku/bhp lama; kolom legacy `periode` dipertahankan.

create table if not exists bosp_periods (
  id uuid primary key default gen_random_uuid(),
  tahun_anggaran integer not null check (tahun_anggaran between 2000 and 2100),
  semester smallint not null check (semester in (1, 2)),
  nama_periode text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'CLOSED', 'LOCKED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tahun_anggaran, semester)
);

create table if not exists admin_period_settings (
  scope_type text not null check (scope_type in ('KABUPATEN', 'KECAMATAN')),
  scope_id uuid not null,
  periode_id uuid not null references bosp_periods(id) on update cascade on delete restrict,
  set_by uuid references users(id) on update cascade on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (scope_type, scope_id)
);

create index if not exists idx_admin_period_settings_period on admin_period_settings(periode_id);

create table if not exists transaction_datasets (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on update cascade on delete restrict,
  periode_id uuid not null references bosp_periods(id) on update cascade on delete restrict,
  dataset_type text not null check (dataset_type in ('BKU', 'BHP')),
  status text not null default 'DRAFT' check (status in ('DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED')),
  source_filename text,
  source_hash text,
  parser_version text,
  uploaded_by uuid references users(id) on update cascade on delete set null,
  uploaded_at timestamptz,
  forwarded_by uuid references users(id) on update cascade on delete set null,
  forwarded_at timestamptz,
  verified_by uuid references users(id) on update cascade on delete set null,
  verified_at timestamptz,
  locked_by uuid references users(id) on update cascade on delete set null,
  locked_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, periode_id, dataset_type)
);

alter table bku add column if not exists periode_id uuid;
alter table bku add column if not exists dataset_id uuid;
alter table bhp add column if not exists periode_id uuid;
alter table bhp add column if not exists dataset_id uuid;

-- Foreign key dibuat hanya setelah kolom tersedia. Data legacy tetap valid karena kolom baru nullable.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'bku_periode_id_fkey') then
    alter table bku add constraint bku_periode_id_fkey
      foreign key (periode_id) references bosp_periods(id) on update cascade on delete restrict;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bhp_periode_id_fkey') then
    alter table bhp add constraint bhp_periode_id_fkey
      foreign key (periode_id) references bosp_periods(id) on update cascade on delete restrict;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bku_dataset_id_fkey') then
    alter table bku add constraint bku_dataset_id_fkey
      foreign key (dataset_id) references transaction_datasets(id) on update cascade on delete restrict;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bhp_dataset_id_fkey') then
    alter table bhp add constraint bhp_dataset_id_fkey
      foreign key (dataset_id) references transaction_datasets(id) on update cascade on delete restrict;
  end if;
end $$;

create index if not exists idx_periods_year_semester on bosp_periods(tahun_anggaran, semester);
create index if not exists idx_dataset_school_period on transaction_datasets(school_id, periode_id);
create index if not exists idx_dataset_status on transaction_datasets(status);
create index if not exists idx_bku_dataset on bku(dataset_id);
create index if not exists idx_bhp_dataset on bhp(dataset_id);
create index if not exists idx_bku_school_period_v2 on bku(school_id, periode_id);
create index if not exists idx_bhp_school_period_v2 on bhp(school_id, periode_id);

-- Timestamp trigger dipasang ulang secara aman jika fungsi fase 1 sudah tersedia.
drop trigger if exists bosp_periods_set_updated_at on bosp_periods;
create trigger bosp_periods_set_updated_at before update on bosp_periods
  for each row execute function set_updated_at();
drop trigger if exists transaction_datasets_set_updated_at on transaction_datasets;
create trigger transaction_datasets_set_updated_at before update on transaction_datasets
  for each row execute function set_updated_at();

-- RPC atomik untuk replace dataset. Adapter backend memanggil fungsi ini; frontend tidak.
create or replace function replace_transaction_dataset(
  p_school_id uuid,
  p_periode_id uuid,
  p_dataset_type text,
  p_rows jsonb,
  p_source_filename text default null,
  p_source_hash text default null,
  p_parser_version text default null,
  p_uploaded_by uuid default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dataset_id uuid;
  v_existing_status text;
  v_legacy_period text;
begin
  if p_dataset_type not in ('BKU', 'BHP') then
    raise exception 'DATASET_TYPE_INVALID';
  end if;
  if jsonb_typeof(coalesce(p_rows, '[]'::jsonb)) <> 'array' then
    raise exception 'ROWS_MUST_BE_ARRAY';
  end if;

  select status into v_existing_status
  from transaction_datasets
  where school_id = p_school_id and periode_id = p_periode_id and dataset_type = p_dataset_type
  for update;
  -- Hanya LOCKED yang menutup jalur unggah ulang (keputusan pemilik 2026-09-15).
  -- VERIFIED tetap boleh diperbaiki sekolah; yang terkunci hanya LOCKED, dan
  -- hanya Super Admin yang boleh menghapusnya.
  if v_existing_status = 'LOCKED' then
    raise exception 'DATASET_IMMUTABLE';
  end if;

  select nama_periode into v_legacy_period from public.bosp_periods where id = p_periode_id;
  if coalesce(trim(v_legacy_period), '') = '' then raise exception 'PERIODE_NOT_FOUND'; end if;

  insert into transaction_datasets (
    school_id, periode_id, dataset_type, status, source_filename,
    source_hash, parser_version, uploaded_by, uploaded_at, metadata
  ) values (
    p_school_id, p_periode_id, p_dataset_type, 'SYNCED', p_source_filename,
    p_source_hash, p_parser_version, p_uploaded_by, now(), coalesce(p_metadata, '{}'::jsonb)
  )
  on conflict (school_id, periode_id, dataset_type) do update set
    -- Status TIDAK diturunkan saat sekolah memperbaiki data (keputusan K.3,
    -- 2026-09-12: status tetap di tingkat tertinggi). Kalau diturunkan ke
    -- SYNCED, kabupaten kehilangan akses sampai kecamatan meneruskan lagi.
    status = case when transaction_datasets.status in ('FORWARDED', 'VERIFIED')
                  then transaction_datasets.status else 'SYNCED' end,
    source_filename = excluded.source_filename,
    source_hash = excluded.source_hash, parser_version = excluded.parser_version,
    uploaded_by = excluded.uploaded_by, uploaded_at = excluded.uploaded_at,
    metadata = excluded.metadata || jsonb_build_object('repair', true, 'repair_at', now()),
    updated_at = now()
  returning id into v_dataset_id;

  if p_dataset_type = 'BKU' then
    delete from bku where dataset_id = v_dataset_id;
    insert into bku (
      school_id, periode, periode_id, dataset_id, tanggal, kode_kegiatan, kode_rekening, nomor_bukti, uraian,
      penerimaan, pengeluaran, saldo, source_filename, source_row, created_by, updated_by
    )
    select p_school_id, v_legacy_period, p_periode_id, v_dataset_id,
      nullif(x.tanggal, '')::date, x.kode_kegiatan, x.kode_rekening, x.nomor_bukti, coalesce(x.uraian, ''),
      coalesce(x.penerimaan, 0), coalesce(x.pengeluaran, 0), x.saldo,
      p_source_filename, x.source_row, p_uploaded_by, p_uploaded_by
    from jsonb_to_recordset(coalesce(p_rows, '[]'::jsonb)) as x(
      tanggal text, kode_kegiatan text, kode_rekening text, nomor_bukti text, uraian text,
      penerimaan numeric, pengeluaran numeric, saldo numeric, source_row integer
    );
  else
    delete from bhp where dataset_id = v_dataset_id;
    insert into bhp (
      school_id, periode, periode_id, dataset_id, tanggal, kode_kegiatan, kode_rekening,
      nomor_bukti, id_barang, uraian, jumlah, harga_satuan, realisasi,
      source_filename, source_row, created_by, updated_by
    )
    select p_school_id, v_legacy_period, p_periode_id, v_dataset_id,
      nullif(x.tanggal, '')::date, x.kode_kegiatan, x.kode_rekening,
      x.nomor_bukti, x.id_barang, coalesce(x.uraian, ''), coalesce(x.jumlah, 0),
      coalesce(x.harga_satuan, 0), coalesce(x.realisasi, 0),
      p_source_filename, x.source_row, p_uploaded_by, p_uploaded_by
    from jsonb_to_recordset(coalesce(p_rows, '[]'::jsonb)) as x(
      tanggal text, kode_kegiatan text, kode_rekening text, nomor_bukti text,
      id_barang text, uraian text, jumlah numeric, harga_satuan numeric,
      realisasi numeric, source_row integer
    );
  end if;

  return v_dataset_id;
end;
$$;

-- Backend memakai service_role melalui REST PostgREST. Hak tabel perlu eksplisit
-- bila project Supabase pernah mencabut default grants.
grant select, insert, update on table public.bosp_periods to service_role;
grant select, insert, update, delete on table public.admin_period_settings to service_role;
grant select, insert, update, delete on table public.transaction_datasets to service_role;
grant select, insert, update, delete on table public.bku to service_role;
grant select, insert, update, delete on table public.bhp to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Keamanan: hanya backend service_role yang boleh menjalankan replace atomik.
revoke all on function replace_transaction_dataset(uuid, uuid, text, jsonb, text, text, text, uuid, jsonb) from public;
grant execute on function replace_transaction_dataset(uuid, uuid, text, jsonb, text, text, text, uuid, jsonb) to service_role;

-- Review manual sebelum deployment:
-- 1. Backfill periode_id/dataset_id dari kolom legacy `periode`.
-- 2. Aktifkan RLS/policy sesuai scope setelah route backend siap.
-- 3. Jangan menghapus kolom legacy sebelum seluruh data lama diverifikasi.

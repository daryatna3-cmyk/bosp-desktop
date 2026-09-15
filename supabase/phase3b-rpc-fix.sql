-- BOSP PDF Mapper — Fase 3B RPC fix
-- Jalankan setelah phase3b-deploy-grants.sql.
-- Memperbaiki replace RPC agar setiap row BKU/BHP menerima dataset_id.
-- Tidak menghapus data di luar dataset yang sedang di-replace.

begin;

create or replace function public.replace_transaction_dataset(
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
  if p_dataset_type not in ('BKU', 'BHP') then raise exception 'DATASET_TYPE_INVALID'; end if;
  if jsonb_typeof(coalesce(p_rows, '[]'::jsonb)) <> 'array' then raise exception 'ROWS_MUST_BE_ARRAY'; end if;

  select status into v_existing_status
  from public.transaction_datasets
  where school_id = p_school_id and periode_id = p_periode_id and dataset_type = p_dataset_type
  for update;
  -- Hanya LOCKED yang menutup jalur unggah ulang (keputusan pemilik 2026-09-15).
  -- VERIFIED tetap boleh diperbaiki sekolah; hanya Super Admin yang boleh
  -- menghapus dataset LOCKED supaya bisa diunggah ulang.
  if v_existing_status = 'LOCKED' then raise exception 'DATASET_IMMUTABLE'; end if;

  select nama_periode into v_legacy_period from public.bosp_periods where id = p_periode_id;
  if coalesce(trim(v_legacy_period), '') = '' then raise exception 'PERIODE_NOT_FOUND'; end if;

  insert into public.transaction_datasets (
    school_id, periode_id, dataset_type, status, source_filename,
    source_hash, parser_version, uploaded_by, uploaded_at, metadata
  ) values (
    p_school_id, p_periode_id, p_dataset_type, 'SYNCED', p_source_filename,
    p_source_hash, p_parser_version, p_uploaded_by, now(), coalesce(p_metadata, '{}'::jsonb)
  )
  on conflict (school_id, periode_id, dataset_type) do update set
    -- Status TIDAK diturunkan saat sekolah memperbaiki data (keputusan K.3,
    -- 2026-09-12). Penanda perbaikan ditulis ke metadata.
    status = case when transaction_datasets.status in ('FORWARDED', 'VERIFIED')
                  then transaction_datasets.status else 'SYNCED' end,
    source_filename = excluded.source_filename,
    source_hash = excluded.source_hash, parser_version = excluded.parser_version,
    uploaded_by = excluded.uploaded_by, uploaded_at = excluded.uploaded_at,
    metadata = excluded.metadata || jsonb_build_object('repair', true, 'repair_at', now()),
    updated_at = now()
  returning id into v_dataset_id;

  if p_dataset_type = 'BKU' then
    delete from public.bku where dataset_id = v_dataset_id;
    insert into public.bku (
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
    delete from public.bhp where dataset_id = v_dataset_id;
    insert into public.bhp (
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

revoke all on function public.replace_transaction_dataset(uuid, uuid, text, jsonb, text, text, text, uuid, jsonb) from public;
grant execute on function public.replace_transaction_dataset(uuid, uuid, text, jsonb, text, text, text, uuid, jsonb) to service_role;

commit;

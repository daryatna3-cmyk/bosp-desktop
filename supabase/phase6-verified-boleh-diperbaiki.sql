-- BOSP PDF Mapper — Fase 6: VERIFIED boleh diperbaiki sekolah, hanya LOCKED yang terkunci
--
-- Keputusan pemilik 2026-09-15:
--   * Status VERIFIED -> sekolah MASIH BOLEH memulihkan / mengunggah ulang datanya.
--   * Status LOCKED   -> terkunci. Hanya Super Admin yang boleh MENGHAPUS datasetnya,
--                        dan setelah terhapus sekolah bisa mengunggah ulang.
--
-- Bentuk penanda perbaikan mengikuti keputusan H.3 / K.3 (2026-09-12) pilihan (b):
--   status TETAP pada tingkat tertinggi yang sudah dicapai + penanda perbaikan di
--   KOLOM TERPISAH. Di H.3 nama kolomnya disebut sebagai contoh:
--     "mis. correction_state, corrected_at, corrected_by"
--   Ketiga nama itu yang dipakai di berkas ini.
--
-- Isi berkas ini:
--   1. menambah tiga kolom penanda perbaikan pada public.transaction_datasets
--   2. mengganti fungsi public.replace_transaction_dataset
--        - gerbang   : in ('VERIFIED','LOCKED')  ->  = 'LOCKED'
--        - on conflict: status tidak lagi dipaksa 'SYNCED' bila sudah pernah naik
--                       ke FORWARDED/VERIFIED, dan kolom penanda perbaikan diisi
--
-- Menggantikan penegakan aturan di phase3b-rpc-fix.sql. Aman dijalankan berulang kali
-- (add column if not exists + create or replace). Tidak menghapus data, dan tidak
-- menyentuh baris di luar dataset yang sedang diganti.

begin;

alter table public.transaction_datasets
  add column if not exists correction_state text not null default 'NONE',
  add column if not exists corrected_at timestamptz,
  add column if not exists corrected_by uuid;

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
  if v_existing_status = 'LOCKED' then raise exception 'DATASET_IMMUTABLE'; end if;

  select nama_periode into v_legacy_period from public.bosp_periods where id = p_periode_id;
  if coalesce(trim(v_legacy_period), '') = '' then raise exception 'PERIODE_NOT_FOUND'; end if;

  insert into public.transaction_datasets (
    school_id, periode_id, dataset_type, status, source_filename,
    source_hash, parser_version, uploaded_by, uploaded_at, metadata,
    correction_state, corrected_at, corrected_by
  ) values (
    p_school_id, p_periode_id, p_dataset_type, 'SYNCED', p_source_filename,
    p_source_hash, p_parser_version, p_uploaded_by, now(), coalesce(p_metadata, '{}'::jsonb),
    'NONE', null, null
  )
  on conflict (school_id, periode_id, dataset_type) do update set
    -- Status TIDAK diturunkan ke SYNCED bila sudah pernah naik (keputusan H.3/K.3).
    -- Kalau diturunkan, kabupaten kehilangan akses sampai kecamatan meneruskan lagi.
    status = case when transaction_datasets.status in ('FORWARDED', 'VERIFIED')
                  then transaction_datasets.status else 'SYNCED' end,
    correction_state = 'CORRECTED',
    corrected_at = now(),
    corrected_by = p_uploaded_by,
    source_filename = excluded.source_filename,
    source_hash = excluded.source_hash, parser_version = excluded.parser_version,
    uploaded_by = excluded.uploaded_by, uploaded_at = excluded.uploaded_at,
    metadata = excluded.metadata, updated_at = now()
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

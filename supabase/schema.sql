-- BOSP PDF Mapper — Fase 1 Supabase schema
-- Pilot awal: satu kecamatan. Jalankan di Supabase SQL Editor.
-- Tidak berisi data sekolah/password; master dimasukkan pada tahap berikutnya.

create extension if not exists pgcrypto;

create table if not exists kabupaten (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists kecamatan (
  id uuid primary key default gen_random_uuid(),
  kabupaten_id uuid not null references kabupaten(id) on update cascade on delete restrict,
  nama text not null,
  nama_normalized text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kabupaten_id, nama_normalized)
);

create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  npsn text not null unique,
  nama_sekolah text not null,
  nama_normalized text not null,
  status text,
  alamat text,
  kecamatan_id uuid not null references kecamatan(id) on update cascade on delete restrict,
  pagu numeric(18,2),
  salur_tahap_1 numeric(18,2),
  nomor_rekening text,
  nama_rekening text,
  nama_kepala text,
  nip_kepala text,
  nama_bendahara text,
  nip_bendahara text,
  active boolean not null default true,
  source_row integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text,
  role text not null check (role in ('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN', 'SEKOLAH')),
  school_id uuid references schools(id) on update cascade on delete restrict,
  kecamatan_id uuid references kecamatan(id) on update cascade on delete restrict,
  kabupaten_id uuid references kabupaten(id) on update cascade on delete restrict,
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_scope_check check (
    (role = 'SUPER_ADMIN' and school_id is null and kecamatan_id is null and kabupaten_id is null)
    or (role = 'ADMIN_KABUPATEN' and school_id is null and kecamatan_id is null and kabupaten_id is not null)
    or (role = 'ADMIN_KECAMATAN' and school_id is null and kecamatan_id is not null and kabupaten_id is not null)
    or (role = 'SEKOLAH' and school_id is not null and kecamatan_id is null and kabupaten_id is null)
  )
);

create table if not exists bku (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on update cascade on delete restrict,
  periode text not null,
  tanggal date,
  kode_rekening text,
  uraian text not null default '',
  penerimaan numeric(18,2) not null default 0,
  pengeluaran numeric(18,2) not null default 0,
  saldo numeric(18,2),
  source_filename text,
  source_row integer,
  created_by uuid references users(id) on update cascade on delete set null,
  updated_by uuid references users(id) on update cascade on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists bhp (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on update cascade on delete restrict,
  periode text not null,
  tanggal date,
  kode_kegiatan text,
  kode_rekening text,
  nomor_bukti text,
  id_barang text,
  uraian text not null default '',
  jumlah numeric(18,2) not null default 0,
  harga_satuan numeric(18,2) not null default 0,
  realisasi numeric(18,2) not null default 0,
  source_filename text,
  source_row integer,
  created_by uuid references users(id) on update cascade on delete set null,
  updated_by uuid references users(id) on update cascade on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references users(id) on update cascade on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  school_id uuid references schools(id) on update cascade on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_kecamatan_kabupaten on kecamatan(kabupaten_id);
create index if not exists idx_schools_kecamatan on schools(kecamatan_id);
create index if not exists idx_bku_school_period on bku(school_id, periode);
create index if not exists idx_bhp_school_period on bhp(school_id, periode);
create index if not exists idx_audit_actor_created on audit_log(actor_user_id, created_at desc);
create index if not exists idx_audit_school_created on audit_log(school_id, created_at desc);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists kabupaten_set_updated_at on kabupaten;
create trigger kabupaten_set_updated_at before update on kabupaten for each row execute function set_updated_at();
drop trigger if exists kecamatan_set_updated_at on kecamatan;
create trigger kecamatan_set_updated_at before update on kecamatan for each row execute function set_updated_at();
drop trigger if exists schools_set_updated_at on schools;
create trigger schools_set_updated_at before update on schools for each row execute function set_updated_at();
drop trigger if exists users_set_updated_at on users;
create trigger users_set_updated_at before update on users for each row execute function set_updated_at();
drop trigger if exists bku_set_updated_at on bku;
create trigger bku_set_updated_at before update on bku for each row execute function set_updated_at();
drop trigger if exists bhp_set_updated_at on bhp;
create trigger bhp_set_updated_at before update on bhp for each row execute function set_updated_at();

-- Fase 1 sengaja belum mengaktifkan RLS karena akses data masih lewat server API.
-- RLS akan dilock setelah middleware scope role di Fase 2 selesai.

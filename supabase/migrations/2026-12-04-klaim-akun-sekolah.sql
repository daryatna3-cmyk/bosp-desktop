-- 2026-12-04 — Satu sekolah satu akun, lintas perangkat.
--
-- Masalah: akun sekolah dibuat di basis data LOKAL tiap perangkat (lib/db-local.js),
-- jadi dua laptop bisa mendaftarkan NPSN yang sama. Tabel `users` di Supabase tidak
-- punya batasan apa pun pada school_id (hanya username yang unik), dan akun desktop
-- memang tidak pernah dikirim ke sini — jadi cloud tidak pernah bisa jadi wasit.
--
-- Jalan keluar: tabel KLAIM. Satu baris per sekolah, primary key school_id, jadi
-- pendaftaran kedua untuk sekolah yang sama ditolak oleh basis data, bukan oleh
-- pemeriksaan di klien yang bisa dilewati. Perangkat hanya boleh menyentuh tabel ini
-- lewat tiga fungsi security definer di bawah (tabelnya RLS tanpa policy).

create table if not exists klaim_akun_sekolah (
  school_id uuid primary key references schools(id) on update cascade on delete cascade,
  npsn text not null,
  username text,
  sumber text not null default 'desktop',
  created_at timestamptz not null default now()
);

alter table klaim_akun_sekolah enable row level security;
-- Sengaja TIDAK ada policy: hanya fungsi security definer yang bisa membaca/menulis.

-- Akun yang sudah ada di cloud (35 akun dari versi web) ikut dicatat sebagai klaim,
-- supaya desktop langsung tahu sekolah itu sudah terpakai.
insert into klaim_akun_sekolah (school_id, npsn, username, sumber, created_at)
select u.school_id, s.npsn, u.username, 'web', coalesce(u.created_at, now())
from users u
join schools s on s.id = u.school_id
where u.role = 'SEKOLAH' and u.school_id is not null
on conflict (school_id) do nothing;

-- ---------------------------------------------------------------- cek (baca saja)
create or replace function cek_akun_sekolah(p_npsn text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid;
  v_klaim klaim_akun_sekolah%rowtype;
begin
  select id into v_school from schools where npsn = trim(p_npsn);
  if v_school is null then
    return jsonb_build_object('status', 'NPSN_TIDAK_ADA');
  end if;
  select * into v_klaim from klaim_akun_sekolah where school_id = v_school;
  if v_klaim.school_id is not null then
    return jsonb_build_object(
      'status', 'SUDAH_ADA',
      'npsn', trim(p_npsn),
      'sumber', v_klaim.sumber,
      'username', coalesce(v_klaim.username, ''),
      'sejak', v_klaim.created_at
    );
  end if;
  return jsonb_build_object('status', 'BELUM_ADA', 'npsn', trim(p_npsn));
end $$;

-- ------------------------------------------------------- klaim (tulis, atomik)
create or replace function klaim_akun_sekolah(p_npsn text, p_username text, p_sumber text default 'desktop')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid;
  v_klaim klaim_akun_sekolah%rowtype;
begin
  select id into v_school from schools where npsn = trim(p_npsn) and active;
  if v_school is null then
    return jsonb_build_object('status', 'NPSN_TIDAK_ADA');
  end if;

  insert into klaim_akun_sekolah (school_id, npsn, username, sumber)
  values (v_school, trim(p_npsn), nullif(trim(p_username), ''), coalesce(nullif(trim(p_sumber), ''), 'desktop'))
  on conflict (school_id) do nothing;

  if found then
    return jsonb_build_object('status', 'DIKLAIM', 'npsn', trim(p_npsn));
  end if;

  select * into v_klaim from klaim_akun_sekolah where school_id = v_school;
  return jsonb_build_object(
    'status', 'SUDAH_ADA',
    'npsn', trim(p_npsn),
    'sumber', coalesce(v_klaim.sumber, 'desktop'),
    'username', coalesce(v_klaim.username, ''),
    'sejak', v_klaim.created_at
  );
end $$;

-- ------------------------------------ lepas klaim (hanya klaim desktop yang baru)
-- Dipakai bila pembuatan akun lokal gagal setelah klaim berhasil, supaya sekolah
-- tidak tertinggal dalam keadaan "sudah terpakai" padahal akunnya tidak ada.
-- Dibatasi 10 menit: klaim lama tidak bisa dihapus orang lain lewat jalur ini.
create or replace function lepas_klaim_sekolah(p_npsn text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hapus int;
begin
  delete from klaim_akun_sekolah k
  using schools s
  where s.id = k.school_id
    and s.npsn = trim(p_npsn)
    and k.sumber = 'desktop'
    and k.created_at > now() - interval '10 minutes';
  get diagnostics v_hapus = row_count;
  return jsonb_build_object('status', case when v_hapus > 0 then 'DILEPAS' else 'TIDAK_DILEPAS' end, 'baris', v_hapus);
end $$;

-- Tabel dibuat lewat psql (bukan lewat dashboard), jadi hak akses bawaan Supabase
-- tidak otomatis menempel. service_role dipakai untuk audit & pembersihan; anon dan
-- authenticated TIDAK diberi hak atas tabelnya — hanya lewat fungsi di bawah.
grant select, insert, update, delete on klaim_akun_sekolah to service_role;

grant execute on function cek_akun_sekolah(text) to anon, authenticated;
grant execute on function klaim_akun_sekolah(text, text, text) to anon, authenticated;
grant execute on function lepas_klaim_sekolah(text) to anon, authenticated;

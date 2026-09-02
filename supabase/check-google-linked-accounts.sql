-- Audit read-only akun yang sudah ditautkan ke email Google.
-- Jalankan di Supabase SQL Editor.
-- File ini hanya SELECT; tidak mengubah, menambah, atau menghapus data.

-- 1) Semua akun yang memiliki email Google tertaut.
select
  u.id,
  u.username as login_username,
  u.google_email,
  u.role,
  u.active,
  u.must_change_password,
  u.school_id,
  u.kecamatan_id,
  u.kabupaten_id,
  u.created_at,
  u.updated_at
from public.users u
where nullif(trim(u.google_email), '') is not null
order by lower(trim(u.google_email)), u.role, u.username;

-- 2) Ringkasan akun tertaut per role dan status aktif.
select
  u.role,
  u.active,
  count(*) as jumlah_akun
from public.users u
where nullif(trim(u.google_email), '') is not null
group by u.role, u.active
order by u.role, u.active desc;

-- 3) Duplikasi Google email secara case-insensitive.
-- Normalnya query ini tidak mengembalikan baris karena ada unique index
-- users_google_email_unique pada lower(google_email).
select
  lower(trim(u.google_email)) as google_email_normalized,
  count(*) as jumlah_akun,
  string_agg(coalesce(u.username, '-'), ', ' order by u.username) as usernames,
  string_agg(coalesce(u.role, '-'), ', ' order by u.role) as roles
from public.users u
where nullif(trim(u.google_email), '') is not null
group by lower(trim(u.google_email))
having count(*) > 1
order by google_email_normalized;

-- 4) Akun sekolah tertaut beserta identitas sekolah.
select
  u.id,
  u.username as login_username,
  u.google_email,
  u.active,
  u.school_id,
  s.npsn,
  s.nama_sekolah,
  s.kecamatan_id,
  k.nama as kecamatan,
  k.kabupaten_id,
  kab.nama as kabupaten
from public.users u
left join public.schools s on s.id = u.school_id
left join public.kecamatan k on k.id = s.kecamatan_id
left join public.kabupaten kab on kab.id = k.kabupaten_id
where u.role = 'SEKOLAH'
  and nullif(trim(u.google_email), '') is not null
order by s.npsn, lower(trim(u.google_email));

-- 5) Akun admin tertaut beserta scope wilayah.
select
  u.id,
  u.username as login_username,
  u.google_email,
  u.role,
  u.active,
  u.kecamatan_id,
  k.nama as kecamatan,
  u.kabupaten_id,
  kab.nama as kabupaten
from public.users u
left join public.kecamatan k on k.id = u.kecamatan_id
left join public.kabupaten kab on kab.id = u.kabupaten_id
where u.role in ('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN')
  and nullif(trim(u.google_email), '') is not null
order by u.role, kab.nama, k.nama, lower(trim(u.google_email));

-- 6) Akun yang punya username tetapi email Google kosong.
-- Ini membantu membedakan akun password-only dari akun Google tertaut.
select
  u.id,
  u.username as login_username,
  u.role,
  u.active,
  u.school_id,
  u.kecamatan_id,
  u.kabupaten_id
from public.users u
where nullif(trim(u.username), '') is not null
  and nullif(trim(u.google_email), '') is null
order by u.role, u.username;

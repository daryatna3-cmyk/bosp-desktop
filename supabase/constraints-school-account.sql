-- Pastikan satu sekolah hanya punya satu akun role SEKOLAH.
-- Jalankan setelah akun lama diverifikasi tidak memiliki duplikat.
create unique index if not exists users_one_school_account
  on public.users (school_id)
  where role = 'SEKOLAH';

-- BOSP PDF Mapper — kuota Excel 3x seumur hidup + masa berlaku PRO
-- Migration lokal. ✅ SUDAH DIJALANKAN 2026-09-17 di project Supabase (keputusan 94 & 95) —
-- kolom subscription_plan, pro_until, free_upload_used, free_download_used, free_excel_download_used
-- terverifikasi ada dan terisi bawaan aman. Semua perintah if not exists → aman diulang.
--
-- Melanjutkan supabase/lifetime-quota.sql (jangan diubah lagi — berkas ini menggantikan RPC-nya).
--
-- Keputusan pemilik 2026-09-12:
--   1. Akun FREE: unduh Excel BKU, PAJAK & BHP dibatasi 3x SEUMUR HIDUP.
--   2. Batas lama pada unduh TEMPLATE LENGKAP tetap berlaku berdampingan (tidak digantikan).
--   3. Naik PRO otomatis setelah pembayaran masuk, dan PRO punya MASA BERLAKU 12 bulan.
--
-- DITAMBAHKAN 2026-09-20 (perintah pemilik) — PENGECUALIAN. Tiga akun ini TIDAK terdampak
-- aturan kuota sama sekali dan selalu diizinkan tanpa memakai jatah:
--   nextsstudio2026@gmail.com (SUPER_ADMIN) · kab.subang@domain.com (ADMIN_KABUPATEN) ·
--   kec.purwadadi@domain.com (ADMIN_KECAMATAN Purwadadi, wilayah percontohan).
-- Daftarnya ada di dalam pungsi consume_lifetime_quota — cari "PENGECUALIAN PEMILIK".
-- Aturan ini HANYA MEMBACA dan tidak mengubah data akun, jadi aman dipanggil berulang.
--
-- Tidak menghapus dan tidak mereset data akun yang sudah ada. Semua akun lama tetap FREE
-- dengan hitungan 0, dan kolom baru terisi bawaan yang aman.
--
-- ⚠️ DIPERBAIKI 2026-09-17 — percobaan jalan yang PERTAMA GAGAL, dan sebabnya di sini:
--      ERROR: 42703: column "subscription_plan" does not exist
--      LINE 39: where upper(coalesce(subscription_plan, 'FREE')) = 'PRO'
--    Sebabnya: berkas ini semula MENGANDAIKAN supabase/lifetime-quota.sql sudah dijalankan,
--    padahal BELUM. Akibatnya `subscription_plan`, `free_upload_used`, dan
--    `free_download_used` tidak ada di tabel users — padahal bagian 2, 4, dan seluruh isi
--    berkas ini memakainya. Bagian 0 di bawah menutup celah itu.
--    Seluruh berkas ini sekarang bisa dijalankan SENDIRI, dan AMAN DIULANG.

-- ---------------------------------------------------------------------------
-- 0. KOLOM DASAR — diambil dari supabase/lifetime-quota.sql
--    Ditulis ulang di sini supaya berkas ini TIDAK bergantung pada berkas lain.
--    Semua memakai "if not exists" dan "drop constraint if exists", jadi aman
--    dijalankan berkali-kali, dan TIDAK menghapus isi kolom yang sudah ada.
-- ---------------------------------------------------------------------------

alter table public.users
  add column if not exists subscription_plan text not null default 'FREE';

alter table public.users
  add column if not exists free_upload_used integer not null default 0;

alter table public.users
  add column if not exists free_download_used integer not null default 0;

alter table public.users
  drop constraint if exists users_subscription_plan_check;

alter table public.users
  add constraint users_subscription_plan_check
  check (upper(subscription_plan) in ('FREE', 'PRO'));

alter table public.users
  drop constraint if exists users_free_upload_used_check;

alter table public.users
  add constraint users_free_upload_used_check
  check (free_upload_used >= 0 and free_upload_used <= 3);

alter table public.users
  drop constraint if exists users_free_download_used_check;

alter table public.users
  add constraint users_free_download_used_check
  check (free_download_used >= 0 and free_download_used <= 1);

-- ---------------------------------------------------------------------------
-- 1. Jatah baru untuk Excel BKU/PAJAK/BHP (berdampingan, bukan menggantikan)
-- ---------------------------------------------------------------------------

alter table public.users
  add column if not exists free_excel_download_used integer not null default 0;

alter table public.users
  drop constraint if exists users_free_excel_download_used_check;

alter table public.users
  add constraint users_free_excel_download_used_check
  check (free_excel_download_used >= 0 and free_excel_download_used <= 3);

-- ---------------------------------------------------------------------------
-- 2. Masa berlaku PRO
-- ---------------------------------------------------------------------------

alter table public.users
  add column if not exists pro_until timestamptz;

-- Akun yang sudah bertanda PRO tetapi belum punya masa berlaku diberi 12 bulan dari sekarang,
-- supaya tidak ada akun PRO yang menggantung tanpa tanggal berakhir.
update public.users
   set pro_until = now() + interval '12 months'
 where upper(coalesce(subscription_plan, 'FREE')) = 'PRO'
   and pro_until is null;

-- ---------------------------------------------------------------------------
-- 3. Pungsi penentu izin unduh/unggah
--    Mengembalikan SATU baris berisi jatah yang berlaku untuk akun itu.
--    PRO dianggap aktif HANYA bila masa berlakunya belum lewat.
-- ---------------------------------------------------------------------------

create or replace function public.consume_lifetime_quota(
  p_user_id uuid,
  p_action text
)
returns table (
  allowed boolean,
  subscription_plan text,
  free_upload_used integer,
  free_download_used integer,
  free_excel_download_used integer,
  pro_until timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_until timestamptz;
  v_effective text;
  v_upload integer;
  v_download integer;
  v_excel integer;
  v_username text;
  v_action text := upper(trim(coalesce(p_action, '')));
begin
  if p_user_id is null then raise exception 'QUOTA_USER_REQUIRED'; end if;
  if v_action not in ('UPLOAD', 'DOWNLOAD', 'DOWNLOAD_EXCEL') then
    raise exception 'QUOTA_ACTION_INVALID';
  end if;

  select upper(coalesce(u.subscription_plan, 'FREE')),
         u.pro_until,
         u.free_upload_used,
         u.free_download_used,
         u.free_excel_download_used,
         u.username
    into v_plan, v_until, v_upload, v_download, v_excel, v_username
  from public.users u
  where u.id = p_user_id
  for update;

  if not found then raise exception 'QUOTA_USER_NOT_FOUND'; end if;

  -- PRO hanya berlaku bila masa berlakunya belum lewat. Kolomnya sengaja TIDAK diubah di sini:
  -- yang lewat cukup dilaporkan sebagai FREE, datanya tetap utuh supaya bisa diperpanjang.
  v_effective := case
    when v_plan = 'PRO' and (v_until is null or v_until > now()) then 'PRO'
    else 'FREE'
  end;

  -- ---------------------------------------------------------------------------
  -- PENGECUALIAN PEMILIK — ditambahkan 2026-09-20.
  --
  -- Keputusan pemilik: tiga akun ini TIDAK terdampak aturan kuota sama sekali —
  --   "khusus untuk SA, kabupaten, kec. purwadadi ... tidak terdampak aturan kuota itu"
  --   dan "buat ketiga akun itu saja yang tidak terdampak aturan itu".
  --
  -- Sifat cabang ini: HANYA MEMBACA. Tidak ada satu pun baris data akun yang diubah,
  -- tidak ada penghitung yang dinaikkan. Karena itu memanggilnya aman dan bisa diulang
  -- berkali-kali, tanpa perlu membatalkan apa pun.
  --
  -- Tempatnya SENGAJA setelah v_effective dihitung, supaya jawabannya tetap melaporkan
  -- rencana yang sebenarnya (FREE/PRO) — bukan kosong.
  --
  -- Catatan: aturan ini SEMULA tidak ada di berkas mana pun — itulah sebabnya setelah
  -- migrasi semua akun tampak berstatus FREE. Sekarang aturannya eksplisit di sini.
  -- ---------------------------------------------------------------------------
  if lower(coalesce(v_username, '')) in (
       'nextsstudio2026@gmail.com',   -- SUPER_ADMIN
       'kab.subang@domain.com',       -- ADMIN_KABUPATEN Subang
       'kec.purwadadi@domain.com'     -- ADMIN_KECAMATAN Purwadadi (wilayah percontohan)
     ) then
    return query select true, v_effective, v_upload, v_download, v_excel, v_until;
    return;
  end if;

  if v_effective = 'PRO' then
    return query select true, v_effective, v_upload, v_download, v_excel, v_until;
    return;
  end if;

  -- CATATAN 2026-09-20: batas unggah dinaikkan 1 -> 3 atas perintah pemilik
  -- ("3x upload 3x unduh 1x unduh template lengkap").
  -- CATATAN PENTING (perbaikan 2026-09-20): ketiga cabang di bawah semula memakai
  --   `update ... returning ...; return;` TANPA `into`. Hasil RETURNING-nya dibuang dan
  --   `return;` tidak mengembalikan baris apa pun, sehingga pungsi ini SELALU gagal dengan
  --   galat PostgreSQL 42601 "query has no destination for result data". Itu sebabnya akun
  --   admin ikut gagal mengunduh begitu penegakan kuota dinyalakan. Sekarang memakai pola
  --   yang sama dengan activate_pro: tampung dulu lewat `into`, baru `return query select`.
  if v_action = 'UPLOAD' and v_upload < 3 then
    update public.users u set free_upload_used = u.free_upload_used + 1, updated_at = now()
      where u.id = p_user_id
      returning u.free_upload_used, u.free_download_used, u.free_excel_download_used, u.pro_until
      into v_upload, v_download, v_excel, v_until;
    return query select true, v_effective, v_upload, v_download, v_excel, v_until;
    return;
  end if;

  if v_action = 'DOWNLOAD' and v_download < 1 then
    update public.users u set free_download_used = u.free_download_used + 1, updated_at = now()
      where u.id = p_user_id
      returning u.free_upload_used, u.free_download_used, u.free_excel_download_used, u.pro_until
      into v_upload, v_download, v_excel, v_until;
    return query select true, v_effective, v_upload, v_download, v_excel, v_until;
    return;
  end if;

  -- Excel BKU, PAJAK & BHP: 3x seumur hidup.
  if v_action = 'DOWNLOAD_EXCEL' and v_excel < 3 then
    update public.users u set free_excel_download_used = u.free_excel_download_used + 1, updated_at = now()
      where u.id = p_user_id
      returning u.free_upload_used, u.free_download_used, u.free_excel_download_used, u.pro_until
      into v_upload, v_download, v_excel, v_until;
    return query select true, v_effective, v_upload, v_download, v_excel, v_until;
    return;
  end if;

  return query select false, v_effective, v_upload, v_download, v_excel, v_until;
end;
$$;

grant execute on function public.consume_lifetime_quota(uuid, text) to service_role;

-- ---------------------------------------------------------------------------
-- 4. Menandai pembayaran masuk -> akun langsung menjadi PRO
--    Inilah "otomatis menjadi PRO setelah membayar": pemanggilnya cukup satu pungsi ini,
--    dan perpanjangan menambah dari tanggal berakhir yang masih berlaku (bukan dari hari ini).
-- ---------------------------------------------------------------------------

create or replace function public.activate_pro(
  p_user_id uuid,
  p_months integer default 12
)
returns table (
  subscription_plan text,
  pro_until timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_months integer := greatest(1, coalesce(p_months, 12));
begin
  if p_user_id is null then raise exception 'QUOTA_USER_REQUIRED'; end if;

  update public.users u
     set subscription_plan = 'PRO',
         pro_until = greatest(now(), coalesce(u.pro_until, now())) + (v_months || ' months')::interval,
         updated_at = now()
   where u.id = p_user_id
   returning u.subscription_plan, u.pro_until
    into subscription_plan, pro_until;

  if not found then raise exception 'QUOTA_USER_NOT_FOUND'; end if;
  return next;
end;
$$;

grant execute on function public.activate_pro(uuid, integer) to service_role;

-- ---------------------------------------------------------------------------
-- Pemeriksaan setelah dijalankan (hanya membaca):
--   select username, role, subscription_plan, pro_until,
--          free_upload_used, free_download_used, free_excel_download_used
--     from public.users order by role, username;
-- ---------------------------------------------------------------------------

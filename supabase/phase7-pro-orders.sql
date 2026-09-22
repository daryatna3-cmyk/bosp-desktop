-- BOSP PDF Mapper — PESANAN PEMBAYARAN PRO (kerangka Midtrans)
-- Migration lokal. BELUM DIJALANKAN di Supabase — pemilik yang menjalankannya (butuh akses akun).
-- Semua perintah memakai if not exists → AMAN DIULANG, tidak menghapus dan tidak mengubah data akun.
--
-- Melanjutkan supabase/phase6-free-excel-quota-pro.sql. Pungsi activate_pro() dan
-- consume_lifetime_quota() dari berkas itu TIDAK diubah dan TIDAK digantikan — berkas ini
-- hanya menambah SATU tabel baru untuk mencatat pesanan/pembayaran.
--
-- Dasarnya:
--   - keputusan 56 & 90 : cara bayar VA/QRIS lewat Midtrans, diuji dengan simulator dulu
--   - keputusan 45      : masa berlaku PRO 12 bulan
--   - keputusan 68      : setelah pembayaran masuk, akun OTOMATIS menjadi PRO
--   - keputusan 86      : harga PRO tahunan Rp149.900
--   - keputusan pemilik 2026-09-22 : paket bulanan TIDAK dijual lagi (hanya tahunan)
--   - keputusan pemilik 2026-09-22 : harga "belum termasuk pajak" → pajak DITAMBAHKAN
--
-- ⚠️ SOAL RLS: tabel ini sengaja TIDAK memakai row level security, sama seperti tabel lain di
--    skema ini (di seluruh repo tidak ada satu pun perintah `create policy`). Yang boleh
--    menyentuhnya hanya service_role, dan kunci itu hanya ada di server — tidak pernah dikirim
--    ke peramban.

-- ---------------------------------------------------------------------------
-- 1. Tabel pesanan
-- ---------------------------------------------------------------------------

create table if not exists public.pro_orders (
  order_id            text primary key,              -- dipakai juga sebagai order_id Midtrans (maks 50 huruf)
  user_id             uuid,                          -- akun sekolah yang membeli
  school_id           uuid,
  npsn                text,
  nama_sekolah        text,                          -- salinan saat membeli (bukti, bukan rujukan hidup)
  plan                text        not null default 'PRO',
  period_months       integer     not null default 12,
  amount_dpp          numeric(12,2) not null,        -- harga sebelum pajak (keputusan 86)
  tax_rate            numeric(6,4)  not null default 0,
  amount_tax          numeric(12,2) not null default 0,
  amount_gross        numeric(12,2) not null,        -- JUMLAH YANG DIKIRIM KE MIDTRANS (dpp + pajak)
  status              text        not null default 'PENDING',
  payment_type        text,                          -- bank_transfer / qris / gopay / ...
  midtrans_transaction_id text,
  va_numbers          jsonb,
  signature_verified  boolean     not null default false,
  raw_notification    jsonb,
  pro_until_after     timestamptz,                   -- masa berlaku hasil aktivasi (jejak)
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  paid_at             timestamptz
);

alter table public.pro_orders
  drop constraint if exists pro_orders_status_check;

alter table public.pro_orders
  add constraint pro_orders_status_check
  check (status in ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELED', 'REFUNDED'));

alter table public.pro_orders
  drop constraint if exists pro_orders_period_check;

alter table public.pro_orders
  add constraint pro_orders_period_check
  check (period_months between 1 and 60);

create index if not exists pro_orders_user_idx    on public.pro_orders (user_id);
create index if not exists pro_orders_school_idx  on public.pro_orders (school_id);
create index if not exists pro_orders_status_idx  on public.pro_orders (status);
create index if not exists pro_orders_created_idx on public.pro_orders (created_at desc);

-- Hanya server (service_role) yang menyentuh tabel ini.
grant select, insert, update on public.pro_orders to service_role;

-- ---------------------------------------------------------------------------
-- 2. Pemeriksaan setelah dijalankan (hanya membaca)
-- ---------------------------------------------------------------------------
--   select order_id, npsn, status, amount_gross, paid_at, pro_until_after
--     from public.pro_orders order by created_at desc limit 20;
--
--   -- memastikan pungsi lama masih ada dan TIDAK tersentuh:
--   select proname from pg_proc where proname in ('activate_pro', 'consume_lifetime_quota');
--
-- ⚠️ CATATAN PENTING: berkas ini TIDAK mengubah activate_pro() maupun consume_lifetime_quota().
--    Aktivasi PRO setelah pembayaran tetap memakai activate_pro(p_user_id, 12) yang sudah ada.

# Deployment checklist

> 🧭 **BUKAN sumber status.** Disinkronkan terakhir **2026-09-21**. Status resmi per pekerjaan ada di `../DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7**; aturan membacanya di `../README.md` **§6.0**.
> **Kenyataan 2026-09-21:** aplikasi **sudah berjalan di produksi** (`https://kertas-kerja.my.id`, VPS IDCloudhost). Gerbang **Production** di bawah sebagian besar sudah terpenuhi dan **dicentang**; gerbang **Staging belum bisa dinilai sama sekali karena staging belum ada** (B.7 baris 16).

## Staging gate

> ⚠️ **STAGING BELUM ADA** (B.7 baris 16 — belum diputuskan apakah mau dibuat). Karena itu gerbang ini **belum bisa dinilai** dan **bukan** tanda pekerjaannya belum jadi. Yang tetap berlaku dan sudah terbukti di **produksi** dicentang dengan catatan.

- [ ] `npm ci` selesai dari `package-lock.json`.
- [x] `node scripts/deployment-check.js` PASS — **2026-09-21: `Deployment env check PASS (production)`**
- [x] `GET /healthz` mengembalikan `ok: true` — **terbukti 2026-09-21** (`HTTP 200`, `{"ok":true,…}`), diakses dari internet
- [ ] Supabase staging memakai dataset uji, bukan production. — *tidak berlaku: staging belum ada*
- [x] `npm run test-golden` PASS — cakupan "**61 dari 61 skrip uji lulus**" (2026-09-17)
- [x] `npm run test-db-first-loader` dan `npm run test-db-first-contract` PASS — termasuk dalam 61/61 (2026-09-17)
- [x] `npm run test-audit-log-contract` PASS — termasuk dalam 61/61 (2026-09-17)
- [x] `npm run test-backup-restore-contract` PASS — termasuk dalam 61/61 (2026-09-17)
- [x] `npm run test-security-hardening-contract` PASS — termasuk dalam 61/61 (2026-09-17)
- [ ] Controlled E2E: login → upload → sync → viewer setelah restart → export → audit log.
- [x] Backup dibuat dan `node scripts/backup-restore.js verify <dir>` PASS — **terbukti pada basis data produksi** (2026-09-20, `verify` PASS)
- [x] Restore diuji ke database **terpisah** dengan `--confirm --target` — **12 dari 12 tabel** berjumlah baris identik (2026-09-17, keputusan 99)

## Production gate

- [x] `BASE_URL` HTTPS. — `https://kertas-kerja.my.id` (diverifikasi 2026-09-21)
- [x] `COOKIE_SECURE=true`. — diverifikasi di `.env` server (B.7 baris 8)
- [x] `BOSP_ENFORCE_LIFETIME_QUOTA=true`. — diverifikasi di `.env` server
- [x] `BOSP_TEST_MODE` tidak aktif. — terpasang `false`
- [ ] `SUPABASE_SERVICE_ROLE_KEY` hanya ada di environment server.
- [ ] RLS/policy Supabase sudah direview dan diuji. *(B.7 baris 14 — hanya bisa dilihat dari dashboard Supabase)*
- [x] Monitoring health/error aktif. — **2026-09-21**: cron-job.org tiap 5 menit dari **luar VM** + cron `/healthz` tiap 5 menit di dalam; notifikasi **email** sudah teruji (deteksi kegagalan + peringatan sertifikat TLS)
- [x] Backup otomatis terjadwal dan restore drill berhasil. — cron **01:30 WIB** benar-benar membuat set `20260920183001` (2026-09-21) · drill **12/12 tabel** (2026-09-17)
- [ ] Rollback commit/image dan database recovery point sudah ditentukan.
- [ ] Soft launch dengan akun/dataset uji selesai. *(B.7 baris 17)*

## Migrasi Supabase — mana yang sudah dijalankan

> Dibuat **2026-12-12** atas temuan bahwa tidak ada satu tempat pun yang mencatat migrasi mana yang benar-benar sudah dijalankan di produksi. Status di bawah **BUKAN** hasil pemeriksaan produksi — repo tidak bisa membuktikannya. Kolom **Status** hanya memuat apa yang **tercatat di dokumen**; tanda `?` berarti **belum ada bukti**, dan hanya SQL Editor Supabase yang bisa mengubahnya menjadi ✅.
>
> Cara menutupnya: jalankan blok **Periksa** di bawah di **SQL Editor** project produksi, lalu ganti setiap `?` dengan `✅ <tanggal>` atau `❌` beserta tanggalnya. Sekali jalan, tidak perlu diulang tiap rilis.

| Berkas | Prasyarat (dari berkasnya) | Penanda yang menandakan sudah jalan | Status |
|---|---|---|---|
| `schema.sql` | — (fondasi) | tabel `kabupaten`, `kecamatan`, `schools`, `users` | ? |
| `email-reset-requests.sql` | `schema.sql` | tabel `email_reset_requests` | ? |
| `phase3a-period-dataset.sql` | `schema.sql` | tabel `bosp_periods`, `admin_period_settings`, `transaction_datasets` | ? |
| `phase3b-schema-fix.sql` | `phase3a` | kolom perbaikan skema | ? |
| `phase3b-rpc-fix.sql` | `phase3a` | fungsi RPC | ? |
| `phase3b-deploy-grants.sql` | `phase3a` | grant untuk service role | ? |
| `phase4-admin-active-period.sql` | `phase3a` | fungsi periode aktif admin | ? |
| `phase4-workflow-forwarded.sql` | `phase3a`, `phase4-admin-active-period.sql` | kolom `forwarded_by`, `forwarded_at`; batasan status `('DRAFT','SYNCED','FORWARDED','VERIFIED','LOCKED')` | ? |
| `phase5-arkas-dataset.sql` | `phase3a` | dataset ARKAS | ? |
| `lifetime-quota.sql` | `schema.sql` | kolom kuota seumur hidup | ? |
| `phase6-free-excel-quota-pro.sql` | `lifetime-quota.sql` | fungsi `activate_pro`, kolom `subscription_plan` | ✅ tercatat selesai 2026-09-17 — lihat catatan di bawah |
| `phase6-verified-boleh-diperbaiki.sql` | `phase4-workflow-forwarded.sql` | RPC `replace_transaction_dataset` dengan gerbang `DATASET_IMMUTABLE` | ? |
| `phase7-pro-orders.sql` | `phase6-free-excel-quota-pro.sql` | tabel pesanan PRO | ? |
| `phase8-akun-sekolah-dari-template.sql` | `schema.sql` | akun sekolah dari template | ? |
| `admin-account-columns.sql`, `backup-cadangan.sql`, `check-google-linked-accounts.sql`, `constraints-school-account.sql`, `grants-school-auto-account.sql`, `grants-service-role-readonly.sql`, `validate-history-readonly.sql`, `verify-row-counts.sql` | bervariasi (grant/pemeriksa) | tidak membuat objek baru — **tidak perlu dicatat**, aman dijalankan berulang | — |

### Periksa (satu blok, jalankan di SQL Editor produksi)

```sql
-- Satu baris per penanda. true = objeknya ADA di produksi.
select 'bosp_periods' as penanda, to_regclass('public.bosp_periods') is not null as ada
union all select 'admin_period_settings', to_regclass('public.admin_period_settings') is not null
union all select 'transaction_datasets', to_regclass('public.transaction_datasets') is not null
union all select 'email_reset_requests', to_regclass('public.email_reset_requests') is not null
union all select 'bku', to_regclass('public.bku') is not null
union all select 'bhp', to_regclass('public.bhp') is not null
order by penanda;

-- Kolom yang hanya ada kalau migrasi tertentu sudah jalan.
select table_name, column_name
from information_schema.columns
where table_schema = 'public'
  and ((table_name = 'transaction_datasets' and column_name in ('forwarded_by','forwarded_at','correction_state'))
    or (table_name = 'users' and column_name in ('subscription_plan','lifetime_quota_used')))
order by table_name, column_name;

-- Batasan status: harus memuat kelima nilai.
select pg_get_constraintdef(oid) as batasan
from pg_constraint
where conrelid = 'public.transaction_datasets'::regclass and contype = 'c';
```

**Catatan soal migrasi kuota PRO — satu-satunya baris yang statusnya sudah tercatat.** Tiga dokumen menyebut berkas yang sama dengan dua kesimpulan berbeda:

- `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **B.7 baris 1** → ✅ **SELESAI** (keputusan **94/95**, commit `3b59467`). Ini sumber status yang sah menurut `README.md` §6.0.
- `CHECKLIST-RILIS.md:154` → "**sudah dijalankan 2026-09-17** (keputusan 94/95)" — sejalan.
- `SCOPE-GABUNGAN-BOSP.md:5265` → "**belum dijalankan di mana pun**" — pernyataan ini **basi** (mendahului 2026-09-17) dan tidak boleh dikutip sebagai keadaan sekarang.

Yang berlaku: **SELESAI sejak 2026-09-17**. Blok Periksa di atas tetap dianjurkan sekali untuk mendapat bukti langsung dari produksi, bukan dari dokumen. Baris lain di tabel memang belum punya catatan status sama sekali — bukan berarti belum dijalankan, hanya belum pernah dibukukan.

## Rollback

1. Hentikan rollout instance baru.
2. Kembalikan image/commit aplikasi terakhir yang PASS.
3. Jangan menjalankan restore database production tanpa incident owner dan approval.
4. Jika ada perubahan schema, restore hanya ke target yang sudah diverifikasi.
5. Simpan log incident dan audit request terkait.

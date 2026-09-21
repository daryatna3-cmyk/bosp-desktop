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

## Rollback

1. Hentikan rollout instance baru.
2. Kembalikan image/commit aplikasi terakhir yang PASS.
3. Jangan menjalankan restore database production tanpa incident owner dan approval.
4. Jika ada perubahan schema, restore hanya ke target yang sudah diverifikasi.
5. Simpan log incident dan audit request terkait.

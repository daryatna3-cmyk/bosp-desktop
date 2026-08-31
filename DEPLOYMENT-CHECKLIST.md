# Deployment checklist

## Staging gate

- [ ] `npm ci` selesai dari `package-lock.json`.
- [ ] `node scripts/deployment-check.js` PASS.
- [ ] `GET /healthz` mengembalikan `ok: true`.
- [ ] Supabase staging memakai dataset uji, bukan production.
- [ ] `npm run test-golden` PASS.
- [ ] `npm run test-db-first-loader` dan `npm run test-db-first-contract` PASS.
- [ ] `npm run test-audit-log-contract` PASS.
- [ ] `npm run test-backup-restore-contract` PASS.
- [ ] `npm run test-security-hardening-contract` PASS.
- [ ] Controlled E2E: login → upload → sync → viewer setelah restart → export → audit log.
- [ ] Backup staging dibuat dan `node scripts/backup-restore.js verify <dir>` PASS.
- [ ] Restore diuji ke database staging terpisah dengan `--confirm --target`.

## Production gate

- [ ] `BASE_URL` HTTPS.
- [ ] `COOKIE_SECURE=true`.
- [ ] `BOSP_ENFORCE_LIFETIME_QUOTA=true`.
- [ ] `BOSP_TEST_MODE` tidak aktif.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` hanya ada di environment server.
- [ ] RLS/policy Supabase sudah direview dan diuji.
- [ ] Monitoring health/error aktif.
- [ ] Backup otomatis terjadwal dan restore drill berhasil.
- [ ] Rollback commit/image dan database recovery point sudah ditentukan.
- [ ] Soft launch dengan akun/dataset uji selesai.

## Rollback

1. Hentikan rollout instance baru.
2. Kembalikan image/commit aplikasi terakhir yang PASS.
3. Jangan menjalankan restore database production tanpa incident owner dan approval.
4. Jika ada perubahan schema, restore hanya ke target yang sudah diverifikasi.
5. Simpan log incident dan audit request terkait.

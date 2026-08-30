# Audit Implementasi Gate Sinkron Periode

Tanggal: 2026-08-28

## Aturan yang diimplementasikan

- Upload PDF sekolah tetap bebas tahun/periode dan menjadi staging web/session.
- Preview/render/mapping sekolah tetap dapat dibaca dan diunduh.
- Sinkron memvalidasi periode terhadap periode aktif admin.
- Periode berbeda ditolak dengan `PERIOD_MISMATCH`.
- Periode aktif belum diatur ditolak dengan `ACTIVE_PERIOD_NOT_CONFIGURED`.
- Inbox regional difilter menggunakan `periode_id` aktif admin.

## Source yang berubah

- `lib/sync-period-gate.js`
- `lib/supabase.js`
- `server.js`
- `public/app.js`
- `public/index.html`
- `public/style.css`
- `supabase/phase3a-period-dataset.sql`
- `supabase/phase4-admin-active-period.sql`
- `scripts/test-sync-period-gate.js`
- `scripts/test-phase3a-model.js`
- `package.json`

## Test source

```text
node --check server.js                  PASS
node --check lib/supabase.js            PASS
node --check public/app.js              PASS
npm run test-sync-period-gate            PASS
npm run test-period-resolver             PASS
npm run test-regional-upload             PASS
npm run test-phase3a                     PASS
npm run test-regional-scope              PASS
npm run verify-authorization             PASS
```

## Blocker live

Test integrasi `npm run test-isolation` menemukan Supabase live belum memiliki tabel:

```text
public.admin_period_settings
```

Akibatnya sinkron ditolak fail-closed. Ini perilaku keamanan yang diharapkan sampai migration dijalankan, bukan alasan untuk melonggarkan gate.

Jalankan file berikut pada Supabase SQL Editor:

```text
supabase/phase4-admin-active-period.sql
```

Setelah migration diterapkan, ulangi `npm run test-isolation` dan uji live akun sekolah/Admin Kecamatan/Admin Kabupaten.

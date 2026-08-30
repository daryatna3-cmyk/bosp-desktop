# Audit Workflow Kecamatan → Kabupaten

Tanggal: 2026-08-28

## Alur yang sekarang

```text
Sekolah upload/staging
  → Sinkron sekolah: SYNCED
  → Admin Kecamatan meneruskan: FORWARDED
  → Admin Kabupaten validasi: VERIFIED atau LOCKED
```

## Perubahan

- `SYNCED → VERIFIED` langsung dihapus dari alur forward.
- `FORWARDED` ditambahkan sebagai status antara.
- Endpoint Kecamatan `/api/admin/region/forward` sekarang hanya mengubah dataset `SYNCED` menjadi `FORWARDED`.
- Endpoint Kabupaten `/api/admin/region/validate` hanya dapat dipanggil `ADMIN_KABUPATEN`.
- Validasi wajib memakai periode aktif Kabupaten dan scope kabupaten.
- Kabupaten dapat memilih `VERIFIED` atau `LOCKED` melalui kontrol UI.
- Inbox Kabupaten membaca `FORWARDED`, `VERIFIED`, dan `LOCKED` untuk periode aktif.
- Inbox Kecamatan membaca `SYNCED`, `FORWARDED`, `VERIFIED`, dan `LOCKED` untuk periode aktif.

## Test source

```text
node --check transaction-dataset-contract.js  PASS
node --check lib/supabase.js                  PASS
node --check server.js                        PASS
node --check public/app.js                    PASS
npm run test-phase3a                          PASS
npm run verify-authorization                  PASS
npm run test-sync-period-gate                 PASS
npm run test-regional-scope                   PASS
npm run test-regional-upload                  PASS
```

## Migration live

Jalankan file berikut di Supabase SQL Editor:

```text
supabase/phase4-workflow-forwarded.sql
```

Migration menambahkan status `FORWARDED`, kolom `forwarded_by`, `forwarded_at`, index workflow, dan grant service role. Tidak menghapus data transaksi.

Setelah migration:

1. restart server;
2. set periode aktif Kecamatan/Kabupaten;
3. sinkron data sekolah;
4. forward dari Kecamatan;
5. validasi dari Kabupaten menjadi `VERIFIED` atau `LOCKED`;
6. ulangi test live dan verifikasi daftar inbox.

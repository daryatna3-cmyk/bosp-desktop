# BOSP PDF Mapper — PROJECT STATUS AKTUAL

> **Status tunggal proyek.** Gunakan dokumen ini saat berpindah akun atau chat.
> Status berikut dibedakan menjadi: **Committed**, **Local verified**, **Live verified**, **E2E verified**, dan **Production-ready**.
> Dokumen audit lama hanya menjadi histori; bila berbeda dengan dokumen ini, kode pada HEAD dan probe live terbaru adalah acuan.

---

# STATUS SEKARANG — 2026-08-30

## Ringkasan posisi

Project berada pada **pilot regional aktif** dan **belum public-ready**.

Fitur regional utama sudah committed, test lokal lulus, dan sebagian status/schema/data workflow sudah diverifikasi di Supabase live. Sisa pekerjaan bukan membangun ulang Fase 3A/3B, authorization, regression regional, atau workflow dasar, melainkan menyelesaikan cutover DB-first dan lapisan production-readiness.

### Status bukti terbaru

```text
Branch                 : master
HEAD                   : e902746 test: add offline golden regression baseline
Tracked source sebelum pembaruan dokumen : CLEAN
Dokumen status saat ini                    : diperbarui pada working tree
Supabase live                             : terhubung dan read-only probe PASS
Active period live     : 2026 Semester 1
School master live     : 1.058 sekolah
URL lokal              : http://localhost:3000
```

Working tree tracked bersih. Workspace masih memiliki artefak untracked seperti workbook, PDF contoh, backup, dan file ekstraksi; artefak tersebut bukan perubahan source tracked.

## Bukti verifikasi 2026-08-30

### Git dan source

- HEAD `e902746` sudah memuat Golden Test formal.
- File migration, test regional, dan golden harness sudah committed.
- `lib/engine.js` tidak berubah pada commit Golden.
- `git diff` tracked kosong sebelum perubahan dokumen status ini.

Commit rujukan:

- `2a34aee restore: pulihkan pekerjaan Fase 3B yang ter-revert oleh git restore + perbaiki nomor urut regional`
- `2b99d57 fix regional recap sync calculations`
- `e902746 test: add offline golden regression baseline`

### Test lokal yang dijalankan pada HEAD sekarang

Semua PASS:

```text
node --check server.js
node --check lib/supabase.js
node --check public/app.js
verify-authorization
 test-regional-scope
test-isolation
test-sync-period-gate
test-phase3a-model
test-phase3b-sql-contract
test-transaction-adapter
test-regional-upload-contract
verify-regional-empty-state
verify-pajak-original
verify-supabase
```

Bukti penting:

```text
verify-authorization: checkedRoutes 13, checkedHelpers 8, failures []
test-isolation: HASIL: SEMUA PASS
verify-supabase: ok true, schoolCount 1058
```

### Probe Supabase live read-only

Probe terbaru berhasil membaca:

- `admin_period_settings` — tersedia dan berisi periode aktif Kabupaten serta Kecamatan.
- `transaction_datasets` — tersedia.
- `bosp_periods` — tersedia.
- Kolom `forwarded_by` dan `forwarded_at` — tersedia.
- Periode aktif live — 2026 Semester 1.
- Dataset live — terdapat status `SYNCED` dan `VERIFIED`, serta record dengan metadata forward.

Kesimpulan: migration periode aktif dan workflow `FORWARDED` **sudah aktif di live**. Klaim lama bahwa `admin_period_settings` belum ada atau migration belum dijalankan sudah tidak berlaku.

---

# Keputusan alur sinkronisasi dan periode

```text
Akun sekolah upload PDF
  ↓
PDF diproses sebagai staging web/session sekolah
  ↓
Sekolah dapat melihat dan mengunduh hasil render/mapping
  ↓
Sekolah klik Sinkron
  ↓
Data dicocokkan dengan periode aktif admin
  ↓
Data beda periode ditolak
  ↓
Data valid disimpan sebagai dataset persisten
  ↓
Admin Kecamatan membaca dataset periode aktif
  ↓
Admin Kecamatan meneruskan SYNCED → FORWARDED
  ↓
Admin Kabupaten memvalidasi FORWARDED → VERIFIED atau LOCKED
```

Aturan yang sudah dikunci:

- Upload PDF sekolah tidak dibatasi tahun/periode.
- Upload sebelum Sinkron tetap menjadi staging sekolah.
- Validasi periode dilakukan saat Sinkron.
- Periode sinkron ditentukan oleh periode aktif admin.
- Data beda periode ditolak, tidak dicampur.
- Scope regional diturunkan dari session dan master wilayah, bukan dipercaya dari input client.
- Workbook referensi hanya sumber struktur/layout; tahun aplikasi berasal dari model periode.

---

# Status fase faktual

| Area | Status bukti | Keterangan aktual |
|---|---|---|
| Fase 0 — Stabilisasi dasar | **Committed + Local verified** | Git, hash password, OAuth, syntax check, guard, dan validasi dasar tersedia. Rate limit, security headers, dan hardening produksi masih terbuka. |
| Fase 1 — Fondasi database | **Implemented + Live schema verified** | Supabase, schema, seed, master wilayah, adapter, periode, dan dataset tersedia. `current.xlsx` masih dipakai sebagai template/master runtime, bukan target database transaksi. |
| Fase 2A — Authorization firewall | **Committed + Local verified** | Guard role/scope utama dan 13 route teruji. RLS, audit matriks live yang menyeluruh, dan hardening produksi masih terbuka. |
| Fase 2B — Isolasi runtime | **Local verified untuk pilot** | `test-isolation` PASS dan payload terisolasi per sekolah/periode/owner. Session masih Map in-memory; sebagian state browser/runtime masih transisi. |
| Fase 3A — Model periode/dataset | **Committed + Local verified + Live schema/data verified** | Resolver, contract, adapter, SQL, active-period table, periode live 2026-S1, dan test tersedia. Full CRUD E2E live belum dijadikan bukti release. |
| Fase 3B — Persistence BKU/BHP | **Committed + Local verified + Live data verified** | RPC replace atomik, sync, multi-file regional, editor dataset, query regional, dan jalur download bertahap tersedia. DB-first penuh untuk edit manual, viewer setelah restart, payload runtime, dan export scoped masih terbuka. |
| Fase 3C — Golden test engine | **Committed + Local verified** | Golden harness offline tersedia di `scripts/test-golden.js`, fixture/expected baseline 2026 tersedia di `golden/`, comparator menormalisasi nilai dan melaporkan diff per sheet/cell. `npm run test-golden` PASS (52 cell + 12 info fields). |
| Jalur download A–C | **Committed + Local/XML verified** | Metadata fixed-cell, export PAJAK dari engine, dan penghapusan stale `calcChain` pada hasil export sudah committed di `de7af0e`, `0a3bf21`, `4ae7e18`. Test metadata/PAJAK/XML/Golden PASS. Excel desktop belum diuji otomatis di environment ini. |
| Fase 4 — Workflow Kecamatan/Kabupaten | **Committed + Local verified + Live schema/data verified** | `SYNCED → FORWARDED → VERIFIED/LOCKED`, endpoint forward/validate, active period, kolom forward, dan dataset live tersedia. Controlled E2E upload → forward → validate masih perlu dijalankan sebagai bukti release, bukan pembangunan ulang. |
| Fase 5 — Audit, backup, hardening | **Fondasi sebagian** | `audit_log`, helper, snapshot manual, scrypt, upload limit, dan guard tersedia. Wiring audit menyeluruh, restore test, session persistence, RLS, rate limit, headers, dan signature check masih terbuka. |
| Fase 6 — Public release | **Belum dimulai** | Staging/production deployment, HTTPS, env production, monitoring, rollback, SOP, dan soft launch belum dilakukan. |
| Skin visual navy 3D | **Ditunda** | Dikerjakan setelah data dan workflow produksi stabil. |

---

# Yang sudah selesai dan tidak boleh diulang

## Aplikasi sekolah

- Upload/parser PDF BKU dan BHP.
- Editor BKU/BHP dan ARKAS.
- Engine PAJAK, RO, REKAP SEMESTER/TRIWULAN, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, dan BHP.
- Export Excel/PDF/template lokal.
- Login username/password dan Google OAuth.
- Resolver periode dan kontrak dataset.

## Regional, authorization, dan workflow

- Master `kabupaten → kecamatan → schools`.
- Scope Admin Kecamatan dan Admin Kabupaten sesuai jenjang/status sekolah.
- Query regional batching.
- Urutan sekolah berdasarkan `source_row`.
- Filter bersama REKAP SEMESTER dan REKAP BELANJA.
- Gate periode aktif dan selector periode admin.
- Isolasi payload sekolah/periode/owner untuk pilot.
- Guard authorization utama.
- Endpoint forward Kecamatan dan validate Kabupaten.
- Status workflow `SYNCED`, `FORWARDED`, `VERIFIED`, `LOCKED`.
- Migration periode aktif dan workflow sudah tersedia di live.
- Regression/contract test regional yang tercantum di bagian bukti sudah lulus.

Pekerjaan berikutnya tidak boleh ditulis sebagai “buat ulang migration”, “buat ulang authorization”, “buat ulang regression regional”, atau “buat ulang workflow dasar”.

---

# Gap nyata yang masih terbuka

1. **Controlled Excel desktop smoke test** untuk memastikan dialog repair benar-benar hilang.
2. **DB-first penuh** untuk edit manual, viewer setelah restart, payload runtime, dan semua export.
3. **Export regional scoped** bila dibutuhkan Admin Kecamatan/Kabupaten.
4. **Selector sekolah scoped** untuk dokumen BA Rekon/LAM/SPTJM bila belum tersedia pada alur regional final.
5. **Audit log menyeluruh** untuk login, register, upload, edit, sync, forward, validate/lock, export, master, akun, role, quota, dan akses ditolak.
6. **Backup otomatis + restore script + restore test** ke environment terpisah.
7. **Session persistence** setelah restart server.
8. **Security hardening**: RLS/policy, rate limit, security headers, cookie `Secure` melalui HTTPS, magic-byte PDF, content scan, dan uji brute-force/akses silang.
9. **Controlled E2E live** untuk membuktikan satu alur bisnis lengkap tanpa mengulang implementasi.
10. **Deployment/public release**: staging, HTTPS, env production, monitoring, rollback, SOP, dan soft launch.

---

# Urutan kerja berikutnya — hanya delta, tanpa duplikasi

```text
1. Controlled Excel desktop smoke test untuk download A-C
   ↓
2. DB-first cutover + export scoped dari DB
   ↓
3. Audit log menyeluruh
   ↓
5. Backup otomatis + restore test
   ↓
6. Session persistence dan security hardening
   ↓
7. Staging → soft launch → deployment production
```

Catatan:

- Migration periode/workflow sudah live; jangan dijalankan ulang tanpa kebutuhan migration baru dan rollback plan.
- Authorization/regression regional sudah committed dan local PASS; hanya tambahkan test untuk perubahan baru atau gap live yang spesifik.
- Controlled E2E live harus menggunakan akun/dataset uji dan rencana rollback; jangan mengubah data produksi sembarangan.
- Golden pair tidak boleh mencampur payload 2026 dengan workbook referensi 2025.

---

# Batasan rilis

Project belum boleh public release sebelum minimal berikut terbukti:

- DB-first dan export scoped konsisten.
- Golden test lulus.
- Audit transaksi/export aktif.
- Backup dapat direstore.
- Session persisten.
- RLS/hardening/security test lulus.
- Role/scope dan workflow E2E lulus.
- Staging dan rollback tersedia.

Folder `_private` tidak termasuk area pembersihan.

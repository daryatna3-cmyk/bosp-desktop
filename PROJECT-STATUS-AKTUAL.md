# BOSP PDF Mapper — PROJECT STATUS AKTUAL

> **Status tunggal proyek.** Gunakan dokumen ini saat berpindah akun atau chat.
> Status berikut dibedakan menjadi: **Committed**, **Local verified**, **Live verified**, **E2E verified**, dan **Production-ready**.
> Dokumen audit lama hanya menjadi histori; bila berbeda dengan dokumen ini, kode pada HEAD dan probe live terbaru adalah acuan.

---

# STATUS SEKARANG — 2026-09-01

## Ringkasan posisi

Project berada pada **pilot regional aktif** dan **belum public-ready**.

Fitur regional utama sudah committed, test lokal lulus, dan berdasarkan laporan uji terbaru user: smoke test Excel, E2E sekolah, E2E folder riwayat, Forward Kecamatan, serta Lock/validasi Kabupaten sudah OK. Sisa gate yang masih terbuka adalah backup/restore staging, RLS dan akses silang, session persistence, serta deployment production.

### Status bukti terbaru

```text
Branch                 : master
HEAD                   : 78e8082 docs: align project status with latest E2E gates
Tracked source         : CLEAN
Status E2E terbaru     : OK berdasarkan laporan uji user
Supabase live          : status/schema sebelumnya read-only probe PASS
Active period live     : 2026 Semester 1
School master live     : 1.058 sekolah
URL lokal              : http://localhost:3000
```

Working tree tracked bersih. Workspace masih memiliki artefak untracked seperti workbook, PDF contoh, backup, dan file ekstraksi; artefak tersebut bukan perubahan source tracked.

## Bukti verifikasi 2026-08-30

### Git dan source

- HEAD `ecc45ff` memuat grouped history regional dan perbaikan akses detail folder admin.
- Golden Test formal tetap tersedia dan PASS.
- File migration, test regional, dan golden harness sudah committed.
- `git diff` source tracked kosong sebelum perubahan dokumentasi status ini.

Commit rujukan:

- `f3de5fe feat: group history by period and region`
- `bd790ec fix: preserve school derived data across tabs`
- `ecc45ff fix: allow regional history group viewing`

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
| Fase 3B — Persistence BKU/BHP | **Committed + Local verified + E2E user-reported** | RPC replace atomik, sync, multi-file regional, editor dataset, query regional, hydration, dan jalur download tersedia. User melaporkan E2E sekolah BKU/BHP dan folder riwayat OK; cakupan live produksi penuh tetap mengikuti bukti audit dan gate keamanan. |
| Fase 3C — Golden test engine | **Committed + Local verified** | Golden harness offline tersedia di `scripts/test-golden.js`, fixture/expected baseline 2026 tersedia di `golden/`, comparator menormalisasi nilai dan melaporkan diff per sheet/cell. `npm run test-golden` PASS (52 cell + 12 info fields). |
| Jalur download A–C | **Committed + E2E user-reported** | Metadata fixed-cell, export PAJAK dari engine, dan penghapusan stale `calcChain` pada hasil export sudah committed. User melaporkan Excel desktop smoke test OK; bukti ini dicatat sebagai user-reported, bukan re-run independen pada audit ini. |
| Fase 4 — Workflow Kecamatan/Kabupaten | **Committed + E2E user-reported** | `SYNCED → FORWARDED → VERIFIED/LOCKED`, endpoint forward/validate, active period, kolom forward, dan dataset live tersedia. User melaporkan Forward Kecamatan dan Lock/validasi Kabupaten OK; bukti ini dicatat sebagai user-reported. |
| Fase 5 — Audit, backup, hardening | **Fondasi sebagian; gate OPEN** | `audit_log`, helper, snapshot manual, scrypt, upload limit, rate limit, headers, dan guard tersedia. Backup/restore staging, RLS/akses silang, dan session persistence masih OPEN. |
| Fase 6 — Public release | **Belum dimulai; gate OPEN** | Deployment production, HTTPS, env production, monitoring, rollback, SOP, dan soft launch belum dilakukan. |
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

1. **Backup staging** — backup staging belum selesai.
2. **Restore ke staging terpisah** — restore drill belum selesai.
3. **RLS dan akses silang** — review policy, uji akses silang, dan brute-force belum selesai.
4. **Session persistence** — session lintas restart server masih terbuka.
5. **ARKAS persistence live** — tetap perlu dipastikan jika belum termasuk dalam E2E terbaru.
6. **Deployment production/public release** — HTTPS, monitoring, rollback, SOP, dan soft launch belum selesai.
7. **Export regional scoped** bila dibutuhkan Admin Kecamatan/Kabupaten.
8. **Selector sekolah scoped** untuk BA Rekon/LAM/SPTJM jika masih diperlukan pada alur regional final.

---

# Yang sudah dikerjakan setelah jalur download A-C

- **DB-first sekolah + export scoped** — tersedia pada history implementasi; loader BKU/BHP scoped `school_id + periode_id`, viewer reload dari DB setelah restart, export memakai DB sebagai sumber transaksi production.
- **Audit log terpusat** — tersedia pada history implementasi; API request sukses/gagal/denied dicatat tanpa body/password/token.
- **Backup/restore workflow** — tersedia; backup/restore staging masih OPEN dan belum dianggap selesai.
- **Baseline security hardening** — tersedia secara local/contract; RLS dan akses silang live masih OPEN.
- **Deployment gates** — tersedia; deployment production, monitoring, rollback, dan soft launch masih OPEN.
- **Hydration akun sekolah** — tersedia; BKU/BHP diambil ulang dari DB saat boot/refresh dan grouped history mempertahankan periode yang dipilih; persistence ARKAS live masih perlu dipastikan.

---

# Urutan kerja berikutnya — hanya gate yang masih OPEN

```text
1. Backup staging
   ↓
2. Restore ke staging terpisah
   ↓
3. RLS/policy + akses silang + brute-force test
   ↓
4. Session persistence
   ↓
5. Verifikasi ARKAS persistence live bila belum tercakup
   ↓
6. Staging → soft launch → production deployment
```

Catatan:

- Migration periode/workflow sudah live; jangan dijalankan ulang tanpa kebutuhan migration baru dan rollback plan.
- Authorization/regression regional sudah committed dan local PASS; hanya tambahkan test untuk perubahan baru atau gap live yang spesifik.
- Status E2E yang dilaporkan user dicatat sebagai `E2E user-reported`; jangan menyamakannya dengan re-run independen tanpa bukti baru.
- Gate OPEN tetap harus ditutup berurutan dengan akun/dataset uji dan rencana rollback; jangan mengubah data produksi sembarangan.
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

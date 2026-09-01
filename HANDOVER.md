# HANDOVER — BOSP PDF Mapper

> Dokumen operasional untuk melanjutkan project dari akun atau chat baru.
> Sumber status tunggal: `PROJECT-STATUS-AKTUAL.md`.
> Workspace: `D:\tes`.
> Jangan memakai status audit lama sebagai status terkini tanpa mencocokkannya dengan HEAD dan probe Supabase live.

## Posisi project saat ini — 2026-09-01

Project berada pada **pilot regional aktif**, belum public-ready.

```text
Branch                 : master
HEAD                   : 78e8082 docs: align project status with latest E2E gates
Tracked working tree   : CLEAN
Local URL              : http://localhost:3000
Supabase active period : 2026 Semester 1
School master live     : 1.058 sekolah
```

### Bukti terkini

- File migration periode aktif, workflow, dan Golden Test harness sudah committed.
- `admin_period_settings`, `transaction_datasets`, dan `bosp_periods` tersedia di Supabase live.
- Kolom `forwarded_by` dan `forwarded_at` tersedia di live.
- Active period live tersedia untuk scope Kabupaten dan Kecamatan.
- Dataset live memiliki status `SYNCED` dan `VERIFIED`, termasuk record dengan metadata forward.
- Tracked source working tree bersih.
- Test lokal authorization, isolasi, scope regional, gate periode, model Fase 3A, SQL Fase 3B, adapter transaksi, upload regional, regional empty state, PAJAK, dan koneksi Supabase PASS.

### Definisi status yang dipakai

```text
Committed       = source masuk Git
Local verified  = test lokal pada HEAD sekarang PASS
Live verified   = schema/data live terbukti melalui probe read-only
E2E verified    = alur bisnis lengkap berhasil dijalankan
Production-ready= security, backup/restore, monitoring, rollback, dan deployment siap
```

Jangan menyebut fitur sebagai “belum dibuat” bila sudah committed, local verified, dan live verified. Jika masih ada gap production, tulis sebagai gap production atau gap E2E secara spesifik.

---

## Yang sudah tersedia — jangan dibuat ulang

### Aplikasi sekolah

- Upload/parser PDF BKU/BHP dan ARKAS.
- Editor BKU/BHP/ARKAS.
- Sheet turunan PAJAK, RO, REKAP SEMESTER/TRIWULAN, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, dan BHP.
- Export Excel/PDF/template lokal.
- Login username/password dan Google OAuth.
- Resolver periode dan kontrak dataset.

### Regional dan authorization

- Master relasional `kabupaten → kecamatan → schools`.
- Scope Admin Kecamatan untuk SD/SDN Negeri dalam wilayahnya.
- Scope Admin Kabupaten untuk SD/SDN Negeri dan SMP Negeri dalam wilayahnya.
- Batching query regional.
- Urutan sekolah berdasarkan `source_row`.
- Filter bersama REKAP SEMESTER dan REKAP BELANJA.
- Gate periode aktif dan selector periode.
- Guard role/scope utama.
- Isolasi payload per sekolah/periode/owner untuk pilot.

### Workflow

```text
Sekolah staging
  → SYNCED
  → FORWARDED oleh Admin Kecamatan
  → VERIFIED atau LOCKED oleh Admin Kabupaten
```

Source endpoint, migration, active-period table, kolom forward, dan data workflow sudah tersedia di live. Jangan membuat ulang migration atau endpoint tersebut.

---

## Test baseline pada HEAD 78e8082

Test yang sudah dijalankan dan PASS:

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

Bukti ringkas:

```text
verify-authorization: 13 routes, 8 helpers, failures []
test-isolation: HASIL: SEMUA PASS
verify-supabase: ok true, schoolCount 1058
```

Jangan menjalankan ulang atau mengusulkan pembuatan ulang test tersebut kecuali ada perubahan source yang memengaruhinya.

---

## Yang masih terbuka — delta nyata

1. **Controlled Excel desktop smoke test** untuk memastikan dialog repair download A-C benar-benar hilang.
2. **Export regional scoped** bila dibutuhkan untuk Admin Kecamatan/Kabupaten.
3. **Selector sekolah scoped** untuk BA Rekon/LAM/SPTJM jika belum tersedia di alur regional final.
4. **Controlled E2E live** login → upload → sync → viewer setelah restart → export → audit log.
5. **Backup live + restore drill** ke staging terpisah; workflow guard sudah tersedia.
6. **RLS/policy Supabase** dan uji brute-force/access-cross live.
7. **Session persistence** setelah restart server; session masih in-memory.
8. **ARKAS persistence live**: jalankan migration `supabase/phase5-arkas-dataset.sql` agar ARKAS ikut pulih setelah restart.
9. **Deployment** staging, HTTPS, env production, monitoring, rollback, SOP, dan soft launch.

## Sudah selesai di local/contract level

- DB-first sekolah dan export scoped: commit `965d86b`.
- Audit log terpusat: commit `95b011f`.
- Backup/restore workflow: commit `64c8c37`.
- Baseline security hardening: commit `7f53060`.
- Health/deployment gates dan rollback checklist: commit `8c23ce2`.
- Hydration sekolah BKU/BHP + persistence ARKAS migration: commit `20db252`.

---

## Urutan eksekusi aman

```text
1. Controlled Excel desktop smoke test download A-C
2. Controlled E2E live DB-first + audit log
3. Backup live dan restore drill ke staging
4. RLS/policy + brute-force/access-cross test
5. Session persistence
6. Staging → soft launch → deployment production
```

Catatan:

- Migration periode aktif dan workflow sudah aktif di live. Jangan menjalankan ulang tanpa migration baru dan rollback plan.
- Authorization/regression regional sudah committed dan PASS. Hanya lakukan perubahan atau tambahan test yang menutup gap spesifik.
- Golden pair tidak boleh memasangkan transaksi 2026 dengan workbook referensi 2025.
- `current.xlsx` boleh tetap menjadi template/master runtime selama belum ada keputusan cutover, tetapi tidak boleh diperlakukan sebagai database transaksi multi-sekolah.
- Folder `_private` terlindungi dan tidak boleh disentuh tanpa instruksi eksplisit.

---

## Aturan aman

- Jangan menampilkan secret `.env`, service key, password, token OAuth, atau credential admin.
- Jangan mengubah database live tanpa rencana rollback dan dataset uji.
- Jangan menghapus struktur/header/layout template ketika hanya data dinamis yang perlu dibersihkan.
- Jangan membuat dashboard final sebelum DB-first dan authorization server-side selesai.
- Sebelum audit baru, selalu cek `git status`, `git log`, test pada HEAD, lalu probe schema/live read-only.

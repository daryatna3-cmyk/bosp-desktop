# Perbandingan Dokumen vs Kondisi Project

Tanggal audit: 2026-09-01  
Workspace: `D:\tes`  
Mode: dokumentasi status; tidak ada perubahan source, database, atau deployment.

## Catatan bukti

Checklist E2E terbaru berasal dari laporan user pada percakapan ini. Status `OK` di bawah berarti **E2E user-reported**; status tersebut belum diklaim sebagai re-run independen oleh audit ini.

## 1. Kesimpulan utama

Project sebelumnya lebih maju daripada isi dokumen status lama. `PROJECT-STATUS-AKTUAL.md` sekarang sudah diselaraskan dengan checklist terbaru; `HANDOVER.md` awalnya masih dokumen handover historis (kemudian diperbarui pada Tahap A 2026-09-01). Kondisi Git saat audit adalah:

```text
Branch: master
HEAD: 78e8082 docs: align project status with latest E2E gates
Tracked changes: tidak ada
Untracked artifacts: ada, tetapi tidak termasuk source tracked
```

Acuan source saat ini adalah commit `78e8082`. Status E2E memakai checklist terbaru yang dilaporkan user; hasil test lokal yang dijalankan audit dicantumkan terpisah.

## 2. Perbandingan status fitur

| Area | Klaim/target dokumen | Kondisi project sekarang | Status |
|---|---|---|---|
| Upload/parser BKU-BHP | Sudah tersedia | Tetap tersedia dan tidak diubah pada audit ini | SELESAI |
| Engine PAJAK, RO, rekap, BA, LAM, SPTJM, BHP | Sudah tersedia | Ada di `lib/engine.js`, viewer, dan export | SELESAI secara fitur dasar |
| Model periode/dataset | Implemented + schema live menurut dokumen | Adapter history memakai `school_id`, `periode_id`, status, metadata, rows | Local/contract verified; live E2E tetap perlu bukti terbaru |
| Grouped history sekolah | Belum tercatat jelas pada dokumen lama | 1 group per periode untuk BKU+BHP; ARKAS tahunan | SELESAI |
| Grouped history Admin Kecamatan | Dokumen lama menyebut selector regional masih gap | Folder menampilkan sekolah + periode; commit `ecc45ff` membuka detail group sesuai scope | SELESAI local/contract; perlu smoke test live terbaru |
| Grouped history Admin Kabupaten | Dokumen lama menyebut workflow regional dasar | Folder menampilkan kecamatan + periode; detail group difilter berdasarkan `historyGroupId` dan scope kabupaten | SELESAI local/contract; perlu smoke test live terbaru |
| Hydration tab turunan sekolah | Dokumen lama menyebut DB-first/hydration sebagai gap/transisi | Payload sesi/group diprioritaskan; metadata `rekap_edits` dipertahankan; tab turunan memakai periode yang dipilih | SELESAI local/contract |
| Jumlah Saldo rekap | Formula harus stabil | Baseline engine dipertahankan; bug state/payload saat pindah tab diperbaiki pada `bd790ec` | SELESAI local/golden |
| Authorization regional | Sudah ada | Scope role diuji; detail history mencari group hanya dalam scope | SELESAI local/contract; live cross-scope masih perlu diuji |
| Workflow SYNCED → FORWARDED → VERIFIED/LOCKED | Sudah tersedia/live menurut dokumen | User melaporkan Forward Kecamatan dan Lock/validasi Kabupaten OK; route dan adapter juga lulus test lokal | E2E user-reported |
| Golden test | Baseline 2026 PASS | `npm run test-golden` PASS: 52 cell + 12 info fields | SELESAI local |
| Audit log | Fondasi/committed | User melaporkan E2E sekolah dan folder riwayat OK; audit log perlu dipastikan masuk dalam bukti E2E yang dipakai | E2E user-reported / audit detail tetap perlu dicatat |
| Backup/restore | Workflow tersedia, restore drill terbuka | Script/checklist tersedia; belum menjalankan restore live/staging pada audit ini | TERBUKA |
| RLS/policy Supabase | Terbuka | Belum ada bukti uji live terbaru pada audit ini | TERBUKA |
| Session persistence | Terbuka; session masih in-memory | Tidak berubah pada audit ini | TERBUKA |
| ARKAS persistence live | Migration perlu dijalankan dan diverifikasi | Kode history ARKAS ada; bukti migration/live recovery terbaru tidak dikumpulkan pada audit ini | TERBUKA |
| Public release | Belum dimulai | Belum ada staging/production execution pada audit ini | TERBUKA |

## 3. Bukti source dan test terbaru

Commit fitur terakhir:

```text
ecc45ff fix: allow regional history group viewing
bd790ec fix: preserve school derived data across tabs
f3de5fe feat: group history by period and region
```

Test yang sudah dijalankan pada audit ini dan PASS:

```text
node --check server.js
node --check public/app.js
npm run test-history-folder-contract
npm run test-school-hydration-contract
npm run test-golden
npm run test-regional-scope
npm run test-regional-upload
npm run test-db-first-loader
npm run test-db-first-contract
node scripts/test-isolation.js
node scripts/verify-authorization.js
```

Hasil penting:

```text
Golden: PASS
History folder contract: PASS
School hydration contract: PASS
Regional scope: SEMUA PASS
Regional upload contract: PASS
DB-first loader/contract: PASS
Isolation: SEMUA PASS
Authorization: failures []
```

## 4. Tahapan berikutnya sebelum eksekusi

### Tahap 0 — Sinkronkan dokumen status — SELESAI

`PROJECT-STATUS-AKTUAL.md` sudah diselaraskan dengan HEAD `78e8082` dan checklist terbaru. `HANDOVER.md` diperbarui pada Tahap A 2026-09-01 (HEAD, tanggal, dan baseline test).

### Tahap 1 — Controlled smoke test folder tiga role — OK

Status: **OK berdasarkan laporan uji user**.

- E2E sekolah BKU/BHP: OK.
- E2E folder riwayat: OK.
- Forward Kecamatan: OK.
- Lock/validasi Kabupaten: OK.

Bukti ini dicatat sebagai `E2E user-reported`; tidak diulang independen pada audit dokumentasi ini.

### Tahap 2 — Controlled Excel desktop smoke test — OK

Status: **OK berdasarkan laporan uji user**. Hasil export dapat dibuka pada Excel desktop sesuai checklist user.

### Tahap 3 — Backup live dan restore drill ke staging

Prasyarat: target staging terpisah dan rencana rollback.

Checklist:

- [ ] Buat backup schema/data live.
- [ ] Verifikasi checksum/manifest.
- [ ] Restore hanya ke database staging terpisah.
- [ ] Jalankan health check dan test read-only.
- [ ] Pastikan tidak ada perintah restore ke production tanpa approval.

Bukti selesai: backup dapat diverifikasi dan staging hasil restore dapat dibaca.

### Tahap 4 — Security dan scope live

Prasyarat: staging/akun uji.

Checklist:

- [ ] Review dan uji RLS/policy Supabase.
- [ ] Uji akses silang sekolah.
- [ ] Uji akses silang kecamatan/kabupaten.
- [ ] Uji brute-force/rate-limit.
- [ ] Pastikan service-role key tidak pernah dikirim ke browser.
- [ ] Jalankan audit-log contract dan security-hardening contract.

Bukti selesai: seluruh akses ilegal ditolak dan tidak ada data scope lain bocor.

### Tahap 5 — Persistence dan ARKAS

Prasyarat: backup dan security gate PASS.

Checklist:

- [ ] Putuskan desain session persistence lintas restart.
- [ ] Jalankan migration ARKAS hanya jika belum ada di live.
- [ ] Verifikasi ARKAS pulih setelah restart.
- [ ] Pastikan migration tidak dijalankan ulang tanpa pengecekan schema dan rollback plan.

Bukti selesai: session dan ARKAS dapat dipulihkan secara konsisten.

### Tahap 6 — Staging, soft launch, lalu production

Prasyarat: semua gate sebelumnya PASS.

Checklist deployment:

- [ ] `npm ci` dari lockfile.
- [ ] `node scripts/deployment-check.js` PASS.
- [ ] `/healthz` PASS.
- [ ] HTTPS dan `COOKIE_SECURE=true`.
- [ ] `BOSP_TEST_MODE` nonaktif.
- [ ] Monitoring error/health aktif.
- [ ] Backup otomatis dan rollback commit/image tersedia.
- [ ] Soft launch dengan akun/dataset uji selesai.
- [ ] SOP handover dan incident rollback disiapkan.

## 5. Hal yang tidak perlu dilakukan

- Tidak perlu menghapus semua data sinkron.
- Tidak perlu sinkron ulang hanya karena icon folder baru diaktifkan.
- Tidak perlu menjalankan ulang migration periode/workflow yang sudah live tanpa migration baru dan rollback plan.
- Tidak perlu membuat ulang authorization regional, history grouping, atau golden test yang sudah PASS.
- Tidak perlu menyentuh folder `_private`.
- Jangan menyamakan `local PASS` dengan `live E2E PASS`.

## 6. Prioritas rekomendasi

Berdasarkan checklist terbaru yang kamu laporkan, urutan yang tersisa adalah:

```text
1. Backup staging
   ↓
2. Restore ke staging terpisah
   ↓
3. RLS/policy + akses silang + brute-force
   ↓
4. Session persistence
   ↓
5. Verifikasi ARKAS persistence live bila belum tercakup
   ↓
6. Staging → soft launch → production
```

Tidak ada eksekusi database, penghapusan data, sinkron ulang, atau deployment yang dilakukan dalam audit ini.

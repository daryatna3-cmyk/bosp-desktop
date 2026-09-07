# BOSP PDF Mapper

Aplikasi web lokal untuk memetakan PDF Kertas Kerja BOSP ke template Excel, mengolah BKU/BHP, dan menghasilkan sheet turunan seperti PAJAK, RO, rekap, BA Rekon, LAM BA Rekon, SPTJM, serta export Excel/PDF.

## Status saat ini

> **Dokumen resmi tunggal project adalah `BOSP-PROJECT-CANONICAL-PLAN.md`** (blueprint: roadmap, status per tahap, current phase/sprint, lock history, evidence, dan next action). README ini hanya pengantar teknis dan dapat tertinggal dari blueprint. Dokumen status lama (`PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, `STATUS-COMPARE-*.md`) sudah tidak dipakai/dihapus.

Project masih **pilot/fondasi** dan belum public-ready.

Yang sudah kuat:

- Workflow dan tampilan akun sekolah.
- Parser PDF BKU/BHP/ARKAS.
- Editor BKU/BHP/ARKAS.
- Engine sheet turunan.
- Viewer dan export dasar.
- Fondasi login, role, scope wilayah, dan Supabase master.

Yang sudah tersedia dan terbukti pada pilot:

- Persistence BKU/BHP dan model periode/dataset terhubung ke Supabase.
- Gate periode aktif dan workflow `SYNCED → FORWARDED → VERIFIED/LOCKED` tersedia; schema/data workflow sudah terdeteksi di Supabase live.
- Authorization role/scope dan regression test regional lulus (status resmi dan bukti terbaru lihat `BOSP-PROJECT-CANONICAL-PLAN.md`); Golden Test baseline 2026 tersedia di `docs/tests/golden/`, dengan satu mismatch kapitalisasi LAM BA REKON yang masih tercatat sebagai backlog test.

Yang belum final untuk production:

- Golden test formal terhadap fixture/expected workbook.
- DB-first penuh untuk edit manual, payload runtime, viewer, dan seluruh export.
- Audit transaksi/export menyeluruh.
- Backup otomatis dan restore test.
- Session persistence, RLS, rate-limit, security headers, upload hardening, dan deployment production.

Baca `BOSP-PROJECT-CANONICAL-PLAN.md` untuk status resmi, roadmap, dan rencana kerja tahap berikutnya.

## Cara menjalankan

Persyaratan: Node.js yang mendukung dependency project.

```powershell
cd D:\tes
npm install
npm start
```

Buka:

```text
http://localhost:3000
```

`start.bat` juga dapat digunakan.

### Restart server Windows

Jika port 3000 masih dipakai proses lama:

```powershell
netstat -ano | Select-String ':3000'
taskkill /PID <PID> /F
netstat -ano | Select-String ':3000'
npm start
```

Jangan start server baru sebelum port lama benar-benar bebas.

## Alur akun sekolah saat ini

```text
PDF BKU/BHP
  → parser
  → payload sekolah
  → engine
  → PAJAK / RO / REKAP / BA / LAM / SPTJM
  → browser atau export
```

Data runtime masih memakai kombinasi state browser, cache/store runtime server, dan Excel runtime pada bagian pilot yang belum cutover penuh. Persistence BKU/BHP dan model periode/dataset sudah terhubung ke Supabase; sisa Fase 3B adalah memindahkan edit manual, viewer, payload runtime, dan seluruh export ke sumber DB resmi.

Artefak Fase 3A/3B dan workflow Fase 4 sudah tersedia, committed, dan schema/data utamanya terdeteksi di Supabase live:

- `supabase/phase3a-period-dataset.sql` — model periode, dataset, metadata sumber, dan RPC replace atomik.
- `supabase/phase3b-rpc-fix.sql` — perbaikan RPC persistence BKU/BHP.
- `supabase/phase4-admin-active-period.sql` — periode aktif per scope admin.
- `supabase/phase4-workflow-forwarded.sql` — status `FORWARDED` dan metadata forward.
- `lib/transaction-dataset-contract.js` — validasi periode, tipe/status dataset, transisi status, dan key dataset.
- `lib/supabase.js` — adapter periode/dataset dan query regional.
- `scripts/test-phase3a-model.js` — test model periode/dataset.
- `scripts/test-transaction-adapter.js` — test adapter tanpa credential live.
- `public/periode-resolver.js` — sumber aturan periode resmi dari tanggal BKU+BHP.
- `scripts/test-period-resolver.js` — test Triwulan I-IV, Semester I/II, lintas tahun, dan tanggal invalid.

Migration dan workflow tersebut tidak perlu dijalankan ulang tanpa migration baru dan rencana rollback. Sisa pekerjaan Fase 3B adalah cutover DB-first penuh untuk edit manual, viewer, payload runtime, dan export.

Fondasi quota lifetime juga tersedia secara lokal:

- `supabase/lifetime-quota.sql` — semua akun default FREE, 1 upload + 1 unduh seumur hidup; PRO bypass.
- `lib/lifetime-quota-contract.js` — validasi plan/action/counter.
- `scripts/test-lifetime-quota.js` — test Free/Pro tanpa database live.

Fondasi quota lifetime tersedia di source. Aktivasi enforcement quota tetap keputusan terpisah dan harus dilakukan setelah verifikasi konfigurasi serta test live. Route upload PDF utama tetap mengikuti role dan kontrak regional yang sudah diuji; jangan menyamakan quota dengan status persistence/workflow.

## Menu utama

- **ARKAS** — editor RKAS dengan parser/template terpisah.
- **BKU** — upload/edit Buku Kas Umum.
- **BHP** — upload/edit Barang Habis Pakai.
- **PAJAK** — tabel pajak dari transaksi BKU dan template pajak.
- **REKAP SEMESTER** — rekap hasil engine.
- **RO** — rincian objek belanja per NPSN dan kode rekening.
- **REKAP BELANJA** — agregat pendapatan/belanja/saldo.
- **BA REKON** — dokumen berita acara per sekolah terpilih.
- **LAM BA REKON** — lampiran KdJns/KdRO/NmRO/jumlah/selisih.
- **SPTJM** — surat pernyataan tanggung jawab mutlak.
- **UNDUH** — export Excel/PDF/template lengkap.
- **PENGATURAN** — fungsi master dibatasi berdasarkan role.

## Struktur workbook referensi

Workbook audit `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` memiliki 11 sheet:

```text
Daftar Sekolah + Kode Rekening
  → BKU
  → PAJAK / RO / Rekap Semester / Rekap Belanja
  → BA Rekon / LAM BA Rekon / SPTJM
  → BHP
```

Workbook memakai banyak formula `SUMIFS`, `VLOOKUP`, referensi antar-sheet, subtotal, dan formula sisa pajak/saldo. Laporan perbandingan dengan aplikasi ada di `docs/audit/AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md`.

## Rencana pengembangan

Urutan kerja yang dipakai:

1. **Fase 3A:** model periode dan dataset.
2. **Fase 3B:** CRUD/import BKU/BHP Supabase per `school_id + periode_id`.
3. **Fase 3C:** golden test engine vs workbook.
4. **Fase 4:** workflow Admin Kecamatan/Kabupaten berbasis transaksi persisten.
5. **Fase 5:** audit log menyeluruh, backup/restore, RLS/security hardening.
6. **Fase 6:** dashboard final dan deployment.

Jangan memperbaiki tab regional secara terpisah sebelum sumber data dan model periode stabil.

## Aturan scope

- Sekolah: hanya sekolah sendiri.
- Admin Kecamatan: SD/SDN Negeri dalam kecamatannya.
- Admin Kabupaten: SD/SDN Negeri dan SMP Negeri dalam kabupatennya.
- Super Admin: fungsi master sesuai kebijakan.

Scope harus ditentukan server dari session/database, bukan dipercaya dari query/body frontend.

## Referensi style ARKAS

Sumber: `docs/analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md`.

Style target yang direncanakan, tetapi belum menjadi pekerjaan aktif:

- Background navy berlapis.
- Surface/card navy dengan depth, bevel, border, dan shadow.
- Royal-blue header tabel dan cyan highlight.
- Tombol biru/hijau glossy, outline navy, tombol destruktif merah.
- Sidebar/topbar navy gradient dengan active nav glow.
- Body tabel dark navy/blue zebra, grid tipis, hover/focus jelas.
- Kategori ARKAS: pink `#F4CCCC`, hijau `#D9EAD3`, kuning `#FFF2CC`.

Skin global direncanakan CSS-only dan tidak boleh mengubah data, API, parser, state, layout, ID, pagination, atau export. Eksekusi skin ditunda sampai pekerjaan data regional stabil.

## API utama

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/upload` | Upload PDF BKU/BHP |
| POST | `/api/upload-arkas` | Upload PDF ARKAS |
| GET | `/api/auth/me` | Status session |
| GET | `/api/sheets` | Daftar sheet |
| GET | `/api/sheet/:name` | Viewer sheet scoped |
| GET | `/api/admin/region/schools` | Master sekolah sesuai scope admin |
| GET | `/api/admin/region/summary` | Ringkasan wilayah |
| GET | `/api/admin/export-options` | Pilihan mode/cakupan download admin |
| POST | `/api/admin/export-excel` | Export Excel admin berscope |
| POST | `/api/admin/export-pdf` | Export PDF admin berscope |
| POST | `/api/admin/export-full` | Export template lengkap admin berbasis workbook referensi 11 sheet |
| POST | `/api/sheet/:name/save` | Simpan master terbatas Super Admin |
| POST | `/api/export-excel` | Export Excel |
| POST | `/api/export-pdf` | Export PDF |
| POST | `/api/export-full` | Export template lengkap akun sekolah/Super Admin (jalur lama) |
| GET | `/api/admin/export-options` | Pilihan mode/cakupan download admin |
| POST | `/api/admin/export-excel` | Export Excel admin berscope |
| POST | `/api/admin/export-pdf` | Export PDF admin berscope |
| POST | `/api/admin/export-full` | Export template lengkap admin berbasis workbook referensi 11 sheet |
| GET | `/api/review-pdf` | Pratinjau PDF sumber (upload sesi atau file project) — dipakai tombol Review PDF |

## Catatan antarmuka (2026-09-07)

- **Favicon web** mengikuti tema browser/OS (`prefers-color-scheme`), bukan tema aplikasi `bosp-theme`: mode terang → `sample/ref/Web/Icon Web Mode Terang.png`, gelap → `Icon Web Mode Gelap.png` (deklarasi `<link media=...>` di `public/index.html`). User mengonfirmasi kedua icon sudah cocok; `public/favicon-dark.svg` legacy yang tidak dipakai sudah dipindahkan ke Recycle Bin.
- **Panel Notifikasi** di topbar: badge unread + riwayat per scope akun (`bosp-notifications-v1`); notifikasi otomatis saat sinkron/validasi/pemulihan/upload.
- **Review PDF**: tombol Review PDF membuka viewer PDF sumber di tab browser penuh dari upload sesi atau file project; tidak memakai modal/iframe.
- **Tampilan Cetak**: dokumen BA REKON, LAM BA REKON, dan SPTJM punya tombol Tampilan Cetak yang membuka tab penuh; dokumen F4 bisa digeser pada mobile dan kembali full-width saat dicetak.

## Test dasar

```powershell
node --check server.js
node --check public/app.js
node --check lib/supabase.js
node scripts/verify-authorization.js
node scripts/test-regional-scope.js
node scripts/test-isolation.js
node scripts/verify-pajak-original.js
```

E2E authenticated memerlukan credential uji melalui environment variable, bukan source code:

```powershell
$env:E2E_USERNAME='akun-uji'
$env:E2E_PASSWORD='password-uji'
node scripts/e2e-test.js
```

## Keamanan dan batasan

- Jangan commit `.env`, token OAuth, service key, password, atau credential.
- `template/current.xlsx` adalah file kerja lokal, bukan database transaksi multi-sekolah.
- Jangan mengubah data produksi untuk pengujian tanpa permintaan eksplisit.
- Jangan menghapus file secara permanen; gunakan Recycle Bin.
- Project belum public-ready sampai persistence, scope, formula test, audit, backup, dan hardening selesai.

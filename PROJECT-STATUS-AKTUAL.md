# BOSP PDF Mapper — PROJECT STATUS AKTUAL

> **Status tunggal proyek.** Gunakan dokumen ini saat berpindah akun atau chat.
> Status lama tetap dicatat di bagian riwayat bertanggal agar perubahan dapat dilacak, tetapi bagian **STATUS SEKARANG** adalah acuan yang berlaku.

---

# STATUS SEKARANG — 2026-08-28

## Ringkasan posisi

Project berada pada **pilot internal**.

- Fase 3B sudah terhubung secara lokal dan terbukti pada alur test.
- Fondasi Fase 2A sudah banyak diimplementasikan, tetapi belum final untuk production.
- Workflow regional Fase 4 sudah memiliki alur status lokal `SYNCED → FORWARDED → VERIFIED/LOCKED`; deployment migration dan uji live masih perlu diselesaikan.
- Project **belum public-ready**.

## Keputusan alur sinkronisasi dan periode — dikunci 2026-08-28

```text
Akun sekolah upload PDF
  ↓
PDF diproses dan disimpan hanya di web/session sekolah
  ↓
Sekolah tetap dapat melihat dan mengunduh hasil render/mapping
  ↓
Klik Sinkron
  ↓
Hanya data yang periodenya sama dengan periode admin yang diterima
  ↓
Sistem menolak data beda periode
  ↓
Data valid disimpan sesuai periode admin
  ↓
Admin Kecamatan menerima semua data tersinkron pada periode yang sama
  ↓
Admin Kecamatan klik Sinkron/teruskan
  ↓
Admin Kabupaten memvalidasi data masuk menjadi VERIFIED atau LOCKED
```

Aturan rinci:

- Akun sekolah **boleh upload PDF tanpa dibatasi tahun/periode**.
- Hasil upload sebelum Sinkron hanya untuk staging web/session sekolah; hasil render/mapping tetap dapat dilihat dan diunduh sekolah.
- Pembatasan periode dilakukan saat tombol **Sinkron**, bukan saat upload.
- Periode sinkron sudah ditentukan oleh konteks/periode aktif Admin Kecamatan atau Admin Kabupaten.
- Data sekolah yang periodenya berbeda dari periode admin **ditolak saat Sinkron**, tidak dicampur atau diterima diam-diam.
- Admin Kecamatan hanya menerima/melihat data sekolah yang sudah tersinkron pada periode aktif yang sama.
- Setelah Admin Kecamatan meneruskan, Admin Kabupaten memvalidasi dataset masuk menggunakan status `VERIFIED` atau `LOCKED`.
- Tahun pada workbook referensi hanya sample struktur/layout dan tidak boleh dijadikan sumber tahun aplikasi.

## Implementasi gate periode aktif — 2026-08-28

- Kontrak gate tersedia di `lib/sync-period-gate.js`.
- Upload/staging sekolah tetap tidak memakai gate periode.
- Sinkron sekolah, sinkron multi Admin Kecamatan, forward, dan inbox regional diarahkan memakai periode aktif admin.
- UI admin memiliki selector periode aktif.
- Migration deployment tersedia di `supabase/phase4-admin-active-period.sql`.
- **Blocker deployment:** migration belum dijalankan pada Supabase live; test integrasi menunjukkan tabel `admin_period_settings` belum ada. Sampai migration dijalankan, Sinkron fail-closed.
- Test unit/regression source PASS; integrasi live belum PASS.

Posisi kerja sekarang:

```text
Stabilisasi workflow regional
  → Finalisasi Authorization Firewall
  → Workflow verifikasi Kecamatan → Kabupaten
  → Golden test engine
  → Audit, backup, hardening
  → Deployment/public release
```

## Baseline repository

```text
Branch : master
HEAD   : faea5b7 fix: batch regional queries and share recap filter
URL    : http://localhost:3000
```

Tracked working tree bersih setelah commit baseline. Artefak diagnostik/screenshot/log yang tidak diperlukan dipisahkan dari source dan dibersihkan secara terkontrol.

## Status fase faktual

| Area | Status | Keterangan |
|---|---|---|
| Fase 0 — Stabilisasi dasar | Sebagian besar selesai | Git, hash password, OAuth, syntax check, dan validasi dasar tersedia. Rate-limit, security headers final, dan hardening produksi belum selesai. |
| Fase 1 — Fondasi database | Sebagian selesai | Supabase/schema/seed/master wilayah/adapter tersedia. `current.xlsx` masih berperan sebagai template/master runtime dan transaksi belum sepenuhnya DB-first. |
| Fase 2A — Authorization firewall | Implementasi lokal sebagian besar ada; belum final production | `requireRole`, `requireSchoolSelf`, `requireRegionalRead`, `requireScopedSheetViewer`, serta scope kecamatan/kabupaten tersedia. Audit seluruh endpoint/export, RLS, dan hardening final masih perlu dilakukan. |
| Fase 2B — Isolasi runtime | Selesai sebagai transisi pilot | `payloadStore` memakai key sekolah + periode + owner session dan `test-isolation` PASS. Session masih Map in-memory; browser masih menyimpan sebagian workbook lokal. |
| Fase 3A — Model periode/dataset | Selesai lokal; migration live per environment perlu diverifikasi | Resolver periode, contract, adapter, SQL, dan test tersedia. |
| Fase 3B — Persistence BKU/BHP | Terhubung lokal dan terbukti pada test; belum final production | Upload/sync, RPC replace atomik, multi-file regional, editor dataset, dan query regional berjalan. Seluruh edit manual/export belum DB-first. |
| Fase 3C — Golden test engine | Belum dikerjakan | Belum ada fixture pembanding menyeluruh dengan workbook referensi. |
| Fase 4 — Workflow Admin Kecamatan/Kabupaten | Implementasi source selesai tahap awal; live migration/uji belum selesai | Alur lokal `SYNCED → FORWARDED → VERIFIED/LOCKED`, endpoint validasi Kabupaten, selector status, dan filter periode sudah dibuat. Migration `phase4-workflow-forwarded.sql` serta uji live masih diperlukan. |
| Fase 5 — Audit, backup, hardening | Sebagian | Audit reset email tersedia; audit transaksi/export, backup/restore, session persistence, RLS, rate-limit, security headers belum selesai. |
| Fase 6 — Public release | Belum dimulai | Deployment, HTTPS, production env, uji silang production, SOP, backup/restore, dan soft launch belum dilakukan. |
| Skin visual navy 3D | Ditunda | Dikerjakan setelah fungsi/data regional stabil. |

## Fitur yang sudah selesai dan terbukti

### Aplikasi sekolah

- Upload/parser BKU dan BHP.
- Editor BKU/BHP.
- ARKAS.
- Engine sheet turunan: PAJAK, RO, REKAP SEMESTER, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP.
- Export Excel/PDF/template lengkap secara lokal.
- Login username/password dan Google OAuth sesuai konfigurasi.
- Resolver periode serta kontrak dataset.

### Regional

- Scope master `kabupaten → kecamatan → schools`.
- Admin Kecamatan dibatasi SD/SDN Negeri dalam kecamatannya.
- Admin Kabupaten dibatasi SD/SDN Negeri dan SMP Negeri dalam kabupatennya.
- Query Supabase Kabupaten memakai batch untuk menghindari URL REST terlalu panjang.
- Urutan sekolah rekap mengikuti `source_row` master.
- REKAP SEMESTER dan REKAP BELANJA memakai satu filter bersama.
- Filter mengenali header `Kecamatan`, `Kec`, dan `Kec.`.
- Uji live `purwadadi`: 39 sekolah pada kedua rekap, terdiri dari 35 SD dan 4 SMP, seluruhnya Kecamatan Purwadadi.
- Admin Kabupaten live terverifikasi melalui `/api/auth/me` dan endpoint regional utama.

## Test baseline

Semua test berikut selesai dengan `FAILED=0` pada pemeriksaan 2026-08-28:

```text
verify-authorization
 test-regional-scope
test-isolation
verify-pajak-original
test-phase3a
test-transaction-adapter
test-period-resolver
test-lifetime-quota
test-regional-upload
test-phase3b-sql
verify-regional-empty
```

Peringatan DOMMatrix/ImageData/Path2D yang muncul saat `test-isolation` adalah peringatan runtime PDF; test tetap PASS.

## Belum disentuh atau belum selesai

1. Golden test engine berbasis workbook referensi.
2. Workflow berjenjang: Admin Kecamatan verifikasi/teruskan, Admin Kabupaten menerima data yang diteruskan.
3. Audit menyeluruh untuk login, upload, edit transaksi, master, akun, dan export.
4. Backup/restore database terjadwal dan teruji.
5. Session persistence setelah restart server.
6. RLS/security final, rate-limit, security headers, dan production hardening.
7. DB-first penuh untuk edit manual, payload, dan export.
8. Skin visual navy 3D.
9. Deployment/public release.

## Tahap berikutnya

### Tahap A — Kunci baseline regional

- Jangan mengubah fitur lulus tanpa regression test.
- Buat test kontrak Admin Kecamatan dan Admin Kabupaten.
- Pertahankan urutan master `source_row` dan filter bersama rekap.

### Tahap B — Finalisasi Authorization Firewall

- Audit semua endpoint berdasarkan matriks role/scope.
- Audit export agar scope tidak dapat ditentukan client sebagai otoritas.
- Pastikan hanya Super Admin yang dapat menulis master.
- Tambahkan test silang role untuk route sensitif.

### Tahap C — Workflow berjenjang

- Definisikan transisi `SYNCED → VERIFIED → LOCKED`.
- Tambahkan route/UI verifikasi dan teruskan Admin Kecamatan.
- Batasi Admin Kabupaten pada data yang sudah diteruskan sesuai keputusan bisnis.
- Konsistenkan status `BELUM SINKRON`, `VALID`, `SELISIH`, dan `PERLU REVIEW`.

### Tahap D — Golden test

Bandingkan output engine dengan workbook referensi untuk BKU, PAJAK, RO, Rekap Semester, Rekap Belanja, BA Rekon, LAM, SPTJM, dan BHP.

## Keputusan dan batasan rilis

- Jangan membuat dashboard final sebelum persistence dan authorization server-side selesai.
- Jangan menjadikan workbook atau `current.xlsx` sebagai database transaksi multi-sekolah.
- Dokumen BA/LAM/SPTJM adalah dokumen satu sekolah terpilih.
- Struktur/header/layout template harus dipertahankan saat data dinolkan.
- Folder `_private` tidak termasuk area pembersihan.
- Project belum boleh soft launch sebelum persistence, scope semua query/export, golden test, audit, backup/restore, session persistence, RLS/security, dan uji silang role selesai.

---

# RIWAYAT STATUS LAMA — SNAPSHOT SEBELUM 2026-08-28

## Sumber dan tanggal

Bagian ini menggabungkan isi penting `PROJECT-STATUS.md` lama. Dokumen lama dibuat sebagai sumber status sebelum perbaikan regional terbaru dan sekarang dianggap **historis**, bukan sumber keputusan aktif.

## Klaim status lama yang masih berlaku

- Project berstatus pilot/fondasi aktif dan belum public-ready.
- Aplikasi sekolah memiliki parser, editor, engine sheet turunan, UI utama, login, export, dan fondasi role/wilayah.
- Resolver periode resmi selesai.
- Kuota Free/Pro masih fondasi lokal dan belum diaktifkan live.
- Fase 3C golden test belum dikerjakan.
- Fase 5 audit/backup/hardening masih sebagian.
- Fase 6 deployment/public release belum dimulai.
- Skin visual navy 3D ditunda sampai fungsi/data stabil.

## Klaim lama yang sudah diperbarui oleh implementasi sekarang

| Klaim historis | Status setelah pemeriksaan 2026-08-28 |
|---|---|
| Workflow Admin Kecamatan masih sekadar diaudit dan belum menjadi sumber regional final | Workflow regional sudah berjalan untuk pilot; Admin Kabupaten live dapat membaca scope, rekap, BKU/BHP, dan data tersinkron. Workflow berjenjang tetap belum final. |
| Query regional belum aman untuk scope Kabupaten besar | Sudah diperbaiki dengan batching query Supabase dan commit `faea5b7`. |
| Rekap regional diurutkan berdasarkan nama sekolah | Sudah diperbaiki; urutan mengikuti `source_row` master. |
| Filter hanya tersedia di REKAP SEMESTER | Sudah diperbaiki; filter dibagikan ke REKAP BELANJA dan mengenali `Kecamatan`/`Kec`/`Kec.`. |
| Sync live masih diblokir oleh schema/kolom lama | Test persistence dan alur live terbaru menunjukkan route/server sudah berjalan; migration/grant tetap harus diverifikasi per environment production. |
| Route produksi belum memanggil adapter dataset | Route regional dan persistence saat ini sudah memanggil adapter Supabase; status DB-first penuh tetap belum selesai. |
| Authorization hanya guard dasar | Guard role/scope utama sudah ada; audit menyeluruh dan hardening final masih terbuka. |

## Roadmap lama yang tetap menjadi tujuan

1. Stabilisasi dan keamanan dasar.
2. Fondasi database.
3. Model akun multi-level dan scope.
4. Migrasi transaksi ke persistence database.
5. Dashboard regional.
6. Audit, backup, hardening.
7. Deployment dan public release.

Roadmap tersebut sekarang harus dibaca bersama tabel **STATUS SEKARANG** di atas. Bila ada perbedaan, status bertanggal 2026-08-28 menjadi acuan.

## Dokumen historis yang telah digabung

- `PROJECT-STATUS.md` — status project sebelum snapshot terbaru.
- `PROJECT-STATUS-AKTUAL-2026-08-28.md` — snapshot antara sebelum digabungkan ke dokumen ini.
- `ANALISIS-RILIS-STATUS-TERKINI.md` dan `Kondisi aplikasi sekarang.txt` — baseline/analisis lama; bukan status aktif.

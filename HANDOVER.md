# HANDOVER — BOSP PDF Mapper

> Dokumen operasional untuk melanjutkan project dari akun atau chat baru.
> Sumber status tunggal: `PROJECT-STATUS-AKTUAL.md`.
> Workspace: `D:\tes`.

## Posisi project saat ini — 2026-08-28

Project berada pada **pilot internal**. Fase 3B sudah terhubung secara lokal dan terbukti melalui test; fondasi Fase 2A serta workflow regional Fase 4 sudah sebagian berjalan. Project **belum public-ready**.

Baseline:

```text
Branch : master
HEAD   : faea5b7 fix: batch regional queries and share recap filter
URL    : http://localhost:3000
```

Urutan kerja berikutnya:

```text
1. Kunci baseline dan regression test regional
2. Finalisasi Authorization Firewall
3. Selesaikan alur berjenjang Admin Kecamatan → Admin Kabupaten
4. Buat golden test engine terhadap workbook referensi
5. Audit, backup, hardening
6. Baru siapkan deployment/public release
```

Jangan mulai dari skin visual atau deployment publik sebelum persistence, authorization, dan workflow regional stabil.

## Keputusan alur sinkronisasi dan periode — dikunci 2026-08-28

```text
Sekolah upload PDF
  → hanya staging web/session sekolah
  → hasil render/mapping tetap bisa dilihat dan diunduh
  → klik Sinkron
  → cocokkan dengan periode admin
  → tolak jika periode berbeda
  → simpan data yang valid sesuai periode admin
  → Admin Kecamatan menerima data sinkron pada periode yang sama
  → Admin Kecamatan klik Sinkron/teruskan
  → Admin Kabupaten memvalidasi menjadi VERIFIED atau LOCKED
```

Aturan penting:

- Upload PDF sekolah tidak dibatasi tahun/periode.
- Upload sebelum Sinkron tidak dipublikasikan ke admin; hanya disimpan di web/session sekolah.
- Sekolah tetap dapat melihat dan mengunduh hasil render/mapping.
- Validasi periode dilakukan saat Sinkron.
- Periode ditentukan oleh periode aktif Admin Kecamatan/Admin Kabupaten.
- Data dengan periode berbeda wajib ditolak saat Sinkron.
- Workbook referensi hanya sample struktur/layout, bukan sumber tahun aplikasi.

## Yang sudah tersedia

### Akun dan wilayah

- Login username/password dan Google OAuth sesuai konfigurasi.
- Master relasional `kabupaten → kecamatan → schools`.
- Admin Kecamatan dibatasi sekolah SD/SDN Negeri dalam kecamatannya.
- Admin Kabupaten dibatasi SD/SDN Negeri dan SMP Negeri dalam kabupatennya.
- Guard role/scope utama tersedia di server.

### Aplikasi sekolah

- Upload dan parser PDF BKU/BHP.
- Editor BKU/BHP dan ARKAS.
- Sheet turunan PAJAK, RO, REKAP SEMESTER, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, dan BHP.
- Export Excel/PDF/template lengkap secara lokal.
- Resolver periode dan kontrak dataset tersedia.

### Regional terbaru

- Query Supabase regional dipecah menjadi batch agar scope Kabupaten tidak menghasilkan URL REST terlalu panjang.
- Urutan sekolah rekap mengikuti `source_row` master.
- Filter yang sama dibagikan antara REKAP SEMESTER dan REKAP BELANJA.
- Filter mengenali header `Kecamatan`, `Kec`, dan `Kec.`.
- Uji live `purwadadi` menghasilkan 39 sekolah pada kedua rekap: 35 SD dan 4 SMP, semuanya Kecamatan Purwadadi.
- Admin Kabupaten live berhasil membaca scope sekolah dan data tersinkron.

## Yang masih parsial atau belum selesai

- Fase 2A: guard utama sudah ada, tetapi audit semua endpoint/export dan hardening produksi belum selesai.
- Fase 3B: persistence BKU/BHP dan RPC sudah terhubung; sistem belum sepenuhnya DB-first untuk edit manual, payload, dan seluruh export.
- Session masih berada di memory process; belum persisten setelah restart.
- `localStorage`, `payloadStore`, dan `current.xlsx` masih berperan dalam pilot.
- Workflow bisnis `SYNCED → VERIFIED → LOCKED` belum lengkap sebagai alur verifikasi Kecamatan → Kabupaten.
- Golden test engine terhadap workbook referensi belum dibuat.
- Audit transaksi/export, backup/restore, RLS, rate-limit, security headers, dan production hardening belum selesai.
- Skin visual navy 3D ditunda.
- Deployment/public release belum dimulai.

## Test baseline

Test inti terakhir dijalankan dengan hasil `FAILED=0`:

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

Peringatan DOMMatrix pada `test-isolation` berasal dari runtime PDF dan bukan kegagalan test.

## File inti

- `server.js` — auth, session, API, guard, scope, orchestration.
- `lib/parser.js` — parser PDF BKU/BHP.
- `lib/engine.js` — kalkulasi sheet turunan.
- `lib/xlsx-ops.js` — operasi XLSX.
- `lib/exporter.js` — export.
- `lib/supabase.js` — adapter Supabase dan query regional.
- `public/app.js` — state, viewer, editor, filter, localStorage UI.
- `public/style.css` — layout/style visual.
- `supabase/` — schema dan migration SQL.
- `PROJECT-STATUS-AKTUAL.md` — status tunggal proyek.

## Aturan aman

- Jangan menampilkan secret `.env`, password, token OAuth, atau credential admin.
- Jangan menjadikan workbook atau `current.xlsx` sebagai database transaksi multi-sekolah.
- Jangan mengubah database/Supabase tanpa rencana rollback.
- Jangan menghapus struktur/header/layout saat hanya data dinamis yang perlu dibersihkan.
- Jangan membuat dashboard final sebelum persistence dan authorization server-side selesai.
- Folder `_private` bersifat terlindungi dan tidak boleh disentuh tanpa instruksi eksplisit.

## Quick start

```powershell
cd D:\tes
npm install
npm start
```

Buka `http://localhost:3000`.

## Tahap berikut yang disarankan

Mulai dari audit Authorization Firewall dan test silang role. Setelah itu lanjutkan workflow verifikasi/teruskan Admin Kecamatan → Admin Kabupaten. Jangan memperbaiki tab regional satu per satu tanpa regression test.

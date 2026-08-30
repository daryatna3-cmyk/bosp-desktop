# BOSP PDF Mapper

Aplikasi web lokal untuk memetakan PDF Kertas Kerja BOSP ke template Excel, mengolah BKU/BHP, dan menghasilkan sheet turunan seperti PAJAK, RO, rekap, BA Rekon, LAM BA Rekon, SPTJM, serta export Excel/PDF.

## Status saat ini

Project masih **pilot/fondasi** dan belum public-ready.

Yang sudah kuat:

- Workflow dan tampilan akun sekolah.
- Parser PDF BKU/BHP/ARKAS.
- Editor BKU/BHP/ARKAS.
- Engine sheet turunan.
- Viewer dan export dasar.
- Fondasi login, role, scope wilayah, dan Supabase master.

Yang belum final:

- Persistence BKU/BHP di Supabase.
- Model periode persisten.
- Workflow transaksi Admin Kecamatan/Kabupaten.
- Selector sekolah/periode untuk dokumen regional.
- Golden test engine terhadap workbook referensi.
- Audit transaksi/export, backup/restore, dan hardening produksi.

Baca `PROJECT-STATUS-AKTUAL.md` untuk status resmi dan rencana kerja. Baca `HANDOVER.md` saat melanjutkan dari akun/chat baru.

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

Data runtime saat ini masih memakai kombinasi state browser, store runtime server, dan Excel runtime. Ini adalah batasan pilot; Fase berikutnya adalah memindahkan BKU/BHP ke Supabase.

Artefak Fase 3A sudah tersedia secara lokal dan belum dideploy ke database live:

- `supabase/phase3a-period-dataset.sql` — model periode, dataset, metadata sumber, dan RPC replace atomik.
- `lib/transaction-dataset-contract.js` — validasi periode, tipe/status dataset, transisi status, dan key dataset.
- `lib/supabase.js` — adapter periode/dataset untuk read dan RPC replace atomik.
- `scripts/test-phase3a-model.js` — test model periode/dataset.
- `scripts/test-transaction-adapter.js` — test adapter tanpa credential live.
- `public/periode-resolver.js` — sumber aturan periode resmi dari tanggal BKU+BHP.
- `scripts/test-period-resolver.js` — test Triwulan I-IV, Semester I/II, lintas tahun, dan tanggal invalid.

Migration Fase 3A backward-aware: kolom legacy `periode` dipertahankan, dataset `VERIFIED`/`LOCKED` immutable terhadap replace. Route upload/sync dan multi-file regional sudah dihubungkan ke adapter. Grant tabel sudah diverifikasi; RPC live perlu diperbarui agar row BKU/BHP mengisi `dataset_id`. Jalankan `supabase/phase3b-rpc-fix.sql` sebelum pengujian upload persistence.

Fondasi quota lifetime juga tersedia secara lokal:

- `supabase/lifetime-quota.sql` — semua akun default FREE, 1 upload + 1 unduh seumur hidup; PRO bypass.
- `lib/lifetime-quota-contract.js` — validasi plan/action/counter.
- `scripts/test-lifetime-quota.js` — test Free/Pro tanpa database live.

Migration quota belum dijalankan dan enforcement tetap nonaktif sampai `BOSP_ENFORCE_LIFETIME_QUOTA=true` disetel setelah verifikasi. Route upload Admin Kecamatan untuk multi-file juga belum dibuat; saat ini upload PDF masih khusus akun sekolah.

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

Workbook memakai banyak formula `SUMIFS`, `VLOOKUP`, referensi antar-sheet, subtotal, dan formula sisa pajak/saldo. Laporan perbandingan dengan aplikasi ada di `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md`.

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

Sumber: `ANALISIS-STYLE-REFERENSI-ARKAS.md`.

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
| POST | `/api/sheet/:name/save` | Simpan master terbatas Super Admin |
| POST | `/api/export-excel` | Export Excel |
| POST | `/api/export-pdf` | Export PDF |
| POST | `/api/export-full` | Export template lengkap |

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

# HANDOVER — BOSP PDF Mapper

Dokumen ini adalah panduan singkat untuk melanjutkan project dari akun/chat baru. Untuk status resmi dan urutan fase, baca `PROJECT-STATUS.md` terlebih dahulu.

## Posisi project sekarang

BOSP PDF Mapper saat ini terutama sudah membangun **workflow dan tampilan akun sekolah**:

- Upload PDF BKU/BHP.
- Parsing dan mapping transaksi.
- Editor BKU/BHP.
- Engine sheet turunan.
- Tab PAJAK, RO, Rekap, BA Rekon, LAM BA RekON, SPTJM, BHP, ARKAS.
- Export Excel/PDF/template lengkap.
- Login dan fondasi role/wilayah.

Akun Admin Kecamatan sudah dapat login dan memiliki fondasi scope wilayah, tetapi workflow transaksi regional **belum menjadi produk final**. Jangan menganggap tampilan regional saat ini setara dengan workbook referensi.

## Sumber kebenaran dokumen

Gunakan dokumen dengan urutan berikut:

1. `PROJECT-STATUS.md` — status, fase aktif, keputusan, blocker.
2. `HANDOVER.md` — panduan operasional dan keputusan teknis penting.
3. `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md` — gap terperinci workbook vs Admin Kecamatan.
4. `ANALISIS-STYLE-REFERENSI-ARKAS.md` — referensi visual, bukan status implementasi.
5. `ANALISIS-RILIS-STATUS-TERKINI.md` — analisis rilis/hardening historis.

## ROADMAP EKSEKUSI — urutan langkah (25-08-2026)

Kerjakan berurutan dari 1 sampai 8. Detail bukti: `AUDIT-PROJECT-2026-08-25.md` dan `REPORT-CEK-BLANK-SCREEN.md`.

1. ✅ **Perbaiki schema Supabase live** — selesai 25-08-2026: `supabase/phase3b-schema-fix.sql` dijalankan di SQL Editor (tambah kolom `kode_kegiatan`, `nomor_bukti`, `id_barang`; idempoten). Tanpa ini, tombol Sinkron sekolah error 500 dan tidak ada data yang ter-publish.
2. ✅ **Jalankan ulang `node scripts/test-isolation.js`** — selesai 25-08-2026: **SEMUA PASS (19/19, EXIT 0)**. Alur Sinkron → persist Supabase → baca balik berfungsi, isolasi data antar sekolah aman.
3. ✅ **Perbarui `PROJECT-STATUS.md`** — selesai 25-08-2026: klaim tes isolasi kini akurat (lulus), blocker lama (grant) ditandai selesai, blocker kolom hilang ditandai beres.
4. ✅ **Selesaikan `verify-admins.js`** — selesai 25-08-2026: keputusan pemilik (Super Admin sengaja ter-link Google) → kriteria script diubah agar `google_email` sah untuk `SUPER_ADMIN`; check hijau (EXIT 0, 32 akun).

5. ✅ **Renderer Admin Kecamatan berbasis master rows** — selesai 25-08-2026: `REKAP SEMESTER` dan `REKAP BELANJA` wajib menampilkan semua sekolah dalam scope, urut nama sekolah, lalu overlay nilai hanya untuk NPSN yang sudah `SYNCED`; sekolah belum sinkron tetap tampil 0/kosong bahkan saat belum ada satupun payload sinkron. `RO` memakai blok kode rekening per sekolah agar tidak tertimpa. Acuan struktur: `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx`. `verify-regional-empty-state.js` dan regresi isolasi lulus.

6. ✅ **RO layar ringan + blank guard** — selesai 26-08-2026: RO regional memakai dropdown sekolah tersinkron seperti BA REKON/LAM/SPTJM dan hanya merender satu NPSN terpilih. Sekolah belum sinkron tidak masuk selector. Endpoint download tidak diubah. Fetch viewer memiliki timeout 45 detik; jika request gagal/timeout, HTML viewer sebelumnya dipulihkan agar tidak menjadi blank.
7. ✅ **Layout editor Admin Kecamatan BKU/BHP dikembalikan ke pola akun sekolah** — selesai 26-08-2026: jangan buat viewer baru untuk BKU/BHP. Panel editor yang sama dipakai; Admin Kecamatan memilih sekolah tersinkron, payload server dimuat ke tabel editor, dan `Ganti PDF` tetap dipakai untuk koreksi satu sekolah terpilih melalui route staging `/api/admin/region/upload-correction`. Sinkron baru menyimpan koreksi. CSS yang sebelumnya menutupi viewer sudah diperbaiki; viewer tetap dipakai untuk PAJAK/REKAP/RO/dokumen.
6. ✅ **Viewer regional detail + dokumen per sekolah** — selesai 25-08-2026: BKU/BHP regional membaca seluruh transaksi dataset SYNCED; PAJAK/RO memakai `computeEngine` yang sama dengan akun sekolah; BA REKON, LAM BA REKON, SPTJM menyediakan pilihan sekolah tersinkron dan memakai override engine lengkap per NPSN. Jangan kembali ke renderer hardcoded terpisah.
5. **Uji nyata sinkron sekolah (disarankan)** — pakai akun uji: upload PDF → cek semua tab → klik Sinkron → cek data muncul di viewer Admin Kecamatan & Super Admin.
6. **Fase 4 — alur berjenjang kecamatan→kabupaten** (belum dikerjakan, butuh keputusan desain): (a) manfaatkan kolom `status` di `transaction_datasets` (DRAFT/SYNCED/VERIFIED/LOCKED) untuk verifikasi, (b) route + UI "verifikasi & teruskan" Admin Kecamatan, (c) gerbang agar Admin Kabupaten hanya melihat data yang diteruskan, (d) UI Admin Kabupaten. Rencana alur lengkap: `PROJECT-STATUS.md` §"Rencana alur sinkronisasi berjenjang".
7. **Commit bertahap** — hanya setelah test-isolation hijau: (a) fix blank viewer (`public/app.js`) + `REPORT-CEK-BLANK-SCREEN.md`, (b) fase 3B persistence + `supabase/phase3b-schema-fix.sql` + `AUDIT-PROJECT-2026-08-25.md`, (c) sisanya (dokumen, verify-admins). Jangan commit kondisi merah.
8. **Rutinitas** — setelah migrasi email admin selesai: hapus `_private/admin-temporary-credentials.txt`; bersihkan sampah; backup Supabase berkala.

## Langkah berikutnya yang benar

> Catatan: isi bagian ini adalah catatan desain fase 3A/3B (historis). Untuk urutan eksekusi terkini, lihat **ROADMAP EKSEKUSI** di atas.
 Resolver periode resmi juga sudah selesai dan dipakai lintas engine/frontend/exporter/server key. Route upload/sync sekolah dan route multi-file Admin Kecamatan sudah dihubungkan secara lokal ke adapter. Persistence live tertahan grant Supabase; jalankan `supabase/phase3b-deploy-grants.sql` terlebih dahulu. Fondasi quota Free/Pro juga sudah dibuat lokal tetapi belum aktif live. Aturan final: semua akun default FREE, 1x upload dan 1x unduh seumur hidup tanpa reset; PRO bypass. Enforcement baru aktif setelah migration quota deploy dan `BOSP_ENFORCE_LIFETIME_QUOTA=true`. Jangan langsung memperbaiki setiap tab regional secara terpisah.

### 1. Model periode

Tetapkan:

```text
periode_id
tahun_anggaran
semester
status_dataset
```

Semua BKU/BHP wajib terkait dengan:

```text
school_id + periode_id
```

Tambahkan metadata sumber:

```text
source_filename
source_hash
uploaded_by
uploaded_at
parser_version
```

### 2. Persistence BKU/BHP

Target alur:

```text
Upload sekolah
  → parse PDF
  → validasi NPSN/session/periode
  → simpan atomik ke Supabase
  → dataset SYNCED
  → rekap/engine membaca DB
```

Jangan memakai localStorage, Map runtime, atau `current.xlsx` sebagai database transaksi multi-sekolah.

### 3. Golden test workbook

Workbook referensi `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` memiliki 11 sheet formula. Buat fixture pembanding sebelum mengubah engine:

- BKU/saldo.
- PAJAK.
- RO per NPSN/kode rekening.
- Rekap Semester.
- Rekap Belanja.
- BA Rekon.
- LAM BA Rekon.
- SPTJM.
- BHP.

### 4. Workflow Admin Kecamatan

Setelah persistence stabil:

- Tampilkan daftar sekolah sesuai scope server-side.
- Tambahkan selector sekolah dan periode untuk BA Rekon, LAM BA Rekon, dan SPTJM.
- Tampilkan status sinkronisasi dan validasi.
- Gunakan transaksi DB untuk RO/PAJAK/rekap/BHP.
- Export berdasarkan role + scope + periode.

## Aturan scope role

- Sekolah: hanya `school_id` sendiri.
- Admin Kecamatan: hanya sekolah SD/SDN Negeri dalam `kecamatan_id` akun.
- Admin Kabupaten: hanya sekolah SD/SDN Negeri dan SMP Negeri dalam `kabupaten_id` akun.
- Super Admin: master dan fungsi sistem sesuai kebijakan.
- Jangan menerima NPSN/kecamatan dari frontend sebagai otoritas; server menurunkan scope dari session/database.

## Struktur workbook yang harus dipertahankan

Workbook referensi adalah sistem formula, bukan tabel biasa:

```text
Daftar Sekolah + Kode Rekening
  → BKU
  → PAJAK / RO / Rekap Semester / Rekap Belanja
  → BA Rekon / LAM BA Rekon / SPTJM
  → BHP
```

Hal penting:

- `RO` dihitung per NPSN + kode rekening.
- `Rekap Belanja` memakai agregasi RO dan komponen BBJ/BMM/BMA.
- `PAJAK` memiliki pajak dipungut, disetor, NTPN/NTB, dan sisa formula.
- `BA_Rekon`, `Lamp.BA_Rekon`, dan `SPTJM` adalah dokumen sekolah terpilih.
- `BHP` adalah transaksi detail besar dan perlu persistence, bukan hanya viewer template.

## Keputusan UI dan referensi ARKAS

Sumber: `ANALISIS-STYLE-REFERENSI-ARKAS.md`.

Referensi visual hanya dipakai setelah fungsi/data stabil. Targetnya:

- Navy gelap berlapis.
- Blue royal dan cyan highlight.
- Card gradient dengan border, bevel, inner highlight, dan shadow 3D.
- Tombol biru/hijau glossy; tombol outline navy; tombol destruktif tetap merah.
- Header tabel royal blue, body navy/blue zebra, grid tipis, hover/focus jelas.
- Sidebar/topbar navy gradient dan active nav royal blue glow.
- Warna kategori ARKAS tetap pink `#F4CCCC`, hijau `#D9EAD3`, kuning `#FFF2CC` dengan kontras dark theme.

Batasan visual:

- Skin global direncanakan hanya di `public/style.css`.
- Jangan mengubah parser, API, state, data, upload, pagination, export, ID HTML, urutan menu, atau ukuran layout.
- Skin 3D global masih ditunda.

## File inti

- `server.js` — auth, session, API, scope, orchestration.
- `lib/parser.js` — parser PDF BKU/BHP.
- `lib/engine.js` — kalkulasi sheet turunan.
- `lib/xlsx-ops.js` — baca/tulis XLSX level XML.
- `lib/exporter.js` — export Excel/PDF.
- `lib/supabase.js` — adapter Supabase.
- `public/index.html` — markup UI.
- `public/app.js` — state, upload, viewer, editor, localStorage.
- `public/style.css` — layout/style visual.
- `supabase/schema.sql` — schema database fase awal.
- `supabase/phase3a-period-dataset.sql` — migration periode/dataset lokal, belum dijalankan live.
- `lib/transaction-dataset-contract.js` — kontrak validasi periode/status dataset dan normalisasi rows.
- `lib/supabase.js` — adapter periode/dataset sudah tersedia; route produksi belum memanggilnya.
- `scripts/test-phase3a-model.js` — test model Fase 3A.
- `scripts/test-transaction-adapter.js` — test adapter tanpa koneksi live.
- `public/periode-resolver.js` — resolver tanggal resmi Triwulan/Semester.
- `scripts/test-period-resolver.js` — test batas periode dan lintas tahun.
- `supabase/lifetime-quota.sql` — migration quota Free/Pro lifetime, belum dijalankan live.
- `lib/lifetime-quota-contract.js` — kontrak paket dan pemakaian quota.
- `scripts/test-lifetime-quota.js` — test quota Free/Pro.
- `AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md` — hasil audit read-only.

## Quick start

```powershell
cd D:\tes
npm install
npm start
```

Buka `http://localhost:3000`.

Jika port 3000 terisi, ikuti prosedur aman:

```powershell
netstat -ano | Select-String ':3000'
taskkill /PID <PID> /F
netstat -ano | Select-String ':3000'
npm start
```

Pastikan port benar-benar bebas sebelum start ulang.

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

E2E authenticated hanya memakai environment variable lokal dan tidak boleh menulis credential ke source.

## Larangan operasional

- Jangan menampilkan secret `.env`, password, token OAuth, atau credential admin di dokumen.
- Jangan mengubah `template/current.xlsx` atau Supabase tanpa permintaan eksplisit dan rencana rollback.
- Jangan menghapus file project secara permanen.
- Jangan menganggap data template sebagai transaksi sekolah yang sudah sinkron.
- Jangan menghapus struktur/header/layout ketika yang perlu dibersihkan hanya data dinamis.
- Jangan membuat dashboard final sebelum persistence dan authorization server-side selesai.

## Status terakhir

Status resmi, blocker, fase aktif, dan acceptance criteria ada di `PROJECT-STATUS.md`. Setelah perubahan penting, perbarui hanya dokumen utama tersebut agar tidak muncul beberapa status yang saling bertentangan.

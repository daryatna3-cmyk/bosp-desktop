# Audit Admin Download — 2026-09-08

## Scope

Audit implementasi tiga tombol pada tab **UNDUH**, mode cakupan export admin, preservasi jalur akun sekolah, dan pemakaian workbook referensi untuk **Template Lengkap**.

## Keputusan yang dikunci

| Role | Mode yang tersedia |
|---|---|
| `ADMIN_KECAMATAN` | Per Sekolah, 1 Kecamatan |
| `ADMIN_KABUPATEN` | 1 Kecamatan, 1 Kabupaten |
| `SUPER_ADMIN` | Per Sekolah, 1 Kecamatan, 1 Kabupaten |
| `SEKOLAH` / `USER` | Jalur sekolah lama, tanpa mode picker admin |

Semua role tetap memiliki tiga tombol di tab UNDUH:

1. Unduh Excel
2. Unduh PDF
3. Unduh Template Lengkap

Untuk role admin, ketiga tombol membuka mode picker terlebih dahulu. Download baru dijalankan setelah mode dan cakupan dipilih.

## Implementasi

- Route admin baru:
  - `GET /api/admin/export-options`
  - `POST /api/admin/export-excel`
  - `POST /api/admin/export-pdf`
  - `POST /api/admin/export-full`
- Scope diputuskan server-side dari role admin dan daftar sekolah regional.
- `export-full` admin menggunakan workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` sebagai basis struktur 11 sheet.
- Daftar sekolah terpilih ikut diteruskan ke exporter sehingga sheet rekap dan daftar sekolah tidak kosong pada export admin.
- Tombol Excel/PDF di editor BKU/BHP disembunyikan untuk admin.
- Jalur ARKAS tetap terpisah dan tombol download-nya tetap tersedia.

## Preservasi akun sekolah

Route lama tidak diubah:

- `POST /api/export-excel` → `requireSchoolPayloadSelf`
- `POST /api/export-pdf` → `requireSchoolPayloadSelf`
- `POST /api/export-full` → `requireSchoolPayloadSelf`
- `POST /api/export-arkas` → `requireSchoolPayloadSelf`

Akun sekolah tidak membuka mode picker admin dan tetap mengunduh melalui jalur lama.

## Bukti verifikasi

### Syntax dan contract

PASS:

- `server.js`
- `public/app.js`
- `lib/admin-exporter.js`
- Admin export contract
- Regional scope
- Authorization
- DB-first
- Download metadata
- Download XML
- Formula safety
- Download PAJAK
- Document metadata
- Security hardening
- School hydration
- History summary
- History cross-tab

### Browser

PASS pada instance code terbaru `http://localhost:3100` untuk:

- Admin Kecamatan: tiga tombol, mode Per Sekolah + 1 Kecamatan, picker sebelum download.
- Admin Kabupaten: tiga tombol, mode 1 Kecamatan + 1 Kabupaten, picker sebelum download.
- Admin Kecamatan/Kabupaten: tombol Excel/PDF editor BKU/BHP tersembunyi.
- Admin Kecamatan/Kabupaten: tombol download Excel ARKAS tetap tampil.
- Akun sekolah: tiga tombol tetap tampil, tanpa picker admin; tombol editor BKU tetap tampil; ARKAS memakai route lama.

### Belum terverifikasi live

- Super Admin belum dapat login pada sesi audit karena kredensial tidak tersedia. Matriks Super Admin sudah diverifikasi dari implementasi server dan contract test, tetapi belum melalui klik UI akun live.
- File export aktual tidak diunduh saat audit browser untuk menghindari konsumsi kuota download; exporter admin sudah lulus smoke test sintetis dan menghasilkan workbook 11 sheet dengan baris BKU.

## Status

**COMMITTED pada `f356b29` — implementasi dan focused verification PASS; live Super Admin verification masih pending.**

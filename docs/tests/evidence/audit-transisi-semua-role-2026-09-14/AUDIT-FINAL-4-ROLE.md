# AUDIT FINAL — Transisi Viewport 4 Role (READ-ONLY)

- **Tanggal:** 2026-09-14
- **Target:** http://localhost:3000 — Aplikasi Kertas Kerja BOSP 2026
- **Mode:** READ-ONLY ketat (tanpa upload, sync, ubah periode, submit, hapus data)
- **Tinggi viewport uji:** 900 px (semua role kecuali catatan Admin Kecamatan: 1080 px)
- **Urutan turun:** 1920 → 1680 → 1440 → 1280 → 1100 → 1024 → 900 → 768 → 640 → 480 → 375
- **Urutan naik:** 480 → 640 → 768 → 900 → 1024 → 1280 → 1440 → 1680 → 1920
- **Dokumen ini menggantikan** `REPORT.md` yang masih berstatus PARTIAL (hanya 1 role).

## 1. Status per role

| Role | Akun | Status | Modul diuji |
|---|---|---|---|
| **ADMIN KECAMATAN** (Purwadadi) | sesi aktif saat audit | ✅ AUDITED | BKU |
| **SEKOLAH** (SD NEGERI BALEWINAYA, NPSN 20232585) | sesi aktif saat audit | ✅ AUDITED | BKU, BHP, PAJAK |
| **ADMIN KABUPATEN** (Kabupaten Subang) | `kab.subang@domain.com` | ✅ AUDITED | BKU, PAJAK |
| **SUPER ADMIN** (Wilayah kecamatan) | `nextsstudio2026@gmail.com` | ✅ AUDITED | BKU, PAJAK |

Catatan perpindahan role: perpindahan dilakukan lewat menu ikon user → `Keluar` → `Login dengan Google` → akun tersimpan Chrome dipilih otomatis (tanpa password/2FA). Tidak ada data yang diubah.

## 2. Ringkasan angka kunci

### 2.1 BKU — 10 kolom, `table-layout: fixed`, inline `width: 1582px`

Judul kolom identik di semua role dan semua viewport:
`NO | NPSN | TANGGAL | KODE KEGIATAN | KODE REKENING | NOMOR BUKTI | URAIAN | PENERIMAAN | PENGELUARAN | SALDO`

| Viewport | wrapper clientWidth | inline width | rect.width tabel | overflow wrapper |
|---:|---:|---|---:|---:|
| 1920 | 1582 | 1582px | 1582 | 0 |
| 1680 | 1342 | 1582px | 1582 | 240 |
| 1440 | 1102 | 1582px | 1582 | 480 |
| 1280 | 942 | 1582px | 1582 | 640 |
| 1100 | 778 | 1582px | 1582 | 804 |
| 1024 | 702 | 1582px | 1582 | 880 |
| 900 | 802 | 1582px | 1582 | 780 |
| 768 | 670 | 1582px | 1582 | 912 |
| 640 | 542 | 1582px | 1582 | 1040 |
| 480 | 454 | 1582px | 1582 | 1128 |
| 375 | 349 | 1582px | 1582 | 1233 |

Angka ini **sama untuk keempat role** (Admin Kecamatan, Sekolah, Admin Kabupaten, Super Admin) — 309 baris data.

### 2.2 Tabel lebar (PAJAK) — `table-layout: auto`, tanpa inline width

| Role | Kolom | Baris | rect.width | overflow @1920 | overflow @375 |
|---|---:|---:|---:|---:|---:|
| Sekolah | 11 | 2 | 3409,06 | 1827 | 3060 |
| Admin Kabupaten | 11 | 1.489 | 3982 | 2400 | 3633 |
| Super Admin | 11 | 1.491 | 3982 | 2400 | 3633 |

Lebar tabel PAJAK konstan di semua viewport; yang berubah hanya `clientWidth` wrapper, sehingga overflow internal bertambah saat viewport mengecil.

### 2.3 BHP (khusus diuji di role Sekolah) — 12 kolom, `auto`, tanpa inline width

| Viewport | rect.width | overflow wrapper |
|---:|---:|---:|
| 1920 | 1582 | 0 |
| 1024 | 1535,61 | 834 |
| 768 | 1535,61 | 866 |
| 375 | 1535,61 | 1187 |

BHP mengikuti 100% container sampai container lebih sempit dari min-content, lalu terkunci di 1535,61 px.

## 3. Kesimpulan lintas role

1. **Tidak ada hysteresis.** Untuk setiap lebar yang diukur dua arah (480, 640, 768, 900, 1024, 1280, 1440, 1680, 1920), seluruh metrik pada jalur NAIK identik dengan jalur TURUN — di keempat role dan semua modul yang diuji.
2. **1920 akhir identik dengan 1920 awal** di keempat role. Tidak ada state layout yang tertinggal setelah viewport dinaikkan kembali.
3. **Overflow horizontal halaman tidak pernah terjadi.** `documentElement.scrollWidth == clientWidth` di semua titik ukur. Seluruh kelebihan lebar diserap `div.table-wrap { overflow-x: auto }`.
4. **Jumlah kolom tidak pernah berubah.** BKU tetap 10 kolom, BHP tetap 12, PAJAK tetap 11 di semua viewport — tidak ada kolom yang dihapus, dilipat, atau di-stack.
5. **Tidak ada perbedaan perilaku struktural antar role.** Angka BKU Admin Kabupaten dan Super Admin identik; angka BKU Sekolah dan Admin Kecamatan juga identik. Perilaku tabel ditentukan komponen tabel, bukan role.
6. **Perbedaan mekanisme antar tabel (bukan antar role):**
   - BKU: `fixed` + inline `1582px` → lebar dipatok nilai tetap.
   - BHP: `auto` → min-content 1535,61 px.
   - PAJAK: `auto` → lebar intrinsik konten (3409,06 px di Sekolah, 3982 px di Kabupaten/Super Admin karena jumlah baris berbeda).
   Konsekuensinya sama: **lebar tabel tidak mengikuti viewport**, pengguna menggeser wrapper.
7. **Sidebar bereaksi, tabel tidak.** Offset x wrapper: 309 px (≥1280) → 301 px (1100–1024) → 81 px (900–640) → 13 px (480–375).

## 4. Catatan yang belum hilang

1. **Ketergantungan mount-state pada BKU.** Nilai inline `1582px` berasal dari lebar container saat halaman dimuat. Halaman yang dimuat pada viewport sempit akan membekukan angka yang lebih kecil. Ini bukan hysteresis jalur turun/naik, tetapi tetap titik yang perlu diketahui.
2. **Perbedaan kecil gap kanan @1920 pada BKU** antara Sekolah/Admin Kecamatan (0 px) dan Admin Kabupaten/Super Admin (29 px), meski `rect.width` dan `wrapper clientWidth` sama-sama 1582. Belum disimpulkan penyebabnya — perlu pengukuran ulang terfokus bila ingin mengubah perilaku ini.
3. **Modul yang belum diuji transisi viewport:** RKAS, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM. Sweep sebelumnya menunjukkan beberapa di antaranya berubah lebar pada akun sekolah (RKAS 1582→1480, LAM BA REKON kolom tengah 401→213→36 px) dan itu **belum diverifikasi ulang** dalam audit ini.
4. **PAJAK sudah overflow sejak 1920** di semua role. Ini konsekuensi isi tabel, bukan cacat transisi.

## 5. Artefak

Laporan per role:
- `REPORT.md` (Admin Kecamatan — versi awal, PARTIAL)
- `sekolah-transisi-report.md` / `.json`
- `kabupaten-report.md` / `.json`
- `superadmin-report.md` / `.json`

Data mentah dan screenshot: `evidence/`
- `kecamatan-bku-*`, `sekolah-*`, `kabupaten-*`, `superadmin-*`

Skrip pengukur: `measure.js`, `sekolah-m2.js`, `sekolah-m3.js`, `evidence/measure2.js`, `evidence/measure3.js`

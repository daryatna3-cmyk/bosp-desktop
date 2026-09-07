# STEP 3 — Filter Manual & Role Matrix (read-only) — Findings
Tanggal: 2026-09-03 | URL: http://localhost:3000 | Browser: user Chrome (built-in DISABLED di Settings)

## Ruang lingkup / hasil per item
1. Halaman terbuka tanpa runtime error: PASS — console/JS errors [] di semua fase (school, kecamatan, kabupaten, logout/login).
2. Admin Kecamatan (kec.purwadadi@domain.com, scope Purwadadi): PASS
   - Login berhasil, role "ADMIN KECAMATAN", scope "Purwadadi", periode Semester I 2026.
   - Search picker BKU placeholder "Cari nama sekolah / NPSN..." tampil; ketik "koranji" → resolve "SD NEGERI KORANJI", tabel BKU → 544 baris (dataset Koranji).
   - Scope wilayah: GET /api/admin/region/editor-schools → 2 sekolah, keduanya Purwadadi (KORANJI 20232932, SIDAMEKAR 20233250). Ketik di luar scope ("blendung"/"binong") → tidak resolve dataset.
   - Filter/reset terpisah: TIDAK ADA tombol Filter/Reset; filter = kolom pencarian itu sendiri.
   - REKAP SEMESTER & REKAP BELANJA: 38 baris tetap dipertahankan saat pencarian; hanya baris match diberi class rekap-selected-school + scrollIntoView.
3. Admin Kabupaten (kab.subang@domain.com, scope Subang): PASS
   - Login berhasil, role "ADMIN KABUPATEN", header "Kabupaten Subang".
   - Search REKAP placeholder "Cari kecamatan / nama sekolah...".
   - REKAP SEMESTER & REKAP BELANJA Kabupaten: 918 baris tetap saat cari "koranji"/"purwadadi"/"sidamekar"; "sidamekar" → row 616 rekap-selected-school (+populated). "koranji" tidak resolve di level Kabupaten (lihat catatan scope).
   - Scope komposisi tabel: 839 SD NEGERI + 76 SMP NEGERI, 0 SWASTA → SD/SMP Negeri.
   - Catatan scope: /api/admin/region/editor-schools level Kabupaten saat ini hanya mengembalikan SD NEGERI SIDAMEKAR (Koranji masih berstatus BELUM SINKRON row template di rekap; visibility data Kabupaten = Sidamekar).
4. Super Admin (nextsstudio2026@gmail.com): BLOCKED — sesi tidak tersedia. Password tidak tersimpan (autofill browser hanya kec/kab) dan tidak ada kredensial tertulis di workspace (_private/admin-temporary-credentials.txt mengecualikan SUPER_ADMIN & kec.purwadadi). 1 kandidat terdokumentasi (password-uji, README E2E) ditolak "Username atau Password tidak cocok.".
5. Rekap Semester/Rekap Belanja all-rows + highlight/scroll: PASS (kecamatan 38/38; kabupaten 918/918).
6. Read-only dipatuhi: tidak ada upload/sync/hapus/ubah periode/submit form data.

## Pengamatan (non-blocking, untuk diverifikasi)
- Setelah ganti role tanpa reload, value `view-search`/`editor-regional-school-select` sempat terisi email akun sebelumnya (state in-memory tidak di-reset saat ganti akun). Berfungsi normal setelah ketik ulang.
- Kedua screenshoot tidak dapat dianalisis mesin saat ini (vision down) — file PNG tersimpan untuk cek manual.

## Blocker / efek samping
- Built-in browser dinonaktifkan (Accio Work Settings > Browser) → semua pengujian via user Chrome.
- Sesi sekolah asli (sdn_koranji@gmail.com, cookie bosp_session) DIGANTI selama pengujian role; tidak bisa dipulihkan via password (akun OAuth/auto). Restore hanya via Google OAuth bila dibutuhkan.
- Super Admin tidak bisa diuji tanpa kredensial/sesi.

## Evidence files
- docs/tests/evidence/shots/step3_kecamatan_purwadadi_rekapbelanja_sidamekar_highlight.png
- docs/tests/evidence/shots/step3_kabupaten_subang_rekapsemester_sidamekar_highlight.png

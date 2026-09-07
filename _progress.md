# Audit Read-Only — KERTAS KERJA BOSP 2026 (http://localhost:3000)

## Status: PAUSED (role context switched mid-audit; LIGHT & viewport belum tuntas untuk role SEKOLAH)

### Ringkasan eksekusi
- Awal sesi (terverifikasi terlihat): **role SEKOLAH — SD NEGERI KORANJI** (topbar sekolah, chip akun "SD", dropdown akun = sdn_koranji@gmail.com, ARKAS NPSN 20232932, Kec. Purwadadi, 331 baris). Tab tunggal user Chrome `tab-vtab-58401016`.
- **DARK (Gelap) desktop 1920×889 — SELESAI & BERSIH (11 tab):** ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH.
  Semua: heading/isi tampil (tidak blank), doc-overflow 0px, 0 elemen straddle viewport, 0 permukaan putih besar (white-fallback) pada dark, 0 masalah kontras (<4.2:1), 0 overlay tersisa.
- Popup aman DARK: menu akun & submenu tema (Gelap aktif) ✓; riwayat (modal dataset: "ARKAS 2026 SD NEGERI KORANJI …SYNCED/Dapat dihapus" + "BHP+BKU"; tombol Hapus TIDAK diklik) ✓; halaman Pengaturan Akun (Ganti Password / Hubungkan Google; tanpa overflow) ✓.
- Tidak bisa diverifikasi: "Review PDF" (klik → tanpa modal/tab/canvas di lingkungan ini; tidak ada aksi destruktif dilakukan); tombol upload = file-picker native (Pilih PDF/Ganti PDF) → dilewati; notifikasi → tak ada popup tampak.
- Console error awal: 0. JS exceptions (errors utility): 0.
- **INSIDEN (BLOCKER):** saat dismiss/eksplorasi popup riwayat, satu klik tak disengaja mengaktifkan dataset level kecamatan; konteks berubah menjadi **ADMIN KECAMATAN kec.purwadadi@domain.com** (persist setelah reload). Data berubah (BKU kosong; ARKAS regional; riwayat hanya folder kecamatan). Konteks sekolah tidak bisa dipulihkan tanpa logout/login → sesuai aturan, TIDAK logout.
- **LIGHT:** hanya sebagian (menu akun/submenu tema di ARKAS+BKU) sempat terekam, TAPI di bawah konteks Admin Kecamatan → TIDAK dianggap valid untuk role sekolah. Toggle tema Terang/Gelap terbukti bekerja (bg 238,241,246 ↔ 5,13,32).
- Viewport tablet/mobile: TIDAK dijalankan di role sekolah yang valid.
- Restorasi: tema kembali GELAP (asli), popup ditutup; tab tetap terbuka di http://localhost:3000/ (konteks Admin Kecamatan, page BHP).

### Artefak
audit-dark-a1..a6.json (valid role SEKOLAH, DARK) • audit-light-a1.json (INVALID — konteks admin kecamatan) • audit-walk.js, probe-walk.js, goto.js, extra.js • _progress.md ini.

### Update 2026-09-07 — tindak lanjut blocker audit lama
- Blocker baris di atas ("Review PDF" tidak bisa diverifikasi; notifikasi tak ada popup) sudah ditindaklanjuti implementasi pada commit `96a03ba`: **panel Notifikasi** (topbar, badge unread, localStorage per scope) dan **Review PDF** (modal viewer + `GET /api/review-pdf` + penyimpanan PDF upload sesi/fallback file project) kini tersedia di kode. Re-audit runtime read-only menyusul (lihat addendum `AUDIT-WEB-STEP7-8-2026-09-06.md`).
- Kesimpulan sweep DARK role SEKOLAH (11 tab bersih) tetap valid. LIGHT serta viewport tablet/mobile untuk role SEKOLAH masih perlu diulang pada konteks sekolah yang benar (bukan Admin Kecamatan) — status tetap PAUSED untuk bagian itu.
- Commit sinkronisasi dokumen terkini: `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-07.md`.

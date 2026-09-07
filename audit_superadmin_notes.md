# Audit Read-Only — SUPER ADMIN (KERTAS KERJA BOSP 2026)

URL http://localhost:3000/ · Tab tab-vtab-58401016 · SPA lokal · Tema akhir: Terang (light)

## Metode perpindahan akun (Admin Kecamatan → SUPER ADMIN)
- Logout UI: menu Akun pengguna → **Keluar** → kembali ke form login. (Bukan Google.)
- Form login: username di-clear lalu ketik `nextsstudio2026@gmail.com`, password lama dikosongkan, klik **Masuk** → autofill Chrome mengisi password. Password TIDAK pernah ditampilkan/disalin.
- Dropdown riwayat akun native Chrome tidak dapat dioperasikan via CDP/a11y (blocker metode dropdown), tetapi login berhasil via autofill → blocker tidak menghalangi hasil.

## Role (terverifikasi terlihat)
- Banner **SUPER ADMIN** · chip akun "SA" · org "Wilayah kecamatan" · menu akun `nextsstudio2026@gmail.com · Wilayah kecamatan` · status "Google tertaut: nextsstudio2026@gmail.com".

## Tema — PASS
- Terang aktif (ls=light, bg rgb(238,241,246)) → Gelap (bg rgb(5,13,32), ls=dark, konten non-blank, overflow 0) → Sistem (ls=system, ikut prefers-color-scheme OS=dark) → **restore Terang** (ls=light, bg terang). Semua via menu akun → Tema.

## Menu akun & submenu Tema — PASS
- Item: Upgrade to Pro · Pengaturan Akun · Tema (submenu Terang/Gelap/Sistem) · Keluar.

## Tab modul (13) — LIGHT, desktop 1920×889, semua overflowX 0 / straddle 0 / non-blank
- ARKAS (heading+tabel) · BKU (tabel, 544 baris) · PAJAK (empty-state "Cari dan pilih sekolah…", bukan blank) · REKAP SEMESTER (tabel) · RO (empty-state terarah) · REKAP BELANJA (tabel) · BA REKON (tabel) · LAM BA REKON (tabel isi besar) · SPTJM (konten dokumen) · BHP (tabel besar) · UNDUH (panel ekspor; tombol tidak diklik) · RESET EMAIL (PENGAJUAN RESET EMAIL; tabel; tanpa aksi) · PENGATURAN (KODE REKENING / DAFTAR SEKOLAH; tombol tulis tidak diklik).
- Catatan: untuk SUPER ADMIN modul PAJAK/RO/REKAP-dokumen menampilkan panduan pilih sekolah saat belum ada konteks — state valid, bukan blank.

## Popup/modal lain
- Popup **Validasi**: N/A — tombol & `.validation-menu-wrap` ada tapi **hidden** di role SUPER ADMIN (dicek di PENGATURAN, BKU, RO).
- Modal **Atur Periode**: N/A — tombol "Atur periode aktif" ber-class hidden (role-scoped); teks periode "Januari s/d Juni 2026" tampil di BKU; tidak dibuka karena trigger tidak tampil (tidak ada Simpan).
- **Notifikasi**: PARTIAL — ikon + badge "3" tampil; klik tidak merender panel apa pun (0 elemen DOM kelas notif*) → isi tak terverifikasi.

## Responsive — PASS (yang dicek; read-only)
- Desktop 1920×889: overflow 0. Tablet 768×1024 (BKU): rail sidebar 64px, tabel muat, overflowX 0. Mobile 390×844 (BKU + PENGATURAN): overflowX 0, straddle 0, konten render (scroll vertikal normal).

## Console — PASS
- 0 console error (level error) · 0 JS exception selama sesi.

## DILARANG (dipatuhi)
- Riwayat data, upload PDF, Sinkron, Validasi, Hapus, Simpan periode/Simpan Perubahan, Ganti Password, download, reset, submit — tidak dibuka/diklik.

## Status: PASS (Notifikasi PARTIAL; Validasi & Atur Periode N/A karena tidak tersedia untuk role SUPER ADMIN — bukan kegagalan)

## Artefak
shots/sa_sweep_1..3.json · shots/sa_gelap_modal_cek.png · shots/sa_tablet_bku_light_768.png · shots/sa_desktop_pengaturan_light_1920.png · _sa_rolling.md · sa_sweep.js

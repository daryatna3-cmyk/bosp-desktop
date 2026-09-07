# Findings — Role Switch + Audit Read-Only (KERTAS KERJA BOSP 2026)

## Scope
Ganti role dari akun aktif via dropdown riwayat username/password browser di FORM LOGIN (BUKAN Google OAuth), lalu audit read-only role baru.

## Hasil Pergantian Akun
- Sebelum: sesi aktif `kec.purwadadi@domain.com` (ADMIN KECAMATAN, Purwadadi) — teridentifikasi dari menu Akun pengguna.
- Tindakan: menu Akun > Keluar → kembali ke form login.
- Metode: fokus field Username pada form login → dropdown akun tersimpan Chrome → terpilih **`kab.subang@domain.com`** (password terisi otomatis oleh browser, tidak pernah ditampilkan/disalin) → klik tombol **Masuk** (bukan "Login dengan Google").
- Sesudah: **ADMIN KABUPATEN — Kabupaten Subang** (`kab.subang@domain.com · Kabupaten Subang`, terlihat di menu Akun & banner). Data berubah konteks: BKU 436 baris (sebelumnya 980), toolbar berisi tombol **Validasi** (pengganti Sinkron).

## Audit Role Baru (semua read-only)
- Tema: aktif **Terang** (`body[data-theme=light]`, `localStorage bosp-theme=light`) → toggle **Gelap** (bg rgb(5,13,32), tersimpan, konten tidak blank) → **dikembalikan ke Terang**.
- Menu akun & submenu Tema: terbuka normal (Terang/Gelap/Sistem), toggle & restore OK.
- Tab modul (11): ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH — semua dirender satu per satu; tidak ada tab blank. Contoh isi: PAJAK tabel penuh (18.896 ch), BHP tabel penuh (19.358 ch), SPTJM/RO/Rekap = dokumen per sekolah (SDN Sidamekar 20233250), UNDUH = panel ekspor. Dikembalikan ke tab BKU.
- Popup/modal aman: dropdown Validasi (Verified/Locked) buka-tutup OK; modal "Atur Periode" buka (tanggal mulai/akhir + Simpan periode) lalu tutup via × tanpa menyimpan; menu akun/tema buka-tutup OK. NOTIFIKASI: tombol diklik, tidak ada konten popup yang dirender (tidak ada elemen DOM popup — kemungkinan daftar kosong). Riwayat data TIDAK dibuka.
- Viewport: desktop 1920×889, tablet 768×1024, mobile 390×844 — **tanpa horizontal overflow** di semua ukuran; konten tetap render.
- Konsol/error: **0 exception JS, 0 console error** selama audit.

## Blocker / Catatan
- Vision (analisis screenshot) tidak tersedia di sesi ini; verifikasi memakai DOM/ARIA snapshot — akurasi tinggi untuk struktur.
- Popup Notifikasi tidak menampilkan apa pun (belum bisa dipastikan kosong vs tidak tersedia untuk role ini).

## Status: PASS

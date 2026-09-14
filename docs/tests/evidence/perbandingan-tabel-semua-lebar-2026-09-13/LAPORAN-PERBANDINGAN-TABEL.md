# Laporan Sapuan Lebar Tabel — Sekolah vs Admin

Tanggal: 2026-09-13 · Aplikasi: http://localhost:3000 (KERTAS KERJA BOSP 2026, lokal)
Metode: viewport di-resize bertahap (tinggi 1080), `window.innerWidth` diverifikasi sama dengan lebar yang diminta pada setiap langkah; tabel diukur lewat `getComputedStyle` + `getBoundingClientRect`.

## STATUS PENGAMBILAN AKUN

| # | Akun | Status | Nama / NPSN |
|---|---|---|---|
| 1 | **AKUN SEKOLAH** | **BERHASIL (lengkap)** | SD NEGERI BALEWINAYA · NPSN **20232585** · `sdn_balewinaya@gmail.com` · Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat |
| 2 | ADMIN KECAMATAN Purwadadi | **TIDAK BERHASIL** | lihat "Akun yang tidak berhasil" |
| 3 | ADMIN KABUPATEN | **TIDAK BERHASIL** | lihat "Akun yang tidak berhasil" |
| 4 | SUPER ADMIN (`nextsstudio2026@gmail.com`) | **TIDAK BERHASIL** | lihat "Akun yang tidak berhasil" |

Hanya akun sekolah yang berhasil disapu penuh. Karena itu seluruh angka di bawah adalah **data akun sekolah**, dan tidak ada pasangan pembanding admin — semua tabel perbandingan sisi admin dikosongkan secara jujur (bukan diisi perkiraan).

## (1) Lebar saat tabel MULAI perlu digeser kiri-kanan (akun sekolah)

Daftar pasangan (lebar, perlu-g eser?):

**bku** — (1920, tidak) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **mulai perlu geser pada 1680**

**bhp** — (1920, tidak) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **mulai perlu geser pada 1680**

**arkas (RKAS)** — (1920, tidak) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **mulai perlu geser pada 1680**

**pajak** — (1920, ya) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **sudah perlu geser bahkan pada 1920** (tabel ±3924 px, wadah 1582 px)

**rekap** — (1920, ya) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **sudah perlu geser pada 1920** (tabel 1589,55 px vs wadah 1582 px — meleset tipis)

**ro** — (1920, tidak) · (1680, tidak) · (1440, tidak) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **mulai perlu geser pada 1280**

**belanja** — (1920, ya) · (1680, ya) · (1440, ya) · (1280, ya) · (1200, ya) · (1100, ya) · (1024, ya) · (960, ya) · (900, ya) · (800, ya) · (768, ya) · (640, ya) · (480, ya) · (375, ya)
→ **sudah perlu geser pada 1920** (tabel 1604,56 px vs wadah 1582 px)

**lam** — (1920, tidak) · (1680, tidak) · (1440, tidak) · (1280, tidak) · (1200, tidak) · (1100, tidak) · (1024, tidak) · (960, tidak) · (900, tidak) · (800, tidak) · (768, tidak) · (640, tidak) · (480, tidak) · (375, tidak)
→ **tidak pernah perlu geser** (3 kolom tetap; tabel 684→319 px)

Ringkas ambang geser (sekolah): `lam` tidak pernah · `ro` di ≤1280 · `bku/bhp/arkas` di ≤1680 · `pajak/rekap/belanja` sudah geser di 1920.

## (2) Lebar tabel berdampingan pada 1920 / 1024 / 640 (px)

| tab | 1920 (sekolah) | 1024 (sekolah) | 640 (sekolah) | selisih 1920→1024 | selisih 1920→640 |
|---|---|---|---|---|---|
| bku | 1582,00 | 1480,00 | 1480,00 | −102,00 | −102,00 |
| bhp | 1582,00 | 1535,61 | 1535,61 | −46,39 | −46,39 |
| arkas | 1582,00 | 1480,00 | 1480,00 | −102,00 | −102,00 |
| pajak | 3923,91 | 3923,91 | 3923,91 | 0,00 | 0,00 |
| rekap | 1589,55 | 1589,55 | 1589,55 | 0,00 | 0,00 |
| ro | 1582,00 | 1001,33 | 1001,33 | −580,67 | −580,67 |
| belanja | 1604,56 | 1604,56 | 1604,56 | 0,00 | 0,00 |
| lam | 684,00 | 592,00 | 496,00 | −92,00 | −188,00 |

Wadah (`.table-wrap`) pada 1920 = 1582 px; 1024 = 702 px; 640 = 542 px.
Kolom admin: **tidak tersedia** (akun tidak berhasil diambil).

## (3) Kolom pertama yang terpotong

**Pada 1024 (sekolah):**

| tab | kolom pertama terpotong | jumlah kolom terlihat terpotong |
|---|---|---|
| bku | NOMOR BUKTI | 4 |
| bhp | ID Barang | 4 |
| arkas | URAIAN | 8 |
| pajak | No. NTPN | 13 |
| rekap | Belanja | 5 |
| ro | NMSKL | 1 |
| belanja | BELANJA | 4 |
| lam | (tidak ada) | 0 |

**Pada 640 (sekolah):**

| tab | kolom pertama terpotong | jumlah kolom terlihat terpotong |
|---|---|---|
| bku | KODE REKENING | 5 |
| bhp | NOMOR BUKTI | 5 |
| arkas | URAIAN | 8 |
| pajak | Pajak Daerah | 15 |
| rekap | Belanja | 5 |
| ro | JML | 3 |
| belanja | PENDAPATAN | 5 |
| lam | (tidak ada) | 0 |

## (4) Lebar di mana tabel sekolah perlu geser tetapi tabel admin tidak (atau sebaliknya)

**TIDAK DAPAT DIJAWAB.** Perbandingan ini memerlukan minimal satu akun admin, dan tidak satu pun akun admin berhasil diambil (lihat bagian 5). Tidak ada angka admin yang boleh dikarang.

## (5) Akun yang tidak berhasil diambil + alasan

- **ADMIN KECAMATAN Purwadadi — gagal.** Setelah keluar dari akun sekolah, formulir login hanya terisi otomatis (autofill) dengan kredensial **akun sekolah sendiri** (`sdn_balewinaya@gmail.com` / password sekolah). Tidak ada kredensial admin kecamatan yang tersimpan di autofill peramban. Sesuai aturan, saya **tidak menebak/mencari kata sandi** dari berkas proyek, jadi akun ini dilewati.
- **ADMIN KABUPATEN — gagal.** Sama: tidak ada kredensial admin kabupaten di autofill.
- **SUPER ADMIN — gagal.** Hanya bisa lewat tombol "Login dengan Google" (akun `nextsstudio2026@gmail.com`). Langkah itu menuntut alur OAuth Google (pemilihan akun) yang tidak dapat diselesaikan tanpa interaksi pengguna, dan akan kembali memutus sesi. Tidak dijalankan.
- Catatan: sesi akun sekolah sempat keluar selama percobaan ganti akun (sesuai izin "selesaikan satu akun penuh dulu, baru pindah"), lalu **sudah dipulihkan** — kembali login sebagai SD NEGERI BALEWINAYA (`sdn_balewinaya@gmail.com`).

## (6) Catatan keandalan

- Tidak ada error 502 `/api/admin/region/editor-dataset` yang teramati selama sapuan akun sekolah.
- Satu pembacaan gagal: tab `lam` pada lebar 1024 (tabel belum ter-render → "no visible table"). Diulang sekali, pembacaan kedua berhasil (`status_note: loadcheck_failed+retry:ok`, tabel 592 px). Angka yang dilaporkan adalah pembacaan yang berhasil.
- Iterasi pertama sempat salah metodologi: header tabel `pajak` berada di dalam `tbody` (tanpa `<th>`), sehingga tes "tabel termuat" (rows>1) lolos sebelum data tiba dan pemilih header mengambil baris data (28 sel). Skrip diperbaiki (wajib ada baris data tbody; verifikasi judul modul) dan **seluruh 14 lebar diukur ulang** dengan skrip hasil perbaikan.

## Tab tambahan

`barekon` (BA REKON), `sptjm` (SPTJM), dan `unduh` (UNDUH) diperiksa pada 1920: tidak memuat tabel data (hanya baris header / tanpa tabel). Karena itu tidak disertakan dalam sapuan lebar.

## Berkas

- `sekolah__tabel-sweep.json` — 112 baris pengukuran (14 lebar × 8 tab), lengkap dengan `column_widths_px`, `widest_column`, `page_overflow_px`, `content_w`, dsb.
- `sekolah__bku__<1280|1024|900|640|375>.png`, `sekolah__pajak__<1280|1024|900|640|375>.png` — 10 tangkapan layar.
- `sweep.js` — skrip pengukuran yang dipakai.

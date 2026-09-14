# Rolling Findings — Sapuan Lebar Tabel (sekolah vs semua admin)

App: http://localhost:3000 (lokal, KERTAS KERJA BOSP 2026). Tab: `tab-vtab-58411365` (Chrome pengguna).
Lebar: 1920, 1680, 1440, 1280, 1200, 1100, 1024, 960, 900, 800, 768, 640, 480, 375 (tinggi 1080).
Tab diukur: bku, bhp, arkas, pajak, rekap, ro, belanja, lam.
Tab `barekon`, `sptjm`, `unduh`: tidak memuat tabel data (hanya header / tanpa tabel) — diperiksa pada 1920.

## Status akun

| Akun | Status | File |
|---|---|---|
| **AKUN SEKOLAH** — SD NEGERI BALEWINAYA, NPSN 20232585, `sdn_balewinaya@gmail.com` | **BERHASIL — 14/14 lebar × 8 tab + 10 screenshot** | `sekolah__tabel-sweep.json` |
| ADMIN KECAMATAN Purwadadi | **TIDAK BERHASIL** — autofill hanya berisi kredensial sekolah; kata sandi admin tidak ditebak | — |
| ADMIN KABUPATEN | **TIDAK BERHASIL** — tidak ada kredensial di autofill | — |
| SUPER ADMIN (`nextsstudio2026@gmail.com`) | **TIDAK BERHASIL** — hanya via OAuth Google, butuh interaksi pemilihan akun | — |

Sesi sekolah sempat keluar untuk mencoba ganti akun, lalu **dipulihkan** (login ulang `sdn_balewinaya@gmail.com`).

## Temuan utama (akun sekolah)

- Ambang munculnya geser kiri-kanan: `bku`/`bhp`/`arkas` **≤1680**; `ro` **≤1280**; `pajak`, `rekap`, `belanja` **sudah geser di 1920**; `lam` **tidak pernah geser**.
- Tabel terlebar: `pajak` ≈ **3923,91 px** (tetap di semua lebar; 20 sel header / 28 kolom data).
- `rekap` (1589,55 px) dan `belanja` (1604,56 px) hanya meleset ~8–23 px dari wadah 1582 px pada 1920 — perlu geser walau hanya sedikit.
- `bku`/`arkas` mengunci 1480 px, `bhp` 1535,61 px, `ro` turun ke 1001,33 px, `lam` 684→319 px.
- Kolom pertama terpotong @1024: bku=NOMOR BUKTI, bhp=ID Barang, arkas=URAIAN, pajak=No. NTPN, rekap=Belanja, ro=NMSKL, belanja=BELANJA.
- Kolom pertama terpotong @640: bku=KODE REKENING, bhp=NOMOR BUKTI, arkas=URAIAN, pajak=Pajak Daerah, rekap=Belanja, ro=JML, belanja=PENDAPATAN.

## Metodologi & catatan keandalan

- `window.innerWidth` diverifikasi sama dengan lebar permintaan di setiap langkah (14/14 cocok).
- Tabel = `<table>` terlebar yang terlihat; wadah = leluhur terdekat dengan `overflow-x:auto|scroll` (`.table-wrap`).
- Baris header = baris terbanyak `<th>`; bila tak ada `<th>` (pajak/rekap/belanja/ro/lam) = baris terbanyak sel di antara 2 baris pertama (baris caption/spacer dikecualikan).
- Bug iterasi pertama: header `pajak` ada di dalam `tbody` → tes "tabel termuat" lolos sebelum data tiba dan header terambil dari baris data. Diperbaiki (wajib baris data tbody + verifikasi judul modul) dan **semua lebar diukur ulang**.
- Satu pembacaan gagal & diulang: `lam` @1024 (`loadcheck_failed+retry:ok`). Tidak ada 502 yang teramati.

## Berkas hasil

- `sekolah__tabel-sweep.json` (112 pengukuran, 153 KB)
- `sekolah__bku__{1280,1024,900,640,375}.png`, `sekolah__pajak__{1280,1024,900,640,375}.png` (10 gambar)
- `LAPORAN-PERBANDINGAN-TABEL.md` (laporan lengkap, 6 poin yang diminta)
- `sweep.js` (skrip pengukuran)

## Sisa pekerjaan (belum dikerjakan)

1. Akun admin kecamatan / kabupaten / super admin: butuh kredensial (atau sesi login) dari pengguna.
2. Setelah akun tersedia: jalankan sapuan 14 lebar × 8 tab + 10 screenshot per akun, lalu isi bagian perbandingan (poin 2, 3, 4 laporan).

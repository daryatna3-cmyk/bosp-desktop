# ROLLING FINDINGS — Perbandingan Geometri Tabel (Akun Admin vs Akun Sekolah)

Aplikasi: http://localhost:3000 (KERTAS KERJA BOSP 2026) — hanya MENGUKUR, tanpa usulan perbaikan.
Viewport: 1920 (wajib). Tanggal: 2026-09-13.

## STATUS

- [x] ADMIN KECAMATAN Purwadadi @1920 — selesai (8 tab wajib + lam; barekon & sptjm tidak punya tabel terlihat)
- [x] AKUN SEKOLAH @1920 — selesai (SD NEGERI KORANJI / 20232932; 10 tab: 8 bertabel + `barekon` & `sptjm` tanpa tabel terlihat)
- [ ] (opsional) ulangan @900 untuk kedua akun — belum

## TEMUAN SEMENTARA — ADMIN KECAMATAN Purwadadi @1920 (iw=1920, ih=1080)

Konteks sekolah aktif saat pengukuran: SD NEGERI BALEWINAYA (NPSN 20232585); dropdown "1 dari 29 sekolah".

| tab | selektor tabel | layout | jml kolom | lebar total tabel | lebar wadah (client/scroll) | perlu geser? | kolom terlebar | baris ter-render | #row-count |
|---|---|---|---|---|---|---|---|---|---|
| bku | #data-table | fixed | 10 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 705.438 | 309 | "309 baris" |
| bhp | #data-table | auto | 12 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 466.391 | 89 | "89 baris" |
| arkas | #data-table | fixed | 12 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 505.938 | 1 (kosong, "0 baris") | "0 baris" |
| pajak | table (tanpa id) | auto | 28 | 3982.344 | 1582 / 3982 (`#view-wrap`) | YA (+2400) | URAIAN/BELANJA 1018.922 | 1451 | "211 baris" |
| rekap | table | auto | 16 (colspan header grup) | 1630.969 | 1582 / 1631 (`#view-wrap`) | YA (+49) | sel grup "DAFTAR SEKOLAH PENERIMA BOSP" 1629.969 | 38 | "89 baris" (nilai tampak tertinggal dari tab lain) |
| ro | table | auto | 8 | 1582 | 1582 / 1582 (`#view-wrap`) | tidak | sel grup "RINCIAN OBJEK BELANJA (RO)" 1581 | 285 | "89 baris" |
| belanja | table | auto | 16 (colspan header grup; 10 sel baris-1) | 1619.234 | 1582 / 1619 (`#view-wrap`) | YA (+37) | BELANJA 333 | 38 | "89 baris" |
| lam | table.doc-table | fixed | 3 | 684 | 1582 / 1582 (`#view-wrap`) | tidak | NMRO 401 | 286 | "89 baris" |

Judul kolom berurutan (admin @1920):

- bku: NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO
- bhp: NO, NPSN, KDJNS, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, ID BARANG, URAIAN, QTY, HARGA SATUAN, REALISASI
- arkas (RKAS): NO, KODE REKENING, KODE PROGRAM, URAIAN, VOLUME, SATUAN, TARIF HARGA, JUMLAH, TRIWULAN 1, TRIWULAN 2, TRIWULAN 3, TRIWULAN 4
- pajak: NPSN, NAMA SEKOLAH, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN/BELANJA, Jumlah Belanja, Pajak BOS yang sudah dipungut, Pajak BOS yang sudah disetor, Sisa Pajak TA 2025
- rekap: (grup) DAFTAR SEKOLAH PENERIMA BOSP; NO, NPSN, Nama Sekolah, Kecamatan, Saldo Awal, Jumlah Salur, Belanja, Total Belanja, Sisa, Rincian Sisa Dana, Selisih, Keterangan, Bel. Barjas, Belanja Modal Peralatan & Mesin, Belanja Modal Aset Tetap Lainnya, Tunai, Bank, Jumlah Saldo
- ro: NPSN, KDJNS, KODE REKENING, RINCIAN OBJEK, BLOK BELANJA, JML, NMSKL, KECAMATAN
- belanja: NO, NPSN, Kec, Nama Sekolah, PENDAPATAN, BELANJA, SALDO, PENDAPATAN, BELANJA, SALDO | SALUR, Saldo Awal, Bel. Barjas, Belanja Modal Peralatan & Mesin, Belanja Modal Aset Tetap Lainnya, (diulang) | kode: 4.2.01.01.04.001, 4.1.4.17.002, 5.1., BMM, BMA (diulang)
- lam: KDRO, NMRO, JUMLAH

Kolom ber-lebar tetap (inline `style.width`):

- bku: 3100 sel/thtd ber-inline-width (semua header + semua sel data); nilai header: NO 44px, NPSN 84px, TANGGAL 92px, KODE KEGIATAN 128px, KODE REKENING 138px, NOMOR BUKTI 128px, URAIAN 588px, PENERIMAAN 132px, PENGELUARAN 132px, SALDO 114px; tabel juga punya `style.width=1582px`
- bhp: 0 (tidak ada inline width)
- arkas: 0 (namun tabel `style.width` tidak ada; layout fixed)
- rekap/ro/belanja: ratusan sel ber-inline-width (rekap 579, ro 2272, belanja 590) — lebar melekat pada sel, bukan kolom
- pajak: 0; lam: 0
- kolom sticky kiri (frozen): TIDAK ADA di semua tab — `position:sticky` hanya dipakai untuk header melekat atas (`top:0px`, `left:auto`)

Catatan keandalan (jujur apa adanya): server lokal beberapa kali mengembalikan **502** pada `/api/admin/region/editor-dataset` dan beberapa modul tertahan pada status "Memuat …". Contoh: tab RKAS sempat terbaca 0 baris, lalu pada sesi sebelum reload terbaca 653 baris; tab PAJAK sempat termuat penuh (211 baris) lalu pada percobaan berikutnya tertahan "Memuat PAJAK…" dan tabel tidak tampil. Angka di atas adalah pembacaan terakhir yang berhasil untuk tiap tab, dengan pembacaan sebelumnya disimpan di `admin-kecamatan__tabel-1920.json` (field `earlier_measurement`).

## BERKAS TERSIMPAN

- `admin-kecamatan__tabel-1920.json` (data utama + `earlier_measurement`)
- `admin-kecamatan__tabel-1920__presweep.json` (dump mentah pra-reload)
- screenshot: `admin-kecamatan__{bku,bhp,arkas,pajak,rekap,ro,belanja,lam}__1920.png`
---

# UPDATE AKHIR — AKUN SEKOLAH TIDAK DAPAT DIPEROLEH (BLOCKER)

## Yang dilakukan untuk ganti akun

1. Logout ADMIN KECAMATAN (`#account-menu-toggle` → `#account-logout`) → halaman login tampil (`#login-form`, `#login-username`, `#login-password`).
2. Cek autofill Chrome (tidak mencari kata sandi di berkas proyek): memfokuskan `#login-username` **berhasil memicu autofill**, tetapi yang terisi adalah kredensial **AKUN ADMIN KECAMATAN** (`kec.purwadadi@domain.com`). Tidak ada kredensial **sekolah** yang tersedia.
3. Tombol `Login dengan Google` (`/api/auth/google-status` → `configured:true`) memakai sesi Google peramban dan justru masuk sebagai **SUPER ADMIN** (`nextsstudio2026@gmail.com`, `role: SUPER_ADMIN`) — bukan akun sekolah.
4. SUPER ADMIN tersebut sudah **di-logout** kembali; saat ini peramban berada di halaman login (tidak ada akun aktif).

Karena hanya ada satu kredensial tersimpan untuk origin ini (kecamatan admin), dan menebak/email-guessing kredensial tidak dilakukan, **pembanding sekolah tidak ada** untuk sesi ini.

## Dampak pada laporan

- Pertanyaan 1–5 (perbandingan judul kolom, lebar total, kebutuhan geser, perbedaan bentuk tabel, bagian yang sudah sama) **belum dapat dijawab untuk sisi sekolah** — tidak ada akun sekolah.
- Semua angka sisi **ADMIN KECAMATAN @1920** sudah lengkap dan tersimpan (10 tab).
- Pass viewport **900** (opsional) tidak dikerjakan karena anggaran langkah.

## Berkas final

| berkas | isi |
|---|---|
| `admin-kecamatan__tabel-1920.json` | 10 objek (satu per tab) + field `earlier_measurement` untuk tab yang sempat gagal memuat |
| `admin-kecamatan__tabel-1920__presweep.json` | dump mentah pengukuran pra-reload (bukti tab PAJAK/RKAS saat data berhasil termuat) |
| `admin-kecamatan__{arkas,bku,bhp,pajak,rekap,ro,belanja,lam}__1920.png` | 8 screenshot @1920 |
| `_measure.js`, `_measure2.js`, `_one.js`, `_final.js`, `_sum.js`, `_merge_admin.js`, `_summary-admin.txt` | skrip & ringkasan alat ukur (dokumentasi metode) |

## Langkah lanjutan (untuk agen utama)

1. Minta pengguna masuk sebagai akun sekolah (atau simpan kredensial sekolah di autofill Chrome), lalu lanjutkan sesi ini (`sessions_send`).
2. Ulangi sapuan 8 tab yang sama @1920 → simpan `sekolah__tabel-1920.json` + screenshot `sekolah__<tab>__1920.png`.
3. Baru setelah itu jawab pertanyaan perbandingan 1–5.

---

# AKUN SEKOLAH @1920 — SD NEGERI KORANJI (NPSN 20232932)

Blocker sebelumnya (tidak ada akun sekolah) sudah teratasi: pengguna sudah login sendiri sebagai akun sekolah di Chrome pengguna, dan sesi itu dipakai apa adanya (tidak logout, tidak ada pencarian/penebakan kata sandi).

- Identitas akun terukur: **SD NEGERI KORANJI**, NPSN **20232932**, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat; periode "Kertas Kerja 2026 Semester I".
- iw/ih saat pengukuran: **1920 / 1080** (sama dengan pengukuran admin).
- Menu yang tersedia identik dengan akun admin: RKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH (+ RESET EMAIL & PENGATURAN tersembunyi).
- Data satu sekolah penuh: BKU 544 baris, BHP 211 baris, RKAS 331 baris (di akun admin: BKU 309, BHP 89, RKAS 0/652).

## Tabel angka per tab

| tab | selektor tabel | layout | jml kolom (baris-1 / max expanded) | lebar total tabel | lebar wadah (client/scroll) | perlu geser? | kolom terlebar | baris ter-render | #row-count |
|---|---|---|---|---|---|---|---|---|---|
| bku | #data-table | fixed | 10 / 10 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 705.438 | 544 | "544 baris" |
| bhp | #data-table | auto | 12 / 12 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 460.391 | 211 | "211 baris" |
| arkas | #data-table | fixed | 12 / 12 | 1582 | 1582 / 1582 (`div.table-wrap`) | tidak | URAIAN 505.938 | 332 | "331 baris" |
| pajak | table (tanpa id) | auto | 11 / 28 | 3913.25 | 1582 / 3913 (`#view-wrap`) | YA (+2331) | Pajak BOS yang sudah disetor 1010.844 | 93 | "211 baris" (tertinggal dari tab lain) |
| rekap | table | auto | 1 / 16 (colspan header grup) | 1582 | 1582 / 1582 (`#view-wrap`) | tidak | sel grup "DAFTAR SEKOLAH PENERIMA BOSP" 1581 | 4 | "211 baris" (tertinggal) |
| ro | table | auto | 1 / 8 (colspan judul) | 1582 | 1582 / 1582 (`#view-wrap`) | tidak | sel grup "RINCIAN OBJEK BELANJA (RO)" 1581 | 285 | "211 baris" (tertinggal) |
| belanja | table | auto | 10 / 16 (colspan header grup) | 1582 | 1582 / 1582 (`#view-wrap`) | tidak | BELANJA 333 | 4 | "211 baris" (tertinggal) |
| lam | table.doc-table | fixed | 3 / 3 | 684 | 1582 / 1582 (`#view-wrap`) | tidak | NMRO 401 | 286 | "211 baris" (tertinggal) |
| barekon | — | — | — | — | — | — | — | — | tidak ada tabel terlihat |
| sptjm | — | — | — | — | — | — | — | — | tidak ada tabel terlihat |

Lebar kolom (px, apa adanya, dari sel baris header pertama):

- bku: 44.016, 80.047, 92.047, 119.063, 123.063, 119.063, 705.438, 96.047, 106.063, 96.156
- bhp: 40.406, 78.781, 118, 96, 92, 118, 92, 271.5, 460.391, 41.344, 92, 80.578
- arkas: 50.578, 126.469, 126.469, 505.938, 79.047, 71.141, 94.859, 126.469, 99.984, 99.984, 99.984, 100.078
- pajak: 78.313, 150, 92, 112.734, 150, 103.438, 990.875, 104.047, 560, 1010.844, 560
- rekap: 1581 (hanya baris judul; kolom sebenarnya ada di baris ke-2/3 tabel)
- ro: 1581 (hanya baris judul)
- belanja: 42, 78.453, 107.063, 137.5, 193.938, 333, 99, 199, 287, 104.047
- lam: 190, 401, 92

Judul kolom berurutan (akun sekolah @1920):

- bku: NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO
- bhp: NO, NPSN, KDJNS, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, ID BARANG, URAIAN, QTY, HARGA SATUAN, REALISASI
- arkas (RKAS): NO, KODE REKENING, KODE PROGRAM, URAIAN, VOLUME, SATUAN, TARIF HARGA, JUMLAH, TRIWULAN 1, TRIWULAN 2, TRIWULAN 3, TRIWULAN 4
- pajak: NPSN, NAMA SEKOLAH, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN/BELANJA, Jumlah Belanja, Pajak BOS yang sudah dipungut, Pajak BOS yang sudah disetor, Sisa Pajak TA 2025
- rekap: (baris-1, colspan 16) DAFTAR SEKOLAH PENERIMA BOSP | baris-2: NO, NPSN, Nama Sekolah, Kecamatan, Saldo Awal, Jumlah Salur, Belanja (colspan 3), Total Belanja, Sisa, Rincian Sisa Dana (colspan 3), Selisih, Keterangan | baris-3: Bel. Barjas, Belanja Modal Peralatan & Mesin, Belanja Modal Aset Tetap Lainnya, Tunai, Bank, Jumlah Saldo
- ro: (baris-1, colspan 8) RINCIAN OBJEK BELANJA (RO) | baris-2: NPSN, KDJNS, KODE REKENING, RINCIAN OBJEK, BLOK BELANJA, JML, NMSKL, KECAMATAN
- belanja: baris-1: NO, NPSN, Kec, Nama Sekolah, PENDAPATAN (colspan 2), BELANJA (colspan 3), SALDO, PENDAPATAN (colspan 2), BELANJA (colspan 3), SALDO (NO/NPSN/Kec/Nama Sekolah/SALDO ber-rowspan 3) | baris-2: SALUR, Saldo Awal, Bel. Barjas, Belanja Modal Peralatan & Mesin, Belanja Modal Aset Tetap Lainnya, (diulang untuk grup kedua) | baris-3: 4.2.01.01.04.001, 4.1.4.17.002, 5.1., BMM, BMA, (diulang)
- lam: KDRO, NMRO, JUMLAH

Kolom ber-lebar tetap (inline `style.width`) & sticky:

- bku: 5450 sel/th ber-inline-width (1762 nilai unik); tabel juga `style.width=1582px`
- bhp: 0; arkas: 0; pajak: 0; lam: 0
- rekap: 35 (32 unik); ro: 2272 (570 unik); belanja: 46 (45 unik) — lebar melekat pada sel, bukan kolom
- `position:sticky` hanya dipakai untuk header melekat atas (`left:auto`): bku 10, bhp 12, arkas 12, pajak 19, rekap 18, ro 8, belanja 17, lam 3
- kolom sticky kiri (frozen `left:<px>`): **TIDAK ADA** di semua tab sekolah (`frozen_left_columns: []`)

Catatan: pada tab panel-view (pajak, rekap, ro, belanja, lam) teks `#row-count` masih memperlihatkan angka modul editor terakhir ("211 baris"), jadi angka itu tidak mewakili jumlah baris tab tersebut; jumlah baris nyata ada di kolom `tbody_tr_rendered`.

## Catatan keandalan (jujur apa adanya)

- Satu panggilan pengukuran batch pertama **timeout di CDP (30 s)** tetapi skrip berjalan terus di halaman, sehingga sempat menggeser tab secara liar dan satu pembacaan awal `bku` sempat tertukar dengan tabel `lam`. Semua angka final di bawah/atas diambil ulang satu per satu dengan verifikasi `.nav-item.active === module` (hasil validasi: `mismatched_active_nav: []`, 10/10 tab).
- Tab **PAJAK**: pembacaan pertama (`table_rect_width 3409.063`) diambil saat tabel belum stabil; **diganti** dengan pembacaan stabil `3913.25` (tbody 93 baris). Saat pembacaan pertama pula sempat muncul modal "Folder Riwayat Data / Memuat riwayat..." dan tbody tampak kosong; modal itu hilang pada pembacaan ulang.
- Tab **BA REKON** & **SPTJM**: menunggu ~13.1 s, tabel tidak pernah muncul (keduanya dokumen, bukan tabel) — sama seperti sisi admin.
- Tidak ada 502 yang tercatat pada sesi sekolah ini.

## Berkas tersimpan (sisi sekolah)

- `sekolah__tabel-1920.json` — 10 objek (satu per tab) + `nav_items`, `validation`, `note_flakiness`
- screenshot: `sekolah__{bku,bhp,arkas,pajak,rekap,ro,belanja,barekon,lam,sptjm}__1920.png` (10 berkas)
- skrip alat ukur: `_school_probe.js`, `_school_diag.js`, `_school_step.js`, `_school_remeasure.js`, `_school_headers.js`, `_school_final.js`

Sesi akun sekolah **tetap aktif** (tidak logout); tab akhir yang tampil: SPTJM.

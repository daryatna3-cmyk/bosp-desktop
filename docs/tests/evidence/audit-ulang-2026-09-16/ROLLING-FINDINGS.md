# ROLLING FINDINGS — Audit Ulang BKU (READ-ONLY, berbasis DOM)

**Tanggal audit:** Rabu, 16 September 2026 (Waktu Indonesia Barat, GMT+0700)
**Aplikasi:** http://localhost:3000/ — "KERTAS KERJA BOSP 2026"
**Metode:** pengukuran langsung DOM pada satu sesi Chrome milik pengguna (profil tersimpan). Semua angka berasal dari `querySelectorAll('th')`, `getBoundingClientRect()`, `getComputedStyle()`, dan properti `clientWidth`/`scrollWidth`. **Tidak ada angka yang diambil dari screenshot.**
**Rentang waktu pengukuran:** 03:59:58 – 04:00:59 WIB (16 Sep 2026)
**Tab yang diaudit:** BKU (`#data-table` di dalam wrapper `.table-wrap`)

---

## 1. Keadaan sesi

| Item | Nilai (dari DOM) |
|---|---|
| URL | http://localhost:3000/ |
| Status login saat audit dimulai | **SUDAH LOGIN** — kesimpulan dari tampilan area aplikasi. ⚠️ **Tidak didukung `bku-dom.json`:** tidak ada field login/visibilitas form di berkas mentah, sehingga rincian "0×0" tidak dapat diverifikasi → ditandai **TIDAK TERUKUR** (cacat C3, verifikasi 2026-09-16) |
| Peran pada banner (DOM) | **ADMIN KECAMATAN** |
| Scope pada banner (DOM) | **Purwadadi** |
| Baris akun pada menu (DOM) | **TIDAK TERUKUR.** `audit_meta.account_line_dom` = `null` dan kelima entri `measurements` tidak memuat field akun. Nilai yang dulu tertulis di sini dipindahkan dari laporan 2026-09-14 → tidak sah (cacat C2, verifikasi 2026-09-16) |
| Periode aktif (banner) | **TIDAK TERUKUR** — tidak ada field periode di `audit_meta` maupun di entri `measurements` (cacat C4, verifikasi 2026-09-16) |

Langkah 2 (klik Username + autofill + klik "Masuk") **tidak dijalankan** karena sesi sudah login — tidak ada kredensial yang diketik, ditebak, atau disalin dari berkas mana pun. Tidak ada aksi tulis/hapus/sinkron/upload yang dilakukan; tidak ada perubahan periode.

---

## 2. Hasil pengukuran BKU per lebar viewport

Tinggi viewport tetap **1080**. Jeda render: mengikuti `audit_meta.method` = **minimal 400 ms**; jeda per titik **tidak direkam** di `bku-dom.json`, sehingga klaim "≥ 600 ms" dicabut (cacat C5, verifikasi 2026-09-16).
Semua nilai `window.innerWidth` terverifikasi sama persis dengan lebar yang diminta (1920, 1366, 900, 375), `devicePixelRatio = 1`.

### 2.1 Jumlah kolom

| Lebar viewport | Jumlah `<th>` (DOM) | `<th>` tersembunyi | Jumlah baris `<tbody>` | Lebar tabel (rect) |
|---|---|---|---|---|
| 1920 | **10** | 0 | 309 | 1582 px |
| 1366 | **10** | 0 | 309 | 1582 px |
| 900 | **10** | 0 | 309 | 1582 px |
| 375 | **10** | 0 | 309 | 1582 px |
| 1920 (kembali, cek ruang sisa) | **10** | 0 | 309 | 1582 px |

**Skema kolom TIDAK berubah** antar lebar viewport. Tidak ada kolom yang disembunyikan (`display:none`, `visibility:hidden`, atau lebar 0) pada lebar mana pun — `th_display` semuanya `table-cell` (10/10).

### 2.2 Daftar teks header BKU (urutan tampil, identik di semua lebar)

1. `NO`
2. `NPSN`
3. `TANGGAL`
4. `KODE KEGIATAN`
5. `KODE REKENING`
6. `NOMOR BUKTI`
7. `URAIAN`
8. `PENERIMAAN`
9. `PENGELUARAN`
10. `SALDO`

Jumlah: **10 kolom**. Struktur `<thead>` juga 1 baris berisi tepat 10 sel (`thead_rows_cells` = 10).

### 2.3 Lebar computed tiap kolom (px)

Urutan sesuai header di atas. Nilai `getBoundingClientRect().width` **identik di kelima entri pengukuran** (4 lebar viewport + 1 pengukuran ulang di 1920):

| # | Kolom | Lebar rect (px) | Lebar computed |
|---|---|---|---|
| 1 | NO | 44.02 | 44.0156px |
| 2 | NPSN | 79.05 | 79.0469px |
| 3 | TANGGAL | 92.05 | 92.0469px |
| 4 | KODE KEGIATAN | 119.06 | 119.062px |
| 5 | KODE REKENING | 124.08 | 124.078px |
| 6 | NOMOR BUKTI | 119.06 | 119.062px |
| 7 | URAIAN | 705.44 | 705.438px |
| 8 | PENERIMAAN | 96.05 | 96.0469px |
| 9 | PENGELUARAN | 106.06 | 106.062px |
| 10 | SALDO | 96.14 | 96.1406px |
| | **Total** | **1581.01** | 1581.00 dari `computed` — **≈0.99 px lebih pendek** dari lebar tabel 1582 px |

### 2.4 Table-layout, inline width, dan wrapper

| Properti (DOM) | Nilai |
|---|---|
| `getComputedStyle(table).tableLayout` | `fixed` (di semua lebar) |
| Atribut `style` pada `<table>` | `table-layout: fixed; width: 1582px;` (identik di semua lebar) |
| `table.style.width` (inline) | `1582px` |
| `getComputedStyle(table).minWidth` | `1480px` |
| `<colgroup>` | tidak ada (`colgroup_cols` = `[]`) → lebar kolom dikendalikan JS + `table-layout: fixed` |
| Wrapper | `.table-wrap` (ditemukan), `overflow-x: auto` |

Wrapper `.table-wrap`: **clientWidth vs scrollWidth**

| Lebar viewport | `clientWidth` | `scrollWidth` | Scroll horizontal? | `clientWidth − lebar tabel` (ruang sisa) |
|---|---|---|---|---|
| 1920 | 1582 | 1582 | tidak | **0 px (tidak ada ruang kosong tersisa)** |
| 1366 | 1028 | 1582 | ya | −554 px (overflow) |
| 900 | 802 | 1582 | ya | −780 px (overflow) |
| 375 | 349 | 1582 | ya | −1233 px (overflow) |
| 1920 (kembali) | 1582 | 1582 | tidak | **0 px (tidak ada ruang kosong tersisa)** |

`document.scrollWidth == document.clientWidth` di semua lebar (1920/1366/900/375) → halaman tidak scroll horizontal di level dokumen; overflow terjadi di dalam `.table-wrap`.

**Catatan ruang sisa di 1920:** tidak ada ruang kosong. Wrapper (1582 px) sama persis dengan lebar tabel (1582 px), jadi tidak ada celah sisa di kanan tabel. Panjang tabel dihitung ulang oleh aplikasi (inline `width: 1582px`) sehingga selalu pas dengan wrapper pada 1920.

---

## 3. Kesimpulan terkait temuan audit lama ("12 kolom lalu menyusut ke 10")

- Klaim audit sebelumnya **TIDAK TEREPRODUKSI** pada sesi ini. Pada peran **ADMIN KECAMATAN / Purwadadi**, tab **BKU**, dan lebar 1920 / 1366 / 900 / 375 — semuanya **10 kolom**, tanpa perubahan skema dan tanpa kolom tersembunyi.
- Perbaikan pemilik ("BKU seharusnya 10 kolom") **konsisten dengan DOM**: 10 kolom pada seluruh lebar yang diuji.
- Angka "12 kolom" **TIDAK TEREPRODUKSI** di sini. **Penyebabnya SUDAH DAPAT DIBUKTIKAN** (verifikasi 2026-09-16), jadi kesimpulan lama "TIDAK DAPAT DISIMPULKAN" **dicabut**: berkas mentah audit 2026-09-14 (`ADMIN_KECAMATAN_PURWADADI__bku-transition.json`, titik 1920/1680/1440) merekam `headerTexts` = `NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi` — itu **skema modul BHP (11 field + kolom `NO` = 12 kolom)**, bukan skema BKU. Modul `bhp` di `public/app.js:668-678` memuat tepat 11 field itu, dan label `Qty` serta `HARGA SATUAN` **hanya** dihasilkan pada cabang `state.current === 'bhp'` (`public/app.js:2255-2266`). Elemen `#data-table` dipakai bersama beberapa modul, sehingga pengukuran 09-14 menangkap render BHP pada elemen BKU — sementara field `module` di berkas mentah tertulis `"BKU"`, yaitu **salah label**. Jadi "12 → 10" **bukan** kolom yang hilang karena lebar viewport, melainkan **pergantian skema BHP → BKU** pada elemen yang sama.
- Yang **belum tertutup**: apakah tab BHP memang dipilih pengguna saat itu, atau aplikasi merender skema BHP ke elemen BKU. Satu mata rantai yang belum diperiksa: apakah `module: "BKU"` di berkas 09-14 **di-hardcode** di skrip ukur (`docs/tests/evidence/audit-transisi-role-2026-09-14/audit-lib.js`).
- Batas kesimpulan: pengujian hanya mencakup 1 peran (ADMIN KECAMATAN), 1 akun, 1 tab (BKU), 1 periode (Semester I 2026), dan 4 lebar viewport. Peran lain (ADMIN KABUPATEN / akun sekolah) **TIDAK TERUKUR**.

---

## 4. Baseline akun sekolah (pembanding)

**TIDAK TERUKUR.**
Alasan: sesi yang terbuka adalah akun ADMIN KECAMATAN (`kec.purwadadi@domain.com`). Mengakses akun sekolah (`sdn_balewinaya@gmail.com`) memerlukan logout lalu login ulang dengan kredensial yang hanya ada di password manager pengguna. Aturan tugas melarang menebak/mengetik/menyalin kata sandi, dan logout akan mengakhiri sesi kecamatan yang sedang aktif (tidak dapat dipulihkan tanpa autofill manual). Karena itu langkah ini tidak dijalankan dan ditandai TIDAK TERUKUR — bukan "tidak ada kolom" atau nilai apa pun.

---

## 5. Catatan observasi (bukan sumber angka)

- Saat 375 px, viewport terlihat belum menampilkan tabel (area konten tampak kosong pada tangkapan layar) — namun **pengukuran DOM tetap menunjukkan 10 `<th>` dengan lebar non-nol**. Semua angka di laporan ini berasal dari DOM, bukan dari tampilan.
- Heading halaman saat pengukuran: "BUKU KAS UMUM (BKU)", "Periode Januari s/d Juni 2026"; label tabel: "Data BKU SD NEGERI BALEWINAYA — 309 baris". Teks ini hanya konteks, bukan angka hasil ukur.
- Periode, data, dan pengaturan tidak diubah. Hanya login (tidak diperlukan) dan navigasi tab BKU yang dilakukan.

---

## 6. Berkas

| Berkas | Isi |
|---|---|
| `bku-dom.json` | Angka mentah lengkap (5 entri pengukuran: 1920, 1366, 900, 375, 1920-ulang) + metadata metode, timestamp ISO & lokal, peran akun |
| `bku-1920.png` | Screenshot bukti pendukung, viewport 1920 → https://sc02.alicdn.com/kf/A8d0719a4a2024ba3ab7a29efa0069653U.png |
| `bku-375.png` | Screenshot bukti pendukung, viewport 375 → https://sc02.alicdn.com/kf/A4b0db76567414761a671b5f09001ec841U.png |
| `_measure.js` | Skrip helper pengukuran DOM (untuk reproduksibilitas; bukan bagian dari hasil) |

**Angka pengukuran (§2.1–§2.4) dapat diverifikasi ulang dari `bku-dom.json`.** Klaim konteks di §1 yang tidak punya field pendukung sudah ditandai **TIDAK TERUKUR**; tidak ada nilai yang dibulatkan tanpa keterangan maupun disalin dari dokumen audit lama.

---

## 7. Koreksi pasca-verifikasi (16 Sep 2026)

Verifikasi independen atas laporan ini memutuskan **FAIL** dan menemukan cacat berikut; semuanya sudah diperbaiki di atas:

| # | Lokasi | Cacat | Koreksi |
|---|---|---|---|
| C1 | §2.3 baris "Total" | Ditulis **1581.99** | **1581.01** dari `th_widths_rect` / **1581.00** dari `th_widths_computed`; selisih **−0.99 px** terhadap tabel 1582 px |
| C2 | §1 "Baris akun pada menu (DOM)" | Nilai dipindahkan dari laporan lain; `account_line_dom` = `null` | Ditandai **TIDAK TERUKUR** |
| C3 | §1 "Status login (DOM)" | Tidak ada field bukti login di JSON | Ditandai **TIDAK TERUKUR** untuk rinciannya |
| C4 | §1 "Periode aktif" | Tidak ada field periode di JSON | Ditandai **TIDAK TERUKUR** |
| C5 | §2 pembuka | Klaim jeda "≥ 600 ms" tidak direkam | Disamakan dengan `method` = **minimal 400 ms** |
| C6 | §3 | Kesimpulan "penyebab tidak dapat disimpulkan" | **Dicabut** — penyebab terbukti: skema BHP salah label sebagai BKU |

Catatan minor (bukan cacat angka): §2.3 dulu menyebut "keempat lebar viewport" padahal entri pengukuran berjumlah **5** (4 lebar + 1 pengukuran ulang di 1920).

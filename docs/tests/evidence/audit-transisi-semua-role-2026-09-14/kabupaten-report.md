# Audit Viewport — ADMIN KABUPATEN (Kabupaten Subang)

- **Status:** AUDITED
- **Tanggal:** 2026-09-14
- **URL:** http://localhost:3000/
- **Akun:** kab.subang@domain.com
- **Header role (dibaca dari topbar):** `ADMIN KABUPATEN Kabupaten Subang Semester I 2026`
- **Menu akun:** `ADMIN KABUPATEN kab.subang@domain.com · Kabupaten Subang`
- **Tinggi viewport uji:** 900 px (lebar bervariasi)

## Identitas

| Item | Nilai |
|---|---|
| Instansi (workbook terpilih) | SD NEGERI BALEWINAYA — NPSN 20232585 |
| Alamat | Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat |
| Cakupan role | Kabupaten Subang — footer: "Menampilkan 1 dari 33 sekolah" |
| Periode | Semester I 2026 — Periode Januari s/d Juni 2026 |
| Modul diaudit | BKU (309 baris), PAJAK (1.489 baris) |

**Catatan perpindahan role:** saat audit dimulai, halaman yang termuat sempat menampilkan konteks sekolah; setelah reload sesi terverifikasi sebagai **ADMIN KABUPATEN** (topbar + menu akun + footer "1 dari 33 sekolah"). Audit sekolah tidak diulang.

## Metodologi

Sweep viewport **TURUN** 1920 → 1680 → 1440 → 1280 → 1100 → 1024 → 900 → 768 → 640 → 480 → 375, lalu **NAIK** 480 → 640 → 768 → 900 → 1024 → 1280 → 1440 → 1680 → 1920. Di setiap titik diukur: jumlah kolom, judul kolom, `table-layout`, `table.style.width` inline, `rect.width` tabel, `wrapper.clientWidth/scrollWidth`, overflow horizontal halaman, gap kanan, offset x wrapper. Tidak ada upload / sync / ubah periode / submit / hapus data.

## Hasil BKU — 309 baris, 10 kolom

Judul kolom (identik di semua titik): `NO | NPSN | TANGGAL | KODE KEGIATAN | KODE REKENING | NOMOR BUKTI | URAIAN | PENERIMAAN | PENGELUARAN | SALDO`
`table-layout: fixed`, `style.width: 1582px` (konstan), wrapper `div.table-wrap` (overflow-x: auto).

| vw | kolom | layout | inlineW | rectW | wrapCw | wrapSw | wrapOv | offX wrap | gapR | pageOv |
|---|---|---|---|---|---|---|---|---|---|---|
| 1920 | 10 | fixed | 1582px | 1582 | 1582 | 1582 | 0 | 309 | 29 | false |
| 1680 | 10 | fixed | 1582px | 1582 | 1342 | 1582 | 240 | 309 | -211 | false |
| 1440 | 10 | fixed | 1582px | 1582 | 1102 | 1582 | 480 | 309 | -451 | false |
| 1280 | 10 | fixed | 1582px | 1582 | 942 | 1582 | 640 | 309 | -611 | false |
| 1100 | 10 | fixed | 1582px | 1582 | 778 | 1582 | 804 | 301 | -783 | false |
| 1024 | 10 | fixed | 1582px | 1582 | 702 | 1582 | 880 | 301 | -859 | false |
| 900 | 10 | fixed | 1582px | 1582 | 802 | 1582 | 780 | 81 | -763 | false |
| 768 | 10 | fixed | 1582px | 1582 | 670 | 1582 | 912 | 81 | -895 | false |
| 640 | 10 | fixed | 1582px | 1582 | 542 | 1582 | 1040 | 81 | -1023 | false |
| 480 | 10 | fixed | 1582px | 1582 | 454 | 1582 | 1128 | 13 | -1115 | false |
| 375 | 10 | fixed | 1582px | 1582 | 349 | 1582 | 1233 | 13 | -1220 | false |

Urutan NAIK: 480, 640, 768, 900, 1024, 1280, 1440, 1680, 1920 → **semuanya identik** dengan baris turun pada lebar yang sama.

## Hasil PAJAK — 1.489 baris, 11 kolom (tabel lebar)

Judul kolom (identik di semua titik): `NPSN | NAMA SEKOLAH | TANGGAL | KODE KEGIATAN | KODE REKENING | NOMOR BUKTI | URAIAN/BELANJA | Jumlah Belanja | Pajak BOS yang sudah dipungut | Pajak BOS yang sudah disetor | Sisa Pajak TA 2025`
`table-layout: auto`, **tanpa** inline width, wrapper `div.table-wrap.wide.pajak-view.pajak-compact-ntpn`.

| vw | kolom | layout | inlineW | rectW | wrapCw | wrapSw | wrapOv | offX wrap | gapR | pageOv |
|---|---|---|---|---|---|---|---|---|---|---|
| 1920 | 11 | auto | (kosong) | 3982 | 1582 | 3982 | 2400 | 309 | -2371 | false |
| 1680 | 11 | auto | (kosong) | 3982 | 1342 | 3982 | 2640 | 309 | -2611 | false |
| 1440 | 11 | auto | (kosong) | 3982 | 1102 | 3982 | 2880 | 309 | -2851 | false |
| 1280 | 11 | auto | (kosong) | 3982 | 942 | 3982 | 3040 | 309 | -3011 | false |
| 1100 | 11 | auto | (kosong) | 3982 | 778 | 3982 | 3204 | 301 | -3183 | false |
| 1024 | 11 | auto | (kosong) | 3982 | 702 | 3982 | 3280 | 301 | -3259 | false |
| 900 | 11 | auto | (kosong) | 3982 | 802 | 3982 | 3180 | 81 | -3163 | false |
| 768 | 11 | auto | (kosong) | 3982 | 670 | 3982 | 3312 | 81 | -3295 | false |
| 640 | 11 | auto | (kosong) | 3982 | 542 | 3982 | 3440 | 81 | -3423 | false |
| 480 | 11 | auto | (kosong) | 3982 | 454 | 3982 | 3528 | 13 | -3515 | false |
| 375 | 11 | auto | (kosong) | 3982 | 349 | 3982 | 3633 | 13 | -3620 | false |

Urutan NAIK: 480, 640, 768, 900, 1024, 1280, 1440, 1680, 1920 → **semuanya identik** dengan baris turun.

## Kesimpulan

1. **Simetris, tanpa hysteresis.** Untuk kedua modul, hasil pada urutan naik sama persis dengan urutan turun di setiap lebar. Tidak ada state yang "tertinggal" dari lebar sebelumnya.
2. **1920 akhir identik dengan 1920 awal.** BKU: wrapCw 1582 / wrapOv 0 / gapR 29. PAJAK: wrapCw 1582 / wrapOv 2400 / gapR -2371. Kedua modul kembali persis ke kondisi awal.
3. **Perilaku BKU vs tabel lebar BEDA pada mekanisme, SAMA pada hasil akhir:**
   - BKU: `table-layout: fixed` + `width: 1582px` inline → lebar tabel dipatok di angka tetap 1582 px di semua viewport.
   - PAJAK: `table-layout: auto` tanpa inline width → lebar tabel 3982 px (murni dari konten) juga konstan di semua viewport.
   - Konsekuensinya sama: lebar tabel **tidak pernah mengikuti viewport**; tidak ada responsivitas tabel, hanya scroll horizontal di dalam wrapper.
4. **Overflow horizontal halaman selalu `false`** (pageSw == pageCw == lebar viewport di semua 40 titik ukur) → tidak pernah muncul scrollbar horizontal tingkat halaman; pemotongan terjadi di dalam `div.table-wrap` (overflow-x: auto).
5. **Gap kanan** tabel positif hanya pada BKU @1920 (29 px); di titik lain negatif (tabel melampaui viewport) — pada 375 px gap kanan BKU -1220 px dan PAJAK -3620 px.
6. **Offset x wrapper** mengikuti lebar sidebar: 309 px (≥1200), 301 px (1100 & 1024), 81 px (900/768/640), 13 px (480/375).

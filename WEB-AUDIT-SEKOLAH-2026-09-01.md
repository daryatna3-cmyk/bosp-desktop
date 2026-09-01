# Web Audit — Akun Sekolah SD NEGERI SIDAMEKAR

Tanggal audit: 2026-09-01  
Mode: read-only melalui browser user  
Tidak dilakukan: upload, sinkronisasi, delete, forward, validate, submit, ganti akun, atau perubahan setting.

## Identitas dan koneksi

| Pemeriksaan | Hasil | Status |
|---|---|---|
| URL | `http://localhost:3000/?login=google-ok` | PASS |
| Dokumen utama | HTTP 200 | PASS |
| `/api/auth/me` | HTTP 200, authenticated true | PASS |
| Role | USER | PASS |
| Sekolah | SD NEGERI SIDAMEKAR | PASS |
| NPSN | 20233250 | PASS |
| Wilayah | Purwadadi, Subang, Jawa Barat | PASS |
| Periode | Kertas Kerja 2026 Semester I | PASS |
| Sumber dana | BOSP Reguler | PASS |
| Console JavaScript | 0 error | PASS |
| Endpoint data utama | HTTP 200 | PASS |
| `/api/settings` | HTTP 403 guard role | Catatan, bukan kegagalan halaman |

Endpoint yang teramati HTTP 200: auth/google-status, auth/me, school/editor-dataset, dataset-history, dataset-history/group, stage-payload, sheet/PAJAK, sheet/RO, sheet/REKAP TRIWULAN, sheet/REKAP BELANJA.

## Folder grouped history

```text
ARKAS 2026
ARKAS
SYNCED
Sinkron: 31/8/2026, 20.27.32
Dapat dihapus

Semester I 2026
BHP + BKU
VERIFIED
Sinkron: 27/8/2026, 15.27.34
Terkunci alur
```

Klik `Semester I 2026` berhasil membuka group BHP/BKU.

## Hasil modul read-only

| Modul | Baris/isi | Angka kunci | Status |
|---|---:|---|---|
| BKU | 436 baris | Saldo 6.903.636; Penerimaan 69.825.000; PDF `SAMPEL BKU SIDA.pdf` | PASS |
| BHP | 136 baris | Realisasi total 23.408.000; PDF `SAMPEL BHP SIDA.pdf` | PASS |
| PAJAK | 87 tbody rows | Contoh belanja 1.675.000; PPN dipungut 165.993 dan disetor 165.993 | PASS |
| RO | Tabel rincian objek | Pendapatan Dana BOS 69.825.000; Saldo Tahun Lalu 0; Bunga Bank 0 | PASS |
| REKAP SEMESTER | 1 baris, NO 616 | Salur 69.825.000; Barjas 38.304.364; Modal Peralatan 9.400.000; Modal Aset Lain 15.217.000; Total Belanja 62.921.364; Sisa 6.903.636; Bank 6.903.636; Jumlah Saldo 6.903.636; Selisih 0; VALID | PASS |
| REKAP BELANJA | 1 baris | Pendapatan 69.825.000; belanja 38.304.364 + 9.400.000 + 15.217.000; saldo 6.903.636 | PASS |
| BA REKON | Dokumen Triwulan I 2026 | Penerimaan Tahap I 69.825.000; Pengeluaran 62.921.364; Sisa 6.903.636; Kas Tunai 0 / Bank 0 | PASS dengan temuan |
| LAM BA REKON | Dokumen Triwulan I 2026 | Pendapatan BOS 69.825.000; Barjas 38.304.364; rincian objek tampil | PASS |
| SPTJM | Dokumen | Penerimaan 69.825.000; Pengeluaran 62.921.364; Sisa 6.903.636; Kas Tunai 0 / Bank 0 | PASS dengan temuan |
| ARKAS | 295 baris | Total rincian 139.650.000; Triwulan I–IV; PDF `RKAS SDN SIDAMEKAR.pdf` | PASS |

## Konsistensi angka terverifikasi

```text
Penerimaan                  69.825.000
Pengeluaran                 62.921.364
Sisa                         6.903.636
REKAP Bank                   6.903.636
REKAP Jumlah Saldo           6.903.636
REKAP Selisih                        0
REKAP Keterangan                 VALID
```

Aritmetika:

```text
0 + 69.825.000 - 62.921.364 = 6.903.636
```

## Temuan penting dibanding audit Admin Kecamatan

Pada akun sekolah, REKAP SEMESTER menampilkan:

```text
Bank          6.903.636
Jumlah Saldo  6.903.636
Selisih       0
Keterangan    VALID
```

Pada audit Admin Kecamatan sebelumnya, group data yang sama terlihat:

```text
Bank          0
Keterangan    SELISIH
```

Ini adalah inkonsistensi antar-role yang harus diverifikasi sebelum menyimpulkan formula salah. Kemungkinan sumber perbedaan harus ditelusuri pada jalur payload regional versus payload sekolah/metadata `rekap_edits`; laporan ini tidak mengubah formula atau data.

BA REKON dan SPTJM pada akun sekolah juga menampilkan Kas Tunai 0 / Bank 0 meskipun total sisa 6.903.636. Selain itu, audit melihat teks BA yang menyebut Tahun Anggaran 2025 pada dokumen berheader 2026, dan nomor surat SPTJM kosong.

## Bukti screenshot

- `audit_s_00_bku.png`
- `audit_s_01_bhp.png`
- `audit_s_02_pajak.png`
- `audit_s_03_ro.png`
- `audit_s_04_rekap_semester.png`
- `audit_s_05_rekap_belanja.png`
- `audit_s_06_ba_rekon.png`
- `audit_s_07_lam_ba_rekon.png`
- `audit_s_08_sptjm.png`
- `audit_s_09_arkas.png`

## Kesimpulan

- Audit akun sekolah: **PASS read-only** untuk identitas, folder, BKU, BHP, PAJAK, RO, rekap, dokumen turunan, dan ARKAS.
- HTTP data endpoints: **200** pada endpoint yang digunakan; console error: **0**.
- Temuan utama: hasil REKAP SEMESTER akun sekolah berbeda dari hasil Admin Kecamatan untuk group yang tampaknya sama.
- Tidak ada mutasi source, database, atau workflow selama audit.

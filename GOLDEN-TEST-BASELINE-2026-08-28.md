# Golden Test Engine — Baseline Tahap 1

Tanggal baseline: 2026-08-30
Commit source: `2b99d57 fix regional recap sync calculations`
Status: inventaris fixture tetap berlaku; golden comparator formal belum dibuat.

## Hasil inventaris

Golden test formal belum ada di repository:

- Tidak ada folder `golden/`.
- Tidak ada folder `fixtures/`.
- Tidak ada comparator output-versus-workbook.
- Test yang tersedia masih berupa contract/static test, isolasi runtime, E2E, dan assertion numerik ad-hoc.

## Input yang tersedia

### Workbook referensi

```text
1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx
```

- Memiliki 11 sheet.
- Periode pada nama workbook adalah 2025 Semester I.
- Cocok sebagai sumber struktur dan expected output hanya jika payload transaksi yang dipakai juga berasal dari periode yang sama dan sudah direkonsiliasi.

### Sample transaksi

```text
sample/SAMPEL BKU SIDA.pdf
sample/SAMPEL BHP SIDA.pdf
```

- BKU berisi transaksi sekolah SD NEGERI SIDAMEKAR, NPSN 20233250, periode 2026.
- BHP berisi transaksi 2026, termasuk Brosur Kecil dan transaksi April 2026.
- Sample ini valid untuk regression parser/engine periode 2026, tetapi tidak boleh langsung dibandingkan dengan workbook referensi 2025 sebagai golden pair.

### Output/test numerik existing

`scripts/test-api-flow.js` memiliki assertion cell-level untuk:

- RO;
- BA REKON;
- SPTJM;
- LAM BA REKON.

`scripts/e2e-test.js` memiliki assertion untuk:

- jumlah/saldo BKU;
- kode rekening BKU;
- jumlah/harga/realisasi BHP;
- sebagian output PAJAK/RO/REKAP;
- struktur dan isi export.

Assertion tersebut belum membaca expected output dari workbook referensi dan belum menjadi satu golden harness.

## Keputusan tahap 1

Comparator numerik belum dibuat pada tahap ini karena pasangan input/expected lintas periode akan menghasilkan false failure.

## Pilihan untuk tahap berikutnya

### Opsi A — Golden sesuai workbook referensi

Sediakan atau pilih PDF/payload BKU+BHP yang periodenya sama dengan workbook 2025, lalu rekonsiliasi expected cell untuk setiap sheet.

### Opsi B — Regression baseline 2026

Bekukan output parser sample 2026 sebagai fixture JSON read-only dan buat comparator engine 2026. Ini valid sebagai regression test 2026, tetapi bukan pembuktian kesamaan terhadap workbook 2025.

## Urutan implementasi setelah pilihan fixture dikunci

1. Simpan payload parser sebagai fixture read-only.
2. Simpan expected cell/output yang sudah disetujui.
3. Implementasikan normalisasi angka, tanggal, dan teks.
4. Buat comparator dengan laporan diff per sheet/cell.
5. Tambahkan npm script.
6. Jalankan sebelum dan sesudah perubahan engine.

## Status

```text
Tahap inventaris fixture : SELESAI
Comparator golden        : BELUM DIMULAI — menunggu fixture satu periode
Engine production        : TIDAK DIUBAH
```

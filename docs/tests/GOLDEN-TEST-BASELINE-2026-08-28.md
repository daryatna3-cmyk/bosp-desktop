# Golden Test Engine — Baseline Tahap 1

Tanggal baseline: 2026-08-30
Commit source: `2b99d57 fix regional recap sync calculations`
Status: golden comparator formal sudah dibuat dan PASS sebagai regression baseline 2026.

## Hasil implementasi

Golden harness tersedia di:

- `docs/tests/golden/fixtures/bosp-2026-sample.json` — input payload + master row read-only.
- `docs/tests/golden/expected/bosp-2026-sample.json` — expected info dan cell output yang disetujui.
- `scripts/test-golden.js` — engine runner, normalizer recursive, comparator, dan diff report.
- `package.json` — script `npm run test-golden`.

Hasil verifikasi:

```text
PASS bosp-2026-sample: 52 cells + 12 info fields
Golden tests: PASS
```

Comparator membandingkan info scalar/object dan cell output per sheet. Engine production tidak diubah.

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

## Keputusan fixture

Baseline yang dipakai adalah **Opsi B — Regression baseline 2026**. Sample transaksi 2026 tidak dipasangkan dengan workbook referensi 2025. Baseline ini menguji stabilitas parser/engine pada payload 2026; bukan pembuktian kesamaan terhadap workbook 2025.

Jika nanti tersedia payload dan expected workbook 2025 yang sudah direkonsiliasi, tambahkan fixture baru sebagai suite terpisah.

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
Comparator golden        : SELESAI — baseline 2026 PASS
Engine production        : TIDAK DIUBAH
```

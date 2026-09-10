'use strict';
/*
 * Normalizer tunggal untuk baris transaksi BKU/BHP.
 *
 * Latar: baris transaksi bisa masuk dari dua sumber dengan nama field berbeda —
 * jalur live (lib/supabase.js) memakai camelCase, sedangkan baris dataset riwayat
 * memakai nama kolom database (snake_case). Konsumen di server maupun tabel di
 * frontend membaca camelCase, sehingga baris snake_case tampil kosong.
 *
 * Aturan:
 *  - Idempoten: baris camelCase dilewatkan tanpa perubahan nilai.
 *  - Menerima snake_case, camelCase, dan varian huruf besar (mis. KDJNS).
 *  - Memakai semantik `??`: nilai 0 dan string kosong TIDAK dianggap "tidak ada".
 *  - Field asli tetap dipertahankan (spread), jadi tidak ada data yang hilang.
 *  - `kdjns` sengaja TIDAK diturunkan di sini; tampilan sudah menurunkannya dari
 *    `idBarang` saat kosong (lihat public/app.js), agar hanya ada satu sumber aturan.
 */

const BKU_ALIASES = [
  ['npsn', ['npsn', 'NPSN']],
  ['tanggal', ['tanggal', 'Tanggal', 'TANGGAL']],
  ['kodeKegiatan', ['kodeKegiatan', 'kode_kegiatan']],
  ['kodeRekening', ['kodeRekening', 'kode_rekening']],
  ['nomorBukti', ['nomorBukti', 'nomor_bukti']],
  ['uraian', ['uraian', 'URAIAN']],
  ['penerimaan', ['penerimaan', 'PENERIMAAN']],
  ['pengeluaran', ['pengeluaran', 'PENGELUARAN']],
  ['saldo', ['saldo', 'SALDO']],
  ['sourceRow', ['sourceRow', 'source_row']]
];

const BHP_ALIASES = [
  ['npsn', ['npsn', 'NPSN']],
  ['kdjns', ['kdjns', 'KDJNS', 'kd_jns']],
  ['tanggal', ['tanggal', 'Tanggal', 'TANGGAL']],
  ['kodeKegiatan', ['kodeKegiatan', 'kode_kegiatan']],
  ['kodeRekening', ['kodeRekening', 'kode_rekening']],
  ['nomorBukti', ['nomorBukti', 'nomor_bukti']],
  ['idBarang', ['idBarang', 'id_barang']],
  ['uraian', ['uraian', 'URAIAN']],
  ['jumlah', ['jumlah', 'JUMLAH']],
  ['hargaSatuan', ['hargaSatuan', 'harga_satuan']],
  ['realisasi', ['realisasi', 'REALISASI']],
  ['sourceRow', ['sourceRow', 'source_row']]
];

const ALIASES_BY_TYPE = { BKU: BKU_ALIASES, BHP: BHP_ALIASES };

function pickValue(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

function normalizeRow(row, aliases, fallbackNpsn) {
  if (!row || typeof row !== 'object') return row;
  const out = { ...row };
  for (const [target, keys] of aliases) {
    const value = pickValue(row, keys);
    if (value !== undefined) out[target] = value;
  }
  if (fallbackNpsn && !out.npsn) out.npsn = fallbackNpsn;
  return out;
}

function normalizeRows(rows, aliases, fallbackNpsn) {
  if (!Array.isArray(rows)) return [];
  return rows.map(row => normalizeRow(row, aliases, fallbackNpsn));
}

/* Normalisasi baris BKU. options.npsn dipakai sebagai cadangan bila baris tidak punya NPSN. */
function normalizeBkuRow(row, options = {}) {
  return normalizeRow(row, BKU_ALIASES, options.npsn);
}

function normalizeBhpRow(row, options = {}) {
  return normalizeRow(row, BHP_ALIASES, options.npsn);
}

function normalizeBkuRows(rows, options = {}) {
  return normalizeRows(rows, BKU_ALIASES, options.npsn);
}

function normalizeBhpRows(rows, options = {}) {
  return normalizeRows(rows, BHP_ALIASES, options.npsn);
}

/* Dispatcher berdasarkan tipe dataset. Tipe lain (mis. ARKAS) dilewatkan apa adanya. */
function normalizeTransactionRows(datasetType, rows, options = {}) {
  const aliases = ALIASES_BY_TYPE[String(datasetType || '').toUpperCase()];
  if (!aliases) return Array.isArray(rows) ? rows : [];
  return normalizeRows(rows, aliases, options.npsn);
}

module.exports = {
  normalizeBkuRow,
  normalizeBhpRow,
  normalizeBkuRows,
  normalizeBhpRows,
  normalizeTransactionRows
};

'use strict';

const DATASET_TYPES = new Set(['BKU', 'BHP']);
const DATASET_STATUSES = new Set(['DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED']);
const PERIOD_STATUSES = new Set(['OPEN', 'CLOSED', 'LOCKED']);

function clean(value) {
  return String(value == null ? '' : value).trim();
}

function normalizePeriod(input) {
  const year = Number(input && (input.tahunAnggaran ?? input.tahun_anggaran));
  const semester = Number(input && input.semester);
  const name = clean(input && (input.namaPeriode ?? input.nama_periode));
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error('TAHUN_ANGGARAN_INVALID');
  if (![1, 2].includes(semester)) throw new Error('SEMESTER_INVALID');
  if (!name) throw new Error('NAMA_PERIODE_REQUIRED');
  return { tahun_anggaran: year, semester, nama_periode: name };
}

function normalizeDatasetMeta(input) {
  const schoolId = clean(input && (input.schoolId ?? input.school_id));
  const periodeId = clean(input && (input.periodeId ?? input.periode_id));
  const datasetType = clean(input && (input.datasetType ?? input.dataset_type)).toUpperCase();
  const status = clean(input && input.status).toUpperCase() || 'DRAFT';
  if (!schoolId) throw new Error('SCHOOL_ID_REQUIRED');
  if (!periodeId) throw new Error('PERIODE_ID_REQUIRED');
  if (!DATASET_TYPES.has(datasetType)) throw new Error('DATASET_TYPE_INVALID');
  if (!DATASET_STATUSES.has(status)) throw new Error('DATASET_STATUS_INVALID');
  return {
    school_id: schoolId,
    periode_id: periodeId,
    dataset_type: datasetType,
    status,
    source_filename: clean(input && (input.sourceFilename ?? input.source_filename)) || null,
    source_hash: clean(input && (input.sourceHash ?? input.source_hash)) || null,
    parser_version: clean(input && (input.parserVersion ?? input.parser_version)) || null,
    metadata: input && input.metadata && typeof input.metadata === 'object' ? input.metadata : {}
  };
}

function assertTransition(from, to) {
  const oldStatus = clean(from).toUpperCase() || 'DRAFT';
  const nextStatus = clean(to).toUpperCase();
  if (!DATASET_STATUSES.has(oldStatus) || !DATASET_STATUSES.has(nextStatus)) throw new Error('DATASET_STATUS_INVALID');
  const allowed = {
    DRAFT: new Set(['DRAFT', 'SYNCED']),
    SYNCED: new Set(['SYNCED', 'FORWARDED']),
    FORWARDED: new Set(['FORWARDED', 'VERIFIED']),
    VERIFIED: new Set(['VERIFIED', 'LOCKED']),
    LOCKED: new Set(['LOCKED'])
  };
  if (!allowed[oldStatus].has(nextStatus)) throw new Error('DATASET_STATUS_TRANSITION_INVALID');
  return true;
}

function datasetKey(schoolId, periodeId, datasetType) {
  const type = clean(datasetType).toUpperCase();
  if (!clean(schoolId) || !clean(periodeId) || !DATASET_TYPES.has(type)) throw new Error('DATASET_KEY_INVALID');
  return `${clean(schoolId)}|${clean(periodeId)}|${type}`;
}

function rowValue(row, snake, camel, fallback = null) {
  return row[snake] !== undefined ? row[snake] : (row[camel] !== undefined ? row[camel] : fallback);
}

function normalizeDatabaseDate(value) {
  const text = clean(value);
  if (!text) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [year, month, day] = text.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) return text;
  }
  const match = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(text);
  if (!match) throw new Error('TRANSACTION_DATE_INVALID');
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) throw new Error('TRANSACTION_DATE_INVALID');
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Parser PDF mempertahankan format Indonesia, misalnya "69.825.000".
// PostgreSQL numeric membutuhkan angka JSON/native, bukan string bertitik ribuan.
function parseLocalizedNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  let text = String(value).trim().replace(/[\u0000'"`]/g, '').replace(/^Rp\s*/i, '').replace(/\s+/g, '');
  if (!text || /^[-–—]+$/.test(text)) return fallback;
  let negative = false;
  if (/^\(.*\)$/.test(text)) { negative = true; text = text.slice(1, -1); }
  text = text.replace(/[^0-9,.-]/g, '');
  if (!text || !/[0-9]/.test(text)) return fallback;
  const comma = text.lastIndexOf(',');
  const dot = text.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) {
    if (comma > dot) text = text.replace(/\./g, '').replace(',', '.');
    else text = text.replace(/,/g, '');
  } else if (comma >= 0) {
    const tail = text.slice(comma + 1);
    text = tail.length <= 2 ? text.replace(',', '.') : text.replace(/,/g, '');
  } else if (dot >= 0) {
    const parts = text.split('.');
    if (parts.length > 1 && parts.slice(1).every(part => /^\d{3}$/.test(part))) text = parts.join('');
  }
  const parsed = Number(text);
  if (!Number.isFinite(parsed)) return fallback;
  return negative ? -Math.abs(parsed) : parsed;
}

function normalizeRows(rows, datasetType) {
  if (!Array.isArray(rows)) throw new Error('ROWS_MUST_BE_ARRAY');
  const type = clean(datasetType).toUpperCase();
  if (!DATASET_TYPES.has(type)) throw new Error('DATASET_TYPE_INVALID');
  return rows.map((row, index) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('ROW_INVALID');
    const sourceRow = Number(rowValue(row, 'source_row', 'sourceRow', 0));
    // Parser/frontend mempertahankan urutan PDF, tetapi payload lama belum selalu
    // membawa sourceRow. Kunci urutan upload agar DB-first dan admin tidak acak.
    const stableSourceRow = Number.isFinite(sourceRow) && sourceRow > 0 ? sourceRow : index + 1;
    if (type === 'BKU') {
      return {
        tanggal: normalizeDatabaseDate(rowValue(row, 'tanggal', 'date')),
        kode_kegiatan: rowValue(row, 'kode_kegiatan', 'kodeKegiatan'),
        kode_rekening: rowValue(row, 'kode_rekening', 'kodeRekening'),
        nomor_bukti: rowValue(row, 'nomor_bukti', 'nomorBukti'),
        uraian: clean(rowValue(row, 'uraian', 'description', '')),
        penerimaan: parseLocalizedNumber(rowValue(row, 'penerimaan', 'income', 0)),
        pengeluaran: parseLocalizedNumber(rowValue(row, 'pengeluaran', 'expense', 0)),
        saldo: rowValue(row, 'saldo', 'balance', null) == null || rowValue(row, 'saldo', 'balance', null) === ''
          ? null
          : parseLocalizedNumber(rowValue(row, 'saldo', 'balance', null), null),
        source_row: stableSourceRow
      };
    }
    return {
      tanggal: normalizeDatabaseDate(rowValue(row, 'tanggal', 'date')),
      kode_kegiatan: rowValue(row, 'kode_kegiatan', 'kodeKegiatan'),
      kode_rekening: rowValue(row, 'kode_rekening', 'kodeRekening'),
      nomor_bukti: rowValue(row, 'nomor_bukti', 'nomorBukti'),
      id_barang: rowValue(row, 'id_barang', 'idBarang'),
      uraian: clean(rowValue(row, 'uraian', 'description', '')),
        jumlah: parseLocalizedNumber(rowValue(row, 'jumlah', 'quantity', 0)),
        harga_satuan: parseLocalizedNumber(rowValue(row, 'harga_satuan', 'hargaSatuan', 0)),
        realisasi: parseLocalizedNumber(rowValue(row, 'realisasi', 'realization', 0)),
      source_row: stableSourceRow
    };
  });
}

module.exports = { DATASET_TYPES, DATASET_STATUSES, PERIOD_STATUSES, normalizePeriod, normalizeDatasetMeta, assertTransition, datasetKey, normalizeDatabaseDate, normalizeRows };

'use strict';

const periodeResolver = require('../public/periode-resolver');

const MAX_REGIONAL_FILES = 50;
const MAX_REGIONAL_TOTAL_BYTES = 50 * 1024 * 1024;
const ALLOWED_DATASET_TYPES = new Set(['bku', 'bhp']);

function clean(value) { return String(value == null ? '' : value).trim(); }
function normalizeNpsn(value) { return clean(value); }
function normalizeName(value) { return clean(value).replace(/\s+/g, ' ').toUpperCase(); }

function schoolMap(schools) {
  return new Map((Array.isArray(schools) ? schools : [])
    .map(s => [normalizeNpsn(s.npsn), s])
    .filter(([npsn]) => npsn));
}

function rowSemester(row) {
  const date = periodeResolver.parseDate(row && row.tanggal);
  if (!date) return null;
  return { year: date.year, semester: date.month <= 6 ? 1 : 2 };
}

function splitRowsByPeriod(rows, type) {
  const list = Array.isArray(rows) ? rows : [];
  const groups = new Map();
  const invalid = [];
  let fallback = null;
  for (const [index, row] of list.entries()) {
    const rawDate = clean(row && row.tanggal);
    const period = rowSemester(row);
    if (rawDate && !period) {
      invalid.push({ index, value: rawDate, type });
      continue;
    }
    if (period) fallback = period;
    const key = period ? `${period.year}-S${period.semester}` : null;
    if (key) {
      if (!groups.has(key)) groups.set(key, { ...period, rows: [] });
      groups.get(key).rows.push(row);
    } else {
      // Date-less rows can only be safely assigned when the file has exactly one period.
      if (!groups.has('__undated__')) groups.set('__undated__', { rows: [] });
      groups.get('__undated__').rows.push(row);
    }
  }
  const dated = [...groups.keys()].filter(k => k !== '__undated__');
  if (groups.has('__undated__')) {
    if (dated.length !== 1) return { groups: [], invalid: invalid.concat({ type, code: 'PERIOD_UNDATED_ROWS_AMBIGUOUS' }) };
    groups.get(dated[0]).rows.push(...groups.get('__undated__').rows);
    groups.delete('__undated__');
  }
  if (invalid.length) return { groups: [], invalid };
  return { groups: [...groups.values()], invalid: [], fallback };
}

function validateFileIdentity(result, schools) {
  const meta = result && result.meta || {};
  const npsn = normalizeNpsn(meta.npsn);
  const name = normalizeName(meta.namaSekolah);
  if (!npsn || !name) return { ok: false, code: 'PDF_IDENTITY_MISSING', message: 'NPSN dan Nama Sekolah tidak terbaca dari PDF.' };
  const school = schoolMap(schools).get(npsn);
  if (!school) return { ok: false, code: 'REGIONAL_SCOPE_FORBIDDEN', message: 'Sekolah tidak berada dalam scope Admin Kecamatan.' };
  if (normalizeName(school.nama_sekolah) !== name) return { ok: false, code: 'PDF_SCHOOL_MISMATCH', message: 'Nama Sekolah tidak sesuai dengan master NPSN.' };
  const types = [];
  if (Array.isArray(result.bku) && result.bku.length) types.push('bku');
  if (Array.isArray(result.bhp) && result.bhp.length) types.push('bhp');
  if (!types.length || types.some(type => !ALLOWED_DATASET_TYPES.has(type))) return { ok: false, code: 'PDF_DATASET_EMPTY', message: 'PDF tidak berisi baris BKU atau BHP.' };
  return { ok: true, npsn, school, types };
}

function groupParsedFiles(parsedFiles, schools) {
  const groups = new Map();
  const results = [];
  const errors = [];
  for (const item of Array.isArray(parsedFiles) ? parsedFiles : []) {
    const identity = validateFileIdentity(item.result, schools);
    if (!identity.ok) {
      errors.push({ filename: item.filename, ...identity });
      results.push({ filename: item.filename, ok: false, code: identity.code, error: identity.message });
      continue;
    }
    const fileGroups = [];
    for (const type of identity.types) {
      const split = splitRowsByPeriod(item.result[type], type);
      if (split.invalid.length || !split.groups.length) {
        const error = { filename: item.filename, ok: false, code: 'PERIOD_INVALID', error: `Periode ${type.toUpperCase()} tidak dapat ditentukan.` };
        errors.push(error); results.push(error); break;
      }
      for (const period of split.groups) {
        const key = `${identity.npsn}|${period.year}|${period.semester}`;
        if (!groups.has(key)) groups.set(key, { key, npsn: identity.npsn, school: identity.school, year: period.year, semester: period.semester, sumberDana: clean(item.result.meta && (item.result.meta.sumberDana || item.result.meta.sumber_dana)) || null, bku: [], bhp: [], files: [] });
        const group = groups.get(key);
        group[type].push(...period.rows);
        if (!group.files.includes(item.filename)) group.files.push(item.filename);
        fileGroups.push({ type: type.toUpperCase(), year: period.year, semester: period.semester, rows: period.rows.length });
      }
    }
    if (!errors.some(e => e.filename === item.filename)) results.push({ filename: item.filename, ok: true, npsn: identity.npsn, school: identity.school.nama_sekolah, groups: fileGroups });
  }
  return { groups: [...groups.values()], results, errors };
}

module.exports = { MAX_REGIONAL_FILES, MAX_REGIONAL_TOTAL_BYTES, clean, normalizeNpsn, normalizeName, rowSemester, splitRowsByPeriod, validateFileIdentity, groupParsedFiles };

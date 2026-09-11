'use strict';
/*
 * Registry template Kertas Kerja.
 *
 * Mengikuti catatan scope lama (docs/SCOPE-GABUNGAN-BOSP.md §5 dan §14):
 *  - template diunggah dari akun admin dan disimpan sebagai VERSI BARU, tidak
 *    pernah menimpa berkas lama;
 *  - setiap versi punya metadata lengkap (id, nama berkas asli, checksum,
 *    pengunggah, waktu, tahun anggaran, semester, jenis, status, hasil validasi);
 *  - versi diikat ke periode, sehingga periode lama tetap memakai template lama;
 *  - berkas divalidasi sebelum disimpan (minimal 11 sheet + sheet inti wajib),
 *    kecuali template RKAS dan BKU/PAJAK/BHP yang memang tidak berstruktur 11 sheet.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// BOSP_TEMPLATE_DIR dipakai oleh test supaya tidak menulis ke folder template asli.
const TEMPLATE_DIR = process.env.BOSP_TEMPLATE_DIR
  ? path.resolve(process.env.BOSP_TEMPLATE_DIR)
  : path.join(__dirname, '..', 'template');
const VERSIONS_DIR = path.join(TEMPLATE_DIR, 'versions');
const REGISTRY_PATH = path.join(TEMPLATE_DIR, 'registry.json');

const MIN_SHEETS = 11;
const CORE_SHEETS = [
  'DAFTAR SEKOLAH', 'KODE REKENING', 'BKU', 'PAJAK', 'RO', 'REKAP BELANJA',
  'BA REKON', 'LAM BA REKON', 'SPTJM', 'BHP'
];
const REKAP_SHEET_RE = /^rekap[_ ]*(semester|triwulan)\s*(i{1,3}v?|iv|\d+)\s*$/i;
const JENIS_TEMPLATE = ['SEKOLAH', 'ADMIN_PERSEKOLAH', 'ADMIN_LENGKAP'];
const STATUSES = ['DRAFT', 'AKTIF', 'RETIRED', 'ARCHIVED'];
// Template yang struktur sheet-nya memang bukan 11 sheet standar.
const STRUKTUR_KHUSUS = [
  { pola: /rkas/i, label: 'RKAS' },
  { pola: /bku[-_ ]*pajak[-_ ]*bhp/i, label: 'BKU/PAJAK/BHP' }
];

function fail(message, code, status = 400) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

function ensureDirs() {
  fs.mkdirSync(VERSIONS_DIR, { recursive: true });
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function decodeXml(value) {
  return String(value)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&');
}

function readRegistry() {
  try {
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      templates: Array.isArray(parsed.templates) ? parsed.templates : [],
      bindings: Array.isArray(parsed.bindings) ? parsed.bindings : []
    };
  } catch (e) {
    if (e.code === 'ENOENT') return { templates: [], bindings: [] };
    throw fail('Registry template tidak dapat dibaca: ' + e.message, 'TEMPLATE_REGISTRY_UNREADABLE', 500);
  }
}

function writeRegistry(registry) {
  ensureDirs();
  const tmp = REGISTRY_PATH + '.tmp-' + process.pid + '-' + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(registry, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, REGISTRY_PATH);
}

/** Nama sheet di dalam berkas XLSX. Melempar bila bukan XLSX yang sah. */
async function workbookSheetNames(buffer) {
  const JSZip = require('jszip');
  let zip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch (e) {
    throw fail('Berkas bukan XLSX yang sah (arsip tidak dapat dibuka).', 'TEMPLATE_NOT_XLSX');
  }
  const wb = zip.file('xl/workbook.xml');
  if (!wb) throw fail('Berkas bukan XLSX yang sah (xl/workbook.xml tidak ditemukan).', 'TEMPLATE_NOT_XLSX');
  const xml = await wb.async('string');
  const names = [...xml.matchAll(/<sheet\b[^>]*name="([^"]+)"/g)].map(m => decodeXml(m[1]));
  if (!names.length) throw fail('Workbook tidak memuat satu sheet pun.', 'TEMPLATE_NO_SHEETS');
  return names;
}

/**
 * Validasi struktur workbook.
 * Mengembalikan { ok, kind, sheets, rekapSheet, coreMissing, errors, warnings }.
 */
function validateWorkbook(sheetNames, originalFilename) {
  const nama = String(originalFilename || '');
  const khusus = STRUKTUR_KHUSUS.find(item => item.pola.test(nama));
  const sheets = sheetNames.map(name => String(name).trim());
  const upper = new Set(sheets.map(name => name.toUpperCase()));
  const errors = [];
  const warnings = [];
  const result = {
    ok: true, kind: khusus ? 'STRUKTUR_KHUSUS' : 'STANDAR', strukturKhusus: khusus ? khusus.label : null,
    sheets, rekapSheet: null, coreMissing: [], errors, warnings
  };

  // Nama sheet ganda membuat pembacaan tidak deterministik.
  const seen = new Set();
  for (const name of sheets) {
    const key = name.toUpperCase();
    if (seen.has(key)) errors.push('Nama sheet ganda: ' + name);
    seen.add(key);
  }

  if (khusus) {
    // RKAS / BKU-PAJAK-BHP: cukup satu sheet, tidak dipaksa 11 sheet.
    warnings.push('Template ' + khusus.label + ' tidak divalidasi terhadap 11 sheet standar.');
    result.ok = errors.length === 0;
    return result;
  }

  if (sheets.length < MIN_SHEETS) {
    errors.push('Workbook hanya memuat ' + sheets.length + ' sheet; minimal ' + MIN_SHEETS + ' sheet.');
  }

  result.coreMissing = CORE_SHEETS.filter(name => !upper.has(name.toUpperCase()));
  if (result.coreMissing.length) {
    errors.push('Sheet inti tidak ditemukan: ' + result.coreMissing.join(', ') + '.');
  }

  const rekap = sheets.find(name => REKAP_SHEET_RE.test(name));
  if (!rekap) {
    errors.push('Tidak ada sheet Rekap (Semester I/II atau Triwulan I-IV).');
  } else {
    result.rekapSheet = rekap;
  }

  result.ok = errors.length === 0;
  return result;
}

function normalizePeriode(tahunAnggaran, semester) {
  const tahun = Number(tahunAnggaran);
  if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) {
    throw fail('Tahun anggaran tidak sah.', 'TEMPLATE_YEAR_INVALID');
  }
  const sem = semester === null || semester === undefined || semester === '' ? null : Number(semester);
  if (sem !== null && ![1, 2].includes(sem)) {
    throw fail('Semester harus 1 atau 2.', 'TEMPLATE_SEMESTER_INVALID');
  }
  return { tahun, semester: sem };
}

function normalizeJenis(jenis) {
  const value = String(jenis || '').trim().toUpperCase();
  if (!JENIS_TEMPLATE.includes(value)) {
    throw fail('Jenis template tidak dikenal: ' + (jenis || '(kosong)'), 'TEMPLATE_JENIS_INVALID');
  }
  return value;
}

/**
 * Simpan template baru sebagai versi immutable.
 * `buffer` = isi berkas, `meta` = { jenis, tahunAnggaran, semester, catatan }.
 */
async function saveTemplate({ buffer, originalFilename, meta = {}, user = {} }) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) {
    throw fail('Berkas template kosong.', 'TEMPLATE_EMPTY');
  }
  const name = String(originalFilename || 'template.xlsx');
  if (!/\.xlsx$/i.test(name)) {
    throw fail('Template harus berformat .xlsx.', 'TEMPLATE_NOT_XLSX');
  }
  const jenis = normalizeJenis(meta.jenis);
  const periode = normalizePeriode(meta.tahunAnggaran, meta.semester);
  const sheetNames = await workbookSheetNames(buffer);
  const validation = validateWorkbook(sheetNames, name);
  if (!validation.ok) {
    throw fail('Template ditolak: ' + validation.errors.join(' '), 'TEMPLATE_VALIDATION_FAILED', 422);
  }

  const checksum = sha256(buffer);
  const registry = readRegistry();
  const duplicate = registry.templates.find(item => item.checksum === checksum && item.jenis === jenis);
  if (duplicate) {
    throw fail('Template dengan isi identik sudah pernah diunggah (' + duplicate.templateId + ').', 'TEMPLATE_DUPLICATE', 409);
  }

  ensureDirs();
  const templateId = 'tpl-' + Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex');
  const storedName = templateId + '.xlsx';
  const storedPath = path.join(VERSIONS_DIR, storedName);
  // Versi baru selalu berkas baru: template lama tidak pernah ditimpa.
  fs.writeFileSync(storedPath, buffer);

  const record = {
    templateId,
    storedFile: path.join('versions', storedName),
    originalFilename: name,
    checksum,
    sizeBytes: buffer.length,
    jenis,
    tahunAnggaran: periode.tahun,
    semester: periode.semester,
    status: 'DRAFT',
    uploadedBy: String(user.email || user.username || user.name || ''),
    uploadedById: user.id || null,
    uploadedRole: user.role || null,
    uploadedAt: new Date().toISOString(),
    catatan: String(meta.catatan || '').slice(0, 500),
    validation: {
      kind: validation.kind,
      strukturKhusus: validation.strukturKhusus,
      sheetCount: validation.sheets.length,
      sheets: validation.sheets,
      rekapSheet: validation.rekapSheet,
      coreMissing: validation.coreMissing,
      warnings: validation.warnings
    }
  };
  registry.templates.push(record);
  writeRegistry(registry);
  return record;
}

function listTemplates() {
  const registry = readRegistry();
  const bound = new Map(registry.bindings.map(b => [b.jenis + '|' + b.tahun + '|' + (b.semester === null ? '-' : b.semester), b.templateId]));
  return {
    templates: registry.templates.slice().sort((a, b) => String(b.uploadedAt).localeCompare(String(a.uploadedAt))),
    bindings: registry.bindings.slice().sort((a, b) => String(b.boundAt).localeCompare(String(a.boundAt))),
    boundIndex: Object.fromEntries(bound),
    minSheets: MIN_SHEETS,
    coreSheets: CORE_SHEETS,
    jenis: JENIS_TEMPLATE
  };
}

function findTemplate(templateId) {
  const registry = readRegistry();
  const record = registry.templates.find(item => item.templateId === templateId);
  if (!record) throw fail('Template tidak ditemukan: ' + templateId, 'TEMPLATE_NOT_FOUND', 404);
  return { registry, record };
}

/** Ikat template ke satu periode. Satu periode hanya punya satu template aktif. */
function bindTemplate(templateId, { jenis, tahunAnggaran, semester } = {}, user = {}) {
  const { registry, record } = findTemplate(templateId);
  if (record.status === 'RETIRED' || record.status === 'ARCHIVED') {
    throw fail('Template berstatus ' + record.status + ' tidak dapat diikat ke periode.', 'TEMPLATE_NOT_BINDABLE', 409);
  }
  const jenisValue = normalizeJenis(jenis || record.jenis);
  const periode = normalizePeriode(
    tahunAnggaran === undefined ? record.tahunAnggaran : tahunAnggaran,
    semester === undefined ? record.semester : semester
  );
  if (periode.tahun !== record.tahunAnggaran || periode.semester !== record.semester) {
    // Binding tidak boleh memindahkan template lintas periode tanpa jejak.
    record.tahunAnggaran = periode.tahun;
    record.semester = periode.semester;
  }
  // Periode yang sama: template aktif sebelumnya dipensiunkan, berkasnya tetap ada.
  registry.bindings
    .filter(b => b.jenis === jenisValue && b.tahun === periode.tahun && b.semester === periode.semester && b.active !== false)
    .forEach(b => { b.active = false; b.supersededAt = new Date().toISOString(); });
  const binding = {
    jenis: jenisValue,
    tahun: periode.tahun,
    semester: periode.semester,
    templateId,
    active: true,
    boundAt: new Date().toISOString(),
    boundBy: String(user.email || user.username || '')
  };
  registry.bindings.push(binding);
  record.jenis = jenisValue;
  record.status = 'AKTIF';
  writeRegistry(registry);
  return binding;
}

function setTemplateStatus(templateId, status, user = {}) {
  const value = String(status || '').trim().toUpperCase();
  if (!STATUSES.includes(value)) {
    throw fail('Status template tidak dikenal: ' + status, 'TEMPLATE_STATUS_INVALID');
  }
  const { registry, record } = findTemplate(templateId);
  record.status = value;
  record.statusChangedAt = new Date().toISOString();
  record.statusChangedBy = String(user.email || user.username || '');
  if (value === 'RETIRED' || value === 'ARCHIVED') {
    registry.bindings
      .filter(b => b.templateId === templateId && b.active !== false)
      .forEach(b => { b.active = false; b.releasedAt = new Date().toISOString(); });
  }
  writeRegistry(registry);
  return record;
}

/**
 * Template aktif untuk sebuah periode. Mengembalikan null bila belum ada ikatan,
 * supaya pemanggil bisa jatuh ke template bawaan (perilaku lama tetap aman).
 */
function resolveTemplatePath({ jenis, tahunAnggaran, semester } = {}) {
  let jenisValue;
  let periode;
  try {
    jenisValue = normalizeJenis(jenis);
    periode = normalizePeriode(tahunAnggaran, semester);
  } catch (e) {
    return null;
  }
  const registry = readRegistry();
  const binding = registry.bindings
    .filter(b => b.jenis === jenisValue && b.tahun === periode.tahun
      && b.semester === periode.semester && b.active !== false)
    .sort((a, b) => String(b.boundAt).localeCompare(String(a.boundAt)))[0];
  if (!binding) return null;
  const record = registry.templates.find(item => item.templateId === binding.templateId);
  if (!record || record.status === 'RETIRED' || record.status === 'ARCHIVED') return null;
  const full = path.join(TEMPLATE_DIR, record.storedFile);
  return fs.existsSync(full) ? full : null;
}

module.exports = {
  MIN_SHEETS, CORE_SHEETS, JENIS_TEMPLATE, STATUSES, VERSIONS_DIR, REGISTRY_PATH,
  workbookSheetNames, validateWorkbook, saveTemplate, listTemplates, bindTemplate,
  setTemplateStatus, resolveTemplatePath
};

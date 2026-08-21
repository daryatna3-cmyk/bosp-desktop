'use strict';

const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, '..', 'server.js');
const source = fs.readFileSync(serverPath, 'utf8');

const expected = [
  { route: "app.post('/api/upload'", guard: 'requireSchoolUpload' },
  { route: "app.post('/api/upload-arkas'", guard: 'requireSchoolUpload' },
  { route: "app.post('/api/sync-payload'", guard: 'requireSchoolPayloadSelf' },
  { route: "app.post('/api/export-excel'", guard: 'requireSchoolPayloadSelf' },
  { route: "app.post('/api/export-arkas'", guard: 'requireSchoolPayloadSelf' },
  { route: "app.post('/api/export-pdf'", guard: 'requireSchoolPayloadSelf' },
  { route: "app.post('/api/export-full'", guard: 'requireSchoolPayloadSelf' },
  { route: "app.get('/api/sheets'", guard: 'requireSchoolOrSuperAdmin' },
  { route: "app.get('/api/sheet/:name'", guard: 'requireScopedSheetViewer' },
  { route: "app.post('/api/sheet/:name/save'", guard: 'requireSuperAdmin' },
  { route: "app.get('/api/settings'", guard: 'requireSuperAdmin' },
  { route: "app.get('/api/admin/region/schools'", guard: 'requireRegionalRead' },
  { route: "app.get('/api/admin/region/summary'", guard: 'requireRegionalRead' }
];

const failures = [];
for (const item of expected) {
  const index = source.indexOf(item.route);
  if (index < 0) {
    failures.push(`${item.route}: route tidak ditemukan`);
    continue;
  }
  const line = source.slice(index, source.indexOf('\n', index));
  if (!line.includes(item.guard)) failures.push(`${item.route}: guard ${item.guard} tidak terpasang (${line.trim()})`);
}

for (const helper of ['function requireRole', 'function requireSuperAdmin', 'function requireSchoolSelf', 'function requireSchoolUpload', 'function requireRegionalRead', 'function requireSchoolPayloadSelf', 'function requireSchoolOrSuperAdmin', 'function requireScopedSheetViewer']) {
  if (!source.includes(helper)) failures.push(`helper hilang: ${helper}`);
}

if (!source.includes("code: 'MASTER_FORBIDDEN'")) failures.push('master viewer belum default-deny untuk sekolah');
if (!source.includes("const REGIONAL_WORK_SHEETS = new Set(['ARKAS', 'BKU', 'PAJAK', 'RO', 'REKAP TRIWULAN', 'REKAP BELANJA', 'BA REKON', 'LAM BA REKON', 'SPTJM', 'BHP'])")) failures.push('regional work sheet allowlist hilang');
if (!source.includes("code: 'REGIONAL_SHEET_FORBIDDEN'")) failures.push('regional sheet non-work belum ditolak');
if (!source.includes('req.regionalSheetScope')) failures.push('regional scope belum ditempel dari session');
if (!source.includes("const SCHOOL_TYPE_FILTERS = { ADMIN_KECAMATAN: 'SD_NEGERI', ADMIN_KABUPATEN: 'SD_SMP_NEGERI' }")) failures.push('filter tipe sekolah regional hilang');
if (!source.includes('published')) failures.push('status published payload regional hilang');
if (!source.includes('buildRegionalCollection')) failures.push('koleksi payload regional hilang');
if (!source.includes('ARKAS') || !source.includes('BHP')) failures.push('sheet kerja regional belum lengkap');

const defaultDenyChecks = [
  ['school self NPSN required', "code: 'SCHOOL_SCOPE_REQUIRED'"],
  ['school self NPSN mismatch', "code: 'SCHOOL_SCOPE_FORBIDDEN'"],
  ['regional admin scope validation', "code: 'REGIONAL_SCOPE_REQUIRED'"],
  ['regional work sheet allowlist deny', "code: 'REGIONAL_SHEET_FORBIDDEN'"],
  ['role default deny', "code: 'ROLE_FORBIDDEN'"]
];
for (const [label, marker] of defaultDenyChecks) {
  if (!source.includes(marker)) failures.push(`${label}: marker tidak ditemukan`);
}

const result = {
  ok: failures.length === 0,
  checkedRoutes: expected.length,
  checkedHelpers: 8,
  failures
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;

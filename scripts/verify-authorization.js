'use strict';

const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, '..', 'server.js');
const source = fs.readFileSync(serverPath, 'utf8');
const supabaseSource = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');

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
  { route: "app.get('/api/admin/region/summary'", guard: 'requireRegionalRead' },
  /* Isian Kunci Admin Server: kunci itu membuka daftar perangkat sekolah, jadi
   * hanya peran admin yang boleh membacanya maupun menyimpannya. */
  { route: "app.get('/api/admin/kunci'", guard: 'requireRegionalRead' },
  { route: "app.post('/api/admin/kunci'", guard: 'requireRegionalRead' }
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
if (!source.includes("REGIONAL_RECAP_SHEETS")) failures.push('filter rekap regional hilang');
if (!source.includes('allowedNpsns')) failures.push('allowlist NPSN regional hilang');
if (!source.includes('regionalRole: req.currentUser.role')) failures.push('rekap regional belum meneruskan role ke allowlist sekolah');
if (!supabaseSource.includes('const isSdNegeri')) failures.push('filter SD Negeri Admin Kecamatan hilang');
if (!supabaseSource.includes('const isSmpNegeri')) failures.push('filter SMP Negeri Admin Kabupaten hilang');
if (!supabaseSource.includes('isNegeri && isSdNegeri')) failures.push('Admin Kecamatan belum dibatasi SD Negeri');
if (!supabaseSource.includes('isNegeri && (isSdNegeri || isSmpNegeri)')) failures.push('Admin Kabupaten belum mengizinkan SD/SMP Negeri');

const defaultDenyChecks = [
  ['school self NPSN required', "code: 'SCHOOL_SCOPE_REQUIRED'"],
  ['school self NPSN mismatch', "code: 'SCHOOL_SCOPE_FORBIDDEN'"],
  ['regional admin default deny', "code: 'REGIONAL_SCOPE_REQUIRED'"],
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

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

assert.ok(server.includes('async function resolveSchoolExportPayload'), 'resolver DB-first harus ada');
/* Sejak 2026-11-24 resolver punya opsi kedua `{ preferStaged }` (unduhan memakai
 * hasil upload terakhir walau belum Sinkron — permintaan pemilik), dan RKAS
 * memakai `{ forRkasExport: true }`. Uji lama menuntut pemanggilan TANPA opsi
 * sama sekali, jadi selalu merah walau keempat rute tetap DB-first.
 * Yang dijaga sekarang (lebih ketat, bukan lebih longgar):
 *   - kedua opsi WAJIB bawaan FALSE;
 *   - setiap rute unduhan benar-benar memanggil resolver;
 *   - `forRkasExport: true` hanya boleh ada di rute RKAS.
 * Dibetulkan 2026-12-06. */
assert.ok(
  /async function resolveSchoolExportPayload\(req, body = \{\}, \{ forRkasExport = false, preferStaged = false \} = \{\}\) \{/.test(server),
  'opsi resolver harus bawaan FALSE (forRkasExport & preferStaged)'
);

function blokRute(tanda) {
  const mulai = server.indexOf(tanda);
  assert.ok(mulai >= 0, 'rute ' + tanda + ' harus ada');
  const sesudah = server.indexOf("\napp.post(", mulai + tanda.length);
  return server.slice(mulai, sesudah > 0 ? sesudah : mulai + 4000);
}

for (const pasangan of [
  ["app.post('/api/export-excel', requireSchoolPayloadSelf", 'Excel'],
  ["app.post('/api/export-arkas', requireSchoolPayloadSelf", 'RKAS'],
  ["app.post('/api/export-pdf', requireSchoolPayloadSelf", 'PDF'],
  ["app.post('/api/export-full', requireSchoolPayloadSelf", 'Template Lengkap']
]) {
  const [tanda, label] = pasangan;
  const blok = blokRute(tanda);
  assert.ok(/const payload = await resolveSchoolExportPayload\(/.test(blok), label + ' harus DB-first');
  if (label !== 'RKAS') {
    assert.ok(!/forRkasExport:\s*true/.test(blok), label + ' tidak boleh memuat RKAS (forRkasExport: true)');
  }
}
assert.ok(/forRkasExport:\s*true/.test(blokRute("app.post('/api/export-arkas', requireSchoolPayloadSelf")), 'RKAS justru wajib forRkasExport: true');
assert.ok(server.includes("const periodId = user.role === 'SUPER_ADMIN' ? (body.periodeId || null) : null;"), 'akun sekolah tidak boleh memilih periode arbitrer');
assert.ok(server.includes("if (process.env.BOSP_TEST_MODE !== 'true' && schoolViewer && npsn && supabaseConfigured() && (DEPENDENT_SHEETS.has(name) || ['BKU', 'BHP'].includes(sheetUpper)))"), 'viewer sekolah harus reload payload DB setelah restart');
console.log('DB-first contract tests: PASS');

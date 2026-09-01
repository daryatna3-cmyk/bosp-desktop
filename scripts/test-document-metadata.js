const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { compute } = require('../lib/engine');
const { viewSheet } = require('../lib/xlsx-ops');

const serverSource = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
assert.match(serverSource, /sptjm_nomor:\s*String\(payload\.metadata/);

(async () => {
  const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'golden', 'fixtures', 'bosp-2026-sample.json'), 'utf8'));
  const template = path.join(__dirname, '..', 'template', 'Template Kertas Kerja BOSP.xlsx');
  const master = (await viewSheet('DAFTAR SEKOLAH', 1200, null, template)).rows;
  const withNumber = await compute({ ...fixture.payload, metadata: { sptjm_nomor: '   SP/001/SDN-SIDA/2026  ' } }, master);
  const get = (sheet, r, c) => withNumber.overrides[sheet] && withNumber.overrides[sheet][`${r}:${c}`];
  assert.strictEqual(get('SPTJM', 2, 'A'), 'Nomor :  SP/001/SDN-SIDA/2026');
  assert.match(get('BA REKON', 2, 'A'), /TAHUN 2026/);
  assert.match(get('LAM BA REKON', 2, 'A'), /Tahun 2026/);
  assert.match(get('SPTJM', 9, 'A'), /Tahun Anggaran 2026/);
  assert.match(get('SPTJM', 29, 'G'), /Januari 2026/);

  const withoutNumber = await compute(fixture.payload, master);
  const getEmpty = (sheet, r, c) => withoutNumber.overrides[sheet] && withoutNumber.overrides[sheet][`${r}:${c}`];
  assert.strictEqual(getEmpty('SPTJM', 2, 'A'), undefined, 'nomor kosong tidak boleh dibuat otomatis');
  console.log('Document metadata tests: PASS');
})().catch(error => { console.error(error.stack || error); process.exit(1); });

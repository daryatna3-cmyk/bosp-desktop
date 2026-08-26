'use strict';

const assert = require('assert');
const { groupParsedFiles, splitRowsByPeriod } = require('../lib/regional-upload-contract');

const schoolA = { id: 'school-a', npsn: '11111111', nama_sekolah: 'SD NEGERI A', status: 'NEGERI' };
const schoolB = { id: 'school-b', npsn: '22222222', nama_sekolah: 'SD NEGERI B', status: 'NEGERI' };
const bku = n => [{ tanggal: '01-01-2025', uraian: `BKU ${n}`, penerimaan: 0, pengeluaran: 10, saldo: 0 }];
const bhp = n => [{ tanggal: '02-01-2025', uraian: `BHP ${n}`, jumlah: 1, hargaSatuan: 10, realisasi: 10 }];

let result = groupParsedFiles([
  { filename: 'a.pdf', result: { meta: { npsn: schoolA.npsn, namaSekolah: schoolA.nama_sekolah }, bku: bku('A'), bhp: [] } },
  { filename: 'b.pdf', result: { meta: { npsn: schoolB.npsn, namaSekolah: schoolB.nama_sekolah }, bku: [], bhp: bhp('B') } }
], [schoolA, schoolB]);
assert.strictEqual(result.errors.length, 0);
assert.strictEqual(result.groups.length, 2);
assert.strictEqual(result.groups.find(g => g.npsn === schoolA.npsn).bku.length, 1);
assert.strictEqual(result.groups.find(g => g.npsn === schoolB.npsn).bhp.length, 1);

result = groupParsedFiles([{ filename: 'out.pdf', result: { meta: { npsn: '99999999', namaSekolah: 'SD NEGERI X' }, bku: bku('X'), bhp: [] } }], [schoolA]);
assert.strictEqual(result.errors[0].code, 'REGIONAL_SCOPE_FORBIDDEN');

result = groupParsedFiles([{ filename: 'both.pdf', result: { meta: { npsn: schoolA.npsn, namaSekolah: schoolA.nama_sekolah }, bku: bku('A'), bhp: bhp('A') } }], [schoolA]);
assert.strictEqual(result.groups.length, 1);
assert.strictEqual(result.groups[0].bku.length, 1);
assert.strictEqual(result.groups[0].bhp.length, 1);

const split = splitRowsByPeriod([{ tanggal: '01-06-2025', uraian: 'I' }, { tanggal: '01-07-2025', uraian: 'II' }], 'bku');
assert.strictEqual(split.groups.length, 2);
assert.deepStrictEqual(split.groups.map(x => x.semester), [1, 2]);

result = groupParsedFiles([
  { filename: 'valid.pdf', result: { meta: { npsn: schoolA.npsn, namaSekolah: schoolA.nama_sekolah }, bku: bku('A'), bhp: [] } },
  { filename: 'invalid.pdf', result: { meta: {}, bku: bku('bad'), bhp: [] } }
], [schoolA]);
assert.ok(result.errors.length > 0);
assert.strictEqual(result.groups.length, 1, 'contract keeps groups for caller to discard atomically');
console.log('Regional upload contract tests: PASS');

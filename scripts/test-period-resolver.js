'use strict';

const assert = require('assert');
const resolver = require('../public/periode-resolver');

function row(date) { return { tanggal: date }; }
function check(dates, expected) {
  const result = resolver.resolve({ bku: dates.map(row), bhp: [] });
  assert.strictEqual(result.valid, true);
  for (const [key, value] of Object.entries(expected)) assert.deepStrictEqual(result[key], value, `${key} mismatch`);
  return result;
}

check(['01-01-2026', '30-03-2026'], { tahun: 2026, triwulan: ['I'], semester: ['I'], periodKind: 'TRIWULAN', rangeLabel: 'Januari s/d Maret 2026' });
check(['01-04-2026', '30-06-2026'], { tahun: 2026, triwulan: ['II'], semester: ['I'], periodKind: 'TRIWULAN', rangeLabel: 'April s/d Juni 2026' });
check(['01-07-2026', '30-09-2026'], { tahun: 2026, triwulan: ['III'], semester: ['II'], periodKind: 'TRIWULAN', rangeLabel: 'Juli s/d September 2026' });
check(['01-10-2026', '30-12-2026'], { tahun: 2026, triwulan: ['IV'], semester: ['II'], periodKind: 'TRIWULAN', rangeLabel: 'Oktober s/d Desember 2026' });
check(['01-01-2026', '30-06-2026'], { tahun: 2026, triwulan: ['I', 'II'], semester: ['I'], periodKind: 'SEMESTER', periodLabel: 'Semester I 2026' });
check(['01-07-2026', '30-12-2026'], { tahun: 2026, triwulan: ['III', 'IV'], semester: ['II'], periodKind: 'SEMESTER', periodLabel: 'Semester II 2026' });
check(['01-01-2026', '01-04-2026', '01-07-2026', '01-10-2026', '30-12-2026'], { tahun: 2026, triwulan: ['I', 'II', 'III', 'IV'], semester: ['I', 'II'], periodKind: 'TAHUN', periodLabel: 'Tahun Anggaran 2026' });

const bkuOnly = resolver.resolve({ bku: [row('01-01-2026')], bhp: [] });
const bhpMixed = resolver.resolve({ bku: [row('01-01-2026')], bhp: [row('30-06-2026')] });
assert.deepStrictEqual(bkuOnly.triwulan, ['I']);
assert.deepStrictEqual(bhpMixed.triwulan, ['I', 'II']);
assert.strictEqual(bhpMixed.periodLabel, 'Semester I 2026');

const crossYear = resolver.resolve({ bku: [row('31-12-2025'), row('01-01-2026')] });
assert.strictEqual(crossYear.valid, false);
assert.strictEqual(crossYear.code, 'PERIOD_CROSS_YEAR');
assert.strictEqual(resolver.resolve({ bku: [{ tanggal: '31-02-2026' }] }).code, 'PERIOD_DATES_REQUIRED');

console.log('Period resolver tests: PASS');

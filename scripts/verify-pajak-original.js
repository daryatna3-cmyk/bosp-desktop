'use strict';

const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

const checks = [
  ['PAJAK is not regional allowlist sheet', !server.includes("const isRegionalTableSheet = ['RO', 'PAJAK', 'REKAP TRIWULAN', 'REKAP BELANJA']")],
  ['PAJAK rows rebuilt from engine overrides after regional reset', server.includes("resetRegionalEmptySheet(out, name, regionalAllNpsns, regionalPublishedNpsns)") && server.includes("else if (sheetUpper === 'PAJAK')") && server.includes("applyRegionalPajakRows(out, computedEntries)")],
  ['PAJAK renderer remains enabled', app.includes("const editablePajak = sheetName === 'PAJAK'")],
  ['PAJAK original columns remain', app.includes("const actualSiplahCol = 'O'") && app.includes("c >= 14 && c <= 23")],
  ['Regional sheets keep scope allowlist (RO pindah ke alur pilih satu sekolah)', server.includes("const isRegionalTableSheet = ['REKAP_SEMESTER I', 'REKAP BELANJA']") && server.includes("const isRegionalSchoolSheet = ['RO', 'PAJAK', 'BKU', 'BHP', 'BA REKON', 'LAM BA REKON', 'SPTJM']")]
];
let failures = 0;
for (const [label, ok] of checks) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label);
  if (!ok) failures++;
}
console.log(`\nHASIL: ${failures ? failures + ' FAIL' : 'SEMUA PASS'}`);
process.exitCode = failures ? 1 : 0;

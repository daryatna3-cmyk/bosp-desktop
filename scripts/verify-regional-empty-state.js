'use strict';

const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

const checks = [
  ['regional viewer uses master allowlist', server.includes('const viewAllowedNpsns = regionalViewer && isRegionalTableSheet ? regionalAllNpsns : null')],
  ['regional recap keeps all master schools', server.includes('applyRegionalRekapTriwulanRows(out, computedEntries, regionalSchools') && server.includes('applyRegionalRekapBelanjaRows(out, computedEntries, regionalSchools') && server.includes('for (const [idx, school] of schools.entries())')],
  ['regional rows follow master school order', server.includes('function compareRegionalSchoolMasterOrder') && server.includes('sort(compareRegionalSchoolMasterOrder)') && server.includes('source_row')],
  ['regional rekap, PAJAK, and RO share one search filter', app.includes("const SEARCH_SHEETS = new Set(['Rekap_Semester I', 'REKAP BELANJA', 'RO', 'PAJAK'])") && app.includes("if (!SEARCH_SHEETS.has(mod.sheet))")],
  ['rekap filter recognizes Kecamatan and Kec headers', app.includes("/^(?:kecamatan|kec\\.?|kec)$/i.test(String(c.v || '').trim())")],
  ['editor and viewer share regional manual search data', app.includes('function renderRegionalSchoolSelectors') && app.includes("const editorInput = $('#editor-regional-school-select')") && app.includes("const viewInput = $('#regional-school-select')") && app.includes('resolveRegionalSchoolSearch') && app.includes('renderRegionalSchoolSelectors();')],
  ['regional data reset keeps structure', server.includes('function resetRegionalEmptySheet') && server.includes('const refs = new Set(dynamicRefs)')],
  ['document dynamic fields are cleared selectively', server.includes("'BA REKON': ['E7', 'E8', 'E9', 'L4") && server.includes("'SPTJM': ['E4', 'E5', 'F5")],
  ['frontend does not require total blanking', !server.includes("return res.json({ name, totalRows: 0, rawTotal: 0, rows: [], merges: [], cols: [], emptyState")],
  ['LAM compact class enabled for school and regional viewer', app.includes("wrap.classList.toggle('lam-compact-view'")],
  ['LAM KDRO stays nowrap', css.includes('#view-wrap.lam-compact-view .doc-table td:first-child') && css.includes('white-space: nowrap')]
];
let failures = 0;
for (const [label, ok] of checks) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label);
  if (!ok) failures++;
}
console.log(`\nHASIL: ${failures ? failures + ' FAIL' : 'SEMUA PASS'}`);
process.exitCode = failures ? 1 : 0;

'use strict';
const fs = require('fs');
const path = require('path');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const checks = [
  ['BKU accepts snake_case and camelCase code fields', app.includes('kodeKegiatan: row.kode_kegiatan ?? row.kodeKegiatan')],
  ['BHP accepts KDJNS and item id aliases', app.includes('kdjns: row.kdjns ?? row.KDJNS') && app.includes('idBarang: row.id_barang ?? row.idBarang')],
  ['history response carries regional synced schools', server.includes('const regionalSchools = group.summaryKind') && server.includes('regionalSchools')],
  ['history selection preserves regional synced schools', app.includes('data.regionalSyncedSchools')],
  ['history selection resets editor scroll', app.includes('editorWrap.scrollTop = 0')],
  ['history period is passed to regional editor route', app.includes("+ 'historyGroupId=' + encodeURIComponent(state.historyGroupId)")],
  ['regional editor resolves history period', server.includes('const historyPeriodId = historyGroupId')],
  // 2026-09-10: navigasi sekolah mencakup semua tab data KECUALI REKAP SEMESTER,
  // REKAP BELANJA, dan UNDUH (tiga tab terakhir dikunci di bawah).
  ['school navigation covers every data tab except the three excluded ones',
    app.includes("const REGIONAL_SCHOOL_TABS = new Set(['bku', 'bhp'])")
    && app.includes("const REGIONAL_VIEWER_SCHOOL_TABS = new Set(['pajak', 'ro', 'barekon', 'lam', 'sptjm'])")
    && ['rekap', 'belanja', 'unduh'].every(excluded => !new RegExp("REGIONAL_VIEWER_SCHOOL_TABS[^\\n]*'" + excluded + "'").test(app))]
];
let failed = 0;
for (const [label, ok] of checks) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + label);
  if (!ok) failed++;
}
if (failed) process.exit(1);
console.log('History navigation contract tests: PASS');

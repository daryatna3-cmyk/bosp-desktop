'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

assert.ok(app.includes('selectedHistoryNpsn: null'), 'selected history NPSN state exists');
assert.ok(app.includes('state.selectedHistoryNpsn = data.schoolNpsn || data.npsn || data.school?.npsn || null;'), 'history selection stores school context');
assert.ok(app.includes("const TRANSACTION_CONTEXT_SHEETS = new Set(['PAJAK', 'RO']);"), 'transaction tabs have selected context set');
assert.ok(app.includes('const transactionContextNpsn = regionalViewer && !liveAdminRo && !adminHistorySummary && state.selectedHistoryNpsn && TRANSACTION_CONTEXT_SHEETS.has(mod.sheet)'), 'selected context remains separate from school pager');
assert.ok(app.includes('const rekapSelectedNpsn = regionalViewer && REKAP_SHEETS.has(sheetName)'), 'reka​p uses selected context without filtering');
assert.ok(app.includes("tr.classList.add('rekap-selected-school')"), 'selected rekap row gets highlight class');
assert.ok(app.includes('const selectedRow = tbody.querySelector(\'tr.rekap-selected-school\');'), 'selected rekap row is found');
assert.ok(css.includes('tr.rekap-selected-school td'), 'selected rekap row has visual style');
assert.ok(app.includes('state.historyGroupId = null;'), 'login role switch clears history group context');
assert.ok(app.includes('state.selectedHistoryNpsn = null;'), 'login role switch clears selected school context');
assert.ok(app.includes('state.selectedHistorySchoolName = null;'), 'login role switch clears selected school name');
assert.ok(app.includes('const isSearchReset = !typedSearch && Boolean(mod && SEARCH_SHEETS.has(mod.sheet));'), 'empty search is handled as an explicit reset');
assert.ok(app.includes('if (isSearchReset && isRekapSearch)'), 'rekap reset clears selected school context');
assert.ok(app.includes('if (isSearchReset) {'), 'search reset runs explicit cleanup');
assert.ok(app.includes('state.viewCache = null;'), 'search reset invalidates filtered view cache');
assert.ok(app.includes("resetWrap.scrollTo({ top: 0, left: 0, behavior: 'auto' });"), 'search reset returns viewer scroll to top');
assert.ok(app.includes('const wrapRect = wrap.getBoundingClientRect();'), 'rekap highlight measures the viewer container');
assert.ok(app.includes('wrap.scrollTo({ top: Math.max(0, targetTop), behavior: \'smooth\' });'), 'rekap highlight scrolls the viewer container');
assert.ok(app.includes("function renderSchoolRekapChart(data, sheetName)"), 'school rekap chart renderer exists');
assert.ok(app.includes("if (!schoolViewer || !isTarget || !data || !Array.isArray(data.rows))"), 'chart is limited to school target tabs');
assert.ok(app.includes("renderSchoolRekapChart(data, mod.sheet);"), 'chart renders after school rekap table');
assert.ok(app.includes("String(td.dataset.cell || '').endsWith(':B')"), 'chart identifies school row by NPSN cell');
assert.ok(app.includes("endsWith(':' + col)"), 'chart reads rendered table cells by dataset key');
assert.ok(app.includes("const sisa = semester ? number('M') : number('J');"), 'chart reads remaining balance columns');
assert.ok(app.includes("const bank = Number(data.schoolBank ?? number('P'));"), 'chart uses synchronized school bank value');
assert.ok(app.includes("const salur = number(semester ? 'H' : 'E');"), 'chart reads distribution columns');
assert.ok(app.includes("const totalBelanja = semester ? number('L') : number('G') + number('H') + number('I');"), 'chart reads total spending columns');
assert.ok(app.includes("fixVisibleLabel") && app.includes("replace(/&amp;/gi, '&')"), 'visible labels normalize HTML entity ampersand');
assert.ok(app.includes("school-metric-grid"), 'reference metric card grid exists');
assert.ok(app.includes("ICON JUMLAH SALUR.png") && app.includes("ICON TOTAL BELANJA.png") && app.includes("ICON SISA DANA.png") && app.includes("ICON PERSENTASE SERAPAN.png") && app.includes("ICON SISA BANK.png"), 'metric cards use named reference icon assets');
assert.ok(app.includes("/ref-assets/rencana%20perubahan%20UI/Icon%20Card/"), 'metric card asset route exists');
assert.ok(app.includes("school-donut-layout"), 'reference donut panel exists');
assert.ok(app.includes("school-donut-labels") && app.includes("Math.sin") && app.includes("Math.cos"), 'donut percentages use segment coordinates');
assert.ok(app.includes("school-compare-chart"), 'reference comparison panel exists');
assert.ok(app.includes("school-trend-chart"), 'reference trend panel exists');
assert.ok(html.includes('id="view-chart"'), 'school chart mount exists');
assert.ok(css.includes('.school-metric-grid') && css.includes('.school-donut-layout'), 'reference chart styles exist');

console.log('History cross-tab contract tests: PASS');

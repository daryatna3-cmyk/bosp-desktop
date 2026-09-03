'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

assert.ok(app.includes('selectedHistoryNpsn: null'), 'selected history NPSN state exists');
assert.ok(app.includes('state.selectedHistoryNpsn = data.schoolNpsn || data.npsn || data.school?.npsn || null;'), 'history selection stores school context');
assert.ok(app.includes("const TRANSACTION_CONTEXT_SHEETS = new Set(['PAJAK', 'RO']);"), 'transaction tabs have selected context set');
assert.ok(app.includes('const transactionContextNpsn = regionalViewer && state.selectedHistoryNpsn && TRANSACTION_CONTEXT_SHEETS.has(mod.sheet)'), 'selected context is applied only to transaction viewer');
assert.ok(app.includes('const rekapSelectedNpsn = regionalViewer && REKAP_SHEETS.has(sheetName)'), 'reka​p uses selected context without filtering');
assert.ok(app.includes("tr.classList.add('rekap-selected-school')"), 'selected rekap row gets highlight class');
assert.ok(app.includes('selectedRow.scrollIntoView'), 'selected rekap row is focused');
assert.ok(css.includes('tr.rekap-selected-school td'), 'selected rekap row has visual style');
assert.ok(app.includes('state.historyGroupId = null;'), 'login role switch clears history group context');
assert.ok(app.includes('state.selectedHistoryNpsn = null;'), 'login role switch clears selected school context');
assert.ok(app.includes('state.selectedHistorySchoolName = null;'), 'login role switch clears selected school name');
assert.ok(app.includes('const isSearchReset = !typedSearch && Boolean(mod && SEARCH_SHEETS.has(mod.sheet));'), 'empty search is handled as an explicit reset');
assert.ok(app.includes('if (isSearchReset && isRekapSearch)'), 'rekap reset clears selected school context');
assert.ok(app.includes('if (isSearchReset) state.viewCache = null;'), 'search reset invalidates filtered view cache');

console.log('History cross-tab contract tests: PASS');

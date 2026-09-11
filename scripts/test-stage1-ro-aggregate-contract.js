'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

assert.ok(server.includes("const isRegionalSingleSchoolSheet = ['BA REKON', 'LAM BA REKON', 'SPTJM'].includes(sheetUpper);"), 'RO is not single-school regional sheet');
assert.ok(server.includes("} else if (sheetUpper === 'RO') {"), 'RO aggregate renderer exists');
assert.ok(server.includes('applyRegionalRoRows(out, computedEntries, regionalSchools, regionalPayloadByNpsn);'), 'RO uses all regional entries');
assert.ok(server.includes("const regionalSearch = regionalViewer && ['RO', 'PAJAK'].includes(sheetUpper)"), 'regional RO/PAJAK search is server-scoped');
// Dikunci 2026-09-11 sesuai aturan yang BERLAKU sekarang (dikonfirmasi user):
// dokumen regional (BA REKON, LAM BA REKON, SPTJM) WAJIB memilih satu sekolah,
// sedangkan RO justru memakai agregat semua sekolah — sejalan dengan assertion
// isRegionalSingleSchoolSheet di atas. Assertion lama menuntut "RO wajib pilih
// sekolah" dan bertentangan dengan tiga assertion sebelumnya di file ini.
assert.ok(server.includes('if (regionalViewer && isRegionalSingleSchoolSheet && !npsn) {'), 'regional document sheets require a selected school while RO aggregates');
assert.ok(server.includes("sheetUpper === 'PAJAK' && regionalSearch && !effectiveRegionalNpsn"), 'PAJAK unknown search returns empty state');
assert.ok(app.includes("const regionalSingleSchool = regionalViewer && DOC_SHEETS.has(mod.sheet);"), 'frontend does not force RO single school');
// Sheet rekap semester sudah di-rename dari 'REKAP TRIWULAN' menjadi
// 'Rekap_Semester I' (commit c4d73ad). Assertion ini tertinggal dan baru
// ketahuan setelah assertion RO di atas diperbaiki.
// Dikunci 2026-09-11 sesuai keputusan produk: tab PAJAK dan RO tidak lagi memakai
// kolom pencarian sekolah karena sudah punya dropdown "sekolah tersinkron"
// (#regional-school-select) — dua kontrol itu duplikat. Pencarian hanya tersisa di
// REKAP SEMESTER dan REKAP BELANJA. Assertion lama di baris ini menuntut PAJAK/RO
// tetap punya kolom pencarian.
assert.ok(app.includes("const SEARCH_SHEETS = new Set(['Rekap_Semester I', 'REKAP BELANJA']);"), 'PAJAK and RO use the synced-school dropdown, not a search column');
assert.ok(app.includes("keepSearch && SEARCH_SHEETS.has(mod.sheet) && regionalViewer"), 'RO empty state keeps search visible');
assert.ok(app.includes("mod.sheet !== 'RO' && !DOC_SHEETS.has(mod.sheet)"), 'RO search/reset bypasses stale client cache');
// Kondisi visibilitas dropdown sekolah kini mengikuti kebutuhan sheet
// (PAJAK/RO/dokumen butuh satu sekolah), bukan DOC_SHEETS saja.
assert.ok(app.includes("sel.classList.toggle('hidden', !needsRegionalSchoolSelection);"), 'school selector visibility follows the sheet requirement, not forced');
assert.ok(html.includes('id="editor-import-slot"'), 'admin header upload slot exists');
assert.ok(css.includes('.editor-head-row'), 'header row layout exists');
assert.ok(css.includes('#editor-import-slot .import-box'), 'upload card aligns in header slot');

console.log('Stage 1 RO aggregate/layout contract tests: PASS');

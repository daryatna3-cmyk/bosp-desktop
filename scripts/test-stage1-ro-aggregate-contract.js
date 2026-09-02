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
assert.ok(app.includes("const regionalSingleSchool = regionalViewer && DOC_SHEETS.has(mod.sheet);"), 'frontend does not force RO single school');
assert.ok(app.includes("sel.classList.toggle('hidden', !DOC_SHEETS.has(mod.sheet));"), 'RO selector is not forced visible');
assert.ok(html.includes('id="editor-import-slot"'), 'admin header upload slot exists');
assert.ok(css.includes('.editor-head-row'), 'header row layout exists');
assert.ok(css.includes('#editor-import-slot .import-box'), 'upload card aligns in header slot');

console.log('Stage 1 RO aggregate/layout contract tests: PASS');

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

assert.ok(server.includes("app.get('/api/admin/region/editor-dataset'"), 'regional editor endpoint exists');
assert.ok(server.includes("mode: 'aggregate'"), 'regional editor supports aggregate mode');
assert.ok(server.includes('schoolIds: schools.map(s => s.id)'), 'aggregate endpoint loads all scoped schools');
assert.ok(server.includes("bku.push(...(payload.bku || []).map"), 'aggregate BKU rows retain school NPSN');
assert.ok(server.includes("bhp.push(...(payload.bhp || []).map"), 'aggregate BHP rows retain school NPSN');
assert.ok(app.includes("const regionalEditor = admin && (state.current === 'bku' || state.current === 'bhp');"), 'compact mode is admin BKU/BHP only');
assert.ok(app.includes("const baseUrl = npsn ? '/api/admin/region/editor-dataset?npsn='"), 'detail selection remains optional');
assert.ok(app.includes("'/api/admin/region/editor-dataset'"), 'default aggregate request omits NPSN');
assert.ok(css.includes('#panel-editor.regional-editor-compact .school-info'), 'admin school card hidden in compact mode');
assert.ok(css.includes('#panel-editor.regional-editor-compact .cards-row'), 'admin summary cards hidden in compact mode');

console.log('Stage 1 regional editor contract tests: PASS');

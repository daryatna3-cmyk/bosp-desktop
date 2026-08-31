'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const supabase = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'phase5-arkas-dataset.sql'), 'utf8');
const validation = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'validate-history-readonly.sql'), 'utf8');

assert.ok(server.includes("app.get('/api/dataset-history'"), 'history list endpoint harus tersedia');
assert.ok(server.includes("app.get('/api/dataset-history/:datasetType/:id'"), 'history detail endpoint harus tersedia');
assert.ok(server.includes("app.delete('/api/dataset-history/:datasetType/:id', requireSchoolSelf"), 'delete hanya akun sekolah');
assert.ok(supabase.includes("['LOCKED', 'VERIFIED', 'FORWARDED']"), 'delete guard status immutable harus ada');
assert.ok(server.includes("ADMIN_KABUPATEN"), 'scope kabupaten harus diproses');
assert.ok(server.includes('SMP'), 'jalur SMP langsung kabupaten harus terwakili');
assert.ok(supabase.includes('async function listDatasetHistory'), 'adapter history list harus ada');
assert.ok(supabase.includes('async function deleteDatasetHistory'), 'adapter history delete harus ada');
assert.ok(app.includes("id=\"btn-history-folder\"" ) || app.includes("$('#btn-history-folder')"), 'folder topbar harus punya handler');
assert.ok(app.includes("fetch('/api/dataset-history')"), 'UI harus memuat history');
assert.ok(app.includes('data-history-select'), 'UI harus bisa memilih dataset');
assert.ok(html.includes('id="history-modal"'), 'modal history harus tersedia');
assert.ok(sql.includes("'FORWARDED', 'VERIFIED', 'LOCKED'"), 'ARKAS harus mengikuti status workflow');
assert.ok(validation.includes('select table_name'), 'validasi Supabase harus read-only');
assert.ok(!/\b(insert|update|delete)\b/i.test(validation.replace(/--.*$/gm, '')), 'file validasi tidak boleh mengubah data');
console.log('History folder contract tests: PASS');

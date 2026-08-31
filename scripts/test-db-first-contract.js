'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

assert.ok(server.includes('async function resolveSchoolExportPayload'), 'resolver DB-first harus ada');
assert.ok(server.includes('const payload = await resolveSchoolExportPayload(req, req.body || {});'), 'export route harus memakai resolver DB-first');
assert.ok(server.includes("app.post('/api/export-excel', requireSchoolPayloadSelf") && server.includes('const payload = await resolveSchoolExportPayload(req, req.body || {});'), 'Excel harus DB-first');
assert.ok(server.includes("app.post('/api/export-arkas', requireSchoolPayloadSelf") && server.includes('const payload = await resolveSchoolExportPayload(req, req.body || {});'), 'RKAS harus DB-first');
assert.ok(server.includes("app.post('/api/export-pdf', requireSchoolPayloadSelf") && server.includes('const payload = await resolveSchoolExportPayload(req, req.body || {});'), 'PDF harus DB-first');
assert.ok(server.includes("app.post('/api/export-full', requireSchoolPayloadSelf") && server.includes('const payload = await resolveSchoolExportPayload(req, body);'), 'full export harus DB-first');
assert.ok(server.includes("const periodId = user.role === 'SUPER_ADMIN' ? (body.periodeId || null) : null;"), 'akun sekolah tidak boleh memilih periode arbitrer');
assert.ok(server.includes("if (process.env.BOSP_TEST_MODE !== 'true' && schoolViewer && npsn && supabaseConfigured() && (DEPENDENT_SHEETS.has(name) || ['BKU', 'BHP'].includes(sheetUpper)))"), 'viewer sekolah harus reload payload DB setelah restart');
console.log('DB-first contract tests: PASS');

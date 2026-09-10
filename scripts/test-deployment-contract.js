'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const check = fs.readFileSync(path.join(__dirname, 'deployment-check.js'), 'utf8');
// Dokumen dipindahkan dari root ke docs/analysis pada commit 6737a91
// (organisasi dokumen 2026-09-07); path test diselaraskan 2026-09-10.
const docs = fs.readFileSync(path.join(__dirname, '..', 'docs', 'analysis', 'DEPLOYMENT-CHECKLIST.md'), 'utf8');
assert.ok(server.includes("app.get('/healthz'"), 'health endpoint harus ada');
assert.ok(server.includes("res.json({ ok: true, service: 'bosp-pdf-mapper'"), 'health response harus aman');
assert.ok(check.includes('SUPABASE_SERVICE_ROLE_KEY'), 'production env harus memeriksa service role');
assert.ok(check.includes('BASE_URL production harus HTTPS'), 'production harus HTTPS');
assert.ok(check.includes('COOKIE_SECURE production harus true'), 'production harus secure cookie');
assert.ok(check.includes('BOSP_TEST_MODE tidak boleh true'), 'test mode dilarang di production');
assert.ok(docs.includes('Controlled E2E'), 'checklist harus mencakup E2E');
assert.ok(docs.includes('Rollback'), 'checklist harus mencakup rollback');
console.log('Deployment contract tests: PASS');

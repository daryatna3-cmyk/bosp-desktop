'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const supabase = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');
const schema = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

assert.ok(server.includes("app.use('/api', (req, res, next) =>"), 'audit middleware API harus terpasang');
assert.ok(server.includes("res.on('finish'"), 'audit harus dicatat setelah response selesai');
assert.ok(server.includes("createAuditLog({"), 'audit middleware harus memakai helper Supabase');
assert.ok(server.includes("query_keys: Object.keys(req.query || {})"), 'metadata audit tidak boleh menyimpan body');
for (const secret of ['password', 'password_hash', 'cookie', 'authorization', 'token']) {
  assert.ok(!server.includes(`metadata: { ${secret}`), `metadata tidak boleh menyimpan ${secret}`);
}
assert.ok(supabase.includes("request('audit_log'"), 'helper audit harus menulis ke audit_log');
assert.ok(schema.includes('create table if not exists audit_log'), 'schema audit_log harus tersedia');
assert.ok(schema.includes('idx_audit_actor_created'), 'audit actor index harus tersedia');
assert.ok(schema.includes('idx_audit_school_created'), 'audit school index harus tersedia');
console.log('Audit log contract tests: PASS');

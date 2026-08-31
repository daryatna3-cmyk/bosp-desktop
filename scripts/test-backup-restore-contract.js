'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const script = fs.readFileSync(path.join(__dirname, 'backup-restore.js'), 'utf8');
assert.ok(script.includes("pg_dump"), 'backup harus memakai pg_dump');
assert.ok(script.includes("pg_dump', ['--dbname', databaseUrl, '--schema-only"), 'backup schema harus terpisah');
assert.ok(script.includes("pg_dump', ['--dbname', databaseUrl, '--data-only"), 'backup data harus terpisah');
assert.ok(script.includes('manifest.json'), 'backup harus membuat manifest');
assert.ok(script.includes('sha256'), 'backup harus checksum');
assert.ok(script.includes("flags.includes('--confirm')"), 'restore harus membutuhkan --confirm');
assert.ok(script.includes("flags[flags.indexOf('--target') + 1]"), 'restore harus menerima target eksplisit');
assert.ok(script.includes("targetUrl === sourceUrl"), 'restore harus mencegah target sama dengan sumber');
assert.ok(script.includes("run('psql'"), 'restore harus memakai psql');
assert.ok(script.includes('verify(inputDir)'), 'restore harus memverifikasi backup sebelum restore');
console.log('Backup/restore contract tests: PASS');

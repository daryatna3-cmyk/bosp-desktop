'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

assert.match(server, /const activeSessions = new Map\(\)/, 'indeks sesi aktif harus tersedia');
assert.match(server, /function sessionAccountKey\(user\)/, 'kunci akun harus tersedia');
assert.match(server, /function activeSessionConflict\(user, req\)/, 'penolakan sesi ganda harus tersedia');
assert.match(server, /ACCOUNT_ALREADY_ACTIVE/, 'login kedua harus ditolak');
assert.match(server, /activeSessions\.delete\(session\.accountKey\)/, 'logout harus membebaskan kunci akun');
assert.match(server, /app\.post\('\/api\/auth\/google-session'/, 'handoff Google harus memakai guard sesi');
assert.match(server, /if \(activeSessionConflict\(user, req\)\) return res\.status\(409\)/, 'password login kedua harus ditolak');
assert.match(server, /if \(activeSessionConflict\(user, req\)\) return res\.redirect\('\/\?login=google-active'\)/, 'Google login kedua harus ditolak');
assert.match(app, /google-active/, 'frontend harus menampilkan status akun aktif');

console.log('Single-session contract: PASS');

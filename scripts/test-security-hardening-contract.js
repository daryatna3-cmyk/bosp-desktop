'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

for (const marker of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
  assert.ok(server.includes(marker), `${marker} harus aktif`);
}
assert.ok(server.includes("rateLimit('auth', AUTH_RATE_LIMIT)"), 'rate limit auth harus aktif');
assert.ok(server.includes("rateLimit('api', API_RATE_LIMIT)"), 'rate limit API harus aktif');
assert.ok(server.includes("${COOKIE_SECURE ? '; Secure' : ''}"), 'cookie Secure harus configurable');
assert.ok(server.includes("buffer.subarray(0, 5).toString('ascii') === '%PDF-'"), 'magic-byte PDF harus diperiksa');
assert.ok(server.includes("error.code = 'PDF_MAGIC_INVALID'"), 'magic-byte failure harus punya code');
console.log('Security hardening contract tests: PASS');

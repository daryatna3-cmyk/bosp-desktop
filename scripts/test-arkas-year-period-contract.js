'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const gate = require('../lib/sync-period-gate');

const active = { tahun_anggaran: 2026, semester: 1 };
assert.doesNotThrow(() => gate.assertArkasYearsMatchActivePeriod(active, [{ year: 2026, semester: 1 }]));
assert.doesNotThrow(() => gate.assertArkasYearsMatchActivePeriod(active, [{ year: 2026, semester: 2 }]));
assert.throws(() => gate.assertArkasYearsMatchActivePeriod(active, [{ year: 2025, semester: 1 }]), error => error.code === 'ARKAS_YEAR_MISMATCH' && error.expectedYear === 2026);

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
assert.ok(server.includes('assertArkasYearsMatchActivePeriod'), 'server imports year-only ARKAS gate');
assert.ok(app.includes("reason: 'ARKAS_YEAR_SCOPED'"), 'ARKAS button does not send semester transaction sync');
assert.ok(server.includes("sumber_dana: canonicalSourceFund(result.meta || {}, {})"), 'ARKAS upload preserves source fund metadata');

console.log('ARKAS year-only period contract tests: PASS');

'use strict';

const assert = require('assert');
const { assertGroupsMatchActivePeriod, periodMismatchError, periodKey } = require('../lib/sync-period-gate');

const active = { id: 'period-1', tahun_anggaran: 2026, semester: 1 };
assert.strictEqual(periodKey(active), '2026-S1');
assert.doesNotThrow(() => assertGroupsMatchActivePeriod(active, [{ year: 2026, semester: 1 }, { year: 2026, semester: 1 }]));
assert.throws(() => assertGroupsMatchActivePeriod(active, [{ year: 2025, semester: 2 }]), error => error.code === 'PERIOD_MISMATCH' && error.status === 409);
assert.throws(() => assertGroupsMatchActivePeriod(active, [{ year: 2026, semester: 1 }, { year: 2026, semester: 2 }]), /berbeda dengan periode admin/);
assert.throws(() => assertGroupsMatchActivePeriod(null, [{ year: 2026, semester: 1 }]), error => error.code === 'ACTIVE_PERIOD_NOT_CONFIGURED' && error.status === 428);
assert.throws(() => assertGroupsMatchActivePeriod(active, []), error => error.code === 'PERIOD_MISMATCH');
console.log('Sync period gate tests: PASS');

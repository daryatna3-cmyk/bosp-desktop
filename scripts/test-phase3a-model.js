'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const contract = require('../lib/transaction-dataset-contract');
const migration = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'phase3a-period-dataset.sql'), 'utf8');

const p1 = contract.normalizePeriod({ tahunAnggaran: 2025, semester: 1, namaPeriode: 'Semester I 2025' });
assert.deepStrictEqual(p1, { tahun_anggaran: 2025, semester: 1, nama_periode: 'Semester I 2025' });
assert.throws(() => contract.normalizePeriod({ tahunAnggaran: 2025, semester: 3, namaPeriode: 'Invalid' }), /SEMESTER_INVALID/);
assert.throws(() => contract.normalizePeriod({ tahunAnggaran: 1999, semester: 1, namaPeriode: 'Invalid' }), /TAHUN_ANGGARAN_INVALID/);

const meta = contract.normalizeDatasetMeta({ schoolId: 'school-a', periodeId: 'period-1', datasetType: 'bku', sourceFilename: 'bku.pdf' });
assert.strictEqual(meta.dataset_type, 'BKU');
assert.strictEqual(meta.status, 'DRAFT');
assert.throws(() => contract.normalizeDatasetMeta({ schoolId: 'school-a', periodeId: 'period-1', datasetType: 'RO' }), /DATASET_TYPE_INVALID/);
assert.throws(() => contract.normalizeDatasetMeta({ schoolId: 'school-a', periodeId: 'period-1', datasetType: 'BHP', status: 'BROKEN' }), /DATASET_STATUS_INVALID/);

assert.strictEqual(contract.assertTransition('DRAFT', 'SYNCED'), true);
assert.strictEqual(contract.assertTransition('SYNCED', 'FORWARDED'), true);
assert.strictEqual(contract.assertTransition('FORWARDED', 'VERIFIED'), true);
assert.strictEqual(contract.assertTransition('VERIFIED', 'LOCKED'), true);
assert.throws(() => contract.assertTransition('DRAFT', 'VERIFIED'), /DATASET_STATUS_TRANSITION_INVALID/);
assert.throws(() => contract.assertTransition('LOCKED', 'DRAFT'), /DATASET_STATUS_TRANSITION_INVALID/);
assert.notStrictEqual(contract.datasetKey('school-a', 'period-1', 'BKU'), contract.datasetKey('school-a', 'period-2', 'BKU'));
assert.notStrictEqual(contract.datasetKey('school-a', 'period-1', 'BKU'), contract.datasetKey('school-b', 'period-1', 'BKU'));

for (const required of ['bosp_periods', 'admin_period_settings', 'transaction_datasets', 'periode_id', 'dataset_id', 'replace_transaction_dataset', 'DRAFT', 'SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED', 'DATASET_IMMUTABLE', 'for update']) {
  assert.ok(migration.includes(required), `migration missing ${required}`);
}
assert.ok(migration.includes('unique (school_id, periode_id, dataset_type)'));
assert.ok(migration.includes('legacy `periode`'));
console.log('Fase 3A model tests: PASS');

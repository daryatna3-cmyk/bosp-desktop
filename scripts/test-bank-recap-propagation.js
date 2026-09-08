'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const engine = fs.readFileSync(path.join(__dirname, '..', 'lib', 'engine.js'), 'utf8');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

assert.ok(engine.includes("const recapBankEdit = recapEditValue('bank', 'P');"), 'engine must read bank edit');
assert.ok(engine.includes('saldoAwal = saldoFirst === null ? 0 : saldoFirst;'), 'missing explicit opening balance must default to zero');
assert.ok(engine.includes('Saldo\\s+(?:Awal|Bank|Tunai|Kas)'), 'opening balance detection must use explicit saldo wording');
assert.ok(!engine.includes('saldoFirst = toNum(bku[0] && bku[0].saldo)'), 'engine must not use first transaction balance as opening balance');
assert.ok(engine.includes("set('Rekap_Semester I', rtRow, 'P', rtP);"), 'engine must write Bank column');
assert.ok(engine.includes("set('Rekap_Semester I', rtRow, 'Q', rtQ);"), 'engine must write Jumlah Saldo');
assert.ok(engine.includes("set('Rekap_Semester I', rtRow, 'R', rtR);"), 'engine must calculate Selisih');
assert.ok(server.includes('rekap_edits: rawRekapEdits'), 'server must accept rekap edits from sync payload');
assert.ok(server.includes('metadata: stored.metadata || {}'), 'regional viewer must pass dataset metadata into engine payload');
assert.ok(app.includes("rekapEdits: state.viewEdits['Rekap_Semester I'] || {}"), 'frontend must include rekap edits in school sync payload');
assert.ok(app.includes("const tunai = num('O'), bank = num('P');"), 'frontend must recalculate using Bank');
console.log('BANK recap propagation tests: PASS');

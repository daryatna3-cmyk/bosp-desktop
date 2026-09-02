'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
assert.ok(app.includes("title: 'BARANG HABIS PAKAI (BHP)'"), 'editor BHP title uses new label');
assert.ok(app.includes("bhp: { sheet: 'BHP', title: 'BARANG HABIS PAKAI (BHP)' }"), 'viewer BHP title uses new label');
assert.ok(!app.includes('BUKU PEMBANTU HARGA (BHP)'), 'old BHP display title removed');
assert.ok(app.includes("sheet: 'BHP'"), 'technical sheet identifier remains BHP');

console.log('BHP title contract tests: PASS');

'use strict';

/* Uji hitung otomatis saldo akhir + beban semua parent category saat item berubah. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const start = source.indexOf('  function hitungRingkasanRincian(rows) {');
const end = source.indexOf('\n  function renderTable(mod, rows) {', start);
if (start < 0 || end < 0) throw new Error('Helper hitungRingkasanRincian tidak ditemukan.');
const code = source.slice(start, end) + '\nthis.hitungRingkasanRincian = hitungRingkasanRincian;';
const context = { parseMoney: value => Number(value) || 0 };
vm.runInNewContext(code, context);
const rows = [
  { rowType: 'category', kodePersediaan: '1.1.7', hierarchyLevel: 3, beban: 0, totalSaldoAkhir: 0 },
  { rowType: 'category', kodePersediaan: '1.1.7.01', hierarchyLevel: 4, beban: 0, totalSaldoAkhir: 0 },
  { rowType: 'category', kodePersediaan: '1.1.7.01.01', hierarchyLevel: 5, beban: 0, totalSaldoAkhir: 0 },
  { rowType: 'category', kodePersediaan: '1.1.7.02', hierarchyLevel: 4, beban: 0, totalSaldoAkhir: 0 },
  { rowType: 'category', kodePersediaan: '1.1.7.02.01', hierarchyLevel: 5, beban: 0, totalSaldoAkhir: 0 },

  { rowType: 'item', kodePersediaan: '1.1.7.01.01.01.001', jumlahBeli: 9, jumlahBeban: 7, beban: 490000, jumlahSaldoAkhir: 2, hargaSaldoAkhir: 70000, totalSaldoAkhir: 140000 },
  { rowType: 'item', kodePersediaan: '1.1.7.01.01.02.001', jumlahBeli: 4, jumlahBeban: 2, beban: 30000, jumlahSaldoAkhir: 2, hargaSaldoAkhir: 15000, totalSaldoAkhir: 30000 },
  { rowType: 'item', kodePersediaan: '1.1.7.02.01.01.001', jumlahBeli: 3, jumlahBeban: 1, beban: 10000, jumlahSaldoAkhir: 2, hargaSaldoAkhir: 10000, totalSaldoAkhir: 20000 }
];
function check(label, ok, actual) {
  console.log((ok ? 'PASS ' : 'FAIL ') + label + (actual === undefined ? '' : ': ' + actual));
  if (!ok) process.exitCode = 1;
}
context.hitungRingkasanRincian(rows);
check('category 1.1.7 aggregates all descendant balance', rows[0].totalSaldoAkhir === 190000, rows[0].totalSaldoAkhir);
check('category 1.1.7.01 aggregates only its descendants', rows[1].totalSaldoAkhir === 170000, rows[1].totalSaldoAkhir);
check('category 1.1.7.01.01 aggregates all nested descendants', rows[2].totalSaldoAkhir === 170000, rows[2].totalSaldoAkhir);
check('sibling category does not include another branch', rows[7].totalSaldoAkhir === 20000, rows[7].totalSaldoAkhir);
check('category expense also recomputes', rows[1].beban === 520000, rows[1].beban);
/* Simulate editing the first item's used quantity down by 2, raising ending balance by 140,000. */
rows[5].jumlahBeban = 5;
rows[5].beban = rows[5].jumlahBeban * 70000;
rows[5].jumlahSaldoAkhir = rows[5].jumlahBeli - rows[5].jumlahBeban;
rows[5].totalSaldoAkhir = rows[5].jumlahSaldoAkhir * rows[5].hargaSaldoAkhir;
context.hitungRingkasanRincian(rows);
check('after edit all parent ending balances refresh', rows[0].totalSaldoAkhir === 330000 && rows[1].totalSaldoAkhir === 310000 && rows[2].totalSaldoAkhir === 310000 && rows[7].totalSaldoAkhir === 20000, [rows[0].totalSaldoAkhir, rows[1].totalSaldoAkhir, rows[2].totalSaldoAkhir].join('/'));
check('after edit all parent expenses refresh', rows[1].beban === 380000, rows[1].beban);

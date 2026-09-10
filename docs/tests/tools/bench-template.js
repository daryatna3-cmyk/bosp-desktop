'use strict';
/*
 * Benchmark sekali pakai: berapa biaya PARSE ULANG sheet template dibanding
 * biaya SALIN (structuredClone) hasil parse yang sudah ada?
 *
 * Angka ini yang menentukan apakah opsi C.1-a (bungkus cache di server.js,
 * tanpa menyentuh file beku lib/xlsx-ops.js) layak dikerjakan.
 */

const path = require('path');
const { viewSheet } = require('./lib/xlsx-ops');

const TEMPLATE = path.join(__dirname, 'template', 'Template Kertas Kerja BOSP.xlsx');
const SHEETS = ['PAJAK', 'BA REKON', 'RO'];

function ms(start) {
  return Math.round((Number(process.hrtime.bigint() - start) / 1e6) * 10) / 10;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;
}

(async () => {
  console.log('Benchmark: parse ulang vs salin hasil parse');
  console.log('Template: ' + path.basename(TEMPLATE));
  console.log('');

  for (const sheet of SHEETS) {
    const parseTimes = [];
    const cloneTimes = [];
    const rowCounts = [];
    let last = null;

    for (let i = 0; i < 3; i++) {
      const t0 = process.hrtime.bigint();
      last = await viewSheet(sheet, 5000, null, TEMPLATE, '', null, 7, null, false);
      parseTimes.push(ms(t0));
      rowCounts.push((last && last.rows ? last.rows.length : 0));
    }

    for (let i = 0; i < 5; i++) {
      const t1 = process.hrtime.bigint();
      structuredClone(last);
      cloneTimes.push(ms(t1));
    }

    const parseMed = median(parseTimes);
    const cloneMed = median(cloneTimes);
    console.log(sheet);
    console.log('  baris              : ' + rowCounts[0]);
    console.log('  parse ulang (median): ' + parseMed + ' ms   [' + parseTimes.join(', ') + ']');
    console.log('  salin/clone (median): ' + cloneMed + ' ms   [' + cloneTimes.join(', ') + ']');
    console.log('  rasio hemat         : ' + (parseMed > 0 ? (parseMed / Math.max(cloneMed, 0.1)).toFixed(1) : '-') + 'x lebih murah kalau di-cache');
    console.log('');
  }

  console.log('Catatan: angka parse di sini memakai file template langsung, tanpa cache.');
  console.log('Di aplikasi, cache DAFTAR SEKOLAH sudah terpasang, jadi angka ini mewakili');
  console.log('biaya sheet yang diminta saja (mis. PAJAK).');
})().catch(error => {
  console.error('GAGAL: ' + (error && error.message));
  process.exitCode = 1;
});

'use strict';
/*
 * Laporan sasaran tiap region zona beku: apakah nomor barisnya MASIH menunjuk kode yang benar.
 * Membaca daftar region dari docs/tests/tools/frozen-zone-baseline.json (yang menyimpan
 * `mustInclude` tiap region sejak 2026-09-25).
 *
 * TIDAK MEMAKU JALUR: akar proyek dihitung dari lokasi berkas ini.
 * Pemakaian:  node scripts/deploy/periksa-region.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const LF = String.fromCharCode(10);

const baseline = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'docs/tests/tools/frozen-zone-baseline.json'), 'utf8')
);

let salah = 0;
for (const r of baseline.regions) {
  const isi = fs.readFileSync(path.join(ROOT, r.path), 'utf8').split(String.fromCharCode(13, 10)).join(LF);
  const baris = isi.split(LF);
  const potong = baris.slice(r.from - 1, r.to).join(LF);

  const adaPotongan = isi.indexOf(r.snippet) >= 0;
  const adaPenanda = r.mustInclude ? potong.indexOf(r.mustInclude) >= 0 : null;

  const status = (!adaPotongan || adaPenanda === false) ? 'SALAH SASARAN' : 'OK';
  if (status !== 'OK') salah++;

  console.log('[' + status + ']  ' + r.path + ':' + r.from + '-' + r.to);
  console.log('         label   : ' + r.label);
  console.log('         potongan ada di berkas : ' + adaPotongan);
  if (r.mustInclude) console.log('         penanda di rentang     : ' + adaPenanda + '   (' + r.mustInclude + ')');
  console.log('         baris awal : ' + (baris[r.from - 1] || '').trim().slice(0, 90));
  console.log('         baris akhir: ' + (baris[r.to - 1] || '').trim().slice(0, 90));

  if (!adaPotongan || adaPenanda === false) {
    const idx = isi.indexOf(r.snippet);
    if (idx >= 0) {
      const dari = isi.slice(0, idx).split(LF).length;
      const sampai = dari + r.snippet.split(LF).length - 1;
      console.log('         >>> potongannya sekarang ADA DI BARIS ' + dari + '-' + sampai
        + ' -> perbaiki from/to di FROZEN_REGIONS, lalu jalankan --init');
    }
  }
  console.log('');
}

console.log(salah === 0
  ? 'SEMUA REGION SESUAI SASARAN (' + baseline.regions.length + ' region)'
  : 'ADA ' + salah + ' REGION SALAH SASARAN');
process.exitCode = salah === 0 ? 0 : 1;

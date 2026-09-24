'use strict';
/*
 * Cari NOMOR BARIS BARU untuk tiap region zona beku, dengan menelusuri potongan aslinya
 * (yang tersimpan di baseline) di dalam berkas saat ini.
 *
 * Gunanya saat region bergeser: kalau potongannya ketemu UTUH dan hanya SEKALI, region bisa
 * dikunci ulang pada KODE YANG SAMA — hanya koordinatnya yang diperbaiki. Ini yang dipakai
 * 2026-09-25 untuk memperbaiki 12 region tanpa mengubah satu baris pun kode yang dikunci.
 *
 * TIDAK MEMAKU JALUR: akar proyek dihitung dari lokasi berkas ini.
 * Pemakaian:  node scripts/deploy/cari-region.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const LF = String.fromCharCode(10);
const CRLF = String.fromCharCode(13, 10);

const baseline = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'docs/tests/tools/frozen-zone-baseline.json'), 'utf8')
);

for (const r of baseline.regions) {
  const teks = fs.readFileSync(path.join(ROOT, r.path), 'utf8').split(CRLF).join(LF);
  const baris = teks.split(LF);

  let kemunculan = 0, posisi = -1, cari = 0;
  for (;;) {
    const p = teks.indexOf(r.snippet, cari);
    if (p < 0) break;
    kemunculan++;
    if (posisi < 0) posisi = p;
    cari = p + 1;
  }

  console.log(r.path + '   label: ' + r.label);
  if (kemunculan !== 1) {
    console.log('   >>> kemunculan potongan: ' + kemunculan + ' (harus TEPAT 1 supaya aman dipetakan ulang)');
    console.log('');
    continue;
  }

  const dari = teks.slice(0, posisi).split(LF).length;
  const sampai = dari + r.snippet.split(LF).length - 1;
  const sekarang = baris.slice(r.from - 1, r.to).join(LF);
  const utuh = sekarang === r.snippet;

  console.log('   dari-to lama : ' + r.from + '-' + r.to);
  console.log('   dari-to baru : ' + dari + '-' + sampai);
  console.log('   isi di rentang baru sudah sama dengan potongan? ' + (utuh ? 'YA' : 'BELUM — periksa manual'));
  console.log('');
}

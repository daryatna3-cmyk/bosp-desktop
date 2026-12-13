'use strict';

/*
 * Uji masa tenang jawaban "Nanti" pada tawaran pembaruan otomatis.
 *
 * Sebabnya nyata (laporan pemilik 2026-12-14): catatan update-dilewati.json dulu
 * berlaku selamanya, jadi sekali menekan "Nanti" pada 3.1.3 tawaran itu tidak
 * pernah muncul lagi — terlihat seperti popup pembaruan yang hilang. Log aplikasi
 * mencatat: 'pembaruan 3.1.3 sudah dijawab "Nanti" sebelumnya; tidak ditawarkan
 * lagi' pada setiap pembukaan berikutnya.
 */

const assert = require('assert');
const path = require('path');
const { masihDilewati, keterangan, MASA_TENANG_MS } = require(path.join(__dirname, '..', 'lib', 'lewati-pembaruan'));

let lulus = 0;
function ok(label, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  ok   ' + label); }
  else { console.log('  GAGAL ' + label + (detail ? ' :: ' + detail : '')); process.exitCode = 1; }
}

console.log('LEWATI PEMBARUAN (masa tenang "Nanti")');

const JAM = 60 * 60 * 1000;
const catatan = pada => ({ versi: '3.1.3', pada: new Date(pada).toISOString() });
const sekarang = Date.parse('2026-12-14T01:00:00.000Z');

ok('masa tenang 24 jam', MASA_TENANG_MS === 24 * JAM, String(MASA_TENANG_MS / JAM) + ' jam');

console.log('\n1. Selama masa tenang: tidak ditawarkan ulang');
ok('baru saja dijawab "Nanti"', masihDilewati(catatan(sekarang - 60 * 1000), sekarang) === '3.1.3');
ok('12 jam kemudian masih tenang', masihDilewati(catatan(sekarang - 12 * JAM), sekarang) === '3.1.3');
ok('23 jam 59 menit masih tenang', masihDilewati(catatan(sekarang - (24 * JAM - 60 * 1000)), sekarang) === '3.1.3');

console.log('\n2. Sesudah masa tenang: ditawarkan lagi');
ok('tepat 24 jam sudah boleh ditawarkan', masihDilewati(catatan(sekarang - 24 * JAM), sekarang) === '');
ok('dua hari kemudian boleh ditawarkan', masihDilewati(catatan(sekarang - 48 * JAM), sekarang) === '');
/* Kasus pemilik: 3.1.3 dijawab "Nanti" 2026-12-13T18:37:36Z, dibuka lagi 2026-12-14. */
ok('kasus nyata 3.1.3: dibuka lagi 6 jam kemudian → belum ditawarkan',
  masihDilewati({ versi: '3.1.3', pada: '2026-12-13T18:37:36.063Z' }, Date.parse('2026-12-14T00:37:36.063Z')) === '3.1.3');
ok('kasus nyata 3.1.3: dibuka lagi 25 jam kemudian → ditawarkan lagi',
  masihDilewati({ versi: '3.1.3', pada: '2026-12-13T18:37:36.063Z' }, Date.parse('2026-12-14T19:37:36.063Z')) === '');

console.log('\n3. Isi berkas yang tidak wajar tidak menyembunyikan pembaruan');
ok('catatan kosong', masihDilewati(null, sekarang) === '' && masihDilewati(undefined, sekarang) === '');
ok('tanpa versi', masihDilewati({ pada: new Date(sekarang).toISOString() }, sekarang) === '');
ok('tanpa waktu (berkas lama)', masihDilewati({ versi: '3.1.3' }, sekarang) === '');
ok('waktu tidak terbaca', masihDilewati({ versi: '3.1.3', pada: 'kemarin sore' }, sekarang) === '');
ok('jam sistem mundur', masihDilewati(catatan(sekarang + 3 * JAM), sekarang) === '');
ok('versi lain dikembalikan apa adanya',
  masihDilewati({ versi: '3.2.0', pada: new Date(sekarang - JAM).toISOString() }, sekarang) === '3.2.0');

console.log('\n4. Keterangan log');
ok('keterangan memuat versi dan tanggal',
  /^3\.1\.3 \(dilewati 14 Des 2026/.test(keterangan({ versi: '3.1.3', pada: new Date(sekarang).toISOString() })),
  keterangan({ versi: '3.1.3', pada: new Date(sekarang).toISOString() }));
ok('keterangan aman untuk isi kosong', keterangan(null) === '' && keterangan({}) === '');

assert.ok(lulus >= 15, 'jumlah pemeriksaan tidak wajar');
console.log('\nLEWATI PEMBARUAN: ' + (process.exitCode ? 'ADA YANG GAGAL' : 'LULUS (' + lulus + ' pemeriksaan)'));

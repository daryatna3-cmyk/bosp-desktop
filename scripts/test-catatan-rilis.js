'use strict';
/* Uji pemformat catatan rilis (lib/catatan-rilis.js). */

const assert = require('assert');
const path = require('path');
const { rapikan } = require(path.join(__dirname, '..', 'lib', 'catatan-rilis'));

let lulus = 0;
function ok(label, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  ok   ' + label); }
  else { console.log('  GAGAL ' + label + (detail ? ' :: ' + detail : '')); process.exitCode = 1; }
}

console.log('CATATAN RILIS');

const contoh = [
  '# v3.0.20 — NPSN di BKU dan Kelola Akun',
  '',
  '- **Kolom pertama** sheet BKU berisi NPSN.',
  '  Lanjutan baris yang dilipat.',
  '- Unduhan `Excel` lebih ringan.',
  '',
  'Hasil unduhan: TIDAK berubah.'
].join('\n');

const h = rapikan(contoh);
ok('judul diambil tanpa tanda #', h.judul === 'v3.0.20 — NPSN di BKU dan Kelola Akun', h.judul);
ok('dua butir terbaca', h.butir.length === 2, JSON.stringify(h.butir));
ok('penanda ** dibuang', h.butir[0].startsWith('Kolom pertama sheet BKU'), h.butir[0]);
ok('baris lanjutan butir digabung', h.butir[0].includes('Lanjutan baris yang dilipat'), h.butir[0]);
ok('penanda ` dibuang', h.butir[1] === 'Unduhan Excel lebih ringan.', h.butir[1]);
ok('paragraf penutup terpisah', h.paragraf.length === 1 && h.paragraf[0].startsWith('Hasil unduhan'), JSON.stringify(h.paragraf));
ok('tidak ada sisa tanda markdown di keluaran',
  !/[#*`]/.test(h.judul + h.butir.join(' ') + h.paragraf.join(' ')),
  h.judul + ' | ' + h.butir.join(' | '));
ok('ringkas terisi', Boolean(h.ringkas) && h.ringkas.length <= 200, h.ringkas);

const kosong = rapikan('');
ok('masukan kosong tidak melempar', kosong.judul === '' && kosong.butir.length === 0 && kosong.paragraf.length === 0);
const nol = rapikan(null);
ok('null aman', nol.ringkas === '');
const butirSaja = rapikan('- satu\n- dua');
ok('tanpa judul tetap terbaca', butirSaja.butir.length === 2 && butirSaja.judul === '', JSON.stringify(butirSaja));

const asli = require('fs').readFileSync(path.join(__dirname, '..', 'docs', 'rilis', 'v3.0.20.md'), 'utf8');
const r = rapikan(asli);
ok('catatan rilis 3.0.20 terurai', r.judul.startsWith('v3.0.20') && r.butir.length >= 5, r.judul + ' / ' + r.butir.length + ' butir');
ok('catatan rilis 3.0.20 bebas markdown mentah', !/\*\*/.test(r.butir.join(' ')), r.butir[0]);

/* Tebal yang terlipat dua baris: markdown-nya sah, tapi pembersih per baris dulu
 * meloloskannya dan pengguna melihat "**" di jendela pembaruan. Kasus ini nyata
 * pada catatan 3.1.2. */
const lipat = rapikan('# v9.9.9 — uji\n\nParagraf dengan **tebal yang terlipat\ndi baris kedua** lalu selesai.');
ok('tebal terlipat dua baris dibuang',
  !/\*\*/.test(lipat.paragraf.join(' ')),
  JSON.stringify(lipat.paragraf));
const sisa = rapikan('# v9.9.9 — uji\n\nKalimat dengan ** pembuka tanpa penutup.');
ok('sisa tanda ** tanpa pasangan dibuang', !/\*\*/.test(sisa.paragraf.join(' ')), JSON.stringify(sisa.paragraf));

console.log('\nCATATAN RILIS: ' + (process.exitCode ? 'ADA YANG GAGAL' : 'LULUS (' + lulus + ' pemeriksaan)'));

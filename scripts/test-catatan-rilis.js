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

/* Sub-bagian tidak boleh ikut jadi judul. Dulu seluruh heading digabung dengan
 * " — ", sehingga judul 3.1.1/3.1.2 keluar 96–113 karakter di jendela pembaruan
 * (public/app.js:2820 memakainya sebagai <h3>). Diperbaiki 2026-12-14. */
const bersubBagian = rapikan([
  '# v1.0.0 — satu versi',
  '',
  '## Bagian A',
  '',
  '- butir pertama',
  '',
  '## Bagian B',
  '',
  '- butir kedua'
].join('\n'));
ok('judul hanya heading pertama', bersubBagian.judul === 'v1.0.0 — satu versi', JSON.stringify(bersubBagian.judul));
ok('judul tidak menyerap sub-bagian', !/Bagian [AB]/.test(bersubBagian.judul), bersubBagian.judul);
ok('butir dari semua sub-bagian tetap terbaca', bersubBagian.butir.length === 2, JSON.stringify(bersubBagian.butir));

/* Sub-judul tidak boleh HILANG dari isi: dulu hanya heading pertama yang disimpan,
 * sehingga "## Akun admin di laptop sekolah" dan kawan-kawan tidak pernah tampil di
 * jendela pembaruan dan isinya menumpuk jadi satu dinding teks (laporan pemilik
 * 2026-12-14). Sekarang isi dikelompokkan per sub-judul. */
ok('isi terbagi per sub-judul', bersubBagian.bagian.length === 2, JSON.stringify(bersubBagian.bagian.map(b => b.judul)));
ok('sub-judul ikut terbaca', bersubBagian.bagian[0].judul === 'Bagian A' && bersubBagian.bagian[1].judul === 'Bagian B',
  JSON.stringify(bersubBagian.bagian.map(b => b.judul)));
ok('butir menempel ke bagiannya sendiri',
  bersubBagian.bagian[0].butir.length === 1 && bersubBagian.bagian[1].butir.length === 1,
  JSON.stringify(bersubBagian.bagian.map(b => b.butir)));
ok('tanpa sub-judul tetap satu bagian',
  h.bagian.length === 1 && h.bagian[0].judul === '' && h.bagian[0].butir.length === 2,
  JSON.stringify(h.bagian.map(b => b.judul)));
ok('bagian kosong tidak ikut', rapikan('# v1.0.0 — x\n\n## A\n\n## B\n\n- b').bagian.length === 1,
  JSON.stringify(rapikan('# v1.0.0 — x\n\n## A\n\n## B\n\n- b').bagian.map(b => b.judul)));
const catatanAsli = rapikan(require('fs').readFileSync(path.join(__dirname, '..', 'docs', 'rilis', 'v3.1.3.md'), 'utf8'));
ok('catatan 3.1.3 terbagi per sub-judul (pembuka tanpa judul ikut)',
  catatanAsli.bagian.length === 5
  && catatanAsli.bagian.map(b => b.judul).join('|') === '|Akun admin di laptop sekolah|Kode aktivasi|Tampilan popup musik|Catatan',
  JSON.stringify(catatanAsli.bagian.map(b => b.judul)));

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

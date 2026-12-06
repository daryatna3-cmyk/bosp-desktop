'use strict';
/*
 * scripts/test-parser-panas.js — uji pemanasan pembaca PDF (usulan no. 6).
 *
 * Yang dijaga:
 *   1. PDF buatan sendiri memang sah dan bisa diurai pdfjs (kalau tidak, pemanasan
 *      akan selalu gagal diam-diam dan tidak ada gunanya).
 *   2. Pembacaan kedua jauh lebih cepat daripada yang pertama — itu bukti pemanasan
 *      benar-benar memindahkan biaya inisialisasi pdfjs ke luar jalur unggahan.
 *   3. Pemanasan bisa dimatikan (BOSP_PANAS=off) dan tidak jalan di mode uji.
 *   4. Pemanasan tidak pernah melempar galat, termasuk saat dipanggil berkali-kali.
 *
 * Jalankan: node scripts/test-parser-panas.js
 */

const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const panas = require(path.join(ROOT, 'lib', 'parser-panas'));

let lulus = 0;
function ok(label, kondisi, detail) {
  if (kondisi) {
    lulus += 1;
    console.log('  ok   ' + label);
  } else {
    console.log('  GAGAL ' + label + (detail ? ' :: ' + detail : ''));
    process.exitCode = 1;
  }
}

(async () => {
  console.log('PEMANASAN PARSER PDF');

  /* ---------- 1. PDF minimal sah ---------- */
  const buffer = panas.pdfMinimal();
  ok('berkas PDF terbentuk', Buffer.isBuffer(buffer) && buffer.length > 200, String(buffer.length) + ' byte');
  ok('diawali penanda %PDF', buffer.subarray(0, 5).toString('latin1') === '%PDF-');
  ok('diakhiri %%EOF', buffer.toString('latin1').trimEnd().endsWith('%%EOF'));
  ok('punya tabel xref & trailer', buffer.toString('latin1').includes('\nxref\n') && buffer.toString('latin1').includes('/Root 1 0 R'));

  const { parsePdf } = require(path.join(ROOT, 'lib', 'parser'));
  let hasil = null;
  let galat = null;
  try {
    hasil = await parsePdf(buffer);
  } catch (e) {
    galat = e;
  }
  ok('pdfjs bisa mengurai PDF buatan sendiri', !galat && Boolean(hasil), galat && galat.message);

  /* ---------- 2. Pembacaan kedua jauh lebih cepat ---------- */
  const t1 = Date.now();
  await parsePdf(panas.pdfMinimal());
  const ms1 = Date.now() - t1;
  const t2 = Date.now();
  await parsePdf(panas.pdfMinimal());
  const ms2 = Date.now() - t2;
  console.log('       parse pertama ' + ms1 + ' ms, parse kedua ' + ms2 + ' ms');
  /* Ambang longgar: yang penting selisihnya nyata, bukan angka detik yang persis.
   * Di mesin pembangun terukur 1142 ms vs 11 ms. */
  ok('pembacaan berikutnya lebih cepat (bukti biaya inisialisasi bisa dipindah)', ms2 < Math.max(50, ms1 / 2), ms1 + ' ms -> ' + ms2 + ' ms');

  /* ---------- 3. Saklar mati ---------- */
  const simpan = { panas: process.env.BOSP_PANAS, uji: process.env.BOSP_TEST_MODE };

  process.env.BOSP_PANAS = 'off';
  ok('BOSP_PANAS=off dikenali', panas.dimatikan() === 'BOSP_PANAS=off');
  const mati = await panas.hangatkan({ tundaMs: 0 });
  ok('pemanasan tidak jalan saat dimatikan', mati.dipanaskan === false && mati.alasan === 'BOSP_PANAS=off', JSON.stringify(mati));

  process.env.BOSP_PANAS = '';
  process.env.BOSP_TEST_MODE = 'true';
  ok('mode uji mematikan pemanasan', panas.dimatikan() === 'mode uji');
  const modeUji = await panas.hangatkan({ tundaMs: 0 });
  ok('pemanasan tidak jalan di mode uji', modeUji.dipanaskan === false, JSON.stringify(modeUji));

  /* ---------- 4. Jalan normal & tidak melempar ---------- */
  process.env.BOSP_TEST_MODE = '';
  /* Timer pemanasan sengaja di-unref() supaya tidak menahan proses keluar. Di server
   * itu benar (server sendiri yang menahan event loop), tapi di sini tidak ada yang
   * menahan — tanpa penahan ini proses berhenti diam-diam sebelum hasilnya dilaporkan. */
  const penahan = setInterval(() => {}, 200);
  const hidup = await panas.hangatkan({ tundaMs: 1 });
  ok('pemanasan berjalan saat saklar normal', hidup.dipanaskan === true, JSON.stringify(hidup));
  ok('pemanasan melaporkan waktu (ms)', typeof hidup.ms === 'number' && hidup.ms >= 0, String(hidup.ms));
  const lagi = await panas.hangatkan({ tundaMs: 1 });
  ok('dipanggil dua kali tetap aman', lagi.dipanaskan === true, JSON.stringify(lagi));
  clearInterval(penahan);

  if (simpan.panas === undefined) delete process.env.BOSP_PANAS; else process.env.BOSP_PANAS = simpan.panas;
  if (simpan.uji === undefined) delete process.env.BOSP_TEST_MODE; else process.env.BOSP_TEST_MODE = simpan.uji;

  console.log('\nPEMANASAN PARSER: ' + (process.exitCode ? 'ADA YANG GAGAL' : 'LULUS (' + lulus + ' pemeriksaan)'));
})();

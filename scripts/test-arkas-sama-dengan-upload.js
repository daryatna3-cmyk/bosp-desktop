'use strict';

/*
 * test-arkas-sama-dengan-upload.js — "Ambil dari ARKAS" harus menghasilkan baris
 * yang SAMA dengan tombol Upload PDF.
 *
 * Laporan pemilik 2026-12-04: hasil ekspor dari Upload PDF dan dari Ambil dari
 * ARKAS berbeda. Setelah dibandingkan sel per sel pada dua berkas ekspor asli,
 * ada dua sebab — keduanya diuji di sini.
 *
 *   SEBAB 1 (parser, per berkas): cetakan ARKAS per bulan hanya 2-3 halaman dan
 *   uraiannya pendek, sehingga batas kolom hasil parsePdf bergeser: nomor bukti
 *   menelan uraian ("BNU111DARYATNA"). Berkas gabungan 4 bulan tidak kena karena
 *   sebaran datanya panjang. Perbaikan ada di lib/berkas-arkas.js
 *   (rapikanBarisBku), dan uji ini memakai baris asli keluaran parser untuk
 *   bulan Juli 2026.
 *
 *   SEBAB 2 (klien): jalur unggah menjalankan autoFillBKU() sebelum baris
 *   dipasang ke engine — itu yang mengisi KODE REKENING saldo/penerimaan dan
 *   NOMOR BUKTI (BBU/BNU) yang dibaca engine PAJAK. Jalur draf ARKAS tidak
 *   pernah menjalankannya, jadi kolom itu kosong dan nominal PAJAK jadi 0.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const arkasFolder = require('../lib/berkas-arkas');

const akar = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(akar, 'public', 'app.js'), 'utf8');
const berkas = fs.readFileSync(path.join(akar, 'lib', 'berkas-arkas.js'), 'utf8');

let lulus = 0;
const gagal = [];
function check(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}

/* ---------- SEBAB 1: baris mentah parser bulanan, apa adanya ---------- */
/* Ini keluaran nyata parsePdf atas juli.pdf (2 halaman) SEBELUM dirapikan. */
const mentahJuli = [
  { tanggal: '01-07-2026', kodeRekening: undefined, nomorBukti: 'Saldo Bank Bulan Juni 2026', uraian: undefined, penerimaan: '6.903.636', pengeluaran: '0', saldo: '6.903.636' },
  { tanggal: '01-07-2026', kodeRekening: undefined, nomorBukti: 'Saldo Tunai Bulan Juni 2026', uraian: undefined, penerimaan: '0', pengeluaran: '0', saldo: '6.903.636' },
  { tanggal: '03-07-2026', kodeRekening: '5.1.02.02.01.0013', nomorBukti: 'BNU111DARYATNA', uraian: undefined, penerimaan: '0', pengeluaran: '465.682', saldo: '6.437.954' },
  { tanggal: '03-07-2026', kodeRekening: '5.1.02.02.01.0013', nomorBukti: 'BNU112DULAMAD', uraian: undefined, penerimaan: '0', pengeluaran: '515.682', saldo: '5.922.272' },
  { tanggal: '31-07-2026', kodeRekening: undefined, nomorBukti: 'Bunga Bank', uraian: undefined, penerimaan: '0', pengeluaran: '0', saldo: '5.922.272' },
  { tanggal: '31-07-2026', kodeRekening: undefined, nomorBukti: 'Pajak Bunga', uraian: undefined, penerimaan: '0', pengeluaran: '0', saldo: '5.922.272' }
];

const juli = arkasFolder.rapikanBarisBku(JSON.parse(JSON.stringify(mentahJuli)));

check('uraian Saldo Bank dipulihkan', juli[0].uraian === 'Saldo Bank Bulan Juni 2026', JSON.stringify(juli[0]));
check('uraian Saldo Tunai dipulihkan', juli[1].uraian === 'Saldo Tunai Bulan Juni 2026', JSON.stringify(juli[1]));
check('nomor bukti BNU111 terpisah dari uraian', juli[2].nomorBukti === 'BNU111' && juli[2].uraian === 'DARYATNA', JSON.stringify(juli[2]));
check('nomor bukti BNU112 terpisah dari uraian', juli[3].nomorBukti === 'BNU112' && juli[3].uraian === 'DULAMAD', JSON.stringify(juli[3]));
check('Bunga Bank menjadi uraian, bukan nomor bukti', juli[4].uraian === 'Bunga Bank' && juli[4].nomorBukti === '', JSON.stringify(juli[4]));
check('Pajak Bunga menjadi uraian, bukan nomor bukti', juli[5].uraian === 'Pajak Bunga' && juli[5].nomorBukti === '', JSON.stringify(juli[5]));

/* Nominal saldo tidak boleh terhitung dua kali: baris Saldo Bank tidak
 * menyimpan angka di PENERIMAAN seperti berkas gabungan. */
check('saldo tidak ganda: penerimaan Saldo Bank dikosongkan', juli[0].penerimaan === '', JSON.stringify(juli[0].penerimaan));
check('saldo tetap 6.903.636', juli[0].saldo === '6.903.636', String(juli[0].saldo));
check('penerimaan Saldo Tunai dikosongkan', juli[1].penerimaan === '', JSON.stringify(juli[1].penerimaan));
check('baris saldo/bunga tidak memakai kode rekening', !juli[0].kodeRekening && !juli[4].kodeRekening && !juli[5].kodeRekening);
check('baris belanja tetap memakai kode rekening', juli[2].kodeRekening === '5.1.02.02.01.0013', JSON.stringify(juli[2].kodeRekening));

/* ---------- baris yang sudah benar tidak boleh berubah ---------- */
const benar = [
  { tanggal: '06-08-2026', kodeRekening: undefined, nomorBukti: 'BBU02', uraian: 'Terima Dana BOSP Tahap 2 2026', penerimaan: '69.825.000', pengeluaran: '0', saldo: '75.747.272' },
  { tanggal: '14-08-2026', kodeRekening: '5.1.02.02.01.0061', nomorBukti: 'BNU113', uraian: 'Langganan Listrik', penerimaan: '0', pengeluaran: '400.000', saldo: '75.347.272' },
  { tanggal: '01-08-2026', kodeRekening: '', nomorBukti: '', uraian: 'Saldo Bank Bulan Juli 2026', penerimaan: '', pengeluaran: '0', saldo: '5.922.272' }
];
const sebelum = JSON.stringify(benar);
const sesudah = JSON.stringify(arkasFolder.rapikanBarisBku(JSON.parse(sebelum)));
check('baris yang sudah benar tidak diubah sama sekali', sebelum === sesudah, sesudah);

/* ---------- bacaBerkas menjalankan perapian untuk semua berkas ---------- */
(async () => {
  /* bacaBerkas membaca berkasnya sendiri, lalu menyerahkan BUFFER ke pengurai. */
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-arkas-'));
  const jalurJuli = path.join(folder, 'juli.pdf');
  const jalurAgustus = path.join(folder, 'agustus.pdf');
  const jalurHilang = path.join(folder, 'hilang.pdf');
  fs.writeFileSync(jalurJuli, 'juli');
  fs.writeFileSync(jalurAgustus, 'agustus');
  /* bacaBerkas menyerahkan BUFFER isi berkas, bukan jalurnya. */
  const bacaPdfPalsu = async (isi) => {
    const teks = Buffer.isBuffer(isi) ? isi.toString('utf8') : String(isi);
    if (teks === 'juli') return { bku: JSON.parse(JSON.stringify(mentahJuli)), bhp: [] };
    if (teks === 'agustus') return { bku: [{ tanggal: '06-08-2026', nomorBukti: 'BBU02', uraian: 'Terima Dana BOSP Tahap 2 2026', penerimaan: '69.825.000', pengeluaran: '0', saldo: '75.747.272' }], bhp: [] };
    throw new Error('berkas tidak dikenal');
  };
  const hasil = await arkasFolder.bacaBerkas(
    [{ nama: 'juli', jalur: jalurJuli }, { nama: 'agustus', jalur: jalurAgustus }, { nama: 'hilang', jalur: jalurHilang }],
    bacaPdfPalsu
  );
  check('dua berkas terbaca, satu gagal dilaporkan', hasil.terbaca.length === 2 && hasil.gagal.length === 1, JSON.stringify(hasil.gagal));
  check('baris dari berkas berbeda digabung', hasil.bku.length === 7, String(hasil.bku.length));
  check('berkas bulanan ikut dirapikan', hasil.bku[2].nomorBukti === 'BNU111' && hasil.bku[2].uraian === 'DARYATNA', JSON.stringify(hasil.bku[2]));
  check('tidak ada nomor bukti yang masih menelan uraian',
    hasil.bku.every(r => !String(r.nomorBukti || '').trim() || /^[A-Za-z]{2,4}\s*\d+$/.test(String(r.nomorBukti).trim())),
    JSON.stringify(hasil.bku.map(r => r.nomorBukti)));

  /* ---------- SEBAB 2: draf ARKAS memakai auto-fill yang sama dengan unggah ---------- */
  check('jalur unggah menjalankan autoFillBKU', /autoFillBKU\(state\.bku\)/.test(app));
  const awalDraf = app.indexOf('async function bukaDrafArkas(');
  const blokDraf = app.slice(awalDraf, app.indexOf('document.addEventListener(\'bosp:buka-draf\''));
  check('bukaDrafArkas meminta auto-fill', blokDraf.includes('{ autoFillBku: true }'), blokDraf.slice(-120));
  const awalTerapkan = app.indexOf('async function terapkanPayloadRiwayat(');
  const blokTerapkan = app.slice(awalTerapkan, awalTerapkan + 4000);
  check('terapkanPayloadRiwayat menerima opsi', /async function terapkanPayloadRiwayat\(data, groupId, pesanToast, opsi\)/.test(app));
  /* Baris 518-519 sangat panjang, jadi pencarian dilakukan pada berkas utuh
   * mulai dari awal fungsi — bukan pada potongan 4000 karakter. */
  const posAutoFill = app.indexOf('autoFillBKU(state.bku)', awalTerapkan);
  const posStage = app.indexOf("'/api/stage-payload'", awalTerapkan);
  check('auto-fill dijalankan sebelum data dipasang ke engine',
    posAutoFill > awalTerapkan && posStage > posAutoFill,
    'autoFill@' + posAutoFill + ' stage@' + posStage);
  check('draf juga mengosongkan suntingan PAJAK lama', blokTerapkan.includes('state.viewEdits.PAJAK = {}'));
  check('perapian tidak menyentuh parser.js (zona beku)', !berkas.includes("require('./parser')") && !berkas.includes("require('./parser.js')"));

  try { fs.rmSync(folder, { recursive: true, force: true }); } catch (_) {}
  console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
  if (gagal.length) { gagal.forEach(g => console.log('  - ' + g)); process.exitCode = 1; }
})();

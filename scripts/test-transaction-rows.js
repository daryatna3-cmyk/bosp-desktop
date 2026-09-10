'use strict';
/*
 * Unit test untuk lib/transaction-rows.js (normalizer tunggal BKU/BHP).
 *
 * Test ini menguji BENTUK OUTPUT, bukan keberadaan string di source.
 * Tujuannya: gagal bila normalizer berhenti menerima snake_case, berhenti
 * mempertahankan nilai 0/kosong, atau berhenti idempoten.
 */

const {
  normalizeBkuRow,
  normalizeBhpRow,
  normalizeBkuRows,
  normalizeBhpRows,
  normalizeTransactionRows
} = require('../lib/transaction-rows');

let failed = 0;
function check(label, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  const ok = a === e;
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + label);
  if (!ok) {
    console.log('     harap: ' + e);
    console.log('     dapat: ' + a);
    failed++;
  }
}

/* ---------- BKU ---------- */
const bkuSnake = {
  id: 'r1',
  school_id: 's1',
  tanggal: '2026-03-26',
  kode_kegiatan: '06.07.01.',
  kode_rekening: '5.1.02.02.01.0061',
  nomor_bukti: 'BNU01',
  uraian: 'Langganan Listrik',
  penerimaan: 0,
  pengeluaran: 150000,
  saldo: 6903636,
  source_row: 12
};
const bkuOut = normalizeBkuRow(bkuSnake, { npsn: '20233250' });

check('BKU: kode_kegiatan -> kodeKegiatan', bkuOut.kodeKegiatan, '06.07.01.');
check('BKU: kode_rekening -> kodeRekening', bkuOut.kodeRekening, '5.1.02.02.01.0061');
check('BKU: nomor_bukti -> nomorBukti', bkuOut.nomorBukti, 'BNU01');
check('BKU: source_row -> sourceRow', bkuOut.sourceRow, 12);
check('BKU: npsn dari fallback', bkuOut.npsn, '20233250');
check('BKU: field asli tetap ada (uraian)', bkuOut.uraian, 'Langganan Listrik');
check('BKU: field asing tetap ada (id)', bkuOut.id, 'r1');
check('BKU: nilai 0 dipertahankan', bkuOut.penerimaan, 0);

const bkuCamel = {
  npsn: '20233250',
  tanggal: '2026-03-26',
  kodeKegiatan: '06.07.01.',
  kodeRekening: '5.1.02.02.01.0061',
  nomorBukti: 'BNU01',
  uraian: 'Langganan Listrik',
  penerimaan: 0,
  pengeluaran: 150000,
  saldo: 6903636,
  sourceRow: 12
};
check('BKU: idempoten pada camelCase', normalizeBkuRow(bkuCamel), bkuCamel);

/* ---------- BHP ---------- */
const bhpSnake = {
  id: 'b1',
  tanggal: '2026-04-21',
  kdjns: '1.1.12.01.0',
  kode_kegiatan: '06.05.01.',
  kode_rekening: '5.1.02.01.01.0026',
  nomor_bukti: 'BNU50',
  id_barang: '1.1.12.01.03.0003.035 22-1-510201010026',
  uraian: 'Jilid Biasa',
  jumlah: 3,
  harga_satuan: 10000,
  realisasi: 30000,
  source_row: 1
};
const bhpOut = normalizeBhpRow(bhpSnake, { npsn: '20232932' });

check('BHP: id_barang -> idBarang', bhpOut.idBarang, '1.1.12.01.03.0003.035 22-1-510201010026');
check('BHP: harga_satuan -> hargaSatuan', bhpOut.hargaSatuan, 10000);
check('BHP: kode_kegiatan -> kodeKegiatan', bhpOut.kodeKegiatan, '06.05.01.');
check('BHP: kode_rekening -> kodeRekening', bhpOut.kodeRekening, '5.1.02.01.01.0026');
check('BHP: nomor_bukti -> nomorBukti', bhpOut.nomorBukti, 'BNU50');
check('BHP: kdjns dipertahankan', bhpOut.kdjns, '1.1.12.01.0');
check('BHP: npsn dari fallback', bhpOut.npsn, '20232932');

check('BHP: varian huruf besar KDJNS diterima', normalizeBhpRow({ KDJNS: 'X' }).kdjns, 'X');
check('BHP: camelCase tidak ditimpa oleh alias', normalizeBhpRow({ kodeKegiatan: 'A', kode_kegiatan: 'B' }).kodeKegiatan, 'A');
check('BHP: snake_case dipakai bila camelCase tidak ada', normalizeBhpRow({ kode_kegiatan: 'B' }).kodeKegiatan, 'B');
check('BHP: camelCase menang bila bernilai string kosong? tidak — nilai kosong tetap dihormati',
  normalizeBhpRow({ kodeRekening: '', kode_rekening: 'Z' }).kodeRekening, '');
check('BHP: hargaSatuan 0 dipertahankan', normalizeBhpRow({ harga_satuan: 0 }).hargaSatuan, 0);
check('BHP: undefined tidak membuat field palsu', 'kodeKegiatan' in normalizeBhpRow({ uraian: 'x' }), false);

/* ---------- Koleksi & dispatcher ---------- */
check('BKU: normalizeBkuRows pada input bukan array', normalizeBkuRows(null), []);
check('BKU: normalizeBkuRows memetakan semua baris', normalizeBkuRows([{ kode_kegiatan: 'A' }, { kode_kegiatan: 'B' }]).map(r => r.kodeKegiatan), ['A', 'B']);
check('dispatcher: tipe ARKAS dilewatkan apa adanya', normalizeTransactionRows('ARKAS', [{ a: 1 }]), [{ a: 1 }]);
check('dispatcher: tipe BKU dipetakan', normalizeTransactionRows('BKU', [{ kode_kegiatan: 'A' }])[0].kodeKegiatan, 'A');
check('dispatcher: tipe BHP dipetakan', normalizeTransactionRows('BHP', [{ id_barang: 'X' }])[0].idBarang, 'X');
check('dispatcher: tipe null aman', normalizeTransactionRows(null, null), []);

console.log('');
if (failed) {
  console.log(failed + ' assertion GAGAL');
  process.exit(1);
}
console.log('Transaction rows normalizer tests: PASS');

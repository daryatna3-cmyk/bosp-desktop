'use strict';

const assert = require('assert');
process.env.SUPABASE_URL = 'https://db-first.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role';

const calls = [];
const fixtures = {
  BKU: { id: 'dataset-bku', school_id: 'school-1', periode_id: 'period-1', dataset_type: 'BKU', status: 'SYNCED', metadata: { source: 'test' } },
  BHP: { id: 'dataset-bhp', school_id: 'school-1', periode_id: 'period-1', dataset_type: 'BHP', status: 'VERIFIED', metadata: { source: 'test' } }
};

global.fetch = async (url, options = {}) => {
  const parsed = new URL(url);
  const table = parsed.pathname.replace(/^\/rest\/v1\//, '');
  calls.push({ table, query: Object.fromEntries(parsed.searchParams.entries()) });
  let body = [];
  if (table === 'transaction_datasets') {
    const type = parsed.searchParams.get('dataset_type')?.replace(/^eq\./, '');
    body = type ? (fixtures[type] ? [fixtures[type]] : []) : [];
  } else if (table === 'bku') {
    body = [{ tanggal: '2026-01-04', kode_kegiatan: '05.01', kode_rekening: '5.1', nomor_bukti: 'B-001', uraian: 'Belanja', penerimaan: 0, pengeluaran: 1500000, saldo: 8500000, source_row: 12 }];
  } else if (table === 'bhp') {
    body = [{ tanggal: '2026-01-05', kode_kegiatan: '05.01', kode_rekening: '5.1', nomor_bukti: 'BHP-001', id_barang: 'ATK-01', uraian: 'Kertas', jumlah: 10, harga_satuan: 25000, realisasi: 250000, source_row: 13 }];
  }
  return { ok: true, status: 200, text: async () => JSON.stringify(body) };
};

(async () => {
  const { getSchoolTransactionPayload } = require('../lib/supabase');
  const payload = await getSchoolTransactionPayload({
    school: { id: 'school-1', npsn: '20999999', nama_sekolah: 'SD TEST', kecamatan: { nama: 'Uji' }, kabupaten: { nama: 'Subang' } },
    periode: { id: 'period-1', tahun_anggaran: 2026, semester: 1 }
  });
  assert.strictEqual(payload.meta.npsn, '20999999');
  assert.strictEqual(payload.periode, '2026-S1');
  assert.strictEqual(payload.bku[0].kodeKegiatan, '05.01');
  assert.strictEqual(payload.bku[0].pengeluaran, 1500000);
  assert.strictEqual(payload.bhp[0].idBarang, 'ATK-01');
  assert.strictEqual(payload.bhp[0].hargaSatuan, 25000);
  const datasetCalls = calls.filter(call => call.table === 'transaction_datasets');
  const detailCalls = calls.filter(call => ['bku', 'bhp'].includes(call.table));
  assert.strictEqual(datasetCalls.length, 2);
  assert.ok(datasetCalls.every(call => call.query.school_id === 'eq.school-1' && call.query.periode_id === 'eq.period-1'), 'query metadata dataset harus scoped school+period');
  assert.ok(detailCalls.every(call => /^eq.dataset-(?:bku|bhp)$/.test(call.query.dataset_id || '')), 'query detail harus scoped dataset_id');
  console.log('DB-first loader tests: PASS');
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});

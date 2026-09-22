'use strict';

/*
 * Kontrak kerangka pembayaran PRO (lib/pro-pricing.js + lib/midtrans.js).
 * TIDAK menyentuh jaringan — seluruh bagian yang diuji murni hitungan dan tanda tangan.
 * Uji ke Midtrans yang sesungguhnya dilakukan terpisah di mode simulator (sandbox).
 */

const assert = require('assert/strict');
const crypto = require('crypto');

const harga = require('../lib/pro-pricing.js');
const midtrans = require('../lib/midtrans.js');

let lulus = 0;
function uji(nama, fn) {
  try { fn(); lulus++; console.log('  ok   ' + nama); }
  catch (e) { console.error('  GAGAL ' + nama + ' → ' + e.message); process.exitCode = 1; }
}

console.log('KONTRAK HARGA PRO (lib/pro-pricing.js)');

uji('harga tahunan = Rp149.900 sebelum pajak (keputusan 86)', () => {
  assert.equal(harga.PRO_PRICE_DPP, 149900);
  assert.equal(harga.PRO_PERIOD_MONTHS, 12);
});

uji('pajak DITAMBAHKAN, bukan termasuk (permintaan pemilik 2026-09-22)', () => {
  const t = harga.hitungTagihan();
  assert.equal(t.dpp, 149900);
  assert.equal(t.pajak, 16489);            // 149.900 × 11%
  assert.equal(t.gross, 166389);           // yang dikirim ke Midtrans
  assert.ok(t.gross > t.dpp, 'gross harus lebih besar dari dpp');
});

uji('jumlah dibayar = dpp + pajak dan SELALU bilangan bulat', () => {
  assert.equal(harga.jumlahDibayar(), 166389);
  assert.ok(Number.isInteger(harga.jumlahDibayar()));
});

uji('tarif pajak di luar 0..1 ditolak', () => {
  assert.throws(() => harga.hitungTagihan({ taxRate: 1.5 }), /PRO_TAX_RATE_INVALID/);
  assert.throws(() => harga.hitungTagihan({ taxRate: -0.1 }), /PRO_TAX_RATE_INVALID/);
});

uji('paket bulanan ditandai TIDAK dijual (bukan dihapus dari sejarah)', () => {
  assert.equal(harga.PRO_MONTHLY_LEGACY.harga, 14900);
  assert.equal(harga.PRO_MONTHLY_LEGACY.dijual, false);
});

console.log('KONTRAK NOMOR PESANAN (buatOrderId)');

uji('nomor pesanan ≤ 50 huruf, berawalan BOSP-PRO-, hanya huruf/angka/dash', () => {
  const id = midtrans.buatOrderId({ npsn: '20213888' });
  assert.ok(id.startsWith('BOSP-PRO-'));
  assert.ok(id.length <= 50, 'panjang ' + id.length);
  assert.match(id, /^[A-Za-z0-9-]+$/);
});

uji('NPSN kotor dibersihkan, dan hasilnya bisa diprediksi bila undian ditentukan', () => {
  const tanggal = new Date(2026, 8, 22, 15, 4, 5); // 2026-09-22 15:04:05 waktu setempat
  const id = midtrans.buatOrderId({ npsn: '20.21-3888 /x', tanggal, acak: 'abc123' });
  assert.equal(id, 'BOSP-PRO-20213888-20260922150405-abc123');
});

uji('nomor pesanan dua kali berturut tidak sama (ada undian)', () => {
  const a = midtrans.buatOrderId({ npsn: '20213888' });
  const b = midtrans.buatOrderId({ npsn: '20213888' });
  assert.notEqual(a, b);
});

console.log('KONTRAK TANDA TANGAN NOTIFIKASI (periksaTandaTangan)');

const KUNCI_UJI = 'SB-Mid-server-KUNCIUJI';
function tandaTangan(orderId, statusCode, grossAmount, kunci) {
  return crypto.createHash('sha512')
    .update(String(orderId) + String(statusCode) + String(grossAmount) + kunci)
    .digest('hex');
}

uji('notifikasi yang sah diterima', () => {
  const orderId = 'BOSP-PRO-20213888-20260922150405-abc123';
  const sah = tandaTangan(orderId, '200', '166389.00', KUNCI_UJI);
  assert.equal(midtrans.periksaTandaTangan({
    orderId, statusCode: '200', grossAmount: '166389.00', signatureKey: sah
  }, KUNCI_UJI), true);
});

uji('jumlah yang diubah membuat tanda tangan ditolak', () => {
  const orderId = 'BOSP-PRO-X';
  const sah = tandaTangan(orderId, '200', '166389.00', KUNCI_UJI);
  assert.equal(midtrans.periksaTandaTangan({
    orderId, statusCode: '200', grossAmount: '1.00', signatureKey: sah
  }, KUNCI_UJI), false);
});

uji('nomor pesanan lain membuat tanda tangan ditolak', () => {
  const sah = tandaTangan('BOSP-PRO-A', '200', '166389.00', KUNCI_UJI);
  assert.equal(midtrans.periksaTandaTangan({
    orderId: 'BOSP-PRO-B', statusCode: '200', grossAmount: '166389.00', signatureKey: sah
  }, KUNCI_UJI), false);
});

uji('kunci server berbeda membuat tanda tangan ditolak', () => {
  const sah = tandaTangan('BOSP-PRO-A', '200', '166389.00', KUNCI_UJI);
  assert.equal(midtrans.periksaTandaTangan({
    orderId: 'BOSP-PRO-A', statusCode: '200', grossAmount: '166389.00', signatureKey: sah
  }, 'SB-Mid-server-KUNCI-LAIN'), false);
});

uji('tanda tangan kosong / bukan hex ditolak tanpa melempar', () => {
  assert.equal(midtrans.periksaTandaTangan({ orderId: 'X', statusCode: '200', grossAmount: '1' }, KUNCI_UJI), false);
  assert.equal(midtrans.periksaTandaTangan({
    orderId: 'X', statusCode: '200', grossAmount: '1', signatureKey: 'bukan-hex'
  }, KUNCI_UJI), false);
});

uji('tanpa kunci server → MIDTRANS_NOT_CONFIGURED (bukan lolos diam-diam)', () => {
  assert.throws(() => midtrans.periksaTandaTangan({
    orderId: 'X', statusCode: '200', grossAmount: '1', signatureKey: 'x'
  }, ''), /MIDTRANS_NOT_CONFIGURED/);
});

console.log('KONTRAK TERJEMAHAN STATUS (klasifikasi)');

uji('settlement → PAID', () => assert.equal(midtrans.klasifikasi('settlement'), 'PAID'));
uji('capture + accept → PAID', () => assert.equal(midtrans.klasifikasi('capture', 'accept'), 'PAID'));
uji('capture + challenge → FAILED', () => assert.equal(midtrans.klasifikasi('capture', 'challenge'), 'FAILED'));
uji('pending → PENDING', () => assert.equal(midtrans.klasifikasi('pending'), 'PENDING'));
uji('expire → EXPIRED', () => assert.equal(midtrans.klasifikasi('expire'), 'EXPIRED'));
uji('deny / cancel / failure → FAILED', () => {
  assert.equal(midtrans.klasifikasi('deny'), 'FAILED');
  assert.equal(midtrans.klasifikasi('cancel'), 'FAILED');
  assert.equal(midtrans.klasifikasi('failure'), 'FAILED');
});
uji('refund / partial_refund / chargeback → REFUNDED', () => {
  assert.equal(midtrans.klasifikasi('refund'), 'REFUNDED');
  assert.equal(midtrans.klasifikasi('partial_refund'), 'REFUNDED');
  assert.equal(midtrans.klasifikasi('chargeback'), 'REFUNDED');
});
uji('status tak dikenal → PENDING (tidak pernah dianggap lunas)', () => {
  assert.equal(midtrans.klasifikasi('entah-apa'), 'PENDING');
  assert.equal(midtrans.klasifikasi(''), 'PENDING');
  assert.equal(midtrans.klasifikasi(null), 'PENDING');
});

console.log('KONTRAK DAFTAR METODE PEMBAYARAN (pilihan sekolah)');

uji('tujuh metode ditawarkan, QRIS lebih dulu (biaya paling ringan)', () => {
  const d = midtrans.daftarMetode();
  assert.equal(d.length, 7);
  assert.equal(d[0].kode, 'qris');
  for (const m of d) { assert.ok(m.kode && m.label, 'metode tanpa kode/label'); }
});

uji('hanya metode terdaftar yang dianggap dikenal', () => {
  assert.equal(midtrans.metodeDikenal('qris'), true);
  assert.equal(midtrans.metodeDikenal('bca_va'), true);
  assert.equal(midtrans.metodeDikenal('bitcoin'), false);
  assert.equal(midtrans.metodeDikenal(''), false);
  assert.equal(midtrans.metodeDikenal(null), false);
});

uji('setiap metode memetakan ke TEPAT SATU channel Midtrans', () => {
  for (const m of midtrans.METODE_BAYAR) {
    const e = midtrans.metodeEnabled(m.kode);
    assert.ok(Array.isArray(e), m.kode + ' tidak memetakan');
    assert.equal(e.length, 1, m.kode + ' harus satu nilai supaya Snap tidak menampilkan daftar metode lagi');
  }
});

uji('metode tak dikenal tidak menghasilkan enabled_payments', () => {
  assert.equal(midtrans.metodeEnabled('bitcoin'), null);
  assert.equal(midtrans.metodeEnabled(''), null);
});

console.log('KONTRAK ALAMAT & MODE');

uji('mode sandbox memakai alamat sandbox', () => {
  process.env.MIDTRANS_MODE = 'sandbox';
  assert.equal(midtrans.snapApiUrl(), 'https://app.sandbox.midtrans.com/snap/v1/transactions');
  assert.equal(midtrans.snapJsUrl(), 'https://app.sandbox.midtrans.com/snap/snap.js');
});

uji('mode production memakai alamat production', () => {
  process.env.MIDTRANS_MODE = 'production';
  assert.equal(midtrans.snapApiUrl(), 'https://app.midtrans.com/snap/v1/transactions');
  assert.equal(midtrans.snapJsUrl(), 'https://app.midtrans.com/snap/snap.js');
});

uji('mode tak dikenal → sandbox (tidak pernah lompat ke production tanpa sengaja)', () => {
  process.env.MIDTRANS_MODE = 'ngawur';
  assert.equal(midtrans.mode(), 'sandbox');
});

uji('tanpa kunci, transaksi ditolak SEBELUM menghubungi jaringan', () => {
  delete process.env.MIDTRANS_SERVER_KEY;
  delete process.env.MIDTRANS_CLIENT_KEY;
  assert.equal(midtrans.configured(), false);
  assert.throws(() => midtrans.buatTransaksiSnap({ orderId: 'X', grossAmount: 166389 }),
    /MIDTRANS_NOT_CONFIGURED/);
});

uji('jumlah bukan bilangan bulat ditolak (Midtrans menolak pecahan sen)', () => {
  process.env.MIDTRANS_SERVER_KEY = 'dummy';
  assert.throws(() => midtrans.buatTransaksiSnap({ orderId: 'X', grossAmount: 166389.5 }),
    /MIDTRANS_AMOUNT_INVALID/);
});

delete process.env.MIDTRANS_SERVER_KEY;
delete process.env.MIDTRANS_CLIENT_KEY;
delete process.env.MIDTRANS_MODE;

if (process.exitCode) {
  console.error('\nKONTRAK MIDTRANS: GAGAL');
} else {
  console.log('\nKONTRAK MIDTRANS: LULUS (' + lulus + ' pemeriksaan)');
}

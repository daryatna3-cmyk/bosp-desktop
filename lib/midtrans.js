'use strict';

/*
 * Kerangka pembayaran Midtrans (Snap) — TANPA pustaka tambahan.
 *
 * Sengaja TIDAK memakai paket npm `midtrans-client`: seluruh yang dibutuhkan (HTTPS + sha512)
 * sudah ada di Node. Akibatnya `package.json` tidak bertambah, dan tidak ada `npm install`
 * baru di server — satu langkah pemasangan yang bisa gagal, hilang.
 *
 * Mode ditentukan MIDTRANS_MODE:
 *   'sandbox'    → app.sandbox.midtrans.com   (untuk uji coba; simulator)
 *   'production' → app.midtrans.com
 *
 * Aturan yang dipegang dari dokumentasi resmi Midtrans (docs.midtrans.com):
 *   - Pembuatan transaksi Snap : POST {snapApiUrl} dengan Basic Auth (ServerKey sebagai
 *     nama pengguna, sandi kosong) → balasan berisi `token` dan `redirect_url`.
 *   - Notifikasi (webhook)     : POST dari Midtrans ke URL kita, berisi order_id,
 *     status_code, gross_amount, signature_key, transaction_status, payment_type, dst.
 *   - Keaslian notifikasi      : signature_key = sha512(order_id + status_code + gross_amount + ServerKey).
 *   - Lunas = transaction_status 'settlement', atau 'capture' dengan fraud_status 'accept'.
 *
 * KUNCI SERVER TIDAK PERNAH BOLEH KELUAR DARI SERVER INI.
 */

const crypto = require('crypto');
const https = require('https');

const SNAP_API = {
  sandbox: 'https://app.sandbox.midtrans.com/snap/v1/transactions',
  production: 'https://app.midtrans.com/snap/v1/transactions'
};
const SNAP_JS = {
  sandbox: 'https://app.sandbox.midtrans.com/snap/snap.js',
  production: 'https://app.midtrans.com/snap/snap.js'
};

function mode() {
  const m = String(process.env.MIDTRANS_MODE || 'sandbox').trim().toLowerCase();
  return m === 'production' ? 'production' : 'sandbox';
}

function config() {
  return {
    mode: mode(),
    merchantId: String(process.env.MIDTRANS_MERCHANT_ID || '').trim(),
    clientKey: String(process.env.MIDTRANS_CLIENT_KEY || '').trim(),
    serverKey: String(process.env.MIDTRANS_SERVER_KEY || '').trim()
  };
}

function configured() {
  const c = config();
  return Boolean(c.serverKey && c.clientKey);
}

function snapApiUrl() { return SNAP_API[mode()]; }
function snapJsUrl() { return SNAP_JS[mode()]; }

/** Nomor pesanan. Maksimum 50 huruf (batas Midtrans) dan hanya huruf/angka/dash. */
function buatOrderId({ npsn, tanggal = new Date(), acak } = {}) {
  // NPSN itu 8 ANGKA — jadi hanya angka yang dipertahankan. Ditemukan oleh tes kontrak:
  // semula huruf ikut lolos ("20.21-3888 /x" menjadi "20213888x"), dan itu membuat nomor
  // pesanan bisa berisi huruf yang tidak seharusnya.
  const npsnBersih = String(npsn || '').replace(/[^0-9]/g, '').slice(0, 12) || '00000000';
  const p = (n) => String(n).padStart(2, '0');
  const cap = '' + tanggal.getFullYear() + p(tanggal.getMonth() + 1) + p(tanggal.getDate())
    + p(tanggal.getHours()) + p(tanggal.getMinutes()) + p(tanggal.getSeconds());
  const undian = acak != null ? String(acak).replace(/[^0-9A-Za-z]/g, '').slice(0, 6) : crypto.randomBytes(3).toString('hex');
  return ('BOSP-PRO-' + npsnBersih + '-' + cap + '-' + undian).slice(0, 50);
}

/**
 * Keaslian notifikasi Midtrans.
 * signature_key = sha512(order_id + status_code + gross_amount + ServerKey)
 * Dibandingkan dengan perbandingan waktu-tetap (timingSafeEqual) supaya tidak bisa
 * ditebak sedikit demi sedikit.
 */
function periksaTandaTangan({ orderId, statusCode, grossAmount, signatureKey } = {}, serverKey) {
  const kunci = String(serverKey || config().serverKey || '');
  if (!kunci) throw new Error('MIDTRANS_NOT_CONFIGURED');
  const bahan = String(orderId == null ? '' : orderId)
    + String(statusCode == null ? '' : statusCode)
    + String(grossAmount == null ? '' : grossAmount)
    + kunci;
  const diharapkan = crypto.createHash('sha512').update(bahan).digest('hex');
  const diterima = String(signatureKey || '').trim().toLowerCase();
  if (diharapkan.length !== diterima.length) return false;
  return crypto.timingSafeEqual(Buffer.from(diharapkan, 'hex'), Buffer.from(diterima, 'hex'));
}

/**
 * Terjemahan status Midtrans → status pesanan kita.
 * 'capture' hanya lunas bila fraud_status 'accept' (kartu). QRIS/VA memakai 'settlement'.
 */
function klasifikasi(transactionStatus, fraudStatus) {
  const s = String(transactionStatus || '').trim().toLowerCase();
  const f = String(fraudStatus || '').trim().toLowerCase();
  if (s === 'settlement') return 'PAID';
  if (s === 'capture') return f === 'accept' ? 'PAID' : 'FAILED';
  if (s === 'pending') return 'PENDING';
  if (s === 'deny' || s === 'cancel' || s === 'failure') return 'FAILED';
  if (s === 'expire') return 'EXPIRED';
  if (s === 'refund' || s === 'partial_refund' || s === 'chargeback') return 'REFUNDED';
  return 'PENDING';
}

/**
 * Membuat transaksi Snap. Mengembalikan { token, redirectUrl }.
 * Seluruh kunci hanya dibaca di sini dan tidak pernah dikembalikan ke pemanggil.
 */
function buatTransaksiSnap({ orderId, grossAmount, itemName, customer, finishUrl } = {}) {
  // Pemeriksaan dilakukan DI LUAR Promise supaya kesalahannya muncul langsung (fail fast),
  // bukan tertelan menjadi promise yang ditolak dan terlupakan oleh pemanggilnya.
  const c = config();
  if (!c.serverKey) throw new Error('MIDTRANS_NOT_CONFIGURED');
  if (!orderId) throw new Error('MIDTRANS_ORDER_ID_REQUIRED');
  const jumlah = Number(grossAmount);
  if (!Number.isInteger(jumlah) || jumlah <= 0) throw new Error('MIDTRANS_AMOUNT_INVALID');

  const body = JSON.stringify({
      transaction_details: { order_id: String(orderId), gross_amount: jumlah },
      item_details: [{ id: 'PRO-12-BULAN', price: jumlah / 1, quantity: 1, name: String(itemName || 'PRO 12 bulan').slice(0, 50) }],
      customer_details: customer && customer.email
        ? { first_name: String(customer.firstName || 'Sekolah').slice(0, 20), email: String(customer.email) }
        : undefined,
      callbacks: finishUrl ? { finish: String(finishUrl) } : undefined,
    credit_card: { secure: true }
  });

  return new Promise((resolve, reject) => {
    const url = new URL(snapApiUrl());
    const auth = Buffer.from(c.serverKey + ':').toString('base64');
    const req = https.request({
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + auth,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      },
      timeout: 30000
    }, (res) => {
      let teks = '';
      res.setEncoding('utf8');
      res.on('data', (d) => { teks += d; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(teks); } catch (_) { json = null; }
        if (res.statusCode >= 200 && res.statusCode < 300 && json && json.token) {
          return resolve({ token: json.token, redirectUrl: json.redirect_url || null });
        }
        const pesan = json && (json.status_message || (json.error_messages && json.error_messages.join('; ')))
          ? (json.status_message || json.error_messages.join('; '))
          : 'HTTP ' + res.statusCode;
        const err = new Error('MIDTRANS_CREATE_FAILED: ' + pesan);
        err.statusCode = res.statusCode;
        reject(err);
      });
    });
    req.on('timeout', () => { req.destroy(new Error('MIDTRANS_TIMEOUT')); });
    req.on('error', (e) => reject(e));
    req.write(body);
    req.end();
  });
}

module.exports = {
  mode,
  config,
  configured,
  snapApiUrl,
  snapJsUrl,
  buatOrderId,
  periksaTandaTangan,
  klasifikasi,
  buatTransaksiSnap
};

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

/*
 * Alamat API inti Midtrans — BUKAN alamat Snap.
 * Snap (app.*) dipakai untuk MEMBUAT transaksi; status transaksi ditanyakan ke API inti
 * (api.*) lewat GET /v2/{order_id}/status dengan Basic Auth ServerKey.
 */
const API_BASE = {
  sandbox: 'https://api.sandbox.midtrans.com',
  production: 'https://api.midtrans.com'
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
function apiBaseUrl() { return API_BASE[mode()]; }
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
function buatTransaksiSnap({ orderId, grossAmount, itemName, customer, finishUrl, enabledPayments } = {}) {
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
    // enabled_payments = pilihan metode DARI HALAMAN KITA. Menurut dokumentasi resmi
    // (snap-advanced-feature): bila hanya SATU metode diisi, Snap TIDAK menampilkan daftar
    // metode lagi, langsung masuk ke alur metode itu.
    enabled_payments: Array.isArray(enabledPayments) && enabledPayments.length ? enabledPayments : undefined,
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

/**
 * Menanyakan status sebuah transaksi LANGSUNG ke Midtrans.
 *
 * Dipakai sebagai PENYELARASAN ketika notifikasi (webhook) tidak sampai: pembayaran yang
 * sudah lunas tidak boleh menggantung hanya karena satu kiriman webhook gagal. Tanpa ini,
 * sekolah yang sudah membayar tetap terlihat FREE dan bisa membayar DUA KALI.
 *
 * Tidak diperlukan tanda tangan di sini: rute ini milik server sendiri, dan keasliannya
 * dijaga kunci ServerKey yang HANYA ada di server ini.
 */
function ambilStatus(orderId) {
  const c = config();
  if (!c.serverKey) throw new Error('MIDTRANS_NOT_CONFIGURED');
  const id = String(orderId || '').trim();
  if (!id) throw new Error('MIDTRANS_ORDER_ID_REQUIRED');
  const url = new URL(apiBaseUrl() + '/v2/' + encodeURIComponent(id) + '/status');
  return new Promise((resolve, reject) => {
    const auth = Buffer.from(c.serverKey + ':').toString('base64');
    const req = https.request({
      hostname: url.hostname,
      path: url.pathname,
      method: 'GET',
      headers: { 'Authorization': 'Basic ' + auth, 'Accept': 'application/json' },
      timeout: 30000
    }, (res) => {
      let teks = '';
      res.setEncoding('utf8');
      res.on('data', (d) => { teks += d; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(teks); } catch (_) { json = null; }
        if (res.statusCode >= 200 && res.statusCode < 300 && json) return resolve(json);
        const err = new Error('MIDTRANS_STATUS_FAILED: HTTP ' + res.statusCode
          + (json && json.status_message ? ' ' + json.status_message : ''));
        err.statusCode = res.statusCode;
        reject(err);
      });
    });
    req.on('timeout', () => { req.destroy(new Error('MIDTRANS_TIMEOUT')); });
    req.on('error', (e) => reject(e));
    req.end();
  });
}

/**
 * Membatalkan transaksi yang BELUM dibayar (POST /v2/{order_id}/cancel).
 *
 * Dipakai sekolah untuk mengganti metode pembayaran: satu pesanan hanya membawa satu metode,
 * jadi pesanan lama harus dibatalkan dulu — kalau tidak, nomor VA lama tetap hidup dan tombol
 * bayar terkunci sampai kedaluwarsa 24 jam.
 *
 * Midtrans menolak (HTTP 412) bila transaksi sudah tidak boleh dibatalkan, mis. sudah lunas.
 * Penolakan itu TIDAK ditelan: pemanggil harus tahu dan mengarahkan sekolah ke "Cek status".
 */
function batalkanTransaksi(orderId) {
  const c = config();
  if (!c.serverKey) throw new Error('MIDTRANS_NOT_CONFIGURED');
  const id = String(orderId || '').trim();
  if (!id) throw new Error('MIDTRANS_ORDER_ID_REQUIRED');
  const url = new URL(apiBaseUrl() + '/v2/' + encodeURIComponent(id) + '/cancel');
  return new Promise((resolve, reject) => {
    const auth = Buffer.from(c.serverKey + ':').toString('base64');
    const req = https.request({
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + auth,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Content-Length': 0
      },
      timeout: 30000
    }, (res) => {
      let teks = '';
      res.setEncoding('utf8');
      res.on('data', (d) => { teks += d; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(teks); } catch (_) { json = null; }
        // Midtrans kadang membalas HTTP 200 tetapi ISI body-nya status_code 404/412
        // (diuji 2026-11-06: pembatalan nomor yang tidak ada → HTTP 200 "Transaction doesn't
        // exist"). Jadi yang menentukan sukses adalah status_code di body, bukan hanya HTTP.
        const kodeIsi = json && json.status_code != null ? String(json.status_code) : '';
        const suksesIsi = kodeIsi === '200' || kodeIsi === '201';
        if (res.statusCode >= 200 && res.statusCode < 300 && json && (suksesIsi || !kodeIsi)) return resolve(json);
        const err = new Error('MIDTRANS_CANCEL_FAILED: HTTP ' + res.statusCode
          + (kodeIsi ? ' status_code=' + kodeIsi : '')
          + (json && json.status_message ? ' ' + json.status_message : ''));
        err.statusCode = Number(kodeIsi) || res.statusCode;
        reject(err);
      });
    });
    req.on('timeout', () => { req.destroy(new Error('MIDTRANS_TIMEOUT')); });
    req.on('error', (e) => reject(e));
    req.end();
  });
}

/*
 * DAFTAR METODE PEMBAYARAN YANG DITAWARKAN KE SEKOLAH — satu sumber.
 *
 * Permintaan pemilik 2026-09-22: "gua mau kan pilih metode pembayaran agar user pilih yang
 * mereka mau" — jadi SEKOLAH yang memilih di halaman kita, bukan disuguhi dua metode
 * sekaligus lalu memilih lagi di jendela Midtrans.
 *
 * `enabled` adalah nilai yang dikirim sebagai enabled_payments ke Midtrans. Menurut
 * dokumentasi resmi: bila hanya SATU nilai dikirim, Snap tidak menampilkan daftar metode
 * lagi dan langsung masuk ke alur metode itu.
 *
 * ⚠️ Nilai `enabled` di bawah diambil dari contoh resmi Midtrans
 *    (bank_transfer = permata_va, bca_va, bni_va, bri_va, echannel · plus other_va & qris).
 *    Semuanya DIUJI lebih dulu ke Midtrans sandbox sebelum dipakai (lihat
 *    tmp/uji-metode-sandbox.js) — kalau ada yang ditolak, angkanya diperbaiki di sini.
 *
 * Urutan sengaja: QRIS lebih dulu karena biayanya paling ringan untuk kas sekolah
 * (0,7% ≈ Rp1.049 dibanding VA Rp4.000 tetap pada tagihan Rp166.389), lalu GoPay (2%).
 *
 * ⚠️ **DAFTAR INI HARUS SAMA DENGAN METODE YANG AKTIF DI DASBOR MIDTRANS.**
 * Kondisi dasbor produksi 2026-11-06: BSI, SeaBank, CIMB Niaga, BNI, BRI, GoPay,
 * Bank Mandiri, PermataBank aktif; QRIS Dinamis GoPay masih "sedang diproses".
 * **BCA tidak ada di daftar itu**, jadi `bca_va` tetap dibuang (kalau ditawarkan,
 * Snap MENOLAK transaksinya karena `enabled_payments` tidak aktif di akun).
 *
 * Sejak 2026-11-06 CIMB Niaga, BSI, dan SeaBank TIDAK lagi ditumpuk di `other_va`:
 * Midtrans memberi nilai Snap tersendiri untuk masing-masing (`cimb_va`, `bsi_va`,
 * `seabank_va` — lihat docs.midtrans.com/reference/{cimb,bsi,seabank}-virtual-account),
 * sehingga sekolah bisa memilih banknya langsung di halaman kita, satu tombol per bank.
 */
const METODE_BAYAR = [
  /* `other_qris` — BUKAN `qris`. Di Snap, `qris` bukan nilai yang dikenal: transaksi
   * tetap dibuat, tetapi daftar metodenya kosong dan halaman pembayaran berkata
   * "Metode pembayaran tidak tersedia" (bug 2026-12-02). Di Core API `qris` memang
   * nama payment_type; di Snap namanya `other_qris`. */
  { kode: 'qris', label: 'QRIS', grup: 'QRIS', enabled: ['other_qris'], merek: 'QRIS', warna: '#e8443a',
    catatan: 'Pindai QR dari aplikasi bank atau e-wallet apa pun.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul kode QR.',
      'Pindai kode QR itu dari aplikasi bank atau e-wallet mana pun yang mendukung QRIS.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'gopay', label: 'GoPay', grup: 'E-Wallet', enabled: ['gopay'], merek: 'GoPay', warna: '#00aed6',
    catatan: 'Dibayar dari aplikasi GoPay atau Gojek dengan memindai kode QR.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>kode QR GoPay</b>.',
      'Buka aplikasi <b>GoPay/Gojek</b> lalu pindai kode QR itu, atau ikuti tombol yang muncul di layar.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'bni_va', label: 'BNI — Virtual Account', grup: 'Virtual Account', enabled: ['bni_va'], merek: 'BNI', warna: '#f05a22',
    catatan: 'Dapat nomor VA, dibayar lewat m-Banking atau ATM BNI.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account BNI</b>.',
      'Bayar lewat m-Banking BNI, ATM BNI, atau teller — <b>jumlahnya harus tepat</b> sampai rupiah terakhir.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'bri_va', label: 'BRI — Virtual Account', grup: 'Virtual Account', enabled: ['bri_va'], merek: 'BRI', warna: '#00529c',
    catatan: 'Dapat nomor VA, dibayar lewat m-Banking atau ATM BRI.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account BRI</b>.',
      'Bayar lewat m-Banking BRI, ATM BRI, atau teller — <b>jumlahnya harus tepat</b> sampai rupiah terakhir.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'permata_va', label: 'Permata — Virtual Account', grup: 'Virtual Account', enabled: ['permata_va'], merek: 'Permata', warna: '#00a19a',
    catatan: 'Dapat nomor VA, dibayar lewat m-Banking atau ATM Permata.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account Permata</b>.',
      'Bayar lewat m-Banking Permata, ATM Permata, atau teller — <b>jumlahnya harus tepat</b> sampai rupiah terakhir.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'echannel', label: 'Mandiri — Bill Payment', grup: 'Virtual Account', enabled: ['echannel'], merek: 'Mandiri', warna: '#f9a51a',
    catatan: 'Dapat kode bayar Mandiri (Internet Banking, SMS Banking, ATM).',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>kode bayar Mandiri</b>.',
      'Bayar lewat Internet Banking, Mobile Banking, atau ATM Mandiri — <b>jumlahnya harus tepat</b>.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  // Sejak 2026-11-06 ketiga bank ini punya kanal Snap sendiri — tidak lagi lewat other_va.
  { kode: 'cimb_va', label: 'CIMB Niaga — Virtual Account', grup: 'Virtual Account', enabled: ['cimb_va'], merek: 'CIMB', warna: '#e11b22',
    catatan: 'Dapat nomor VA CIMB Niaga, bisa dibayar dari bank mana pun.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account CIMB Niaga</b>.',
      'Bayar lewat m-Banking atau ATM CIMB Niaga, atau dari bank lain — <b>jumlahnya harus tepat</b> sampai rupiah terakhir.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'bsi_va', label: 'BSI — Virtual Account', grup: 'Virtual Account', enabled: ['bsi_va'], merek: 'BSI', warna: '#00a39d',
    catatan: 'Dapat nomor VA BSI, dibayar lewat aplikasi BYOND by BSI.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account BSI</b>.',
      'Bayar lewat aplikasi <b>BYOND by BSI</b> — <b>jumlahnya harus tepat</b> sampai rupiah terakhir.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] },
  { kode: 'seabank_va', label: 'SeaBank — Virtual Account', grup: 'Virtual Account', enabled: ['seabank_va'], merek: 'SeaBank', warna: '#f5821f',
    catatan: 'Dapat nomor VA SeaBank, dibayar lewat aplikasi SeaBank atau bank lain.',
    langkah: [
      'Setelah menekan <b>Bayar sekarang</b>, akan muncul <b>nomor Virtual Account SeaBank</b>.',
      'Bayar lewat aplikasi SeaBank, ATM, atau m-Banking bank lain yang mendukung VA — <b>jumlahnya harus tepat</b>.',
      'Pembayaran diverifikasi otomatis dan paket langsung aktif — tidak perlu kirim bukti.'
    ] }
];

/*
 * METODE YANG DIMATIKAN — dikendalikan env `MIDTRANS_METODE_NONAKTIF` (dipisah koma).
 *
 * Dipakai saat pindah ke PRODUKSI: metode yang belum disetujui Midtrans tidak boleh
 * ditawarkan, sebab `enabled_payments` yang tidak aktif akan DITOLAK Snap (transaksi
 * gagal sebelum sekolah sempat memilih). Contoh nyata: QRIS masih "sedang diproses"
 * di dasbor produksi (2026-11-03) → set `MIDTRANS_METODE_NONAKTIF=qris`.
 *
 * Metode yang dimatikan tetap ada di METODE_BAYAR supaya bisa dinyalakan kembali cukup
 * dengan mengubah env — tanpa ubah kode dan tanpa rilis baru.
 */
function daftarNonaktif() {
  return String(process.env.MIDTRANS_METODE_NONAKTIF || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
}

function metodeTersedia(m) {
  return daftarNonaktif().indexOf(String(m.kode).toLowerCase()) === -1;
}

function daftarMetode() {
  return METODE_BAYAR.filter(metodeTersedia).map(m => ({ kode: m.kode, label: m.label, grup: m.grup, catatan: m.catatan, langkah: m.langkah, merek: m.merek, warna: m.warna }));
}

function metodeDikenal(kode) {
  return METODE_BAYAR.some(m => m.kode === String(kode || '').trim() && metodeTersedia(m));
}

/** enabled_payments untuk satu pilihan metode. Tidak dikenal/dimatikan → null (pemanggil menolak). */
function metodeEnabled(kode) {
  const m = METODE_BAYAR.find(x => x.kode === String(kode || '').trim() && metodeTersedia(x));
  return m ? m.enabled.slice() : null;
}

module.exports = {
  METODE_BAYAR,
  daftarMetode,
  daftarNonaktif,
  metodeDikenal,
  metodeEnabled,
  mode,
  config,
  configured,
  apiBaseUrl,
  ambilStatus,
  batalkanTransaksi,
  snapApiUrl,
  snapJsUrl,
  buatOrderId,
  periksaTandaTangan,
  klasifikasi,
  buatTransaksiSnap
};

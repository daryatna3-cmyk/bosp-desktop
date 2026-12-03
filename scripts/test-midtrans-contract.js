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

uji('daftar metode SAMA PERSIS dengan yang diajukan pemilik ke Midtrans (2026-09-22)', () => {
  // Dasbor produksi 2026-11-06: BSI · SeaBank · CIMB Niaga · BNI · BRI · GoPay · Bank Mandiri ·
  // Permata aktif; QRIS masih diproses. **BCA tidak diajukan.** Kalau kita menawarkan metode
  // yang tidak aktif di akun, Snap MENOLAK transaksinya — jadi daftar ini dikunci di uji kontrak.
  // CIMB/BSI/SeaBank kini punya kanal Snap sendiri (cimb_va, bsi_va, seabank_va), bukan other_va.
  const seharusnya = ['qris', 'gopay', 'bni_va', 'bri_va', 'permata_va', 'echannel', 'cimb_va', 'bsi_va', 'seabank_va'];
  const d = midtrans.daftarMetode();
  assert.deepEqual(d.map(m => m.kode), seharusnya, 'daftar metode berbeda dari yang diajukan');
  assert.equal(d[0].kode, 'qris', 'QRIS harus paling awal (biaya paling ringan)');
  assert.equal(midtrans.metodeDikenal('bca_va'), false, 'BCA tidak diajukan — tidak boleh ditawarkan');
  assert.equal(midtrans.metodeDikenal('gopay'), true, 'GoPay diajukan — harus ada');
  for (const m of d) { assert.ok(m.kode && m.label, 'metode tanpa kode/label'); }
});

uji('hanya metode terdaftar yang dianggap dikenal', () => {
  assert.equal(midtrans.metodeDikenal('qris'), true);
  assert.equal(midtrans.metodeDikenal('gopay'), true);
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

console.log('KONTRAK METODE BAYAR (pilihan sekolah di halaman paket)');

uji('tiap metode membawa langkah cara pembayaran (minimal 3, tidak kosong)', () => {
  for (const m of midtrans.METODE_BAYAR) {
    assert.ok(Array.isArray(m.langkah) && m.langkah.length >= 3, m.kode + ': langkah kurang dari 3');
    m.langkah.forEach((l, i) => {
      assert.equal(typeof l, 'string', m.kode + ' langkah ' + (i + 1) + ' bukan teks');
      assert.ok(l.trim().length > 15, m.kode + ' langkah ' + (i + 1) + ' terlalu pendek');
    });
  }
});

uji('tiap metode mengirim TEPAT SATU nilai enabled_payments', () => {
  // Inilah kunci supaya Snap TIDAK menampilkan daftar metode lagi: satu nilai = langsung
  // masuk ke alur metode itu (dokumentasi resmi Midtrans).
  for (const m of midtrans.METODE_BAYAR) {
    assert.equal(m.enabled.length, 1, m.kode + ': mengirim ' + m.enabled.length + ' nilai');
    assert.ok(String(m.enabled[0]).trim().length > 0, m.kode + ': enabled kosong');
  }
});

uji('daftarMetode() membawa label, catatan, dan langkah (halaman tidak menyalin apa pun)', () => {
  const d = midtrans.daftarMetode();
  assert.equal(d.length, midtrans.METODE_BAYAR.length);
  d.forEach(m => {
    assert.ok(m.label && m.label.length > 2, m.kode + ': label kosong');
    assert.ok(m.catatan && m.catatan.length > 10, m.kode + ': catatan kosong');
    assert.ok(Array.isArray(m.langkah) && m.langkah.length >= 3, m.kode + ': langkah tidak ikut terkirim');
  });
});

uji('kode metode unik, dan satu metode tidak memakai enabled milik metode lain', () => {
  const kode = midtrans.METODE_BAYAR.map(m => m.kode);
  assert.equal(new Set(kode).size, kode.length, 'ada kode metode kembar');
  const en = midtrans.METODE_BAYAR.map(m => m.enabled.join(','));
  assert.equal(new Set(en).size, en.length, 'ada enabled_payments kembar');
});

uji('metode tak dikenal → null (pemanggil menolak, bukan diam-diam memakai metode lain)', () => {
  assert.equal(midtrans.metodeEnabled('tidak_ada'), null);
  assert.equal(midtrans.metodeEnabled(''), null);
  assert.equal(midtrans.metodeEnabled(null), null);
  /* 2026-12-02: nama SNAP untuk QRIS adalah `other_qris`, BUKAN `qris`. `qris` adalah nama
   * payment_type di Core API; Snap menolak nama itu dan menampilkan "Metode pembayaran tidak
   * tersedia". Kode publik yang dilihat sekolah tetap `qris` (kolom kode di METODE_BAYAR);
   * yang berubah hanya nilai yang dikirim ke Snap. */
  assert.deepEqual(midtrans.metodeEnabled('qris'), ['other_qris']);
});

uji('daftarMetode() TIDAK membocorkan enabled_payments ke peramban', () => {
  const teks = JSON.stringify(midtrans.daftarMetode());
  assert.ok(teks.indexOf('enabled') < 0, 'enabled ikut terkirim ke peramban');
});

/*
 * KONTRAK PENYELARASAN STATUS (ditambahkan 2026-09-22 setelah uji sandbox pemilik).
 *
 * Uji sandbox pemilik menemukan hal yang TIDAK boleh terulang: pembayaran sudah berhasil,
 * tetapi paket tidak pernah aktif karena notifikasi webhook tidak sampai — dan sekolah
 * masih bisa membayar lagi. Pemeriksaan di bawah ini mengunci perbaikan itu supaya tidak
 * bisa hilang lagi tanpa ada yang sadar.
 */
console.log('KONTRAK PENYELARASAN STATUS (notifikasi yang hilang)');

const fs = require('fs');
const path = require('path');
const bacaSumber = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
const SUMBER_SERVER = bacaSumber('server.js');
const SUMBER_APP = bacaSumber('public/app.js');

uji('ambilStatus() tersedia dan alamat API inti terpisah dari alamat Snap', () => {
  assert.equal(typeof midtrans.ambilStatus, 'function');
  delete process.env.MIDTRANS_MODE;
  assert.equal(midtrans.apiBaseUrl(), 'https://api.sandbox.midtrans.com');
  assert.notEqual(midtrans.apiBaseUrl(), midtrans.snapApiUrl(), 'API inti tidak boleh sama dengan Snap');
  process.env.MIDTRANS_MODE = 'production';
  assert.equal(midtrans.apiBaseUrl(), 'https://api.midtrans.com');
  assert.equal(midtrans.snapApiUrl(), 'https://app.midtrans.com/snap/v1/transactions');
  delete process.env.MIDTRANS_MODE;
});

uji('kunci server TIDAK pernah dibocorkan ke pemanggil status', () => {
  process.env.MIDTRANS_SERVER_KEY = 'SB-Mid-server-RAHASIA';
  try { midtrans.ambilStatus(''); } catch (e) { assert.ok(!/RAHASIA/.test(e.message), 'kunci bocor di pesan galat'); }
  const c = midtrans.config();
  assert.equal(c.serverKey, 'SB-Mid-server-RAHASIA');
  assert.equal(JSON.stringify(midtrans.daftarMetode()).indexOf('RAHASIA') < 0, true);
  delete process.env.MIDTRANS_SERVER_KEY;
});

uji('rute /api/pro/sinkron ada, khusus sekolah, dan memakai jalur aktivasi yang sama', () => {
  const i = SUMBER_SERVER.indexOf("app.post('/api/pro/sinkron'");
  assert.ok(i > 0, 'rute sinkron tidak ada');
  /* Jendela diperlebar 2026-12-02: rute ini kini punya DUA cabang — tanpa kunci Midtrans
   * (menyelaraskan lewat Edge Function pro-pesanan) dan dengan kunci (ambilStatus langsung).
   * Cabang pertama membuat pemeriksaan status jatuh di luar 4000 karakter. */
  const blok = SUMBER_SERVER.slice(i, i + 9000);
  assert.ok(blok.indexOf("requireRole('USER', 'SEKOLAH')") > 0, 'rute sinkron tidak dibatasi role sekolah');
  assert.ok(blok.indexOf('midtrans.ambilStatus(') > 0, 'rute sinkron tidak menanyakan status ke Midtrans');
  assert.ok(blok.indexOf('proOrders.aktifkanPro(') > 0, 'rute sinkron tidak memakai activate_pro (jalur kedua!)');
  assert.ok(blok.indexOf('pro_until_after') > 0, 'penjaga pengulangan aktivasi hilang');
  assert.ok(blok.indexOf("code: 'PRO_AMOUNT_MISMATCH'") > 0, 'penjaga jumlah pembayaran hilang');
});

uji('aktivasi HANYA lewat proOrders.aktifkanPro (tidak ada jalur kedua)', () => {
  const jumlah = (SUMBER_SERVER.match(/aktifkanPro\(/g) || []).length;
  assert.equal(jumlah, 2, 'aktifkanPro dipakai ' + jumlah + ' kali — harus tepat 2 (webhook + sinkron)');
  assert.ok(!/pro_until\s*:\s*['"]/.test(SUMBER_SERVER), 'ada penulisan pro_until langsung di server (jalur kedua)');
});

uji('/api/pro/info mengirim pesanan terakhir supaya halaman bisa berkata jujur', () => {
  const i = SUMBER_SERVER.indexOf("app.get('/api/pro/info'");
  /* 3050 = panjang rute sampai rute berikutnya; 2600 tidak lagi mencapainya sejak komentar
   * penjelas di rute ini bertambah panjang. */
  const blok = SUMBER_SERVER.slice(i, i + 3050);
  assert.ok(blok.indexOf('daftarPesananSekolah(') > 0, 'pesanan terakhir tidak dibaca');
  assert.ok(/\n\s+terakhir\b/.test(blok), 'pesanan terakhir tidak ikut dikirim ke peramban');
});

uji('halaman MENYATAKAN akun sudah PRO dan tidak menawarkan bayar lagi', () => {
  assert.ok(SUMBER_APP.indexOf('<b>sudah PRO</b>') > 0, 'tidak ada pernyataan "sudah PRO"');
  assert.ok(SUMBER_APP.indexOf('tidak perlu membayar lagi') > 0, 'tidak ada penegasan tidak perlu bayar lagi');
  assert.ok(SUMBER_APP.indexOf('Pembayaran berhasil.') > 0, 'tidak ada pernyataan pembayaran berhasil');
  assert.ok(SUMBER_APP.indexOf('Perpanjang 12 bulan') > 0, 'saat sudah PRO tidak ada tombol perpanjang');
  assert.ok(SUMBER_APP.indexOf("'Bayar sekarang'") > 0, 'tombol bayar untuk akun FREE hilang');
});

uji('pembayaran menunggu menahan pesanan baru, tetapi bisa DIBATALKAN untuk ganti metode', () => {
  assert.ok(SUMBER_APP.indexOf('Batalkan pesanan &amp; pilih metode lain') > 0, 'tombol batal untuk ganti metode hilang');
  assert.ok(SUMBER_APP.indexOf("id=\"pro-batal-tombol\"") > 0, 'tombol batal tidak punya id yang dipasangi pengendali');
  assert.ok(SUMBER_APP.indexOf("fetch('/api/pro/batal'") > 0, 'halaman tidak memanggil rute pembatalan');
  assert.ok(SUMBER_APP.indexOf("setAttribute('disabled'") < 0, 'penonaktifan lewat JS berbeda dari jalur biasa');
  const i = SUMBER_APP.indexOf('const menunggu =');
  assert.ok(SUMBER_APP.slice(i, i + 400).indexOf('umurJam < 24') > 0, 'batas kedaluwarsa pesanan menunggu hilang');
});

uji('rute /api/pro/batal: khusus sekolah, hanya PENDING, cek lunas dulu, tanpa jalur aktivasi kedua', () => {
  const i = SUMBER_SERVER.indexOf("app.post('/api/pro/batal'");
  assert.ok(i > 0, 'rute pembatalan tidak ada');
  const blok = SUMBER_SERVER.slice(i, i + 5200);
  assert.ok(blok.indexOf("requireRole('USER', 'SEKOLAH')") > 0, 'rute batal tidak dibatasi role sekolah');
  assert.ok(blok.indexOf('midtrans.ambilStatus(') > 0, 'rute batal tidak menanyakan status ke Midtrans lebih dulu');
  assert.ok(blok.indexOf('midtrans.batalkanTransaksi(') > 0, 'rute batal tidak memanggil cancel Midtrans');
  assert.ok(blok.indexOf("code: 'PRO_SUDAH_DIBAYAR'") > 0, 'penjaga "sudah dibayar" hilang');
  assert.ok(blok.indexOf("code: 'PRO_ORDER_SUDAH_AKTIF'") > 0, 'penjaga "sudah pernah diaktifkan" hilang');
  assert.ok(blok.indexOf('pro_until_after') > 0, 'penjaga pengulangan aktivasi hilang');
  assert.ok(blok.indexOf('proOrders.aktifkanPro(') < 0, 'rute batal mengaktifkan sendiri (jalur aktivasi kedua!)');
  assert.ok(blok.indexOf("status: 'FAILED'") > 0, 'pesanan tidak ditandai batal');
  assert.ok(blok.indexOf('catatAudit(') > 0, 'pembatalan tidak dicatat di audit');
});

uji('batalkanTransaksi() memakai /cancel dan TIDAK menelan penolakan Midtrans', () => {
  assert.equal(typeof midtrans.batalkanTransaksi, 'function', 'batalkanTransaksi tidak diekspor');
  const sumber = bacaSumber('lib/midtrans.js');
  const i = sumber.indexOf('function batalkanTransaksi(');
  assert.ok(i > 0, 'fungsi batalkanTransaksi tidak ada');
  const blok = sumber.slice(i, i + 2200);
  assert.ok(blok.indexOf("'/cancel'") > 0, 'alamat /cancel tidak dipakai');
  assert.ok(blok.indexOf("method: 'POST'") > 0, 'pembatalan bukan POST');
  assert.ok(blok.indexOf('err.statusCode') > 0, 'status HTTP penolakan tidak diteruskan ke pemanggil');
  assert.ok(blok.indexOf('MIDTRANS_NOT_CONFIGURED') > 0, 'tanpa kunci server tidak ditolak');
  // Midtrans membalas HTTP 200 dengan body status_code 404/412 — sudah dibuktikan 2026-11-06.
  assert.ok(blok.indexOf('status_code') > 0, 'status_code di body tidak diperiksa (penolakan bisa lolos sebagai sukses)');
});

uji('status PRO ditulis terbuka di menu akun: "Paket Pro Aktif" + masa aktif', () => {
  assert.ok(SUMBER_APP.indexOf("id = 'bosp-pro-badge-css'") > 0, 'gaya menu akun tidak disuntik');
  assert.ok(SUMBER_APP.indexOf("getElementById('account-upgrade')") > 0, 'status tidak menempel di menu akun');
  assert.ok(SUMBER_APP.indexOf('>Paket Pro Aktif<') > 0, 'label menu akun tidak menjadi "Paket Pro Aktif"');
  assert.ok(SUMBER_APP.indexOf('>Aktif sampai ') > 0, 'masa aktif tidak ditulis di menu akun');
  assert.ok(SUMBER_APP.indexOf('pro-menu-masa') > 0, 'baris masa aktif tidak punya kelas gaya');
});

uji('status PRO dipasang di blok PEMUATAN HALAMAN, bukan di handler login', () => {
  // Bug 2026-09-22: panggilan ini tertempel di handler login. POST /api/auth/login hanya
  // mengembalikan { authenticated, user } TANPA `pro`, sehingga tulisannya jadi
  // "Upgrade to Pro" (dan lencana hilang) — lalu saat halaman dimuat ulang tidak ada yang
  // memasangnya lagi dan tulisan kembali ke bawaan index.html.
  const sebutan = (SUMBER_APP.match(/proTerapkanMenuAkun\(data\.pro\)/g) || []).length;
  assert.equal(sebutan, 1, 'panggilan proTerapkanMenuAkun(data.pro) = ' + sebutan + ' (harus 1)');
  const iBoot = SUMBER_APP.indexOf('await bootApplication(true, isAdminUser(data.user));');
  const iPanggil = SUMBER_APP.indexOf('proTerapkanMenuAkun(data.pro)');
  assert.ok(iBoot > 0, 'blok pemuatan halaman (bootApplication true) tidak ketemu');
  assert.ok(iPanggil > iBoot, 'panggilan TIDAK di blok pemuatan halaman — inilah bug 2026-09-22');
  const iLogin = SUMBER_APP.indexOf("if (!res.ok) throw new Error(data.error || 'Login gagal');");
  assert.ok(iLogin > 0, 'handler form login tidak ketemu');
  /* 1400 = panjang handler login sekarang (pemanggilan segar jatuh di +1127 karena penyimpanan
   * akun terakhir dan pemulihan sesi ikut di dalam handler). 400 tidak mencapainya lagi. */
  const blokLogin = SUMBER_APP.slice(iLogin, iLogin + 1400);
  assert.ok(blokLogin.indexOf('proSegarkanLencana()') > 0, 'handler login tidak membaca status segar');
  assert.ok(blokLogin.indexOf('data.pro') < 0, 'handler login masih memakai data.pro yang kosong');
});

uji('tulisan status disegarkan saat panel paket PRO dibuka', () => {
  /* Pemeriksaan ini dulu mencari pendengar `#account-menu-toggle`. Penanda itu milik
   * versi WEB: `git grep account-menu-toggle` hanya menemukan dokumen rencana dan
   * berkas tes, tidak ada di `public/index.html` maupun `public/app.js`. Menu akun +
   * avatar di topbar cabang desktop sudah dihapus, jadi pemeriksaannya selalu gagal
   * (gagal palsu). Padanan yang benar di sini: status PRO dibaca ulang setiap kali
   * panel paket PRO dibuka — dari sidebar (nama === 'pro') dan dari tab di dalam
   * panel (dataset.stab === 'pro'). Keduanya wajib tetap ada supaya tulisan tidak
   * pernah basi, dan keduanya hanya untuk akun sekolah. */
  assert.ok(/if \(nama === 'pro' && isSchoolRole\(state\.currentUser\)\) proSegarkanLencana\(\);/.test(SUMBER_APP),
    'membuka panel PRO dari sidebar tidak menyegarkan status');
  assert.ok(/if \(btn\.dataset\.stab === 'pro' && isSchoolRole\(state\.currentUser\)\) proSegarkanLencana\(\);/.test(SUMBER_APP),
    'membuka tab PRO di dalam panel tidak menyegarkan status');
  assert.ok(SUMBER_APP.indexOf('account-menu-toggle') < 0,
    'penanda menu akun versi web muncul lagi di app.js desktop');
});

uji('status belum diketahui TIDAK menurunkan tulisan (bug "balik ke Upgrade to Pro")', () => {
  const i = SUMBER_APP.indexOf('function proTerapkanMenuAkun(pro) {');
  assert.ok(i > 0, 'proTerapkanMenuAkun tidak ada');
  /* Jendela disesuaikan 2026-12-02: komentar penjelas di dalam fungsi ini bertambah panjang,
   * sehingga penjaga `if (!pro) return;` jatuh di luar 700 karakter. Yang diperiksa tetap
   * isi fungsi itu sendiri. */
  const blok = SUMBER_APP.slice(i, i + 2600);
  assert.ok(blok.indexOf('if (!pro) return;') > 0, 'tidak ada penjaga "status belum diketahui"');
  assert.ok(blok.indexOf('const aktif = Boolean(pro.aktif)') > 0, 'pembacaan status aktif tidak sederhana');
});

uji('kotak "PRO" dibuang dan TIDAK ada teks yang hanya muncul saat kursor diarahkan', () => {
  assert.ok(SUMBER_APP.indexOf("className = 'pro-chip'") < 0, 'kotak PRO masih dibuat');
  const sebutan = (SUMBER_APP.match(/pro-chip/g) || []).length;
  assert.equal(sebutan, 1, 'penyebutan pro-chip = ' + sebutan + ' (harus 1: hanya pembersih sisa HTML lama)');
  const i = SUMBER_APP.indexOf('function proTerapkanMenuAkun');
  assert.ok(i > 0, 'proTerapkanMenuAkun tidak ada');
  const blok = SUMBER_APP.slice(i, i + 3000);
  assert.ok(blok.indexOf("removeAttribute('title')") > 0, 'atribut title (tooltip) tidak dibuang');
  assert.ok(blok.indexOf('.title =') < 0, 'masih ada penulisan tooltip di menu akun');
});

uji('halaman memakai PENYELARASAN, bukan sekadar menunggu pengabaran webhook', () => {
  assert.ok(SUMBER_APP.indexOf("fetch('/api/pro/sinkron'") > 0, 'halaman tidak memanggil rute penyelarasan');
  const i = SUMBER_APP.indexOf('async function proTungguAktivasi');
  const blok = SUMBER_APP.slice(i, i + 900);
  assert.ok(blok.indexOf('proSinkron(') > 0, 'menunggu aktivasi tidak menyelaraskan ke Midtrans');
});

delete process.env.MIDTRANS_SERVER_KEY;
delete process.env.MIDTRANS_CLIENT_KEY;
delete process.env.MIDTRANS_MODE;

if (process.exitCode) {
  console.error('\nKONTRAK MIDTRANS: GAGAL');
} else {
  console.log('\nKONTRAK MIDTRANS: LULUS (' + lulus + ' pemeriksaan)');
}

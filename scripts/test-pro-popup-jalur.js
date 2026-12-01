'use strict';

/*
 * test-pro-popup-jalur.js — kontrak popup Paket PRO di desktop.
 *
 * Kenapa ada: tombol "Cek status pembayaran" sempat dipasang di blok yang salah. Di desktop
 * kunci Midtrans tidak ada, jadi kolom kanan popup memakai proIsiAktivasi() — bukan blok
 * metode pembayaran. Tombol yang dipasang di blok metode pembayaran tidak pernah terlihat.
 * Uji ini menjaga dua jalur aktivasi tetap ada di tempat yang benar-benar digambar.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(akar, 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');

const awal = app.indexOf('function proIsiAktivasi(');
assert.ok(awal > 0, 'proIsiAktivasi harus ada');
const blok = app.slice(awal, app.indexOf('async function proAktivasi('));

assert.ok(blok.includes('id="pro-kode"'), 'kotak kode aktivasi luring tetap ada');
assert.ok(blok.includes('id="pro-aktivasi-tombol"'), 'tombol Aktifkan PRO tetap ada');
assert.ok(blok.includes('id="pro-cek-tombol"'), 'tombol Cek status pembayaran ada di kolom yang benar-benar digambar');
assert.ok(blok.includes('id="pro-bayar-status"'), 'tempat pesan status untuk tombol cek tersedia');
assert.ok(blok.includes('info && info.statusUrl'), 'tombol cek hanya digambar kalau URL status diatur');

assert.ok(app.includes('proIsiAktivasi(status, t)'), 'proIsiAktivasi menerima info paket');
assert.ok(app.includes("document.getElementById('pro-cek-tombol')"), 'tombol cek dipasangi penangan klik di proPasang');
assert.ok(server.includes('statusUrl: proStatusSync.aktif()'), '/api/pro/info mengirim penanda statusUrl');

/* Klaim lama yang sudah tidak benar tidak boleh kembali. */
assert.ok(!blok.includes('Tab <b>PERSEDIAAN</b>'), 'popup tidak lagi mengklaim PERSEDIAAN terkunci (sudah dibuka untuk FREE)');
assert.ok(!blok.includes('Tab PERSEDIAAN terkunci'), 'catatan "terkunci" sudah dibuang');

console.log('kontrak popup PRO desktop: LULUS');

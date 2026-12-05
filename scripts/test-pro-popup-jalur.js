'use strict';

/*
 * test-pro-popup-jalur.js — kontrak popup Paket PRO di desktop: SATU kotak, DUA jalan.
 *
 * Keputusan pemilik 2026-12-02: aktivasi versi web (bayar Midtrans) dan versi desktop
 * (kode dari admin) ditampilkan dalam satu popup. Keterangan paket harus sesuai kenyataan,
 * dan pemilih metode pembayaran Midtrans harus benar-benar tersedia di desktop.
 *
 * Uji ini menjaga tiga hal yang mudah rusak tanpa terlihat:
 *   1. Kedua jalan aktivasi digambar bersamaan.
 *   2. Tidak ada dua tombol ber-id sama (yang satu menimpa yang lain).
 *   3. Desktop benar-benar bisa membuat pesanan: rute /api/pro/pesanan-online ada dan
 *      lib/pro-online.js memakai Edge Function, bukan kunci Midtrans.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(akar, 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');
const online = fs.readFileSync(path.join(akar, 'lib', 'pro-online.js'), 'utf8');
const main = fs.readFileSync(path.join(akar, 'main.js'), 'utf8');
const preload = fs.readFileSync(path.join(akar, 'preload.js'), 'utf8');

/* ---------- satu kotak, dua jalan ---------- */
const awalKanan = app.indexOf('function proIsiKanan(');
const blokKanan = app.slice(awalKanan, app.indexOf('function proIsiAktivasi('));
assert.ok(blokKanan.includes('bisaBayar'), 'ada penanda bisa bayar (Midtrans lokal atau lewat function)');
assert.ok(blokKanan.includes('proIsiAktivasi(status, t, !bisaBayar, true)'), 'blok kode aktivasi selalu ikut digambar');
/* Nomor kartu dirapikan 2026-12-05 (permintaan pemilik: "nomornya ganti menjadi 1 dan 2").
 * Setelah kartu no. 1 lama dihapus, penomoran tidak boleh menyisakan lubang: kartu
 * pembayaran = 1 dan kartu aktivasi = 2. */
assert.ok(blokKanan.includes('<span class="nomor">1</span>'), 'kartu no. 1 (pembayaran) digambar');
assert.ok(blokKanan.includes('<span class="nomor">2</span>'), 'kartu no. 2 (aktivasi kode) digambar');
assert.ok(!blokKanan.includes('<span class="nomor">3</span>'), 'tidak boleh ada nomor kartu 3 lagi di popup');
assert.ok(blokKanan.includes('const bisaBayar = Boolean(t.configured || t.online)'), 'bisa bayar = kunci lokal ATAU function');

const awalAktivasi = app.indexOf('function proIsiAktivasi(');
const blokAktivasi = app.slice(awalAktivasi, app.indexOf('async function proAktivasi('));
assert.ok(blokAktivasi.includes('id="pro-kode"'), 'kotak kode aktivasi luring tetap ada');
assert.ok(blokAktivasi.includes('id="pro-aktivasi-tombol"'), 'tombol Aktifkan PRO tetap ada');
assert.ok(blokAktivasi.includes('tampilkanCek && info && info.statusUrl'), 'tombol cek di blok aktivasi tidak dobel dengan kolom pembayaran');

/* ---------- kartu no. 1 "Keterangan paket" DIHAPUS (arahan pemilik 2026-12-04) ----------
 * "hapus kartu no 1 keterangan paket pro. biarkan kedua kartu no 2 dan 3". Yang diuji:
 * kartunya benar-benar hilang, sementara rincian harganya tetap terbawa ke kartu no. 2 —
 * tanpa itu popup meminta uang tanpa menyebut jumlahnya. */
assert.ok(!blokKanan.includes('Keterangan paket'), 'kartu no. 1 keterangan paket sudah dihapus');
assert.ok(!blokKanan.includes('pro-kolom-keterangan'), 'kolom keterangan tidak digambar lagi');
assert.ok(!blokKanan.includes('pro-punya'), 'daftar isi paket ikut terhapus bersama kartu no. 1');
assert.ok(blokKanan.includes('rinci + kotakPilih'), 'rincian harga menempel di kartu pembayaran');

/* ---------- jalur pembayaran dari desktop ---------- */
assert.ok(server.includes("app.post('/api/pro/pesanan-online'"), 'rute pembayaran daring ada');
assert.ok(server.includes('online: proOnline.aktif()'), '/api/pro/info mengirim penanda online');
/* Kunci boleh DISEBUT di komentar (menjelaskan kenapa tidak dipakai), tetapi tidak boleh
 * DIBACA. Yang diuji: tidak ada pembacaan kunci di jalur pembayaran desktop. */
assert.ok(!online.includes('process.env.MIDTRANS_SERVER_KEY') && !online.includes('clientKey'), 'desktop tidak membaca kunci Midtrans');
assert.ok(online.includes('BOSP_PRO_PESANAN_URL'), 'URL function diatur lewat lingkungan');
assert.ok(online.includes("replace(/pro-status\\/?$/, 'pro-buat-pesanan')"), 'URL diturunkan dari URL status kalau tidak diisi');
assert.ok(app.includes('async function proBayarOnline()'), 'halaman punya jalur bayar daring');
assert.ok(app.includes("window.bospDesktop.bukaTautan"), 'halaman pembayaran dibuka di peramban');
assert.ok(preload.includes("ipcRenderer.invoke('app:buka-tautan'"), 'jembatan buka tautan tersedia');
assert.ok(main.includes("'app.buka-tautan'") || main.includes("'app:buka-tautan'"), 'main menangani buka tautan');
assert.ok(main.includes("'app.sandbox.midtrans.com'"), 'hanya domain Midtrans yang diizinkan');

console.log('kontrak popup PRO desktop (satu kotak, dua jalan): LULUS');

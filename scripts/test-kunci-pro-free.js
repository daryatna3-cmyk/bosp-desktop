'use strict';

/*
 * Kontrak KUNCI FITUR FREE (keputusan pemilik 2026-12-02):
 *   1. Kwitansi — tombol Kartu 1, Kartu 2, dan empat tombol 3D/ringan setelah
 *      "Cetak F4" terkunci; pintasan Ctrl+P dimatikan selama tab KWITANSI aktif.
 *   2. SPPD — hanya tombol "+ Tambah baris" di Daftar Pegawai yang terkunci;
 *      tombol "Simpan daftar pegawai" dan "Tutup" harus hidup.
 *   3. Unduh — dua kartu berlabel PRO (diuji terpisah di test-label-pro-unduh.js).
 * Semua terbuka lagi begitu akun jadi PRO.
 *
 * Hanya membaca berkas. Tidak menjalankan aplikasi.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
/* Akhiran baris disamakan ke LF sebelum dibandingkan: berkas di repo ini campuran
 * (sebagian CRLF karena Windows), dan assertion yang menulis '\n' akan gagal
 * semata-mata karena itu — bukan karena kodenya salah. */
const baca = (p) => fs.readFileSync(path.join(akar, p), 'utf8').replace(/\r\n/g, '\n');
const app = baca('public/app.js');
const kwitansi = baca('public/kwitansi-ui.js');
const sppd = baca('public/sppd-ui.js');

/* ── 0. Satu sumber status PRO ─────────────────────────────────────────────── */
assert.ok(app.includes('window.bospPro = {'), 'app.js menyediakan satu pintu status PRO');
assert.ok(app.includes('aktif()'), 'window.bospPro punya aktif()');
assert.ok(app.includes("state.proStatus = pro"), 'status PRO disimpan ke state dari /api/auth/me');
assert.ok(app.includes("'bosp:pro-berubah'"), 'perubahan status PRO disiarkan ke bagian lain');
const statusLokal = baca('lib/pro-status-lokal.js');
assert.ok(statusLokal.includes('statusBerlaku'), 'status lokal + server digabung di satu modul');
assert.ok(statusLokal.includes('lokal sebagai dasar'), 'aturan hanya-menaikkan dijelaskan di modul');
const serverJs = baca('server.js');
assert.ok(serverJs.includes('proStatusLokal.statusBerlaku(session.user)'),
  '/api/auth/me memakai status gabungan, bukan hanya Supabase');
assert.ok(serverJs.includes('proStatusLokal.statusBerlaku(req.currentUser)'),
  '/api/pro/info memakai status gabungan');

/* ── 1. Kwitansi ───────────────────────────────────────────────────────────── */
assert.ok(kwitansi.includes('function proAktif()'), 'kwitansi punya pemeriksa status PRO');
assert.ok(kwitansi.includes('function terapkanKunciPro()'), 'kwitansi punya pemasang tanda kunci');
assert.ok(kwitansi.includes('kw-terkunci'), 'gaya tombol terkunci ada');
assert.ok(kwitansi.includes("querySelectorAll('[data-desain]')"), 'dua kartu desain ikut dikunci');
assert.ok(kwitansi.includes("querySelectorAll('[data-semua]')"), 'empat tombol batch ikut dikunci');
assert.ok(kwitansi.includes('terapkanKunciPro();'), 'tanda kunci dipasang saat kartu pilihan dibuka');
assert.ok(/function mulaiCetak\(desain\) \{\s*\/\*/m.test(kwitansi) || kwitansi.includes('if (!proAktif()) { tutupPilihanCetak(); mintaPro(); return; }'),
  'mulaiCetak menolak jalan saat belum PRO');
assert.ok(kwitansi.includes('async function cetakSemua(desain, ringan, tombol) {\n    if (!proAktif())'),
  'cetakSemua menolak jalan saat belum PRO');
assert.ok(kwitansi.includes('document.addEventListener(\'bosp:pro-berubah\''),
  'kunci kwitansi dilepas saat status PRO berubah');

/* Ctrl+P: ditahan di halaman, bukan di main.js — main.js tidak tahu status PRO. */
assert.ok(app.includes('function cetakKwitansiTerkunci()'), 'ada pemeriksa pintasan cetak kwitansi');
assert.ok(app.includes('if (cetakKwitansiTerkunci())'), 'pintasan cetak ditahan saat kwitansi terkunci');
assert.ok(app.includes("aktif.dataset.tab === 'kwitansi'"),
  'hanya tab KWITANSI yang ditahan; cetak SPPD tidak ikut dikunci');

/* ── 2. SPPD ───────────────────────────────────────────────────────────────── */
/* Gerbang PRO selebar panel dibuang: SPPD tetap bisa dibuka akun FREE. */
assert.ok(!sppd.includes('Paket PRO sekolah ini belum aktif, jadi SPPD belum bisa dibuat'),
  'panel SPPD tidak lagi dikunci utuh untuk akun FREE');
assert.ok(sppd.includes('function bolehTambahPegawai()'), 'ada pemeriksa khusus tombol tambah baris');
assert.ok(sppd.includes('function tambahBarisPegawai()'), 'penambah baris dipisah jadi fungsi sendiri');
assert.ok(sppd.includes('sp-lencana-pro'), 'tombol tambah baris memakai lencana PRO saat terkunci');
assert.ok(sppd.includes('aria-disabled="true"'), 'keadaan terkunci dinyatakan ke pembaca layar');
assert.ok(sppd.includes("t.closest('#sp-peg-tambah')"),
  'tombol tambah baris ditangani lewat delegasi, bukan ikatan per render');

/* Tombol modal dipasang lewat SATU pendengar delegasi — inilah perbaikan
 * "Simpan/Tutup tidak aktif" yang berulang setiap kali modal digambar ulang. */
assert.ok(sppd.includes('function pasangKendaliModal()'),
  'ada satu pemasang kendali modal');
assert.ok(/document\.addEventListener\('click', \(ev\) => \{\s*\n\s*const t = ev\.target;/.test(sppd),
  'kendali modal memakai delegasi di document, bukan ikatan per elemen');
assert.ok(sppd.includes("if (S.kendaliModal) return;"),
  'pemasang kendali modal tidak bisa terpasang dua kali (cegah simpan ganda)');
assert.ok(sppd.includes("t.closest('#sp-modal-tutup')"), 'tombol Tutup ditangani delegasi');
assert.ok(sppd.includes("t.closest('#sp-modal-aksi')"), 'tombol Simpan ditangani delegasi');
assert.ok(sppd.includes('aksi.disabled = false'),
  'tombol Simpan tidak mewarisi keadaan mati saat modal dibuka');
assert.ok(!sppd.includes("bind('sp-modal-aksi'"),
  'tombol Simpan tidak diikat di dua tempat (penyimpanan ganda)');
assert.ok(!sppd.includes("bind('sp-modal-tutup'"),
  'tombol Tutup tidak diikat di dua tempat');

/* ── 3. Yang dikunci HANYA di dua tempat itu ───────────────────────────────── */
/* Kwitansi: halaman TIDAK dikunci utuh — pemilik hanya minta tombol cetak F4. */
assert.ok(!kwitansi.includes('tampilkanKunci('),
  'halaman kwitansi tidak lagi dikunci utuh untuk akun FREE');
const kwitansiRute = baca('lib/kwitansi-routes.js');
assert.ok(kwitansiRute.includes('async function requireSekolah('),
  'penjaga rute kwitansi bernama requireSekolah');
assert.ok(!kwitansiRute.includes('PRO_REQUIRED'),
  'rute kwitansi tidak lagi menolak akun FREE');
const sppdRute = baca('lib/sppd-routes.js');
assert.ok(sppdRute.includes('async function requireSekolah('),
  'penjaga rute SPPD bernama requireSekolah');
assert.ok((sppdRute.match(/PRO_REQUIRED/g) || []).length === 1,
  'hanya satu titik PRO_REQUIRED di rute SPPD (simpan daftar pegawai)');
assert.ok(sppdRute.includes('pegawaiStore.barisBaru('),
  'rute SPPD membedakan pegawai baru dari pegawai yang disunting');
assert.ok(sppd.includes('profil: identitasKirim()'),
  'halaman SPPD mengirim profil saat menyimpan pegawai');
/* Tanpa ini, galat penyimpanan tidak terlihat karena tertimbun di bawah modal. */
assert.ok(app.includes('function pastikanToastDiAtasModal()'), 'toast dinaikkan di atas modal');
assert.ok(app.includes('.toast{z-index:12000'), 'z-index toast melebihi modal SPPD (9000)');

console.log('kontrak kunci fitur FREE: LULUS');

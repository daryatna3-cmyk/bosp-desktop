'use strict';

/*
 * Kontrak: SATU kode aktivasi dipakai SEKALI.
 *
 * Keputusan pemilik 2026-12-12: kode 8 karakter yang ditempel di formulir
 * pendaftaran harus sekaligus mengikat perangkat — sinkron aktif + musik Drive
 * siap. Sesudah itu tab “Kirim ke Admin” dan popup musik tidak boleh meminta
 * kode yang sama lagi; dua tempat itu hanya tersisa untuk akun yang sudah ada.
 *
 * Hanya membaca berkas. Tidak memanggil jaringan dan tidak menyentuh basis data.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const baca = (berkas) => fs.readFileSync(path.join(akar, berkas), 'utf8');

const server = baca('server.js');
const app = baca(path.join('public', 'app.js'));
const popup = baca(path.join('public', 'peringatan-hak-cipta.js'));
const persetujuan = baca(path.join('lib', 'persetujuan-akun.js'));
const fungsi = baca(path.join('supabase', 'functions', 'aktivasi-sekolah', 'index.ts'));

const daftar = server.slice(server.indexOf("app.post('/api/auth/register'"));
const akhirDaftar = daftar.indexOf('/* ========== PERSETUJUAN PENDAFTARAN');
const ruteDaftar = akhirDaftar > 0 ? daftar.slice(0, akhirDaftar) : daftar;

/* ---------- pendaftaran mengikat perangkat ---------- */
assert.ok(ruteDaftar.includes('sinkronSekolah.aktifkan('),
  'pendaftaran memanggil pengikatan perangkat');
assert.ok(ruteDaftar.includes('kode: kodeAktivasiTeks'),
  'kode yang dipakai adalah kode yang sama dengan yang ditempel di formulir');
assert.ok(ruteDaftar.includes('pasangMusikDariServer(ikat.token)'),
  'satu kode = sinkron aktif + musik Drive siap, bukan dua langkah terpisah');
assert.ok(ruteDaftar.includes('if (aktivasi && aktivasi.ok)'),
  'pengikatan hanya terjadi kalau kode aktivasi memang sah');
assert.ok(/perangkat\s*=\s*\{\s*terikat:\s*false/.test(ruteDaftar),
  'hasil pengikatan yang gagal dicatat, bukan disembunyikan');
assert.ok(ruteDaftar.includes('catch (perangkatError)') && !/catch \(perangkatError\) \{[^}]*throw/.test(ruteDaftar),
  'gagal mengikat tidak boleh membatalkan akun yang sudah dibuat');
assert.ok(ruteDaftar.includes('perangkat }') || ruteDaftar.includes('perangkat\n'),
  'jawaban pendaftaran membawa hasil pengikatan');

/* ---------- halaman memberi tahu hasilnya ---------- */
assert.ok(app.includes('data.perangkat'), 'halaman membaca hasil pengikatan');
assert.ok(app.includes('Perangkat belum terikat'),
  'kalau gagal, sekolah diberi tahu bahwa kode masih perlu diisi sekali lagi');

/* ---------- dua pintu lama tidak menagih lagi ---------- */
/* Sejak 3.1.3 populasi status dipindah ke satu tempat (`terapkanKeadaan`),
 * jadi penyaji status dipanggil dengan `k.status`, bukan `d.status`. Kontraknya
 * tetap sama: popup menutup kolom kode kalau perangkat sudah terikat. */
assert.ok(popup.includes("d.status === 'MENUNGGU' || d.status === 'AKTIF'")
  && popup.includes("return { jenis: 'status', status: d.status }")
  && popup.includes('tampilkanStatus(akar, k.status)'),
  'popup musik menutup kolom kode kalau perangkat sudah terikat saat registrasi');
assert.ok(app.includes('kabarSinkron') && app.includes("d.status === 'AKTIF'"),
  'tab Kirim ke Admin memakai status yang sama, jadi kotak kode tidak muncul lagi');

/* ---------- status yang nyangkut "menunggu" ---------- */
/* lib/sinkron-sekolah.status() mengembalikan `terdaftar`, bukan `terpasang`.
 * Pemeriksaan yang salah kunci membuat rute status tidak pernah bertanya ke
 * server, sehingga perangkat yang sudah disetujui admin tetap "Menunggu". */
const ruteStatus = server.slice(server.indexOf("app.get('/api/sinkron/status'"));
const badanStatus = ruteStatus.slice(0, ruteStatus.indexOf('});') + 3);
assert.ok(badanStatus.includes('lokal.terdaftar') && !badanStatus.includes('lokal.terpasang'),
  'rute status memakai kunci yang benar (terdaftar) supaya mau bertanya ke server');
assert.ok(!app.includes('.terpasang'),
  'halaman tidak lagi memakai kunci `terpasang` yang tidak pernah dikirim server');

/* ---------- kalimat status di popup ---------- */
/* Kalimat tetap, bukan parafrase: sekolah membaca dua kalimat ini di popup dan
 * di tab Ekspor Paket, jadi keduanya harus sama kata per kata. */
const KALIMAT_AKTIF = 'Kode aktivasi sudah masuk dan perangkat ini sudah aktif.';
const KALIMAT_MENUNGGU = 'Kode aktivasi sudah masuk. Menunggu persetujuan.';
assert.ok(popup.includes(KALIMAT_AKTIF), 'status AKTIF: "kode sudah masuk dan perangkat aktif"');
assert.ok(popup.includes(KALIMAT_MENUNGGU), 'status MENUNGGU: "kode sudah masuk, menunggu persetujuan"');
assert.ok(app.includes(KALIMAT_AKTIF) && app.includes(KALIMAT_MENUNGGU),
  'tab Ekspor Paket memakai kalimat yang sama persis');

/* ---------- kode di dua tempat itu memang kode yang sama ---------- */
assert.ok(persetujuan.includes("'AKTIVASI-' + PANJANG_KODE_SINGKAT + '|'"),
  'kode 8 karakter diturunkan dari NPSN + rahasia di aplikasi');
assert.ok(fungsi.includes("'AKTIVASI-' + PANJANG_KODE + '|'"),
  'server memakai turunan yang identik, jadi kode registrasi = kode perangkat');

console.log('\nSATU KODE AKTIVASI: LULUS (18 pemeriksaan)');

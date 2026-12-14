'use strict';

/*
 * Kontrak "Kunci Admin" — memastikan isian itu TETAP khusus akun admin.
 *
 * Permintaan pemilik 2026-12-14: "ingat bro ini khusus untuk akun admin, jangan
 * yang aneh aneh karena model gini sudah pernah dilakukan."
 *
 * Yang diperiksa (semuanya statis, tanpa menjalankan server):
 *   1. Dua rute baru memakai penjagaan admin yang sudah ada (requireRegionalRead),
 *      bukan penjagaan baru buatan sendiri.
 *   2. Kunci diuji dulu ke Edge Function yang SUDAH ada sebelum disimpan; kalau
 *      ditolak, nilai lama dipulihkan (jangan sampai satu salah tempel mematikan
 *      kunci yang sudah bekerja).
 *   3. Halaman hanya memasang kartu untuk peran admin di aplikasi desktop.
 *   4. public/index.html dan public/style.css tidak disentuh (zona beku).
 *   5. Kunci tidak pernah dikirim balik ke halaman.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const AKAR = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(AKAR, 'server.js'), 'utf8');
const appJs = fs.readFileSync(path.join(AKAR, 'public', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(AKAR, 'public', 'index.html'), 'utf8');
const styleCss = fs.readFileSync(path.join(AKAR, 'public', 'style.css'), 'utf8');

let lulus = 0;
function cek(label, fn) {
  try { fn(); lulus += 1; console.log('  ok   ' + label); }
  catch (e) { console.log('  GAGAL ' + label + ' :: ' + e.message); process.exitCode = 1; }
}
function blok(teks, mulai, panjang) {
  const i = teks.indexOf(mulai);
  assert.ok(i > -1, 'penanda tidak ditemukan: ' + mulai);
  return teks.slice(i, i + panjang);
}

console.log('KUNCI ADMIN — KONTRAK (khusus akun admin)');

console.log('\n1. Rute memakai penjagaan admin yang sudah ada');
cek('GET /api/admin/kunci dijaga requireRegionalRead', () => {
  const baris = server.slice(server.indexOf("app.get('/api/admin/kunci'"));
  assert.ok(/^app\.get\('\/api\/admin\/kunci', requireRegionalRead/.test(baris), baris.slice(0, 80));
});
cek('POST /api/admin/kunci dijaga requireRegionalRead', () => {
  const baris = server.slice(server.indexOf("app.post('/api/admin/kunci'"));
  assert.ok(/^app\.post\('\/api\/admin\/kunci', requireRegionalRead/.test(baris), baris.slice(0, 80));
});
cek('tidak ada penjagaan baru buatan sendiri', () => {
  const bagian = blok(server, "app.get('/api/admin/kunci'", 4000);
  assert.ok(!/function requireKunci|requireAdminKunci/.test(server), 'ada penjagaan baru');
  assert.ok(/requireRegionalRead/.test(bagian));
});

console.log('\n2. Kunci diuji dulu, baru disimpan');
cek('urutan: uji lewat perangkatAdmin.daftar() sebelum simpan', () => {
  const bagian = blok(server, "app.post('/api/admin/kunci'", 2600);
  const iUji = bagian.indexOf('perangkatAdmin.daftar()');
  const iSimpan = bagian.indexOf('kunciAdmin.simpan(');
  assert.ok(iUji > -1, 'tidak menguji kunci');
  assert.ok(iSimpan > iUji, 'menyimpan sebelum menguji');
});
cek('kunci ditolak → nilai lama dipulihkan', () => {
  const bagian = blok(server, "app.post('/api/admin/kunci'", 2600);
  assert.ok(/const lama = process\.env\.BOSP_KUNCI_ADMIN/.test(bagian), 'tidak menyimpan nilai lama');
  assert.ok(/status\(400\)/.test(bagian), 'penolakan tidak 400');
  assert.ok((bagian.match(/process\.env\.BOSP_KUNCI_ADMIN = lama/g) || []).length >= 2,
    'pemulihan tidak terjadi pada kedua jalur gagal');
});
cek('kunci kosong ditolak tanpa menyentuh apa pun', () => {
  const bagian = blok(server, "app.post('/api/admin/kunci'", 900);
  assert.ok(/if \(!kandidat\) return res\.status\(400\)/.test(bagian), 'tidak menolak kunci kosong lebih dulu');
});
cek('tidak ada model baru: memakai Edge Function aktivasi-sekolah yang sudah ada', () => {
  const bagian = blok(server, "app.post('/api/admin/kunci'", 2600);
  assert.ok(/perangkatAdmin\.daftar\(\)/.test(bagian));
  assert.ok(!/createClient|insert\(|upsert\(/.test(bagian), 'membuat jalur data baru');
});
cek('hanya status yang dikirim balik, bukan kuncinya', () => {
  assert.ok(/res\.json\(\{ ok: true, \.\.\.kunciAdmin\.status\(\) \}\)/.test(server));
  assert.ok(/res\.json\(\{ ok: true, jumlah, \.\.\.hasil\.status \}\)/.test(server));
  assert.ok(!/res\.json\([^)]*kandidat/.test(server), 'kandidat ikut dikirim balik');
});

console.log('\n3. Halaman hanya memasang kartu untuk peran admin');
cek('kartu dipasang dari public/app.js, bukan index.html', () => {
  assert.ok(/function pasangKartuKunciAdmin/.test(appJs), 'fungsi kartu tidak ada');
  assert.ok(!/kartu-kunci-admin/.test(indexHtml), 'index.html ikut diubah (zona beku)');
  assert.ok(!/#kartu-kunci-admin/.test(styleCss), 'style.css ikut diubah (zona beku)');
});
cek('syaratnya: desktop + peran admin + bukan peran sekolah', () => {
  const bagian = blok(appJs, 'function pasangKartuKunciAdmin', 1200);
  assert.ok(/window\.bospDesktop/.test(bagian), 'tidak dibatasi aplikasi desktop');
  assert.ok(/isAdminUser\(state\.currentUser\)/.test(bagian), 'tidak dibatasi peran admin');
  assert.ok(/!isSchoolRole\(state\.currentUser\)/.test(bagian), 'tidak menolak peran sekolah');
});
cek('peran selain admin → kartu dilepas', () => {
  const bagian = blok(appJs, 'function pasangKartuKunciAdmin', 1200);
  assert.ok(/if \(!admin\) \{ if \(lama\) lama\.remove\(\); return; \}/.test(bagian),
    'kartu tidak dilepas saat akunnya bukan admin');
});
cek('dipanggil ulang setiap Pengaturan dibuka (ikut akun yang login)', () => {
  const bagian = blok(appJs, 'async function loadSettings()', 900);
  assert.ok(/pasangKartuKunciAdmin\(\);/.test(bagian), 'tidak dipanggil dari loadSettings');
});
cek('gaya ditulis sebagai <style> lokal, bukan ke style.css', () => {
  /* Penanda sengaja memakai id-nya: 'const gaya = document.createElement(...)'
   * juga dipakai dialog pembaruan, jadi tidak bisa dipakai sebagai jangkar. */
  const bagian = blok(appJs, "if (!document.getElementById('kunci-admin-gaya'))", 2600);
  assert.ok(/document\.createElement\('style'\)/.test(bagian), 'tidak membuat <style>');
  assert.ok(/gaya\.id = 'kunci-admin-gaya'/.test(bagian), 'id gaya tidak diset');
  assert.ok(/#kartu-kunci-admin/.test(bagian), 'tidak ada aturan tampilan');
});
cek('isian bertipe password dan tidak di-autocomplete', () => {
  const bagian = blok(appJs, 'kunci-admin-input', 300);
  assert.ok(/type="password"/.test(bagian), 'bukan password');
  assert.ok(/autocomplete="off"/.test(bagian), 'autocomplete menyala');
});

console.log('\n4. Setelah tersimpan, daftar perangkat ikut disegarkan');
cek('memanggil muatPerangkat() setelah kunci diterima', () => {
  const bagian = blok(appJs, "toast('Kunci admin disimpan')", 260);
  assert.ok(/muatPerangkat\(\)/.test(bagian), 'daftar perangkat tidak dimuat ulang');
});
cek('pesan status jujur: kosong ≠ tidak ada perangkat', () => {
  const bagian = blok(appJs, 'async function muatStatus()', 1400);
  assert.ok(/Belum diisi/.test(bagian), 'tidak menyebut keadaan kosong');
  assert.ok(!/belum ada perangkat/i.test(bagian), 'masih menyamakan kosong dengan tidak ada perangkat');
});

assert.ok(lulus >= 15, 'jumlah pemeriksaan tidak wajar: ' + lulus);
console.log('\nKUNCI ADMIN — KONTRAK: ' + (process.exitCode ? 'ADA YANG GAGAL' : 'LULUS (' + lulus + ' pemeriksaan)'));

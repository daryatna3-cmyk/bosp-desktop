'use strict';

/*
 * test-sumber-pembaruan.js — memastikan menu "Cek Pembaruan" tidak pernah
 * berhenti di pesan "Sumber pembaruan belum diatur".
 *
 * Bug 2026-11-28 (laptop lain): pemasangan baru tidak punya
 * %APPDATA%\BOSP\update.json, sehingga aplikasi hanya menampilkan pesan itu
 * beserta contoh isi berkas yang harus dibuat manual. Sekarang alamat bawaan
 * ditulis sendiri oleh aplikasi.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const updater = require('../lib/updater');

let lulus = 0, gagal = 0;
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('LULUS  ' + nama); }
  else { gagal++; console.log('GAGAL  ' + nama + (catatan ? '  → ' + catatan : '')); }
}

/* ---------- WIRING ---------- */

const main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
cek('WIRING alamatManifest memakai pastikanManifest (membuat berkas bawaan)',
  /updater\.pastikanManifest\(/.test(main),
  'alamatManifest masih mengembalikan null saat update.json tidak ada');
cek('WIRING alamat bawaan menunjuk rilis repo ini',
  /github\.com\/daryatna3-cmyk\/bosp-desktop\/releases\/latest\/download\/latest\.json$/.test(updater.MANIFEST_BAWAAN),
  'alamat bawaan: ' + updater.MANIFEST_BAWAAN);

/* ---------- FUNGSI ---------- */

function tmp() { return fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-manifest-')); }

try {
  const dir = tmp();
  const berkas = path.join(dir, 'BOSP', 'update.json');
  const hasil = updater.pastikanManifest(berkas);
  assert.strictEqual(hasil.dibuat, true, 'berkas tidak dilaporkan dibuat');
  assert.ok(fs.existsSync(berkas), 'update.json tidak dibuat');
  const isi = JSON.parse(fs.readFileSync(berkas, 'utf8'));
  assert.strictEqual(isi.url, updater.MANIFEST_BAWAAN, 'isi url tidak sesuai alamat bawaan');
  cek('FUNGSI update.json dibuat saat belum ada', true);
  fs.rmSync(dir, { recursive: true, force: true });
} catch (error) { cek('FUNGSI update.json dibuat saat belum ada', false, error.message); }

try {
  const dir = tmp();
  fs.mkdirSync(dir, { recursive: true });
  const berkas = path.join(dir, 'update.json');
  fs.writeFileSync(berkas, JSON.stringify({ url: 'https://contoh.test/latest.json' }), 'utf8');
  const hasil = updater.pastikanManifest(berkas);
  assert.strictEqual(hasil.dibuat, false, 'berkas pengguna ditimpa');
  assert.strictEqual(hasil.url, 'https://contoh.test/latest.json', 'url pengguna tidak dipakai');
  cek('FUNGSI alamat yang sudah diatur pengguna tidak ditimpa', true);
  fs.rmSync(dir, { recursive: true, force: true });
} catch (error) { cek('FUNGSI alamat yang sudah diatur pengguna tidak ditimpa', false, error.message); }

try {
  const dir = tmp();
  const berkas = path.join(dir, 'update.json');
  fs.writeFileSync(berkas, '{ rusak', 'utf8');
  const hasil = updater.pastikanManifest(berkas);
  assert.strictEqual(hasil.url, updater.MANIFEST_BAWAAN, 'berkas rusak tidak diganti alamat bawaan');
  assert.strictEqual(hasil.dibuat, true, 'berkas rusak tidak diperbaiki');
  cek('FUNGSI update.json rusak diperbaiki', true);
  fs.rmSync(dir, { recursive: true, force: true });
} catch (error) { cek('FUNGSI update.json rusak diperbaiki', false, error.message); }

try {
  /* Folder yang tidak bisa ditulis: url tetap diberikan supaya tidak terhalang. */
  const hasil = updater.pastikanManifest(path.join('Z:', 'tidak-ada', 'update.json'));
  assert.strictEqual(hasil.url, updater.MANIFEST_BAWAAN, 'url hilang saat berkas gagal ditulis');
  cek('FUNGSI tetap memberi alamat walau berkas gagal ditulis', true);
} catch (error) { cek('FUNGSI tetap memberi alamat walau berkas gagal ditulis', false, error.message); }

console.log('\n==================================================');
console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal);
console.log('==================================================');
process.exit(gagal ? 1 : 0);

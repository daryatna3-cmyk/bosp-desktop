'use strict';

/*
 * Uji penyimpan kunci admin server (lib/kunci-admin.js).
 *
 * Sebabnya nyata (laporan pemilik 2026-12-14): daftar perangkat sekolah di tab
 * Impor Paket butuh BOSP_KUNCI_ADMIN, dan di laptop yang belum diisi kartunya
 * menulis "Belum ada perangkat terdaftar" padahal di alat persetujuan ada 3
 * perangkat aktif. Isian sekali dari Pengaturan disimpan di %APPDATA%\BOSP\.env.
 *
 * Yang dijaga di sini:
 *   - kunci tidak pernah keluar lewat status();
 *   - berkas menang atas variabel lingkungan;
 *   - isian kosong/spasi ditolak (jangan sampai menghapus kunci yang bekerja);
 *   - berkas rusak tidak membuat aplikasi gagal start;
 *   - baris lain di .env tidak ikut terbuang.
 *
 * Folder data dialihkan lewat BOSP_APPDATA (lihat lib/app-paths.js) supaya
 * %APPDATA%\BOSP milik pemilik TIDAK tersentuh.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AKAR = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-kunci-'));
process.env.BOSP_APPDATA = AKAR;
delete process.env.BOSP_KUNCI_ADMIN;

const kunci = require(path.join(__dirname, '..', 'lib', 'kunci-admin'));
const BERKAS = path.join(AKAR, '.env');

let lulus = 0;
function ok(label, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  ok   ' + label); }
  else { console.log('  GAGAL ' + label + (detail ? ' :: ' + detail : '')); process.exitCode = 1; }
}

console.log('KUNCI ADMIN (isian sekali dari Pengaturan)');

console.log('\n1. Keadaan awal: belum diisi');
ok('berkas .env di folder data', kunci.jalur() === BERKAS, kunci.jalur());
ok('nama berkas sama dengan .env proyek', kunci.NAMA_BERKAS === '.env');
ok('variabel yang dipakai BOSP_KUNCI_ADMIN', kunci.NAMA_VARIABEL === 'BOSP_KUNCI_ADMIN');
ok('status kosong', JSON.stringify(kunci.status()) === JSON.stringify({ terisi: false, sumber: '', panjang: 0 }), JSON.stringify(kunci.status()));
ok('baca() kosong', kunci.baca().nilai === '' && kunci.baca().sumber === '');

console.log('\n2. Simpan: berkas terbentuk dan langsung berlaku');
const hasil = kunci.simpan('kunci-rahasia-uji-123');
ok('simpan berhasil', hasil.ok === true, JSON.stringify(hasil));
ok('berkas dibuat di folder data', fs.existsSync(BERKAS));
ok('baris BOSP_KUNCI_ADMIN tertulis', /^BOSP_KUNCI_ADMIN=kunci-rahasia-uji-123$/m.test(fs.readFileSync(BERKAS, 'utf8')));
ok('status jadi terisi dari berkas', kunci.status().terisi === true && kunci.status().sumber === 'berkas');
ok('panjang dilaporkan apa adanya', kunci.status().panjang === 'kunci-rahasia-uji-123'.length);
ok('langsung dipakai proses ini tanpa restart', process.env.BOSP_KUNCI_ADMIN === 'kunci-rahasia-uji-123');

console.log('\n3. status() tidak pernah membawa kunci');
ok('tidak ada nilai kunci di status()', !JSON.stringify(kunci.status()).includes('kunci-rahasia-uji-123'), JSON.stringify(kunci.status()));
ok('tidak ada jalur berkas di status()', !JSON.stringify(kunci.status()).toLowerCase().includes('appdata') && !JSON.stringify(kunci.status()).includes(AKAR.replace(/\\/g, '\\\\')));

console.log('\n4. Berkas menang atas variabel lingkungan');
process.env.BOSP_KUNCI_ADMIN = 'dari-variabel-lingkungan';
ok('variabel lingkungan tidak menimpa berkas', kunci.baca().nilai === 'kunci-rahasia-uji-123' && kunci.baca().sumber === 'berkas');

console.log('\n5. Isian tidak wajar ditolak tanpa merusak yang lama');
const isiSebelum = fs.readFileSync(BERKAS, 'utf8');
ok('kosong ditolak', kunci.simpan('').ok === false);
ok('spasi saja ditolak', kunci.simpan('   ').ok === false);
ok('null ditolak', kunci.simpan(null).ok === false);
ok('spasi di tengah ditolak', kunci.simpan('kunci dengan spasi').ok === false);
ok('baris baru ditolak', kunci.simpan('baris\nbaru').ok === false);
ok('berkas tidak berubah setelah penolakan', fs.readFileSync(BERKAS, 'utf8') === isiSebelum);
ok('kunci lama masih berlaku', kunci.baca().nilai === 'kunci-rahasia-uji-123');

console.log('\n6. Mengganti kunci: baris lain di .env tetap utuh');
fs.writeFileSync(BERKAS, [
  'BOSP_PRO_STATUS_URL=https://contoh.invalid/status',
  'BOSP_KUNCI_ADMIN=kunci-lama',
  'BOSP_CATATAN=pemilik',
  ''
].join('\n'), 'utf8');
const ganti = kunci.simpan('kunci-baru-456');
ok('ganti berhasil', ganti.ok === true, JSON.stringify(ganti));
const sesudah = fs.readFileSync(BERKAS, 'utf8');
ok('baris lain tidak hilang', sesudah.includes('BOSP_PRO_STATUS_URL=https://contoh.invalid/status') && sesudah.includes('BOSP_CATATAN=pemilik'));
ok('hanya satu baris BOSP_KUNCI_ADMIN', (sesudah.match(/^BOSP_KUNCI_ADMIN=/gm) || []).length === 1, sesudah);
ok('nilainya sudah yang baru', kunci.baca().nilai === 'kunci-baru-456');

console.log('\n7. Tanda kutip di .env lama tetap terbaca');
fs.writeFileSync(BERKAS, 'BOSP_KUNCI_ADMIN="kunci-berkutip"\n', 'utf8');
ok('kutip ganda dibuang', kunci.baca().nilai === 'kunci-berkutip');
ok('dariIsi juga membuang kutip', kunci.dariIsi("BOSP_KUNCI_ADMIN='kunci-tunggal'") === 'kunci-tunggal');

console.log('\n8. Berkas rusak tidak menggagalkan aplikasi');
fs.writeFileSync(BERKAS, 'ini bukan berkas env\n\x00\x01\n', 'utf8');
/* Berkas rusak TIDAK boleh menjatuhkan aplikasi. Yang berlaku: jatuh ke variabel
 * lingkungan bila ada (supaya kunci yang sudah bekerja lewat setx tidak hilang
 * gara-gara berkas setengah tertulis), dan kosong bila tidak ada sama sekali. */
ok('berkas rusak → jatuh ke variabel lingkungan', kunci.baca().sumber === 'lingkungan' && kunci.baca().nilai === 'kunci-baru-456', JSON.stringify(kunci.baca().sumber));
process.env.BOSP_KUNCI_ADMIN = '';
ok('berkas rusak tanpa lingkungan → kosong', kunci.baca().nilai === '' && kunci.baca().sumber === '');
ok('status() jujur: belum terisi', kunci.status().terisi === false);
delete process.env.BOSP_KUNCI_ADMIN;
fs.rmSync(BERKAS, { force: true });
ok('tanpa berkas, baca() kosong', kunci.baca().nilai === '');
ok('muatKeLingkungan() aman tanpa berkas', typeof kunci.muatKeLingkungan() === 'string');

console.log('\n9. muatKeLingkungan(): dipakai saat server mulai');
delete process.env.BOSP_KUNCI_ADMIN;
fs.writeFileSync(BERKAS, 'BOSP_KUNCI_ADMIN=kunci-dari-berkas\n', 'utf8');
ok('memakai berkas', kunci.muatKeLingkungan() === 'berkas');
ok('process.env terisi', process.env.BOSP_KUNCI_ADMIN === 'kunci-dari-berkas');
ok('status melaporkan sumber berkas', kunci.status().sumber === 'berkas');

console.log('\n10. Hanya variabel lingkungan (laptop lama yang sudah setx)');
fs.rmSync(BERKAS, { force: true });
process.env.BOSP_KUNCI_ADMIN = 'kunci-lingkungan';
ok('baca() memakai lingkungan', kunci.baca().sumber === 'lingkungan' && kunci.baca().nilai === 'kunci-lingkungan');
ok('status() melaporkan lingkungan', kunci.status().sumber === 'lingkungan' && kunci.status().terisi === true);
ok('muatKeLingkungan() melaporkan lingkungan', kunci.muatKeLingkungan() === 'lingkungan');

console.log('\n11. Tidak ada yang tersisa di folder data pemilik');
ok('folder uji dipakai', kunci.jalur().startsWith(AKAR), kunci.jalur());
ok('tidak menulis ke %APPDATA%\\BOSP asli', !kunci.jalur().includes(path.join(process.env.APPDATA || 'x', 'BOSP')));

assert.ok(lulus >= 35, 'jumlah pemeriksaan tidak wajar: ' + lulus);
try { fs.rmSync(AKAR, { recursive: true, force: true }); } catch (_) {}
console.log('\nKUNCI ADMIN: ' + (process.exitCode ? 'ADA YANG GAGAL' : 'LULUS (' + lulus + ' pemeriksaan)'));

'use strict';

/*
 * test-paket-aman.js — uji kontrak amplop paket serah-terima.
 *
 *   node scripts/test-paket-aman.js
 *
 * Yang dibuktikan: isi paket tidak terbaca tanpa kunci privat, dan paket yang
 * diubah setelah dibuat ditolak.
 */

const crypto = require('crypto');
const paketAman = require('../lib/paket-aman');

let lulus = 0;
let gagal = 0;

function cek(syarat, judul, keterangan) {
  if (syarat) {
    lulus += 1;
    console.log('PASS  ' + judul + (keterangan ? ' :: ' + keterangan : ''));
  } else {
    gagal += 1;
    console.log('GAGAL ' + judul + (keterangan ? ' :: ' + keterangan : ''));
  }
}

function harusGagal(fn, judul) {
  try {
    fn();
    cek(false, judul, 'tidak melempar galat');
  } catch (e) {
    cek(true, judul, e.message);
  }
}

console.log('Membuat pasangan kunci uji (RSA-2048)…');
const admin = paketAman.buatPasanganKunci(2048);
const lain = paketAman.buatPasanganKunci(2048);

cek(/BEGIN PUBLIC KEY/.test(admin.publik), 'kunci publik berformat SPKI');
cek(/BEGIN PRIVATE KEY/.test(admin.privat), 'kunci privat berformat PKCS8');

/* --- perlindungan kunci privat --- */
const bungkus = paketAman.lindungiKunciPrivat(admin.privat, 'rahasiasekali');
cek(bungkus.kdf === 'scrypt', 'kunci privat dibungkus scrypt');
cek(!JSON.stringify(bungkus).includes('BEGIN PRIVATE KEY'), 'teks kunci privat tidak tersimpan apa adanya');
const terbuka = paketAman.bukaKunciPrivat(bungkus, 'rahasiasekali');
cek(terbuka === admin.privat, 'kunci privat terbuka dengan passphrase benar');
harusGagal(() => paketAman.bukaKunciPrivat(bungkus, 'passphrasesalah'), 'passphrase salah ditolak');

/* --- amplop --- */
const isi = Buffer.from(JSON.stringify({
  format: 'bosp-export',
  npsn: '20233250',
  namaSekolah: 'SD NEGERI SIDAMEKAR',
  bku: Array.from({ length: 40 }, (_, i) => ({ tanggal: '2026-01-0' + ((i % 9) + 1), uraian: 'Belanja ' + i, pengeluaran: 1000 * i }))
}), 'utf8');

const amplop = paketAman.enkripsiPaket(isi, admin.publik);
cek(paketAman.apakahPaketAman(amplop), 'amplop dikenali sebagai BOSPE2');
cek(amplop.subarray(0, 6).toString('ascii') === 'BOSPE2', 'penanda 6 byte pertama benar');
cek(amplop.readUInt32BE(7) > 0, 'panjang kepala terbaca', String(amplop.readUInt32BE(7)) + ' byte');

cek(!amplop.includes(Buffer.from('20233250')), 'NPSN tidak terbaca di dalam paket');
cek(!amplop.includes(Buffer.from('SIDAMEKAR')), 'nama sekolah tidak terbaca di dalam paket');
cek(!amplop.includes(Buffer.from('Belanja')), 'uraian belanja tidak terbaca di dalam paket');

const hasil = paketAman.dekripsiPaket(amplop, admin.privat);
cek(hasil.equals(isi), 'isi kembali utuh setelah didekripsi', hasil.length + ' byte');
cek(JSON.parse(hasil.toString('utf8')).npsn === '20233250', 'NPSN benar setelah didekripsi');

harusGagal(() => paketAman.dekripsiPaket(amplop, lain.privat), 'kunci lain tidak bisa membuka');

/* --- pengubahan isi --- */
const rusak = Buffer.from(amplop);
rusak[rusak.length - 20] = rusak[rusak.length - 20] ^ 0xFF;
harusGagal(() => paketAman.dekripsiPaket(rusak, admin.privat), 'paket yang diubah ditolak');

/* --- paket lama (ZIP biasa) --- */
const zipLama = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(64, 1)]);
cek(!paketAman.apakahPaketAman(zipLama), 'ZIP lama tidak dikenali sebagai paket aman');
harusGagal(() => paketAman.dekripsiPaket(zipLama, admin.privat), 'ZIP lama ditolak saat dibuka');

/* --- ukuran --- */
const persen = Math.round((amplop.length / isi.length) * 100);
cek(amplop.length < isi.length * 2, 'pertumbuhan ukuran wajar', isi.length + ' → ' + amplop.length + ' byte (' + persen + '%)');

console.log('');
console.log('HASIL: ' + (gagal === 0 ? 'SEMUA PASS' : gagal + ' GAGAL') + ' (' + lulus + ' lulus, ' + gagal + ' gagal)');
process.exitCode = gagal === 0 ? 0 : 1;

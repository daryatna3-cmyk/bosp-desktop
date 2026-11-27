'use strict';

/*
 * buat-kode-pro.js — membuat kode aktivasi PRO untuk satu sekolah (luring).
 *
 * Kode ditandatangani dengan kunci PRIVAT di %APPDATA%\BOSP\kunci-pro\privat.pem.
 * Kunci itu TIDAK boleh dibagikan: siapa pun yang memilikinya bisa membuat kode
 * untuk sekolah mana pun. Aplikasi hanya membawa kunci publik.
 *
 * Contoh:
 *   node scripts/buat-kode-pro.js --npsn 20233250 --sampai 2027-12-31
 *   node scripts/buat-kode-pro.js --npsn 20233250 --bulan 12
 *   node scripts/buat-kode-pro.js --npsn 20233250 --sampai 2027-12-31 --banyak 5
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { b64urlEncode, uraiKode } = require('../lib/pro-license');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

function kunciPrivat() {
  const lokasi = process.env.BOSP_PRO_PRIVATE_KEY
    || path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro', 'privat.pem');
  if (!fs.existsSync(lokasi)) {
    console.error('Kunci privat tidak ditemukan di: ' + lokasi);
    console.error('Buat dulu dengan: node scripts/buat-kunci-pro.js');
    process.exit(1);
  }
  return { lokasi, kunci: crypto.createPrivateKey(fs.readFileSync(lokasi, 'utf8')) };
}

function tanggalSampai() {
  const eksplisit = arg('sampai');
  if (eksplisit) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eksplisit)) {
      console.error('Format --sampai harus YYYY-MM-DD, contoh 2027-12-31.');
      process.exit(1);
    }
    return eksplisit;
  }
  const bulan = Number(arg('bulan', '12'));
  if (!Number.isFinite(bulan) || bulan < 1 || bulan > 60) {
    console.error('--bulan harus 1..60.');
    process.exit(1);
  }
  const t = new Date();
  t.setMonth(t.getMonth() + bulan);
  return t.toISOString().slice(0, 10);
}

function buatKode(npsn, sampai, kunci) {
  const payload = JSON.stringify({ v: 1, npsn: String(npsn), sampai, plan: 'PRO' });
  const tandaTangan = crypto.sign(null, Buffer.from(payload, 'utf8'), kunci);
  return b64urlEncode(Buffer.from(payload, 'utf8')) + '.' + b64urlEncode(tandaTangan);
}

const npsn = String(arg('npsn')).trim();
if (!/^\d{6,12}$/.test(npsn)) {
  console.error('Wajib: --npsn <8 digit NPSN>. Contoh: node scripts/buat-kode-pro.js --npsn 20233250 --sampai 2027-12-31');
  process.exit(1);
}
const banyak = Math.max(1, Math.min(50, Number(arg('banyak', '1')) || 1));
const sampai = tanggalSampai();
const { lokasi, kunci } = kunciPrivat();

console.log('NPSN   : ' + npsn);
console.log('Berlaku: sampai ' + sampai);
console.log('Kunci  : ' + lokasi + ' (jangan dibagikan)');
console.log('');
for (let i = 0; i < banyak; i += 1) {
  const kode = buatKode(npsn, sampai, kunci);
  const cek = uraiKode(kode);
  console.log(kode);
  if (!cek) console.error('  (peringatan: kode tidak bisa dibaca ulang)');
}
console.log('');
console.log('Kode ini dimasukkan sekolah lewat menu Paket PRO → Aktivasi.');

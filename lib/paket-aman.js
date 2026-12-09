'use strict';

/*
 * paket-aman.js — amplop terenkripsi untuk paket serah-terima sekolah.
 *
 * MASALAH YANG DISELESAIKAN
 * Paket .bosp lama hanyalah ZIP tanpa sandi. Terbukti: 8 byte pertamanya
 * "50 4B 03 04", 5 entri, terbuka dengan 7-Zip tanpa aplikasi. Siapa pun yang
 * memegang berkasnya bisa membaca 436 baris BKU beserta nominalnya.
 *
 * BENTUK PENUTUPNYA
 * Enkripsi hibrida:
 *   1. kunci acak 32 byte (AES-256-GCM) mengenkripsi isi paket;
 *   2. kunci acak itu dibungkus kunci PUBLIK admin (RSA-OAEP-SHA256).
 * Aplikasi sekolah hanya memegang kunci publik: ia bisa mengunci, tidak bisa
 * membuka. Jadi installer sekolah yang dibongkar orang tidak membuka data apa
 * pun. Hanya pemegang kunci privat (aplikasi admin) yang bisa membaca.
 *
 * SUSUNAN BERKAS
 *   "BOSPE2"        6 byte  penanda format
 *   0x01            1 byte  versi
 *   panjang kepala  4 byte  uint32 big-endian
 *   kepala          N byte  JSON {alg, iv, kunciTerbungkus}
 *   isi             sisa    ciphertext || tag GCM 16 byte
 *
 * Catatan: tidak ada bagian yang terbaca tanpa kunci privat — termasuk NPSN.
 * Identitas sekolah dibawa oleh baris basis data di sisi server, bukan oleh
 * nama berkas, supaya berkas yang bocor tidak mengungkap sekolah mana pun.
 */

const crypto = require('crypto');

const PENANDA = Buffer.from('BOSPE2', 'ascii');
const VERSI = 1;
const ALG = 'RSA-OAEP-256+A256GCM';
const PANJANG_TAG = 16;
const PANJANG_IV = 12;
const PANJANG_KUNCI = 32;

/* ---------- pasangan kunci ---------- */

function buatPasanganKunci(bit) {
  const panjang = bit === 2048 ? 2048 : 3072;
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: panjang,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
  return { publik: publicKey, privat: privateKey };
}

/* Kunci privat tidak pernah disimpan sebagai teks biasa: dibungkus passphrase
 * memakai scrypt (biaya memori tinggi) + AES-256-GCM. */
function lindungiKunciPrivat(pem, passphrase) {
  if (!passphrase || String(passphrase).length < 8) {
    throw new Error('Passphrase minimal 8 karakter.');
  }
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(PANJANG_IV);
  const kunci = crypto.scryptSync(String(passphrase), salt, PANJANG_KUNCI, { N: 16384, r: 8, p: 1 });
  const cipher = crypto.createCipheriv('aes-256-gcm', kunci, iv);
  const isi = Buffer.concat([cipher.update(Buffer.from(pem, 'utf8')), cipher.final()]);
  return {
    v: 1,
    kdf: 'scrypt',
    n: 16384,
    r: 8,
    p: 1,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    isi: Buffer.concat([isi, cipher.getAuthTag()]).toString('base64')
  };
}

function bukaKunciPrivat(simpanan, passphrase) {
  if (!simpanan || simpanan.kdf !== 'scrypt') throw new Error('Berkas kunci tidak dikenali.');
  const salt = Buffer.from(simpanan.salt, 'base64');
  const iv = Buffer.from(simpanan.iv, 'base64');
  const gabung = Buffer.from(simpanan.isi, 'base64');
  const isi = gabung.subarray(0, gabung.length - PANJANG_TAG);
  const tag = gabung.subarray(gabung.length - PANJANG_TAG);
  const kunci = crypto.scryptSync(String(passphrase), salt, PANJANG_KUNCI, {
    N: Number(simpanan.n) || 16384,
    r: Number(simpanan.r) || 8,
    p: Number(simpanan.p) || 1
  });
  const decipher = crypto.createDecipheriv('aes-256-gcm', kunci, iv);
  decipher.setAuthTag(tag);
  try {
    return Buffer.concat([decipher.update(isi), decipher.final()]).toString('utf8');
  } catch (_) {
    throw new Error('Passphrase salah atau berkas kunci rusak.');
  }
}

/* ---------- amplop paket ---------- */

function enkripsiPaket(isi, kunciPublikPem) {
  if (!Buffer.isBuffer(isi) || !isi.length) throw new Error('Isi paket kosong.');
  const kunciAcak = crypto.randomBytes(PANJANG_KUNCI);
  const iv = crypto.randomBytes(PANJANG_IV);
  const cipher = crypto.createCipheriv('aes-256-gcm', kunciAcak, iv);
  const terenkripsi = Buffer.concat([cipher.update(isi), cipher.final()]);
  const tag = cipher.getAuthTag();

  const kunciTerbungkus = crypto.publicEncrypt(
    { key: kunciPublikPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
    kunciAcak
  );

  const kepala = Buffer.from(
    JSON.stringify({ alg: ALG, iv: iv.toString('base64'), kunciTerbungkus: kunciTerbungkus.toString('base64') }),
    'utf8'
  );
  const panjang = Buffer.alloc(4);
  panjang.writeUInt32BE(kepala.length, 0);
  return Buffer.concat([PENANDA, Buffer.from([VERSI]), panjang, kepala, terenkripsi, tag]);
}

function apakahPaketAman(buf) {
  return Buffer.isBuffer(buf) && buf.length > 11 && buf.subarray(0, 6).equals(PENANDA);
}

function bacaKepala(buf) {
  if (!apakahPaketAman(buf)) throw new Error('Bukan paket terenkripsi BOSP.');
  const versi = buf[6];
  if (versi !== VERSI) throw new Error('Versi paket tidak didukung: ' + versi);
  const panjang = buf.readUInt32BE(7);
  if (panjang <= 0 || 11 + panjang > buf.length) throw new Error('Kepala paket rusak.');
  const kepala = JSON.parse(buf.subarray(11, 11 + panjang).toString('utf8'));
  if (kepala.alg !== ALG) throw new Error('Algoritma paket tidak didukung: ' + kepala.alg);
  return { versi, alg: kepala.alg, panjangKepala: panjang, awalIsi: 11 + panjang, kepala };
}

function dekripsiPaket(buf, kunciPrivatPem) {
  const info = bacaKepala(buf);
  const sisa = buf.subarray(info.awalIsi);
  if (sisa.length <= PANJANG_TAG) throw new Error('Isi paket kosong atau terpotong.');
  const terenkripsi = sisa.subarray(0, sisa.length - PANJANG_TAG);
  const tag = sisa.subarray(sisa.length - PANJANG_TAG);

  let kunciAcak;
  try {
    kunciAcak = crypto.privateDecrypt(
      { key: kunciPrivatPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
      Buffer.from(info.kepala.kunciTerbungkus, 'base64')
    );
  } catch (_) {
    throw new Error('Paket ini tidak ditujukan untuk kunci ini.');
  }

  const decipher = crypto.createDecipheriv('aes-256-gcm', kunciAcak, Buffer.from(info.kepala.iv, 'base64'));
  decipher.setAuthTag(tag);
  try {
    return Buffer.concat([decipher.update(terenkripsi), decipher.final()]);
  } catch (_) {
    throw new Error('Paket rusak atau diubah setelah dibuat.');
  }
}

module.exports = {
  PENANDA,
  VERSI,
  ALG,
  buatPasanganKunci,
  lindungiKunciPrivat,
  bukaKunciPrivat,
  enkripsiPaket,
  dekripsiPaket,
  apakahPaketAman,
  bacaKepala
};

'use strict';

/*
 * pro-license.js — aktivasi paket PRO dengan kode unik per sekolah (luring).
 *
 * Kenapa bukan pembayaran: aplikasi desktop berjalan tanpa internet dan tanpa
 * Midtrans. Penggantinya kode aktivasi yang dibuat pemilik aplikasi untuk satu
 * sekolah, ditandatangani dengan kunci PRIVAT (Ed25519) yang hanya ada di
 * komputer pemilik. Aplikasi hanya membawa kunci PUBLIK, jadi kode tidak bisa
 * dipalsukan walau seseorang membongkar berkas aplikasi.
 *
 * Bentuk kode:  <base64url(payload)>.<base64url(tanda tangan)>
 *   payload    : {"v":1,"npsn":"20233250","sampai":"2027-12-31","plan":"PRO"}
 *   tanda tangan: Ed25519 atas payload apa adanya (byte-for-byte)
 *
 * Kunci publik di bawah dibuat 2026-11-24. Kunci privatnya disimpan di
 * %APPDATA%\BOSP\kunci-pro\privat.pem (di luar folder aplikasi, tidak ikut git).
 */

const crypto = require('crypto');

const PUBLIC_KEY_B64 = 'MCowBQYDK2VwAyEAL/nNrH3NTgH99GbE+Zk5B0DKPX1Ba0AdUV9/OfEUqdc=';

function kunciPublik() {
  return crypto.createPublicKey({ key: Buffer.from(PUBLIC_KEY_B64, 'base64'), format: 'der', type: 'spki' });
}

function b64urlDecode(teks) {
  return Buffer.from(String(teks).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function b64urlEncode(buffer) {
  return Buffer.from(buffer).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/* Urai kode tanpa memeriksa tanda tangan — dipakai untuk menampilkan pesan galat
 * yang spesifik (mis. kode sudah kedaluwarsa vs kode milik sekolah lain). */
function uraiKode(kode) {
  const bersih = String(kode || '').trim().replace(/\s+/g, '');
  const bagian = bersih.split('.');
  if (bagian.length !== 2) return null;
  try {
    const data = JSON.parse(b64urlDecode(bagian[0]).toString('utf8'));
    return { payload: data, tandaTangan: bagian[1], teksPayload: b64urlDecode(bagian[0]) };
  } catch (_) {
    return null;
  }
}

/* Hasil selalu berbentuk objek supaya pemanggil bisa memberi pesan yang tepat:
 *   { ok, alasan, kodeAlasan, payload } */
function verifyKode(kode, opsi = {}) {
  const npsn = String(opsi.npsn || '').trim();
  const sekarang = opsi.sekarang ? new Date(opsi.sekarang) : new Date();
  const urai = uraiKode(kode);
  if (!urai) return { ok: false, alasan: 'Kode aktivasi tidak dikenali. Periksa kembali penulisannya.', kodeAlasan: 'KODE_TIDAK_VALID' };

  let sah = false;
  try {
    sah = crypto.verify(null, urai.teksPayload, kunciPublik(), b64urlDecode(urai.tandaTangan));
  } catch (_) {
    sah = false;
  }
  if (!sah) return { ok: false, alasan: 'Kode aktivasi tidak sah (tanda tangan tidak cocok).', kodeAlasan: 'KODE_TIDAK_SAH' };

  const payload = urai.payload || {};
  if (Number(payload.v) !== 1) return { ok: false, alasan: 'Versi kode aktivasi tidak dikenal.', kodeAlasan: 'KODE_VERSI' };
  if (!payload.npsn) return { ok: false, alasan: 'Kode aktivasi tidak memuat NPSN.', kodeAlasan: 'KODE_TANPA_NPSN' };
  if (npsn && String(payload.npsn) !== npsn) {
    return {
      ok: false,
      alasan: 'Kode ini untuk sekolah lain (NPSN ' + payload.npsn + '), bukan sekolah yang sedang login (NPSN ' + npsn + ').',
      kodeAlasan: 'KODE_SEKOLAH_LAIN'
    };
  }
  const sampai = payload.sampai ? new Date(payload.sampai + 'T23:59:59') : null;
  if (!sampai || Number.isNaN(sampai.getTime())) return { ok: false, alasan: 'Kode aktivasi tidak memuat tanggal berlaku.', kodeAlasan: 'KODE_TANPA_TANGGAL' };
  if (sampai.getTime() < sekarang.getTime()) {
    return { ok: false, alasan: 'Kode aktivasi sudah kedaluwarsa sejak ' + payload.sampai + '.', kodeAlasan: 'KODE_KEDALUWARSA', payload };
  }
  return { ok: true, payload, sampai: sampai.toISOString() };
}

module.exports = { verifyKode, uraiKode, kunciPublik, PUBLIC_KEY_B64, b64urlEncode, b64urlDecode };

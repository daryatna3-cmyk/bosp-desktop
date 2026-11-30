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

function verifikasiTandaTangan(kode, opsi = {}) {
  const urai = uraiKode(kode);
  if (!urai) return { ok: false, kodeAlasan: 'KODE_TIDAK_VALID', urai: null };
  let sah = false;
  try {
    sah = crypto.verify(null, urai.teksPayload, opsi.kunciPublik || kunciPublik(), b64urlDecode(urai.tandaTangan));
  } catch (_) {
    sah = false;
  }
  return sah
    ? { ok: true, urai }
    : { ok: false, kodeAlasan: 'KODE_TIDAK_SAH', urai };
}

/* Hasil selalu berbentuk objek supaya pemanggil bisa memberi pesan yang tepat:
 *   { ok, alasan, kodeAlasan, payload } */
function verifyKode(kode, opsi = {}) {
  const npsn = String(opsi.npsn || '').trim();
  const sekarang = opsi.sekarang ? new Date(opsi.sekarang) : new Date();
  const hasilTandaTangan = verifikasiTandaTangan(kode, opsi);
  if (!hasilTandaTangan.ok) {
    const alasan = hasilTandaTangan.kodeAlasan === 'KODE_TIDAK_SAH'
      ? 'Kode aktivasi tidak sah (tanda tangan tidak cocok).'
      : 'Kode aktivasi tidak dikenali. Periksa kembali penulisannya.';
    return { ok: false, alasan, kodeAlasan: hasilTandaTangan.kodeAlasan };
  }

  const payload = hasilTandaTangan.urai.payload || {};
  if (Number(payload.v) !== 1) return { ok: false, alasan: 'Versi kode aktivasi tidak dikenal.', kodeAlasan: 'KODE_VERSI' };
  if (payload.purpose !== undefined || payload.plan !== 'PRO') return { ok: false, alasan: 'Kode ini bukan kode aktivasi PRO.', kodeAlasan: 'KODE_TUJUAN' };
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

function verifyDeviceReleaseCode(kode, opsi = {}) {
  const hasilTandaTangan = verifikasiTandaTangan(kode, opsi);
  if (!hasilTandaTangan.ok) {
    const alasan = hasilTandaTangan.kodeAlasan === 'KODE_TIDAK_SAH'
      ? 'Kode pelepasan tidak sah (tanda tangan tidak cocok).'
      : 'Kode pelepasan tidak dikenali. Periksa kembali penulisannya.';
    return { ok: false, alasan, kodeAlasan: hasilTandaTangan.kodeAlasan };
  }
  const payload = hasilTandaTangan.urai.payload || {};
  if (Number(payload.v) !== 1) return { ok: false, alasan: 'Versi kode pelepasan tidak dikenal.', kodeAlasan: 'KODE_VERSI' };
  if (payload.purpose !== 'DEVICE_RELEASE') return { ok: false, alasan: 'Kode ini bukan kode pelepasan ikatan perangkat.', kodeAlasan: 'KODE_TUJUAN' };
  const npsn = String(payload.npsn || '').trim();
  if (!/^\d{6,12}$/.test(npsn)) return { ok: false, alasan: 'Kode pelepasan tidak memuat NPSN yang valid.', kodeAlasan: 'KODE_NPSN' };
  if (!opsi.npsn || npsn !== String(opsi.npsn).trim()) return { ok: false, alasan: 'Kode ini dibuat untuk sekolah lain.', kodeAlasan: 'KODE_NPSN_LAIN' };
  const expiresAt = Number(payload.expiresAt);
  const sekarang = opsi.sekarang instanceof Date ? opsi.sekarang.getTime() : Number(opsi.sekarang || Date.now());
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= sekarang) return { ok: false, alasan: 'Kode pelepasan sudah kedaluwarsa. Buat kode baru.', kodeAlasan: 'KODE_KEDALUWARSA' };
  if (expiresAt > sekarang + 15 * 60 * 1000 + 60_000) return { ok: false, alasan: 'Masa berlaku kode pelepasan tidak wajar.', kodeAlasan: 'KODE_MASA_BERLAKU' };
  const dibuatAt = Number(payload.issuedAt);
  if (!Number.isSafeInteger(dibuatAt) || dibuatAt > sekarang + 60_000 || expiresAt - dibuatAt > 15 * 60 * 1000 || dibuatAt > expiresAt || dibuatAt < sekarang - 15 * 60 * 1000 - 60_000) return { ok: false, alasan: 'Waktu penerbitan kode pelepasan tidak wajar.', kodeAlasan: 'KODE_WAKTU_TERBIT' };
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(String(payload.nonce || ''))) return { ok: false, alasan: 'Kode pelepasan tidak memuat nomor unik yang valid.', kodeAlasan: 'KODE_NONCE' };
  return { ok: true, payload, expiresAt };
}

module.exports = { verifyKode, verifyDeviceReleaseCode, uraiKode, kunciPublik, PUBLIC_KEY_B64, b64urlEncode, b64urlDecode };

'use strict';

/*
 * recovery-code.js — kode pemulihan akun yang ditandatangani pemilik aplikasi (luring).
 *
 * Masalah yang diselesaikan: sekolah bisa lupa email login DAN sandi. Halaman login
 * tidak punya jalur mandiri, dan berkas reset-password.txt hanya bisa dipakai kalau
 * admin bisa menyentuh laptop sekolah itu. Kode ini membuat pemulihan bisa dilakukan
 * dari jauh: pemilik aplikasi membuat kode di alat-pro, mengirimnya lewat WhatsApp,
 * lalu sekolah menempelkannya di aplikasi. Aplikasi memeriksa tanda tangan dengan
 * kunci PUBLIK yang tertanam, jadi kode tidak bisa dipalsukan.
 *
 * Bentuk kode sama dengan kode PRO/pelepasan:
 *   <base64url(payload)>.<base64url(tanda tangan Ed25519)>
 *
 *   payload sekolah : {"v":1,"purpose":"ACCOUNT_RECOVERY","npsn":"20233250","issuedAt":…,"expiresAt":…,"nonce":"…"}
 *   payload admin   : {"v":1,"purpose":"ACCOUNT_RECOVERY","username":"kec.binong@domain.com",…}
 *
 * Kode hanya berguna di perangkat yang memang memuat akun tersebut: aplikasi mencari
 * akun secara lokal lewat NPSN atau username. Kedaluwarsanya pendek dan nonce-nya
 * dicatat supaya satu kode hanya bisa dipakai sekali.
 */

const crypto = require('crypto');
const { uraiKode, kunciPublik, b64urlEncode, b64urlDecode } = require('./pro-license');

const CODE_PURPOSE = 'ACCOUNT_RECOVERY';
const NONCE_RE = /^[A-Za-z0-9_-]{32,64}$/;
const NPSN_RE = /^\d{6,12}$/;
const USERNAME_RE = /^[A-Za-z0-9._@+-]{3,120}$/;
const TTL_DEFAULT_MS = 60 * 60 * 1000;
const TTL_MAKS_MS = 24 * 60 * 60 * 1000;
const SELISIH_JAM_MS = 2 * 60 * 1000;

function pesanGagal(kodeAlasan, alasan) {
  return { ok: false, kodeAlasan, alasan };
}

function signRecoveryCode(data = {}, privateKey) {
  const npsn = String(data.npsn || '').trim();
  const username = String(data.username || '').trim().toLowerCase();
  const issuedAt = Number(data.issuedAt || Date.now());
  const expiresAt = Number(data.expiresAt);
  const nonce = String(data.nonce || '');
  const punyaNpsn = NPSN_RE.test(npsn);
  const punyaUser = USERNAME_RE.test(username);

  if (Boolean(npsn) === Boolean(username)) throw new Error('Isi tepat satu sasaran: NPSN atau username.');
  if (npsn && !punyaNpsn) throw new Error('NPSN harus 6–12 angka.');
  if (username && !punyaUser) throw new Error('Username tidak valid.');
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt) || expiresAt <= issuedAt) {
    throw new Error('Masa berlaku kode pemulihan tidak valid.');
  }
  if (expiresAt - issuedAt > TTL_MAKS_MS) throw new Error('Masa berlaku kode pemulihan melebihi 24 jam.');
  if (!NONCE_RE.test(nonce)) throw new Error('Nomor unik kode pemulihan tidak valid.');

  const isi = { v: 1, purpose: CODE_PURPOSE };
  if (punyaNpsn) isi.npsn = npsn;
  else isi.username = username;
  isi.issuedAt = issuedAt;
  isi.expiresAt = expiresAt;
  isi.nonce = nonce;

  const payload = JSON.stringify(isi);
  const bytes = Buffer.from(payload, 'utf8');
  const tandaTangan = crypto.sign(null, bytes, privateKey);
  return b64urlEncode(bytes) + '.' + b64urlEncode(tandaTangan);
}

/* Hasil selalu objek supaya pemanggil bisa menampilkan alasan yang spesifik. */
function verifyRecoveryCode(kode, opsi = {}) {
  const bersih = String(kode || '').trim().replace(/\s+/g, '');
  if (!bersih) return pesanGagal('KODE_KOSONG', 'Kode pemulihan belum diisi.');

  const urai = uraiKode(bersih);
  if (!urai) return pesanGagal('KODE_TIDAK_VALID', 'Kode pemulihan tidak dikenali. Periksa kembali penulisannya.');

  let sah = false;
  try {
    sah = crypto.verify(null, urai.teksPayload, opsi.kunciPublik || kunciPublik(), b64urlDecode(urai.tandaTangan));
  } catch (_) {
    sah = false;
  }
  if (!sah) return pesanGagal('KODE_TIDAK_SAH', 'Kode pemulihan tidak sah (tanda tangan tidak cocok).');

  const payload = urai.payload || {};
  if (Number(payload.v) !== 1) return pesanGagal('KODE_VERSI', 'Versi kode pemulihan tidak dikenal.');
  if (payload.purpose !== CODE_PURPOSE) {
    return pesanGagal('KODE_TUJUAN', 'Kode ini bukan kode pemulihan akun. Kode aktivasi PRO atau kode pelepasan tidak bisa dipakai di sini.');
  }

  const npsn = String(payload.npsn || '').trim();
  const username = String(payload.username || '').trim().toLowerCase();
  if (npsn && !NPSN_RE.test(npsn)) return pesanGagal('KODE_NPSN', 'Kode pemulihan memuat NPSN yang tidak valid.');
  if (!npsn && !username) return pesanGagal('KODE_TANPA_SASARAN', 'Kode pemulihan tidak memuat NPSN atau username.');
  if (npsn && username) return pesanGagal('KODE_SASARAN_GANDA', 'Kode pemulihan memuat dua sasaran sekaligus.');

  const sekarang = opsi.sekarang instanceof Date ? opsi.sekarang.getTime() : Number(opsi.sekarang || Date.now());
  const expiresAt = Number(payload.expiresAt);
  const issuedAt = Number(payload.issuedAt);
  if (!Number.isSafeInteger(expiresAt) || !Number.isSafeInteger(issuedAt)) {
    return pesanGagal('KODE_WAKTU', 'Kode pemulihan tidak memuat waktu berlaku.');
  }
  if (expiresAt <= sekarang) {
    return pesanGagal('KODE_KEDALUWARSA', 'Kode pemulihan sudah kedaluwarsa. Minta kode baru ke admin kabupaten.');
  }
  if (expiresAt - issuedAt > TTL_MAKS_MS) return pesanGagal('KODE_MASA_BERLAKU', 'Masa berlaku kode pemulihan tidak wajar.');
  if (issuedAt > sekarang + SELISIH_JAM_MS) {
    return pesanGagal('KODE_WAKTU_TERBIT', 'Waktu terbit kode pemulihan tidak wajar. Periksa jam di kedua perangkat.');
  }
  if (!NONCE_RE.test(String(payload.nonce || ''))) {
    return pesanGagal('KODE_NONCE', 'Kode pemulihan tidak memuat nomor unik yang valid.');
  }

  const sasaranNpsn = String(opsi.npsn || '').trim();
  const sasaranUser = String(opsi.username || '').trim().toLowerCase();
  /* Jenis sasaran yang diisi pengguna harus sama dengan yang tertulis di kode.
   * Tanpa ini, kode sekolah bisa "diarahkan" ke isian username dan sebaliknya. */
  if (npsn && sasaranUser) {
    return pesanGagal('KODE_SASARAN_BEDA', 'Kode ini untuk akun sekolah (NPSN), bukan untuk username.');
  }
  if (username && sasaranNpsn) {
    return pesanGagal('KODE_SASARAN_BEDA', 'Kode ini untuk akun admin (username), bukan untuk NPSN sekolah.');
  }
  if (npsn && sasaranNpsn && npsn !== sasaranNpsn) {
    return pesanGagal('KODE_NPSN_LAIN', 'Kode ini dibuat untuk NPSN ' + npsn + ', bukan NPSN ' + sasaranNpsn + '.');
  }
  if (username && sasaranUser && username !== sasaranUser) {
    return pesanGagal('KODE_USERNAME_LAIN', 'Kode ini dibuat untuk akun ' + username + ', bukan akun yang sedang Anda isi.');
  }

  return {
    ok: true,
    payload,
    expiresAt,
    sasaran: npsn ? { jenis: 'NPSN', nilai: npsn } : { jenis: 'USERNAME', nilai: username }
  };
}

module.exports = {
  CODE_PURPOSE,
  NONCE_RE,
  NPSN_RE,
  USERNAME_RE,
  TTL_DEFAULT_MS,
  TTL_MAKS_MS,
  signRecoveryCode,
  verifyRecoveryCode
};

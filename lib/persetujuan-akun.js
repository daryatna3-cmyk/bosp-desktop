'use strict';

/*
 * persetujuan-akun.js — pendaftaran akun sekolah harus disetujui Admin Kecamatan (luring).
 *
 * Keputusan pemilik 2026-12-01: penyetuju pendaftaran akun adalah **Admin Kecamatan**.
 * Admin itu bekerja di komputer lain, dan desktop tidak punya kanal daring di jalur
 * pendaftaran. Karena itu persetujuan dibuat sebagai kode bertanda tangan, pola yang
 * sama dengan kode PRO dan kode pemulihan akun:
 *
 *   1. Sekolah mengisi formulir. Aplikasi TIDAK membuat akun. Ia menyimpan satu baris
 *      `pendaftaran_menunggu` dan menampilkan KODE PENGAJUAN yang pendek, mis.
 *      `AJU-20233250-8KQ4M7XT` — dikirim ke Admin Kecamatan lewat WhatsApp.
 *   2. Admin menjalankan `scripts/buat-kode-persetujuan.js`, menempelkan kode pengajuan,
 *      dan menerima KODE PERSETUJUAN (base64url.payload + tanda tangan Ed25519).
 *   3. Sekolah menempelkan kode persetujuan di aplikasi. Aplikasi memeriksa tanda tangan
 *      dengan kunci PUBLIK yang tertanam, mencocokkan NPSN + nomor pengajuan dengan baris
 *      yang benar-benar dibuat perangkat ini, lalu membuat akun dan mengikat instalasi.
 *
 * Kenapa nomor pengajuan ada: kode persetujuan hanya berlaku untuk pengajuan yang benar
 * dibuat di perangkat itu. Kode yang disetujui untuk sekolah lain tidak bisa dipakai,
 * walaupun NPSN-nya kebetulan sama.
 *
 * Kunci: memakai pasangan kunci yang sudah dipercaya aplikasi (kunci PRO/pemulihan),
 * supaya tidak ada akar kepercayaan kedua yang harus disebar. Kode memuat `kecamatan`
 * supaya penandatanganan per kecamatan bisa ditambahkan tanpa mengubah bentuk kode.
 */

const crypto = require('crypto');
const { uraiKode, kunciPublik, b64urlEncode, b64urlDecode } = require('./pro-license');

const CODE_PURPOSE = 'ACCOUNT_APPROVAL';
const NPSN_RE = /^\d{6,12}$/;
/* Huruf yang mudah tertukar (I, O, 0, 1) sengaja dibuang: kode ini dibacakan lewat
 * telepon dan disalin dari WhatsApp. */
const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NOMOR_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
const PENGAJUAN_RE = /^AJU-(\d{6,12})-([ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8})$/;
const TTL_DEFAULT_MS = 14 * 24 * 60 * 60 * 1000;
const TTL_MAKS_MS = 90 * 24 * 60 * 60 * 1000;
const SELISIH_JAM_MS = 2 * 60 * 1000;

/* ── Kode aktivasi 8 karakter (arahan pemilik 2026-12-04) ─────────────────────
 * Kode bertanda tangan panjangnya 273 karakter — terlalu panjang untuk dibacakan
 * lewat telepon atau disalin dari WhatsApp. Kode aktivasi sekarang 8 karakter dari
 * ALFABET yang sama (tanpa I, O, 0, 1), jadi 32^8 ≈ 1,1 × 10^12 kemungkinan.
 *
 * Kode DITURUNKAN dari NPSN + rahasia di bawah, bukan disimpan dalam daftar:
 *   - selalu sama untuk NPSN yang sama, jadi Admin Kecamatan bisa membuat ulang
 *     kapan saja tanpa daftar tambahan dan tanpa kunci privat PRO;
 *   - hanya sah untuk NPSN yang tertulis di formulir, karena kodenya diturunkan
 *     dari NPSN itu;
 *   - berlaku selamanya (tidak ada `expiresAt`).
 *
 * Konsekuensi yang disengaja: rahasia ini ikut di dalam aplikasi, jadi kode 8
 * karakter tidak sekuat kode bertanda tangan Ed25519 — siapa pun yang membongkar
 * berkas aplikasi bisa menghitung kode untuk NPSN mana pun. Kode bertanda tangan
 * TETAP diterima dan tetap dipakai untuk persetujuan pengajuan AJU (yang mengikat
 * nomor pengajuan).
 *
 * RAHASIA_AKTIVASI JANGAN DIUBAH: mengubahnya membuat SEMUA kode 8 karakter yang
 * sudah beredar tidak sah lagi. */
const RAHASIA_AKTIVASI = Buffer.from('531748ec82d7e0060c62a8b15106d05516ca57e552a2be7c4cf7eb3807a295d9', 'hex');
const PANJANG_KODE_SINGKAT = 8;
const KODE_SINGKAT_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;

function pesanGagal(kodeAlasan, alasan) {
  return { ok: false, kodeAlasan, alasan };
}

/** Nomor pengajuan 8 karakter, tanpa huruf/angka yang mudah tertukar. */
function buatNomorPengajuan() {
  const bytes = crypto.randomBytes(8);
  let keluar = '';
  for (let i = 0; i < 8; i += 1) keluar += ALFABET[bytes[i] % ALFABET.length];
  return keluar;
}

/** Membersihkan kode 8 karakter: buang spasi/tanda hubung, jadikan huruf besar. */
function rapikanKodeSingkat(teks) {
  return String(teks == null ? '' : teks).toUpperCase().replace(/[^0-9A-Z]+/g, '');
}

/**
 * Kode aktivasi 8 karakter untuk satu NPSN. Permanen, dan selalu sama untuk NPSN
 * yang sama — menghitung ulang tidak pernah menghasilkan kode berbeda.
 */
function buatKodeAktivasi(npsn) {
  const n = String(npsn == null ? '' : npsn).replace(/\D/g, '');
  if (!NPSN_RE.test(n)) throw new Error('NPSN harus 6–12 angka.');
  const sidik = crypto.createHmac('sha256', RAHASIA_AKTIVASI)
    .update('AKTIVASI-' + PANJANG_KODE_SINGKAT + '|' + n, 'utf8')
    .digest();
  let keluar = '';
  /* 32 membagi 256 tanpa sisa, jadi `% 32` tidak berat sebelah. */
  for (let i = 0; i < PANJANG_KODE_SINGKAT; i += 1) keluar += ALFABET[sidik[i] % ALFABET.length];
  return keluar;
}

/** true bila kode 8 karakter memang kode aktivasi NPSN itu. */
function periksaKodeAktivasi(kode, npsn) {
  const bersih = rapikanKodeSingkat(kode);
  if (!KODE_SINGKAT_RE.test(bersih)) return false;
  let benar;
  try { benar = buatKodeAktivasi(npsn); } catch (_) { return false; }
  const a = Buffer.from(bersih, 'utf8');
  const b = Buffer.from(benar, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Kode yang dikirim sekolah ke Admin Kecamatan. Pendek, bisa diketik ulang. */
function formatKodePengajuan(npsn, nomor) {
  const n = String(npsn || '').replace(/\D/g, '');
  const m = String(nomor || '').toUpperCase();
  if (!NPSN_RE.test(n)) throw new Error('NPSN harus 6–12 angka.');
  if (!NOMOR_RE.test(m)) throw new Error('Nomor pengajuan tidak valid.');
  return 'AJU-' + n + '-' + m;
}

/** Membaca kembali kode pengajuan. Toleran terhadap spasi, huruf kecil, dan garis miring. */
function uraiKodePengajuan(teks) {
  const bersih = String(teks || '').trim().toUpperCase().replace(/[\s/]+/g, '-');
  if (!bersih) return pesanGagal('PENGAJUAN_KOSONG', 'Kode pengajuan belum diisi.');
  const cocok = bersih.match(PENGAJUAN_RE);
  if (!cocok) {
    return pesanGagal('PENGAJUAN_TIDAK_VALID', 'Kode pengajuan tidak dikenali. Bentuknya AJU-<NPSN>-<8 karakter>, mis. AJU-20233250-8KQ4M7XT.');
  }
  return { ok: true, npsn: cocok[1], nomor: cocok[2], kode: 'AJU-' + cocok[1] + '-' + cocok[2] };
}

/**
 * Membuat kode persetujuan. Hanya dijalankan di alat admin (memegang kunci privat).
 * @param {{npsn:string, nomor:string, kecamatan?:string, issuedAt?:number, expiresAt?:number}} data
 * @param {string|Buffer|import('crypto').KeyObject} privateKey
 */
function signKodePersetujuan(data = {}, privateKey) {
  const npsn = String(data.npsn || '').replace(/\D/g, '');
  const nomor = String(data.nomor || '').trim().toUpperCase();
  const kecamatan = String(data.kecamatan || '').trim();
  /* `permanen: true` → kode berlaku selamanya (arahan pemilik 2026-12-04). Yang
   * ditandatangani tetap `expiresAt = issuedAt + 90 hari` supaya kode ini MASIH
   * diterima aplikasi versi lama (3.0.15) yang belum mengenal penanda `permanen`;
   * versi baru membaca penanda itu dan tidak pernah menolaknya karena kedaluwarsa. */
  const permanen = data.permanen === true;
  const issuedAt = Number(data.issuedAt || Date.now());
  const expiresAt = Number(data.expiresAt || issuedAt + (permanen ? TTL_MAKS_MS : TTL_DEFAULT_MS));

  if (!NPSN_RE.test(npsn)) throw new Error('NPSN harus 6–12 angka.');
  /* Nomor pengajuan kini OPSIONAL. Arahan pemilik 2026-12-03: Admin Kecamatan
   * cukup memasukkan NPSN untuk membuat kode aktivasi, tanpa sekolah lebih dulu
   * mengirim kode pengajuan. Kode tanpa nomor hanya berlaku untuk NPSN yang
   * tertulis di dalamnya — tanda tangan mengikat NPSN, jadi tetap tidak bisa
   * dipakai sekolah lain. */
  if (nomor && !NOMOR_RE.test(nomor)) throw new Error('Nomor pengajuan tidak valid.');
  if (!privateKey) throw new Error('Kunci privat persetujuan tidak tersedia.');
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt) || expiresAt <= issuedAt) {
    throw new Error('Masa berlaku kode persetujuan tidak valid.');
  }
  if (expiresAt - issuedAt > TTL_MAKS_MS) throw new Error('Masa berlaku kode persetujuan melebihi 90 hari.');

  const isi = { v: 1, purpose: CODE_PURPOSE, npsn, issuedAt, expiresAt };
  if (permanen) isi.permanen = true;
  if (nomor) isi.nomor = nomor;
  /* Penanda supaya kode aktivasi per-NPSN bisa dibedakan dari kode persetujuan
   * pengajuan saat ditelusuri di riwayat alat admin. */
  if (!nomor) isi.aktivasi = 'NPSN';
  if (kecamatan) isi.kecamatan = kecamatan;

  const bytes = Buffer.from(JSON.stringify(isi), 'utf8');
  const tandaTangan = crypto.sign(null, bytes, privateKey);
  return b64urlEncode(bytes) + '.' + b64urlEncode(tandaTangan);
}

/**
 * Kode aktivasi pendaftaran: cukup NPSN, tanpa nomor pengajuan.
 *
 * Dipakai alur baru 2026-12-03 — sekolah tidak lagi mengirim kode AJU lebih dulu;
 * Admin Kecamatan mengetik NPSN di alat admin, lalu sekolah menempelkan kodenya
 * di bilah "Kode Aktivasi" pada formulir pendaftaran.
 */
function signKodeAktivasi(data = {}, privateKey) {
  return signKodePersetujuan({ ...data, nomor: '' }, privateKey);
}

/**
 * Memeriksa kode persetujuan. `nomor` dan `npsn` wajib berasal dari baris pengajuan
 * yang tersimpan di perangkat ini — bukan dari isian pengguna.
 */
function verifyKodePersetujuan(kode, opsi = {}) {
  const bersih = String(kode || '').trim().replace(/\s+/g, '');
  if (!bersih) return pesanGagal('KODE_KOSONG', 'Kode persetujuan belum diisi.');

  /* Kode aktivasi 8 karakter (arahan pemilik 2026-12-04). Diperiksa lebih dulu
   * karena bentuknya tidak bertanda tangan; NPSN wajib ikut supaya kode sekolah
   * lain tidak bisa dipakai. Kode panjang bertanda tangan tetap diterima di bawah. */
  const pendek = rapikanKodeSingkat(bersih);
  if (KODE_SINGKAT_RE.test(pendek)) {
    const sasaran = String(opsi.npsn || '').replace(/\D/g, '');
    if (!NPSN_RE.test(sasaran)) {
      return pesanGagal('KODE_NPSN_KOSONG', 'Kode aktivasi 8 karakter hanya bisa diperiksa setelah NPSN diisi. Isi NPSN dulu, lalu tempel kodenya.');
    }
    if (!periksaKodeAktivasi(pendek, sasaran)) {
      return pesanGagal('KODE_AKTIVASI_SALAH', 'Kode aktivasi tidak cocok untuk NPSN ' + sasaran + '. Periksa kembali 8 karakternya (tanpa huruf I, O, angka 0 dan 1).');
    }
    return {
      ok: true,
      payload: { permanen: true, singkat: true, npsn: sasaran },
      npsn: sasaran,
      nomor: '',
      kecamatan: '',
      expiresAt: null,
      permanen: true,
      singkat: true,
      sisaHari: null
    };
  }

  const urai = uraiKode(bersih);
  if (!urai) return pesanGagal('KODE_TIDAK_VALID', 'Kode persetujuan tidak dikenali. Periksa kembali penulisannya.');

  let sah = false;
  try {
    sah = crypto.verify(null, urai.teksPayload, opsi.kunciPublik || kunciPublik(), b64urlDecode(urai.tandaTangan));
  } catch (_) {
    sah = false;
  }
  if (!sah) return pesanGagal('KODE_TIDAK_SAH', 'Kode persetujuan tidak sah (tanda tangan tidak cocok).');

  const payload = urai.payload || {};
  if (Number(payload.v) !== 1) return pesanGagal('KODE_VERSI', 'Versi kode persetujuan tidak dikenal.');
  if (payload.purpose !== CODE_PURPOSE) {
    return pesanGagal('KODE_TUJUAN', 'Kode ini bukan kode persetujuan pendaftaran akun.');
  }

  const npsn = String(payload.npsn || '').replace(/\D/g, '');
  const nomor = String(payload.nomor || '').toUpperCase();
  if (!NPSN_RE.test(npsn)) return pesanGagal('KODE_NPSN', 'Kode persetujuan memuat NPSN yang tidak valid.');
  /* Kode aktivasi baru tidak memuat nomor pengajuan; nomor yang ADA tetap harus sah. */
  if (nomor && !NOMOR_RE.test(nomor)) return pesanGagal('KODE_NOMOR', 'Kode persetujuan tidak memuat nomor pengajuan yang valid.');

  const sekarang = opsi.sekarang instanceof Date ? opsi.sekarang.getTime() : Number(opsi.sekarang || Date.now());
  const issuedAt = Number(payload.issuedAt);
  const expiresAt = Number(payload.expiresAt);
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt)) {
    return pesanGagal('KODE_WAKTU', 'Kode persetujuan tidak memuat waktu berlaku.');
  }
  /* Kode aktivasi permanen: waktu berlaku tidak pernah ditolak. */
  const permanen = payload.permanen === true;
  if (!permanen && expiresAt <= sekarang) {
    return pesanGagal('KODE_KEDALUWARSA', 'Kode persetujuan sudah kedaluwarsa. Minta kode baru ke Admin Kecamatan.');
  }
  if (!permanen && expiresAt - issuedAt > TTL_MAKS_MS) return pesanGagal('KODE_MASA_BERLAKU', 'Masa berlaku kode persetujuan tidak wajar.');
  if (issuedAt > sekarang + SELISIH_JAM_MS) {
    return pesanGagal('KODE_WAKTU_TERBIT', 'Waktu terbit kode persetujuan tidak wajar. Periksa jam di kedua perangkat.');
  }

  const sasaranNpsn = String(opsi.npsn || '').replace(/\D/g, '');
  const sasaranNomor = String(opsi.nomor || '').toUpperCase();
  if (sasaranNpsn && npsn !== sasaranNpsn) {
    return pesanGagal('KODE_NPSN_LAIN', 'Kode ini dibuat untuk NPSN ' + npsn + ', bukan NPSN ' + sasaranNpsn + '.');
  }
  if (sasaranNomor && nomor !== sasaranNomor) {
    return pesanGagal('KODE_PENGAJUAN_LAIN', 'Kode ini disetujui untuk pengajuan lain. Salin ulang kode pengajuan di perangkat ini dan minta persetujuan baru.');
  }

  return {
    ok: true,
    payload,
    npsn,
    nomor,
    kecamatan: String(payload.kecamatan || ''),
    expiresAt,
    permanen,
    sisaHari: permanen ? null : Math.max(0, Math.floor((expiresAt - sekarang) / (24 * 60 * 60 * 1000)))
  };
}

module.exports = {
  CODE_PURPOSE,
  ALFABET,
  NOMOR_RE,
  NPSN_RE,
  TTL_DEFAULT_MS,
  TTL_MAKS_MS,
  PANJANG_KODE_SINGKAT,
  KODE_SINGKAT_RE,
  rapikanKodeSingkat,
  buatKodeAktivasi,
  periksaKodeAktivasi,
  buatNomorPengajuan,
  formatKodePengajuan,
  uraiKodePengajuan,
  signKodePersetujuan,
  signKodeAktivasi,
  verifyKodePersetujuan
};

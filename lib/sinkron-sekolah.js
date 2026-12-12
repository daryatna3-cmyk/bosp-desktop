/* SINKRON SEKOLAH — sisi aplikasi desktop.
 *
 * Kenapa modul ini terpisah dari lib/supabase.js:
 * lib/supabase.js memakai SERVICE_ROLE (kunci yang tidak boleh ikut terpasang di
 * komputer sekolah). Modul ini hanya memegang kunci anon + satu token perangkat,
 * jadi aman ikut dipasang.
 *
 * ALUR (dan kenapa begitu):
 *  1. Sekolah mendaftar seperti biasa — kode aktivasi 8 karakter diperiksa LURING
 *     oleh lib/persetujuan-akun.js. Tidak ada satu baris pun di sini yang ikut
 *     campur, jadi catatan pemilik tentang "sekolah mana yang sudah mendaftar"
 *     tetap utuh, dan aplikasi tetap tidak bisa dipakai orang tanpa kode.
 *  2. Setelah punya akun, sekolah menekan "Aktifkan sinkron" sekali. Kode yang
 *     sama dikirim ke Edge Function sebagai TIKET, ditukar dengan token perangkat
 *     32 byte. Kode tidak disimpan; token disimpan terenkripsi di mesin ini.
 *  3. Tombol "Kirim ke admin" memakai token itu. school_id diambil server dari
 *     token, bukan dari aplikasi — jadi satu sekolah tidak bisa menulis data
 *     sekolah lain walaupun aplikasinya dibongkar.
 *
 * Token disimpan dengan kunci perangkat yang sama dengan kredensial-lokal
 * (%APPDATA%\BOSP\data\kunci-kredensial.bin). Kalau berkas kunci itu hilang,
 * token dianggap hilang dan sekolah tinggal aktivasi ulang — tidak ada data yang
 * ikut hilang karena data tetap ada di bosp.db lokal.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const appPaths = require('./app-paths');

const FILE_KUNCI_PERANGKAT = path.join(appPaths.DATA_DIR, 'kunci-kredensial.bin');
const FILE_TOKEN = path.join(appPaths.DATA_DIR, 'sinkron-sekolah.bin');
const FILE_CONFIG = path.join(__dirname, '..', 'config', 'supabase-publik.json');

const PANJANG_KODE = 8;
const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BATAS_WAKTU_MS = 60000;

/* ── kunci perangkat + enkripsi token ─────────────────────────────────────── */

function kunciPerangkat() {
  try {
    const isi = fs.readFileSync(FILE_KUNCI_PERANGKAT);
    if (isi.length === 32) return isi;
  } catch (_) { /* belum ada, buat di bawah */ }
  fs.mkdirSync(path.dirname(FILE_KUNCI_PERANGKAT), { recursive: true });
  const baru = crypto.randomBytes(32);
  fs.writeFileSync(FILE_KUNCI_PERANGKAT, baru, { mode: 0o600 });
  return baru;
}

function enkripsi(teks) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', kunciPerangkat(), iv);
  const isi = Buffer.concat([cipher.update(String(teks), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), isi.toString('base64')].join(':');
}

function dekripsi(blob) {
  const bagian = String(blob || '').split(':');
  if (bagian.length !== 4 || bagian[0] !== 'v1') throw new Error('Format token tersimpan tidak dikenal.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', kunciPerangkat(), Buffer.from(bagian[1], 'base64'));
  decipher.setAuthTag(Buffer.from(bagian[2], 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(bagian[3], 'base64')), decipher.final()]).toString('utf8');
}

/* ── konfigurasi publik ───────────────────────────────────────────────────── */

function konfigurasi() {
  let isi;
  try {
    isi = JSON.parse(fs.readFileSync(FILE_CONFIG, 'utf8'));
  } catch (_) {
    throw new Error('config/supabase-publik.json tidak terbaca.');
  }
  const url = String(isi.url || '').replace(/\/+$/, '');
  const anonKey = String(isi.anonKey || '').trim();
  if (!url || !anonKey) throw new Error('config/supabase-publik.json belum lengkap (url / anonKey).');
  return { url, anonKey };
}

/** Nama mesin, hanya untuk membedakan perangkat di rekap admin. */
function sidikPerangkat() {
  try {
    return String(require('os').hostname() || '').slice(0, 60) || null;
  } catch (_) {
    return null;
  }
}

/* ── panggilan HTTP ───────────────────────────────────────────────────────── */

async function panggilFungsi(nama, badan) {
  const { url, anonKey } = konfigurasi();
  const pembatal = new AbortController();
  const jam = setTimeout(() => pembatal.abort(), BATAS_WAKTU_MS);
  let res;
  try {
    res = await fetch(url + '/functions/v1/' + nama, {
      method: 'POST',
      signal: pembatal.signal,
      headers: {
        apikey: anonKey,
        Authorization: 'Bearer ' + anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(badan || {}),
    });
  } catch (e) {
    clearTimeout(jam);
    if (e && e.name === 'AbortError') {
      throw new Error('Server tidak menjawab dalam 60 detik. Periksa koneksi internet.');
    }
    throw new Error('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : 'gagal jaringan'));
  }
  clearTimeout(jam);

  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = null; }

  if (!isi || typeof isi !== 'object') {
    /* 404 di jalur /functions/v1 biasanya berarti function belum di-deploy. */
    if (res.status === 404) {
      throw new Error('Fungsi "' + nama + '" belum ada di server. Deploy dulu dengan supabase functions deploy ' + nama + '.');
    }
    throw new Error('Jawaban server tidak dikenali (HTTP ' + res.status + ').');
  }
  if (!res.ok || isi.ok === false) {
    const pesan = String(isi.alasan || isi.message || 'Permintaan ditolak server.');
    const galat = new Error(pesan);
    galat.kodeAlasan = isi.kodeAlasan || null;
    galat.status = res.status;
    throw galat;
  }
  return isi;
}

/* ── token tersimpan ──────────────────────────────────────────────────────── */

function bacaToken() {
  let mentah;
  try {
    mentah = fs.readFileSync(FILE_TOKEN, 'utf8');
  } catch (_) {
    return null;
  }
  try {
    const isi = JSON.parse(dekripsi(mentah));
    if (!isi || typeof isi.token !== 'string' || !isi.token) return null;
    return isi;
  } catch (_) {
    /* Kunci perangkat berubah / berkas rusak: anggap belum aktivasi, jangan
     * menebak-nebak. Berkasnya dibiarkan supaya tidak menghapus bukti. */
    return null;
  }
}

function simpanToken(data) {
  fs.mkdirSync(path.dirname(FILE_TOKEN), { recursive: true });
  fs.writeFileSync(FILE_TOKEN, enkripsi(JSON.stringify(data)), { mode: 0o600 });
}

function lupakanToken() {
  try { fs.unlinkSync(FILE_TOKEN); } catch (_) { /* sudah tidak ada */ }
}

/* ── API publik ───────────────────────────────────────────────────────────── */

/**
 * Menukar kode aktivasi 8 karakter dengan token perangkat.
 * Kode TIDAK disimpan di mana pun. Mengembalikan status perangkat.
 *
 * `penanda` (opsional) ditempel di depan sidik perangkat. Dipakai akun admin:
 * laptopnya didaftarkan memakai kode aktivasi sekolah, dan penanda "ADMIN:<user>"
 * membuat kecamatan melihat di alat-pro bahwa baris itu laptop admin — bukan
 * laptop sekolah — sebelum menyetujuinya.
 */
async function aktifkan({ npsn, kode, namaSekolah = null, penanda = null } = {}) {
  const n = String(npsn == null ? '' : npsn).replace(/\D/g, '');
  if (!/^\d{6,12}$/.test(n)) throw new Error('NPSN harus 6–12 angka.');

  const k = String(kode == null ? '' : kode).toUpperCase().replace(/[^0-9A-Z]+/g, '');
  if (!new RegExp('^[' + ALFABET + ']{' + PANJANG_KODE + '}$').test(k)) {
    throw new Error('Kode aktivasi harus 8 karakter (tanpa huruf I, O, angka 0 dan 1).');
  }

  const hasil = await panggilFungsi('aktivasi-sekolah', {
    aksi: 'daftar',
    npsn: n,
    kode: k,
    sidik: (penanda ? String(penanda) + '|' : '') + sidikPerangkat(),
  });

  simpanToken({
    token: String(hasil.token),
    npsn: String(hasil.npsn || n),
    namaSekolah: String(hasil.nama_sekolah || namaSekolah || ''),
    status: String(hasil.status || 'MENUNGGU'),
    disimpanPada: new Date().toISOString(),
  });

  return {
    ok: true,
    status: String(hasil.status || 'MENUNGGU'),
    npsn: String(hasil.npsn || n),
    namaSekolah: String(hasil.nama_sekolah || namaSekolah || ''),
    catatan: String(hasil.catatan || ''),
  };
}

/** Keadaan lokal tanpa menghubungi server. */
function status() {
  const data = bacaToken();
  if (!data) {
    return { aktif: false, terdaftar: false, status: null, npsn: null, namaSekolah: null, disimpanPada: null };
  }
  return {
    aktif: data.status === 'AKTIF',
    terdaftar: true,
    status: data.status,
    npsn: data.npsn,
    namaSekolah: data.namaSekolah,
    disimpanPada: data.disimpanPada,
  };
}

/** Token perangkat dalam bentuk asli (hanya untuk dipakai di mesin ini).
 *
 *  Dipakai jalur musik lewat Worker: laptop membawa token ini ke Worker, bukan
 *  kunci Google. Tidak pernah dikirim ke halaman web. */
function tokenPerangkat() {
  const data = bacaToken();
  if (!data || !data.token) return null;
  return { token: String(data.token), npsn: String(data.npsn || ''), status: String(data.status || '') };
}

/**
 * Menanyakan status perangkat ke server (mis. setelah admin menyetujui).
 * Kalau token sudah dicabut, token lokal dihapus supaya tidak dipakai lagi.
 */
async function segarkanStatus() {
  const data = bacaToken();
  if (!data) return status();

  let hasil;
  try {
    hasil = await panggilFungsi('sinkron-sekolah', {
      token: data.token,
      hanyaStatus: true,
    });
  } catch (e) {
    /* Server tidak mengenali token ini lagi (sudah dicabut / basis data server
     * direset). Berhenti memakainya, dan JANGAN menulis ulang berkasnya. */
    if (e && e.kodeAlasan === 'TOKEN_TIDAK_DIKENAL') {
      lupakanToken();
      return status();
    }
    throw e;
  }

  const baru = String(hasil.status || data.status);
  simpanToken({ ...data, status: baru });
  return status();
}

/**
 * Mengirim BKU/BHP ke server. `school_id` tidak pernah dikirim — server
 * mengambilnya dari token.
 */
async function kirim({ tahun, semester, bku = [], bhp = [], sumber = {} } = {}) {
  const data = bacaToken();
  if (!data) throw new Error('Perangkat belum diaktifkan. Aktifkan sinkron dulu dengan kode aktivasi.');

  const t = Number(tahun);
  const s = Number(semester);
  if (!Number.isInteger(t) || t < 2000 || t > 2100) throw new Error('Tahun anggaran tidak sah.');
  if (s !== 1 && s !== 2) throw new Error('Semester harus 1 atau 2.');

  const barisBku = Array.isArray(bku) ? bku : [];
  const barisBhp = Array.isArray(bhp) ? bhp : [];
  /* Penjaga terakhir: server juga menolak, tapi lebih baik berhenti di sini
   * daripada mengirim permintaan yang pasti ditolak. */
  if (!barisBku.length && !barisBhp.length) {
    throw new Error('Tidak ada baris untuk dikirim. Pastikan BKU/BHP sudah terisi.');
  }

  const hasil = await panggilFungsi('sinkron-sekolah', {
    token: data.token,
    tahun: t,
    semester: s,
    bku: barisBku,
    bhp: barisBhp,
    sumber,
  });

  return {
    ok: true,
    npsn: String(hasil.npsn || data.npsn),
    periode: hasil.periode || { tahun: t, semester: s },
    ditulis: hasil.ditulis || {},
    catatan: String(hasil.catatan || ''),
  };
}

/* Konfigurasi musik Drive untuk perangkat ini.
 *
 * Hanya bisa diambil perangkat yang sudah AKTIF. Server yang memutuskan, bukan
 * aplikasi: token perangkat dikirim apa adanya, dan Edge Function menolak kalau
 * statusnya masih MENUNGGU atau sudah DICABUT. Kuncinya tidak pernah disimpan
 * di repo maupun installer — hanya hidup sebagai secret di Supabase. */
async function konfigurasiMusik({ token = null } = {}) {
  const pakai = String(token || (bacaToken() || {}).token || '').trim();
  if (!pakai) {
    const galat = new Error('Perangkat ini belum diaktifkan.');
    galat.kodeAlasan = 'BELUM_AKTIF';
    throw galat;
  }
  const hasil = await panggilFungsi('aktivasi-sekolah', { aksi: 'konfigurasi-musik', token: pakai });
  const kunci = hasil && hasil.kunci;
  if (!kunci || typeof kunci !== 'object') {
    const galat = new Error('Server tidak mengirim konfigurasi musik.');
    galat.kodeAlasan = 'KONFIGURASI_KOSONG';
    throw galat;
  }
  return { kunci, folderIds: Array.isArray(hasil.folder_ids) ? hasil.folder_ids : [] };
}

module.exports = {
  aktifkan,
  status,
  tokenPerangkat,
  segarkanStatus,
  kirim,
  lupakanToken,
  konfigurasiMusik,
  /* dipakai pengujian */
  _enkripsi: enkripsi,
  _dekripsi: dekripsi,
};

'use strict';

/**
 * PENYIMPANAN KWITANSI — SENGAJA TERPISAH DARI SUPABASE.
 *
 * KENAPA TERPISAH (arahan pemilik, 2026-09-23):
 *  - Data yang masuk Supabase adalah hasil tombol "sinkron" di tab BKU, dan itu
 *    hanya boleh **sekali** per periode supaya rekapan admin tidak kacau.
 *  - Kalau kwitansi ikut menulis ke sana, sekolah jadi wajib sinkron setiap kali
 *    membuat kwitansi → rekapan admin rusak.
 *  - Karena itu kwitansi disimpan di **berkas sendiri** lewat tombol simpan pada
 *    halaman kwitansi. Tidak menyentuh tabel `bku` maupun dataset.
 *
 * BENTUK BERKAS (per sekolah, supaya satu berkas rusak tidak mematikan yang lain):
 *   data/kwitansi/<npsn>.json     → { version, npsn, logo, counter, kwitansi: [...] }
 *   data/kwitansi/logo/<npsn>.<ext> → berkas logo yang diunggah sekolah
 *
 * Berkas ini ditulis dengan izin 0600 dan aman saat gagal: kegagalan menulis TIDAK
 * pernah menjatuhkan aplikasi, hanya diperingatkan sekali.
 */

const fs = require('fs');
const path = require('path');

const FILE_VERSION = 1;

const DATA_DIR = process.env.BOSP_DATA_DIR
  ? path.resolve(process.env.BOSP_DATA_DIR)
  : path.join(__dirname, '..', 'data');
const AKAR = process.env.BOSP_KWITANSI_DIR
  ? path.resolve(process.env.BOSP_KWITANSI_DIR)
  : path.join(DATA_DIR, 'kwitansi');
const DIREKTORI_LOGO = path.join(AKAR, 'logo');

const MIME_LOGO = Object.freeze({
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp'
});
const MAKS_LOGO_BYTE = 2 * 1024 * 1024; // 2 MB — cukup untuk logo sekolah

let _diperingatkan = false;
function peringatan(pesan, error) {
  if (_diperingatkan) return;
  _diperingatkan = true;
  console.warn(`[kwitansi-store] ${pesan}${error ? ` — ${error.message}` : ''}`);
}

/**
 * NPSN hanya boleh angka: dipakai sebagai nama berkas, jadi ini sekaligus
 * penjaga agar tidak ada yang bisa keluar dari folder data lewat `../`.
 */
function npsnSah(npsn) {
  const teks = String(npsn == null ? '' : npsn).trim();
  if (!/^\d{6,12}$/.test(teks)) {
    const error = new Error('NPSN tidak sah — harus 6-12 angka.');
    error.status = 400;
    error.code = 'KWITANSI_NPSN_INVALID';
    throw error;
  }
  return teks;
}

function berkasSekolah(npsn) {
  return path.join(AKAR, `${npsnSah(npsn)}.json`);
}

function kosongkan(npsn) {
  return { version: FILE_VERSION, npsn: String(npsn), logo: null, counter: {}, kwitansi: [], updatedAt: null };
}

/** Baca berkas kwitansi satu sekolah. Berkas rusak/hilang → mulai kosong, bukan gagal. */
function baca(npsn) {
  const berkas = berkasSekolah(npsn);
  try {
    if (!fs.existsSync(berkas)) return kosongkan(npsn);
    const mentah = fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, '');
    const isi = JSON.parse(mentah);
    if (!isi || typeof isi !== 'object') return kosongkan(npsn);
    return {
      version: FILE_VERSION,
      npsn: String(npsn),
      logo: isi.logo && isi.logo.file ? isi.logo : null,
      counter: isi.counter && typeof isi.counter === 'object' ? isi.counter : {},
      kwitansi: Array.isArray(isi.kwitansi) ? isi.kwitansi : [],
      updatedAt: isi.updatedAt || null
    };
  } catch (error) {
    peringatan(`berkas kwitansi tidak terbaca — dimulai kosong (${berkas})`, error);
    return kosongkan(npsn);
  }
}

/** Tulis atomik: tulis ke .tmp lalu ganti nama, supaya berkas tidak pernah setengah jadi. */
function tulis(npsn, isi) {
  const berkas = berkasSekolah(npsn);
  const keluaran = { ...isi, version: FILE_VERSION, npsn: String(npsn), updatedAt: new Date().toISOString() };
  try {
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    const tmp = `${berkas}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(keluaran), { mode: 0o600 });
    fs.renameSync(tmp, berkas);
    try { fs.chmodSync(berkas, 0o600); } catch { /* Windows tidak selalu mendukung */ }
    return keluaran;
  } catch (error) {
    peringatan(`gagal menulis kwitansi ke diska (${berkas})`, error);
    const gagal = new Error('Kwitansi belum bisa disimpan ke diska. Coba lagi.');
    gagal.status = 500;
    gagal.code = 'KWITANSI_WRITE_FAILED';
    throw gagal;
  }
}

function idBaru(npsn) {
  const acak = Math.random().toString(36).slice(2, 8);
  return `KWI-${npsn}-${Date.now().toString(36)}-${acak}`;
}

function ringkas(butir) {
  return {
    id: butir.id,
    nomor: butir.nomor,
    mode: butir.mode,
    modeLabel: butir.modeLabel,
    total: butir.total,
    totalTeks: butir.totalTeks,
    terbilang: butir.terbilang,
    untukPembayaran: butir.untukPembayaran,
    kodeRekening: butir.kodeRekening,
    kodeKegiatan: butir.kodeKegiatan,
    tanggalBayar: butir.tanggalBayar,
    jumlahBaris: butir.jumlahBaris,
    createdAt: butir.createdAt,
    updatedAt: butir.updatedAt
  };
}

/** Daftar kwitansi tersimpan, terbaru di atas. */
function daftar(npsn) {
  return baca(npsn).kwitansi
    .map(ringkas)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

function ambil(npsn, id) {
  const cari = String(id == null ? '' : id).trim();
  if (!cari) return null;
  return baca(npsn).kwitansi.find(butir => butir.id === cari) || null;
}

/** Semua nomor yang sudah dipakai — dasar usulan nomor berikutnya. */
function nomorTerpakai(npsn) {
  return baca(npsn).kwitansi.map(butir => butir.nomor).filter(Boolean);
}

/**
 * Simpan kwitansi (tombol "Simpan"). Tanpa `id` → butir baru; dengan `id` → perbarui.
 * @returns {{ butir: object, ringkasan: object, baru: boolean }}
 */
function simpan(npsn, kwitansi, opsi = {}) {
  const isi = baca(npsn);
  const sekarang = new Date().toISOString();
  const id = String(opsi.id || kwitansi.id || '').trim();
  const indeks = id ? isi.kwitansi.findIndex(butir => butir.id === id) : -1;

  const butir = {
    ...kwitansi,
    id: indeks >= 0 ? id : idBaru(npsnSah(npsn)),
    createdAt: indeks >= 0 ? isi.kwitansi[indeks].createdAt : sekarang,
    updatedAt: sekarang
  };

  if (indeks >= 0) isi.kwitansi[indeks] = butir;
  else isi.kwitansi.push(butir);

  // Penghitung awalan nomor — supaya usulan nomor tidak menyusut saat butir dihapus.
  const cocok = /^(.*?)(\d+)$/.exec(String(butir.nomor || '').trim());
  if (cocok) {
    const awalan = cocok[1];
    const urutan = Number(cocok[2]);
    if (Number.isFinite(urutan) && urutan > Number(isi.counter[awalan] || 0)) isi.counter[awalan] = urutan;
  }

  tulis(npsn, isi);
  return { butir, ringkasan: ringkas(butir), baru: indeks < 0 };
}

function hapus(npsn, id) {
  const cari = String(id == null ? '' : id).trim();
  const isi = baca(npsn);
  const sebelum = isi.kwitansi.length;
  isi.kwitansi = isi.kwitansi.filter(butir => butir.id !== cari);
  if (isi.kwitansi.length === sebelum) return false;
  tulis(npsn, isi);
  return true;
}

/**
 * Simpan logo sekolah yang diunggah. Logo diperlukan karena pemilik tidak punya
 * logo per sekolah — jadi sekolah mengunggahnya sendiri dari halaman kwitansi.
 */
function simpanLogo(npsn, buffer, mime) {
  const jenis = String(mime || '').toLowerCase().trim();
  const ext = MIME_LOGO[jenis];
  if (!ext) {
    const error = new Error('Logo harus PNG, JPG, atau WEBP.');
    error.status = 400;
    error.code = 'KWITANSI_LOGO_TYPE';
    throw error;
  }
  if (!buffer || !buffer.length) {
    const error = new Error('Berkas logo kosong.');
    error.status = 400;
    error.code = 'KWITANSI_LOGO_EMPTY';
    throw error;
  }
  if (buffer.length > MAKS_LOGO_BYTE) {
    const error = new Error('Logo terlalu besar — maksimal 2 MB.');
    error.status = 400;
    error.code = 'KWITANSI_LOGO_SIZE';
    throw error;
  }

  const isi = baca(npsn);
  // Satu logo per sekolah: yang lama dibuang supaya tidak menumpuk di diska.
  if (isi.logo && isi.logo.file) {
    try { fs.unlinkSync(path.join(DIREKTORI_LOGO, isi.logo.file)); } catch { /* sudah tidak ada */ }
  }

  const berkas = `${npsnSah(npsn)}.${ext}`;
  try {
    fs.mkdirSync(DIREKTORI_LOGO, { recursive: true });
    const tmp = path.join(DIREKTORI_LOGO, `${berkas}.tmp`);
    fs.writeFileSync(tmp, buffer, { mode: 0o600 });
    fs.renameSync(tmp, path.join(DIREKTORI_LOGO, berkas));
  } catch (error) {
    peringatan(`gagal menulis logo (${berkas})`, error);
    const gagal = new Error('Logo belum bisa disimpan. Coba lagi.');
    gagal.status = 500;
    gagal.code = 'KWITANSI_LOGO_WRITE_FAILED';
    throw gagal;
  }

  isi.logo = { file: berkas, mime: jenis, byte: buffer.length, uploadedAt: new Date().toISOString() };
  tulis(npsn, isi);
  return isi.logo;
}

function ambilLogo(npsn) {
  const isi = baca(npsn);
  if (!isi.logo || !isi.logo.file) return null;
  const berkas = path.join(DIREKTORI_LOGO, isi.logo.file);
  try {
    if (!fs.existsSync(berkas)) return null;
    return { buffer: fs.readFileSync(berkas), mime: isi.logo.mime || 'image/png', meta: isi.logo };
  } catch (error) {
    peringatan(`gagal membaca logo (${berkas})`, error);
    return null;
  }
}

function hapusLogo(npsn) {
  const isi = baca(npsn);
  if (!isi.logo) return false;
  try { fs.unlinkSync(path.join(DIREKTORI_LOGO, isi.logo.file)); } catch { /* sudah tidak ada */ }
  isi.logo = null;
  tulis(npsn, isi);
  return true;
}

module.exports = {
  AKAR,
  DIREKTORI_LOGO,
  MAKS_LOGO_BYTE,
  MIME_LOGO,
  npsnSah,
  baca,
  daftar,
  ambil,
  simpan,
  hapus,
  nomorTerpakai,
  simpanLogo,
  ambilLogo,
  hapusLogo
};

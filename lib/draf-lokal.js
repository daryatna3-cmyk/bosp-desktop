'use strict';

/*
 * draf-lokal.js — menyimpan hasil uraian sebagai DRAF, TERPISAH dari tabel
 * dataset yang sudah disinkronkan.
 *
 * Kenapa terpisah, bukan baris berstatus DRAFT di transaction_datasets?
 *   replaceTransactionDataset() (lib/db-local.js) selalu menulis status SYNCED —
 *   sudah diuji: status DRAFT yang dikirim diabaikan. Fungsi itu dipakai bersama
 *   oleh impor paket, penerusan admin, dan riwayat admin, jadi mengubahnya
 *   berisiko. Draf juga memang belum "dataset terkirim": ia belum boleh terlihat
 *   admin, belum boleh diteruskan, dan belum boleh dikunci.
 *
 * Isi berkas draf hanya BARIS hasil uraian + metadata. Berkas PDF aslinya tidak
 * pernah disalin, disimpan, atau dikirim — hanya dibaca lalu dilepas.
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('./app-paths');

function akarDraf() {
  const dasar = process.env.BOSP_DATA_DIR || appPaths.DATA_DIR;
  return path.join(dasar, 'draf');
}

function aman(nilai) {
  return String(nilai == null ? '' : nilai).replace(/[^A-Za-z0-9 _-]+/g, '').trim();
}

function berkasDraf(npsn, periode) {
  return path.join(akarDraf(), aman(npsn) || 'tanpa-npsn', (aman(periode) || 'tanpa-periode') + '.json');
}

/*
 * Menyimpan (atau menimpa) draf satu sekolah untuk satu periode. Periode di sini
 * adalah nama semester, mis. "Semester I 2026" — sama dengan yang dipakai riwayat.
 */
function simpan({ npsn, periode, tahun, semester, bku = [], bhp = [], sumber = [], bulan = [], kurang = [], peringatan = [] } = {}) {
  if (!npsn) throw new Error('NPSN_REQUIRED');
  if (!periode) throw new Error('PERIODE_REQUIRED');
  const sekarang = new Date().toISOString();
  const target = berkasDraf(npsn, periode);
  fs.mkdirSync(path.dirname(target), { recursive: true });

  let dibuat = sekarang;
  try {
    const lama = JSON.parse(fs.readFileSync(target, 'utf8'));
    if (lama && lama.dibuat) dibuat = lama.dibuat;
  } catch (_) {}

  const isi = {
    status: 'DRAFT',
    npsn: String(npsn),
    periode: String(periode),
    tahun: Number(tahun) || null,
    semester: Number(semester) || null,
    dibuat,
    diperbarui: sekarang,
    sumber: Array.isArray(sumber) ? sumber : [],
    bulan: Array.isArray(bulan) ? bulan : [],
    kurang: Array.isArray(kurang) ? kurang : [],
    peringatan: Array.isArray(peringatan) ? peringatan : [],
    jumlah: { bku: bku.length, bhp: bhp.length },
    bku,
    bhp
  };
  fs.writeFileSync(target, JSON.stringify(isi), 'utf8');
  return {
    status: 'DRAFT',
    npsn: isi.npsn,
    periode: isi.periode,
    dibuat: isi.dibuat,
    diperbarui: isi.diperbarui,
    jumlah: isi.jumlah,
    sumber: isi.sumber,
    bulan: isi.bulan,
    kurang: isi.kurang,
    berkas: target
  };
}

/* Daftar draf milik satu sekolah, terbaru lebih dulu. */
function daftar({ npsn } = {}) {
  const folder = path.join(akarDraf(), aman(npsn) || 'tanpa-npsn');
  let isi = [];
  try { isi = fs.readdirSync(folder); } catch (_) { return []; }
  const hasil = [];
  for (const nama of isi) {
    if (!/\.json$/i.test(nama)) continue;
    try {
      const d = JSON.parse(fs.readFileSync(path.join(folder, nama), 'utf8'));
      hasil.push({
        status: 'DRAFT',
        npsn: d.npsn,
        periode: d.periode,
        tahun: d.tahun,
        semester: d.semester,
        dibuat: d.dibuat,
        diperbarui: d.diperbarui,
        jumlah: d.jumlah,
        sumber: d.sumber,
        bulan: d.bulan,
        kurang: d.kurang
      });
    } catch (_) {}
  }
  hasil.sort((a, b) => String(b.diperbarui || '').localeCompare(String(a.diperbarui || '')));
  return hasil;
}

/* Isi lengkap satu draf (dipakai saat draf dibuka lagi di layar). */
function ambil({ npsn, periode } = {}) {
  try {
    return JSON.parse(fs.readFileSync(berkasDraf(npsn, periode), 'utf8'));
  } catch (_) { return null; }
}

function hapus({ npsn, periode } = {}) {
  try { fs.unlinkSync(berkasDraf(npsn, periode)); return true; } catch (_) { return false; }
}

module.exports = { akarDraf, berkasDraf, simpan, daftar, ambil, hapus };

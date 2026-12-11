'use strict';

/*
 * perangkat-sekolah.js — nama sekolah dan kecamatan untuk kartu "Perangkat
 * Sekolah" di alat pembuat kode.
 *
 * Kenapa perlu: server hanya menyimpan NPSN pada tabel perangkat_sekolah. Daftar
 * NPSN saja tidak bisa dibaca manusia saat menyetujui — admin harus hafal NPSN
 * sekolah di kecamatannya. Nama sekolah dan kecamatan sudah ada di basis data
 * lokal aplikasi (tabel schools + kecamatan) di laptop admin yang sama, jadi
 * dibaca dari sana: tidak perlu kolom baru di Supabase, tidak perlu deploy.
 *
 * BASIS DATA DIBUKA HANYA-BACA. Alat ini bukan aplikasi utama; ia tidak boleh
 * menjalankan migrasi atau menulis apa pun ke bosp.db milik aplikasi.
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('./app-paths');

function jalurBasisData() {
  if (process.env.BOSP_LOCAL_DB) return path.resolve(process.env.BOSP_LOCAL_DB);
  return appPaths.dataPath('bosp.db');
}

/** NPSN → { nama, kecamatan, kabupaten }. Kosong kalau basis data belum ada. */
function petaSekolah(daftarNpsn) {
  const hasil = new Map();
  const diminta = [...new Set((daftarNpsn || []).map(n => String(n || '').trim()).filter(Boolean))];
  if (!diminta.length) return hasil;

  const berkas = jalurBasisData();
  if (!fs.existsSync(berkas)) return hasil;

  let db = null;
  try {
    const { DatabaseSync } = require('node:sqlite');
    db = new DatabaseSync(berkas, { readOnly: true });
    const ambil = db.prepare(
      'select s.npsn as npsn, s.nama_sekolah as nama, k.nama as kecamatan, kb.nama as kabupaten'
      + ' from schools s'
      + ' left join kecamatan k on k.id = s.kecamatan_id'
      + ' left join kabupaten kb on kb.id = k.kabupaten_id'
      + ' where s.npsn = ?'
    );
    for (const npsn of diminta) {
      let baris = null;
      try { baris = ambil.get(npsn); } catch (_) { baris = null; }
      if (!baris) continue;
      hasil.set(npsn, {
        nama: String(baris.nama || '').trim(),
        kecamatan: String(baris.kecamatan || '').trim(),
        kabupaten: String(baris.kabupaten || '').trim()
      });
    }
  } catch (_) {
    /* Basis data terkunci, rusak, atau tabelnya belum ada: kartu perangkat tetap
     * bisa dipakai, hanya kolom nama yang kosong. Jangan gagalkan persetujuan
     * hanya karena keterangan tambahan tidak terbaca. */
    return hasil;
  } finally {
    try { if (db) db.close(); } catch (_) { /* sudah tertutup */ }
  }
  return hasil;
}

/** Keterangan satu sekolah; null kalau tidak ada di basis data lokal. */
function sekolah(npsn) {
  return petaSekolah([npsn]).get(String(npsn || '').trim()) || null;
}

module.exports = { petaSekolah, sekolah, jalurBasisData };

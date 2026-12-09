/* PERANGKAT ADMIN — persetujuan perangkat sekolah, sisi laptop kecamatan.
 *
 * KENAPA MODUL INI ADA
 * Sekolah menukar kode aktivasi jadi token perangkat lewat `aktivasi-sekolah`.
 * Perangkat baru lahir berstatus MENUNGGU, dan selama belum disetujui setiap
 * kiriman ditolak (PERANGKAT_MENUNGGU). Tanpa layar ini, persetujuan hanya bisa
 * dilakukan lewat dasbor Supabase — pemilik tidak bisa membereskannya sendiri
 * dari aplikasi.
 *
 * KENAPA LEWAT EDGE FUNCTION, BUKAN TABEL LANGSUNG
 * Tabel `perangkat_sekolah` ada di Supabase; aplikasi desktop hanya punya
 * SQLite lokal (lib/db-local.js). Membacanya langsung butuh service_role, dan
 * kunci itu tidak boleh ikut terpasang. Jadi jalurnya sama seperti sekolah:
 * HTTP ke Edge Function yang sudah ada, dengan anon key + kunci admin.
 *
 * Kunci admin TIDAK ditanam di kode. Ia dibaca dari BOSP_KUNCI_ADMIN di .env
 * laptop kecamatan, dan harus sama dengan secret yang dipasang di Supabase.
 * Kalau belum diisi, modul ini melapor dengan jelas, bukan gagal diam-diam.
 *
 * Cakupan: daftar perangkat disaring ulang oleh pemanggil (server.js) memakai
 * sekolah yang benar-benar ada di kecamatan akun itu. Edge Function sendiri
 * tidak tahu siapa pemanggilnya.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const FILE_CONFIG = path.join(__dirname, '..', 'config', 'supabase-publik.json');
const BATAS_WAKTU_MS = 30000;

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

function kunciAdmin() {
  return String(process.env.BOSP_KUNCI_ADMIN || '').trim();
}

/** Apakah persetujuan perangkat bisa dipakai di mesin ini. */
function siap() {
  try {
    konfigurasi();
  } catch (e) {
    return { siap: false, alasan: e.message };
  }
  if (!kunciAdmin()) {
    return {
      siap: false,
      alasan: 'BOSP_KUNCI_ADMIN belum diisi di .env laptop ini. Isi dengan kunci admin yang sama seperti secret di Supabase, lalu jalankan ulang aplikasi.',
    };
  }
  return { siap: true, alasan: null };
}

async function panggilFungsi(badan) {
  const { url, anonKey } = konfigurasi();
  const kunci = kunciAdmin();
  if (!kunci) throw new Error('BOSP_KUNCI_ADMIN belum diisi di .env laptop ini.');

  const pembatal = new AbortController();
  const jam = setTimeout(() => pembatal.abort(), BATAS_WAKTU_MS);
  let res;
  try {
    res = await fetch(url + '/functions/v1/aktivasi-sekolah', {
      method: 'POST',
      signal: pembatal.signal,
      headers: {
        apikey: anonKey,
        Authorization: 'Bearer ' + anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...badan, kunci }),
    });
  } catch (e) {
    clearTimeout(jam);
    if (e && e.name === 'AbortError') {
      throw new Error('Server tidak menjawab dalam 30 detik. Periksa koneksi internet.');
    }
    throw new Error('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : 'gagal jaringan'));
  }
  clearTimeout(jam);

  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = null; }

  if (!isi || typeof isi !== 'object') {
    if (res.status === 404) {
      throw new Error('Fungsi "aktivasi-sekolah" belum ada di server. Deploy dulu dengan supabase functions deploy aktivasi-sekolah --no-verify-jwt.');
    }
    throw new Error('Jawaban server tidak dikenali (HTTP ' + res.status + ').');
  }
  if (!res.ok || isi.ok === false) {
    const galat = new Error(String(isi.alasan || 'Permintaan ditolak server.'));
    galat.status = res.status;
    throw galat;
  }
  return isi;
}

/** Daftar perangkat. Tanpa `npsn`, server mengirim 200 baris terbaru. */
async function daftar({ npsn = null } = {}) {
  const n = String(npsn == null ? '' : npsn).replace(/\D/g, '');
  const hasil = await panggilFungsi({ aksi: 'daftar-perangkat', npsn: n || null });
  const baris = Array.isArray(hasil.perangkat) ? hasil.perangkat : [];
  return baris.map(r => ({
    id: String(r.id || ''),
    npsn: String(r.npsn || '').trim(),
    status: String(r.status || '').toUpperCase(),
    sidik: r.sidik || '',
    dibuat_pada: r.dibuat_pada || null,
    disetujui_pada: r.disetujui_pada || null,
    terakhir_lihat: r.terakhir_lihat || null,
  })).filter(r => r.id && r.npsn);
}

/** Setujui satu perangkat berdasarkan id. */
async function setujui({ id } = {}) {
  const bersih = String(id || '').trim();
  if (!bersih) throw new Error('Id perangkat wajib diisi.');
  const hasil = await panggilFungsi({ aksi: 'setujui', id: bersih });
  return { diubah: Number(hasil.diubah || hasil.jumlah || 0) };
}

/** Cabut satu perangkat. Token yang dicabut langsung berhenti berlaku. */
async function cabut({ id } = {}) {
  const bersih = String(id || '').trim();
  if (!bersih) throw new Error('Id perangkat wajib diisi.');
  const hasil = await panggilFungsi({ aksi: 'cabut', id: bersih });
  return { diubah: Number(hasil.diubah || hasil.jumlah || 0) };
}

module.exports = { siap, daftar, setujui, cabut };

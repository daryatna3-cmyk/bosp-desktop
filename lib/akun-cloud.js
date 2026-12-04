'use strict';
/*
 * akun-cloud.js — wasit "satu sekolah satu akun" lewat Supabase.
 *
 * Kenapa ada: akun sekolah dibuat di basis data LOKAL tiap perangkat, jadi dua laptop
 * bisa mendaftarkan NPSN yang sama tanpa ada yang tahu (lihat migrasi
 * supabase/migrations/2026-12-04-klaim-akun-sekolah.sql). Tabel klaim di cloud menjadi
 * wasitnya: school_id adalah primary key, jadi pendaftaran kedua ditolak oleh basis data.
 *
 * Kunci yang dipakai di sini hanya ANON — memang dirancang publik, dan tidak bisa
 * menyentuh tabel apa pun (RLS tanpa policy, tanpa grant). Satu-satunya jalan adalah
 * tiga fungsi security definer di migrasi itu. Kunci service_role TIDAK PERNAH ikut
 * ke installer.
 *
 * Konfigurasi: process.env (SUPABASE_URL / SUPABASE_ANON_KEY) bila ada, kalau tidak
 * dibaca dari config/supabase-publik.json yang ikut dipaketkan. Tidak butuh .env.
 */
const fs = require('fs');
const path = require('path');

const BATAS_MS = 8000;
const BERKAS_BAWAAN = path.join(__dirname, '..', 'config', 'supabase-publik.json');

function bawaan() {
  try {
    return JSON.parse(fs.readFileSync(BERKAS_BAWAAN, 'utf8')) || {};
  } catch (_) {
    return {};
  }
}

function basis() {
  const b = bawaan();
  const url = String(process.env.SUPABASE_URL || b.url || '').replace(/\/+$/, '');
  const kunci = String(process.env.SUPABASE_ANON_KEY || b.anonKey || '');
  return { url, kunci };
}

/**
 * Apakah pemeriksaan cloud dipakai. `BOSP_AKUN_CLOUD=mati` mematikannya — dipakai
 * oleh uji otomatis supaya tidak pernah mengklaim NPSN sungguhan.
 */
function aktif() {
  if (String(process.env.BOSP_AKUN_CLOUD || '').toLowerCase() === 'mati') return false;
  const b = basis();
  return Boolean(b.url && b.kunci);
}

async function panggilRpc(nama, isi) {
  const b = basis();
  if (!b.url || !b.kunci) return { ok: false, alasan: 'CLOUD_TIDAK_DIKONFIGURASI' };
  const pengendali = new AbortController();
  const jam = setTimeout(() => pengendali.abort(), BATAS_MS);
  try {
    const r = await fetch(b.url + '/rest/v1/rpc/' + nama, {
      method: 'POST',
      headers: {
        apikey: b.kunci,
        Authorization: 'Bearer ' + b.kunci,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(isi),
      signal: pengendali.signal
    });
    const teks = await r.text();
    let data = null;
    try { data = JSON.parse(teks); } catch (_) { data = null; }
    if (!r.ok) {
      return { ok: false, alasan: 'CLOUD_GAGAL', status: r.status, pesan: (data && data.message) || teks.slice(0, 160) };
    }
    if (!data || typeof data !== 'object') return { ok: false, alasan: 'CLOUD_JAWABAN_ANEH' };
    return { ok: true, status: data.status || '', npsn: data.npsn || '', sumber: data.sumber || '', username: data.username || '', sejak: data.sejak || null };
  } catch (e) {
    /* Gagal jaringan / waktu habis: perangkat sedang tanpa internet. */
    const tanpaInternet = e && (e.name === 'AbortError' || e.name === 'TypeError' || e.code === 'ENOTFOUND' || e.name === 'FetchError');
    return { ok: false, alasan: tanpaInternet ? 'TANPA_INTERNET' : 'CLOUD_GAGAL', pesan: e && e.message };
  } finally {
    clearTimeout(jam);
  }
}

/** Sudah ada akun untuk NPSN ini? status: SUDAH_ADA / BELUM_ADA / NPSN_TIDAK_ADA */
function cekAkun(npsn) {
  return panggilRpc('cek_akun_sekolah', { p_npsn: String(npsn || '').trim() });
}

/** Klaim sekolah untuk akun ini. status: DIKLAIM / SUDAH_ADA / NPSN_TIDAK_ADA */
function klaimAkun(npsn, username) {
  return panggilRpc('klaim_akun_sekolah', {
    p_npsn: String(npsn || '').trim(),
    p_username: String(username || '').trim(),
    p_sumber: 'desktop'
  });
}

/** Batalkan klaim yang baru dibuat (dipakai bila pembuatan akun lokal gagal). */
function lepasKlaim(npsn) {
  return panggilRpc('lepas_klaim_sekolah', { p_npsn: String(npsn || '').trim() });
}

module.exports = { aktif, basis, cekAkun, klaimAkun, lepasKlaim, BERKAS_BAWAAN };

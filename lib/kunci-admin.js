'use strict';

/*
 * kunci-admin.js — menyimpan kunci admin server (BOSP_KUNCI_ADMIN) yang diisi
 * dari dalam aplikasi, supaya admin tidak perlu menyentuh variabel Windows atau
 * folder aplikasi yang dilindungi.
 *
 * Kenapa ada: daftar perangkat sekolah di tab Impor Paket dibaca lewat Edge
 * Function `aktivasi-sekolah` yang menjaga dirinya dengan kunci admin. Kunci itu
 * SENGAJA tidak ditanam di installer — kalau ditanam, semua laptop sekolah bisa
 * menyetujui perangkatnya sendiri. Akibatnya, di laptop yang belum pernah diisi,
 * kartu itu tidak bisa dibaca dan pemilik melihat "belum ada perangkat" padahal
 * di alat persetujuan ada 3 perangkat aktif (laporan pemilik 2026-12-14).
 *
 * Sebelumnya satu-satunya jalan mengisi adalah BOSP_KUNCI_ADMIN di .env folder
 * aplikasi — folder itu dilindungi Windows, dan variabel lingkungan menuntut
 * setx + restart. Sekarang admin menempel kuncinya sekali di Pengaturan; berkas
 * di bawah ini yang menyimpannya dan dibaca setiap aplikasi mulai.
 *
 * Urutan yang dipakai: BERKAS menang atas variabel lingkungan. Alasannya, isian
 * di dalam aplikasi adalah tindakan sadar pengguna, sedangkan variabel
 * lingkungan bisa tertinggal dari pemasangan lain di laptop yang sama.
 *
 * Isi berkas tidak pernah dikirim ke halaman: status() hanya melaporkan apakah
 * terisi, dari mana, dan panjangnya.
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('./app-paths');

/* Nama dan bentuk berkasnya SAMA dengan .env yang sudah dipakai proyek ini —
 * bukan format baru. Bedanya cuma tempat: di folder data pengguna, karena folder
 * aplikasi terpasang dilindungi Windows (percobaan menulis ke sana ditolak
 * "Access is denied"). */
const NAMA_BERKAS = '.env';
const NAMA_VARIABEL = 'BOSP_KUNCI_ADMIN';

function jalur() {
  return path.join(appPaths.APP_DATA_ROOT, NAMA_BERKAS);
}

/** Baca baris NAMA_VARIABEL dari isi berkas (tanpa menyentuh diska). */
function dariIsi(isi) {
  const baris = String(isi == null ? '' : isi).split(/\r?\n/);
  for (const b of baris) {
    const cocok = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(b);
    if (!cocok || cocok[1] !== NAMA_VARIABEL) continue;
    return cocok[2].trim().replace(/^["']/, '').replace(/["']$/, '').trim();
  }
  return '';
}

/** Ganti/isi baris NAMA_VARIABEL tanpa membuang baris lain. */
function gantiBaris(isi, nilai) {
  const baris = String(isi == null ? '' : isi).split(/\r?\n/).filter((b, i, semua) => !(i === semua.length - 1 && b === ''));
  const keluaran = [];
  let sudah = false;
  for (const b of baris) {
    const cocok = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(b);
    if (cocok && cocok[1] === NAMA_VARIABEL) {
      if (!sudah) { keluaran.push(NAMA_VARIABEL + '=' + nilai); sudah = true; }
      continue;
    }
    keluaran.push(b);
  }
  if (!sudah) keluaran.push(NAMA_VARIABEL + '=' + nilai);
  return keluaran.join('\n') + '\n';
}

/** Kunci dari berkas simpanan; '' bila belum ada atau tidak terbaca. */
function dariBerkas() {
  try { return dariIsi(fs.readFileSync(jalur(), 'utf8')); }
  catch (_) { return ''; }
}

/**
 * Kunci yang sedang berlaku: berkas dulu, lalu variabel lingkungan.
 * @returns {{nilai:string, sumber:''|'berkas'|'lingkungan'}}
 */
function baca() {
  const berkas = dariBerkas();
  if (berkas) return { nilai: berkas, sumber: 'berkas' };
  const lingkungan = String(process.env[NAMA_VARIABEL] || '').trim();
  if (lingkungan) return { nilai: lingkungan, sumber: 'lingkungan' };
  return { nilai: '', sumber: '' };
}

/** Ringkasan untuk halaman — TIDAK memuat kuncinya, dan tanpa jalur berkas. */
function status() {
  const { nilai, sumber } = baca();
  return { terisi: Boolean(nilai), sumber, panjang: nilai.length };
}

/**
 * Pakai kunci dari berkas untuk proses ini. Dipanggil sekali saat server mulai,
 * supaya isian lama tetap berlaku tanpa bergantung pada .env aplikasi.
 */
function muatKeLingkungan() {
  const berkas = dariBerkas();
  if (berkas) { process.env[NAMA_VARIABEL] = berkas; return 'berkas'; }
  return process.env[NAMA_VARIABEL] ? 'lingkungan' : '';
}

/**
 * Simpan kunci ke berkas. Nilai kosong ditolak supaya tidak menghapus kunci yang
 * sudah bekerja tanpa sengaja.
 * @returns {{ok:boolean, alasan?:string, status?:object}}
 */
function simpan(nilai) {
  const bersih = String(nilai == null ? '' : nilai).trim();
  if (!bersih) return { ok: false, alasan: 'Kunci admin masih kosong.' };
  if (/\s/.test(bersih)) return { ok: false, alasan: 'Kunci admin tidak boleh mengandung spasi atau baris baru.' };
  try {
    fs.mkdirSync(appPaths.APP_DATA_ROOT, { recursive: true });
    let lama = '';
    try { lama = fs.readFileSync(jalur(), 'utf8'); } catch (_) { /* berkas belum ada */ }
    fs.writeFileSync(jalur(), gantiBaris(lama, bersih), { encoding: 'utf8', mode: 0o600 });
    process.env[NAMA_VARIABEL] = bersih;
    return { ok: true, status: status() };
  } catch (e) {
    return { ok: false, alasan: 'Kunci admin gagal disimpan: ' + e.message };
  }
}

module.exports = { NAMA_BERKAS, NAMA_VARIABEL, jalur, baca, status, simpan, muatKeLingkungan, dariIsi, gantiBaris };

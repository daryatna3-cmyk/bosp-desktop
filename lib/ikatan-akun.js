'use strict';

/*
 * ikatan-akun.js — satu instalasi hanya untuk satu akun.
 *
 * Permintaan pemilik: aplikasi desktop dipakai satu sekolah, jadi akun yang pertama
 * berhasil login "mengikat" perangkat itu. Login dengan akun lain ditolak, dan
 * pendaftaran akun baru ditutup. Ikatan hanya dilepas melalui kode DEVICE_RELEASE
 * bertanda tangan di aplikasi desktop; skrip admin tetap untuk pemeliharaan lokal.
 *
 * Ikatan disimpan di tabel `ikatan_perangkat` (satu baris), jadi ikut tercadang
 * bersama basis data dan tidak hilang saat aplikasi diperbarui.
 */

const db = require('./db-local');

/*
 * Akun ADMIN TIDAK ikut aturan "satu instalasi satu akun".
 *
 * Keputusan pemilik 2026-12-12: admin kecamatan/kabupaten/super harus bisa masuk
 * dari laptop sekolah yang sudah terikat (mendampingi sekolah saat mengerjakan
 * BKU), dan laptop admin sendiri tidak boleh "termakan" ikatan — kalau admin
 * mengikatnya, akun sekolah pemilik laptop itu tidak akan pernah bisa masuk lagi.
 *
 * Karena itu admin dilewati SEPENUHNYA:
 *   - tidak mengikat perangkat (ikatan tetap milik akun sekolah),
 *   - tidak pernah ditolak karena ikatan,
 *   - ikatan yang sudah ada tidak disentuh, dibaca, atau diubah.
 *
 * Aturan untuk akun sekolah tidak berubah sedikit pun.
 */
const PERAN_ADMIN = ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'];

function peranAdmin(user) {
  return Boolean(user && PERAN_ADMIN.indexOf(String(user.role || '')) !== -1);
}

async function baca() {
  try {
    const baris = await db.request('ikatan_perangkat', {});
    if (!baris || !baris.length) return null;
    const r = baris[0];
    return { username: r.username, userId: r.user_id || null, role: r.role || null, kecamatanId: r.kecamatan_id || null, kabupatenId: r.kabupaten_id || null, npsn: r.npsn || null, namaSekolah: r.nama_sekolah || null, dibuat: r.dibuat || null };
  } catch (_) {
    return null;
  }
}

async function ikat(user) {
  const username = String((user && (user.username || user.email)) || '').trim();
  if (!username) throw new Error('Username akun kosong, ikatan tidak bisa dibuat.');
  await db.request('ikatan_perangkat', { on_conflict: 'id' }, {
    method: 'POST',
    body: {
      id: 1,
      user_id: (user && user.id) || null,
      username,
      role: (user && user.role) || null,
      kecamatan_id: (user && user.kecamatanId) || null,
      kabupaten_id: (user && user.kabupatenId) || null,
      npsn: (user && user.npsn) || null,
      nama_sekolah: (user && (user.namaSekolah || user.nama)) || null,
      dibuat: new Date().toISOString()
    }
  });
  return baca();
}

async function lepas() {
  await db.request('ikatan_perangkat', { id: 'eq.1' }, { method: 'DELETE' });
  return { dilepas: true };
}

/* Dipanggil tepat setelah kredensial terbukti benar.
 *   - akun admin      -> dilewati sepenuhnya (lihat PERAN_ADMIN di atas)
 *   - belum terikat  -> ikat akun ini
 *   - sudah terikat ke akun yang sama -> lanjut
 *   - sudah terikat ke akun lain -> tolak
 * Pembanding memakai username (akun hasil tautan Google memakai email sebagai username). */
async function periksa(user) {
  if (peranAdmin(user)) {
    return { ok: true, terikatSekarang: false, dilewati: true, ikatan: await baca() };
  }
  const username = String((user && (user.username || user.email)) || '').trim().toLowerCase();
  const sekarang = await baca();
  if (!sekarang) {
    const hasil = await ikat(user);
    return { ok: true, terikatSekarang: true, ikatan: hasil };
  }
  if (String(sekarang.username).toLowerCase() === username) {
    return { ok: true, terikatSekarang: false, ikatan: sekarang };
  }
  return {
    ok: false,
    kode: 'PERANGKAT_TERIKAT',
    ikatan: sekarang,
    alasan: 'Aplikasi ini sudah terikat ke akun ' + sekarang.username
      + (sekarang.namaSekolah ? ' (' + sekarang.namaSekolah + ')' : '')
      + (sekarang.npsn ? ', NPSN ' + sekarang.npsn : '')
      + '. Satu instalasi hanya untuk satu akun. Hubungi admin untuk melepas ikatan.'
  };
}

module.exports = { baca, ikat, lepas, periksa, peranAdmin, PERAN_ADMIN };

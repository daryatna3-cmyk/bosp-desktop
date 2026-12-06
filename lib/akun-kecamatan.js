'use strict';

/*
 * akun-kecamatan.js — kueri "Kelola Akun" untuk Admin Kecamatan.
 *
 * Kenapa terpisah: seluruh aturan wilayah ada di satu tempat supaya rute HTTP tidak
 * bisa lupa memeriksanya. Setiap fungsi WAJIB menerima kecamatanId dari sesi admin
 * (bukan dari isian pengguna), dan setiap akun yang dikembalikan/diubah harus
 * sekolahnya berada di kecamatan itu.
 *
 * Sejak arsitektur DB-first, akun sekolah hidup di tabel `users` pada basis data
 * lokal tiap perangkat, dan sekolah ada di tabel `schools` (kecamatan_id). Jadi
 * daftar akun admin kecamatan = users role SEKOLAH ⨝ schools.kecamatan_id.
 *
 * Catatan penting soal cakupan: basis data ini milik PERANGKAT, bukan milik cloud.
 * Panel "Kelola Akun" karena itu menampilkan akun/pengajuan yang ada di perangkat
 * admin itu sendiri — bukan akun di laptop sekolah lain (yang tidak pernah dikirim
 * ke mana pun saat luring). Sekolah di wilayah yang belum punya akun tetap
 * ditampilkan supaya admin tahu siapa yang belum mendaftar.
 */

const db = require('./db-local');

function teks(nilai) {
  return String(nilai == null ? '' : nilai).trim();
}

/** Sekolah di satu kecamatan (sumber kebenaran wilayah). */
async function sekolahWilayah(kecamatanId) {
  if (!teks(kecamatanId)) return [];
  const rows = await db.request('schools', {
    kecamatan_id: 'eq.' + teks(kecamatanId),
    order: 'nama_sekolah.asc',
    limit: '5000'
  });
  return Array.isArray(rows) ? rows : [];
}

/** Akun sekolah (role SEKOLAH) yang sekolahnya berada di kecamatan itu. */
async function akunWilayah(kecamatanId) {
  const sekolah = await sekolahWilayah(kecamatanId);
  if (!sekolah.length) return { sekolah, akun: [] };
  const ids = sekolah.map(s => teks(s.id)).filter(Boolean);
  const users = await db.request('users', {
    role: 'eq.SEKOLAH',
    school_id: 'in.(' + ids.join(',') + ')',
    order: 'username.asc',
    limit: '5000'
  });
  return { sekolah, akun: Array.isArray(users) ? users : [] };
}

/**
 * Susun tampilan gabungan: tiap sekolah wilayah dengan status akunnya.
 * Hanya field yang aman dikirim ke peramban — password_hash tidak pernah keluar.
 */
async function daftarAkun(kecamatanId) {
  const { sekolah, akun } = await akunWilayah(kecamatanId);
  const ikatan = await db.request('ikatan_perangkat', { limit: '1' }).catch(() => []);
  const terikat = Array.isArray(ikatan) && ikatan[0] ? ikatan[0] : null;

  const akunBySchool = new Map();
  for (const u of akun) akunBySchool.set(teks(u.school_id), u);

  const sekolahByNpsn = new Map(sekolah.map(s => [teks(s.npsn), s]));
  const pengajuan = await db.request('pendaftaran_menunggu', {
    status: 'eq.MENUNGGU',
    order: 'dibuat.asc',
    limit: '1000'
  }).catch(() => []);

  /* Pengajuan hanya yang NPSN-nya ada di wilayah ini — kalau tidak, admin kecamatan
   * lain bisa melihat (dan menyetujui) pendaftaran sekolah bukan wilayahnya. */
  const pengajuanWilayah = (Array.isArray(pengajuan) ? pengajuan : []).filter(p => sekolahByNpsn.has(teks(p.npsn)));

  const baris = sekolah.map(s => {
    const u = akunBySchool.get(teks(s.id)) || null;
    const p = pengajuanWilayah.find(x => teks(x.npsn) === teks(s.npsn)) || null;
    return {
      schoolId: teks(s.id),
      npsn: teks(s.npsn),
      namaSekolah: teks(s.nama_sekolah),
      status: teks(s.status),
      akun: u ? {
        id: teks(u.id),
        username: teks(u.username),
        aktif: Number(u.active) === 1,
        perluGantiSandi: Number(u.must_change_password) === 1,
        loginTerakhir: u.last_login_at || null,
        terikatDiPerangkatIni: Boolean(terikat && teks(terikat.username).toLowerCase() === teks(u.username).toLowerCase())
      } : null,
      pengajuan: p ? {
        id: teks(p.id),
        username: teks(p.username),
        kodePengajuan: teks(p.kode_pengajuan),
        dibuat: p.dibuat || null
      } : null
    };
  });

  return {
    kecamatanId: teks(kecamatanId),
    jumlahSekolah: baris.length,
    sudahPunyaAkun: baris.filter(b => b.akun).length,
    menunggu: baris.filter(b => b.pengajuan).length,
    baris,
    terikatDiPerangkatIni: terikat ? { username: teks(terikat.username), role: teks(terikat.role), namaSekolah: teks(terikat.nama_sekolah), npsn: teks(terikat.npsn) } : null
  };
}

/**
 * Cari satu akun SEKOLAH yang benar-benar berada di wilayah admin.
 * Mengembalikan null bila akun tidak ada ATAU di luar wilayah — pemanggil tidak boleh
 * membedakan keduanya (jangan bocorkan keberadaan akun kecamatan lain).
 */
async function cariAkunWilayah(kecamatanId, userId) {
  const { akun } = await akunWilayah(kecamatanId);
  const target = akun.find(u => teks(u.id) === teks(userId));
  if (!target) return null;
  const sekolah = await db.getSchoolById(target.school_id);
  if (!sekolah || teks(sekolah.kecamatan_id) !== teks(kecamatanId)) return null;
  return { akun: target, sekolah };
}

/** Cari satu pengajuan yang NPSN-nya berada di wilayah admin. */
async function cariPengajuanWilayah(kecamatanId, pengajuanId) {
  const rows = await db.request('pendaftaran_menunggu', { id: 'eq.' + teks(pengajuanId), limit: '1' });
  const pengajuan = Array.isArray(rows) ? rows[0] : null;
  if (!pengajuan) return null;
  const sekolah = await db.getSchoolByNpsn(pengajuan.npsn);
  if (!sekolah || teks(sekolah.kecamatan_id) !== teks(kecamatanId)) return null;
  return { pengajuan, sekolah };
}

module.exports = { sekolahWilayah, akunWilayah, daftarAkun, cariAkunWilayah, cariPengajuanWilayah };

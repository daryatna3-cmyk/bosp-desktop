'use strict';

/*
 * test-musik-drive.js — uji kontrak pustaka lagu Google Drive.
 *
 *   node scripts/test-musik-drive.js
 *
 * Yang diperiksa:
 *   1. konfigurasi terbaca (kunci terpasang, daftar folder ada)
 *   2. pemindaian mengembalikan berkas audio
 *   3. aliran Range bekerja (status 206 + ada byte yang terbaca)
 *   4. id yang tidak ada di daftar DITOLAK (anti-SSRF)
 *   5. tidak ada tautan Drive (webViewLink/webContentLink) yang ikut keluar
 */

const musikDrive = require('../lib/musik-drive');

(async () => {
  let gagal = 0;
  const s = musikDrive.status();
  console.log('konfigurasi : ' + (s.terpasang ? 'terpasang' : 'BELUM') + ' | folder: ' + s.folderIds.length);
  if (!s.terpasang) {
    console.log('LEWATI: musik Drive belum dipasang di komputer ini.');
    process.exit(0);
  }

  const d = await musikDrive.daftar({ paksa: true });
  console.log('mode        : ' + (d.mode || 'lokal'));
  console.log('pindai      : ' + d.berkas.length + ' lagu | galat: ' + (d.galat || '-'));
  /* Mode Worker + perangkat belum AKTIF: penolakan itu MEMANG hasil yang benar.
   * Server tidak boleh memberi daftar lagu ke perangkat yang belum disetujui,
   * jadi tidak ada kontrak Drive yang bisa diuji di sini. */
  if (d.perluAktivasi) {
    console.log('LEWATI: perangkat belum disetujui admin (' + (d.kodeGalat || '-') + ').');
    console.log('        Penolakan ini sesuai harapan; uji Drive butuh perangkat AKTIF.');
    process.exit(0);
  }
  if (d.galat) gagal += 1;
  if (!d.berkas.length) gagal += 1;

  if (d.berkas.length) {
    const contoh = d.berkas[0];
    const aliran = await musikDrive.alirkan(contoh.id, 'bytes=0-2047');
    let byte = 0;
    await new Promise((selesai, salah) => {
      aliran.stream.on('data', (c) => { byte += c.length; });
      aliran.stream.on('end', selesai);
      aliran.stream.on('error', salah);
    });
    console.log('aliran      : HTTP ' + aliran.status + ' | ' + aliran.tipe + ' | ' + byte + ' byte | range: ' + (aliran.rentang || '-'));
    if (aliran.status !== 206 || byte <= 0) gagal += 1;
  }

  let ditolak = '';
  try {
    await musikDrive.alirkan('1IDPalsuYangTidakAdaDiDaftar', '');
  } catch (e) {
    ditolak = e.kode || e.message;
  }
  console.log('id asing    : ' + (ditolak || 'TIDAK DITOLAK'));
  if (ditolak !== 'DRIVE_TIDAK_ADA') gagal += 1;

  const bocor = /webContentLink|webViewLink|drive\.google\.com/i.test(JSON.stringify(d.berkas));
  console.log('tautan bocor: ' + (bocor ? 'ADA' : 'tidak ada'));
  if (bocor) gagal += 1;

  console.log(gagal ? '\nHASIL: ' + gagal + ' pemeriksaan gagal' : '\nHASIL: semua pemeriksaan lulus');
  process.exit(gagal ? 1 : 0);
})().catch((e) => {
  console.error('GAGAL: ' + e.message);
  process.exit(1);
});

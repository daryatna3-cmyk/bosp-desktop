'use strict';

/*
 * cek-backup.js — memeriksa cadangan yang sudah ada.
 *
 *   node scripts/cek-backup.js                  (periksa cadangan terbaru saja)
 *   node scripts/cek-backup.js --semua          (periksa semua yang tersimpan)
 *   node scripts/cek-backup.js --cadangan 2026-12-06
 *   node scripts/cek-backup.js --uji-pulihkan   (pulihkan ke folder sementara, lalu periksa)
 *   node scripts/cek-backup.js --semua --uji-pulihkan
 *
 * Beda --semua dan --uji-pulihkan:
 *   --semua        hanya MEMBACA cadangan (manifest + integrity_check). Cepat.
 *   --uji-pulihkan benar-benar memulihkan ke folder sementara lalu membuangnya.
 *                  Lebih lambat, tetapi inilah yang membuktikan cadangan bisa dipakai.
 *
 * Tidak pernah menyentuh data aktif. Keluar dengan kode 1 bila ada temuan.
 */

const backup = require('../lib/local-backup');
const cek = require('../lib/cek-backup');

const ada = (nama) => process.argv.includes('--' + nama);
function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

const mb = (byte) => (Number(byte || 0) / 1048576).toFixed(2) + ' MB';

(function utama() {
  const semua = ada('semua');
  const ujiPulih = ada('uji-pulihkan');
  const nama = arg('cadangan', '');

  const daftar = backup.listBackups();
  if (!daftar.length) {
    console.log('Belum ada cadangan. Buat sekarang: npm run backup:sekarang');
    process.exit(1);
  }

  console.log('Cadangan tersimpan: ' + daftar.length + ' (paling baru: ' + daftar[0].name + ')');
  console.log('');

  let diperiksa = [];
  if (nama) {
    const item = backup.findBackup(nama);
    if (!item) {
      console.log('Cadangan "' + nama + '" tidak ditemukan.');
      process.exit(1);
    }
    diperiksa = [cek.periksaCadangan(item.dir)];
  } else if (semua) {
    diperiksa = cek.periksaSemua().hasil;
  } else {
    diperiksa = cek.periksaSemua({ limit: 1 }).hasil;
  }

  for (const h of diperiksa) {
    if (h.ok) {
      console.log('  [ OK ] ' + h.nama + '  — ' + mb(h.bytes) + ' · ' + h.tabel + ' tabel · ' + h.baris + ' baris');
    } else {
      console.log('  [RUSAK] ' + h.nama);
      h.temuan.forEach((t) => console.log('          - ' + t));
    }
  }
  const rusak = diperiksa.filter((h) => !h.ok);

  if (ujiPulih) {
    console.log('');
    console.log('Uji pemulihan (ke folder sementara, lalu dibuang):');
    const uji = nama
      ? [cek.ujiPulihkan({ nama })]
      : (semua ? diperiksa.map((h) => cek.ujiPulihkan({ nama: h.nama })) : [cek.ujiPulihkan({})]);
    for (const u of uji) {
      if (u.ok) {
        console.log('  [ OK ] ' + u.dari + '  — dipulihkan ' + mb(u.bytes) + ' · ' + u.tabel + ' tabel · ' + u.baris + ' baris');
      } else {
        console.log('  [GAGAL] ' + (u.dari || '(tidak diketahui)'));
        (u.temuan || []).forEach((t) => console.log('          - ' + t));
      }
    }
    if (uji.some((u) => !u.ok)) {
      console.log('');
      console.log('Ada cadangan yang TIDAK bisa dipulihkan. Buat cadangan baru sekarang juga:');
      console.log('  npm run backup:sekarang');
      process.exit(1);
    }
  }

  console.log('');
  if (rusak.length) {
    console.log('HASIL: ' + rusak.length + ' dari ' + diperiksa.length + ' cadangan bermasalah.');
    console.log('Cadangan yang rusak tidak bisa diandalkan. Buat cadangan baru, lalu simpan');
    console.log('salinannya di luar laptop ini (flashdisk) sebelum kejadian yang sebenarnya.');
    process.exit(1);
  }
  console.log('HASIL: ' + diperiksa.length + ' cadangan diperiksa, semuanya terbaca utuh.');
})();

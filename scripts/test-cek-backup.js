'use strict';

/*
 * test-cek-backup.js — kontrak pemeriksaan cadangan (lib/cek-backup.js).
 *
 * Yang dibuktikan:
 *   - cadangan yang baru dibuat lolos pemeriksaan (integrity_check + manifest);
 *   - cadangan yang berkasnya dirusak TERDETEKSI (tidak lolos diam-diam);
 *   - ukuran di manifest yang tidak cocok terdeteksi;
 *   - berkas data yang hilang terdeteksi;
 *   - uji pemulihan benar-benar memulihkan isi (tabel + baris) ke folder sementara;
 *   - runBackup MENOLAK menyatakan sukses bila hasil tulisannya rusak.
 *
 * Semua memakai folder sementara: tidak menyentuh %APPDATA% pengguna.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const akar = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-cekbackup-'));
const dataDir = path.join(akar, 'data');
const backupDir = path.join(akar, 'backup');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(backupDir, { recursive: true });

process.env.BOSP_APPDATA = akar;
process.env.BOSP_DATA_DIR = dataDir;
process.env.BOSP_BACKUP_DIR = backupDir;
process.env.BOSP_LOCAL_DB = path.join(dataDir, 'bosp.db');
process.env.BOSP_TEMPLATE_DIR = path.join(akar, 'template');
process.env.BOSP_BACKUP_DISABLED = 'true';

let lulus = 0;
const gagal = [];
function cek(nama, syarat, bukti) {
  if (syarat) { lulus += 1; return; }
  gagal.push(nama + (bukti === undefined ? '' : '  :: ' + bukti));
}

/* Data uji: satu tabel berisi beberapa baris. Berkas data pendamping juga dibuat
 * supaya pemeriksaan "berkas data hilang" punya bahan. */
function siapkanData() {
  const db = new DatabaseSync(path.join(dataDir, 'bosp.db'));
  /* Nama tabel sengaja diberi awalan "uji_" supaya tidak bertabrakan dengan skema
   * bawaan db-local (pernah memakai nama "bku" dan db-local gagal dibuka dengan
   * "no such column: dataset_id" — skema aslinya berbeda). */
  db.exec('CREATE TABLE IF NOT EXISTS uji_sekolah (id INTEGER PRIMARY KEY, npsn TEXT, nama TEXT)');
  db.exec('CREATE TABLE IF NOT EXISTS uji_baris (id INTEGER PRIMARY KEY, npsn TEXT, nominal INTEGER)');
  db.exec("INSERT INTO uji_sekolah (npsn, nama) VALUES ('20233250','SD Uji'),('20233251','SD Uji Dua')");
  db.exec("INSERT INTO uji_baris (npsn, nominal) VALUES ('20233250',150000),('20233251',275000)");
  db.close();
  fs.mkdirSync(path.join(dataDir, 'kwitansi'), { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'kwitansi', 'contoh.txt'), 'isi kwitansi', 'utf8');
}

async function utama() {
  const cekBackup = require('../lib/cek-backup');
  const backup = require('../lib/local-backup');

  siapkanData();

  /* 1. runBackup memeriksa hasilnya sendiri. */
  const hasil = await backup.runBackup({ force: true, name: '2026-12-06T101500' });
  cek('runBackup berhasil', hasil.ok === true, hasil.error || '');
  cek('runBackup melaporkan pemeriksaan LULUS', hasil.cekCadangan === 'LULUS', String(hasil.cekCadangan));
  const dirCadangan = hasil.dir;
  cek('folder cadangan berisi bosp.db', fs.existsSync(path.join(dirCadangan, 'bosp.db')));
  cek('folder cadangan berisi manifest.json', fs.existsSync(path.join(dirCadangan, 'manifest.json')));

  /* 2. Cadangan sehat lolos. */
  const sehat = cekBackup.periksaCadangan(dirCadangan);
  cek('cadangan sehat dinyatakan ok', sehat.ok === true, (sehat.temuan || []).join('; '));
  cek('jumlah tabel terbaca', sehat.tabel >= 2, 'tabel=' + sehat.tabel);
  cek('jumlah baris terbaca', sehat.baris >= 4, 'baris=' + sehat.baris);

  /* 3. Ukuran di manifest yang tidak cocok terdeteksi. */
  const berkasManifest = path.join(dirCadangan, 'manifest.json');
  const manifestAsli = JSON.parse(fs.readFileSync(berkasManifest, 'utf8'));
  const manifestSalah = Object.assign({}, manifestAsli, { dbBytes: Number(manifestAsli.dbBytes) + 999 });
  fs.writeFileSync(berkasManifest, JSON.stringify(manifestSalah), 'utf8');
  const salahUkuran = cekBackup.periksaCadangan(dirCadangan);
  cek('ukuran manifest tidak cocok terdeteksi', salahUkuran.ok === false
    && salahUkuran.temuan.some((t) => /tidak cocok dengan manifest/.test(t)), (salahUkuran.temuan || []).join('; '));
  fs.writeFileSync(berkasManifest, JSON.stringify(manifestAsli), 'utf8');

  /* 4. Berkas data pendamping yang hilang terdeteksi. */
  const berkasData = path.join(dirCadangan, 'data', 'kwitansi', 'contoh.txt');
  const adaData = fs.existsSync(berkasData);
  cek('berkas data pendamping ikut dicadangkan', adaData);
  if (adaData) {
    fs.rmSync(berkasData);
    const hilang = cekBackup.periksaCadangan(dirCadangan);
    cek('berkas data yang hilang terdeteksi',
      hilang.ok === false && hilang.temuan.some((t) => /berkas data hilang/.test(t)), (hilang.temuan || []).join('; '));
    fs.writeFileSync(berkasData, 'isi kwitansi', 'utf8');
  }

  /* 5. Cadangan yang benar-rusak TIDAK boleh lolos. */
  const rusakDir = path.join(backupDir, '2026-12-05T080000');
  fs.mkdirSync(rusakDir, { recursive: true });
  fs.writeFileSync(path.join(rusakDir, 'bosp.db'), Buffer.alloc(8192, 0x41));
  fs.writeFileSync(path.join(rusakDir, 'manifest.json'), JSON.stringify({ dbBytes: 8192, dataFiles: [] }), 'utf8');
  const rusak = cekBackup.periksaCadangan(rusakDir);
  cek('basis data rusak terdeteksi', rusak.ok === false && rusak.temuan.length > 0, (rusak.temuan || []).join('; '));

  /* 6. Berkas yang hilang dari folder cadangan terdeteksi. */
  const kosong = cekBackup.periksaCadangan(path.join(backupDir, 'tidak-ada'));
  cek('folder yang tidak ada terdeteksi', kosong.ok === false && /tidak ada/.test(kosong.temuan.join(' ')));

  /* 7. periksaSemua memisahkan yang sehat dan yang rusak. */
  const semua = cekBackup.periksaSemua();
  cek('periksaSemua memeriksa semua cadangan', semua.diperiksa === 2, 'diperiksa=' + semua.diperiksa);
  cek('periksaSemua menemukan tepat satu yang rusak', semua.rusak.length === 1, 'rusak=' + semua.rusak.length);
  cek('yang rusak adalah yang dirusak', semua.rusak[0] && semua.rusak[0].nama === '2026-12-05T080000');

  /* 8. Uji pemulihan: isi benar-benar kembali. */
  const pulih = cekBackup.ujiPulihkan({ nama: '2026-12-06T101500' });
  cek('uji pemulihan berhasil', pulih.ok === true, (pulih.temuan || []).join('; '));
  cek('uji pemulihan melaporkan tabel', pulih.tabel >= 2, 'tabel=' + pulih.tabel);
  cek('uji pemulihan melaporkan baris', pulih.baris >= 4, 'baris=' + pulih.baris);
  cek('folder sementara pemulihan sudah dibuang', !fs.existsSync(pulih.ke));

  /* 9. Kerusakan yang terjadi SETELAH pencadangan tetap terdeteksi saat diperiksa. */
  const hasilRusak = await backup.runBackup({ force: true, name: '2026-12-04T070000', dryRun: false });
  cek('cadangan kedua juga lolos (kontrol)', hasilRusak.ok === true, hasilRusak.error || '');

  const dbCadangan2 = path.join(hasilRusak.dir, 'bosp.db');
  fs.writeFileSync(dbCadangan2, Buffer.alloc(8192, 0x42));
  const periksaRusak = cekBackup.periksaCadangan(hasilRusak.dir);
  cek('kerusakan setelah pencadangan tetap terdeteksi saat diperiksa',
    periksaRusak.ok === false && periksaRusak.temuan.length > 0, (periksaRusak.temuan || []).join('; '));

  /* 10. Kalau pemeriksaan menemukan cacat TEPAT setelah menulis, runBackup TIDAK
   * boleh melaporkan sukses. Cabang ini diuji dengan mengganti fungsi pemeriksa
   * sementara (local-backup memanggilnya saat itu juga, jadi penggantian berlaku),
   * supaya tidak perlu benar-benar membuat berkas rusak di tengah penulisan. */
  const asli = cekBackup.periksaCadangan;
  cekBackup.periksaCadangan = () => ({ ok: false, nama: 'uji', temuan: ['uji: cacat buatan'] });
  let hasilGagal = null;
  try {
    hasilGagal = await backup.runBackup({ force: true, name: '2026-12-03T090000' });
  } finally {
    cekBackup.periksaCadangan = asli;
  }
  cek('runBackup menolak mengaku sukses bila pemeriksaan gagal', hasilGagal && hasilGagal.ok === false);
  cek('alasan kegagalannya menyebut CADANGAN_RUSAK',
    Boolean(hasilGagal && /CADANGAN_RUSAK/.test(String(hasilGagal.error))), hasilGagal && hasilGagal.error);
  cek('pemeriksa asli pulih kembali', cekBackup.periksaCadangan === asli);

  assert.ok(lulus + gagal.length >= 18, 'jumlah pemeriksaan tidak wajar');
}

utama()
  .then(() => {
    try { require('../lib/db-local').close(); } catch (_) { /* abaikan */ }
    try { fs.rmSync(akar, { recursive: true, force: true }); } catch (_) { /* Windows kadang masih mengunci */ }
    console.log('');
    if (gagal.length) {
      console.log('CEK BACKUP: GAGAL (' + gagal.length + ' dari ' + (lulus + gagal.length) + ')');
      gagal.forEach((g) => console.log('  ✗ ' + g));
      process.exit(1);
    }
    console.log('CEK BACKUP: LULUS (' + lulus + ' pemeriksaan)');
  })
  .catch((e) => {
    try { require('../lib/db-local').close(); } catch (_) { /* abaikan */ }
    try { fs.rmSync(akar, { recursive: true, force: true }); } catch (_) { /* abaikan */ }
    console.log('CEK BACKUP: GAGAL (galat tak tertangani)');
    console.log('  ' + ((e && e.stack) || e));
    process.exit(1);
  });

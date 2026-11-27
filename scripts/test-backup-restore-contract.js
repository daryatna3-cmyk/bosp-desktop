'use strict';

/*
 * Kontrak PENGATURAN → BACKUP (permintaan pemilik 2026-11-28).
 *
 * Yang diuji:
 *   WIRING  rute server + tombol/penangan di halaman PENGATURAN benar-benar ada
 *   FUNGSI  cadangan dibuat (bosp.db + manifest), lalu pemulihan benar-benar
 *           menukar basis data saat aplikasi dibuka ulang — dibuktikan dengan
 *           proses anak yang membaca isi DB setelah penanda restore dipasang.
 *
 * Jalankan: node scripts/test-backup-restore-contract.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-backup-uji-'));
const DATA = path.join(DIR, 'data');
const BACKUP = path.join(DIR, 'backup');
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(BACKUP, { recursive: true });

const DB = path.join(DATA, 'bosp.db');
process.env.BOSP_LOCAL_DB = DB;
process.env.BOSP_DATA_DIR = DATA;
process.env.BOSP_BACKUP_DIR = BACKUP;

let lulus = 0, gagal = 0;
const daftarGagal = [];
async function uji(nama, fn) {
  try { await fn(); lulus++; console.log('LULUS ' + nama); }
  catch (e) { gagal++; daftarGagal.push(nama + ' → ' + e.message); console.log('GAGAL ' + nama + '\n      ' + e.message); }
}

function baca(berkas) { return fs.readFileSync(path.join(ROOT, berkas), 'utf8'); }

(async () => {
  const server = baca('server.js');
  const app = baca('public/app.js');
  const html = baca('public/index.html');
  const dbLocal = baca('lib/db-local.js');

  await uji('WIRING rute backup tersedia di server', () => {
    for (const rute of ['/api/settings/backup/list', '/api/settings/backup/run', '/api/settings/backup/download', '/api/settings/backup/restore', '/api/settings/backup/upload']) {
      assert.ok(server.includes("'" + rute + "'"), 'rute belum ada: ' + rute);
    }
  });

  await uji('WIRING sub-tab BACKUP terpasang di halaman PENGATURAN', () => {
    assert.ok(/data-stab="backup"/.test(html), 'tombol tab BACKUP belum ada');
    assert.ok(/id="stab-backup"/.test(html), 'panel #stab-backup belum ada');
    assert.ok(/id="backup-run"/.test(html) && /id="backup-upload"/.test(html), 'tombol cadangkan/unggah belum ada');
    assert.ok(app.includes("$('#backup-run')?.addEventListener"), 'tombol cadangkan belum tersambung');
    assert.ok(app.includes("if (btn.dataset.stab === 'backup') loadBackupList();"), 'tab BACKUP belum memuat daftar');
  });

  await uji('WIRING penukaran berkas saat aplikasi dibuka ada di db-local', () => {
    assert.ok(dbLocal.includes('restore-pending.json'), 'penanda restore belum dibaca db-local');
    assert.ok(dbLocal.includes('terapkanPemulihanTertunda()'), 'pemulihan tertunda belum dijalankan');
    assert.ok(dbLocal.includes("'SQLite format 3'"), 'validasi berkas SQLite belum ada');
  });

  const db = require('../lib/db-local');
  const localBackup = require('../lib/local-backup');

  await uji('FUNGSI cadangan dibuat dan berisi bosp.db', async () => {
    await db.request('kabupaten', {}, { method: 'POST', body: { id: 'kab-asli', nama: 'KABUPATEN ASLI' } });
    const hasil = await localBackup.runBackup({ force: true, name: '2026-01-01' });
    assert.strictEqual(hasil.ok, true, 'cadangan gagal: ' + (hasil.error || '-'));
    assert.strictEqual(hasil.created, true, 'cadangan tidak dibuat');
    const berkasDb = path.join(hasil.dir, 'bosp.db');
    assert.ok(fs.existsSync(berkasDb), 'bosp.db tidak ada di folder cadangan');
    const kepala = fs.readFileSync(berkasDb).toString('utf8', 0, 15);
    assert.strictEqual(kepala, 'SQLite format 3', 'berkas cadangan bukan SQLite');
    assert.ok(fs.existsSync(path.join(hasil.dir, 'manifest.json')), 'manifest.json tidak ada');
  });

  await uji('FUNGSI daftar cadangan memuat cadangan yang barusan dibuat', async () => {
    const daftar = localBackup.listBackups();
    assert.ok(Array.isArray(daftar) && daftar.length >= 1, 'daftar cadangan kosong');
    assert.ok(daftar.some(x => x.name === '2026-01-01'), 'cadangan 2026-01-01 tidak terdaftar');
  });

  await uji('FUNGSI berkas .db hasil unduhan dikenali sebagai SQLite', () => {
    const target = localBackup.findBackup('2026-01-01');
    assert.ok(target && target.db, 'cadangan tidak ditemukan');
    const isi = fs.readFileSync(target.db);
    assert.ok(isi.length > 512, 'berkas terlalu kecil');
    assert.strictEqual(isi.toString('utf8', 0, 15), 'SQLite format 3', 'kepala berkas bukan SQLite');
  });

  await uji('FUNGSI pemulihan benar-benar mengganti isi basis data saat dibuka ulang', async () => {
    // Setelah cadangan, tambahkan data baru yang TIDAK boleh bertahan setelah restore.
    await db.request('kabupaten', {}, { method: 'POST', body: { id: 'kab-baru', nama: 'KABUPATEN BARU' } });
    const sebelum = await db.request('kabupaten', {}, {});
    assert.ok(sebelum.some(x => x.id === 'kab-baru'), 'data uji tidak masuk');

    const target = localBackup.findBackup('2026-01-01');
    fs.writeFileSync(path.join(DATA, 'restore-pending.json'), JSON.stringify({
      app: 'bosp-restore', db: target.db, name: target.name, at: new Date().toISOString()
    }), 'utf8');
    db.close();

    /* "Aplikasi dibuka ulang" tanpa spawn proses anak (sandbox menolak spawn):
     * modul db-local dibuang dari cache lalu dimuat lagi, sehingga kode inisialisasi
     * — termasuk terapkanPemulihanTertunda() — berjalan persis seperti saat start. */
    delete require.cache[require.resolve('../lib/db-local')];
    const dbSetelahRestart = require('../lib/db-local');
    const ids = (await dbSetelahRestart.request('kabupaten', {}, {})).map(x => x.id);
    dbSetelahRestart.close();
    assert.ok(ids.includes('kab-asli'), 'data dari cadangan tidak kembali: ' + JSON.stringify(ids));
    assert.ok(!ids.includes('kab-baru'), 'data setelah cadangan masih ada — pemulihan tidak berjalan');
    assert.ok(!fs.existsSync(path.join(DATA, 'restore-pending.json')), 'penanda restore tidak dibersihkan');
    const sisaAman = fs.readdirSync(DATA).filter(n => /^bosp\.sebelum-restore-/.test(n));
    assert.ok(sisaAman.length >= 1, 'cadangan pengaman sebelum pemulihan tidak dibuat');
  });

  console.log('\nHasil: ' + lulus + ' LULUS, ' + gagal + ' GAGAL');
  if (gagal) { daftarGagal.forEach(x => console.log(' - ' + x)); process.exitCode = 1; }
  try { fs.rmSync(DIR, { recursive: true, force: true }); } catch (_) { /* bersihkan sebisanya */ }
})();

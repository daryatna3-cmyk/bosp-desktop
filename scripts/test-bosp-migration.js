'use strict';

/*
 * test-bosp-migration.js — uji Tahap 5 (berkas .bosp) tanpa jaringan.
 *
 * Yang diuji:
 *   1. Tulis & baca berkas .bosp: manifest, jumlah baris, checksum.
 *   2. Deteksi berkas rusak / berubah (checksum tidak cocok).
 *   3. Mode uji (--dry-run) tidak menulis apa pun.
 *   4. Impor sungguhan: urutan kunci asing, isi sekolah/pengguna benar.
 *   5. Impor ulang tanpa --force ditolak; dengan --force idempoten (tidak dobel).
 *   6. Cadangan otomatis dibuat sebelum impor.
 *   7. Skrip ekspor berhenti rapi kalau kredensial Supabase tidak ada (tanpa jaringan).
 *
 * Jalankan: node scripts/test-bosp-migration.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TMP_ROOT = path.join(ROOT, 'data', `.tmp-migrasi-${process.pid}`);

process.env.BOSP_APPDATA = TMP_ROOT;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;

let passed = 0;
const failures = [];
function check(name, condition, detail) {
  if (condition) { passed += 1; console.log('  PASS  ' + name); }
  else { failures.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + name + (detail ? ' :: ' + detail : '')); }
}
function equal(name, actual, expected) {
  check(name, actual === expected, 'dapat ' + JSON.stringify(actual) + ', harus ' + JSON.stringify(expected));
}

const NOW = '2026-01-05T00:00:00.000Z';

function fixtures() {
  return {
    kabupaten: [{ id: 'kab-1', nama: 'Subang', created_at: NOW, updated_at: NOW }],
    kecamatan: [
      { id: 'kec-1', kabupaten_id: 'kab-1', nama: 'Binong', nama_normalized: 'binong', created_at: NOW, updated_at: NOW },
      { id: 'kec-2', kabupaten_id: 'kab-1', nama: 'Pamanukan', nama_normalized: 'pamanukan', created_at: NOW, updated_at: NOW }
    ],
    schools: [
      { id: 'sc-1', npsn: '20232589', nama_sekolah: 'SD NEGERI BANTAR', nama_normalized: 'sd negeri bantar', kecamatan_id: 'kec-1', provinsi: 'Jawa Barat', nama_kepala: 'CASMIN, S.Pd., MM.', nip_kepala: '19681021 199203 1 003', nama_bendahara: 'N. AYATI, SPd.', nip_bendahara: '19660608 198610 2 002', active: 1, created_at: NOW, updated_at: NOW },
      { id: 'sc-2', npsn: '20232590', nama_sekolah: 'SD NEGERI CIBOGO', nama_normalized: 'sd negeri cibogo', kecamatan_id: 'kec-1', provinsi: 'Jawa Barat', nama_kepala: 'SUHERMAN', active: 1, created_at: NOW, updated_at: NOW },
      { id: 'sc-3', npsn: '20232591', nama_sekolah: 'SD NEGERI PAMANUKAN', nama_normalized: 'sd negeri pamanukan', kecamatan_id: 'kec-2', provinsi: 'Jawa Barat', nama_kepala: 'LILIS SURYANI', active: 1, created_at: NOW, updated_at: NOW }
    ],
    users: [
      { id: 'u-1', username: 'sdn_bantar@example.com', password_hash: 'scrypt$aaaa$bbbb', role: 'SEKOLAH', school_id: 'sc-1', active: 1, created_at: NOW, updated_at: NOW },
      { id: 'u-2', username: 'sdn_cibogo@example.com', password_hash: 'scrypt$cccc$dddd', role: 'SEKOLAH', school_id: 'sc-2', active: 1, created_at: NOW, updated_at: NOW },
      { id: 'u-3', username: 'sdn_pamanukan@example.com', password_hash: 'scrypt$eeee$ffff', role: 'SEKOLAH', school_id: 'sc-3', active: 1, created_at: NOW, updated_at: NOW }
    ],
    bosp_periods: [{ id: 'per-1', tahun_anggaran: 2026, semester: 1, nama_periode: 'Semester 1 2026', status: 'OPEN', created_at: NOW, updated_at: NOW }],
    transaction_datasets: [
      { id: 'ds-1', school_id: 'sc-1', periode_id: 'per-1', dataset_type: 'BKU', status: 'SYNCED', metadata: '{"sumber":"uji"}', created_at: NOW, updated_at: NOW },
      { id: 'ds-2', school_id: 'sc-1', periode_id: 'per-1', dataset_type: 'BHP', status: 'SYNCED', metadata: '{}', created_at: NOW, updated_at: NOW }
    ],
    bku: [
      { id: 'bku-1', school_id: 'sc-1', periode: '2026-1', periode_id: 'per-1', dataset_id: 'ds-1', tanggal: '2026-01-05', uraian: 'Saldo awal', penerimaan: 10000000, pengeluaran: 0, saldo: 10000000, created_at: NOW, updated_at: NOW },
      { id: 'bku-2', school_id: 'sc-1', periode: '2026-1', periode_id: 'per-1', dataset_id: 'ds-1', tanggal: '2026-01-06', uraian: 'Belanja ATK', penerimaan: 0, pengeluaran: 250000, saldo: 9750000, created_at: NOW, updated_at: NOW }
    ],
    bhp: [
      { id: 'bhp-1', school_id: 'sc-1', periode: '2026-1', periode_id: 'per-1', dataset_id: 'ds-2', tanggal: '2026-01-06', uraian: 'Kertas HVS', jumlah: 10, harga_satuan: 50000, realisasi: 500000, created_at: NOW, updated_at: NOW }
    ],
    arkas_datasets: [
      { id: 'ark-1', school_id: 'sc-1', periode_id: 'per-1', status: 'SYNCED', rows: '[]', metadata: '{}', created_at: NOW, updated_at: NOW }
    ],
    admin_period_settings: [
      { scope_type: 'KABUPATEN', scope_id: 'kab-1', periode_id: 'per-1', created_at: NOW, updated_at: NOW }
    ]
  };
}

async function main() {
  fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  fs.mkdirSync(TMP_ROOT, { recursive: true });

  const appPaths = require('../lib/app-paths');
  appPaths.applyEnvDefaults();
  appPaths.ensureLayout({ skipMigration: true });

  const bospFile = require('../lib/bosp-file');
  const { importBundle } = require('../lib/bosp-import');
  const db = require('../lib/db-local');

  const bundlePath = path.join(TMP_ROOT, 'uji.bosp');

  console.log('\n[1] Tulis & baca berkas .bosp');
  const tables = fixtures();
  const written = await bospFile.writeBundle({ outPath: bundlePath, tables, source: { host: 'uji.local' } });
  check('berkas dibuat', fs.existsSync(bundlePath));
  check('ukuran wajar', written.bytes > 500, String(written.bytes));
  equal('jumlah sekolah di manifest', written.manifest.counts.schools, 3);
  equal('total baris manifest', written.manifest.totalRows, 17);

  const dibaca = await bospFile.readBundle(bundlePath);
  equal('tabel terbaca lengkap', Object.keys(dibaca.tables).length, 10);
  equal('baris BKU terbaca', dibaca.tables.bku.length, 2);
  equal('nama kepala ikut terbaca', dibaca.tables.schools[0].nama_kepala, 'CASMIN, S.Pd., MM.');
  equal('hash password ikut terbaca', dibaca.tables.users[0].password_hash, 'scrypt$aaaa$bbbb');

  console.log('\n[2] Deteksi berkas rusak');
  const JSZip = require('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(bundlePath));
  const asli = await zip.file('tables/schools.ndjson').async('string');
  zip.file('tables/schools.ndjson', asli.replace('CASMIN', 'CASMIN2'));
  fs.writeFileSync(path.join(TMP_ROOT, 'rusak.bosp'), await zip.generateAsync({ type: 'nodebuffer' }));
  let pesanRusak = '';
  try {
    await bospFile.readBundle(path.join(TMP_ROOT, 'rusak.bosp'));
  } catch (error) { pesanRusak = error.message; }
  check('berkas berubah ditolak', /checksum tidak cocok/.test(pesanRusak), pesanRusak);

  let pesanFormat = '';
  fs.writeFileSync(path.join(TMP_ROOT, 'bukan.bosp'), 'bukan zip');
  try { await bospFile.readBundle(path.join(TMP_ROOT, 'bukan.bosp')); } catch (error) { pesanFormat = error.message; }
  check('berkas bukan .bosp ditolak', pesanFormat.length > 0);

  console.log('\n[3] Mode uji (dry-run)');
  const kering = await importBundle(bundlePath, { dryRun: true });
  equal('dry-run melaporkan 3 sekolah', kering.tables.schools, 3);
  equal('basis data masih kosong setelah dry-run', db.tableSummary().tables.schools, 0);
  check('tidak ada cadangan dibuat saat dry-run', !fs.existsSync(path.join(appPaths.BACKUP_DIR, 'sebelum-impor-uji')));

  console.log('\n[4] Impor sungguhan');
  const hasil = await importBundle(bundlePath, {});
  equal('sekolah masuk', db.tableSummary().tables.schools, 3);
  equal('pengguna masuk', db.tableSummary().tables.users, 3);
  equal('baris BKU masuk', db.tableSummary().tables.bku, 2);
  equal('baris BHP masuk', db.tableSummary().tables.bhp, 1);
  equal('pengaturan periode masuk', db.tableSummary().tables.admin_period_settings, 1);
  check('tidak ada baris gagal', hasil.failed.length === 0, JSON.stringify(hasil.failed.slice(0, 3)));
  check('cadangan sebelum impor dibuat', Boolean(hasil.backupDir) && fs.existsSync(hasil.backupDir), String(hasil.backupDir));

  const sekolah = await db.request('schools', { npsn: 'eq.20232589' });
  equal('data kepala sekolah utuh', sekolah[0] && sekolah[0].nama_kepala, 'CASMIN, S.Pd., MM.');
  equal('NIP bendahara utuh', sekolah[0] && sekolah[0].nip_bendahara, '19660608 198610 2 002');

  const login = await db.request('users', { username: 'eq.sdn_bantar@example.com' });
  equal('hash password terbawa', login[0] && login[0].password_hash, 'scrypt$aaaa$bbbb');

  console.log('\n[5] Impor ulang');
  let pesanTolak = '';
  try { await importBundle(bundlePath, {}); } catch (error) { pesanTolak = error.code || error.message; }
  equal('impor ulang tanpa --force ditolak', pesanTolak, 'TABEL_SUDAH_TERISI');

  const ulang = await importBundle(bundlePath, { force: true });
  equal('sekolah tidak dobel setelah --force', db.tableSummary().tables.schools, 3);
  equal('pengguna tidak dobel setelah --force', db.tableSummary().tables.users, 3);
  equal('pengaturan periode tidak dobel', db.tableSummary().tables.admin_period_settings, 1);
  check('impor ulang tetap tanpa galat', ulang.failed.length === 0);

  console.log('\n[7] Ganti total (id produksi berbeda dari id lokal)');
  // Akun darurat lokal yang harus selamat dari penggantian.
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'local-admin', username: 'admin', password_hash: 'scrypt$9999$8888', role: 'SUPER_ADMIN', active: 1 } });
  const sessionsPath = path.join(TMP_ROOT, 'data', 'sessions.json');
  fs.writeFileSync(sessionsPath, '{"token-lama":{}}');

  // Berkas "produksi": isi sama, id berbeda (seperti UUID vs school-<hash>).
  const salinan = JSON.parse(JSON.stringify(tables));
  const idMap = new Map();
  for (const baris of salinan.kabupaten || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.kecamatan || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.schools || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.users || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.bosp_periods || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.transaction_datasets || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.bku || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.bhp || []) idMap.set(baris.id, 'prod-' + baris.id);
  for (const baris of salinan.arkas_datasets || []) idMap.set(baris.id, 'prod-' + baris.id);
  const petakan = nilai => (idMap.has(String(nilai)) ? idMap.get(String(nilai)) : nilai);
  for (const daftar of Object.values(salinan)) {
    if (!Array.isArray(daftar)) continue;
    for (const baris of daftar) {
      for (const kolom of ['id', 'school_id', 'kecamatan_id', 'kabupaten_id', 'periode_id', 'dataset_id', 'scope_id']) {
        if (baris[kolom] !== undefined && baris[kolom] !== null) baris[kolom] = petakan(baris[kolom]);
      }
    }
  }
  const bundleProd = path.join(TMP_ROOT, 'produksi.bosp');
  await bospFile.writeBundle({ outPath: bundleProd, tables: salinan, source: { host: 'produksi.tiruan' } });

  const keringProd = await importBundle(bundleProd, { dryRun: true });
  equal('dry-run mendeteksi bentrok id', keringProd.analisa.bentrok, 6); // 3 sekolah + 3 pengguna

  let pesanGanti = '';
  try { await importBundle(bundleProd, {}); } catch (error) { pesanGanti = error.code || error.message; }
  equal('gabung tanpa --replace ditolak saat tabel terisi', pesanGanti, 'TABEL_SUDAH_TERISI');

  const ganti = await importBundle(bundleProd, { replace: true, backup: false });
  check('mode ganti dilaporkan', ganti.mode === 'replace');
  const sesudah = db.tableSummary().tables;
  equal('sekolah tidak dobel setelah ganti', sesudah.schools, 3);
  equal('pengguna = 3 dari berkas + 1 admin lokal', sesudah.users, 4);
  equal('BKU dari berkas produksi', sesudah.bku, 2);
  equal('dataset ikut terganti', sesudah.transaction_datasets, 2);

  const sekolahBaru = await db.request('schools', { select: 'id,npsn,nama_kepala' });
  check('id sekolah memakai id berkas', sekolahBaru.every(s => String(s.id).startsWith('prod-')), JSON.stringify(sekolahBaru.map(s => s.id)));
  check('data kepala dari berkas terpakai', sekolahBaru.some(s => s.nama_kepala === 'CASMIN, S.Pd., MM.'));
  const unikNpsn = new Set(sekolahBaru.map(s => String(s.npsn)));
  equal('npsn tetap unik', unikNpsn.size, 3);

  const adminLokal = await db.request('users', { username: 'eq.admin' });
  equal('akun admin lokal dipertahankan', adminLokal.length, 1);
  check('admin lokal dilepas dari sekolah', adminLokal[0] && adminLokal[0].school_id === null, JSON.stringify(adminLokal[0]));
  equal('kata sandi admin lokal utuh', adminLokal[0] && adminLokal[0].password_hash, 'scrypt$9999$8888');
  check('sesi login dikosongkan', !fs.existsSync(sessionsPath));
  check('tidak ada baris gagal', ganti.failed.length === 0);

  const datasets = await db.request('transaction_datasets', { select: 'id' });
  const idDataset = new Set(datasets.map(d => String(d.id)));
  const bkuRows = await db.request('bku', { select: 'id,dataset_id' });
  check('semua BKU menunjuk dataset yang ada', bkuRows.every(r => !r.dataset_id || idDataset.has(String(r.dataset_id))), JSON.stringify(bkuRows));

  console.log('\n[6] Skrip ekspor tanpa kredensial');
  let keluaran = '';
  let kodeKeluar = 0;
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'ekspor-supabase.js')], {
      env: Object.assign({}, process.env, { SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' }),
      encoding: 'utf8',
      stdio: 'pipe'
    });
  } catch (error) {
    kodeKeluar = error.status;
    keluaran = String(error.stdout || '') + String(error.stderr || '');
  }
  if (kodeKeluar === null) {
    // Sebagian lingkungan (sandbox) memblokir proses anak. Bukan kegagalan kode.
    console.log('  SKIP  skrip ekspor tidak bisa dijalankan sebagai proses anak di lingkungan ini');
  } else {
    equal('skrip ekspor berhenti dengan kode 1', kodeKeluar, 1);
    check('skrip ekspor menjelaskan kredensial kurang', /SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi/.test(keluaran), keluaran.trim());
  }

  db.close();
  fs.rmSync(TMP_ROOT, { recursive: true, force: true });

  console.log('\n==================================================');
  console.log('LULUS: ' + passed + ' pemeriksaan');
  if (failures.length) {
    console.log('GAGAL: ' + failures.length + ' pemeriksaan');
    for (const item of failures) console.log('  - ' + item);
  }
  console.log('==================================================');
  process.exit(failures.length ? 1 : 0);
}

main().catch(error => {
  console.error('[test-bosp-migration] gagal total:', error);
  process.exit(1);
});

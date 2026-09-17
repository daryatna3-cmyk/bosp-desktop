'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

/*
 * Memuat .env seperti skrip lain di proyek ini (verify-supabase.js, provision-admins.js,
 * verify-admins.js, server.js). Tanpa baris ini DATABASE_URL tidak pernah terbaca, dan
 * perintah apa pun gagal dengan "DATABASE_URL wajib diisi" walau .env sudah terisi.
 */
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const ROOT = path.join(__dirname, '..');
const BACKUP_ROOT = path.resolve(process.env.BOSP_BACKUP_DIR || path.join(ROOT, 'backup', 'database'));
const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);

function usage() {
  console.log('Usage: node scripts/backup-restore.js backup [output-dir]');
  console.log('       node scripts/backup-restore.js verify <backup-dir>');
  console.log('       node scripts/backup-restore.js restore <backup-dir> --confirm --target <RESTORE_DATABASE_URL>');
  console.log('       node scripts/backup-restore.js rehearsal --confirm --target <RESTORE_DATABASE_URL>');
  console.log('  --target boleh dilewati bila RESTORE_DATABASE_URL sudah ada di .env.');
}
function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
/*
 * pg_dump/psql tidak selalu ada di PATH. Di Windows, PostgreSQL terpasang di
 * foldernya sendiri (C:\Program Files\PostgreSQL\<versi>\bin) dan PATH baru
 * terbaca oleh proses yang dibuka SESUDAH diubah — jadi terminal yang sudah
 * terbuka sejak sebelum perubahan tetap gagal. Karena itu jalur bakunya
 * dicoba lebih dulu, supaya skrip ini jalan tanpa mengubah lingkungan.
 * Bisa juga dipaksa lewat BOSP_PG_BIN.
 */
function jalurBiner(command) {
  const ext = process.platform === 'win32' ? '.exe' : '';
  const dirs = [
    process.env.BOSP_PG_BIN,
    process.platform === 'win32' ? 'C:\\Program Files\\PostgreSQL\\18\\bin' : null,
    '/usr/bin',
    '/usr/local/bin',
    '/opt/homebrew/bin'
  ].filter(Boolean);
  for (const dir of dirs) {
    const full = path.join(dir, command + ext);
    if (fs.existsSync(full)) return full;
  }
  return command;
}
function run(command, args, env = {}) {
  const result = spawnSync(jalurBiner(command), args, { stdio: 'inherit', env: { ...process.env, ...env }, shell: false });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} gagal dengan exit code ${result.status}`);
}
function requireCommandConfig(name) {
  if (!process.env[name]) throw new Error(`${name} wajib diisi.`);
  return process.env[name];
}
function backup(outputDir = path.join(BACKUP_ROOT, timestamp)) {
  const databaseUrl = requireCommandConfig('DATABASE_URL');
  fs.mkdirSync(outputDir, { recursive: true });
  const schema = path.join(outputDir, 'schema.sql');
  const data = path.join(outputDir, 'data.sql');
  /*
   * `--schema=public` WAJIB. Ditemukan dari latihan pulih 2026-09-17: tanpa ini
   * pg_dump menyertakan 8 skema internal Supabase — auth, extensions, graphql,
   * graphql_public, pgbouncer, realtime, storage, vault — dan SEMUANYA sudah ada
   * di setiap project Supabase. Akibatnya `psql` gagal dengan "schema ... already
   * exists", lalu tidak ada satu pun tabel aplikasi yang terpasang di target:
   * latihan pulih melaporkan 0 tabel di `public`. Aplikasi ini hanya memiliki
   * skema `public`, jadi hanya itu yang perlu dicadangkan. Sampingannya: cadangan
   * jadi lebih kecil, dan tabel auth milik Supabase tidak ikut tercadang.
   */
  run('pg_dump', ['--dbname', databaseUrl, '--schema-only', '--schema=public', '--no-owner', '--no-privileges', '--file', schema]);
  run('pg_dump', ['--dbname', databaseUrl, '--data-only', '--schema=public', '--no-owner', '--no-privileges', '--file', data]);
  const manifest = {
    created_at: new Date().toISOString(),
    source: 'DATABASE_URL',
    files: { schema: { path: 'schema.sql', sha256: sha256(schema), bytes: fs.statSync(schema).size }, data: { path: 'data.sql', sha256: sha256(data), bytes: fs.statSync(data).size } }
  };
  fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Backup selesai: ${outputDir}`);
}
function verify(inputDir) {
  const dir = path.resolve(inputDir);
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) throw new Error('manifest.json tidak ditemukan.');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const key of ['schema', 'data']) {
    const item = manifest.files && manifest.files[key];
    if (!item) throw new Error(`Manifest ${key} tidak lengkap.`);
    const file = path.join(dir, item.path);
    if (!fs.existsSync(file)) throw new Error(`${item.path} tidak ditemukan.`);
    if (fs.statSync(file).size !== item.bytes) throw new Error(`${item.path} ukuran berubah.`);
    if (sha256(file) !== item.sha256) throw new Error(`${item.path} checksum tidak cocok.`);
    const content = fs.readFileSync(file, 'utf8');
    if (!content.includes('PostgreSQL database dump') && !content.includes('CREATE')) throw new Error(`${item.path} bukan dump PostgreSQL yang valid.`);
  }
  console.log(`Backup verify PASS: ${dir}`);
}
function restore(inputDir, targetUrl, confirmed) {
  if (!confirmed) throw new Error('Restore memerlukan --confirm.');
  if (!targetUrl) throw new Error('Restore memerlukan --target RESTORE_DATABASE_URL.');
  const sourceUrl = process.env.DATABASE_URL || '';
  if (sourceUrl && targetUrl === sourceUrl) throw new Error('Target restore tidak boleh sama dengan DATABASE_URL sumber.');
  verify(inputDir);
  const dir = path.resolve(inputDir);
  run('psql', ['--dbname', targetUrl, '--file', path.join(dir, 'schema.sql')]);
  run('psql', ['--dbname', targetUrl, '--file', path.join(dir, 'data.sql')]);
  console.log(`Restore selesai ke target terpisah: ${targetUrl.replace(/\/\/[^@]+@/, '//***@')}`);
}

/*
 * Latihan pulih (keputusan 97): cadangkan -> verifikasi -> pulihkan ke basis data
 * target yang TERPISAH. Gunanya membuktikan cadangan benar-benar bisa dipulihkan
 * SEBELUM dipakai sungguhan. Cadangannya sengaja ditinggal di diska supaya bisa
 * diperiksa ulang.
 */
function rehearsal(targetUrl, confirmed) {
  if (!confirmed) throw new Error('Latihan pulih memerlukan --confirm.');
  if (!targetUrl) throw new Error('Latihan pulih memerlukan --target RESTORE_DATABASE_URL.');
  const sourceUrl = process.env.DATABASE_URL || '';
  if (!sourceUrl) throw new Error('DATABASE_URL belum diisi — tidak ada yang bisa dicadangkan.');
  if (targetUrl === sourceUrl) throw new Error('Target latihan tidak boleh sama dengan DATABASE_URL sumber.');
  const dir = path.join(BACKUP_ROOT, `latihan-${timestamp}`);
  console.log('1/3 Mencadangkan basis data sumber ...');
  backup(dir);
  console.log('2/3 Memverifikasi checksum ...');
  verify(dir);
  console.log('3/3 Memulihkan ke target terpisah ...');
  restore(dir, targetUrl, true);
  console.log(`Latihan pulih SELESAI. Cadangan tersimpan di: ${dir}`);
}

const [action, input, ...flags] = process.argv.slice(2);
try {
  if (action === 'backup') backup(input || undefined);
  else if (action === 'verify') verify(input);
  else if (action === 'restore') restore(input, flags[flags.indexOf('--target') + 1] || process.env.RESTORE_DATABASE_URL, flags.includes('--confirm'));
  else if (action === 'rehearsal') {
    const ti = process.argv.indexOf('--target');
    rehearsal(ti > -1 ? process.argv[ti + 1] : process.env.RESTORE_DATABASE_URL, process.argv.includes('--confirm'));
  }
  else { usage(); process.exitCode = 2; }
} catch (error) {
  console.error(`backup-restore: ${error.message}`);
  process.exitCode = 1;
}

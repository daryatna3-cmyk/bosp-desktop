'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const BACKUP_ROOT = path.resolve(process.env.BOSP_BACKUP_DIR || path.join(ROOT, 'backup', 'database'));
const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);

function usage() {
  console.log('Usage: node scripts/backup-restore.js backup [output-dir]');
  console.log('       node scripts/backup-restore.js verify <backup-dir>');
  console.log('       node scripts/backup-restore.js restore <backup-dir> --confirm --target <RESTORE_DATABASE_URL>');
}
function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function run(command, args, env = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', env: { ...process.env, ...env }, shell: false });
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
  run('pg_dump', ['--dbname', databaseUrl, '--schema-only', '--no-owner', '--no-privileges', '--file', schema]);
  run('pg_dump', ['--dbname', databaseUrl, '--data-only', '--no-owner', '--no-privileges', '--file', data]);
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

const [action, input, ...flags] = process.argv.slice(2);
try {
  if (action === 'backup') backup(input || undefined);
  else if (action === 'verify') verify(input);
  else if (action === 'restore') restore(input, flags[flags.indexOf('--target') + 1], flags.includes('--confirm'));
  else { usage(); process.exitCode = 2; }
} catch (error) {
  console.error(`backup-restore: ${error.message}`);
  process.exitCode = 1;
}

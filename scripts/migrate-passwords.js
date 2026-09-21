'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const { viewSheet, applyEdits } = require('../lib/xlsx-ops');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, '..');
const CURRENT_XLSX = path.join(ROOT, 'template', 'current.xlsx');
const BACKUP_DIR = path.join(ROOT, 'template', 'backups');

function isPasswordHash(value) {
  return /^scrypt\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/.test(String(value || ''));
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derivedKey).toString('base64url')}`;
}

async function main() {
  if (!fs.existsSync(CURRENT_XLSX)) throw new Error(`File tidak ditemukan: ${CURRENT_XLSX}`);
  const sheet = await viewSheet('DAFTAR SEKOLAH', 5000, null, CURRENT_XLSX);
  const cells = {};
  let candidates = 0;
  for (const row of sheet.rows || []) {
    const byColumn = Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v]));
    const password = String(byColumn.Q == null ? '' : byColumn.Q).trim();
    if (!password || isPasswordHash(password)) continue;
    candidates += 1;
    cells[`Q${row.r}`] = await hashPassword(password);
  }

  console.log(`Password plaintext terdeteksi: ${candidates}`);
  if (!candidates || !process.argv.includes('--apply')) {
    console.log(process.argv.includes('--apply') ? 'Tidak ada perubahan.' : 'Mode dry-run. Jalankan ulang dengan --apply untuk menerapkan.');
    return;
  }

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const backup = path.join(BACKUP_DIR, `current-before-password-migration-${Date.now()}.xlsx`);
  fs.copyFileSync(CURRENT_XLSX, backup);
  try {
    await applyEdits('DAFTAR SEKOLAH', cells, [], CURRENT_XLSX, CURRENT_XLSX);
  } catch (error) {
    console.error(`[migrate-passwords] Migrasi GAGAL. Salinan pra-migrasi berisi sandi TEKS BIASA disimpan di: ${backup}`);
    throw error;
  }
  // Migrasi BERHASIL: salinan itu memuat sandi TEKS BIASA, jadi tidak boleh ditinggalkan di diska.
  // Kalau migrasi gagal, salinan di atas sengaja DIPERTAHANKAN sebagai jalan pulang.
  fs.rmSync(backup, { force: true });
  try { fs.rmdirSync(BACKUP_DIR); } catch { /* biarkan bila masih ada berkas lain di sana */ }
  console.log('Migrasi selesai. Salinan pra-migrasi (sandi teks biasa) sudah dihapus dari diska.');
}

main().catch(error => {
  console.error('[migrate-passwords]', error.message);
  process.exitCode = 1;
});

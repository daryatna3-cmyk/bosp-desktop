'use strict';

/*
 * desktop-reset-password.js — buat/atur ulang akun admin versi DESKTOP.
 *
 * Pemakaian:
 *   node scripts/desktop-reset-password.js --user admin
 *   node scripts/desktop-reset-password.js --user admin --password "Rahasia123"
 *   node scripts/desktop-reset-password.js --user admin --role ADMIN_KABUPATEN
 *
 * Tanpa --password, password acak dibuat dan dicetak SEKALI di konsol.
 * Perintah ini hanya menulis ke basis data lokal (data/bosp.db) — tidak ada
 * jaringan, tidak menyentuh Supabase produksi, dan tidak membaca .env produksi.
 */

const fs = require('fs');
const path = require('path');
const reset = require('../lib/local-admin-reset');

function arg(name, fallback = '') {
  const index = process.argv.indexOf('--' + name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
}

async function main() {
  const username = String(arg('user') || '').trim();
  const password = String(arg('password') || '').trim();
  const role = String(arg('role') || 'SUPER_ADMIN').trim().toUpperCase();
  if (!username) {
    console.error('Wajib: --user <username>');
    process.exitCode = 1;
    return;
  }
  const file = path.join(reset.DATA_DIR, 'reset-password.cli.txt');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${username}|${password}|${role}\n`, 'utf8');
  const result = await reset.applyOnStartup({ file });
  if (result.appliedFile && fs.existsSync(result.appliedFile)) {
    // Berkas sementara berisi password polos: hapus setelah diproses.
    try { fs.unlinkSync(result.appliedFile); } catch (_) {}
  }
  const item = result.results[0] || {};
  if (item.status === 'GAGAL' || item.status === 'DITOLAK') {
    console.error('GAGAL: ' + (item.reason || item.status));
    process.exitCode = 1;
    return;
  }
  console.log('\nAkun lokal siap dipakai:');
  console.log('  username : ' + username);
  console.log('  role     : ' + (item.role || role));
  console.log('  status   : ' + item.status);
  if (item.password) {
    console.log('  password : ' + item.password + '   (hanya ditampilkan sekali — catat sekarang)');
  } else {
    console.log('  password : sesuai yang diberikan lewat --password');
  }
  console.log('\nBasis data: ' + reset.DATA_DIR);
}

main().catch(error => {
  console.error('[desktop-reset-password]', error.message);
  process.exitCode = 1;
});

'use strict';
/*
 * siapkan-seed-admin.js — memberi sandi AWAL yang diketahui untuk semua akun
 * admin di seed paket, supaya laptop yang baru memasang aplikasi bisa login
 * sebagai admin tanpa menebak sandi acak yang tidak pernah dicatat.
 *
 * Aturan sandi (mudah dibagikan, wajib diganti saat login pertama):
 *   ADMIN_KECAMATAN : Bosp-<NamaKecamatanTanpaSpasi>-2026  -> Bosp-PagadenBarat-2026
 *   ADMIN_KABUPATEN : Bosp-Kabupaten-2026
 *   SUPER_ADMIN     : Bosp-Superadmin-2026
 *
 * Pemakaian:
 *   node scripts/siapkan-seed-admin.js              -> hanya seed/bosp.db
 *   node scripts/siapkan-seed-admin.js --terpasang  -> seed + data %APPDATA%
 *   node scripts/siapkan-seed-admin.js --cek        -> hanya memeriksa, tidak menulis
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const { DatabaseSync } = require('node:sqlite');

const scryptAsync = promisify(crypto.scrypt);
const AKAR = path.join(__dirname, '..');
const SEED = path.join(AKAR, 'seed', 'bosp.db');
const TERPASANG = path.join(process.env.APPDATA || '', 'BOSP', 'data', 'bosp.db');
const KELUARAN = path.join(AKAR, '_private', 'kredensial-awal-admin-1.0.21.txt');

const arg = new Set(process.argv.slice(2));
const hanyaCek = arg.has('--cek');
const ikutTerpasang = arg.has('--terpasang');

async function hashPassword(value) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(value).trim(), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}

function sandiUntuk(baris) {
  if (baris.role === 'SUPER_ADMIN') return 'Bosp-Superadmin-2026';
  if (baris.role === 'ADMIN_KABUPATEN') return 'Bosp-Kabupaten-2026';
  const nama = String(baris.kecamatan || baris.username || '')
    .replace(/^kec\.\s*/i, '')
    .replace(/@.*$/, '')
    .replace(/[^A-Za-z0-9]/g, '');
  const rapi = nama ? nama.charAt(0).toUpperCase() + nama.slice(1) : 'Kecamatan';
  return 'Bosp-' + rapi + '-2026';
}

async function proses(label, file) {
  if (!fs.existsSync(file)) { console.log(label + ': berkas tidak ada -> ' + file); return []; }
  const db = new DatabaseSync(file);
  const baris = db.prepare(`
    select u.id, u.username, u.role, k.nama as kecamatan
    from users u left join kecamatan k on k.id = u.kecamatan_id
    where u.role in ('SUPER_ADMIN','ADMIN_KABUPATEN','ADMIN_KECAMATAN')
    order by u.role, u.username`).all();
  console.log(label + ': ' + baris.length + ' akun admin');
  const hasil = [];
  const ubah = db.prepare('update users set password_hash = ?, active = 1, must_change_password = 1 where id = ?');
  for (const b of baris) {
    const sandi = sandiUntuk(b);
    hasil.push({ peran: b.role, username: b.username, sandi });
    if (!hanyaCek) ubah.run(await hashPassword(sandi), b.id);
  }
  db.close();
  return hasil;
}

(async () => {
  const dariSeed = await proses('seed', SEED);
  let dariTerpasang = [];
  if (ikutTerpasang) dariTerpasang = await proses('terpasang', TERPASANG);

  if (hanyaCek) {
    for (const h of dariSeed) console.log('  ' + h.peran.padEnd(16) + h.username.padEnd(34) + h.sandi);
    return;
  }

  const isi = [
    'KREDENSIAL AWAL ADMIN — PAKET 1.0.21',
    'Sandi ini berlaku di setiap laptop yang baru memasang aplikasi, dan wajib diganti saat login pertama.',
    'Jangan kirim lewat obrolan grup. Bagikan satu per satu ke admin yang bersangkutan.',
    '',
    'PERAN\tUSERNAME\tSANDI AWAL'
  ];
  for (const h of dariSeed) isi.push([h.peran, h.username, h.sandi].join('\t'));
  fs.mkdirSync(path.dirname(KELUARAN), { recursive: true });
  fs.writeFileSync(KELUARAN, isi.join('\r\n') + '\r\n', { encoding: 'utf8', mode: 0o600 });

  console.log('seed diperbarui: ' + dariSeed.length + ' akun');
  if (ikutTerpasang) console.log('data terpasang diperbarui: ' + dariTerpasang.length + ' akun');
  console.log('daftar sandi: ' + KELUARAN);
})().catch((e) => { console.error('GAGAL: ' + (e && e.stack ? e.stack : e)); process.exitCode = 1; });

'use strict';

/*
 * kredensial-lokal.js — menyimpan sandi login di komputer ini supaya tidak perlu
 * mengetik ulang (permintaan pemilik aplikasi, karena tidak ada menu "lupa sandi").
 *
 * Desain keamanan:
 *   - Sandi TIDAK disimpan sebagai teks asli. Yang masuk basis data adalah
 *     AES-256-GCM: `v1:<iv>:<tag>:<ciphertext>` (semua base64).
 *   - Kunci enkripsi dibuat acak 32 byte saat pertama dipakai, disimpan di
 *     %APPDATA%\BOSP\data\kunci-kredensial.bin dengan izin 0600.
 *   - Artinya: siapa pun yang bisa membaca folder data pemilik tetap bisa
 *     membuka sandi. Ini kenyamanan untuk komputer pribadi, BUKAN pengganti
 *     manajemen sandi. Jangan dipakai di komputer bersama.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('./db-local');
const appPaths = require('./app-paths');

const FILE_KUNCI = path.join(appPaths.DATA_DIR, 'kunci-kredensial.bin');

function kunci() {
  if (fs.existsSync(FILE_KUNCI)) {
    const isi = fs.readFileSync(FILE_KUNCI);
    if (isi.length === 32) return isi;
  }
  fs.mkdirSync(path.dirname(FILE_KUNCI), { recursive: true });
  const baru = crypto.randomBytes(32);
  fs.writeFileSync(FILE_KUNCI, baru, { mode: 0o600 });
  return baru;
}

function enkripsi(teks) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', kunci(), iv);
  const isi = Buffer.concat([cipher.update(String(teks), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), isi.toString('base64')].join(':');
}

function dekripsi(blob) {
  const bagian = String(blob || '').split(':');
  if (bagian.length !== 4 || bagian[0] !== 'v1') throw new Error('Format kredensial tidak dikenal.');
  const iv = Buffer.from(bagian[1], 'base64');
  const tag = Buffer.from(bagian[2], 'base64');
  const isi = Buffer.from(bagian[3], 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', kunci(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(isi), decipher.final()]).toString('utf8');
}

async function simpan(username, password) {
  const nama = String(username || '').trim();
  if (!nama || !password) throw new Error('Username dan password wajib diisi.');
  await db.request('kredensial_lokal', { on_conflict: 'username' }, {
    method: 'POST',
    body: { username: nama, secret: enkripsi(password), diperbarui: new Date().toISOString(), updated_at: new Date().toISOString() }
  });
  return { username: nama };
}

async function hapus(username) {
  const nama = String(username || '').trim();
  if (!nama) return { dihapus: 0 };
  await db.request('kredensial_lokal', { username: 'eq.' + nama }, { method: 'DELETE' });
  return { dihapus: 1 };
}

async function ambil() {
  let baris = [];
  try {
    baris = await db.request('kredensial_lokal', {});
  } catch (_) {
    return null;
  }
  if (!baris || !baris.length) return null;
  const terbaru = baris.slice().sort((a, b) => String(b.diperbarui || '').localeCompare(String(a.diperbarui || '')))[0];
  try {
    return { username: terbaru.username, password: dekripsi(terbaru.secret) };
  } catch (_) {
    return null;
  }
}

module.exports = { simpan, ambil, hapus, enkripsi, dekripsi, FILE_KUNCI };

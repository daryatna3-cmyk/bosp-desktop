'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const { viewSheet } = require('../lib/xlsx-ops');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, '..');
const ADMIN_XLSX = path.join(ROOT, 'Akun Admin.xlsx');
const PRIVATE_DIR = path.join(ROOT, '_private');
const CREDENTIALS_OUT = path.join(PRIVATE_DIR, 'admin-temporary-credentials.txt');
const SUPABASE_URL = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

function text(value) { return String(value == null ? '' : value).replace(/\s+/g, ' ').trim(); }
function normalize(value) { return text(value).replace(/^Kec\.\s*/i, '').replace(/^Kab\.\s*/i, '').trim().toLocaleLowerCase('id-ID'); }
function hashDisplay(value) { return crypto.createHash('sha256').update(value).digest('hex').slice(0, 12); }
function makeTemporaryPassword(email, role) {
  const seed = crypto.randomBytes(18).toString('base64url');
  return `Bosp-${role.replace(/[^A-Z]/g, '').slice(0, 5)}-${seed}`;
}
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}
function assertConfig() {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib ada di .env.');
}
async function request(table, params = {}, options = {}) {
  assertConfig();
  const url = new URL(`/rest/v1/${table}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}`, Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.prefer ? { Prefer: options.prefer } : {}) },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${body.slice(0, 250)}`);
  return body ? JSON.parse(body) : null;
}
async function main() {
  const sheet = await viewSheet('DAFTAR SEKOLAH', 100, null, ADMIN_XLSX);
  const rows = (sheet.rows || []).map(row => Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v])));
  const records = [];
  for (const row of rows) {
    const label = text(row.B);
    const username = text(row.C);
    if (!username || ['akun', 'daftar', 'daftar sekolah'].includes(label.toLocaleLowerCase('id-ID'))) continue;
    if (label.toLocaleLowerCase('id-ID') === 'super admin') records.push({ username, role: 'SUPER_ADMIN', kecamatan: null, kabupaten: null });
    else if (label.toLocaleLowerCase('id-ID').startsWith('kab.')) records.push({ username, role: 'ADMIN_KABUPATEN', kecamatan: null, kabupaten: normalize(label) });
    else if (label.toLocaleLowerCase('id-ID').startsWith('kec.')) records.push({ username, role: 'ADMIN_KECAMATAN', kecamatan: normalize(label), kabupaten: 'subang' });
  }
  if (records.length !== 32 || new Set(records.map(x => x.username.toLowerCase())).size !== 32) throw new Error(`Target akun tidak valid: ${records.length}`);
  const excluded = records.filter(record => record.role === 'SUPER_ADMIN' || (record.role === 'ADMIN_KECAMATAN' && record.kecamatan === 'purwadadi'));
  const targets = records.filter(record => !excluded.includes(record));
  if (excluded.length !== 2 || targets.length !== 30) throw new Error(`Pengecualian akun tidak valid: excluded=${excluded.length}, targets=${targets.length}`);
  const kabupaten = await request('kabupaten', { select: 'id,nama', nama: 'eq.Subang', limit: '1' });
  if (!kabupaten || !kabupaten[0]) throw new Error('Kabupaten Subang belum ada di Supabase.');
  const kecamatan = await request('kecamatan', { select: 'id,nama,nama_normalized,kabupaten_id', kabupaten_id: `eq.${kabupaten[0].id}`, limit: '100' });
  const kecMap = new Map(kecamatan.map(x => [normalize(x.nama), x]));
  fs.mkdirSync(PRIVATE_DIR, { recursive: true });
  const output = ['KREDENSIAL SEMENTARA ADMIN — SIMPAN DI PASSWORD MANAGER', `Dibuat: ${new Date().toISOString()}`, 'Jangan commit/kirim file ini. Ganti password setelah login pertama.', ''];
  for (const record of targets) {
    const scope = record.role === 'SUPER_ADMIN' ? {} : record.role === 'ADMIN_KABUPATEN' ? { kabupaten_id: kabupaten[0].id } : { kecamatan_id: (kecMap.get(record.kecamatan) || {}).id, kabupaten_id: kabupaten[0].id };
    if (record.role !== 'SUPER_ADMIN' && record.role === 'ADMIN_KABUPATEN' && record.kabupaten !== 'subang') throw new Error(`Kabupaten tidak dikenal: ${record.kabupaten}`);
    if (record.role === 'ADMIN_KECAMATAN' && !scope.kecamatan_id) throw new Error(`Kecamatan tidak ditemukan: ${record.kecamatan}`);
    const existing = await request('users', { select: 'id,username,role', username: `eq.${record.username}`, limit: '1' });
    const temporaryPassword = makeTemporaryPassword(record.username, record.role);
    const body = { username: record.username, password_hash: await hashPassword(temporaryPassword), role: record.role, school_id: null, kecamatan_id: scope.kecamatan_id || null, kabupaten_id: scope.kabupaten_id || null, active: true, must_change_password: true, google_email: null };
    if (existing && existing[0]) await request('users', { id: `eq.${existing[0].id}` }, { method: 'PATCH', body, prefer: 'return=minimal' });
    else await request('users', {}, { method: 'POST', body, prefer: 'return=minimal' });
    output.push(`${record.role}\t${record.username}\tpassword sementara: ${temporaryPassword}\tscope: ${record.kecamatan || record.kabupaten || 'SEMUA'}\thash-id: ${hashDisplay(temporaryPassword)}`);
  }
  fs.writeFileSync(CREDENTIALS_OUT, output.join('\n') + '\n', { encoding: 'utf8', mode: 0o600 });
  console.log(JSON.stringify({ ok: true, accounts: targets.length, excluded: excluded.length, credentialsFile: CREDENTIALS_OUT, note: 'Password tidak ditampilkan di terminal.' }, null, 2));
}
main().catch(error => { console.error('[provision-admins]', error.message); process.exitCode = 1; });

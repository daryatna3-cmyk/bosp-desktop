'use strict';

/* Import awal master DAFTAR SEKOLAH ke SQLite desktop.
 * Sumber dibaca dari template/current.xlsx; tidak menulis workbook dan tidak memakai jaringan.
 */
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const { viewSheet } = require('../lib/xlsx-ops');
const db = require('../lib/db-local');

const ROOT = path.resolve(__dirname, '..');
const source = path.resolve(process.env.BOSP_CURRENT_XLSX || path.join(ROOT, 'template', 'current.xlsx'));
const text = value => String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
const meaningful = value => { const v = text(value); return v && v !== '0' ? v : ''; };
const norm = value => meaningful(value).replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim().toLocaleLowerCase('id-ID');
const idFor = (prefix, value) => `${prefix}-${crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 24)}`;
const isHash = value => /^scrypt\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/.test(text(value));
async function hashPassword(value) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(value).trim(), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}

async function main() {
  if (!require('fs').existsSync(source)) throw new Error(`Master tidak ditemukan: ${source}`);
  const sheet = await viewSheet('DAFTAR SEKOLAH', 10000, null, source);
  const records = (sheet.rows || []).map(row => ({ row: row.r, c: Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v])) }))
    .filter(item => meaningful(item.c.B) && meaningful(item.c.C) && norm(item.c.F));
  const kabupatenId = idFor('kab', 'Subang');
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: kabupatenId, nama: 'Subang' } });
  const districts = new Map();
  for (const item of records) {
    const districtName = meaningful(item.c.F).replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim();
    const districtKey = norm(districtName);
    const districtId = districts.get(districtKey) || idFor('kec', districtKey);
    districts.set(districtKey, districtId);
    await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: districtId, kabupaten_id: kabupatenId, nama: districtName, nama_normalized: districtKey } });
    const npsn = meaningful(item.c.B);
    const schoolId = idFor('school', npsn);
    /* Pemetaan kolom mengikuti header "DAFTAR SEKOLAH" di template/current.xlsx:
     *   B NPSN · C Nama Sekolah · D Status · E Alamat · F Kecamatan
     *   J Nomor Rekening · K Nama Rekening
     *   L Nama Kepala Sekolah · M NIP Kepala Sekolah
     *   N Nama Bendahara · O NIP Bendahara
     *   P AKUN SEKOLAH (username) · Q password (hash scrypt) · R ROLE / LEVEL
     * Sebelumnya importer bergeser satu kolom (K..P) sehingga nama kepala terbaca
     * kolom nama rekening, NIP kepala terbaca nama kepala, dan username terbaca
     * NIP bendahara. Perbaikan 2026-11-24. */
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: {
      id: schoolId, npsn, nama_sekolah: meaningful(item.c.C), nama_normalized: norm(item.c.C),
      status: meaningful(item.c.D), alamat: meaningful(item.c.E), kecamatan_id: districtId,
      provinsi: 'Jawa Barat', pagu: Number(item.c.G) || null, salur_tahap_1: Number(item.c.H) || null,
      nomor_rekening: meaningful(item.c.J), nama_rekening: meaningful(item.c.K),
      nama_kepala: meaningful(item.c.L), nip_kepala: meaningful(item.c.M),
      nama_bendahara: meaningful(item.c.N), nip_bendahara: meaningful(item.c.O),
      active: 1, source_row: item.row
    } });
    const username = meaningful(item.c.P);
    const stored = meaningful(item.c.Q);
    if (username && stored) {
      const existing = await db.request('users', { username: `eq.${username}`, limit: '1' });
      if (!existing.length) {
        const passwordHash = isHash(stored) ? stored : await hashPassword(stored);
        await db.request('users', {}, { method: 'POST', body: {
          id: idFor('user', username), username, password_hash: passwordHash, role: 'SEKOLAH', school_id: schoolId,
          active: 1, must_change_password: 0
        } });
      }
    }
  }
  const schoolCount = (await db.request('schools', { limit: '10000' })).length;
  const userCount = (await db.request('users', { role: 'eq.SEKOLAH', limit: '10000' })).length;
  console.log(JSON.stringify({ source, sourceRows: records.length, schoolCount, userCount, districtCount: districts.size }, null, 2));
  db.close();
}

main().catch(error => { console.error('[import-desktop-master]', error.message); try { db.close(); } catch (_) {} process.exitCode = 1; });

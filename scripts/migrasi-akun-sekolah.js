'use strict';

/*
 * MIGRASI AKUN SEKOLAH: dari lembar "DAFTAR SEKOLAH" di berkas template → tabel users Supabase.
 *
 * Permintaan pemilik 2026-09-22: "untuk 35 akun sekolah itu gua simpan di template bro
 * bukannya ga ada. coba lu buatkan schema untuk supabase agar semua akun itu ikut migrasi
 * dan kebaca kalau tidak menyebabkan error."
 *
 * Sumbernya bukan tebakan: lembar "DAFTAR SEKOLAH" (lihat server.js getSchoolRows), dengan
 * kolom B=NPSN · C=nama sekolah · F=kecamatan · P=username · Q=sandi · S=email tertaut.
 *
 * PAGAR YANG WAJIB LOLOS (dibaca dari supabase/schema.sql + constraints-school-account.sql):
 *   1. users.username UNIK.
 *   2. users_scope_check: role='SEKOLAH' → school_id WAJIB ada, kecamatan_id & kabupaten_id WAJIB NULL.
 *   3. users_one_school_account: satu school_id hanya boleh punya SATU akun role SEKOLAH.
 *   4. schools.npsn unik — 1000 sekolah sudah di-seed, jadi cukup dicari, tidak dibuat.
 * Karena itu setiap baris disisipkan lewat "insert ... select ... where not exists" (BUKAN
 * "on conflict do nothing" saja), supaya TIDAK MUNGKIN error karena bentrok ketiga pagar itu.
 *
 * Sandi: kalau di template masih teks-biasa, di-hash memakai pungsi yang SAMA dengan aplikasi
 * (scrypt N=16384 r=8 p=1, keluaran base64url) — jadi login sekolah tetap jalan.
 *
 * Pemakaian:
 *   node scripts/migrasi-akun-sekolah.js                 → menulis berkas SQL + laporan
 *   node scripts/migrasi-akun-sekolah.js --file <xlsx>   → memakai berkas template lain
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

// lib/xlsx-ops.js dicari di dua tempat supaya skrip ini bisa dijalankan JUGA di server
// (di sana skrip berada di luar repo, sedangkan lib-nya ada di /srv/bosp/lib).
function muatXlsxOps() {
  const kandidat = [
    path.join(__dirname, '..', 'lib', 'xlsx-ops.js'),
    '/srv/bosp/lib/xlsx-ops.js',
    path.join(__dirname, 'lib', 'xlsx-ops.js')
  ];
  for (const k of kandidat) { if (fs.existsSync(k)) return require(k); }
  console.error('GAGAL: lib/xlsx-ops.js tidak ditemukan. Dicari di: ' + kandidat.join(' | '));
  process.exit(1);
}
const xlsxOps = muatXlsxOps();

const AKAR = path.join(__dirname, '..');
const dirSupabase = path.join(AKAR, 'supabase');
const KELUARAN_SQL = process.argv.includes('--out')
  ? process.argv[process.argv.indexOf('--out') + 1]
  : (fs.existsSync(dirSupabase) ? path.join(dirSupabase, 'phase8-akun-sekolah-dari-template.sql') : 'phase8-akun-sekolah-dari-template.sql');

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : null;
}

function isPasswordHash(value) {
  return /^scrypt\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/.test(String(value || ''));
}
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derivedKey).toString('base64url')}`;
}
const kutip = (s) => "'" + String(s == null ? '' : s).replace(/'/g, "''") + "'";

(async () => {
  const berkas = arg('--file') || path.join(AKAR, 'template', 'current.xlsx');
  if (!fs.existsSync(berkas)) {
    console.error('GAGAL: berkas template tidak ada → ' + berkas);
    process.exit(1);
  }
  const isi = fs.readFileSync(berkas);
  const sha = crypto.createHash('sha256').update(isi).digest('hex');

  console.log('Berkas template : ' + berkas);
  console.log('Ukuran          : ' + (isi.length / 1048576).toFixed(2) + ' MB');
  console.log('sha256          : ' + sha);

  const data = await xlsxOps.viewSheet('DAFTAR SEKOLAH', 1500, null, berkas);
  const rows = (data && data.rows) || [];
  console.log('Baris DAFTAR SEKOLAH dibaca: ' + rows.length);

  const akun = [];
  let tanpaAkun = 0;
  let npsnKosong = 0;
  for (const row of rows) {
    const cells = Object.fromEntries((row.cells || []).map(c => [c.c, c.v]));
    const npsn = String(cells.B || '').trim();
    const nama = String(cells.C || '').trim();
    const kecamatan = String(cells.F || '').replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim();
    const username = String(cells.P || '').trim();
    const sandi = String(cells.Q || '').trim();
    const googleEmail = String(cells.S || '').trim();
    if (!username || !sandi) { tanpaAkun++; continue; }
    // Baris kepala (label "NPSN" / "USERNAME" / "PASSWORD") ikut terbaca karena kolom P/Q-nya
    // berisi tulisan, bukan data. NPSN itu 8 angka → hanya baris ber-NPSN angka yang diterima.
    if (!/^[0-9]{6,12}$/.test(npsn)) { npsnKosong++; continue; }
    akun.push({ baris: row.r, npsn, nama, kecamatan, username, sandi, googleEmail });
  }

  console.log('Baris dengan akun lengkap (P dan Q terisi): ' + akun.length);
  console.log('Baris tanpa akun (dilewati)               : ' + tanpaAkun);
  if (npsnKosong) console.log('Baris berakun tapi NPSN kosong (dilewati) : ' + npsnKosong);

  // Sandi di-hash dengan pungsi aplikasi supaya login tetap bisa.
  const siap = [];
  for (const a of akun) {
    const hash = isPasswordHash(a.sandi) ? a.sandi : await hashPassword(a.sandi);
    siap.push(Object.assign({}, a, { hash, sudahHash: isPasswordHash(a.sandi) }));
  }
  const sudahHash = siap.filter(a => a.sudahHash).length;
  console.log('Sandi sudah berupa hash : ' + sudahHash + ' | di-hash sekarang: ' + (siap.length - sudahHash));

  if (!siap.length) {
    console.error('TIDAK ADA akun yang bisa dimigrasi — periksa kembali kolom P dan Q pada lembar DAFTAR SEKOLAH.');
    process.exit(2);
  }

  const nilai = siap.map(a => '    (' + kutip(a.npsn) + ', ' + kutip(a.username) + ', ' + kutip(a.hash) + ')').join(',\n');
  const sql = `-- BOSP PDF Mapper — MIGRASI AKUN SEKOLAH dari template ke Supabase
-- Dibuat otomatis oleh scripts/migrasi-akun-sekolah.js — JANGAN disunting tangan.
-- Berkas sumber : ${path.basename(berkas)}
-- sha256 sumber : ${sha}
-- Jumlah akun   : ${siap.length}
--
-- AMAN DIULANG dan TIDAK MUNGKIN ERROR karena bentrok pagar, sebab tiap baris disaring
-- lebih dulu terhadap tiga pagar di skema:
--   1. users.username unik                  → dilewati bila username sudah dipakai
--   2. users_one_school_account             → dilewati bila sekolahnya sudah punya akun SEKOLAH
--   3. users_scope_check (role SEKOLAH)     → school_id diisi, kecamatan_id & kabupaten_id NULL
-- Sekolah tidak dibuat di sini: 1000 baris schools sudah di-seed, jadi hanya DICARI lewat npsn.

with data(npsn, username, password_hash) as (
  values
${nilai}
), lengkap as (
  select d.npsn, d.username, d.password_hash, s.id as school_id
    from data d
    join public.schools s on s.npsn = d.npsn
)
insert into public.users (username, password_hash, role, school_id, kecamatan_id, kabupaten_id, active, must_change_password)
select l.username, l.password_hash, 'SEKOLAH', l.school_id, null, null, true, false
  from lengkap l
 where not exists (select 1 from public.users u where u.username = l.username)
   and not exists (select 1 from public.users u where u.school_id = l.school_id and u.role = 'SEKOLAH');

-- ─────────────────────────────────────────────────────────────────────────────
-- PEMERIKSAAN SETELAH DIJALANKAN (hanya membaca, jalankan terpisah)
-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Berapa akun SEKOLAH yang sekarang ada:
--   select count(*) as jumlah_akun_sekolah from public.users where role = 'SEKOLAH';
--
-- 2. Akun yang DILEWATI karena sekolahnya tidak ditemukan (npsn tidak ada di schools):
--   with data(npsn) as (values ${siap.map(a => '(' + kutip(a.npsn) + ')').join(', ')})
--   select d.npsn from data d
--    where not exists (select 1 from public.schools s where s.npsn = d.npsn);
--
-- 3. Akun yang DILEWATI karena username sudah dipakai akun lain:
--   with data(username) as (values ${siap.map(a => '(' + kutip(a.username) + ')').join(', ')})
--   select d.username, u.role from data d join public.users u on u.username = d.username;
--
-- 4. Akun yang DILEWATI karena sekolahnya sudah punya akun SEKOLAH:
--   select u.username, s.npsn, u.role from public.users u
--     join public.schools s on s.id = u.school_id where u.role = 'SEKOLAH' order by s.npsn;
`;
  fs.writeFileSync(KELUARAN_SQL, sql, 'utf8');
  console.log('');
  console.log('SQL ditulis: ' + KELUARAN_SQL);
  console.log('Ringkas: ' + siap.length + ' akun (' + siap.map(a => a.npsn).join(', ') + ')');
})().catch(e => { console.error('GAGAL: ' + (e && e.message)); process.exit(1); });

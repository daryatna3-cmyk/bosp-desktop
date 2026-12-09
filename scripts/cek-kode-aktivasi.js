/* Mencetak keadaan kode aktivasi + periode admin per kecamatan.
 *
 * Dipakai untuk menjawab: "sekolah X kode aktivasinya apa, dan kenapa tarikan
 * admin kosong". Hanya MEMBACA basis data (readOnly), tidak menulis apa pun.
 *
 * Kode aktivasi DITURUNKAN dari NPSN lewat lib/persetujuan-akun.js, jadi selalu
 * bisa dibuat ulang kapan saja tanpa daftar yang harus disimpan. Kecamatan yang
 * dulu dikecualikan tetap punya kode — hanya tidak pernah dimasukkan ke berkas
 * Excel yang dibagikan.
 *
 * Jalankan: node scripts/cek-kode-aktivasi.js [nama-kecamatan]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { DatabaseSync } = require('node:sqlite');

const persetujuanAkun = require('../lib/persetujuan-akun');

const AKAR_DATA = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'BOSP', 'data');
const BERKAS_DB = path.join(AKAR_DATA, 'bosp.db');
const kecamatanDiminta = String(process.argv[2] || 'Purwadadi').trim();

if (!fs.existsSync(BERKAS_DB)) {
  console.log('GAGAL: basis data tidak ada di ' + BERKAS_DB);
  process.exit(1);
}

const db = new DatabaseSync(BERKAS_DB, { readOnly: true });

console.log('=== PERIODE AKTIF ADMIN (admin_period_settings) ===');
try {
  const periode = db.prepare(`
    select aps.scope_type, aps.scope_id, aps.tanggal_mulai, aps.tanggal_akhir,
           p.tahun_anggaran, p.semester, p.nama_periode
    from admin_period_settings aps
    left join bosp_periods p on p.id = aps.periode_id
    order by aps.scope_type, aps.scope_id
  `).all();
  if (!periode.length) {
    console.log('  (kosong — belum ada satu pun admin yang menetapkan periode aktif)');
  }
  for (const p of periode) {
    const nama = p.scope_type === 'KECAMATAN'
      ? (db.prepare('select nama from kecamatan where id = ?').get(p.scope_id) || {}).nama
      : (db.prepare('select nama from kabupaten where id = ?').get(p.scope_id) || {}).nama;
    console.log('  ' + p.scope_type + ' ' + (nama || p.scope_id) + ' → ' + (p.nama_periode || '(periode hilang)')
      + ' [tahun ' + p.tahun_anggaran + ' / semester ' + p.semester + ']'
      + (p.tanggal_mulai || p.tanggal_akhir ? ' rentang ' + (p.tanggal_mulai || '?') + ' s/d ' + (p.tanggal_akhir || '?') : ''));
  }
} catch (e) {
  console.log('  gagal membaca admin_period_settings: ' + e.message);
}

console.log('');
console.log('=== KODE AKTIVASI — ' + kecamatanDiminta.toUpperCase() + ' ===');
const baris = db.prepare(`
  select s.npsn, s.nama_sekolah, k.nama as kecamatan
  from schools s
  left join kecamatan k on k.id = s.kecamatan_id
  where lower(trim(coalesce(k.nama, ''))) = lower(?)
  order by s.nama_sekolah
`).all(kecamatanDiminta);

if (!baris.length) {
  console.log('  tidak ada sekolah di kecamatan "' + kecamatanDiminta + '"');
  const semua = db.prepare(`
    select k.nama as kecamatan, count(*) as n
    from schools s left join kecamatan k on k.id = s.kecamatan_id
    group by k.nama order by k.nama
  `).all();
  console.log('  kecamatan yang ada di basis data:');
  for (const k of semua) console.log('   - ' + (k.kecamatan || '(tanpa kecamatan)') + ': ' + k.n + ' sekolah');
  process.exit(0);
}

/* Apakah sekolah sudah punya akun di laptop ini? Kalau sudah, kode tetap sah
 * tetapi tidak perlu diketik lagi — akun hanya dibuat sekali. */
const akunTerpasang = new Set(
  db.prepare("select s.npsn from users u join schools s on s.id = u.school_id where u.role = 'SEKOLAH'").all()
    .map(r => String(r.npsn || '').trim())
);

const kodePerNpsn = new Map();
let gagal = 0;
for (const s of baris) {
  const npsn = String(s.npsn || '').replace(/\D/g, '');
  if (!persetujuanAkun.NPSN_RE.test(npsn)) { gagal += 1; continue; }
  let kode;
  try {
    kode = persetujuanAkun.buatKodeAktivasi(npsn);
  } catch (_) { gagal += 1; continue; }
  const periksa = persetujuanAkun.verifyKodePersetujuan(kode, { npsn });
  if (!periksa.ok) { gagal += 1; continue; }
  kodePerNpsn.set(npsn, kode);
  console.log('  ' + npsn + '  ' + kode + '  ' + String(s.nama_sekolah || '').trim()
    + (akunTerpasang.has(npsn) ? '   [akun sudah ada di laptop ini]' : ''));
}

const bentrok = new Map();
for (const [npsn, kode] of kodePerNpsn) {
  if (bentrok.has(kode)) console.log('  PERINGATAN: kode bentrok ' + kode + ' antara ' + bentrok.get(kode) + ' dan ' + npsn);
  bentrok.set(kode, npsn);
}

console.log('');
console.log('TOTAL sekolah: ' + baris.length + ' · kode dibuat: ' + kodePerNpsn.size + ' · gagal: ' + gagal);

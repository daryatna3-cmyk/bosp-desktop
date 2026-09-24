'use strict';
/*
 * PERIKSA KESIAPAN LAPTOP — jalankan ini SETELAH memindahkan proyek ke laptop baru,
 * dan sebelum deploy pertama dari laptop itu.
 *
 * Memeriksa hal-hal yang TIDAK ikut lewat git (dan sering terlupakan):
 *   - versi Node vs package.json "engines"
 *   - node_modules terpasang
 *   - .env ada DAN kunci wajibnya lengkap (hanya NAMA kunci yang diperiksa, nilai tidak dicetak)
 *   - data/referensi/kode-*.json ada (dipakai lib/kwitansi.js; kalau hilang, uraian kwitansi kosong)
 *   - template/current.xlsx ada dan masih berupa xlsx sah
 *   - remote git terpasang (supaya riwayat tidak hanya hidup di satu laptop)
 *   - tidak ada berkas rahasia yang IKUT TER-COMMIT
 *   - jalur absolut yang dipaku di berkas terlacak (laporan, bukan kegagalan)
 *   - zona beku UTUH
 *
 * TIDAK MEMAKU JALUR: akar proyek dihitung dari lokasi berkas ini.
 * Pemakaian:  node scripts/periksa-laptop.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const LF = String.fromCharCode(10);
const BS = String.fromCharCode(92);
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

let gagal = 0;
const lapor = (ok, judul, keterangan) => {
  console.log((ok ? '  OK   ' : '  GAGAL') + '  ' + judul + (keterangan ? '   -> ' + keterangan : ''));
  if (!ok) gagal++;
};
const info = (judul, keterangan) => console.log('  info   ' + judul + (keterangan ? '   -> ' + keterangan : ''));

console.log('=== PERIKSA KESIAPAN LAPTOP ===');
console.log('akar proyek : ' + ROOT);
console.log('');

/* ---------- 1. Node vs engines ---------- */
const butuh = (pkg.engines && pkg.engines.node) || '(tidak dinyatakan)';
const kini = process.versions.node;
const utama = parseInt(kini.split('.')[0], 10);
lapor(utama >= 22, 'versi Node', 'sekarang ' + kini + ' · package.json butuh ' + butuh);

/* ---------- 2. node_modules ---------- */
const adaModul = fs.existsSync(path.join(ROOT, 'node_modules'));
lapor(adaModul, 'node_modules terpasang', adaModul ? 'ada' : 'jalankan: npm install');
if (adaModul) {
  const wajib = Object.keys(pkg.dependencies || {});
  const hilang = wajib.filter(d => !fs.existsSync(path.join(ROOT, 'node_modules', d)));
  lapor(hilang.length === 0, 'semua dependensi ada', hilang.length ? 'kurang: ' + hilang.join(', ') : wajib.length + ' paket');
}

/* ---------- 3. .env + kunci wajib ---------- */
const KUNCI_WAJIB = [
  'BASE_URL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET',
  'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'
];
let namaKunci = [];
const adaEnv = fs.existsSync(path.join(ROOT, '.env'));
if (adaEnv) {
  const t = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
  namaKunci = t.split(LF).filter(l => l.indexOf('=') > 0).map(l => l.slice(0, l.indexOf('=')).trim());
}
lapor(adaEnv, '.env ada', adaEnv ? namaKunci.length + ' kunci' : 'SALIN dari laptop lama — tanpa ini aplikasi tidak jalan');
if (adaEnv) {
  const kurang = KUNCI_WAJIB.filter(k => namaKunci.indexOf(k) < 0);
  lapor(kurang.length === 0, 'kunci wajib .env lengkap', kurang.length ? 'kurang: ' + kurang.join(', ') : 'lengkap');
  const mid = namaKunci.filter(k => k.indexOf('MIDTRANS') === 0);
  info('kunci Midtrans', mid.length + ' buah');
}

/* ---------- 4. data/referensi ---------- */
for (const f of ['kode-rekening.json', 'kode-kegiatan.json']) {
  const p = path.join(ROOT, 'data', 'referensi', f);
  const ada = fs.existsSync(p);
  const ukuran = ada ? fs.statSync(p).size : 0;
  lapor(ada && ukuran > 1000, 'data/referensi/' + f, ada ? ukuran + ' byte' : 'SALIN dari laptop lama (lib/kwitansi.js membacanya)');
}
lapor(fs.existsSync(path.join(ROOT, 'data', 'sessions.json')), 'data/sessions.json', 'sesi login LOKAL (boleh tidak ada)');

/* ---------- 5. template/current.xlsx ---------- */
const tpl = path.join(ROOT, 'template', 'current.xlsx');
let tplOk = false, tplKet = 'SALIN dari laptop lama (buku kerja hidup)';
if (fs.existsSync(tpl)) {
  const buf = fs.readFileSync(tpl);
  tplOk = buf.length > 1000 && buf[0] === 0x50 && buf[1] === 0x4b; // 'PK' = ZIP/xlsx
  tplKet = buf.length + ' byte' + (tplOk ? '' : ' — TAPI bukan xlsx (bukan ZIP)');
}
lapor(tplOk, 'template/current.xlsx', tplKet);

/* ---------- 6. git ---------- */
let remote = '';
try { remote = execSync('git remote -v', { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (e) {}
lapor(!!remote, 'remote git terpasang', remote ? remote.split(LF)[0] : 'BELUM — riwayat hanya hidup di laptop ini. Push ke remote privat secepatnya');
try {
  const cabang = execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
  const jml = execSync('git rev-list --count HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
  info('git', 'cabang ' + cabang + ' · ' + jml + ' commit');
} catch (e) { lapor(false, 'repositori git', 'bukan repo git'); }

/* ---------- 7. rahasia & data sekolah jangan sampai terlacak ---------- */
// Dua tingkat, supaya pesannya tidak menyesatkan:
//   (a) WAJIB BERSIH  -> gagal kalau bocor (rahasia aplikasi / keadaan lokal)
//   (b) DINYATAKAN    -> peringatan saja (dokumen sekolah nyata di riwayat git; bukan
//                        rahasia aplikasi, tetapi tetap tidak boleh diunggah ke remote publik)
const WAJIB_BERSIH = ['.env', 'Akun Admin.xlsx', 'template/current.xlsx', '_private', 'data', 'backup'];
let bocor = [];
let dilacak = [];
try {
  dilacak = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).split(LF).filter(Boolean);
  bocor = WAJIB_BERSIH.filter(r => dilacak.some(f => f === r || f.indexOf(r + '/') === 0));
} catch (e) {}
lapor(bocor.length === 0, 'tidak ada rahasia/keadaan lokal yang ter-commit',
  bocor.length ? 'BOCOR: ' + bocor.join(', ') : 'bersih (' + WAJIB_BERSIH.length + ' pola diperiksa)');

const pdfSample = dilacak.filter(f => f.indexOf('sample/') === 0 && f.toLowerCase().indexOf('.pdf') > 0);
if (pdfSample.length) {
  console.log('  PERINGATAN  ' + pdfSample.length + ' dokumen sekolah NYATA ada di riwayat git:');
  pdfSample.slice(0, 8).forEach(f => console.log('                ' + f));
  if (pdfSample.length > 8) console.log('                ... dan ' + (pdfSample.length - 8) + ' lagi');
  console.log('                -> JANGAN push ke remote PUBLIK. Cara aman: lihat docs/PINDAH-LAPTOP.md');
} else {
  info('dokumen sekolah di riwayat git', 'tidak ada');
}

/* ---------- 8. jalur absolut (laporan) ---------- */
try {
  const dilacak = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).split(LF).filter(Boolean);
  const pola = [
    { cari: 'D:' + BS + 'tes', nama: 'D-tes' },
    { cari: 'C:' + BS + 'Users' + BS, nama: 'C-Users' }
  ];
  const kode = {};
  for (const f of dilacak) {
    if (f.indexOf('.md') >= 0) continue;
    let t; try { t = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { continue; }
    for (const p of pola) if (t.indexOf(p.cari) >= 0) kode[f] = (kode[f] || 0) + 1;
  }
  const nama = Object.keys(kode);
  info('berkas KODE dengan jalur absolut', nama.length ? nama.join(', ') : 'tidak ada');
  if (nama.length) console.log('           (dokumen .md tidak dihitung — itu catatan, bukan kode)');
} catch (e) {}

/* ---------- 9. zona beku ---------- */
try {
  const keluaran = execSync('node docs/tests/tools/frozen-zone.js --check', { cwd: ROOT, encoding: 'utf8' });
  lapor(keluaran.indexOf('ZONA BEKU UTUH') >= 0, 'zona beku', 'ZONA BEKU UTUH');
} catch (e) {
  lapor(false, 'zona beku', 'TIDAK UTUH — jangan deploy sebelum ini beres');
}

console.log('');
console.log(gagal === 0
  ? 'SIAP: laptop ini siap dipakai kerja & deploy.'
  : 'BELUM SIAP: ' + gagal + ' pemeriksaan gagal (lihat baris GAGAL di atas).');
process.exitCode = gagal === 0 ? 0 : 1;

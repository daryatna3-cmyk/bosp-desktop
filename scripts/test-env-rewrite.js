// Uji bagian paling berisiko dari pindah-produksi.sh: penulisan ulang .env.
// Yang diuji adalah program `awk` ASLI yang diambil dari skripnya (bukan salinan),
// dijalankan atas .env tiruan, lalu hasilnya diperiksa baris per baris.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SKRIP = 'scripts/deploy/pindah-produksi.sh';
const DIR = 'tmp/uji-env';
fs.mkdirSync(DIR, { recursive: true });

/* Uji ini menjalankan program awk ASLI dari skrip deploy Linux, jadi butuh bash +
 * awk. Di Windows (tanpa WSL) keduanya tidak ada — dulu uji ini gagal dengan
 * pesan menyesatkan "program awk tidak ketemu di skrip" padahal masalahnya
 * lingkungan. Sekarang dilewati dengan jelas, bukan dinyatakan lulus diam-diam. */
const adaAwk = spawnSync('bash', ['-c', 'command -v awk'], { encoding: 'utf8' });
if (adaAwk.error || adaAwk.status !== 0) {
  console.log('DILEWATI: uji ini butuh bash + awk (skrip deploy Linux). Jalankan di WSL/Linux.');
  process.exit(0);
}

/* Berkas .sh di Windows sering ber-CRLF; penanda di bawah memakai "\n" sehingga
 * pencarian gagal walau isinya benar. Dibetulkan 2026-12-06. */
const isi = fs.readFileSync(SKRIP, 'utf8').replace(/\r\n/g, '\n');
const mulai = isi.indexOf("awk '\n");
if (mulai < 0) { console.error('GAGAL: program awk tidak ketemu di skrip'); process.exit(1); }
const akhir = isi.indexOf("' \"$ENVFILE\" > \"$BAKDIR/.env-baru\"", mulai);
if (akhir < 0) { console.error('GAGAL: penutup program awk tidak ketemu'); process.exit(1); }
const prog = isi.slice(mulai + "awk '".length, akhir);
fs.writeFileSync(path.join(DIR, 'prog.awk'), prog, 'utf8');
console.log('program awk diambil dari skrip :', prog.length, 'huruf');

const envTiruan = [
  'BASE_URL=https://kertas-kerja.my.id',
  'DATABASE_URL=postgres://contoh',
  '# --- Midtrans (pembayaran PRO) — MODE UJI / SANDBOX ---',
  'MIDTRANS_MODE=sandbox',
  'MIDTRANS_MERCHANT_ID=M123lama',
  'MIDTRANS_CLIENT_KEY=SB-Mid-client-LAMA',
  'MIDTRANS_SERVER_KEY=SB-Mid-server-LAMA',
  'RESTORE_DATABASE_URL=postgres://cadangan',
  ''
].join('\n');
fs.writeFileSync(path.join(DIR, 'env-tiruan'), envTiruan, 'utf8');

const jalankan = (nilai, berkasKeluaran) => spawnSync('bash', ['-c',
  `cd "${DIR}" && BOSP_MODE=production BOSP_MID='${nilai.mid}' BOSP_CK='${nilai.ck}' BOSP_SK='${nilai.sk}' ` +
  `awk -f prog.awk env-tiruan > ${berkasKeluaran}; echo "exit=$?"`
], { encoding: 'utf8' });

const r1 = jalankan({ mid: 'M99887766', ck: 'Mid-client-BARU123', sk: 'Mid-server-BARU456' }, 'env-hasil');
console.log('jalankan awk                   :', (r1.stdout || '').trim(), (r1.stderr || '').trim());

const hasil = fs.readFileSync(path.join(DIR, 'env-hasil'), 'utf8');
const baris = hasil.split('\n');
const ambil = (k) => { const b = baris.filter(x => x.startsWith(k + '=')); return b.length === 1 ? b[0].slice(k.length + 1) : '(' + b.length + ' baris)'; };
const cek = [];
const cekSama = (nama, dapat, harap) => cek.push([nama, dapat === harap, dapat, harap]);

cekSama('MIDTRANS_MODE diganti', ambil('MIDTRANS_MODE'), 'production');
cekSama('merchant id diganti', ambil('MIDTRANS_MERCHANT_ID'), 'M99887766');
cekSama('client key diganti', ambil('MIDTRANS_CLIENT_KEY'), 'Mid-client-BARU123');
cekSama('server key diganti', ambil('MIDTRANS_SERVER_KEY'), 'Mid-server-BARU456');
cekSama('BASE_URL tidak tersentuh', ambil('BASE_URL'), 'https://kertas-kerja.my.id');
cekSama('DATABASE_URL tidak tersentuh', ambil('DATABASE_URL'), 'postgres://contoh');
cekSama('RESTORE_DATABASE_URL tidak tersentuh', ambil('RESTORE_DATABASE_URL'), 'postgres://cadangan');
cek.push(['komentar MODE UJI dibuang', isi.indexOf('MODE UJI') > 0 && hasil.indexOf('MODE UJI') < 0, 'tidak ada', 'tidak ada']);
cek.push(['komentar MODE PRODUKSI ditulis', hasil.indexOf('MODE PRODUKSI') > 0, 'ada', 'ada']);
cek.push(['tidak ada baris MIDTRANS_ kembar', ['MIDTRANS_MODE', 'MIDTRANS_MERCHANT_ID', 'MIDTRANS_CLIENT_KEY', 'MIDTRANS_SERVER_KEY']
  .every(k => baris.filter(x => x.startsWith(k + '=')).length === 1), '1 tiap kunci', '1 tiap kunci']);
cek.push(['kunci asli tidak hilang', baris.some(x => x.startsWith('BASE_URL=')) && baris.some(x => x.startsWith('RESTORE_DATABASE_URL=')), 'ada', 'ada']);

// Uji kedua: .env yang BELUM punya baris MIDTRANS_ sama sekali → harus DITAMBAHKAN semua.
fs.writeFileSync(path.join(DIR, 'env-tanpa-midtrans'), 'BASE_URL=https://kertas-kerja.my.id\nDATABASE_URL=postgres://contoh\n', 'utf8');
spawnSync('bash', ['-c', `cd "${DIR}" && BOSP_MODE=production BOSP_MID='M1' BOSP_CK='Mid-client-A' BOSP_SK='Mid-server-B' awk -f prog.awk env-tanpa-midtrans > env-hasil2`], { encoding: 'utf8' });
const h2 = fs.readFileSync(path.join(DIR, 'env-hasil2'), 'utf8');
cek.push(['4 kunci ditambahkan bila belum ada',
  ['MIDTRANS_MODE', 'MIDTRANS_MERCHANT_ID', 'MIDTRANS_CLIENT_KEY', 'MIDTRANS_SERVER_KEY'].every(k => h2.split('\n').filter(x => x.startsWith(k + '=')).length === 1),
  '4 kunci ada', '4 kunci ada']);
cek.push(['baris lama tetap utuh di .env tanpa Midtrans', h2.indexOf('DATABASE_URL=postgres://contoh') > 0, 'ada', 'ada']);

console.log('');
let gagal = 0;
for (const [nama, lulus, dapat, harap] of cek) {
  if (!lulus) gagal++;
  console.log((lulus ? '  ok   ' : '  GAGAL') + ' ' + nama + (lulus ? '' : '  dapat=' + JSON.stringify(dapat) + ' harap=' + JSON.stringify(harap)));
}
console.log('');
console.log(gagal === 0 ? 'UJI TULIS .ENV: LULUS (' + cek.length + ' pemeriksaan)' : 'UJI TULIS .ENV: GAGAL (' + gagal + ')');
process.exitCode = gagal === 0 ? 0 : 1;

'use strict';

/*
 * test-ekspor-mock.js — uji jalur ekspor TANPA Supabase sungguhan.
 *
 * Server REST tiruan meniru perilaku Supabase:
 *   GET /rest/v1/<tabel>?select=*&limit=&offset=
 *   header content-range: <awal>-<akhir>/<total>
 *
 * Yang diuji:
 *   1. Validasi URL: connection string database & host "db." ditolak dengan pesan jelas.
 *   2. Paginasi: tabel 1.200 baris terbaca utuh (bukan terpotong di 1.000).
 *   3. Berkas .bosp yang dihasilkan berisi jumlah baris & checksum yang benar.
 *   4. Tabel kosong tidak menggagalkan ekspor.
 *
 * Jalankan: node scripts/test-ekspor-mock.js
 */

const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-ekspor-${process.pid}`);

let passed = 0;
const failures = [];
function check(name, condition, detail) {
  if (condition) { passed += 1; console.log('  PASS  ' + name); }
  else { failures.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + name + (detail ? ' :: ' + detail : '')); }
}
function equal(name, actual, expected) {
  check(name, actual === expected, 'dapat ' + JSON.stringify(actual) + ', harus ' + JSON.stringify(expected));
}

const BKU_ROWS = 1200;
let headerTerakhir = null;

function bikinData() {
  const bku = [];
  for (let i = 1; i <= BKU_ROWS; i += 1) {
    bku.push({
      id: 'bku-' + i,
      school_id: 'sc-1',
      periode: '2026-1',
      tanggal: '2026-01-' + String((i % 28) + 1).padStart(2, '0'),
      uraian: 'Baris uji ' + i,
      penerimaan: i % 7 === 0 ? 100000 : 0,
      pengeluaran: i % 7 === 0 ? 0 : 25000,
      saldo: 0
    });
  }
  return {
    kabupaten: [{ id: 'kab-1', nama: 'Subang' }],
    schools: [{ id: 'sc-1', npsn: '20232589', nama_sekolah: 'SD NEGERI BANTAR' }],
    bku,
    bhp: [],
    users: []
  };
}

function serverTiruan(data) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const cocok = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/);
    if (!cocok) { res.writeHead(404); res.end('[]'); return; }
    const tabel = cocok[1];
    if (!Object.prototype.hasOwnProperty.call(data, tabel)) { res.writeHead(404); res.end('[]'); return; }
    headerTerakhir = { apikey: req.headers.apikey, authorization: req.headers.authorization };
    const rows = data[tabel];
    const limit = Number(url.searchParams.get('limit') || 1000);
    const offset = Number(url.searchParams.get('offset') || 0);
    const potong = rows.slice(offset, offset + limit);
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'content-range': (potong.length ? offset + '-' + (offset + potong.length - 1) : '*/' + rows.length) + '/' + rows.length
    });
    res.end(JSON.stringify(potong));
  });
}

async function main() {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });

  const { periksaUrl, exportTables } = require('../lib/bosp-export');
  const bospFile = require('../lib/bosp-file');

  console.log('\n[1] Validasi URL');
  const salahConnect = periksaUrl('postgresql://postgres:rahasia@db.abcdefgh.supabase.co:5432/postgres');
  check('connection string database ditolak', salahConnect.ok === false);
  check('pesan menyebut Project URL', /Project URL/.test(salahConnect.pesan || ''), salahConnect.pesan);
  check('kata sandi tidak bocor di pesan', !/rahasia/.test(salahConnect.pesan || ''));

  const hostDb = periksaUrl('https://db.abcdefgh.supabase.co');
  check('host db. ditolak', hostDb.ok === false);
  check('pesan menyarankan host tanpa db.', /tanpa "db\."/.test(hostDb.pesan || ''), hostDb.pesan);

  const benar = periksaUrl('https://abcdefgh.supabase.co/');
  check('Project URL diterima', benar.ok === true, benar.pesan);
  equal('garis miring di akhir dibuang', benar.url, 'https://abcdefgh.supabase.co');

  const bukanSupabase = periksaUrl('https://kertas-kerja.my.id');
  check('host bukan supabase diperingatkan', bukanSupabase.ok === false, bukanSupabase.pesan);

  console.log('\n[2] Paginasi & isi berkas');
  const data = bikinData();
  const server = serverTiruan(data);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  process.env.SUPABASE_URL = 'http://127.0.0.1:' + port;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'kunci-uji';
  const supabase = require('../lib/supabase');

  const bkuTabel = await supabase.requestAllRows('bku', { select: '*' });
  equal('requestAllRows mengembalikan semua baris', bkuTabel.length, BKU_ROWS);

  const outPath = path.join(TMP, 'uji.bosp');
  const hasil = await exportTables({
    client: supabase,
    tables: ['kabupaten', 'schools', 'users', 'bku', 'bhp'],
    outPath,
    source: { host: 'tiruan' }
  });
  check('berkas .bosp dibuat', fs.existsSync(outPath));
  equal('jumlah BKU di manifest', hasil.manifest.counts.bku, BKU_ROWS);
  equal('tabel kosong tetap tercatat 0', hasil.manifest.counts.bhp, 0);
  equal('total baris manifest', hasil.manifest.totalRows, BKU_ROWS + 2);

  const dibaca = await bospFile.readBundle(outPath);
  equal('isi BKU utuh saat dibaca ulang', dibaca.tables.bku.length, BKU_ROWS);
  equal('baris terakhir benar', dibaca.tables.bku[BKU_ROWS - 1].id, 'bku-' + BKU_ROWS);
  equal('baris ke-1001 tidak hilang', dibaca.tables.bku[1000].id, 'bku-1001');

  check('kunci non-JWT tidak dikirim sebagai Bearer', headerTerakhir && headerTerakhir.authorization === undefined, JSON.stringify(headerTerakhir));
  equal('apikey tetap dikirim', headerTerakhir && headerTerakhir.apikey, 'kunci-uji');

  console.log('\n[3] Kegagalan jelas saat tabel tidak ada');
  let pesanGalat = '';
  try {
    await exportTables({ client: supabase, tables: ['tabel_entah'], outPath: path.join(TMP, 'x.bosp') });
  } catch (error) { pesanGalat = error.message; }
  check('galat menyebut nama tabel', /tabel_entah/.test(pesanGalat), pesanGalat);
  check('galat diterjemahkan untuk pengguna', /404|Tabel tidak ditemukan/.test(pesanGalat), pesanGalat);

  await new Promise(resolve => server.close(resolve));
  fs.rmSync(TMP, { recursive: true, force: true });

  console.log('\n==================================================');
  console.log('LULUS: ' + passed + ' pemeriksaan');
  if (failures.length) {
    console.log('GAGAL: ' + failures.length + ' pemeriksaan');
    for (const item of failures) console.log('  - ' + item);
  }
  console.log('==================================================');
  process.exit(failures.length ? 1 : 0);
}

main().catch(error => {
  console.error('[test-ekspor-mock] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});

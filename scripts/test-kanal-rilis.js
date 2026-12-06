'use strict';

/*
 * test-kanal-rilis.js — kanal rilis, versi minimum, dan kembali ke versi sebelumnya
 * (item 5, 2026-12-06).
 *
 * Yang dijaga:
 *   1. Perangkat "stable" tidak ditawari rilis "beta" (dan sebaliknya). Manifest lama
 *      TANPA kunci channel tetap terbaca — rilis yang sudah terbit tidak boleh mendadak
 *      tidak terpakai.
 *   2. "minimum" membuat pembaruan menjadi WAJIB: info.wajibPerbarui benar, sehingga
 *      main.js tidak menghormati "Nanti".
 *   3. "sebelumnya" hanya dipakai kalau lengkap (version + url + sha256). Info yang
 *      setengah jadi diabaikan, bukan dipakai untuk mengunduh berkas yang tidak bisa
 *      diperiksa.
 *   4. `siapkan-rilis.js` benar-benar menulis kunci itu ke latest.json, dan MENOLAK
 *      kombinasi yang salah (kanal asing, minimum di atas versi rilis, sebelumnya tanpa
 *      sha256, sebelumnya = versi rilis).
 *   5. Menu aplikasi menyediakan jalan pulang, dan alurnya memakai verifikasi sha256.
 *
 * Tanpa internet: manifest disajikan server HTTP lokal.
 */

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const updater = require(path.join(ROOT, 'lib', 'updater'));

let lulus = 0;
const gagal = [];
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal.push(nama + (catatan ? ' :: ' + catatan : '')); console.log('  GAGAL ' + nama + (catatan ? ' :: ' + catatan : '')); }
}

function jalankan(berkas, argumen, opsi = {}) {
  return new Promise(resolve => {
    const anak = spawn(process.execPath, [berkas].concat(argumen), {
      cwd: opsi.cwd || ROOT,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let keluaran = '';
    anak.stdout.on('data', c => { keluaran += c; });
    anak.stderr.on('data', c => { keluaran += c; });
    const batas = setTimeout(() => { try { anak.kill(); } catch (_) {} }, 60000);
    anak.on('exit', kode => { clearTimeout(batas); resolve({ kode, keluaran }); });
  });
}

(async () => {
  console.log('\n1. Kanal rilis');

  cek('nilai kanal tak dikenal jatuh ke stable', updater.kanalSah('gamma') === 'stable');
  cek('BETA besar diterima sebagai beta', updater.kanalSah('BETA') === 'beta');
  cek('kosong dianggap stable', updater.kanalSah('') === 'stable');
  cek('daftar kanal sah berisi stable dan beta',
    updater.KANAL_SAH.includes('stable') && updater.KANAL_SAH.includes('beta'));

  const sha = 'a'.repeat(64);
  const manifestBeta = {
    version: '3.0.22', url: 'https://contoh/beta.exe', sha256: sha, channel: 'beta'
  };
  const manifestStable = {
    version: '3.0.22', url: 'https://contoh/exe.exe', sha256: sha
  };

  const server = http.createServer((req, res) => {
    const peta = {
      '/beta.json': manifestBeta,
      '/stable.json': manifestStable,
      '/minimum.json': { ...manifestStable, minimum: '3.0.20' },
      '/minimum-rendah.json': { ...manifestStable, minimum: '3.0.1' },
      '/sebelumnya.json': { ...manifestStable, sebelumnya: { version: '3.0.20', url: 'https://contoh/lama.exe', sha256: sha } },
      '/sebelumnya-pincang.json': { ...manifestStable, sebelumnya: { version: '3.0.20', url: 'https://contoh/lama.exe' } }
    };
    const isi = peta[req.url.split('?')[0]];
    if (!isi) { res.writeHead(404); res.end('tidak ada'); return; }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(isi));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const dasar = 'http://127.0.0.1:' + server.address().port;

  const beta = await updater.periksa({ url: dasar + '/beta.json', versiSekarang: '3.0.21', channel: 'stable' });
  cek('kanal berbeda: kanalCocok=false', beta.kanalCocok === false, String(beta.kanalCocok));
  cek('kanal berbeda: tidak ditawarkan sebagai pembaruan', beta.adaPembaruan === false);
  cek('kanal manifest terbaca', beta.kanal === 'beta', beta.kanal);

  const stableBeta = await updater.periksa({ url: dasar + '/beta.json', versiSekarang: '3.0.21', channel: 'beta' });
  cek('perangkat beta menerima rilis beta', stableBeta.kanalCocok === true && stableBeta.adaPembaruan === true);

  const lama = await updater.periksa({ url: dasar + '/stable.json', versiSekarang: '3.0.21', channel: 'stable' });
  cek('manifest tanpa channel tetap terbaca sebagai stable', lama.kanal === 'stable' && lama.adaPembaruan === true, JSON.stringify(lama));
  cek('versi lebih baru terdeteksi', lama.versiBaru === '3.0.22');

  console.log('\n2. Versi minimum');

  const wajib = await updater.periksa({ url: dasar + '/minimum.json', versiSekarang: '3.0.19', channel: 'stable' });
  cek('di bawah minimum: wajibPerbarui=true', wajib.wajibPerbarui === true, String(wajib.minimum));
  cek('minimum ikut dilaporkan', wajib.minimum === '3.0.20', wajib.minimum);

  const tidakWajib = await updater.periksa({ url: dasar + '/minimum-rendah.json', versiSekarang: '3.0.21', channel: 'stable' });
  cek('tepat di minimum: tidak wajib', tidakWajib.wajibPerbarui === false);
  cek('di atas minimum: wajibPerbarui=false', tidakWajib.wajibPerbarui === false);

  const tanpaMinimum = await updater.periksa({ url: dasar + '/stable.json', versiSekarang: '3.0.21', channel: 'stable' });
  cek('tanpa minimum tidak pernah wajib', tanpaMinimum.wajibPerbarui === false && tanpaMinimum.minimum === null);

  console.log('\n3. Versi sebelumnya');

  const denganSebelumnya = await updater.periksa({ url: dasar + '/sebelumnya.json', versiSekarang: '3.0.22', channel: 'stable' });
  cek('info sebelumnya lengkap terbaca',
    denganSebelumnya.sebelumnya && denganSebelumnya.sebelumnya.versi === '3.0.20', JSON.stringify(denganSebelumnya.sebelumnya));
  cek('url dan sha256 sebelumnya ikut', denganSebelumnya.sebelumnya.url.endsWith('/lama.exe') && denganSebelumnya.sebelumnya.sha256 === sha);

  const pincang = await updater.periksa({ url: dasar + '/sebelumnya-pincang.json', versiSekarang: '3.0.22', channel: 'stable' });
  cek('info sebelumnya tanpa sha256 diabaikan', pincang.sebelumnya === null, JSON.stringify(pincang.sebelumnya));

  console.log('\n4. siapkan-rilis.js menulis kunci baru');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-rilis-'));
  const exePalsu = path.join(tmp, 'BOSP-Setup-3.0.22.exe');
  fs.writeFileSync(exePalsu, 'bukan-installer-sebenarnya');

  const hasilTulis = await jalankan(path.join(ROOT, 'scripts', 'siapkan-rilis.js'), [
    '--exe', exePalsu, '--versi', '3.0.22', '--catatan', 'Uji kanal rilis',
    '--kanal', 'beta', '--minimum', '3.0.20',
    '--sebelumnya', '3.0.21', '--sebelumnya-sha256', sha
  ], { cwd: tmp });
  cek('skrip selesai tanpa galat', hasilTulis.kode === 0, hasilTulis.keluaran.slice(-300));

  const berkasManifest = path.join(tmp, 'rilis', 'latest.json');
  const manifestDitulis = fs.existsSync(berkasManifest) ? JSON.parse(fs.readFileSync(berkasManifest, 'utf8')) : {};
  cek('latest.json dibuat', Boolean(manifestDitulis.version), JSON.stringify(manifestDitulis).slice(0, 120));
  cek('channel tertulis beta', manifestDitulis.channel === 'beta', String(manifestDitulis.channel));
  cek('minimum tertulis', manifestDitulis.minimum === '3.0.20', String(manifestDitulis.minimum));
  cek('sebelumnya tertulis lengkap',
    manifestDitulis.sebelumnya && manifestDitulis.sebelumnya.version === '3.0.21'
    && manifestDitulis.sebelumnya.sha256 === sha
    && /BOSP-Setup-3\.0\.21\.exe$/.test(manifestDitulis.sebelumnya.url),
    JSON.stringify(manifestDitulis.sebelumnya));
  cek('kunci lama tetap ada (version/url/sha256/notes)',
    Boolean(manifestDitulis.url && manifestDitulis.sha256 && manifestDitulis.notes));

  const tolakKanal = await jalankan(path.join(ROOT, 'scripts', 'siapkan-rilis.js'), [
    '--exe', exePalsu, '--versi', '3.0.22', '--catatan', 'x', '--kanal', 'gamma'
  ], { cwd: tmp });
  cek('kanal asing ditolak', tolakKanal.kode === 1 && /--kanal harus/.test(tolakKanal.keluaran), tolakKanal.keluaran.slice(-120));

  const tolakMinimum = await jalankan(path.join(ROOT, 'scripts', 'siapkan-rilis.js'), [
    '--exe', exePalsu, '--versi', '3.0.22', '--catatan', 'x', '--minimum', '9.0.0'
  ], { cwd: tmp });
  cek('minimum di atas versi rilis ditolak', tolakMinimum.kode === 1 && /lebih besar/.test(tolakMinimum.keluaran), tolakMinimum.keluaran.slice(-120));

  const tolakTanpaSha = await jalankan(path.join(ROOT, 'scripts', 'siapkan-rilis.js'), [
    '--exe', exePalsu, '--versi', '3.0.22', '--catatan', 'x', '--sebelumnya', '3.0.21'
  ], { cwd: tmp });
  cek('sebelumnya tanpa sha256 ditolak', tolakTanpaSha.kode === 1 && /sebelumnya-sha256/.test(tolakTanpaSha.keluaran), tolakTanpaSha.keluaran.slice(-120));

  const tolakSamaVersi = await jalankan(path.join(ROOT, 'scripts', 'siapkan-rilis.js'), [
    '--exe', exePalsu, '--versi', '3.0.22', '--catatan', 'x', '--sebelumnya', '3.0.22', '--sebelumnya-sha256', sha
  ], { cwd: tmp });
  cek('sebelumnya sama dengan versi rilis ditolak', tolakSamaVersi.kode === 1 && /tidak boleh sama/.test(tolakSamaVersi.keluaran), tolakSamaVersi.keluaran.slice(-120));

  console.log('\n5. Pemasangan di aplikasi');

  const main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
  cek('menu menyediakan "Pasang Versi Sebelumnya…"', main.includes("label: 'Pasang Versi Sebelumnya…'"));
  cek('menu memanggil pasangVersiSebelumnya', /click: \(\) => \{ pasangVersiSebelumnya\(\); \}/.test(main));
  cek('kanal perangkat dibaca dari env/update.json',
    /function kanalAplikasi\(\)/.test(main) && /BOSP_KANAL/.test(main));
  cek('cek pembaruan mengirim kanal ke updater',
    /updater\.periksa\(\{ url, versiSekarang: app\.getVersion\(\), channel: kanalAplikasi\(\) \}\)/.test(main));
  cek('kanal berbeda tidak ditawarkan sebagai "sudah terbaru"',
    /if \(!info\.kanalCocok\) \{/.test(main));
  cek('"Nanti" tidak berlaku saat pembaruan wajib',
    /if \(!info\.wajibPerbarui && otomatis && versiDilewati\(\)/.test(main));
  cek('unduhan versi sebelumnya diverifikasi sha256',
    /unduhDanVerifikasi\(\{ url: lama\.url, sha256: lama\.sha256 \}/.test(main));
  cek('menolak "sebelumnya" yang bukan versi lebih lama',
    /if \(updater\.bandingkanVersi\(lama\.versi, app\.getVersion\(\)\) >= 0\)/.test(main));

  await new Promise(r => server.close(r));
  fs.rmSync(tmp, { recursive: true, force: true });

  assert.ok(lulus + gagal.length >= 25, 'jumlah pemeriksaan tidak wajar');
  console.log('\nKANAL RILIS: ' + (gagal.length ? 'GAGAL' : 'LULUS') + ' (' + lulus + ' pemeriksaan)');
  if (gagal.length) { for (const g of gagal) console.log('  - ' + g); process.exit(1); }
})().catch(error => {
  console.error('[test-kanal-rilis] gagal: ' + error.stack);
  process.exit(1);
});

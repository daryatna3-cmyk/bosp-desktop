'use strict';

/*
 * test-updater.js — uji mesin pembaruan tanpa Electron dan tanpa internet.
 *
 * Server HTTP tiruan menyajikan manifest + berkas installer palsu.
 * Yang diuji:
 *   1. Perbandingan versi (1.0.0 vs 1.0.1 vs 1.10.0 vs 2.0.0-beta).
 *   2. Manifest dibaca, versi baru terdeteksi.
 *   3. Unduhan berjalan bertahap (progres dilaporkan) dan sha256 cocok.
 *   4. sha256 salah → unduhan dibatalkan dan berkas dihapus.
 *   5. Manifest tidak lengkap / tanpa sha256 → ditolak.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const updater = require('../lib/updater');

let lulus = 0;
const gagal = [];
function check(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}
function equal(nama, dapat, harus) {
  check(nama, dapat === harus, 'dapat ' + JSON.stringify(dapat) + ', harus ' + JSON.stringify(harus));
}

(async () => {
  console.log('[1] Perbandingan versi');
  equal('1.0.1 lebih baru dari 1.0.0', updater.bandingkanVersi('1.0.1', '1.0.0'), 1);
  equal('1.0.0 lebih lama dari 1.0.1', updater.bandingkanVersi('1.0.0', '1.0.1'), -1);
  equal('sama', updater.bandingkanVersi('1.2.3', '1.2.3'), 0);
  equal('1.10 dianggap lebih baru dari 1.9', updater.bandingkanVersi('1.10.0', '1.9.0'), 1);
  equal('akhiran beta diabaikan', updater.bandingkanVersi('2.0.0-beta', '2.0.0'), 0);

  console.log('\n[2] Manifest & unduhan');
  const isiInstaller = crypto.randomBytes(512 * 1024);
  const shaBenar = crypto.createHash('sha256').update(isiInstaller).digest('hex');
  /* Berkas besar yang dikirim bertahap: dipakai untuk menguji pembatalan. */
  const isiBesar = crypto.randomBytes(4 * 1024 * 1024);
  const shaBesar = crypto.createHash('sha256').update(isiBesar).digest('hex');
  /* Bahan uji sambung-ulang: permintaan pertama diputus di tengah, sisanya
   * harus diambil dengan header Range. */
  const isiSambung = crypto.randomBytes(256 * 1024);
  const shaSambung = crypto.createHash('sha256').update(isiSambung).digest('hex');
  let adaRange = false;

  const srv = http.createServer((req, res) => {
    if (req.url === '/latest.json') {
      const manifest = { version: '1.1.0', url: base + '/BOSP-Setup-1.1.0.exe', sha256: shaBenar, notes: 'Perbaikan kecil.' };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(manifest));
    }
    if (req.url === '/latest-salah.json') {
      const manifest = { version: '1.1.0', url: base + '/BOSP-Setup-1.1.0.exe', sha256: '0'.repeat(64) };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(manifest));
    }
    if (req.url === '/tanpa-sha.json') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ version: '1.1.0', url: base + '/BOSP-Setup-1.1.0.exe' }));
    }
    if (req.url === '/BOSP-Setup-1.1.0.exe') {
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': isiInstaller.length });
      return res.end(isiInstaller);
    }
    if (req.url === '/lambat.json') {
      const manifest = { version: '1.2.0', url: base + '/BOSP-Setup-1.2.0.exe', sha256: shaBesar, notes: 'Uji batal.' };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(manifest));
    }
    if (req.url === '/BOSP-Setup-1.2.0.exe') {
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': isiBesar.length });
      let posisi = 0;
      const potong = 32 * 1024;
      const kirim = () => {
        if (res.destroyed) return;
        if (posisi >= isiBesar.length) { res.end(); return; }
        res.write(isiBesar.subarray(posisi, posisi + potong));
        posisi += potong;
        setTimeout(kirim, 30);
      };
      kirim();
      return;
    }
    if (req.url === '/sambung.json') {
      const manifest = { version: '1.3.0', url: base + '/BOSP-Setup-1.3.0.exe', sha256: shaSambung, notes: 'Uji sambung.' };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(manifest));
    }
    if (req.url === '/BOSP-Setup-1.3.0.exe') {
      const rentang = String(req.headers.range || '');
      if (rentang) {
        /* Permintaan lanjutan: kirim sisanya sebagai 206. */
        adaRange = true;
        const cocok = /bytes=(\d+)-/.exec(rentang);
        const dari = cocok ? Number(cocok[1]) : 0;
        const sisa = isiSambung.subarray(Math.min(dari, isiSambung.length));
        res.writeHead(206, {
          'Content-Type': 'application/octet-stream',
          'Content-Length': sisa.length,
          'Content-Range': 'bytes ' + dari + '-' + (isiSambung.length - 1) + '/' + isiSambung.length
        });
        return res.end(sisa);
      }
      /* Permintaan pertama: kirim separuh, lalu putuskan sambungan seperti
       * jaringan sekolah yang tersendat. */
      const separuh = Math.floor(isiSambung.length / 2);
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': isiSambung.length });
      res.write(isiSambung.subarray(0, separuh), () => {
        setTimeout(() => { try { res.destroy(); } catch (_) {} }, 60);
      });
      return;
    }
    res.writeHead(404);
    res.end('tidak ada');
  });

  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
  const port = srv.address().port;
  const base = 'http://127.0.0.1:' + port;
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-updater-'));

  const info = await updater.periksa({ url: base + '/latest.json', versiSekarang: '1.0.0' });
  equal('versi baru terdeteksi', info.versiBaru, '1.1.0');
  check('ada pembaruan', info.adaPembaruan === true);

  const tanpa = await updater.periksa({ url: base + '/latest.json', versiSekarang: '1.1.0' });
  check('versi sama → tidak ada pembaruan', tanpa.adaPembaruan === false);

  const langkah = [];
  const tahap = [];
  const hasil = await updater.unduhDanVerifikasi(info.manifest, path.join(folder, 'setup.exe'), {
    onProgress: p => langkah.push(p.persen),
    onTahap: t => tahap.push(t)
  });
  equal('berkas terunduh utuh', hasil.bytes, isiInstaller.length);
  equal('sha256 cocok', hasil.sha256, shaBenar);
  check('progres dilaporkan lebih dari sekali', langkah.length > 1, JSON.stringify(langkah.slice(0, 5)));
  check('tahap verifikasi diberitahukan sebelum sha256', tahap.includes('verifikasi'), JSON.stringify(tahap));
  check('berkas hasil ada di disk', fs.existsSync(path.join(folder, 'setup.exe')));

  console.log('\n[3] Berkas rusak / tidak lengkap');
  const salah = await updater.periksa({ url: base + '/latest-salah.json', versiSekarang: '1.0.0' });
  let pesanSalah = '';
  try {
    await updater.unduhDanVerifikasi(salah.manifest, path.join(folder, 'rusak.exe'));
  } catch (error) {
    pesanSalah = error.message;
  }
  check('sha256 salah ditolak', /sha256 tidak cocok/i.test(pesanSalah), pesanSalah);
  check('berkas rusak dihapus', !fs.existsSync(path.join(folder, 'rusak.exe')));

  const tanpaSha = await updater.periksa({ url: base + '/tanpa-sha.json', versiSekarang: '1.0.0' });
  let pesanTanpa = '';
  try {
    await updater.unduhDanVerifikasi(tanpaSha.manifest, path.join(folder, 'tanpa.exe'));
  } catch (error) {
    pesanTanpa = error.message;
  }
  check('manifest tanpa sha256 ditolak', /sha256/i.test(pesanTanpa), pesanTanpa);

  let pesanManifest = '';
  try {
    await updater.periksa({ url: base + '/tidak-ada.json', versiSekarang: '1.0.0' });
  } catch (error) {
    pesanManifest = error.message;
  }
  check('manifest tidak ada → galat jelas', /HTTP 404/.test(pesanManifest), pesanManifest);

  console.log('\n[4] Pembatalan unduhan (tombol Batal)');
  const siapBatal = await updater.periksa({ url: base + '/lambat.json', versiSekarang: '1.0.0' });
  const pengendali = new AbortController();
  const berkasBatal = path.join(folder, 'batal.exe');
  let galatBatal = null;
  let persenSaatBatal = 0;
  let jumlahLaporan = 0;
  try {
    await updater.unduhDanVerifikasi(siapBatal.manifest, berkasBatal, {
      signal: pengendali.signal,
      onProgress: p => {
        jumlahLaporan += 1;
        persenSaatBatal = p.persen;
        if (p.persen !== null && p.persen >= 5) pengendali.abort();
      }
    });
  } catch (error) {
    galatBatal = error;
  }
  check('unduhan yang dibatalkan melempar galat', Boolean(galatBatal), galatBatal && galatBatal.message);
  check('galat ditandai sebagai pembatalan', Boolean(galatBatal && galatBatal.dibatalkan === true),
    galatBatal && String(galatBatal.dibatalkan));
  check('progres sempat dilaporkan sebelum batal', jumlahLaporan > 1, String(jumlahLaporan));
  check('persen saat batal masih di bawah 100', persenSaatBatal < 100, String(persenSaatBatal));
  check('berkas setengah jadi dihapus saat batal', !fs.existsSync(berkasBatal));

  /* Signal yang sudah dibatalkan sebelum mulai tidak boleh mengunduh apa pun. */
  const sudahBatal = new AbortController();
  sudahBatal.abort();
  let galatAwal = null;
  try {
    await updater.unduhDanVerifikasi(siapBatal.manifest, path.join(folder, 'batal-awal.exe'), {
      signal: sudahBatal.signal
    });
  } catch (error) {
    galatAwal = error;
  }
  check('signal yang sudah batal langsung menolak', Boolean(galatAwal && galatAwal.dibatalkan === true));
  check('tidak ada berkas dari unduhan yang dibatalkan', !fs.existsSync(path.join(folder, 'batal-awal.exe')));

  /* [5] Sambung ulang — inti keluhan "unduhan berhenti karena waktu habis" di
   * laptop lain. Dulu sambungan yang putus di tengah menghapus berkas setengah
   * jadi, sehingga unduhan 220 MB selalu mulai dari nol dan tidak pernah selesai
   * di sambungan lambat. */
  console.log('\n[5] Sambung ulang setelah sambungan putus');
  const tujuanSambung = path.join(folder, 'sambung.exe');
  const persenSambung = [];
  const infoSambung = await updater.periksa({ url: base + '/sambung.json', versiSekarang: '1.0.0' });
  const hasilSambung = await updater.unduhDanVerifikasi(infoSambung.manifest, tujuanSambung, {
    onProgress: p => persenSambung.push(p.persen)
  });
  equal('berkas hasil sambung utuh', hasilSambung.bytes, isiSambung.length);
  equal('sha256 hasil sambung cocok', hasilSambung.sha256, shaSambung);
  check('percobaan lanjutan memakai header Range', adaRange === true);
  check('progres tidak pernah mundur',
    persenSambung.every((p, i) => i === 0 || p === null || p >= persenSambung[i - 1]),
    JSON.stringify(persenSambung.slice(0, 8)));

  srv.close();
  fs.rmSync(folder, { recursive: true, force: true });

  console.log('\n==================================================');
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length + ' pemeriksaan');
    for (const g of gagal) console.log('  - ' + g);
  }
  console.log('==================================================');
  process.exit(gagal.length ? 1 : 0);
})().catch(error => {
  console.error('[test-updater] gagal total:', error);
  process.exit(1);
});

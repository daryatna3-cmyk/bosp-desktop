'use strict';

/*
 * verifikasi-rilis.js — memastikan pembaruan yang SUDAH TERBIT benar-benar bisa dipakai.
 *
 * Kenapa ada: pada v3.0.20 manifest terbit dengan alamat unduhan ke
 * https://kertas-kerja.my.id/update/bosp/... yang hostingnya sudah mati. Aplikasi
 * berhasil membaca manifest, lalu GAGAL mengunduh installer ("connect ETIMEDOUT
 * 103.55.37.172:443"). Tidak ada satu pun pemeriksaan yang menangkapnya, karena
 * manifest dan installer memang dua tempat berbeda dan hanya satu yang diperiksa.
 *
 * Skrip ini memeriksa KEDUANYA, dari sisi publik — persis seperti yang dilakukan
 * aplikasi pengguna:
 *
 *   1. manifest di alamat yang dibaca aplikasi (releases/latest/download/latest.json)
 *   2. berkas installer di dalam manifest (HEAD: status + ukuran)
 *   3. sha256 manifest dibandingkan dengan installer lokal (kalau ada)
 *
 * Pemakaian:
 *   node scripts/verifikasi-rilis.js                     (pakai versi di package.json)
 *   node scripts/verifikasi-rilis.js --versi 3.0.21
 *   node scripts/verifikasi-rilis.js --versi 3.0.21 --exe "dist\BOSP-Setup-3.0.21.exe"
 *   node scripts/verifikasi-rilis.js --manifest http://localhost:8080/latest.json
 *   node scripts/verifikasi-rilis.js --versi 3.0.21 --tanpa-exe   (kalau installer lokal sudah dibuang)
 *
 * Untuk uji lokal (lihat scripts/test-verifikasi-rilis.js): --min-mb 0 --izinkan-http
 *
 * Keluar dengan kode 1 bila ada satu saja yang gagal, supaya bisa dipakai di CI
 * maupun dirangkai setelah unggahan rilis:  npm run rilis:cek
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const catatanRilis = require('../lib/catatan-rilis');

const AKAR = path.join(__dirname, '..');
const MANIFEST_BAWAAN = 'https://github.com/daryatna3-cmyk/bosp-desktop/releases/latest/download/latest.json';
const BATAS_MS = 30000;

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}
const ada = (nama) => process.argv.includes('--' + nama);

function versiPaket() {
  try {
    return JSON.parse(fs.readFileSync(path.join(AKAR, 'package.json'), 'utf8')).version || '';
  } catch (_) {
    return '';
  }
}

function sha256(berkas) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(berkas, 'r');
  const buffer = Buffer.alloc(1024 * 1024);
  try {
    let dibaca = 0;
    do {
      dibaca = fs.readSync(fd, buffer, 0, buffer.length, null);
      if (dibaca > 0) hash.update(buffer.subarray(0, dibaca));
    } while (dibaca > 0);
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

const mb = (byte) => (byte / 1048576).toFixed(1) + ' MB';

async function ambil(url, metode) {
  const pengendali = new AbortController();
  const jam = setTimeout(() => pengendali.abort(), BATAS_MS);
  try {
    const r = await fetch(url, { method: metode || 'GET', redirect: 'follow', signal: pengendali.signal });
    return { ok: r.ok, status: r.status, url: r.url, panjang: Number(r.headers.get('content-length') || 0), respons: r };
  } finally {
    clearTimeout(jam);
  }
}

/* ---------- kumpulan pemeriksaan ---------- */
const hasil = [];
async function periksa(nama, fn) {
  try {
    const rincian = await fn();
    hasil.push({ nama, lulus: true, rincian: rincian || '' });
  } catch (e) {
    hasil.push({ nama, lulus: false, rincian: (e && e.message) || String(e) });
  }
}
function wajib(syarat, pesan) {
  if (!syarat) throw new Error(pesan);
}

async function utama() {
  const versi = arg('versi', versiPaket());
  const alamatManifest = arg('manifest', MANIFEST_BAWAAN);
  const exeArg = arg('exe', '');
  const tanpaExe = ada('tanpa-exe');
  /* Ambang ukuran minimum. Bawaannya 50 MB supaya halaman galat HTML yang kecil
   * tidak lolos sebagai "installer". Bisa diturunkan untuk uji lokal. */
  const minMb = Number(arg('min-mb', '50') || 50);
  /* Uji lokal memakai server http://127.0.0.1 — hanya untuk itu protokol http
   * diperbolehkan. Rilis sungguhan tetap wajib https. */
  const izinkanHttp = ada('izinkan-http');
  const exeLokal = exeArg
    ? path.resolve(exeArg)
    : path.join(AKAR, 'dist', 'BOSP-Setup-' + versi + '.exe');

  console.log('Verifikasi rilis');
  console.log('  versi diharapkan : ' + (versi || '(tidak diketahui)'));
  console.log('  manifest dibaca  : ' + alamatManifest);
  console.log('  installer lokal  : ' + (tanpaExe ? '(dilewati)' : exeLokal));
  console.log('');

  let manifest = null;

  /* 1. Manifest yang dibaca aplikasi. */
  await periksa('manifest bisa diambil (HTTP 200)', async () => {
    const r = await ambil(alamatManifest, 'GET');
    wajib(r.ok, 'HTTP ' + r.status + ' dari ' + alamatManifest);
    const teks = await r.respons.text();
    wajib(teks.trim().startsWith('{'), 'jawaban bukan JSON (mungkin halaman 404 GitHub)');
    let data;
    try { data = JSON.parse(teks); } catch (e) { throw new Error('JSON rusak: ' + e.message); }
    manifest = data;
    return r.status + ' · ' + teks.length + ' byte';
  });

  await periksa('manifest berisi version, url, sha256, notes', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    for (const kunci of ['version', 'url', 'sha256', 'notes']) {
      wajib(manifest[kunci], 'kunci "' + kunci + '" kosong/hilang');
    }
    wajib(/^\d+\.\d+\.\d+$/.test(String(manifest.version)), 'version bukan tiga angka: ' + manifest.version);
    wajib(/^[0-9a-f]{64}$/.test(String(manifest.sha256)), 'sha256 tidak 64 heksadesimal');
    return 'versi ' + manifest.version;
  });

  await periksa('versi manifest = versi yang diminta', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    if (!versi) return 'dilewati (versi tidak diketahui)';
    wajib(String(manifest.version) === String(versi),
      'manifest menunjuk ' + manifest.version + ', diharapkan ' + versi);
    return manifest.version;
  });

  await periksa('url installer memakai https dan nama berkas sesuai versi', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    const u = new URL(String(manifest.url));
    wajib(u.protocol === 'https:' || (izinkanHttp && u.protocol === 'http:'),
      'bukan https: ' + u.protocol);
    const nama = decodeURIComponent(u.pathname.split('/').pop() || '');
    wajib(nama === 'BOSP-Setup-' + manifest.version + '.exe',
      'nama berkas "' + nama + '" tidak cocok dengan versi ' + manifest.version);
    return u.host + ' · ' + nama;
  });

  /* 2. Installer benar-benar ada di alamat itu — inilah yang dulu tidak pernah dicek. */
  await periksa('installer di dalam manifest bisa diunduh (HTTP 200)', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    const r = await ambil(manifest.url, 'HEAD');
    wajib(r.ok, 'HTTP ' + r.status + ' dari ' + manifest.url + ' — unduhan akan gagal di perangkat pengguna');
    wajib(r.panjang > minMb * 1048576, 'ukuran terlalu kecil (' + mb(r.panjang) + '), kemungkinan halaman galat');
    return r.status + ' · ' + mb(r.panjang);
  });

  /* 3. Isi berkas = isi yang dijanjikan manifest. */
  await periksa('sha256 manifest = sha256 installer', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    if (tanpaExe) return 'dilewati (--tanpa-exe)';
    wajib(fs.existsSync(exeLokal), 'installer lokal tidak ada: ' + exeLokal);
    const hash = sha256(exeLokal);
    wajib(hash === String(manifest.sha256),
      'manifest ' + manifest.sha256.slice(0, 12) + '… vs berkas ' + hash.slice(0, 12) + '…');
    return hash.slice(0, 16) + '…';
  });

  await periksa('ukuran installer di server = ukuran berkas lokal', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    if (tanpaExe) return 'dilewati (--tanpa-exe)';
    wajib(fs.existsSync(exeLokal), 'installer lokal tidak ada: ' + exeLokal);
    const r = await ambil(manifest.url, 'HEAD');
    wajib(r.ok, 'HTTP ' + r.status);
    const lokal = fs.statSync(exeLokal).size;
    wajib(r.panjang === lokal, 'server ' + r.panjang + ' byte vs lokal ' + lokal + ' byte');
    return mb(lokal);
  });

  /* 4. Catatan rilis bisa ditampilkan dialog pembaruan.
   * Yang diperiksa BUKAN "tanpa tanda markdown" — berkas di git memang memakai
   * judul "#" dan tebal "**", dan lib/catatan-rilis.js yang merapikannya. Yang
   * penting: hasil rapikan itu punya judul dan butir, dan tidak ada tanda markdown
   * yang lolos ke layar. */
  await periksa('catatan rilis terurai jadi judul + butir', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    const notes = String(manifest.notes || '');
    wajib(notes.trim().length >= 40, 'catatan terlalu pendek (' + notes.length + ' karakter)');
    const rapi = catatanRilis.rapikan(notes);
    wajib(rapi.judul, 'judul catatan tidak terbaca');
    wajib(Array.isArray(rapi.butir) && rapi.butir.length >= 1, 'tidak ada butir yang terbaca');
    const tampil = [rapi.judul].concat(rapi.butir, rapi.paragraf).join(' ');
    wajib(!/\*\*/.test(tampil), 'penanda tebal "**" lolos ke tampilan');
    wajib(!/(^|\s)#{1,6}\s/.test(tampil), 'tanda judul "#" lolos ke tampilan');
    return rapi.butir.length + ' butir · ' + notes.length + ' karakter';
  });

  /* Kunci kanal/versi-minimum/versi-sebelumnya OPSIONAL: rilis lama tidak memilikinya.
   * Yang diperiksa hanya bila ada — nilainya harus bisa dipakai aplikasi, bukan sekadar
   * ada. Salah tulis di sini membuat tombol "Pasang Versi Sebelumnya…" mengunduh berkas
   * yang tidak bisa diverifikasi. */
  await periksa('kunci opsional (channel / minimum / sebelumnya) sah bila ada', async () => {
    wajib(manifest, 'manifest tidak terbaca');
    const catatan = [];
    if (manifest.channel !== undefined) {
      wajib(['stable', 'beta'].includes(String(manifest.channel)),
        'channel harus "stable" atau "beta" (ada: ' + manifest.channel + ')');
      catatan.push('channel=' + manifest.channel);
    }
    if (manifest.minimum !== undefined) {
      wajib(/^\d+\.\d+\.\d+$/.test(String(manifest.minimum)),
        'minimum bukan versi tiga angka (' + manifest.minimum + ')');
      catatan.push('minimum=' + manifest.minimum);
    }
    if (manifest.sebelumnya !== undefined) {
      const s = manifest.sebelumnya || {};
      wajib(/^\d+\.\d+\.\d+$/.test(String(s.version)), 'sebelumnya.version tidak sah');
      wajib(/^https:\/\//.test(String(s.url)), 'sebelumnya.url harus https');
      wajib(String(s.url).includes('BOSP-Setup-' + s.version + '.exe'),
        'sebelumnya.url tidak menunjuk installer versi ' + s.version);
      /* ".../releases/latest/download/..." selalu menunjuk rilis TERBARU, jadi berkas
       * versi lama tidak akan ada di sana dan tombol kembali versi berakhir 404.
       * Alamatnya harus memakai rilis bertag: /releases/download/v<versi>/... */
      wajib(!/\/releases\/latest\/download\//.test(String(s.url)),
        'sebelumnya.url memakai jalur "releases/latest" — berkas versi lama tidak ada di sana, pakai /releases/download/v' + s.version + '/');
      wajib(/^[0-9a-f]{64}$/.test(String(s.sha256)), 'sebelumnya.sha256 bukan 64 heksadesimal');
      wajib(String(s.version) !== String(manifest.version), 'sebelumnya.version sama dengan versi rilis');
      catatan.push('sebelumnya=' + s.version);
    }
    return catatan.length ? catatan.join(' · ') : 'tidak ada kunci opsional (wajar untuk rilis lama)';
  });

  /* ---------- laporan ---------- */
  console.log('Pemeriksaan:');
  let gagal = 0;
  for (const h of hasil) {
    if (h.lulus) {
      console.log('  [ OK ] ' + h.nama + (h.rincian ? '  — ' + h.rincian : ''));
    } else {
      gagal += 1;
      console.log('  [GAGAL] ' + h.nama);
      console.log('          ' + h.rincian);
    }
  }
  console.log('');
  if (gagal) {
    console.log('RILIS BERMASALAH: ' + gagal + ' dari ' + hasil.length + ' pemeriksaan gagal.');
    console.log('Jangan umumkan versi ini sebelum diperbaiki — pengguna akan melihat "Pembaruan gagal".');
    process.exit(1);
  }
  console.log('RILIS SIAP: ' + hasil.length + ' pemeriksaan lulus. Versi ' + manifest.version + ' bisa diunduh dari tempat publik.');
}

utama().catch((e) => {
  console.error('Verifikasi tidak bisa dijalankan: ' + ((e && e.message) || e));
  process.exit(1);
});

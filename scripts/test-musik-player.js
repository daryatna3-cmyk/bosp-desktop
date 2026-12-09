'use strict';
/*
 * scripts/test-musik-player.js — uji pemutar musik mini (usulan 2026-12-07)
 *
 * Yang dijaga:
 *   1. Hanya berkas audio di dalam folder musik yang didaftar; berkas lain diabaikan.
 *   2. Berkas dialirkan lewat HTTP dengan tipe audio dan Range (supaya seek bekerja).
 *   3. Nama berkas dari klien TIDAK bisa keluar folder: "../bosp.db" ditolak 404.
 *   4. Tanpa sesi login, daftar dan berkas ditolak 401.
 *   5. UI-nya disuntik dari app.js (index.html & style.css tetap zona beku), dan
 *      disembunyikan saat cetak maupun saat keluar akun.
 *
 * Basis data & appdata SEMENTARA; port 3197. Jalankan:
 *   node scripts/test-musik-player.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.BOSP_TEST_PORT || 3197);
const BASE = 'http://127.0.0.1:' + PORT;

const DIR_DATA = path.join(ROOT, 'data');
try {
  for (const nama of fs.readdirSync(DIR_DATA)) {
    if (nama.startsWith('.tmp-musik-')) {
      try { fs.rmSync(path.join(DIR_DATA, nama), { recursive: true, force: true }); } catch (_) { /* masih terkunci */ }
    }
  }
} catch (_) { /* folder data belum ada */ }

const SANDI = fs.mkdtempSync(path.join(DIR_DATA, '.tmp-musik-'));
const FOLDER_MUSIK = path.join(SANDI, 'musik');
process.env.BOSP_DATA_DIR = SANDI;
process.env.BOSP_APPDATA = path.join(SANDI, 'appdata');
process.env.BOSP_TEST_MODE = 'true';
process.env.BOSP_AKUN_CLOUD = 'mati';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_API_RATE_LIMIT = '5000';
process.env.BOSP_WAJIB_PERSETUJUAN = 'false';
process.env.PORT = String(PORT);

let failures = 0;
function check(cond, label, detail) {
  console.log((cond ? 'PASS  ' : 'FAIL  ') + label + (detail ? ' :: ' + detail : ''));
  if (!cond) failures += 1;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}

async function waitForServer(timeoutMs = 20000) {
  const mulai = Date.now();
  while (Date.now() - mulai < timeoutMs) {
    try {
      const res = await fetch(BASE + '/');
      if (res.status === 200) return;
    } catch (_) { /* belum siap */ }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('server uji tidak siap dalam ' + timeoutMs + 'ms');
}

async function login(username, password) {
  const res = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const set = res.headers.get('set-cookie');
  return { status: res.status, cookie: set ? set.split(';')[0] : '' };
}

(async () => {
  /* ---------- 1. Folder musik uji ---------- */
  fs.mkdirSync(FOLDER_MUSIK, { recursive: true });
  fs.writeFileSync(path.join(FOLDER_MUSIK, 'Uji Lagu.mp3'), Buffer.alloc(8192, 7));
  fs.writeFileSync(path.join(FOLDER_MUSIK, 'Kedua.ogg'), Buffer.alloc(4096, 3));
  fs.writeFileSync(path.join(FOLDER_MUSIK, 'catatan.txt'), 'bukan audio');
  fs.writeFileSync(path.join(SANDI, 'di-luar.mp3'), Buffer.alloc(64, 1));

  /* ---------- 2. Akun uji ---------- */
  const db = require('../lib/db-local');
  const akun = { username: 'musik@test.local', password: 'MusikUji-123456' };
  await db.request('users', { on_conflict: 'id' }, {
    method: 'POST',
    body: { id: 'u-musik-1', username: akun.username, password_hash: await hashPassword(akun.password), role: 'SUPER_ADMIN', active: 1 }
  });

  require('../server.js');
  const bersihkan = () => {
    try { fs.rmSync(SANDI, { recursive: true, force: true }); } catch (_) { /* masih dipakai */ }
  };
  process.on('exit', bersihkan);

  try {
    await waitForServer();

    /* ---------- 3. Tanpa sesi: 401, bukan 404 ---------- */
    const anonimDaftar = await fetch(BASE + '/api/musik/daftar');
    check(anonimDaftar.status === 401, 'daftar musik tanpa sesi ditolak 401', 'status ' + anonimDaftar.status);
    const anonimBerkas = await fetch(BASE + '/api/musik/berkas/Uji%20Lagu.mp3');
    check(anonimBerkas.status === 401, 'berkas musik tanpa sesi ditolak 401', 'status ' + anonimBerkas.status);

    /* ---------- 4. Login ---------- */
    const masuk = await login(akun.username, akun.password);
    check(masuk.status === 200 && Boolean(masuk.cookie), 'login akun uji berhasil', 'status ' + masuk.status);
    const kuki = { Cookie: masuk.cookie };

    /* ---------- 5. Daftar hanya audio ---------- */
    const resDaftar = await fetch(BASE + '/api/musik/daftar', { headers: kuki });
    const daftar = await resDaftar.json();
    const nama = (daftar.berkas || []).map(b => b.nama);
    check(resDaftar.status === 200 && daftar.ok === true, 'daftar musik dijawab 200', 'status ' + resDaftar.status);
    check(nama.includes('Uji Lagu.mp3') && nama.includes('Kedua.ogg'), 'dua berkas audio terdaftar', JSON.stringify(nama));
    check(!nama.includes('catatan.txt'), 'berkas non-audio tidak terdaftar', JSON.stringify(nama));
    check(daftar.jumlah === 2, 'jumlah berkas audio = 2', 'jumlah ' + daftar.jumlah);
    check(String(daftar.folder || '') === FOLDER_MUSIK, 'folder yang dilaporkan sesuai data dir', String(daftar.folder));

    /* ---------- 6. Aliran berkas + Range ---------- */
    const resBerkas = await fetch(BASE + '/api/musik/berkas/' + encodeURIComponent('Uji Lagu.mp3'), { headers: kuki });
    check(resBerkas.status === 200, 'berkas audio dijawab 200', 'status ' + resBerkas.status);
    check(String(resBerkas.headers.get('content-type') || '').startsWith('audio/'), 'content-type audio', String(resBerkas.headers.get('content-type')));
    check(String(resBerkas.headers.get('accept-ranges') || '').includes('bytes'), 'Range didukung (seek)', String(resBerkas.headers.get('accept-ranges')));
    const isi = Buffer.from(await resBerkas.arrayBuffer());
    check(isi.length === 8192, 'isi berkas utuh 8192 byte', 'panjang ' + isi.length);

    const resRange = await fetch(BASE + '/api/musik/berkas/' + encodeURIComponent('Uji Lagu.mp3'), {
      headers: Object.assign({ Range: 'bytes=100-199' }, kuki)
    });
    check(resRange.status === 206, 'permintaan Range dijawab 206', 'status ' + resRange.status);
    const potong = Buffer.from(await resRange.arrayBuffer());
    check(potong.length === 100, 'potongan Range sepanjang 100 byte', 'panjang ' + potong.length);

    /* ---------- 7. Penjagaan jalur ---------- */
    const lintas = await fetch(BASE + '/api/musik/berkas/' + encodeURIComponent('../di-luar.mp3'), { headers: kuki });
    check(lintas.status === 404, 'berkas di luar folder ditolak 404', 'status ' + lintas.status);
    const lintasDb = await fetch(BASE + '/api/musik/berkas/' + encodeURIComponent('../../bosp.db'), { headers: kuki });
    check(lintasDb.status === 404, 'bosp.db tidak bisa diunduh lewat rute musik', 'status ' + lintasDb.status);
    const bukanAudio = await fetch(BASE + '/api/musik/berkas/catatan.txt', { headers: kuki });
    check(bukanAudio.status === 404, 'ekstensi non-audio ditolak 404', 'status ' + bukanAudio.status);
    const tidakAda = await fetch(BASE + '/api/musik/berkas/tidak-ada.mp3', { headers: kuki });
    check(tidakAda.status === 404, 'berkas tidak ada ditolak 404', 'status ' + tidakAda.status);

    /* ---------- 8. Kontrak UI: disuntik dari musik-ui.js, bukan berkas zona beku ---------- */
    const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
    const musikJs = fs.readFileSync(path.join(ROOT, 'public', 'musik-ui.js'), 'utf8');
    check(appJs.includes('pastikanPemutarMusik();'), 'player dipasang setelah sesi siap', '');
    check(appJs.includes('sembunyikanPemutarMusik();'), 'player dijeda & disembunyikan saat keluar', '');
    check(appJs.includes("skrip.src = \"musik-ui.js?v=4\""), 'app.js menyuntik modul musik-ui.js', '');
    check(musikJs.includes("id = 'bosp-musik'"), 'panel player dibuat dari JS (bukan index.html)', '');
    /* Ikon pemutar: berkas asli pemilik 1254x1254 (1,7 MB) diperkecil ke 144x144
     * di public/assets supaya tombol 36px tidak menarik 1,7 MB tiap panel dibuka. */
    check(musikJs.includes("IKON = '/assets/ikon-musik-berkilau.png'"), 'ikon memakai berkas di public/assets', '');
    const berkasIkon = path.join(ROOT, 'public', 'assets', 'ikon-musik-berkilau.png');
    check(fs.existsSync(berkasIkon), 'berkas ikon pemutar benar-benar ada', berkasIkon);
    check(fs.existsSync(berkasIkon) && fs.statSync(berkasIkon).size < 200000, 'ikon pemutar di bawah 200 KB', '');
    check(!musikJs.includes('/ref-assets/Ikon%20Musik.png'), 'ikon lama tidak dipakai lagi', '');
    check(musikJs.includes('id = \'btn-musik-topbar\''), 'tombol pemutar dipasang di topbar', '');
    check(musikJs.includes('aksi.insertBefore(tombol, aksi.firstElementChild)'), 'tombol topbar ditaruh paling kiri', '');
    check(musikJs.includes('MutationObserver'), 'urutan topbar dijaga terhadap modul lain (ARKAS)', '');
    check(!musikJs.includes('bosp-musik-info'), 'judul lagu di topbar sudah dihapus', 'masih ada sisa #bosp-musik-info');
    check(!musikJs.includes('bm-daftar') && !musikJs.includes("class = 'bm-lagu'"), 'daftar lagu tidak lagi ditampilkan di panel', '');
    check(!/<div class="bm-kendali bm-bawah-aksi">[\s\S]{0,400}?bm-kabar/.test(musikJs), 'pesan tidak sebaris dengan tombol Folder/Muat ulang', '');
    check(musikJs.includes("document.addEventListener('mousedown'") && musikJs.includes('akar.contains(t)'), 'popup ditutup dengan klik di luar', '');
    check(musikJs.includes("arah !== 'ArrowLeft'") && musikJs.includes("arah !== 'ArrowRight'"), 'Ctrl + panah kiri/kanan untuk pindah lagu', '');
    check(musikJs.includes("arah === 'ArrowUp'") || musikJs.includes('ArrowUp'), 'Ctrl + panah atas/bawah untuk putar/jeda', '');
    check(musikJs.includes('if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;'), 'pintasan hanya aktif dengan Ctrl', '');
    check(musikJs.includes('function sedangMengetik('), 'pintasan tidak menyerobot saat mengetik', '');
    check(musikJs.includes("'/api/musik/berkas/' + encodeURIComponent"), 'player memakai rute aliran server', '');
    check(musikJs.includes('@media print{#bosp-musik,#btn-musik-topbar{display:none!important}}'), 'player & tombol topbar disembunyikan saat cetak', '');
    const preload = fs.readFileSync(path.join(ROOT, 'preload.js'), 'utf8');
    check(preload.includes("bukaFolderMusik: () => ipcRenderer.invoke('app:buka-folder-musik')"), 'preload membuka folder musik lewat IPC', '');
    const mainJs = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
    check(mainJs.includes("ipcMain.handle('app:buka-folder-musik'"), 'main.js menangani IPC folder musik', '');
    const teksIndex = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
    check(!teksIndex.includes('bosp-musik'), 'index.html (zona beku) tidak disentuh', '');
  } catch (e) {
    console.error('ERROR:', e.message);
    failures += 1;
  } finally {
    bersihkan();
  }

  console.log(failures === 0 ? '\nHASIL: SEMUA PASS' : '\nHASIL: ' + failures + ' FAIL');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

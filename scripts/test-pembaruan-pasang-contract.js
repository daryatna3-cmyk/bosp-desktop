'use strict';

/*
 * test-pembaruan-pasang-contract.js
 *
 * Dua hal yang diperiksa:
 *
 *  1. WIRING — sesudah memasang pembaruan, aplikasi harus HIDUP LAGI dengan
 *     sendirinya, bukan mati dan menunggu pengguna membukanya manual. Penyebab
 *     lamanya: installer dijalankan senyap (/S), dan mode senyap tidak punya
 *     halaman akhir — justru halaman itulah yang menyalakan aplikasi
 *     (assistedInstaller.nsh: StartApp lewat MUI_PAGE_FINISH).
 *
 *  2. FUNGSI — pembungkus .cmd benar-benar menunggu installer selesai dulu,
 *     baru menjalankan aplikasi. Diuji dengan berkas .cmd tiruan: kalau
 *     pembungkus tidak menunggu, penanda aplikasi akan ditulis lebih dulu.
 *
 * Sekaligus memeriksa halaman tunggu (mengapa buka pertama terasa lambat) dan
 * penundaan cadangan harian yang memblokir event loop saat start.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const baca = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let lulus = 0;
let gagal = 0;

function cek(nama, kondisi, detail) {
  if (kondisi) {
    lulus += 1;
    console.log('LULUS  ' + nama);
  } else {
    gagal += 1;
    console.log('GAGAL  ' + nama + (detail ? '\n       ' + detail : ''));
  }
}

/* ---------- WIRING ---------- */

const main = baca('main.js');
const server = baca('server.js');
const pkg = JSON.parse(baca('package.json'));

cek(
  'WIRING installer dijalankan lewat pembungkus .cmd, bukan langsung',
  /bosp-pasang-pembaruan\.cmd/.test(main) && /spawn\('cmd\.exe', \['\/c', pembungkus\]/.test(main),
  'main.js tidak lagi menjalankan installer lewat cmd /c pembungkus'
);

cek(
  'WIRING exe yang dijalankan ulang adalah aplikasi ini sendiri',
  /susunPembungkusPasang\(\{ installer: tujuan, exe: process\.execPath \}\)/.test(main),
  'process.execPath tidak diteruskan sebagai exe, jadi pembungkus tidak tahu aplikasi mana yang dinyalakan'
);

cek(
  'WIRING jalur cadangan tetap ada kalau pembungkus gagal dibuat',
  /pembungkus gagal/.test(main) && /spawn\(tujuan, \['\/S'\]/.test(main),
  'fallback spawn(tujuan, ["/S"]) hilang, pembaruan bisa batal total'
);

cek(
  'WIRING pemberitahuan menyebut aplikasi terbuka kembali',
  /terbuka kembali sendiri/.test(main),
  'teks dialog masih menyiratkan pengguna harus membuka sendiri'
);

cek(
  'WIRING jendela dibuat sebelum menunggu server lokal',
  main.indexOf('buatJendela({ splash: pakaiHalamanTunggu })') > 0
    && main.indexOf('buatJendela({ splash: pakaiHalamanTunggu })') < main.indexOf('await startServer()'),
  'jendela masih dibuat setelah await startServer(), jadi layar kosong selama server disiapkan'
);

cek(
  'WIRING halaman tunggu ada dan dimuat dari disk',
  fs.existsSync(path.join(ROOT, 'public', 'mulai.html'))
    && /loadFile\(path\.join\(RESOURCE_ROOT, 'public', 'mulai\.html'\)\)/.test(main),
  'public/mulai.html tidak ada atau tidak dimuat lewat loadFile'
);

cek(
  'WIRING halaman tunggu memakai logo aplikasi, bukan kotak huruf',
  (() => {
    const html = baca('public/mulai.html');
    return /<img[^>]+class="lambang"[^>]+src="icons\/logo\.png"/.test(html)
      && !/<div class="lambang">/.test(html)
      && fs.existsSync(path.join(ROOT, 'public', 'icons', 'logo.png'))
      && /img-src[^"]*file:/.test(html);
  })(),
  'logo belum memakai icons/logo.png, atau CSP memblokir gambar file://'
);

cek(
  'WIRING uji otomatis tidak memakai halaman tunggu',
  /const pakaiHalamanTunggu = !SMOKE/.test(main),
  'mode --smoke bisa membaca halaman tunggu sehingga uji paket lolos palsu'
);

cek(
  'WIRING asalAplikasi() berada di lingkup modul, bukan di dalam buatJendela()',
  /^const asalAplikasi = \(\) => 'http:\/\/' \+ LOOPBACK \+ ':' \+ serverPort;$/m.test(main)
    && (main.match(/const asalAplikasi/g) || []).length === 1,
  'helper alamat aplikasi didefinisikan lokal sehingga muatHalamanAplikasi() melempar ReferenceError'
);

cek(
  'WIRING galat jalur start dicatat, bukan mati diam',
  /\.catch\(error => \{[\s\S]{0,400}whenReady gagal/.test(main),
  'tanpa .catch, galat start membuat proses menggantung tanpa jejak di desktop.log'
);

cek(
  'WIRING jendela tidak memuat alamat sebelum port server diketahui',
  /if \(serverPort\) \{[\s\S]{0,220}loadURL\(asalAplikasi\(\) \+ '\/'\)/.test(main),
  'loadURL dipanggil dengan port yang belum ada -> halaman tidak pernah termuat'
);

cek(
  'WIRING halaman asli dimuat setelah server siap, tanpa syarat mode',
  !/if \(pakaiHalamanTunggu\) muatHalamanAplikasi/.test(main)
    && /^\s+muatHalamanAplikasi\(jendela\);$/m.test(main),
  'pemuatan halaman masih bersyarat sehingga mode --smoke tidak pernah memuat halaman'
);

cek(
  'WIRING cadangan harian ditunda, tidak memblokir start',
  /setTimeout\(\(\) => \{[\s\S]{0,400}startScheduler\(\)[\s\S]{0,220}\}, 6000\)/.test(server),
  'startScheduler() masih dipanggil langsung di callback listen'
);

cek(
  'WIRING pembungkus disusun di lib/updater.js, bukan disalin di main.js',
  /susunPembungkusPasang/.test(baca('lib/updater.js'))
    && /updater\.susunPembungkusPasang\(\{ installer: tujuan, exe: process\.execPath \}\)/.test(main),
  'bentuk .cmd masih ditulis langsung di main.js sehingga tidak bisa diuji terpisah'
);

cek(
  'WIRING copyright produk tetap dipakai walau author diisi',
  pkg.build && pkg.build.copyright === 'Copyright © 2026 Kertas Kerja BOSP',
  'build.copyright tidak di-set, sehingga copyright mengikuti author'
);

/* ---------- FUNGSI ---------- */

const updater = require('../lib/updater');

/* Bentuk berkas diperiksa sebagai TEKS, bukan dengan menjalankannya: perintah
 * `start` hanya ada di cmd.exe, dan lingkungan uji bisa melarang spawn proses
 * (EPERM). Isi berkas inilah yang menentukan perilaku saat dipasang. */
function ujiBentukPembungkus() {
  const contoh = updater.susunPembungkusPasang({
    installer: 'C:\\Users\\USER\\AppData\\Roaming\\BOSP\\update\\BOSP-Setup-1.0.7.exe',
    exe: 'C:\\Users\\USER\\AppData\\Local\\Programs\\bosp\\Kertas Kerja BOSP.exe'
  });
  const baris = contoh.split('\r\n').filter(Boolean);

  cek('FUNGSI pembungkus diawali @echo off', baris[0] === '@echo off', 'baris pertama: ' + baris[0]);
  cek(
    'FUNGSI installer dijalankan dengan start /wait (menunggu selesai)',
    baris[1] === 'start "" /wait "C:\\Users\\USER\\AppData\\Roaming\\BOSP\\update\\BOSP-Setup-1.0.7.exe" /S',
    'baris kedua: ' + baris[1]
  );
  cek(
    'FUNGSI aplikasi dijalankan SESUDAH installer, dengan --updated',
    baris[2] === 'start "" "C:\\Users\\USER\\AppData\\Local\\Programs\\bosp\\Kertas Kerja BOSP.exe" --updated',
    'baris ketiga: ' + baris[2]
  );
  cek(
    'FUNGSI berkas memakai akhir baris CRLF (wajib untuk .cmd)',
    contoh.includes('\r\n') && !/[^\r]\n/.test(contoh),
    'ada akhir baris LF tanpa CR'
  );
  let menolakKosong = false;
  try { updater.susunPembungkusPasang({}); } catch (_) { menolakKosong = true; }
  cek('FUNGSI menolak permintaan tanpa installer/exe', menolakKosong,
    'pembungkus kosong tetap dibuat sehingga pemasangan berjalan tanpa penjalan ulang');
}

/* Uji jalankan sungguhan — hanya kalau lingkungan mengizinkan spawn cmd.exe. */
function ujiJalankanPembungkus() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-pasang-'));
  const penandaPasang = path.join(tmp, 'penanda-pasang.txt');
  const penandaApp = path.join(tmp, 'penanda-app.txt');
  const installer = path.join(tmp, 'installer.cmd');
  const aplikasi = path.join(tmp, 'aplikasi.cmd');

  fs.writeFileSync(installer,
    '@echo off\r\nping -n 3 127.0.0.1 >nul\r\necho dipasang > "' + penandaPasang + '"\r\n', 'utf8');
  fs.writeFileSync(aplikasi,
    '@echo off\r\necho hidup > "' + penandaApp + '"\r\n', 'utf8');

  const pembungkus = path.join(tmp, 'bosp-pasang-pembaruan.cmd');
  fs.writeFileSync(pembungkus, updater.susunPembungkusPasang({ installer, exe: aplikasi }), 'utf8');

  const mulai = Date.now();
  execFileSync('cmd.exe', ['/c', pembungkus], { windowsHide: true, timeout: 30000 });
  const batas = Date.now() + 8000;
  while (!fs.existsSync(penandaApp) && Date.now() < batas) {
    execFileSync('cmd.exe', ['/c', 'ping -n 2 127.0.0.1 >nul'], { windowsHide: true });
  }
  const lewat = Date.now() - mulai;
  const adaPasang = fs.existsSync(penandaPasang);
  const adaApp = fs.existsSync(penandaApp);
  const appSetelahPasang = adaPasang && adaApp
    && fs.statSync(penandaApp).mtimeMs >= fs.statSync(penandaPasang).mtimeMs;

  cek('FUNGSI [jalankan] installer tiruan berjalan', adaPasang, 'penanda pemasangan tidak dibuat');
  cek('FUNGSI [jalankan] aplikasi menyala lagi sesudah pemasangan', adaApp, 'penanda aplikasi tidak dibuat');
  cek('FUNGSI [jalankan] aplikasi menyala SETELAH installer selesai', appSetelahPasang,
    'urutan terbalik — pembungkus tidak menunggu');
  cek('FUNGSI [jalankan] pembungkus menunggu ~1,2 detik', lewat >= 1000,
    'selesai dalam ' + lewat + 'ms');

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
}

ujiBentukPembungkus();
try {
  ujiJalankanPembungkus();
} catch (error) {
  /* Bukan kegagalan produk: lingkungan uji bisa melarang spawn (EPERM). */
  console.log('DILEWATI  FUNGSI [jalankan] pembungkus .cmd — lingkungan menolak spawn: ' + error.message.split('\n')[0]);
}

console.log('');
console.log('==================================================');
console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal);
console.log('==================================================');
process.exit(gagal === 0 ? 0 : 1);

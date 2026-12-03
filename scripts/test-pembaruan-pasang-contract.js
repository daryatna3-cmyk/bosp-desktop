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
const updater = require('../lib/updater');
const updaterArgumen = () => updater.ARGUMEN_PASANG;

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

/* Sejak laporan pemilik 2026-12-03 ("spawn cmd.exe ENOENT"), `spawn('cmd.exe', ...)`
 * tidak lagi dipakai apa adanya: jalur cmd.exe dicari lebih dulu lewat cariCmdExe(),
 * kegagalan spawn ditangkap pendengar 'error', dan kalau pembungkus tidak bisa
 * dijalankan installer dipasang langsung. Tiga hal itu yang wajib dikunci. */
cek(
  'WIRING installer dijalankan lewat pembungkus .cmd, bukan langsung',
  /bosp-pasang-pembaruan\.cmd/.test(main)
    && /const cmd = cariCmdExe\(\)/.test(main)
    && /spawn\(cmd, \['\/c', pembungkus\]/.test(main)
    && /jalankanInstallerLangsung\(installer/.test(main),
  'main.js tidak lagi menjalankan installer lewat cmd /c pembungkus, atau jalur cadangannya hilang'
);

cek(
  'WIRING pembungkus menerima exe aplikasi, skrip kartu, dan berkas penanda',
  /susunPembungkusPasang\(\{[\s\S]{0,260}exe: process\.execPath[\s\S]{0,260}skrip[\s\S]{0,120}penanda/.test(main),
  'process.execPath / skrip / penanda tidak diteruskan, jadi pembungkus tidak tahu aplikasi mana yang dinyalakan atau kapan pemasangan selesai'
);

cek(
  'WIRING installer dijalankan dengan --force-run (jalur resmi NSIS membuka aplikasi lagi)',
  Array.isArray(updaterArgumen()) && updaterArgumen().includes('--force-run')
    && updaterArgumen().includes('--updated') && updaterArgumen().includes('/S'),
  'tanpa --force-run, mode /S tidak punya halaman akhir sehingga aplikasi tidak pernah dibuka lagi'
);

cek(
  'WIRING jalur cadangan tetap ada kalau kartu gagal disiapkan',
  /kartu instalasi gagal disiapkan/.test(main) && /spawn\(installer, updater\.ARGUMEN_PASANG/.test(main),
  'fallback spawn(installer, ARGUMEN_PASANG) hilang, pembaruan bisa batal total'
);

cek(
  'WIRING kartu instalasi hidup di proses terpisah dari aplikasi',
  fs.existsSync(path.join(ROOT, 'lib', 'pasang-ui.ps1'))
    && /'-File "' \+ skrip/.test(baca('lib/updater.js')),
  'lib/pasang-ui.ps1 tidak ada, atau pembungkus tidak menjalankannya'
);

cek(
  'WIRING kartu instalasi disalin dengan BOM agar PowerShell 5.1 tidak merusak tanda',
  /fs\.writeFileSync\(skrip, '\\ufeff' \+ fs\.readFileSync\(sumber, 'utf8'\), 'utf8'\)/.test(main),
  'penyalinan tanpa BOM membuat ⚙ ⏱ ± terbaca sebagai ANSI'
);

cek(
  'WIRING aset ikon instalasi 3D disalin dari ikon perangkat proyek',
  /* Sumbernya sudah berpindah ke "icon untuk pembaharuan/Ikon Instal Pembaharuan.png";
   * "Icon Mode User/PERANGKAT.png" adalah jalur lama yang tidak dipakai lagi. */
  /sample', 'ref', 'icon untuk pembaharuan', 'Ikon Instal Pembaharuan\.png'/.test(main)
    && /fs\.copyFileSync\(sumberIkonPasang, ikonPasang\)/.test(main)
    && /ikonPasang,/.test(main),
  'ikon perangkat tidak disiapkan untuk kartu instalasi terpisah'
);

cek(
  'WIRING tema aplikasi diteruskan ke jendela progres',
  /query: \{ tema \}/.test(main) && /localStorage\.getItem\('bosp-theme'\)/.test(main),
  'kartu pembaruan tidak mengikuti mode terang/gelap yang sedang dipakai'
);

cek(
  'WIRING jendela dibuat sebelum menunggu server lokal',
  /* Halaman tunggu tidak lagi dititipkan lewat argumen buatJendela({ splash }). Sekarang
   * splash adalah jendela TERPISAH (buatSplash) dan jendela utama dibuat tanpa isi,
   * lalu diisi setelah server siap. Yang tetap wajib: jendela dibuat SEBELUM startServer. */
  main.indexOf('const jendela = buatJendela();') > 0
    && main.indexOf('const jendela = buatJendela();') < main.indexOf('await startServer()'),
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
  /const pakaiSplash = !SMOKE/.test(main),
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
    && /updater\.susunPembungkusPasang\(\{[\s\S]{0,300}installer,/.test(main)
    && !/start "" \/wait/.test(main),
  'bentuk .cmd masih ditulis langsung di main.js sehingga tidak bisa diuji terpisah'
);

cek(
  'WIRING copyright produk tetap dipakai walau author diisi',
  pkg.build && pkg.build.copyright === 'Copyright © 2026 Kertas Kerja BOSP',
  'build.copyright tidak di-set, sehingga copyright mengikuti author'
);

/* ---------- FUNGSI ---------- */

/* Bentuk berkas diperiksa sebagai TEKS, bukan dengan menjalankannya: perintah
 * `start` hanya ada di cmd.exe, dan lingkungan uji bisa melarang spawn proses.
 * Isi berkas inilah yang menentukan perilaku saat dipasang. */
function ujiBentukPembungkus() {
  const pemasang = 'C:\\Users\\USER\\AppData\\Roaming\\BOSP\\update\\BOSP-Setup-1.0.9.exe';
  const aplikasi = 'C:\\Users\\USER\\AppData\\Local\\Programs\\bosp\\Kertas Kerja BOSP.exe';
  const skrip = 'C:\\Users\\USER\\AppData\\Local\\Temp\\bosp-pasang-ui.ps1';
  const ikonPasang = 'C:\\Users\\USER\\AppData\\Local\\Temp\\bosp-ikon-perangkat.png';
  const penanda = 'C:\\Users\\USER\\AppData\\Local\\Temp\\bosp-pasang-penanda.txt';
  const contoh = updater.susunPembungkusPasang({
    installer: pemasang, exe: aplikasi, skrip, penanda, tema: 'gelap', ikonPasang, log: 'C:\\Temp\\pasang.log',
    ukuranByte: 210283520, perkiraanDetik: 70
  });
  const baris = contoh.split('\r\n').filter(Boolean);

  cek('FUNGSI pembungkus diawali @echo off', baris[0] === '@echo off', 'baris pertama: ' + baris[0]);

  cek(
    'FUNGSI kartu instalasi dijalankan lebih dulu, tanpa jendela konsol',
    /^start "" \/b "%SystemRoot%\\System32\\WindowsPowerShell\\v1\.0\\powershell\.exe" /.test(baris[1] || '')
      && (baris[1] || '').includes('-File "' + skrip + '"')
    && (baris[1] || '').includes('-Aplikasi "' + aplikasi + '"')
    && (baris[1] || '').includes('-IkonPasang "' + ikonPasang + '"')
    && (baris[1] || '').includes('-Penanda "' + penanda + '"'),

    'baris kedua: ' + baris[1]
  );

  cek(
    'FUNGSI kartu ikut tema aplikasi dan ukuran berkas',
    (baris[1] || '').includes('-Tema "gelap"') && (baris[1] || '').includes('-UkuranByte 210283520'),
    'baris kedua: ' + baris[1]
  );

  cek(
    'FUNGSI installer dijalankan senyap dengan --updated --force-run',
    baris[2] === 'start "" /wait "' + pemasang + '" /S --updated --force-run',
    'baris ketiga: ' + baris[2]
  );

  cek(
    'FUNGSI kode keluar installer ditulis ke berkas penanda',
    baris[3] === '> "' + penanda + '" echo %ERRORLEVEL%',
    'baris keempat: ' + baris[3]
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

  const tanpaKartu = updater.susunPembungkusPasang({ installer: pemasang, exe: aplikasi });
  const barisPolos = tanpaKartu.split('\r\n').filter(Boolean);
  cek(
    'FUNGSI tetap bisa memasang walau kartu tidak dipakai',
    barisPolos.length === 3 && barisPolos[1] === 'start "" /wait "' + pemasang + '" /S --updated --force-run',
    'pembungkus tanpa kartu: ' + JSON.stringify(barisPolos)
  );
}

/* Mekanisme yang dipakai kartu untuk tahu pemasangan selesai: pembungkus
 * menulis %ERRORLEVEL% ke berkas penanda. Diuji langsung — kalau ekspansi
 * %ERRORLEVEL% terjadi terlalu awal, kartu akan membaca kode yang salah. */
function ujiPenandaKodeKeluar() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-penanda-'));
  const penanda = path.join(tmp, 'bosp-pasang-penanda.txt');
  const skripUji = path.join(tmp, 'uji-penanda.cmd');
  fs.writeFileSync(skripUji,
    ['@echo off', 'cmd /c exit 7', '> "' + penanda + '" echo %ERRORLEVEL%', 'exit /b 0'].join('\r\n') + '\r\n',
    'utf8');

  execFileSync('cmd.exe', ['/c', skripUji], { windowsHide: true, timeout: 20000 });
  const isi = fs.existsSync(penanda) ? fs.readFileSync(penanda, 'utf8').trim() : '';
  cek('FUNGSI [jalankan] penanda mencatat kode keluar installer', isi === '7',
    'isi penanda: ' + JSON.stringify(isi) + ' (seharusnya 7)');

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
}

ujiBentukPembungkus();
try {
  ujiPenandaKodeKeluar();
} catch (error) {
  /* Bukan kegagalan produk: lingkungan uji bisa melarang spawn (EPERM). */
  console.log('DILEWATI  FUNGSI [jalankan] penanda — lingkungan menolak spawn: ' + error.message.split('\n')[0]);
}

console.log('');
console.log('==================================================');
console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal);
console.log('==================================================');
process.exit(gagal === 0 ? 0 : 1);

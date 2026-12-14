'use strict';

/*
 * test-desktop-shell.js — uji Tahap 4 (cangkang Electron) tanpa membuka jendela.
 *
 * Yang diuji:
 *   1. Pemilihan port: 3100 dilewati kalau sudah dipakai, port kosong berikutnya dipakai.
 *   2. Resolusi folder resources (pengembangan vs terpaket).
 *   3. Env yang diserahkan ke proses server.
 *   4. Nama berkas unduhan tidak menimpa berkas lama.
 *   5. Kontrak keamanan main.js (contextIsolation, nodeIntegration, sandbox,
 *      satu instance, navigasi keluar diblokir).
 *
 * Jalankan: node scripts/test-desktop-shell.js
 */

const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const helpers = require('../lib/desktop-shell');

let passed = 0;
const failures = [];
function check(name, condition, detail) {
  if (condition) { passed += 1; console.log('  PASS  ' + name); }
  else { failures.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + name + (detail ? ' :: ' + detail : '')); }
}

function occupy(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(port, helpers.LOOPBACK, () => resolve(server));
  });
}

async function main() {
  console.log('\n[1] Pemilihan port');
  // Cari rentang port yang bebas dulu supaya uji tidak bergantung port 3100 yang
  // mungkin sedang dipakai server versi browser.
  let base = 0;
  for (let kandidat = 35000; kandidat < 35100; kandidat += 1) {
    if (await helpers.isPortFree(kandidat)) { base = kandidat; break; }
  }
  check('menemukan rentang port uji yang bebas', base > 0, String(base));
  check('port bebas terdeteksi bebas', await helpers.isPortFree(base));

  const blocker = await occupy(base);
  try {
    check('port yang dipakai terdeteksi sibuk', (await helpers.isPortFree(base)) === false);
    const port = await helpers.findFreePort(base, 5);
    check('server memilih port lain saat port pertama sibuk', port === base + 1, 'dapat ' + port);
  } finally {
    await new Promise(resolve => blocker.close(resolve));
  }
  check('port kembali bebas setelah ditutup', await helpers.isPortFree(base));

  const blockers = [];
  for (let offset = 0; offset < 3; offset += 1) blockers.push(await occupy(base + offset));
  try {
    check('mengembalikan 0 kalau semua kandidat sibuk', (await helpers.findFreePort(base, 3)) === 0);
  } finally {
    for (const item of blockers) await new Promise(resolve => item.close(resolve));
  }
  console.log('\n[2] Folder resources');
  check('mode pengembangan memakai folder aplikasi', helpers.resolveResourceRoot({ isPackaged: false, appPath: ROOT }) === ROOT);
  /* Sejak asar diaktifkan, bundel aplikasi bernama resources\app.asar. Folder
   * resources\app hanya dipakai kalau benar-benar ada (asar dimatikan). */
  const paketAsar = helpers.resolveResourceRoot({
    isPackaged: true,
    resourcesPath: path.join(ROOT, 'tidak-ada-folder-resources'),
    appPath: path.join(ROOT, 'dist', 'win-unpacked', 'resources', 'app.asar')
  });
  check('mode terpaket tanpa resources/app memakai jalur bundel (app.asar)',
    paketAsar === path.join(ROOT, 'dist', 'win-unpacked', 'resources', 'app.asar'), paketAsar);

  const folderApp = path.join(ROOT, 'temp', 'uji-ada-app', 'app');
  fs.mkdirSync(folderApp, { recursive: true });
  const paketFolder = helpers.resolveResourceRoot({ isPackaged: true, resourcesPath: path.dirname(folderApp), appPath: 'D:\\lain\\app.asar' });
  check('mode terpaket yang masih punya folder resources/app memakai folder itu',
    paketFolder === folderApp, paketFolder);

  console.log('\n[3] Env proses server');
  const env = helpers.serverEnv({
    port: 3105,
    appRoot: ROOT,
    resourceRoot: ROOT,
    electronAsNode: true,
    baseEnv: { PATH: 'x' }
  });
  check('PORT diteruskan', env.PORT === '3105');
  check('server hanya mendengar loopback', env.BOSP_HOST === '127.0.0.1');
  check('BOSP_APP_ROOT diteruskan', env.BOSP_APP_ROOT === ROOT);
  check('BOSP_RESOURCES diteruskan', env.BOSP_RESOURCES === ROOT);
  check('ditandai sebagai desktop', env.BOSP_DESKTOP === '1');
  check('ELECTRON_RUN_AS_NODE aktif', env.ELECTRON_RUN_AS_NODE === '1');
  check('env lama tetap ada', env.PATH === 'x');

  console.log('\n[4] Nama berkas unduhan');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-unduh-'));
  try {
    const pertama = helpers.uniqueDownloadPath(tmp, 'Rekap BKU.xlsx');
    fs.writeFileSync(pertama, 'x');
    const kedua = helpers.uniqueDownloadPath(tmp, 'Rekap BKU.xlsx');
    fs.writeFileSync(kedua, 'x');
    const ketiga = helpers.uniqueDownloadPath(tmp, 'Rekap BKU.xlsx');
    check('unduhan pertama memakai nama asli', path.basename(pertama) === 'Rekap BKU.xlsx', pertama);
    check('unduhan kedua tidak menimpa', path.basename(kedua) === 'Rekap BKU (1).xlsx', kedua);
    check('unduhan ketiga menambah nomor', path.basename(ketiga) === 'Rekap BKU (2).xlsx', ketiga);
    check('path traversal dibuang', path.dirname(helpers.uniqueDownloadPath(tmp, '..\\jahat.xlsx')) === tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log('\n[5] Kontrak keamanan main.js');
  const main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'public', 'style.css'), 'utf8');
  const mainBody = main.replace(/\\/g, '/').replace(/\\s+/g, ' ');
  check('contextIsolation aktif', /contextIsolation:\s*true/.test(main));
  check('nodeIntegration mati', /nodeIntegration:\s*false/.test(main));
  check('sandbox aktif', /sandbox:\s*true/.test(main));
  /* Sejak jendela tanpa bingkai, preload WAJIB ada: tanpa itu window.bospDesktop
   * tidak pernah muncul dan tombol jendela mati. Jadi yang diuji sekarang kebalikannya. */
  check('memakai preload', /preload\s*:/.test(main) && fs.existsSync(path.join(ROOT, 'preload.js')));
  check('satu instance aplikasi', /requestSingleInstanceLock\(\)/.test(main));
  check('jendela baru dari tautan ditolak', /setWindowOpenHandler/.test(main) && /action:\s*'deny'/.test(main));
  check('navigasi keluar diblokir', /will-navigate/.test(main));
  check('server dijalankan sebagai proses anak', /spawn\(process\.execPath/.test(main));
  check('server dihentikan tanpa spawn taskkill yang melempar ENOENT', /stopChildProcessAfterTaskkill/.test(main) && /execFile\('taskkill\.exe'/.test(main) && !/spawn\('taskkill'/.test(main));
  const fakeChildEvents = new (require('events').EventEmitter)();
  fakeChildEvents.exitCode = null;
  fakeChildEvents.kill = () => { fakeChildEvents.emit('error', Object.assign(new Error('spawn taskkill ENOENT'), { code: 'ENOENT' })); return false; };
  let stopErrorHandled = false;
  const fallbackStopped = helpers.stopChildProcessAfterTaskkill(fakeChildEvents, Object.assign(new Error('taskkill missing'), { code: 'ENOENT' }), () => { stopErrorHandled = true; });
  check('fallback stop aman saat taskkill tidak tersedia', fallbackStopped === false && stopErrorHandled);
  check('tombol keluar topbar memakai icon keluar dan menutup aplikasi', indexHtml.includes('id="topbar-exit"') && indexHtml.includes('src="/ref-assets/Icon%20Mode%20User/Keluar.png"') && appJs.includes("$('#topbar-exit')?.addEventListener('click', () => window.bospDesktop?.tutup());"));
  /* Menu akun + avatar di topbar SUDAH DIHAPUS: topbar kini hanya berisi ikon aksi,
   * jadi pemeriksaan lama ("sebelum #account-menu-toggle") tidak akan pernah lulus
   * lagi — `git grep account-menu-toggle` hanya menemukan dokumen rencana dan berkas
   * tes. Yang masih perlu dikunci: tombol keluar tetap berada di dalam topbar dan
   * menjadi ikon terakhir sesudah Sinkron, serta penanda lama tidak muncul kembali. */
  check('keluar topbar menjadi ikon terakhir sesudah Sinkron',
    /id="btn-sync"[\s\S]{0,400}id="topbar-exit"/.test(indexHtml) && !/id="account-menu-toggle"/.test(indexHtml));
  check('tombol Keluar Akun memakai aksi logout',
    /id="settings-logout"/.test(indexHtml) && /\$\('#settings-logout'\)\?\.addEventListener\('click', event => \{[\s\S]{0,140}performLogout\(\)/.test(appJs));
  check('server dimatikan saat aplikasi keluar', /stopServer\(\)/.test(main));
  check('unduhan diarahkan ke folder Downloads', /will-download/.test(main) && /getPath\('downloads'\)/.test(main));
  check('menu punya Backup Sekarang', /label:\s*'Backup Sekarang'/.test(main));
  check('menu punya Buka Folder Data', /label:\s*'Buka Folder Data'/.test(main));
  check('menu punya Pratinjau Cetak', /label:\s*'Pratinjau Cetak…/.test(main));
  check('pintasan Ctrl+P membuka pratinjau', /before-input-event/.test(main) && /mintaPratinjauCetak\(\)/.test(main));
  check('tab RO disembunyikan tapi dipertahankan', /data-module="ro" data-nav-hidden="1" hidden/.test(indexHtml));
  check('tab BA REKON disembunyikan tapi dipertahankan', /data-module="barekon" data-nav-hidden="1" hidden/.test(indexHtml));
  check('tab LAM BA REKON disembunyikan tapi dipertahankan', /data-module="lam" data-nav-hidden="1" hidden/.test(indexHtml));
  check('tab SPTJM disembunyikan tapi dipertahankan', /data-module="sptjm" data-nav-hidden="1" hidden/.test(indexHtml));
  check('tab PERSEDIAAN laporan memakai modul unik di panel editor bersama', /data-module="rincian-barang"/.test(indexHtml) && /id="panel-editor"/.test(indexHtml));
  check('modul PERSEDIAAN tetap diarahkan ke panel KWITANSI/SPPD', /else if \(mod === 'persediaan'\)[\s\S]{0,240}aktifkanPersediaan\(\)/.test(appJs));
  check('CSS benar-benar menyembunyikan nav [hidden] yang di-override flex', /\.nav-item\[data-nav-hidden\]\s*\{\s*display:\s*none!important/.test(css));
  const preload = fs.readFileSync(path.join(ROOT, 'preload.js'), 'utf8');
  const renderer = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  check('jalur cetak lama tetap tersedia untuk diagnostik',
    /cetakPdf:\s*\(opsi\)\s*=>\s*ipcRenderer\.invoke\('cetak:pdf',\s*opsi/.test(preload) && /webContents\.printToPDF\(/.test(main));
  /* Sejak 2026-12-02 pintasan cetak punya gerbang: pada akun FREE yang sedang membuka
   * tab KWITANSI, Ctrl+P menahan cetak dan menawarkan paket PRO; SPPD tetap boleh.
   * Jadi pemeriksaannya bukan lagi "langsung bospCetak()" tanpa syarat. */
  check('menu Ctrl+P memicu cetak bawaan aplikasi (dengan gerbang kwitansi PRO)',
    /onMintaPratinjau:\s*\(cb\)\s*=>\s*ipcRenderer\.on\('cetak:minta-pratinjau'/.test(preload)
      && /onMintaPratinjau\(\(\) => \{[\s\S]{0,700}cetakKwitansiTerkunci\(\)[\s\S]{0,500}window\.bospCetak\(\)/.test(renderer));
  check('kwitansi/SPPD memanggil IPC PDF ke aplikasi default', /window\.bospDesktop\.cetakPdf\(\{ preferCSSPageSize: kwitansi \|\| sppd, label \}\)/.test(renderer) && /shell\.openPath\(berkas\)/.test(main));
  const printer = fs.readFileSync(path.join(ROOT, 'public', 'kwitansi-ui.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'public', 'sppd-ui.js'), 'utf8');
  check('modul kwitansi dan SPPD memanggil bospCetak', /window\.bospCetak\(bersih\)/.test(printer));
  check('tombol tema header mengubah light/dark dan memperbarui ikon', /\$\('#theme-toggle'\)\?\.addEventListener\('click'/.test(renderer) && /applyTheme\(current === 'dark' \? 'light' : 'dark'\)/.test(renderer) && /function updateThemeIcons\(resolved\)/.test(renderer));
  check('accordion KERTAS KERJA dan PENGATURAN mengubah expanded dan hidden',
    /data-nav-toggle/.test(appJs) && /data-nav-group="settings"/.test(indexHtml) && /aria-controls/.test(appJs) && /group\.hidden = expanded/.test(appJs));
  check('grup PENGATURAN memuat tiga pintasan yang diminta',
    ['settings-template-open', 'settings-update-open', 'settings-school-profile-open'].every(id => indexHtml.includes('id="' + id + '"')));
  check('panel Pengaturan tersembunyi dan item bukan navigasi panel', /id="panel-settings" class="panel hidden"/.test(indexHtml) && /if \(mod === 'pengaturan' \|\| mod === 'email-reset-admin'\)[\s\S]{0,500}?return;/.test(renderer));
  check('drop-up Pengaturan diposisikan di atas tombol sidebar', /\.sidebar-settings \.nav-group-items \{[^}]*bottom:\s*calc\(100% \+ 8px\)[^}]*\}/.test(css));
  check('pintasan update memakai bridge IPC terikat ke cekPembaruan', /cekPembaruan: \(\) => ipcRenderer\.invoke\('app:cek-pembaruan'\)/.test(preload) && /ipcMain\.handle\('app:cek-pembaruan'/.test(main));
  /* Unduhan pembaruan WAJIB punya jendela progres: tanpa itu pengguna hanya melihat
   * progress bar taskbar dan tidak tahu persentase unduhan. */
  const progresHtml = fs.readFileSync(path.join(ROOT, 'public', 'unduh-progres.html'), 'utf8');
  const preloadUnduh = fs.readFileSync(path.join(ROOT, 'lib', 'preload-unduh.js'), 'utf8');
  check('jendela progres unduhan dibuka dari halaman khusus',
    /function bukaJendelaUnduh/.test(main) && main.includes("unduh-progres.html'), opsiMuat"));
  check('status unduhan dikirim ke jendela progres',
    /unduh:progres/.test(main) && /unduh:progres/.test(preloadUnduh) && /setProgressBar\(persen \/ 100\)/.test(main));
  check('halaman progres menampilkan persentase dan ukuran berkas',
    /id="persen"/.test(progresHtml) && /id="bar"/.test(progresHtml) && /id="teks-ukuran"/.test(progresHtml)
      && /toLocaleString\('id-ID'/.test(progresHtml));
  check('tahap verifikasi sha256 tampil di jendela progres', /tahap === 'verifikasi'/.test(progresHtml) && /onTahap/.test(main));
  check('tombol Batal memakai AbortController dan menghapus berkas',
    /unduh:batal/.test(preloadUnduh) && /AbortController/.test(main) && /pembatalUnduh\.abort\(\)/.test(main)
      && /dibatalkan/.test(require('fs').readFileSync(path.join(ROOT, 'lib', 'updater.js'), 'utf8')));
  check('unduhan ganda dicegah saat progres berjalan', /if \(unduhBerjalan\)/.test(main) && /unduhBerjalan = true/.test(main));
  /* Laporan pemilik 2026-12-14: "proses mengunduh jadi lama dan tidak bisa
   * diminimis/hide kartunya saat buka aplikasi lain". Kartu progres dulu
   * alwaysOnTop:true + minimizable:false dan tanpa bingkai, jadi tidak ada cara
   * menyingkirkannya selama ±3,5 menit. Unduhan berjalan di proses utama, jadi
   * memperkecil kartu tidak membatalkan apa pun. */
  const blokUnduh = (function () {
    const i = main.indexOf('function bukaJendelaUnduh');
    return i < 0 ? '' : main.slice(i, main.indexOf('\n}', i));
  })();
  check('kartu progres tidak lagi selalu di atas aplikasi lain',
    /alwaysOnTop: false/.test(blokUnduh) && !/alwaysOnTop: true/.test(blokUnduh), blokUnduh.slice(0, 80));
  check('kartu progres boleh diperkecil', /minimizable: true/.test(blokUnduh) && !/minimizable: false/.test(blokUnduh));
  check('tombol Perkecil ada di kartu progres',
    /id="kecilkan"/.test(progresHtml) && /bospUnduh\.kecilkan\(\)/.test(progresHtml));
  check('Perkecil diteruskan ke proses utama lewat preload',
    /kecilkan: \(\) => ipcRenderer\.send\('unduh:kecilkan'\)/.test(preloadUnduh)
      && /ipcMain\.on\('unduh:kecilkan'/.test(main) && /jendelaUnduh\.minimize\(\)/.test(main));
  check('keterangan kartu menyebut unduhan tetap berjalan saat diperkecil',
    /Boleh diperkecil/.test(progresHtml) && !/Jangan tutup aplikasi selama proses pengunduhan/.test(progresHtml));
  check('preload jendela progres ikut dipaketkan', (function () {
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    return Boolean(p.build && Array.isArray(p.build.files) && p.build.files.includes('lib/**/*'));
  })());
  check('pintasan profil memakai fungsi profil sekolah yang ada tanpa berpindah panel', /settings-school-profile-open/.test(renderer) && /openSchoolProfileFromSettings\(\)/.test(renderer));
  check('pintasan upload membuka modal dari halaman aktif tanpa switchModule', /\$\('#settings-template-open'\)\?\.addEventListener\('click',[\s\S]{0,900}?openTemplateUploadModal\(\)/.test(renderer));
  /* Nama variabel lama `settingsProfileOpen` sudah tidak ada; pembatasnya kini
   * memakai id tombol sidebar secara langsung (dua tempat: saat boot dan saat
   * pengguna berganti role). */
  check('Profil Sekolah di sidebar dibatasi ke akun sekolah',
    /\$\('#settings-school-profile-open'\)\?\.classList\.toggle\('hidden', !isSchoolRole\(user\)\)/.test(renderer));
  /* Kwitansi/SPPD memakai IPC PDF dan aplikasi default Windows, sesuai alur sebelumnya. */
  check('kwitansi/SPPD memakai IPC untuk membuka PDF aplikasi default', /window\.bospDesktop\.cetakPdf\(\{ preferCSSPageSize: kwitansi \|\| sppd, label \}\)/.test(renderer) && /shell\.openPath\(berkas\)/.test(main));
  check('modal unggah template dipusatkan pada overlay', /id="template-upload-modal" class="history-modal centered-modal hidden"/.test(indexHtml) && /\.history-modal\.centered-modal \{[^}]*align-items: center; justify-content: center/.test(css));
  check('tanpa panel pratinjau buatan sendiri',
    !/cetak-preview/.test(renderer) && !/data-set="printer"/.test(renderer));
  check('pintasan perkecil jendela', /Ctrl\+Shift\+M/.test(main));
  check('pintasan perbesar/kembalikan jendela', /Ctrl\+Shift\+F/.test(main));
  /* Dulu renderer MENGGAMBAR tombol perkecil/perbesar/tutup sendiri. Sekarang tidak:
   * `pasangCangkangDesktop()` justru MENGHAPUS `#shell-window-controls` kalau ada, dan
   * jendela tetap tanpa bingkai tetapi digeser lewat pita `#shell-drag-strip` serta
   * ditutup lewat tombol "Keluar dari aplikasi" (#topbar-exit). Pemeriksaan dibalik
   * supaya kode pembuat tombol itu tidak diam-diam kembali. */
  check('kontrol jendela buatan renderer tidak dipasang lagi',
    /getElementById\('shell-window-controls'\)\?\.remove\(\)/.test(renderer)
      && /strip\.id = 'shell-drag-strip'/.test(renderer) && /frame: false/.test(main)
      && !/kendali\.id = 'shell-window-controls'/.test(renderer));
  check('preload ikut dipaketkan', (function () {
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    return Boolean(p.build && Array.isArray(p.build.files) && p.build.files.includes('preload.js'));
  })());

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  check('package.json main menunjuk main.js', pkg.main === 'main.js', pkg.main);
  check('electron ada di devDependencies', Boolean(pkg.devDependencies && pkg.devDependencies.electron));
  check('skrip npm run desktop ada', pkg.scripts && pkg.scripts.desktop === 'electron .');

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
  console.error('[test-desktop-shell] gagal total:', error);
  process.exit(1);
});

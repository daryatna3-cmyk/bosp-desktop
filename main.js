'use strict';

/*
 * main.js — cangkang Electron versi DESKTOP (Tahap 4).
 *
 * Cara kerja:
 *   1. Cari port lokal kosong mulai 3100 (versi browser memakai 3100; kalau sedang
 *      hidup, aplikasi desktop otomatis pindah ke 3101, 3102, ...).
 *   2. Jalankan server Express sebagai PROSES ANAK (Electron dipakai sebagai Node).
 *      Terpisah supaya pekerjaan berat (Excel/PDF) tidak membekukan jendela, dan
 *      supaya server benar-benar mati saat aplikasi ditutup.
 *   3. Pastikan /healthz menjawab dengan token instance yang kita buat sendiri —
 *      kalau port ternyata dipakai aplikasi lain, coba port berikutnya.
 *   4. Baru buka jendela.
 *
 * Keamanan jendela: contextIsolation aktif, nodeIntegration mati, sandbox aktif,
 * tanpa preload. Navigasi keluar diblokir; tautan luar dibuka di browser default.
 *
 * Data tidak disimpan di folder aplikasi — lihat lib/app-paths.js (%APPDATA%\BOSP).
 *
 * Mode uji: `electron . --smoke` membuka jendela, memastikan halaman termuat,
 * menulis SMOKE_OK/SMOKE_GAGAL ke log, lalu menutup diri.
 */

const { app, BrowserWindow, Menu, dialog, shell, session, ipcMain, net } = require('electron');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { spawn, execFile } = require('child_process');
const shellHelpers = require('./lib/desktop-shell');
const updater = require('./lib/updater');
/* Catatan rilis datang sebagai markdown dari docs/rilis/v<versi>.md; modul ini
 * memisahkan judul/butir/paragraf supaya dialog pembaruan tidak menampilkan "#" dan
 * "**" mentah. */
const catatanRilis = require('./lib/catatan-rilis');
/* Masa tenang jawaban "Nanti" pada tawaran pembaruan otomatis (lib/lewati-pembaruan.js). */
const lewatiPembaruan = require('./lib/lewati-pembaruan');
/* Jalur A (tambahan): folder tempat user menaruh cetakan BKU/BHP dari ARKAS. */
const arkasFolder = require('./lib/berkas-arkas');

/* Identitas aplikasi untuk Windows (AppUserModelID). Nilainya HARUS sama dengan
 * build.appId di package.json: electron-builder menulis nilai itulah ke atribut
 * AppUserModelID pintasan Start Menu (WinShell::SetLnkAUMI di templates/nsis/
 * installer.nsh). Dulu di sini ditulis 'id.kertas-kerja.bosp.desktop' — BEDA
 * satu akhiran dari build.appId — sehingga jendela aplikasi dan pintasan yang
 * disematkan dianggap dua program berbeda dan taskbar menampilkan DUA ikon
 * (laporan pemilik 2026-12-06). Dibaca dari package.json supaya tidak bisa
 * menyimpang lagi kalau appId diubah. */
const APP_AUMID = (() => {
  try { return String(require('./package.json').build.appId || '').trim(); } catch (_) { return ''; }
})() || 'id.kertas-kerja.bosp';
app.setAppUserModelId(APP_AUMID);

const LOOPBACK = shellHelpers.LOOPBACK;
const APP_ROOT = app.getAppPath();
const RESOURCE_ROOT = shellHelpers.resolveResourceRoot({
  isPackaged: app.isPackaged,
  resourcesPath: process.resourcesPath,
  appPath: APP_ROOT
});
const SMOKE = process.argv.includes('--smoke') || String(process.env.BOSP_SMOKE || '') === '1';
const PORT_RANGE = 20;
/* Patokan waktu untuk log "berapa lama aplikasi siap" — dipakai hanya untuk diagnosa
 * (buka pertama setelah pemasangan/pembaruan terasa lebih lambat dari biasanya). */
const MULAI_MS = Date.now();
const lamaSejakMulai = () => (Date.now() - MULAI_MS) + 'ms';
/* Alamat aplikasi. Port baru diketahui setelah server lokal siap, jadi dihitung
 * saat dipakai — dan harus di lingkup modul supaya bisa dipakai buatJendela()
 * maupun muatHalamanAplikasi(). */
const asalAplikasi = () => 'http://' + LOOPBACK + ':' + serverPort;

let mainWindow = null;
/* Jendela splash kecil (logo + keterangan saja). Dibuat sebelum server lokal siap
 * supaya pengguna tidak melihat jendela aplikasi kosong/putih saat start. */
let splashWindow = null;
let serverProcess = null;
let serverPort = 0;
let quitting = false;
let serverLogTail = [];
let menuPopups = {};
/* Jendela progres unduhan pembaruan (dibuka saat pengguna menyetujui unduhan). */
let jendelaUnduh = null;
let unduhSiap = false;
let statusUnduhTertunda = null;
let pembatalUnduh = null;
let unduhBerjalan = false;

/* ---------- log ---------- */

function dataPaths() {
  try {
    // app-paths hanya menghitung jalur (tidak membuka basis data).
    return require('./lib/app-paths');
  } catch (_) {
    return null;
  }
}

/* Folder data yang bisa ditulis: %APPDATA%\BOSP\data (lihat lib/app-paths.js).
 * Dipakai juga untuk mencari update.json di %APPDATA%\BOSP\. */
function folderDataPath() {
  const paths = dataPaths();
  return paths ? paths.DATA_DIR : app.getPath('userData');
}

function folderAppPath() {
  return path.dirname(folderDataPath());
}

function logFile() {
  const paths = dataPaths();
  const base = paths ? paths.APP_DATA_ROOT : app.getPath('userData');
  const dir = path.join(base, 'logs');
  try { fs.mkdirSync(dir, { recursive: true }); } catch (_) {}
  return path.join(dir, 'desktop.log');
}

function log(message) {
  const line = '[' + new Date().toISOString() + '] ' + message;
  console.log(line);
  try { fs.appendFileSync(logFile(), line + '\n'); } catch (_) {}
}

function pushServerLog(chunk) {
  for (const line of String(chunk || '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    serverLogTail.push(line);
    if (serverLogTail.length > 40) serverLogTail.shift();
    log('[server] ' + line);
  }
}

/* ---------- server ---------- */

function waitForHealth(port, token, timeoutMs = 40000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const percobaan = () => {
      const req = http.get({ host: LOOPBACK, port, path: '/healthz', timeout: 1500 }, res => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', chunk => { body += chunk; });
        res.on('end', () => {
          if (res.statusCode === 200) {
            let data = null;
            try { data = JSON.parse(body); } catch (_) { data = null; }
            if (data && data.instanceId === token) { resolve(data); return; }
            if (data && data.instanceId && data.instanceId !== token) {
              reject(new Error('port ' + port + ' ternyata dipakai instance lain'));
              return;
            }
          }
          ulang();
        });
      });
      req.on('timeout', () => { req.destroy(); ulang(); });
      req.on('error', () => ulang());
    };
    const ulang = () => {
      const aktif = serverProcess;
      if (aktif && aktif.exitCode !== null) {
        reject(new Error('proses server berhenti sebelum siap (kode ' + aktif.exitCode + ')'));
        return;
      }
      if (Date.now() > deadline) {
        reject(new Error('server lokal tidak merespons dalam ' + Math.round(timeoutMs / 1000) + ' detik'));
        return;
      }
      /* 120ms: cukup untuk tidak membebani CPU, tetapi tidak menambah hampir
       * setengah detik seperti jeda 350ms sebelumnya. */
      setTimeout(percobaan, 120);
    };
    percobaan();
  });
}

function spawnServer(port, token) {
  const env = shellHelpers.serverEnv({
    port,
    appRoot: APP_ROOT,
    resourceRoot: RESOURCE_ROOT,
    electronAsNode: true,
    baseEnv: process.env
  });
  env.BOSP_INSTANCE_ID = token;
  /* Folder Dokumen yang SEBENARNYA menurut Electron. Server berjalan sebagai
   * proses Node terpisah sehingga app.getPath('documents') tidak tersedia di
   * sana; tanpa jalur ini server menebak sendiri dan bisa menunjuk folder lain
   * daripada folder yang disiapkan aplikasi (Documents yang dialihkan ke
   * OneDrive / bernama "Dokumen"). Akibatnya PDF yang sudah ditaruh user tidak
   * terdeteksi saat menekan Ambil dari ARKAS (laporan pemilik 2026-12-05). */
  try { env.BOSP_DOKUMEN_DIR = app.getPath('documents'); }
  catch (_) { /* biarkan server memakai tebakan cadangannya */ }
  /* Folder kerja proses server TIDAK boleh berada DI DALAM arsip. Sejak `asar: true`
   * (item 6) APP_ROOT berakhiran app.asar — folder yang tidak benar-benar ada di
   * Windows, sehingga `spawn` dengan cwd itu gagal dan servernya tidak pernah siap
   * (gejalanya: jendela menggantung di halaman tunggu, tanpa pesan galat). Untuk
   * keadaan itu dipakai folder induknya (resources). */
  const cwdServer = /\.asar$/i.test(APP_ROOT) ? path.dirname(APP_ROOT) : APP_ROOT;
  const child = spawn(process.execPath, [path.join(APP_ROOT, 'server.js')], {
    cwd: cwdServer,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });
  child.stdout.on('data', pushServerLog);
  child.stderr.on('data', pushServerLog);
  /* Tanpa penangan ini, kegagalan menjalankan proses (mis. ENOENT/ENOTDIR) hanya
   * muncul sebagai galat tak tertangani dan aplikasi tampak menggantung. */
  child.on('error', error => {
    log('server gagal dijalankan: ' + error.message);
    pushServerLog(Buffer.from('server gagal dijalankan: ' + error.message));
  });
  child.on('exit', (code, signal) => {
    if (quitting || serverProcess !== child) return;
    log('server berhenti tak terduga: code=' + code + ' signal=' + signal);
    dialog.showMessageBoxSync({
      type: 'error',
      title: 'Aplikasi berhenti',
      message: 'Layanan internal berhenti.',
      detail: serverLogTail.slice(-8).join('\n') || 'Tidak ada pesan dari server.',
      buttons: ['Tutup']
    });
    quitting = true;
    app.quit();
  });
  return child;
}

function matikanProses(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === 'win32' && Number.isInteger(child.pid) && child.pid > 0) {
    execFile('taskkill.exe', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true }, error => {
      const berhenti = shellHelpers.stopChildProcessAfterTaskkill(child, error, log);
      if (error && error.code !== 'ESRCH' && !berhenti && child.exitCode === null) log('server masih hidup setelah permintaan berhenti');
    });
    return;
  }
  shellHelpers.stopChildProcess(child, log);
}

/* Menyiapkan <Dokumen>\Kertas Kerja BOSP\Tahun\<tahun>\BKU dan BHP.
 * Dijalankan setiap aplikasi dibuka, bukan hanya saat instalasi: folder itu bisa
 * terhapus user atau tidak pernah dibuat kalau Documents dipindah (OneDrive).
 * Kegagalan di sini TIDAK boleh menggagalkan start aplikasi — hanya dicatat. */
function siapkanFolderArkas() {
  try {
    const dokumen = app.getPath('documents');
    const tahun = new Date().getFullYear();
    const hasil = arkasFolder.pastikanFolder({ dokumen, tahun });
    if (hasil.dibuat.length) {
      log('folder berkas ARKAS dibuat: ' + hasil.dibuat.join(' | '));
    }
    return hasil;
  } catch (error) {
    log('folder berkas ARKAS gagal disiapkan: ' + error.message);
    return null;
  }
}

async function startServer() {
  const token = crypto.randomBytes(8).toString('hex');
  const catatan = [];
  for (let offset = 0; offset < PORT_RANGE; offset += 1) {
    const port = 3100 + offset;
    if (!(await shellHelpers.isPortFree(port))) { catatan.push(port + ': sibuk'); continue; }
    serverPort = port;
    serverProcess = spawnServer(port, token);
    log('menjalankan server di port ' + port + ' (resources: ' + RESOURCE_ROOT + ')');
    try {
      const health = await waitForHealth(port, token);
      log('server siap: port=' + port + ' mode=' + health.mode + ' storage=' + health.storage
        + ' (setelah ' + lamaSejakMulai() + ' sejak proses dibuat)');
      return health;
    } catch (error) {
      catatan.push(port + ': ' + error.message);
      log('port ' + port + ' gagal dipakai: ' + error.message);
      const gagal = serverProcess;
      serverProcess = null;
      matikanProses(gagal);
    }
  }
  throw new Error('Tidak ada port lokal yang bisa dipakai (3100-' + (3100 + PORT_RANGE - 1) + '). ' + catatan.join(' | '));
}

function stopServer() {
  const child = serverProcess;
  serverProcess = null;
  matikanProses(child);
}

/* ---------- backup dari menu ---------- */

/* Dulu menu ini menjalankan `scripts/backup-now.js` sebagai proses terpisah. Itu TIDAK
 * PERNAH bisa bekerja pada aplikasi terpasang: `build.files` memuat `!scripts/**`, jadi
 * berkas itu tidak ikut dipaket. Akibatnya menu Backup Sekarang selalu menjawab
 * "Tidak ada keluaran." sekarang cadangan dibuat langsung di proses utama memakai
 * lib/local-backup, modul yang sama dengan yang dipakai skrip itu. */
async function jalankanBackup() {
  try {
    const appPaths = require('./lib/app-paths');
    const backup = require('./lib/local-backup');
    const dbFile = path.join(appPaths.DATA_DIR, 'bosp.db');
    if (!fs.existsSync(dbFile)) return 'Basis data belum ada: ' + dbFile;
    const result = await backup.runBackup({ force: true });
    if (!result.ok) return 'Cadangan GAGAL: ' + (result.error || result.reason || 'sebab tidak diketahui');
    const baris = [
      'Cadangan dibuat: ' + result.dir,
      '  ukuran bosp.db : ' + (result.dbBytes / 1024 / 1024).toFixed(2) + ' MB',
      '  berkas data    : ' + result.dataFiles,
      '  total baris    : ' + result.totalRows
    ];
    if (result.cekCadangan) baris.push('  pemeriksaan    : ' + result.cekCadangan);
    if (result.pruned && result.pruned.length) baris.push('  cadangan lama dihapus: ' + result.pruned.join(', '));
    baris.push('  jumlah cadangan tersimpan: ' + result.backups);
    return baris.join('\n');
  } catch (error) {
    return 'Cadangan GAGAL: ' + error.message;
  }
}

/* ---------- jendela ---------- */

/* Splash: jendela tanpa bingkai, latar transparan, isinya logo + judul + keterangan
 * proses yang mengambang tanpa kartu, bingkai, atau bilah judul (lihat public/mulai.html).
 * Jendela utama TIDAK dimuatkan halaman apa pun selama splash tampil, jadi tidak
 * ada halaman/area putih besar yang muncul lebih dulu.
 * Ukuran 640x500 memberi ruang untuk logo 210 px + judul + titik + pesan, tanpa
 * latar apa pun di sekelilingnya. */
function buatSplash() {
  if (splashWindow && !splashWindow.isDestroyed()) return splashWindow;
  splashWindow = new BrowserWindow({
    width: 640,
    height: 500,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    /* Splash TIDAK masuk taskbar: satu aplikasi cukup satu tombol taskbar, dan
     * tombol itu milik jendela utama. Dulu splash memunculkan tombol sendiri
     * selama beberapa detik pertama (terlihat sebagai ikon kedua). */
    skipTaskbar: true,
    center: true,
    hasShadow: false,
    title: 'Kertas Kerja BOSP',
    icon: path.join(RESOURCE_ROOT, 'public', 'logo.png'),
    webPreferences: {
      /* Tombol kecilkan/tutup di bilah judul splash memakai jembatan yang sama
       * dengan jendela aplikasi, tetapi dengan kanal khusus splash. */
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false
    }
  });
  splashWindow.once('ready-to-show', () => {
    if (!splashWindow || splashWindow.isDestroyed()) return;
    splashWindow.show();
    log('splash tampil setelah ' + lamaSejakMulai());
  });
  splashWindow.on('closed', () => { splashWindow = null; });
  splashWindow.loadFile(path.join(RESOURCE_ROOT, 'public', 'mulai.html'));
  return splashWindow;
}

function tutupSplash() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.close();
    log('splash ditutup setelah ' + lamaSejakMulai());
  }
  splashWindow = null;
}

function buatJendela(opsi = {}) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    title: 'Kertas Kerja BOSP',
    backgroundColor: '#f4f6fb',
    icon: path.join(RESOURCE_ROOT, 'public', 'logo.png'),
    // Tanpa bingkai: tombol minimize/maksimize/tutup dipasang di dalam halaman,
    // menyatu dengan ikon di pojok kanan atas.
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Penampil PDF bawaan Chromium, supaya review PDF bisa tampil di dalam jendela.
      plugins: true,
      spellcheck: false,
      devTools: !app.isPackaged
    }
  });

  const bolehDibuka = url => Boolean(serverPort) && String(url || '').startsWith(asalAplikasi());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!bolehDibuka(url) && /^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!bolehDibuka(url)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.once('ready-to-show', () => {
    /* Aplikasi tabel/dashboard dibuka memenuhi layar; mencegah jendela kecil di setiap startup. */
    mainWindow.maximize();
    mainWindow.show();
    /* Splash baru ditutup setelah halaman aplikasi benar-benar siap tampil,
     * supaya tidak ada jeda layar kosong di antaranya. */
    tutupSplash();
    log('jendela tampil setelah ' + lamaSejakMulai());
  });
  mainWindow.on('closed', () => { mainWindow = null; tutupSplash(); });
  if (serverPort) {
    /* Jendela dibuat belakangan (mis. lewat app.on('activate')) saat server sudah ada. */
    mainWindow.loadURL(asalAplikasi() + '/');
  }
  /* Port belum ada: halaman asli dimuat oleh muatHalamanAplikasi() setelah server siap.
   * JANGAN memanggil loadURL dengan port kosong — halaman tidak akan pernah termuat.
   * Jendela sengaja dibiarkan tanpa isi selama splash tampil (lihat buatSplash). */
  return mainWindow;
}

/* Ganti halaman tunggu dengan aplikasi sebenarnya, setelah server lokal siap. */
function muatHalamanAplikasi(jendela) {
  if (!jendela || jendela.isDestroyed() || !serverPort) {
    log('muat halaman dilewati (jendela=' + Boolean(jendela) + ' port=' + (serverPort || 'kosong') + ')');
    return;
  }
  const alamat = asalAplikasi() + '/';
  log('memuat halaman aplikasi: ' + alamat);
  /* Kalau halaman gagal dimuat, splash jangan menggantung sendirian: tutup splash
   * supaya jendela utama (beserta pesan galatnya) terlihat pengguna. */
  jendela.webContents.once('did-fail-load', (_event, kode, deskripsi) => {
    log('halaman aplikasi gagal dimuat: ' + kode + ' ' + deskripsi);
    if (!jendela.isDestroyed()) { jendela.maximize(); jendela.show(); }
    tutupSplash();
  });
  jendela.loadURL(alamat).catch(error => log('GAGAL memuat halaman: ' + error.message));
}

/* ---------- jendela progres unduhan pembaruan ---------- */

/* Kirim status ke jendela progres. Kalau halaman belum selesai dimuat,
 * status terakhir disimpan dan dikirim begitu halaman siap. */
function kirimUnduh(saluran, data) {
  if (!jendelaUnduh || jendelaUnduh.isDestroyed()) return;
  if (!unduhSiap) { statusUnduhTertunda = { saluran, data }; return; }
  jendelaUnduh.webContents.send(saluran, data);
}

function bukaJendelaUnduh(versi, tema) {
  if (jendelaUnduh && !jendelaUnduh.isDestroyed()) return jendelaUnduh;
  unduhSiap = false;
  statusUnduhTertunda = null;
  jendelaUnduh = new BrowserWindow({
    width: 600,
    height: 206,
    useContentSize: true,
    resizable: false,
    /* Boleh diperkecil sejak 2026-12-14 (laporan pemilik: "tidak bisa diminimis/hide
     * kartunya saat buka aplikasi lain"). Unduhan berjalan di proses utama, jadi
     * memperkecil kartu tidak menghentikan apa pun — yang membatalkan hanya tombol
     * Batal atau menutup jendela. */
    minimizable: true,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    show: false,
    /* Dulu alwaysOnTop:true, sehingga kartu menutupi aplikasi lain sampai unduhan
     * selesai (220 MB ± 3,5 menit). Sekarang kartu berperilaku seperti jendela
     * biasa: di atas saat dipakai, bisa ditinggal, dan tetap ada di taskbar. */
    alwaysOnTop: false,
    skipTaskbar: false,
    title: 'Mengunduh pembaruan',
    backgroundColor: '#00000000',
    transparent: true,
    icon: path.join(RESOURCE_ROOT, 'public', 'logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'lib', 'preload-unduh.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      devTools: false
    }
  });
  jendelaUnduh.setMenuBarVisibility(false);
  jendelaUnduh.once('ready-to-show', () => {
    if (jendelaUnduh && !jendelaUnduh.isDestroyed()) jendelaUnduh.show();
  });
  jendelaUnduh.webContents.once('did-finish-load', () => {
    unduhSiap = true;
    kirimUnduh('unduh:mulai', { versi: String(versi || '') });
    if (statusUnduhTertunda) {
      const tertunda = statusUnduhTertunda;
      statusUnduhTertunda = null;
      kirimUnduh(tertunda.saluran, tertunda.data);
    }
  });
  /* Menutup jendela progres (Alt+F4) sama dengan membatalkan unduhan. */
  jendelaUnduh.on('closed', () => {
    jendelaUnduh = null;
    unduhSiap = false;
    statusUnduhTertunda = null;
    if (pembatalUnduh) {
      log('unduh: jendela progres ditutup, unduhan dibatalkan');
      try { pembatalUnduh.abort(); } catch (_) {}
    }
  });
  const opsiMuat = (tema === 'gelap' || tema === 'terang') ? { query: { tema } } : undefined;
  jendelaUnduh.loadFile(path.join(RESOURCE_ROOT, 'public', 'unduh-progres.html'), opsiMuat);
  return jendelaUnduh;
}

/* Tema yang sedang dipakai halaman utama (kunci bosp-theme: light/dark/system).
 * Kartu pembaruan memakainya supaya tidak menyala dengan mode yang berlawanan. */
async function temaAplikasi() {
  try {
    if (!mainWindow || mainWindow.isDestroyed()) return '';
    const nilai = await mainWindow.webContents.executeJavaScript(
      "(() => { try { return localStorage.getItem('bosp-theme') || ''; } catch (_) { return ''; } })()",
      true
    );
    if (nilai === 'dark') return 'gelap';
    if (nilai === 'light') return 'terang';
    return 'system';
  } catch (_) {
    return '';
  }
}

/* Menyiapkan pemasangan pembaruan.
 *
 * Tiga berkas ditulis ke folder sementara, bukan ke folder aplikasi — installer
 * menghapus isi folder aplikasi saat memperbarui:
 *   bosp-pasang-ui.ps1         kartu "Proses Instalasi" (WPF) di proses lain
 *   bosp-pasang-pembaruan.cmd  pembungkus: kartu → installer → penanda
 *   bosp-pasang-penanda.txt    kode keluar installer, dibaca kartu
 *
 * Installer dijalankan dengan /S --updated --force-run. --force-run adalah
 * jalur resmi NSIS untuk membuka aplikasi lagi sesudah pemasangan
 * (installSection.nsh: ${if} ${isForceRun} ${andIf} ${Silent} → doStartApp).
 * Tanpa flag itu mode /S tidak punya halaman akhir, jadi tidak ada satu pun
 * yang menyalakan aplikasi kembali — itulah sebabnya dulu harus dibuka manual.
 */
function estimasiDetikPasang(ukuranByte) {
  const mb = Math.max(0, Number(ukuranByte) || 0) / 1048576;
  return Math.min(180, Math.max(40, Math.round(45 + mb * 0.12)));
}

/* Mencari cmd.exe secara pasti.
 *
 * Dulu di sini `spawn('cmd.exe', ...)`. Di sebagian laptop, PATH milik proses
 * induk tidak memuat System32 (PATH diubah perangkat lunak lain, atau aplikasi
 * dijalankan dari shell yang PATH-nya dipangkas), sehingga spawn gagal ENOENT.
 * Karena kegagalan spawn datang sebagai event 'error' ASINKRON, try/catch di
 * sekitarnya tidak menangkapnya dan Electron menampilkan "A JavaScript error
 * occurred in the main process: Uncaught Exception: spawn cmd.exe ENOENT"
 * (laporan pemilik 2026-12-03). Sekarang path-nya dicari sendiri.
 */
function cariCmdExe() {
  const kandidat = [];
  const comspec = String(process.env.ComSpec || '').trim();
  if (comspec) kandidat.push(comspec.replace(/^"|"$/g, ''));
  const akar = String(process.env.SystemRoot || process.env.windir || 'C:\\Windows').trim();
  kandidat.push(path.join(akar, 'System32', 'cmd.exe'));
  kandidat.push(path.join(akar, 'Sysnative', 'cmd.exe'));
  for (const dir of String(process.env.PATH || '').split(';')) {
    const bersih = dir.trim().replace(/^"|"$/g, '');
    if (bersih) kandidat.push(path.join(bersih, 'cmd.exe'));
  }
  for (const calon of kandidat) {
    try {
      if (fs.existsSync(calon)) return calon;
    } catch (_) {}
  }
  return '';
}

/* Menjalankan installer tanpa pembungkus .cmd. Dipakai saat cmd.exe tidak ada
 * atau saat pembungkus gagal dijalankan, supaya pembaruan tetap terpasang. */
function jalankanInstallerLangsung(installer, alasan) {
  log('installer dijalankan langsung' + (alasan ? ' (' + alasan + ')' : ''));
  try {
    const anak = spawn(installer, updater.ARGUMEN_PASANG, { detached: true, stdio: 'ignore' });
    /* 'error' bersifat asinkron: tanpa pendengar ini kegagalannya menjadi
     * uncaught exception dan memunculkan dialog galat Electron. */
    anak.on('error', (e) => log('installer gagal dijalankan: ' + e.message));
    anak.unref();
    return true;
  } catch (gagal) {
    log('installer gagal dijalankan: ' + gagal.message);
    return false;
  }
}

function jalankanPemasangan({ installer, versi, tema, ukuranByte }) {
  if (!installer || !fs.existsSync(installer)) {
    log('pemasangan dibatalkan: berkas installer tidak ditemukan');
    return false;
  }
  const folder = app.getPath('temp');
  const skrip = path.join(folder, 'bosp-pasang-ui.ps1');
  const ikonPasang = path.join(folder, 'bosp-ikon-perangkat.png');
  const pembungkus = path.join(folder, 'bosp-pasang-pembaruan.cmd');
  const penanda = path.join(folder, 'bosp-pasang-penanda.txt');
  const catatanPasang = path.join(path.dirname(logFile()), 'pasang.log');
  try {
    /* PowerShell 5.1 membaca berkas tanpa BOM sebagai ANSI, sehingga tanda
     * seperti ⚙ ⏱ ± rusak. BOM ditambahkan saat menyalin ke folder sementara. */
    const sumber = path.join(__dirname, 'lib', 'pasang-ui.ps1');
    const sumberIkonPasang = path.join(RESOURCE_ROOT, 'sample', 'ref', 'icon untuk pembaharuan', 'Ikon Instal Pembaharuan.png');
    fs.writeFileSync(skrip, '\ufeff' + fs.readFileSync(sumber, 'utf8'), 'utf8');
    fs.copyFileSync(sumberIkonPasang, ikonPasang);
    try { fs.unlinkSync(penanda); } catch (_) {}
    const isi = updater.susunPembungkusPasang({
      installer,
      exe: process.execPath,
      skrip,
      penanda,
      tema: (tema === 'gelap' || tema === 'terang') ? tema : '',
      ikonPasang,
      log: catatanPasang,
      ukuranByte: ukuranByte || 0,
      perkiraanDetik: estimasiDetikPasang(ukuranByte)
    });
    fs.writeFileSync(pembungkus, isi, 'utf8');
    log('memasang pembaruan ' + versi + ': ' + pembungkus);

    const cmd = cariCmdExe();
    if (!cmd) {
      /* Tanpa cmd.exe kartu "Proses Instalasi" tidak bisa dimunculkan, tetapi
       * pemasangan tidak boleh ikut gagal. */
      return jalankanInstallerLangsung(installer, 'cmd.exe tidak ditemukan');
    }
    try {
      const anak = spawn(cmd, ['/c', pembungkus], { detached: true, stdio: 'ignore', windowsHide: true });
      anak.on('error', (e) => {
        /* Contoh nyata: berkas .cmd terhapus antivirus tepat setelah ditulis,
         * atau cmd.exe diblokir kebijakan. Jangan sampai jadi uncaught exception. */
        log('pembungkus gagal dijalankan (' + e.message + '); installer dijalankan langsung');
        jalankanInstallerLangsung(installer, 'pembungkus gagal: ' + e.message);
      });
      anak.unref();
      return true;
    } catch (gagal) {
      log('pembungkus gagal dijalankan (' + gagal.message + '); installer dijalankan langsung');
      return jalankanInstallerLangsung(installer, 'pembungkus gagal');
    }
  } catch (error) {
    /* Kartu gagal disiapkan (mis. folder sementara terkunci). Pemasangan tetap
     * harus jalan — installer sendiri sudah membuka aplikasi lagi berkat
     * --force-run, hanya kartunya yang tidak muncul. */
    log('kartu instalasi gagal disiapkan (' + error.message + '); installer dijalankan langsung');
    return jalankanInstallerLangsung(installer, 'kartu gagal disiapkan');
  }
}

function tutupJendelaUnduh() {
  if (!jendelaUnduh || jendelaUnduh.isDestroyed()) { jendelaUnduh = null; return; }
  const jendela = jendelaUnduh;
  jendelaUnduh = null;
  unduhSiap = false;
  statusUnduhTertunda = null;
  jendela.close();
}

/* Unduhan Excel/PDF langsung ke folder Downloads pengguna, tanpa dialog. */
function pasangPenangananUnduhan() {
  session.defaultSession.on('will-download', (event, item) => {
    const tujuan = shellHelpers.uniqueDownloadPath(app.getPath('downloads'), item.getFilename());
    item.setSavePath(tujuan);
    item.once('done', (doneEvent, state) => {
      if (state === 'completed') {
        log('unduhan selesai: ' + tujuan);
      } else {
        log('unduhan gagal (' + state + '): ' + tujuan);
        dialog.showMessageBox({
          type: 'warning',
          title: 'Unduhan gagal',
          message: 'Berkas tidak berhasil disimpan.',
          detail: tujuan
        });
      }
    });
  });
}

/* ---------- kembali ke versi sebelumnya (item 5) ----------
 * Kalau versi terbaru ternyata bermasalah, pengguna butuh jalan pulang. Installer versi
 * sebelumnya sudah ada di GitHub Releases (kebijakan retensi menyimpan dua versi) dan
 * alamatnya dicatat manifest sebagai "sebelumnya". Yang dilakukan di sini: unduh,
 * verifikasi sha256, lalu jalankan pemasangan yang sama seperti pembaruan biasa. */
async function pasangVersiSebelumnya() {
  if (unduhBerjalan) {
    await tanyaPengguna({
      judul: 'Unduhan masih berjalan',
      pesan: 'Pembaruan sedang diunduh.',
      rincian: 'Tunggu sampai selesai atau tekan Batal di jendela progres.'
    });
    return;
  }

  const url = alamatManifest();
  if (!url) {
    await tanyaPengguna({
      judul: 'Sumber pembaruan belum diatur',
      pesan: 'Aplikasi belum tahu harus mencari keterangan versi ke mana.',
      rincian: 'Buat berkas ' + path.join(folderAppPath(), 'update.json') + ' berisi { "url": "..." }'
    });
    return;
  }

  let info;
  try {
    info = await updater.periksa({ url, versiSekarang: app.getVersion(), channel: kanalAplikasi() });
  } catch (error) {
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Tidak bisa memeriksa versi sebelumnya',
      pesan: 'Keterangan pembaruan tidak bisa dibaca.',
      rincian: pesanGalatPembaruan(error)
    });
    return;
  }

  const lama = info.sebelumnya;
  if (!lama) {
    await tanyaPengguna({
      judul: 'Versi sebelumnya tidak tersedia',
      pesan: 'Manifest pembaruan tidak memuat keterangan versi sebelumnya.',
      rincian: 'Versi terpasang: ' + app.getVersion()
        + '\n\nKeterangan itu diisi saat rilis disiapkan (scripts/siapkan-rilis.js --sebelumnya <versi>).'
    });
    return;
  }
  if (updater.bandingkanVersi(lama.versi, app.getVersion()) >= 0) {
    await tanyaPengguna({
      judul: 'Tidak bisa kembali',
      pesan: 'Versi sebelumnya (' + lama.versi + ') bukan versi yang lebih lama dari yang terpasang.',
      rincian: 'Versi terpasang: ' + app.getVersion()
    });
    return;
  }

  const pilihan = await tanyaPengguna({
    jenis: 'tanya',
    judul: 'Pasang versi sebelumnya',
    pesan: 'Turun ke versi ' + lama.versi + ' (terpasang ' + app.getVersion() + ')?',
    rincian: 'Data, template, dan hasil unduhan TIDAK berubah — hanya programnya yang diganti.\n\n'
      + 'Setelah pemasangan selesai, aplikasi akan mencoba memperbarui lagi ke versi terbaru '
      + 'pada saat dibuka berikutnya. Untuk menahannya, tekan "Nanti" pada tawaran itu.',
    tombol: ['Pasang sekarang', 'Batal'],
    bawaan: 1,
    batal: 1
  });
  if (pilihan !== 0) return;

  const tujuan = path.join(folderAppPath(), 'update', 'BOSP-Setup-' + lama.versi + '.exe');
  const pengendali = new AbortController();
  const tema = await temaAplikasi();
  let terakhirKirim = 0;
  const mulaiUnduh = Date.now();
  pembatalUnduh = pengendali;
  unduhBerjalan = true;
  bukaJendelaUnduh(lama.versi, tema);
  let hasil;
  try {
    hasil = await updater.unduhDanVerifikasi({ url: lama.url, sha256: lama.sha256 }, tujuan, {
      signal: pengendali.signal,
      onTahap: tahap => { if (tahap === 'verifikasi') kirimUnduh('unduh:progres', { tahap: 'verifikasi' }); },
      onProgress: ({ persen, diterima, total }) => {
        const sekarang = Date.now();
        if (sekarang - terakhirKirim < 120) return;
        terakhirKirim = sekarang;
        kirimUnduh('unduh:progres', {
          tahap: 'unduh',
          persen,
          diterima,
          total,
          kecepatan: diterima / Math.max(0.2, (sekarang - mulaiUnduh) / 1000)
        });
      }
    });
  } catch (error) {
    pembatalUnduh = null;
    unduhBerjalan = false;
    if (mainWindow) mainWindow.setProgressBar(-1);
    tutupJendelaUnduh();
    if (error && error.dibatalkan) { log('unduh versi sebelumnya dibatalkan'); return; }
    log('unduh versi sebelumnya gagal: ' + error.message);
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Pemasangan versi sebelumnya gagal',
      pesan: 'Berkas versi ' + lama.versi + ' tidak bisa diunduh.',
      rincian: pesanGalatPembaruan(error)
    });
    return;
  } finally {
    pembatalUnduh = null;
    unduhBerjalan = false;
    if (mainWindow) mainWindow.setProgressBar(-1);
  }

  kirimUnduh('unduh:selesai', { bytes: hasil.bytes, total: hasil.total });
  await new Promise(selesai => setTimeout(selesai, 700));
  tutupJendelaUnduh();
  await new Promise(selesai => setTimeout(selesai, 120));

  const siapPasang = jalankanPemasangan({ installer: tujuan, versi: lama.versi, tema, ukuranByte: hasil.bytes });
  if (!siapPasang) {
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Pemasangan tidak bisa dijalankan otomatis',
      pesan: 'Berkas versi sebelumnya sudah diunduh, tetapi pemasangnya tidak bisa dijalankan dari aplikasi.',
      rincian: 'Jalankan berkas ini untuk memasang versi ' + lama.versi + ':\n' + tujuan
    });
    return;
  }
  setTimeout(() => app.quit(), 500);
}

/* ---------- laporan masalah (item 9) ----------
 * Satu langkah untuk pengguna: menu Aplikasi → "Kirim Laporan Masalah…". Paket
 * diagnostik disusun lib/diagnostik.js (modul yang sama dengan skrip CLI), disimpan di
 * %APPDATA%\BOSP\laporan, lalu dikirim ke server laporan bila dikonfigurasi. Apa pun
 * hasilnya, pengguna menerima KODE TIKET dan jalur berkasnya — jadi laporan tidak
 * pernah hilang diam-diam walau perangkat sedang luring. */
async function kirimLaporanMasalah() {
  if (laporanBerjalan) {
    await tanyaPengguna({
      judul: 'Laporan sedang disiapkan',
      pesan: 'Paket diagnostik masih disusun.',
      rincian: 'Tunggu sampai selesai — prosesnya hanya beberapa detik.'
    });
    return;
  }
  laporanBerjalan = true;
  try {
    log('laporan masalah: mulai menyusun paket diagnostik');
    const hasil = await require('./lib/diagnostik').laporanMasalah();
    log('laporan masalah: kode=' + hasil.kode + ' terkirim=' + hasil.terkirim + ' berkas=' + (hasil.berkas || '-'));

    const rincian = [];
    rincian.push('Kode tiket: ' + hasil.kode);
    rincian.push('Ukuran paket: ' + (hasil.bytes / 1024).toFixed(1) + ' KB');
    if (hasil.terkirim) rincian.push('Status: terkirim ke server laporan.');
    else rincian.push('Status: BELUM terkirim (' + (hasil.alasan || 'server laporan tidak tersedia') + ').');
    if (hasil.berkas) rincian.push('Berkas: ' + hasil.berkas);
    rincian.push('');
    rincian.push('Berkas ini tidak memuat isi BKU/BHP dan tidak memuat sandi, jadi aman dikirim.');
    if (!hasil.terkirim) rincian.push('Kirim berkas di atas lewat WhatsApp/email ke pendamping, dan sertakan kode tiketnya.');

    const pilihan = await tanyaPengguna({
      jenis: hasil.ok ? 'info' : 'galat',
      judul: hasil.terkirim ? 'Laporan terkirim' : 'Laporan disiapkan',
      pesan: hasil.terkirim
        ? 'Laporan masalah sudah dikirim.'
        : (hasil.ok ? 'Laporan masalah siap dikirim.' : 'Laporan masalah gagal disiapkan.'),
      rincian: rincian.join('\n\n'),
      tombol: hasil.berkas ? ['Buka Folder', 'Tutup'] : ['Tutup'],
      bawaan: 0,
      batal: hasil.berkas ? 1 : 0
    });
    if (hasil.berkas && pilihan === 0) shell.showItemInFolder(hasil.berkas);
  } catch (error) {
    log('laporan masalah gagal: ' + error.message);
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Laporan masalah gagal',
      pesan: 'Paket diagnostik tidak bisa disusun.',
      rincian: pesanGalatPembaruan(error)
    });
  } finally {
    laporanBerjalan = false;
  }
}

/* ---------- menu ---------- */

function alamatManifest() {
  if (process.env.BOSP_UPDATE_URL) return String(process.env.BOSP_UPDATE_URL).trim();
  /* Pemasangan baru belum punya update.json. Berkasnya dibuat otomatis dengan
   * alamat bawaan supaya pengguna tidak melihat "Sumber pembaruan belum diatur". */
  const hasil = updater.pastikanManifest(path.join(folderAppPath(), 'update.json'));
  if (hasil.dibuat) log('update.json bawaan dibuat: ' + hasil.url);
  if (hasil.error) log('update.json gagal dibuat (' + hasil.error + '), memakai alamat bawaan');
  return hasil.url || null;
}

/* Kanal rilis perangkat ini (item 5). Urutan: env BOSP_KANAL (untuk diagnosa) →
 * "channel" di update.json → "stable". Nilai tak dikenal dianggap "stable" supaya
 * salah tulis tidak membuat aplikasi berhenti menerima pembaruan. */
function kanalAplikasi() {
  const dariEnv = String(process.env.BOSP_KANAL || '').trim();
  if (dariEnv) return updater.kanalSah(dariEnv);
  try {
    const isi = JSON.parse(fs.readFileSync(path.join(folderAppPath(), 'update.json'), 'utf8'));
    return updater.kanalSah(isi && isi.channel);
  } catch (_) { return 'stable'; }
}

/* ---------- pembaruan otomatis saat aplikasi dibuka ---------- */

/* Satu versi yang sudah ditolak pengguna ("Nanti") disimpan, supaya aplikasi
 * tidak menanyakan hal yang sama pada setiap kali dibuka. Menu "Cek Pembaruan"
 * tetap bisa dipakai kapan saja.
 *
 * Sejak 2026-12-14 catatan itu BERBATAS WAKTU (masa tenang 24 jam, lihat
 * lib/lewati-pembaruan.js). Dulu berlaku selamanya: sekali menekan "Nanti" pada
 * satu versi, tawaran versi itu tidak pernah muncul lagi — termasuk pada
 * pembukaan berikutnya berhari-hari kemudian. Dari sisi pengguna itu terlihat
 * seperti "popup pembaruan otomatis hilang" (laporan pemilik 2026-12-14, bukti
 * di desktop.log: "pembaruan 3.1.3 sudah dijawab Nanti sebelumnya"). */
function berkasDilewati() {
  return path.join(folderAppPath(), 'update-dilewati.json');
}
function bacaDilewati() {
  try { return JSON.parse(fs.readFileSync(berkasDilewati(), 'utf8')); } catch (_) { return null; }
}
function versiDilewati() {
  return lewatiPembaruan.masihDilewati(bacaDilewati());
}
function tandaiDilewati(versi) {
  try {
    fs.writeFileSync(berkasDilewati(), JSON.stringify({ versi: String(versi || ''), pada: new Date().toISOString() }, null, 2), 'utf8');
  } catch (error) {
    log('gagal menyimpan versi yang dilewati: ' + error.message);
  }
}

/* Apakah Windows melaporkan ada sambungan internet. Kalau Electron tidak
 * menyediakan net.isOnline (versi lama), pemeriksaan tetap dicoba — kegagalan
 * jaringan pada mode otomatis hanya dicatat, tidak pernah jadi kotak galat. */
function jaringanTersedia() {
  try { return typeof net.isOnline === 'function' ? net.isOnline() : true; }
  catch (_) { return true; }
}

/* Cek pembaruan sekali setiap aplikasi dibuka (arahan pemilik 2026-12-05).
 * Ditunda 12 detik supaya tidak berebut dengan start server dan pemuatan
 * halaman. Kalau internet belum tersambung, dicoba sekali lagi 60 detik
 * kemudian — bukan berulang tanpa batas. */
const CEK_OTOMATIS_TUNDA_MS = 12 * 1000;
const CEK_OTOMATIS_ULANG_MS = 60 * 1000;
let cekOtomatisDijadwalkan = false;

function jadwalkanCekPembaruanOtomatis() {
  if (cekOtomatisDijadwalkan) return;
  cekOtomatisDijadwalkan = true;
  /* Hanya untuk aplikasi terpasang: saat `npm start` versinya bukan rilis, dan
   * mode uji tidak boleh memunculkan kotak dialog di tengah pemeriksaan. */
  if (!app.isPackaged) { log('cek pembaruan otomatis dilewati: bukan aplikasi terpasang'); return; }
  if (SMOKE || process.argv.includes('--shot') || process.argv.includes('--uji-pembaruan')) return;
  if (process.env.BOSP_TANPA_CEK_OTOMATIS === '1') { log('cek pembaruan otomatis dimatikan lewat BOSP_TANPA_CEK_OTOMATIS'); return; }

  const coba = ulang => {
    if (!jaringanTersedia()) {
      log('cek pembaruan otomatis: belum ada sambungan internet');
      if (ulang > 0) setTimeout(() => coba(ulang - 1), CEK_OTOMATIS_ULANG_MS);
      return;
    }
    cekPembaruan({ otomatis: true }).catch(error => log('cek pembaruan otomatis gagal: ' + error.message));
  };
  setTimeout(() => coba(1), CEK_OTOMATIS_TUNDA_MS);
}

/* Cek pembaruan → unduh installer → tawarkan pemasangan otomatis.
 * Sumber: %APPDATA%\BOSP\update.json  { "url": "https://.../latest.json" }
 *
 * `otomatis: true` dipakai pemeriksaan yang berjalan sendiri saat aplikasi
 * dibuka. Dalam mode itu aplikasi TIDAK pernah menampilkan pesan gagal jaringan
 * (internet mati bukan kesalahan pengguna) dan tidak mengulang tawaran untuk
 * versi yang sudah dijawab "Nanti". */
/* ---------- dialog pembaruan yang dirender di dalam halaman ----------
 * Dulu semua tanya-jawab pembaruan memakai dialog bawaan Windows: tampilannya beda
 * sendiri (putih polos, judul teks mentah, catatan rilis berisi "#" dan "**"), dan
 * tidak mengikuti tema aplikasi. Sekarang pertanyaan dikirim ke halaman (preload →
 * public/app.js) yang membangun modal dengan kelas CSS yang sama seperti popup lain.
 *
 * Kalau halaman belum siap atau tidak menjawab dalam 5 menit, dialog bawaan dipakai
 * sebagai cadangan supaya proses pembaruan tidak pernah menggantung. */
let tanyaAktif = null;
let tanyaSerial = 0;
/* Penjaga agar "Kirim Laporan Masalah…" tidak dijalankan dua kali bersamaan. */
let laporanBerjalan = false;

/* Galat pembaruan hampir selalu soal sambungan, bukan aplikasi rusak. Pesan asli
 * (mis. "connect ETIMEDOUT 103.55.37.172:443") tetap ditampilkan sebagai rincian
 * teknis, tapi didahului penjelasan yang bisa ditindaklanjuti pengguna. */
function pesanGalatPembaruan(error) {
  const asli = String((error && error.message) || error || '');
  const kode = String((error && error.code) || '');
  const jaringan = /ETIMEDOUT|ENOTFOUND|ECONNRESET|ECONNREFUSED|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH|socket hang up|network/i.test(asli + ' ' + kode);
  if (jaringan) {
    return 'Sambungan ke server pembaruan terputus atau diblokir. Periksa internet, '
      + 'lalu coba lagi lewat menu Aplikasi → Cek Pembaruan.\n\n'
      + 'Rincian teknis: ' + asli;
  }
  if (/HTTP 404/i.test(asli)) {
    return 'Berkas pembaruan tidak ditemukan di server (404). Versi ini mungkin belum diterbitkan.\n\n'
      + 'Rincian teknis: ' + asli;
  }
  if (/sha256|tidak cocok/i.test(asli)) {
    return 'Berkas pembaruan rusak atau tidak utuh saat diunduh, jadi dibatalkan demi keamanan. Coba unduh ulang.\n\n'
      + 'Rincian teknis: ' + asli;
  }
  return asli;
}

async function tanyaPengguna(opsi = {}) {
  const {
    jenis = 'info',
    judul = 'Pembaruan',
    pesan = '',
    rincian = '',
    tombol = ['OK'],
    bawaan = 0,
    batal = tombol.length - 1
  } = opsi;

  const halamanSiap = Boolean(mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isLoading());
  if (halamanSiap) {
    const id = 'tanya-' + (++tanyaSerial);
    const jawab = await new Promise(resolve => {
      let sudah = false;
      const selesaikan = nilai => {
        if (sudah) return;
        sudah = true;
        clearTimeout(jam);
        if (tanyaAktif && tanyaAktif.id === id) tanyaAktif = null;
        resolve(nilai);
      };
      /* Batas waktu: kalau halaman tidak menjawab (mis. sedang memuat ulang), jangan
       * biarkan alur pembaruan menggantung. */
      const jam = setTimeout(() => selesaikan(null), 5 * 60 * 1000);
      tanyaAktif = { id, selesai: selesaikan };
      try {
        mainWindow.webContents.send('pembaruan:tanya', {
          id,
          jenis,
          judul,
          pesan,
          catatan: rincian ? catatanRilis.rapikan(rincian) : null,
          tombol,
          bawaan,
          batal
        });
      } catch (error) {
        log('dialog pembaruan: gagal mengirim ke halaman (' + error.message + '), memakai dialog bawaan');
        selesaikan(null);
      }
    });
    if (jawab !== null && jawab !== undefined) return jawab;
    log('dialog pembaruan: halaman tidak menjawab, memakai dialog bawaan');
  }

  const hasil = await dialog.showMessageBox(mainWindow, {
    type: jenis === 'galat' ? 'error' : jenis === 'tanya' ? 'question' : 'info',
    title: judul,
    message: pesan,
    detail: rincian || undefined,
    buttons: tombol,
    defaultId: bawaan,
    cancelId: batal
  });
  return hasil.response;
}

async function cekPembaruan(opsi = {}) {
  const otomatis = Boolean(opsi && opsi.otomatis);
  if (unduhBerjalan) {
    if (otomatis) return;
    await tanyaPengguna({
      judul: 'Unduhan masih berjalan',
      pesan: 'Pembaruan sedang diunduh.',
      rincian: 'Lihat jendela progres unduhan. Tunggu sampai selesai atau tekan Batal di jendela itu.'
    });
    return;
  }

  const url = alamatManifest();
  if (!url) {
    if (otomatis) { log('cek pembaruan otomatis dilewati: alamat manifest kosong'); return; }
    await tanyaPengguna({
      judul: 'Sumber pembaruan belum diatur',
      pesan: 'Aplikasi belum tahu harus mencari pembaruan ke mana.',
      rincian: 'Buat berkas ' + path.join(folderAppPath(), 'update.json')
        + ' berisi { "url": "https://github.com/<user>/<repo>/releases/latest/download/latest.json" }'
    });
    return;
  }

  let info;
  try {
    log('cek pembaruan' + (otomatis ? ' otomatis' : '') + ': ' + url);
    info = await updater.periksa({ url, versiSekarang: app.getVersion(), channel: kanalAplikasi() });
  } catch (error) {
    /* Luring atau server tidak terjangkau: diam saja pada mode otomatis. */
    if (otomatis) { log('cek pembaruan otomatis dilewati: ' + error.message); return; }
    log('pembaruan gagal: ' + error.message);
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Pembaruan gagal',
      pesan: 'Pembaruan tidak bisa dilanjutkan.',
      /* Pesan jaringan diterjemahkan supaya pengguna tahu ini soal sambungan, bukan
       * aplikasi rusak — kegagalan "connect ETIMEDOUT" dulu terasa seperti bug. */
      rincian: pesanGalatPembaruan(error)
    });
    return;
  }

  /* Kanal berbeda (mis. rilis beta di kanal beta, perangkat ini stable): jangan
   * ditawarkan dan jangan dianggap "sudah terbaru" — keduanya menyesatkan. */
  if (!info.kanalCocok) {
    if (otomatis) {
      log('cek pembaruan otomatis dilewati: kanal manifest ' + info.kanal + ' bukan kanal perangkat ' + info.kanalAplikasi);
      return;
    }
    await tanyaPengguna({
      judul: 'Pembaruan',
      pesan: 'Versi terbaru yang tersedia ada di kanal lain.',
      rincian: 'Kanal perangkat ini: ' + info.kanalAplikasi + '\nKanal manifest: ' + info.kanal
        + '\n\nUbah "channel" di ' + path.join(folderAppPath(), 'update.json') + ' bila ingin ikut kanal itu.'
    });
    return;
  }

  if (!info.adaPembaruan) {
    if (otomatis) { log('cek pembaruan otomatis: sudah versi terbaru (' + app.getVersion() + ')'); return; }
    await tanyaPengguna({
      judul: 'Pembaruan',
      pesan: 'Aplikasi sudah memakai versi terbaru.',
      rincian: 'Versi terpasang: ' + app.getVersion()
    });
    return;
  }

  /* "Nanti" dihormati per versi, TETAPI tidak berlaku bila versi terpasang sudah di
   * bawah batas minimum: pembaruan seperti itu wajib, bukan pilihan. */
  if (!info.wajibPerbarui && otomatis && versiDilewati() === String(info.versiBaru)) {
    /* Masa tenang masih berjalan. Sesudahnya tawaran muncul lagi dengan sendiri —
     * bukan disimpan selamanya seperti sebelum 2026-12-14. */
    log('pembaruan ' + lewatiPembaruan.keterangan(bacaDilewati())
      + ' baru saja dijawab "Nanti"; tawaran diulang setelah masa tenang '
      + Math.round(lewatiPembaruan.MASA_TENANG_MS / 3600000) + ' jam');
    return;
  }

  try {
    const pilihan = await tanyaPengguna({
      jenis: 'tanya',
      judul: 'Pembaruan tersedia',
      pesan: 'Versi ' + info.versiBaru + ' tersedia (terpasang ' + app.getVersion() + ').',
      /* Catatan rilis + keterangan alur; dipisah baris kosong supaya terurai jadi
       * butir dan paragraf di dialog. */
      rincian: (info.manifest.notes ? info.manifest.notes + '\n\n' : '')
        + 'Setelah selesai diunduh, aplikasi menawarkan pemasangan otomatis.'
        + (info.wajibPerbarui
          ? '\n\nVersi ini WAJIB dipasang: versi terpasang (' + app.getVersion() + ') sudah di bawah batas '
            + info.minimum + ', jadi tidak bisa ditunda.'
          : (otomatis ? '\n\nTekan "Nanti" bila belum ingin diperbarui — tawaran ini tidak muncul lagi untuk versi tersebut.' : '')),
      /* Wajib = satu tombol saja. Pilihan "Nanti" yang tidak menghasilkan apa-apa hanya
       * membuat pengguna bingung. */
      tombol: info.wajibPerbarui ? ['Unduh sekarang'] : (otomatis ? ['Unduh sekarang', 'Nanti'] : ['Unduh pembaruan', 'Nanti']),
      bawaan: 0,
      batal: info.wajibPerbarui ? 0 : 1
    });
    if (pilihan !== 0) {
      if (info.wajibPerbarui) {
        await tanyaPengguna({
          jenis: 'galat',
          judul: 'Pembaruan wajib',
          pesan: 'Aplikasi perlu diperbarui untuk bisa dipakai dengan aman.',
          rincian: 'Versi terpasang ' + app.getVersion() + ' sudah di bawah batas minimum ' + info.minimum
            + '. Buka lagi Aplikasi → Cek Pembaruan untuk memulai unduhan.'
        });
        return;
      }
      if (otomatis) tandaiDilewati(info.versiBaru);
      return;
    }

    const tujuan = path.join(folderAppPath(), 'update', 'BOSP-Setup-' + info.versiBaru + '.exe');
    /* Jendela progres: pengguna melihat persentase, ukuran, dan kecepatan unduh,
     * dan bisa membatalkan lewat tombol Batal (AbortController). */
    const pengendali = new AbortController();
    pembatalUnduh = pengendali;
    unduhBerjalan = true;
    const tema = await temaAplikasi();
    bukaJendelaUnduh(info.versiBaru, tema);
    const mulaiUnduh = Date.now();
    let terakhirKirim = 0;
    let hasil;
    try {
      hasil = await updater.unduhDanVerifikasi(info.manifest, tujuan, {
        signal: pengendali.signal,
        onTahap: tahap => {
          if (tahap !== 'verifikasi') return;
          log('unduh pembaruan: memeriksa sha256');
          kirimUnduh('unduh:progres', { tahap: 'verifikasi' });
        },
        onProgress: ({ persen, diterima, total }) => {
          if (mainWindow && persen !== null) mainWindow.setProgressBar(persen / 100);
          const sekarang = Date.now();
          /* Batasi ~8 pembaruan per detik supaya pesan IPC tidak membanjir. */
          if (sekarang - terakhirKirim < 120) return;
          terakhirKirim = sekarang;
          const detik = Math.max(0.2, (sekarang - mulaiUnduh) / 1000);
          kirimUnduh('unduh:progres', {
            tahap: 'unduh',
            persen: persen === null ? null : persen,
            diterima,
            total,
            kecepatan: diterima / detik
          });
          if (persen !== null) log('unduh pembaruan ' + persen + '%');
        }
      });
    } finally {
      pembatalUnduh = null;
      unduhBerjalan = false;
      if (mainWindow) mainWindow.setProgressBar(-1);
    }

    /* Unduhan selesai: kartu unduh berhenti di 100%, lalu pemasangan langsung
     * dijalankan tanpa kotak dialog tambahan — kartu instalasi yang mengambil
     * alih sesudah jendela ini ditutup. */
    kirimUnduh('unduh:selesai', { bytes: hasil.bytes, total: hasil.total });
    log('unduh pembaruan selesai: ' + Math.round(hasil.bytes / 1048576) + ' MB');
    await new Promise(selesai => setTimeout(selesai, 900));
    tutupJendelaUnduh();
    await new Promise(selesai => setTimeout(selesai, 120));

    const siapPasang = jalankanPemasangan({ installer: tujuan, versi: info.versiBaru, tema, ukuranByte: hasil.bytes });
    if (!siapPasang) {
      /* Pemasangan otomatis gagal disiapkan: jangan tinggalkan pengguna tanpa
       * jalan keluar. Berkas pembaruannya tetap ada dan bisa diklik manual. */
      await tanyaPengguna({
        jenis: 'galat',
        judul: 'Pemasangan tidak bisa dijalankan otomatis',
        pesan: 'Berkas pembaruan sudah diunduh, tetapi pemasangnya tidak bisa dijalankan dari aplikasi.',
        rincian: 'Jalankan berkas ini untuk memperbarui:\n' + tujuan
      });
      return;
    }
    /* Aplikasi ditutup supaya installer bebas mengganti berkasnya. Kalau ada
     * perubahan yang belum tersimpan, before-quit masih bisa membatalkannya. */
    setTimeout(() => app.quit(), 500);
  } catch (error) {
    pembatalUnduh = null;
    unduhBerjalan = false;
    if (mainWindow) mainWindow.setProgressBar(-1);
    if (error && error.dibatalkan) {
      log('pembaruan dibatalkan oleh pengguna');
      tutupJendelaUnduh();
      return;
    }
    kirimUnduh('unduh:gagal', { pesan: error.message });
    tutupJendelaUnduh();
    log('pembaruan gagal: ' + error.message);
    await tanyaPengguna({
      jenis: 'galat',
      judul: 'Pembaruan gagal',
      pesan: 'Pembaruan tidak bisa dilanjutkan.',
      rincian: pesanGalatPembaruan(error)
    });
  }
}

function susunMenu() {
  const paths = dataPaths();
  const folderData = paths ? paths.DATA_DIR : app.getPath('userData');
  const folderCadangan = paths ? paths.BACKUP_DIR : app.getPath('userData');
  const template = [
    {
      label: 'Aplikasi',
      submenu: [
        {
          label: 'Tentang Kertas Kerja BOSP',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Tentang',
              message: 'Kertas Kerja BOSP — versi desktop luring',
              detail: [
                'Versi aplikasi : ' + app.getVersion(),
                'Electron       : ' + process.versions.electron,
                'Node           : ' + process.versions.node,
                'Alamat lokal   : http://' + LOOPBACK + ':' + serverPort,
                'Folder data    : ' + folderData,
                'Folder cadangan: ' + folderCadangan
              ].join('\n')
            });
          }
        },
        { label: 'Cek Pembaruan…', click: () => { cekPembaruan(); } },
        { label: 'Pasang Versi Sebelumnya…', click: () => { pasangVersiSebelumnya(); } },
        { type: 'separator' },
        { label: 'Kirim Laporan Masalah…', click: () => { kirimLaporanMasalah(); } },
        { type: 'separator' },
        { label: 'Keluar', accelerator: 'Alt+F4', role: 'quit' }
      ]
    },
    {
      label: 'Data',
      submenu: [
        { label: 'Buka Folder Data', click: () => { shell.openPath(folderData); } },
        { label: 'Buka Folder Cadangan', click: () => { shell.openPath(folderCadangan); } },
        { type: 'separator' },
        {
          label: 'Backup Sekarang',
          click: async () => {
            const hasil = await jalankanBackup();
            const gagal = /gagal/i.test(hasil);
            dialog.showMessageBox(mainWindow, {
              type: gagal ? 'error' : 'info',
              title: 'Backup',
              message: gagal ? 'Backup gagal' : 'Backup selesai',
              detail: hasil || 'Tidak ada keluaran.'
            });
          }
        }
      ]
    },
    {
      label: 'Tampilan',
      submenu: [
        { label: 'Muat Ulang', accelerator: 'F5', role: 'reload' },
        { type: 'separator' },
        { label: 'Perbesar', accelerator: 'Ctrl+Plus', role: 'zoomIn' },
        { label: 'Perkecil', accelerator: 'Ctrl+-', role: 'zoomOut' },
        { label: 'Ukuran Normal', accelerator: 'Ctrl+0', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Layar Penuh', accelerator: 'F11', role: 'togglefullscreen' },
        ...(app.isPackaged ? [] : [{ label: 'Alat Pengembang', accelerator: 'Ctrl+Shift+I', role: 'toggleDevTools' }])
      ]
    },
    {
      label: 'Cetak',
      submenu: [
        { label: 'Pratinjau Cetak…', accelerator: 'Ctrl+P', click: () => { mintaPratinjauCetak(); } }
      ]
    },
    {
      label: 'Jendela',
      submenu: [
        { label: 'Perkecil', accelerator: 'Ctrl+Shift+M', click: () => { if (mainWindow) mainWindow.minimize(); } },
        { label: 'Perbesar / Kembalikan', accelerator: 'Ctrl+Shift+F', click: () => { if (mainWindow) { if (mainWindow.isMaximized()) mainWindow.unmaximize(); else mainWindow.maximize(); } } }
      ]
    }
  ];
  /* Menu bar hitam di atas dihapus. Isi tiap menu disimpan supaya bisa
   * dimunculkan dari tombol di pojok kiri bawah halaman. */
  menuPopups = {};
  for (const item of template) {
    if (item.submenu) menuPopups[item.label] = item.submenu;
  }
  Menu.setApplicationMenu(null);
}

/* ---------- cetak ----------
 * Electron TIDAK menyertakan pratinjau cetak Chromium, jadi dialog cetak bawaannya
 * selalu menulis "Aplikasi ini tidak mendukung pratinjau cetak" (electron#4890) —
 * dan mencetak DOM ke printer PDF pun menghasilkan kertas Letter yang kacau.
 * Karena itu: halaman dirender ke PDF (ukuran F4 ikut @page), PDF ditulis ke folder
 * temp, lalu dibuka di penampil PDF bawaan Windows (Edge). Di sana Ctrl+P memakai
 * pratinjau Chromium yang lengkap dan hasil cetaknya mengikuti ukuran PDF-nya. */
function folderCetak() {
  const folder = path.join(app.getPath('temp'), 'Kertas Kerja BOSP');
  fs.mkdirSync(folder, { recursive: true });
  /* Buang PDF cetak yang lebih tua dari sehari supaya folder temp tidak menumpuk. */
  try {
    const batas = Date.now() - 24 * 60 * 60 * 1000;
    for (const nama of fs.readdirSync(folder)) {
      if (!nama.toLowerCase().endsWith('.pdf')) continue;
      const berkas = path.join(folder, nama);
      if (fs.statSync(berkas).mtimeMs < batas) fs.rmSync(berkas, { force: true });
    }
  } catch (error) {
    log('bersihkan folder cetak gagal: ' + error.message);
  }
  return folder;
}

function namaBerkasCetak(label) {
  const dua = (n) => String(n).padStart(2, '0');
  const w = new Date();
  const cap = w.getFullYear() + '-' + dua(w.getMonth() + 1) + '-' + dua(w.getDate())
    + ' ' + dua(w.getHours()) + '.' + dua(w.getMinutes()) + '.' + dua(w.getSeconds());
  const bersih = String(label || 'Dokumen').replace(/[\\/:*?"<>|]/g, '-').slice(0, 60).trim() || 'Dokumen';
  return bersih + ' ' + cap + '.pdf';
}


function mintaPratinjauCetak() {
  if (!mainWindow) return;
  log('cetak: minta pratinjau (PDF dibuka di penampil bawaan)');
  mainWindow.webContents.send('cetak:minta-pratinjau');
}

/* ---------- IPC dari halaman ---------- */
function pasangIpc() {
  ipcMain.on('jendela:minimize', () => { if (mainWindow) mainWindow.minimize(); });
  ipcMain.on('jendela:maksimalkan', () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on('jendela:tutup', () => { if (mainWindow) mainWindow.close(); });

  /* Kendali dari bilah judul layar pembuka. Saat splash ditutup pengguna, peluncuran
   * dibatalkan: jendela utama masih tersembunyi tanpa isi, jadi aplikasi keluar utuh
   * (bukan menyisakan proses yang tidak terlihat). */
  ipcMain.on('splash:minimize', () => {
    if (splashWindow && !splashWindow.isDestroyed()) splashWindow.minimize();
  });
  ipcMain.on('splash:tutup', () => {
    log('splash ditutup pengguna; peluncuran dibatalkan');
    tutupSplash();
    app.quit();
  });

  ipcMain.on('menu:buka', (event, data) => {
    const nama = data && data.nama;
    const isi = menuPopups[nama];
    if (!isi || !mainWindow) return;
    Menu.buildFromTemplate(isi).popup({
      window: mainWindow,
      x: Math.round(Number(data.x) || 0),
      y: Math.round(Number(data.y) || 0)
    });
  });

  ipcMain.handle('app:versi', () => app.getVersion());
  ipcMain.handle('app:cek-pembaruan', async () => {
    await cekPembaruan();
    return { ok: true };
  });

  /* Jawaban dialog pembaruan dari halaman. Dikaitkan lewat `id` supaya jawaban lama
   * (mis. dialog yang sudah kedaluwarsa) tidak menyelesaikan pertanyaan yang baru. */
  ipcMain.on('pembaruan:jawab', (_event, pesan) => {
    const data = pesan || {};
    if (!tanyaAktif || String(data.id) !== String(tanyaAktif.id)) return;
    const { selesai } = tanyaAktif;
    tanyaAktif = null;
    try { selesai(Math.max(0, Number(data.pilihan) || 0)); } catch (_) { /* abaikan */ }
  });

  /* Halaman pembayaran Midtrans dibuka di peramban bawaan, bukan di dalam jendela aplikasi:
   * halaman Snap memuat skrip pihak ketiga, dan jendela aplikasi tidak boleh dipakai untuk
   * itu. Hanya https ke domain Midtrans yang diterima. */
  ipcMain.handle('app:buka-tautan', async (_event, url) => {
    const tautan = String(url || '').trim();
    let alamat = null;
    try { alamat = new URL(tautan); } catch (_) { return { ok: false, error: 'Alamat tidak valid.' }; }
    const diizinkan = ['app.midtrans.com', 'app.sandbox.midtrans.com'];
    if (alamat.protocol !== 'https:' || !diizinkan.includes(alamat.hostname)) {
      log('buka-tautan ditolak: ' + alamat.hostname);
      return { ok: false, error: 'Alamat tidak diizinkan.' };
    }
    await shell.openExternal(alamat.toString());
    return { ok: true };
  });

  /* Membuka folder cetakan ARKAS yang SEDANG dipakai aplikasi. Tanpa ini user
   * hanya melihat tulisan jalur di layar dan harus mencari sendiri; kalau folder
   * Documents-nya dialihkan, dia bisa meletakkan PDF di tempat yang salah. */
  ipcMain.handle('app:buka-folder-arkas', async () => {
    const hasil = siapkanFolderArkas();
    if (!hasil || !hasil.tahunDir) return { ok: false, error: 'Folder berkas ARKAS tidak tersedia.' };
    const galat = await shell.openPath(hasil.tahunDir);
    if (galat) { log('buka-folder-arkas gagal: ' + galat); return { ok: false, error: galat }; }
    return { ok: true, folder: hasil.tahunDir };
  });

  /* Membuka folder musik supaya user bisa menaruh/mengganti lagunya sendiri.
   * Sama seperti folder ARKAS: tanpa ini user hanya melihat tulisan jalur di layar
   * dan harus mencari foldernya manual di Explorer. Lagu tidak pernah dipaketkan
   * ke installer (ukuran + lisensi), jadi folder inilah satu-satunya sumbernya. */
  ipcMain.handle('app:buka-folder-musik', async (_event, jalur) => {
    try {
      const musik = require('./lib/musik');
      /* Sejak folder musik boleh dipilih user, tombol Folder membuka folder yang
       * sedang dipilih — bukan selalu folder bawaan aplikasi. */
      const diminta = String(jalur || '').trim();
      const dir = diminta && path.isAbsolute(diminta) ? diminta : musik.pastikanFolder();
      const galat = await shell.openPath(dir);
      if (galat) { log('buka-folder-musik gagal: ' + galat); return { ok: false, error: galat }; }
      return { ok: true, folder: dir };
    } catch (error) {
      log('buka-folder-musik gagal: ' + error.message);
      return { ok: false, error: error.message };
    }
  });

  /* Memilih folder musik di mana saja lewat dialog Explorer. Tanpa ini user harus
   * mengetik jalur folder sendiri, dan folder lagunya tidak bisa dipakai kalau
   * tidak dipindahkan ke %APPDATA%\BOSP\musik. */
  ipcMain.handle('app:pilih-folder-musik', async () => {
    try {
      const jendela = mainWindow && !mainWindow.isDestroyed() ? mainWindow : undefined;
      const hasil = await dialog.showOpenDialog(jendela, {
        title: 'Pilih folder musik',
        buttonLabel: 'Pakai folder ini',
        properties: ['openDirectory']
      });
      if (hasil.canceled || !hasil.filePaths || !hasil.filePaths.length) return { ok: false, batal: true };
      return { ok: true, folder: hasil.filePaths[0] };
    } catch (error) {
      log('pilih-folder-musik gagal: ' + error.message);
      return { ok: false, error: error.message };
    }
  });

  /* Tombol Batal di jendela progres unduhan. */
  ipcMain.on('unduh:batal', () => {
    if (!pembatalUnduh) return;
    log('unduh: pembatalan diminta pengguna');
    try { pembatalUnduh.abort(); } catch (_) {}
  });

  /* Tombol Tutup dipakai sesudah unduhan gagal; jendela ditutup tanpa
   * membatalkan apa pun (tidak ada unduhan yang sedang berjalan). */
  ipcMain.on('unduh:tutup', () => {
    log('unduh: jendela progres ditutup pengguna');
    tutupJendelaUnduh();
  });

  /* Tombol Perkecil: kartu disembunyikan ke taskbar, unduhan TETAP berjalan.
   * Tanpa ini kartu tanpa bingkai (frame:false) tidak punya tombol perkecil sama
   * sekali, jadi pengguna harus menunggu di depan kartu sampai selesai. */
  ipcMain.on('unduh:kecilkan', () => {
    if (!jendelaUnduh || jendelaUnduh.isDestroyed()) return;
    log('unduh: kartu progres diperkecil (unduhan tetap berjalan)');
    jendelaUnduh.minimize();
  });

  /* ---------- Cetak PDF lalu buka melalui aplikasi default Windows. ---------- */

  ipcMain.handle('cetak:pdf', async (event, opsi) => {
    if (!mainWindow) throw new Error('Jendela belum siap.');
    const o = opsi || {};
    const pdf = await mainWindow.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      preferCSSPageSize: Boolean(o.preferCSSPageSize),
      margins: { marginType: 'default' }
    });
    const berkas = path.join(folderCetak(), namaBerkasCetak(o.label));
    fs.writeFileSync(berkas, pdf);
    const galat = await shell.openPath(berkas);
    if (galat) {
      log('cetak: gagal membuka PDF: ' + galat);
      return { ok: false, berkas: berkas, alasan: galat };
    }
    log('cetak: PDF dibuka di penampil bawaan (' + pdf.length + ' bita) ' + berkas);
    return { ok: true, berkas: berkas };
  });

}

/* ---------- siklus hidup ---------- */

const kunciInstance = app.requestSingleInstanceLock();
if (!kunciInstance) {
  /* Proses ini kalah rebutan kunci: keluar tanpa jendela dan tanpa dialog,
   * jadi dicatat supaya kelihatan kalau ada yang membuka aplikasi dua kali. */
  try { log('instance kedua ditolak: aplikasi sudah berjalan, proses ini keluar'); } catch (_) {}
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  /* Semua pintasan milik aplikasi ini diselaraskan di setiap aplikasi dibuka.
   *
   * Dua masalah yang diperbaiki di sini:
   *  1. Target tertinggal. Pintasan bisa menunjuk folder kerja sementara NSIS
   *     (%TEMP%\nsyXXXX.tmp\old-install) kalau pemasangan berjalan selagi
   *     aplikasi masih terbuka; setelah temp dibersihkan, Windows menolak
   *     membukanya ("telah diubah atau dipindahkan").
   *  2. Identitas taskbar. Pintasan tanpa atribut AppUserModelID dianggap
   *     program yang berbeda dari jendela aplikasi, sehingga taskbar
   *     menampilkan DUA ikon saat pintasan disematkan (laporan pemilik
   *     2026-12-06). Ini yang terjadi sekarang: pintasan desktop dibuat ulang
   *     oleh build/installer.nsh tanpa atribut itu, lalu user menyematkannya.
   *
   * Yang disentuh hanya .lnk yang targetnya bernama sama dengan aplikasi ini
   * (Desktop, Start Menu, dan folder sematan taskbar). Pintasan lain — termasuk
   * milik aplikasi lain — tidak diusik. */
  function daftarFolderPintasan() {
    const folder = [];
    try { folder.push(app.getPath('desktop')); } catch (error) {}
    try {
      folder.push(path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
    } catch (error) {}
    try {
      folder.push(path.join(app.getPath('appData'), 'Microsoft', 'Internet Explorer',
        'Quick Launch', 'User Pinned', 'TaskBar'));
    } catch (error) {}
    return folder.filter((item, i, semua) => item && semua.indexOf(item) === i);
  }

  function rapikanPintasan() {
    if (!app.isPackaged || SMOKE) return;
    const namaExe = path.basename(process.execPath).toLowerCase();
    const exeKini = path.resolve(process.execPath);
    let diubah = 0;
    for (const folder of daftarFolderPintasan()) {
      let daftar = [];
      try {
        daftar = fs.readdirSync(folder).filter((nama) => nama.toLowerCase().endsWith('.lnk'));
      } catch (error) { continue; }
      for (const nama of daftar) {
        const jalur = path.join(folder, nama);
        let tautan;
        try { tautan = shell.readShortcutLink(jalur); } catch (error) { continue; }
        if (!tautan || !tautan.target) continue;
        if (path.basename(tautan.target).toLowerCase() !== namaExe) continue;
        const targetBenar = path.resolve(tautan.target) === exeKini;
        const idBenar = String(tautan.appUserModelId || '') === APP_AUMID;
        if (targetBenar && idBenar) continue;
        try {
          shell.writeShortcutLink(jalur, 'update', {
            target: process.execPath,
            cwd: path.dirname(process.execPath),
            icon: process.execPath,
            iconIndex: 0,
            description: 'Kertas Kerja BOSP',
            appUserModelId: APP_AUMID
          });
          diubah += 1;
          log('pintasan diselaraskan: ' + nama + ' (' + path.basename(folder) + ')'
            + ' target_benar=' + targetBenar + ' id_benar=' + idBenar);
        } catch (error) {
          log('pintasan tidak bisa diselaraskan (' + nama + '): ' + error.message);
        }
      }
    }
    if (diubah) log('pintasan diselaraskan: ' + diubah + ' berkas, identitas=' + APP_AUMID);
  }

  app.whenReady().then(async () => {
    pasangIpc();
    log('aplikasi desktop mulai; versi ' + app.getVersion() + '; paket=' + app.isPackaged
      + '; boot=' + Math.round(process.uptime() * 1000) + 'ms'
      + (process.argv.includes('--updated') ? '; dibuka ulang setelah pembaruan' : ''));
    rapikanPintasan();
    /* Jendela dibuat SEBELUM menunggu server lokal, dengan halaman tunggu ringan.
     * Uji otomatis tetap memakai halaman asli saja supaya pemeriksaannya tidak
     * membaca halaman tunggu. */
    const pakaiSplash = !SMOKE
      && !process.argv.includes('--shot')
      && !process.argv.includes('--uji-pembaruan');
    log('mode: smoke=' + SMOKE + ' splash=' + pakaiSplash
      + ' arg=' + process.argv.slice(1).join(' '));
    pasangPenangananUnduhan();
    susunMenu();
    /* Splash kecil tampil lebih dulu; jendela utama tetap tersembunyi tanpa isi
     * sampai server lokal siap, jadi tidak ada halaman putih besar di awal. */
    if (pakaiSplash) buatSplash();
    siapkanFolderArkas();
    const jendela = buatJendela();
    log('jendela dibuat; port=' + (serverPort || 'belum ada'));
    try {
      await startServer();
    } catch (error) {
      log('GAGAL start server: ' + error.message);
      tutupSplash();
      dialog.showMessageBoxSync({
        type: 'error',
        title: 'Aplikasi gagal dimulai',
        message: error.message,
        detail: serverLogTail.slice(-10).join('\n') || 'Periksa log: ' + logFile()
      });
      quitting = true;
      app.quit();
      return;
    }
    /* Selalu dimuat, termasuk mode uji: jendela dibuat sebelum port diketahui,
     * jadi halaman asli hanya bisa dibuka di titik ini. */
    muatHalamanAplikasi(jendela);
    /* Pembaruan otomatis saat dibuka: berjalan diam-diam kalau memang sudah
     * versi terbaru atau internet belum ada. */
    jadwalkanCekPembaruanOtomatis();
    /* Menu bar sudah dihapus: fungsi penting tetap bisa dipanggil lewat pintasan. */
    jendela.webContents.on('before-input-event', (event, input) => {
      try {
        if (!input || input.type !== 'keyDown') return;
        const ctrl = input.control || input.meta;
        if (!ctrl || !input.key) return;
        const tombol = String(input.key).toLowerCase();
        if (input.shift && tombol === 'u') {
          event.preventDefault();
          log('pintasan Ctrl+Shift+U: cek pembaruan');
          cekPembaruan().catch((error) => log('cek pembaruan gagal: ' + error.message));
          return;
        }
        if (!input.shift && tombol === 'p') {
          event.preventDefault();
          log('pintasan Ctrl+P: pratinjau cetak');
          mintaPratinjauCetak();
          return;
        }
        /* Tombol jendela dihapus dari tampilan, jadi semuanya lewat pintasan.
         * Tutup tetap Alt+F4 (bawaan Windows). */
        if (input.shift && tombol === 'm') {
          event.preventDefault();
          log('pintasan Ctrl+Shift+M: perkecil jendela');
          if (mainWindow) mainWindow.minimize();
          return;
        }
        if (input.shift && tombol === 'f') {
          event.preventDefault();
          log('pintasan Ctrl+Shift+F: perbesar/kembalikan jendela');
          if (mainWindow) {
            if (mainWindow.isMaximized()) mainWindow.unmaximize();
            else mainWindow.maximize();
          }
        }
      } catch (error) {
        log('pintasan gagal: ' + error.message);
      }
    });
    if (process.argv.includes('--shot-masuk')) {
      setTimeout(async () => {
        try {
          await jendela.webContents.executeJavaScript("document.getElementById('login-form')?.requestSubmit?.() || document.querySelector('.login-form button[type=submit], button.login-submit')?.click()");
          await new Promise(r => setTimeout(r, 6000));
          const gambar = await jendela.webContents.capturePage();
          fs.writeFileSync(path.join(app.getPath('temp'), 'bosp-masuk.png'), gambar.toPNG());
          log('SHOT_MASUK_OK');
        } catch (error) { log('SHOT_MASUK_GAGAL ' + error.message); }
        app.exit(0);
      }, 4000);
    }
    /* Mode uji tampilan DALAM aplikasi (setelah login).
     * Kredensial diambil dari env BOSP_UJI_USER / BOSP_UJI_PASS — jangan ditulis di kode. */
    if (process.argv.includes('--shot-dalam')) {
      const akun = process.env.BOSP_UJI_USER || '';
      const sandi = process.env.BOSP_UJI_PASS || '';
      setTimeout(async () => {
        try {
          if (akun) {
            const hasil = await jendela.webContents.executeJavaScript(
              'fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},'
              + 'body:JSON.stringify({username:' + JSON.stringify(akun) + ',password:' + JSON.stringify(sandi) + '})})'
              + '.then(r=>r.status)'
            );
            log('SHOT_DALAM login=' + hasil);
            await jendela.webContents.executeJavaScript('location.reload()');
            await new Promise(r => setTimeout(r, 6000));
          }
          const modul = String(process.env.BOSP_UJI_MODUL || '').trim();
          if (modul) {
            const selektor = '.nav-item[data-module=' + JSON.stringify(modul) + ']';
            const skrip = '(function(){try{var b=document.querySelector(' + JSON.stringify(selektor) + ');'
              + 'if(!b) return "TOMBOL_TIDAK_ADA";b.click();return "OK";}catch(e){return "ERR:"+e.message;}})()';
            const klik = await jendela.webContents.executeJavaScript(skrip);
            log('SHOT_DALAM modul=' + modul + ' ' + klik);
            await new Promise(r => setTimeout(r, modul === 'rincian-barang' ? 7000 : 2500));
            if (modul === 'rincian-barang') {
              const cekWarna = await jendela.webContents.executeJavaScript(`(function(){
                var trs=[].slice.call(document.querySelectorAll('#table-body tr'));
                var counts={oranye:0,hijau:0,kuning:0,normal15:0};var salah=[];
                var colors={'rincian-code-7':'rgb(252, 228, 214)','rincian-code-9':'rgb(217, 234, 211)','rincian-code-12':'rgb(255, 242, 204)'};
                trs.forEach(function(tr){
                  var c=tr.querySelector('td[data-field="kodePersediaan"]');if(!c)return;
                  var code=(c.textContent||'').trim(),n=code.replace(/\\D/g,'').length;
                  var want=n===7?'rincian-code-7':n===9?'rincian-code-9':n===12?'rincian-code-12':'';
                  var got=Object.keys(colors).find(function(k){return tr.classList.contains(k)})||'';
                  if(want)counts[want==='rincian-code-7'?'oranye':want==='rincian-code-9'?'hijau':'kuning']++;
                  if(n===15)counts.normal15++;
                  var bg=getComputedStyle(c).backgroundColor;
                  if(got!==want || (want && bg!==colors[want])) salah.push(code+' want='+want+' got='+got+' bg='+bg);
                });
                return JSON.stringify({tema:document.body.getAttribute('data-theme')||'light',rows:trs.length,counts:counts,salah:salah.slice(0,10),salahCount:salah.length});
              })()`);
              log('SHOT_DALAM warna=' + cekWarna);
            }
          }
          const gambar = await jendela.webContents.capturePage();
          fs.writeFileSync(path.join(app.getPath('temp'), 'bosp-dalam.png'), gambar.toPNG());
          log('SHOT_DALAM_OK');
        } catch (error) { log('SHOT_DALAM_GAGAL ' + error.message); }
        app.exit(0);
      }, 4000);
    }
    /* Mode uji pratinjau: login (opsional) → buka panel lewat bospCetak() → periksa
     * jumlah lembar, halaman terender, daftar printer, lalu pastikan tombol tutup
     * benar-benar menghapus panel dan kelas cetak. */
    if (process.argv.includes('--shot-pratinjau')) {
      const akun = process.env.BOSP_UJI_USER || '';
      const sandi = process.env.BOSP_UJI_PASS || '';
      const tunggu = ms => new Promise(r => setTimeout(r, ms));
      setTimeout(async () => {
        try {
          if (akun) {
            await jendela.webContents.executeJavaScript(
              'fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},'
              + 'body:JSON.stringify({username:' + JSON.stringify(akun) + ',password:' + JSON.stringify(sandi) + '})})'
              + '.then(r=>r.status)'
            );
            await jendela.webContents.executeJavaScript('location.reload()');
            await tunggu(6500);
          }
          const modul = String(process.env.BOSP_UJI_MODUL || '').trim();
          if (modul) {
            const selektor = '.nav-item[data-module=' + JSON.stringify(modul) + ']';
            await jendela.webContents.executeJavaScript(
              'document.querySelector(' + JSON.stringify(selektor) + ')?.click()'
            );
            await tunggu(2000);
          }
          /* Jalur cetak: render PDF → tulis ke folder temp → buka di penampil PDF
           * bawaan. Yang bisa diperiksa otomatis: berkasnya ada, ukurannya wajar, dan
           * jumlah halamannya masuk akal (kwitansi F4 harus tetap satu lembar). */
          const hasil = await jendela.webContents.executeJavaScript(
            '(async () => { try { const h = await window.bospDesktop.cetakPdf({ preferCSSPageSize: true, label: "Uji Pratinjau" }); return JSON.stringify(h); } catch (e) { return "GAGAL " + e.message; } })()'
          );
          log('SHOT_PRATINJAU hasil=' + hasil);
          let ada = false;
          let ukuran = 0;
          let halaman = 0;
          let kotak = '';
          try {
            const info2 = JSON.parse(hasil);
            ada = Boolean(info2 && info2.berkas && fs.existsSync(info2.berkas));
            if (ada) {
              const isi = fs.readFileSync(info2.berkas);
              ukuran = isi.length;
              halaman = (isi.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
              const m = isi.toString('latin1').match(/\/MediaBox\s*\[([^\]]+)\]/);
              kotak = m ? m[1].trim() : '';
            }
          } catch (error) { /* hasil bukan JSON = jalur gagal, sudah dicatat di atas */ }
          log('SHOT_PRATINJAU berkas_ada=' + ada + ' ukuran=' + ukuran + ' halaman=' + halaman + ' mediabox="' + kotak + '"');
          log('SHOT_PRATINJAU_' + (ada && ukuran > 1000 ? 'OK' : 'GAGAL'));
        } catch (error) { log('SHOT_PRATINJAU_GAGAL ' + error.message); }
        app.exit(0);
      }, 4000);
    }
    if (process.argv.includes('--uji-pembaruan')) {
      setTimeout(async () => {
        try {
          const url = alamatManifest();
          log('UJI_MANIFEST ' + (url || 'KOSONG'));
          if (!url) throw new Error('update.json tidak terbaca di ' + path.join(folderAppPath(), 'update.json'));
          const info = await updater.periksa({ url, versiSekarang: app.getVersion() });
          log('UJI_VERSI terpasang=' + app.getVersion() + ' tersedia=' + info.versiBaru + ' adaPembaruan=' + info.adaPembaruan);
          log('UJI_FILE ' + path.join(folderAppPath(), 'update.json'));
          log('UJI_PEMBARUAN_OK');
          log('UJI_PINTASAN kirim Ctrl+Shift+U ke jendela');
          jendela.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'U', modifiers: ['control', 'shift'] });
          await new Promise((r) => setTimeout(r, 1500));
          log('UJI_PINTASAN_SELESAI');
        } catch (error) {
          log('UJI_PEMBARUAN_GAGAL ' + error.message);
        }
        app.exit(0);
      }, 3000);
    }
    if (process.argv.includes('--shot')) {
      setTimeout(async () => {
        try {
          const gambar = await jendela.webContents.capturePage();
          const berkas = path.join(app.getPath('temp'), 'bosp-shell.png');
          fs.writeFileSync(berkas, gambar.toPNG());
          log('SHOT_OK ' + berkas);
        } catch (error) {
          log('SHOT_GAGAL ' + error.message);
        }
        app.exit(0);
      }, 4000);
    }
    if (!SMOKE) return;
    try {
      const judul = await new Promise((resolve, reject) => {
        const batas = setTimeout(() => reject(new Error('jendela tidak selesai memuat dalam 30 detik')), 30000);
        jendela.webContents.once('did-finish-load', async () => {
          clearTimeout(batas);
          try { resolve(await jendela.webContents.executeJavaScript('document.title')); } catch (error) { reject(error); }
        });
      });
      log('SMOKE_OK judul="' + judul + '" url=' + jendela.webContents.getURL());
      quitting = true;
      stopServer();
      app.exit(0);
    } catch (error) {
      log('SMOKE_GAGAL ' + error.message);
      quitting = true;
      stopServer();
      app.exit(1);
    }
  }).catch(error => {
    /* Tanpa ini, galat di jalur start hanya menghasilkan proses yang menggantung
     * tanpa satu baris pun di desktop.log — persis yang membuat aplikasi tampak
     * "tidak jalan" dan memegang kunci single-instance. */
    log('whenReady gagal: ' + (error && error.stack ? error.stack : String(error)));
    quitting = true;
    stopServer();
    app.exit(1);
  });

  /* Penutupan dulu tidak meninggalkan jejak di desktop.log, jadi kalau aplikasi
   * hilang sendiri tidak bisa dibedakan antara jendela ditutup, proses dibunuh,
   * atau renderer mati. Tiga pencatat di bawah menutup celah itu. */
  app.on('window-all-closed', () => {
    log('semua jendela ditutup; aplikasi keluar');
    quitting = true;
    stopServer();
    app.quit();
  });

  app.on('before-quit', () => {
    log('before-quit: aplikasi akan berhenti');
    quitting = true;
    stopServer();
  });

  app.on('render-process-gone', (event, contents, detail) => {
    log('render-process-gone: alasan=' + (detail && detail.reason) + ' kode=' + (detail && detail.exitCode));
  });

  app.on('child-process-gone', (event, detail) => {
    log('child-process-gone: tipe=' + (detail && detail.type) + ' alasan=' + (detail && detail.reason));
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && serverPort) buatJendela();
  });
}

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

const { app, BrowserWindow, Menu, dialog, shell, session, ipcMain } = require('electron');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { spawn } = require('child_process');
const shellHelpers = require('./lib/desktop-shell');
const updater = require('./lib/updater');

// Wajib di Windows agar aplikasi dikenali sistem (taskbar, notifikasi).
app.setAppUserModelId('id.kertas-kerja.bosp.desktop');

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
  const child = spawn(process.execPath, [path.join(APP_ROOT, 'server.js')], {
    cwd: APP_ROOT,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });
  child.stdout.on('data', pushServerLog);
  child.stderr.on('data', pushServerLog);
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
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'], { windowsHide: true });
    } else {
      child.kill('SIGTERM');
    }
  } catch (error) {
    log('gagal menghentikan proses server: ' + error.message);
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

function jalankanBackup() {
  return new Promise(resolve => {
    const env = shellHelpers.serverEnv({
      port: serverPort || 3100,
      appRoot: APP_ROOT,
      resourceRoot: RESOURCE_ROOT,
      electronAsNode: true,
      baseEnv: process.env
    });
    const child = spawn(process.execPath, [path.join(APP_ROOT, 'scripts', 'backup-now.js')], {
      cwd: APP_ROOT, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true
    });
    let out = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { out += chunk; });
    child.on('exit', () => resolve(out.trim()));
  });
}

/* ---------- jendela ---------- */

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
    log('jendela tampil setelah ' + lamaSejakMulai());
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  if (serverPort) {
    /* Jendela dibuat belakangan (mis. lewat app.on('activate')) saat server sudah ada. */
    mainWindow.loadURL(asalAplikasi() + '/');
  } else if (opsi.splash) {
    /* Server lokal butuh ~1-2 detik sebelum halaman bisa dimuat. Tanpa halaman tunggu,
     * pengguna melihat layar kosong selama itu dan mengira aplikasi gagal dibuka. */
    mainWindow.loadFile(path.join(RESOURCE_ROOT, 'public', 'mulai.html'));
  }
  /* Port belum ada: halaman asli dimuat oleh muatHalamanAplikasi() setelah server siap.
   * JANGAN memanggil loadURL dengan port kosong — halaman tidak akan pernah termuat. */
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

function bukaJendelaUnduh(versi) {
  if (jendelaUnduh && !jendelaUnduh.isDestroyed()) return jendelaUnduh;
  unduhSiap = false;
  statusUnduhTertunda = null;
  jendelaUnduh = new BrowserWindow({
    width: 540,
    height: 188,
    useContentSize: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    show: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    title: 'Mengunduh pembaruan',
    backgroundColor: '#0d2240',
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
  jendelaUnduh.loadFile(path.join(RESOURCE_ROOT, 'public', 'unduh-progres.html'));
  return jendelaUnduh;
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

/* ---------- menu ---------- */

function alamatManifest() {
  if (process.env.BOSP_UPDATE_URL) return String(process.env.BOSP_UPDATE_URL).trim();
  try {
    const berkas = path.join(folderAppPath(), 'update.json');
    const isi = JSON.parse(fs.readFileSync(berkas, 'utf8'));
    const url = isi && isi.url ? String(isi.url).trim() : '';
    return url || null;
  } catch (_) {
    return null;
  }
}

/* Cek pembaruan → unduh installer → tawarkan pemasangan otomatis.
 * Sumber: %APPDATA%\BOSP\update.json  { "url": "https://.../latest.json" } */
async function cekPembaruan() {
  if (unduhBerjalan) {
    dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Unduhan masih berjalan',
      message: 'Pembaruan sedang diunduh.',
      detail: 'Lihat jendela progres unduhan. Tunggu sampai selesai atau tekan Batal di jendela itu.'
    });
    return;
  }

  const url = alamatManifest();
  if (!url) {
    dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Sumber pembaruan belum diatur',
      message: 'Aplikasi belum tahu harus mencari pembaruan ke mana.',
      detail: 'Buat berkas:\n' + path.join(folderAppPath(), 'update.json')
        + '\n\nIsinya:\n{ "url": "https://github.com/<user>/<repo>/releases/latest/download/latest.json" }'
    });
    return;
  }

  try {
    log('cek pembaruan: ' + url);
    const info = await updater.periksa({ url, versiSekarang: app.getVersion() });
    if (!info.adaPembaruan) {
      dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Pembaruan',
        message: 'Aplikasi sudah memakai versi terbaru.',
        detail: 'Versi terpasang: ' + app.getVersion()
      });
      return;
    }

    const konfirmasi = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['Unduh pembaruan', 'Nanti'],
      defaultId: 0,
      cancelId: 1,
      title: 'Pembaruan tersedia',
      message: 'Versi ' + info.versiBaru + ' tersedia (terpasang ' + app.getVersion() + ').',
      detail: (info.manifest.notes ? info.manifest.notes + '\n\n' : '')
        + 'Setelah selesai diunduh, aplikasi menawarkan pemasangan otomatis.'
    });
    if (konfirmasi.response !== 0) return;

    const tujuan = path.join(folderAppPath(), 'update', 'BOSP-Setup-' + info.versiBaru + '.exe');
    /* Jendela progres: pengguna melihat persentase, ukuran, dan kecepatan unduh,
     * dan bisa membatalkan lewat tombol Batal (AbortController). */
    const pengendali = new AbortController();
    pembatalUnduh = pengendali;
    unduhBerjalan = true;
    bukaJendelaUnduh(info.versiBaru);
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

    /* Biarkan pengguna sempat melihat 100% sebelum jendela progres ditutup. */
    kirimUnduh('unduh:selesai', { bytes: hasil.bytes, total: hasil.total });
    log('unduh pembaruan selesai: ' + Math.round(hasil.bytes / 1048576) + ' MB');
    await new Promise(selesai => setTimeout(selesai, 800));
    tutupJendelaUnduh();

    const pasang = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['Instal sekarang', 'Nanti'],
      defaultId: 0,
      cancelId: 1,
      title: 'Unduhan selesai',
      message: 'Berkas pembaruan sudah diunduh (' + Math.round(hasil.bytes / 1048576) + ' MB).',
      detail: 'Aplikasi akan ditutup, pemasangan berjalan otomatis, lalu aplikasi terbuka kembali sendiri. Data Anda tidak dihapus.'
    });
    if (pasang.response !== 0) {
      shell.showItemInFolder(tujuan);
      return;
    }

    /* Installer NSIS dijalankan senyap (/S). Mode senyap tidak punya halaman akhir,
     * dan justru halaman itulah yang menyalakan aplikasi lagi sesudah pemasangan
     * (lihat assistedInstaller.nsh: StartApp dipasang lewat MUI_PAGE_FINISH).
     * Karena itu installer dijalankan lewat pembungkus yang menunggu sampai benar
     * selesai, lalu membuka aplikasi kembali — supaya pengguna tidak perlu
     * menghidupkannya sendiri setelah memperbarui. */
    log('menjalankan installer: ' + tujuan);
    let pembungkus = null;
    try {
      pembungkus = path.join(app.getPath('temp'), 'bosp-pasang-pembaruan.cmd');
      const isi = updater.susunPembungkusPasang({ installer: tujuan, exe: process.execPath });
      fs.writeFileSync(pembungkus, isi, 'utf8');
      log('pembungkus pasang: ' + pembungkus);
      spawn('cmd.exe', ['/c', pembungkus], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } catch (error) {
      /* Kalau pembungkus gagal dibuat, tetap pasang lewat jalur lama supaya
       * pembaruan tidak batal — pengguna hanya perlu membuka aplikasi sendiri. */
      log('pembungkus gagal (' + error.message + '), memakai jalur lama');
      if (pembungkus) { try { fs.unlinkSync(pembungkus); } catch (_) {} }
      spawn(tujuan, ['/S'], { detached: true, stdio: 'ignore' }).unref();
    }
    setTimeout(() => app.quit(), 1200);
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
    dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Pembaruan gagal',
      message: 'Pembaruan tidak bisa dilanjutkan.',
      detail: error.message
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

  /* Tombol Batal di jendela progres unduhan. */
  ipcMain.on('unduh:batal', () => {
    if (!pembatalUnduh) return;
    log('unduh: pembatalan diminta pengguna');
    try { pembatalUnduh.abort(); } catch (_) {}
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

  app.whenReady().then(async () => {
    pasangIpc();
    log('aplikasi desktop mulai; versi ' + app.getVersion() + '; paket=' + app.isPackaged
      + '; boot=' + Math.round(process.uptime() * 1000) + 'ms'
      + (process.argv.includes('--updated') ? '; dibuka ulang setelah pembaruan' : ''));
    /* Jendela dibuat SEBELUM menunggu server lokal, dengan halaman tunggu ringan.
     * Uji otomatis tetap memakai halaman asli saja supaya pemeriksaannya tidak
     * membaca halaman tunggu. */
    const pakaiHalamanTunggu = !SMOKE
      && !process.argv.includes('--shot')
      && !process.argv.includes('--uji-pembaruan');
    log('mode: smoke=' + SMOKE + ' halamanTunggu=' + pakaiHalamanTunggu
      + ' arg=' + process.argv.slice(1).join(' '));
    pasangPenangananUnduhan();
    susunMenu();
    const jendela = buatJendela({ splash: pakaiHalamanTunggu });
    log('jendela dibuat; port=' + (serverPort || 'belum ada'));
    try {
      await startServer();
    } catch (error) {
      log('GAGAL start server: ' + error.message);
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

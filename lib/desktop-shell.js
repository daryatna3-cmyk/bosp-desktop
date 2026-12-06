'use strict';

/*
 * desktop-shell.js — pembantu cangkang Electron (Tahap 4).
 *
 * Semua fungsi di sini bebas dari `electron` supaya bisa diuji dengan Node biasa:
 *   - findFreePort     : pilih port lokal yang benar-benar kosong
 *   - resolveResourceRoot : folder read-only (dev vs terpaket)
 *   - uniqueDownloadPath : nama berkas unduhan yang tidak menimpa berkas lama
 *   - serverEnv        : env yang diberikan ke proses server
 */

const fs = require('fs');
const net = require('net');
const path = require('path');

const LOOPBACK = '127.0.0.1';
const DEFAULT_START_PORT = 3100;

/* Catatan Windows: mengandalkan bind() TIDAK cukup — SO_REUSEADDR membuat dua
 * proses bisa "berbagi" port yang sama (0.0.0.0 vs 127.0.0.1). Karena itu port
 * diperiksa dengan mencoba MENYAMBUNG; kalau ada yang menjawab, port dianggap sibuk. */
function isPortFree(port, host = LOOPBACK) {
  return new Promise(resolve => {
    const socket = net.connect({ port: Number(port), host });
    const selesai = hasil => { socket.destroy(); resolve(hasil); };
    socket.setTimeout(600);
    socket.once('connect', () => selesai(false));
    socket.once('timeout', () => selesai(false));
    socket.once('error', error => selesai(error.code === 'ECONNREFUSED' || error.code === 'EHOSTUNREACH'));
  });
}

/* Cari port kosong mulai dari `start` (default 3100) sampai `start + tries`. */
async function findFreePort(start = DEFAULT_START_PORT, tries = 20, host = LOOPBACK) {
  for (let offset = 0; offset < tries; offset += 1) {
    const port = Number(start) + offset;
    if (await isPortFree(port, host)) return port;
  }
  return 0;
}

/* Folder resources: saat dikemas, template & public ikut ke bundel aplikasi.
 * Saat pengembangan, semuanya ada di folder project.
 *
 * Sejak `asar: true` (item 6, 2026-12-06) bundel itu bernama `resources\app.asar`,
 * BUKAN `resources\app` seperti waktu asar dimatikan. Kalau tetap dipaksa memakai
 * `resources\app`, folder itu tidak ada: template master & seed tidak ditemukan dan
 * aplikasi berhenti tanpa pesan. Jadi: pakai `resources\app` hanya bila folder itu
 * benar-benar ada, selain itu pakai jalur bundel yang dilaporkan Electron. */
function resolveResourceRoot(options = {}) {
  if (options.isPackaged) {
    const folderBiasa = path.join(options.resourcesPath || '', 'app');
    try {
      if (fs.existsSync(folderBiasa)) return folderBiasa;
    } catch (_) { /* jatuh ke jalur bundel */ }
    return options.appPath || folderBiasa;
  }
  return options.appPath || process.cwd();
}

function uniqueDownloadPath(dir, filename) {
  const target = path.join(dir, path.basename(String(filename || 'unduhan')));
  if (!fs.existsSync(target)) return target;
  const ext = path.extname(target);
  const base = target.slice(0, target.length - ext.length);
  for (let index = 1; index < 1000; index += 1) {
    const candidate = base + ' (' + index + ')' + ext;
    if (!fs.existsSync(candidate)) return candidate;
  }
  return base + ' (' + Date.now() + ')' + ext;
}

function stopChildProcess(child, onError = () => {}) {
  if (!child || child.exitCode !== null) return false;
  let errorTertangani = false;
  if (typeof child.once === 'function') {
    child.once('error', error => {
      errorTertangani = true;
      try { onError('gagal menghentikan proses server: ' + (error && error.message ? error.message : String(error))); } catch (_) {}
    });
  }
  try {
    const stopped = child.kill();
    if (!stopped && !errorTertangani) {
      try { onError('permintaan berhenti proses server tidak diterima'); } catch (_) {}
    }
    return stopped;
  } catch (error) {
    try { onError('gagal menghentikan proses server: ' + (error && error.message ? error.message : String(error))); } catch (_) {}
    return false;
  }
}

function stopChildProcessAfterTaskkill(child, error, onError = () => {}) {
  if (!error) return false;
  return stopChildProcess(child, onError);
}

function serverEnv(options = {}) {
  const env = Object.assign({}, options.baseEnv || process.env, {
    PORT: String(options.port),
    BOSP_HOST: options.host || LOOPBACK,
    BOSP_APP_ROOT: options.appRoot,
    BOSP_RESOURCES: options.resourceRoot,
    BOSP_DESKTOP: '1'
  });
  // Proses server memakai Electron sebagai Node; variabel ini wajib untuk itu.
  if (options.electronAsNode) env.ELECTRON_RUN_AS_NODE = '1';
  return env;
}

module.exports = { LOOPBACK, DEFAULT_START_PORT, isPortFree, findFreePort, resolveResourceRoot, uniqueDownloadPath, stopChildProcess, stopChildProcessAfterTaskkill, serverEnv };

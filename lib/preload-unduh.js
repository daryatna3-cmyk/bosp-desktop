'use strict';

/*
 * preload-unduh.js — jembatan untuk jendela progres unduhan pembaruan.
 *
 * Jendela ini hanya butuh empat hal: menerima status unduhan, menerima kabar
 * penutupan, menandai selesai/gagal, dan mengirim permintaan batal atau tutup.
 * Tahap pemasangan tidak berjalan di sini: installer NSIS mematikan proses
 * aplikasi saat memperbarui, jadi kartu "Proses Instalasi" hidup di proses
 * terpisah (lib/pasang-ui.ps1). Tidak ada akses lain ke cangkang Electron.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bospUnduh', {
  /* Info awal: versi yang sedang diunduh. */
  mulai: (cb) => ipcRenderer.on('unduh:mulai', (event, data) => cb(data || {})),
  /* Status berkala: { tahap, persen, diterima, total, kecepatan }. */
  progres: (cb) => ipcRenderer.on('unduh:progres', (event, data) => cb(data || {})),
  selesai: (cb) => ipcRenderer.on('unduh:selesai', (event, data) => cb(data || {})),
  gagal: (cb) => ipcRenderer.on('unduh:gagal', (event, data) => cb(data || {})),
  batal: () => ipcRenderer.send('unduh:batal'),
  tutup: () => ipcRenderer.send('unduh:tutup'),
  /* Perkecil kartu ke taskbar; unduhan tetap berjalan di proses utama. */
  kecilkan: () => ipcRenderer.send('unduh:kecilkan')
});

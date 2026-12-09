'use strict';

/*
 * preload.js — jembatan aman antara halaman dan cangkang Electron.
 *
 * Hanya yang dibutuhkan yang dibuka: kendali jendela (karena jendela tanpa bingkai),
 * menu popup di pojok kiri bawah, dan pratinjau cetak.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bospDesktop', {
  versi: () => ipcRenderer.invoke('app:versi'),
  minimize: () => ipcRenderer.send('jendela:minimize'),
  toggleMaximize: () => ipcRenderer.send('jendela:maksimalkan'),
  tutup: () => ipcRenderer.send('jendela:tutup'),
  /* Khusus layar pembuka: mengubah/menutup jendela splash, bukan jendela aplikasi. */
  splashMinimize: () => ipcRenderer.send('splash:minimize'),
  splashTutup: () => ipcRenderer.send('splash:tutup'),
  bukaMenu: (nama, x, y) => ipcRenderer.send('menu:buka', { nama, x, y }),
  cekPembaruan: () => ipcRenderer.invoke('app:cek-pembaruan'),
  /* Membuka halaman pembayaran Midtrans di peramban bawaan Windows. Halaman paket TIDAK
   * membuka URL sembarangan: main.js hanya menerima https ke domain Midtrans. */
  bukaTautan: (url) => ipcRenderer.invoke('app:buka-tautan', url),
  /* Membuka folder cetakan ARKAS yang sedang dipakai, supaya user meletakkan PDF
   * di folder yang benar-benar dipindai aplikasi. */
  bukaFolderArkas: () => ipcRenderer.invoke('app:buka-folder-arkas'),
  /* Membuka folder musik milik aplikasi (%APPDATA%\BOSP\musik) di Explorer. */
  bukaFolderMusik: () => ipcRenderer.invoke('app:buka-folder-musik'),
  /* Membuka folder musik yang sedang dipilih (boleh folder mana saja). */
  bukaFolderMusikDi: (jalur) => ipcRenderer.invoke('app:buka-folder-musik', jalur),
  /* Memilih folder musik lewat dialog Explorer — user tidak perlu mengetik jalur. */
  pilihFolderMusik: () => ipcRenderer.invoke('app:pilih-folder-musik'),
  /* Cetak: halaman dirender ke PDF lalu dibuka di penampil PDF Windows (Edge), karena
   * Electron tidak punya pratinjau cetak bawaan. OPSI WAJIB diteruskan — tanpanya
   * preferCSSPageSize selalu false dan kwitansi F4 ikut tercetak A4. */
  cetakPdf: (opsi) => ipcRenderer.invoke('cetak:pdf', opsi || {}),
  /* Ctrl+P / menu "Pratinjau Cetak…" meminta halaman menjalankan alur cetak. */
  onMintaPratinjau: (cb) => ipcRenderer.on('cetak:minta-pratinjau', () => cb()),
  /* Dialog pembaruan dirender di dalam halaman (bukan kotak bawaan Windows) supaya
   * tampilannya sama dengan popup aplikasi yang lain. Halaman menerima pertanyaan,
   * menampilkannya, lalu mengirim balik indeks tombol yang dipilih. */
  onTanyaPembaruan: (cb) => ipcRenderer.on('pembaruan:tanya', (_event, data) => cb(data)),
  jawabPembaruan: (pesan) => ipcRenderer.send('pembaruan:jawab', pesan)
});

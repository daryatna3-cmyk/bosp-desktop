'use strict';

/*
 * updater.js — cek & unduh pembaruan aplikasi desktop.
 *
 * Alur (dipanggil dari menu Aplikasi → Cek Pembaruan):
 *   1. baca alamat manifest (JSON) dari %APPDATA%\BOSP\update.json  { "url": "..." }
 *      atau environment BOSP_UPDATE_URL.
 *   2. manifest berisi: { "version": "1.1.0", "url": "...exe", "sha256": "...", "notes": "..." }
 *   3. kalau versi lebih baru: unduh ke %APPDATA%\BOSP\update\BOSP-Setup-<versi>.exe
 *   4. periksa sha256; kalau beda, berkas dihapus dan dianggap gagal.
 *   5. pemanggil menanyakan "Instal sekarang?" lalu menjalankan installer dan keluar.
 *
 * Tidak memakai server pihak ketiga: cukup satu berkas JSON + satu installer yang
 * diletakkan di hosting mana pun (mis. kertas-kerja.my.id).
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

function bandingkanVersi(a, b) {
  const bersih = v => String(v || '0').trim().replace(/^v/i, '').split('-')[0].split('.').map(n => Number(n) || 0);
  const x = bersih(a);
  const y = bersih(b);
  const panjang = Math.max(x.length, y.length);
  for (let i = 0; i < panjang; i += 1) {
    const kiri = x[i] || 0;
    const kanan = y[i] || 0;
    if (kiri > kanan) return 1;
    if (kiri < kanan) return -1;
  }
  return 0;
}

/* Tautan Google Drive tidak bisa diunduh langsung; ubah ke bentuk unduhan.
 * Catatan: Drive menampilkan halaman peringatan untuk berkas besar (>100 MB),
 * sehingga installer besar sebaiknya dihosting di server sendiri. */
function normalisasiUrl(url) {
  const teks = String(url || '').trim();
  const cocok = teks.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([A-Za-z0-9_-]{10,})/);
  if (cocok) return 'https://drive.google.com/uc?export=download&confirm=t&id=' + cocok[1];
  return teks;
}

function ambilJson(url, opsi = {}) {
  const batas = opsi.timeoutMs || 15000;
  return new Promise((resolve, reject) => {
    let selesai = false;
    const gagal = err => { if (!selesai) { selesai = true; reject(err); } };
    const pustaka = String(url).startsWith('https:') ? https : http;
    const req = pustaka.get(url, { timeout: batas, headers: { 'Cache-Control': 'no-cache' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        selesai = true;
        return resolve(ambilJson(res.headers.location, opsi));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return gagal(new Error('Manifest tidak bisa diambil (HTTP ' + res.statusCode + ').'));
      }
      let isi = '';
      res.setEncoding('utf8');
      res.on('data', potong => { isi += potong; });
      res.on('end', () => {
        if (selesai) return;
        try {
          const data = JSON.parse(isi);
          selesai = true;
          resolve(data);
        } catch (e) {
          gagal(new Error('Manifest bukan JSON yang sah.'));
        }
      });
    });
    req.on('timeout', () => { req.destroy(); gagal(new Error('Waktu habis saat menghubungi server pembaruan.')); });
    req.on('error', err => gagal(new Error('Tidak bisa menghubungi server pembaruan: ' + err.message)));
  });
}

/* Galat khusus pembatalan oleh pengguna; dibedakan dari kegagalan jaringan
 * supaya pemanggil bisa menutup jendela progres tanpa pesan galat. */
function galatDibatalkan() {
  const error = new Error('Unduhan pembaruan dibatalkan.');
  error.dibatalkan = true;
  return error;
}

/* Batas DIAM, bukan batas total.

 * Dulu satu-satunya batas adalah `timeout: 120000` dan seluruh berkas harus
 * selesai di dalamnya, sementara berkas setengah jadi langsung dihapus pada
 * kegagalan pertama. Installer sekarang 220 MB: di sambungan sekolah yang
 * lambat atau tersendat, unduhan selalu berakhir "Unduhan berhenti karena waktu
 * habis" lalu diulang dari nol — persis keluhan yang muncul di laptop lain.
 *
 * Sekarang: berkas setengah jadi DIPERTAHANKAN, unduhan disambung dengan header
 * Range, dan kegagalan sambungan diulang beberapa kali sebelum menyerah.
 * Keutuhan tetap dijamin sha256 sesudahnya, jadi menyambung tidak menurunkan
 * pemeriksaan keamanan. */
const BATAS_DIAM_MS = 5 * 60 * 1000;
const PERCOBAAN_MAKS = 8;
const JEDA_ULANG_MS = [2000, 5000, 10000, 20000, 30000, 30000, 30000];

function ukuranBerkas(berkas) {
  try { return fs.statSync(berkas).size; } catch (_) { return 0; }
}

/** Galat yang pantas diulang: sambungan putus, diam terlalu lama, atau isi
 *  datang tidak utuh. Alamat yang ditolak server (HTTP 4xx selain 408/429)
 *  tidak diulang — menunggu tidak akan menolong. */
function bisaDiulang(error) {
  if (!error) return false;
  if (error.kode === 'TIDAK_BISA_DIULANG') return false;
  const teks = String(error.message || error);
  if (/waktu habis|terputus|tidak utuh|ETIMEDOUT|ECONNRESET|ECONNABORTED|EPIPE|EAI_AGAIN|socket hang up|aborted|premature/i.test(teks)) return true;
  return /HTTP (408|429|5\d\d)/.test(teks);
}

const jeda = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

function unduhSekali(url, tujuan, opsi = {}) {
  const onProgress = opsi.onProgress || (() => {});
  const signal = opsi.signal || null;
  const batasDiam = opsi.timeoutMs || BATAS_DIAM_MS;
  const mulai = Math.max(0, Number(opsi.mulai || 0) || 0);
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) return reject(galatDibatalkan());
    let selesai = false;
    let lepasAbort = () => {};
    const bersihAbort = () => { try { lepasAbort(); } catch (_) {} };
    /* `hapus` hanya true bila berkas tidak akan berguna lagi (berkas salah,
     * dibatalkan pengguna). Kegagalan sambungan membiarkan berkas setengah
     * jadi sebagai titik sambung percobaan berikutnya. */
    const gagal = (err, hapus) => {
      if (selesai) return;
      selesai = true;
      bersihAbort();
      if (hapus) { try { if (fs.existsSync(tujuan)) fs.unlinkSync(tujuan); } catch (_) {} }
      reject(err);
    };
    const header = {};
    if (mulai > 0) header.Range = 'bytes=' + mulai + '-';
    const pustaka = String(url).startsWith('https:') ? https : http;
    const req = pustaka.get(url, { timeout: batasDiam, headers: header }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        selesai = true;
        bersihAbort();
        return resolve(unduhSekali(res.headers.location, tujuan, opsi));
      }
      /* 416 = server tidak punya byte lanjutan; berkas di disk sudah sebesar
       * isi di server. Keutuhannya diputuskan sha256 sesudah ini. */
      if (res.statusCode === 416) {
        res.resume();
        selesai = true;
        bersihAbort();
        const ada = ukuranBerkas(tujuan);
        return resolve({ berkas: tujuan, bytes: ada, total: ada });
      }
      if (res.statusCode !== 200 && res.statusCode !== 206) {
        res.resume();
        const error = new Error('Berkas pembaruan tidak bisa diunduh (HTTP ' + res.statusCode + ').');
        error.kode = (res.statusCode === 408 || res.statusCode === 429) ? 'SEMENTARA' : 'TIDAK_BISA_DIULANG';
        return gagal(error, true);
      }
      /* Server mengabaikan Range (menjawab 200 walau kita minta 206): mulai
       * dari nol, jangan menempelkan isi penuh ke belakang berkas lama. */
      const disambung = res.statusCode === 206 && mulai > 0;
      const dasar = disambung ? mulai : 0;
      const panjang = Number(res.headers['content-length'] || 0);
      const total = panjang ? dasar + panjang : 0;
      let diterima = 0;
      fs.mkdirSync(path.dirname(tujuan), { recursive: true });
      const keluar = fs.createWriteStream(tujuan, { flags: disambung ? 'a' : 'w' });
      res.on('data', potong => {
        diterima += potong.length;
        const sudah = dasar + diterima;
        onProgress({ diterima: sudah, total, persen: total ? Math.min(100, Math.round((sudah / total) * 100)) : null });
      });
      res.pipe(keluar);
      keluar.on('finish', () => {
        keluar.close(() => {
          if (selesai) return;
          selesai = true;
          bersihAbort();
          resolve({ berkas: tujuan, bytes: dasar + diterima, total });
        });
      });
      keluar.on('error', (e) => gagal(e, true));
      res.on('error', (e) => gagal(e, false));
      /* Sambungan ditutup sebelum isi selesai: bukan keberhasilan. */
      res.on('aborted', () => gagal(new Error('Unduhan terputus di tengah jalan.'), false));
    });
    req.on('timeout', () => { req.destroy(); gagal(new Error('Unduhan berhenti karena waktu habis.'), false); });
    req.on('error', err => gagal(new Error('Unduhan gagal: ' + err.message), false));
    /* Tombol Batal di jendela progres memanggil AbortController.abort();
     * permintaan HTTP diputus dan berkas setengah jadi dihapus. */
    if (signal) {
      const saatBatal = () => {
        if (selesai) return;
        try { req.destroy(); } catch (_) {}
        gagal(galatDibatalkan(), true);
      };
      signal.addEventListener('abort', saatBatal);
      lepasAbort = () => signal.removeEventListener('abort', saatBatal);
    }
  });
}

/* Mengunduh dengan sambung-ulang. Berkas dipanggil ulang dari posisi terakhir
 * yang tersimpan, jadi sambungan yang putus di 80% tidak mengulang 80% pertama
 * — inilah yang dulu membuat laptop bersambungan lambat gagal terus.
 *
 * Berkas setengah jadi sengaja TIDAK dihapus saat menyerah: percobaan berikutnya
 * (baik dari tombol "Cek Pembaruan" maupun jadwal otomatis) melanjutkan dari
 * titik itu. Keutuhan akhirnya tetap diputuskan sha256 di unduhDanVerifikasi(). */
async function unduh(url, tujuan, opsi = {}) {
  let galatTerakhir = null;
  for (let percobaan = 0; percobaan < PERCOBAAN_MAKS; percobaan += 1) {
    if (opsi.signal && opsi.signal.aborted) throw galatDibatalkan();
    const mulai = ukuranBerkas(tujuan);
    try {
      const hasil = await unduhSekali(url, tujuan, { ...opsi, mulai });
      if (!hasil.total || hasil.bytes >= hasil.total) return hasil;
      throw new Error('Unduhan terputus: ' + hasil.bytes + ' dari ' + hasil.total + ' byte.');
    } catch (error) {
      if (error && error.dibatalkan) throw error;
      galatTerakhir = error;
      if (!bisaDiulang(error)) throw error;
      if (percobaan === PERCOBAAN_MAKS - 1) break;
      if (typeof opsi.onUlang === 'function') {
        try { opsi.onUlang({ percobaan: percobaan + 1, galat: error }); } catch (_) {}
      }
      await jeda(JEDA_ULANG_MS[Math.min(percobaan, JEDA_ULANG_MS.length - 1)]);
    }
  }
  throw galatTerakhir || new Error('Unduhan gagal.');
}

function sha256Berkas(berkas) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const aliran = fs.createReadStream(berkas);
    aliran.on('data', potong => hash.update(potong));
    aliran.on('end', () => resolve(hash.digest('hex')));
    aliran.on('error', reject);
  });
}

/* ---------- kanal rilis & versi minimum (item 5, 2026-12-06) ----------
 *
 * Sebelumnya semua pengguna selalu mendapat versi terbaru dan tidak ada jalan pulang.
 * Sekarang manifest boleh memuat tiga kunci tambahan:
 *
 *   "channel":  "stable" | "beta"   — kanal rilis. Aplikasi hanya menerima kanal yang
 *                                     sama dengan kanalnya sendiri. Manifest lama tanpa
 *                                     kunci ini tetap diterima (dianggap "stable"),
 *                                     supaya rilis yang sudah terlanjur terbit tidak
 *                                     mendadak tidak terbaca.
 *   "minimum":  "3.0.20"            — versi terendah yang masih boleh dipakai. Kalau
 *                                     versi terpasang di bawah ini, tawaran "Nanti"
 *                                     TIDAK berlaku: pembaruan wajib.
 *   "sebelumnya": { "version": "...", "url": "...exe", "sha256": "..." }
 *                                   — installer versi sebelumnya, untuk tombol
 *                                     "Pasang Versi Sebelumnya…". Berkasnya sudah ada
 *                                     di GitHub Releases karena kebijakan retensi
 *                                     menyimpan dua versi.
 */

const KANAL_SAH = ['stable', 'beta'];

function kanalSah(nilai, bawaan = 'stable') {
  const teks = String(nilai || '').trim().toLowerCase();
  return KANAL_SAH.includes(teks) ? teks : bawaan;
}

/* Ambil bagian "sebelumnya" dari manifest; null kalau tidak ada / tidak lengkap. */
function sebelumnyaDariManifest(manifest) {
  const isi = manifest && manifest.sebelumnya;
  if (!isi || !isi.version || !isi.url || !isi.sha256) return null;
  return {
    versi: String(isi.version),
    url: String(isi.url),
    sha256: String(isi.sha256)
  };
}

async function periksa(opsi = {}) {
  const url = opsi.url;
  if (!url) throw new Error('Alamat manifest pembaruan belum diatur.');
  const manifest = await ambilJson(url, opsi);
  if (!manifest || !manifest.version || !manifest.url) {
    throw new Error('Manifest pembaruan tidak lengkap (butuh version dan url).');
  }
  const versiSekarang = String(opsi.versiSekarang || '0.0.0');
  const kanalAplikasi = kanalSah(opsi.channel);
  const kanalManifest = kanalSah(manifest.channel);
  const minimum = manifest.minimum ? String(manifest.minimum) : null;
  const sebelumnya = sebelumnyaDariManifest(manifest);

  /* Kanal berbeda: pengguna "stable" tidak boleh ditawari "beta". Dinyatakan lewat
   * kanalCocok, bukan galat — pemanggil memutuskan (mode otomatis cukup diam). */
  const kanalCocok = kanalAplikasi === kanalManifest;

  return {
    manifest,
    versiSekarang,
    versiBaru: String(manifest.version),
    kanal: kanalManifest,
    kanalAplikasi,
    kanalCocok,
    minimum,
    /* Wajib: versi terpasang di bawah batas minimum yang masih didukung. */
    wajibPerbarui: Boolean(minimum) && bandingkanVersi(versiSekarang, minimum) < 0,
    sebelumnya,
    adaPembaruan: kanalCocok && bandingkanVersi(manifest.version, versiSekarang) > 0
  };
}

async function unduhDanVerifikasi(manifest, tujuan, opsi = {}) {
  if (!manifest.sha256) throw new Error('Manifest tidak memuat sha256; unduhan dibatalkan demi keamanan.');
  const onProgress = typeof opsi === 'function' ? opsi : (opsi.onProgress || (() => {}));
  const signal = opsi && typeof opsi === 'object' ? (opsi.signal || null) : null;
  const onTahap = opsi && typeof opsi === 'object' && typeof opsi.onTahap === 'function' ? opsi.onTahap : (() => {});
  const hasil = await unduh(normalisasiUrl(manifest.url), tujuan, { onProgress, signal });
  if (signal && signal.aborted) {
    try { fs.unlinkSync(hasil.berkas); } catch (_) {}
    throw galatDibatalkan();
  }
  onTahap('verifikasi');
  const hash = await sha256Berkas(hasil.berkas);
  if (hash.toLowerCase() !== String(manifest.sha256).toLowerCase()) {
    try { fs.unlinkSync(hasil.berkas); } catch (_) {}
    throw new Error('Berkas unduhan rusak (sha256 tidak cocok). Unduhan dibatalkan.');
  }
  return { ...hasil, sha256: hash };
}

/* Argumen resmi installer NSIS buatan electron-builder:
 *   /S            jalankan senyap, tanpa wizard
 *   --updated     tandai sebagai pembaruan → aplikasi dibuka lagi dengan --updated
 *   --force-run   paksa aplikasi dijalankan sesudah pemasangan
 *
 * --force-run inilah yang selama ini hilang. Mode /S tidak punya halaman akhir,
 * dan tanpa --force-run tidak ada satu pun jalur yang menyalakan aplikasi lagi
 * (installSection.nsh: ${if} ${isForceRun} ${andIf} ${Silent} → doStartApp).
 */
const ARGUMEN_PASANG = ['/S', '--updated', '--force-run'];

/* Bentuk berkas pembungkus pemasangan (.cmd).
 *
 * Tugasnya tiga:
 *  1. menampilkan kartu "Proses Instalasi" (lib/pasang-ui.ps1) — kartu itu harus
 *     hidup di proses lain, sebab NSIS mematikan semua proses yang .exe-nya
 *     berada di dalam folder pemasangan;
 *  2. menjalankan installer senyap dengan --force-run;
 *  3. menulis berkas penanda berisi kode keluar, yang dibaca kartu untuk
 *     berpindah ke keadaan "selesai" dan kemudian menutup diri.
 */
function susunPembungkusPasang(opsi = {}) {
  const pemasang = String(opsi.installer || '').trim();
  const aplikasi = String(opsi.exe || opsi.aplikasi || '').trim();
  if (!pemasang || !aplikasi) throw new Error('PEMBUNGKUS_BUTUH_INSTALLER_DAN_EXE');
  const skrip = String(opsi.skrip || '').trim();
  const penanda = String(opsi.penanda || '').trim();
  const log = String(opsi.log || '').trim();
  const tema = String(opsi.tema || '').trim();
  const ikonPasang = String(opsi.ikonPasang || '').trim();
  const perkiraan = Math.max(20, Number(opsi.perkiraanDetik) || 70);
  const ukuran = Math.max(0, Math.round(Number(opsi.ukuranByte) || 0));

  const garis = ['@echo off'];
  if (skrip) {
    const ps = '%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
    const arg = [
      '-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden',
      '-File "' + skrip + '"',
      '-Aplikasi "' + aplikasi + '"'
    ];
    if (penanda) arg.push('-Penanda "' + penanda + '"');
    if (tema) arg.push('-Tema "' + tema + '"');
    if (ikonPasang) arg.push('-IkonPasang "' + ikonPasang + '"');
    arg.push('-PerkiraanDetik ' + perkiraan);
    arg.push('-UkuranByte ' + ukuran);
    arg.push('-BatasDetik 1200');
    if (log) arg.push('-Log "' + log + '"');
    /* /b = tanpa jendela konsol tambahan; kartu WPF tetap tampil sendiri. */
    garis.push('start "" /b "' + ps + '" ' + arg.join(' '));
  }
  garis.push('start "" /wait "' + pemasang + '" ' + ARGUMEN_PASANG.join(' '));
  if (penanda) garis.push('> "' + penanda + '" echo %ERRORLEVEL%');
  garis.push('exit /b 0');
  return garis.join('\r\n') + '\r\n';
}

/* Alamat manifes bawaan.
 *
 * Pemasangan baru belum punya %APPDATA%\BOSP\update.json, dan tanpa berkas itu
 * menu Cek Pembaruan hanya menampilkan "Sumber pembaruan belum diatur" —
 * pengguna tidak tahu harus mengisi apa. Alamat ini dipakai sebagai isi awal
 * berkas tersebut, jadi pembaruan langsung bisa dicek sesudah pemasangan.
 */
const MANIFEST_BAWAAN = 'https://github.com/daryatna3-cmyk/bosp-desktop/releases/latest/download/latest.json';

/* Baca update.json; kalau belum ada atau tidak memuat url, tulis berkas bawaan.
 * Mengembalikan { url, dibuat, error? } — url selalu terisi supaya pengguna
 * tidak terhalang walau berkas gagal ditulis (mis. folder read-only). */
function pastikanManifest(berkas) {
  try {
    const isi = JSON.parse(fs.readFileSync(berkas, 'utf8'));
    const url = isi && isi.url ? String(isi.url).trim() : '';
    if (url) return { url, dibuat: false };
  } catch (_) {}
  try {
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    fs.writeFileSync(berkas, JSON.stringify({ url: MANIFEST_BAWAAN }, null, 2) + '\n', 'utf8');
    return { url: MANIFEST_BAWAAN, dibuat: true };
  } catch (error) {
    return { url: MANIFEST_BAWAAN, dibuat: false, error: error.message };
  }
}

module.exports = {
  normalisasiUrl,
  bandingkanVersi,
  ambilJson,
  unduh,
  sha256Berkas,
  periksa,
  kanalSah,
  sebelumnyaDariManifest,
  KANAL_SAH,
  unduhDanVerifikasi,
  susunPembungkusPasang,
  pastikanManifest,
  MANIFEST_BAWAAN,
  ARGUMEN_PASANG
};

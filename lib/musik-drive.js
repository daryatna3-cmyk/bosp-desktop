'use strict';

/*
 * musik-drive.js — pustaka lagu yang dibaca dari Google Drive.
 *
 * Kenapa jalur ini dipilih: memasukkan lagu ke installer menambah ~1,4 GB
 * (terukur: 99 berkas di dua folder). Yang dipakai bukan link share, melainkan
 * SERVICE ACCOUNT: folder tetap privat milik pemilik aplikasi, tanpa izin
 * "Anyone with the link", dan tanpa consent screen OAuth.
 *
 * Aturan privasi yang dijaga modul ini:
 *   - Tidak ada endpoint Drive yang mengubah izin/sharing. Modul ini hanya
 *     memanggil files.list dan files.get?alt=media.
 *   - Kunci service account TIDAK disimpan sebagai teks asli: dienkripsi
 *     AES-256-GCM memakai kunci perangkat yang sudah dipakai kredensial-lokal.
 *   - Token akses hanya hidup di memori proses, tidak pernah dikirim ke halaman.
 *   - Halaman hanya menerima id opak + judul. URL Drive, webViewLink, dan
 *     webContentLink tidak pernah keluar dari modul ini.
 *   - Berkas hanya bisa dialirkan kalau id-nya ada di hasil pemindaian
 *     terakhir. Jadi id sembarang tidak bisa dipakai untuk membaca Drive.
 *
 * Batas yang jujur: kunci ada di komputer yang memutar lagu. Orang yang sangat
 * teknis dan memegang mesin itu secara teori bisa mengekstraknya. Untuk menutup
 * celah itu, streaming harus dipindah ke server sendiri (di luar lingkup modul).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const appPaths = require('./app-paths');
/* Dipakai jalur Worker: laptop membawa token perangkat, bukan kunci Google.
 * Dipanggil di dalam fungsi, bukan di tingkat modul, supaya modul ini tetap
 * bisa dipakai uji tanpa sesi sekolah. */
function modulSinkron() {
  return require('./sinkron-sekolah');
}

/* Enkripsi kunci memakai kunci perangkat yang SAMA dengan kredensial-lokal
 * (%APPDATA%\BOSP\data\kunci-kredensial.bin). Logikanya diduplikasi di sini
 * dengan sengaja: mengimpor kredensial-lokal akan ikut membuka basis data
 * SQLite, padahal membaca pustaka lagu tidak ada urusannya dengan DB. */
const FILE_KUNCI_PERANGKAT = path.join(appPaths.DATA_DIR, 'kunci-kredensial.bin');

function kunciPerangkat() {
  try {
    const isi = fs.readFileSync(FILE_KUNCI_PERANGKAT);
    if (isi.length === 32) return isi;
  } catch (_) { /* belum ada, buat di bawah */ }
  fs.mkdirSync(path.dirname(FILE_KUNCI_PERANGKAT), { recursive: true });
  const baru = crypto.randomBytes(32);
  fs.writeFileSync(FILE_KUNCI_PERANGKAT, baru, { mode: 0o600 });
  return baru;
}

function enkripsi(teks) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', kunciPerangkat(), iv);
  const isi = Buffer.concat([cipher.update(String(teks), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), isi.toString('base64')].join(':');
}

function dekripsi(blob) {
  const bagian = String(blob || '').split(':');
  if (bagian.length !== 4 || bagian[0] !== 'v1') throw new Error('Format kunci tersimpan tidak dikenal.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', kunciPerangkat(), Buffer.from(bagian[1], 'base64'));
  decipher.setAuthTag(Buffer.from(bagian[2], 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(bagian[3], 'base64')), decipher.final()]).toString('utf8');
}

const EKSTENSI = new Set(['.mp3', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.wav', '.flac', '.weba']);
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const FILE_KONFIG = path.join(appPaths.DATA_DIR, 'musik-drive.json');
/* Satu folder besar tidak mungkin melebihi ini; batasnya melindungi peramban,
 * bukan kuota Drive. */
const MAKS_BERKAS = 800;
/* Halaman tidak perlu tahu perubahan folder setiap detik: 10 menit cukup, dan
 * tombol "Muat ulang" memaksa pemindaian baru. */
const UMUR_CACHE_MS = 10 * 60 * 1000;

let tokenCache = { nilai: '', kedaluwarsa: 0 };
let cache = { waktu: 0, berkas: [], folder: [], galat: '' };

/* ---------- konfigurasi ---------- */

function folderDariEnv() {
  const gabungan = [process.env.MUSIK_DRIVE_FOLDER_IDS || '', process.env.MUSIK_DRIVE_FOLDER_ID || ''].join(',');
  return gabungan.split(',').map((s) => s.trim()).filter(Boolean);
}

function bacaKonfigurasi() {
  let isi = {};
  try {
    isi = JSON.parse(fs.readFileSync(FILE_KONFIG, 'utf8'));
  } catch (_) {
    isi = {};
  }
  const envIds = folderDariEnv();
  return {
    folderIds: envIds.length ? envIds : (Array.isArray(isi.folder_ids) ? isi.folder_ids : []),
    kunci: String(isi.kunci || ''),
    clientEmail: String(isi.client_email || ''),
    projectId: String(isi.project_id || ''),
    dipasang: Boolean(isi.kunci)
  };
}

/** Simpan kunci service account (dienkripsi) + daftar folder, dari ISI kunci
 *  yang sudah diurai — bukan dari jalur berkas.
 *
 *  Dipakai jalur "kunci lewat server setelah aktivasi": perangkat yang sudah
 *  AKTIF menarik konfigurasi dari Edge Function, lalu isinya disimpan di sini
 *  dengan enkripsi perangkat seperti biasa. Tidak ada jalur kedua untuk
 *  membaca/menulis konfigurasi; `pasang()` di bawah hanya membungkus yang ini. */
function pasangDariIsi(mentah, folderIds) {
  if (!mentah || typeof mentah !== 'object') throw new Error('Kunci service account kosong.');
  if (mentah.type !== 'service_account' || !mentah.private_key || !mentah.client_email) {
    throw new Error('Berkas itu bukan kunci service account yang sah.');
  }
  const ids = (Array.isArray(folderIds) ? folderIds : String(folderIds || '').split(','))
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  if (!ids.length) throw new Error('Minimal satu Folder ID Drive harus diisi.');
  fs.mkdirSync(path.dirname(FILE_KONFIG), { recursive: true });
  const data = {
    folder_ids: ids,
    client_email: mentah.client_email,
    project_id: mentah.project_id || '',
    kunci: enkripsi(JSON.stringify(mentah)),
    dipasang_pada: new Date().toISOString(),
    sumber: 'server'
  };
  fs.writeFileSync(FILE_KONFIG, JSON.stringify(data, null, 2), { mode: 0o600 });
  tokenCache = { nilai: '', kedaluwarsa: 0 };
  cache = { waktu: 0, berkas: [], folder: [], galat: '' };
  return { ok: true, client_email: data.client_email, folder_ids: ids, file: FILE_KONFIG };
}

/** Simpan dari berkas (dipakai skrip perawatan dan uji). */
function pasang(opsi = {}) {
  const sumber = String(opsi.kunciPath || '').trim();
  if (!sumber) throw new Error('Jalur berkas kunci service account belum diisi.');
  const mentah = JSON.parse(fs.readFileSync(sumber, 'utf8'));
  const hasil = pasangDariIsi(mentah, opsi.folderIds);
  const folderIds = hasil.folder_ids;
  return { ok: true, client_email: hasil.client_email, folder_ids: folderIds, file: hasil.file };
}

function lepas() {
  try { fs.unlinkSync(FILE_KONFIG); } catch (_) { /* sudah tidak ada */ }
  tokenCache = { nilai: '', kedaluwarsa: 0 };
  cache = { waktu: 0, berkas: [], folder: [], galat: '' };
  return { ok: true };
}

/* ---------- HTTP kecil tanpa dependensi ---------- */

function permintaan(url, opsi = {}, badan = null) {
  return new Promise((selesai, gagal) => {
    const req = https.request(url, opsi, (res) => {
      let teks = '';
      res.setEncoding('utf8');
      res.on('data', (d) => { teks += d; });
      res.on('end', () => selesai({ status: res.statusCode, headers: res.headers, teks }));
    });
    req.on('error', gagal);
    req.setTimeout(30000, () => req.destroy(new Error('Koneksi ke Google Drive melebihi 30 detik.')));
    if (badan) req.write(badan);
    req.end();
  });
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function kunciServiceAccount() {
  const cfg = bacaKonfigurasi();
  if (!cfg.kunci) throw new Error('Musik Drive belum dipasang: kunci service account belum ada.');
  const mentah = JSON.parse(dekripsi(cfg.kunci));
  if (!mentah.private_key) throw new Error('Kunci service account rusak. Pasang ulang.');
  return mentah;
}

function jwt(sa) {
  const sekarang = Math.floor(Date.now() / 1000);
  const kepala = { alg: 'RS256', typ: 'JWT', kid: sa.private_key_id };
  const isi = {
    iss: sa.client_email,
    scope: SCOPE,
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: sekarang,
    exp: sekarang + 3600
  };
  const dasar = b64url(JSON.stringify(kepala)) + '.' + b64url(JSON.stringify(isi));
  const tanda = crypto.createSign('RSA-SHA256').update(dasar).sign(sa.private_key);
  return dasar + '.' + b64url(tanda);
}

async function token() {
  if (tokenCache.nilai && Date.now() < tokenCache.kedaluwarsa) return tokenCache.nilai;
  const sa = kunciServiceAccount();
  const badan = 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt(sa);
  const res = await permintaan(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(badan)
    }
  }, badan);
  let data = {};
  try { data = JSON.parse(res.teks || '{}'); } catch (_) { data = {}; }
  if (!data.access_token) {
    const pesan = data.error_description || data.error || ('HTTP ' + res.status);
    throw new Error('Google menolak kunci service account: ' + pesan);
  }
  tokenCache = {
    nilai: data.access_token,
    kedaluwarsa: Date.now() + Math.max(60, Number(data.expires_in || 3600) - 120) * 1000
  };
  return tokenCache.nilai;
}

async function drive(akses, jalur) {
  const res = await permintaan('https://www.googleapis.com/drive/v3/' + jalur, {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + akses }
  });
  let data = {};
  try { data = JSON.parse(res.teks || '{}'); } catch (_) { data = {}; }
  return { status: res.status, data };
}

/* ---------- jalur Worker (musik lewat perantara, kunci tidak di laptop) ----------
 *
 * Kalau `workerMusik` diisi di config/supabase-publik.json, seluruh akses Drive
 * pindah ke Worker: laptop hanya mengirim token perangkat, dan kunci service
 * account tetap di server. Kalau kosong, modul kembali memakai kunci lokal
 * seperti 3.1.0 — jadi tidak ada laptop yang langsung mati musiknya.
 */
function alamatWorker() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'supabase-publik.json'), 'utf8'));
    return String(cfg.workerMusik || '').trim().replace(/\/+$/, '');
  } catch (_) {
    return '';
  }
}

function modeWorker() {
  return Boolean(alamatWorker());
}

function tokenUntukWorker() {
  let data = null;
  try { data = modulSinkron().tokenPerangkat(); } catch (_) { data = null; }
  if (!data || !data.token) {
    const e = new Error('Perangkat ini belum diaktifkan. Masukkan Kode Aktivasi dulu.');
    e.kode = 'BELUM_AKTIF';
    throw e;
  }
  return data.token;
}

/** Permintaan JSON ke Worker. Selalu membawa token perangkat di header. */
function panggilWorker(jalur, opsi = {}) {
  const dasar = alamatWorker();
  if (!dasar) return Promise.reject(new Error('Alamat Worker musik belum diatur.'));
  const url = new URL(dasar + jalur);
  for (const [k, v] of Object.entries(opsi.query || {})) {
    if (v != null) url.searchParams.set(k, String(v));
  }
  const kepala = { Authorization: 'Bearer ' + tokenUntukWorker() };
  if (opsi.rentang) kepala.Range = String(opsi.rentang);
  return new Promise((selesai, gagal) => {
    const req = https.request(url, { method: 'GET', headers: kepala }, (res) => selesai({ res, url }));
    req.on('error', gagal);
    req.setTimeout(opsi.batasMs || 30000, () => req.destroy(new Error('Worker musik tidak menjawab dalam waktu wajar.')));
    req.end();
  });
}

async function workerJson(jalur, opsi = {}) {
  const { res } = await panggilWorker(jalur, opsi);
  let teks = '';
  res.setEncoding('utf8');
  await new Promise((selesai) => {
    res.on('data', (d) => { teks += d; });
    res.on('end', selesai);
    res.on('error', selesai);
  });
  let isi = {};
  try { isi = teks ? JSON.parse(teks) : {}; } catch (_) { isi = {}; }
  return { status: res.statusCode, isi };
}

/** Coba hubungi Worker sekali; dipakai tombol "Uji Sambungan". */
async function ujiSambungan() {
  if (!modeWorker()) {
    return { mode: 'lokal', ok: false, pesan: 'Alamat Worker belum diatur; musik memakai kunci lokal di komputer ini.' };
  }
  try {
    const { status, isi } = await workerJson('/status', { batasMs: 20000 });
    if (status === 200 && isi && isi.ok) {
      return { mode: 'worker', ok: true, pesan: 'Worker menjawab. Perangkat AKTIF, musik siap.', statusPerangkat: isi.status };
    }
    return { mode: 'worker', ok: false, pesan: (isi && (isi.pesan || isi.alasan)) || ('Worker menolak (HTTP ' + status + ').') };
  } catch (e) {
    return { mode: 'worker', ok: false, pesan: (e && e.message) || 'Tidak bisa menghubungi Worker.' };
  }
}

/* ---------- pemindaian ---------- */

function judulDari(nama) {
  return String(nama || '').replace(/\.[^.]+$/, '');
}

/**
 * Daftar lagu dari semua folder yang dikonfigurasi. Tidak pernah melempar:
 * kegagalan dilaporkan sebagai `galat` supaya pemutar lokal tetap jalan.
 */
async function daftarLewatWorker(opsi = {}) {
  if (!opsi.paksa && cache.waktu && Date.now() - cache.waktu < UMUR_CACHE_MS) {
    return ringkas({ clientEmail: '' }, cache.berkas, cache.folder, cache.galat, null, {
      mode: 'worker',
      kodeGalat: cache.kodeGalat || '',
      perluAktivasi: Boolean(cache.perluAktivasi)
    });
  }
  try {
    const { status, isi } = await workerJson('/daftar');
    if (status !== 200 || !isi || isi.ok === false) {
      const pesan = (isi && (isi.pesan || isi.alasan)) || ('Worker menolak (HTTP ' + status + ').');
      /* 401/403 = perangkat belum/tidak lagi berhak, bukan gangguan teknis.
       * Ini dibedakan supaya pemanggil (uji, UI) bisa membedakan "belum aktif"
       * dari "Worker sedang rusak". */
      const perluAktivasi = status === 401 || status === 403;
      const kodeGalat = (isi && isi.kodeAlasan) || (perluAktivasi ? 'PERANGKAT_TOLAK' : 'WORKER_GAGAL');
      cache = { waktu: Date.now(), berkas: [], folder: [], galat: pesan, kodeGalat, perluAktivasi };
      return {
        terpasang: true, folder: [], berkas: [], jumlah: 0, terpotong: false,
        galat: pesan, clientEmail: '', mode: 'worker', kodeGalat, perluAktivasi
      };
    }
    const berkas = Array.isArray(isi.berkas) ? isi.berkas : [];
    const folder = Array.isArray(isi.folder) ? isi.folder : [];
    const galat = String(isi.galat || '');
    const urut = berkas.slice(0, MAKS_BERKAS)
      .sort((a, b) => String(a.judul || '').localeCompare(String(b.judul || ''), 'id', { sensitivity: 'base', numeric: true }));
    cache = { waktu: Date.now(), berkas: urut, folder, galat, kodeGalat: '', perluAktivasi: false };
    return ringkas({ clientEmail: '' }, urut, folder, galat, berkas.length, {
      mode: 'worker',
      kodeGalat: '',
      perluAktivasi: false
    });
  } catch (e) {
    const pesan = (e && e.message) || 'Tidak bisa menghubungi Worker musik.';
    cache = { waktu: Date.now(), berkas: [], folder: [], galat: pesan, kodeGalat: 'WORKER_GAGAL', perluAktivasi: false };
    return {
      terpasang: true, folder: [], berkas: [], jumlah: 0, terpotong: false,
      galat: pesan, clientEmail: '', mode: 'worker', kodeGalat: 'WORKER_GAGAL', perluAktivasi: false
    };
  }
}

async function daftar(opsi = {}) {
  if (modeWorker()) return daftarLewatWorker(opsi);
  const cfg = bacaKonfigurasi();
  if (!cfg.dipasang) {
    return { terpasang: false, folder: cfg.folderIds, berkas: [], jumlah: 0, terpotong: false, galat: '' };
  }
  if (!cfg.folderIds.length) {
    return { terpasang: true, folder: [], berkas: [], jumlah: 0, terpotong: false, galat: 'Folder Drive belum ditentukan.' };
  }
  if (!opsi.paksa && cache.waktu && Date.now() - cache.waktu < UMUR_CACHE_MS) {
    return ringkas(cfg, cache.berkas, cache.folder, cache.galat);
  }
  try {
    const akses = await token();
    const berkas = [];
    const folder = [];
    const galat = [];
    for (const id of cfg.folderIds) {
      const meta = await drive(akses, `files/${encodeURIComponent(id)}?fields=id,name&supportsAllDrives=true`);
      if (meta.status !== 200) {
        galat.push(`${id}: ${(meta.data.error && meta.data.error.message) || ('HTTP ' + meta.status)}`);
        continue;
      }
      const namaFolder = meta.data.name || id;
      folder.push({ id, nama: namaFolder });
      const q = encodeURIComponent(`'${id}' in parents and trashed = false`);
      const daftarRes = await drive(akses, `files?q=${q}&fields=files(id,name,size,mimeType,modifiedTime)&pageSize=1000&orderBy=name&supportsAllDrives=true&includeItemsFromAllDrives=true`);
      if (daftarRes.status !== 200) {
        galat.push(`${namaFolder}: ${(daftarRes.data.error && daftarRes.data.error.message) || ('HTTP ' + daftarRes.status)}`);
        continue;
      }
      for (const f of daftarRes.data.files || []) {
        if (f.mimeType === 'application/vnd.google-apps.folder') continue;
        const ext = path.extname(String(f.name || '')).toLowerCase();
        if (!EKSTENSI.has(ext)) continue;
        berkas.push({
          nama: 'drive:' + f.id,
          id: f.id,
          judul: judulDari(f.name),
          ukuran: Number(f.size || 0),
          diubah: f.modifiedTime ? Date.parse(f.modifiedTime) : 0,
          folder: namaFolder,
          folderId: id
        });
      }
    }
    const urut = berkas
      .sort((a, b) => a.judul.localeCompare(b.judul, 'id', { sensitivity: 'base', numeric: true }))
      .slice(0, MAKS_BERKAS);
    cache = { waktu: Date.now(), berkas: urut, folder, galat: galat.join(' · ') };
    return ringkas(cfg, urut, folder, cache.galat, berkas.length);
  } catch (error) {
    cache = { waktu: Date.now(), berkas: [], folder: [], galat: error.message };
    return { terpasang: true, folder: [], berkas: [], jumlah: 0, terpotong: false, galat: error.message };
  }
}

function ringkas(cfg, berkas, folder, galat, total, tambahan) {
  const semua = Number.isFinite(total) ? total : berkas.length;
  return Object.assign({
    terpasang: true,
    folder,
    berkas,
    jumlah: semua,
    terpotong: semua > berkas.length,
    galat: galat || '',
    clientEmail: cfg.clientEmail
  }, tambahan || {});
}

/* ---------- aliran berkas ---------- */

/** Hanya id hasil pemindaian yang boleh dialirkan. */
function idSah(id) {
  const bersih = String(id || '').trim();
  if (!bersih || bersih.length > 200) return false;
  return cache.berkas.some((b) => b.id === bersih);
}

/**
 * Buka aliran media Drive. `rentang` diteruskan apa adanya supaya seek di
 * pemutar bekerja (206 Partial Content).
 */
async function alirkanLewatWorker(id, rentang) {
  if (!idSah(id)) {
    const e = new Error('Berkas Drive tidak ada dalam daftar terakhir.');
    e.kode = 'DRIVE_TIDAK_ADA';
    throw e;
  }
  const { res } = await panggilWorker('/alirkan', { query: { id }, rentang });
  const kode = res.statusCode;
  if (kode === 401 || kode === 403) {
    res.resume();
    const e = new Error('Worker menolak: perangkat ini belum aktif atau tokennya sudah dicabut.');
    e.kode = 'DRIVE_TOKEN';
    throw e;
  }
  if (kode !== 200 && kode !== 206) {
    res.resume();
    const e = new Error('Worker gagal mengambil berkas (HTTP ' + kode + ').');
    e.kode = 'DRIVE_GAGAL';
    throw e;
  }
  return {
    status: kode,
    tipe: res.headers['content-type'] || 'audio/mpeg',
    panjang: res.headers['content-length'],
    rentang: res.headers['content-range'],
    stream: res
  };
}

async function alirkan(id, rentang) {
  if (modeWorker()) return alirkanLewatWorker(id, rentang);
  if (!idSah(id)) {
    const e = new Error('Berkas Drive tidak ada dalam daftar terakhir.');
    e.kode = 'DRIVE_TIDAK_ADA';
    throw e;
  }
  const akses = await token();
  const url = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true';
  const kepala = { Authorization: 'Bearer ' + akses };
  if (rentang) kepala.Range = String(rentang);
  return new Promise((selesai, gagal) => {
    const req = https.request(url, { method: 'GET', headers: kepala }, (res) => {
      if (res.statusCode === 401) {
        /* Token bisa dicabut di tengah jalan; buang cache supaya permintaan
         * berikutnya mengambil token baru. */
        tokenCache = { nilai: '', kedaluwarsa: 0 };
        res.resume();
        const e = new Error('Token Drive kedaluwarsa. Coba putar ulang.');
        e.kode = 'DRIVE_TOKEN';
        gagal(e);
        return;
      }
      if (res.statusCode !== 200 && res.statusCode !== 206) {
        res.resume();
        const e = new Error('Drive menolak berkas ini (HTTP ' + res.statusCode + ').');
        e.kode = 'DRIVE_GAGAL';
        gagal(e);
        return;
      }
      selesai({
        status: res.statusCode,
        tipe: res.headers['content-type'] || 'application/octet-stream',
        panjang: res.headers['content-length'],
        rentang: res.headers['content-range'],
        stream: res
      });
    });
    req.on('error', gagal);
    req.setTimeout(60000, () => req.destroy(new Error('Aliran Drive melebihi 60 detik.')));
    req.end();
  });
}

function status() {
  const cfg = bacaKonfigurasi();
  const worker = alamatWorker();
  /* Di mode Worker, "terpasang" berarti token perangkat ada — bukan kunci
   * Google di laptop. Jadi panel tetap memberi tahu dengan benar. */
  let adaToken = false;
  if (worker) {
    try { adaToken = Boolean(modulSinkron().tokenPerangkat()); } catch (_) { adaToken = false; }
  }
  return {
    mode: worker ? 'worker' : 'lokal',
    worker,
    terpasang: worker ? adaToken : cfg.dipasang,
    folderIds: cfg.folderIds,
    clientEmail: cfg.clientEmail,
    projectId: cfg.projectId,
    berkasTersimpan: cache.berkas.length,
    dipindaiPada: cache.waktu ? new Date(cache.waktu).toISOString() : null,
    galat: cache.galat || '',
    file: FILE_KONFIG
  };
}

module.exports = {
  EKSTENSI,
  FILE_KONFIG,
  MAKS_BERKAS,
  pasang,
  pasangDariIsi,
  lepas,
  daftar,
  alirkan,
  idSah,
  status,
  bacaKonfigurasi,
  modeWorker,
  alamatWorker,
  ujiSambungan
};

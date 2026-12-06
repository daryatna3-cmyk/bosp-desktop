'use strict';

/*
 * diagnostik.js — membungkus keadaan aplikasi jadi satu paket .zip untuk penelusuran
 * masalah, dan (kalau dikonfigurasi) mengirimkannya ke server laporan.
 *
 * Item 9 (2026-12-06). Sebelumnya penelusuran masalah bergantung pada pengguna yang
 * harus menjalankan `scripts/ekspor-diagnostik.js` dari terminal — hal yang tidak
 * dilakukan guru. Logikanya karena itu dipindah ke sini supaya bisa dipakai
 * (a) skrip CLI, dan (b) menu "Kirim Laporan Masalah…" di aplikasi.
 *
 * Batasan yang dijaga:
 *   - HANYA membaca. Tidak menulis ke basis data, tidak menyentuh template, dan tidak
 *     mengubah hasil unduhan.
 *   - Tidak berisi isi BKU/BHP dan tidak berisi sandi; nilai lingkungan yang sensitif
 *     disamarkan (lihat samarkanLingkungan).
 *   - Kalau pengiriman gagal (luring / tidak dikonfigurasi), paketnya TETAP disimpan
 *     di folder laporan dan pengguna menerima kode tiket + jalur berkasnya. Tidak ada
 *     laporan yang hilang diam-diam.
 *
 * Berkas yang tidak ada di aplikasi terpasang (mis. docs/tests/tools/frozen-zone.js,
 * karena `!docs/**` tidak dipaket) dilewati dengan catatan, bukan menggagalkan paket.
 */

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const AKAR = path.resolve(__dirname, '..');

/* Kunci yang nilainya tidak boleh ikut keluar, apa pun isinya. */
const KUNCI_RAHASIA = /(secret|password|sandi|token|apikey|api_key|private|anon|service_role|kunci)/i;

/* ---------- kode tiket ---------- */

/* Kode yang bisa dibacakan lewat telepon: BOSP-20261207-K4M2. Huruf yang mudah tertukar
 * (I/1, O/0) sengaja tidak dipakai. */
const HURUF_TIKET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function kodeTiket(waktu = new Date(), acak = null) {
  const tanggal = waktu.toISOString().slice(0, 10).replace(/-/g, '');
  const bytes = acak || crypto.randomBytes(4);
  let sisa = '';
  for (let i = 0; i < 4; i += 1) sisa += HURUF_TIKET[bytes[i] % HURUF_TIKET.length];
  return 'BOSP-' + tanggal + '-' + sisa;
}

/* ---------- isi paket ---------- */

function samarkanLingkungan(env = process.env) {
  const hasil = {};
  for (const [kunci, nilai] of Object.entries(env)) {
    if (!/^BOSP_|^SUPABASE_|^NODE_ENV$|^PORT$|^ELECTRON/i.test(kunci)) continue;
    if (KUNCI_RAHASIA.test(kunci)) {
      hasil[kunci] = nilai ? '(disamarkan, ' + String(nilai).length + ' karakter)' : '(kosong)';
    } else if (/URL/i.test(kunci)) {
      /* URL tetap berguna untuk diagnosa, tapi kueri/parameternya bisa memuat kunci. */
      hasil[kunci] = String(nilai).split('?')[0];
    } else {
      hasil[kunci] = String(nilai);
    }
  }
  return hasil;
}

function ringkasBasisData() {
  const keluaran = { path: null, ukuranByte: null, tabel: null, totalBaris: null, galat: null };
  try {
    const appPaths = require('./app-paths');
    const berkas = path.join(appPaths.DATA_DIR, 'bosp.db');
    keluaran.path = berkas;
    if (fs.existsSync(berkas)) keluaran.ukuranByte = fs.statSync(berkas).size;
    const db = require('./db-local');
    const ringkas = db.tableSummary();
    keluaran.tabel = ringkas.tables;
    keluaran.totalBaris = ringkas.totalRows;
  } catch (e) {
    keluaran.galat = e.message;
  }
  return keluaran;
}

function ringkasTemplat() {
  try {
    return require('./template-registry').listTemplates();
  } catch (e) {
    return { galat: e.message };
  }
}

/* Zona beku adalah penjaga "hasil unduhan tidak berubah". Alatnya ada di docs/, yang
 * TIDAK ikut dipaket ke installer, jadi pada aplikasi terpasang pemeriksaan ini
 * dilewati dengan catatan yang jelas. */
function cekZonaBeku() {
  const alat = path.join(AKAR, 'docs', 'tests', 'tools', 'frozen-zone.js');
  if (!fs.existsSync(alat)) return 'Dilewati: docs/tests/tools/frozen-zone.js tidak ikut dipaket ke aplikasi terpasang.';
  try {
    return execFileSync(process.execPath, [alat, '--check'], { cwd: AKAR, encoding: 'utf8', timeout: 60000 });
  } catch (e) {
    /* Kode keluar ≠ 0 berarti ada yang berubah — justru itu yang perlu dilaporkan. */
    return String((e.stdout || '') + (e.stderr || '')) || ('gagal menjalankan pemeriksaan: ' + e.message);
  }
}

function versiPaket(nama) {
  try {
    return JSON.parse(fs.readFileSync(path.join(AKAR, 'node_modules', nama, 'package.json'), 'utf8')).version;
  } catch (_) {
    return null;
  }
}

function berkasPaket() {
  try {
    return JSON.parse(fs.readFileSync(path.join(AKAR, 'package.json'), 'utf8'));
  } catch (_) {
    return { name: 'bosp-pdf-mapper', version: 'tidak diketahui' };
  }
}

async function susunZip({ zonaBeku = true, waktu = new Date() } = {}) {
  const JSZip = require('jszip');
  const PAKET = berkasPaket();
  const zip = new JSZip();

  zip.file('info.json', JSON.stringify({
    aplikasi: PAKET.name,
    versi: PAKET.version,
    waktuLokal: waktu.toString(),
    waktuUtc: waktu.toISOString(),
    node: process.version,
    electron: process.versions.electron || null,
    platform: process.platform,
    arsitektur: process.arch,
    os: os.type() + ' ' + os.release(),
    memoriTotalMB: Math.round(os.totalmem() / 1048576),
    folderKerja: AKAR,
    modeDesktop: Boolean(process.versions.electron)
  }, null, 2));

  zip.file('lingkungan.json', JSON.stringify(samarkanLingkungan(), null, 2));
  zip.file('basisdata.json', JSON.stringify(ringkasBasisData(), null, 2));
  zip.file('templat.json', JSON.stringify(ringkasTemplat(), null, 2));
  zip.file('paket.json', JSON.stringify({
    electron: versiPaket('electron'),
    'electron-builder': versiPaket('electron-builder'),
    exceljs: versiPaket('exceljs'),
    'pdfjs-dist': versiPaket('pdfjs-dist'),
    jszip: versiPaket('jszip'),
    pdfmake: versiPaket('pdfmake'),
    express: versiPaket('express')
  }, null, 2));
  if (zonaBeku) zip.file('zona-beku.txt', cekZonaBeku());
  zip.file('BACA-INI.txt', [
    'Berkas ini adalah kumpulan keadaan aplikasi untuk penelusuran masalah.',
    'Tidak berisi isi BKU/BHP, tidak berisi sandi, dan tidak bisa dipakai untuk login.',
    'Nilai lingkungan yang bersifat rahasia sudah disamarkan.',
    ''
  ].join('\n'));

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

/* ---------- pengiriman ke server laporan ---------- */

function konfigurasiKirim(env = process.env) {
  const url = String(env.BOSP_LAPORAN_URL || env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
  const kunci = String(env.BOSP_LAPORAN_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = String(env.BOSP_LAPORAN_BUCKET || 'laporan-masalah').trim();
  return { url, kunci, bucket, siap: Boolean(url && kunci) };
}

/**
 * Unggah paket ke penyimpanan Supabase (kalau dikonfigurasi).
 * Tidak pernah melempar: hasilnya selalu objek { terkirim, alasan }.
 */
async function kirimKeServer({ kode, isi, konfig = konfigurasiKirim(), fetchImpl = fetch }) {
  if (!konfig.siap) return { terkirim: false, alasan: 'server laporan belum dikonfigurasi' };
  const tujuan = konfig.url + '/storage/v1/object/' + encodeURIComponent(konfig.bucket) + '/' + kode + '.zip';
  const kepala = {
    'content-type': 'application/zip',
    apikey: konfig.kunci,
    'x-upsert': 'true'
  };
  if (String(konfig.kunci).startsWith('eyJ')) kepala.authorization = 'Bearer ' + konfig.kunci;
  try {
    const res = await fetchImpl(tujuan, { method: 'POST', headers: kepala, body: isi });
    if (res.ok) return { terkirim: true, alamat: tujuan };
    const teks = await res.text().catch(() => '');
    return { terkirim: false, alasan: 'HTTP ' + res.status + (teks ? ': ' + teks.slice(0, 200) : '') };
  } catch (error) {
    return { terkirim: false, alasan: 'galat jaringan: ' + error.message };
  }
}

/* ---------- alur utama ---------- */

/**
 * Buat paket diagnostik untuk kode tiket tertentu, simpan di folder laporan, lalu coba
 * kirim. Tidak pernah melempar — hasilnya dipakai untuk memberi tahu pengguna.
 *
 * @returns {Promise<{ok:boolean, kode:string, berkas:string|null, bytes:number,
 *                    terkirim:boolean, alasan?:string, isi?}>}
 */
async function laporanMasalah(opsi = {}) {
  const waktu = opsi.waktu || new Date();
  const kode = opsi.kode || kodeTiket(waktu);
  let isi;
  try {
    isi = await susunZip({ zonaBeku: opsi.zonaBeku !== false, waktu });
  } catch (error) {
    return { ok: false, kode, berkas: null, bytes: 0, terkirim: false, alasan: 'paket gagal disusun: ' + error.message };
  }

  let folder = opsi.folder;
  if (!folder) {
    try { folder = path.join(require('./app-paths').APP_DATA_ROOT, 'laporan'); }
    catch (_) { folder = path.join(os.tmpdir(), 'bosp-laporan'); }
  }

  let berkas = null;
  try {
    fs.mkdirSync(folder, { recursive: true });
    berkas = path.join(folder, kode + '.zip');
    fs.writeFileSync(berkas, isi);
  } catch (error) {
    /* Gagal menyimpan lokal bukan alasan berhenti: kirim saja kalau bisa. */
    berkas = null;
    opsi.alasanSimpan = error.message;
  }

  const kirim = opsi.kirim === false
    ? { terkirim: false, alasan: 'pengiriman dimatikan' }
    : await kirimKeServer({
      kode,
      isi,
      konfig: opsi.konfig || konfigurasiKirim(),
      fetchImpl: opsi.fetchImpl || fetch
    });

  return {
    ok: Boolean(berkas) || kirim.terkirim,
    kode,
    berkas,
    folder,
    bytes: isi.length,
    terkirim: Boolean(kirim.terkirim),
    alasan: kirim.alasan || opsi.alasanSimpan
  };
}

module.exports = {
  kodeTiket, susunZip, samarkanLingkungan, ringkasBasisData, cekZonaBeku,
  konfigurasiKirim, kirimKeServer, laporanMasalah, AKAR, KUNCI_RAHASIA
};

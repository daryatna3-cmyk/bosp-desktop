'use strict';

/*
 * ekspor-diagnostik.js — bungkus keadaan aplikasi jadi satu berkas .zip untuk
 * penelusuran masalah (usulan no. 7).
 *
 *   node scripts/ekspor-diagnostik.js                     -> rilis\diagnostik-bosp-<versi>-<waktu>.zip
 *   node scripts/ekspor-diagnostik.js --keluaran D:\x.zip
 *
 * Isi zip (semuanya teks, tanpa isi BKU/BHP dan tanpa sandi):
 *   info.json         versi aplikasi, Node, OS, waktu, lokasi folder kerja
 *   lingkungan.json   saklar lingkungan yang relevan (nilai sensitif disamarkan)
 *   basisdata.json    jumlah baris per tabel + ukuran berkas basis data
 *   templat.json      daftar templat terdaftar & pengikatan periode
 *   zona-beku.txt     keluaran `frozen-zone.js --check` (apakah hasil unduhan utuh)
 *   paket.json        versi dependensi utama (electron, exceljs, pdfjs, jszip, ...)
 *
 * Kenapa tidak lewat server: diagnosa justru dibutuhkan ketika server tidak mau
 * menyala. Skrip ini membaca berkas & basis data langsung, tidak membuka port, dan
 * tidak mengubah apa pun (read-only).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const JSZip = require('jszip');

const ROOT = path.join(__dirname, '..');
const PAKET = require(path.join(ROOT, 'package.json'));

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

/* Kunci yang nilainya tidak boleh ikut keluar, apa pun isinya. */
const KUNCI_RAHASIA = /(secret|password|sandi|token|apikey|api_key|private|anon|service_role|kunci)/i;

function samarkanLingkungan() {
  const hasil = {};
  for (const [kunci, nilai] of Object.entries(process.env)) {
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
    const appPaths = require('../lib/app-paths');
    const berkas = path.join(appPaths.DATA_DIR, 'bosp.db');
    keluaran.path = berkas;
    if (fs.existsSync(berkas)) keluaran.ukuranByte = fs.statSync(berkas).size;
    const db = require('../lib/db-local');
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
    const registry = require('../lib/template-registry');
    return registry.listTemplates();
  } catch (e) {
    return { galat: e.message };
  }
}

function cekZonaBeku() {
  try {
    return execFileSync(process.execPath, [path.join(ROOT, 'docs', 'tests', 'tools', 'frozen-zone.js'), '--check'], {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: 60000
    });
  } catch (e) {
    /* Kode keluar ≠ 0 berarti ada yang berubah — justru itu yang perlu dilaporkan. */
    return String((e.stdout || '') + (e.stderr || '')) || ('gagal menjalankan pemeriksaan: ' + e.message);
  }
}

function versiPaket(nama) {
  try {
    return require(path.join(ROOT, 'node_modules', nama, 'package.json')).version;
  } catch (_) {
    return null;
  }
}

async function main() {
  const zip = new JSZip();
  const waktu = new Date();
  const cap = waktu.toISOString().replace(/[:.]/g, '-');

  zip.file('info.json', JSON.stringify({
    aplikasi: PAKET.name,
    versi: PAKET.version,
    waktuLokal: waktu.toString(),
    waktuUtc: waktu.toISOString(),
    node: process.version,
    platform: process.platform,
    arsitektur: process.arch,
    os: os.type() + ' ' + os.release(),
    memoriTotalMB: Math.round(os.totalmem() / 1048576),
    folderKerja: ROOT,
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
  zip.file('zona-beku.txt', cekZonaBeku());
  zip.file('BACA-INI.txt', [
    'Berkas ini adalah kumpulan keadaan aplikasi untuk penelusuran masalah.',
    'Tidak berisi isi BKU/BHP, tidak berisi sandi, dan tidak bisa dipakai untuk login.',
    'Nilai lingkungan yang bersifat rahasia sudah disamarkan.',
    ''
  ].join('\n'));

  const isi = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  const tujuan = path.resolve(arg('keluaran', path.join(ROOT, 'rilis', 'diagnostik-bosp-' + PAKET.version + '-' + cap + '.zip')));
  fs.mkdirSync(path.dirname(tujuan), { recursive: true });
  fs.writeFileSync(tujuan, isi);
  console.log('Diagnostik dibuat: ' + tujuan);
  console.log('  versi   : ' + PAKET.version);
  console.log('  ukuran  : ' + (isi.length / 1024).toFixed(1) + ' KB');
  console.log('  isi     : info, lingkungan, basisdata, templat, paket, zona-beku');
  return tujuan;
}

main().catch(e => {
  console.error('Gagal membuat diagnostik: ' + e.message);
  process.exit(1);
});

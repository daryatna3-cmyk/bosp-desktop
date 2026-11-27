'use strict';

/*
 * paket-sekolah.js — paket `.bosp` untuk sinkron satu sekolah ke kecamatan (F1).
 *
 * Beda dengan lib/bosp-file.js: bosp-file berisi SELURUH basis data untuk migrasi
 * antar komputer. Paket di sini hanya memuat data satu sekolah, satu periode:
 *   manifest.json
 *   tables/transaction_datasets.ndjson   (1–2 catatan: BKU dan/atau BHP)
 *   tables/bku.ndjson
 *   tables/bhp.ndjson
 *
 * Tabel kredensial/master SENGAJA tidak boleh ikut:
 *   users, kredensial_lokal, ikatan_perangkat, schools, kecamatan, kabupaten,
 *   bosp_periods, admin_period_settings, pro_orders.
 * Pembaca menolak berkas yang memuat salah satunya (TABEL_TERLARANG).
 */

const JSZip = require('jszip');
const { sha256, toNdjson, parseNdjson } = require('./bosp-file');

const FORMAT = 'bosp-export';
const VERSION = 1;
const KIND = 'school-sync';

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_ENTRIES = 8;
const MAX_ROWS_PER_TABLE = 50000;

const TABEL_DIIZINKAN = ['transaction_datasets', 'bku', 'bhp'];
const TABEL_DILARANG = [
  'users',
  'kredensial_lokal',
  'ikatan_perangkat',
  'schools',
  'kecamatan',
  'kabupaten',
  'bosp_periods',
  'admin_period_settings',
  'pro_orders'
];

/* Satu tipe galat dengan kode yang stabil — kode inilah yang ditampilkan UI
 * dan yang diuji gate kontrak. */
class GalatPaket extends Error {
  constructor(kode, pesan, detail) {
    super(pesan || kode);
    this.name = 'GalatPaket';
    this.kode = kode;
    this.code = kode;
    if (detail) this.detail = detail;
  }
}

function teks(nilai) {
  /* Wilayah bisa datang sebagai nama ("Purwadadi") atau objek
   * ({ id, nama }) dari listSchoolsInScope; jangan sampai manifest berisi
   * "[object Object]". */
  const isi = nilai && typeof nilai === 'object' ? (nilai.nama || nilai.name || '') : nilai;
  return String(isi == null ? '' : isi).replace(/\s+/g, ' ').trim();
}

/* Nama sekolah dibandingkan tanpa peka huruf besar/kecil dan spasi ganda. */
function normalisasiNama(nilai) {
  return teks(nilai).toUpperCase();
}

function angka(nilai, bawaan) {
  const n = Number(nilai);
  return Number.isFinite(n) ? n : bawaan;
}

function namaBerkas({ npsn, tahun, semester } = {}) {
  const n = teks(npsn);
  if (!n) throw new GalatPaket('NPSN_WAJIB', 'NPSN wajib untuk nama berkas paket.');
  const t = angka(tahun, 0);
  const s = angka(semester, 0);
  if (t < 2000 || t > 2100 || ![1, 2].includes(s)) {
    throw new GalatPaket('PERIODE_TIDAK_VALID', 'Tahun/semester tidak valid untuk nama berkas paket.');
  }
  return 'BOSP-' + n + '-' + t + '-S' + s + '.bosp';
}

function bacaPeriode(periode) {
  const sumber = periode || {};
  const tahun = angka(sumber.tahun != null ? sumber.tahun : sumber.tahun_anggaran, 0);
  const semester = angka(sumber.semester, 0);
  if (tahun < 2000 || tahun > 2100 || ![1, 2].includes(semester)) {
    throw new GalatPaket('PERIODE_TIDAK_VALID', 'Periode paket wajib berisi tahun (2000–2100) dan semester 1 atau 2.');
  }
  return { tahun, semester };
}

function daftar(rows) {
  return Array.isArray(rows) ? rows : [];
}

/*
 * tulisPaket({ school, periode, datasets, bku, bhp, uploadedAt, sourceHash, ... })
 * → { buffer, manifest, namaBerkas }
 */
async function tulisPaket(opsi = {}) {
  const school = opsi.school || {};
  const npsn = teks(school.npsn);
  if (!npsn) throw new GalatPaket('NPSN_WAJIB', 'Paket tidak bisa dibuat tanpa NPSN sekolah.');

  const periode = bacaPeriode(opsi.periode);
  const datasets = daftar(opsi.datasets);
  const bku = daftar(opsi.bku);
  const bhp = daftar(opsi.bhp);

  if (!datasets.length && !bku.length && !bhp.length) {
    throw new GalatPaket('PAKET_KOSONG', 'Belum ada data tersinkron untuk periode ini. Jalankan Sinkron dulu.');
  }
  for (const [nama, rows] of [['transaction_datasets', datasets], ['bku', bku], ['bhp', bhp]]) {
    if (rows.length > MAX_ROWS_PER_TABLE) {
      throw new GalatPaket('TERLALU_BANYAK_BARIS', 'Tabel ' + nama + ' melebihi batas ' + MAX_ROWS_PER_TABLE + ' baris.');
    }
  }

  const isi = { transaction_datasets: datasets, bku, bhp };
  const counts = {};
  const checksums = {};
  let totalRows = 0;
  const zip = new JSZip();

  for (const nama of TABEL_DIIZINKAN) {
    const ndjson = toNdjson(isi[nama]);
    counts[nama] = isi[nama].length;
    checksums[nama] = sha256(ndjson);
    totalRows += isi[nama].length;
    zip.file('tables/' + nama + '.ndjson', ndjson);
  }

  const manifest = {
    format: FORMAT,
    version: VERSION,
    kind: KIND,
    appVersion: teks(opsi.appVersion),
    createdAt: new Date().toISOString(),
    npsn,
    namaSekolah: teks(school.nama_sekolah || school.namaSekolah),
    kecamatan: teks(school.kecamatan),
    kabupaten: teks(school.kabupaten),
    periode,
    uploadedAt: teks(opsi.uploadedAt) || null,
    sourceHash: teks(opsi.sourceHash),
    parserVersion: teks(opsi.parserVersion) || 'school-sync-v1',
    counts,
    checksums,
    totalRows
  };

  zip.file('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });

  return { buffer, manifest, namaBerkas: namaBerkas({ npsn, ...periode }) };
}

function rusak(pesan, issues) {
  return new GalatPaket('BERKAS_RUSAK', pesan + (issues && issues.length ? '\n - ' + issues.join('\n - ') : ''), issues);
}

/*
 * bacaPaket(buffer, { maksByte, versiAplikasi })
 * → { manifest, tables: { transaction_datasets, bku, bhp }, ukuran }
 */
async function bacaPaket(buffer, opsi = {}) {
  const isi = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer || []);
  const maksByte = angka(opsi.maksByte, MAX_BYTES);

  if (!isi.length) throw new GalatPaket('FILE_NOT_BOSP', 'Berkas kosong.');
  if (isi.length > maksByte) {
    throw new GalatPaket('TERLALU_BESAR', 'Ukuran paket melebihi batas ' + Math.round(maksByte / 1048576) + ' MB.');
  }
  if (isi[0] !== 0x50 || isi[1] !== 0x4b) {
    throw new GalatPaket('FILE_NOT_BOSP', 'Berkas ini bukan paket .bosp (bukan arsip ZIP).');
  }

  let zip;
  try {
    zip = await JSZip.loadAsync(isi);
  } catch (_) {
    throw new GalatPaket('FILE_NOT_BOSP', 'Paket .bosp tidak dapat dibuka (ZIP rusak).');
  }

  const daftarEntri = Object.keys(zip.files).filter(nama => !zip.files[nama].dir);
  if (daftarEntri.length > MAX_ENTRIES) {
    throw new GalatPaket('TERLALU_BANYAK_ENTRI', 'Paket berisi ' + daftarEntri.length + ' berkas, batasnya ' + MAX_ENTRIES + '.');
  }

  const berkasManifest = zip.file('manifest.json');
  if (!berkasManifest) {
    throw new GalatPaket('FORMAT_TIDAK_DIKENAL', 'Bukan paket .bosp: manifest.json tidak ada.');
  }

  let manifest;
  try {
    manifest = JSON.parse(await berkasManifest.async('string'));
  } catch (_) {
    throw new GalatPaket('FORMAT_TIDAK_DIKENAL', 'manifest.json tidak dapat dibaca sebagai JSON.');
  }

  if (!manifest || manifest.format !== FORMAT) {
    throw new GalatPaket('FORMAT_TIDAK_DIKENAL', 'Format berkas tidak cocok: ' + (manifest && manifest.format));
  }
  if (angka(manifest.version, 0) > VERSION) {
    throw new GalatPaket('VERSI_TERLALU_BARU', 'Versi paket (' + manifest.version + ') lebih baru dari aplikasi ini (' + VERSION + '). Perbarui aplikasi.');
  }
  if (manifest.kind !== KIND) {
    throw new GalatPaket('KIND_TIDAK_DIDUKUNG', 'Paket jenis "' + (manifest.kind || '-') + '" bukan paket sinkron sekolah.');
  }

  /* Tabel terlarang bisa menyusup lewat nama entri ATAU lewat manifest.counts. */
  const terlarang = new Set();
  for (const nama of daftarEntri) {
    const cocok = /^tables\/(.+)\.ndjson$/.exec(nama);
    if (!cocok) continue;
    if (TABEL_DILARANG.includes(cocok[1])) terlarang.add(cocok[1]);
    else if (!TABEL_DIIZINKAN.includes(cocok[1])) terlarang.add(cocok[1]);
  }
  for (const nama of Object.keys(manifest.counts || {})) {
    if (!TABEL_DIIZINKAN.includes(nama)) terlarang.add(nama);
  }
  if (terlarang.size) {
    throw new GalatPaket('TABEL_TERLARANG', 'Paket memuat tabel yang tidak boleh dikirim: ' + [...terlarang].join(', ') + '.');
  }

  const npsn = teks(manifest.npsn);
  if (!npsn) throw rusak('manifest.json tidak mencantumkan NPSN.');
  const periode = bacaPeriode(manifest.periode);

  const tables = {};
  const issues = [];
  for (const nama of TABEL_DIIZINKAN) {
    const entri = zip.file('tables/' + nama + '.ndjson');
    const mentah = entri ? await entri.async('string') : '';
    let rows = [];
    try {
      rows = parseNdjson(mentah);
    } catch (_) {
      issues.push(nama + ': NDJSON tidak dapat dibaca');
      tables[nama] = [];
      continue;
    }
    tables[nama] = rows;

    const checksumResmi = manifest.checksums && manifest.checksums[nama];
    if (entri && checksumResmi && sha256(mentah) !== checksumResmi) {
      issues.push(nama + ': checksum tidak cocok (berkas diubah atau rusak)');
    } else if (entri && !checksumResmi) {
      issues.push(nama + ': checksum tidak tercatat di manifest');
    }
    const jumlahResmi = manifest.counts && manifest.counts[nama];
    if (jumlahResmi != null && Number(jumlahResmi) !== rows.length) {
      issues.push(nama + ': jumlah baris ' + rows.length + ', manifest ' + jumlahResmi);
    }
    if (rows.length > MAX_ROWS_PER_TABLE) {
      issues.push(nama + ': melebihi batas ' + MAX_ROWS_PER_TABLE + ' baris');
    }
  }
  if (issues.length) throw rusak('Paket .bosp tidak lolos pemeriksaan:', issues);

  if (!tables.bku.length && !tables.bhp.length) {
    throw new GalatPaket('DATASET_EMPTY', 'Paket tidak memuat satu pun baris BKU/BHP.');
  }

  return {
    manifest: { ...manifest, npsn, periode },
    tables,
    ukuran: isi.length,
    namaSekolah: normalisasiNama(manifest.namaSekolah)
  };
}

module.exports = {
  FORMAT,
  VERSION,
  KIND,
  MAX_BYTES,
  MAX_ENTRIES,
  MAX_ROWS_PER_TABLE,
  TABEL_DIIZINKAN,
  TABEL_DILARANG,
  GalatPaket,
  teks,
  normalisasiNama,
  namaBerkas,
  tulisPaket,
  bacaPaket
};

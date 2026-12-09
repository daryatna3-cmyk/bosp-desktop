'use strict';
/*
 * Frozen-zone guard untuk perbaikan bug jalur riwayat.
 *
 * Tujuan: membuktikan secara mekanis bahwa file/fungsi kritis (render tabel,
 * definisi kolom, dan seluruh jalur download/export) TIDAK tersentuh.
 *
 * Cara pakai:
 *   node docs/tests/tools/frozen-zone.js --init     (rekam baseline)
 *   node docs/tests/tools/frozen-zone.js --check    (verifikasi; exit 1 bila ada yang berubah)
 *
 * Zona beku:
 *   - files   : hash SHA256 seluruh file. File-file ini tidak boleh berubah sama sekali.
 *   - regions : potongan baris di dalam file yang MEMANG akan diedit (app.js/server.js).
 *               Potongan ini disimpan utuh di baseline, dan saat --check harus
 *               masih ditemukan byte-identik di dalam file saat ini.
 *               Metode "cari potongan" dipakai supaya pergeseran nomor baris
 *               akibat edit di tempat lain tidak menghasilkan alarm palsu.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const BASELINE_PATH = path.join(__dirname, 'frozen-zone-baseline.json');
// Ditulis lewat String.fromCharCode supaya TIDAK bergantung pada escape backslash di berkas
// (pernah terjadi: escape backslash-b tersimpan sebagai backspace sehingga pemeriksaan gagal palsu).
const LF = String.fromCharCode(10);

// ---- File yang TIDAK dibekukan byte-nya, tetapi diperiksa STRUKTURNYA (bukan identik) ----
//
// `template/current.xlsx` adalah WORKBOOK HIDUP: aplikasi menulisnya berkali-kali menurut
// desainnya (keputusan 42/72) dan berkas itu di-`.gitignore`. Menuntut hash-nya "tidak pernah
// berubah" berarti menuntut sifat yang bertentangan dengan desainnya sendiri — pemeriksaan
// "harus identik" PASTI gagal setelah pemakaian normal, penjaga selalu merah, dan peringatannya
// kehilangan makna: merahnya tampak sama entah tidak ada yang terjadi entah jalur unduhan rusak.
//
// PENTING — YANG TIDAK BERUBAH: FROZEN_REGIONS di bawah TIDAK disentuh sama sekali. Seluruh
// region jalur unduhan (3 region TERKUNCI) dan region definisi kolom/mapping/render tetap
// diperiksa byte-identik seperti sebelumnya. Memindahkan berkas ini hanya mengganti CARA
// memeriksanya, bukan menurunkan perlindungan atas KODE.
//
// BATAS JUJUR: nama sheet workbook hidup SAMA dengan template kosong (11 sheet, diperiksa
// 2026-09-24), jadi pemeriksaan ini mampu menangkap berkas HILANG, TERPOTONG, atau TERTIMPA
// berkas yang bukan xlsx — tetapi TIDAK mampu membedakan workbook hidup dari salinan template
// kosong. Itu memang di luar jangkauan pemeriksaan struktur.
const STRUCTURAL_FILES = [
  {
    path: 'template/current.xlsx',
    label: 'workbook hidup — diperiksa struktur, bukan byte',
    requiredSheets: ['DAFTAR SEKOLAH', 'KODE REKENING', 'BKU', 'BHP']
  }
];

// --- Pembaca ZIP ringan untuk memeriksa struktur .xlsx ---
// Hanya memakai `zlib` bawaan Node. ExcelJS sengaja TIDAK dipakai: ia kehabisan memori
// saat membaca workbook 8,8 MB (dicoba 2026-09-24, exit 134).
// Yang dibaca hanya daftar entri ZIP + isi `xl/workbook.xml` (kecil) untuk mengambil nama sheet.
function bacaEntriZip(buf) {
  if (buf.length < 22) throw new Error('berkas terlalu kecil untuk ZIP');
  if (!(buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 3 && buf[3] === 4)) {
    throw new Error('bukan berkas ZIP/xlsx (magic bytes salah — mungkin tertimpa berkas lain)');
  }
  const minPos = Math.max(0, buf.length - 65557);
  let eocd = -1;
  for (let i = buf.length - 22; i >= minPos; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('EOCD tidak ditemukan — berkas terpotong / tidak utuh');
  const jumlah = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);
  const entri = [];
  for (let n = 0; n < jumlah; n++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('central directory rusak pada entri ke-' + (n + 1));
    }
    const panjangNama = buf.readUInt16LE(pos + 28);
    entri.push({
      nama: buf.toString('utf8', pos + 46, pos + 46 + panjangNama),
      metode: buf.readUInt16LE(pos + 10),
      ukuranPadat: buf.readUInt32LE(pos + 20),
      offsetLokal: buf.readUInt32LE(pos + 42)
    });
    pos += 46 + panjangNama + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
  }
  return entri;
}

function bacaIsiEntri(buf, entri) {
  if (buf.readUInt32LE(entri.offsetLokal) !== 0x04034b50) throw new Error('local file header rusak');
  const mulai = entri.offsetLokal + 30
    + buf.readUInt16LE(entri.offsetLokal + 26)
    + buf.readUInt16LE(entri.offsetLokal + 28);
  const padat = buf.subarray(mulai, mulai + entri.ukuranPadat);
  if (entri.metode === 0) return padat;
  if (entri.metode === 8) return zlib.inflateRawSync(padat);
  throw new Error('metode kompresi ZIP tidak didukung: ' + entri.metode);
}

function bacaNamaSheet(abs) {
  const buf = fs.readFileSync(abs);
  const entri = bacaEntriZip(buf);
  const wbEntri = entri.find(e => e.nama === 'xl/workbook.xml');
  if (!wbEntri) throw new Error('bukan workbook xlsx: xl/workbook.xml tidak ada di dalam ZIP');
  const xml = bacaIsiEntri(buf, wbEntri).toString('utf8');
  const nama = [];
  const pola = /<sheet[^>]*name="([^"]*)"/g;
  let m;
  while ((m = pola.exec(xml)) !== null) nama.push(m[1]);
  if (!nama.length) throw new Error('tidak ada nama sheet yang terbaca dari xl/workbook.xml');
  return nama;
}

// Mengembalikan jumlah kegagalan (0 = lolos).
function checkStructural() {
  let gagal = 0;
  for (const s of STRUCTURAL_FILES) {
    const keluhan = [];
    const absBerkas = path.join(ROOT, s.path);
    /* Berkas "hidup" (template/current.xlsx) TIDAK ikut repo: ia lahir saat aplikasi
     * dipakai, dan di klon baru/CI memang belum ada. Itu bukan pelanggaran zona beku —
     * dulu pemeriksaan ini menggagalkan CI hanya karena berkas runtime belum dibuat.
     * Yang tetap dilarang: berkasnya ADA tetapi kosong, terpotong, atau kehilangan
     * sheet wajib. */
    if (!fs.existsSync(absBerkas)) {
      console.log('LEWATI struktur   ' + s.path + '  (' + s.label + ') -> belum ada di klon ini');
      continue;
    }
    try {
      const abs = absBerkas;
      if (fs.statSync(abs).size === 0) throw new Error('berkas kosong');
      const ada = bacaNamaSheet(abs);
      const kurang = s.requiredSheets.filter(n => !ada.includes(n));
      if (kurang.length) keluhan.push('sheet wajib tidak ditemukan: ' + kurang.join(', '));
    } catch (e) {
      keluhan.push(e.message);
    }
    const ok = keluhan.length === 0;
    console.log((ok ? 'OK     ' : 'GAGAL  ') + 'struktur   ' + s.path + '  (' + s.label + ')'
      + (ok ? '' : ' -> ' + keluhan.join('; ')));
    if (!ok) gagal++;
  }
  return gagal;
}

// ---- File yang tidak boleh berubah sama sekali ----
//
// DIBUKA SEKALI, 2026-12-06, atas permintaan pemilik untuk dua hal yang keduanya
// BUG di jalur unduhan (jadi syarat "buka kunci hanya bila ada bug" terpenuhi):
//
//   1. "hasil unduhan di kartu unduhan ketiga ini jadi lama membuka file excelnya …
//       setiap ditutup suka muncul popup simpan/tidak padahal tidak mengedit apapun".
//      Penyebabnya 52 tautan workbook LUAR sisa template 2017. Perbaikannya di
//      sumber: keenam template dibersihkan lewat scripts/bersihkan-template.js
//      (lib/xlsx-ringan.js). Tiga template besar ada di daftar ini, jadi hash-nya
//      berubah — wajar, bukan penyimpangan.
//
//   2. "NPSN nya tidak terisi dihasil unduhan, harusnya NPSN dikolom pertama"
//      → lib/xlsx-ops.js: kolom A tabel BKU diisi NPSN, TAPI hanya lewat penanda
//      opt-in `dependentOverrides.npsnPerBaris` yang dikirim lib/pajak-export.js
//      (jalur kartu 1). Kartu 3 dan ekspor admin tidak mengirim penanda itu,
//      jadi hasilnya tidak berubah sama sekali.
//
// BUKTI hasil unduhan lain tidak berubah (diukur 2026-12-06, lihat catatan rilis
// 3.0.20): template lama vs baru dibandingkan sel per sel — 11 sheet
// current.xlsx, 3 sheet template-bku-pajak-bhp, dan 3 template admin: 0 sel
// berbeda pada nilai maupun rumus. Satu-satunya beda rumus: BHP!C8/C9 pada
// template PAJAK, dari `[53]BKU!C8` (workbook luar) menjadi `BKU!C8` (lokal) —
// nilai tersimpannya sama, dan sesudah Excel menghitung ulang hasilnya justru
// benar (dulu mencetak cache basi "SUBANG", sekarang "Subang" sesuai BKU!C8).
//
// Template PAJAK juga DIMASUKKAN ke daftar ini: keduanya dipakai kartu 1 dan
// ternyata tidak pernah terjaga, persis celah yang membuat bug di atas lolos.
const FROZEN_FILES = [
  'lib/engine.js',
  'lib/xlsx-ops.js',
  'lib/exporter.js',
  'lib/admin-exporter.js',
  'lib/parser.js',
  'lib/sync-period-gate.js',
  'lib/transaction-dataset-contract.js',
  'lib/regional-upload-contract.js',
  'lib/lifetime-quota-contract.js',
  'public/index.html',
  'public/style.css',
  'public/account-settings.css',
  'public/periode-resolver.js',
  // 'template/current.xlsx' → DIPINDAHKAN ke STRUCTURAL_FILES di bawah: diperiksa STRUKTURNYA, bukan byte-nya.
  // Alasan: berkas ini WORKBOOK HIDUP yang ditulis aplikasi berkali-kali (keputusan 42/72) dan di-`.gitignore`,
  // sehingga tuntutan "harus identik" PASTI gagal setelah pemakaian normal (terbukti 2026-09-24).
  'template/Template Kertas Kerja BOSP.xlsx',
  'template/Template Kertas Kerja BOSP Admin Lengkap.xlsx',
  'template/Template Kertas Kerja BOSP Admin Persekolah.xlsx',
  'template/template RKAS.xlsx',
  'template/template-bku-bhp.xlsx',
  // Dua template di bawah ini dipakai unduhan card 1 ("Excel BKU, PAJAK & BHP")
  // lewat lib/pajak-export.js. Sebelumnya TIDAK terjaga sama sekali.
  'template/template-bku-pajak-bhp.xlsx',
  'template/template-bku-pajak-bhp-Admin.xlsx'
];

// ---- Potongan kritis di dalam file yang akan diedit ----
// Nomor baris DIPERBAIKI 2026-09-25 dalam DUA tahap, keduanya atas permintaan pemilik.
//
// TAHAP 1 (*"Perbaiki nomor baris region frozen-zone.js supaya --init bisa dipakai lagi"*):
// seluruh 12 region sudah bergeser — server.js +308/+318 baris, public/app.js +81…+424 —
// sehingga --init MENOLAK merekam baseline. Nomor baru dicari dengan MENELUSURI potongan
// aslinya, jadi kode yang dikunci tetap sama.
//
// TAHAP 2 (*"7 region penjaga yang labelnya tidak cocok — arahkan ulang"*): tujuh region
// ternyata mengunci potongan yang TIDAK sesuai labelnya (mis. berlabel 'updateDownloadProgress'
// tetapi berisi `regionalSchoolList`; berlabel 'payload export' tetapi berisi render sel tabel).
// Ketujuhnya kini diarahkan ulang ke kode yang BENAR-BENAR sesuai labelnya, dan setiap penanda
// dipilih dari isi kode itu sendiri (diverifikasi: ADA di dalam rentang dan muncul HANYA 1x di
// seluruh berkas). Efek samping yang menguntungkan: rute `/api/export-arkas` — yang sebelumnya
// TIDAK dikunci region mana pun — kini ikut terjaga lewat region 'export routes akun sekolah'.
//
// CATATAN: label 'payload export + header download' diubah menjadi 'payload ekspor … — isi yang
// dikirim' karena header permintaan tidak berada di blok yang berurutan (ia menyatu di dalam
// `fetch` pada region 'download: fetch, blob …'). Kalau dipaksa mencakup header, rentangnya
// harus menelan blok TAHAPAN PROGRES yang justru sengaja TIDAK dibekukan.
const FROZEN_REGIONS = [
  { path: 'public/app.js', from: 752, to: 826, label: 'definisi kolom & mapping tabel (NOWRAP_FIELDS + MODULES + SHEET_MODULES + DOC_SHEETS)', mustInclude: 'const DOC_SHEETS = new Set(' },
  { path: 'public/app.js', from: 4185, to: 4204, label: 'render sel tabel (cell renderer)', mustInclude: 'NOWRAP_FIELDS.has(f[0])' },
  // Jalur download/export sisi client dipecah menjadi tiga wilayah supaya blok
  // TAHAPAN PROGRES (indikator UI yang boleh disetel) tidak ikut beku, sementara
  // bagian yang menentukan HASIL unduhan tetap terkunci.
  { path: 'public/app.js', from: 4688, to: 4714, label: 'payload ekspor (payload / payloadArkas / payloadFull) — isi yang dikirim', mustInclude: 'function payloadArkas()' },
  { path: 'public/app.js', from: 4728, to: 4766, label: 'download: fetch, blob, nama file, lampiran (HASIL unduhan)', mustInclude: 'URL.createObjectURL(blob)' },
  { path: 'public/app.js', from: 4836, to: 4854, label: 'updateDownloadProgress: persentase ke lebar bar', mustInclude: 'function updateDownloadProgress' },
  { path: 'server.js', from: 3773, to: 3833, label: 'export routes akun sekolah (export-excel + export-arkas + export-pdf)', mustInclude: "app.post('/api/export-arkas'" },
  { path: 'server.js', from: 6050, to: 6161, label: 'export routes admin + /api/export-full', mustInclude: 'async function sendAdminExport' },

  // ---- JALUR UNDUHAN TAB UNDUH (3 card) — DIKUNCI 2026-09-12 atas permintaan pemilik ----
  //
  // Tiga card di tab UNDUH ("Excel BKU, PAJAK & BHP", "PDF BKU & BHP", "Template Lengkap")
  // dinyatakan pemilik sudah 100% jadi: "jangan sentuh jalur unduhan yang ada di tab UNDUH
  // ... kalau bisa lu lock jalur itu agar tidak ada yang menyentuhnya lagi."
  //
  // Mulai sekarang, menyentuh salah satu region ini akan MENGGAGALKAN penjaga. Kalau memang
  // perlu diubah, pemilik harus membuka kuncinya lebih dulu — dan itu hanya bila ia
  // menemukan bug di jalur ini.
  //
  // PENTING: setiap region TERKUNCI memakai `mustInclude`. Kalau nomor barisnya bergeser
  // sehingga region menunjuk kode yang SALAH, --init akan MENOLAK merekamnya. Ini ditambahkan
  // setelah kejadian nyata: perubahan kuota menggeser baris server.js sebanyak 27, dan region
  // terkunci sempat menunjuk kode yang bukan sasarannya.
  /* 2026-12-10: rentang dipersempit supaya TEPAT mulai dari rute unduhannya, bukan dari
   * ekor rute di atasnya. Rentang lama (4879-4901) memasukkan ekor `/api/sekolah/ekspor-paket`;
   * akibatnya setiap penambahan rute di atasnya — rute itu sendiri sah dan tidak menyentuh
   * unduhan — membuat penjaga MERAH dengan pesan "ISI region berubah", padahal isi
   * `/api/export-excel` byte-identik (dibuktikan region "export routes akun sekolah" yang
   * tetap OK). Dengan dipatok mulai komentar rute, penjaga hanya bergantung pada kode yang
   * memang dijaga. */
  { path: 'server.js', from: 5405, to: 5415, label: 'TERKUNCI — UNDUH card 1: /api/export-excel (Excel BKU, PAJAK & BHP)', mustInclude: "app.post('/api/export-excel'" },
  { path: 'server.js', from: 3807, to: 3820, label: 'TERKUNCI — UNDUH card 2: /api/export-pdf (PDF BKU & BHP)', mustInclude: "app.post('/api/export-pdf'" },
  // DIBUKA SEKALI, 2026-12-06, atas permintaan pemilik: "hasil unduhan di kartu unduhan
  // ketiga ini jadi lama membuka file excelnya … setiap ditutup suka muncul popup
  // simpan/tidak padahal tidak mengedit apapun". Itu BUG di jalur ini, jadi kuncinya
  // dibuka persis seperti aturan di atas. Yang ditambahkan hanya satu langkah SETELAH
  // ekspor selesai (lib/xlsx-ringan.js membuang 52 tautan workbook luar sisa template);
  // payload, perhitungan, nama berkas, dan kuota tidak berubah. Baseline direkam ulang.
  { path: 'server.js', from: 6136, to: 6161, label: 'TERKUNCI — UNDUH card 3: rute /api/admin/export-* + /api/export-full (Template Lengkap)', mustInclude: "app.post('/api/export-full'" },
  { path: 'public/app.js', from: 4816, to: 4829, label: 'TERKUNCI — UNDUH card 1 & 2: bindTopDownload + pemasangannya', mustInclude: "bindTopDownload('#dl-excel'" },
  { path: 'public/app.js', from: 5010, to: 5020, label: 'TERKUNCI — UNDUH card 3: penangan tombol dl-full', mustInclude: "$('#dl-full').addEventListener('click'" }
];

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function readNorm(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function sliceLines(text, from, to) {
  return text.split('\n').slice(from - 1, to).join('\n');
}

/* Rentang baris tempat sebuah potongan berada sekarang. Dipakai supaya laporan
 * menunjuk lokasi yang benar walau baris di atasnya bertambah/berkurang. */
function rentangBaris(text, snippet) {
  const idx = text.indexOf(snippet);
  if (idx < 0) return null;
  const dari = text.slice(0, idx).split(LF).length;
  return { dari, sampai: dari + snippet.split(LF).length - 1 };
}

function jumlahKemunculan(text, snippet) {
  return text.split(snippet).length - 1;
}

function init() {
  const files = FROZEN_FILES.map(rel => {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) throw new Error('File zona beku tidak ditemukan: ' + rel);
    return { path: rel, sha256: sha256(readNorm(abs)) };
  });

  /* Nomor baris di FROZEN_REGIONS hanya PETUNJUK, bukan kontrak. Kalau baseline lama
   * masih ada dan potongannya masih utuh, lokasinya dicari ulang sendiri supaya
   * --init tidak perlu diperbaiki manual setiap kali ada penambahan baris di atasnya
   * (sebelum ini, 12 region pernah menolak direkam hanya karena bergeser 88–966 baris). */
  let lama = null;
  if (fs.existsSync(BASELINE_PATH)) {
    try { lama = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8')); } catch (_) { lama = null; }
  }
  const potonganLama = new Map();
  for (const r of (lama && lama.regions) || []) {
    if (r && r.snippet) potonganLama.set(r.path + '\u0000' + r.label, r.snippet);
  }

  const regions = FROZEN_REGIONS.map(r => {
    const text = readNorm(path.join(ROOT, r.path));
    const snippetLama = potonganLama.get(r.path + '\u0000' + r.label);

    /* Jalur 1 (utama): potongan lama masih ada di berkas → rekam ulang di lokasi barunya. */
    if (snippetLama) {
      const n = jumlahKemunculan(text, snippetLama);
      if (n === 1) {
        const k = rentangBaris(text, snippetLama);
        return { path: r.path, from: k.dari, to: k.sampai, label: r.label, mustInclude: r.mustInclude || null, sha256: sha256(snippetLama), snippet: snippetLama };
      }
      if (n > 1) {
        throw new Error(
          'Region ambigu: ' + r.path + ' (' + r.label + ')\n' +
          '  potongan lama muncul ' + n + ' kali. Persempit regionnya lebih dulu.'
        );
      }
      /* n === 0 → kode di region ini memang berubah; jatuh ke jalur 2 di bawah. */
    }

    /* Jalur 2: rekam dari nomor baris, dan WAJIB memuat penanda — kalau tidak, yang
     * terkunci bisa kode yang salah sasaran. */
    const snippet = sliceLines(text, r.from, r.to);
    if (!snippet.trim()) throw new Error('Region kosong: ' + r.path + ' ' + r.from + '-' + r.to);
    if (r.mustInclude && !snippet.includes(r.mustInclude)) {
      const k = r.mustInclude && text.indexOf(r.mustInclude) >= 0 ? rentangBaris(text, r.mustInclude) : null;
      throw new Error(
        'Region SALAH SASARAN: ' + r.path + ' ' + r.from + '-' + r.to + ' (' + r.label + ')\n' +
        '  tidak memuat penanda wajib: ' + r.mustInclude + '\n' +
        (k ? '  penanda itu sekarang ada di baris ' + k.dari + '.\n' : '') +
        '  Perbaiki from/to lebih dulu, atau kembalikan kode region ini seperti baseline.'
      );
    }
    return { path: r.path, from: r.from, to: r.to, label: r.label, mustInclude: r.mustInclude || null, sha256: sha256(snippet), snippet };
  });

  const baseline = {
    createdAt: new Date().toISOString(),
    root: ROOT,
    files,
    regions
  };
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(baseline, null, 2), 'utf8');
  console.log('Baseline zona beku direkam: ' + files.length + ' file, ' + regions.length + ' region.');
  console.log('-> ' + BASELINE_PATH);
  return 0;
}

function check() {
  if (!fs.existsSync(BASELINE_PATH)) throw new Error('Baseline belum ada. Jalankan --init dulu.');
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  let failed = 0;

  console.log('== ZONA BEKU: FILE (harus identik) ==');
  // Berkas STRUCTURAL_FILES sengaja DILEWATI di sini: entri byte di baseline diabaikan
  // dan digantikan pemeriksaan struktur di bawah. Baseline TIDAK perlu direkam ulang.
  const structuralPaths = new Set(STRUCTURAL_FILES.map(s => s.path));
  for (const f of baseline.files) {
    if (structuralPaths.has(f.path)) continue;
    const abs = path.join(ROOT, f.path);
    if (!fs.existsSync(abs)) { console.log('GAGAL  hilang      ' + f.path); failed++; continue; }
    const ok = sha256(readNorm(abs)) === f.sha256;
    console.log((ok ? 'OK     ' : 'GAGAL  ') + 'file       ' + f.path);
    if (!ok) failed++;
  }

  console.log('');
  console.log('== ZONA BEKU: REGION (potongan harus masih utuh) ==');
  /* KONTRAK REGION = ISI, BUKAN NOMOR BARIS (dirapikan 2026-12-04).
   *
   * Sebelum ini --check juga menuntut `mustInclude` berada di dalam rentang from/to yang
   * tersimpan. Akibatnya setiap penambahan baris di atas region — hal yang wajar dan sering
   * terjadi — dilaporkan sebagai "SALAH SASARAN", padahal kode yang dijaga tidak berubah
   * sama sekali. Kejadian nyata: 12 dari 12 region merah selama berhari-hari karena bergeser
   * 88–966 baris, sehingga penjaga ini berhenti bermakna (merah terus = tidak dibaca).
   *
   * Sekarang yang diperiksa hanya SATU hal: potongan yang direkam baseline masih ada utuh
   * (byte-identik, sepanjang region) di dalam berkas. Nomor barisnya dicari ulang dan
   * ditampilkan, jadi laporan tetap menunjuk lokasi yang benar. Perlindungan atas kode
   * TIDAK berkurang: perubahan isi sekecil apa pun tetap menggagalkan pemeriksaan. */
  for (const r of baseline.regions) {
    const current = readNorm(path.join(ROOT, r.path));
    const kemunculan = jumlahKemunculan(current, r.snippet);
    const ok = kemunculan >= 1;
    const k = ok ? rentangBaris(current, r.snippet) : null;
    console.log((ok ? 'OK     ' : 'GAGAL  ') + 'region     ' + r.path
      + (k ? ':' + k.dari + '-' + k.sampai : '  (potongan hilang)')
      + '  (' + r.label + ')' + (ok && kemunculan > 1 ? '  [muncul ' + kemunculan + 'x]' : ''));
    if (!ok) {
      failed++;
      if (r.mustInclude) {
        const idx = current.indexOf(r.mustInclude);
        if (idx >= 0) {
          const kb = rentangBaris(current, r.mustInclude);
          console.log('       penanda masih ada di baris ' + kb.dari + ': ' + r.mustInclude);
          console.log('       artinya ISI region ini berubah (bukan sekadar bergeser) — periksa git diff-nya.');
          console.log('       kalau perubahannya disengaja: perbaiki from/to lalu jalankan --init.');
        } else {
          console.log('       penanda ikut hilang: ' + r.mustInclude);
        }
      }
    }
  }

  console.log('');
  console.log('');
  console.log('== ZONA BEKU: STRUKTUR (berkas hidup — bentuknya wajib utuh) ==');
  failed += checkStructural();

  console.log(failed === 0
    ? 'ZONA BEKU UTUH: tidak ada file/region kritis yang berubah.'
    : 'PERINGATAN: ' + failed + ' item zona beku berubah. Periksa sebelum lanjut.');
  return failed === 0 ? 0 : 1;
}

// --- Penjaga jalur role SEKOLAH ---
// Perbaikan hanya boleh berlaku untuk role admin. Setiap hunk perubahan di
// public/app.js / server.js harus berada di dalam blok yang di-gate oleh role
// admin/regional. Hunk yang tidak mengandung penanda gate ditandai REVIEW.
const SCHOOL_GUARD_FILES = ['server.js', 'public/app.js'];
const GATE_TOKENS = [
  'regionalViewer', 'isAdminRole', 'regionalRole', 'requireRegional',
  'isRegionalEditorUser', 'isRegionalSchoolNavigation', 'isRegionalUser',
  'ADMIN_KECAMATAN', 'ADMIN_KABUPATEN', 'SUPER_ADMIN',
  'regionalSchools', 'regionalSyncedSchools', 'regionalSelectedNpsn', 'regionalSchoolList',
  'state.currentUser.role', 'currentUser.role', 'currentUser?.role'
];

function schoolGuard() {
  let flagged = 0;
  let total = 0;
  let readErrors = 0;
  for (const file of SCHOOL_GUARD_FILES) {
    const hunks = readGitHunks(file, 8);
    if (hunks === null) {
      readErrors++;
      console.log('GAGAL  ' + file + ' — git diff tidak dapat dibaca; hasil TIDAK dapat dipercaya.');
      continue;
    }
    if (!hunks.length) { console.log('OK     ' + file + ' — tidak ada perubahan.'); continue; }

    console.log('');
    console.log('== ' + file + ' — ' + hunks.length + ' hunk ==');
    for (const h of hunks) {
      total++;
      const text = h.body.join('\n');
      const changed = h.body.filter(l => (l.startsWith('+') || l.startsWith('-')) && !l.startsWith('+++') && !l.startsWith('---'));
      if (!changed.length) continue;
      const gated = GATE_TOKENS.some(tok => text.includes(tok));
      const info = h.header.replace(/^@@\s*/, '').replace(/\s*@@.*$/, '');
      console.log((gated ? 'OK     ' : 'REVIEW ') + info + '  (' + changed.length + ' baris berubah)' + (gated ? '  [ter-gate role]' : '  [TIDAK ada penanda gate]'));
      if (!gated) {
        flagged++;
        for (const c of changed.slice(0, 4)) console.log('         ' + c.trim().slice(0, 150));
        if (changed.length > 4) console.log('         ... +' + (changed.length - 4) + ' baris lagi');
      }
    }
  }
  console.log('');
  if (readErrors) {
    console.log('PENJAGA ROLE TIDAK DAPAT DISIMPULKAN: ' + readErrors + ' file tidak dapat dibaca. Perbaiki dulu sebelum mengambil kesimpulan.');
    return 1;
  }
  console.log(flagged === 0
    ? 'PENJAGA ROLE: semua hunk (' + total + ') berada di dalam blok ter-gate role admin.'
    : 'PENJAGA ROLE: ' + flagged + ' dari ' + total + ' hunk TIDAK punya penanda gate role — WAJIB direview manual sebelum dianggap aman untuk jalur sekolah.');
  return flagged === 0 ? 0 : 1;
}

// --- Audit role: pisahkan perubahan PERFORMA (semua role) dari UI/FILTER (admin saja) ---
// Aturan yang berlaku:
//   R1. Perubahan untuk mempercepat perpindahan tab  -> berlaku SEMUA role.
//   R2. Perubahan yang menyentuh UI atau filter      -> HANYA role admin.
// Audit ini menandai hunk yang menyentuh wilayah UI/filter tetapi tidak
// di-gate oleh role admin.
const UI_REGION_MARKERS = [
  'renderRegionalSchoolPager', 'renderRegionalSchoolSelectors', 'handleRegionalSchoolSearchInput',
  'page-info', 'view-page-info', 'table-footer', 'view-table-footer',
  'regionalSelectedNpsn', 'selectedHistorySchoolName', 'selectedHistoryNpsn',
  'view-search', 'regional-school-select', 'editor-regional-school-select',
  'page-btn', 'page-ellipsis', "'#pager'", "'#view-pager'"
];

// Membaca hunk diff. Mengembalikan null bila git TIDAK dapat dibaca.
// PENTING: pemanggil WAJIB memperlakukan null sebagai KEGAGALAN, bukan "bersih".
// Memakai spawnSync tanpa shell supaya tidak bergantung pada cmd.exe
// (di Windows, execSync lewat cmd.exe bisa gagal EPERM secara acak sehingga
// audit sempat melaporkan "lulus" padahal diff-nya belum terbaca).
function readGitHunks(file, contextLines = 10) {
  // spawnSync bisa gagal sesaat (EPERM) di lingkungan tertentu, jadi dicoba
  // beberapa kali sebelum menyerah. Kalau tetap gagal, kembalikan null supaya
  // pemanggil melaporkan "tidak dapat disimpulkan" — bukan "bersih".
  let res = null;
  for (let attempt = 0; attempt < 8; attempt++) {
    res = spawnSync('git', ['diff', '-U' + contextLines, '--', file], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (!res.error && res.status === 0) break;
    const until = Date.now() + 300;
    while (Date.now() < until) { /* jeda sebelum percobaan berikutnya */ }
  }
  if (!res || res.error || res.status !== 0) return null;
  const diff = res.stdout || '';
  if (!diff.trim()) return [];
  const lines = diff.split('\n');
  const hunks = [];
  let header = '';
  let body = [];
  for (const line of lines) {
    if (line.startsWith('@@')) {
      if (header) hunks.push({ header, body });
      header = line;
      body = [];
    } else if (header) body.push(line);
  }
  if (header) hunks.push({ header, body });
  return hunks;
}

function roleAudit() {
  let perf = 0;
  let uiGated = 0;
  let uiUngated = 0;
  let readErrors = 0;

  for (const file of SCHOOL_GUARD_FILES) {
    const hunks = readGitHunks(file, 10);
    if (hunks === null) {
      readErrors++;
      console.log('GAGAL  ' + file + ' — git diff tidak dapat dibaca; hasil TIDAK dapat dipercaya.');
      continue;
    }
    if (!hunks.length) { console.log('OK     ' + file + ' — tidak ada perubahan.'); continue; }
    console.log('');
    console.log('== ' + file + ' — ' + hunks.length + ' hunk ==');
    for (const h of hunks) {
      const text = h.body.join('\n');
      const changed = h.body.filter(l => (l.startsWith('+') || l.startsWith('-')) && !l.startsWith('+++') && !l.startsWith('---'));
      if (!changed.length) continue;
      const info = h.header.replace(/^@@\s*/, '').replace(/\s*@@.*$/, '');
      const isUi = UI_REGION_MARKERS.some(m => text.includes(m));
      const gated = GATE_TOKENS.some(t => text.includes(t));
      if (!isUi) {
        perf++;
        console.log('OK     ' + info + '  (' + changed.length + ' baris)  [performa/umum — boleh SEMUA role]');
      } else if (gated) {
        uiGated++;
        console.log('OK     ' + info + '  (' + changed.length + ' baris)  [UI/FILTER — ter-gate admin]');
      } else {
        uiUngated++;
        console.log('GAGAL  ' + info + '  (' + changed.length + ' baris)  [UI/FILTER TANPA gate admin]');
        for (const c of changed.slice(0, 3)) console.log('         ' + c.trim().slice(0, 140));
      }
    }
  }

  console.log('');
  console.log('RINGKASAN: ' + perf + ' hunk performa/umum, ' + uiGated + ' hunk UI ter-gate, ' + uiUngated + ' hunk UI tanpa gate.');
  if (readErrors) {
    console.log('AUDIT ROLE TIDAK DAPAT DISIMPULKAN: ' + readErrors + ' file tidak dapat dibaca. Ini BUKAN berarti bersih.');
    return 1;
  }
  console.log(uiUngated === 0
    ? 'AUDIT ROLE LULUS: tidak ada perubahan UI/filter yang terbuka untuk role sekolah.'
    : 'AUDIT ROLE GAGAL: ' + uiUngated + ' hunk mengubah UI/filter tanpa gate role admin.');
  return uiUngated === 0 ? 0 : 1;
}

// Catatan: JANGAN pakai process.exit() di sini. Bila stdout diarahkan ke pipe,
// process.exit() dapat memotong output yang belum ter-flush sehingga hasilnya
// menyesatkan. Gunakan process.exitCode agar Node menutup stream dengan rapi.
const arg = process.argv[2];
if (arg === '--init') process.exitCode = init();
else if (arg === '--check') process.exitCode = check();
else if (arg === '--school-guard') process.exitCode = schoolGuard();
else if (arg === '--role-audit') process.exitCode = roleAudit();
else {
  console.log('Pakai: node docs/tests/tools/frozen-zone.js --init | --check | --school-guard | --role-audit');
  process.exitCode = 2;
}



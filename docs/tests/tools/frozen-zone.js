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
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const BASELINE_PATH = path.join(__dirname, 'frozen-zone-baseline.json');

// ---- File yang tidak boleh berubah sama sekali ----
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
  'template/current.xlsx',
  'template/Template Kertas Kerja BOSP.xlsx',
  'template/Template Kertas Kerja BOSP Admin Lengkap.xlsx',
  'template/Template Kertas Kerja BOSP Admin Persekolah.xlsx',
  'template/template RKAS.xlsx',
  'template/template-bku-bhp.xlsx'
];

// ---- Potongan kritis di dalam file yang akan diedit ----
const FROZEN_REGIONS = [
  { path: 'public/app.js', from: 622, to: 674, label: 'definisi kolom & mapping tabel (NOWRAP_FIELDS + MODULES + SHEET_MODULES + DOC_SHEETS)' },
  { path: 'public/app.js', from: 2145, to: 2166, label: 'render sel tabel (cell renderer)' },
  // Jalur download/export sisi client dipecah menjadi tiga wilayah supaya blok
  // TAHAPAN PROGRES (indikator UI yang boleh disetel) tidak ikut beku, sementara
  // bagian yang menentukan HASIL unduhan tetap terkunci.
  // Blok tahapan progres sengaja TIDAK dibekukan: rentang 2291-2303 pada app.js.
  { path: 'public/app.js', from: 2546, to: 2577, label: 'payload export + header download (isi yang dikirim)' },
  { path: 'public/app.js', from: 2591, to: 2632, label: 'download: fetch, blob, nama file, lampiran (HASIL unduhan)' },
  { path: 'public/app.js', from: 2680, to: 2700, label: 'updateDownloadProgress: persentase ke lebar bar' },
  { path: 'server.js', from: 2370, to: 2416, label: 'export routes akun sekolah' },
  { path: 'server.js', from: 3106, to: 3198, label: 'export routes admin + /api/export-full' },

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
  { path: 'server.js', from: 2739, to: 2760, label: 'TERKUNCI — UNDUH card 1: /api/export-excel (Excel BKU, PAJAK & BHP)', mustInclude: "app.post('/api/export-excel'" },
  { path: 'server.js', from: 2784, to: 2796, label: 'TERKUNCI — UNDUH card 2: /api/export-pdf (PDF BKU & BHP)', mustInclude: "app.post('/api/export-pdf'" },
  { path: 'server.js', from: 3692, to: 3722, label: 'TERKUNCI — UNDUH card 3: rute /api/admin/export-* + /api/export-full (Template Lengkap)', mustInclude: "app.post('/api/export-full'" },
  { path: 'public/app.js', from: 3147, to: 3160, label: 'TERKUNCI — UNDUH card 1 & 2: bindTopDownload + pemasangannya', mustInclude: "bindTopDownload('#dl-excel'" },
  { path: 'public/app.js', from: 3282, to: 3292, label: 'TERKUNCI — UNDUH card 3: penangan tombol dl-full', mustInclude: "$('#dl-full').addEventListener('click'" }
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

function init() {
  const files = FROZEN_FILES.map(rel => {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) throw new Error('File zona beku tidak ditemukan: ' + rel);
    return { path: rel, sha256: sha256(readNorm(abs)) };
  });

  const regions = FROZEN_REGIONS.map(r => {
    const text = readNorm(path.join(ROOT, r.path));
    const snippet = sliceLines(text, r.from, r.to);
    if (!snippet.trim()) throw new Error('Region kosong: ' + r.path + ' ' + r.from + '-' + r.to);
    // Pengaman salah sasaran: kalau nomor baris bergeser, region bisa menunjuk kode yang BUKAN
    // tujuannya — dan penjaga akan mengunci kode yang salah tanpa ada yang sadar. Penanda ini
    // memaksa --init berhenti dan minta nomor barisnya diperbaiki lebih dulu.
    if (r.mustInclude && !snippet.includes(r.mustInclude)) {
      throw new Error(
        'Region SALAH SASARAN: ' + r.path + ' ' + r.from + '-' + r.to + ' (' + r.label + ')\n' +
        '  tidak memuat penanda wajib: ' + r.mustInclude + '\n' +
        '  Artinya nomor barisnya sudah bergeser. Perbaiki from/to lebih dulu.'
      );
    }
    return { path: r.path, from: r.from, to: r.to, label: r.label, sha256: sha256(snippet), snippet };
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
  for (const f of baseline.files) {
    const abs = path.join(ROOT, f.path);
    if (!fs.existsSync(abs)) { console.log('GAGAL  hilang      ' + f.path); failed++; continue; }
    const ok = sha256(readNorm(abs)) === f.sha256;
    console.log((ok ? 'OK     ' : 'GAGAL  ') + 'file       ' + f.path);
    if (!ok) failed++;
  }

  console.log('');
  console.log('== ZONA BEKU: REGION (potongan harus masih utuh) ==');
  for (const r of baseline.regions) {
    const current = readNorm(path.join(ROOT, r.path));
    const occurrences = current.split(r.snippet).length - 1;
    const ok = occurrences >= 1;
    console.log((ok ? 'OK     ' : 'GAGAL  ') + 'region     ' + r.path + ':' + r.from + '-' + r.to + '  (' + r.label + ')');
    if (!ok) failed++;
  }

  console.log('');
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

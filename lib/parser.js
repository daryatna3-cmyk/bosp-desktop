/**
 * lib/parser.js — v2
 * Ekstrak teks + posisi dari PDF BKU/BHP (format aplikasi KERTAS KERJA BOSP),
 * deteksi tabel & mapping per kolom sesuai template.
 *
 * Strategi:
 *  1. Klaster item menjadi baris (toleransi kecil → pisahkan sub-baris wrap).
 *  2. Deteksi header multi-baris + baris legenda angka (pusat kolom) + celah data.
 *  3. Baris data baru dimulai saat ada TANGGAL; baris lanjutan (kode/idBarang pecahan)
 *     digabung ke baris berjalan (kode tanpa spasi).
 *  4. Lewati baris "Jumlah", footer "Halaman", berhenti di blok tanda tangan.
 *  5. Post-proses pemecahan item menempel (angka+bukti, uraian+kodeRekening, dst).
 */
'use strict';

const path = require('path');
const { pathToFileURL } = require('url');

let pdfjsCache = null;

async function getPdfjs() {
  if (!pdfjsCache) {
    pdfjsCache = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const workerPath = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
    pdfjsCache.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
  }
  return pdfjsCache;
}

/* ---------- Ekstraksi ---------- */

/* Berkas rusak/bukan PDF harus jadi galat 400 yang bisa dipahami pengguna,
 * bukan 500 "Error" mentah dari pustaka. */
function galatPdfTidakSah(error) {
  const pesan = String((error && error.message) || '');
  const galat = new Error('Berkas PDF tidak bisa dibaca (rusak, kosong, atau bukan PDF yang sah).');
  galat.code = 'PDF_INVALID';
  galat.status = 400;
  galat.sebab = pesan;
  return galat;
}

async function extractPageItems(data) {
  const pdfjs = await getPdfjs();
  let doc;
  try {
    doc = await pdfjs.getDocument({
      data, useSystemFonts: true, isEvalSupported: false, disableFontFace: true
    }).promise;
  } catch (error) {
    throw galatPdfTidakSah(error);
  }
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const items = [];
    for (const it of content.items) {
      if (typeof it.str !== 'string') continue;
      const text = it.str.trim();
      if (!text) continue;
      items.push({
        text,
        x: it.transform[4],
        y: it.transform[5],
        w: it.width || (text.length * (it.height || 8) * 0.55),
        h: it.height || 8
      });
    }
    pages.push(items);
  }
  return pages;
}

/* ---------- Klaster baris ---------- */

function medianHeight(items) {
  const hs = items.map(i => i.h).sort((a, b) => a - b);
  return hs[Math.floor(hs.length / 2)] || 8;
}

function clusterLines(items) {
  const mh = medianHeight(items);
  // toleransi cukup besar karena baseline antar item satu baris visual bisa
  // berbeda ~6pt (mis. kode rekening diletakkan lebih tinggi); pitch antar
  // baris data biasanya >= 12pt sehingga tetap terpisah
  const tol = Math.min(7, Math.max(3, mh * 0.65));
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const clusters = [];
  for (const it of sorted) {
    const last = clusters[clusters.length - 1];
    if (last && Math.abs(last.y - it.y) <= tol) last.items.push(it);
    else clusters.push({ y: it.y, items: [it] });
  }
  for (const c of clusters) {
    c.items.sort((a, b) => a.x - b.x);
    c.text = c.items.map(i => i.text).join(' ').replace(/\s+/g, ' ').trim();
  }
  return { clusters, medianH: mh };
}

/* ---------- Token kolom ---------- */

function norm(s) {
  return (s || '').toUpperCase().replace(/[.\- ]/g, '');
}

const BKU_COLS = [
  ['tanggal', 'TANGGAL'],
  ['kodeKegiatan', 'KEGIATAN'],
  ['kodeRekening', 'REKENING'],
  ['nomorBukti', 'BUKTI'],
  ['uraian', 'URAIAN'],
  ['penerimaan', 'PENERIMAAN'],
  ['pengeluaran', 'PENGELUARAN'],
  ['saldo', 'SALDO']
];

const BHP_COLS = [
  ['kdjns', 'KDJNS'],
  ['tanggal', 'TANGGAL'],
  ['kodeKegiatan', 'KEGIATAN'],
  ['kodeRekening', 'REKENING'],
  ['nomorBukti', 'BUKTI'],
  ['idBarang', 'IDBARANG'],
  ['uraian', 'URAIAN'],
  ['jumlah', 'JUMLAH'],
  ['hargaSatuan', 'HARGA'],
  ['realisasi', 'REALISASI']
];

function detectTable(text) {
  const t = norm(text);
  const hasBku = /PENERIMAAN/.test(t) && /PENGELUARAN/.test(t) && /SALDO/.test(t) && /REKENING/.test(t);
  const hasBhp = /IDBARANG/.test(t) && /REALISASI/.test(t) && /REKENING/.test(t) && /HARGA/.test(t);
  if (hasBhp) return { type: 'bhp' };
  if (hasBku) return { type: 'bku' };
  return null;
}

function tokenHits(text, colDefs) {
  const t = norm(text);
  let hits = 0;
  for (const [, token] of colDefs) {
    if (t.includes(token)) hits++;
  }
  return hits;
}

function isLegend(cluster, min = 4) {
  if (!cluster || cluster.items.length < min) return false;
  return cluster.items.every(it => /^\d{1,2}$/.test(it.text));
}

/* ---------- Batas kolom ---------- */

function mergeWords(items) {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  // gap tetap kecil: spasi antar kata dalam satu sel header 2-4pt,
  // sedangkan jarak antar kolom header >= ~8pt (lihat PDF asli BHP)
  const gap = 5;
  const words = [];
  for (const it of sorted) {
    const last = words[words.length - 1];
    if (last && it.x - last.x1 < gap) {
      last.text += ' ' + it.text;
      last.x1 = Math.max(last.x1, it.x + it.w);
    } else {
      words.push({ text: it.text, x0: it.x, x1: it.x + it.w });
    }
  }
  return words;
}

function buildColumns(headerItems, colDefs, dataItems, legendItems) {
  const words = mergeWords(headerItems);
  const cols = [];
  for (const [field, token] of colDefs) {
    const w = words.find(wd => {
      const t = norm(wd.text);
      return t === token || t.includes(token);
    });
    if (w) cols.push({ field, x0: w.x0 });
  }
  cols.sort((a, b) => a.x0 - b.x0);
  if (cols.length < 3) return null;
  if (process.env.PARSER_DEBUG) {
    console.log('[dbg-words]', words.map(w => w.text + '@' + w.x0.toFixed(1)).join(' | '));
    console.log('[dbg-rawcols]', cols.map(c => c.field + '@' + c.x0.toFixed(1)).join(' '));
  }

  // interval cakupan data (gabungan) untuk deteksi celah antar sel
  const ivs = dataItems.map(it => [it.x, it.x + it.w]).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const iv of ivs) {
    const last = merged[merged.length - 1];
    if (last && iv[0] <= last[1]) last[1] = Math.max(last[1], iv[1]);
    else merged.push([...iv]);
  }

  // pusat kolom dari legenda (jika ada & jumlahnya cocok)
  const centers = (legendItems && legendItems.items.length === cols.length)
    ? legendItems.items.map(i => i.x).sort((a, b) => a - b)
    : null;

  // celah KOSONG terlebar dalam [lo, hi]; celah yang menempel di tepi kiri (lo)
  // adalah margin kiri kolom kiri → diabaikan
  const widestGap = (lo, hi) => {
    const ins = merged.filter(g => g[1] > lo && g[0] < hi);
    let cursor = lo;
    const gaps = [];
    for (const g of ins) {
      const g0 = Math.max(g[0], lo), g1 = Math.min(g[1], hi);
      if (g0 > cursor) gaps.push([cursor, g0]);
      cursor = Math.max(cursor, g1);
    }
    if (hi > cursor) gaps.push([cursor, hi]);
    let best = null, bestW = 0;
    for (const [a, b] of gaps) {
      if (a <= lo + 2) continue; // margin kiri kolom kiri → bukan pemisah antar kolom
      if (b - a > bestW) { bestW = b - a; best = (a + b) / 2; }
    }
    return best;
  };

  const anchor = i => (centers ? centers[i] : null) ?? cols[i].x0;

  const minDataX = ivs.length ? ivs[0][0] : 0;
  const maxDataX = ivs.length ? ivs[ivs.length - 1][1] : 800;
  cols[0].x0 = Math.min(minDataX - 15, anchor(0) - 25);
  for (let i = 1; i < cols.length; i++) {
    const lo = Math.min(cols[i - 1].x0, anchor(i - 1));
    const hi = Math.max(cols[i].x0, anchor(i));
    const b = widestGap(lo, hi) ?? (lo + hi) / 2;
    cols[i - 1].x1 = b;
    cols[i].x0 = b;
    if (process.env.PARSER_DEBUG) console.log('[dbg-bound]', cols[i].field, 'lo=' + lo.toFixed(1), 'hi=' + hi.toFixed(1), '->', b.toFixed(1));
  }
  cols[cols.length - 1].x1 = Math.max(maxDataX + 25, anchor(cols.length - 1) + 60);
  return cols;
}

function assignToColumn(item, cols) {
  for (const c of cols) {
    if (item.x >= c.x0 && item.x < c.x1) return c;
  }
  let best = null, bestDist = Infinity;
  for (const c of cols) {
    const d = Math.abs(item.x - c.x0);
    if (d < bestDist) { bestDist = d; best = c; }
  }
  return best;
}

/* ---------- Parsing baris ---------- */

const CODE_FIELDS = new Set(['kodeKegiatan', 'kodeRekening', 'nomorBukti', 'kdjns']);
const DATE_RE = /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/;
const SIGNATURE_RE = /^(MENYETUJUI|KEPALA\s*SEKOLAH|BENDAHARA|PADA\s*HARI\s*INI|TERDIRI\s*DARI|SALDO\s*BUKU\s*KAS|NIP\.|KEC\.|PEMERINTAH|DINAS|TANDA\s*TANGAN)/i;
const FOOTER_RE = /(^HALAMAN|HALAMAN\s+\d+\s*DARI)/i;

function hasDateIn(cluster, cols) {
  for (const it of cluster.items) {
    const col = assignToColumn(it, cols);
    if (col && col.field === 'tanggal' && DATE_RE.test(it.text.trim())) return true;
  }
  return false;
}

// Baris "non-transaksi" (saldo/bunga/pajak) tidak memakai kode dari mapping —
// mengikuti contoh manual user; kode hanya diisi otomatis oleh aplikasi.
// Baris mengandung "Setor" (tanda merah user) juga TIDAK memakai kode kegiatan
// dan kode rekening dari mapping.
const SALDO_RE = /^Saldo\s+(?:(?:Kas\s+)?Bank|Tunai|Kas|Awal)/i;
const NONTRANS_RE = /^(Saldo\s+(?:(?:Kas\s+)?Bank|Tunai|Kas|Awal)|Bunga\s+Bank|Pajak\s+Bunga)/i;
const SETOR_RE = /(^|\s)Setor/i;

function parseSection(clusters, startIdx, cols, fieldDefs) {
  // Pass 1: unit = klaster yang memiliki TANGGAL di kolom tanggal
  const units = [];
  for (let i = startIdx; i < clusters.length; i++) {
    const c = clusters[i];
    if (detectTable(c.text)) break;
    if (FOOTER_RE.test(c.text)) continue;
    if (SIGNATURE_RE.test(c.text)) break;
    if (/^JUMLAH/i.test(c.text.trim())) continue;
    if (hasDateIn(c, cols)) units.push({ y: c.y });
  }
  if (!units.length) return [];

  // Pass 2: lampirkan SEMUA klaster (ber-tanggal maupun tidak) ke unit yang
  // tanggal-nya TERDEKAT secara y. Baris dengan uraian 3 baris kadang menaruh
  // tanggal di baris ke-2 → fragmen baris ke-1 tidak boleh menempel ke baris
  // sebelumnya.
  const attached = units.map(() => []);
  for (let i = startIdx; i < clusters.length; i++) {
    const c = clusters[i];
    if (detectTable(c.text)) break;
    if (FOOTER_RE.test(c.text)) continue;
    if (SIGNATURE_RE.test(c.text)) break;
    if (/^JUMLAH/i.test(c.text.trim())) continue;
    let best = 0, bestD = Infinity;
    for (let u = 0; u < units.length; u++) {
      const d = Math.abs(c.y - units[u].y);
      if (d < bestD) { bestD = d; best = u; }
    }
    attached[best].push(c);
  }

  // Pass 3: bangun baris (item dalam urutan y menurun = urutan dokumen)
  const rows = [];
  for (let u = 0; u < units.length; u++) {
    const row = {};
    const kodeItems = [];
    for (const c of attached[u]) {
      for (const it of c.items) {
        const col = assignToColumn(it, cols);
        if (!col) continue;
        if (CODE_FIELDS.has(col.field) || col.field === 'idBarang') {
          kodeItems.push({ field: col.field, text: it.text, y: it.y });
        } else {
          row[col.field] = (row[col.field] || '') + (row[col.field] ? ' ' : '') + it.text;
        }
      }
    }
    kodeItems.sort((a, b) => b.y - a.y || (b.x || 0) - (a.x || 0));
    for (const k of kodeItems) {
      const sep = k.field === 'idBarang' ? ' ' : '';
      row[k.field] = ((row[k.field] || '') + sep + k.text).replace(/\s+/g, ' ').trim();
    }
    for (const f of fieldDefs) {
      const fn = f[0];
      if (row[fn] !== undefined) row[fn] = row[fn].replace(/\s+/g, ' ').trim();
    }

    // pengecualian: baris saldo/bunga/pajak & baris mengandung "Setor"
    // tidak memakai kode kegiatan/kode rekening dari mapping
    const uraian = (row.uraian || '').trim();
    if (NONTRANS_RE.test(uraian) || SETOR_RE.test(uraian)) {
      row.kodeKegiatan = '';
      row.kodeRekening = '';
      row.nomorBukti = '';
      row.kdjns = '';
      row.idBarang = '';
    }
    // Saldo Bank/Tunai/Kas adalah snapshot saldo, bukan arus penerimaan.
    // Beberapa PDF mengulang saldo bulan sebelumnya pada kolom Penerimaan;
    // pindahkan angka itu ke saldo agar tidak menggandakan penerimaan/saldo awal.
    if (SALDO_RE.test(uraian)) {
      const income = String(row.penerimaan || '').trim();
      if (income && (!row.saldo || row.saldo === '0')) row.saldo = income;
      row.penerimaan = '';
      row.pengeluaran = row.pengeluaran || '';
    }
    rows.push(row);
  }

  // post-proses pemecahan item menempel
  for (const row of rows) {
    if (!row.nomorBukti) {
      for (const nf of ['saldo', 'pengeluaran', 'penerimaan', 'realisasi', 'hargaSatuan']) {
        const m = (row[nf] || '').match(/^([\d.,]+)([A-Z]{2}[A-Z0-9]*)$/);
        if (m) { row[nf] = m[1]; row.nomorBukti = m[2]; break; }
      }
    }
    if (!row.kodeRekening) {
      const m = (row.uraian || '').match(/^(.*)[-\s](\d\.\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{4})$/);
      if (m) { row.uraian = m[1].trim(); row.kodeRekening = m[2]; }
    }
    if (!row.jumlah && row.realisasi) {
      const m = row.realisasi.match(/^(\d{1,3}(?:\.\d{3})+)(\d+)$/);
      if (m) { row.realisasi = m[1]; row.jumlah = m[2]; }
    }
  }
  return rows;
}

/* ---------- Meta sekolah ---------- */

function parseMeta(clusters) {
  const meta = {};
  for (const c of clusters.slice(0, 18)) {
    const t = c.text;
    let m;
    if (!meta.namaSekolah && (m = t.match(/Nama\s*Sekolah\s*:?\s*(.+)/i))) meta.namaSekolah = m[1].trim();
    if (!meta.npsn && (m = t.match(/NPSN\s*:?\s*(\d{6,10})/i))) meta.npsn = m[1];
    if (!meta.kecamatan && (m = t.match(/Desa\s*\/\s*Kecamatan\s*:?\s*(.+)/i))) meta.kecamatan = m[1].trim();
    if (!meta.kabupaten && (m = t.match(/Kabupaten\s*\/\s*Kota\s*:?\s*(.+)/i))) meta.kabupaten = m[1].trim();
    if (!meta.provinsi && (m = t.match(/Provinsi\s*:?\s*(.+)/i))) meta.provinsi = m[1].trim();
    if (!meta.periode && (m = t.match(/BULAN\s*:\s*(\w+)\s*TAHUN\s*:\s*(\d{4})/i))) meta.periode = m[1] + ' ' + m[2];
    if (!meta.sumberDana && (m = t.match(/Sumber\s*Dana\s*:?\s*(.+)/i))) meta.sumberDana = m[1].trim();
  }
  return meta;
}

/* ---------- Fallback (PDF tanpa posisi/header) ---------- */

function fallbackParse(pages) {
  const lines = [];
  for (const items of pages) {
    const { clusters } = clusterLines(items);
    for (const c of clusters) lines.push(c.text);
  }
  const out = { bku: [], bhp: [] };
  let mode = null;
  for (const raw of lines) {
    const det = detectTable(raw);
    if (det) { mode = det.type; continue; }
    if (!mode) continue;
    if (SIGNATURE_RE.test(raw) || FOOTER_RE.test(raw)) { mode = null; continue; }
    if (/^JUMLAH/i.test(raw.trim())) continue;
    const cells = raw.split(/\s{2,}/).map(s => s.trim()).filter(Boolean);
    if (cells.length < 3) continue;
    if (mode === 'bku') {
      out.bku.push({
        tanggal: cells[0] || '', kodeKegiatan: cells[1] || '', kodeRekening: cells[2] || '',
        nomorBukti: cells[3] || '', uraian: cells[4] || '', penerimaan: cells[5] || '',
        pengeluaran: cells[6] || '', saldo: cells[7] || ''
      });
    } else {
      out.bhp.push({
        kdjns: cells[0] || '', tanggal: cells[1] || '', kodeKegiatan: cells[2] || '',
        kodeRekening: cells[3] || '', nomorBukti: cells[4] || '', idBarang: cells[5] || '',
        uraian: cells[6] || '', jumlah: cells[7] || '', hargaSatuan: cells[8] || '',
        realisasi: cells[9] || ''
      });
    }
  }
  return out;
}

/* ---------- API utama (dua pass: kolom dari agregat semua halaman) ---------- */

function arkasValue(items, min, max) {
  return items.filter(i => i.x >= min && i.x < max).map(i => i.text).join(' ').replace(/\s+/g, ' ').trim();
}

function arkasNumbers(items, min) {
  return items.filter(i => i.x >= min && /^[-\d.,]+$/.test(i.text.trim())).sort((a, b) => a.x - b.x);
}

function parseArkasDataRow(items) {
  const no = items.find(i => i.x < 60 && /^\d{1,3}(?:\.\d{1,3})?\.?$/.test(i.text));
  if (!no) return null;
  const kodeProgram = items.filter(i => i.x >= 118 && i.x < 168).map(i => i.text).join('').trim();
  const hasDetail = items.some(i => i.x >= 460 && i.x < 610);
  const rowType = hasDetail ? 'detail'
    : /^\d{2}\.$/.test(kodeProgram) ? 'group1'
    : /^\d{2}\.\d{2}\.$/.test(kodeProgram) ? 'group2'
    : /^\d{2}\.\d{2}\.\d{2}\.$/.test(kodeProgram) ? 'group3' : 'detail';
  const row = {
    noUrut: no.text.replace(/\.$/, ''),
    kodeRekening: arkasValue(items, 60, 118),
    kodeProgram,
    rowType,
    uraian: arkasValue(items, 168, 460).replace(/\s+Jumlah\s+Kepala\s+Sekolah[\s\S]*$/i, '').trim(),
    volume: arkasValue(items, 460, 500),
    satuan: arkasValue(items, 500, 545),
    tarifHarga: arkasValue(items, 545, 610),
    jumlah: '', triwulan1: '', triwulan2: '', triwulan3: '', triwulan4: ''
  };
  if (hasDetail) {
    // Pada PDF RKAS, angka dapat berdempetan tanpa spasi. Gunakan pusat
    // visual kolom sebagai batas, bukan batas lama 690 yang ikut menangkap
    // angka Triwulan 1 ke dalam kolom Jumlah.
    row.jumlah = arkasValue(items, 600, 675);
    // Batas antar kolom mengikuti titik tengah header (T1≈694, T2≈753,
    // T3≈813, T4≈872). Ini penting untuk angka panjang yang dimulai di
    // x≈734 pada Triwulan 2 dan tidak boleh ikut terbaca sebagai T1.
    row.triwulan1 = arkasValue(items, 675, 725);
    row.triwulan2 = arkasValue(items, 725, 785);
    row.triwulan3 = arkasValue(items, 785, 845);
    row.triwulan4 = arkasValue(items, 845, 940);
  } else {
    // Baris grup tidak memiliki volume/satuan/tarif; PDF menggeser lima angka
    // ke kiri: Jumlah, Triwulan 1, 2, 3, 4.
    const nums = arkasNumbers(items, 600).map(i => i.text.trim());
    [row.jumlah, row.triwulan1, row.triwulan2, row.triwulan3, row.triwulan4] = nums.slice(-5);
  }
  return row;
}

function parseArkasTotalRow(items) {
  // Row total PDF tidak memiliki nomor urut; label "Jumlah" berada di zona uraian.
  const hasNo = items.some(i => i.x < 60 && /^\d{1,3}(?:\.\d{1,3})?\.?$/.test(String(i.text || '').trim()));
  if (hasNo) return null;
  const label = items.find(i => i.x >= 168 && i.x < 460 && /^Jumlah$/i.test(String(i.text || '').trim()));
  if (!label) return null;
  const values = arkasNumbers(items, 580).map(i => i.text.trim()).slice(-5);
  if (values.length < 5) return null;
  return {
    noUrut: '', kodeRekening: '', kodeProgram: '', rowType: 'total',
    uraian: 'Jumlah', volume: '', satuan: '', tarifHarga: '',
    jumlah: values[0], triwulan1: values[1], triwulan2: values[2],
    triwulan3: values[3], triwulan4: values[4]
  };
}

function appendArkasContinuation(row, items) {
  const code = arkasValue(items, 60, 118).replace(/\s+/g, '');
  const desc = arkasValue(items, 168, 460);
  if (code && /^(?:\d|[A-Z])/.test(code) && /\.$/.test(row.kodeRekening || '')) {
    row.kodeRekening = (row.kodeRekening || '') + code;
  }
  if (desc) row.uraian = [row.uraian, desc].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

async function parseArkasPdf(buffer) {
  const data = new Uint8Array(buffer);
  const pages = await extractPageItems(data);
  const rows = [];
  let meta = {};
  for (let page = 0; page < pages.length; page++) {
    const { clusters } = clusterLines(pages[page]);
    if (!Object.keys(meta).length) {
      meta = parseMeta(clusters);
      const lines = clusters.map(c => c.text).filter(Boolean);
      const afterLabel = label => {
        const i = lines.findIndex(x => new RegExp('^' + label + '\\s*:?$', 'i').test(x.trim()));
        return i >= 0 ? (lines[i + 1] || '').replace(/^:\s*/, '').trim() : '';
      };
      meta.npsn = meta.npsn || ((lines.join(' ').match(/NPSN\s*:?\s*(\d{6,10})/i) || [])[1] || '');
      const valueAfter = label => {
        const i = lines.findIndex(x => new RegExp('^' + label + '\\s*:?$', 'i').test(x.trim()));
        if (i < 0) return '';
        return lines.slice(i + 1, i + 5).find(x => x && !/^[:.]+$/.test(x.trim()))?.replace(/^:\s*/, '').trim() || '';
      };
      const valueBetween = (label, nextLabel) => {
        const all = lines.join(' ').replace(/\s+/g, ' ');
        const m = all.match(new RegExp(label + '\\s*:?\\s*(.*?)\\s+' + nextLabel, 'i'));
        return m ? m[1].replace(/^[: ]+|[ :]+$/g, '').trim() : '';
      };
      meta.namaSekolah = meta.namaSekolah || valueAfter('Nama Sekolah') || valueBetween('Nama Sekolah', 'Alamat');
      meta.alamat = meta.alamat || valueAfter('Alamat') || valueBetween('Alamat', 'Kabupaten');
      meta.kabupaten = meta.kabupaten || valueAfter('Kabupaten') || valueBetween('Kabupaten', 'Provinsi');
      meta.provinsi = meta.provinsi || valueAfter('Provinsi') || valueBetween('Provinsi', 'Triwulan');
      meta.triwulan = meta.triwulan || ((lines.join(' ').match(/Triwulan\s*:?\s*(I\s*,\s*II\s*,\s*III\s+dan\s+IV)/i) || [])[1] || '').replace(/\s+/g, ' ');
    }
    let previous = null;
    for (const cluster of clusters) {
      const parsed = parseArkasDataRow(cluster.items);
      if (parsed) {
        parsed.page = page + 1;
        rows.push(parsed);
        previous = parsed;
        continue;
      }
      const total = parseArkasTotalRow(cluster.items);
      if (total) {
        total.page = page + 1;
        rows.push(total);
        previous = null;
        continue;
      }
      if (SIGNATURE_RE.test(cluster.text) || FOOTER_RE.test(cluster.text)) {
        previous = null;
        continue;
      }
      if (previous && cluster.items.some(i => i.x >= 60 && i.x < 460)) {
        appendArkasContinuation(previous, cluster.items);
      }
    }
  }
  return { meta, pages: pages.length, rows, parser: 'arkas-rkas-v2' };
}

async function parsePdf(buffer) {
  const data = new Uint8Array(buffer);
  const items = await extractPageItems(data);
  const out = { bku: [], bhp: [], meta: {}, pages: items.length };
  let metaFound = false;

  // Pass 1: identifikasi struktur tiap halaman + agregat data per tipe tabel
  const pageInfo = [];
  const agg = { bku: [], bhp: [] };

  for (let pi = 0; pi < items.length; pi++) {
    const pageItems = items[pi];
    const { clusters, medianH } = clusterLines(pageItems);

    if (!metaFound) {
      const m = parseMeta(clusters);
      if (m.namaSekolah || m.npsn) { out.meta = { ...out.meta, ...m }; metaFound = true; }
    }

    // cari klaster header (token terbanyak)
    let hdrIdx = -1, tableType = null, bestHits = 0;
    for (let i = 0; i < clusters.length; i++) {
      const bkuHits = tokenHits(clusters[i].text, BKU_COLS);
      const bhpHits = tokenHits(clusters[i].text, BHP_COLS);
      const hits = Math.max(bkuHits, bhpHits);
      if (hits > bestHits) { bestHits = hits; hdrIdx = i; tableType = bkuHits >= bhpHits ? 'bku' : 'bhp'; }
    }
    if (hdrIdx === -1 || bestHits < 4) {
      // Halaman lanjutan (tabel berlanjut tanpa header, hanya legenda angka di atas)
      const legIdx = clusters.slice(0, 4).findIndex(c => isLegend(c, 4));
      if (legIdx !== -1) {
        const count = clusters[legIdx].items.length;
        const type = count <= 8 ? 'bku' : 'bhp';
        const pageData = [];
        for (let i = legIdx + 1; i < clusters.length; i++) {
          if (SIGNATURE_RE.test(clusters[i].text) || FOOTER_RE.test(clusters[i].text)) break;
          if (/^JUMLAH/i.test(clusters[i].text.trim())) continue;
          pageData.push(...clusters[i].items);
        }
        agg[type].push(...pageData);
        pageInfo.push({
          type, clusters, scanEnd: legIdx + 1, headerItems: null, legend: clusters[legIdx],
          colDefs: type === 'bku' ? BKU_COLS : BHP_COLS, continuation: true
        });
        if (process.env.PARSER_DEBUG) console.log('[dbg-page] hal ' + (pi + 1) + ': halaman lanjutan ' + type + ' (legenda ' + count + ' kolom)');
      } else if (process.env.PARSER_DEBUG) {
        console.log('[dbg-page] hal ' + (pi + 1) + ': tidak ada header/legenda, bestHits=' + bestHits);
      }
      continue;
    }

    // perluas header (multi-baris), berhenti di legenda
    const headerItems = [...clusters[hdrIdx].items];
    let lastY = clusters[hdrIdx].y;
    let scanEnd = hdrIdx + 1;
    let legend = null;
    for (let i = hdrIdx + 1; i < clusters.length; i++) {
      if (isLegend(clusters[i], 4)) { legend = clusters[i]; scanEnd = i + 1; break; }
      if (Math.abs(clusters[i].y - lastY) < medianH * 2 &&
          Math.abs(clusters[i].y - clusters[hdrIdx].y) < medianH * 2.5) {
        headerItems.push(...clusters[i].items);
        lastY = clusters[i].y;
        scanEnd = i + 1;
      } else break;
    }

    headerItems.sort((a, b) => a.x - b.x);
    if (!detectTable(headerItems.map(i => i.text).join(' '))) {
      if (process.env.PARSER_DEBUG) console.log('[dbg-page] hal ' + (pi + 1) + ': merged header bukan tabel: ' + headerItems.map(i => i.text).join(' ').slice(0, 80));
      continue;
    }

    // kumpulkan item data halaman ini (untuk parsing & agregat coverage)
    const pageData = [];
    for (let i = scanEnd; i < clusters.length; i++) {
      if (detectTable(clusters[i].text)) break;
      if (SIGNATURE_RE.test(clusters[i].text) || FOOTER_RE.test(clusters[i].text)) break;
      if (/^JUMLAH/i.test(clusters[i].text.trim())) continue;
      pageData.push(...clusters[i].items);
    }
    agg[tableType].push(...pageData);
    pageInfo.push({ type: tableType, clusters, scanEnd, headerItems, legend, colDefs: tableType === 'bku' ? BKU_COLS : BHP_COLS });
  }

  // Pass 2: bangun kolom per tipe dari AGREGAT data semua halaman
  const colsByType = {};
  for (const type of ['bku', 'bhp']) {
    const first = pageInfo.find(p => p.type === type && p.headerItems);
    if (!first) continue;
    const cols = buildColumns(first.headerItems, first.colDefs, agg[type], first.legend);
    if (cols) colsByType[type] = cols;
    if (process.env.PARSER_DEBUG) {
      console.log('[dbg-cols]', type, cols ? cols.map(c => c.field + '@' + c.x0.toFixed(1) + '-' + c.x1.toFixed(1)).join(' ') : 'NULL');
      console.log('[dbg-agg]', type, 'items:', agg[type].length);
    }
  }

  // Pass 3: parse baris per halaman dengan kolom tipe tersebut
  for (const info of pageInfo) {
    const cols = colsByType[info.type];
    if (!cols) continue;
    const rows = parseSection(info.clusters, info.scanEnd, cols, info.colDefs);
    if (process.env.PARSER_DEBUG) console.log('[dbg-page] hal: rows=' + rows.length);
    out[info.type].push(...rows);
  }

  if (out.bku.length === 0 && out.bhp.length === 0) {
    const fb = fallbackParse(items);
    out.bku = fb.bku;
    out.bhp = fb.bhp;
    out.fallback = true;
  }
  return out;
}

module.exports = { parsePdf, parseArkasPdf };

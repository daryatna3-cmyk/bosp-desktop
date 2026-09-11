'use strict';
/*
 * Pembaca rekening koran bank (format BJB) untuk berkas PDF DIGITAL dari bank.
 *
 * Aturan pengambilan saldo (sudah diuji terhadap berkas nyata):
 *   Saldo akhir periode = saldo pada TRANSAKSI TERAKHIR di BULAN PENUTUP
 *   periode yang diminta.
 *
 * Dua hal yang sengaja TIDAK dipakai:
 *   1. Baris ringkasan "Saldo Akhir" di dasar berkas. Bank bisa mencetak sampai
 *      tanggal hari itu (mis. Januari s/d September) padahal periode yang
 *      diminta cuma Semester I -> saldo penutup berkas bukan jawabannya.
 *      Baris itu hanya dibaca sebagai diagnostik.
 *   2. Tanggal akhir periode sebagai kunci pencarian baris. Kuncinya adalah
 *      BULAN penutup periode, bukan tanggalnya.
 *
 * Berkas hasil SCAN ditolak. Tanpa lapisan teks, angka tidak bisa dipercaya:
 * pada uji berkas scan, ditemukan baris hilang dan tahun terbaca 2036.
 *
 * Modul ini sengaja berdiri sendiri (tidak menambah ke lib/parser.js yang
 * merupakan zona beku).
 */

const { pathToFileURL } = require('url');

/* Minimum karakter teks supaya sebuah berkas dianggap punya lapisan teks. */
const MIN_TEXT_CHARS = 300;

const MON = {
  jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7,
  agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12
};
const MON_NAME = [
  '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

/* Nominal. Menerima gaya bank (26,560,500.00) maupun gaya OCR lain (16.767.400,00),
 * termasuk nilai tanpa pemisah ribuan seperti 0.00. */
const AMT = /\(?\d{1,3}(?:[.,]\d{3})*[.,]\d{2}\)?/g;
const AMT_TEST = /\(?\d{1,3}(?:[.,]\d{3})*[.,]\d{2}\)?/;
/* Tanggal tidak di-anchor: pada berkas nyata tanggal bisa menempel ke teks lain
 * ("091un2026", "29 May 2026" dengan noise di depan). */
const DATE_ANY = /(\d{1,2})\s*(jan|feb|mar|apr|may|mei|jun|jul|aug|agu|okt|oct|nov|dec|des|sep)[a-z]*\.?\s*,?\s*(\d{4})/gi;
/* Baris kaki halaman, bukan transaksi. */
const FOOTER = /tanggal\s*(data|cetak)|dicetak\s*oleh|no\s*rekening|cabang\s*:|jenis\s*:/i;
/* Identitas pemilik rekening. Di berkas BJB, baris pertama kaki halaman berbentuk
 * "Nama : 20232932 SDN KO  Cabang : 0189-KCP KALIJATI" — NPSN mendahului nama sekolah.
 * Nama sekolahnya terpotong lebar kolom, jadi yang dipakai untuk mencocokkan adalah NPSN. */
const IDENTITAS = /nama\s*:\s*(\d{6,12})\s*([\s\S]*?)(?=\s*(?:cabang|no\s*rekening|jenis|alamat)\s*:|$)/i;

/* ---------- primitif ---------- */

function parseAmount(token) {
  const negatif = /^\(/.test(token);
  const text = String(token).replace(/[()]/g, '');
  // Pemisah desimal = pemisah terakhir yang diikuti tepat dua digit.
  // Sisanya adalah pemisah ribuan.
  const match = /^(.*)[.,](\d{2})$/.exec(text);
  if (!match) return null;
  const value = Number(match[1].replace(/[.,]/g, '') + '.' + match[2]);
  if (!Number.isFinite(value)) return null;
  return negatif ? -value : value;
}

function findDate(text) {
  DATE_ANY.lastIndex = 0;
  let match;
  while ((match = DATE_ANY.exec(text))) {
    const month = MON[match[2].toLowerCase().slice(0, 3)];
    if (month) return { day: Number(match[1]), month, year: Number(match[3]) };
  }
  return null;
}

function findDates(text) {
  const out = [];
  DATE_ANY.lastIndex = 0;
  let match;
  while ((match = DATE_ANY.exec(text))) {
    const month = MON[match[2].toLowerCase().slice(0, 3)];
    if (month) out.push({ day: Number(match[1]), month, year: Number(match[3]) });
  }
  return out;
}

/* ---------- ekstraksi teks berposisi ---------- */

let pdfjsCache = null;
async function getPdfjs() {
  if (!pdfjsCache) {
    const mod = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const workerPath = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
    mod.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
    pdfjsCache = mod;
  }
  return pdfjsCache;
}

async function pageLines(buffer) {
  const pdfjs = await getPdfjs();
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false, disableFontFace: true
  }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    const items = [];
    for (const item of content.items) {
      if (typeof item.str !== 'string') continue;
      const text = item.str.trim();
      if (!text) continue;
      items.push({ text, x: item.transform[4], y: item.transform[5] });
    }
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    let current = null;
    for (const item of items) {
      if (current && Math.abs(current.y - item.y) <= 6) current.items.push(item);
      else { current = { y: item.y, items: [item] }; lines.push(current); }
      current.items.sort((a, b) => a.x - b.x);
    }
    pages.push(lines.map(line => ({
      page: pageNumber,
      y: line.y,
      text: line.items.map(i => i.text).join(' ').replace(/\s+/g, ' ').trim()
    })));
  }
  return pages;
}

/* ---------- baris -> transaksi ---------- */

function rowsFromLines(lines) {
  const rows = [];
  for (let index = 0; index < lines.length; index++) {
    const text = lines[index].text;
    if (FOOTER.test(text)) continue;
    const tanggal = findDate(text);
    if (!tanggal) continue;

    // Nominal bisa ada di baris yang sama, atau di baris berikutnya
    // (sel keterangan memakan beberapa baris). Berhenti di baris bertanggal berikutnya.
    let saldo = null;
    const sendiri = text.match(AMT);
    if (sendiri && sendiri.length) {
      saldo = parseAmount(sendiri[sendiri.length - 1]);
    } else {
      for (let next = index + 1; next < Math.min(index + 12, lines.length); next++) {
        const candidate = lines[next].text;
        if (FOOTER.test(candidate) || findDate(candidate)) break;
        const found = candidate.match(AMT);
        if (found && found.length) { saldo = parseAmount(found[found.length - 1]); break; }
      }
    }
    rows.push({ ...tanggal, saldo, raw: text, page: lines[index].page });
  }
  return rows;
}

/* ---------- bacaan tambahan (diagnostik) ---------- */

/* "Tanggal Data : 01 Jan 2026 s.d 30 Jun 2026" -> cakupan berkas. */
function readTanggalData(lines) {
  const line = lines.find(item => /tanggal\s*data/i.test(item.text));
  if (!line) return null;
  const dates = findDates(line.text);
  if (!dates.length) return null;
  return { mulai: dates[0], akhir: dates[dates.length - 1], text: line.text };
}

/* Pemilik berkas menurut isi rekening koran. null bila NPSN tidak ditemukan. */
function readIdentitas(lines) {
  for (const line of lines) {
    const match = IDENTITAS.exec(line.text);
    if (!match) continue;
    return {
      npsn: match[1],
      namaSingkat: String(match[2] || '').replace(/\s+/g, ' ').trim(),
      text: line.text
    };
  }
  return null;
}

/* Baris ringkasan "Saldo Akhir <angka>" di dasar berkas. HANYA untuk diagnostik. */
function readBottomSummary(lines) {
  let found = null;
  for (const line of lines) {
    if (FOOTER.test(line.text)) continue;
    if (!/saldo\s*akhir/i.test(line.text)) continue;
    if (findDate(line.text)) continue;
    const amounts = line.text.match(AMT);
    if (amounts && amounts.length) found = { nilai: parseAmount(amounts[amounts.length - 1]), text: line.text };
  }
  return found;
}

/* ---------- API ---------- */

async function readStatement(buffer) {
  const pages = await pageLines(buffer);
  const lines = pages.flat();
  const textChars = lines.map(line => line.text).join('\n').replace(/\s+/g, '').length;

  if (textChars < MIN_TEXT_CHARS) {
    return {
      ok: false,
      code: 'BANK_STATEMENT_SCAN_UNREADABLE',
      digital: false,
      pages: pages.length,
      textChars,
      rows: []
    };
  }

  const rows = rowsFromLines(lines);
  if (!rows.length) {
    return {
      ok: false,
      code: 'BANK_STATEMENT_UNRECOGNIZED',
      digital: true,
      pages: pages.length,
      textChars,
      rows: []
    };
  }

  // Kelengkapan: jumlah baris bertanggal vs baris yang saldonya terbaca.
  // Selisih di sini berarti ada baris hilang -> jawaban bisa salah tanpa terlihat.
  let bertanggal = 0;
  for (const line of lines) {
    if (FOOTER.test(line.text)) continue;
    if (findDate(line.text)) bertanggal++;
  }

  return {
    ok: true,
    code: 'BANK_STATEMENT_OK',
    digital: true,
    pages: pages.length,
    textChars,
    rows,
    kelengkapan: { bertanggal, jadiTransaksi: rows.length, bersaldo: rows.filter(r => r.saldo !== null).length },
    identitas: readIdentitas(lines),
    tanggalData: readTanggalData(lines),
    ringkasanBawah: readBottomSummary(lines)
  };
}

/*
 * Inti aturan. `bulan` adalah bulan penutup periode yang diminta.
 * Baris ringkasan bawah tidak pernah ikut dihitung di sini.
 */
function saldoAkhirPeriode(rows, bulan, tahun) {
  const cocok = (rows || []).filter(row => row.month === bulan && row.year === tahun && row.saldo !== null);
  if (!cocok.length) {
    return { status: 'TIDAK_ADA_TRANSAKSI', saldo: null, jumlah: 0, terakhir: null };
  }
  const terakhir = cocok[cocok.length - 1];
  return { status: 'OK', saldo: terakhir.saldo, jumlah: cocok.length, terakhir };
}

/* Bulan penutup dari akhir periode yang diminta. */
function bulanPenutup(akhir) {
  if (!(akhir instanceof Date) || Number.isNaN(akhir.getTime())) return null;
  return { bulan: akhir.getMonth() + 1, tahun: akhir.getFullYear() };
}

module.exports = {
  readStatement,
  readIdentitas,
  saldoAkhirPeriode,
  bulanPenutup,
  MON_NAME,
  MIN_TEXT_CHARS
};

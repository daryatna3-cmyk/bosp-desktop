/**
 * lib/engine.js — Mesin komputasi Kertas Kerja BOSP.
 *
 * Meniru perilaku formula template Excel:
 *   BKU (sumber) → RO (SUMIFS per kode rekening) → Rekap_Semester I → REKAP BELANJA
 *   → BA REKON → LAM BA REKON → SPTJM
 *
 * Output: overrides = { sheetName: { "row:col": nilaiTerhitung } }
 * Server menggabungkan overrides ini ke hasil viewSheet (nilai cache template
 * yang lama diganti nilai terhitung dari BKU aktif).
 */
'use strict';

const path = require('path');
const { viewSheet } = require('./xlsx-ops');
const periodeResolver = require('../public/periode-resolver');

const TEMPLATE_PATH = path.join(__dirname, '..', 'template', 'Template Kertas Kerja BOSP.xlsx');
const CURRENT_PATH = path.join(__dirname, '..', 'template', 'current.xlsx');

const MONTHS = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const SATUAN = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];

function angkaKata(n) {
  if (n <= 0 || n > 999999999) return '';
  if (n < 12) return SATUAN[n];
  if (n < 20) return SATUAN[n - 10] + ' Belas';
  if (n < 100) {
    const p = Math.floor(n / 10), s = n % 10;
    return SATUAN[p] + ' Puluh' + (s ? ' ' + SATUAN[s] : '');
  }
  if (n < 1000) {
    const p = Math.floor(n / 100), s = n % 100;
    return (p === 1 ? 'Seratus' : SATUAN[p] + ' Ratus') + (s ? ' ' + angkaKata(s) : '');
  }
  const p = Math.floor(n / 1000), s = n % 1000;
  return (p === 1 ? 'Seribu' : angkaKata(p) + ' Ribu') + (s ? ' ' + angkaKata(s) : '');
}

function toNum(v) {
  if (v === null || v === undefined || v === '') return 0;
  const s = String(v).trim();
  if (/^-?[\d.,]+$/.test(s)) {
    let neg = false;
    let t = s;
    if (t.startsWith('-')) { neg = true; t = t.slice(1); }
    let n;
    if (t.includes(',')) {
      const parts = t.split(',');
      n = parseFloat(parts[0].replace(/\./g, '') + '.' + parts[1]);
    } else {
      n = parseFloat(t.replace(/\./g, '')); // titik = pemisah ribuan
    }
    return isNaN(n) ? 0 : (neg ? -n : n);
  }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function cellV(rows, r, c) {
  const row = (rows || []).find(x => x.r === r);
  if (!row) return '';
  const cell = (row.cells || []).find(x => x.c === c);
  return cell && cell.v !== null && cell.v !== undefined ? String(cell.v) : '';
}

function cellF(rows, r, c) {
  const row = (rows || []).find(x => x.r === r);
  if (!row) return '';
  const cell = (row.cells || []).find(x => x.c === c);
  return cell && cell.f ? String(cell.f) : '';
}

/* Cache struktur statis template (baris/formula RO, RT, RB, BA, LAM, SPTJM) */
let staticCache = null;
async function loadStatic() {
  if (staticCache) return staticCache;
  const [ro, rt, rb, ba, lam, sptjm] = await Promise.all([
    viewSheet('RO', 500, null, TEMPLATE_PATH),
    viewSheet('Rekap_Semester I', 1200, null, TEMPLATE_PATH),
    viewSheet('REKAP BELANJA', 1200, null, TEMPLATE_PATH),
    viewSheet('BA REKON', 60, null, TEMPLATE_PATH),
    viewSheet('LAM BA REKON', 400, null, TEMPLATE_PATH),
    viewSheet('SPTJM', 60, null, TEMPLATE_PATH)
  ]);
  staticCache = { ro, rt, rb, ba, lam, sptjm };
  return staticCache;
}

/* Periode teks dokumen dapat berasal dari periode admin; fallback tetap tanggal BKU. */
function periodeInfo(bku, adminPeriod = null) {
  const adminDate = value => {
    const text = String(value || '').trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : text;
  };
  const adminRows = adminPeriod && adminPeriod.tanggal_mulai && adminPeriod.tanggal_akhir
    ? [{ tanggal: adminDate(adminPeriod.tanggal_mulai) }, { tanggal: adminDate(adminPeriod.tanggal_akhir) }]
    : null;
  const resolved = periodeResolver.resolve({ bku: adminRows || bku, bhp: [] });
  if (!resolved.valid) return {
    triwulan: 'I', semester: 'I', tahun: new Date().getFullYear(), periodKind: 'TRIWULAN',
    periodUnit: 'Triwulan I', baHeaderPeriod: 'Triwulan I Tahun ' + new Date().getFullYear(),
    baNarrativePeriod: 'Triwulan I Tahun Anggaran ' + new Date().getFullYear(),
    sptjmPeriod: 'semester I Tahun Anggaran ' + new Date().getFullYear(), baReceiptPeriod: 'Triwulan I', sptjmReceiptPeriod: 'Semester I',
    tgl: new Date(), tglKata: '', mulai: null, akhir: null, period: resolved
  };
  const max = resolved.akhir;
  const tglKata = DAYS[max.getDay()] + ' tanggal ' + angkaKata(max.getDate()) + ' Bulan ' + MONTHS[max.getMonth() + 1] + ' Tahun ' + angkaKata(max.getFullYear());
  const periodKind = resolved.periodKind;
  const periodUnit = periodKind === 'TRIWULAN'
    ? 'Triwulan ' + resolved.triwulan[0]
    : periodKind === 'SEMESTER'
      ? 'Semester ' + resolved.semester[0]
      : 'Tahun Anggaran ' + resolved.tahun;
  const baHeaderPeriod = periodKind === 'TAHUN' ? periodUnit : periodUnit + ' Tahun ' + resolved.tahun;
  const baNarrativePeriod = periodKind === 'TAHUN' ? periodUnit : periodUnit + ' Tahun Anggaran ' + resolved.tahun;
  const sptjmPeriod = periodKind === 'TAHUN' ? periodUnit : 'semester ' + resolved.semester[0] + ' Tahun Anggaran ' + resolved.tahun;
  const baReceiptPeriod = periodKind === 'TAHUN' ? 'Tahun Anggaran ' + resolved.tahun : periodUnit;
  const sptjmReceiptPeriod = periodKind === 'TAHUN' ? 'Tahun Anggaran ' + resolved.tahun : 'Semester ' + resolved.semester[0];
  return { triwulan: resolved.triwulan[0], semester: resolved.semester[0], tahun: resolved.tahun, periodKind, periodUnit, baHeaderPeriod, baNarrativePeriod, sptjmPeriod, baReceiptPeriod, sptjmReceiptPeriod, tgl: max, tglKata, mulai: resolved.mulai, akhir: resolved.akhir, period: resolved };
}

/**
 * Hitung overrides untuk semua sheet dependen.
 * @param {object} payload { meta, bku, bhp }
 * @param {Array}  daftarSekolahRows  baris DAFTAR SEKOLAH dari current.xlsx (atau template)
 * @returns {Promise<{overrides:Object, info:Object}>}
 */
async function compute(payload, daftarSekolahRows) {
  const { meta = {}, bku = [], bhp = [], metadata = {}, adminPeriod = null } = payload || {};
  const recapEdits = metadata && metadata.rekap_edits && typeof metadata.rekap_edits === 'object' ? metadata.rekap_edits : {};
  const documentEdits = metadata && metadata.document_edits && typeof metadata.document_edits === 'object' ? metadata.document_edits : {};
  const recapEditValue = (direct, col) => {
    if (recapEdits[direct] !== undefined) return recapEdits[direct];
    const key = Object.keys(recapEdits).find(k => /:\s*[A-Z]+$/i.test(k) && k.toUpperCase().endsWith(':' + col));
    return key ? recapEdits[key] : undefined;
  };
  const recapBankEdit = recapEditValue('bank', 'P');
  const recapTunaiEdit = recapEditValue('tunai', 'O');
  const S = await loadStatic();
  const ov = {}; // sheetName -> { "r:c": value }
  const set = (sheet, r, c, v) => {
    if (!ov[sheet]) ov[sheet] = {};
    ov[sheet][r + ':' + c] = v;
  };

  const npsn = String(meta.npsn || (bku[0] && bku[0].npsn) || '').trim();
  const nama = String(meta.namaSekolah || '').trim();
  const kecamatan = String(meta.kecamatan || '').trim();
  if (!npsn) return { overrides: {}, info: {} };
  const pi = periodeInfo(bku);
  const docPi = periodeInfo(bku, adminPeriod);

  /* ---------- Agregat BKU ---------- */
  let saldoAwal = 0, jmlSalur = 0, totalPenerimaan = 0, totalPengeluaran = 0;
  const byKode = {}; // kode -> { g, h }
  let saldoFirst = null;
  const PENERIMAAN_KODE = '4.2.01.01.04.001'; // Terima Dana (aturan template)
  const SALDO_KODE = '4.1.4.17.002';           // Saldo Bank/Tunai/Kas
  for (const r of bku) {
    const ur = String(r.uraian || '');
    let kode = String(r.kodeRekening || '').trim();
    // Kode virtual untuk baris saldo awal & terima dana (PDF tidak mencantumkannya).
    // Saldo awal hanya boleh berasal dari baris saldo eksplisit, bukan saldo berjalan
    // pada transaksi pertama (payload Supabase bisa mengurutkan baris berbeda).
    const isOpeningBalance = /^Saldo\s+(?:Awal|Bank|Tunai|Kas)/i.test(ur) || kode === SALDO_KODE;
    if (!kode && isOpeningBalance && saldoFirst === null) kode = SALDO_KODE;
    if (!kode && /Terima Dana/i.test(ur)) kode = PENERIMAAN_KODE;
    const g = toNum(r.penerimaan), h = toNum(r.pengeluaran);
    totalPenerimaan += g;
    totalPengeluaran += h;
    if (kode) {
      if (!byKode[kode]) byKode[kode] = { g: 0, h: 0 };
      byKode[kode].g += g;
      byKode[kode].h += h;
    }
    if (isOpeningBalance && saldoFirst === null) saldoFirst = toNum(r.saldo);
    if (/Terima Dana/i.test(ur)) jmlSalur += g;
  }
  // Jangan memakai saldo baris pertama sebagai saldo awal: itu bisa merupakan
  // saldo berjalan setelah penerimaan dan membuat Barjas terhitung ganda.
  saldoAwal = saldoFirst === null ? 0 : saldoFirst;
  if (jmlSalur === 0) jmlSalur = totalPenerimaan; // fallback: semua penerimaan

  /* Blok belanja per kode dari RO (kolom E: BBJ/BMM/BMA/BHP) */
  let S_ROWS = S.ro.rows;
  const blokOf = {};
  for (const row of S_ROWS || []) {
    const k = String(cellV(S_ROWS, row.r, 'C') || '').trim();
    const b = String(cellV(S_ROWS, row.r, 'E') || '').trim();
    if (k && b) blokOf[k] = b;
  }
  // BHP (barang habis pakai) termasuk belanja Barjas; BMM/BMA dari blok RO,
  // fallback pola kode rekening (5.1 = Barjas, 5.2 modal).
  const blok = kode => {
    const b = blokOf[kode];
    if (b === 'BBJ' || b === 'BMM' || b === 'BMA') return b;
    if (b === 'BHP') return 'BBJ';
    if (/^5\.1\./.test(kode)) return 'BBJ';
    if (/^5\.2\.05\.01\.0[234]/.test(kode) || /^5\.2\.05\.02/.test(kode) || /^5\.2\.05\.08/.test(kode)) return 'BMA';
    if (/^5\.2\./.test(kode)) return 'BMM';
    return '';
  };
  const belanja = { BBJ: 0, BMM: 0, BMA: 0 };
  let belanjaTerklasifikasi = 0;
  for (const kode of Object.keys(byKode)) {
    const b = blok(kode);
    if (b === 'BBJ' || b === 'BMM' || b === 'BMA') { belanja[b] += byKode[kode].h; belanjaTerklasifikasi += byKode[kode].h; }
  }
  // Kebenaran akuntansi: total belanja = saldo awal + salur - saldo akhir BKU.
  // Pengeluaran tanpa kode (mis. setoran pajak) dimasukkan ke Barjas.
  const saldoAkhir = toNum(bku.length ? bku[bku.length - 1].saldo : 0);
  const totalBelanja = Math.max(belanjaTerklasifikasi, saldoAwal + jmlSalur - saldoAkhir);
  if (totalBelanja > belanjaTerklasifikasi) belanja.BBJ += (totalBelanja - belanjaTerklasifikasi);
  const sisaDana = saldoAwal + jmlSalur - totalBelanja;

  /* DAFTAR SEKOLAH lookup: cari baris dengan B (NPSN) == npsn */
  const dsRows = daftarSekolahRows || [];
  let ds = {};
  for (const row of dsRows) {
    if (String(cellV(dsRows, row.r, 'B') || '').trim() === npsn) {
      ds = {
        nama: cellV(dsRows, row.r, 'C'), kec: cellV(dsRows, row.r, 'F'),
        kepsek: cellV(dsRows, row.r, 'L'), nipKepsek: cellV(dsRows, row.r, 'M'),
        bendahara: cellV(dsRows, row.r, 'N'), nipBendahara: cellV(dsRows, row.r, 'O')
      };
      break;
    }
  }
  const namaFinal = nama || ds.nama || '';
  // Kecamatan memakai data master DAFTAR SEKOLAH lebih dulu (kolom F);
  // meta hanya fallback — meta bisa tercampur alamat (mis. "Kp. Sidamukti, Kec. Purwadadi")
  const kecFinal = ds.kec || kecamatan || '';
  const bendahara = ds.bendahara || '';
  const nipBendahara = ds.nipBendahara || '';
  const kepsek = ds.kepsek || '';
  const nipKepsek = ds.nipKepsek || '';
  const jenjang = /^SD|^MI/i.test(namaFinal) ? 'SD'
    : /^SMP|^MTS/i.test(namaFinal) ? 'SMP'
    : /^SMA|^SMK|^MA/i.test(namaFinal) ? 'SMA' : '';

  S_ROWS = S.ro.rows;

  /* ---------- PAJAK ---------- */
  // Sumber PAJAK adalah setiap transaksi BKU ber-uraian "Terima",
  // kecuali Terima Dana. Setiap baris dipetakan ke baris data PAJAK
  // berdasarkan urutan, sementara kolom X-AB tetap memakai formula template.
  const pajakRows = (await viewSheet('PAJAK', 500, null, TEMPLATE_PATH)).rows || [];
  const terimaRows = (bku || []).filter(r => {
    const u = String(r.uraian || '').trim();
    return /^Terima\b/i.test(u) && !/^Terima\s+Dana\b/i.test(u);
  });
  const num = v => toNum(v);
  const byEvidenceCode = {};
  for (const r of bku || []) {
    const bukti = String(r.nomorBukti || '').trim();
    const kode = String(r.kodeRekening || '').trim();
    if (!bukti || !kode) continue;
    const key = bukti + '|' + kode;
    if (!byEvidenceCode[key]) byEvidenceCode[key] = 0;
    byEvidenceCode[key] += num(r.pengeluaran);
  }
  const pajakStartRow = 4;
  for (let i = 0; i < terimaRows.length; i++) {
    const src = terimaRows[i];
    const target = pajakStartRow + i;
    const uraian = String(src.uraian || '').trim();
    const bukti = String(src.nomorBukti || '').trim();
    const kode = String(src.kodeRekening || '').trim();
    const pajakValue = num(src.penerimaan);
    const jumlahBelanja = byEvidenceCode[bukti + '|' + kode] || 0;
    set('PAJAK', target, 'A', npsn);
    set('PAJAK', target, 'B', namaFinal);
    set('PAJAK', target, 'C', src.tanggal || '');
    set('PAJAK', target, 'D', src.kodeKegiatan || '');
    set('PAJAK', target, 'E', kode);
    set('PAJAK', target, 'F', bukti);
    set('PAJAK', target, 'G', uraian);
    set('PAJAK', target, 'H', jumlahBelanja);
    if (/\bPPh\b/i.test(uraian)) {
      set('PAJAK', target, 'J', pajakValue);
      set('PAJAK', target, 'P', pajakValue);
      set('PAJAK', target, 'Y', 0);
    } else {
      set('PAJAK', target, 'I', pajakValue);
      set('PAJAK', target, 'N', pajakValue);
      set('PAJAK', target, 'O', 'Siplah');
      set('PAJAK', target, 'X', 0);
    }
    // Nilai X-AB adalah hasil formula template: dipungut dikurangi disetor.
    // Formula sumber tetap utuh; ini hanya override nilai tampilan per baris.
    set('PAJAK', target, 'X', num(src.penerimaan) - (pajakValue && !/\bPPh\b/i.test(uraian) ? pajakValue : 0));
    set('PAJAK', target, 'Y', /\bPPh\b/i.test(uraian) ? 0 : 0);
    set('PAJAK', target, 'Z', 0);
    set('PAJAK', target, 'AA', 0);
    set('PAJAK', target, 'AB', 0);
  }

  /* ---------- RO ---------- */
  for (const row of S.ro.rows || []) {
    const r = row.r;
    if (r < 3) continue;
    const kode = String(cellV(S_ROWS, r, 'C') || '').trim();
    if (!/^\d/.test(kode)) continue;
    const f = cellF(S_ROWS, r, 'F') || '';
    const col = f.includes('$H$') ? 'h' : 'g'; // belanja pakai kolom H (pengeluaran), pendapatan pakai G
    const agg = byKode[kode] || { g: 0, h: 0 };
    set('RO', r, 'A', npsn);
    set('RO', r, 'F', agg[col]);
    set('RO', r, 'G', namaFinal);
    set('RO', r, 'H', kecFinal);
  }

  S_ROWS = S.rt.rows;

  /* ---------- Rekap_Semester I: baris sekolah aktif ---------- */
  let rtRow = null;
  for (const row of S.rt.rows || []) {
    if (row.r >= 8 && String(cellV(S_ROWS, row.r, 'B') || '').trim() === npsn) { rtRow = row.r; break; }
  }
  if (rtRow === null) rtRow = 8; // fallback: baris data pertama
  const rtH = jmlSalur;
  const rtL = totalBelanja;
  const rtM = saldoAwal + rtH - rtL;
  // BA REKON dan SPTJM selalu mengambil Sisa Kas Tunai/Sisa di Bank
  // dari REKAP SEMESTER (kolom O/P). Sebelum sekolah mengedit kolom tersebut,
  // template memang bernilai 0; edit manual tetap menjadi sumber kebenaran.
  const rtO = recapTunaiEdit === undefined ? 0 : toNum(recapTunaiEdit);
  const rtP = recapBankEdit === undefined ? 0 : toNum(recapBankEdit);
  const rtQ = rtO + rtP;
  const rtR = rtM - rtQ;
  set('Rekap_Semester I', rtRow, 'B', npsn);
  set('Rekap_Semester I', rtRow, 'C', namaFinal);
  set('Rekap_Semester I', rtRow, 'F', kecFinal);
  set('Rekap_Semester I', rtRow, 'G', saldoAwal);
  set('Rekap_Semester I', rtRow, 'H', rtH);
  set('Rekap_Semester I', rtRow, 'I', belanja.BBJ);
  set('Rekap_Semester I', rtRow, 'J', belanja.BMM);
  set('Rekap_Semester I', rtRow, 'K', belanja.BMA);
  set('Rekap_Semester I', rtRow, 'L', rtL);
  set('Rekap_Semester I', rtRow, 'M', rtM);
  set('Rekap_Semester I', rtRow, 'O', rtO);
  set('Rekap_Semester I', rtRow, 'P', rtP);
  set('Rekap_Semester I', rtRow, 'Q', rtQ);
  set('Rekap_Semester I', rtRow, 'R', rtR);
  const nomorUrut = String(cellV(S_ROWS, rtRow, 'A') || '').trim() || String(rtRow - 7);

  S_ROWS = S.rb.rows;

  /* ---------- REKAP BELANJA: baris sekolah aktif ---------- */
  let rbRow = null;
  for (const row of S.rb.rows || []) {
    if (row.r >= 7 && String(cellV(S_ROWS, row.r, 'B') || '').trim() === npsn) { rbRow = row.r; break; }
  }
  if (rbRow === null) rbRow = 7;
  const pendapatan = (byKode['4.2.01.01.04.001'] || {}).g || 0; // E = SALUR (Terima Dana)
  const saldoAwalKode = (byKode['4.1.4.17.002'] || {}).g || 0;   // F = Saldo Awal
  const rbE = pendapatan, rbF = saldoAwalKode;
  const rbG = belanja.BBJ, rbH = belanja.BMM, rbI = belanja.BMA;
  const rbJ = rbE + rbF - rbG - rbH - rbI;
  set('REKAP BELANJA', rbRow, 'A', nomorUrut);
  set('REKAP BELANJA', rbRow, 'B', npsn);
  set('REKAP BELANJA', rbRow, 'C', kecFinal);
  set('REKAP BELANJA', rbRow, 'D', namaFinal);
  set('REKAP BELANJA', rbRow, 'E', rbE);
  set('REKAP BELANJA', rbRow, 'F', rbF);
  set('REKAP BELANJA', rbRow, 'G', rbG);
  set('REKAP BELANJA', rbRow, 'H', rbH);
  set('REKAP BELANJA', rbRow, 'I', rbI);
  set('REKAP BELANJA', rbRow, 'J', rbJ);
  set('REKAP BELANJA', rbRow, 'M', rtH - rbE);
  set('REKAP BELANJA', rbRow, 'N', rtL - rbF);
  set('REKAP BELANJA', rbRow, 'O', rtL - rbG);
  set('REKAP BELANJA', rbRow, 'P', rtL - rbH);
  set('REKAP BELANJA', rbRow, 'Q', rtL - rbI);
  set('REKAP BELANJA', rbRow, 'R', rtM - rbJ);

  S_ROWS = S.ba.rows;

  /* ---------- BA REKON ---------- */
  set('BA REKON', 1, 'L', nomorUrut);
  set('BA REKON', 4, 'L', npsn);
  set('BA REKON', 7, 'E', namaFinal);
  set('BA REKON', 8, 'E', npsn);
  set('BA REKON', 9, 'E', kecFinal);
  set('BA REKON', 12, 'I', saldoAwal);            // A. Saldo Awal Dana BOS
  set('BA REKON', 14, 'F', rtH);                  // 1. Tahap I = Jumlah Salur
  set('BA REKON', 15, 'F', 0);                    // 2. Tahap II
  set('BA REKON', 16, 'I', rtH);                  // Jumlah Penerimaan
  set('BA REKON', 18, 'F', belanja.BBJ);          // 1. Belanja Barang dan Jasa
  set('BA REKON', 19, 'F', belanja.BMM);          // 2. Modal Peralatan & Mesin
  set('BA REKON', 20, 'F', belanja.BMA);          // 3. Modal Aset Tetap Lainnya
  set('BA REKON', 21, 'I', totalBelanja);         // Jumlah
  set('BA REKON', 22, 'I', saldoAwal + rtH - totalBelanja); // D. Sisa Dana BOS
  set('BA REKON', 24, 'F', rtO);                  // 1. Sisa Kas Tunai = REKAP SEMESTER.O
  set('BA REKON', 25, 'F', rtP);                  // 2. Sisa di Bank = REKAP SEMESTER.P
  set('BA REKON', 36, 'G', bendahara);            // nama bendahara
  set('BA REKON', 37, 'H', nipBendahara);         // NIP bendahara
  // teks dinamis
  set('BA REKON', 2, 'A', 'REALISASI BOS REGULER ' + docPi.baHeaderPeriod.toUpperCase());
  const paraBaTemplate = String(cellV(S_ROWS, 5, 'A') || '');
  const paraBaDefault = 'Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler ' + docPi.baNarrativePeriod + ', kepada:';
  const paraBaEdited = documentEdits['BA REKON!A5'];
  const paraBaPrefix = paraBaEdited !== undefined
    ? String(paraBaEdited || '').split(/Kabupaten\s+Subang\s+telah\s+melakukan\s+Rekonsiliasi/i)[0].trim()
    : paraBaTemplate.split(/Kabupaten\s+Subang\s+telah\s+melakukan\s+Rekonsiliasi/i)[0].trim();
  const paraBa = (paraBaPrefix || 'Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS')
    + ' Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler ' + docPi.baNarrativePeriod + ', kepada:';
  set('BA REKON', 5, 'A', paraBa);
  const baRekapText = String(cellV(S_ROWS, 11, 'A') || '')
    .replace(/(?:Triwulan\s+\w+|Semester\s+\w+|Tahun\s+Anggaran)\s+Tahun?(?:\s+Anggaran)?\s*\d{4}/i, docPi.baNarrativePeriod);
  set('BA REKON', 11, 'A', baRekapText);
  const baJumlahText = String(cellV(S_ROWS, 16, 'B') || '')
    .replace(/Jumlah\s+Penerimaan\s+(?:Triwulan|Semester|Tahun Anggaran)\s+\w+/i, 'Jumlah Penerimaan ' + docPi.baReceiptPeriod);
  set('BA REKON', 16, 'B', baJumlahText);

  S_ROWS = S.lam.rows;

  /* ---------- LAM BA REKON ---------- */
  set('LAM BA REKON', 1, 'E', nomorUrut);
  set('LAM BA REKON', 4, 'E', npsn);
  set('LAM BA REKON', 5, 'C', namaFinal);
  set('LAM BA REKON', 6, 'C', npsn);
  set('LAM BA REKON', 7, 'C', kecFinal);
  const jenjangText = jenjang === 'SD' ? 'SEKOLAH DASAR'
    : jenjang === 'SMP' ? 'SEKOLAH MENENGAH PERTAMA'
    : jenjang === 'SMA' ? 'SEKOLAH MENENGAH ATAS' : '';
  const lamJudul = String(cellV(S_ROWS, 2, 'A') || '')
    .replace(/(?:Triwulan\s+\w+|Semester\s+\w+|Tahun\s+Anggaran)\s+Tahun?\s*\d{4}/i, docPi.baHeaderPeriod)
    .toUpperCase();
  set('LAM BA REKON', 2, 'A', lamJudul);
  if (jenjangText) set('LAM BA REKON', 3, 'A', 'JENJANG PENDIDIKAN ' + jenjangText);

  // Tabel LAM: subtotal (formula SUM) & detail (formula SUMIFS), E dari BA REKON, F = D - E
  const lamRows = (S.lam.rows || []).filter(x => x.r >= 10 && x.r <= 297);
  // Pass 1: detail + E/F
  const lamD = {}; // r -> nilai D
  const baGet = (ref) => { // ambil nilai BA REKON yang sudah dihitung
    const m = /'BA REKON'!([A-Z]+)(\d+)/.exec(ref || '');
    if (!m) return null;
    const key = m[2] + ':' + m[1];
    const found = Object.keys(ov['BA REKON'] || {}).find(k => k === key);
    if (found) return ov['BA REKON'][found];
    const v = cellV(S_ROWS, +m[2], m[1]);
    return v === '' ? null : v;
  };
  for (const row of lamRows) {
    const r = row.r;
    const fD = cellF(S_ROWS, r, 'D') || '';
    const fE = cellF(S_ROWS, r, 'E') || '';
    const fF = cellF(S_ROWS, r, 'F') || '';
    if (/^SUM\(/i.test(fD)) {
      // subtotal: jumlahkan detail pada range — diisi pass 2
      const m = /SUM\(D(\d+):D(\d+)\)/i.exec(fD);
      if (m) lamD[r] = { sub: [+m[1], +m[2]] };
    } else {
      // detail: D = RO.F[kode] (kode di kolom B)
      const kode = String(cellV(S_ROWS, r, 'B') || '').trim();
      const agg = byKode[kode] || { g: 0, h: 0 };
      const val = /^4\./.test(kode) ? agg.g : agg.h;
      lamD[r] = val;
      set('LAM BA REKON', r, 'D', val);
    }
    if (/BA REKON/.test(fE)) {
      const v = baGet(fE);
      if (v !== null) set('LAM BA REKON', r, 'E', toNum(v));
    } else if (/\+D\d+-E\d+/.test(fF)) {
      // F dihitung di pass 2 (butuh D & E)
    }
  }
  // Pass 2: subtotal D, lalu F = D - E
  for (const row of lamRows) {
    const r = row.r;
    const d = lamD[r];
    const fF = cellF(S_ROWS, r, 'F') || '';
    if (d && typeof d === 'object') {
      let sum = 0;
      for (let rr = d.sub[0]; rr <= d.sub[1]; rr++) {
        const dv = lamD[rr];
        if (typeof dv === 'number') sum += dv;
      }
      set('LAM BA REKON', r, 'D', sum);
      const fE = cellF(S_ROWS, r, 'E') || '';
      const ev = baGet(fE);
      const eVal = ev !== null ? toNum(ev) : 0;
      set('LAM BA REKON', r, 'E', eVal);
      if (/\+D\d+-E\d+/.test(fF)) set('LAM BA REKON', r, 'F', sum - eVal);
    } else if (/\+D\d+-E\d+/.test(fF)) {
      const m = /\+D(\d+)-E(\d+)/.exec(fF);
      const ev = baGet(cellF(S_ROWS, r, 'E') || '');
      const eVal = ev !== null ? toNum(ev) : toNum(cellV(S_ROWS, r, 'E'));
      set('LAM BA REKON', r, 'F', (typeof d === 'number' ? d : 0) - eVal);
    }
  }

  S_ROWS = S.sptjm.rows;

  /* ---------- SPTJM ---------- */
  const baI12 = saldoAwal, baF14 = rtH, baF18 = belanja.BBJ, baF19 = belanja.BMM, baF20 = belanja.BMA;
  if (documentEdits['SPTJM!A2'] !== undefined) {
    const editedNomor = String(documentEdits['SPTJM!A2'] || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    set('SPTJM', 2, 'A', editedNomor ? 'Nomor :  ' + editedNomor.replace(/^Nomor\s*:\s*/i, '') : 'Nomor :  .............................................');
  }
  set('SPTJM', 4, 'E', namaFinal);
  set('SPTJM', 5, 'E', npsn);
  set('SPTJM', 5, 'F', npsn);
  set('SPTJM', 5, 'L', npsn);
  set('SPTJM', 10, 'I', baI12);
  set('SPTJM', 12, 'F', baF14);
  set('SPTJM', 13, 'F', 0);
  set('SPTJM', 14, 'I', baF14);
  set('SPTJM', 16, 'F', baF18);
  set('SPTJM', 17, 'F', baF19);
  set('SPTJM', 18, 'F', baF20);
  set('SPTJM', 19, 'I', totalBelanja);
  set('SPTJM', 20, 'I', saldoAwal + rtH - totalBelanja);
  set('SPTJM', 22, 'F', rtO);  // Sisa Kas Tunai = REKAP SEMESTER.O
  set('SPTJM', 23, 'F', rtP);  // Sisa di Bank = REKAP SEMESTER.P
  set('SPTJM', 35, 'G', kepsek);
  set('SPTJM', 36, 'H', nipKepsek);
  // teks dinamis
  const sptjmSub = String(cellV(S_ROWS, 7, 'E') || '').replace(/Sekolah Menengah Pertama|Sekolah Dasar|Sekolah Menengah Atas/g,
    jenjang === 'SD' ? 'Sekolah Dasar' : jenjang === 'SMP' ? 'Sekolah Menengah Pertama' : jenjang === 'SMA' ? 'Sekolah Menengah Atas' : 'Sekolah Dasar');
  set('SPTJM', 7, 'E', sptjmSub);
  const paraSptjm = String(cellV(S_ROWS, 9, 'A') || '')
    .replace(/(?:semester\s+\w+|Triwulan\s+\w+|Tahun\s+Anggaran)\s+Tahun?(?:\s+Anggaran)?\s*\d{4}/i, docPi.sptjmPeriod);
  set('SPTJM', 9, 'A', paraSptjm);
  const sptjmJumlahText = String(cellV(S_ROWS, 14, 'B') || '')
    .replace(/Jumlah\s+Penerimaan\s+(?:Triwulan|Semester|Tahun Anggaran)\s+\w+/i, 'Jumlah Penerimaan ' + docPi.sptjmReceiptPeriod);
  set('SPTJM', 14, 'B', sptjmJumlahText);
  const tglSptjm = String(cellV(S_ROWS, 29, 'G') || '').replace(/,?\s*\w+ \d{4}$/, ', ' + MONTHS[pi.tgl.getMonth() + 1] + ' ' + pi.tahun);
  set('SPTJM', 29, 'G', tglSptjm);

  return {
    overrides: ov,
    info: {
      npsn, nama: namaFinal, kecamatan: kecFinal, triwulan: pi.triwulan, semester: pi.semester, tahun: pi.tahun, adminPeriod: adminPeriod || null,
      totalPenerimaan, totalPengeluaran, saldoAwal, jmlSalur, belanja, tunai: rtO, bank: rtP, jumlahSaldo: rtQ, selisih: rtR, sisa: saldoAwal + rtH - totalBelanja,
      // Nilai dasar REKAP BELANJA untuk menerapkan formula asli template pada viewer sekolah.
      rekapBelanja: { salur: rbE, saldoAwal: rbF, bbj: rbG, bmm: rbH, bma: rbI, saldo: rbJ }
    }
  };
}

async function computePajakOnly(payload) {
  const { meta = {}, bku = [] } = payload || {};
  const npsn = String(meta.npsn || (bku[0] && bku[0].npsn) || '').trim();
  if (!npsn) return {};
  const nama = String(meta.namaSekolah || '').trim();
  const terimaRows = bku.filter(r => {
    const u = String(r.uraian || '').trim();
    return /^Terima\b/i.test(u) && !/^Terima\s+Dana\b/i.test(u);
  });
  const num = v => toNum(v);
  const byEvidenceCode = {};
  for (const r of bku) {
    const bukti = String(r.nomorBukti || '').trim();
    const kode = String(r.kodeRekening || '').trim();
    if (!bukti || !kode) continue;
    const key = bukti + '|' + kode;
    byEvidenceCode[key] = (byEvidenceCode[key] || 0) + num(r.pengeluaran);
  }
  const out = {};
  const set = (r, c, v) => { out[r + ':' + c] = v; };
  for (let i = 0; i < terimaRows.length; i++) {
    const src = terimaRows[i];
    const target = 4 + i;
    const uraian = String(src.uraian || '').trim();
    const bukti = String(src.nomorBukti || '').trim();
    const kode = String(src.kodeRekening || '').trim();
    const pajakValue = num(src.penerimaan);
    const jumlahBelanja = byEvidenceCode[bukti + '|' + kode] || 0;
    set(target, 'A', npsn); set(target, 'B', nama); set(target, 'C', src.tanggal || '');
    set(target, 'D', src.kodeKegiatan || ''); set(target, 'E', kode); set(target, 'F', bukti);
    set(target, 'G', uraian); set(target, 'H', jumlahBelanja);
    if (/\bPPh\b/i.test(uraian)) { set(target, 'J', pajakValue); set(target, 'P', pajakValue); set(target, 'Y', 0); }
    else { set(target, 'I', pajakValue); set(target, 'N', pajakValue); set(target, 'O', 'Siplah'); set(target, 'X', 0); }
    set(target, 'X', num(src.penerimaan) - (pajakValue && !/\bPPh\b/i.test(uraian) ? pajakValue : 0));
    set(target, 'Y', /\bPPh\b/i.test(uraian) ? 0 : 0); set(target, 'Z', 0); set(target, 'AA', 0); set(target, 'AB', 0);
  }
  return out;
}

module.exports = { compute, computePajakOnly, periodeInfo, periodeResolver };

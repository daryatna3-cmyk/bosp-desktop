/**
 * scripts/e2e-test.js — uji end-to-end (PDF asli + modul template lengkap).
 * Menjalankan server harus sudah aktif di http://localhost:3000
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const JSZip = require('jszip');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT_DIR = path.join(__dirname, '..', 'sample');
const SAMPLES = path.join(__dirname, '..', 'sample');
let cookie = '';
async function authLogin() {
  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;
  if (!username || !password) throw new Error('E2E_USERNAME dan E2E_PASSWORD wajib diisi; kredensial tidak disimpan di source.');
  const res = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  const set = res.headers.get('set-cookie');
  if (!res.ok || !set) throw new Error('login test gagal: ' + res.status);
  cookie = set.split(';')[0];
}
async function api(url, options = {}) {
  options.headers = { ...(options.headers || {}), Cookie: cookie };
  return fetch(BASE + url, options);
}

let failures = 0;
function check(cond, label) {
  console.log((cond ? 'PASS' : 'FAIL') + '  ' + label);
  if (!cond) failures++;
}

async function upload(filePath, filename) {
  const buf = fs.readFileSync(filePath);
  const fd = new FormData();
  fd.append('pdf', new Blob([new Uint8Array(buf)], { type: 'application/pdf' }), filename);
  const res = await api('/api/upload', { method: 'POST', body: fd });
  if (res.status !== 200) throw new Error('upload gagal: ' + res.status);
  return res.json();
}

(async () => {
  await authLogin();
  const unauth = await fetch(BASE + '/api/settings');
  check(unauth.status === 401, 'API menolak request tanpa session');
  // ===== 1. PDF asli =====
  const bku = await upload(path.join(SAMPLES, 'SAMPEL BKU SIDA.pdf'), 'SAMPEL BKU SIDA.pdf');
  check(bku.bku.length >= 400, 'BKU asli >= 400 baris (dapat ' + bku.bku.length + ')');
  check(bku.bku[bku.bku.length - 1].saldo === '6.903.636', 'BKU saldo akhir 6.903.636');
  const rLangganan = bku.bku.find(r => r.uraian && r.uraian.includes('Langganan Listrik'));
  check(rLangganan && rLangganan.kodeRekening === '5.1.02.02.01.0061', 'BKU kode rekening tergabung 5.1.02.02.01.0061');
  check(!bku.bku.some(r => !r.tanggal), 'BKU tanpa baris tanpa tanggal');
  const badKr = bku.bku.filter(r => r.kodeRekening && !/^\d{1,2}\.\d{1,2}\.\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(r.kodeRekening.trim()));
  check(badKr.length === 0, 'BKU 0 kode rekening tidak valid (' + badKr.length + ')');
  const fragRows = bku.bku.filter(r => /^[)\(\-]|^kelas\)|^Sekolah \(Transaksi/.test(String(r.uraian || '').trim()));
  check(fragRows.length === 0, 'BKU 0 baris fragmen uraian (' + fragRows.length + ')');
  const nontrans = bku.bku.filter(r => /^(Saldo (Bank|Tunai|Kas|Awal)|Bunga Bank|Pajak Bunga)/i.test(String(r.uraian || '').trim()));
  check(nontrans.every(r => !r.kodeRekening), 'Baris saldo/bunga/pajak tanpa kode rekening mapping (' + nontrans.length + ')');
  const setorRows = bku.bku.filter(r => /(^|\s)Setor/i.test(String(r.uraian || '')));
  check(setorRows.length > 0 && setorRows.every(r => !r.kodeKegiatan && !r.kodeRekening), 'Baris Setor tanpa kode kegiatan & kode rekening (' + setorRows.length + ')');
  const terimaPpn = bku.bku.find(r => /(^|\s)Terima PPN/i.test(String(r.uraian || '')));
  check(terimaPpn && terimaPpn.kodeRekening, 'Baris Terima PPN tetap berkode rekening');

  const bhp = await upload(path.join(SAMPLES, 'SAMPEL BHP SIDA.pdf'), 'SAMPEL BHP SIDA.pdf');
  check(bhp.bhp.length >= 130, 'BHP asli >= 130 baris (dapat ' + bhp.bhp.length + ')');
  const rBrosur = bhp.bhp.find(r => r.uraian && r.uraian.includes('Brosur Kecil'));
  check(rBrosur && rBrosur.jumlah === '120' && rBrosur.hargaSatuan === '5.000' && rBrosur.realisasi === '600.000', 'BHP Brosur Kecil jumlah/harga/realisasi');

  // ===== 2. Modul template lengkap =====
  const sheets = await (await api('/api/sheets')).json();
  check(Array.isArray(sheets) && sheets.length === 11, 'Daftar sheet lengkap (11): ' + (sheets && sheets.length));
  check(sheets.some(s => s.name === 'RO') && sheets.some(s => s.name === 'BA REKON'), 'RO & BA REKON ada');

  const settings = await (await api('/api/settings')).json();
  check(settings.saldoKode === '4.1.4.17.002', 'Settings saldoKode 4.1.4.17.002 (dapat: ' + settings.saldoKode + ')');
  check(settings.kodeRekening.length > 50, 'Settings daftar kode rekening > 50 (dapat: ' + settings.kodeRekening.length + ')');

  const pajak = await (await api('/api/sheet/PAJAK?max=8')).json();
  check(pajak.totalRows > 0 && pajak.rows.length > 0, 'View PAJAK terisi (total ' + pajak.totalRows + ')');
  const ro = await (await api('/api/sheet/RO?max=8&npsn=' + (bku.meta.npsn || '20233250'))).json();
  check(ro.rows.length > 0, 'View RO dengan filter NPSN terisi');
  const rekap = await (await api('/api/sheet/REKAP%20TRIWULAN?max=3000&q=PURWADADI')).json();
  check(rekap.rows.length > 0 && rekap.rows.every(r => JSON.stringify(r).toUpperCase().includes('PURWADADI')), 'Filter kecamatan REKAP TRIWULAN bekerja (' + rekap.rows.length + ' baris)');
  const ds = await (await api('/api/sheet/DAFTAR%20SEKOLAH?max=4')).json();
  const dsHdr = ds.rows.find(r => r.r === 2);
  check(dsHdr && dsHdr.cells.some(c => c.c === 'R' && String(c.v || '').includes('ROLE')), 'DAFTAR SEKOLAH header sampai kolom R (ROLE / LEVEL)');

  // ===== 3. Pengaturan: simpan & persist =====
  const saveRes = await api('/api/sheet/KODE%20REKENING/save', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appendRows: [['5.1.02.01.01.7777', 'Belanja Uji E2E', 'BHP']] })
  });
  check(saveRes.status === 200, 'Simpan KODE REKENING -> 200');
  const krView = await (await api('/api/sheet/KODE%20REKENING?max=3&npsn=5.1.02.01.01.7777')).json();
  check(krView.rows.some(r => JSON.stringify(r).includes('5.1.02.01.01.7777')), 'Kode tersimpan & terbaca ulang (persist)');

  const denyRes = await api('/api/sheet/BKU/save', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
  });
  check(denyRes.status === 403, 'Save sheet non-admin ditolak (403)');

  // ===== 4. Export template lengkap (formula utuh) =====
  const body = JSON.stringify({ meta: bku.meta, bku: bku.bku, bhp: bhp.bhp, periode: 'Januari s/d Juni 2026' });
  const fullRes = await api('/api/export-full', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  check(fullRes.status === 200, 'Export-full -> 200');
  const fullBuf = Buffer.from(await fullRes.arrayBuffer());
  fs.writeFileSync(path.join(OUT_DIR, 'template-lengkap.xlsx'), fullBuf);
  check(fullBuf.length > 5000000, 'Ukuran template lengkap wajar (' + (fullBuf.length / 1e6).toFixed(1) + ' MB)');

  const zip = await JSZip.loadAsync(fullBuf);
  const wbxml = await zip.file('xl/workbook.xml').async('string');
  check(/fullCalcOnLoad="1"/.test(wbxml), 'calcPr fullCalcOnLoad ada');
  const sheetCount = (wbxml.match(/<sheet\b/g) || []).length;
  check(sheetCount === 11, 'Semua 11 sheet ada (dapat ' + sheetCount + ')');

  // verifikasi data BKU & formula di sheet3.xml (tanpa exceljs — hindari OOM)
  const bkuXml = await zip.file('xl/worksheets/sheet3.xml').async('string');
  check(bkuXml.includes('01-01-2026'), 'BKU terisi tanggal 01-01-2026');
  check(/<c r="A12"[^>]*><f>[^<]*</.test(bkuXml) || /<c r="A12"[^>]*><f>[^<]*VLOOKUP/.test(bkuXml), 'Formula A12 BKU tetap ada');
  check(bkuXml.includes('Langganan Listrik'), 'BKU terisi Langganan Listrik');
  const bhpXml = await zip.file('xl/worksheets/sheet11.xml').async('string');
  check(bhpXml.includes('Brosur Kecil'), 'BHP terisi Brosur Kecil');
  const krXml = await zip.file('xl/worksheets/sheet2.xml').async('string');
  check(krXml.includes('5.1.02.01.01.7777'), 'KODE REKENING admin edit ikut di export-full');

  // ===== 5. Ekspor Excel ringkas + PDF =====
  const xlRes = await api('/api/export-excel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  check(xlRes.status === 200, 'Export-excel -> 200');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(await xlRes.arrayBuffer()));
  const sBKU = wb.getWorksheet('BKU');
  let hasBorder = false, hasData = false, metaOk = false;
  if (sBKU) {
    sBKU.eachRow((row, n) => {
      if (n >= 14) {
        const b = row.getCell(6).style && row.getCell(6).style.border;
        if (b && b.bottom) hasBorder = true;
        if (String(row.getCell(6).value || '').includes('Langganan Listrik')) hasData = true;
      }
    });
    metaOk = String(sBKU.getCell(7, 3).value || '').includes('Purwadadi') &&
             String(sBKU.getCell(5, 3).value || '') === '20233250';
  }
  check(hasBorder, 'Excel ringkas: border baris data ada');
  check(hasData, 'Excel ringkas: data terisi');
  check(metaOk, 'Excel ringkas: kecamatan (C7) & NPSN (C5) otomatis terisi');

  const pdfRes = await api('/api/export-pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
  check(pdfRes.status === 200 && pdfBuf.subarray(0, 5).toString() === '%PDF-', 'Export-pdf valid');

  // ===== 6. Halaman web =====
  const pageRes = await fetch(BASE + '/');
  const html = await pageRes.text();
  // Judul aplikasi diganti "Kertas Kerja BOSP" (permintaan pemilik 2026-09-20) — tanpa tahun,
  // supaya sama persis dengan App name di Google Console untuk verifikasi brand.
  check(pageRes.status === 200 && html.includes('Kertas Kerja BOSP') && html.includes('PENGATURAN'), 'Halaman web UI baru tersaji');

  console.log('\nHasil: ' + (failures === 0 ? 'SEMUA LULUS' : failures + ' GAGAL'));
  process.exit(failures === 0 ? 0 : 1);
})().catch(e => { console.error('ERROR:', e); process.exit(1); });

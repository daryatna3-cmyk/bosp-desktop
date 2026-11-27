'use strict';
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const ExcelJS = require('exceljs');
const { exportPersediaanTemplate } = require('../lib/persediaan-export');
const fixturePath = path.join(__dirname, '..', 'docs/tests/fixtures/persediaan-acuan.json');
const templatePath = path.join(__dirname, '..', 'template/Format Lap Persediaan.xlsx');
const outputPath = path.join(__dirname, '..', 'tmp-persediaan-verified.xlsx');
function check(name, ok, detail = '') { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`); if (!ok) process.exitCode = 1; }
(async () => {
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const result = await exportPersediaanTemplate({
    meta: { namaSekolah: 'SD NEGERI SIDAMEKAR', kepalaSekolah: 'DYAN NUR GUNAWAN, S.Pd', nipKepala: '19841026 201410 1 002', bendahara: 'KOKOM KOMALASARI, S.Pd.I', nipBendahara: '19850405 202321 2 013', periode: 'Semester I 2026' },
    bhp: fixture.bhp,
    templatePath
  });
  fs.writeFileSync(outputPath, result.buffer);
  const zip = await JSZip.loadAsync(result.buffer);
  const workbookXml = await zip.file('xl/workbook.xml').async('string');
  const names = [...workbookXml.matchAll(/<sheet\b[^>]*\bname="([^"]+)"/g)].map(match => match[1]);
  check('tiga sheet template dipertahankan', ['BA SO', 'Lap. Persediaan 108', 'Rincian Barang 108'].every(name => names.includes(name)), names.join(', '));
  const baXml = await zip.file('xl/worksheets/sheet1.xml').async('string');
  const readCell = (xml, ref) => { const re = new RegExp('<c[^>]*r="' + ref + '"[^>]*>(.*?)</c>'); const match = re.exec(xml); if (!match) return ''; const text = /<t[^>]*>(.*?)<\/t>/.exec(match[1]); const value = /<v>(.*?)<\/v>/.exec(match[1]); return (text && text[1]) || (value && value[1]) || ''; };
  check('nama kepala terisi pada BA SO', readCell(baXml, 'D9').includes('DYAN NUR GUNAWAN'), readCell(baXml, 'D9'));
  check('nama bendahara/pengurus terisi pada BA SO', readCell(baXml, 'D14').includes('KOKOM KOMALASARI'), readCell(baXml, 'D14'));
  const lapXml = await zip.file('xl/worksheets/sheet2.xml').async('string');
  check('nama sekolah dan periode tetap ada di Lap', readCell(lapXml, 'A2').includes('SD NEGERI') && readCell(lapXml, 'A3').includes('SEMESTER I'), `${readCell(lapXml, 'A2')} / ${readCell(lapXml, 'A3')}`);
  const rinXml = await zip.file('xl/worksheets/sheet3.xml').async('string');
  const formulas = [...rinXml.matchAll(/<f>([\s\S]*?)<\/f>/g)].length;
  check('formula rincian tetap ada', formulas > 1000, String(formulas));
  const stylesXml = await zip.file('xl/styles.xml').async('string');
  check('palet warna kategori tersedia', stylesXml.includes('FFFCE4D6') && stylesXml.includes('FFD9EAD3') && stylesXml.includes('FFFFF2CC'));
  const stylesBlock = name => (new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)</' + name + '>').exec(stylesXml) || [])[1] || '';
  const parseTag = (tag, xml) => xml.match(new RegExp('<' + tag + '\\b[^>]*/>|<' + tag + '\\b[^>]*>[\\s\\S]*?</' + tag + '>', 'g')) || [];
  const fonts = parseTag('font', stylesBlock('fonts'));
  const fills = parseTag('fill', stylesBlock('fills'));
  const xfs = parseTag('xf', stylesBlock('cellXfs'));
  const cellXml = (xml, ref) => (new RegExp('<c\\b[^>]*\\br="' + ref + '"[^>]*(?:/>|>[\\s\\S]*?</c>)').exec(xml) || [''])[0];
  const styleId = (xml, ref) => Number((/\bs="(\d+)"/.exec(cellXml(xml, ref)) || [])[1] || 0);
  const styleXf = (xml, ref) => {
    const style = styleId(xml, ref);
    const sourceStyles = xml === rinXml ? xfs : sourceXfs;
    return sourceStyles[style] || '';
  };
  const sourceZip = await JSZip.loadAsync(fs.readFileSync(templatePath));
  const sourceStylesXml = await sourceZip.file('xl/styles.xml').async('string');
  const sourceXfs = parseTag('xf', (new RegExp('<cellXfs\\b[^>]*>([\\s\\S]*?)</cellXfs>').exec(sourceStylesXml) || [])[1] || '');
  const sourceBaXml = await sourceZip.file('xl/worksheets/sheet1.xml').async('string');
  const baXmlFinal = await zip.file('xl/worksheets/sheet1.xml').async('string');
  for (const ref of ['A2', 'A3', 'D9', 'D10', 'D14', 'D15', 'A18']) {
    check('style sel BA ' + ref + ' dipertahankan', styleId(baXmlFinal, ref) === styleId(sourceBaXml, ref), `${styleId(sourceBaXml, ref)} -> ${styleId(baXmlFinal, ref)}`);
  }
  const fontIsBold = xf => {
    const f = Number((/\bfontId="(\d+)"/.exec(xf) || [])[1] || 0);
    return /<b\b/.test(fonts[f] || '');
  };
  check('nama kepala tetap bold', fontIsBold(styleXf(baXmlFinal, 'D9')));
  check('nama bendahara tetap bold', fontIsBold(styleXf(baXmlFinal, 'D14')));
  const rowCodes = new Map();
  for (const m of rinXml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const c = /<c\b[^>]*\br="A\d+"[^>]*>[\s\S]*?<t[^>]*>([^<]+)<\/t>/.exec(m[2]);
    if (c) rowCodes.set(c[1].replace(/&amp;/g, '&'), Number(m[1]));
  }
  const oranye = 'A' + (rowCodes.get('1.1.7.01.01') || '0');
  const hijau = 'A' + (rowCodes.get('1.1.7.01.01.01') || '0');
  const kuning = 'A' + (rowCodes.get('1.1.7.01.01.01.002') || '0');
  const fillRgbAt = ref => {
    const xf = styleXf(rinXml, ref);
    const id = Number((/\bfillId="(\d+)"/.exec(xf) || [])[1] || 0);
    return (/<fgColor rgb="([A-F0-9]+)"/.exec(fills[id] || '') || [])[1] || '';
  };
  const boldAt = (xml, ref, sourceFonts, sourceStyles) => {
    const sid = styleId(xml, ref);
    const xf = sourceStyles[sid] || '';
    const fid = Number((/\bfontId="(\d+)"/.exec(xf) || [])[1] || 0);
    return /<b\b/.test(sourceFonts[fid] || '');
  };
  check('baris kode 7 digit oranye + bold', fillRgbAt(oranye) === 'FFFCE4D6' && boldAt(rinXml, oranye, fonts, xfs), `${oranye} ${fillRgbAt(oranye)}`);
  check('baris kode 9 digit hijau + bold', fillRgbAt(hijau) === 'FFD9EAD3' && boldAt(rinXml, hijau, fonts, xfs), `${hijau} ${fillRgbAt(hijau)}`);
  check('baris kode 12 digit kuning + bold', fillRgbAt(kuning) === 'FFFFF2CC' && boldAt(rinXml, kuning, fonts, xfs), `${kuning} ${fillRgbAt(kuning)}`);
  const itemKuning = [...rinXml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].find(m => /<c\b[^>]*\br="A\d+"[^>]*>[\s\S]*?<t[^>]*>1\.1\.7\.01\.01\.01\.002<\/t>/.test(m[2]));
  const itemKuningRef = itemKuning ? 'A' + itemKuning[1] : '';
  check('kode barang 12 digit kuning + bold seperti aplikasi', itemKuningRef && fillRgbAt(itemKuningRef) === 'FFFFF2CC' && boldAt(rinXml, itemKuningRef, fonts, xfs), `${itemKuningRef} ${fillRgbAt(itemKuningRef)}`);

  /* Permintaan pemilik: semua kode rekening bold KECUALI kode tepat 15 digit.
   * Periksa XLSX keluaran nyata, bukan hanya helper atau konfigurasi exporter. */
  let rowsBold = 0, rowsNormal15 = 0, rowsWrong = [];
  for (const m of rinXml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowNo = Number(m[1]);
    const a = /<c\b[^>]*\br="A\d+"[^>]*>[\s\S]*?<t[^>]*>([^<]+)<\/t>/.exec(m[2]);
    if (!a) continue;
    const code = a[1].replace(/&amp;/g, '&');
    const digitsOnly = code.replace(/\D/g, '');
    const digits = digitsOnly.length;
    if (!digits) continue;
    const expectedBold = !(digits === 15 && code.endsWith('.' + digitsOnly.slice(-3)));
    const actualBold = boldAt(rinXml, 'A' + rowNo, fonts, xfs);
    if (actualBold) rowsBold++;
    if (digits === 15 && !actualBold) rowsNormal15++;
    if (actualBold !== expectedBold) rowsWrong.push(`${rowNo}:${code} (${digits} digit, bold=${actualBold})`);
  }
  check('semua kode rekening selain tepat 15 digit bold', rowsWrong.length === 0, rowsWrong.slice(0, 8).join('; ') || `${rowsBold} baris bold`);
  check('kode rekening 15 digit tetap tidak bold', rowsNormal15 > 0, `${rowsNormal15} baris non-bold terverifikasi`);
  check('paragraf surat tetap pada sel merge A18:I18', /<mergeCell[^>]*ref="A18:I18"/.test(baXmlFinal));
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(result.buffer);
  check('workbook dapat dibuka ExcelJS', workbook.worksheets.length === 3);
  console.log('OUTPUT', outputPath, 'rows', result.rows, 'items', result.items, 'purchases', result.purchases, 'bytes', result.buffer.length);
})().catch(error => { console.error(error.stack); process.exitCode = 1; });

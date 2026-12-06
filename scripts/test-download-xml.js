'use strict';

const assert = require('assert');
const fs = require('fs');
const JSZip = require('jszip');
const os = require('os');
const path = require('path');
const { fullExport } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const baseFile = require('./_fixture').pastikanCurrentXlsx();
const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'tests', 'golden', 'fixtures', 'bosp-2026-sample.json'), 'utf8'));
const payload = {
  ...fixture.payload,
  meta: { ...fixture.payload.meta, kabupaten: 'Kabupaten Uji', provinsi: 'Provinsi Uji' }
};

(async () => {
  const output = path.join(os.tmpdir(), `bosp-xml-${process.pid}-${Date.now()}.xlsx`);
  try {
    await fullExport(payload, output, baseFile, {});
    const zip = await JSZip.loadAsync(fs.readFileSync(output));
    assert.ok(!zip.file('xl/calcChain.xml'), 'hasil export tidak boleh memiliki calcChain.xml');
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const contentTypes = await zip.file('[Content_Types].xml').async('string');
    assert.ok(!/calcChain/.test(rels), 'relationship calcChain harus dihapus');
    assert.ok(!/calcChain\.xml/.test(contentTypes), 'content type calcChain harus dihapus');
    const workbook = await zip.file('xl/workbook.xml').async('string');
    assert.ok(/<workbook[\s\S]*<sheets[\s\S]*<\/workbook>/.test(workbook), 'workbook.xml tetap valid');
    const sheet11 = await zip.file('xl/worksheets/sheet11.xml').async('string');
    assert.ok(/<worksheet[\s\S]*<sheetData>[\s\S]*<\/worksheet>/.test(sheet11), 'sheet11.xml tetap valid');
    assert.ok((sheet11.match(/<f(?:\s[^>]*)?>/g) || []).length > 0, 'formula sheet11 yang tidak ditargetkan tetap ada');
    console.log('Download XML tests: PASS');
  } finally {
    try { fs.unlinkSync(output); } catch (_) { /* output sudah dibersihkan */ }
  }
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});

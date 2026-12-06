'use strict';
/*
 * Penulis workbook PAJAK.
 *
 * Template PAJAK yang dipakai berisi tiga sheet: BKU, PAJAK, dan BHP. Sheet BKU
 * WAJIB ada karena fullExport() membacanya lebih dulu
 * (`const bkuPath = await sheetPath(zip, 'BKU')`) dan bagian itu tidak dibungkus
 * try/catch. Sheet BHP dan PAJAK opsional, masing-masing sudah punya try/catch
 * sendiri di fullExport(), begitu juga Rekap_Semester I dan RO yang memang tidak
 * ada di template ini.
 *
 * Dua berkas template:
 *  - template-bku-pajak-bhp.xlsx        -> akun sekolah, sheet PAJAK 1..1503 baris
 *  - template-bku-pajak-bhp-Admin.xlsx  -> akun admin, sheet PAJAK 1..5000 baris
 *    (versi diperluas supaya muat banyak sekolah lewat offset baris)
 *
 * Modul ini hanya MEMANGGIL fullExport() yang sudah ada; ia tidak mengubah
 * lib/xlsx-ops.js sama sekali.
 */

const path = require('path');
const fs = require('fs');
const { fullExport } = require('./xlsx-ops');

const PAJAK_TEMPLATE_XLSX = process.env.BOSP_PAJAK_XLSX
  ? path.resolve(process.env.BOSP_PAJAK_XLSX)
  : require('./app-paths').resourcePath('template', 'template-bku-pajak-bhp.xlsx');

const PAJAK_ADMIN_TEMPLATE_XLSX = process.env.BOSP_PAJAK_ADMIN_XLSX
  ? path.resolve(process.env.BOSP_PAJAK_ADMIN_XLSX)
  : require('./app-paths').resourcePath('template', 'template-bku-pajak-bhp-Admin.xlsx');

/**
 * Tulis workbook PAJAK ke outPath.
 *
 * @param {object}  o
 * @param {object}  o.payload          payload sekolah (bku/bhp/metadata)
 * @param {string}  o.outPath          tujuan penulisan
 * @param {boolean} o.admin            true -> pakai template admin (5000 baris)
 * @param {object}  o.pajakOverrides   override PAJAK untuk satu sekolah
 * @param {Array}   o.pajakBySchool    daftar { overrides, rowOffset } untuk banyak sekolah
 */
async function writePajakWorkbook({ payload, outPath, admin = false, pajakOverrides = {}, pajakBySchool = null }) {
  const template = admin ? PAJAK_ADMIN_TEMPLATE_XLSX : PAJAK_TEMPLATE_XLSX;
  if (!fs.existsSync(template)) {
    const error = new Error('Template PAJAK tidak ditemukan: ' + template);
    error.code = 'PAJAK_TEMPLATE_MISSING';
    throw error;
  }
  /* npsnPerBaris: kolom A tabel BKU (berjudul "NPSN") diisi NPSN sekolah pada
   * setiap baris. Diminta pemilik 2026-12-06 — sebelumnya kolom itu kosong pada
   * unduhan card 1. Penanda ini SENGAJA hanya dikirim dari sini, supaya unduhan
   * Template Lengkap (card 3) yang memakai fullExport() langsung tidak berubah. */
  const extra = {
    npsnPerBaris: true,
    ...(Array.isArray(pajakBySchool) && pajakBySchool.length ? { pajakBySchool } : {})
  };
  await fullExport(payload, outPath, template, pajakOverrides || {}, extra);
  return outPath;
}

module.exports = {
  writePajakWorkbook,
  PAJAK_TEMPLATE_XLSX,
  PAJAK_ADMIN_TEMPLATE_XLSX
};

'use strict';

/*
 * parser-panas.js — panaskan mesin pembaca PDF sekali setelah server menyala
 * (usulan no. 6).
 *
 * Masalahnya: `lib/parser.js` memakai pdfjs-dist, yang menyiapkan worker, font, dan
 * CMap pada pembacaan PERTAMA. Berkas modulnya sudah dimuat saat server mulai
 * (server.js meng-require parser di baris atas), tapi biaya pdfjs baru keluar saat
 * parsePdf dipanggil — dan itu terjadi tepat ketika pengguna menekan "Unggah PDF".
 * Unggahan pertama karena itu terasa jauh lebih lambat daripada unggahan berikutnya.
 *
 * Yang dilakukan modul ini: satu kali, beberapa saat setelah server siap, parse sebuah
 * PDF satu halaman yang dibuat sendiri (di memori, tanpa menyentuh berkas apa pun).
 * Sesudah itu jalur unggahan pengguna sudah "hangat".
 *
 * Batasan yang dijaga:
 *   - HANYA memanaskan; tidak mengubah parser, tidak menyentuh template, dan tidak
 *     menulis berkas — hasil unduhan tidak terpengaruh sama sekali.
 *   - Tidak jalan saat pengujian (BOSP_TEST_MODE) supaya uji tetap cepat & bersih.
 *   - Bisa dimatikan dengan BOSP_PANAS=off.
 *   - Semua galat ditelan: pemanasan tidak boleh menggagalkan start aplikasi.
 */

const PANAS_TUNDA_MS = 2000;

/** PDF satu halaman kosong, disusun dengan tabel xref yang benar. */
function pdfMinimal() {
  const objek = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    null, // stream isi, diisi di bawah
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  const isi = 'BT /F1 12 Tf 20 100 Td (pemanasan parser) Tj ET';
  objek[3] = '<< /Length ' + Buffer.byteLength(isi) + ' >>\nstream\n' + isi + '\nendstream';

  let pdf = '%PDF-1.4\n';
  const offset = [];
  objek.forEach((badan, i) => {
    offset.push(Buffer.byteLength(pdf));
    pdf += (i + 1) + ' 0 obj\n' + badan + '\nendobj\n';
  });
  const mulaiXref = Buffer.byteLength(pdf);
  pdf += 'xref\n0 ' + (objek.length + 1) + '\n0000000000 65535 f \n';
  for (const o of offset) pdf += String(o).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size ' + (objek.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + mulaiXref + '\n%%EOF\n';
  return Buffer.from(pdf, 'latin1');
}

function dimatikan() {
  const saklar = String(process.env.BOSP_PANAS || '').trim().toLowerCase();
  if (saklar === 'off' || saklar === '0' || saklar === 'mati') return 'BOSP_PANAS=off';
  if (String(process.env.BOSP_TEST_MODE || '').trim() === 'true') return 'mode uji';
  return null;
}

/**
 * Jadwalkan pemanasan. Tidak pernah melempar dan tidak pernah menahan start server.
 * @returns {Promise<{dipanaskan:boolean, ms?:number, alasan?:string, galat?:string}>}
 */
function hangatkan({ tundaMs = PANAS_TUNDA_MS } = {}) {
  const alasan = dimatikan();
  if (alasan) return Promise.resolve({ dipanaskan: false, alasan });

  return new Promise(resolve => {
    const jadwal = setTimeout(async () => {
      const mulai = Date.now();
      try {
        const { parsePdf } = require('./parser');
        await parsePdf(pdfMinimal());
        const ms = Date.now() - mulai;
        if (String(process.env.BOSP_PANAS_LOG || '').trim() === '1') {
          console.log('[parser-panas] mesin pembaca PDF siap dalam ' + ms + ' ms');
        }
        resolve({ dipanaskan: true, ms });
      } catch (e) {
        /* Pemanasan gagal bukan alasan aplikasi berhenti: unggahan pengguna tetap
         * akan memicu inisialisasi seperti biasa. */
        resolve({ dipanaskan: false, galat: e && e.message });
      }
    }, Math.max(0, Number(tundaMs) || 0));
    if (jadwal.unref) jadwal.unref();
  });
}

module.exports = { hangatkan, dimatikan, pdfMinimal };

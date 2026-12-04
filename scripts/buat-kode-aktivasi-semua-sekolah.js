/* Membuat kode aktivasi untuk SEMUA sekolah, kecuali Kecamatan Purwadadi.
 *
 * Arahan pemilik 2026-12-04:
 *   - kode aktivasi berlaku SELAMANYA;
 *   - semua sekolah kecuali Kecamatan Purwadadi;
 *   - hasilnya berkas Excel supaya mudah dibagikan.
 *
 * Bentuk kode: 8 karakter (arahan pemilik berikutnya pada hari yang sama: kode
 * bertanda tangan 273 karakter terlalu panjang). Kode diturunkan dari NPSN oleh
 * `lib/persetujuan-akun.js`, jadi tidak perlu kunci privat PRO dan tidak ada daftar
 * yang harus ikut disebar. Setiap kode DIPERIKSA ULANG dengan verifikator yang
 * dipakai aplikasi sekolah sebelum ditulis ke Excel — kalau ada satu saja yang
 * gagal, skrip berhenti dan tidak menulis berkas.
 *
 * Jalankan: node scripts/buat-kode-aktivasi-semua-sekolah.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { DatabaseSync } = require('node:sqlite');
const ExcelJS = require('exceljs');

const persetujuanAkun = require('../lib/persetujuan-akun');

const KECAMATAN_DIKECUALIKAN = 'Purwadadi';
const AKAR_DATA = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'BOSP', 'data');
const BERKAS_DB = path.join(AKAR_DATA, 'bosp.db');
const FOLDER_KELUARAN = path.join(__dirname, '..', 'outputs');

function hentikan(pesan) {
  console.error('GAGAL: ' + pesan);
  process.exit(1);
}

if (!fs.existsSync(BERKAS_DB)) hentikan('basis data tidak ada di ' + BERKAS_DB);

const db = new DatabaseSync(BERKAS_DB, { readOnly: true });

const baris = db.prepare(`
  select s.npsn, s.nama_sekolah, s.status, k.nama as kecamatan
  from schools s
  left join kecamatan k on k.id = s.kecamatan_id
  where lower(trim(coalesce(k.nama, ''))) <> lower(?)
  order by k.nama, s.nama_sekolah
`).all(KECAMATAN_DIKECUALIKAN);

if (!baris.length) hentikan('tidak ada sekolah yang terbaca dari basis data.');

const issuedAt = Date.now();
const hasil = [];
const gagal = [];
const sudahAda = new Set();
const kodeTerpakai = new Map();

for (const s of baris) {
  const npsn = String(s.npsn || '').replace(/\D/g, '');
  if (!persetujuanAkun.NPSN_RE.test(npsn)) { gagal.push({ ...s, alasan: 'NPSN tidak sah' }); continue; }
  if (sudahAda.has(npsn)) { gagal.push({ ...s, alasan: 'NPSN ganda' }); continue; }
  sudahAda.add(npsn);
  let kode;
  try {
    kode = persetujuanAkun.buatKodeAktivasi(npsn);
  } catch (e) {
    gagal.push({ ...s, alasan: e.message });
    continue;
  }
  /* Dua sekolah tidak boleh menerima kode yang sama — kalau itu terjadi, satu kode
   * akan sah untuk dua NPSN dan berkas ini tidak boleh dipakai. */
  if (kodeTerpakai.has(kode)) { gagal.push({ ...s, alasan: 'kode bentrok dengan NPSN ' + kodeTerpakai.get(kode) }); continue; }
  kodeTerpakai.set(kode, npsn);
  const periksa = persetujuanAkun.verifyKodePersetujuan(kode, { npsn });
  if (!periksa.ok) { gagal.push({ ...s, alasan: 'verifikasi gagal: ' + periksa.kodeAlasan }); continue; }
  hasil.push({ npsn, nama: String(s.nama_sekolah || '').trim(), kecamatan: String(s.kecamatan || '').trim(), kode });
}

if (gagal.length) {
  console.error('Ada ' + gagal.length + ' sekolah yang gagal dibuatkan kode:');
  console.error(JSON.stringify(gagal.slice(0, 10), null, 1));
  hentikan('berkas Excel tidak ditulis supaya tidak ada daftar yang setengah jadi.');
}

const sekarang = new Date(issuedAt);
const stempel = sekarang.toISOString().slice(0, 10);
const namaBerkas = 'Kode-Aktivasi-Sekolah-' + stempel + '.xlsx';

async function tulisExcel() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Kertas Kerja BOSP';
  wb.created = sekarang;

  const ws = wb.addWorksheet('Kode Aktivasi', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'NO', key: 'no', width: 6 },
    { header: 'NPSN', key: 'npsn', width: 12 },
    { header: 'NAMA SEKOLAH', key: 'nama', width: 42 },
    { header: 'KECAMATAN', key: 'kecamatan', width: 18 },
    { header: 'KODE AKTIVASI (8 KARAKTER)', key: 'kode', width: 26 },
    { header: 'MASA BERLAKU', key: 'berlaku', width: 16 }
  ];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  hasil.forEach((r, i) => {
    const row = ws.addRow({ no: i + 1, npsn: r.npsn, nama: r.nama, kecamatan: r.kecamatan, kode: r.kode, berlaku: 'Selamanya' });
    row.getCell('npsn').numFmt = '@';
    row.getCell('kode').alignment = { vertical: 'top', horizontal: 'center' };
    row.alignment = { vertical: 'top' };
  });

  const ws2 = wb.addWorksheet('Cara Pakai');
  ws2.columns = [{ width: 100 }];
  [
    'KODE AKTIVASI AKUN KERTAS KERJA BOSP',
    '',
    '1. Buka aplikasi Kertas Kerja BOSP di komputer sekolah.',
    '2. Buka formulir pembuatan akun.',
    '3. Isi NPSN sekolah, lalu tekan Cek Data.',
    '4. Ketik KODE AKTIVASI 8 karakter sekolah itu pada bilah "Kode Aktivasi dari Admin Kecamatan" di bawah kolom NPSN.',
    '5. Tekan Simpan. Akun sekolah langsung dibuat dan perangkat itu terikat.',
    '',
    'CATATAN',
    '- Kode hanya 8 karakter, tanpa huruf I, O, dan tanpa angka 0 dan 1.',
    '- Satu kode hanya sah untuk NPSN yang tertulis di kolom NPSN pada lembar "Kode Aktivasi".',
    '- Kode berlaku selamanya, jadi simpan berkas ini di tempat yang aman.',
    '- Kecamatan Purwadadi tidak termasuk dalam daftar ini.',
    '- Kalau kode hilang, Admin Kecamatan bisa membuat ulang lewat alat kode PRO: masukkan NPSN, tekan "Buat Kode Aktivasi".',
    '',
    'Berkas dibuat: ' + sekarang.toLocaleString('id-ID')
  ].forEach(t => ws2.addRow([t]));
  ws2.getRow(1).font = { bold: true, size: 14 };
  ws2.getRow(10).font = { bold: true };

  if (!fs.existsSync(FOLDER_KELUARAN)) fs.mkdirSync(FOLDER_KELUARAN, { recursive: true });
  const tujuan = path.join(FOLDER_KELUARAN, namaBerkas);
  await wb.xlsx.writeFile(tujuan);
  return tujuan;
}

tulisExcel().then(tujuan => {
  const perKecamatan = {};
  for (const r of hasil) perKecamatan[r.kecamatan] = (perKecamatan[r.kecamatan] || 0) + 1;
  console.log('OK sekolah: ' + hasil.length + ' (kecamatan: ' + Object.keys(perKecamatan).length + ')');
  console.log('Dikecualikan: ' + KECAMATAN_DIKECUALIKAN);
  console.log('Berkas: ' + tujuan);
}).catch(e => hentikan(e.message));

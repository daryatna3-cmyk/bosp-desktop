/* Membuat berkas Excel kode aktivasi untuk SATU kecamatan.
 *
 * Kenapa skrip ini terpisah dari buat-kode-aktivasi-semua-sekolah.js:
 * skrip lama sengaja MENGEcualikan Kecamatan Purwadadi (arahan pemilik
 * 2026-12-04). Itu tidak diubah — supaya berkas yang sudah dibagikan tetap
 * cocok dengan skripnya. Skrip ini dipakai kalau satu kecamatan memang perlu
 * daftar kodenya sendiri, tanpa mengubah aturan yang lama.
 *
 * Kode diturunkan dari NPSN oleh lib/persetujuan-akun.js dan selalu sama, jadi
 * membuat ulang daftar ini tidak pernah membuat kode lama menjadi tidak sah.
 * Setiap kode diperiksa ulang dengan verifikator yang sama seperti aplikasi
 * sekolah sebelum ditulis. Kalau ada satu yang gagal, berkas tidak ditulis.
 *
 * Jalankan: node scripts/buat-kode-aktivasi-kecamatan.js "Purwadadi"
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { DatabaseSync } = require('node:sqlite');
const ExcelJS = require('exceljs');

const persetujuanAkun = require('../lib/persetujuan-akun');

const kecamatan = String(process.argv[2] || '').trim();
const AKAR_DATA = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'BOSP', 'data');
const BERKAS_DB = path.join(AKAR_DATA, 'bosp.db');
const FOLDER_KELUARAN = path.join(__dirname, '..', 'outputs');

function hentikan(pesan) {
  console.error('GAGAL: ' + pesan);
  process.exit(1);
}

if (!kecamatan) hentikan('sebut nama kecamatan. Contoh: node scripts/buat-kode-aktivasi-kecamatan.js "Purwadadi"');
if (!fs.existsSync(BERKAS_DB)) hentikan('basis data tidak ada di ' + BERKAS_DB);

const db = new DatabaseSync(BERKAS_DB, { readOnly: true });

const baris = db.prepare(`
  select s.npsn, s.nama_sekolah, s.status, k.nama as kecamatan
  from schools s
  left join kecamatan k on k.id = s.kecamatan_id
  where lower(trim(coalesce(k.nama, ''))) = lower(?)
  order by s.nama_sekolah
`).all(kecamatan);

if (!baris.length) hentikan('tidak ada sekolah di kecamatan "' + kecamatan + '".');

const akunTerpasang = new Set(
  db.prepare("select s.npsn from users u join schools s on s.id = u.school_id where u.role = 'SEKOLAH'").all()
    .map(r => String(r.npsn || '').trim())
);

const hasil = [];
const gagal = [];
const kodeTerpakai = new Map();

for (const s of baris) {
  const npsn = String(s.npsn || '').replace(/\D/g, '');
  if (!persetujuanAkun.NPSN_RE.test(npsn)) { gagal.push({ npsn, alasan: 'NPSN tidak sah' }); continue; }
  let kode;
  try {
    kode = persetujuanAkun.buatKodeAktivasi(npsn);
  } catch (e) {
    gagal.push({ npsn, alasan: e.message });
    continue;
  }
  if (kodeTerpakai.has(kode)) { gagal.push({ npsn, alasan: 'kode bentrok dengan NPSN ' + kodeTerpakai.get(kode) }); continue; }
  kodeTerpakai.set(kode, npsn);
  const periksa = persetujuanAkun.verifyKodePersetujuan(kode, { npsn });
  if (!periksa.ok) { gagal.push({ npsn, alasan: 'verifikasi gagal: ' + periksa.kodeAlasan }); continue; }
  hasil.push({
    npsn,
    nama: String(s.nama_sekolah || '').trim(),
    kode,
    sudahPunyaAkun: akunTerpasang.has(npsn)
  });
}

if (gagal.length) {
  console.error('Ada ' + gagal.length + ' sekolah gagal dibuatkan kode:');
  console.error(JSON.stringify(gagal.slice(0, 10), null, 1));
  hentikan('berkas tidak ditulis supaya tidak ada daftar setengah jadi.');
}

const sekarang = new Date();
const stempel = sekarang.toISOString().slice(0, 10);
const namaBerkas = 'Kode-Aktivasi-' + kecamatan.replace(/[^A-Za-z0-9]+/g, '-') + '-' + stempel + '.xlsx';

async function tulisExcel() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Kertas Kerja BOSP';
  wb.created = sekarang;

  const ws = wb.addWorksheet('Kode Aktivasi', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'NO', key: 'no', width: 6 },
    { header: 'NPSN', key: 'npsn', width: 12 },
    { header: 'NAMA SEKOLAH', key: 'nama', width: 46 },
    { header: 'KODE AKTIVASI (8 KARAKTER)', key: 'kode', width: 26 },
    { header: 'MASA BERLAKU', key: 'berlaku', width: 14 },
    { header: 'AKUN DI LAPTOP INI', key: 'akun', width: 20 }
  ];
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };

  hasil.forEach((r, i) => {
    const row = ws.addRow({
      no: i + 1,
      npsn: r.npsn,
      nama: r.nama,
      kode: r.kode,
      berlaku: 'Selamanya',
      akun: r.sudahPunyaAkun ? 'sudah ada' : 'belum ada'
    });
    row.getCell('npsn').numFmt = '@';
    row.getCell('kode').alignment = { horizontal: 'center' };
  });

  const ws2 = wb.addWorksheet('Cara Pakai');
  ws2.columns = [{ width: 100 }];
  [
    'KODE AKTIVASI — KECAMATAN ' + kecamatan.toUpperCase(),
    '',
    'KODE INI DIPAKAI DI DUA TEMPAT, dan hanya untuk NPSN yang tertulis di lembar "Kode Aktivasi":',
    '',
    'A. MEMBUAT AKUN (sekali saja, saat formulir pendaftaran)',
    '   1. Buka formulir pembuatan akun di komputer sekolah.',
    '   2. Isi NPSN, lalu tekan Cek Data.',
    '   3. Tempel KODE AKTIVASI sekolah itu pada bilah "Kode Aktivasi dari Admin Kecamatan".',
    '   4. Tekan Simpan. Akun dibuat dan perangkat terikat.',
    '',
    'B. MENGIRIM DATA LANGSUNG KE ADMIN (tab Ekspor Paket)',
    '   1. Buka tab Ekspor Paket.',
    '   2. Pada baris "Sinkron ke admin belum aktif", tempel KODE AKTIVASI yang sama.',
    '   3. Tekan Aktifkan. Perangkat berstatus MENUNGGU sampai Admin Kecamatan menyetujui.',
    '   4. Setelah disetujui, tombol "Kirim ke Admin" bisa dipakai.',
    '',
    'CATATAN',
    '- Kode 8 karakter, tanpa huruf I, O, dan tanpa angka 0 dan 1.',
    '- Kode berlaku selamanya dan selalu sama untuk NPSN itu.',
    '- Kalau sekolah hanya perlu MENYERAHKAN BERKAS, tidak perlu kode: pakai tombol "Unduh Paket",',
    '  lalu Admin Kecamatan mengimpornya lewat tab Impor Paket.',
    '- Kolom "AKUN DI LAPTOP INI" hanya menandai apakah akun sekolah itu sudah terdaftar di laptop',
    '  tempat daftar ini dibuat. Di laptop sekolah lain, nilainya akan berbeda.',
    '',
    'Berkas dibuat: ' + sekarang.toLocaleString('id-ID')
  ].forEach(t => ws2.addRow([t]));
  ws2.getRow(1).font = { bold: true, size: 14 };

  if (!fs.existsSync(FOLDER_KELUARAN)) fs.mkdirSync(FOLDER_KELUARAN, { recursive: true });
  const tujuan = path.join(FOLDER_KELUARAN, namaBerkas);
  await wb.xlsx.writeFile(tujuan);
  return tujuan;
}

tulisExcel().then(tujuan => {
  console.log('OK sekolah: ' + hasil.length + ' (kecamatan ' + kecamatan + ')');
  console.log('Sudah punya akun di laptop ini: ' + hasil.filter(r => r.sudahPunyaAkun).length);
  console.log('Berkas: ' + tujuan);
}).catch(e => hentikan(e.message));

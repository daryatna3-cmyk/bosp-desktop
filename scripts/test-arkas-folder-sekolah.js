'use strict';

/*
 * Dua keluhan pemilik (2026-12-05) yang dikunci di sini:
 *
 *   1. LAPTOP LAIN — aplikasi tidak mendeteksi PDF di folder yang disiapkan
 *      saat instalasi, jadi "Ambil dari ARKAS" selalu kosong.
 *      Sebab: main.js membuat folder dari app.getPath('documents') (Electron),
 *      sedangkan server.js menebak sendiri lewat lib/berkas-arkas.js. Di mesin
 *      yang folder Dokumennya dialihkan ke OneDrive / bernama "Dokumen", dua
 *      jalur itu menunjuk folder BERBEDA. Sekarang Electron mengirim jalurnya
 *      lewat BOSP_DOKUMEN_DIR, dan tebakan cadangan didahulukan ke folder yang
 *      sudah berisi "Kertas Kerja BOSP".
 *
 *   2. LAPTOP PEMILIK — login sekolah A, tapi PDF sekolah B di folder yang sama
 *      tetap dipetakan. Tombol Upload PDF sudah menolaknya (validatePdfSchool),
 *      jalur folder belum. Sekarang pemilik berkas diperiksa sebelum barisnya
 *      digabung, draf menyimpan pemiliknya, dan draf lama diuji ulang saat dibuka.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const akar = path.join(__dirname, '..');
const arkas = require(path.join(akar, 'lib', 'berkas-arkas'));
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');
const main = fs.readFileSync(path.join(akar, 'main.js'), 'utf8');
const preload = fs.readFileSync(path.join(akar, 'preload.js'), 'utf8');
const uiArkas = fs.readFileSync(path.join(akar, 'public', 'arkas-folder.js'), 'utf8');

let lulus = 0, gagal = 0;
function cek(nama, syarat, bukti) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal++; console.log('  GAGAL ' + nama + (bukti === undefined ? '' : ' :: ' + bukti)); }
}

/* ---------------------------------------------------------- 1. folder Dokumen */

console.log('\n1. Folder Dokumen yang dipindai');

const envAsli = process.env.BOSP_DOKUMEN_DIR;
process.env.BOSP_DOKUMEN_DIR = path.join(akar, 'temp', 'dokumen-palsu');
cek('BOSP_DOKUMEN_DIR dipakai apa adanya',
  arkas.folderDokumen() === process.env.BOSP_DOKUMEN_DIR, arkas.folderDokumen());
delete process.env.BOSP_DOKUMEN_DIR;

/* Tebakan cadangan: USERPROFILE diarahkan ke folder buatan supaya os.homedir()
 * menunjuk ke sana. "Documents" sengaja dibuat kosong (sisa folder lama Windows)
 * dan "Dokumen" berisi folder aplikasi. */
const akarUji = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-dokumen-'));
const profilLama = process.env.USERPROFILE;
const oneDriveLama = process.env.OneDrive;
process.env.USERPROFILE = akarUji;
delete process.env.OneDrive;
fs.mkdirSync(path.join(akarUji, 'Documents'), { recursive: true });
fs.mkdirSync(path.join(akarUji, 'Dokumen', 'Kertas Kerja BOSP', 'Tahun'), { recursive: true });
cek('tanpa env: memilih folder yang sudah berisi "Kertas Kerja BOSP"',
  arkas.folderDokumen() === path.join(akarUji, 'Dokumen'), arkas.folderDokumen());

fs.rmSync(path.join(akarUji, 'Dokumen'), { recursive: true, force: true });
cek('tanpa folder aplikasi: kembali ke folder yang ada',
  arkas.folderDokumen() === path.join(akarUji, 'Documents'), arkas.folderDokumen());

process.env.USERPROFILE = profilLama;
if (oneDriveLama === undefined) delete process.env.OneDrive; else process.env.OneDrive = oneDriveLama;
if (envAsli !== undefined) process.env.BOSP_DOKUMEN_DIR = envAsli;
fs.rmSync(akarUji, { recursive: true, force: true });

cek('main.js mengirim BOSP_DOKUMEN_DIR dari app.getPath(\'documents\')',
  /env\.BOSP_DOKUMEN_DIR = app\.getPath\('documents'\)/.test(main));
cek('jalur itu dikirim ke proses server, bukan hanya di jendela',
  main.indexOf("env.BOSP_DOKUMEN_DIR = app.getPath('documents')") <
  main.indexOf("spawn(process.execPath, [path.join(APP_ROOT, 'server.js')]"));
cek('tombol Buka folder tersedia di aplikasi', /ipcMain\.handle\('app:buka-folder-arkas'/.test(main));
cek('jembatan preload untuk membuka folder ada',
  /bukaFolderArkas: \(\) => ipcRenderer\.invoke\('app:buka-folder-arkas'\)/.test(preload));
cek('panel ARKAS menampilkan tombol Buka folder', /arkas-buka-folder/.test(uiArkas));

/* ------------------------------------------------- 2. berkas milik sekolah lain */

console.log('\n2. Berkas harus milik sekolah yang sedang masuk');

const folderUji = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-arkas-'));
const dokumen = path.join(folderUji, 'Dokumen');
const folderBku = arkas.folderJenis(dokumen, 2026, 'BKU');
fs.mkdirSync(folderBku, { recursive: true });

const isiBerkas = {
  'Juli 2026.pdf': { meta: { npsn: '20233250', namaSekolah: 'SD NEGERI SIDAMEKAR' }, bku: [{ uraian: 'milik A', pengeluaran: 1000 }], bhp: [] },
  'Agustus 2026.pdf': { meta: { npsn: '99999999', namaSekolah: 'SD NEGERI LAIN' }, bku: [{ uraian: 'milik B', pengeluaran: 2000 }], bhp: [] }
};
/* Isi berkas memuat namanya sendiri, jadi pembaca palsu bisa memilih hasil
 * seperti parsePdf asli yang hanya menerima buffer. */
for (const nama of Object.keys(isiBerkas)) {
  fs.writeFileSync(path.join(folderBku, nama), '%PDF-1.4 ' + nama + '\n');
}
const pembaca = buffer => {
  const teks = buffer.toString('utf8');
  const kunci = Object.keys(isiBerkas).find(n => teks.includes(n));
  if (!kunci) throw new Error('PDF tidak dikenal');
  return isiBerkas[kunci];
};
const daftar = Object.keys(isiBerkas).map((nama, i) => ({
  nama, jalur: path.join(folderBku, nama), mtime: i + 1
}));

/* Aturan yang sama dengan validatePdfSchool: NPSN dan nama wajib sama. */
function tolakBilaBeda(isi) {
  const npsn = String(isi && isi.meta && isi.meta.npsn || '').trim();
  const nama = String(isi && isi.meta && isi.meta.namaSekolah || '').trim();
  if (!npsn || !nama) {
    const galat = new Error('PDF ditolak: NPSN dan Nama Sekolah tidak terbaca dari isi PDF.');
    galat.code = 'PDF_IDENTITY_MISSING';
    throw galat;
  }
  if (npsn !== '20233250' || nama !== 'SD NEGERI SIDAMEKAR') {
    const galat = new Error('PDF ditolak: NPSN dan Nama Sekolah tidak sesuai dengan sekolah yang sedang login.');
    galat.code = 'PDF_SCHOOL_MISMATCH';
    throw galat;
  }
}

(async () => {
  const semua = await arkas.bacaBerkas(daftar, pembaca);
  cek('tanpa pemeriksaan: dua berkas ikut terbaca (keadaan sebelum diperbaiki)',
    semua.bku.length === 2 && semua.ditolak.length === 0, JSON.stringify(semua.bku));

  const terjaga = await arkas.bacaBerkas(daftar, pembaca, { validasi: tolakBilaBeda });
  cek('berkas sekolah lain tidak menyumbang satu baris pun',
    terjaga.bku.length === 1 && terjaga.bku[0].uraian === 'milik A', JSON.stringify(terjaga.bku));
  cek('berkas yang ditolak dilaporkan, bukan didiamkan',
    terjaga.ditolak.length === 1 && terjaga.ditolak[0].nama === 'Agustus 2026.pdf' &&
    terjaga.ditolak[0].kode === 'PDF_SCHOOL_MISMATCH', JSON.stringify(terjaga.ditolak));
  cek('pemilik berkas dicatat untuk disimpan di draf',
    terjaga.identitas && terjaga.identitas.npsn === '20233250', JSON.stringify(terjaga.identitas));
  cek('berkas yang lolos pemeriksaan tetap tercatat sebagai sumber',
    terjaga.terbaca.length === 1 && terjaga.terbaca[0] === 'Juli 2026.pdf', JSON.stringify(terjaga.terbaca));

  cek('cariBerkas menemukan berkas berdasarkan nama',
    arkas.cariBerkas({ dokumen, tahun: 2026, nama: 'Juli 2026.pdf' }) === path.join(folderBku, 'Juli 2026.pdf'));
  cek('cariBerkas mengembalikan null bila berkas sudah tidak ada',
    arkas.cariBerkas({ dokumen, tahun: 2026, nama: 'Desember 2026.pdf' }) === null);

  /* ------------------------------- 2b. pindai menolak sejak awal, bukan saat simpan */

  console.log('\n2b. Pindai menolak berkas asing sejak awal (seperti Upload PDF)');

  arkas.kosongkanCacheIsi();
  let jumlahBaca = 0;
  const pembacaHitung = buffer => { jumlahBaca += 1; return pembaca(buffer); };

  const pindaiPertama = await arkas.pindai({
    dokumen, tahun: 2026, bacaPdf: pembacaHitung, validasi: tolakBilaBeda
  });
  cek('berkas sekolah lain muncul sebagai ditolak saat pindai',
    pindaiPertama.ditolak.length === 1 && pindaiPertama.ditolak[0].nama === 'Agustus 2026.pdf',
    JSON.stringify(pindaiPertama.ditolak));
  cek('berkas sekolah lain tidak dihitung "tersedia"',
    pindaiPertama.berkas.length === 1 && pindaiPertama.berkas[0].nama === 'Juli 2026.pdf',
    JSON.stringify(pindaiPertama.berkas.map(b => b.nama)));
  cek('bulan milik berkas asing tampil kosong di semester',
    pindaiPertama.semester['Semester II 2026'].bku.length === 1 &&
    pindaiPertama.semester['Semester II 2026'].bku[0] === 7,
    JSON.stringify(pindaiPertama.semester['Semester II 2026'].bku));
  cek('setiap berkas dibaca SEKALI saat pindai', jumlahBaca === 2, 'terbaca ' + jumlahBaca + ' kali');

  const pindaiKedua = await arkas.pindai({
    dokumen, tahun: 2026, bacaPdf: pembacaHitung, validasi: tolakBilaBeda
  });
  cek('pindai ulang memakai hasil yang tersimpan (tidak membaca ulang berkas)',
    jumlahBaca === 2 && pindaiKedua.berkas.length === 1, 'terbaca ' + jumlahBaca + ' kali');

  const dariPindai = await arkas.bacaBerkas(pindaiKedua.berkas, pembacaHitung, { validasi: tolakBilaBeda });
  cek('Simpan Draf memakai hasil pindai, tanpa membaca PDF lagi',
    jumlahBaca === 2 && dariPindai.bku.length === 1, 'terbaca ' + jumlahBaca + ' kali');

  fs.rmSync(folderUji, { recursive: true, force: true });
  arkas.kosongkanCacheIsi();

  /* ---------------------------------------------------- 3. sambungan ke rute */

  console.log('\n3. Rute memakai aturan yang sama dengan tombol Upload PDF');

  const rutePindai = /app\.get\('\/api\/arkas\/pindai'[\s\S]*?\n\}\);/.exec(server);
  cek('rute pindai memeriksa pemilik berkas', Boolean(rutePindai) &&
    /validasi: isi => validatePdfSchool\(req, isi && isi\.meta\)/.test(rutePindai[0]));
  cek('rute pindai mengirim daftar berkas yang ditolak', Boolean(rutePindai) &&
    /ditolak: \(hasil\.ditolak \|\| \[\]\)\.map/.test(rutePindai[0]));

  const ruteDraf = /app\.post\('\/api\/arkas\/simpan-draf'[\s\S]*?\n\}\);/.exec(server);
  cek('rute simpan-draf ditemukan', Boolean(ruteDraf));
  cek('simpan-draf juga memakai daftar ditolak dari pindai',
    Boolean(ruteDraf) && /const asing = \(hasil\.ditolak \|\| \[\]\)\.filter/.test(ruteDraf[0]));
  cek('simpan-draf memeriksa pemilik berkas lewat validatePdfSchool',
    Boolean(ruteDraf) && /validasi: isi => validatePdfSchool\(req, isi && isi\.meta\)/.test(ruteDraf[0]));
  cek('berkas sekolah lain ditolak 403 dengan kode PDF_SCHOOL_MISMATCH',
    Boolean(ruteDraf) && /status\(403\)[\s\S]{0,400}PDF_SCHOOL_MISMATCH/.test(ruteDraf[0]));
  cek('draf menyimpan pemilik berkas',
    Boolean(ruteDraf) && /pemilik: dibaca\.identitas/.test(ruteDraf[0]));

  const ruteBuka = /app\.get\('\/api\/arkas\/draf\/:periode'[\s\S]*?\n\}\);/.exec(server);
  cek('rute buka draf menolak draf milik sekolah lain',
    Boolean(ruteBuka) && /DRAF_SEKOLAH_LAIN/.test(ruteBuka[0]));
  cek('draf lama diuji ulang dari berkas sumbernya',
    Boolean(ruteBuka) && /arkasFolder\.cariBerkas\(\{ dokumen, tahun: draf\.tahun, nama \}\)/.test(ruteBuka[0]));

  assert.ok(lulus + gagal > 15, 'jumlah pemeriksaan tidak wajar');
  console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal);
  process.exit(gagal ? 1 : 0);
})().catch(error => {
  console.error('\nUJI BERHENTI: ' + error.message);
  process.exit(1);
});

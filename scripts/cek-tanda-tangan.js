'use strict';

/*
 * cek-tanda-tangan.js — memeriksa apakah installer yang baru dibangun sudah
 * membawa tanda tangan digital, dan menyebutkan apa yang kurang bila belum.
 *
 * Kenapa perlu: tanpa tanda tangan, Windows menampilkan "Windows melindungi PC
 * Anda" / "Unknown publisher" dan guru harus memilih More info → Run anyway.
 * Selama sertifikat belum ada, pemeriksaan ini mencegah orang mengira
 * installernya sudah ditandatangani hanya karena build-nya sukses.
 *
 * CARA PERIKSA
 * Catatan: berkas sistem Windows kadang "Valid" di PowerShell karena tercatat di
 * catalog (.cat) sistem, bukan karena tanda tangannya tertanam. Berkas buatan
 * sendiri tidak punya catalog, jadi yang wajib ada di sini adalah tanda tangan
 * yang tertanam — itulah yang dibaca skrip ini.
 *
 *  - Bagian utama membaca tabel sertifikat (data directory ke-4) dari header PE.
 *    Ini murni membaca berkas, cepat, dan tidak bergantung PowerShell — memanggil
 *    Get-AuthenticodeSignature pada berkas 220 MB pernah menggantung lama sekali.
 *    Ukuran tabel 0 berarti berkasnya memang tidak bertanda tangan.
 *  - Bila tabelnya ada, keabsahan tanda tangan diperiksa dengan signtool kalau
 *    alat itu tersedia (bagian dari Windows SDK). Tanpa signtool, hasilnya
 *    dilaporkan sebagai "ada tanda tangan, keabsahan belum diperiksa" — bukan
 *    dinyatakan sah.
 *
 * Jalankan:
 *   node scripts/cek-tanda-tangan.js              (installer terbaru di dist\)
 *   node scripts/cek-tanda-tangan.js path\ke.exe
 *
 * Keluar dengan kode 0 hanya bila tabel sertifikat ada (dan, bila signtool
 * tersedia, tanda tangannya sah). Selain itu keluar dengan kode 1.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const AKAR = path.join(__dirname, '..');
const FOLDER_DIST = path.join(AKAR, 'dist');

function installerTerbaru() {
  if (!fs.existsSync(FOLDER_DIST)) return null;
  const daftar = fs.readdirSync(FOLDER_DIST)
    .filter((n) => /^BOSP-Setup-.*\.exe$/i.test(n))
    .map((n) => path.join(FOLDER_DIST, n));
  if (!daftar.length) return null;
  /* Versi terbesar dilihat dari angka di nama berkas, bukan waktu berkas —
   * menyalin berkas lama bisa membuat waktunya lebih baru dari yang asli. */
  const angka = (p) => (path.basename(p).match(/\d+\.\d+\.\d+/) || ['0.0.0'])[0]
    .split('.').map(Number);
  return daftar.sort((a, b) => {
    const [ax, ay, az] = angka(a);
    const [bx, by, bz] = angka(b);
    return bx - ax || by - ay || bz - az;
  })[0];
}

/* Membaca data directory "Security" (indeks 4) dari header PE. */
function tabelSertifikat(berkas) {
  const fd = fs.openSync(berkas, 'r');
  const baca = (posisi, panjang) => {
    const buf = Buffer.alloc(panjang);
    const n = fs.readSync(fd, buf, 0, panjang, posisi);
    if (n !== panjang) throw new Error('Berkas terpotong saat dibaca.');
    return buf;
  };
  try {
    if (baca(0, 2).toString('latin1') !== 'MZ') throw new Error('Bukan berkas .exe (tidak ada tanda MZ).');
    const lfanew = baca(0x3c, 4).readUInt32LE(0);
    if (baca(lfanew, 4).toString('latin1') !== 'PE\u0000\u0000') throw new Error('Header PE tidak ditemukan.');
    const offsetOpsional = lfanew + 4 + 20;
    const magic = baca(offsetOpsional, 2).readUInt16LE(0);
    let awalDirektori;
    if (magic === 0x10b) awalDirektori = offsetOpsional + 96;
    else if (magic === 0x20b) awalDirektori = offsetOpsional + 112;
    else throw new Error('Format header opsional tidak dikenal (0x' + magic.toString(16) + ').');
    const isi = baca(awalDirektori + 4 * 8, 8);
    return { rva: isi.readUInt32LE(0), ukuran: isi.readUInt32LE(4) };
  } finally {
    fs.closeSync(fd);
  }
}

function periksaDenganSigntool(berkas) {
  try {
    const keluaran = execFileSync('signtool.exe', ['verify', '/pa', '/v', berkas], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000
    });
    const penerbit = (/Issued to:\s*(.+)/i.exec(keluaran) || [])[1];
    return { tersedia: true, sah: true, penerbit: (penerbit || '').trim() };
  } catch (error) {
    if (error && error.code === 'ENOENT') return { tersedia: false };
    const teks = String((error && (error.stdout || error.message)) || '');
    const penerbit = (/Issued to:\s*(.+)/i.exec(teks) || [])[1];
    return { tersedia: true, sah: false, penerbit: (penerbit || '').trim(), pesan: teks.split('\n')[0] };
  }
}

const diminta = process.argv[2];
const berkas = diminta ? path.resolve(diminta) : installerTerbaru();

if (!berkas || !fs.existsSync(berkas)) {
  console.error('Installer tidak ditemukan. Jalankan npm run dist dulu, atau sebutkan path-nya.');
  process.exit(1);
}

const ukuran = fs.statSync(berkas).size;
console.log('Berkas  : ' + berkas);
console.log('Ukuran  : ' + ukuran + ' byte (' + (ukuran / 1048576).toFixed(1) + ' MB)');

let tabel;
try {
  tabel = tabelSertifikat(berkas);
} catch (error) {
  console.error('Gagal membaca header PE: ' + error.message);
  process.exit(1);
}

console.log('Tabel sertifikat: ' + tabel.ukuran + ' byte' + (tabel.ukuran ? ' (posisi ' + tabel.rva + ')' : ' (kosong)'));
console.log('');

if (!tabel.ukuran) {
  console.log('BELUM DITANDATANGANI. Installer ini tidak membawa tanda tangan yang tertanam');
  console.log('di berkasnya (embedded Authenticode).');
  console.log('Selama begini, Windows tetap menampilkan "Unknown publisher" dan guru harus');
  console.log('memilih More info -> Run anyway.');
  console.log('');
  console.log('Yang dibutuhkan (lihat docs/PENANDATANGANAN-INSTALLER.md):');
  console.log('  1. Sertifikat code signing (.pfx) atau akun Azure Trusted Signing.');
  console.log('  2. Build dengan: CSC_LINK=<path .pfx> CSC_KEY_PASSWORD=<sandi> npm run dist');
  console.log('  3. Periksa ulang dengan skrip ini sampai tabel sertifikat terisi.');
  process.exit(1);
}

const cek = periksaDenganSigntool(berkas);
if (!cek.tersedia) {
  console.log('ADA tanda tangan (tabel sertifikat terisi), tetapi keabsahannya BELUM diperiksa:');
  console.log('signtool.exe tidak ada di PATH. Pasang Windows SDK atau jalankan');
  console.log('Get-AuthenticodeSignature di PowerShell untuk memastikan Status = Valid.');
  process.exit(0);
}
if (cek.sah) {
  console.log('OK: installer ditandatangani dan tanda tangannya sah.');
  if (cek.penerbit) console.log('Penerbit: ' + cek.penerbit);
  process.exit(0);
}
console.log('Tanda tangan ADA tetapi TIDAK SAH: ' + (cek.pesan || 'signtool menolak.'));
if (cek.penerbit) console.log('Penerbit: ' + cek.penerbit);
process.exit(1);

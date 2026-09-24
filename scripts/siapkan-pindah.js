'use strict';
/*
 * SIAPKAN PINDAH LAPTOP — menyalin berkas yang TIDAK ikut lewat git ke sebuah folder tujuan,
 * lalu MEMBUKTIKAN salinannya dengan hash SHA256, dan menulis daftar isi (manifest).
 *
 * Yang disalin (yang tidak dilacak git):
 *   .env · data/ · template/ · _private/ · backup/ · sample/ · Akun Admin.xlsx
 * Yang TIDAK disalin, dengan alasan:
 *   node_modules/  -> cukup `npm install` di laptop baru (176 MB)
 *   kunci SSH      -> JANGAN lewat folder salinan biasa; pindahkan terpisah (USB) dan jaga.
 *                     Skrip ini hanya MENGINGATKAN, tidak menyalinnya.
 *
 * Pemakaian:
 *   node scripts/siapkan-pindah.js --tujuan "E:\bosp-pindah"
 *   node scripts/siapkan-pindah.js --tujuan "E:\bosp-pindah" --sertakan-git
 *     (--sertakan-git menyalin folder .git juga — dipakai HANYA kalau belum ada remote;
 *      kalau sudah push ke remote, tidak perlu.)
 *
 * TIDAK MEMAKU JALUR: akar proyek dihitung dari lokasi berkas ini.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const LF = String.fromCharCode(10);

const argv = process.argv.slice(2);
const idxTujuan = argv.indexOf('--tujuan');
const TUJUAN = idxTujuan >= 0 ? argv[idxTujuan + 1] : null;
const SERTAKAN_GIT = argv.indexOf('--sertakan-git') >= 0;

if (!TUJUAN) {
  console.error('Pakai: node scripts/siapkan-pindah.js --tujuan "<folder tujuan>" [--sertakan-git]');
  process.exit(1);
}

const tujuanAbs = path.resolve(TUJUAN);
if (tujuanAbs.toLowerCase().indexOf(ROOT.toLowerCase()) === 0) {
  console.error('Folder tujuan tidak boleh berada DI DALAM proyek: ' + tujuanAbs);
  process.exit(1);
}

const ITEM = ['.env', 'data', 'template', '_private', 'backup', 'sample', 'Akun Admin.xlsx'];
if (SERTAKAN_GIT) ITEM.push('.git');

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

fs.mkdirSync(tujuanAbs, { recursive: true });

const manifest = [];
let jumlah = 0, totalByte = 0, gagal = 0;

function salin(rel) {
  const asal = path.join(ROOT, rel);
  const tuju = path.join(tujuanAbs, rel);
  let st;
  try { st = fs.statSync(asal); } catch (e) { console.log('  LEWATI (tidak ada): ' + rel); return; }

  if (st.isDirectory()) {
    fs.mkdirSync(tuju, { recursive: true });
    for (const e of fs.readdirSync(asal, { withFileTypes: true })) {
      salin(rel + '/' + e.name);
    }
    return;
  }

  fs.mkdirSync(path.dirname(tuju), { recursive: true });
  fs.copyFileSync(asal, tuju);

  const h1 = sha(asal);
  const h2 = fs.existsSync(tuju) ? sha(tuju) : '(tidak tersalin)';
  const cocok = h1 === h2;
  if (!cocok) gagal++;
  jumlah++;
  totalByte += st.size;
  manifest.push((cocok ? 'COCOK   ' : 'BEDA    ') + h1 + '  ' + String(st.size).padStart(10) + '  ' + rel);
  console.log('  ' + (cocok ? 'COCOK' : 'BEDA ') + '  ' + String(st.size).padStart(10) + '  ' + rel);
}

console.log('=== SIAPKAN PINDAH LAPTOP ===');
console.log('dari  : ' + ROOT);
console.log('tujuan: ' + tujuanAbs);
console.log('');
for (const it of ITEM) salin(it);

const kepala = [
  // Sengaja ASCII saja: berkas ini dibuka di laptop lain dengan penyunting apa pun,
  // dan tanda pisah panjang (em dash) tampil rusak di sebagian penyunting lama.
  'MANIFEST PINDAH LAPTOP - Kertas Kerja BOSP',
  'dibuat : ' + new Date().toISOString(),
  'dari   : ' + ROOT,
  'tujuan : ' + tujuanAbs,
  'berkas : ' + jumlah + ' berkas, ' + (totalByte / 1048576).toFixed(2) + ' MB',
  'hasil  : ' + (gagal === 0 ? 'SEMUA COCOK' : gagal + ' BERKAS BEDA — JANGAN dipakai, salin ulang'),
  '',
  'status   ' + 'sha256'.padEnd(64) + '  ukuran(byte)  jalur',
  '-'.repeat(110)
].join(LF);

fs.writeFileSync(path.join(tujuanAbs, 'MANIFEST-PINDAH.txt'), kepala + LF + manifest.join(LF) + LF, 'utf8');

const cara = [
  'CARA PAKAI DI LAPTOP BARU',
  '',
  '1. Pasang Node.js versi 22 (laptop lama memakai ' + process.versions.node + ').',
  '2. Salin isi folder ini KE DALAM folder proyek di laptop baru',
  '   (menimpa/melengkapi): .env · data/ · template/ · _private/ · backup/ · sample/ · Akun Admin.xlsx' + (SERTAKAN_GIT ? ' · .git' : ''),
  '3. Kalau .git TIDAK disalin: dapatkan proyek dari remote git (git clone).',
  '4. Di dalam folder proyek: npm install',
  '5. Pindahkan kunci SSH secara TERPISAH (USB), ke: ' + path.join(os.homedir(), '.ssh', 'bosp_vps2'),
  '   Jangan pernah menaruh kunci SSH di folder salinan biasa / cloud / pesan.',
  '6. Jalankan: node scripts/periksa-laptop.js  -> harus melaporkan SIAP.',
  '',
  'PERINGATAN: folder ini memuat RAHASIA (.env: kunci Supabase service-role, Google secret,',
  'Midtrans server key). Jangan dikirim lewat WhatsApp/email/cloud publik. Setelah selesai',
  'memindahkan, HAPUS folder salinan ini dari media perantara.'
].join(LF);

fs.writeFileSync(path.join(tujuanAbs, 'CARA-PAKAI.txt'), cara + LF, 'utf8');

console.log('');
console.log('jumlah berkas disalin : ' + jumlah);
console.log('total ukuran          : ' + (totalByte / 1048576).toFixed(2) + ' MB');
console.log(gagal === 0 ? 'HASIL: SEMUA COCOK (dibuktikan dengan sha256)' : 'HASIL: ' + gagal + ' BERKAS BEDA — salin ulang');
console.log('daftar isi  : ' + path.join(tujuanAbs, 'MANIFEST-PINDAH.txt'));
console.log('petunjuk   : ' + path.join(tujuanAbs, 'CARA-PAKAI.txt'));
console.log('');
console.log('INGAT: kunci SSH ' + path.join(os.homedir(), '.ssh', 'bosp_vps2') + ' TIDAK disalin oleh skrip ini.');
console.log('Pindahkan terpisah, dan jangan taruh di folder salinan ini.');
process.exitCode = gagal === 0 ? 0 : 1;

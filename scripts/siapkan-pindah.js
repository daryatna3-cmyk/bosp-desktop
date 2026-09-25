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
const { execSync } = require('child_process');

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

// Daftar ini sengaja MEMUAT SEMUA berkas akar proyek yang tidak dilacak git tapi diperlukan.
// Ditemukan 2026-09-25: tiga berkas akar (dua .xlsm dan satu .png) sebelumnya TIDAK ada di daftar,
// padahal buku kerja acuan SPPD & LPJ serta gambar acuan kwitansi dirujuk oleh dokumen proyek.
const ITEM = [
  '.env',                              // 13 kunci rahasia: Supabase, Google, Midtrans
  'data',                              // sessions.json + data/referensi/kode-*.json (dibaca lib/kwitansi.js)
  'template',                          // current.xlsx (buku kerja HIDUP) + backups/ + versions/ + registry.json
  '_private',
  'backup',
  'sample',
  'tmp',                               // bukti sementara sesi yang dirujuk docs/audit
  'Akun Admin.xlsx',
  'APLIKASI SPPD 5.2 2025.xlsm',       // buku kerja acuan modul SPPD
  'KWITANSI LPJ 2024 BLENDUNG.xlsm',
  'GAMBAR REFERECE KWITANSI.png'       // gambar acuan kwitansi (dirujuk MEMORY & dokumen)
];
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

  // IDEMPOTEN: kalau berkas tujuan sudah identik (sha256 sama), tidak perlu disalin ulang.
  // Ini yang membuat menjalankan ulang alat ini murah setelah salinan pertama.
  const h1 = sha(asal);
  const sudahAda = fs.existsSync(tuju) && sha(tuju) === h1;
  fs.mkdirSync(path.dirname(tuju), { recursive: true });
  if (!sudahAda) fs.copyFileSync(asal, tuju);

  const h2 = fs.existsSync(tuju) ? sha(tuju) : '(tidak tersalin)';
  const cocok = h1 === h2;
  if (!cocok) gagal++;
  jumlah++;
  totalByte += st.size;
  manifest.push((cocok ? 'COCOK   ' : 'BEDA    ') + h1 + '  ' + String(st.size).padStart(10) + '  ' + rel);
  console.log('  ' + (cocok ? (sudahAda ? 'COCOK*' : 'COCOK ') : 'BEDA  ') + '  ' + String(st.size).padStart(10) + '  ' + rel);
}

console.log('=== SIAPKAN PINDAH LAPTOP ===');
console.log('dari  : ' + ROOT);
console.log('tujuan: ' + tujuanAbs);
console.log('');
for (const it of ITEM) salin(it);

/* ---------- riwayat git sebagai SATU berkas bundle ----------
 * Dibuat setelah salinan berkas, dan diverifikasi oleh git sendiri ("complete history").
 * Tanpa langkah ini folder pindahan berisi DATA tapi TIDAK berisi KODE.
 * Bundle dipilih daripada mirror karena lebih kecil (391 MB vs 761 MB), selalu terkini,
 * dan tidak menyentuh FETCH_HEAD (yang pernah gagal dibuat: "Permission denied").
 */
let bundleNama = '';
if (fs.existsSync(path.join(ROOT, '.git'))) {
  bundleNama = 'riwayat-git.bosp.bundle';
  const tujuanBundle = path.join(tujuanAbs, bundleNama);
  console.log('');
  console.log('  membuat bundle riwayat git (bisa memakan waktu)...');
  try {
    execSync('git bundle create "' + tujuanBundle + '" --all', { cwd: ROOT, stdio: 'pipe' });
    const verifikasi = execSync('git bundle verify "' + tujuanBundle + '"', { cwd: ROOT, encoding: 'utf8' });
    const ukuran = fs.statSync(tujuanBundle).size;
    const lengkap = verifikasi.indexOf('complete history') >= 0;
    jumlah++;
    totalByte += ukuran;
    if (!lengkap) gagal++;
    manifest.push((lengkap ? 'COCOK   ' : 'BEDA    ') + '(bundle git; diverifikasi git)'.padEnd(64) + '  ' + String(ukuran).padStart(10) + '  ' + bundleNama);
    console.log('  ' + (lengkap ? 'COCOK ' : 'BEDA  ') + '  ' + String(ukuran).padStart(10) + '  ' + bundleNama + '   (riwayat git LENGKAP)');
  } catch (e) {
    gagal++;
    console.log('  BEDA   gagal membuat bundle riwayat: ' + e.message);
  }
}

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
  '2. Ambil KODE + RIWAYAT dari bundle di folder ini (jangan lupa langkah ini,',
  '   tanpa ini yang tersalin hanya data, bukan kode):',
  '     mkdir bosp',
  '     cd bosp',
  '     git clone "' + path.join(tujuanAbs, bundleNama || 'riwayat-git.bosp.bundle') + '" .',
  '   lalu periksa hasilnya:  git log --oneline -1   dan   git status',
  '3. Salin SELURUH isi folder ini KE DALAM folder proyek itu (menimpa/melengkapi).',
  '   Daftar lengkap ada di MANIFEST-PINDAH.txt.',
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

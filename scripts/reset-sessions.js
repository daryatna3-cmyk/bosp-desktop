'use strict';

/**
 * RESET SESI LOGIN — membebaskan akun yang "tergantung".
 *
 * KENAPA PERLU: saat server dinyalakan, SEMUA sesi yang tersimpan di
 * `data/sessions.json` dihidupkan kembali sebagai sesi aktif akunnya
 * (`server.js` baris 101-107). Akibatnya akun bisa dianggap "sedang aktif di
 * perangkat atau browser lain" sehingga login baru ditolak, padahal pemiliknya
 * hanya membuka satu peramban.
 *
 * Skrip ini mengosongkan daftar sesi (dengan cadangan lebih dulu) sehingga semua
 * akun bisa login lagi. Token TIDAK pernah dicetak — hanya peran, NPSN, dan nama.
 *
 * Pakai:
 *   node scripts/reset-sessions.js            → lihat saja (tidak mengubah apa pun)
 *   node scripts/reset-sessions.js --jalankan → cadangkan lalu kosongkan
 */

const fs = require('fs');
const path = require('path');

const FILE = process.env.BOSP_SESSION_FILE
  ? path.resolve(process.env.BOSP_SESSION_FILE)
  : path.join(__dirname, '..', 'data', 'sessions.json');

const JALANKAN = process.argv.includes('--jalankan');

if (!fs.existsSync(FILE)) {
  console.log(`Tidak ada berkas sesi (${FILE}) — tidak ada yang perlu dibersihkan.`);
  process.exit(0);
}

let isi;
try {
  isi = JSON.parse(fs.readFileSync(FILE, 'utf8').replace(/^\uFEFF/, ''));
} catch (e) {
  console.error(`Berkas sesi tidak terbaca (${FILE}): ${e.message}`);
  process.exit(1);
}

const baris = Array.isArray(isi.sessions) ? isi.sessions : [];
const sekarang = Date.now();

console.log(`Berkas   : ${FILE}`);
console.log(`Sesi     : ${baris.length}\n`);

const perAkun = new Map();
for (const r of baris) {
  const s = r && r.session;
  const u = s && s.user;
  const kunci = s && s.accountKey ? s.accountKey : '(tanpa kunci akun)';
  if (!perAkun.has(kunci)) perAkun.set(kunci, []);
  perAkun.get(kunci).push({
    peran: (u && u.role) || '?',
    npsn: (u && u.npsn) || '-',
    nama: (u && u.username) || '-',
    kedaluwarsa: s && s.expiresAt ? s.expiresAt : 0,
    hidup: Boolean(s && s.expiresAt && s.expiresAt > sekarang)
  });
}

for (const [kunci, daftar] of perAkun.entries()) {
  console.log(`Akun ${kunci} — ${daftar.length} sesi`);
  for (const d of daftar) {
    const sisa = d.hidup ? `sisa ${Math.round((d.kedaluwarsa - sekarang) / 3600000)} jam` : 'SUDAH kedaluwarsa';
    console.log(`  · ${d.peran}  npsn=${d.npsn}  ${d.nama}  (${sisa})`);
  }
  if (daftar.length > 1) {
    console.log('  ⚠️  LEBIH DARI SATU SESI untuk akun ini — inilah yang membuat login baru ditolak.');
  }
}

const hidup = baris.filter(r => r && r.session && r.session.expiresAt > sekarang).length;
console.log(`\nSesi yang masih hidup: ${hidup} dari ${baris.length}`);

if (!JALANKAN) {
  console.log('\nIni baru PEMERIKSAAN — belum ada yang diubah.');
  console.log('Untuk benar-benar mengosongkan: node scripts/reset-sessions.js --jalankan');
  process.exit(0);
}

const cap = `${FILE}.cadangan-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.copyFileSync(FILE, cap);
console.log(`\nCadangan dibuat: ${cap}`);

const keluaran = { version: isi.version || 1, savedAt: new Date().toISOString(), sessions: [] };
const tmp = `${FILE}.tmp`;
fs.writeFileSync(tmp, JSON.stringify(keluaran), { mode: 0o600 });
fs.renameSync(tmp, FILE);
console.log(`Sesi dikosongkan: ${FILE}`);
console.log('\nPENTING: jalankan ulang server supaya daftar sesi aktif di memori ikut bersih.');

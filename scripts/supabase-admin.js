'use strict';

/*
 * Alat administrasi Supabase lewat Management API — dipakai kalau `supabase` CLI
 * tidak tersedia atau tidak bisa login di mesin ini.
 *
 *   node scripts/supabase-admin.js functions    --token-file <berkas>
 *   node scripts/supabase-admin.js deploy <slug> <folder> [--jwt] --token-file <berkas>
 *   node scripts/supabase-admin.js secrets <berkas.json> --token-file <berkas>
 *
 * Kenapa ditulis: percobaan deploy sebelumnya gagal "HTTP 400 — Entrypoint path does
 * not exist" karena mengirim `entrypoint_path` dan `verify_jwt` sebagai field form
 * terpisah. Kontrak endpoint POST /v1/projects/{ref}/functions/deploy hanya menerima
 * dua bagian: `metadata` (objek JSON berisi entrypoint_path/verify_jwt/name) dan
 * `file` (berkasnya). Tanpa `metadata`, server tidak tahu entrypoint-nya.
 *
 * Token TIDAK pernah dicetak. Berkas token sebaiknya dihapus setelah selesai.
 */

const fs = require('fs');
const path = require('path');

const REF = process.env.SUPABASE_PROJECT_REF || 'srjvzhywfpsqeoczddnx';
const API = 'https://api.supabase.com/v1/projects/' + REF;

function arg(nama) {
  const i = process.argv.indexOf('--' + nama);
  if (i === -1) return null;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : true;
}

function token() {
  const berkas = arg('token-file');
  const dariEnv = String(process.env.SUPABASE_ACCESS_TOKEN || '').trim();
  if (dariEnv) return dariEnv;
  if (typeof berkas === 'string') {
    const isi = fs.readFileSync(berkas, 'utf8').trim();
    if (!isi) throw new Error('berkas token kosong');
    return isi;
  }
  throw new Error('token tidak ada: isi SUPABASE_ACCESS_TOKEN atau pakai --token-file');
}

function posisi() {
  // argv: [node, skrip, perintah, ...argumen]
  const sisa = process.argv.slice(3).filter(a => !a.startsWith('--'));
  return sisa;
}

async function panggil(jalur, init = {}) {
  const res = await fetch(API + jalur, {
    ...init,
    headers: { Authorization: 'Bearer ' + token(), ...(init.headers || {}) },
  });
  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = null; }
  return { status: res.status, ok: res.ok, teks, isi };
}

/* ── deploy ────────────────────────────────────────────────────────────────── */
async function deploy(slug, folder, verifyJwt) {
  const berkas = path.join(folder, 'index.ts');
  if (!fs.existsSync(berkas)) throw new Error('tidak ada ' + berkas);

  const metadata = {
    entrypoint_path: 'index.ts',
    name: slug,
    verify_jwt: Boolean(verifyJwt),
  };

  const batas = '----bosp' + Date.now().toString(16);
  const bagian = (nama, nilai, tipe, berkasNama) => Buffer.from(
    '--' + batas + '\r\n' +
    'Content-Disposition: form-data; name="' + nama + '"' +
    (berkasNama ? '; filename="' + berkasNama + '"' : '') + '\r\n' +
    (tipe ? 'Content-Type: ' + tipe + '\r\n' : '') + '\r\n' +
    nilai + '\r\n', 'utf8');

  const tubuh = Buffer.concat([
    bagian('metadata', JSON.stringify(metadata)),
    // filename WAJIB: tanpa itu server menyimpan bagian ini sebagai field biasa,
    // bukan berkas, sehingga entrypoint_path tidak pernah ketemu.
    bagian('file', fs.readFileSync(berkas, 'utf8'), 'application/typescript', 'index.ts'),
    Buffer.from('--' + batas + '--\r\n', 'utf8'),
  ]);

  const hasil = await panggil('/functions/deploy?slug=' + encodeURIComponent(slug), {
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data; boundary=' + batas,
      'Content-Length': String(tubuh.length),
    },
    body: tubuh,
  });

  console.log('HTTP ' + hasil.status);
  console.log(hasil.teks.slice(0, 1200));
  return hasil.ok;
}

/* ── secrets ───────────────────────────────────────────────────────────────── */
async function daftarSecret() {
  // Rahasia fungsi ada di tingkat project, bukan di bawah /functions.
  const hasil = await panggil('/secrets');
  console.log('HTTP ' + hasil.status);
  const daftar = Array.isArray(hasil.isi) ? hasil.isi : [];
  for (const s of daftar) console.log('- ' + (s.name || '?') + '  (diperbarui ' + (s.updated_at || '?') + ')');
  if (!daftar.length) console.log(hasil.teks.slice(0, 600));
}

async function pasangSecret(berkas) {
  const isi = JSON.parse(fs.readFileSync(berkas, 'utf8'));
  const daftar = Array.isArray(isi) ? isi : [isi];
  const hasil = await panggil('/secrets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(daftar),
  });
  console.log('HTTP ' + hasil.status);
  console.log(hasil.teks.slice(0, 800));
  return hasil.ok;
}

/**
 * Hapus secret berdasarkan nama. Dipakai karena POST /secrets hanya MENAMBAH:
 * nama yang sudah ada dilewati tanpa galat (201 tapi nilainya tidak berubah),
 * jadi untuk mengganti nilai langkahnya hapus dulu, lalu pasang lagi.
 */
async function hapusSecret(nama) {
  const hasil = await panggil('/secrets', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nama),
  });
  console.log('HTTP ' + hasil.status);
  console.log(hasil.teks.slice(0, 400));
  return hasil.ok;
}

async function daftarFungsi() {
  const hasil = await panggil('/functions');
  console.log('HTTP ' + hasil.status);
  const daftar = Array.isArray(hasil.isi) ? hasil.isi : [];
  for (const f of daftar) {
    console.log('- ' + f.slug + '  v' + f.version + '  verify_jwt=' + f.verify_jwt +
      '  entry=' + f.entrypoint_path + '  update=' + f.updated_at + '  status=' + f.status);
  }
  if (!daftar.length) console.log(hasil.teks.slice(0, 600));
}

(async () => {
  const perintah = process.argv[2];
  const sisa = posisi();
  try {
    if (perintah === 'deploy') {
      const ok = await deploy(sisa[0], sisa[1], Boolean(arg('jwt')));
      process.exit(ok ? 0 : 1);
    }
    if (perintah === 'secrets' && sisa[0]) {
      const ok = await pasangSecret(sisa[0]);
      process.exit(ok ? 0 : 1);
    }
    if (perintah === 'secret-hapus') {
      const ok = await hapusSecret(sisa);
      process.exit(ok ? 0 : 1);
    }
    if (perintah === 'secret-list') return await daftarSecret();
    if (perintah === 'functions') return await daftarFungsi();
    console.log('perintah: functions | deploy <slug> <folder> [--jwt] | secrets <berkas.json> | secret-list');
    process.exitCode = 1;
  } catch (error) {
    console.error('GAGAL: ' + ((error && error.message) || error));
    process.exitCode = 1;
  }
})();

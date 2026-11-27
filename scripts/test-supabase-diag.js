'use strict';

/*
 * test-supabase-diag.js — uji pemeriksa kredensial dengan server tiruan.
 *
 * Fokus: pesan yang keluar harus menunjuk penyebab yang benar, dan kunci asli
 * tidak boleh ikut tercetak.
 */

const http = require('http');
const { diagnosa, periksaKunci, refDariUrl, uraiJwt } = require('../lib/supabase-diag');

let lulus = 0;
const gagal = [];
function check(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}
function equal(nama, dapat, harus) {
  check(nama, dapat === harus, 'dapat ' + JSON.stringify(dapat) + ', harus ' + JSON.stringify(harus));
}

function jwt(payload) {
  const enc = obj => Buffer.from(JSON.stringify(obj)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return enc({ alg: 'HS256', typ: 'JWT' }) + '.' + enc(payload) + '.tandasalah';
}

const KUNCI_BENAR = jwt({ role: 'service_role', ref: 'proyekbenar', exp: 2000000000 });
const KUNCI_ANON = jwt({ role: 'anon', ref: 'proyekbenar', exp: 2000000000 });
const KUNCI_PROJECT_LAIN = jwt({ role: 'service_role', ref: 'proyeklain', exp: 2000000000 });

function server(kunciDiterima) {
  return http.createServer((req, res) => {
    const kunci = req.headers.apikey || '';
    if (kunci !== kunciDiterima) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Invalid API key', hint: 'Double check your Supabase `anon` or `service_role` API key.' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([{ id: 'kab-1' }]));
  });
}

async function main() {
  console.log('\n[1] Membaca bentuk kunci');
  const infoBenar = periksaKunci(KUNCI_BENAR);
  equal('jenis JWT', infoBenar.jenis, 'JWT');
  equal('role terbaca', infoBenar.role, 'service_role');
  equal('ref terbaca', infoBenar.ref, 'proyekbenar');
  check('sidik jari 12 karakter', /^[0-9a-f]{12}$/.test(infoBenar.sidik || ''), infoBenar.sidik);
  check('awalan kunci hanya 6 karakter', infoBenar.awalan === 'eyJhbG…', infoBenar.awalan);
  check('kunci asli tidak muncul di ringkasan', !JSON.stringify(infoBenar).includes(KUNCI_BENAR));

  equal('kunci publishable dikenali', periksaKunci('sb_publishable_abc123').jenis, 'publishable (format baru)');
  equal('kunci secret format baru dikenali', periksaKunci('sb_secret_abc123').jenis, 'secret (format baru)');
  equal('label ikut tersalin dikenali', periksaKunci('service_role eyJabc').jenis, 'label "service_role" ikut tersalin');
  check('spasi terdeteksi', periksaKunci('abc def').adaSpasi === true);
  check('kutip terdeteksi', periksaKunci('"abc"').adaKutip === true);

  console.log('\n[2] ref dari URL');
  equal('ref project url', refDariUrl('https://abcdefgh.supabase.co'), 'abcdefgh');
  equal('ref host db.', refDariUrl('https://db.abcdefgh.supabase.co'), 'abcdefgh');
  equal('localhost tanpa ref', refDariUrl('http://127.0.0.1:54321'), null);

  console.log('\n[3] Diagnosa terhadap server tiruan');
  const srv = server(KUNCI_BENAR);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + srv.address().port;

  const benar = await diagnosa({ url, kunci: KUNCI_BENAR });
  equal('kunci benar status 200', benar.status, 200);
  check('kunci benar dinyatakan siap', benar.ok === true && benar.saran.some(s => /siap ekspor/.test(s)), JSON.stringify(benar.saran));

  const salah = await diagnosa({ url, kunci: KUNCI_ANON });
  equal('kunci anon ditolak 401', salah.status, 401);
  check('saran menyebut role anon', salah.saran.some(s => /role.*anon|"anon"/.test(s)), JSON.stringify(salah.saran));

  const lain = await diagnosa({ url: 'https://proyekbenar.supabase.co', kunci: KUNCI_PROJECT_LAIN });
  check('saran menyebut project berbeda', lain.saran.some(s => /project lain/.test(s)), JSON.stringify(lain.saran));

  const publishable = await diagnosa({ url: 'https://proyekbenar.supabase.co', kunci: 'sb_publishable_xyz' });
  check('saran menolak kunci publishable', publishable.saran.some(s => /publishable/.test(s)), JSON.stringify(publishable.saran));

  const terpotong = await diagnosa({ url: 'https://proyekbenar.supabase.co', kunci: KUNCI_BENAR.slice(0, 60) });
  check('saran menyebut kunci terpotong', terpotong.saran.some(s => /terpotong/.test(s)), JSON.stringify(terpotong.saran));

  const mati = await diagnosa({ url: 'http://127.0.0.1:1', kunci: KUNCI_BENAR, timeoutMs: 1500 });
  equal('host mati status 0', mati.status, 0);
  check('saran menyebut tidak bisa menghubungi', mati.saran.some(s => /Tidak bisa menghubungi/.test(s)), JSON.stringify(mati.saran));

  // Kunci format baru (sb_secret_...) bukan JWT: tidak boleh dikirim sebagai Bearer.
  const srvBaru = http.createServer((req, res) => {
    const benar = req.headers.apikey === 'sb_secret_uji' && !req.headers.authorization;
    res.writeHead(benar ? 200 : 401, { 'Content-Type': 'application/json' });
    res.end(benar ? JSON.stringify([]) : JSON.stringify({ message: 'Invalid API key' }));
  });
  await new Promise(r => srvBaru.listen(0, '127.0.0.1', r));
  const urlBaru = 'http://127.0.0.1:' + srvBaru.address().port;
  const hasilBaru = await diagnosa({ url: urlBaru, kunci: 'sb_secret_uji' });
  equal('kunci format baru diterima tanpa Authorization', hasilBaru.status, 200);
  await new Promise(r => srvBaru.close(r));

  await new Promise(r => srv.close(r));

  console.log('\n==================================================');
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length);
    for (const g of gagal) console.log('  - ' + g);
  }
  console.log('==================================================');
  process.exit(gagal.length ? 1 : 0);
}

main().catch(e => { console.error('[test-supabase-diag]', e); process.exit(1); });

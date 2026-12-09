/* Uji sisi admin kecamatan: persetujuan perangkat sekolah.
 *
 * Yang dijaga di sini bukan tampilan, tapi tiga hal yang bisa merusak data:
 *  1. Alur buat akun tidak berubah — tidak ada sekolah_id dari klien.
 *  2. Kunci admin tidak pernah ditanam di kode; hanya dibaca dari .env.
 *  3. Id perangkat dari luar cakupan tidak bisa disetujui.
 *
 * Jalankan: node scripts/test-perangkat-admin.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const AKAR = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(AKAR, 'server.js'), 'utf8');
const modul = require('../lib/perangkat-admin');
const html = fs.readFileSync(path.join(AKAR, 'public', 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(AKAR, 'public', 'app.js'), 'utf8');
const sumberModul = fs.readFileSync(path.join(AKAR, 'lib', 'perangkat-admin.js'), 'utf8');
/* Komentar kepala modul menjelaskan kenapa service_role TIDAK dipakai, jadi
 * kata itu memang muncul sebagai prosa. Yang diperiksa harus kode yang benar-
 * benar jalan: komentar dibuang dulu sebelum diperiksa. */
const kodeModul = sumberModul
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:])\/\/.*$/gm, '$1');

let lulus = 0;
const gagal = [];
function cek(nama, fn) {
  try { fn(); lulus += 1; } catch (e) { gagal.push(nama + ' → ' + e.message); }
}

async function cekAsync(nama, fn) {
  try { await fn(); lulus += 1; } catch (e) { gagal.push(nama + ' → ' + e.message); }
}

/* ── 1. modul: bentuk API dan penjagaan kunci ─────────────────────────────── */

cek('modul mengekspor siap/daftar/setujui/cabut', () => {
  for (const nama of ['siap', 'daftar', 'setujui', 'cabut']) {
    assert.strictEqual(typeof modul[nama], 'function', nama + ' bukan fungsi');
  }
});

cek('kunci admin tidak ditanam di kode', () => {
  // Hanya boleh muncul sebagai nama variabel lingkungan, bukan sebagai nilai.
  assert.ok(/process\.env\.BOSP_KUNCI_ADMIN/.test(sumberModul), 'tidak membaca dari env');
  assert.ok(!/kunci\s*[:=]\s*['"][A-Za-z0-9]{8,}['"]/.test(sumberModul), 'ada kunci hardcoded');
});

cek('modul tidak memakai service_role', () => {
  assert.ok(!/SERVICE_ROLE/i.test(kodeModul), 'kode memakai service_role');
  assert.ok(!/process\.env\.SUPABASE_SERVICE_ROLE_KEY/.test(kodeModul), 'kode membaca kunci service_role');
});

cek('modul tidak menyentuh dbLocal', () => {
  assert.ok(!/require\(['"]\.\/db-local['"]\)/.test(kodeModul), 'kode mengimpor db-local');
});

const kunciAsli = process.env.BOSP_KUNCI_ADMIN;
delete process.env.BOSP_KUNCI_ADMIN;

cek('siap() melapor jelas saat kunci admin kosong', () => {
  const hasil = modul.siap();
  assert.strictEqual(hasil.siap, false);
  assert.ok(/BOSP_KUNCI_ADMIN/.test(hasil.alasan), 'pesan tidak menyebut variabel yang harus diisi');
});

/* ── 2. panggilan HTTP dengan fetch tiruan ───────────────────────────────── */

const panggilan = [];
let balasan = { ok: true, perangkat: [] };

global.fetch = async (url, opsi) => {
  panggilan.push({ url, opsi, badan: JSON.parse(opsi.body) });
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify(balasan)
  };
};

(async () => {
  await cekAsync('daftar() menolak sebelum kunci diisi (tanpa memanggil jaringan)', async () => {
    await assert.rejects(() => modul.daftar(), /BOSP_KUNCI_ADMIN/);
    assert.strictEqual(panggilan.length, 0, 'sempat memanggil server tanpa kunci');
  });

  process.env.BOSP_KUNCI_ADMIN = 'kunci-uji-123';

  cek('siap() benar setelah kunci diisi', () => {
    assert.strictEqual(modul.siap().siap, true);
  });

  balasan = {
    ok: true,
    perangkat: [
      { id: 'a1', npsn: '20233250', status: 'menunggu', sidik: 'LAPTOP-BENDAHARA', dibuat_pada: '2026-12-10T01:00:00Z' },
      { id: 'a2', npsn: '20217018', status: 'AKTIF', sidik: 'PC-KEPSEK', dibuat_pada: '2026-12-09T01:00:00Z' },
      { npsn: '20211111', status: 'MENUNGGU' }
    ]
  };

  await cekAsync('daftar() memakai Edge Function yang sudah ada + aksi daftar-perangkat', async () => {
    panggilan.length = 0;
    const hasil = await modul.daftar();
    assert.strictEqual(panggilan.length, 1);
    assert.ok(/\/functions\/v1\/aktivasi-sekolah$/.test(panggilan[0].url), panggilan[0].url);
    assert.strictEqual(panggilan[0].badan.aksi, 'daftar-perangkat');
    assert.strictEqual(panggilan[0].badan.kunci, 'kunci-uji-123');
    // Baris tanpa id dibuang; status dinormalkan ke huruf besar.
    assert.strictEqual(hasil.length, 2);
    assert.strictEqual(hasil[0].status, 'MENUNGGU');
    assert.strictEqual(hasil[1].status, 'AKTIF');
  });

  await cekAsync('daftar({npsn}) meneruskan npsn dan membersihkan non-angka', async () => {
    panggilan.length = 0;
    balasan = { ok: true, perangkat: [] };
    await modul.daftar({ npsn: '20-233-250' });
    assert.strictEqual(panggilan[0].badan.npsn, '20233250');
  });

  await cekAsync('setujui() dan cabut() memakai aksi yang benar', async () => {
    panggilan.length = 0;
    balasan = { ok: true, diubah: 1 };
    await modul.setujui({ id: 'a1' });
    await modul.cabut({ id: 'a2' });
    assert.deepStrictEqual(panggilan.map(p => p.badan.aksi), ['setujui', 'cabut']);
    assert.deepStrictEqual(panggilan.map(p => p.badan.id), ['a1', 'a2']);
  });

  await cekAsync('id kosong ditolak sebelum memanggil server', async () => {
    panggilan.length = 0;
    await assert.rejects(() => modul.setujui({}), /Id perangkat wajib/);
    assert.strictEqual(panggilan.length, 0);
  });

  await cekAsync('penolakan server diteruskan sebagai pesan yang bisa dibaca', async () => {
    global.fetch = async () => ({ ok: false, status: 403, text: async () => JSON.stringify({ ok: false, alasan: 'Kunci admin tidak sah.' }) });
    await assert.rejects(() => modul.daftar(), /Kunci admin tidak sah/);
  });

  /* ── 3. rute server ────────────────────────────────────────────────────── */

  cek('rute perangkat terdaftar dengan penjagaan role yang tepat', () => {
    assert.ok(/app\.get\('\/api\/admin\/region\/perangkat',\s*requireRegionalRead/.test(server), 'GET perangkat tidak ada');
    assert.ok(/app\.post\('\/api\/admin\/region\/setujui-perangkat',\s*requireRegionalUpload/.test(server), 'POST setujui tidak ada');
    assert.ok(/app\.post\('\/api\/admin\/region\/cabut-perangkat',\s*requireRegionalUpload/.test(server), 'POST cabut tidak ada');
  });

  cek('server tidak lagi membaca perangkat_sekolah lewat SQLite lokal', () => {
    // Bug yang pernah ditulis: tabel ini ada di Supabase, bukan bosp.db.
    assert.ok(!/dbRequest\('perangkat_sekolah'/.test(server), 'masih query perangkat_sekolah via dbRequest');
    assert.ok(/perangkatAdmin\.daftar\(\)/.test(server), 'rute tidak memakai modul');
  });

  cek('id perangkat disaring terhadap sekolah dalam cakupan', () => {
    assert.ok(/npsnCakupan/.test(server), 'tidak ada himpunan NPSN cakupan');
    assert.ok(/milikCakupan\.has\(id\)/.test(server), 'id tidak diperiksa keanggotaan cakupan');
  });

  cek('kiriman ditolak kalau kunci admin belum diisi', () => {
    assert.ok(/KUNCI_ADMIN_BELUM_DIISI/.test(server), 'tidak ada kode galat untuk kunci kosong');
  });

  /* ── 4. antarmuka ──────────────────────────────────────────────────────── */

  cek('bagian perangkat ada di dalam panel impor', () => {
    const iPanel = html.indexOf('id="panel-impor-paket"');
    const iPerangkat = html.indexOf('id="paket-perangkat"');
    const iTutup = html.indexOf('</section>', iPanel);
    assert.ok(iPanel > -1 && iPerangkat > iPanel, 'bagian perangkat tidak ada di panel impor');
    assert.ok(iPerangkat < iTutup, 'bagian perangkat di luar panel impor');
  });

  cek('kontrol antarmuka lengkap', () => {
    for (const id of ['btn-perangkat-muat', 'btn-perangkat-setujui', 'btn-perangkat-cabut', 'paket-perangkat-isi', 'paket-perangkat-angka', 'paket-perangkat-status']) {
      assert.ok(html.includes('id="' + id + '"'), 'hilang: ' + id);
    }
  });

  cek('tidak ada handler yang salah nama', () => {
    assert.ok(appJs.includes("$('#btn-perangkat-muat')?.addEventListener('click', muatPerangkat)"), 'tombol muat tidak tersambung');
    assert.ok(appJs.includes("$('#btn-perangkat-setujui')?.addEventListener('click', setujuiPerangkat)"), 'tombol setujui tidak tersambung');
    assert.ok(appJs.includes("$('#btn-perangkat-cabut')?.addEventListener('click', cabutPerangkat)"), 'tombol cabut tidak tersambung');
  });

  cek('setiap rute server punya tombol pemakainya', () => {
    // Rute tanpa tombol = kode mati. Tiga rute, tiga pemakai.
    for (const [rute, penanda] of [
      ['/perangkat', 'muatPerangkat'],
      ['/setujui-perangkat', 'setujuiPerangkat'],
      ['/cabut-perangkat', 'cabutPerangkat']
    ]) {
      assert.ok(appJs.includes(rute), 'UI tidak memanggil ' + rute);
      assert.ok(appJs.includes('async function ' + penanda), 'fungsi ' + penanda + ' tidak ada');
    }
  });

  cek('pencabutan tidak punya "cabut semua"', () => {
    // Salah tekan di sini memutus sinkron seluruh sekolah sekaligus.
    const mulai = appJs.indexOf('async function cabutPerangkat');
    assert.ok(mulai > -1, 'fungsi cabut tidak ada');
    const blok = appJs.slice(mulai, mulai + 1400);
    assert.ok(/if \(!ids\.length\)/.test(blok), 'tidak berhenti saat tidak ada yang dipilih');
  });

  cek('perangkat ikut dimuat saat tab impor dibuka', () => {
    const blok = appJs.slice(appJs.indexOf("} else if (mod === 'impor-paket') {"));
    assert.ok(blok.slice(0, 500).includes('muatPerangkat()'), 'tab impor tidak memuat perangkat');
  });

  cek('tidak memakai window.alert/confirm untuk keputusan admin', () => {
    const mulai = appJs.indexOf('let paketPerangkat = []');
    const blok = appJs.slice(mulai, mulai + 6000);
    assert.ok(!/window\.(alert|confirm)/.test(blok), 'ada dialog blocking');
  });

  /* ── 5. penarik data sekolah dari server ──────────────────────────────── */

  const sumberTarik = fs.readFileSync(path.join(AKAR, 'lib', 'tarik-sekolah.js'), 'utf8');
  const kodeTarik = sumberTarik
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
  const fnTarik = fs.readFileSync(path.join(AKAR, 'supabase', 'functions', 'admin-tarik-sekolah', 'index.ts'), 'utf8');

  cek('modul penarik memakai jalur aman', () => {
    assert.ok(/module\.exports = \{ siap, tarik, simpanLokal/.test(sumberTarik), 'ekspor tidak lengkap');
    assert.ok(!/SERVICE_ROLE/i.test(kodeTarik), 'modul memakai service_role');
    assert.ok(/admin-tarik-sekolah/.test(kodeTarik), 'tidak memanggil fungsi penarik');
  });

  cek('penarik tidak pernah membuat sekolah atau akun baru', () => {
    for (const terlarang of ['registerSchoolAccount', "insertRows('schools'", 'createGoogleSchoolUser', 'setActiveAdminPeriod']) {
      assert.ok(!kodeTarik.includes(terlarang), 'penarik memanggil ' + terlarang);
    }
    assert.ok(/getSchoolByNpsn\(npsn\)/.test(kodeTarik), 'tidak mencari sekolah di master lokal');
  });

  cek('dataset kosong tidak ditulis (kalau ditulis, data sekolah terhapus)', () => {
    const i = kodeTarik.indexOf('const baris = Array.isArray(ds.rows)');
    assert.ok(i > -1, 'tidak membaca ds.rows');
    const blok = kodeTarik.slice(i, i + 400);
    assert.ok(/if \(!baris\.length\) continue;/.test(blok), 'tidak berhenti saat baris kosong');
  });

  cek('status terkunci di server ikut dibawa turun', () => {
    // Tanpa ini, dataset LOCKED di pusat jadi SYNCED di laptop kecamatan dan
    // tombol Teruskan bisa mencoba meneruskan data yang sudah dikunci.
    assert.ok(/const statusServer = String\(ds\.status/.test(kodeTarik), 'status server tidak dibaca');
    assert.ok(/\['FORWARDED', 'VERIFIED', 'LOCKED'\]\.includes\(statusServer\)/.test(kodeTarik), 'tidak ada daftar status yang dibawa');
    assert.ok(/tambalan\.locked_at/.test(kodeTarik), 'LOCKED tidak membawa locked_at');
  });

  cek('rute tarik dijaga role kecamatan dan memakai periode aktif', () => {
    assert.ok(/app\.post\('\/api\/admin\/region\/tarik',\s*requireRegionalUpload/.test(server), 'rute tarik tidak ada');
    const i = server.indexOf("'/api/admin/region/tarik'");
    const blok = server.slice(i, i + 2200);
    assert.ok(/activePeriodForAdmin\(req\.currentUser\)/.test(blok), 'tidak memakai periode aktif');
    assert.ok(/listSchoolsInScope/.test(blok), 'tidak membatasi ke sekolah dalam cakupan');
    // NPSN disusun dari master kecamatan, lalu diteruskan ke modul penarik.
    assert.ok(/const npsn = schools\.map/.test(blok), 'NPSN tidak disusun dari master kecamatan');
    assert.ok(/tarikSekolah\.tarik\(\{[\s\S]{0,200}?\bnpsn\b/.test(blok), 'daftar NPSN tidak diteruskan ke modul');
  });

  cek('Edge Function penarik dijaga kunci admin dan hanya status layak', () => {
    assert.ok(/kunciSah\(body\.kunci\)/.test(fnTarik), 'tidak memeriksa kunci');
    assert.ok(/BOSP_KUNCI_ADMIN/.test(fnTarik), 'tidak membaca BOSP_KUNCI_ADMIN');
    assert.ok(/SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED/.test(fnTarik), 'filter status tidak ada');
    assert.ok(/if \(!baris\.length\) continue;/.test(fnTarik), 'bisa mengirim dataset kosong');
  });

  cek('tombol Tarik dari Server ada di panel impor dan tersambung', () => {
    const iPanel = html.indexOf('id="panel-impor-paket"');
    const iTombol = html.indexOf('id="btn-paket-tarik"');
    const iTutup = html.indexOf('</section>', iPanel);
    assert.ok(iTombol > iPanel && iTombol < iTutup, 'tombol tarik di luar panel impor');
    assert.ok(appJs.includes("$('#btn-paket-tarik')?.addEventListener('click', tarikDariServer)"), 'handler tarik tidak tersambung');
    assert.ok(appJs.includes("fetch('/api/admin/region/tarik'"), 'UI tidak memanggil rute tarik');
  });

  cek('setelah menarik, panel kelengkapan dan perangkat ikut disegarkan', () => {
    const i = appJs.indexOf('async function tarikDariServer');
    const blok = appJs.slice(i, i + 1900);
    assert.ok(/await muatInfoPaket\(\)/.test(blok), 'kelengkapan tidak dimuat ulang');
  });

  if (kunciAsli !== undefined) process.env.BOSP_KUNCI_ADMIN = kunciAsli;

  console.log('');
  console.log('LULUS ' + lulus + '/' + (lulus + gagal.length));
  if (gagal.length) {
    console.log('');
    gagal.forEach(g => console.log('GAGAL ' + g));
    process.exitCode = 1;
  }
})();

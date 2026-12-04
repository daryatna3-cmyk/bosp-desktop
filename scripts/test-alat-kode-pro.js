'use strict';

/*
 * test-alat-kode-pro.js — uji alat lokal pembuat kode aktivasi PRO.
 *
 * Yang diuji BUKAN tampilan, melainkan janji-janji yang membuat alat ini aman:
 *   - hanya bisa diakses dengan token yang benar,
 *   - menolak Host yang bukan 127.0.0.1 (celah DNS rebinding),
 *   - kode yang dihasilkan benar-benar lolos verifikator aplikasi,
 *   - menolak membuat kode kalau kunci privat tidak cocok dengan kunci publik app,
 *   - kunci privat tidak pernah ikut terkirim ke browser.
 *
 * Jalankan: node scripts/test-alat-kode-pro.js
 */

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const assert = require('assert');

const { verifyKode, verifyDeviceReleaseCode, uraiKode, PUBLIC_KEY_B64 } = require('../lib/pro-license');
const persetujuan = require('../lib/persetujuan-akun');

const AKAR = path.resolve(__dirname, '..');
const ALAT = path.join(AKAR, 'alat-pro', 'server-kode-pro.js');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-alat-pro-'));

let lulus = 0;
const gagal = [];

function cek(nama, syarat, tambahan) {
  if (syarat) {
    lulus += 1;
    console.log('  PASS  ' + nama);
  } else {
    gagal.push(nama);
    console.log('  GAGAL ' + nama + (tambahan ? '  → ' + tambahan : ''));
  }
}

function jalankan(env) {
  return new Promise((selesai, gagalJalan) => {
    const proses = spawn(process.execPath, [ALAT], {
      cwd: AKAR,
      env: Object.assign({}, process.env, env || {})
    });
    let keluaran = '';
    let sudah = false;
    const batas = setTimeout(() => {
      if (!sudah) { sudah = true; proses.kill(); gagalJalan(new Error('Server tidak siap dalam 15 detik:\n' + keluaran)); }
    }, 15000);

    const periksa = (teks) => {
      const cocok = teks.match(/http:\/\/127\.0\.0\.1:(\d+)\/\?t=([0-9a-f]+)/);
      if (cocok && !sudah) {
        sudah = true;
        clearTimeout(batas);
        selesai({ proses, port: Number(cocok[1]), token: cocok[2], keluaran: () => keluaran });
      }
    };

    proses.stdout.on('data', (d) => { keluaran += d.toString(); periksa(keluaran); });
    proses.stderr.on('data', (d) => { keluaran += d.toString(); });
    proses.on('exit', (kode) => {
      if (!sudah) { sudah = true; clearTimeout(batas); gagalJalan(new Error('Server berhenti (kode ' + kode + '):\n' + keluaran)); }
    });
  });
}

function minta(port, jalur, opsi) {
  opsi = opsi || {};
  const badan = opsi.badan ? Buffer.from(JSON.stringify(opsi.badan)) : null;
  const kepala = Object.assign({}, opsi.kepala || {});
  if (badan) {
    kepala['Content-Type'] = 'application/json';
    kepala['Content-Length'] = badan.length;
  }
  // Host dikirim manual supaya uji DNS rebinding bisa memakai Host palsu.
  kepala.Host = kepala.Host || '127.0.0.1:' + port;

  return new Promise((selesai, gagalJalan) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: jalur,
      method: opsi.method || 'GET',
      headers: kepala
    }, (res) => {
      const potong = [];
      res.on('data', (c) => potong.push(c));
      res.on('end', () => {
        const mentah = Buffer.concat(potong);
        const teks = mentah.toString('utf8');
        let json = null;
        try { json = JSON.parse(teks); } catch (_) { /* balasan HTML */ }
        selesai({
          status: res.statusCode,
          tipe: res.headers['content-type'] || '',
          panjang: mentah.length,
          awal: mentah.slice(0, 8),
          teks,
          json
        });
      });
    });
    req.on('error', gagalJalan);
    if (badan) req.write(badan);
    req.end();
  });
}

function tanggal(n) {
  const t = new Date();
  t.setDate(t.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

async function ujiAlatDenganKunciAsli() {
  console.log('\n[1] Alat dengan kunci privat asli');
  const riwayatUji = path.join(temp, 'riwayat-uji.csv');
  const s = await jalankan({ BOSP_ALAT_RIWAYAT: riwayatUji });
  try {
    const tanpaToken = await minta(s.port, '/');
    cek('halaman tanpa token ditolak 401', tanpaToken.status === 401, 'status ' + tanpaToken.status);

    const halaman = await minta(s.port, '/?t=' + s.token);
    cek('halaman terbuka dengan token', halaman.status === 200, 'status ' + halaman.status);
    cek('judul alat muncul', /Pembuat Kode Aktivasi PRO/.test(halaman.teks));
    cek('kunci privat tidak ikut ke browser', !/PRIVATE KEY/.test(halaman.teks));

    const kunci = await minta(s.port, '/api/kunci?t=' + s.token);
    cek('status kunci terbaca', kunci.status === 200 && kunci.json && kunci.json.ok === true);

    const siap = Boolean(kunci.json && kunci.json.siap);
    if (!siap) {
      console.log('  (kunci privat tidak ada/tidak cocok di mesin ini — uji pembuatan kode dilewati)');
      const tolak = await minta(s.port, '/api/buat', {
        method: 'POST',
        kepala: { 'x-alat-token': s.token },
        badan: { npsn: '999999999', bulan: 12 }
      });
      cek('menolak membuat kode saat kunci tidak siap', tolak.status === 409, 'status ' + tolak.status);
      return;
    }

    cek('kunci privat cocok dengan kunci publik aplikasi', kunci.json.cocok === true);

    const npsnSalah = await minta(s.port, '/api/buat', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: '12ab' }
    });
    cek('NPSN tidak sah ditolak 400', npsnSalah.status === 400, 'status ' + npsnSalah.status);

    const tanggalLampau = await minta(s.port, '/api/buat', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: '999999999', sampai: '2020-01-01' }
    });
    cek('tanggal yang sudah lewat ditolak 400', tanggalLampau.status === 400, 'status ' + tanggalLampau.status);

    const tanpaTokenBuat = await minta(s.port, '/api/buat', {
      method: 'POST', badan: { npsn: '999999999', bulan: 12 }
    });
    cek('POST tanpa token ditolak 401', tanpaTokenBuat.status === 401, 'status ' + tanpaTokenBuat.status);

    const hostPalsu = await minta(s.port, '/api/buat', {
      method: 'POST',
      kepala: { 'x-alat-token': s.token, Host: 'penyerang.example' },
      badan: { npsn: '999999999', bulan: 12 }
    });
    cek('Host selain 127.0.0.1 ditolak 403', hostPalsu.status === 403, 'status ' + hostPalsu.status);

    const dibuat = await minta(s.port, '/api/buat', {
      method: 'POST',
      kepala: { 'x-alat-token': s.token },
      badan: { npsn: '999999999, 888888888', bulan: 12 }
    });
    cek('dua NPSN dalam satu permintaan dihasilkan', dibuat.status === 200 && dibuat.json && dibuat.json.jumlah === 2, JSON.stringify(dibuat.json && dibuat.json.error));
    const hasil = (dibuat.json && dibuat.json.hasil) || [];
    cek('setiap kode ditandai sah oleh alat', hasil.length === 2 && hasil.every((h) => h.sah === true));

    const pertama = hasil[0] || {};
    const urai = uraiKode(pertama.kode);
    cek('payload memuat NPSN yang diminta', urai && urai.payload && urai.payload.npsn === '999999999', JSON.stringify(urai && urai.payload));
    cek('payload memakai plan PRO dan versi 1', urai && urai.payload && urai.payload.plan === 'PRO' && urai.payload.v === 1);

    const verifikasiApp = verifyKode(pertama.kode, { npsn: '999999999' });
    cek('aplikasi menerima kode hasil alat', verifikasiApp.ok === true, verifikasiApp.alasan);
    cek('masa aktif sesuai pilihan 12 bulan',
      verifikasiApp.ok && String(verifikasiApp.sampai).slice(0, 10) === String(dibuat.json.sampai).slice(0, 10));

    const kodeSekolahLain = verifyKode(pertama.kode, { npsn: '777777777' });
    cek('kode ditolak untuk sekolah lain', kodeSekolahLain.kodeAlasan === 'KODE_SEKOLAH_LAIN', kodeSekolahLain.kodeAlasan);

    const tanggalManual = await minta(s.port, '/api/buat', {
      method: 'POST',
      kepala: { 'x-alat-token': s.token },
      badan: { npsn: '999999998', sampai: tanggal(400) }
    });
    cek('tanggal manual dipakai apa adanya',
      tanggalManual.status === 200 && tanggalManual.json && String(tanggalManual.json.sampai).slice(0, 10) === tanggal(400),
      JSON.stringify(tanggalManual.json && tanggalManual.json.error));

    const rilis = await minta(s.port, '/api/buat-pelepas-ikatan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: '999999999' }
    });
    cek('alat membuat kode pelepasan berdasarkan NPSN', rilis.status === 200 && rilis.json && rilis.json.hasil && rilis.json.hasil.sah === true && rilis.json.hasil.npsn === '999999999', JSON.stringify(rilis.json && rilis.json.error));
    const hasilRilis = rilis.json && rilis.json.hasil || {};
    const kodeRilis = verifyDeviceReleaseCode(hasilRilis.kode, { npsn: '999999999' });
    cek('kode pelepasan lolos verifikasi aplikasi', kodeRilis.ok === true, kodeRilis.alasan);
    cek('kode pelepasan ditolak untuk NPSN lain', verifyDeviceReleaseCode(hasilRilis.kode, { npsn: '888888888' }).kodeAlasan === 'KODE_NPSN_LAIN');
    cek('payload PRO ditolak sebagai kode pelepasan', verifyDeviceReleaseCode(pertama.kode, { npsn: '999999999' }).kodeAlasan === 'KODE_TUJUAN');
    const rilisNpsnSalah = await minta(s.port, '/api/buat-pelepas-ikatan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: 'abc' }
    });
    cek('alat menolak NPSN tidak valid', rilisNpsnSalah.status === 400, 'status ' + rilisNpsnSalah.status);
    const formatLama = await minta(s.port, '/api/buat-pelepas-ikatan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: '999999999', permintaan: 'token-lama' }
    });
    cek('format permintaan lama ditolak secara eksplisit', formatLama.status === 400 && formatLama.json && formatLama.json.kodeAlasan === 'FORMAT_PERMINTAAN_LAMA');

    /* Persetujuan pendaftaran akun (2026-12-03). Dulu hanya lewat skrip terminal; kini
     * kartu keempat alat. Masukannya KODE PENGAJUAN dari sekolah, bukan NPSN kosong. */
    const ajuanKosong = await minta(s.port, '/api/buat-persetujuan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: {}
    });
    cek('kode pengajuan kosong ditolak',
      ajuanKosong.status === 400 && ajuanKosong.json && ajuanKosong.json.kodeAlasan === 'PENGAJUAN_KOSONG',
      JSON.stringify(ajuanKosong.json));

    const ajuanSalah = await minta(s.port, '/api/buat-persetujuan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { pengajuan: 'AJU-2023-ABC' }
    });
    cek('kode pengajuan asal-asalan ditolak',
      ajuanSalah.status === 400 && ajuanSalah.json && ajuanSalah.json.kodeAlasan === 'PENGAJUAN_TIDAK_VALID',
      JSON.stringify(ajuanSalah.json));

    const setuju = await minta(s.port, '/api/buat-persetujuan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { pengajuan: 'AJU-999999999-8KQ4M7XT' }
    });
    cek('alat membuat kode persetujuan',
      setuju.status === 200 && setuju.json && setuju.json.hasil && setuju.json.hasil.npsn === '999999999',
      JSON.stringify(setuju.json && setuju.json.error));
    const hasilSetuju = (setuju.json && setuju.json.hasil) || {};
    cek('kode persetujuan berlaku 14 hari secara bawaan', hasilSetuju.hari === 14, String(hasilSetuju.hari));
    const cekSetuju = persetujuan.verifyKodePersetujuan(hasilSetuju.kode, { npsn: '999999999', nomor: '8KQ4M7XT' });
    cek('kode persetujuan lolos verifikasi aplikasi', cekSetuju.ok === true, cekSetuju.alasan);
    cek('kode persetujuan ditolak untuk pengajuan lain',
      persetujuan.verifyKodePersetujuan(hasilSetuju.kode, { npsn: '999999999', nomor: 'ZZZZZZZZ' }).kodeAlasan === 'KODE_PENGAJUAN_LAIN');
    cek('kode persetujuan tidak bisa dipakai sebagai kode PRO',
      verifyKode(hasilSetuju.kode, { npsn: '999999999' }).ok === false);
    const setujuTanpaToken = await minta(s.port, '/api/buat-persetujuan', {
      method: 'POST', badan: { pengajuan: 'AJU-999999999-8KQ4M7XT' }
    });
    cek('kode persetujuan butuh token alat', setujuTanpaToken.status !== 200, String(setujuTanpaToken.status));

    /* Kode aktivasi 8 karakter (arahan pemilik 2026-12-04). Yang diketik Admin
     * Kecamatan hanya NPSN, dan yang keluar harus 8 karakter — bukan kode bertanda
     * tangan 273 karakter. Kode bertanda tangan (AJU) di atas tetap berlaku. */
    const aktivasi = await minta(s.port, '/api/buat-persetujuan', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { pengajuan: '999999999' }
    });
    const hasilAktivasi = (aktivasi.json && aktivasi.json.hasil) || {};
    cek('NPSN saja menghasilkan kode aktivasi 8 karakter',
      aktivasi.status === 200 && typeof hasilAktivasi.kode === 'string' && hasilAktivasi.kode.length === 8,
      JSON.stringify(aktivasi.json && aktivasi.json.error));
    const cekAktivasi = persetujuan.verifyKodePersetujuan(hasilAktivasi.kode, { npsn: '999999999' });
    cek('kode aktivasi 8 karakter lolos verifikasi aplikasi', cekAktivasi.ok === true, cekAktivasi.alasan);
    cek('kode aktivasi 8 karakter ditandai permanen', hasilAktivasi.permanen === true && cekAktivasi.permanen === true);
    cek('kode aktivasi 8 karakter ditolak untuk NPSN lain',
      persetujuan.verifyKodePersetujuan(hasilAktivasi.kode, { npsn: '888888888' }).kodeAlasan === 'KODE_AKTIVASI_SALAH');

    const riwayat = fs.existsSync(riwayatUji) ? fs.readFileSync(riwayatUji, 'utf8') : '';
    cek('riwayat mencatat NPSN yang dibuat', /999999999/.test(riwayat) && /888888888/.test(riwayat));
    cek('riwayat mencatat jenis PRO dan pelepasan', /PRO/.test(riwayat) && /DEVICE_RELEASE/.test(riwayat));
    cek('riwayat mencatat jenis persetujuan', /PERSETUJUAN/.test(riwayat));

    const daftarRiwayat = await minta(s.port, '/api/riwayat?t=' + s.token);
    cek('riwayat bisa dibaca alat', daftarRiwayat.status === 200 && Array.isArray(daftarRiwayat.json.riwayat) && daftarRiwayat.json.riwayat.length >= 2);

    /* Regresi: kolom riwayat pernah bergeser karena pemecah CSV memakai regex
     * yang bisa cocok dengan string kosong. Setiap kolom harus berisi jenis data
     * yang benar. */
    const barisRiwayat = (daftarRiwayat.json && daftarRiwayat.json.riwayat) || [];
    /* Kolom `sampai` dan `kode` punya dua bentuk yang SAH sejak 2026-12-04:
     *   - kode bertanda tangan (AJU/PRO/pelepasan): sampai = YYYY-MM-DD, kode = "eyJ…";
     *   - kode aktivasi 8 karakter: sampai = "Selamanya" (permanen), kode = 8 karakter.
     * Selain dua bentuk itu kolomnya dianggap bergeser. */
    const sampaiSah = (b) => {
      if (b.jenis === 'DEVICE_RELEASE') return !Number.isNaN(new Date(b.sampai).getTime());
      return /^\d{4}-\d{2}-\d{2}$/.test(String(b.sampai || '')) || b.sampai === 'Selamanya';
    };
    const kodeSahRiwayat = (kode) => /^eyJ/.test(String(kode || '')) || /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(String(kode || ''));
    const kolomBenar = barisRiwayat.length > 0 && barisRiwayat.every((b) =>
      /^\d{6,12}$/.test(String(b.npsn || ''))
      && sampaiSah(b)
      && kodeSahRiwayat(b.kode)
      && !Number.isNaN(new Date(b.waktu).getTime()));
    cek('kolom riwayat tidak bergeser', kolomBenar, JSON.stringify(barisRiwayat[0] || {}));

    cek('tidak ada kunci privat di balasan JSON', !/PRIVATE KEY/.test(JSON.stringify(dibuat.json) + JSON.stringify(kunci.json)));

    /* Ikon dipasang sebagai <img>, jadi harus terbuka tanpa token. */
    const ikon = await minta(s.port, '/ikon/logo.png');
    cek('ikon terbuka tanpa token', ikon.status === 200 && ikon.tipe.startsWith('image/png'),
      ikon.status + ' ' + ikon.tipe);
    cek('ikon benar-benar PNG',
      ikon.awal.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
      ikon.panjang + ' byte');

    const semuaIkon = ['sekolah', 'periode', 'catatan', 'verifide', 'locked', 'sinkron', 'pelepasan', 'tema', 'review-data'];
    const hilang = [];
    for (const nama of semuaIkon) {
      const r = await minta(s.port, '/ikon/' + nama + '.png');
      if (r.status !== 200 || r.panjang < 1000) hilang.push(nama + '=' + r.status + '/' + r.panjang);
    }
    cek('semua ikon yang dipakai halaman tersedia', hilang.length === 0, hilang.join(', ') || 'lengkap');

    const nakal = await minta(s.port, '/ikon/%2e%2e%2fserver-kode-pro.js');
    cek('ikon tidak bisa dipakai membaca berkas lain', nakal.status === 404, String(nakal.status));

    const luarDaftar = await minta(s.port, '/ikon/../../package.json');
    cek('nama ikon di luar daftar ditolak', luarDaftar.status !== 200, String(luarDaftar.status));
  } finally {
    s.proses.kill();
  }
}

async function ujiKunciTidakCocok() {
  console.log('\n[2] Alat dengan kunci privat yang tidak cocok (harus menolak)');
  const { privateKey } = crypto.generateKeyPairSync('ed25519');
  const berkas = path.join(temp, 'privat-lain.pem');
  fs.writeFileSync(berkas, privateKey.export({ type: 'pkcs8', format: 'pem' }), 'utf8');

  const s = await jalankan({
    BOSP_PRO_PRIVATE_KEY: berkas,
    BOSP_ALAT_RIWAYAT: path.join(temp, 'riwayat-lain.csv')
  });
  try {
    const kunci = await minta(s.port, '/api/kunci?t=' + s.token);
    cek('alat tahu kuncinya tidak cocok', kunci.json && kunci.json.ada === true && kunci.json.cocok === false);
    cek('alat menandai diri belum siap', kunci.json && kunci.json.siap === false);

    const tolak = await minta(s.port, '/api/buat', {
      method: 'POST', kepala: { 'x-alat-token': s.token }, badan: { npsn: '999999999', bulan: 12 }
    });
    cek('pembuatan kode ditolak 409', tolak.status === 409, 'status ' + tolak.status);
    cek('tidak ada kode yang lolos saat kunci salah', !JSON.stringify(tolak.json).includes('eyJ'));

    const publikLain = crypto.createPublicKey(crypto.createPrivateKey(fs.readFileSync(berkas))).export({ type: 'spki', format: 'der' }).toString('base64');
    cek('kunci uji memang berbeda dari kunci aplikasi', publikLain !== PUBLIC_KEY_B64);
  } finally {
    s.proses.kill();
  }
}

async function ujiTombolTutup() {
  console.log('\n[3] Tombol tutup benar-benar mematikan alat');
  const s = await jalankan({ BOSP_ALAT_RIWAYAT: path.join(temp, 'riwayat-tutup.csv') });
  const berhenti = new Promise((selesai) => s.proses.on('exit', (kode) => selesai(kode)));

  const tanpaToken = await minta(s.port, '/api/tutup', { method: 'POST' });
  cek('tutup tanpa token ditolak 401', tanpaToken.status === 401, 'status ' + tanpaToken.status);
  cek('alat masih hidup setelah permintaan tanpa token', s.proses.exitCode === null);

  const balas = await minta(s.port, '/api/tutup', {
    method: 'POST', kepala: { 'x-alat-token': s.token }
  });
  cek('endpoint tutup menjawab 200', balas.status === 200 && balas.json && balas.json.ok === true);

  const hasilKeluar = await Promise.race([
    berhenti,
    new Promise((selesai) => setTimeout(() => selesai('timeout'), 6000))
  ]);
  cek('proses berhenti sendiri setelah ditutup', hasilKeluar !== 'timeout', 'hasil: ' + hasilKeluar);

  try {
    const mati = await minta(s.port, '/api/kunci', { kepala: { 'x-alat-token': s.token } });
    cek('port tidak lagi melayani permintaan', false, 'masih menjawab ' + mati.status);
  } catch (_) {
    cek('port tidak lagi melayani permintaan', true);
  }
}

(async () => {
  try {
    await ujiAlatDenganKunciAsli();
    await ujiKunciTidakCocok();
    await ujiTombolTutup();
  } catch (error) {
    gagal.push('uji berhenti: ' + error.message);
    console.error('\n  Kesalahan tak terduga:', error.message);
  } finally {
    try { fs.rmSync(temp, { recursive: true, force: true }); } catch (_) { /* abaikan */ }
  }

  console.log('\n' + '='.repeat(50));
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length + ' pemeriksaan');
    gagal.forEach((g) => console.log('  - ' + g));
    process.exit(1);
  }
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  console.log('='.repeat(50));
})();

'use strict';

/*
 * server-kode-pro.js — alat lokal pembuat kode aktivasi PRO.
 *
 * Kenapa ada: `scripts/buat-kode-pro.js` sudah bisa membuat kode, tapi harus lewat
 * terminal (hafal nama argumen, tempel NPSN, salin keluaran). Alat ini memberi
 * formulir di browser supaya pembuatan kode jadi beberapa klik.
 *
 * PRINSIP KEAMANAN
 *  - Hanya mendengarkan di 127.0.0.1 (tidak bisa diakses dari jaringan/HP lain).
 *  - Setiap permintaan wajib membawa token acak yang dibuat saat server mulai,
 *    jadi proses lain di laptop yang sama tidak bisa memakai alat ini diam-diam.
 *  - Header Host diperiksa untuk menutup celah DNS rebinding.
 *  - Kunci privat HANYA dibaca di proses Node ini. Browser tidak pernah menerima
 *    kunci, hanya kode hasil tanda tangannya.
 *  - Kalau kunci privat tidak cocok dengan kunci publik yang tertanam di
 *    lib/pro-license.js, alat MENOLAK membuat kode — kode seperti itu akan
 *    ditolak aplikasi, jadi lebih baik gagal di sini daripada diam-diam salah.
 *
 * Jalankan:
 *   node alat-pro/server-kode-pro.js --buka
 *   (atau klik dua kali "Buat Kode PRO.cmd")
 *
 * Opsi lain: --port 4599   (bawaan: port acak yang kosong)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { exec } = require('child_process');
const { verifyKode, verifyDeviceReleaseCode, b64urlEncode, PUBLIC_KEY_B64 } = require('../lib/pro-license');
const recoveryCode = require('../lib/recovery-code');
const deviceReleaseCode = require('../lib/device-release-code');
/* Persetujuan pendaftaran akun (keputusan pemilik 2026-12-01). Dulu kode ini hanya bisa
 * dibuat lewat `scripts/buat-kode-persetujuan.js` di terminal; sejak 2026-12-03 alat ini
 * memuatnya juga, karena kuncinya memang kunci yang sama dengan kode PRO. */
const persetujuanAkun = require('../lib/persetujuan-akun');
/* Persetujuan perangkat sekolah (keputusan pemilik 2026-12-10): dipindah dari
 * layar admin aplikasi ke alat ini. Modulnya membaca BOSP_KUNCI_ADMIN dari
 * lingkungan proses, jadi .env proyek dimuat lebih dulu di bawah. */
const perangkatAdmin = require('../lib/perangkat-admin');
/* Nama sekolah + kecamatan untuk kartu perangkat, dibaca dari bosp.db lokal
 * (hanya-baca). Tanpa ini admin hanya melihat NPSN dan harus menghafalnya. */
const perangkatSekolah = require('../lib/perangkat-sekolah');

/* Muat .env proyek sebelum apa pun membaca process.env.
 *
 * Kenapa perlu: persetujuan perangkat memakai BOSP_KUNCI_ADMIN dari .env, dan
 * modul perangkat-admin hanya membaca process.env (tidak membaca berkas
 * sendiri). Tanpa ini alat akan melapor "kunci admin belum diisi" walau .env
 * sudah lengkap. Nilai yang sudah ada di lingkungan TIDAK ditimpa, supaya
 * pengujian bisa menyuntik nilai sendiri. */
(function muatEnvProyek() {
  const berkas = path.join(__dirname, '..', '.env');
  let isi;
  try { isi = fs.readFileSync(berkas, 'utf8'); } catch (_) { return; }
  for (const baris of isi.split(/\r?\n/)) {
    const cocok = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/.exec(baris);
    if (!cocok) continue;
    if (process.env[cocok[1]] !== undefined) continue;
    process.env[cocok[1]] = cocok[2].trim().replace(/^["']|["']$/g, '');
  }
})();

const HOST = '127.0.0.1';
const PORT_DIMINTA = Number(argNilai('--port', '0')) || 0;
const BUKA_BROWSER = process.argv.includes('--buka');
const TOKEN = crypto.randomBytes(18).toString('hex');
const BERKAS_HTML = path.join(__dirname, 'index.html');
/* Ikon diambil dari aset asli proyek (sample/ref) dan sudah diperkecil. */
const FOLDER_IKON = path.join(__dirname, 'ikon');
const IKON_DIIZINKAN = new Set([
  'logo.png', 'sekolah.png', 'periode.png', 'catatan.png',
  'verifide.png', 'locked.png', 'sinkron.png',
  // Ikon kepala kartu dari sample/ref: roda gigi untuk pelepasan ikatan
  // perangkat, ikon tema untuk pemulihan akun, ikon review data untuk riwayat.
  'pelepasan.png', 'pemulihan.png', 'tema.png', 'review-data.png'
]);
/* Riwayat bisa dialihkan lewat env supaya pengujian tidak mengotori catatan asli. */
const BERKAS_RIWAYAT = process.env.BOSP_ALAT_RIWAYAT || path.join(__dirname, 'riwayat-kode.csv');
const BATAS_BADAN = 128 * 1024;

function argNilai(nama, bawaan) {
  const i = process.argv.indexOf(nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

/* ------------------------------------------------------------------ kunci */

function lokasiKunciPrivat() {
  return process.env.BOSP_PRO_PRIVATE_KEY
    || path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro', 'privat.pem');
}

const jalurKunci = lokasiKunciPrivat();
let kunciPrivat = null;
let galatKunci = '';
let publikKode = '';
let publikCocok = false;

try {
  kunciPrivat = crypto.createPrivateKey(fs.readFileSync(jalurKunci, 'utf8'));
  publikKode = crypto.createPublicKey(kunciPrivat)
    .export({ type: 'spki', format: 'der' })
    .toString('base64');
  publikCocok = publikKode === PUBLIC_KEY_B64;
} catch (error) {
  galatKunci = error && error.code === 'ENOENT'
    ? 'Kunci privat tidak ditemukan di ' + jalurKunci
    : 'Kunci privat tidak bisa dibaca: ' + (error && error.message);
}

/* Masih boleh membuat kode? Kunci harus ada DAN cocok dengan kunci publik app.
 * Pengecualian hanya lewat env khusus (dipakai saat rotasi kunci, bukan sehari-hari). */
const izinKunciBeda = process.env.BOSP_PRO_IZINKAN_KUNCI_BEDA === '1';
const siapMembuat = Boolean(kunciPrivat) && (publikCocok || izinKunciBeda);

/* --------------------------------------------------------- buat & simpan */

function hariIni() {
  const t = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

function sampaiDariBulan(bulan) {
  const t = new Date();
  t.setMonth(t.getMonth() + bulan);
  const p = (n) => String(n).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

/* Sama persis dengan scripts/buat-kode-pro.js: payload JSON apa adanya,
 * ditandatangani Ed25519, lalu base64url. Jangan mengubah urutan kunci payload
 * tanpa mengubah generator CLI juga. */
function tandaTangani(npsn, sampai) {
  const payload = JSON.stringify({ v: 1, npsn: String(npsn), sampai, plan: 'PRO' });
  const tandaTangan = crypto.sign(null, Buffer.from(payload, 'utf8'), kunciPrivat);
  return b64urlEncode(Buffer.from(payload, 'utf8')) + '.' + b64urlEncode(tandaTangan);
}

function tandaTanganiPelepasan(request) {
  return deviceReleaseCode.signReleaseCode(request, kunciPrivat);
}

function catatRiwayat(baris, jenis = 'PRO') {
  try {
    const ada = fs.existsSync(BERKAS_RIWAYAT);
    let isi = '';
    if (ada) {
      isi = fs.readFileSync(BERKAS_RIWAYAT, 'utf8').replace(/^\ufeff/, '');
      const barisLama = isi.split(/\r?\n/);
      if (!(barisLama[0] || '').split(',').includes('jenis')) {
        const dikonversi = barisLama.slice(1).filter(Boolean).map((garis) => {
          const kolom = pecahBarisCsv(garis);
          return [kolom[0], 'PRO', kolom[1], kolom[2], kolom[3]].map(kutipCsv).join(',');
        });
        isi = 'waktu,jenis,npsn,sampai,kode\n' + (dikonversi.length ? dikonversi.join('\n') + '\n' : '');
        fs.writeFileSync(BERKAS_RIWAYAT, '\ufeff' + isi, 'utf8');
      }
    }
    const teks = baris.map((b) => [
      new Date().toISOString(),
      jenis,
      b.npsn || '',
      b.sampai || '',
      b.kode || ''
    ].map(kutipCsv).join(',')).join('\n') + '\n';
    if (!ada) fs.writeFileSync(BERKAS_RIWAYAT, '\ufeffwaktu,jenis,npsn,sampai,kode\n' + teks, 'utf8');
    else fs.appendFileSync(BERKAS_RIWAYAT, teks, 'utf8');
  } catch (_) { /* riwayat bersifat catatan tambahan, bukan penghalang */ }
}

function kutipCsv(nilai) {
  const teks = String(nilai == null ? '' : nilai);
  return /[",\n]/.test(teks) ? '"' + teks.replace(/"/g, '""') + '"' : teks;
}

/* Pemecah satu baris CSV. Regex sederhana tidak cukup: alternatif `[^,]*` bisa
 * cocok dengan string kosong sehingga kolom bergeser (bug yang pernah terjadi:
 * NPSN muncul di kolom "sampai"). Parser di bawah mengikuti aturan kutip CSV. */
function pecahBarisCsv(garis) {
  const kolom = [];
  let sel = '';
  let dalamKutip = false;
  for (let i = 0; i < garis.length; i += 1) {
    const c = garis[i];
    if (dalamKutip) {
      if (c === '"') {
        if (garis[i + 1] === '"') { sel += '"'; i += 1; }
        else dalamKutip = false;
      } else {
        sel += c;
      }
    } else if (c === '"') {
      dalamKutip = true;
    } else if (c === ',') {
      kolom.push(sel);
      sel = '';
    } else {
      sel += c;
    }
  }
  kolom.push(sel);
  return kolom;
}

function bacaRiwayat(batas) {
  try {
    if (!fs.existsSync(BERKAS_RIWAYAT)) return [];
    const garis = fs.readFileSync(BERKAS_RIWAYAT, 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/);
    const header = garis.shift() || '';
    const tipeBaru = header.split(',').includes('jenis');
    return garis.slice(-batas).reverse().map((g) => {
      const kolom = pecahBarisCsv(g);
      return tipeBaru
        ? { waktu: kolom[0], jenis: kolom[1], npsn: kolom[2], sampai: kolom[3], kode: kolom[4] }
        : { waktu: kolom[0], jenis: 'PRO', npsn: kolom[1], sampai: kolom[2], kode: kolom[3] };
    });
  } catch (_) {
    return [];
  }
}

/* ------------------------------------------------------------- penanganan */

function kirimJson(res, status, data) {
  const badan = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(badan);
}

function bacaBadan(req) {
  return new Promise((selesai, gagal) => {
    let total = 0;
    const potong = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > BATAS_BADAN) { gagal(new Error('Data terlalu besar.')); req.destroy(); return; }
      potong.push(c);
    });
    req.on('end', () => {
      try {
        selesai(potong.length ? JSON.parse(Buffer.concat(potong).toString('utf8')) : {});
      } catch (_) {
        gagal(new Error('Format data tidak dikenal.'));
      }
    });
    req.on('error', gagal);
  });
}

/* Token boleh lewat query (?t=) atau header, supaya halaman bisa memuat
 * berkasnya sendiri lalu memakai header untuk permintaan berikutnya. */
function tokenSah(req, url) {
  const dariQuery = url.searchParams.get('t');
  const dariHeader = req.headers['x-alat-token'];
  const cocok = (nilai) => typeof nilai === 'string'
    && nilai.length === TOKEN.length
    && crypto.timingSafeEqual(Buffer.from(nilai), Buffer.from(TOKEN));
  return cocok(dariQuery) || cocok(dariHeader);
}

function hostSah(req, port) {
  return String(req.headers.host || '') === HOST + ':' + port;
}

async function tanganiBuatPelepasan(req, res) {
  if (!siapMembuat) {
    return kirimJson(res, 409, {
      ok: false,
      error: galatKunci || 'Kunci privat tidak cocok dengan kunci publik yang tertanam di aplikasi.',
      kodeAlasan: 'KUNCI_TIDAK_SIAP'
    });
  }
  let badan;
  try { badan = await bacaBadan(req); }
  catch (error) { return kirimJson(res, 400, { ok: false, error: error.message }); }
  const npsn = String(badan.npsn || '').trim();
  if (badan.permintaan !== undefined) return kirimJson(res, 400, { ok: false, error: 'Format lama tidak didukung. Masukkan NPSN sekolah terikat.', kodeAlasan: 'FORMAT_PERMINTAAN_LAMA' });
  if (!/^\d{6,12}$/.test(npsn)) return kirimJson(res, 400, { ok: false, error: 'NPSN harus 6–12 angka.', kodeAlasan: 'NPSN_TIDAK_VALID' });
  const issuedAt = Date.now();
  const expiresAt = issuedAt + deviceReleaseCode.RELEASE_TTL_MS;
  const nonce = crypto.randomBytes(24).toString('base64url');
  const kode = tandaTanganiPelepasan({ npsn, issuedAt, expiresAt, nonce });
  const verifikasi = verifyDeviceReleaseCode(kode, { npsn, sekarang: Date.now() });
  if (!verifikasi.ok) return kirimJson(res, 500, { ok: false, error: 'Kode pelepasan gagal diverifikasi ulang.' });
  catatRiwayat([{ npsn, sampai: new Date(expiresAt).toISOString(), kode }], 'DEVICE_RELEASE');
  return kirimJson(res, 200, { ok: true, hasil: { kode, npsn, expiresAt, sah: true } });
}

async function tanganiBuat(req, res) {
  if (!siapMembuat) {
    return kirimJson(res, 409, {
      ok: false,
      error: galatKunci || 'Kunci privat tidak cocok dengan kunci publik yang tertanam di aplikasi, jadi kode yang dibuat tidak akan diterima.',
      kodeAlasan: 'KUNCI_TIDAK_SIAP'
    });
  }

  let badan;
  try {
    badan = await bacaBadan(req);
  } catch (error) {
    return kirimJson(res, 400, { ok: false, error: error.message });
  }

  const mentah = Array.isArray(badan.npsn) ? badan.npsn : String(badan.npsn || '').split(/[\s,;]+/);
  const daftar = [...new Set(mentah.map((n) => String(n == null ? '' : n).trim()).filter(Boolean))];

  if (!daftar.length) return kirimJson(res, 400, { ok: false, error: 'Isi minimal satu NPSN.' });
  const npsnSalah = daftar.filter((n) => !/^\d{6,12}$/.test(n));
  if (npsnSalah.length) {
    return kirimJson(res, 400, { ok: false, error: 'NPSN harus 6–12 angka. Periksa: ' + npsnSalah.slice(0, 5).join(', ') });
  }

  let sampai;
  const tanggalManual = String(badan.sampai || '').trim();
  if (tanggalManual) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalManual)) {
      return kirimJson(res, 400, { ok: false, error: 'Format tanggal harus YYYY-MM-DD.' });
    }
    if (tanggalManual <= hariIni()) {
      return kirimJson(res, 400, { ok: false, error: 'Tanggal berakhir harus setelah hari ini (' + hariIni() + '), kalau tidak kodenya langsung kedaluwarsa.' });
    }
    sampai = tanggalManual;
  } else {
    const bulan = Number(badan.bulan || 12);
    if (!Number.isFinite(bulan) || bulan < 1 || bulan > 60) {
      return kirimJson(res, 400, { ok: false, error: 'Masa aktif harus 1–60 bulan.' });
    }
    sampai = sampaiDariBulan(Math.round(bulan));
  }

  const hasil = daftar.map((npsn) => {
    const kode = tandaTangani(npsn, sampai);
    /* Uji ulang hasilnya dengan verifikator yang dipakai aplikasi. Kalau ini
     * gagal, berarti ada yang tidak beres dan kode tidak boleh dikirim. */
    const cek = verifyKode(kode, { npsn });
    return { npsn, sampai, kode, sah: Boolean(cek.ok), alasan: cek.ok ? '' : cek.alasan };
  });

  if (hasil.some((h) => !h.sah)) {
    return kirimJson(res, 500, {
      ok: false,
      error: 'Kode gagal diverifikasi ulang oleh aplikasi. Tidak ada kode yang dikeluarkan.',
      rincian: hasil.filter((h) => !h.sah)
    });
  }

  catatRiwayat(hasil);
  return kirimJson(res, 200, { ok: true, sampai, jumlah: hasil.length, hasil });
}

/* Kode pemulihan akun: sasaran boleh NPSN (akun sekolah) atau username (akun admin).
 * Kode tidak memuat sandi. Sekolah menentukan sandi barunya sendiri di halaman login,
 * jadi kode ini aman dikirim lewat WhatsApp: yang bisa dilakukan pemegang kode hanya
 * memulihkan akun itu, sekali, sebelum masa berlakunya habis. */
async function tanganiBuatPemulihan(req, res) {
  if (!siapMembuat) {
    return kirimJson(res, 409, {
      ok: false,
      error: galatKunci || 'Kunci privat tidak cocok dengan kunci publik yang tertanam di aplikasi, jadi kode yang dibuat tidak akan diterima.',
      kodeAlasan: 'KUNCI_TIDAK_SIAP'
    });
  }
  let badan;
  try { badan = await bacaBadan(req); }
  catch (error) { return kirimJson(res, 400, { ok: false, error: error.message }); }

  const sasaran = String(badan.target || badan.sasaran || '').trim();
  if (!sasaran) return kirimJson(res, 400, { ok: false, error: 'Isi NPSN sekolah atau username akun.', kodeAlasan: 'SASARAN_KOSONG' });

  const menit = Number(badan.menit || 60);
  if (!Number.isFinite(menit) || menit < 5 || menit > 1440) {
    return kirimJson(res, 400, { ok: false, error: 'Masa berlaku harus 5–1440 menit.', kodeAlasan: 'MENIT_TIDAK_VALID' });
  }

  const npsn = /^\d{6,12}$/.test(sasaran) ? sasaran : '';
  const username = npsn ? '' : sasaran.toLowerCase();
  if (!npsn && !/^[A-Za-z0-9._@+-]{3,120}$/.test(username)) {
    return kirimJson(res, 400, { ok: false, error: 'Sasaran harus NPSN 6–12 angka atau username/email yang sah.', kodeAlasan: 'SASARAN_TIDAK_VALID' });
  }

  const issuedAt = Date.now();
  const expiresAt = issuedAt + Math.round(menit) * 60 * 1000;
  const nonce = crypto.randomBytes(24).toString('base64url');
  let kode;
  try {
    kode = recoveryCode.signRecoveryCode({ npsn, username, issuedAt, expiresAt, nonce }, kunciPrivat);
  } catch (error) {
    return kirimJson(res, 400, { ok: false, error: error.message, kodeAlasan: 'TANDA_TANGAN_GAGAL' });
  }

  /* Uji ulang dengan verifikator yang dipakai aplikasi: kalau gagal di sini, kode
   * tidak boleh keluar sama sekali. */
  const cek = recoveryCode.verifyRecoveryCode(kode, {
    npsn: npsn || undefined,
    username: username || undefined,
    sekarang: Date.now()
  });
  if (!cek.ok) {
    return kirimJson(res, 500, { ok: false, error: 'Kode pemulihan gagal diverifikasi ulang: ' + cek.alasan, kodeAlasan: cek.kodeAlasan });
  }

  catatRiwayat([{ npsn: npsn || username, sampai: new Date(expiresAt).toISOString(), kode }], 'ACCOUNT_RECOVERY');
  return kirimJson(res, 200, {
    ok: true,
    hasil: { kode, target: npsn || username, jenis: npsn ? 'NPSN' : 'USERNAME', issuedAt, expiresAt, menit: Math.round(menit) }
  });
}
/* Persetujuan pendaftaran akun sekolah (Admin Kecamatan). Sejak arahan pemilik
 * 2026-12-03 (gambar 1 no. 4) masukannya cukup NPSN — "di alat tinggal masukan NPSN
 * untuk membuat kode aktivasi seperti membuat kode aktifkan pro". Bentuk lama
 * AJU-<NPSN>-<8 karakter> tetap diterima supaya pengajuan yang sudah telanjur dibuat
 * di perangkat sekolah tidak menjadi buntu.
 *
 * Ini jalur yang dulu hanya ada di `scripts/buat-kode-persetujuan.js`. Rumusnya sama,
 * kuncinya sama, dan hasilnya diverifikasi ulang dengan verifikator yang dipakai aplikasi
 * sebelum dikeluarkan — kalau gagal, kode tidak boleh keluar sama sekali.
 * Bawaannya berlaku 14 hari (TTL_DEFAULT_MS); batas keras 90 hari. */
async function tanganiBuatPersetujuan(req, res) {
  let badan;
  try { badan = await bacaBadan(req); }
  catch (error) { return kirimJson(res, 400, { ok: false, error: error.message }); }

  const teks = String(badan.pengajuan || badan.kode || '').trim();
  /* Arahan pemilik 2026-12-03: Admin Kecamatan cukup mengetik NPSN — tidak perlu
   * sekolah lebih dulu mengirim kode pengajuan AJU. Kalau yang diketik hanya
   * angka 6–12 digit, itu NPSN dan kodenya menjadi kode aktivasi per-NPSN
   * (nomor pengajuan tidak disertakan). Kode AJU lama tetap diterima. */
  const hanyaAngka = teks.replace(/[\s.]/g, '');
  const ajuan = /^\d{6,12}$/.test(hanyaAngka)
    ? { ok: true, npsn: hanyaAngka, nomor: '', kode: 'NPSN ' + hanyaAngka }
    : persetujuanAkun.uraiKodePengajuan(teks);
  if (!ajuan.ok) {
    return kirimJson(res, 400, { ok: false, error: ajuan.alasan, kodeAlasan: ajuan.kodeAlasan });
  }

  /* Kode aktivasi 8 karakter (arahan pemilik 2026-12-04): kode bertanda tangan
   * 273 karakter terlalu panjang untuk dikirim lewat WhatsApp. Kode pendek
   * diturunkan dari NPSN, jadi tidak perlu kunci privat PRO dan tidak ada daftar
   * yang harus disebar. Yang dibuat dari NPSN selalu permanen; kode bertanda
   * tangan (bermassa berlaku) tetap dipakai untuk pengajuan AJU di bawah. */
  if (!ajuan.nomor) {
    let kode;
    try {
      kode = persetujuanAkun.buatKodeAktivasi(ajuan.npsn);
    } catch (error) {
      return kirimJson(res, 400, { ok: false, error: error.message, kodeAlasan: 'KODE_GAGAL' });
    }
    const cekPendek = persetujuanAkun.verifyKodePersetujuan(kode, { npsn: ajuan.npsn, sekarang: Date.now() });
    if (!cekPendek.ok) {
      return kirimJson(res, 500, {
        ok: false,
        error: 'Kode aktivasi 8 karakter gagal diverifikasi ulang: ' + cekPendek.alasan,
        kodeAlasan: cekPendek.kodeAlasan
      });
    }
    catatRiwayat([{ npsn: ajuan.npsn, sampai: 'Selamanya', kode }], 'PERSETUJUAN');
    return kirimJson(res, 200, {
      ok: true,
      hasil: {
        kode,
        pengajuan: ajuan.kode,
        npsn: ajuan.npsn,
        nomor: '',
        singkat: true,
        permanen: true,
        issuedAt: Date.now(),
        expiresAt: null,
        hari: null
      }
    });
  }

  if (!siapMembuat) {
    return kirimJson(res, 409, {
      ok: false,
      error: galatKunci || 'Kunci privat tidak cocok dengan kunci publik yang tertanam di aplikasi, jadi kode yang dibuat tidak akan diterima.',
      kodeAlasan: 'KUNCI_TIDAK_SIAP'
    });
  }

  const hari = Number(badan.hari || 14);
  if (!Number.isFinite(hari) || hari < 1 || hari > 90) {
    return kirimJson(res, 400, { ok: false, error: 'Masa berlaku harus 1–90 hari.', kodeAlasan: 'HARI_TIDAK_VALID' });
  }

  const issuedAt = Date.now();
  const expiresAt = issuedAt + Math.round(hari) * 24 * 60 * 60 * 1000;
  let kode;
  try {
    kode = persetujuanAkun.signKodePersetujuan({
      npsn: ajuan.npsn,
      nomor: ajuan.nomor,
      kecamatan: String(badan.kecamatan || '').trim(),
      issuedAt,
      expiresAt
    }, kunciPrivat);
  } catch (error) {
    return kirimJson(res, 400, { ok: false, error: error.message, kodeAlasan: 'TANDA_TANGAN_GAGAL' });
  }

  const cek = persetujuanAkun.verifyKodePersetujuan(kode, {
    npsn: ajuan.npsn,
    nomor: ajuan.nomor,
    sekarang: Date.now()
  });
  if (!cek.ok) {
    return kirimJson(res, 500, {
      ok: false,
      error: 'Kode persetujuan gagal diverifikasi ulang: ' + cek.alasan,
      kodeAlasan: cek.kodeAlasan
    });
  }

  /* Kolom "sampai" ditulis tanggal saja (YYYY-MM-DD), sama seperti baris PRO: kolom itu
   * dibaca kembali oleh tabel riwayat, dan bentuk ISO penuh membuat kolomnya beda-beda. */
  catatRiwayat([{ npsn: ajuan.npsn, sampai: new Date(expiresAt).toISOString().slice(0, 10), kode }], 'PERSETUJUAN');
  return kirimJson(res, 200, {
    ok: true,
    hasil: {
      kode,
      pengajuan: ajuan.kode,
      npsn: ajuan.npsn,
      nomor: ajuan.nomor,
      issuedAt,
      expiresAt,
      hari: Math.round(hari)
    }
  });
}

/* -------------------------------------------------------------- peladen */

const server = http.createServer(async (req, res) => {
  const alamat = server.address();
  const port = alamat ? alamat.port : PORT_DIMINTA;

  if (!hostSah(req, port)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Akses ditolak.');
  }

  let url;
  try {
    url = new URL(req.url, 'http://' + HOST + ':' + port);
  } catch (_) {
    res.writeHead(400);
    return res.end();
  }

  /* Ikon dekoratif dilayani tanpa token: tag <img> tidak bisa mengirim
     header x-alat-token. Daftar nama dikunci supaya tidak bisa dipakai
     membaca berkas lain di folder alat-pro. */
  if (req.method === 'GET' && url.pathname.startsWith('/ikon/')) {
    const nama = url.pathname.slice('/ikon/'.length);
    if (!IKON_DIIZINKAN.has(nama)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Ikon tidak ada.');
    }
    let isi;
    try {
      isi = fs.readFileSync(path.join(FOLDER_IKON, nama));
    } catch (_) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Ikon tidak ada.');
    }
    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Length': isi.length,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff'
    });
    return res.end(isi);
  }

  if (!tokenSah(req, url)) {
    if (url.pathname === '/') {
      res.writeHead(401, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<!doctype html><meta charset="utf-8"><title>Akses ditolak</title>'
        + '<body style="font:16px/1.6 system-ui;padding:40px;color:#1d2129">'
        + '<h1 style="font-size:20px">Tautan tidak sah</h1>'
        + '<p>Buka alat ini lewat tautan yang tercetak di jendela terminal, '
        + 'atau klik dua kali <b>Buat Kode PRO.cmd</b> lagi.</p></body>');
    }
    return kirimJson(res, 401, { ok: false, error: 'Token tidak sah.' });
  }

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    let html;
    try {
      html = fs.readFileSync(BERKAS_HTML, 'utf8');
    } catch (_) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Berkas index.html tidak ditemukan di folder alat-pro.');
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    });
    return res.end(html);
  }

  if (req.method === 'GET' && url.pathname === '/api/kunci') {
    return kirimJson(res, 200, {
      ok: true,
      ada: Boolean(kunciPrivat),
      siap: siapMembuat,
      cocok: publikCocok,
      lokasi: jalurKunci,
      galat: galatKunci,
      hariIni: hariIni()
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/riwayat') {
    return kirimJson(res, 200, { ok: true, riwayat: bacaRiwayat(25) });
  }

  if (req.method === 'POST' && url.pathname === '/api/buat') {
    return tanganiBuat(req, res);
  }

  if (req.method === 'POST' && url.pathname === '/api/buat-pelepas-ikatan') {
    return tanganiBuatPelepasan(req, res);
  }

  if (req.method === 'POST' && url.pathname === '/api/buat-pemulihan') {
    return tanganiBuatPemulihan(req, res);
  }

  /* Persetujuan pendaftaran akun sekolah (kartu keempat alat ini). */
  if (req.method === 'POST' && url.pathname === '/api/buat-persetujuan') {
    return tanganiBuatPersetujuan(req, res);
  }

  /* ---------- Perangkat sekolah (keputusan pemilik 2026-12-10) ----------
   *
   * Persetujuan perangkat HANYA ada di alat ini, bukan di layar admin aplikasi:
   * satu tempat kerja untuk kecamatan, dan tombol sekali klik untuk membereskan
   * seluruh antrean. Datanya lewat lib/perangkat-admin.js → Edge Function
   * `aktivasi-sekolah`, dengan kunci admin dari .env. */
  if (req.method === 'GET' && url.pathname === '/api/perangkat') {
    const kesiapan = perangkatAdmin.siap();
    if (!kesiapan.siap) {
      return kirimJson(res, 503, { ok: false, error: kesiapan.alasan, kodeAlasan: 'KUNCI_ADMIN_BELUM_DIISI' });
    }
    try {
      const perangkat = await perangkatAdmin.daftar();
      const hitung = { menunggu: 0, aktif: 0, dicabut: 0 };
      for (const p of perangkat) {
        if (p.status === 'MENUNGGU') hitung.menunggu += 1;
        else if (p.status === 'AKTIF') hitung.aktif += 1;
        else if (p.status === 'DICABUT') hitung.dicabut += 1;
      }
      /* Nama sekolah + kecamatan diambil dari basis data lokal aplikasi (hanya
       * baca). Daftar NPSN saja tidak bisa dibaca manusia saat menyetujui. */
      const peta = perangkatSekolah.petaSekolah(perangkat.map(p => p.npsn));
      let adaNama = 0;
      for (const p of perangkat) {
        const s = peta.get(p.npsn) || null;
        p.namaSekolah = s ? s.nama : '';
        p.kecamatan = s ? s.kecamatan : '';
        p.kabupaten = s ? s.kabupaten : '';
        if (p.namaSekolah) adaNama += 1;
        /* Laptop ADMIN memakai kode aktivasi sekolah yang sama, tetapi mendaftar
         * dengan penanda "ADMIN:<username>|" di depan sidik perangkat. Tanpa
         * keterangan ini kecamatan menyetujui tanpa tahu itu laptop siapa. */
        const sidik = String(p.sidik || '');
        const cocok = /^ADMIN:([^|]*)\|/.exec(sidik);
        p.perangkatAdmin = Boolean(cocok);
        p.adminUsername = cocok ? cocok[1] : '';
      }
      return kirimJson(res, 200, {
        ok: true,
        perangkat,
        ringkasan: hitung,
        total: perangkat.length,
        keterangan: {
          namaTerbaca: adaNama,
          basisData: adaNama ? 'lokal' : '',
          sumber: perangkatSekolah.jalurBasisData()
        }
      });
    } catch (error) {
      return kirimJson(res, 502, { ok: false, error: error.message, kodeAlasan: 'DAFTAR_PERANGKAT_GAGAL' });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/setujui-perangkat') {
    const kesiapan = perangkatAdmin.siap();
    if (!kesiapan.siap) {
      return kirimJson(res, 503, { ok: false, error: kesiapan.alasan, kodeAlasan: 'KUNCI_ADMIN_BELUM_DIISI' });
    }
    let badan;
    try { badan = await bacaBadan(req); }
    catch (error) { return kirimJson(res, 400, { ok: false, error: error.message }); }
    const ids = [...new Set((Array.isArray(badan.ids) ? badan.ids : [])
      .map(v => String(v || '').trim()).filter(Boolean))];

    try {
      /* Tanpa daftar id = satu klik untuk SEMUA yang menunggu. */
      if (!ids.length) {
        const hasil = await perangkatAdmin.setujuiSemua();
        return kirimJson(res, 200, {
          ok: true,
          disetujui: hasil.diubah,
          semua: true,
          kosong: Boolean(hasil.kosong),
          gagal: Number(hasil.gagal || 0),
          cara: hasil.cara || ''
        });
      }
      let disetujui = 0;
      const gagal = [];
      for (const id of ids) {
        try { disetujui += (await perangkatAdmin.setujui({ id })).diubah; }
        catch (e) { gagal.push(id); }
      }
      return kirimJson(res, 200, { ok: true, disetujui, gagal: gagal.length, semua: false });
    } catch (error) {
      return kirimJson(res, 502, { ok: false, error: error.message, kodeAlasan: 'SETUJUI_PERANGKAT_GAGAL' });
    }
  }

  /* Tombol tutup di halaman benar-benar mematikan alat, supaya tidak ada proses
   * yang tertinggal menunggu di port lokal setelah pekerjaan selesai. */
  if (req.method === 'POST' && url.pathname === '/api/tutup') {
    kirimJson(res, 200, { ok: true, pesan: 'Alat dimatikan.' });
    setTimeout(() => {
      console.log('\n  Alat dimatikan dari halaman.');
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 500);
    }, 200);
    return undefined;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Tidak ditemukan.');
});

server.on('error', (error) => {
  if (error && error.code === 'EADDRINUSE') {
    console.error('Port ' + PORT_DIMINTA + ' sedang dipakai. Jalankan tanpa --port agar port dipilih otomatis.');
  } else {
    console.error('Server gagal jalan:', error && error.message);
  }
  process.exit(1);
});

server.listen(PORT_DIMINTA, HOST, () => {
  const port = server.address().port;
  const tautan = 'http://' + HOST + ':' + port + '/?t=' + TOKEN;

  console.log('');
  console.log('  Pembuat Kode Aktivasi PRO');
  console.log('  ' + '-'.repeat(46));
  console.log('  Kunci privat : ' + jalurKunci);
  if (!kunciPrivat) {
    console.log('  Status       : TIDAK ADA — ' + galatKunci);
    console.log('                 Buat dulu: npm run kunci-pro');
  } else if (!publikCocok) {
    console.log('  Status       : KUNCI TIDAK COCOK dengan kunci publik aplikasi.');
    console.log('                 Kode yang dibuat akan ditolak aplikasi. Periksa');
    console.log('                 PUBLIC_KEY_B64 di lib/pro-license.js.');
  } else {
    console.log('  Status       : siap (kunci cocok dengan aplikasi)');
  }
  console.log('  Riwayat      : ' + BERKAS_RIWAYAT);
  console.log('');
  console.log('  Buka tautan ini di browser:');
  console.log('  ' + tautan);
  console.log('');
  console.log('  Tutup jendela ini (atau tekan Ctrl+C) untuk mematikan alat.');
  console.log('');

  if (BUKA_BROWSER && process.platform === 'win32') {
    exec('start "" "' + tautan + '"');
  }
});

process.on('SIGINT', () => {
  console.log('\n  Alat dimatikan.');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500);
});

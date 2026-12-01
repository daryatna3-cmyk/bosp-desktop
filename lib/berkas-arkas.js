'use strict';

/*
 * berkas-arkas.js — Jalur A: mengambil PDF BKU/BHP yang disimpan user sendiri
 * di folder milik aplikasi, bukan diunggah satu per satu.
 *
 * Aturan yang dipegang berkas ini (ditetapkan pemilik 2026-12-01):
 *   1. Folder milik aplikasi: Dokumen\Kertas Kerja BOSP\Tahun\<tahun>\BKU dan BHP.
 *      Folder tahun mengikuti tahun perangkat. Kalau folder hilang, dibuat ulang
 *      setiap kali aplikasi membuka jalur ini — bukan hanya saat instalasi.
 *   2. Cetakan ARKAS itu PER BULAN, jadi folder boleh berisi satu, beberapa, atau
 *      dua belas berkas. Penggabungan dilakukan di sini, bukan oleh user.
 *   3. Nama berkas = nama bulan. Kalau tidak cocok, bulan ditebak dari tanggal di
 *      dalam PDF dan user diberi peringatan — menebak tidak boleh diam-diam.
 *      Dua berkas untuk bulan yang sama: yang terbaru dipakai, yang lain dilaporkan.
 *   4. Modul ini MURNI TAMBAHAN: tidak mengubah apa pun di parser.js, engine.js,
 *      server.js, atau berkas lain. Pengurai PDF disuntikkan lewat parameter
 *      `bacaPdf` supaya tidak ada ketergantungan baru yang memaksa ubahan.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const NAMA_BULAN = [
  'januari', 'februari', 'maret', 'april', 'mei', 'juni',
  'juli', 'agustus', 'september', 'oktober', 'november', 'desember'
];

/* Singkatan yang lazim dipakai user saat menamai berkas. */
const SINGKATAN_BULAN = {
  jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, jun: 6,
  jul: 7, agu: 8, agt: 8, ags: 8, sep: 9, sept: 9,
  okt: 10, nop: 11, nov: 11, des: 12
};

const JENIS_BAWAAN = ['BKU', 'BHP'];

/* ---------------------------------------------------------------- folder */

/*
 * Folder Dokumen perangkat. Server berjalan sebagai proses Node terpisah
 * (main.js men-spawn server.js), jadi app.getPath('documents') tidak tersedia
 * di sini; jalur dicari dari env lalu dari lokasi lazim. OneDrive didahulukan
 * setelah Documents biasa karena Windows sering mengalihkan folder itu.
 */
function folderDokumen() {
  const kandidat = [
    process.env.BOSP_DOKUMEN_DIR,
    path.join(os.homedir(), 'Documents'),
    process.env.OneDrive ? path.join(process.env.OneDrive, 'Documents') : null,
    path.join(os.homedir(), 'OneDrive', 'Documents'),
    path.join(os.homedir(), 'Dokumen')
  ].filter(Boolean);
  for (const kandidatPath of kandidat) {
    try { if (fs.existsSync(kandidatPath)) return kandidatPath; } catch (_) {}
  }
  /* Tidak ada yang ada: pakai jalur lazim dan biarkan pastikanFolder() membuatnya. */
  return path.join(os.homedir(), 'Documents');
}

/* Tahun perangkat — folder tahun mengikuti ini, bukan pilihan di layar. */
function tahunPerangkat() {
  return new Date().getFullYear();
}

/* Akar semua berkas: <Dokumen>\Kertas Kerja BOSP\Tahun */
function akarBerkas(dokumen) {
  return path.join(dokumen, 'Kertas Kerja BOSP', 'Tahun');
}

/* <akar>\2026 */
function folderTahun(dokumen, tahun) {
  return path.join(akarBerkas(dokumen), String(tahun));
}

/* <akar>\2026\BKU  atau  <akar>\2026\BHP */
function folderJenis(dokumen, tahun, jenis) {
  return path.join(folderTahun(dokumen, tahun), jenis);
}

/*
 * Membuat folder yang belum ada. Aman dipanggil berkali-kali: folder yang sudah
 * ada tidak disentuh, isinya tidak pernah dihapus. `dibuat` melaporkan apa yang
 * benar-benar baru supaya UI bisa bilang "folder dibuat" atau "folder sudah ada".
 */
function pastikanFolder({ dokumen, tahun, jenis = JENIS_BAWAAN }) {
  if (!dokumen) throw new Error('folder Dokumen tidak diketahui');
  const angka = Number(tahun);
  if (!Number.isInteger(angka) || angka < 2000 || angka > 2100) {
    throw new Error('tahun tidak masuk akal: ' + tahun);
  }
  const dibuat = [];
  const sudahAda = [];
  const targets = [folderTahun(dokumen, angka), ...jenis.map(j => folderJenis(dokumen, angka, j))];
  for (const target of targets) {
    if (fs.existsSync(target)) { sudahAda.push(target); continue; }
    fs.mkdirSync(target, { recursive: true });
    dibuat.push(target);
  }
  return {
    akar: akarBerkas(dokumen),
    tahunDir: folderTahun(dokumen, angka),
    jenis: Object.fromEntries(jenis.map(j => [j, folderJenis(dokumen, angka, j)])),
    dibuat,
    sudahAda
  };
}

/* ---------------------------------------------------------------- bulan */

/* Nama berkas → nomor bulan (1..12) atau null. */
function bulanDariNama(nama) {
  const teks = String(nama || '')
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '')
    .replace(/[_\-.]+/g, ' ');

  /* Nama bulan utuh menang lebih dulu, supaya "januari" tidak tertangkap "jan". */
  for (let i = 0; i < NAMA_BULAN.length; i++) {
    if (new RegExp('(^|[^a-z])' + NAMA_BULAN[i] + '([^a-z]|$)').test(teks)) return i + 1;
  }
  /* Baru kemudian singkatan, juga sebagai kata utuh. */
  for (const [kunci, nomor] of Object.entries(SINGKATAN_BULAN)) {
    if (new RegExp('(^|[^a-z])' + kunci + '([^a-z]|$)').test(teks)) return nomor;
  }
  return null;
}

/* "2026-01-31", "31-01-2026", "31/01/2026" → 1. Selain itu null. */
function bulanDariTanggal(teks) {
  const t = String(teks || '').trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (m) return Number(m[2]);
  m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(t);
  if (m) return Number(m[2]);
  return null;
}

/*
 * Bulan ditebak dari isi PDF. Dipakai hanya kalau nama berkas tidak menyebut
 * bulan. Satu berkas yang memuat beberapa bulan (mis. hasil gabungan) TIDAK
 * ditebak: lebih baik dilaporkan daripada salah tempat.
 */
function bulanDariIsi(hasil) {
  if (!hasil || typeof hasil !== 'object') return { bulan: null, alasan: 'isi PDF tidak terbaca' };
  const baris = [].concat(hasil.bku || [], hasil.bhp || []);
  const bulan = new Set();
  for (const r of baris) {
    const n = bulanDariTanggal(r && r.tanggal);
    if (n) bulan.add(n);
  }
  if (bulan.size === 1) return { bulan: [...bulan][0], alasan: '' };
  if (bulan.size === 0) return { bulan: null, alasan: 'tidak ada tanggal yang bisa dibaca' };
  return { bulan: null, alasan: 'berkas memuat lebih dari satu bulan (' + [...bulan].sort((a, b) => a - b).join(', ') + ')' };
}

/* ---------------------------------------------------------------- pindai */

function daftarPdf(folder) {
  let isi = [];
  try { isi = fs.readdirSync(folder, { withFileTypes: true }); } catch (_) { return []; }
  return isi
    .filter(e => e.isFile() && /\.pdf$/i.test(e.name))
    .map(e => {
      const jalur = path.join(folder, e.name);
      let mtime = 0;
      try { mtime = fs.statSync(jalur).mtimeMs; } catch (_) {}
      return { jalur, nama: e.name, mtime };
    });
}

/*
 * Memindai folder tahun lalu mengembalikan berkas yang siap dipakai.
 *
 * `bacaPdf(buffer)` disuntikkan pemanggil (biasanya parser.parsePdf) dan boleh
 * mengembalikan Promise. Semua masalah dikumpulkan di `peringatan`; tidak ada
 * berkas yang dibuang tanpa dilaporkan.
 */
async function pindai({ dokumen, tahun, bacaPdf, jenis = JENIS_BAWAAN }) {
  const folder = pastikanFolder({ dokumen, tahun, jenis });
  const peringatan = [];
  const diabaikan = [];
  const kandidat = [];

  for (const j of jenis) {
    for (const berkas of daftarPdf(folder.jenis[j])) {
      kandidat.push({ ...berkas, jenis: j });
    }
  }

  /* Berkas yang ditaruh langsung di folder tahun (bukan di BKU/BHP) tetap
   * diterima kalau namanya menyebut jenisnya — lebih baik dipakai daripada
   * user bingung karena berkasnya "tidak terlihat". */
  for (const berkas of daftarPdf(folder.tahunDir)) {
    const nama = berkas.nama.toLowerCase();
    const j = nama.includes('bhp') ? 'BHP' : (nama.includes('bku') ? 'BKU' : null);
    if (!j) {
      diabaikan.push({ jalur: berkas.jalur, alasan: 'ditaruh di folder tahun tanpa penanda BKU/BHP' });
      peringatan.push(berkas.nama + ': tidak jelas BKU atau BHP, dan tidak ada di folder BKU/BHP. Berkas dilewati.');
      continue;
    }
    kandidat.push({ ...berkas, jenis: j });
  }

  const diterima = [];
  for (const berkas of kandidat) {
    let bulan = bulanDariNama(berkas.nama);
    let sumberBulan = 'nama berkas';

    if (bulan === null) {
      if (typeof bacaPdf !== 'function') {
        peringatan.push(berkas.nama + ': nama berkas tidak menyebut bulan, dan pembaca PDF tidak tersedia. Berkas dilewati.');
        diabaikan.push({ jalur: berkas.jalur, alasan: 'bulan tidak diketahui' });
        continue;
      }
      let hasil = null;
      try {
        hasil = await bacaPdf(fs.readFileSync(berkas.jalur));
      } catch (e) {
        peringatan.push(berkas.nama + ': berkas tidak bisa dibaca (' + e.message + '). Berkas dilewati.');
        diabaikan.push({ jalur: berkas.jalur, alasan: 'gagal dibaca: ' + e.message });
        continue;
      }
      const tebakan = bulanDariIsi(hasil);
      if (tebakan.bulan === null) {
        peringatan.push(berkas.nama + ': nama berkas tidak menyebut bulan dan bulan tidak bisa ditebak — ' + tebakan.alasan + '. Berkas dilewati.');
        diabaikan.push({ jalur: berkas.jalur, alasan: tebakan.alasan });
        continue;
      }
      bulan = tebakan.bulan;
      sumberBulan = 'isi PDF';
      peringatan.push(berkas.nama + ': nama berkas tidak menyebut bulan, bulan ditebak dari isi PDF — ' + NAMA_BULAN[bulan - 1] + '. Sebaiknya berkas di-rename.');
    }

    diterima.push({ ...berkas, bulan, sumberBulan });
  }

  /* Satu bulan satu berkas per jenis: yang terbaru menang, sisanya dilaporkan. */
  const perBulan = {};
  for (const berkas of diterima) {
    const kunci = berkas.bulan;
    const slot = perBulan[kunci] || (perBulan[kunci] = {});
    const lawan = slot[berkas.jenis];
    if (!lawan) { slot[berkas.jenis] = berkas; continue; }
    const menang = lawan.mtime >= berkas.mtime ? lawan : berkas;
    const kalah = menang === lawan ? berkas : lawan;
    slot[berkas.jenis] = menang;
    peringatan.push(
      'Bulan ' + NAMA_BULAN[kunci - 1] + ' punya dua berkas ' + berkas.jenis + ': ' +
      menang.nama + ' dipakai (lebih baru), ' + kalah.nama + ' dilewati.'
    );
    diabaikan.push({ jalur: kalah.jalur, alasan: 'kalah baru dari ' + menang.nama });
  }

  const berkas = [];
  for (const [nomor, slot] of Object.entries(perBulan)) {
    for (const j of jenis) {
      if (slot[j]) berkas.push({ ...slot[j], bulan: Number(nomor) });
    }
  }
  berkas.sort((a, b) => a.bulan - b.bulan || a.jenis.localeCompare(b.jenis));

  return { folder, berkas, perBulan, peringatan, diabaikan, semester: susunSemester({ tahun: Number(tahun), perBulan }) };
}

/*
 * Membaca isi semua berkas terpilih lalu menggabungkan barisnya. Hanya baris
 * yang disimpan; berkas PDF-nya sendiri tidak pernah disalin atau ditulis ulang.
 */
async function bacaBerkas(daftar, bacaPdf) {
  const hasil = { bku: [], bhp: [], gagal: [], terbaca: [] };
  for (const berkas of daftar || []) {
    try {
      const isi = await bacaPdf(fs.readFileSync(berkas.jalur));
      hasil.bku.push(...(Array.isArray(isi.bku) ? isi.bku : []));
      hasil.bhp.push(...(Array.isArray(isi.bhp) ? isi.bhp : []));
      hasil.terbaca.push(berkas.nama);
    } catch (e) {
      hasil.gagal.push({ nama: berkas.nama, pesan: e.message });
    }
  }
  return hasil;
}

/* ---------------------------------------------------------------- semester */

/*
 * Dua kumpulan periode: Januari–Juni (Semester I) dan Juli–Desember (Semester II).
 * Nama kumpulan memakai angka Romawi seperti contoh pemilik: "Semester I 2026".
 */
function susunSemester({ tahun, perBulan }) {
  const hasil = {};
  const kelompok = [
    { nama: 'Semester I ' + tahun, angka: 'I', bulan: [1, 2, 3, 4, 5, 6] },
    { nama: 'Semester II ' + tahun, angka: 'II', bulan: [7, 8, 9, 10, 11, 12] }
  ];
  for (const k of kelompok) {
    const adaBku = [];
    const adaBhp = [];
    for (const b of k.bulan) {
      const slot = perBulan[b] || {};
      if (slot.BKU) adaBku.push(b);
      if (slot.BHP) adaBhp.push(b);
    }
    hasil[k.nama] = {
      nama: k.nama,
      angka: k.angka,
      tahun,
      bulanWajib: k.bulan,
      bku: adaBku,
      bhp: adaBhp,
      /* Lengkap = kedua jenis ada untuk semua bulan di semester itu. */
      lengkap: adaBku.length === 6 && adaBhp.length === 6,
      kurang: k.bulan.filter(b => !(perBulan[b] && perBulan[b].BKU && perBulan[b].BHP))
    };
  }
  return hasil;
}

/*
 * Sinkron tetap satu per satu semester, dan semester yang belum genap ditolak
 * dengan menyebut bulan apa saja yang kurang — bukan pesan "data tidak lengkap".
 */
function periksaSinkron(semester) {
  if (!semester) return { boleh: false, pesan: 'Periode tidak dikenal.' };
  if (semester.lengkap) return { boleh: true, pesan: '' };
  const kurang = (semester.kurang || []).map(b => NAMA_BULAN[b - 1]);
  const daftar = kurang.length === 1
    ? kurang[0]
    : kurang.slice(0, -1).join(', ') + ' dan ' + kurang[kurang.length - 1];
  return {
    boleh: false,
    pesan: semester.nama + ' belum lengkap: bulan ' + daftar + ' belum ada BKU dan/atau BHP-nya. ' +
           'Sinkron ditolak sampai semua bulan terisi.'
  };
}

module.exports = {
  NAMA_BULAN,
  folderDokumen,
  tahunPerangkat,
  bacaBerkas,
  akarBerkas,
  folderTahun,
  folderJenis,
  pastikanFolder,
  bulanDariNama,
  bulanDariTanggal,
  bulanDariIsi,
  daftarPdf,
  pindai,
  susunSemester,
  periksaSinkron
};

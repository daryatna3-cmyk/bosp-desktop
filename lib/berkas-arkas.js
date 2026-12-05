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
  /* BOSP_DOKUMEN_DIR diisi main.js dari app.getPath('documents') — jalur itulah
   * yang otoritatif, karena Electron sudah menyelesaikan pengalihan OneDrive dan
   * nama folder terlokalisasi (mis. "Dokumen"). Tanpa itu server menebak sendiri
   * dan bisa menunjuk folder yang BERBEDA dari folder yang disiapkan aplikasi:
   * di laptop lain, PDF yang ditaruh user di folder yang benar tidak terdeteksi
   * sama sekali (laporan pemilik 2026-12-05). */
  const dariInduk = String(process.env.BOSP_DOKUMEN_DIR || '').trim();
  if (dariInduk) return dariInduk;

  /* Jalan cadangan (server dijalankan tanpa Electron, mis. `npm start`):
   * tebakan tetap dipakai, tetapi diurutkan begini —
   *   1. kandidat yang SUDAH berisi folder "Kertas Kerja BOSP" (di situlah user
   *      meletakkan PDF-nya, jadi tebakan ini hampir selalu benar),
   *   2. kandidat yang ada,
   *   3. jalur lazim (dibuat oleh pastikanFolder).
   * OneDrive didaftar dengan nama folder Inggris DAN Indonesia karena Windows
   * berbahasa Indonesia memakai "Dokumen". */
  const kandidat = [];
  const tambah = jalur => { if (jalur && !kandidat.includes(jalur)) kandidat.push(jalur); };
  tambah(path.join(os.homedir(), 'Documents'));
  tambah(path.join(os.homedir(), 'Dokumen'));
  for (const akar of [process.env.OneDrive, path.join(os.homedir(), 'OneDrive')]) {
    if (!akar) continue;
    tambah(path.join(akar, 'Documents'));
    tambah(path.join(akar, 'Dokumen'));
  }
  for (const kandidatPath of kandidat) {
    try { if (fs.existsSync(path.join(kandidatPath, 'Kertas Kerja BOSP'))) return kandidatPath; } catch (_) {}
  }
  for (const kandidatPath of kandidat) {
    try { if (fs.existsSync(kandidatPath)) return kandidatPath; } catch (_) {}
  }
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
/* ------------------------------------------------------------------- baca isi */

/*
 * Satu PDF dipakai DUA kali: saat pindai (memeriksa pemilik + menebak bulan) dan
 * saat Simpan Draf (mengambil barisnya). Tanpa simpanan sementara, satu berkas
 * dibaca dua kali dan pemindaian terasa dua kali lebih lama. Kunci memuat mtime
 * dan ukuran, jadi berkas yang diganti user otomatis dibaca ulang.
 */
const ISI_CACHE = new Map();
const ISI_CACHE_MAKS = 48;

async function bacaIsi(berkas, bacaPdf) {
  let stat;
  try { stat = fs.statSync(berkas.jalur); } catch (_) { stat = { mtimeMs: 0, size: 0 }; }
  const kunci = berkas.jalur + '|' + stat.mtimeMs + '|' + stat.size;
  if (ISI_CACHE.has(kunci)) {
    const tersimpan = ISI_CACHE.get(kunci);
    ISI_CACHE.delete(kunci);
    ISI_CACHE.set(kunci, tersimpan);   // disentuh = jadi yang terbaru
    return tersimpan;
  }
  const isi = await bacaPdf(fs.readFileSync(berkas.jalur));
  ISI_CACHE.set(kunci, isi);
  while (ISI_CACHE.size > ISI_CACHE_MAKS) ISI_CACHE.delete(ISI_CACHE.keys().next().value);
  return isi;
}
function kosongkanCacheIsi() { ISI_CACHE.clear(); }

/*
 * Membaca banyak berkas dengan batas pekerjaan bersamaan. Membaca 24 PDF satu
 * per satu terasa lambat (satu berkas ±0,3–0,6 detik pada cetakan ARKAS asli);
 * empat sekaligus memotong waktunya tanpa membuat laptop tersendat.
 */
async function bacaSemua(daftar, bacaPdf, batas = 4) {
  const hasil = new Array(daftar.length);
  let berikut = 0;
  async function pekerja() {
    while (berikut < daftar.length) {
      const i = berikut++;
      try { hasil[i] = { berkas: daftar[i], isi: await bacaIsi(daftar[i], bacaPdf) }; }
      catch (galat) { hasil[i] = { berkas: daftar[i], galat }; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(batas, daftar.length) }, pekerja));
  return hasil;
}

async function pindai({ dokumen, tahun, bacaPdf, jenis = JENIS_BAWAAN, validasi = null }) {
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

  /* Isi setiap berkas dibaca di muka, SEKALI, sebelum satu bulan pun dinyatakan
   * "tersedia". Pemilik berkas harus diketahui sejak pemindaian — sama seperti
   * tombol Upload PDF yang menolak berkas asing saat itu juga — bukan menunggu
   * sampai Simpan Draf ditekan. */
  const ditolak = [];
  const isiPerJalur = new Map();
  if (typeof bacaPdf === 'function' && kandidat.length) {
    for (const item of await bacaSemua(kandidat, bacaPdf, 4)) {
      if (item.galat) { isiPerJalur.set(item.berkas.jalur, { galat: item.galat }); continue; }
      if (typeof validasi === 'function') {
        try { validasi(item.isi, item.berkas); }
        catch (e) {
          ditolak.push({
            jalur: item.berkas.jalur,
            nama: item.berkas.nama,
            jenis: item.berkas.jenis,
            kode: e.code || '',
            alasan: e.message,
            bulan: bulanDariNama(item.berkas.nama)
          });
          peringatan.push(item.berkas.nama + ': DITOLAK — ' + e.message);
          continue;
        }
      }
      isiPerJalur.set(item.berkas.jalur, { isi: item.isi });
    }
  }
  const jalurDitolak = new Set(ditolak.map(d => d.jalur));

  const diterima = [];
  for (const berkas of kandidat) {
    if (jalurDitolak.has(berkas.jalur)) continue;
    let bulan = bulanDariNama(berkas.nama);
    let sumberBulan = 'nama berkas';

    if (bulan === null) {
      if (typeof bacaPdf !== 'function') {
        peringatan.push(berkas.nama + ': nama berkas tidak menyebut bulan, dan pembaca PDF tidak tersedia. Berkas dilewati.');
        diabaikan.push({ jalur: berkas.jalur, alasan: 'bulan tidak diketahui' });
        continue;
      }
      const tersimpan = isiPerJalur.get(berkas.jalur) || {};
      let hasil = tersimpan.isi || null;
      if (!hasil) {
        try {
          hasil = await bacaIsi(berkas, bacaPdf);
        } catch (e) {
          peringatan.push(berkas.nama + ': berkas tidak bisa dibaca (' + e.message + '). Berkas dilewati.');
          diabaikan.push({ jalur: berkas.jalur, alasan: 'gagal dibaca: ' + e.message });
          continue;
        }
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

  return {
    folder, berkas, perBulan, peringatan, diabaikan, ditolak,
    semester: susunSemester({ tahun: Number(tahun), perBulan })
  };
}

/* ------------------------------------------------------------------ rapikan */

/*
 * Kode bukti yang sah: huruf lalu angka (BBU06, BNU111). Selain bentuk itu,
 * isi kolom "NO. BUKTI" bukan kode.
 */
const KODE_BUKTI_RE = /^[A-Za-z]{2,4}\s*\d+$/;
const KODE_BUKTI_DAN_SISA_RE = /^([A-Za-z]{2,4}\s*\d+)([A-Za-z].*)$/;
const BARIS_SALDO_RE = /^Saldo\s+(?:(?:Kas\s+)?Bank|Tunai|Kas|Awal)/i;
const BARIS_NONTRANSAKSI_RE = /^(Saldo\s+(?:(?:Kas\s+)?Bank|Tunai|Kas|Awal)|Bunga\s+Bank|Pajak\s+Bunga)/i;
const BARIS_SETOR_RE = /(^|\s)Setor/i;

/*
 * rapikanBarisBku — memperbaiki baris yang kolomnya bergeser saat SATU berkas
 * bulanan diurai sendirian.
 *
 * Kenapa perlu (temuan 2026-12-04): `parsePdf` menentukan batas kolom dari
 * sebaran data SEMUA halaman dalam satu berkas. Berkas gabungan (tombol Upload
 * PDF, 4 bulan dalam satu PDF) punya sebaran panjang, jadi batas kolomnya tepat.
 * Cetakan ARKAS per bulan hanya 2–3 halaman dan uraiannya pendek, sehingga celah
 * kosong terlebar justru berada DI KANAN teks uraian — batas kolom NO. BUKTI
 * terdorong ke kanan dan uraian ikut masuk ke kolom bukti:
 *
 *   bulanan : bukti="BNU111DARYATNA"  uraian=""        (salah)
 *   gabungan: bukti="BNU111"          uraian="DARYATNA" (benar)
 *
 * Akibat lanjutannya: baris "Saldo …" kehilangan uraian, sehingga aturan saldo
 * di parser tidak jalan dan nominalnya terhitung dua kali (masuk + saldo).
 *
 * Perbaikan dilakukan di sini — bukan di parser.js — karena parser.js masuk zona
 * beku dan hasil jalur unggah sudah dipakai. Aturannya sengaja kembar dengan
 * parseSection supaya hasil kedua jalur sama:
 *   - kode bukti + sisa teks  → dipisah, sisa teks menjadi uraian;
 *   - isi bukti yang bukan kode → dipindahkan ke uraian;
 *   - baris Saldo: penerimaan dikosongkan, angkanya menjadi saldo bila saldo kosong;
 *   - baris saldo/bunga/pajak/Setor: kode kegiatan & rekening kosong.
 * Baris yang sudah benar tidak berubah sama sekali.
 */
function rapikanBarisBku(rows) {
  for (const row of rows || []) {
    if (!row || typeof row !== 'object') continue;
    let bukti = String(row.nomorBukti || '').trim();
    if (bukti) {
      let uraian = String(row.uraian || '').trim();
      const gabung = KODE_BUKTI_DAN_SISA_RE.exec(bukti);
      if (gabung) {
        row.nomorBukti = gabung[1].replace(/\s+/g, '');
        const sisa = gabung[2].trim();
        if (!uraian) { row.uraian = sisa; uraian = sisa; }
        else if (!uraian.includes(sisa)) { row.uraian = (uraian + ' ' + sisa).trim(); uraian = row.uraian; }
      } else if (!KODE_BUKTI_RE.test(bukti)) {
        if (!uraian) { row.uraian = bukti; uraian = bukti; }
        else if (!uraian.includes(bukti)) { row.uraian = (bukti + ' ' + uraian).trim(); uraian = row.uraian; }
        bukti = '';
        row.nomorBukti = '';
      }
      if (BARIS_NONTRANSAKSI_RE.test(uraian) || BARIS_SETOR_RE.test(uraian)) {
        row.nomorBukti = '';
      }
    }

    const uraian = String(row.uraian || '').trim();
    if (BARIS_SALDO_RE.test(uraian)) {
      const masuk = String(row.penerimaan || '').trim();
      if (masuk && (!row.saldo || String(row.saldo).trim() === '0')) row.saldo = masuk;
      row.penerimaan = '';
      row.pengeluaran = row.pengeluaran || '';
    }
    if (BARIS_NONTRANSAKSI_RE.test(uraian) || BARIS_SETOR_RE.test(uraian)) {
      /* Hanya dikosongkan bila memang berisi, supaya baris yang sudah benar
       * tidak berubah bentuk sama sekali. */
      if (row.kodeKegiatan) row.kodeKegiatan = '';
      if (row.kodeRekening) row.kodeRekening = '';
      if (row.nomorBukti) row.nomorBukti = '';
    }
  }
  return rows;
}

/*
 * Membaca isi semua berkas terpilih lalu menggabungkan barisnya. Hanya baris
 * yang disimpan; berkas PDF-nya sendiri tidak pernah disalin atau ditulis ulang.
 */
async function bacaBerkas(daftar, bacaPdf, opsi = {}) {
  const hasil = { bku: [], bhp: [], gagal: [], terbaca: [], ditolak: [], identitas: null };
  const validasi = typeof (opsi && opsi.validasi) === 'function' ? opsi.validasi : null;
  for (const berkas of daftar || []) {
    try {
      /* Memakai simpanan hasil pindai bila berkasnya belum berubah: satu PDF
       * cukup dibaca sekali untuk pemeriksaan pemilik dan pengambilan baris. */
      const isi = await bacaIsi(berkas, bacaPdf);
      /* Pemilik berkas diperiksa SEBELUM barisnya digabung. Folder cetakan ARKAS
       * bisa dipakai bersama, jadi tanpa pemeriksaan ini sekolah A bisa memetakan
       * PDF sekolah B (laporan pemilik 2026-12-05) — sementara tombol Upload PDF
       * sudah menolaknya. Berkas yang ditolak tidak menyumbang satu baris pun. */
      if (validasi) {
        try { validasi(isi, berkas); }
        catch (ditolak) { hasil.ditolak.push({ nama: berkas.nama, kode: ditolak.code || '', pesan: ditolak.message }); continue; }
      }
      /* Identitas pemilik dari berkas pertama ikut dicatat: draf menyimpannya,
       * sehingga saat draf dibuka lagi tidak perlu membaca ulang PDF-nya. */
      if (!hasil.identitas && isi && isi.meta) {
        hasil.identitas = {
          npsn: String(isi.meta.npsn || '').trim(),
          namaSekolah: String(isi.meta.namaSekolah || '').trim()
        };
      }
      hasil.bku.push(...(Array.isArray(isi.bku) ? isi.bku : []));
      hasil.bhp.push(...(Array.isArray(isi.bhp) ? isi.bhp : []));
      hasil.terbaca.push(berkas.nama);
    } catch (e) {
      hasil.gagal.push({ nama: berkas.nama, pesan: e.message });
    }
  }
  /* Dirapikan setelah semua berkas bergabung, supaya aturan saldo dan nomor
   * bukti melihat urutan baris yang utuh seperti pada berkas gabungan. */
  rapikanBarisBku(hasil.bku);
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
 * Mencari satu berkas berdasarkan NAMANYA di folder tahun yang sedang dipakai.
 * Dipakai untuk memeriksa ulang draf lama: draf yang dibuat sebelum aturan
 * "berkas harus milik sekolah sendiri" ada, isinya masih perlu diuji, dan satu-
 * satunya bukti yang tersisa adalah berkas sumbernya di folder user.
 * Mengembalikan jalur lengkap, atau null bila berkasnya sudah tidak ada.
 */
function cariBerkas({ dokumen, tahun, nama, jenis = JENIS_BAWAAN }) {
  if (!dokumen || !nama) return null;
  const dicari = String(nama).toLowerCase();
  const tempat = [...jenis.map(j => folderJenis(dokumen, tahun, j)), folderTahun(dokumen, tahun)];
  for (const folder of tempat) {
    for (const berkas of daftarPdf(folder)) {
      if (berkas.nama.toLowerCase() === dicari) return berkas.jalur;
    }
  }
  return null;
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
  rapikanBarisBku,
  akarBerkas,
  folderTahun,
  folderJenis,
  pastikanFolder,
  bulanDariNama,
  bulanDariTanggal,
  bulanDariIsi,
  daftarPdf,
  cariBerkas,
  kosongkanCacheIsi,
  pindai,
  susunSemester,
  periksaSinkron
};

'use strict';

/*
 * bersihkan-template.js — membuang tautan workbook LUAR dari berkas template .xlsx
 * SEKALI di sumbernya, bukan setiap kali unduhan dibuat.
 *
 * Latar (temuan 2026-12-06): lima template masih membawa jejak tahun 2017 berupa
 * 52–53 bagian xl/externalLinks (sebagian 2–3,5 MB) plus ratusan nama rentang mati
 * yang menunjuk workbook lain di komputer pembuat template. Akibatnya Excel selalu
 * menyegarkan tautan tiap berkas dibuka: unduhan lambat beberapa detik dan terus
 * menanyakan "simpan?" walau tidak diedit. lib/xlsx-ringan.js sudah membersihkan
 * HASIL unduhan untuk dua rute; alat ini membersihkan SUMBERNYA, sehingga rute
 * mana pun (termasuk card 1 yang region-nya terkunci) ikut bersih tanpa disentuh.
 *
 * DUA LANGKAH, dan urutannya penting:
 *   1. PERBAIKI rujukan luar yang sebenarnya maksudnya lokal. Dua template card 1
 *      punya `BHP!C8 = [53]BKU!C8` dan `BHP!C9 = [53]BKU!C9` — menunjuk workbook
 *      lain padahal sheet BKU ada di workbook ini sendiri. Rujukan seperti itu
 *      diganti menjadi `BKU!C8` / `BKU!C9` (nilai tampilannya TIDAK berubah: nilai
 *      cache-nya sudah diisi aplikasi). Kalau ada rujukan luar yang sheetnya TIDAK
 *      ada di workbook ini, berkas TIDAK diubah sama sekali.
 *   2. BUANG sisa tautan luar yang tidak lagi dipakai (bagian xl/externalLinks,
 *      <externalReferences>, dan nama rentang mati) lewat lib/xlsx-ringan.js.
 *
 * JAMINAN: yang boleh berubah hanya bagian tautan, daftar <externalReferences>,
 * nama rentang mati, atribut forceFullCalc, dan awalan "[n]" pada rumus yang
 * diperbaiki di langkah 1. Semua bagian lain WAJIB identik byte-per-byte; kalau
 * tidak, berkas TIDAK ditulis dan alat keluar dengan kode galat.
 *
 * Pakai:
 *   node scripts/bersihkan-template.js --cek                      (hanya laporan)
 *   node scripts/bersihkan-template.js                            (semua template)
 *   node scripts/bersihkan-template.js --berkas template/x.xlsx [--berkas ...]
 *
 * Cadangan ditaruh di template/backups/ (sudah di-.gitignore).
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const ringan = require('../lib/xlsx-ringan');

const ROOT = path.resolve(__dirname, '..');
const CADANGAN = path.join(ROOT, 'template', 'backups');

/* Bagian yang boleh berbeda sesudah pembersihan (selain bagian tautan). */
const BOLEH_BERUBAH = new Set(['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', '[Content_Types].xml']);

const SHEET_XML = /^xl\/worksheets\/.*\.xml$/;

function sha(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function bacaBagian(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const bagian = new Map();
  for (const nama of Object.keys(zip.files)) {
    if (zip.files[nama].dir) continue;
    bagian.set(nama, await zip.files[nama].async('nodebuffer'));
  }
  return { zip, bagian };
}

/* Daftar nama sheet di dalam workbook ini (target yang sah untuk rujukan lokal). */
function namaSheetLokal(workbookXml) {
  return new Set([...workbookXml.matchAll(/<sheet\b[^>]*name="([^"]+)"/g)].map(m => m[1]));
}

/*
 * Ganti rujukan workbook luar menjadi rujukan lokal, HANYA bila nama sheet-nya ada
 * di workbook ini. Bentuk yang ditangani:
 *   [53]BKU!C8            → BKU!C8
 *   '[4]Akun (2)'!$D$22   → 'Akun (2)'!$D$22
 */
function perbaikiRumus(xml, namaLokal) {
  let jumlah = 0;
  const rinci = [];
  const baru = xml.replace(/(<f\b[^>]*>)([\s\S]*?)(<\/f>)/g, (utuh, buka, isi, tutup) => {
    if (!/\[\d+\]/.test(isi)) return utuh;
    const diganti = isi.replace(/(?:'\[(\d+)\]([^']+)'|\[(\d+)\]([^!"'<>]+))!/g, (m, qn, qs, bn, bs) => {
      const nama = String(qn ? qs : bs || '').trim();
      if (!nama || !namaLokal.has(nama)) return m;
      if (rinci.length < 8) rinci.push((qn ? "'" : '') + nama + (qn ? "'" : '') + '!');
      return (nama.includes(' ') ? "'" + nama + "'" : nama) + '!';
    });
    if (diganti === isi) return utuh;
    jumlah += 1;
    return buka + diganti + tutup;
  });
  return { xml: baru, jumlah, rinci };
}

/* Bandingkan dua bagian sheet dengan mengabaikan awalan "[n]" pada rumus. */
function normaSheet(xml) {
  return xml.replace(/(<f\b[^>]*>)([\s\S]*?)(<\/f>)/g, (utuh, buka, isi, tutup) =>
    buka + isi.replace(/\[\d+\]/g, '') + tutup);
}

function hitungRumus(bagian) {
  let n = 0;
  for (const [nama, isi] of bagian) {
    if (!SHEET_XML.test(nama)) continue;
    n += (isi.toString('utf8').match(/<f\b/g) || []).length;
  }
  return n;
}

function daftarTautan(bagian) {
  return [...bagian.keys()].filter(n => /^xl\/externalLinks\/externalLink\d+\.xml$/.test(n));
}

function daftarSheet(bagian) {
  const wb = bagian.get('xl/workbook.xml');
  if (!wb) return [];
  return [...wb.toString('utf8').matchAll(/<sheet\b[^>]*name="([^"]+)"/g)].map(m => m[1]);
}

async function proses(jalur, { cek }) {
  const namaBerkas = path.basename(jalur);
  const asli = fs.readFileSync(jalur);
  const sebelum = await bacaBagian(asli);
  const tautanAwal = daftarTautan(sebelum.bagian);

  if (!tautanAwal.length) {
    console.log('\n- ' + namaBerkas + ': bersih (' + (asli.length / 1048576).toFixed(2) + ' MB, 0 tautan luar) — dilewati');
    return { dilewati: true };
  }

  console.log('\n- ' + namaBerkas);
  console.log('    sebelum   : ' + (asli.length / 1048576).toFixed(2) + ' MB, ' + tautanAwal.length + ' tautan luar, '
    + hitungRumus(sebelum.bagian) + ' rumus, ' + daftarSheet(sebelum.bagian).length + ' sheet');

  /* ---- langkah 1: rujukan luar → lokal (hanya bila sheet tujuannya ada) ---- */
  const namaLokal = namaSheetLokal(sebelum.bagian.get('xl/workbook.xml').toString('utf8'));
  const sheetDiperbaiki = new Set();
  let jumlahPerbaikan = 0;
  const contohPerbaikan = [];
  for (const [nama, isi] of sebelum.bagian) {
    if (!SHEET_XML.test(nama)) continue;
    const hasil = perbaikiRumus(isi.toString('utf8'), namaLokal);
    if (!hasil.jumlah) continue;
    sebelum.bagian.set(nama, Buffer.from(hasil.xml, 'utf8'));
    sheetDiperbaiki.add(nama);
    jumlahPerbaikan += hasil.jumlah;
    for (const r of hasil.rinci) if (contohPerbaikan.length < 6) contohPerbaikan.push(nama.replace('xl/worksheets/', '') + ': ' + r);
  }

  /* Susun ulang berkas bila ada perbaikan rumus. */
  let bufferKerja = asli;
  if (jumlahPerbaikan) {
    const zipBaru = await JSZip.loadAsync(asli);
    for (const nama of sheetDiperbaiki) {
      zipBaru.file(nama, sebelum.bagian.get(nama).toString('utf8'));
    }
    bufferKerja = Buffer.from(await zipBaru.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } }));
    console.log('    langkah 1 : ' + jumlahPerbaikan + ' rumus menunjuk workbook luar diperbaiki jadi rujukan lokal');
    for (const c of contohPerbaikan) console.log('                ' + c);
  } else {
    console.log('    langkah 1 : tidak ada rumus yang perlu diperbaiki');
  }

  /* ---- langkah 2: buang sisa tautan luar ---- */
  const hasil = await ringan.ringankan(bufferKerja);
  if (hasil.dilewati) {
    console.log('    BATAL     : ' + hasil.alasan);
    console.log('                berkas tidak diubah');
    return { dilewati: true, alasan: hasil.alasan };
  }

  /* ---- verifikasi ---- */
  const sesudah = await bacaBagian(hasil.buffer);
  const masalah = [];
  for (const [bagian, isi] of sebelum.bagian) {
    if (!sesudah.bagian.has(bagian)) {
      if (!/^xl\/externalLinks\//.test(bagian)) masalah.push('hilang: ' + bagian);
      continue;
    }
    if (BOLEH_BERUBAH.has(bagian)) continue;
    const baru = sesudah.bagian.get(bagian);
    if (sha(isi) === sha(baru)) continue;
    /* Sheet boleh berbeda HANYA karena awalan "[n]" yang dibuang. */
    if (SHEET_XML.test(bagian) && normaSheet(isi.toString('utf8')) === normaSheet(baru.toString('utf8'))) continue;
    masalah.push('isi berubah: ' + bagian);
  }
  for (const bagian of sesudah.bagian.keys()) {
    if (!sebelum.bagian.has(bagian)) masalah.push('bagian baru: ' + bagian);
  }
  if (hitungRumus(sesudah.bagian) !== hitungRumus(sebelum.bagian)) {
    masalah.push('jumlah rumus berubah: ' + hitungRumus(sebelum.bagian) + ' → ' + hitungRumus(sesudah.bagian));
  }
  if (daftarSheet(sesudah.bagian).join('|') !== daftarSheet(sebelum.bagian).join('|')) masalah.push('daftar sheet berubah');

  if (masalah.length) {
    console.log('    BATAL     : verifikasi gagal, berkas TIDAK ditulis');
    for (const m of masalah.slice(0, 10)) console.log('                - ' + m);
    return { batal: true, masalah };
  }

  console.log('    langkah 2 : ' + hasil.tautanDihapus + ' bagian tautan + ' + hasil.namaDihapus + ' nama rentang mati dibuang'
    + (hasil.kalkulasiDirapikan ? ', forceFullCalc dirapikan' : ''));
  console.log('    sesudah   : ' + (hasil.buffer.length / 1048576).toFixed(2) + ' MB, ' + daftarTautan(sesudah.bagian).length
    + ' tautan luar, ' + hitungRumus(sesudah.bagian) + ' rumus, ' + daftarSheet(sesudah.bagian).length + ' sheet');
  console.log('    verifikasi: semua bagian lain identik (sheet hanya berbeda pada awalan [n])');

  if (cek) {
    console.log('    (mode --cek: tidak ada yang ditulis)');
    return { berhasil: true, sebelum: asli.length, sesudah: hasil.buffer.length, cek: true };
  }

  fs.mkdirSync(CADANGAN, { recursive: true });
  const cap = path.join(CADANGAN, namaBerkas.replace(/\.xlsx$/i, '') + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '.xlsx');
  fs.copyFileSync(jalur, cap);
  fs.writeFileSync(jalur, hasil.buffer);
  console.log('    cadangan  : ' + path.relative(ROOT, cap));
  console.log('    ditulis   : ' + path.relative(ROOT, jalur));
  return { berhasil: true, sebelum: asli.length, sesudah: hasil.buffer.length };
}

function daftarKandidat() {
  const dir = path.join(ROOT, 'template');
  return fs.readdirSync(dir).filter(n => n.toLowerCase().endsWith('.xlsx')).map(n => path.join(dir, n));
}

(async () => {
  const arg = process.argv.slice(2);
  const cek = arg.includes('--cek');
  const dipilih = [];
  for (let i = 0; i < arg.length; i++) {
    if (arg[i] === '--berkas' && arg[i + 1]) dipilih.push(path.resolve(arg[i + 1]));
  }
  const target = dipilih.length ? dipilih : daftarKandidat();
  console.log('Membersihkan tautan workbook luar pada ' + target.length + ' berkas template' + (cek ? ' (mode --cek, tidak menulis)' : ''));
  let diperiksa = 0;
  let dibersihkan = 0;
  let batal = 0;
  let totalSebelum = 0;
  let totalSesudah = 0;
  for (const jalur of target) {
    if (!fs.existsSync(jalur)) { console.log('\n- ' + jalur + ': TIDAK ADA'); batal += 1; continue; }
    diperiksa += 1;
    const hasil = await proses(jalur, { cek });
    if (hasil.berhasil) {
      dibersihkan += 1;
      totalSebelum += hasil.sebelum;
      totalSesudah += hasil.sesudah;
    }
    if (hasil.batal) { batal += 1; process.exitCode = 1; }
  }
  console.log('\nSelesai: ' + diperiksa + ' berkas diperiksa, ' + dibersihkan + ' bersih dari tautan luar, ' + batal + ' batal.');
  if (dibersihkan) {
    console.log('Ukuran template: ' + (totalSebelum / 1048576).toFixed(2) + ' MB → ' + (totalSesudah / 1048576).toFixed(2)
      + ' MB (hemat ' + ((totalSebelum - totalSesudah) / 1048576).toFixed(2) + ' MB)');
  }
  if (process.exitCode) console.log('ADA BERKAS YANG BATAL — periksa laporan di atas.');
})().catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });

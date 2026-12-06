'use strict';

/*
 * xlsx-ringan.js — membuang TAUTAN WORKBOOK LUAR dari berkas .xlsx hasil unduhan.
 *
 * Kenapa perlu (laporan pemilik 2026-12-06):
 *   "hasil unduhan di kartu unduhan ketiga jadi lama membuka file excelnya, dan
 *    setelah kebuka suka stack beberapa detik ... setiap ditutup suka muncul
 *    popup simpan/tidak padahal tidak mengedit apapun."
 *
 * Penyebabnya bukan data BOSP, melainkan sisa tautan dari template asli
 * (template/current.xlsx). Template itu pernah dipakai untuk mengolah data BOS
 * dari banyak berkas lain pada 2017, dan jejaknya masih terbawa:
 *   - 52 bagian xl/externalLinks/externalLink*.xml (sebagian 2–3,5 MB) berisi
 *     salinan nilai dari workbook LAIN di komputer pembuat template,
 *   - 52 entri <externalReferences> di xl/workbook.xml,
 *   - 197 nama rentang (definedName) bersheet-lokal berbentuk [1]RA!#REF! yang
 *     menunjuk workbook luar itu dan sudah mati (#REF!).
 *
 * Excel selalu mencoba menyegarkan tautan luar saat berkas dibuka, menyimpan
 * hasilnya ke cache, lalu menganggap berkasnya BERUBAH — karena itu lambat saat
 * pertama dibuka dan terus bertanya "simpan?" saat ditutup walau tidak diedit.
 *
 * Yang dibuang HANYA bagian mati itu. Perhitungan, rumus, format, dan nilai data
 * BOSP tidak disentuh sama sekali: tidak satu pun sel di dalam sheet memakai
 * rujukan [n]Sheet!… (diperiksa lebih dulu — kalau ada, berkas TIDAK diubah dan
 * pemeriksaan dilaporkan sebagai dilewati, bukan dirusak).
 *
 * Modul ini MURNI TAMBAHAN: lib/xlsx-ops.js (zona beku) tidak diubah. Pekerjaan
 * dilakukan pada berkas hasil, setelah ekspor selesai.
 */

const JSZip = require('jszip');

const SHEET_RE = /^xl\/worksheets\/[^/]+\.xml$/i;
const TAUTAN_RE = /^xl\/externalLinks\/externalLink\d+\.xml$/i;
/* Rujukan workbook lain di dalam rumus: [1]NamaSheet!A1, [1]!#REF!, atau
 * '[4]Afkin (2)'!$D$22 — nama sheet boleh diapit tanda kutip. */
const RUJUKAN_LUAR_RE = /\[\d+\][^!<>]{0,90}!/;

const CONTENT_TYPES = '[Content_Types].xml';
const WORKBOOK_RELS = 'xl/_rels/workbook.xml.rels';
const WORKBOOK = 'xl/workbook.xml';

function kosong(laporan) {
  return {
    dilewati: false,
    alasan: '',
    tautanDihapus: 0,
    namaDihapus: 0,
    bagianDihapus: 0,
    kalkulasiDirapikan: false,
    ...laporan
  };
}

/* Apakah masih ada sel/rumus yang benar-benar memakai tautan luar? Kalau ada,
 * pembuangan bagian tautan akan membuat rumus itu rusak — lebih baik berkas
 * dibiarkan apa adanya. */
function masihAdaRujukanLuar(isiPerBerkas) {
  for (const [nama, isi] of isiPerBerkas) {
    if (!SHEET_RE.test(nama)) continue;
    if (RUJUKAN_LUAR_RE.test(isi)) return nama;
  }
  return '';
}

const DEFINED_NAME_RE = /<definedName\b([^>]*)>([\s\S]*?)<\/definedName>/g;

/* Semua nama rentang (definedName) yang definisinya menunjuk workbook luar,
 * baik bentuk "[1]RA!#REF!" maupun "'[4]Afkin (2)'!$D$22:$L$39". */
function namaRentangLuar(xml) {
  const hasil = [];
  for (const m of xml.matchAll(DEFINED_NAME_RE)) {
    if (!RUJUKAN_LUAR_RE.test(m[2])) continue;
    const nama = (/name="([^"]*)"/.exec(m[1]) || [])[1] || '';
    hasil.push({ nama, teks: m[0] });
  }
  return hasil;
}

/* Nama rentang itu dipakai rumus di dalam sheet? Yang diperiksa HANYA isi elemen
 * <f>…</f> (rumus), bukan seluruh XML: nama seperti "SMP" atau "Alamat_Sekolah"
 * juga muncul sebagai teks biasa / judul kolom, dan itu bukan pemakaian. */
function isiRumus(isiSheet) {
  let gabung = '';
  for (const isi of isiSheet.values()) {
    for (const m of isi.matchAll(/<f\b[^>]*>([\s\S]*?)<\/f>/g)) gabung += m[1] + '\n';
  }
  return gabung;
}

function namaDipakaiDiSheet(daftarNama, isiSheet) {
  const rumus = isiRumus(isiSheet);
  const dipakai = [];
  if (!rumus) return dipakai;
  for (const item of daftarNama) {
    if (!item.nama) continue;
    const pola = new RegExp('(^|[^A-Za-z0-9_.])' + item.nama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9_.]|$)');
    if (pola.test(rumus)) dipakai.push(item.nama);
  }
  return dipakai;
}

function buangTautanDariWorkbook(xml) {
  let hasil = xml;
  let namaDihapus = 0;
  for (const item of namaRentangLuar(xml)) {
    hasil = hasil.split(item.teks).join('');
    namaDihapus += 1;
  }
  /* Daftar tautan luar di akar workbook. */
  hasil = hasil.replace(/<externalReferences>[\s\S]*?<\/externalReferences>/g, '');
  return { xml: hasil, namaDihapus };
}

function rapikanKalkulasi(xml) {
  /* fullCalcOnLoad TETAP dipertahankan (dan dipasang bila belum ada): nilai cache
   * di template sudah usang, jadi Excel memang harus menghitung ulang sekali agar
   * angka BOSP benar.
   * forceFullCalc dibuang karena memaksa SELURUH sel dianggap kotor — itu yang
   * membuat berkas selalu terlihat "berubah" dan memicu pertanyaan simpan, dan
   * terukur menambah ±0,6 detik pada pembukaan pertama (2026-12-06). */
  const cocok = /<calcPr\b([^>]*)\/>/.exec(xml);
  const keinginan = ' calcMode="auto" fullCalcOnLoad="1"';
  if (!cocok) {
    const tutup = /<\/workbook>/.exec(xml);
    if (!tutup) return { xml, diubah: false };
    const calc = '<calcPr' + keinginan + '/>';
    return { xml: xml.slice(0, tutup.index) + calc + xml.slice(tutup.index), diubah: true };
  }
  const attrs = cocok[1]
    .replace(/\sforceFullCalc="[^"]*"/g, '')
    .replace(/\scalcMode="[^"]*"/g, '')
    .replace(/\sfullCalcOnLoad="[^"]*"/g, '');
  const baru = '<calcPr' + attrs + keinginan + '/>';
  if (baru === cocok[0]) return { xml, diubah: false };
  return { xml: xml.slice(0, cocok.index) + baru + xml.slice(cocok.index + cocok[0].length), diubah: true };
}

/**
 * ringankan(buffer) → { buffer, ...laporan }
 *
 * Menerima isi .xlsx (Buffer/Uint8Array) dan mengembalikan isi yang sudah bersih
 * dari tautan workbook luar. Aman dipanggil pada berkas yang memang tidak punya
 * tautan: hasilnya berkas yang sama, tanpa perubahan.
 */
async function ringankan(buffer) {
  if (!buffer) return { buffer, ...kosong({ dilewati: true, alasan: 'isi berkas kosong' }) };

  const zip = await JSZip.loadAsync(buffer);

  const namaTautan = Object.keys(zip.files).filter(n => TAUTAN_RE.test(n) && !zip.files[n].dir);
  if (!namaTautan.length) {
    return { buffer, ...kosong({ dilewati: true, alasan: 'tidak ada tautan workbook luar' }) };
  }

  /* Periksa dulu: bagian mana saja yang akan dibaca. */
  const perluDiperiksa = Object.keys(zip.files).filter(n => SHEET_RE.test(n) && !zip.files[n].dir);
  const isiSheet = new Map();
  for (const nama of perluDiperiksa) isiSheet.set(nama, await zip.files[nama].async('string'));
  const pemakaiTautan = masihAdaRujukanLuar(isiSheet);
  if (pemakaiTautan) {
    return {
      buffer,
      ...kosong({
        dilewati: true,
        alasan: 'masih ada rumus yang memakai rujukan workbook luar (' + pemakaiTautan + ')'
      })
    };
  }
  const isiWorkbook = zip.files[WORKBOOK] ? await zip.files[WORKBOOK].async('string') : '';
  const luar = namaRentangLuar(isiWorkbook);
  const namaTerpakai = namaDipakaiDiSheet(luar, isiSheet);
  if (namaTerpakai.length) {
    return {
      buffer,
      ...kosong({
        dilewati: true,
        alasan: 'nama rentang dari workbook luar dipakai rumus: ' + namaTerpakai.slice(0, 3).join(', ')
      })
    };
  }

  const laporan = kosong({ tautanDihapus: namaTautan.length });

  /* 1. Bagian tautan + rels-nya. */
  for (const nama of namaTautan) {
    zip.remove(nama);
    zip.remove(nama.replace(/([^/]+)$/, '_rels/$1.rels'));
    laporan.bagianDihapus += 1;
  }
  /* Folder yang jadi kosong ikut dibuang supaya berkas tidak menyimpan sisa
   * struktur yang tidak dipakai lagi. */
  for (const folder of ['xl/externalLinks/', 'xl/externalLinks/_rels/']) {
    const isi = Object.keys(zip.files).filter(n => n.startsWith(folder) && !zip.files[n].dir);
    if (!isi.length) zip.remove(folder);
  }

  /* 2. [Content_Types].xml — entri Override untuk tiap bagian tautan. */
  if (zip.files[CONTENT_TYPES]) {
    const asli = await zip.files[CONTENT_TYPES].async('string');
    const bersih = asli.replace(/<Override\b[^>]*PartName="\/xl\/externalLinks\/externalLink\d+\.xml"[^>]*\/>/g, '');
    if (bersih !== asli) zip.file(CONTENT_TYPES, bersih);
  }

  /* 3. Relasi workbook — tautan luar tidak lagi punya sasaran. */
  if (zip.files[WORKBOOK_RELS]) {
    const asli = await zip.files[WORKBOOK_RELS].async('string');
    const bersih = asli.replace(/<Relationship\b[^>]*Type="[^"]*\/externalLink"[^>]*\/>/g, '');
    if (bersih !== asli) zip.file(WORKBOOK_RELS, bersih);
  }

  /* 4. workbook.xml — daftar tautan + nama rentang mati; lalu calcPr. */
  if (zip.files[WORKBOOK]) {
    const asli = isiWorkbook;
    const tanpaTautan = buangTautanDariWorkbook(asli);
    laporan.namaDihapus = tanpaTautan.namaDihapus;
    const dikalkulasi = rapikanKalkulasi(tanpaTautan.xml);
    laporan.kalkulasiDirapikan = dikalkulasi.diubah;
    if (dikalkulasi.xml !== asli) zip.file(WORKBOOK, dikalkulasi.xml);
  }

  const keluaran = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
  return { buffer: keluaran, ...laporan };
}

/* Bentuk berkas: dipakai server setelah ekspor selesai ditulis ke disk. */
async function ringankanBerkas(jalur) {
  const fs = require('fs');
  const asli = fs.readFileSync(jalur);
  const hasil = await ringankan(asli);
  if (hasil.buffer !== asli) fs.writeFileSync(jalur, hasil.buffer);
  return { ...hasil, ukuranSebelum: asli.length, ukuranSesudah: hasil.buffer.length };
}

module.exports = { ringankan, ringankanBerkas, masihAdaRujukanLuar, namaRentangLuar, TAUTAN_RE };

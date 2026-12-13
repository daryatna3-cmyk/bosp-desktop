'use strict';
/*
 * test-dialog-pembaruan.js — uji kontrak untuk popup "Cek Pembaruan" yang sekarang
 * dirender DI DALAM halaman, bukan lagi kotak bawaan Windows.
 *
 * Yang dijaga di sini:
 *   1. main.js tidak lagi memakai dialog.showMessageBox di alur pembaruan.
 *   2. Jalur IPC-nya utuh: main mengirim 'pembaruan:tanya', halaman membalas
 *      'pembaruan:jawab' dengan { id, pilihan }.
 *   3. preload hanya membuka dua fungsi baru (tidak membocorkan ipcRenderer mentah).
 *   4. Modal memakai kelas CSS yang sudah ada (.history-modal dkk), jadi
 *      public/index.html dan public/style.css tidak perlu disentuh (zona beku).
 *   5. Catatan rilis tampil sebagai butir/paragraf yang sudah dirapikan — tidak ada
 *      '#' atau '**' mentah, dan isinya di-escape.
 *   6. Perilaku tombol: klik tombol N menjawab N, tombol × menjawab data.batal
 *      (bukan 0/"setuju"), dan menutup dialog tidak menggantung Promise.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const AKAR = path.join(__dirname, '..');
const baca = (nama) => fs.readFileSync(path.join(AKAR, nama), 'utf8');

let lulus = 0;
const gagal = [];

function periksa(nama, benar, catatan) {
  if (benar) { lulus += 1; return true; }
  gagal.push(nama + (catatan ? '  → ' + catatan : ''));
  return false;
}

const mainSrc = baca('main.js');
const preloadSrc = baca('preload.js');
const appSrc = baca('public/app.js');

/* ---------- 1. semua berkas masih bisa diurai ---------- */
for (const [nama, src] of [['main.js', mainSrc], ['preload.js', preloadSrc], ['public/app.js', appSrc]]) {
  let ok = true, pesan = '';
  try { new vm.Script(src, { filename: nama }); } catch (e) { ok = false; pesan = e.message; }
  periksa('sintaks ' + nama + ' sah', ok, pesan);
}

/* ---------- 2. alur pembaruan tidak lagi memakai kotak bawaan ---------- */
const awalPembaruan = mainSrc.indexOf('async function cekPembaruan');
const akhirPembaruan = mainSrc.indexOf('function susunMenu');
periksa('blok cekPembaruan ditemukan', awalPembaruan > 0 && akhirPembaruan > awalPembaruan);
const blokPembaruan = mainSrc.slice(awalPembaruan, akhirPembaruan);

periksa('blok pembaruan bebas dialog.showMessageBox',
  !/dialog\.showMessageBox/.test(blokPembaruan),
  'masih ada pemanggilan kotak bawaan');

const jumlahTanya = (blokPembaruan.match(/tanyaPengguna\(/g) || []).length;
periksa('blok pembaruan memakai tanyaPengguna (>= 6 pemakaian)', jumlahTanya >= 6, 'ditemukan ' + jumlahTanya);

periksa('main.js mengirim pembaruan:tanya ke halaman',
  /webContents\.send\(\s*['"]pembaruan:tanya['"]/.test(mainSrc));
periksa('main.js mendengar pembaruan:jawab dari halaman',
  /ipcMain\.on\(\s*['"]pembaruan:jawab['"]/.test(mainSrc));

periksa('tanyaPengguna punya batas waktu 5 menit',
  /300000|5\s*\*\s*60\s*\*\s*1000/.test(mainSrc.slice(mainSrc.indexOf('async function tanyaPengguna'))));
periksa('tanyaPengguna menyediakan dialog bawaan sebagai cadangan',
  /dialog\.showMessageBox\(\s*mainWindow/.test(mainSrc.slice(mainSrc.indexOf('async function tanyaPengguna'))));

periksa('galat jaringan diterjemahkan (ETIMEDOUT)', /ETIMEDOUT/.test(mainSrc) && /pesanGalatPembaruan/.test(mainSrc));
periksa('konfirmasi unduh memakai pilihan !== 0 (bukan dialog bawaan)',
  /pilihan\s*!==\s*0/.test(blokPembaruan));

/* ---------- 3. preload tetap sempit ---------- */
periksa('preload membuka onTanyaPembaruan', /onTanyaPembaruan\s*:/.test(preloadSrc));
periksa('preload membuka jawabPembaruan', /jawabPembaruan\s*:/.test(preloadSrc));
periksa('preload tidak membocorkan ipcRenderer mentah', !/exposeInMainWorld\([^)]*ipcRenderer\s*[,}]/.test(preloadSrc));
for (const kunci of ['versi', 'minimize', 'toggleMaximize', 'tutup', 'cekPembaruan', 'cetakPdf']) {
  periksa('preload masih membuka ' + kunci, new RegExp(kunci + '\\s*:').test(preloadSrc));
}

/* ---------- 4. modal memakai kelas CSS yang sudah ada ---------- */
periksa('modul dialog pembaruan ada di app.js', /DIALOG PEMBARUAN DI DALAM HALAMAN/.test(appSrc));
periksa('dialog memakai history-modal + centered-modal', /history-modal centered-modal/.test(appSrc));
periksa('dialog memakai tombol btn-blue / btn-outline', /btn-blue/.test(appSrc) && /btn-outline/.test(appSrc));
periksa('pasangDialogPembaruan dipanggil saat halaman siap', /^\s*pasangDialogPembaruan\(\);/m.test(appSrc));
periksa('catatan rilis di-escape sebelum masuk innerHTML', /esc\(b\)/.test(appSrc) && /esc\(p\)/.test(appSrc));

/* ---------- 5. uji perilaku dengan DOM tiruan ---------- */
function buatDom() {
  const byId = new Map();

  function elemen(tag) {
    const node = {
      tagName: String(tag).toUpperCase(),
      id: '',
      className: '',
      type: '',
      textContent: '',
      children: [],
      attrs: {},
      handlers: {},
      _html: ''
    };
    node.classList = {
      add(c) { const s = new Set(String(node.className).split(/\s+/).filter(Boolean)); s.add(c); node.className = Array.from(s).join(' '); },
      remove(c) { const s = new Set(String(node.className).split(/\s+/).filter(Boolean)); s.delete(c); node.className = Array.from(s).join(' '); },
      contains(c) { return String(node.className).split(/\s+/).includes(c); }
    };
    node.setAttribute = (k, v) => { node.attrs[k] = String(v); };
    node.getAttribute = (k) => node.attrs[k];
    node.appendChild = (anak) => { node.children.push(anak); if (anak.id) byId.set(anak.id, anak); return anak; };
    node.addEventListener = (nama, fn) => { (node.handlers[nama] = node.handlers[nama] || []).push(fn); };
    node.click = () => (node.handlers.click || []).forEach(fn => fn({ type: 'click' }));
    Object.defineProperty(node, 'innerHTML', {
      get() { return node._html; },
      set(v) {
        node._html = String(v);
        node.children = [];
        /* Cukup untuk uji: daftarkan anak yang punya id, seperti DOM sungguhan. */
        const pola = /id="([^"]+)"/g;
        let m;
        while ((m = pola.exec(node._html))) {
          if (!byId.has(m[1])) { const anak = elemen('div'); anak.id = m[1]; byId.set(m[1], anak); }
        }
      }
    });
    return node;
  }

  const body = elemen('body');
  return {
    byId,
    document: {
      body,
      createElement: (tag) => elemen(tag),
      getElementById: (id) => byId.get(id) || null,
      querySelector: () => null
    }
  };
}

/* Ambil esc() asli dari app.js supaya uji memakai implementasi yang sama. */
const barisEsc = appSrc.split(/\r?\n/).find(b => /^\s*function esc\(s\)/.test(b));
periksa('fungsi esc ditemukan di app.js', Boolean(barisEsc));

/* Ambil blok modul dialog apa adanya (dari penandanya sampai pemanggilan pasang). */
const tandaAwal = appSrc.indexOf('let pembaruanJawab = null;');
const tandaAkhir = appSrc.indexOf('pasangDialogPembaruan();', appSrc.indexOf('function pasangDialogPembaruan'));
periksa('blok modul dialog berhasil dipotong',
  tandaAwal > 0 && tandaAkhir > tandaAwal);
const blokDialog = appSrc.slice(tandaAwal, tandaAkhir + 'pasangDialogPembaruan();'.length);

async function ujiPerilaku() {
  const dom = buatDom();
  const terkirim = [];
  let tanyaHandler = null;
  const jendela = {
    bospDesktop: {
      onTanyaPembaruan: (cb) => { tanyaHandler = cb; },
      jawabPembaruan: (pesan) => { terkirim.push(pesan); }
    }
  };

  const konteks = vm.createContext({
    document: dom.document,
    window: jendela,
    console,
    Promise,
    Number,
    String,
    Array,
    Object,
    setTimeout,
    clearTimeout
  });

  try {
    vm.runInContext(barisEsc.trim() + '\n' + blokDialog, konteks, { filename: 'dialog-pembaruan.js' });
    periksa('blok modul dialog dapat dijalankan', true);
  } catch (e) {
    periksa('blok modul dialog dapat dijalankan', false, e.message);
    return;
  }

  periksa('pendengar pembaruan:tanya terdaftar', typeof tanyaHandler === 'function');
  /* Modal sengaja dibuat saat pertama kali dibutuhkan (bukan saat halaman dimuat),
   * jadi yang diperiksa di sini: belum ada sebelum ada pertanyaan. */
  periksa('modal belum dibuat sebelum ada pertanyaan', !dom.document.getElementById('pembaruan-dialog'));

  /* Tawaran pembaruan: dua tombol, tombol pertama jadi bawaan. */
  const tawaran = {
    id: 'uji-1',
    judul: 'Pembaruan tersedia',
    pesan: 'Versi 3.0.21 tersedia (terpasang 3.0.20).',
    tombol: ['Unduh pembaruan', 'Nanti'],
    bawaan: 0,
    batal: 1,
    catatan: {
      judul: 'v3.0.21',
      butir: ['Popup cek update kini seragam dengan popup lain', 'Catatan rilis tampil rapi'],
      paragraf: ['Hasil unduhan tidak berubah. <b>percobaan</b>']
    }
  };

  if (typeof tanyaHandler === 'function') tanyaHandler(tawaran);
  await new Promise((r) => setImmediate(r));

  const judul = dom.document.getElementById('pembaruan-judul');
  const pesan = dom.document.getElementById('pembaruan-pesan');
  const isi = dom.document.getElementById('pembaruan-isi');
  const aksi = dom.document.getElementById('pembaruan-aksi');
  const modal = dom.document.getElementById('pembaruan-dialog');

  periksa('modal dibuat dengan kelas history-modal', Boolean(modal && /history-modal/.test(modal.className)));
  periksa('modal punya aria-modal', Boolean(modal && modal.attrs['aria-modal'] === 'true'));

  periksa('judul modal terisi', Boolean(judul && judul.textContent === tawaran.judul), judul && judul.textContent);
  periksa('pesan modal terisi', Boolean(pesan && pesan.textContent === tawaran.pesan));
  periksa('modal ditampilkan (hidden hilang)', Boolean(modal && !modal.classList.contains('hidden')));
  periksa('dua tombol aksi dibuat', Boolean(aksi && aksi.children.length === 2), aksi && aksi.children.length);
  periksa('tombol bawaan memakai btn-blue', Boolean(aksi && aksi.children[0] && aksi.children[0].className === 'btn-blue'));
  periksa('tombol lain memakai btn-outline', Boolean(aksi && aksi.children[1] && aksi.children[1].className === 'btn-outline'));
  periksa('label tombol sesuai kiriman main.js',
    Boolean(aksi && aksi.children[0].textContent === 'Unduh pembaruan' && aksi.children[1].textContent === 'Nanti'));

  const html = isi ? isi.innerHTML : '';
  periksa('catatan rilis jadi daftar butir', /<ul class="pembaruan-butir">/.test(html) && (html.match(/<li>/g) || []).length === 2);

  /* Laporan pemilik 2026-12-14: "tombolnya kepotong". Sebabnya kartu modal
   * (max-height + overflow:hidden) sementara isinya punya max-height sendiri,
   * sehingga baris tombol terdorong keluar kartu. Perbaikannya: kartu jadi kolom
   * flex, isi yang bergulir, tombol selalu terlihat. style.css zona beku, jadi
   * aturannya disuntik dari app.js dan wajib ada. */
  const gaya = dom.document.getElementById('pembaruan-gaya');
  const aturanGaya = gaya ? String(gaya.textContent) : '';
  periksa('gaya pembaruan disuntik sekali ke halaman', Boolean(gaya));
  periksa('kartu modal jadi kolom flex', /#pembaruan-dialog \.history-modal-card\{[^}]*flex-direction:column/.test(aturanGaya), aturanGaya.slice(0, 80));
  periksa('isi modal yang mengecil (bukan memotong tombol)',
    /#pembaruan-dialog \.history-modal-body\{[^}]*min-height:0/.test(aturanGaya)
    && /#pembaruan-dialog \.history-modal-body\{[^}]*max-height:none/.test(aturanGaya), aturanGaya.slice(0, 200));
  periksa('baris tombol tidak ikut mengecil', /#pembaruan-dialog #pembaruan-aksi\{[^}]*flex:0 0 auto/.test(aturanGaya));
  periksa('aturan gaya dibatasi pada dialog pembaruan', !/(^|\})\s*\.history-modal-card\{/.test(aturanGaya));
  periksa('catatan rilis di-escape (tidak ada <b> mentah)', html.includes('&lt;b&gt;') && !/<b>percobaan<\/b>/.test(html));
  periksa('tidak ada markdown mentah di dialog', !/\*\*|^\s*#/m.test(html));

  /* Klik tombol pertama → jawab 0. */
  if (aksi && aksi.children[0]) aksi.children[0].click();
  await new Promise((r) => setImmediate(r));
  periksa('klik tombol pertama menjawab pilihan 0',
    terkirim.length === 1 && terkirim[0].id === 'uji-1' && terkirim[0].pilihan === 0,
    JSON.stringify(terkirim[0]));
  periksa('modal disembunyikan setelah dijawab', Boolean(modal && modal.classList.contains('hidden')));

  /* Tanya kedua: tutup lewat × harus dianggap batal (1), bukan setuju (0). */
  const tanyaKedua = { id: 'uji-2', judul: 'Pembaruan gagal', pesan: 'Tidak bisa dilanjutkan.', tombol: ['OK'], bawaan: 0, batal: 0 };
  if (typeof tanyaHandler === 'function') tanyaHandler(tanyaKedua);
  await new Promise((r) => setImmediate(r));
  const tutup = dom.document.getElementById('pembaruan-tutup');
  periksa('tombol × tersedia', Boolean(tutup));
  if (tutup) tutup.click();
  await new Promise((r) => setImmediate(r));
  const jawabKedua = terkirim[terkirim.length - 1];
  periksa('tombol × memakai data.batal',
    Boolean(jawabKedua && jawabKedua.id === 'uji-2' && jawabKedua.pilihan === 0),
    JSON.stringify(jawabKedua));

  /* Sub-judul catatan rilis (##) dulu hilang: hanya heading pertama yang disimpan,
   * jadi isi tampil sebagai satu dinding teks tanpa judul bagian (laporan pemilik
   * 2026-12-14 pada catatan 3.1.3). */
  const tanyaKetiga = {
    id: 'uji-3',
    judul: 'Pembaruan tersedia',
    pesan: 'Versi 3.1.3 tersedia (terpasang 3.1.2).',
    tombol: ['Unduh sekarang', 'Nanti'],
    bawaan: 0,
    batal: 1,
    catatan: {
      judul: 'v3.1.3',
      bagian: [
        { judul: '', butir: [], paragraf: ['Pembuka tanpa sub-judul.'] },
        { judul: 'Kode aktivasi', butir: ['Satu kode dipakai sekali.'], paragraf: [] },
        { judul: 'Catatan', butir: [], paragraf: ['Hasil unduhan tidak berubah.'] }
      ],
      butir: ['Satu kode dipakai sekali.'],
      paragraf: ['Pembuka tanpa sub-judul.', 'Hasil unduhan tidak berubah.']
    }
  };
  if (typeof tanyaHandler === 'function') tanyaHandler(tanyaKetiga);
  await new Promise((r) => setImmediate(r));
  const htmlKetiga = isi ? isi.innerHTML : '';
  periksa('tiap sub-judul jadi judul bagian', (htmlKetiga.match(/<h4>/g) || []).length === 2, htmlKetiga.slice(0, 160));
  periksa('nama sub-judul ikut terbaca',
    htmlKetiga.includes('<h4>Kode aktivasi</h4>') && htmlKetiga.includes('<h4>Catatan</h4>'), htmlKetiga.slice(0, 160));
  periksa('butir menempel pada bagiannya', htmlKetiga.includes('<h4>Kode aktivasi</h4><ul class="pembaruan-butir"><li>Satu kode dipakai sekali.</li></ul>'));
  periksa('bagian pembuka tanpa judul tidak memaksa <h4> kosong', !htmlKetiga.includes('<h4></h4>'));

  /* Tanpa jembatan desktop, modul harus diam (halaman web biasa). */
  const domKedua = buatDom();
  const konteksKedua = vm.createContext({ document: domKedua.document, window: {}, console, Promise, Number, String, Array, Object });
  let aman = true;
  try {
    vm.runInContext(barisEsc.trim() + '\n' + blokDialog, konteksKedua, { filename: 'dialog-pembaruan-tanpa-desktop.js' });
  } catch (e) { aman = false; }
  periksa('tanpa jembatan desktop modul tidak melempar galat', aman && !domKedua.document.getElementById('pembaruan-dialog'));
}

ujiPerilaku()
  .then(() => {
    if (gagal.length) {
      console.log('DIALOG PEMBARUAN: GAGAL (' + gagal.length + ' dari ' + (lulus + gagal.length) + ')');
      gagal.forEach(g => console.log('  ✗ ' + g));
      process.exit(1);
    }
    console.log('DIALOG PEMBARUAN: LULUS (' + lulus + ' pemeriksaan)');
  })
  .catch((e) => {
    console.log('DIALOG PEMBARUAN: GAGAL (galat tak tertangani)');
    console.log('  ' + (e && e.stack || e));
    process.exit(1);
  });

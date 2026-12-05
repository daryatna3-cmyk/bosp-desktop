'use strict';

/*
 * test-tampilan-kwitansi-rekap.js — tiga keluhan tampilan pemilik 2026-12-05.
 *
 *   1. Kwitansi: teks terbilang yang panjang (dua baris) keluar dari kotaknya.
 *   2. REKAP BELANJA: kolom "Saldo Awal" grup 1 kosong (0) padahal grup 2
 *      menampilkan 6.903.636 — angka saldo awal itu "pindah" ke kolom selisih.
 *   3. REKAP SEMESTER: nominal Saldo Awal terpotong ("6.903.6…") karena kolomnya
 *      terlalu sempit dan sel pertama kena aturan ellipsis.
 *
 * Uji ini menjaga mekanismenya, bukan hanya angkanya: kalau salah satu lapisan
 * dicabut lagi, uji gagal.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(akar, 'public', 'app.js'), 'utf8');
const kwitansi = fs.readFileSync(path.join(akar, 'public', 'kwitansi-ui.js'), 'utf8');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');
const { perbaikiSaldoAwalBelanja } = require('../lib/rekap-belanja-saldo-awal');

let lulus = 0;
const gagal = [];
function cek(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}

/* ================= 1. KWITANSI: terbilang dua baris ================= */
console.log('\n1. Teks terbilang tetap di dalam kotak');

cek('kotak terbilang memakai dua baris grid (6–7)',
  kwitansi.includes("kotak('6/6/8/13'"), 'grid-area masih 6/6/7/13');
cek('kotak terbilang punya kelas khusus', kwitansi.includes('kw-kotak-terbilang'));
cek('kelas kotak memakai overflow hidden sebagai jaring pengaman',
  /\.kw-kotak-isi\.kw-kotak-terbilang\{[^}]*overflow:hidden/.test(kwitansi));
cek('teks terbilang dibuat block supaya tingginya terukur',
  /\.kw-terbilang\{display:block/.test(kwitansi));
cek('ada fungsi penyesuai ukuran huruf', /function pasKanTerbilang\(/.test(kwitansi));
cek('huruf tidak pernah lebih kecil dari batas bawah',
  /TERBILANG_PT_MIN\s*=\s*\d+/.test(kwitansi) && /ukuran <= TERBILANG_PT_MIN/.test(kwitansi));
cek('pratinjau menyesuaikan huruf', /host\.innerHTML = lembarKwitansi\(K\.kwitansi\);\s*\n\s*pasKanTerbilang\(host\)/.test(kwitansi));
cek('kartu pilihan cetak menyesuaikan huruf setelah modal terbuka',
  /modal\.classList\.add\('terbuka'\);\s*\n\s*pasKanTerbilang\(thumb1\)/.test(kwitansi));
cek('cetak satu kwitansi menyesuaikan huruf', /pasKanWadahCetak\(wadah\);\s*\n\s*document\.body\.classList\.add\('cetak-kwitansi'\)/.test(kwitansi));
cek('cetak semua kwitansi menyesuaikan huruf', /wadah\.innerHTML = semua\.join\(''\);\s*\n\s*pasKanWadahCetak\(wadah\)/.test(kwitansi));
cek('nominal diubah → huruf dihitung ulang',
  /diLembar\.textContent = j\.kwitansi\.terbilang \|\| '';[\s\S]{0,260}pasKanTerbilang\(/.test(kwitansi));
cek('wadah cetak tersembunyi bisa diukur sesaat', /#bosp-kwitansi-cetak\.kw-ukur\{/.test(kwitansi));
cek('ukuran huruf awal tetap 16pt seperti rancangan', /TERBILANG_PT_AWAL\s*=\s*16/.test(kwitansi));

/* ================= 2. REKAP BELANJA: saldo awal ================= */
console.log('\n2. Saldo Awal REKAP BELANJA memakai saldo awal BKU');

/* Bentuk hasil engine untuk SIDAMEKAR 2026 sebelum dikoreksi: F = 0 karena
 * penerimaan kode 4.1.4.17.002 kosong (baris saldo pindah ke kolom SALDO). */
function hasilEngine({ saldoAwal = 6903636, dariKode = 0, npsn = '20233250' } = {}) {
  return {
    info: {
      npsn,
      saldoAwal,
      sisa: saldoAwal + 69825000 - 44086456,
      jmlSalur: 69825000,
      belanja: { BBJ: 39236356, BMM: 4750000, BMA: 100100 },
      rekapBelanja: { salur: 69825000, saldoAwal: dariKode, bbj: 39236356, bmm: 4750000, bma: 100100, saldo: 69825000 + dariKode - 44086456 }
    },
    overrides: {
      'REKAP BELANJA': {
        '607:A': '601', '607:B': npsn, '607:C': 'Kec. Purwadadi', '607:D': 'SD NEGERI SIDAMEKAR',
        '607:E': 69825000, '607:F': dariKode, '607:G': 39236356, '607:H': 4750000, '607:I': 100100,
        '607:J': 69825000 + dariKode - 44086456,
        '607:M': 0, '607:N': 44086456 - dariKode, '607:O': 4850100, '607:P': 39336456,
        '607:Q': 43986356, '607:R': 6903636
      }
    }
  };
}

const sesudah = perbaikiSaldoAwalBelanja(hasilEngine());
const ovSesudah = sesudah.overrides['REKAP BELANJA'];
cek('F (Saldo Awal) terisi saldo awal BKU', ovSesudah['607:F'] === 6903636, String(ovSesudah['607:F']));
cek('J (SALDO) ikut memuat saldo awal', ovSesudah['607:J'] === 32642180, String(ovSesudah['607:J']));
cek('J sama dengan Sisa pada REKAP SEMESTER', ovSesudah['607:J'] === sesudah.info.sisa, String(sesudah.info.sisa));
cek('grup selisih (M–R) kembali 0', ['M', 'N', 'O', 'P', 'Q', 'R'].every(k => ovSesudah['607:' + k] === 0),
  ['M', 'N', 'O', 'P', 'Q', 'R'].map(k => k + '=' + ovSesudah['607:' + k]).join(' '));
cek('info.rekapBelanja ikut terkoreksi', sesudah.info.rekapBelanja.saldoAwal === 6903636 && sesudah.info.rekapBelanja.saldo === 32642180);
cek('kolom lain tidak berubah', ovSesudah['607:E'] === 69825000 && ovSesudah['607:G'] === 39236356 && ovSesudah['607:D'] === 'SD NEGERI SIDAMEKAR');

/* Idempoten: dijalankan dua kali hasilnya sama (dipakai untuk snapshot lama). */
const sekali = JSON.stringify(perbaikiSaldoAwalBelanja(hasilEngine()));
const duakali = JSON.stringify(perbaikiSaldoAwalBelanja(perbaikiSaldoAwalBelanja(hasilEngine())));
cek('idempoten bila dijalankan berulang', sekali === duakali);

/* Data yang sudah benar tidak diusik. */
const sudahBenar = hasilEngine({ dariKode: 6903636 });
const dibiarkan = perbaikiSaldoAwalBelanja(sudahBenar);
cek('data yang sudah benar tidak diubah', dibiarkan.overrides['REKAP BELANJA']['607:F'] === 6903636 && dibiarkan.overrides['REKAP BELANJA']['607:R'] === 6903636);

/* Tanpa baris pembuka BKU: saldo awal 0, jangan mengarang angka. */
const tanpaSaldo = perbaikiSaldoAwalBelanja(hasilEngine({ saldoAwal: 0, dariKode: 0 }));
cek('tanpa saldo awal tetap 0 (tidak mengarang)', tanpaSaldo.overrides['REKAP BELANJA']['607:F'] === 0);
cek('tanpa saldo awal, J = salur − belanja', tanpaSaldo.overrides['REKAP BELANJA']['607:J'] === 69825000 - 44086456);

/* Bentuk lama (saldo awal ada di PENERIMAAN) tetap dihormati. */
const bentukLama = perbaikiSaldoAwalBelanja(hasilEngine({ saldoAwal: 0, dariKode: 6903636 }));
cek('BKU bentuk lama (saldo di PENERIMAAN) tetap memakai angka itu', bentukLama.overrides['REKAP BELANJA']['607:F'] === 6903636);
cek('objek tanpa info tidak melempar', perbaikiSaldoAwalBelanja({}) !== undefined && perbaikiSaldoAwalBelanja(null) === null);

cek('server memakai modul koreksi', server.includes("require('./lib/rekap-belanja-saldo-awal')"));
cek('koreksi dijalankan saat snapshot dihitung', /perbaikiSaldoAwalBelanja\(await computeEngine\(payload/.test(server));
cek('koreksi dijalankan untuk dataset lama tanpa snapshot', /perbaikiSaldoAwalBelanja\(await computeEngine\(entry\.payload/.test(server));
cek('koreksi dijalankan pada snapshot tersimpan (idempoten)', /return perbaikiSaldoAwalBelanja\(entry\.engineCache\)/.test(server));
cek('engine.js tidak disentuh', !server.includes('saldoAwalKode = saldoAwal'));

/* ================= 3. REKAP SEMESTER: lebar kolom ================= */
console.log('\n3. Nominal REKAP SEMESTER tidak terpotong');

const blokLebar = app.slice(app.indexOf('if (schoolCompactRekap) {'), app.indexOf('if (schoolCompactRekap) {') + 1200);
cek('ada pelebaran kolom angka untuk akun sekolah', blokLebar.includes("const kolomAngkaRekap = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'O', 'P', 'Q', 'R']"));
cek('lebar mengikuti isi terpanjang', blokLebar.includes('panjangAngka(kol) * 7 + 26'));
cek('Saldo Awal (G) termasuk kolom yang dilebarkan', blokLebar.includes("'G'"));
cek('ada batas atas lebar supaya tabel tidak meluber', blokLebar.includes('Math.min(150'));
cek('pelebaran hanya untuk tampilan akun sekolah', /if \(schoolCompactRekap\) \{[\s\S]{0,900}colWidths\[i\]/.test(app));
cek('nominal tidak dipangkas elipsis',
  app.includes("td.style.overflow = 'visible'") && app.includes("td.style.textOverflow = 'clip'"));
cek('penimpaan elipsis hanya pada kolom angka',
  /school-rekap-num'\);\s*\n\s*\/\*[\s\S]{0,400}td\.style\.textOverflow = 'clip';/.test(app));
cek('style.css (zona beku) tidak diubah: aturan ellipsis masih ada',
  fs.readFileSync(path.join(akar, 'public', 'style.css'), 'utf8').includes('#view-wrap.rekap-tpl td:nth-child(-n+6)'));

console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
if (gagal.length) { gagal.forEach(g => console.log('  - ' + g)); process.exitCode = 1; }

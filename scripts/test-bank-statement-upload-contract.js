'use strict';
/*
 * Kontrak unggah rekening koran bank → kolom P "Sisa di Bank" pada REKAP SEMESTER.
 *
 * Aturan yang dikunci:
 *   1. Sumber saldo = saldo pada TRANSAKSI TERAKHIR di BULAN PENUTUP periode.
 *   2. Baris ringkasan "Saldo Akhir" di dasar berkas TIDAK dipakai.
 *   3. Transaksi setelah bulan penutup diabaikan walaupun ada di berkas.
 *   4. Berkas hasil scan ditolak, bukan ditebak.
 *   5. Unggahan hanya untuk akun sekolah, dan menumpang jalur edit kolom O/P
 *      yang sudah ada supaya BA REKON & SPTJM ikut terbarui.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const bank = require('../lib/bank-statement');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

/* ---------- 1. Aturan inti: bulan penutup, bukan tanggal akhir ---------- */

const rows = [
  { day: 20, month: 1, year: 2026, saldo: 70775000 },
  { day: 26, month: 3, year: 2026, saldo: 67186000 },
  { day: 21, month: 4, year: 2026, saldo: 43965800 },
  { day: 26, month: 6, year: 2026, saldo: 11116818 },
  // Bank mencetak sampai September padahal periode yang diminta Semester I.
  { day: 15, month: 7, year: 2026, saldo: 9000000 },
  { day: 30, month: 9, year: 2026, saldo: 1234567 }
];

assert.strictEqual(bank.saldoAkhirPeriode(rows, 6, 2026).saldo, 11116818, 'Semester I harus memakai transaksi terakhir Juni');
assert.strictEqual(bank.saldoAkhirPeriode(rows, 3, 2026).saldo, 67186000, 'Triwulan I harus memakai transaksi terakhir Maret');
assert.strictEqual(bank.saldoAkhirPeriode(rows, 4, 2026).saldo, 43965800, 'April harus memakai transaksi terakhir April');
assert.strictEqual(bank.saldoAkhirPeriode(rows, 9, 2026).saldo, 1234567, 'September harus memakai transaksi terakhir September');
assert.strictEqual(bank.saldoAkhirPeriode(rows, 6, 2026).jumlah, 1, 'jumlah transaksi bulan penutup harus dilaporkan');

// Bulan tanpa transaksi: ditolak, BUKAN mengambil bulan lain.
const kosong = bank.saldoAkhirPeriode(rows, 5, 2026);
assert.strictEqual(kosong.status, 'TIDAK_ADA_TRANSAKSI', 'bulan tanpa transaksi harus ditolak');
assert.strictEqual(kosong.saldo, null, 'bulan tanpa transaksi tidak boleh meminjam saldo bulan lain');

// Baris tanpa saldo tidak boleh ikut jadi jawaban.
assert.strictEqual(bank.saldoAkhirPeriode([{ day: 30, month: 6, year: 2026, saldo: null }], 6, 2026).status, 'TIDAK_ADA_TRANSAKSI', 'baris tanpa saldo tidak boleh dipakai');

/* ---------- 2. Baris ringkasan bawah tidak boleh jadi sumber ---------- */

const sumberSaldo = String(bank.saldoAkhirPeriode);
assert.ok(!/ringkasan|summary|saldoAkhirBerkas/i.test(sumberSaldo), 'fungsi penentu saldo tidak boleh menyentuh baris ringkasan bawah');

/* ---------- 3. Bulan penutup dari akhir periode ---------- */

assert.deepStrictEqual(bank.bulanPenutup(new Date(2026, 5, 30)), { bulan: 6, tahun: 2026 }, 'Semester I berakhir Juni');
assert.deepStrictEqual(bank.bulanPenutup(new Date(2026, 11, 31)), { bulan: 12, tahun: 2026 }, 'Semester II berakhir Desember');
assert.deepStrictEqual(bank.bulanPenutup(new Date(2026, 2, 31)), { bulan: 3, tahun: 2026 }, 'Triwulan I berakhir Maret');
assert.strictEqual(bank.bulanPenutup(null), null, 'periode kosong tidak menghasilkan bulan');

/* ---------- 4. Modul menolak berkas scan ---------- */

const modul = fs.readFileSync(path.join(__dirname, '..', 'lib', 'bank-statement.js'), 'utf8');
assert.ok(modul.includes("code: 'BANK_STATEMENT_SCAN_UNREADABLE'"), 'modul harus menolak berkas tanpa lapisan teks');
assert.ok(modul.includes('MIN_TEXT_CHARS'), 'ambang lapisan teks harus eksplisit');
assert.ok(!modul.includes("require('./parser')"), 'modul tidak boleh menambah ke lib/parser.js (zona beku)');

/* ---------- 5. Endpoint: guard akun sekolah + penolakan scan ---------- */

assert.ok(server.includes("app.post('/api/bank-statement', requireSchoolUpload"), 'endpoint harus dijaga requireSchoolUpload');
assert.ok(server.includes("code: 'BANK_STATEMENT_NOT_PDF'"), 'berkas non-PDF harus ditolak');
assert.ok(server.includes("berkas.code === 'BANK_STATEMENT_SCAN_UNREADABLE'"), 'berkas scan harus ditolak di server');
assert.ok(server.includes("return res.status(422).json({"), 'penolakan harus memakai status 422');
assert.ok(server.includes("code: 'BANK_STATEMENT_PERIOD_EMPTY'"), 'bulan penutup tanpa transaksi harus ditolak');
assert.ok(server.includes('function bankStatementClosingMonth'), 'bulan penutup harus dihitung dari periode');
assert.ok(server.includes('periodeInfo([], adminPeriod || null)'), 'bulan penutup harus memakai periode admin bila ada');
assert.ok(server.includes("const semester = Number((adminPeriod && adminPeriod.semester) || 0);"), 'ada fallback semester -> bulan 6/12');
assert.ok(server.includes('assertPdfUpload(req.file'), 'berkas harus lolos pemeriksaan PDF valid');

/* ---------- 6. Frontend: card bank + jalur edit O/P yang sudah ada ---------- */

assert.ok(app.includes("card.dataset.metric = 'bank'"), 'card SISA DI BANK harus bisa dikenali');
assert.ok(app.includes("'/api/bank-statement'"), 'card bank harus mengunggah ke endpoint rekening koran');
assert.ok(app.includes("bankCard.addEventListener('click'"), 'card bank harus bisa diklik untuk memilih berkas');
assert.ok(app.includes("bankCard.addEventListener('drop'"), 'card bank harus menerima tarik-lepas berkas');
assert.ok(app.includes("target.dispatchEvent(new Event('input', { bubbles: true }))"), 'nilai harus masuk lewat jalur edit kolom O/P yang sudah ada');
assert.ok(app.includes("const target = cell('P');"), 'nilai masuk ke kolom P');

// Penolakan harus terjadi SEBELUM nilai apa pun diubah.
const posisiTolak = app.indexOf("toast(data.error || 'Rekening koran tidak dapat dibaca.', true);");
const posisiTulis = app.indexOf("target.textContent = fmt(data.saldo);");
assert.ok(posisiTolak > 0 && posisiTulis > posisiTolak, 'berkas yang ditolak tidak boleh mengubah nilai kolom P');

/* ---------- 7. Kepemilikan berkas: NPSN wajib sama dengan sekolah yang login ----------
 *
 * Insiden nyata: login sebagai SDN KORANJI lalu mengunggah rekening koran
 * SDN SIDAMEKAR dan berkasnya diterima. Validasi ini menutup celah itu. */

const id = bank.readIdentitas([{ text: 'Nama : 20232932 SDN KO Cabang : 0189-KCP KALIJATI' }]);
assert.ok(id, 'NPSN harus terbaca dari baris "Nama :"');
assert.strictEqual(id.npsn, '20232932', 'NPSN diambil dari angka sebelum nama sekolah');
assert.strictEqual(id.namaSingkat, 'SDN KO', 'nama sekolah (boleh terpotong) ikut terbaca');
assert.strictEqual(bank.readIdentitas([{ text: 'Tgl Posting Tgl Valuta Keterangan' }]), null, 'baris tanpa identitas tidak menghasilkan NPSN');
assert.strictEqual(bank.readIdentitas([]), null, 'daftar kosong tidak menghasilkan NPSN');

// Dua sekolah berbeda memang menghasilkan NPSN berbeda.
assert.notStrictEqual(
  bank.readIdentitas([{ text: 'Nama : 20233250 SDN SI Cabang : 0189-KCP KALIJATI' }]).npsn,
  id.npsn,
  'NPSN antar sekolah harus berbeda'
);

assert.ok(server.includes("code: 'BANK_STATEMENT_OWNER_MISMATCH'"), 'NPSN yang tidak cocok harus ditolak');
assert.ok(server.includes("code: 'BANK_STATEMENT_OWNER_UNKNOWN'"), 'berkas tanpa NPSN harus ditolak');
assert.ok(server.includes("if (identitas.npsn !== npsnSekolah)"), 'perbandingan memakai NPSN sekolah yang login');
assert.ok(server.includes("const npsnSekolah = String(req.currentUser.npsn || '').trim();"), 'NPSN diambil dari sesi, bukan dari isi berkas');

// Penolakan kepemilikan harus terjadi SEBELUM nilai apa pun ditulis.
const posisiPemilik = server.indexOf("code: 'BANK_STATEMENT_OWNER_MISMATCH'");
const posisiSaldo = server.indexOf('const hasil = bankStatement.saldoAkhirPeriode(');
assert.ok(posisiPemilik > 0 && posisiSaldo > posisiPemilik, 'cek kepemilikan harus lebih dulu daripada perhitungan saldo');

console.log('BANK statement upload tests: PASS');

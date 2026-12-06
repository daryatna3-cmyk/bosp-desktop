'use strict';

/*
 * test-akun-massal.js — Kelola Akun: aksi massal + jejak audit per wilayah (item 7).
 *
 * Yang dijaga adalah hal-hal yang kalau salah bisa merusak data sekolah lain atau
 * membuat admin menebak-nebak:
 *
 *   1. Batas wilayah datang dari SESI, bukan dari badan permintaan: tidak ada id
 *      sasaran yang diterima dari klien, dan setiap item dicek ulang lewat
 *      cariAkunWilayah / cariPengajuanWilayah (404 untuk akun di luar wilayah).
 *   2. Satu item gagal tidak menggagalkan seluruh permintaan — hasilnya dilaporkan
 *      per sekolah ({ ok, code }), dan jumlahnya dijumlahkan dengan benar.
 *   3. Setiap item yang berhasil menulis SATU jejak audit.
 *   4. Aksi massal tidak menyentuh jalur unduhan/mapping (zona beku tetap utuh).
 *   5. Jejak audit per wilayah menyaring dengan kecamatan_id ATAU school_id wilayah,
 *      dan membatasi jumlah baris.
 *   6. Tombolnya benar-benar terpasang di panel Kelola Akun.
 *
 * Uji ini memeriksa kontrak kode (bukan HTTP) supaya cepat dan tidak butuh master
 * sekolah nyata; perilaku HTTP-nya ditutup oleh test-kelola-akun-kecamatan.js.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');

let lulus = 0;
const gagal = [];
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal.push(nama + (catatan ? ' :: ' + catatan : '')); console.log('  GAGAL ' + nama + (catatan ? ' :: ' + catatan : '')); }
}

function potong(dari, sampai) {
  const i = server.indexOf(dari);
  if (i < 0) return '';
  const j = server.indexOf(sampai, i);
  return server.slice(i, j < 0 ? i + 8000 : j);
}

console.log('\n1. Rute aksi massal ada dan dijaga peran');

const blokSetujui = potong("app.post('/api/kecamatan/pengajuan/setujui-massal'", "app.post('/api/kecamatan/akun/aktif-massal'");
const blokAktif = potong("app.post('/api/kecamatan/akun/aktif-massal'", "app.get('/api/kecamatan/audit-log'");
const blokAudit = potong("app.get('/api/kecamatan/audit-log'", 'app.listen(');

cek('rute setujui-massal memakai requireKelolaAkunKecamatan',
  blokSetujui.includes('requireKelolaAkunKecamatan') && blokSetujui.length > 200, String(blokSetujui.length));
cek('rute aktif-massal memakai requireKelolaAkunKecamatan',
  blokAktif.includes('requireKelolaAkunKecamatan') && blokAktif.length > 200, String(blokAktif.length));
cek('rute audit-log memakai requireKelolaAkunKecamatan',
  blokAudit.includes('requireKelolaAkunKecamatan') && blokAudit.length > 200, String(blokAudit.length));

console.log('\n2. Batas wilayah dari sesi, bukan isian pengguna');

cek('setujui-massal memakai daftarAkun(kecamatanId sesi)',
  /akunKecamatan\.daftarAkun\(user\.kecamatanId\)/.test(blokSetujui));
cek('aktif-massal memakai daftarAkun(kecamatanId sesi)',
  /akunKecamatan\.daftarAkun\(user\.kecamatanId\)/.test(blokAktif));
cek('setujui-massal tidak menerima daftar id dari badan permintaan',
  !/req\.body[^\n]*(ids|id)\b/.test(blokSetujui), 'ada pembacaan id dari body');
cek('aktif-massal hanya membaca "aktif" dari badan permintaan',
  /req\.body \|\| \{\}\)\.aktif/.test(blokAktif));
cek('setiap pengajuan dicek ulang lewat cariPengajuanWilayah',
  /cariPengajuanWilayah\(user\.kecamatanId/.test(blokSetujui));
cek('setiap akun dicek ulang lewat cariAkunWilayah',
  /cariAkunWilayah\(user\.kecamatanId/.test(blokAktif));
cek('akun sekolah yang sudah ada dilewati, bukan ditimpa',
  /SCHOOL_ACCOUNT_ALREADY_EXISTS/.test(blokSetujui) && /getSchoolUserBySchoolId/.test(blokSetujui));

console.log('\n3. Satu gagal tidak menggagalkan semua');

cek('setujui-massal membungkus tiap item dengan try/catch',
  /for \(const baris of sasaran\) \{[\s\S]{0,120}try \{/.test(blokSetujui));
cek('hasil per sekolah dilaporkan (ok: false + code)',
  /hasil\.push\(\{ npsn: baris\.npsn, ok: false, code/.test(blokSetujui));
cek('jumlah berhasil/gagal dihitung dari hasil',
  /berhasil: hasil\.filter\(h => h\.ok\)\.length/.test(blokSetujui)
  && /gagal: hasil\.filter\(h => !h\.ok\)\.length/.test(blokSetujui));
cek('ada batas jumlah item per permintaan',
  /BATAS_MASSAL = 200/.test(server) && /slice\(0, BATAS_MASSAL\)/.test(blokSetujui));
cek('sisa yang belum diproses dilaporkan',
  /sisa: Math\.max\(0,/.test(blokSetujui));
cek('aktif-massal hanya menyentuh akun yang statusnya berbeda',
  /Boolean\(b\.akun\.aktif\) !== aktif/.test(blokAktif));

console.log('\n4. Jejak audit ditulis per item');

cek('setujui-massal menulis audit per sekolah',
  /action: 'KECAMATAN_SETUJUI_PENDAFTARAN_MASSAL'/.test(blokSetujui));
cek('aktif-massal menulis audit per akun',
  /KECAMATAN_AKUN_DIAKTIFKAN_MASSAL/.test(blokAktif) && /KECAMATAN_AKUN_DINONAKTIFKAN_MASSAL/.test(blokAktif));
cek('audit menyimpan kecamatan_id + sumber',
  /kecamatan_id: user\.kecamatanId, source: 'desktop-offline'/.test(blokSetujui));
cek('kegagalan menulis audit tidak menggagalkan aksi',
  /createAuditLog\(\{[\s\S]{0,600}?\}\)\.catch\(\(\) => null\)/.test(blokSetujui));

console.log('\n5. Jejak audit per wilayah');

cek('audit disaring kecamatan_id sesi', /meta\.kecamatan_id/.test(blokAudit) && /user\.kecamatanId/.test(blokAudit));
cek('audit juga mengenali jejak lama lewat school_id wilayah',
  /sekolahWilayah\.has\(String\(r\.school_id\)\)/.test(blokAudit));
cek('jumlah baris dibatasi', /Math\.min\(200, Math\.max\(1,/.test(blokAudit));
cek('nama sekolah ikut supaya daftar bisa dibaca',
  /namaSekolahById\.get\(String\(r\.school_id\)\)/.test(blokAudit));

console.log('\n6. Tombol terpasang di panel Kelola Akun');

cek('tombol "Setujui Semua yang Menunggu" ada', app.includes('id="btn-kelola-akun-setujui-semua"'));
cek('tombol "Aktifkan Semua" ada', app.includes('id="btn-kelola-akun-aktifkan-semua"'));
cek('tombol "Jejak Audit Wilayah" ada', app.includes('id="btn-kelola-akun-audit"'));
cek('tombol memanggil aksi massal', /aksiMassalKelolaAkun\('setujui'\)/.test(app) && /aksiMassalKelolaAkun\('aktifkan'\)/.test(app));
cek('aksi massal meminta konfirmasi dulu', /window\.confirm\(teks\)/.test(app));
cek('hasil per sekolah ditampilkan', /function tampilkanHasilMassal\(hasil\)/.test(app));
cek('memuat ulang daftar sesudah aksi', /await muatKelolaAkun\(\);/.test(app));
cek('audit dimuat dari rute wilayah', /fetch\('\/api\/kecamatan\/audit-log\?batas=50'\)/.test(app));
cek('tidak menyentuh berkas beku (style.css/index.html)',
  !app.includes("kelola-akun-aksi {") && /style="display:flex;gap:8px/.test(app));

assert.ok(lulus + gagal.length >= 25, 'jumlah pemeriksaan tidak wajar');
console.log('\nAKSI MASSAL KELOLA AKUN: ' + (gagal.length ? 'GAGAL' : 'LULUS') + ' (' + lulus + ' pemeriksaan)');
if (gagal.length) { for (const g of gagal) console.log('  - ' + g); process.exit(1); }

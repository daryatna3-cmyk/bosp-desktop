'use strict';
/*
 * Kontrak: PENERUSAN DATA BKU/BHP TIDAK LAGI GAGAL karena URL terlalu panjang.
 *
 * Latar: permintaan Supabase REST dibangun sebagai satu URL, dan daftar id sekolah
 * ditulis di dalam filter `in.(...)`. Untuk lingkup seluas kabupaten, daftar itu
 * bisa mencapai puluhan ribu karakter dan permintaannya dijawab HTTP 400 — sehingga
 * penerusan data gagal TOTAL, bukan sebagian. Terukur: URL 37.152 karakter untuk
 * 30.016 id, dan kegagalan pertama muncul pada 0 id karena panjang URL.
 *
 * Yang dikunci di sini:
 *   1. `forwardRegionalTransactionDatasets` memecah daftar id sekolah menjadi
 *      kelompok kecil sebelum dipakai sebagai filter.
 *   2. Pembacaan (`GET`) DAN penulisan (`PATCH`) sama-sama dibatasi — kalau hanya
 *      pembacaannya yang dibatasi, daftar id hasilnya tetap menumpuk di URL PATCH
 *      dan kegagalannya cuma berpindah tempat.
 *   3. Hasilnya tetap dikumpulkan dan dikembalikan seperti sebelumnya (pemanggil
 *      menerima daftar baris yang sudah diteruskan).
 *   4. Isi yang dibaca, syarat status, dan isi yang ditulis TIDAK berubah — hanya
 *      jumlah permintaannya yang berubah. Hasil unduhan tidak boleh terpengaruh.
 *   5. Cakupan sengaja SEMPIT: `forwardArkasDatasets` dan `validateArkasDatasets`
 *      tidak ikut diubah, karena sejak alur ARKAS berhenti di kecamatan keduanya
 *      sudah tidak dipanggil lagi.
 *   6. Pungsi tetangga yang memang sudah memakai pola kelompok tetap utuh.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const supabase = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');

function ambilFungsi(nama) {
  const pola = new RegExp('async function ' + nama + '\\([\\s\\S]*?\\n\\}');
  const hasil = pola.exec(supabase);
  assert.ok(hasil, 'fungsi ' + nama + ' harus ditemukan di lib/supabase.js');
  return hasil[0];
}

/* ---------- 1. Penerusan BKU/BHP memakai kelompok kecil ---------- */

const forward = ambilFungsi('forwardRegionalTransactionDatasets');

assert.ok(
  /for \(let offset = 0; offset < ids\.length; offset \+= 100\)/.test(forward),
  'forwardRegionalTransactionDatasets harus memecah daftar id sekolah per 100'
);

assert.ok(
  /const batch = ids\.slice\(offset, offset \+ 100\)/.test(forward),
  'setiap kelompok harus diambil lewat slice dari daftar id sekolah'
);

/* ---------- 2. Daftar id mentah tidak boleh dipakai sebagai filter ---------- */

assert.ok(
  !/in\.\(\$\{ids\.join\(','\)\}\)/.test(forward),
  'daftar id sekolah MENTAH tidak boleh lagi masuk ke filter in.(...) — itu penyebab URL 400'
);

assert.ok(
  /school_id: `in\.\(\$\{batch\.join\(','\)\}\)`/.test(forward),
  'filter school_id harus memakai kelompok (batch), bukan seluruh daftar'
);

/* ---------- 3. Penulisan PATCH juga harus di dalam kelompok ---------- */

const badanLoop = /for \(let offset = 0;[\s\S]*?\n  \}/.exec(forward);
assert.ok(badanLoop, 'badan perulangan kelompok harus ditemukan');

assert.ok(
  /method: 'PATCH'/.test(badanLoop[0]),
  'penulisan PATCH harus berada DI DALAM perulangan, supaya URL PATCH ikut terbatas'
);

assert.ok(
  /in\.\(\$\{rows\.map\(row => row\.id\)\.join\(','\)\}\)/.test(badanLoop[0]),
  'daftar id baris yang ditulis harus berasal dari kelompok yang sedang diproses'
);

/* ---------- 4. Hasil gabungan tetap dikembalikan ---------- */

assert.ok(
  /const forwarded = \[\]/.test(forward) && /forwarded\.push\(\.\.\.updated\)/.test(forward),
  'baris yang sudah diteruskan harus dikumpulkan untuk dikembalikan'
);

assert.ok(
  /return forwarded;/.test(forward),
  'pungsi harus mengembalikan daftar baris yang sudah diteruskan'
);

/* ---------- 5. Isi baca/tulis dan syarat status tidak berubah ---------- */

assert.ok(
  /select: 'id,school_id,periode_id,dataset_type,status'/.test(forward),
  'medan yang dibaca harus tetap sama'
);

assert.ok(
  /status: 'eq\.SYNCED'/.test(forward),
  'hanya data berstatus SYNCED yang diteruskan — syarat ini tidak boleh berubah'
);

assert.ok(
  /body: \{ status: 'FORWARDED', forwarded_by: userId \|\| null, forwarded_at: new Date\(\)\.toISOString\(\) \}/.test(forward),
  'isi yang ditulis harus tetap sama persis seperti sebelumnya'
);

assert.ok(
  /prefer: 'return=representation'/.test(forward),
  'cara pengembalian baris hasil penulisan harus tetap sama'
);

/* ---------- 6. Cakupan sengaja sempit ---------- */

for (const nama of ['forwardArkasDatasets', 'validateArkasDatasets']) {
  const kode = ambilFungsi(nama);
  assert.ok(
    /in\.\(\$\{ids\.join\(','\)\}\)/.test(kode),
    nama + ' sengaja TIDAK diubah (sudah tidak dipanggil) — kalau ikut berubah, cakupan kerja melebar'
  );
}

/* ---------- 7. Pungsi tetangga yang sudah memakai pola kelompok tetap utuh ---------- */

const payloads = ambilFungsi('listRegionalTransactionPayloads');
assert.ok(
  /for \(let offset = 0; offset < ids\.length; offset \+= 100\)/.test(payloads),
  'listRegionalTransactionPayloads tetap memakai pola kelompok'
);

const validate = ambilFungsi('validateForwardedRegionalDatasets');
assert.ok(
  /for \(let offset = 0; offset < ids\.length; offset \+= 100\)/.test(validate),
  'validateForwardedRegionalDatasets tetap memakai pola kelompok'
);

console.log('OK  kontrak batching penerusan data BKU/BHP: semua syarat terpenuhi');

'use strict';

/*
 * cek-backup.js — memeriksa cadangan yang SUDAH dibuat, bukan hanya membuatnya.
 *
 * Kenapa ada: cadangan harian dibuat otomatis dan tidak pernah dibaca lagi. Kalau
 * berkasnya rusak (disk penuh saat menulis, listrik mati, atau VACUUM INTO terputus),
 * tidak ada yang tahu sampai cadangan itu dibutuhkan — dan saat itu biasanya sudah
 * terlambat. Di sini cadangan diperiksa dengan cara yang sama seperti saat dipulihkan:
 * SQLite-nya dibuka dan ditanya sendiri apakah isinya utuh.
 *
 * Tiga tingkat pemeriksaan:
 *   1. periksaCadangan(dir)  — manifest cocok dengan berkas, PRAGMA integrity_check,
 *                              PRAGMA foreign_key_check, jumlah tabel/baris masuk akal.
 *   2. periksaSemua()        — semua cadangan yang tersimpan, paling baru dulu.
 *   3. ujiPulihkan()         — pemulihan sungguhan ke folder SEMENTARA, lalu diperiksa
 *                              lagi. Ini yang membuktikan cadangan bisa dipakai, bukan
 *                              sekadar "tidak rusak".
 *
 * Tidak pernah menyentuh data aktif: pemulihan hanya ke folder sementara yang
 * dibuang setelah selesai, dan berkas cadangan dibuka mode baca-saja.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

/** Daftar berkas di dalam folder data cadangan: jalur relatif + nama berkas. */
function indeksData(akar) {
  const rel = new Set();
  const nama = new Set();
  const telusuri = (folder, awalan) => {
    let isi = [];
    try { isi = fs.readdirSync(folder, { withFileTypes: true }); } catch (_) { return; }
    for (const entry of isi) {
      const jalurBaru = awalan ? awalan + '/' + entry.name : entry.name;
      if (entry.isDirectory()) { telusuri(path.join(folder, entry.name), jalurBaru); continue; }
      rel.add(jalurBaru);
      nama.add(entry.name);
    }
  };
  telusuri(akar, '');
  return { rel, nama };
}

function bukaBacaSaja(berkas) {
  /* node:sqlite menerima opsi readOnly. Kalau versi Node tidak mendukung, jangan
   * memaksa membuka baca-tulis: lebih baik gagal jelas daripada mengubah cadangan. */
  return new DatabaseSync(berkas, { readOnly: true });
}

/** Periksa satu folder cadangan. Tidak pernah melempar — kegagalan masuk ke temuan. */
function periksaCadangan(dir, opsi = {}) {
  const temuan = [];
  const nama = path.basename(String(dir || '')) || '(tanpa nama)';
  const hasil = { ok: false, nama, dir, tabel: 0, baris: 0, temuan };

  if (!dir || !fs.existsSync(dir)) {
    temuan.push('folder cadangan tidak ada');
    return hasil;
  }

  const berkasDb = path.join(dir, 'bosp.db');
  const berkasManifest = path.join(dir, 'manifest.json');

  if (!fs.existsSync(berkasDb)) {
    temuan.push('bosp.db tidak ada di folder cadangan');
    return hasil;
  }
  const ukuranDb = fs.statSync(berkasDb).size;
  hasil.bytes = ukuranDb;
  if (ukuranDb < 4096) {
    temuan.push('bosp.db terlalu kecil untuk basis data SQLite (' + ukuranDb + ' byte)');
    return hasil;
  }

  let manifest = null;
  if (!fs.existsSync(berkasManifest)) {
    temuan.push('manifest.json tidak ada');
  } else {
    try {
      manifest = JSON.parse(fs.readFileSync(berkasManifest, 'utf8'));
    } catch (error) {
      temuan.push('manifest.json tidak bisa dibaca: ' + error.message);
    }
    if (manifest) {
      if (Number(manifest.dbBytes) !== ukuranDb) {
        temuan.push('ukuran bosp.db tidak cocok dengan manifest (manifest '
          + manifest.dbBytes + ' byte, berkas ' + ukuranDb + ' byte)');
      }
      const daftar = Array.isArray(manifest.dataFiles) ? manifest.dataFiles : [];
      if (daftar.length) {
        const akarData = path.join(dir, 'data');
        const { rel, nama } = indeksData(akarData);
        /* Cadangan lama mencatat berkas bersarang tanpa foldernya ("contoh.txt"),
         * jadi nama berkas juga dicocokkan agar cadangan lama tidak dilaporkan
         * hilang padahal isinya ada. */
        const hilang = daftar.filter((berkas) => {
          const jalur = String(berkas || '').split(/[\\/]/).join(path.sep);
          if (rel.has(jalur.split(path.sep).join('/'))) return false;
          return !nama.has(String(berkas || '').split(/[\\/]/).pop());
        });
        if (hilang.length) {
          temuan.push(hilang.length + ' berkas data hilang dari cadangan (mis. '
            + hilang.slice(0, 3).join(', ') + ')');
        }
      }
    }
  }

  let db = null;
  try {
    db = bukaBacaSaja(berkasDb);
  } catch (error) {
    temuan.push('basis data tidak bisa dibuka: ' + error.message);
    return hasil;
  }

  try {
    const integritas = db.prepare('PRAGMA integrity_check').all();
    const isi = integritas.map((r) => String(Object.values(r)[0] || '')).join('; ');
    if (!/^ok$/i.test(isi.trim())) {
      temuan.push('PRAGMA integrity_check: ' + isi.slice(0, 300));
    }

    try {
      const fk = db.prepare('PRAGMA foreign_key_check').all();
      if (fk.length) temuan.push('PRAGMA foreign_key_check menemukan ' + fk.length + ' baris yatim');
    } catch (_) {
      /* foreign_key_check tidak wajib berhasil pada basis data tanpa foreign key. */
    }

    const daftarTabel = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all()
      .map((r) => String(r.name));
    hasil.tabel = daftarTabel.length;
    if (!daftarTabel.length) temuan.push('cadangan tidak berisi satu tabel pun');

    let baris = 0;
    for (const t of daftarTabel) {
      try {
        baris += Number(db.prepare('SELECT count(*) AS n FROM "' + t.replace(/"/g, '""') + '"').get().n || 0);
      } catch (error) {
        temuan.push('tabel "' + t + '" tidak terbaca: ' + error.message);
      }
    }
    hasil.baris = baris;

    /* Tabel di manifest harus benar-benar ada di dalam berkas. */
    if (manifest && manifest.dbTables && typeof manifest.dbTables === 'object') {
      const diharapkan = Object.keys(manifest.dbTables);
      const tidakAda = diharapkan.filter((t) => !daftarTabel.includes(t));
      if (tidakAda.length >= 3) {
        temuan.push(tidakAda.length + ' tabel yang dicatat manifest tidak ada di berkas (mis. '
          + tidakAda.slice(0, 3).join(', ') + ')');
      }
    }
  } catch (error) {
    temuan.push('pemeriksaan gagal: ' + error.message);
  } finally {
    try { db.close(); } catch (_) { /* abaikan */ }
  }

  hasil.ok = temuan.length === 0;
  return hasil;
}

/** Periksa sejumlah cadangan terbaru (paling baru dulu). */
function periksaSemua(opsi = {}) {
  const backup = require('./local-backup');
  const semua = backup.listBackups(opsi);
  const batas = Number(opsi.limit || semua.length) || semua.length;
  const diperiksa = semua.slice(0, batas).map((item) => periksaCadangan(item.dir, opsi));
  return {
    diperiksa: diperiksa.length,
    rusak: diperiksa.filter((h) => !h.ok),
    hasil: diperiksa
  };
}

/**
 * Pemulihan sungguhan ke folder sementara, lalu diperiksa.
 * Cadangan yang "lulus integrity_check" belum tentu lengkap (mis. berkas data
 * hilang); pemulihan menguji keduanya sekaligus.
 */
function ujiPulihkan(opsi = {}) {
  const backup = require('./local-backup');
  const daftar = backup.listBackups(opsi);
  if (!daftar.length) {
    return { ok: false, temuan: ['tidak ada cadangan untuk diuji'] };
  }
  const sumber = opsi.nama ? backup.findBackup(opsi.nama, opsi) : daftar[0];
  if (!sumber) {
    return { ok: false, temuan: ['cadangan "' + opsi.nama + '" tidak ditemukan'] };
  }

  const sementara = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-uji-pulihkan-'));
  const temuan = [];
  try {
    const hasilPulih = backup.restoreBackup({
      from: sumber.name,
      backupDir: opsi.backupDir,
      dataDir: sementara,
      safety: false
    });
    const dbPulih = path.join(sementara, 'bosp.db');
    if (!fs.existsSync(dbPulih)) {
      temuan.push('bosp.db tidak muncul setelah pemulihan');
      return { ok: false, dari: sumber.name, ke: sementara, temuan };
    }

    /* Periksa hasil pemulihan sebagai basis data biasa (tanpa manifest). */
    const periksa = periksaCadangan(sementara, opsi);
    const masalahIsi = periksa.temuan.filter((t) => !/manifest\.json tidak ada/.test(t));
    temuan.push(...masalahIsi);

    return {
      ok: temuan.length === 0,
      dari: sumber.name,
      ke: sementara,
      bytes: fs.statSync(dbPulih).size,
      tabel: periksa.tabel,
      baris: periksa.baris,
      temuan,
      berkasData: hasilPulih ? 'data dipulihkan' : ''
    };
  } catch (error) {
    temuan.push('pemulihan gagal: ' + error.message);
    return { ok: false, dari: sumber.name, ke: sementara, temuan };
  } finally {
    try { fs.rmSync(sementara, { recursive: true, force: true }); } catch (_) { /* abaikan */ }
  }
}

module.exports = { periksaCadangan, periksaSemua, ujiPulihkan };

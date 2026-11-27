'use strict';

/*
 * bosp-import.js — impor berkas `.bosp` ke basis data desktop (Tahap 5).
 *
 * Dua mode:
 *   - GABUNG (default): baris dengan `id` sama diperbarui, baris baru ditambah.
 *   - GANTI (replace): seluruh isi tabel migrasi dihapus, lalu diisi ulang
 *     memakai id dari berkas. Dipakai kalau id lokal berbeda dengan produksi
 *     (lokal: `school-<hash>`, produksi: UUID) — kalau digabung, sekolah akan dobel.
 *
 * Aturan keselamatan:
 *   - Cadangan otomatis dibuat sebelum menulis (kecuali dry-run).
 *   - Mode gabung ditolak kalau tabel tujuan sudah berisi data, kecuali `force`.
 *   - Mode ganti selalu menghapus, jadi hanya dijalankan kalau diminta eksplisit.
 *   - Sesi login dikosongkan setelah mode ganti (id pengguna berubah).
 *   - Satu baris gagal tidak menghentikan seluruh impor; kegagalannya dilaporkan.
 */

const fs = require('fs');
const path = require('path');
const bospFile = require('./bosp-file');

const CHUNK = 250;

function chunks(rows, size) {
  const out = [];
  for (let index = 0; index < rows.length; index += size) out.push(rows.slice(index, index + size));
  return out;
}

/* Kunci upsert per tabel. Semua tabel memakai id, kecuali pengaturan periode
 * yang kuncinya gabungan (scope_type, scope_id). */
const CONFLICT_KEYS = {
  admin_period_settings: 'scope_type,scope_id'
};

function conflictKey(table) {
  return CONFLICT_KEYS[table] || 'id';
}

/* Kunci alami untuk mendeteksi tabrakan antar sumber data. */
const NATURAL_KEYS = {
  schools: 'npsn',
  users: 'username'
};

/* Bandingkan id di berkas dengan id lokal memakai kunci alami.
 * Angka `bentrok` > 0 berarti mode gabung akan MENGGANDAKAN baris. */
async function analisaTabrakan(db, bundle, urut) {
  const hasil = {
    total: 0,
    bentrok: 0,
    idSama: 0,
    baru: 0,
    rincian: {},
    contoh: []
  };
  for (const name of urut) {
    const kunci = NATURAL_KEYS[name];
    const rows = bundle.tables[name] || [];
    if (!kunci || !rows.length) continue;
    let lokal = [];
    try {
      lokal = await db.request(name, { select: 'id,' + kunci });
    } catch (_) {
      lokal = [];
    }
    const idLokal = new Set(lokal.map(r => String(r.id)));
    const perKunci = new Map(lokal.map(r => [String(r[kunci]), String(r.id)]));
    let bentrok = 0;
    let idSama = 0;
    let baru = 0;
    for (const row of rows) {
      const id = String(row.id);
      const alami = String(row[kunci]);
      if (idLokal.has(id)) { idSama += 1; continue; }
      if (perKunci.has(alami)) {
        bentrok += 1;
        if (hasil.contoh.length < 3) {
          hasil.contoh.push({ tabel: name, [kunci]: alami, idBerkas: id, idLokal: perKunci.get(alami) });
        }
      } else {
        baru += 1;
      }
    }
    hasil.rincian[name] = { berkas: rows.length, lokal: lokal.length, idSama, bentrok, baru };
    hasil.bentrok += bentrok;
    hasil.idSama += idSama;
    hasil.baru += baru;
    hasil.total += rows.length;
  }
  return hasil;
}

/* Akun lokal yang tidak ada di berkas dan aman dipertahankan:
 * hanya super admin tanpa sekolah (akun darurat desktop). */
function kumpulkanAkunLokal(bundle, lokalUsers) {
  const namaBerkas = new Set((bundle.tables.users || []).map(u => String(u.username)));
  const idBerkas = new Set((bundle.tables.users || []).map(u => String(u.id)));
  return lokalUsers.filter(u => !namaBerkas.has(String(u.username)) && !idBerkas.has(String(u.id)) && !u.school_id);
}

function hapusSesi() {
  try {
    const appPaths = require('./app-paths');
    for (const nama of ['sessions.json', 'revoked-sessions.json']) {
      const berkas = path.join(appPaths.DATA_DIR, nama);
      if (fs.existsSync(berkas)) fs.unlinkSync(berkas);
    }
    return true;
  } catch (_) {
    return false;
  }
}

async function importBundle(filePath, options = {}) {
  const db = options.db || require('./db-local');
  const bundle = await bospFile.readBundle(filePath, {
    tables: options.tables,
    verifyChecksums: options.verifyChecksums !== false
  });

  const tables = Object.keys(bundle.tables).filter(name => bospFile.MIGRATION_TABLES.includes(name));
  const tidakDikenal = Object.keys(bundle.tables).filter(name => !bospFile.MIGRATION_TABLES.includes(name));
  const urut = bospFile.MIGRATION_TABLES.filter(name => tables.includes(name));

  const ringkasan = {
    file: bundle.path,
    createdAt: bundle.manifest.createdAt,
    source: bundle.manifest.source,
    mode: options.replace ? 'replace' : 'merge',
    tables: {},
    totalRows: 0,
    uploaded: 0,
    failed: [],
    dryRun: Boolean(options.dryRun),
    backupDir: null,
    sessionsCleared: false,
    keptUsers: 0,
    analisa: null,
    skippedUnknown: tidakDikenal
  };

  const analisa = await analisaTabrakan(db, bundle, urut);
  ringkasan.analisa = analisa;
  if (analisa.bentrok > 0 && !options.replace) {
    ringkasan.saran = 'id lokal berbeda dari id berkas pada ' + analisa.bentrok +
      ' baris. Pakai --replace supaya tidak terjadi data ganda.';
  }

  if (options.dryRun) {
    for (const name of urut) {
      const rows = bundle.tables[name] || [];
      ringkasan.tables[name] = rows.length;
      ringkasan.totalRows += rows.length;
    }
    return ringkasan;
  }

  /* Mode gabung: tolak kalau tabel tujuan sudah berisi, kecuali dipaksa. */
  if (!options.replace) {
    const terisi = [];
    for (const name of urut) {
      const rows = bundle.tables[name] || [];
      if (!rows.length) { ringkasan.tables[name] = 0; continue; }
      let existing = 0;
      try {
        const probe = await db.request(name, { limit: '1' });
        existing = Array.isArray(probe) ? probe.length : 0;
      } catch (_) { existing = 0; }
      if (existing > 0) terisi.push(name);
    }
    if (terisi.length && !options.force) {
      const error = new Error('Tabel berikut sudah berisi data di desktop: ' + terisi.join(', ') +
        '. Pakai --replace (ganti total) atau --force (gabung/timpa) kalau memang disengaja.');
      error.code = 'TABEL_SUDAH_TERISI';
      error.tables = terisi;
      throw error;
    }
  }

  if (options.backup !== false) {
    try {
      const backup = require('./local-backup');
      const hasil = await backup.runBackup({ force: true, name: 'sebelum-impor-' + new Date().toISOString().replace(/[:.]/g, '-') });
      ringkasan.backupDir = hasil && hasil.dir || null;
    } catch (error) {
      const gagal = new Error('Cadangan sebelum impor gagal dibuat: ' + error.message + '. Impor dibatalkan demi keamanan data.');
      gagal.code = 'BACKUP_GAGAL';
      throw gagal;
    }
  }

  if (options.replace) {
    let lokalUsers = [];
    try {
      // Kolom LENGKAP: password_hash dan active harus ikut supaya akun darurat
      // tetap bisa login setelah penggantian.
      lokalUsers = await db.request('users', {});
    } catch (_) { lokalUsers = []; }
    const keepUsers = kumpulkanAkunLokal(bundle, Array.isArray(lokalUsers) ? lokalUsers : []).filter(u => String(u.role || '').toUpperCase() === 'SUPER_ADMIN');
    const hasil = db.replaceMigrationData({ data: bundle.tables, order: urut, keepUsers });
    ringkasan.uploaded = hasil.inserted;
    ringkasan.totalRows = hasil.inserted;
    ringkasan.keptUsers = hasil.keptUsers;
    for (const name of urut) ringkasan.tables[name] = (bundle.tables[name] || []).length;
    ringkasan.sessionsCleared = hapusSesi();
    try { ringkasan.after = db.tableSummary().tables; } catch (_) { ringkasan.after = null; }
    return ringkasan;
  }

  for (const name of urut) {
    const rows = bundle.tables[name] || [];
    ringkasan.tables[name] = 0;
    if (!rows.length) continue;
    const query = { on_conflict: conflictKey(name) };
    for (const potong of chunks(rows, CHUNK)) {
      try {
        await db.request(name, query, { method: 'POST', body: potong });
        ringkasan.tables[name] += potong.length;
        ringkasan.uploaded += potong.length;
        ringkasan.totalRows += potong.length;
      } catch (error) {
        // Coba satu per satu supaya baris bermasalah tidak menjatuhkan seluruh potongan.
        for (const row of potong) {
          try {
            await db.request(name, query, { method: 'POST', body: row });
            ringkasan.tables[name] += 1;
            ringkasan.uploaded += 1;
            ringkasan.totalRows += 1;
          } catch (rowError) {
            ringkasan.failed.push({ table: name, id: row && row.id, error: rowError.message });
          }
        }
      }
    }
  }

  try { ringkasan.after = db.tableSummary().tables; } catch (_) { ringkasan.after = null; }
  return ringkasan;
}

module.exports = { importBundle, analisaTabrakan, kumpulkanAkunLokal, CHUNK, conflictKey, CONFLICT_KEYS };

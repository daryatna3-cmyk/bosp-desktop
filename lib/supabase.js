'use strict';

const { normalizePeriod, normalizeDatasetMeta, normalizeRows } = require('./transaction-dataset-contract');

const SUPABASE_URL = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

function configured() {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

function host() {
  try { return new URL(SUPABASE_URL).host; } catch (_) { return null; }
}

function assertConfigured() {
  if (!configured()) throw new Error('Konfigurasi Supabase belum lengkap di .env server.');
}

async function consumeLifetimeQuota(userId, action) {
  const id = String(userId || '').trim();
  if (!id) throw new Error('QUOTA_USER_REQUIRED');
  const normalizedAction = String(action || '').trim().toUpperCase();
  if (!['UPLOAD', 'DOWNLOAD'].includes(normalizedAction)) throw new Error('QUOTA_ACTION_INVALID');
  return request('rpc/consume_lifetime_quota', {}, {
    method: 'POST',
    body: { p_user_id: id, p_action: normalizedAction },
    prefer: 'return=representation'
  });
}

async function getOrCreatePeriod(input) {
  const period = normalizePeriod(input);
  const existing = await request('bosp_periods', {
    select: 'id,tahun_anggaran,semester,nama_periode,status,created_at,updated_at',
    tahun_anggaran: `eq.${period.tahun_anggaran}`,
    semester: `eq.${period.semester}`,
    limit: '1'
  });
  if (Array.isArray(existing) && existing[0]) return existing[0];
  try {
    const created = await request('bosp_periods', {}, {
      method: 'POST', body: { ...period, status: 'OPEN' }, prefer: 'return=representation'
    });
    return Array.isArray(created) ? created[0] || null : created;
  } catch (error) {
    // Unique (tahun_anggaran, semester) menangani race; baca pemenangnya kembali.
    const retry = await request('bosp_periods', {
      select: 'id,tahun_anggaran,semester,nama_periode,status,created_at,updated_at',
      tahun_anggaran: `eq.${period.tahun_anggaran}`,
      semester: `eq.${period.semester}`,
      limit: '1'
    });
    if (Array.isArray(retry) && retry[0]) return retry[0];
    throw error;
  }
}

async function listPeriods() {
  return request('bosp_periods', {
    select: 'id,tahun_anggaran,semester,nama_periode,status,created_at,updated_at',
    order: 'tahun_anggaran.desc,semester.asc',
    limit: '100'
  });
}

function activePeriodScope({ kecamatanId = null, kabupatenId = null } = {}) {
  if (kecamatanId) return { scope_type: 'KECAMATAN', scope_id: String(kecamatanId).trim() };
  if (kabupatenId) return { scope_type: 'KABUPATEN', scope_id: String(kabupatenId).trim() };
  return null;
}

function parsePeriodRangeFromName(name) {
  const match = /Periode\s+(\d{4}-\d{2}-\d{2})\s+s\/d\s+(\d{4}-\d{2}-\d{2})/i.exec(String(name || ''));
  return match ? { tanggal_mulai: match[1], tanggal_akhir: match[2] } : { tanggal_mulai: null, tanggal_akhir: null };
}

async function getActiveAdminPeriod({ kecamatanId = null, kabupatenId = null } = {}) {
  const scope = activePeriodScope({ kecamatanId, kabupatenId });
  if (!scope) return null;
  let rows;
  try {
    rows = await request('admin_period_settings', {
      select: 'scope_type,scope_id,periode_id,tanggal_mulai,tanggal_akhir,updated_at,bosp_periods(id,tahun_anggaran,semester,nama_periode,status)',
      scope_type: `eq.${scope.scope_type}`,
      scope_id: `eq.${scope.scope_id}`,
      limit: '1'
    });
  } catch (error) {
    // Compatibility with live databases before phase4 migration.
    if (!/tanggal_mulai|tanggal_akhir|42703|column .* does not exist/i.test(String(error.message || error))) throw error;
    rows = await request('admin_period_settings', {
      select: 'scope_type,scope_id,periode_id,updated_at,bosp_periods(id,tahun_anggaran,semester,nama_periode,status)',
      scope_type: `eq.${scope.scope_type}`,
      scope_id: `eq.${scope.scope_id}`,
      limit: '1'
    });
  }
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return null;
  const range = parsePeriodRangeFromName(row.bosp_periods && row.bosp_periods.nama_periode);
  return { ...row.bosp_periods, scope_type: row.scope_type, scope_id: row.scope_id, tanggal_mulai: row.tanggal_mulai || range.tanggal_mulai, tanggal_akhir: row.tanggal_akhir || range.tanggal_akhir, updated_at: row.updated_at };
}

async function setActiveAdminPeriod({ kecamatanId = null, kabupatenId = null, periodeId, tanggalMulai = null, tanggalAkhir = null, userId } = {}) {
  const scope = activePeriodScope({ kecamatanId, kabupatenId });
  const periodId = String(periodeId || '').trim();
  if (!scope || !periodId) throw new Error('ACTIVE_PERIOD_SCOPE_REQUIRED');
  const start = String(tanggalMulai || '').trim() || null;
  const end = String(tanggalAkhir || '').trim() || null;
  if ((start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) || (end && !/^\d{4}-\d{2}-\d{2}$/.test(end)) || (start && end && start > end)) throw new Error('PERIOD_DATE_RANGE_INVALID');
  const period = await request('bosp_periods', {
    select: 'id,tahun_anggaran,semester,nama_periode,status,created_at,updated_at',
    id: `eq.${periodId}`,
    limit: '1'
  });
  if (!Array.isArray(period) || !period[0]) throw new Error('PERIOD_NOT_FOUND');
  let saved;
  try {
    saved = await request('admin_period_settings', { on_conflict: 'scope_type,scope_id' }, {
      method: 'POST',
      body: { scope_type: scope.scope_type, scope_id: scope.scope_id, periode_id: periodId, tanggal_mulai: start, tanggal_akhir: end, set_by: userId || null },
      prefer: 'resolution=merge-duplicates,return=representation'
    });
  } catch (error) {
    if (!/tanggal_mulai|tanggal_akhir|42703|column .* does not exist/i.test(String(error.message || error))) throw error;
    saved = await request('admin_period_settings', { on_conflict: 'scope_type,scope_id' }, {
      method: 'POST',
      body: { scope_type: scope.scope_type, scope_id: scope.scope_id, periode_id: periodId, set_by: userId || null },
      prefer: 'resolution=merge-duplicates,return=representation'
    });
    // The legacy schema cannot store the date range; keep the selected range in the in-memory response.
  }
  return { period: { ...period[0], tanggal_mulai: start, tanggal_akhir: end, nama_periode: start && end ? `Periode ${start} s/d ${end}` : period[0].nama_periode }, setting: Array.isArray(saved) ? saved[0] || null : saved };
}

async function getTransactionDataset({ schoolId, periodeId, datasetType, includeRows = false } = {}) {
  const meta = normalizeDatasetMeta({ schoolId, periodeId, datasetType });
  const select = 'id,school_id,periode_id,dataset_type,status,source_filename,source_hash,parser_version,uploaded_by,uploaded_at,verified_by,verified_at,locked_by,locked_at,metadata';
  const rows = await request('transaction_datasets', {
    select,
    school_id: `eq.${meta.school_id}`,
    periode_id: `eq.${meta.periode_id}`,
    dataset_type: `eq.${meta.dataset_type}`,
    limit: '1'
  });
  const dataset = Array.isArray(rows) ? rows[0] || null : null;
  if (!dataset || !includeRows) return dataset;
  const table = meta.dataset_type === 'BKU' ? 'bku' : 'bhp';
  const detail = await requestAllRows(table, {
    select: '*', dataset_id: `eq.${dataset.id}`, order: 'source_row.asc.nullslast,created_at.asc,id.asc'
  });
  return { ...dataset, rows: Array.isArray(detail) ? detail : [] };
}

async function getSchoolTransactionPayload({ school, periode, allowedStatuses = ['SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'] } = {}) {
  if (!school || !school.id) throw new Error('SCHOOL_REQUIRED');
  if (!periode || !periode.id) throw new Error('PERIODE_REQUIRED');
  const allowed = new Set((Array.isArray(allowedStatuses) ? allowedStatuses : []).map(status => String(status).trim().toUpperCase()));
  if (!allowed.size) throw new Error('DATASET_STATUS_SCOPE_REQUIRED');
  const result = {
    meta: {
      npsn: school.npsn,
      namaSekolah: school.nama_sekolah,
      kecamatan: school.kecamatan && school.kecamatan.nama,
      kabupaten: school.kabupaten && school.kabupaten.nama,
      provinsi: school.provinsi || null
    },
    periode: `${periode.tahun_anggaran}-S${periode.semester}`,
    periodeId: periode.id,
    bku: [],
    bhp: [],
    derivedSnapshot: null,
    datasets: []
  };
  for (const type of ['BKU', 'BHP']) {
    const dataset = await getTransactionDataset({ schoolId: school.id, periodeId: periode.id, datasetType: type, includeRows: true });
    if (!dataset) continue;
    const datasetSourceFund = dataset.metadata && (dataset.metadata.sumber_dana || dataset.metadata.sumberDana || dataset.metadata.sumber_dana_label) || null;
    if (!result.meta.sumberDana && datasetSourceFund) result.meta.sumberDana = String(datasetSourceFund).trim();
    if (!result.derivedSnapshot && dataset.metadata && dataset.metadata.derived_snapshot) result.derivedSnapshot = dataset.metadata.derived_snapshot;
    const status = String(dataset.status || '').trim().toUpperCase();
    if (!allowed.has(status)) {
      const error = new Error(`Dataset ${type} belum berstatus layak untuk dibaca: ${status || 'UNKNOWN'}.`);
      error.code = 'DATASET_STATUS_NOT_READABLE';
      error.status = 409;
      error.datasetType = type;
      error.datasetStatus = status || null;
      throw error;
    }
    result.datasets.push(dataset);
    result[type.toLowerCase()] = (dataset.rows || []).map(row => type === 'BKU' ? ({
      tanggal: row.tanggal,
      kodeKegiatan: row.kode_kegiatan,
      kodeRekening: row.kode_rekening,
      nomorBukti: row.nomor_bukti,
      uraian: row.uraian,
      penerimaan: row.penerimaan,
      pengeluaran: row.pengeluaran,
      saldo: row.saldo,
      sourceRow: row.source_row
    }) : ({
      tanggal: row.tanggal,
      kdjns: row.kdjns,
      kodeKegiatan: row.kode_kegiatan,
      kodeRekening: row.kode_rekening,
      nomorBukti: row.nomor_bukti,
      idBarang: row.id_barang,
      uraian: row.uraian,
      jumlah: row.jumlah,
      hargaSatuan: row.harga_satuan,
      realisasi: row.realisasi,
      sourceRow: row.source_row
    }));
  }
  if (!result.datasets.length) {
    const error = new Error('Dataset BKU/BHP belum tersedia untuk sekolah dan periode aktif.');
    error.code = 'TRANSACTION_DATASET_NOT_FOUND';
    error.status = 404;
    throw error;
  }
  return result;
}

async function getSchoolArkasDataset({ schoolId, periodeId } = {}) {
  const school = String(schoolId || '').trim();
  const period = String(periodeId || '').trim();
  if (!school || !period) throw new Error('ARKAS_DATASET_SCOPE_REQUIRED');
  try {
    const rows = await request('arkas_datasets', {
      select: 'id,school_id,periode_id,status,source_filename,source_hash,parser_version,rows,uploaded_by,uploaded_at,metadata',
      school_id: `eq.${school}`,
      periode_id: `eq.${period}`,
      limit: '1'
    });
    return Array.isArray(rows) ? rows[0] || null : null;
  } catch (error) {
    if (/REST 404/.test(String(error.message || ''))) return null;
    throw error;
  }
}

async function replaceSchoolArkasDataset({ schoolId, periodeId, rows, sourceFilename, sourceHash, parserVersion, uploadedBy, metadata = {} } = {}) {
  const school = String(schoolId || '').trim();
  const period = String(periodeId || '').trim();
  if (!school || !period) throw new Error('ARKAS_DATASET_SCOPE_REQUIRED');
  if (!Array.isArray(rows)) throw new Error('ARKAS_ROWS_MUST_BE_ARRAY');
  return request('arkas_datasets', { on_conflict: 'school_id,periode_id' }, {
    method: 'POST',
    body: {
      school_id: school, periode_id: period, status: 'SYNCED', rows,
      source_filename: sourceFilename || null, source_hash: sourceHash || null,
      parser_version: parserVersion || 'arkas-upload-v1', uploaded_by: uploadedBy || null,
      uploaded_at: new Date().toISOString(), metadata: metadata && typeof metadata === 'object' ? metadata : {}
    },
    prefer: 'resolution=merge-duplicates,return=representation'
  });
}

async function replaceTransactionDataset({ schoolId, periodeId, datasetType, rows, sourceFilename, sourceHash, parserVersion, uploadedBy, metadata } = {}) {
  const meta = normalizeDatasetMeta({ schoolId, periodeId, datasetType, sourceFilename, sourceHash, parserVersion, uploadedBy, metadata });
  const normalizedRows = normalizeRows(rows, meta.dataset_type);
  return request('rpc/replace_transaction_dataset', {}, {
    method: 'POST',
    body: {
      p_school_id: meta.school_id,
      p_periode_id: meta.periode_id,
      p_dataset_type: meta.dataset_type,
      p_rows: normalizedRows,
      p_source_filename: meta.source_filename,
      p_source_hash: meta.source_hash,
      p_parser_version: meta.parser_version,
      p_uploaded_by: uploadedBy || null,
      p_metadata: meta.metadata
    },
    prefer: 'return=representation'
  });
}

async function listDatasetHistory({ schoolIds = [], periodeId = null, statuses = null, includeRows = false } = {}) {
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  if (!ids.length) return [];
  const filter = Array.isArray(statuses) && statuses.length
    ? `in.(${statuses.map(status => String(status).trim().toUpperCase()).join(',')})`
    : null;
  const result = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const query = {
      select: 'id,school_id,periode_id,dataset_type,status,source_filename,source_hash,parser_version,uploaded_by,uploaded_at,verified_by,verified_at,locked_by,locked_at,forwarded_by,forwarded_at,metadata,bosp_periods(id,tahun_anggaran,semester,nama_periode)',
      school_id: `in.(${batch.join(',')})`, order: 'uploaded_at.desc', limit: '10000'
    };
    if (filter) query.status = filter;
    if (periodeId) query.periode_id = `eq.${String(periodeId).trim()}`;
    const rows = await request('transaction_datasets', query);
    if (Array.isArray(rows)) {
      for (const row of rows) {
        const item = {
          id: row.id, datasetType: row.dataset_type, schoolId: row.school_id, periodId: row.periode_id,
          status: row.status, sourceFilename: row.source_filename, parserVersion: row.parser_version,
          uploadedAt: row.uploaded_at, verifiedAt: row.verified_at, lockedAt: row.locked_at, forwardedAt: row.forwarded_at,
          period: row.bosp_periods || null, metadata: row.metadata || {}, canSelect: true,
          canDelete: String(row.status || '').toUpperCase() !== 'LOCKED'
        };
        if (includeRows) {
          const table = row.dataset_type === 'BKU' ? 'bku' : 'bhp';
          const detail = await requestAllRows(table, { select: '*', dataset_id: `eq.${row.id}`, order: 'source_row.asc.nullslast,created_at.asc,id.asc' });
          item.rows = Array.isArray(detail) ? detail : [];
        }
        result.push(item);
      }
    }
  }
  // ARKAS disimpan sebagai satu JSONB dataset per sekolah/periode.
  try {
    for (let offset = 0; offset < ids.length; offset += 100) {
      const batch = ids.slice(offset, offset + 100);
      const query = { select: includeRows ? 'id,school_id,periode_id,status,source_filename,source_hash,parser_version,uploaded_at,metadata,rows,bosp_periods(id,tahun_anggaran,semester,nama_periode)' : 'id,school_id,periode_id,status,source_filename,source_hash,parser_version,uploaded_at,metadata,bosp_periods(id,tahun_anggaran,semester,nama_periode)', school_id: `in.(${batch.join(',')})`, order: 'uploaded_at.desc', limit: '10000' };
      if (periodeId) query.periode_id = `eq.${String(periodeId).trim()}`;
      if (filter) query.status = filter;
      const rows = await request('arkas_datasets', query);
      if (Array.isArray(rows)) result.push(...rows.map(row => ({
        id: row.id, datasetType: 'ARKAS', schoolId: row.school_id, periodId: row.periode_id,
        status: row.status, sourceFilename: row.source_filename, parserVersion: row.parser_version,
        uploadedAt: row.uploaded_at, verifiedAt: null, lockedAt: null, forwardedAt: null,
        period: row.bosp_periods || null, metadata: row.metadata || {}, sumberDana: row.metadata && (row.metadata.sumber_dana || row.metadata.sumberDana) || null, canSelect: true,
        canDelete: String(row.status || '').toUpperCase() !== 'LOCKED',
        rows: includeRows ? (Array.isArray(row.rows) ? row.rows : []) : undefined
      })));
    }
  } catch (error) {
    if (!/REST 404/.test(String(error.message || ''))) throw error;
  }
  return result.sort((a, b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')));
}

async function deleteDatasetHistory({ datasetType, id, schoolId, allowLocked = false } = {}) {
  const type = String(datasetType || '').trim().toUpperCase();
  const datasetId = String(id || '').trim();
  const ownSchoolId = String(schoolId || '').trim();
  if (!datasetId || !ownSchoolId) throw new Error('DATASET_DELETE_SCOPE_REQUIRED');
  if (type === 'ARKAS') {
    const rows = await request('arkas_datasets', { select: 'id,school_id,status', id: `eq.${datasetId}`, school_id: `eq.${ownSchoolId}`, limit: '1' });
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) { const e = new Error('DATASET_NOT_FOUND'); e.status = 404; throw e; }
    if (String(row.status).toUpperCase() === 'LOCKED' && !allowLocked) { const e = new Error('DATASET_IMMUTABLE'); e.status = 409; throw e; }
    return request('arkas_datasets', { id: `eq.${datasetId}`, school_id: `eq.${ownSchoolId}` }, { method: 'DELETE', prefer: 'return=representation' });
  }
  if (!['BKU', 'BHP'].includes(type)) throw new Error('DATASET_TYPE_INVALID');
  const rows = await request('transaction_datasets', { select: 'id,school_id,status', id: `eq.${datasetId}`, school_id: `eq.${ownSchoolId}`, dataset_type: `eq.${type}`, limit: '1' });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) { const e = new Error('DATASET_NOT_FOUND'); e.status = 404; throw e; }
  if (String(row.status).toUpperCase() === 'LOCKED' && !allowLocked) { const e = new Error('DATASET_IMMUTABLE'); e.status = 409; throw e; }
  const table = type === 'BKU' ? 'bku' : 'bhp';
  await request(table, { dataset_id: `eq.${datasetId}`, school_id: `eq.${ownSchoolId}` }, { method: 'DELETE' });
  return request('transaction_datasets', { id: `eq.${datasetId}`, school_id: `eq.${ownSchoolId}`, dataset_type: `eq.${type}` }, { method: 'DELETE', prefer: 'return=representation' });
}

async function forwardArkasDatasets({ schoolIds = [], periodeId = null, userId } = {}) {
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  if (!ids.length) return [];
  const rows = await request('arkas_datasets', { select: 'id,school_id,periode_id,status', school_id: `in.(${ids.join(',')})`, status: 'eq.SYNCED', ...(periodeId ? { periode_id: `eq.${String(periodeId).trim()}` } : {}), limit: '10000' });
  if (!Array.isArray(rows) || !rows.length) return [];
  return request('arkas_datasets', { id: `in.(${rows.map(row => row.id).join(',')})` }, { method: 'PATCH', body: { status: 'FORWARDED', forwarded_by: userId || null, forwarded_at: new Date().toISOString() }, prefer: 'return=representation' });
}

async function validateArkasDatasets({ schoolIds = [], periodeId, userId, nextStatus = 'VERIFIED', sourceStatuses = ['FORWARDED'] } = {}) {
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  const status = String(nextStatus || 'VERIFIED').trim().toUpperCase();
  const sources = [...new Set((Array.isArray(sourceStatuses) ? sourceStatuses : []).map(item => String(item).trim().toUpperCase()).filter(Boolean))];
  if (!ids.length || !periodeId || !['VERIFIED', 'LOCKED'].includes(status) || !sources.length) return [];
  const rows = await request('arkas_datasets', { select: 'id,school_id,periode_id,status', school_id: `in.(${ids.join(',')})`, periode_id: `eq.${String(periodeId).trim()}`, status: `in.(${sources.join(',')})`, limit: '10000' });
  if (!Array.isArray(rows) || !rows.length) return [];
  const body = status === 'LOCKED'
    ? { status, locked_by: userId || null, locked_at: new Date().toISOString() }
    : { status, verified_by: userId || null, verified_at: new Date().toISOString() };
  return request('arkas_datasets', { id: `in.(${rows.map(row => row.id).join(',')})` }, { method: 'PATCH', body, prefer: 'return=representation' });
}

async function listRegionalTransactionPayloads({ schoolIds = [], periodeId = null, regionalRole = null, includeRows = true } = {}) {
  // `includeRows: false` = hanya metadata dataset yang diambil, TANPA mengunduh baris
  // bku/bhp. Dipakai pemanggil yang cuma perlu tahu SEKOLAH MANA yang sudah tersinkron
  // (mis. /api/admin/region/editor-schools): sebelumnya pemanggil itu mengunduh belasan
  // ribu baris lalu membuang semuanya. Dengan includeRows:false, `payload.bku` dan
  // `payload.bhp` sengaja dibiarkan KOSONG dan TIDAK boleh dibaca sebagai "dataset kosong".
  // Bawaan tetap true, jadi seluruh pemanggil lama tidak berubah perilakunya.
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  if (!ids.length) return [];
  const allowedStatuses = regionalRole === 'ADMIN_KABUPATEN' ? 'in.(FORWARDED,VERIFIED,LOCKED)' : 'in.(SYNCED,FORWARDED,VERIFIED,LOCKED)';
  const datasets = [];
  // Supabase REST URLs become too large for a Kabupaten-wide school scope.
  // Keep each `in.(...)` filter bounded and merge the pages locally.
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const rows = await request('transaction_datasets', {
      select: 'id,school_id,periode_id,dataset_type,status,source_filename,uploaded_at,verified_by,verified_at,metadata,bosp_periods(tahun_anggaran,semester,nama_periode)',
      school_id: `in.(${batch.join(',')})`,
      status: allowedStatuses,
      ...(periodeId ? { periode_id: `eq.${String(periodeId).trim()}` } : {}),
      order: 'uploaded_at.desc',
      limit: '10000'
    });
    if (Array.isArray(rows)) datasets.push(...rows);
  }
  const latest = new Map();
  for (const dataset of Array.isArray(datasets) ? datasets : []) {
    const key = `${dataset.school_id}|${dataset.periode_id}|${dataset.dataset_type}`;
    if (!latest.has(key)) latest.set(key, dataset);
  }
  const payloads = new Map();
  for (const dataset of latest.values()) {
    const key = `${dataset.school_id}|${dataset.periode_id}`;
    const period = dataset.bosp_periods || {};
    if (!payloads.has(key)) payloads.set(key, { schoolId: dataset.school_id, periodeId: dataset.periode_id, year: period.tahun_anggaran || null, semester: period.semester || null, metadata: dataset.metadata || {}, derivedSnapshot: dataset.metadata && dataset.metadata.derived_snapshot || null, bku: [], bhp: [], datasets: [] });
    const payload = payloads.get(key);
    if (!payload.derivedSnapshot && dataset.metadata && dataset.metadata.derived_snapshot) payload.derivedSnapshot = dataset.metadata.derived_snapshot;
    if (includeRows) {
      const table = dataset.dataset_type === 'BKU' ? 'bku' : 'bhp';
      const rows = await requestAllRows(table, {
        select: '*', dataset_id: `eq.${dataset.id}`, order: 'source_row.asc.nullslast,created_at.asc,id.asc'
      });
      payload[dataset.dataset_type.toLowerCase()] = (Array.isArray(rows) ? rows : []).map(row => dataset.dataset_type === 'BKU' ? ({
        tanggal: row.tanggal, kodeKegiatan: row.kode_kegiatan, kodeRekening: row.kode_rekening, nomorBukti: row.nomor_bukti,
        uraian: row.uraian, penerimaan: row.penerimaan, pengeluaran: row.pengeluaran, saldo: row.saldo, sourceRow: row.source_row
      }) : ({
        tanggal: row.tanggal, kdjns: row.kdjns, kodeKegiatan: row.kode_kegiatan, kodeRekening: row.kode_rekening, nomorBukti: row.nomor_bukti,
        idBarang: row.id_barang, uraian: row.uraian, jumlah: row.jumlah, hargaSatuan: row.harga_satuan, realisasi: row.realisasi, sourceRow: row.source_row
      }));
    }
    payload.datasets.push(dataset);
  }
  return [...payloads.values()];
}

async function forwardRegionalTransactionDatasets({ schoolIds = [], userId, periodeId = null } = {}) {
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  if (!ids.length) return [];
  // Supabase REST URLs become too large for a Kabupaten-wide school scope: the
  // `in.(...)` list of school ids alone can reach tens of thousands of characters
  // and the request is answered with HTTP 400. Keep every filter bounded and do
  // both the read and the write per batch, then merge the forwarded rows locally.
  // Batching only changes how many requests are sent; the rows selected, the body
  // written, and the returned rows stay exactly the same.
  const forwarded = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const rows = await request('transaction_datasets', {
      select: 'id,school_id,periode_id,dataset_type,status',
      school_id: `in.(${batch.join(',')})`,
      status: 'eq.SYNCED',
      ...(periodeId ? { periode_id: `eq.${String(periodeId).trim()}` } : {}),
      limit: '10000'
    });
    if (!Array.isArray(rows) || !rows.length) continue;
    const updated = await request('transaction_datasets', { id: `in.(${rows.map(row => row.id).join(',')})` }, {
      method: 'PATCH',
      body: { status: 'FORWARDED', forwarded_by: userId || null, forwarded_at: new Date().toISOString() },
      prefer: 'return=representation'
    });
    if (Array.isArray(updated)) forwarded.push(...updated);
  }
  return forwarded;
}

async function validateForwardedRegionalDatasets({ schoolIds = [], periodeId, userId, nextStatus = 'VERIFIED', sourceStatuses = ['FORWARDED'] } = {}) {
  const ids = [...new Set((Array.isArray(schoolIds) ? schoolIds : []).map(id => String(id || '').trim()).filter(Boolean))];
  const status = String(nextStatus || 'VERIFIED').trim().toUpperCase();
  const sources = [...new Set((Array.isArray(sourceStatuses) ? sourceStatuses : []).map(item => String(item).trim().toUpperCase()).filter(Boolean))];
  if (!ids.length || !periodeId || !['VERIFIED', 'LOCKED'].includes(status) || !sources.length) return [];
  const rows = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const page = await request('transaction_datasets', {
      select: 'id,school_id,periode_id,dataset_type,status',
      school_id: `in.(${batch.join(',')})`,
      periode_id: `eq.${String(periodeId).trim()}`,
      status: `in.(${sources.join(',')})`,
      limit: '10000'
    });
    if (Array.isArray(page)) rows.push(...page);
  }
  if (!rows.length) return [];
  return request('transaction_datasets', { id: `in.(${rows.map(row => row.id).join(',')})` }, {
    method: 'PATCH',
    body: status === 'LOCKED'
      ? { status, locked_by: userId || null, locked_at: new Date().toISOString() }
      : { status, verified_by: userId || null, verified_at: new Date().toISOString() },
    prefer: 'return=representation'
  });
}

async function getPilotSummary() {
  const rows = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await request('schools', {
      select: 'id,npsn,nama_sekolah,kecamatan_id',
      kecamatan_id: 'not.is.null',
      limit: '1000',
      offset: String(offset)
    });
    const batch = Array.isArray(page) ? page : [];
    rows.push(...batch);
    if (batch.length < 1000) break;
  }
  return {
    schoolCount: rows.length,
    hasPilotSchools: rows.length > 0,
    source: 'supabase'
  };
}

async function getSchoolByNpsn(npsn) {
  const rows = await request('schools', {
    select: 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara',
    npsn: `eq.${String(npsn || '').trim()}`,
    limit: '1'
  });
  const school = Array.isArray(rows) ? rows[0] : null;
  if (!school) return null;
  const districts = await request('kecamatan', {
    select: 'id,nama,nama_normalized,kabupaten_id',
    id: `eq.${school.kecamatan_id}`,
    limit: '1'
  });
  const district = Array.isArray(districts) ? districts[0] : null;
  let county = null;
  if (district && district.kabupaten_id) {
    const counties = await request('kabupaten', {
      select: 'id,nama',
      id: `eq.${district.kabupaten_id}`,
      limit: '1'
    });
    county = Array.isArray(counties) ? counties[0] : null;
  }
  return { ...school, kecamatan: district, kabupaten: county };
}

async function getSchoolById(schoolId) {
  const rows = await request('schools', {
    select: 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara',
    id: `eq.${String(schoolId || '').trim()}`,
    limit: '1'
  });
  const school = Array.isArray(rows) ? rows[0] : null;
  if (!school) return null;
  const districts = await request('kecamatan', {
    select: 'id,nama,nama_normalized,kabupaten_id',
    id: `eq.${school.kecamatan_id}`,
    limit: '1'
  });
  const district = Array.isArray(districts) ? districts[0] : null;
  let county = null;
  if (district && district.kabupaten_id) {
    const counties = await request('kabupaten', {
      select: 'id,nama',
      id: `eq.${district.kabupaten_id}`,
      limit: '1'
    });
    county = Array.isArray(counties) ? counties[0] : null;
  }
  return { ...school, kecamatan: district, kabupaten: county };
}

async function getSchoolUserBySchoolId(schoolId) {
  const rows = await request('users', {
    select: 'id,username,role,school_id,active',
    school_id: `eq.${schoolId}`,
    role: 'eq.SEKOLAH',
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

const AUTH_USER_SELECT = 'id,username,password_hash,role,school_id,kecamatan_id,kabupaten_id,active,must_change_password,google_email,subscription_plan,pro_until';
async function getUserByUsername(username) {
  const wanted = String(username || '').trim();
  if (!wanted) return null;
  const rows = await request('users', {
    select: AUTH_USER_SELECT,
    username: `eq.${wanted}`,
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function getUserByGoogleEmail(email) {
  const wanted = String(email || '').trim();
  if (!wanted) return null;
  const rows = await request('users', {
    select: AUTH_USER_SELECT,
    google_email: `eq.${wanted}`,
    limit: '1'
  });
  if (Array.isArray(rows) && rows[0]) return rows[0];
  // Supabase equality is case-sensitive for ordinary text columns. Fallback
  // to a bounded active-user lookup so legacy linked accounts survive casing
  // differences in the Google profile email.
  const all = await request('users', { select: AUTH_USER_SELECT, active: 'eq.true', limit: '1000' });
  const normalized = wanted.toLocaleLowerCase('id-ID');
  return (Array.isArray(all) ? all : []).find(row => String(row.google_email || '').trim().toLocaleLowerCase('id-ID') === normalized) || null;
}

async function getRegionNames({ kecamatanId, kabupatenId } = {}) {
  const result = { kecamatan: null, kabupaten: null };
  if (kecamatanId) {
    const rows = await request('kecamatan', { select: 'id,nama,kabupaten_id', id: `eq.${String(kecamatanId).trim()}`, limit: '1' });
    if (rows[0]) result.kecamatan = rows[0].nama;
    kabupatenId = kabupatenId || (rows[0] && rows[0].kabupaten_id);
  }
  if (kabupatenId) {
    const rows = await request('kabupaten', { select: 'id,nama', id: `eq.${String(kabupatenId).trim()}`, limit: '1' });
    if (rows[0]) result.kabupaten = rows[0].nama;
  }
  return result;
}

function schoolAllowedForRegionalRole(school, regionalRole) {
  const name = String(school.nama_sekolah || '').trim();
  const status = String(school.status || '').trim().toLowerCase();
  const isNegeri = status === 'negeri';
  const isSdNegeri = /^(?:sd\s+negeri|sdn)\b/i.test(name);
  const isSmpNegeri = /^smp\s+negeri\b/i.test(name);
  if (regionalRole === 'ADMIN_KECAMATAN') return isNegeri && isSdNegeri;
  if (regionalRole === 'ADMIN_KABUPATEN') return isNegeri && (isSdNegeri || isSmpNegeri);
  return true;
}

function compareSchoolMasterOrder(a, b) {
  const aRawRow = a && a.source_row;
  const bRawRow = b && b.source_row;
  const aRow = Number(aRawRow);
  const bRow = Number(bRawRow);
  const aHasRow = aRawRow !== null && aRawRow !== undefined && aRawRow !== '' && Number.isFinite(aRow);
  const bHasRow = bRawRow !== null && bRawRow !== undefined && bRawRow !== '' && Number.isFinite(bRow);
  if (aHasRow && bHasRow && aRow !== bRow) return aRow - bRow;
  if (aHasRow !== bHasRow) return aHasRow ? -1 : 1;
  return String(a && a.nama_sekolah || '').localeCompare(String(b && b.nama_sekolah || ''), 'id-ID');
}

/* Sekolah dalam scope admin wilayah. kecamatanId menang jika keduanya diisi. */
async function listSchoolsInScope({ kecamatanId, kabupatenId, regionalRole } = {}) {
  const select = 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,source_row,kecamatan(id,nama,nama_normalized,kabupaten_id)';
  const order = 'source_row.asc,nama_sekolah.asc';
  const limit = '2000';
  let rows = [];
  if (kecamatanId) {
    rows = await request('schools', { select, kecamatan_id: `eq.${String(kecamatanId).trim()}`, order, limit });
  } else if (kabupatenId) {
    const kecamatan = await request('kecamatan', { select: 'id', kabupaten_id: `eq.${String(kabupatenId).trim()}`, limit: '1000' });
    const ids = [...new Set((Array.isArray(kecamatan) ? kecamatan : []).map(k => String(k.id || '').trim()).filter(Boolean))];
    // Keep Kabupaten-wide school lookup bounded instead of building one large `in.(...)` URL.
    for (let offset = 0; offset < ids.length; offset += 100) {
      const batch = ids.slice(offset, offset + 100);
      const batchRows = await request('schools', { select, kecamatan_id: `in.(${batch.join(',')})`, order, limit });
      if (Array.isArray(batchRows)) rows.push(...batchRows);
    }
  } else {
    rows = await request('schools', { select, order, limit });
  }
  return (Array.isArray(rows) ? rows : [])
    .filter(s => schoolAllowedForRegionalRole(s, regionalRole))
    .sort(compareSchoolMasterOrder);
}

/* Rekap ringkas wilayah: jumlah sekolah per kecamatan (atau per kabupaten untuk SUPER_ADMIN).
 * regionalRole wajib diteruskan agar hitungan mengikuti aturan jenjang regional. */
async function getRegionalSummary({ kecamatanId, kabupatenId, regionalRole } = {}) {
  if (kecamatanId) {
    const [kRows, schoolList] = await Promise.all([
      request('kecamatan', { select: 'id,nama,kabupaten_id', id: `eq.${String(kecamatanId).trim()}`, limit: '1' }),
      listSchoolsInScope({ kecamatanId, regionalRole })
    ]);
    const k = Array.isArray(kRows) ? kRows[0] : null;
    const count = Array.isArray(schoolList) ? schoolList.length : 0;
    return {
      scope: { kecamatanId },
      totalSchools: count,
      kecamatan: k ? [{ id: k.id, nama: k.nama, schoolCount: count }] : []
    };
  }
  if (kabupatenId) {
    const kecamatan = await request('kecamatan', { select: 'id,nama,kabupaten_id', kabupaten_id: `eq.${String(kabupatenId).trim()}`, order: 'nama.asc', limit: '1000' });
    const kecList = Array.isArray(kecamatan) ? kecamatan : [];
    const schoolList = await listSchoolsInScope({ kabupatenId, regionalRole });
    const perKec = kecList.map(k => ({
      id: k.id,
      nama: k.nama,
      schoolCount: schoolList.filter(s => String(s.kecamatan_id) === String(k.id)).length
    }));
    return { scope: { kabupatenId }, totalSchools: schoolList.length, kecamatan: perKec };
  }
  const kabupaten = await request('kabupaten', { select: 'id,nama', order: 'nama.asc', limit: '500' });
  const kabList = Array.isArray(kabupaten) ? kabupaten : [];
  const perKab = [];
  let total = 0;
  for (const kb of kabList) {
    const schools = await listSchoolsInScope({ kabupatenId: kb.id, regionalRole });
    const count = Array.isArray(schools) ? schools.length : 0;
    total += count;
    perKab.push({ id: kb.id, nama: kb.nama, schoolCount: count });
  }
  return { scope: { all: true }, totalSchools: total, kabupaten: perKab };
}

async function createGoogleSchoolUser({ email, school }) {
  if (!email || !school || !school.id) throw new Error('Email Google atau sekolah Supabase tidak lengkap.');
  const existingBySchool = await getSchoolUserBySchoolId(school.id);
  if (existingBySchool) {
    if (String(existingBySchool.username).toLocaleLowerCase('id-ID') !== String(email).toLocaleLowerCase('id-ID')) {
      const error = new Error('Sekolah ini sudah memiliki akun Google lain.');
      error.code = 'SCHOOL_ACCOUNT_EXISTS';
      throw error;
    }
    return { user: existingBySchool, created: false };
  }
  const existingByEmail = await getUserByUsername(email);
  if (existingByEmail) {
    const error = new Error('Email Google ini sudah terhubung ke akun sekolah lain.');
    error.code = 'GOOGLE_EMAIL_EXISTS';
    throw error;
  }
  const created = await request('users', {}, {
    method: 'POST',
    body: {
      username: String(email).trim(),
      password_hash: null,
      role: 'SEKOLAH',
      school_id: school.id,
      active: true
    },
    prefer: 'return=representation'
  });
  const user = Array.isArray(created) ? created[0] : created;
  if (!user) throw new Error('Supabase tidak mengembalikan akun sekolah baru.');
  return { user, created: true };
}

async function request(pathname, searchParams = {}, options = {}) {
  assertConfigured();
  const url = new URL(`/rest/v1/${pathname}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(searchParams)) url.searchParams.set(key, value);
  const headers = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    // Kunci format baru (sb_secret_...) bukan JWT; mengirimnya di Authorization
    // membuat PostgREST membalas 401 Invalid API key. Untuk kunci JWT tetap dikirim.
    ...(String(SUPABASE_SERVICE_ROLE_KEY).startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` } : {}),
    Accept: 'application/json',
    ...(options.prefer ? { Prefer: options.prefer } : {}),
    ...(options.body ? { 'Content-Type': 'application/json' } : {})
  };
  const response = await fetch(url, { method: options.method || 'GET', headers, body: options.body ? JSON.stringify(options.body) : undefined });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase REST ${response.status}: ${body.slice(0, 180)}`);
  const parsed = body ? JSON.parse(body) : null;
  // withResponse dipakai lapisan paginasi: ia perlu membaca header `content-range`
  // untuk mengetahui jumlah baris resmi dari server.
  if (options.withResponse) return { data: parsed, response };
  return parsed;
}

/* ---------------------------------------------------------------------------
 * Pembacaan berhalaman untuk tabel baris (bku/bhp).
 *
 * Kenapa ada: server API membatasi jumlah baris per permintaan — terukur 1000
 * baris (`content-range 0-999/1004`). Sebelum lapisan ini ada, setiap pembacaan
 * baris memakai `limit: '10000'` tanpa paginasi, sehingga baris ke-1001 dan
 * seterusnya terpotong DIAM-DIAM: tabel tetap tampil normal, sementara engine
 * sheet turunan dan unduhan kehilangan baris tanpa error apa pun. Terbukti pada
 * BKU SD NEGERI MITRABAKTI: 1004 baris di database, yang terbaca hanya 1000
 * (audit 2026-09-14, bagian 28 `docs/audit/AUDIT-GABUNGAN.md`).
 *
 * Aturan yang dipakai supaya tetap benar walau batas server berubah:
 * 1) ukuran halaman <= batas server;
 * 2) maju sebesar JUMLAH BARIS YANG BENAR-BENAR DITERIMA, bukan ukuran halaman,
 *    supaya offset tidak melompati baris ketika halaman dipotong server;
 * 3) berhenti saat halaman kosong atau saat jumlah terkumpul sudah mencapai
 *    hitungan resmi server;
 * 4) jumlah terkumpul dibandingkan dengan hitungan resmi server; kalau tidak
 *    cocok (mis. dataset diganti Sinkron di tengah pembacaan), dibaca ulang
 *    sekali dan dicatat di log supaya tidak ada lagi kehilangan baris yang senyap.
 *
 * Ukuran halaman 1000 hanya menentukan BANYAKNYA permintaan, bukan jumlah
 * maksimum baris yang bisa dibaca.
 * ------------------------------------------------------------------------- */
const REST_PAGE_SIZE = 1000;
const REST_MAX_PAGES = 200;
const REST_MAX_ROWS = 50000;

function countFromContentRange(response) {
  const raw = response && response.headers && typeof response.headers.get === 'function'
    ? response.headers.get('content-range') || ''
    : '';
  const total = raw.includes('/') ? raw.split('/')[1] : '';
  const parsed = Number.parseInt(total, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

async function readRowPages(table, searchParams) {
  const rows = [];
  let total = null;
  let offset = 0;
  for (let guard = 0; guard < REST_MAX_PAGES; guard += 1) {
    const first = offset === 0;
    const result = await request(
      table,
      { ...searchParams, limit: String(REST_PAGE_SIZE), offset: String(offset) },
      first ? { prefer: 'count=exact', withResponse: true } : { withResponse: true }
    );
    if (first) total = countFromContentRange(result.response);
    const page = Array.isArray(result.data) ? result.data : [];
    if (!page.length) break;
    rows.push(...page);
    offset += page.length;
    if (total != null && rows.length >= total) break;
    // Server tidak melaporkan total: halaman yang lebih pendek dari yang diminta
    // berarti sudah habis. Jalur normal tetap dijaga oleh perbandingan `total`.
    if (total == null && page.length < REST_PAGE_SIZE) break;
    if (rows.length >= REST_MAX_ROWS) {
      console.warn(`[supabase] plafon ${REST_MAX_ROWS} baris tercapai saat membaca ${table}; sisa baris tidak dibaca.`);
      break;
    }
  }
  return { rows, total };
}

async function requestAllRows(table, searchParams = {}) {
  const first = await readRowPages(table, searchParams);
  if (first.total == null || first.rows.length === first.total) return first.rows;
  // Jumlah tidak cocok: kemungkinan dataset diganti Sinkron di tengah pembacaan
  // berhalaman. Baca ulang sekali supaya hasilnya konsisten.
  console.warn(`[supabase] pembacaan ${table} tidak konsisten (${first.rows.length} dari ${first.total} baris); dibaca ulang.`);
  const second = await readRowPages(table, searchParams);
  if (second.total == null || second.rows.length === second.total) return second.rows;
  console.error(`[supabase] pembacaan ${table} tetap tidak lengkap setelah dibaca ulang: ${second.rows.length} dari ${second.total} baris.`);
  return second.rows;
}

async function createEmailResetRequest({ school, targetUserId, legacySheetRow, newEmail, kepalaSekolah, nipKepala, bendahara, nipBendahara }) {
  const created = await request('email_reset_requests', {}, {
    method: 'POST',
    body: {
      school_id: school.id,
      npsn: school.npsn,
      kecamatan_id: school.kecamatan_id,
      kabupaten_id: school.kabupaten && school.kabupaten.id,
      target_user_id: targetUserId || null,
      legacy_sheet_row: legacySheetRow || null,
      new_email: String(newEmail).trim(),
      nama_kepala: String(kepalaSekolah || '').trim(),
      nip_kepala: String(nipKepala || '').trim(),
      nama_bendahara: String(bendahara || '').trim(),
      nip_bendahara: String(nipBendahara || '').trim()
    },
    prefer: 'return=representation'
  });
  return Array.isArray(created) ? created[0] || null : created;
}

async function getPendingEmailResetBySchool(schoolId) {
  const rows = await request('email_reset_requests', {
    select: 'id,status,school_id,created_at', school_id: `eq.${schoolId}`, status: 'eq.PENDING', limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function listEmailResetRequests({ kecamatanId, kabupatenId, status = 'PENDING' } = {}) {
  const filters = { select: 'id,school_id,npsn,kecamatan_id,kabupaten_id,target_user_id,legacy_sheet_row,new_email,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara,status,created_at,reviewed_at,review_note', status: `eq.${status}`, order: 'created_at.desc', limit: '200' };
  if (kecamatanId) filters.kecamatan_id = `eq.${kecamatanId}`;
  if (kabupatenId) filters.kabupaten_id = `eq.${kabupatenId}`;
  const rows = await request('email_reset_requests', filters);
  return Array.isArray(rows) ? rows : [];
}

async function getEmailResetRequestById(requestId) {
  const rows = await request('email_reset_requests', {
    select: 'id,school_id,npsn,kecamatan_id,kabupaten_id,target_user_id,legacy_sheet_row,new_email,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara,status,created_at,reviewed_at,review_note',
    id: `eq.${String(requestId || '').trim()}`, limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function updateEmailResetRequest(requestId, values) {
  const rows = await request('email_reset_requests', { id: `eq.${String(requestId || '').trim()}` }, {
    method: 'PATCH', body: values, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateSupabaseUserEmail(userId, newEmail) {
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body: { username: String(newEmail).trim(), updated_at: new Date().toISOString() }, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateAdminCredentials(userId, { passwordHash, googleEmail, username, mustChangePassword }) {
  const body = { updated_at: new Date().toISOString() };
  if (passwordHash !== undefined) body.password_hash = passwordHash;
  if (googleEmail !== undefined) body.google_email = googleEmail;
  if (username !== undefined) body.username = username;
  if (mustChangePassword !== undefined) body.must_change_password = mustChangePassword;
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateSupabaseUserIdentity(userId, { username, googleEmail }) {
  const body = { updated_at: new Date().toISOString() };
  if (username !== undefined) body.username = username;
  if (googleEmail !== undefined) body.google_email = googleEmail;
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function createAuditLog({ actorUserId, action, entityType, entityId, schoolId, metadata = {} }) {
  return request('audit_log', {}, {
    method: 'POST', body: {
      actor_user_id: actorUserId || null,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      school_id: schoolId || null,
      metadata
    }, prefer: 'return=representation'
  });
}

async function approveEmailResetRequest(requestId, reviewerId) {
  return request('rpc/approve_email_reset_request', {}, { method: 'POST', body: { p_request_id: requestId, p_reviewer_id: reviewerId }, prefer: 'return=representation' });
}

async function rejectEmailResetRequest(requestId, reviewerId, note) {
  return request('rpc/reject_email_reset_request', {}, { method: 'POST', body: { p_request_id: requestId, p_reviewer_id: reviewerId, p_note: note || null }, prefer: 'return=representation' });
}

module.exports = {
  configured,
  // Dipakai skrip migrasi desktop (scripts/ekspor-supabase.js) untuk membaca
  // seluruh baris dengan paginasi. Tidak mengubah perilaku aplikasi.
  requestAllRows,
  readRowPages,
  host,
  consumeLifetimeQuota,
  getOrCreatePeriod,
  listPeriods,
  getActiveAdminPeriod,
  setActiveAdminPeriod,
  getTransactionDataset,
  getSchoolTransactionPayload,
  getSchoolArkasDataset,
  replaceSchoolArkasDataset,
  listDatasetHistory,
  deleteDatasetHistory,
  forwardArkasDatasets,
  validateArkasDatasets,
  replaceTransactionDataset,
  getPilotSummary,
  listRegionalTransactionPayloads,
  forwardRegionalTransactionDatasets,
  validateForwardedRegionalDatasets,
  getSchoolByNpsn,
  getSchoolById,
  getSchoolUserBySchoolId,
  getUserByUsername,
  getUserByGoogleEmail,
  getRegionNames,
  listSchoolsInScope,
  schoolAllowedForRegionalRole,
  getRegionalSummary,
  createGoogleSchoolUser,
  createEmailResetRequest,
  getPendingEmailResetBySchool,
  listEmailResetRequests,
  getEmailResetRequestById,
  updateEmailResetRequest,
  updateSupabaseUserEmail,
  createAuditLog,
  approveEmailResetRequest,
  rejectEmailResetRequest,
  updateAdminCredentials,
  updateSupabaseUserIdentity,
  request
};

'use strict';

/*
 * Uji lapisan pembacaan berhalaman di lib/supabase.js.
 *
 * Server tiruan di bawah meniru perilaku server REST yang sebenarnya:
 * - setiap permintaan dipotong `cap` baris, walau `limit` yang diminta lebih besar;
 * - header `content-range` melaporkan TOTAL baris yang cocok filter, bukan jumlah
 *   baris yang dikirim pada halaman itu.
 *
 * Yang diuji adalah aturan paginasi, terutama kasus yang paling gampang salah:
 * ukuran halaman lebih besar dari batas server, jumlah baris kelipatan pas, dan
 * dataset yang berubah di tengah pembacaan.
 */

const assert = require('assert');
process.env.SUPABASE_URL = 'https://pagination.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role';

const DATASET = { id: 'ds-1', school_id: 'sch-1', periode_id: 'per-1', dataset_type: 'BKU', status: 'SYNCED', metadata: {} };

/* Membangun server tiruan: `cap` = batas baris per permintaan, `total` = isi dataset. */
function useServer({ cap, total, driftFirstPass = null }) {
  const state = { pass: 0, rowRequests: [], datasetRequests: 0 };
  global.fetch = async (url, options = {}) => {
    // Server hanya melaporkan jumlah resmi (`content-range: a-b/TOTAL`) bila
    // permintaannya membawa `Prefer: count=exact`. Sifat ini disengaja: kalau
    // `request()` berhenti meneruskan opsi `prefer`, total menjadi tidak diketahui
    // dan uji kasus "batas server lebih kecil dari ukuran halaman" akan GAGAL —
    // jadi uji ini sekaligus menjaga penerusan header tersebut.
    const preferRaw = (options.headers && (options.headers.Prefer || options.headers.prefer)) || '';
    const wantsCount = /count=exact/i.test(String(preferRaw));
    const parsed = new URL(url);
    const table = parsed.pathname.replace(/^\/rest\/v1\//, '');
    if (table === 'transaction_datasets') {
      state.datasetRequests += 1;
      const body = [DATASET];
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(body),
        headers: { get: () => `0-0/1` }
      };
    }
    const offset = Number.parseInt(parsed.searchParams.get('offset') || '0', 10);
    const limit = Number.parseInt(parsed.searchParams.get('limit') || '1000', 10);
    state.rowRequests.push({ offset, limit });
    if (offset === 0) state.pass += 1;
    const effective = Math.min(limit, cap);
    const available = (driftFirstPass != null && state.pass === 1) ? driftFirstPass : total;
    const body = [];
    for (let i = offset; i < Math.min(offset + effective, available); i += 1) {
      body.push({ id: `row-${i + 1}`, source_row: i + 1, tanggal: '2026-01-01' });
    }
    return {
      ok: true,
      status: 206,
      text: async () => JSON.stringify(body),
      // Hitungan resmi server selalu memakai total dataset sebenarnya, sedangkan
      // baris yang benar-benar terkirim bisa lebih sedikit bila data berubah di
      // tengah pembacaan. Ketidakcocokan inilah yang harus terdeteksi.
      headers: { get: (name) => (String(name).toLowerCase() === 'content-range' ? `${offset}-${offset + body.length - 1}/${wantsCount ? total : '*'}` : null) }
    };
  };
  return state;
}

const { getTransactionDataset } = require('../lib/supabase');

async function readAll() {
  const dataset = await getTransactionDataset({ schoolId: 'sch-1', periodeId: 'per-1', datasetType: 'BKU', includeRows: true });
  return dataset.rows;
}

function assertContiguous(rows, expected) {
  assert.strictEqual(rows.length, expected, `jumlah baris harus ${expected}, dapat ${rows.length}`);
  rows.forEach((row, index) => assert.strictEqual(row.source_row, index + 1, `baris ke-${index + 1} harus source_row ${index + 1}, dapat ${row.source_row}`));
}

(async () => {
  // 1. Kasus laporan pemilik: 1004 baris, batas server 1000.
  useServer({ cap: 1000, total: 1004 });
  assertContiguous(await readAll(), 1004);

  // 2. Lebih dari 1500 baris: 1500 baris dengan batas 1000.
  let state = useServer({ cap: 1000, total: 1500 });
  assertContiguous(await readAll(), 1500);
  assert.strictEqual(state.rowRequests.length, 2, '1500 baris dengan halaman 1000 harus 2 permintaan');
  assert.deepStrictEqual(state.rowRequests.map(r => r.offset), [0, 1000], 'offset harus maju sebesar baris yang diterima');

  // 3. 5000 baris: tetap lengkap, jumlah permintaan menyesuaikan.
  state = useServer({ cap: 1000, total: 5000 });
  assertContiguous(await readAll(), 5000);
  assert.strictEqual(state.rowRequests.length, 5, '5000 baris harus 5 permintaan');

  // 4. Batas server LEBIH KECIL dari ukuran halaman (300 < 1000):
  //    pembacaan harus tetap lengkap dan offset maju sebesar baris yang diterima,
  //    bukan sebesar ukuran halaman.
  state = useServer({ cap: 300, total: 1500 });
  assertContiguous(await readAll(), 1500);
  assert.ok(state.rowRequests.every((r, i) => i === 0 || r.offset === i * 300), 'offset harus maju 300, bukan 1000');

  // 5. Kelipatan pas (1000 baris, halaman 1000): tidak boleh ada permintaan sia-sia.
  state = useServer({ cap: 1000, total: 1000 });
  assertContiguous(await readAll(), 1000);
  assert.strictEqual(state.rowRequests.length, 1, 'jumlah pas harus berhenti lewat hitungan resmi server, bukan permintaan kosong');

  // 6. Dataset kosong: satu permintaan, nol baris, tidak menggantung.
  state = useServer({ cap: 1000, total: 0 });
  assert.strictEqual((await readAll()).length, 0);
  assert.strictEqual(state.rowRequests.length, 1, 'dataset kosong harus berhenti setelah satu permintaan');

  // 7. Dataset berubah di tengah pembacaan: hasil pertama tidak konsisten,
  //    harus dibaca ulang sekali dan berakhir lengkap + ada peringatan di log.
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (message) => warnings.push(String(message));
  try {
    state = useServer({ cap: 1000, total: 1500, driftFirstPass: 1000 });
    assertContiguous(await readAll(), 1500);
  } finally {
    console.warn = originalWarn;
  }
  assert.strictEqual(state.pass, 2, 'harus ada dua kali pembacaan penuh');
  assert.ok(warnings.some(w => w.includes('tidak konsisten')), 'ketidakcocokan jumlah harus tercatat di log');

  console.log('Supabase REST pagination tests: PASS');
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});

const fs = require('fs');
const dir = 'D:\\tes\\docs\\tests\\evidence\\perbandingan-tabel-2026-09-13\\';
const cur = JSON.parse(fs.readFileSync(dir + 'admin-kecamatan__tabel-1920.json', 'utf8'));
const pre = JSON.parse(fs.readFileSync(dir + 'admin-kecamatan__tabel-1920__presweep.json', 'utf8'));

const preByMod = {};
for (const r of (pre.results || pre)) if (r && r.module) preByMod[r.module] = r;

// dedupe: keep LAST occurrence per module
const map = new Map();
for (const r of cur.results) map.set(r.module, r);

// supplement: where current run had no data but pre-sweep had rows, attach earlier reading
for (const [mod, r] of map.entries()) {
  const p = preByMod[mod];
  if (!p) continue;
  const curRows = r.tbody_tr_rendered || 0;
  const preRows = p.tbody_tr_rendered || 0;
  if (p.table_found && preRows > curRows) {
    r.earlier_measurement = {
      note: 'Pengukuran lain pada sesi yang sama (state app sebelum reload halaman, iw 1920) saat modul ini berhasil memuat data',
      table_selector: p.table_selector,
      table_layout: p.table_layout,
      header_titles_first_row: p.header_titles_first_row,
      header_titles_all_rows: p.header_titles_all_rows,
      col_count_max_expanded: p.col_count_max_expanded,
      column_widths_px: p.column_widths_px,
      table_rect_width: p.table_rect_width,
      table_scrollWidth: p.table_scrollWidth,
      wrapper_selector: p.wrapper_selector,
      wrapper_clientWidth: p.wrapper_clientWidth,
      wrapper_scrollWidth: p.wrapper_scrollWidth,
      wrapper_needs_h_scroll: p.wrapper_needs_h_scroll,
      widest_column: p.widest_column,
      row_count_text: p.row_count_text,
      tbody_tr_rendered: p.tbody_tr_rendered,
      iw: p.iw
    };
  }
}

// add modules that only had no-visible-table readings in pre-sweep
for (const mod of ['barekon', 'sptjm']) {
  if (map.has(mod)) continue;
  const p = preByMod[mod];
  if (p) map.set(mod, p);
}

cur.account = 'ADMIN KECAMATAN Purwadadi';
cur.viewport_width = 1920;
cur.note_flakiness = 'Server lokal kadang mengembalikan 502 pada /api/admin/region/editor-dataset dan beberapa modul tertahan pada status "Memuat ...", sehingga beberapa modul sempat terbaca kosong lalu terisi pada percobaan berikutnya.';
cur.results = Array.from(map.values());
fs.writeFileSync(dir + 'admin-kecamatan__tabel-1920.json', JSON.stringify(cur, null, 1), 'utf8');
console.log('modules:', cur.results.map(r => r.module + ':' + (r.tbody_tr_rendered === undefined ? 'n/a' : r.tbody_tr_rendered) + (r.table_found === false ? '(noTable)' : '')).join(', '));

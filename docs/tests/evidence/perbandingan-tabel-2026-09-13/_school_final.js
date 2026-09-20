(() => {
  const res = window.__SCHOOL_RESULTS || [];
  const order = ['bku','bhp','arkas','pajak','rekap','ro','belanja','barekon','lam','sptjm'];
  const byMod = {};
  for (const r of res) byMod[r.module] = r;
  const raw = order.map(m => byMod[m]).filter(Boolean);
  const keep = ['module','label','iw','ih','url','ready','waited_ms','status_note','thead_header_cells','table_found','table_selector','table_id','table_layout','table_inline_width','table_css_width','table_class','header_titles_all_rows','header_titles_first_row','col_count_first_header_row','col_count_expanded_first_header_row','col_count_max_expanded','col_count_first_body_row','column_widths_px','table_scrollWidth','table_rect_width','table_offsetWidth','wrapper_selector','wrapper_id','wrapper_class','wrapper_note','wrapper_clientWidth','wrapper_scrollWidth','wrapper_needs_h_scroll','wrapper_overflow_x','doc_clientWidth','doc_scrollWidth','widest_column','sticky_columns_count','frozen_left_columns','row_count_text','tbody_tr_rendered','fixed_width_columns_count','fixed_width_columns_distinct_count','fixed_width_columns_distinct','fixed_width_columns_note','active_nav','visible_panel','table_had_rows','note','diagnostics'];
  const results = raw.map(r => {
    const o = {};
    for (const k of keep) if (k in r) o[k] = r[k];
    if (!o.status_note) {
      const fr = (r.header_titles_all_rows && r.header_titles_all_rows[0]) || [];
      o.status_note = fr.join(' ').slice(0, 200);
    }
    return o;
  });
  const mism = results.filter(r => Array.isArray(r.active_nav) && r.active_nav.length && r.active_nav.indexOf(r.module) === -1).map(r => r.module + ' -> ' + r.active_nav.join('|'));
  const out = {
    account: 'SEKOLAH SD NEGERI KORANJI (NPSN 20232932) Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat',
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight,
    captured_at: new Date().toISOString(),
    nav_items: window.__SCHOOL_NAV,
    note_flakiness: 'Server lokal kadang mengembalikan 502 pada /api/admin/region/editor-dataset; beberapa modul sempat tertahan pada status "Memuat ...". Tab PAJAK: pembacaan pertama (table_rect_width 3409.063, tbody 93) tidak stabil dan sudah DIGANTI pembacaan stabil table_rect_width 3913.25. Panggilan pengukuran batch pertama timeout di CDP tetapi skripnya terus jalan di halaman dan sempat menggeser tab; semua angka final diambil ulang satu per satu dengan verifikasi .nav-item.active == module.',
    validation: { collected: res.length, expected: order.length, mismatched_active_nav: mism },
    results: results
  };
  return out;
})()

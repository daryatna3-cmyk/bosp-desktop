(() => {
  const all = window.__ALL || [];
  const trim = (r) => {
    if (!r) return r;
    const o = {};
    const keep = ['module','label','iw','ih','url','ready','waited_ms','status_note','thead_header_cells','table_found','table_selector','table_id','table_layout','table_inline_width','table_css_width','header_titles_all_rows','col_count_first_header_row','col_count_max_expanded','col_count_first_body_row','column_widths_px','table_scrollWidth','table_rect_width','table_offsetWidth','wrapper_selector','wrapper_id','wrapper_note','wrapper_clientWidth','wrapper_scrollWidth','wrapper_needs_h_scroll','wrapper_overflow_x','doc_clientWidth','doc_scrollWidth','widest_column','sticky_columns_count','frozen_left_columns','row_count_text','tbody_tr_rendered','tbody_first_rows_texts','note','error','diagnostics'];
    for (const k of keep) if (k in r) o[k] = r[k];
    if (r.fixed_width_columns) {
      o.fixed_width_columns_count = r.fixed_width_columns_count;
      const seen = [];
      const uniq = [];
      for (const f of r.fixed_width_columns) {
        const key = f.kind + '|' + f.width + '|' + (f.text || '');
        if (seen.indexOf(key) === -1) { seen.push(key); uniq.push(f); }
      }
      o.fixed_width_columns_distinct_count = uniq.length;
      o.fixed_width_columns_distinct = uniq.slice(0, 60);
      o.fixed_width_columns_note = r.fixed_width_columns.length > 60 ? 'daftar dipangkas pada ekspor (nilai unik maks 60 entri; hitungan penuh di fixed_width_columns_count)' : null;
    }
    return o;
  };
  return {
    account: window.__ACCOUNT || null,
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight,
    captured_at: new Date().toISOString(),
    nav_items: window.__NAVITEMS || null,
    results: all.map(trim)
  };
})()

const fs = require('fs');
const p = process.argv[2];
const d = JSON.parse(fs.readFileSync(p, 'utf8'));
const results = d.results || d;
console.log('iw=' + d.iw);
for (const r of results) {
  if (!r.table_found) { console.log(`\n== ${r.module} (${r.label}) NO TABLE rows=${r.tbody_tr_rendered} rc=${r.row_count_text} waited=${r.waited_ms} | tables_in_dom=${r.diagnostics ? r.diagnostics.tables_in_dom.length : '?'}`); continue; }
  console.log(`\n== ${r.module} (${r.label}) sel=${r.table_selector} layout=${r.table_layout} cols=${r.col_count_max_expanded} rows_rendered=${r.tbody_tr_rendered} rowcount="${r.row_count_text}" waited=${r.waited_ms}`);
  console.log('   widths=' + JSON.stringify(r.column_widths_px));
  console.log('   sum_widths=' + Math.round(r.column_widths_px.reduce((a,b)=>a+b,0)*1000)/1000 + ' tableRect=' + r.table_rect_width + ' tableScrollW=' + r.table_scrollWidth + ' inlineW=' + r.table_inline_width);
  console.log('   wrapper=' + r.wrapper_selector + ' client=' + r.wrapper_clientWidth + ' scroll=' + r.wrapper_scrollWidth + ' needH=' + r.wrapper_needs_h_scroll + ' overflowX=' + r.wrapper_overflow_x);
  console.log('   widest=' + JSON.stringify(r.widest_column) + ' fixedN=' + r.fixed_width_columns_count + ' fixed=' + JSON.stringify(r.fixed_width_columns));
  console.log('   stickyN=' + r.sticky_columns_count + ' frozenLeft=' + JSON.stringify(r.frozen_left_columns));
  console.log('   titles=' + JSON.stringify(r.header_titles_first_row));
}

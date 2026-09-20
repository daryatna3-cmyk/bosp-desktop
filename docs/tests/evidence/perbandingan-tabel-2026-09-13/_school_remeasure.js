(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const cssPath = (el) => { if (!el) return null; if (el.id) return '#' + el.id; let s = el.tagName.toLowerCase(); if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).join('.'); return s; };
  if (!window.__SCHOOL_RESULTS) window.__SCHOOL_RESULTS = [];
  function visibleTable() {
    const t = Array.from(document.querySelectorAll('table')).filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; });
    if (!t.length) return null;
    let best = null, s = -1;
    for (const x of t) { const rows = x.querySelectorAll('tbody tr').length; const w = x.getBoundingClientRect().width; const sc = rows * 100000 + w; if (sc > s) { s = sc; best = x; } }
    return best;
  }
  function findScroller(table) { let el = table.parentElement; while (el && el !== document.body) { const cs = getComputedStyle(el); if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflow === 'auto' || cs.overflow === 'scroll') return el; el = el.parentElement; } return null; }
  const btn = document.querySelector('.nav-item.active');
  const mod = btn ? btn.getAttribute('data-module') : null;
  const label = btn ? (btn.innerText || '').trim().replace(/\s+/g, ' ') : null;
  // ensure stable: wait for a visible table with rows
  const t0 = Date.now();
  let ok = false;
  while (Date.now() - t0 < 10000) { await sleep(400); const t = visibleTable(); if (t && t.querySelector('tbody tr')) { ok = true; break; } }
  await sleep(1500);
  const table = visibleTable();
  const act = Array.from(document.querySelectorAll('.nav-item.active')).map(b => b.getAttribute('data-module'));
  const visPanel = Array.from(document.querySelectorAll('[id^="panel-"]')).filter(p => p.getBoundingClientRect().width > 0).map(p => p.id);
  const out = { module: mod, label, iw: window.innerWidth, ih: window.innerHeight, url: location.href, ready: !!ok, table_found: !!table, status_note: null, waited_ms: Date.now() - t0, active_nav: act, visible_panel: visPanel };
  if (!table) { out.note = 'tidak ada tabel terlihat'; out.diagnostics = { tables_in_dom: Array.from(document.querySelectorAll('table')).map(t => ({ selector: cssPath(t), display: getComputedStyle(t).display, w: Math.round(t.getBoundingClientRect().width), tr: t.querySelectorAll('tr').length })), main_text_head: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 400) }; }
  else {
    const cs = getComputedStyle(table);
    out.table_selector = cssPath(table); out.table_id = table.id || null; out.table_layout = cs.tableLayout;
    out.table_inline_width = table.style.width || null; out.table_css_width = cs.width; out.table_class = table.className || null;
    const headerRows = Array.from(table.querySelectorAll('thead tr'));
    if (!headerRows.length) { const first = table.querySelector('tr'); if (first) headerRows.push(first); }
    out.header_rows = headerRows.map(tr => Array.from(tr.children).map(c => ({ tag: c.tagName.toLowerCase(), text: (c.innerText || c.textContent || '').trim().replace(/\s+/g, ' '), colspan: c.colSpan || 1, rowspan: c.rowSpan || 1, inline_width: c.style && c.style.width ? c.style.width : null, rect_width: Math.round(c.getBoundingClientRect().width * 1000) / 1000, left: Math.round(c.getBoundingClientRect().left * 1000) / 1000, position: getComputedStyle(c).position })));
    const exp = out.header_rows.map(r => r.reduce((a, c) => a + (c.colspan || 1), 0));
    out.col_count_first_header_row = out.header_rows.length ? out.header_rows[0].length : 0;
    out.col_count_expanded_first_header_row = exp.length ? exp[0] : 0;
    out.col_count_max_expanded = exp.length ? Math.max(...exp) : 0;
    const br = table.querySelector('tbody tr'); out.col_count_first_body_row = br ? br.children.length : 0;
    out.header_titles_first_row = out.header_rows.length ? out.header_rows[0].map(c => c.text) : [];
    out.header_titles_all_rows = out.header_rows.map(r => r.map(c => c.text));
    const fixed = [];
    table.querySelectorAll('col').forEach(c => { const w = (c.style && c.style.width) || c.getAttribute('width') || null; if (w) fixed.push({ kind: 'col', width: w, index: Array.from(c.parentNode.children).indexOf(c) }); });
    table.querySelectorAll('th,td').forEach(c => { if (c.style && c.style.width) fixed.push({ kind: c.tagName.toLowerCase(), text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), width: c.style.width }); });
    out.fixed_width_columns = fixed; out.fixed_width_columns_count = fixed.length;
    out.column_widths_px = out.header_rows.length ? out.header_rows[0].map(c => c.rect_width) : [];
    out.table_scrollWidth = table.scrollWidth; out.table_rect_width = Math.round(table.getBoundingClientRect().width * 1000) / 1000; out.table_offsetWidth = table.offsetWidth;
    const sc = findScroller(table);
    if (sc) { out.wrapper_selector = cssPath(sc); out.wrapper_id = sc.id || null; out.wrapper_class = sc.className || null; out.wrapper_clientWidth = sc.clientWidth; out.wrapper_scrollWidth = sc.scrollWidth; out.wrapper_needs_h_scroll = sc.scrollWidth > sc.clientWidth; out.wrapper_overflow_x = getComputedStyle(sc).overflowX; }
    else { out.wrapper_selector = null; out.wrapper_note = 'tidak ditemukan wadah overflow-x auto/scroll'; out.wrapper_clientWidth = document.documentElement.clientWidth; out.wrapper_scrollWidth = document.documentElement.scrollWidth; out.wrapper_needs_h_scroll = document.documentElement.scrollWidth > document.documentElement.clientWidth; }
    out.doc_clientWidth = document.documentElement.clientWidth; out.doc_scrollWidth = document.documentElement.scrollWidth;
    const ws = out.header_rows.length ? out.header_rows[0].map((c, i) => ({ text: c.text, w: c.rect_width, i })) : []; ws.sort((a, b) => b.w - a.w); out.widest_column = ws.length ? ws[0] : null;
    const sticky = [];
    table.querySelectorAll('th,td').forEach(c => { const p = getComputedStyle(c).position; if (p === 'sticky' || p === 'fixed') { const key = (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60) + '|' + c.className; if (!sticky.some(s => s.key === key)) sticky.push({ key, text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), tag: c.tagName.toLowerCase(), position: p, left: getComputedStyle(c).left, width: Math.round(c.getBoundingClientRect().width * 1000) / 1000 }); } });
    out.sticky_columns = sticky; out.sticky_columns_count = sticky.length;
    out.frozen_left_columns = sticky.filter(s => s.left && s.left !== 'auto').map(s => s.text);
    const rc = document.querySelector('#row-count'); out.row_count_text = rc ? (rc.innerText || rc.textContent || '').trim() : null;
    out.tbody_tr_rendered = table.querySelectorAll('tbody tr').length;
    out.tbody_first_rows_texts = Array.from(table.querySelectorAll('tbody tr')).slice(0, 3).map(tr => Array.from(tr.children).map(c => (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120)));
    out.thead_header_cells = table.querySelectorAll('thead th').length;
    out.table_had_rows = ok;
  }
  // trim
  const keep = ['module','label','iw','ih','url','ready','waited_ms','status_note','thead_header_cells','table_found','table_selector','table_id','table_layout','table_inline_width','table_css_width','table_class','header_titles_all_rows','header_titles_first_row','col_count_first_header_row','col_count_expanded_first_header_row','col_count_max_expanded','col_count_first_body_row','column_widths_px','table_scrollWidth','table_rect_width','table_offsetWidth','wrapper_selector','wrapper_id','wrapper_class','wrapper_note','wrapper_clientWidth','wrapper_scrollWidth','wrapper_needs_h_scroll','wrapper_overflow_x','doc_clientWidth','doc_scrollWidth','widest_column','sticky_columns_count','sticky_columns','frozen_left_columns','row_count_text','tbody_tr_rendered','tbody_first_rows_texts','visible_panel','active_nav','note','diagnostics','table_had_rows','fixed_width_columns_count','fixed_width_columns_distinct_count','fixed_width_columns_distinct','fixed_width_columns_note'];
  const o = {};
  for (const k of keep) if (k in out) o[k] = out[k];
  if (out.fixed_width_columns) {
    const seen = [], uniq = [];
    for (const f of out.fixed_width_columns) { const key = f.kind + '|' + f.width + '|' + (f.text || ''); if (seen.indexOf(key) === -1) { seen.push(key); uniq.push(f); } }
    o.fixed_width_columns_distinct_count = uniq.length; o.fixed_width_columns_distinct = uniq.slice(0, 60);
    o.fixed_width_columns_note = out.fixed_width_columns.length > 60 ? 'daftar dipangkas pada ekspor (nilai unik maks 60 entri; hitungan penuh di fixed_width_columns_count)' : null;
  }
  const at = window.__SCHOOL_RESULTS.findIndex(r => r.module === mod && !r.nav_found);
  if (at >= 0) window.__SCHOOL_RESULTS[at] = o; else window.__SCHOOL_RESULTS.push(o);
  return { module: mod, ready: o.ready, active_nav: o.active_nav, table_selector: o.table_selector, table_rect_width: o.table_rect_width, col_count_max_expanded: o.col_count_max_expanded, row_count_text: o.row_count_text, tbody_tr_rendered: o.tbody_tr_rendered, wrapper_needs_h_scroll: o.wrapper_needs_h_scroll, widest_column: o.widest_column, replaced_at: at, collected: window.__SCHOOL_RESULTS.length };
})()

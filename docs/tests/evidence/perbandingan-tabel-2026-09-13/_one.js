(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const CAP_MS = 15000;

  if (!window.__MODS) {
    window.__MODS = ['arkas','bku','bhp','pajak','rekap','ro','belanja','lam'];
    window.__ALL = [];
    window.__IDX = 0;
  }

  function visible(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return r.width > 0 && r.height > 0;
  }
  function pickTable() {
    const tables = Array.from(document.querySelectorAll('table')).filter(visible);
    if (!tables.length) return null;
    let best = null, bestScore = -1;
    for (const t of tables) {
      const rows = t.querySelectorAll('tbody tr').length;
      const w = t.getBoundingClientRect().width;
      const score = rows * 100000 + w;
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return best;
  }
  function cssPath(el) {
    if (el.id) return '#' + el.id;
    let s = el.tagName.toLowerCase();
    if (el.className && typeof el.className === 'string') s += '.' + String(el.className).trim().split(/\s+/).join('.');
    return s;
  }
  function findScroller(table) {
    let el = table.parentElement;
    while (el && el !== document.body) {
      const cs = getComputedStyle(el);
      if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflow === 'auto' || cs.overflow === 'scroll') return el;
      el = el.parentElement;
    }
    return null;
  }

  const mod = window.__MODS[window.__IDX];
  const btn = document.querySelector('.nav-item[data-module="' + mod + '"]');
  const res = { module: mod, iw: window.innerWidth, ih: window.innerHeight, url: location.href };
  if (btn) res.label = (btn.innerText || '').trim().replace(/\s+/g, ' ');
  if (!btn) {
    res.error = 'nav-item tidak ada';
    window.__ALL.push(res); window.__IDX++;
    return { done: window.__IDX >= window.__MODS.length, summary: res };
  }
  if (window.__NAVITEMS === undefined) {
    window.__NAVITEMS = Array.from(document.querySelectorAll('.nav-item')).map(b => ({ module: b.getAttribute('data-module'), label: (b.innerText || '').trim().replace(/\s+/g, ' ') }));
  }

  btn.click();
  const t0 = Date.now();
  let ready = false, rows = 0, note = '', hdrCells = 0;
  while (Date.now() - t0 < CAP_MS) {
    await sleep(300);
    const activeOk = !!document.querySelector('.nav-item[data-module="' + mod + '"].active');
    const t = pickTable();
    if (!t) { continue; }
    rows = t.querySelectorAll('tbody tr').length;
    const firstTr = t.querySelector('tbody tr');
    note = firstTr ? (firstTr.innerText || '').trim().replace(/\s+/g, ' ') : '';
    hdrCells = t.querySelectorAll('thead tr th, thead tr td').length;
    if (activeOk && (rows > 0 || (hdrCells > 0 && !/^Memuat/i.test(note)))) { ready = true; break; }
  }
  await sleep(500);
  res.waited_ms = Date.now() - t0;
  res.ready = ready;
  res.status_note = note.slice(0, 120);
  res.thead_header_cells = hdrCells;

  const table = pickTable();
  res.table_found = !!table;
  if (table) {
    const cs = getComputedStyle(table);
    res.table_selector = cssPath(table);
    res.table_id = table.id || null;
    res.table_layout = cs.tableLayout;
    res.table_inline_width = table.style.width || null;
    res.table_css_width = cs.width;

    const headerRows = Array.from(table.querySelectorAll('thead tr'));
    if (!headerRows.length) { const f = table.querySelector('tr'); if (f) headerRows.push(f); }
    res.header_rows = headerRows.map(tr => Array.from(tr.children).map(c => {
      const st = getComputedStyle(c); const r = c.getBoundingClientRect();
      return {
        tag: c.tagName.toLowerCase(),
        text: (c.innerText || c.textContent || '').trim().replace(/\s+/g, ' '),
        colspan: c.colSpan || 1, rowspan: c.rowSpan || 1,
        inline_width: c.style && c.style.width ? c.style.width : null,
        rect_width: Math.round(r.width * 1000) / 1000,
        left: Math.round(r.left * 1000) / 1000,
        position: st.position, css_left: st.left, css_top: st.top
      };
    }));
    const exp = res.header_rows.map(r => r.reduce((a, c) => a + (c.colspan || 1), 0));
    res.col_count_first_header_row = res.header_rows.length ? res.header_rows[0].length : 0;
    res.col_count_max_expanded = exp.length ? Math.max(...exp) : 0;
    const br = table.querySelector('tbody tr');
    res.col_count_first_body_row = br ? br.children.length : 0;
    res.header_titles_first_row = res.header_rows.length ? res.header_rows[0].map(c => c.text) : [];
    res.header_titles_all_rows = res.header_rows.map(r => r.map(c => c.text));
    res.column_widths_px = res.header_rows.length ? res.header_rows[0].map(c => c.rect_width) : [];

    const fixed = [];
    table.querySelectorAll('col').forEach(c => {
      const w = (c.style && c.style.width) || c.getAttribute('width') || null;
      if (w) fixed.push({ kind: 'col', width: w, index: Array.from(c.parentNode.children).indexOf(c) });
    });
    table.querySelectorAll('th,td').forEach(c => {
      if (c.style && c.style.width) fixed.push({ kind: c.tagName.toLowerCase(), text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), width: c.style.width });
    });
    res.fixed_width_columns = fixed;
    res.fixed_width_columns_count = fixed.length;

    res.table_scrollWidth = table.scrollWidth;
    res.table_rect_width = Math.round(table.getBoundingClientRect().width * 1000) / 1000;
    res.table_offsetWidth = table.offsetWidth;

    const sc = findScroller(table);
    if (sc) {
      res.wrapper_selector = cssPath(sc);
      res.wrapper_id = sc.id || null;
      res.wrapper_clientWidth = sc.clientWidth;
      res.wrapper_scrollWidth = sc.scrollWidth;
      res.wrapper_needs_h_scroll = sc.scrollWidth > sc.clientWidth;
      res.wrapper_overflow_x = getComputedStyle(sc).overflowX;
    } else {
      res.wrapper_selector = null;
      res.wrapper_note = 'tidak ditemukan wadah overflow-x auto/scroll';
      res.wrapper_clientWidth = document.documentElement.clientWidth;
      res.wrapper_scrollWidth = document.documentElement.scrollWidth;
      res.wrapper_needs_h_scroll = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    }
    res.doc_clientWidth = document.documentElement.clientWidth;
    res.doc_scrollWidth = document.documentElement.scrollWidth;

    const ws = res.header_rows.length ? res.header_rows[0].map((c, i) => ({ text: c.text, w: c.rect_width, i })) : [];
    ws.sort((a, b) => b.w - a.w);
    res.widest_column = ws.length ? ws[0] : null;

    const sticky = [];
    table.querySelectorAll('th,td').forEach(c => {
      const st = getComputedStyle(c);
      if (st.position === 'sticky' || st.position === 'fixed') {
        const key = c.tagName + '|' + (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '|' + st.left + '|' + st.top;
        if (!sticky.some(s => s.key === key)) sticky.push({ key, text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), tag: c.tagName.toLowerCase(), position: st.position, css_left: st.left, css_top: st.top, frozen_left: st.left !== 'auto', width: Math.round(c.getBoundingClientRect().width * 1000) / 1000 });
      }
    });
    res.sticky_columns = sticky;
    res.sticky_columns_count = sticky.length;
    res.frozen_left_columns = sticky.filter(s => s.frozen_left);

    const rc = document.querySelector('#row-count');
    res.row_count_text = rc ? (rc.innerText || rc.textContent || '').trim() : null;
    res.tbody_tr_rendered = table.querySelectorAll('tbody tr').length;
    res.tbody_first_rows_texts = Array.from(table.querySelectorAll('tbody tr')).slice(0, 3).map(tr => Array.from(tr.children).map(c => (c.innerText || c.textContent || '').trim().replace(/\s+/g, ' ')));
  } else {
    const all = Array.from(document.querySelectorAll('table'));
    res.diagnostics = { tables_in_dom: all.map(t => ({ sel: cssPath(t), tr: t.querySelectorAll('tr').length, w: t.getBoundingClientRect().width, display: getComputedStyle(t).display })) };
  }

  window.__ALL.push(res);
  window.__IDX++;
  return {
    done: window.__IDX >= window.__MODS.length,
    idx: window.__IDX,
    summary: {
      module: res.module, label: res.label, ready: res.ready, waited_ms: res.waited_ms,
      status_note: res.status_note, table_selector: res.table_selector, table_layout: res.table_layout,
      cols_max: res.col_count_max_expanded, cols_first_hdr: res.col_count_first_header_row,
      header_titles_all_rows: res.header_titles_all_rows,
      column_widths_px: res.column_widths_px,
      table_rect_width: res.table_rect_width, table_scrollWidth: res.table_scrollWidth,
      wrapper_selector: res.wrapper_selector, wrapper_clientWidth: res.wrapper_clientWidth,
      wrapper_scrollWidth: res.wrapper_scrollWidth, wrapper_needs_h_scroll: res.wrapper_needs_h_scroll,
      widest_column: res.widest_column, fixed_width_columns_count: res.fixed_width_columns_count,
      fixed_width_columns: res.fixed_width_columns_count <= 20 ? res.fixed_width_columns : '(>20)',
      sticky_columns_count: res.sticky_columns_count, frozen_left_columns: res.frozen_left_columns,
      row_count_text: res.row_count_text, tbody_tr_rendered: res.tbody_tr_rendered, tbody_first_rows_texts: res.tbody_first_rows_texts, iw: res.iw
    }
  };
})()

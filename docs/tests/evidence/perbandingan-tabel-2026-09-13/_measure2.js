(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const CHUNK = 3;
  const CAP_MS = 12000;

  if (!window.__MODS) {
    window.__MODS = ['bku','bhp','arkas','pajak','rekap','ro','belanja','barekon','lam','sptjm'];
    window.__ALL = [];
    window.__IDX = 0;
    window.__NAV = Array.from(document.querySelectorAll('.nav-item')).map(b => ({
      module: b.getAttribute('data-module'),
      label: (b.innerText || b.textContent || '').trim().replace(/\s+/g, ' ')
    }));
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
    if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).join('.');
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

  function diagnostics() {
    const all = Array.from(document.querySelectorAll('table'));
    const main = document.querySelector('main') || document.body;
    return {
      tables_in_dom: all.map(t => {
        const r = t.getBoundingClientRect();
        return {
          selector: cssPath(t),
          rows_total: t.querySelectorAll('tr').length,
          tbody_tr: t.querySelectorAll('tbody tr').length,
          w: Math.round(r.width * 1000) / 1000,
          h: Math.round(r.height * 1000) / 1000,
          display: getComputedStyle(t).display,
          ancestor_display_none: (() => { let e = t; while (e && e !== document.body) { if (getComputedStyle(e).display === 'none') return cssPath(e); e = e.parentElement; } return null; })()
        };
      }),
      main_text_head: (main.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 300),
      main_html_classes: Array.from(main.children).map(c => cssPath(c)).slice(0, 20)
    };
  }

  function measure(mod, label) {
    const table = pickTable();
    const out = { module: mod, label: label, iw: window.innerWidth, ih: window.innerHeight, url: location.href, table_found: !!table };
    if (!table) { out.note = 'tidak ada tabel terlihat'; out.diagnostics = diagnostics(); return out; }

    const cs = getComputedStyle(table);
    out.table_selector = cssPath(table);
    out.table_tag_id = table.id || null;
    out.table_layout = cs.tableLayout;
    out.table_inline_width = table.style.width || null;
    out.table_css_width = cs.width;
    out.table_class = table.className || null;

    const headerRows = Array.from(table.querySelectorAll('thead tr'));
    if (!headerRows.length) { const first = table.querySelector('tr'); if (first) headerRows.push(first); }
    out.header_rows = headerRows.map(tr => Array.from(tr.children).map(c => {
      const st = getComputedStyle(c);
      const r = c.getBoundingClientRect();
      return {
        tag: c.tagName.toLowerCase(),
        text: (c.innerText || c.textContent || '').trim().replace(/\s+/g, ' '),
        colspan: c.colSpan || 1,
        rowspan: c.rowSpan || 1,
        inline_width: c.style && c.style.width ? c.style.width : null,
        rect_width: Math.round(r.width * 1000) / 1000,
        left: Math.round(r.left * 1000) / 1000,
        position: st.position,
        css_left: st.left,
        css_top: st.top,
        zIndex: st.zIndex
      };
    }));

    const expandedPerRow = out.header_rows.map(r => r.reduce((a, c) => a + (c.colspan || 1), 0));
    out.col_count_first_header_row = out.header_rows.length ? out.header_rows[0].length : 0;
    out.col_count_expanded_first_header_row = expandedPerRow.length ? expandedPerRow[0] : 0;
    out.col_count_max_expanded = expandedPerRow.length ? Math.max(...expandedPerRow) : 0;
    const bodyRow = table.querySelector('tbody tr');
    out.col_count_first_body_row = bodyRow ? bodyRow.children.length : 0;

    out.header_titles_first_row = out.header_rows.length ? out.header_rows[0].map(c => c.text) : [];
    out.header_titles_all_rows = out.header_rows.map(r => r.map(c => c.text));

    const fixed = [];
    table.querySelectorAll('col').forEach(c => {
      const w = (c.style && c.style.width) || c.getAttribute('width') || null;
      if (w) fixed.push({ kind: 'col', width: w, index: Array.from(c.parentNode.children).indexOf(c) });
    });
    table.querySelectorAll('th,td').forEach(c => {
      if (c.style && c.style.width) fixed.push({ kind: c.tagName.toLowerCase(), text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), width: c.style.width });
    });
    out.fixed_width_columns = fixed;
    out.fixed_width_columns_count = fixed.length;

    out.column_widths_px = out.header_rows.length ? out.header_rows[0].map(c => c.rect_width) : [];

    out.table_scrollWidth = table.scrollWidth;
    out.table_rect_width = Math.round(table.getBoundingClientRect().width * 1000) / 1000;
    out.table_offsetWidth = table.offsetWidth;

    const sc = findScroller(table);
    if (sc) {
      out.wrapper_selector = cssPath(sc);
      out.wrapper_id = sc.id || null;
      out.wrapper_class = sc.className || null;
      out.wrapper_clientWidth = sc.clientWidth;
      out.wrapper_scrollWidth = sc.scrollWidth;
      out.wrapper_needs_h_scroll = sc.scrollWidth > sc.clientWidth;
      out.wrapper_overflow_x = getComputedStyle(sc).overflowX;
    } else {
      out.wrapper_selector = null;
      out.wrapper_note = 'tidak ditemukan wadah overflow-x auto/scroll';
      out.wrapper_clientWidth = document.documentElement.clientWidth;
      out.wrapper_scrollWidth = document.documentElement.scrollWidth;
      out.wrapper_needs_h_scroll = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    }
    out.doc_clientWidth = document.documentElement.clientWidth;
    out.doc_scrollWidth = document.documentElement.scrollWidth;

    const ws = out.header_rows.length ? out.header_rows[0].map((c, i) => ({ text: c.text, w: c.rect_width, i })) : [];
    ws.sort((a, b) => b.w - a.w);
    out.widest_column = ws.length ? ws[0] : null;

    const sticky = [];
    table.querySelectorAll('th,td').forEach(c => {
      const st = getComputedStyle(c);
      if (st.position === 'sticky' || st.position === 'fixed') {
        const key = c.tagName + '|' + (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '|' + st.left + '|' + st.top;
        if (!sticky.some(s => s.key === key)) {
          sticky.push({
            key, text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60),
            tag: c.tagName.toLowerCase(), position: st.position,
            css_left: st.left, css_top: st.top,
            frozen_left: st.left !== 'auto',
            width: Math.round(c.getBoundingClientRect().width * 1000) / 1000
          });
        }
      }
    });
    out.sticky_columns = sticky;
    out.sticky_columns_count = sticky.length;
    out.frozen_left_columns = sticky.filter(s => s.frozen_left);

    const rc = document.querySelector('#row-count');
    out.row_count_text = rc ? (rc.innerText || rc.textContent || '').trim() : null;
    out.tbody_tr_rendered = table.querySelectorAll('tbody tr').length;
    return out;
  }

  const slice = window.__MODS.slice(window.__IDX, window.__IDX + CHUNK);
  for (const mod of slice) {
    window.__IDX++;
    const btn = document.querySelector('.nav-item[data-module="' + mod + '"]');
    if (!btn) { window.__ALL.push({ module: mod, nav_found: false, note: 'nav-item tidak ada' }); continue; }
    btn.click();
    const t0 = Date.now();
    let ok = false;
    while (Date.now() - t0 < CAP_MS) {
      await sleep(250);
      const t = pickTable();
      if (t && t.querySelector('tbody tr')) { ok = true; break; }
    }
    await sleep(600);
    const m = measure(mod, (btn.innerText || '').trim().replace(/\s+/g, ' '));
    m.waited_ms = Date.now() - t0;
    m.table_had_rows = ok;
    window.__ALL.push(m);
  }

  return {
    nav_items: window.__NAV,
    iw: window.innerWidth,
    done: window.__IDX >= window.__MODS.length,
    processed: slice,
    count: window.__ALL.length,
    results: window.__ALL
  };
})()

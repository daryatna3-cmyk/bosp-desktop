(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const MODS = ['bku','bhp','arkas','pajak','rekap','ro','belanja','barekon','lam','sptjm'];

  const navInfo = Array.from(document.querySelectorAll('.nav-item')).map(b => ({
    module: b.getAttribute('data-module'),
    label: (b.innerText || b.textContent || '').trim().replace(/\s+/g, ' ')
  }));

  function visible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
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

  function measure(mod, label, status_note, waited_ms, ready) {
    const table = pickTable();
    const out = { module: mod, label: label, iw: window.innerWidth, ih: window.innerHeight, url: location.href, ready: !!ready, table_found: !!table, status_note: status_note || null, waited_ms: waited_ms };
    if (!table) {
      out.note = 'tidak ada tabel terlihat';
      const vis = Array.from(document.querySelectorAll('table'));
      out.diagnostics = {
        tables_in_dom: vis.map(t => ({ selector: cssPath(t), display: getComputedStyle(t).display, w: Math.round(t.getBoundingClientRect().width), tr: t.querySelectorAll('tr').length })),
        main_text_head: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 400)
      };
      return out;
    }
    const cs = getComputedStyle(table);
    out.table_selector = cssPath(table);
    out.table_id = table.id || null;
    out.table_layout = cs.tableLayout;
    out.table_inline_width = table.style.width || null;
    out.table_css_width = cs.width;
    out.table_class = table.className || null;

    const headerRows = Array.from(table.querySelectorAll('thead tr'));
    if (!headerRows.length) { const first = table.querySelector('tr'); if (first) headerRows.push(first); }
    out.header_rows = headerRows.map(tr => Array.from(tr.children).map(c => ({
      tag: c.tagName.toLowerCase(),
      text: (c.innerText || c.textContent || '').trim().replace(/\s+/g, ' '),
      colspan: c.colSpan || 1,
      rowspan: c.rowSpan || 1,
      inline_width: c.style && c.style.width ? c.style.width : null,
      rect_width: Math.round(c.getBoundingClientRect().width * 1000) / 1000,
      left: Math.round(c.getBoundingClientRect().left * 1000) / 1000,
      position: getComputedStyle(c).position
    })));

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
      const p = getComputedStyle(c).position;
      if (p === 'sticky' || p === 'fixed') {
        const key = (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60) + '|' + c.className;
        if (!sticky.some(s => s.key === key)) sticky.push({
          key: key, text: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60),
          tag: c.tagName.toLowerCase(), position: p, left: getComputedStyle(c).left,
          width: Math.round(c.getBoundingClientRect().width * 1000) / 1000
        });
      }
    });
    out.sticky_columns = sticky;
    out.sticky_columns_count = sticky.length;
    out.frozen_left_columns = sticky.filter(s => s.left && s.left !== 'auto').map(s => s.text);

    const rc = document.querySelector('#row-count');
    out.row_count_text = rc ? (rc.innerText || rc.textContent || '').trim() : null;
    out.tbody_tr_rendered = table.querySelectorAll('tbody tr').length;
    const trs = Array.from(table.querySelectorAll('tbody tr')).slice(0, 3);
    out.tbody_first_rows_texts = trs.map(tr => Array.from(tr.children).map(c => (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120)));
    out.thead_header_cells = table.querySelectorAll('thead th').length;
    return out;
  }

  const results = [];
  for (const mod of MODS) {
    const btn = document.querySelector('.nav-item[data-module="' + mod + '"]');
    if (!btn) { results.push({ module: mod, nav_found: false, note: 'nav-item tidak ada' }); continue; }
    const label = (btn.innerText || '').trim().replace(/\s+/g, ' ');
    let ok = false, t0 = Date.now(), note = '';
    for (let attempt = 1; attempt <= 2 && !ok; attempt++) {
      btn.click();
      t0 = Date.now();
      while (Date.now() - t0 < 15000) {
        await sleep(400);
        const t = pickTable();
        if (t && t.querySelector('tbody tr')) { ok = true; break; }
      }
      if (!ok) note = 'tabel kosong/tidak terisi setelah ' + (Date.now() - t0) + ' ms (percobaan ' + attempt + ')';
    }
    await sleep(600);
    const m = measure(mod, label, note, Date.now() - t0, ok);
    m.table_had_rows = ok;
    m.attempts = ok ? 1 : 2;
    results.push(m);
  }
  const meta = { npsn: '20232932', namaSekolah: 'SD NEGERI KORANJI', kecamatan: 'Purwadadi' };
  return { account: 'SEKOLAH SD NEGERI KORANJI (20232932)', nav_items: navInfo, iw: window.innerWidth, ih: window.innerHeight, results: results };
})()

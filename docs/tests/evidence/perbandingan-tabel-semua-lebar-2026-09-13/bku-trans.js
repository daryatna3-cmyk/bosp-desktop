(() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function contentEl(){ return document.querySelector('#content') || document.querySelector('.content') || document.body; }
  function heading(){ return ((contentEl().innerText || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || ''); }
  function loginOverlay(){
    const cands = ['#login-modal','#login-overlay','.login-modal','.login-overlay','#auth-modal','.auth-modal','#login-card','.login-card'];
    for(const s of cands){
      const e = document.querySelector(s);
      if(!e) continue;
      const cs = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.01 && r.width > 0 && r.height > 0;
      if(visible) return {sel: s, visible: true, w: Math.round(r.width), h: Math.round(r.height)};
    }
    const u = document.querySelector('#login-username');
    const res = {sel: 'none', visible: false};
    if(u){ const cs = getComputedStyle(u); const r = u.getBoundingClientRect(); res.userFieldRendered = (cs.display !== 'none' && r.width > 0); }
    return res;
  }
  function wrapperOf(t){
    let el = t.parentElement;
    while(el && el !== document.body){
      const cs = getComputedStyle(el);
      if(/(auto|scroll)/.test(cs.overflowX)) return el;
      el = el.parentElement;
    }
    return t.parentElement;
  }

  function measure(){
    const t = document.querySelector('#data-table');
    if(!t) return {error: '#data-table not found', iw: window.innerWidth};
    const tr = t.getBoundingClientRect();
    const cs = getComputedStyle(t);
    const w = wrapperOf(t);
    const wr = w.getBoundingClientRect();
    const wcs = getComputedStyle(w);
    const hrow = (t.tHead && t.tHead.rows.length) ? t.tHead.rows[t.tHead.rows.length - 1] : t.rows[0];
    const cells = hrow ? Array.from(hrow.cells) : [];
    const cw = cells.map(c => Math.round(c.getBoundingClientRect().width * 100) / 100);
    const ct = cells.map(c => (c.textContent || '').trim().replace(/\s+/g,' ').slice(0, 30));
    const sum = Math.round(cw.reduce((a,b) => a + b, 0) * 100) / 100;
    const last = cells.length ? cells[cells.length - 1] : null;
    const lastR = last ? last.getBoundingClientRect().right : null;
    const firstBodyRow = (t.tBodies && t.tBodies.length && t.tBodies[0].rows.length) ? t.tBodies[0].rows[0] : null;
    const bodyCells = firstBodyRow ? Array.from(firstBodyRow.cells) : [];
    const lastBody = bodyCells.length ? bodyCells[bodyCells.length - 1] : null;
    const lastBodyR = lastBody ? lastBody.getBoundingClientRect().right : null;
    const colgroup = t.querySelector('colgroup');
    const cols = colgroup ? Array.from(colgroup.children).map(c => ({tag: c.tagName, styleW: c.style.width || null, w: Math.round(c.getBoundingClientRect().width * 100) / 100})) : null;
    const saldoIdx = ct.findIndex(x => /SALDO/i.test(x));
    return {
      iw: window.innerWidth,
      ih: window.innerHeight,
      heading: heading().slice(0, 40),
      table_selector: '#data-table',
      table_inline_width: t.style.width || null,
      table_style_width: cs.width,
      table_layout: cs.tableLayout,
      table_rect_width: Math.round(tr.width * 100) / 100,
      table_rect_left: Math.round(tr.left * 100) / 100,
      table_rect_right: Math.round(tr.right * 100) / 100,
      table_clientWidth: t.clientWidth,
      table_scrollWidth: t.scrollWidth,
      table_offsetWidth: t.offsetWidth,
      wrapper_selector: w.className ? ('div.' + String(w.className).trim().split(/\s+/).join('.')) : w.tagName.toLowerCase(),
      wrapper_clientWidth: w.clientWidth,
      wrapper_scrollWidth: w.scrollWidth,
      wrapper_scrollLeft: w.scrollLeft,
      wrapper_rect_width: Math.round(wr.width * 100) / 100,
      wrapper_rect_right: Math.round(wr.right * 100) / 100,
      wrapper_overflowX: wcs.overflowX,
      wrapper_needs_h_scroll: w.scrollWidth > w.clientWidth + 1,
      header_cell_count: cells.length,
      header_cell_widths: cw,
      header_cell_texts: ct,
      header_widths_sum: sum,
      saldo_column_index: saldoIdx,
      saldo_cell_width: saldoIdx >= 0 ? cw[saldoIdx] : null,
      last_header_cell_right: lastR === null ? null : Math.round(lastR * 100) / 100,
      last_body_cell_right: lastBodyR === null ? null : Math.round(lastBodyR * 100) / 100,
      gap_after_saldo_px: lastR === null ? null : Math.round((tr.right - lastR) * 100) / 100,
      gap_after_saldo_data_px: lastBodyR === null ? null : Math.round((tr.right - lastBodyR) * 100) / 100,
      gap_table_vs_wrapper_right_px: Math.round((wr.right - tr.right) * 100) / 100,
      extra_vs_sum_px: Math.round((tr.width - sum) * 100) / 100,
      colgroup: cols,
      page_overflow_px: document.documentElement.scrollWidth - window.innerWidth,
      content_w: contentEl().clientWidth,
      login: loginOverlay()
    };
  }

  function sig(m){
    return [m.table_rect_width, m.wrapper_clientWidth, m.wrapper_scrollWidth, (m.header_cell_widths || []).join(',')].join('|');
  }

  window.__bkuMeasure = measure;
  window.__BT = [];

  window.__bkuRecord = async (label) => {
    // pastikan tab BKU aktif
    const btn = document.querySelector('.nav-item[data-module="bku"]');
    if(btn && !/BUKU KAS UMUM/i.test(heading())){ btn.click(); await sleep(900); }
    await sleep(450);
    let a = measure();
    if(a.error) { await sleep(1200); a = measure(); }
    await sleep(300);
    let b = measure();
    if(!a.error && !b.error && sig(a) !== sig(b)){
      await sleep(600);
      b = measure();
    }
    const m = b.error ? b : b;
    m.w_requested = window.__wReq;
    m.step_label = label || null;
    m.stable_after_wait = !a.error && !b.error ? (sig(a) === sig(b)) : null;
    m.status_note = m.error ? ('failed+retry:' + m.error) : (m.stable_after_wait ? 'ok' : 'ok-but-unstable(first!=second)');
    window.__BT.push(m);
    return Object.assign({}, m, {header_cell_widths: m.header_cell_widths, header_cell_texts: m.header_cell_texts});
  };

  return 'bku-trans ready';
})()

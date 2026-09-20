(() => {
  const MODS = ['bku','bhp','arkas','pajak','rekap','ro','belanja','lam'];
  const HEADMAP = {
    bku: 'BUKU KAS UMUM', bhp: 'BARANG HABIS PAKAI', arkas: 'RKAS', pajak: 'PAJAK',
    rekap: 'REKAP SEMESTER', ro: 'RO', belanja: 'REKAP BELANJA', lam: 'LAM BA REKON',
    barekon: 'BA REKON', sptjm: 'SPTJM'
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function cssPath(el){
    if(!el) return null;
    const tag = el.tagName.toLowerCase();
    if(el.id) return tag + '#' + el.id;
    const cls = (el.className || '').toString().trim().split(/\s+/).filter(Boolean).slice(0,2);
    return tag + cls.map(c => '.' + c).join('');
  }
  function contentEl(){
    return document.querySelector('#content') || document.querySelector('.content') || document.body;
  }
  function pickTable(){
    const list = Array.from(document.querySelectorAll('table')).filter(t => {
      const r = t.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    list.sort((a,b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width);
    return list[0] || null;
  }
  function tbodyRows(t){ let n = 0; Array.from(t.tBodies).forEach(b => { n += b.rows.length; }); return n; }
  function isLoaded(t){
    if(!t) return false;
    const tr = tbodyRows(t);
    const hasThead = !!(t.tHead && t.tHead.rows.length);
    return hasThead ? tr >= 1 : tr >= 3;
  }
  function heading(){
    return ((contentEl().innerText || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '');
  }
  function findWrapper(t){
    let el = t.parentElement;
    while(el && el !== document.body && el !== document.documentElement){
      const cs = getComputedStyle(el);
      if(/(auto|scroll)/.test(cs.overflowX)) return el;
      el = el.parentElement;
    }
    return t.parentElement;
  }
  function headerRow(t){
    const rows = Array.from(t.rows).slice(0, 6);
    let best = null, bestTh = 0;
    rows.forEach(r => {
      const n = Array.from(r.cells).filter(c => c.tagName === 'TH').length;
      if(n > bestTh){ bestTh = n; best = r; }
    });
    if(bestTh > 0) return best;
    const cand = rows.slice(0, 2);
    let b = cand[0] || null;
    cand.forEach(r => { if(b && r.cells.length > b.cells.length) b = r; });
    return b;
  }
  function measure(mod, label){
    const t = pickTable();
    if(!t) return {module: mod, label: label, url: location.href, iw: window.innerWidth, error: 'no visible table'};
    const r = t.getBoundingClientRect();
    const cs = getComputedStyle(t);
    const hr = headerRow(t);
    const cols = hr ? Array.from(hr.cells) : [];
    const widths = cols.map(c => Math.round(c.getBoundingClientRect().width * 100) / 100);
    const texts = cols.map(c => (c.textContent || '').trim().replace(/\s+/g,' ').slice(0,40));
    let wi = 0;
    for(let i = 0; i < widths.length; i++){ if(widths[i] > (widths[wi] || 0)) wi = i; }
    const maxCells = Math.max.apply(null, Array.from(t.rows).map(x => x.cells.length).concat([0]));
    const w = findWrapper(t);
    const wcw = w ? w.clientWidth : 0;
    const wsw = w ? w.scrollWidth : 0;
    let acc = 0, cutIdx = -1, outside = 0;
    for(let i = 0; i < widths.length; i++){
      const start = acc; acc += widths[i];
      if(cutIdx < 0 && acc > wcw + 0.5) cutIdx = i;
      if(start >= wcw - 0.5) outside++;
    }
    const c = contentEl();
    const m = (c.innerText || '').match(/(\d+)\s*baris/i);
    return {
      module: mod,
      label: label,
      heading: heading().slice(0, 60),
      url: location.href,
      iw: window.innerWidth,
      table_selector: cssPath(t),
      table_layout: cs.tableLayout,
      col_count: cols.length,
      col_count_max_any_row: maxCells,
      header_row_index: hr ? Array.from(t.rows).indexOf(hr) : null,
      header_uses_th: hr ? Array.from(hr.cells).filter(x => x.tagName === 'TH').length > 0 : null,
      table_rect_width: Math.round(r.width * 100) / 100,
      table_scrollWidth: t.scrollWidth,
      wrapper_selector: cssPath(w),
      wrapper_clientWidth: wcw,
      wrapper_scrollWidth: wsw,
      wrapper_needs_h_scroll: wsw > wcw + 1,
      column_widths_px: widths,
      column_titles: texts,
      widest_column: { i: wi, text: texts[wi] || null, w: widths[wi] || null },
      row_count_text: m ? m[0] : null,
      tbody_tr_rendered: tbodyRows(t),
      page_overflow_px: document.documentElement.scrollWidth - window.innerWidth,
      content_w: c ? c.clientWidth : null,
      cols_cut_off: outside,
      cols_partially_out: cutIdx >= 0 ? cols.length - cutIdx : 0,
      first_cut_column: cutIdx >= 0 ? texts[cutIdx] : null
    };
  }
  async function awaitTable(mod){
    const t0 = Date.now();
    const want = HEADMAP[mod];
    while(Date.now() - t0 < 3000){
      await sleep(150);
      const txt = contentEl().innerText || '';
      if(/Memuat/i.test(txt)) continue;
      const t = pickTable();
      if(!isLoaded(t)) continue;
      const h = heading().toUpperCase();
      if(want && h.indexOf(want.toUpperCase()) === 0) return true;
      if(Date.now() - t0 > 1200) return true;
    }
    return false;
  }
  window.__measure = measure;
  window.__pickTable = pickTable;
  window.__awaitTable = awaitTable;
  window.__contentEl = contentEl;
  window.__isLoaded = isLoaded;
  window.__MODS = MODS;
  window.__ACC = [];

  window.__sweepAll = async (mods) => {
    mods = mods || MODS;
    const res = [];
    for(const mod of mods){
      const btn = document.querySelector('.nav-item[data-module="' + mod + '"]');
      if(!btn){ res.push({module: mod, iw: window.innerWidth, error: 'nav button not found'}); continue; }
      btn.click();
      let ok = await awaitTable(mod);
      let note = ok ? 'ok' : 'loadcheck_failed';
      let m = measure(mod, (btn.textContent || '').trim());
      if(!ok || m.error){
        await sleep(1200);
        btn.click();
        ok = await awaitTable(mod);
        m = measure(mod, (btn.textContent || '').trim());
        note = note + '+retry:' + (ok ? 'ok' : 'fail');
      }
      m.status_note = note;
      res.push(m);
    }
    return res;
  };

  window.__record = async (mods) => {
    const t0 = Date.now();
    const items = await window.__sweepAll(mods);
    window.__ACC.push({ w_requested: window.__wReq, iw: window.innerWidth, items: items });
    return {
      w_requested: window.__wReq,
      iw: window.innerWidth,
      ih: window.innerHeight,
      ms: Date.now() - t0,
      rows: items.map(x => ({
        m: x.module, need: x.wrapper_needs_h_scroll ? 1 : 0, tw: x.table_rect_width,
        wcw: x.wrapper_clientWidth, cut: x.cols_cut_off, first: x.first_cut_column,
        cc: x.col_count, tbr: x.tbody_tr_rendered, note: x.status_note, err: x.error || null
      }))
    };
  };

  return 'ready3 ' + MODS.length;
})()

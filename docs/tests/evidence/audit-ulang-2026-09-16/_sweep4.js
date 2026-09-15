(async () => {
  const TABS = ["BKU", "BA REKON", "SPTJM", "LAM BA REKON", "REKAP BELANJA"];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => {
    if (!el) return false;
    if (el.clientWidth === 0 && el.clientHeight === 0) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return true;
  };
  const measure = () => {
    const o = {};
    const hdr = document.querySelector('header.banner') || document.querySelector('header') || document.querySelector('.topbar') || document.querySelector('.app-header');
    o.headerText = hdr ? (hdr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300) : null;
    const side = document.querySelector('aside, nav, .sidebar');
    o.sidebarText = side ? (side.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300) : null;
    o.headings = Array.from(document.querySelectorAll('main h1,main h2,main h3')).filter(vis)
      .map(e => e.innerText.replace(/\s+/g, ' ').trim());
    o.mainTextLenScoped = (() => { const m = document.querySelector('main'); return m ? m.innerText.trim().length : 0; })();
    o.mainHasSchoolPicker = !!(document.querySelector('main') && /Pilih sekolah yang sudah sinkron/i.test(document.querySelector('main').innerText || ''));
    const tables = Array.from(document.querySelectorAll('table')).filter(vis);
    let best = null, bn = -1;
    tables.forEach(t => { const n = t.querySelectorAll('th').length; if (n > bn) { bn = n; best = t; } });
    o.tablesVisible = tables.length;
    if (!best) { const tt = Array.from(document.querySelectorAll('table')).filter(t => t.offsetParent !== null); if (tt.length) { best = tt[0]; bn = best.querySelectorAll('th').length; o.tablesVisible = tt.length; } }
    if (best) {
      const cs = getComputedStyle(best);
      o.thCount = bn;
      o.thTexts = Array.from(best.querySelectorAll('th')).map(e => e.innerText.replace(/\s+/g, ' ').trim());
      o.headerCellCount = best.querySelector('thead tr') ? best.querySelector('thead tr').children.length : (best.querySelector('tbody tr') ? best.querySelector('tbody tr').children.length : null);
      o.headerCellTexts = (best.querySelector('thead tr') || best.querySelector('tbody tr'))
        ? Array.from((best.querySelector('thead tr') || best.querySelector('tbody tr')).children).map(c => (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 22)) : null;
      o.tableLayout = cs.tableLayout;
      o.computedMinWidth = cs.minWidth;
      o.inlineStyle = best.getAttribute('style');
      o.tableClientW = best.clientWidth;
      o.tableRect = Math.round(best.getBoundingClientRect().width);
      o.rowCount = best.querySelectorAll('tbody tr').length;
      let p = best.parentElement, w = null;
      while (p && p !== document.body) {
        const pcs = getComputedStyle(p);
        if (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll' || p.scrollWidth > p.clientWidth + 1) { w = p; break; }
        p = p.parentElement;
      }
      if (!w) w = best.parentElement;
      o.wrapClientW = w.clientWidth; o.wrapScrollW = w.scrollWidth;
      o.wrapHScroll = w.scrollWidth > w.clientWidth + 1;
      o.wrapLeftoverPx = w.clientWidth - Math.round(best.getBoundingClientRect().width);
      o.wrapCls = (w.className || '').toString().slice(0, 90);
    }
    o.docClientW = document.documentElement.clientWidth;
    o.docScrollW = document.documentElement.scrollWidth;
    o.pageHScroll = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
    o.vw = window.innerWidth; o.vh = window.innerHeight;
    o.ts = new Date().toISOString();
    return o;
  };
  const clickTab = async (label) => {
    const btns = Array.from(document.querySelectorAll('button, a, [role="button"]'));
    const b = btns.find(x => (x.innerText || '').replace(/\s+/g, ' ').trim().toUpperCase() === label)
          || btns.find(x => (x.innerText || '').replace(/\s+/g, ' ').trim().toUpperCase().includes(label));
    if (!b) return 'NOT_FOUND';
    b.click(); await sleep(2600); return 'clicked';
  };
  const out = { vw: window.innerWidth, results: {} };
  for (const t of TABS) { const st = await clickTab(t); out.results[t] = { click: st, m: measure() }; }
  return out;
})()

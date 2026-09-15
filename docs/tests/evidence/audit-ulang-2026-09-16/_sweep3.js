(async () => {
  const TABS = ["BKU", "LAM BA REKON", "SPTJM"];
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
    const banner = document.querySelector('header.banner') || document.querySelector('header');
    o.banner = banner ? (banner.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200) : null;
    o.headings = Array.from(document.querySelectorAll('main h1,main h2,main h3')).filter(vis)
      .map(e => e.innerText.replace(/\s+/g, ' ').trim());
    const tables = Array.from(document.querySelectorAll('table')).filter(vis);
    let best = null, bn = -1;
    tables.forEach(t => { const n = t.querySelectorAll('th').length; if (n > bn) { bn = n; best = t; } });
    o.tablesVisible = tables.length;
    if (best) {
      const cs = getComputedStyle(best);
      o.thCount = bn;
      o.thTexts = Array.from(best.querySelectorAll('th')).map(e => e.innerText.replace(/\s+/g, ' ').trim());
      o.tableLayout = cs.tableLayout;
      o.inlineStyle = best.getAttribute('style');
      o.tableClientW = best.clientWidth;
      o.tableRect = Math.round(best.getBoundingClientRect().width);
      o.computedMinWidth = cs.minWidth;
      o.computedWidth = cs.width;
      o.transform = cs.transform;
      o.zoom = cs.zoom;
      o.fs = cs.fontSize;
      o.rowCount = best.querySelectorAll('tbody tr').length;
      let p = best.parentElement, w = null;
      while (p && p !== document.body) {
        const pcs = getComputedStyle(p);
        if (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll' || p.scrollWidth > p.clientWidth + 1) { w = p; break; }
        p = p.parentElement;
      }
      if (!w) w = best.parentElement;
      const wcs = getComputedStyle(w);
      o.wrapClientW = w.clientWidth; o.wrapScrollW = w.scrollWidth;
      o.wrapHScroll = w.scrollWidth > w.clientWidth + 1;
      o.wrapCls = (w.className || '').toString().slice(0, 90);
      o.wrapTransform = wcs.transform; o.wrapZoom = wcs.zoom; o.wrapFs = wcs.fontSize;
      const fh = best.querySelector('thead tr');
      if (fh) o.headWidths = Array.from(fh.children).map(c => ({
        t: (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 18),
        w: Math.round(c.getBoundingClientRect().width),
        minw: getComputedStyle(c).minWidth,
        s: (c.getAttribute('style') || '').slice(0, 90)
      }));
    }
    // SPTJM / generic panel content probing: visible panel text length
    const panels = Array.from(document.querySelectorAll('main > div, main > section, .tab-panel, .panel, .content, main'))
      .filter(vis);
    let bestP = null, bl = -1;
    panels.forEach(p => { const l = (p.innerText || '').trim().length; if (l > bl) { bl = l; bestP = p; } });
    o.mainTextLen = bl;
    o.mainTextSample = bestP ? (bestP.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500) : null;
    o.visibleElsInMain = bestP ? bestP.querySelectorAll('*').length : 0;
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
    b.click(); await sleep(1500); return 'clicked';
  };
  const out = { vw: window.innerWidth, results: {} };
  for (const t of TABS) { const st = await clickTab(t); out.results[t] = { click: st, m: measure() }; }
  await clickTab("BKU");
  return out;
})()

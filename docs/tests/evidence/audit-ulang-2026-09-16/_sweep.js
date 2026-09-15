(async () => {
  const TABS = ["BKU", "BHP", "RKAS", "REKAP BELANJA", "LAM BA REKON", "SPTJM", "PAJAK"];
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
    const allT = Array.from(document.querySelectorAll('table'));
    const tables = allT.filter(vis);
    o.tablesTotal = allT.length; o.tablesVisible = tables.length;
    let best = null, bn = -1;
    tables.forEach(t => { const n = t.querySelectorAll('th').length; if (n > bn) { bn = n; best = t; } });
    if (best) {
      const cs = getComputedStyle(best);
      o.thCount = bn;
      o.thTexts = Array.from(best.querySelectorAll('th')).map(e => e.innerText.replace(/\s+/g, ' ').trim());
      o.tableLayout = cs.tableLayout;
      o.inlineWidthAttr = best.getAttribute('width');
      o.inlineStyle = best.getAttribute('style');
      o.tableClientW = best.clientWidth;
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
      o.wrapOverflowX = getComputedStyle(w).overflowX;
      o.wrapCls = (w.className || '').toString().slice(0, 80);
      const fr = best.querySelector('tbody tr');
      if (fr) o.colWidths = Array.from(fr.children).map(c => ({
        t: (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 18),
        w: Math.round(c.getBoundingClientRect().width),
        sw: c.getAttribute('width'),
        s: (c.getAttribute('style') || '').slice(0, 90)
      }));
      const fh = best.querySelector('thead tr');
      if (fh) o.headWidths = Array.from(fh.children).map(c => ({
        t: (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 18),
        w: Math.round(c.getBoundingClientRect().width),
        s: (c.getAttribute('style') || '').slice(0, 90)
      }));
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
    b.click();
    await sleep(1400);
    return 'clicked';
  };

  const out = { vw: window.innerWidth, results: {} };
  for (const t of TABS) {
    const st = await clickTab(t);
    out.results[t] = { click: st, m: measure() };
  }
  // return to BKU
  await clickTab("BKU");
  return out;
})()

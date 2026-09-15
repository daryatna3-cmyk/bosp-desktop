(() => {
  const vis = el => {
    if (!el) return false;
    if (el.clientWidth === 0 && el.clientHeight === 0) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return true;
  };
  const out = { ts: new Date().toISOString(), vw: window.innerWidth, vh: window.innerHeight };

  const banner = document.querySelector('header.banner') || document.querySelector('header') || document.querySelector('.banner');
  out.bannerText = banner ? (banner.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400) : null;

  // visible headings
  out.headings = Array.from(document.querySelectorAll('main h1,main h2,main h3'))
    .filter(vis).map(e => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 6);

  const allTables = Array.from(document.querySelectorAll('table'));
  const tables = allTables.filter(vis);
  out.tableTotal = allTables.length;
  out.tableVisible = tables.length;

  let best = null, bestN = -1;
  tables.forEach(t => { const n = t.querySelectorAll('th').length; if (n > bestN) { bestN = n; best = t; } });

  if (best) {
    const cs = getComputedStyle(best);
    out.table = {
      thCount: bestN,
      thTexts: Array.from(best.querySelectorAll('th')).map(e => e.innerText.replace(/\s+/g, ' ').trim()),
      layout: cs.tableLayout,
      inlineWidth: best.getAttribute('width'),
      inlineStyle: best.getAttribute('style'),
      clientWidth: best.clientWidth,
      offsetWidth: best.offsetWidth,
      scrollWidth: best.scrollWidth,
      rowCount: best.querySelectorAll('tbody tr').length,
      rectW: Math.round(best.getBoundingClientRect().width)
    };
    let p = best.parentElement, w = null;
    while (p && p !== document.body) {
      const pcs = getComputedStyle(p);
      if (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll' || p.scrollWidth > p.clientWidth + 1) { w = p; break; }
      p = p.parentElement;
    }
    if (!w) w = best.parentElement;
    const wcs = getComputedStyle(w);
    out.wrapper = {
      tag: w.tagName,
      cls: (w.className && w.className.toString ? w.className.toString() : '').slice(0, 120),
      clientWidth: w.clientWidth,
      scrollWidth: w.scrollWidth,
      hasHScroll: w.scrollWidth > w.clientWidth + 1,
      overflowX: wcs.overflowX,
      inlineStyle: w.getAttribute ? w.getAttribute('style') : null
    };
    out.doc = {
      docClientWidth: document.documentElement.clientWidth,
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      pageHScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    };
    const firstRow = best.querySelector('tbody tr');
    if (firstRow) {
      out.colWidths = Array.from(firstRow.children).map(c => ({
        t: (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 20),
        w: Math.round(c.getBoundingClientRect().width),
        sw: c.getAttribute('width'), s: c.getAttribute('style')
      }));
    }
  }
  return out;
})()

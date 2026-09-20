(() => {
  const vw = window.innerWidth, vh = window.innerHeight;
  const de = document.documentElement;
  const body = document.body;
  const tables = Array.from(document.querySelectorAll('table'));
  let table = null, maxRows = -1;
  for (const t of tables) {
    const n = t.querySelectorAll('tbody tr').length;
    if (n > maxRows) { maxRows = n; table = t; }
  }
  const out = { viewport: { w: vw, h: vh }, url: location.href, title: document.title, tableCount: tables.length };
  const hdr = document.querySelector('header') || document.body;
  out.headerText = (hdr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const h1 = document.querySelector('h1, h2');
  out.moduleHeading = h1 ? (h1.innerText || '').trim() : null;
  if (!table) { out.error = 'no table found'; return out; }
  const ths = Array.from(table.querySelectorAll('thead th'));
  const cs = getComputedStyle(table);
  const rect = table.getBoundingClientRect();
  out.table = {
    tbodyRows: table.querySelectorAll('tbody tr').length,
    colCount: ths.length,
    colTitles: ths.map(th => (th.textContent || '').trim()),
    tableLayout: cs.tableLayout,
    inlineWidth: table.style.width || null,
    computedWidth: cs.width,
    minWidth: cs.minWidth,
    maxWidth: cs.maxWidth,
    rectWidth: Math.round(rect.width * 100) / 100,
    rectLeft: Math.round(rect.left * 100) / 100,
    rectRight: Math.round(rect.right * 100) / 100
  };
  const chain = [];
  let el = table.parentElement, depth = 0;
  while (el && depth < 6) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    chain.push({
      tag: el.tagName.toLowerCase(),
      cls: (el.className || '').toString().slice(0, 120),
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
      offsetWidth: el.offsetWidth,
      overflowX: s.overflowX,
      cssWidth: s.width,
      rectLeft: Math.round(r.left * 100) / 100,
      rectRight: Math.round(r.right * 100) / 100,
      rectWidth: Math.round(r.width * 100) / 100
    });
    el = el.parentElement; depth++;
  }
  out.ancestors = chain;
  const wrapper = chain.find(a => /auto|scroll/.test(a.overflowX) && a.scrollWidth > a.clientWidth)
    || chain.find(a => /auto|scroll/.test(a.overflowX)) || chain[0] || null;
  out.wrapper = wrapper;
  out.pageOverflowX = de.scrollWidth > de.clientWidth;
  out.pageScrollWidth = de.scrollWidth;
  out.pageClientWidth = de.clientWidth;
  out.bodyScrollWidth = body.scrollWidth;
  out.gapRight_table = Math.round((vw - rect.right) * 100) / 100;
  out.gapRight_wrapper = wrapper ? Math.round((vw - wrapper.rectRight) * 100) / 100 : null;
  out.offsetX_wrapper = wrapper ? wrapper.rectLeft : null;
  out.wrapperOverflowAmount = wrapper ? wrapper.scrollWidth - wrapper.clientWidth : null;
  return out;
})()

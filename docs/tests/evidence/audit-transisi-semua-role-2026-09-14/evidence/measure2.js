(async () => {
  await new Promise(r => setTimeout(r, 120));
  const vw = window.innerWidth, vh = window.innerHeight, de = document.documentElement;
  const tables = Array.from(document.querySelectorAll('table'));
  let tb = null, mr = -1;
  for (const t of tables) { const n = t.querySelectorAll('tbody tr').length; if (n > mr) { mr = n; tb = t; } }
  const roleEl = document.querySelector('.topbar');
  const role = roleEl ? roleEl.innerText.replace(/\s+/g, ' ').trim() : null;
  if (!tb) return { vw, vh, role, err: 'notable' };
  const ths = Array.from(tb.querySelectorAll('thead th'));
  const cs = getComputedStyle(tb), r = tb.getBoundingClientRect();
  const chain = []; let el = tb.parentElement, d = 0;
  while (el && d < 5) {
    const s = getComputedStyle(el), rr = el.getBoundingClientRect();
    chain.push({ tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 40), cw: el.clientWidth, sw: el.scrollWidth, ox: s.overflowX, rl: Math.round(rr.left) });
    el = el.parentElement; d++;
  }
  const w = chain.find(a => /auto|scroll/.test(a.ox) && a.sw > a.cw) || chain.find(a => /auto|scroll/.test(a.ox)) || chain[0] || {};
  const h = document.querySelector('main h1, main h2, h1, h2');
  return {
    vw, vh, role,
    module: h ? (h.innerText || '').trim() : null,
    rows: tb.querySelectorAll('tbody tr').length,
    cols: ths.length,
    titles: ths.map(x => (x.textContent || '').trim()).join('|'),
    layout: cs.tableLayout,
    inlineW: tb.style.width || '',
    rectW: Math.round(r.width), rectL: Math.round(r.left), rectR: Math.round(r.right),
    wrapTag: w.tag, wrapCls: w.cls, wrapCw: w.cw, wrapSw: w.sw, wrapOx: w.ox, wrapL: w.rl,
    wrapOv: (w.sw - w.cw),
    pageOv: de.scrollWidth > de.clientWidth,
    pageSw: de.scrollWidth, pageCw: de.clientWidth,
    gapR: Math.round(vw - r.right)
  };
})()

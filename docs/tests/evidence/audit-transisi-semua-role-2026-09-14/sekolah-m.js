(() => {
  const r2 = (v) => Math.round(v * 100) / 100;
  const main = document.querySelector('main') || document.body;
  const heading = ([...main.querySelectorAll('h1,h2,h3')].filter(h => h.offsetParent !== null).map(h => (h.textContent || '').replace(/\s+/g, ' ').trim())[0]) || '';
  const activeMenu = [...document.querySelectorAll('button,a')].filter(b => {
    const cls = (typeof b.className === 'string' ? b.className : '');
    const pcls = (b.parentElement && typeof b.parentElement.className === 'string') ? b.parentElement.className : '';
    return /active|selected|current/i.test(cls) || b.getAttribute('aria-current') || /active|selected|current/i.test(pcls);
  }).map(b => (b.textContent || '').trim()).filter(t => t && t.length < 24).slice(0, 4);
  const tables = [...document.querySelectorAll('table')].filter(t => t.offsetParent !== null || t.getBoundingClientRect().width > 0).map(t => {
    const cs = getComputedStyle(t), tr = t.getBoundingClientRect();
    const w = document.querySelector('.table-wrap') || t.parentElement;
    const wcs = w ? getComputedStyle(w) : null, wr = w ? w.getBoundingClientRect() : null;
    let cols = [...t.querySelectorAll('thead th, thead td')].map(th => (th.innerText || '').replace(/\s+/g, ' ').trim());
    if (!cols.length && t.querySelector('tr')) cols = [...t.querySelector('tr').children].map(th => (th.innerText || '').replace(/\s+/g, ' ').trim());
    const anc = (() => { let e = t.parentElement, h = 0; while (e && h < 6) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) return { cls: String(e.className).slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth }; e = e.parentElement; h++; } return null; })();
    return {
      cols, colCount: cols.length, layout: cs.tableLayout, cssW: cs.width, inlineW: t.style.width || '(none)',
      rectW: r2(tr.width), rectX: r2(tr.x), tblSW: t.scrollWidth, tblCW: t.clientWidth, rows: t.querySelectorAll('tbody tr').length,
      wrap: w ? { tag: w.tagName, cls: String(w.className).slice(0, 60), ox: wcs.overflowX, cw: w.clientWidth, sw: w.scrollWidth, ovf: w.scrollWidth > w.clientWidth + 1, ovfPx: w.scrollWidth > w.clientWidth ? w.scrollWidth - w.clientWidth : 0, offsetX: wr ? r2(wr.x) : null, rightGap: wr ? r2(wr.right - tr.right) : null, sl: w.scrollLeft, rectW: wr ? r2(wr.width) : null } : null,
      scrollAncestor: anc
    };
  });
  const de = document.documentElement;
  return { w: window.innerWidth, h: window.innerHeight, heading, activeMenu, tableCount: tables.length, tables,
    page: { docSW: de.scrollWidth, docCW: de.clientWidth, ovf: de.scrollWidth > de.clientWidth + 1, ovfPx: de.scrollWidth > de.clientWidth ? de.scrollWidth - de.clientWidth : 0, bodySW: document.body.scrollWidth } };
})()

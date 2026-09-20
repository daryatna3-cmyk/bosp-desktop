(() => {
  const q = (s) => document.querySelector(s);
  const r = (el) => el ? +el.getBoundingClientRect().width.toFixed(2) : null;
  const wrap = q('#panel-editor .table-wrap');
  const tbl = q('#data-table');
  const row = tbl ? (tbl.querySelector('tbody tr') || tbl.querySelector('tr')) : null;
  const cells = row ? Array.from(row.children).slice(0, 10).map(c => +c.getBoundingClientRect().width.toFixed(2)) : null;
  const headers = tbl ? Array.from(tbl.querySelectorAll('thead th')).map(t => t.textContent.trim()) : null;
  const activeNav = q('button.nav-item.active');
  return {
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    dpr: window.devicePixelRatio,
    activeNav: activeNav ? activeNav.textContent.trim() : null,
    wrapFound: !!wrap,
    wrapClient: wrap ? +wrap.getBoundingClientRect().width.toFixed(2) : null,
    wrapScrollWidth: wrap ? wrap.scrollWidth : null,
    wrapOffsetWidth: wrap ? wrap.offsetWidth : null,
    tableWidth: tbl ? +tbl.getBoundingClientRect().width.toFixed(2) : null,
    tableScrollWidth: tbl ? tbl.scrollWidth : null,
    headers: headers,
    firstRowText: row ? Array.from(row.children).slice(0,10).map(c => c.textContent.trim().slice(0,30)) : null,
    cells: cells,
    cellSum: cells ? +cells.reduce((a,b)=>a+b,0).toFixed(2) : null
  };
})()

(() => {
  const q = (s) => document.querySelector(s);
  const r = (el) => el ? +el.getBoundingClientRect().width.toFixed(2) : null;
  const tbl = q('.doc-lam .doc-table');
  const row = tbl ? (tbl.querySelector('tbody tr') || tbl.querySelector('tr')) : null;
  const cells = row ? Array.from(row.children).slice(0, 3).map(c => +c.getBoundingClientRect().width.toFixed(2)) : null;
  const headers = tbl ? Array.from(tbl.querySelectorAll('thead th')).map(t => t.textContent.trim()) : null;
  const lamFound = !!q('.doc-lam');
  const anyTable = [...document.querySelectorAll('table')].map(t => ({cls: t.className, w: +t.getBoundingClientRect().width.toFixed(2), sw: t.scrollWidth, rows: t.rows.length}));
  const scrollWrap = q('.doc-lam') ? [q('.doc-lam')].map(e => ({cls: e.className, clientW: +e.getBoundingClientRect().width.toFixed(2), scrollW: e.scrollWidth}))[0] : null;
  const wrapEl = tbl ? tbl.parentElement : null;
  return {
    innerWidth: window.innerWidth,
    activeNav: q('button.nav-item.active')?.textContent.trim() || null,
    lamFound,
    docLamClass: q('.doc-lam') ? q('.doc-lam').className : null,
    docLamParent: q('.doc-lam') && q('.doc-lam').parentElement ? {cls: q('.doc-lam').parentElement.className, clientW: +q('.doc-lam').parentElement.getBoundingClientRect().width.toFixed(2), scrollW: q('.doc-lam').parentElement.scrollWidth} : null,
    tableFound: !!tbl,
    tableWidth: tbl ? +tbl.getBoundingClientRect().width.toFixed(2) : null,
    tableScrollWidth: tbl ? tbl.scrollWidth : null,
    wrapCls: wrapEl ? wrapEl.className : null,
    wrapClient: wrapEl ? +wrapEl.getBoundingClientRect().width.toFixed(2) : null,
    wrapScrollWidth: wrapEl ? wrapEl.scrollWidth : null,
    headers,
    firstRowText: row ? Array.from(row.children).slice(0,3).map(c => c.textContent.trim().slice(0,40)) : null,
    cells,
    tables: anyTable
  };
})()

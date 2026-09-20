(() => {
  const r = (el) => el ? el.getBoundingClientRect().width : null;
  const wrap = document.querySelector('#panel-editor .table-wrap');
  const tbl = document.querySelector('#data-table');
  const trs = tbl ? Array.from(tbl.querySelectorAll('tr')) : [];
  const tr0 = trs[0] || null;
  const tbody = tbl ? tbl.querySelector('tbody') : null;
  const trBody = tbody ? tbody.querySelector('tr') : null;
  const colsOf = (tr) => tr ? Array.from(tr.children).slice(0, 10).map(c => c.getBoundingClientRect().width) : null;
  const txt0 = (tr) => tr ? Array.from(tr.children).slice(0, 10).map(c => (c.textContent || '').trim().slice(0, 24)) : null;
  const cs = wrap ? getComputedStyle(wrap) : null;
  return {
    innerWidth: window.innerWidth,
    activeNav: (document.querySelector('button.nav-item.active') || {}).textContent,
    wrapFound: !!wrap,
    wrapClientRect: r(wrap),
    wrapClientWidth: wrap ? wrap.clientWidth : null,
    wrapOffsetWidth: wrap ? wrap.offsetWidth : null,
    wrapScrollWidth: wrap ? wrap.scrollWidth : null,
    wrapOverflowX: cs ? cs.overflowX : null,
    tableFound: !!tbl,
    tableRect: r(tbl),
    tableOffsetWidth: tbl ? tbl.offsetWidth : null,
    tableScrollWidth: tbl ? tbl.scrollWidth : null,
    trCount: trs.length,
    tr0Text: txt0(tr0),
    tr0Cols: colsOf(tr0),
    trBodyText: txt0(trBody),
    trBodyCols: colsOf(trBody)
  };
})()

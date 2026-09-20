(() => {
  const r = (el) => {
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { width: b.width, left: b.left, right: b.right };
  };
  const doc = document.querySelector('.doc-lam');
  const tbl = document.querySelector('.doc-lam .doc-table');
  const wrap = document.querySelector('#view-wrap');
  const rows = tbl ? Array.from(tbl.querySelectorAll('tr')) : [];
  const row0 = rows[0] || null;
  const rowData = rows.find(tr => tr.closest('tbody') || tr.parentElement.tagName === 'TBODY') || rows[1] || null;
  const colsOf = (tr) => {
    if (!tr) return null;
    return [0, 1, 2].map(i => {
      const c = tr.children[i];
      if (!c) return null;
      const b = c.getBoundingClientRect();
      return { width: b.width, left: b.left, right: b.right, scrollWidth: c.scrollWidth, clientWidth: c.clientWidth };
    });
  };
  return {
    innerWidth: window.innerWidth,
    outerWidth: window.outerWidth,
    docRect: r(doc),
    tableRect: r(tbl),
    tableRowCount: rows.length,
    row0: { isHeader: !!(row0 && row0.querySelector('th')), cols: colsOf(row0) },
    rowData: { tag: rowData ? rowData.parentElement.tagName : null, cols: colsOf(rowData) },
    wrap: wrap ? { width: wrap.getBoundingClientRect().width, left: wrap.getBoundingClientRect().left, right: wrap.getBoundingClientRect().right, scrollWidth: wrap.scrollWidth, clientWidth: wrap.clientWidth } : null
  };
})()

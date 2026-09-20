(() => {
  const out = { ok: false };
  try {
    const table = document.querySelector('.doc-lam .doc-table') || document.querySelector('.doc-table');
    const body = table.tBodies && table.tBodies.length ? table.tBodies[0] : table;
    const firstRow = body.querySelector('tr');
    const cell = firstRow.querySelector('td');
    out.cellRectWidth = cell.getBoundingClientRect().width;
    let cellsW = 0;
    Array.prototype.forEach.call(firstRow.cells, c => { cellsW += c.getBoundingClientRect().width; });
    out.firstRowCellsSumWidth = cellsW;
    out.cellsCount = firstRow.cells.length;
    out.tableRectWidth = table.getBoundingClientRect().width;
    out.tableOffsetWidth = table.offsetWidth;
    out.tableScrollWidth = table.scrollWidth;
    out.tableClientWidth = table.clientWidth;
    const cg = table.querySelector('colgroup');
    out.hasColgroup = !!cg;
    if (cg) { out.colCount = cg.querySelectorAll('col').length; out.firstColWidth = cg.querySelector('col').style.width; }
    out.viewportWidth = window.innerWidth;
    out.docClientWidth = document.documentElement.clientWidth;
    const cs = getComputedStyle(table);
    out.tableLayout = cs.tableLayout;
    out.tableWidthCss = cs.width;
    out.ok = true;
    return out;
  } catch (e) { out.err = String(e && e.message || e); return out; }
})()

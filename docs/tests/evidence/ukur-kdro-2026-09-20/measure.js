(() => {
  const out = { ok: false };
  try {
    const table = document.querySelector('.doc-lam .doc-table') || document.querySelector('.doc-table');
    if (!table) { out.err = 'table not found'; return out; }

    const body = table.tBodies && table.tBodies.length ? table.tBodies[0] : table;
    const rows = body.querySelectorAll('tr');
    out.rowCount = rows.length;

    const firstRow = rows[0];
    const cell = (firstRow && firstRow.querySelector('td')) || (firstRow ? firstRow.cells[0] : null);
    if (!cell) { out.err = 'first cell not found'; return out; }

    const cs = getComputedStyle(cell);
    out.style = {
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      paddingLeft: cs.paddingLeft,
      paddingRight: cs.paddingRight,
      borderLeftWidth: cs.borderLeftWidth,
      borderRightWidth: cs.borderRightWidth
    };

    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    let max = 0, teks = '';
    const cells = table.querySelectorAll('tbody tr td:first-child').length
      ? table.querySelectorAll('tbody tr td:first-child')
      : table.querySelectorAll('tr td:first-child');
    out.checked = cells.length;
    cells.forEach(td => {
      const t = td.textContent.trim();
      const w = ctx.measureText(t).width;
      if (w > max) { max = w; teks = t; }
    });
    out.max = max;
    out.teks = teks;

    // rendered vs declared column widths
    out.cellRectWidth = cell.getBoundingClientRect().width;
    let cellsW = 0;
    (firstRow ? firstRow.cells : []).forEach(c => { if (c) cellsW += c.getBoundingClientRect().width; });
    out.firstRowCellsSumWidth = cellsW;
    out.tableRectWidth = table.getBoundingClientRect().width;
    out.tableOffsetWidth = table.offsetWidth;
    out.tableScrollWidth = table.scrollWidth;
    const ch = table.querySelector('colgroup col');
    out.hasColgroup = !!table.querySelector('colgroup');
    if (ch) {
      out.firstColStyleWidth = ch.style.width || getComputedStyle(ch).width;
    }
    out.viewportWidth = window.innerWidth;
    out.docClientWidth = document.documentElement.clientWidth;
    out.dpr = window.devicePixelRatio;

    out.ok = true;
    return out;
  } catch (e) {
    out.err = String(e && e.message || e);
    return out;
  }
})()

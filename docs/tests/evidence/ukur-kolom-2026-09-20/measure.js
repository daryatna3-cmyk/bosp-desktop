(() => {
  const r = el => el == null ? null : Math.round(el.getBoundingClientRect().width * 100) / 100;
  const trunc = el => el == null ? null : (el.scrollWidth > el.clientWidth);
  const out = { innerWidth: window.innerWidth, module: document.body.dataset.module };

  // ---- LAM BA REKON ----
  const vw = document.querySelector('#view-wrap');
  if (vw) {
    const t = vw.querySelector('table');
    const htr = t ? t.querySelector('tr') : null;
    const dtr = t ? t.querySelector('tbody tr') : null;
    const hc = htr ? Array.from(htr.children) : [];
    const dc = dtr ? Array.from(dtr.children) : [];
    out.lam = {
      wrapClientWidth: vw.clientWidth,
      wrapScrollWidth: vw.scrollWidth,
      wrapCanScrollX: vw.scrollWidth > vw.clientWidth,
      wrapOverflowX: getComputedStyle(vw).overflowX,
      tableClass: t ? (t.className || '').toString() : null,
      tableWidth: r(t),
      colCount: hc.length,
      col1Width: r(hc[0]),
      col2Width: r(hc[1]),
      col3Width: r(hc[2]),
      col2Truncated: trunc(hc[1]),
      dataCol1Width: r(dc[0]),
      dataCol2Width: r(dc[1]),
      dataCol3Width: r(dc[2]),
      dataCol2Truncated: trunc(dc[1])
    };
  }

  // ---- BKU ----
  const tw = document.querySelector('#panel-editor .table-wrap');
  const dt = document.querySelector('#data-table');
  if (dt) {
    const htr = dt.querySelector('thead tr') || dt.querySelector('tr');
    const dtr = dt.querySelector('tbody tr');
    const hc = htr ? Array.from(htr.children) : [];
    const dc = dtr ? Array.from(dtr.children) : [];
    out.bku = {
      wrapClientWidth: tw ? tw.clientWidth : null,
      wrapScrollWidth: tw ? tw.scrollWidth : null,
      wrapCanScrollX: tw ? (tw.scrollWidth > tw.clientWidth) : null,
      wrapOverflowX: tw ? getComputedStyle(tw).overflowX : null,
      tableWidth: r(dt),
      colCount: hc.length,
      headerCol10Width: hc.length >= 10 ? r(hc[9]) : null,
      dataCol10Width: dc.length >= 10 ? r(dc[9]) : null,
      allHeaderColWidths: hc.map(r)
    };
  }
  return out;
})()

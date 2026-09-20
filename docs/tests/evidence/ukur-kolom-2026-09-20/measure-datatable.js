(() => {
  const r = el => el == null ? null : Math.round(el.getBoundingClientRect().width * 100) / 100;
  const dt = document.querySelector('#data-table');
  const wrap = dt ? dt.closest('.table-wrap') : null;
  const htr = dt ? (dt.querySelector('thead tr') || dt.querySelector('tr')) : null;
  const dtr = dt ? dt.querySelector('tbody tr') : null;
  const hc = htr ? Array.from(htr.children) : [];
  const dc = dtr ? Array.from(dtr.children) : [];
  const out = {
    innerWidth: window.innerWidth,
    module: document.body.dataset.module,
    tableId: dt ? dt.id : null,
    wrapSelector: wrap ? (wrap.id ? '#' + wrap.id : '.' + (wrap.className || '').toString().split(' ').filter(Boolean).join('.')) : null,
    wrapInsidePanelEditor: wrap ? !!wrap.closest('#panel-editor') : null,
    tableWidth: r(dt),
    colCount: hc.length,
    headerColWidths: hc.map(r),
    headerCol10Width: hc.length >= 10 ? r(hc[9]) : null,
    dataCol10Width: dc.length >= 10 ? r(dc[9]) : null,
    wrapClientWidth: wrap ? wrap.clientWidth : null,
    wrapScrollWidth: wrap ? wrap.scrollWidth : null,
    wrapCanScrollX: wrap ? (wrap.scrollWidth > wrap.clientWidth) : null,
    wrapOverflowX: wrap ? getComputedStyle(wrap).overflowX : null
  };
  return out;
})()

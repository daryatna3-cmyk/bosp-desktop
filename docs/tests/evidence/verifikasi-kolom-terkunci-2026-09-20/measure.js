(() => {
  const r2 = (n) => Math.round(n * 100) / 100;
  const out = { innerWidth: window.innerWidth, panelFound: false, wrapScrollLeft: null };
  const wrap = document.querySelector('#panel-editor .table-wrap');
  if (wrap) { wrap.scrollLeft = 0; out.panelFound = true; out.wrapScrollLeft = wrap.scrollLeft; }
  const t = document.querySelector('#data-table');
  if (!t) { out.error = 'no #data-table'; return out; }
  out.tableWidth = r2(t.getBoundingClientRect().width);
  out.tableScrollWidth = t.scrollWidth;
  out.tableClientWidth = t.clientWidth;
  const trs = t.querySelectorAll('tr');
  out.trCount = trs.length;
  const collect = (tr) => {
    if (!tr) return null;
    const a = [];
    for (let i = 0; i < 10; i++) {
      const c = tr.children[i];
      a.push(c ? r2(c.getBoundingClientRect().width) : null);
    }
    return a;
  };
  out.firstRow_cols = collect(trs[0]);
  out.firstRow_sum = out.firstRow_cols.every(v => v !== null) ? r2(out.firstRow_cols.reduce((a, b) => a + b, 0)) : null;
  out.firstRow_tag = trs[0] ? trs[0].parentElement.tagName + '>' + trs[0].tagName : null;
  // first data row inside tbody
  const body = t.querySelector('tbody');
  out.firstBodyRow_cols = body && body.querySelector('tr') ? collect(body.querySelector('tr')) : null;
  out.firstBodyRow_sum = out.firstBodyRow_cols && out.firstBodyRow_cols.every(v => v !== null) ? r2(out.firstBodyRow_cols.reduce((a, b) => a + b, 0)) : null;
  // tab state
  const act = document.querySelector('button.nav-item.active');
  out.activeNav = act ? act.textContent.trim() : null;
  return out;
})()

(async () => {
  const r = (n) => n === null || n === undefined ? null : Math.round(n * 100) / 100;
  const nav = (t) => Array.from(document.querySelectorAll('button.nav-item')).find(b => b.textContent.trim() === t);
  const activeTxt = () => { const a = document.querySelector('button.nav-item.active'); return a ? a.textContent.trim() : null; };
  const snap = () => {
    const pe = document.querySelector('#panel-editor');
    const tw = pe.querySelector('.table-wrap');
    const dt = document.querySelector('#data-table');
    const w = (el) => el ? Array.from(el.children).slice(0, 10).map(c => r(c.getBoundingClientRect().width)) : null;
    return {
      activeNav: activeTxt(),
      innerWidth: window.innerWidth,
      wrapClientWidth: r(tw.getBoundingClientRect().width),
      wrapClientWidthRaw: tw.clientWidth,
      wrapScrollWidth: r(tw.scrollWidth),
      wrapScrollLeft: tw.scrollLeft,
      tableWidth: r(dt.getBoundingClientRect().width),
      fits: tw.scrollWidth <= tw.clientWidth ? 'MUAT' : 'HARUS GESER',
      headerRowWidths: w(dt.querySelectorAll('tr')[0]),
      firstDataRowWidths: w(dt.querySelector('tbody tr'))
    };
  };
  const wait = (ms) => new Promise(res => setTimeout(res, ms));

  const before = snap();

  nav('BHP').click();
  await wait(1200);
  const onBHP = { activeNav: activeTxt(), bhpBtnHasActiveClass: nav('BHP').classList.contains('active'), bkuBtnHasActiveClass: nav('BKU').classList.contains('active') };
  const bhpDom = { panelEditorVisible: getComputedStyle(document.querySelector('#panel-editor')).display, dataTablePresent: !!document.querySelector('#data-table') };

  nav('BKU').click();
  await wait(1200);
  const onBKU = { activeNav: activeTxt(), bhpBtnHasActiveClass: nav('BHP').classList.contains('active'), bkuBtnHasActiveClass: nav('BKU').classList.contains('active') };
  const after = snap();

  return {
    before,
    onBHP,
    bhpDom,
    onBKU,
    after,
    delta: after.headerRowWidths.map((v, i) => r(v - before.headerRowWidths[i]))
  };
})()

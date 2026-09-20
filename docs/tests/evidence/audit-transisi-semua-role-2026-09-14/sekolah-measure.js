(() => {
  const px = (v) => Math.round(v * 100) / 100;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: px(r.x), width: px(r.width), right: px(r.right) }; };

  const headerEl = document.querySelector('header') || document.querySelector('[role="banner"]');
  const headerText = headerEl ? (headerEl.innerText || '').replace(/\s+/g, ' ').trim() : '';

  // active sidebar menu
  const menuNames = ['RKAS','BKU','PAJAK','REKAP SEMESTER','RO','REKAP BELANJA','BA REKON','LAM BA REKON','SPTJM','BHP','UNDUH'];
  const navBtns = [...document.querySelectorAll('button, a')].filter(b => menuNames.includes((b.textContent || '').trim()));
  const activeMenu = navBtns.filter(b => {
    const cls = (typeof b.className === 'string' ? b.className : '');
    const pcls = (b.parentElement && typeof b.parentElement.className === 'string') ? b.parentElement.className : '';
    return /active|selected|current/i.test(cls) || b.getAttribute('aria-current') || /active|selected|current/i.test(pcls);
  }).map(b => (b.textContent || '').trim());

  const main = document.querySelector('main') || document.body;
  const headings = [...main.querySelectorAll('h1,h2,h3')].filter(h => h.offsetParent !== null).map(h => (h.textContent || '').replace(/\s+/g, ' ').trim());

  const tables = [...document.querySelectorAll('table')].map((t, i) => {
    const cs = getComputedStyle(t);
    const tr = t.getBoundingClientRect();
    const wrap = document.querySelector('.table-wrap') || t.parentElement;
    const wcs = wrap ? getComputedStyle(wrap) : null;
    const wr = wrap ? wrap.getBoundingClientRect() : null;
    const cols = [...t.querySelectorAll('thead th, thead td')].map(th => (th.innerText || th.textContent || '').replace(/\s+/g, ' ').trim());
    const firstRowCols = cols.length ? cols : [...(t.querySelector('tr') ? t.querySelector('tr').children : [])].map(th => (th.innerText || '').replace(/\s+/g, ' ').trim());
    const scrollAncestor = (() => {
      let e = t.parentElement, hops = 0;
      while (e && hops < 6) {
        const s = getComputedStyle(e);
        if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) {
          return { tag: e.tagName, cls: String(e.className).slice(0, 80), scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, rect: rect(e), scrollLeft: e.scrollLeft };
        }
        e = e.parentElement; hops++;
      }
      return null;
    })();
    return {
      idx: i,
      visible: t.offsetParent !== null || tr.width > 0,
      colCount: firstRowCols.length,
      cols: firstRowCols,
      tableLayout: cs.tableLayout,
      tableCssWidth: cs.width,
      tableInlineStyleWidth: t.style.width || '(none)',
      tableRect: rect(t),
      tableScrollWidth: t.scrollWidth,
      tableClientWidth: t.clientWidth,
      bodyRows: t.querySelectorAll('tbody tr').length,
      wrapper: wrap ? {
        matchedBy: document.querySelector('.table-wrap') ? '.table-wrap' : 'parentElement',
        tag: wrap.tagName,
        className: String(wrap.className).slice(0, 120),
        overflowX: wcs.overflowX,
        cssWidth: wcs.width,
        rect: rect(wrap),
        offsetX: wr ? px(wr.x) : null,
        clientWidth: wrap.clientWidth,
        scrollWidth: wrap.scrollWidth,
        horizontalOverflow: wrap.scrollWidth > wrap.clientWidth + 1,
        scrollbarSpace: wrap.scrollWidth > wrap.clientWidth ? px(wrap.scrollWidth - wrap.clientWidth) : 0,
        rightGap: wr ? px(wr.right - tr.right) : null,
        scrollLeft: wrap.scrollLeft
      } : null,
      scrollAncestor
    };
  }).filter(t => t.visible);

  const de = document.documentElement;
  const body = document.body;
  return {
    url: location.href,
    viewport: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
    headerText,
    activeMenu,
    headings: headings.slice(0, 8),
    tableCount: tables.length,
    tables,
    pageOverflow: {
      docScrollWidth: de.scrollWidth,
      docClientWidth: de.clientWidth,
      bodyScrollWidth: body.scrollWidth,
      horizontalOverflow: de.scrollWidth > de.clientWidth + 1,
      overflowPx: de.scrollWidth > de.clientWidth ? de.scrollWidth - de.clientWidth : 0
    }
  };
})()

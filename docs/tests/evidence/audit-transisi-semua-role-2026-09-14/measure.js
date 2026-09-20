(() => {
  const px = (v) => Math.round(v * 100) / 100;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: px(r.x), width: px(r.width), right: px(r.right) }; };

  // --- active role / header ---
  const headerEl = document.querySelector('header') || document.querySelector('[role="banner"]');
  let headerText = '';
  if (headerEl) headerText = (headerEl.innerText || '').replace(/\s+/g, ' ').trim();
  // role label = first meaningful text lines of header
  const roleCandidates = headerText.split(/\s{2,}|(?<=[a-zA-Z])\s(?=[A-Z]{4,})/);
  const roleLabel = (headerText.match(/ADMIN\s+[A-Z]+|SEKOLAH|SUPER\s+ADMIN/g) || []).join(' | ');

  // --- active sidebar menu item ---
  const navBtns = [...document.querySelectorAll('button, a')].filter(b => {
    const t = (b.textContent || '').trim();
    return ['RKAS','BKU','PAJAK','REKAP SEMESTER','RO','REKAP BELANJA','BA REKON','LAM BA REKON','SPTJM','BHP','UNDUH'].includes(t);
  });
  const activeMenu = navBtns.filter(b => {
    const cls = (typeof b.className === 'string' ? b.className : '');
    return /active|selected|current/i.test(cls) || b.getAttribute('aria-current') ||
           /active|selected|current/i.test((b.parentElement && typeof b.parentElement.className === 'string') ? b.parentElement.className : '');
  }).map(b => (b.textContent || '').trim());
  const allMenu = navBtns.map(b => (b.textContent || '').trim());

  // --- tabs (visible) ---
  const tabEls = [...document.querySelectorAll('[role="tab"], .tab, [class*="tab-item"], [class*="Tab"]')]
    .filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 0 && (e.textContent || '').trim().length < 60);
  const visibleTabs = [...new Set(tabEls.map(e => (e.textContent || '').replace(/\s+/g, ' ').trim()))];

  // --- visible headings in main ---
  const main = document.querySelector('main') || document.body;
  const headings = [...main.querySelectorAll('h1,h2,h3')].filter(h => h.offsetParent !== null).map(h => (h.textContent || '').replace(/\s+/g, ' ').trim());

  // --- tables ---
  const tables = [...document.querySelectorAll('table')].map((t, i) => {
    const cs = getComputedStyle(t);
    const inlineWidth = t.style.width || '(none)';
    const parent = t.parentElement;
    const pcs = parent ? getComputedStyle(parent) : null;
    const pr = parent ? parent.getBoundingClientRect() : null;
    const tr = t.getBoundingClientRect();
    const cols = [...t.querySelectorAll('thead th, thead td')].map(th => (th.innerText || th.textContent || '').replace(/\s+/g, ' ').trim());
    const firstRowCols = cols.length ? cols : [...(t.querySelector('tr') ? t.querySelector('tr').children : [])].map(th => (th.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      idx: i,
      visible: t.offsetParent !== null || tr.width > 0,
      colCount: firstRowCols.length,
      cols: firstRowCols,
      tableLayout: cs.tableLayout,
      tableCssWidth: cs.width,
      tableInlineStyleWidth: inlineWidth,
      tableRect: rect(t),
      tableScrollWidth: t.scrollWidth,
      tableClientWidth: t.clientWidth,
      bodyRows: t.querySelectorAll('tbody tr').length,
      parent: parent ? {
        tag: parent.tagName,
        overflowX: pcs.overflowX,
        cssWidth: pcs.width,
        rect: rect(parent),
        scrollWidth: parent.scrollWidth,
        clientWidth: parent.clientWidth,
        horizontalOverflow: parent.scrollWidth > parent.clientWidth + 1,
        rightGap: pr ? px(pr.right - tr.right) : null,
        scrollbarSpace: parent.scrollWidth > parent.clientWidth ? px(parent.scrollWidth - parent.clientWidth) : 0
      } : null,
      // nearest scrollable ancestor
      scrollAncestor: (() => {
        let e = parent, hops = 0;
        while (e && hops < 6) {
          const s = getComputedStyle(e);
          if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) {
            return { tag: e.tagName, cls: String(e.className).slice(0, 80), scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, rect: rect(e) };
          }
          e = e.parentElement; hops++;
        }
        return null;
      })()
    };
  }).filter(t => t.visible);

  const de = document.documentElement;
  const body = document.body;
  return {
    url: location.href,
    viewport: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
    headerText,
    roleLabel,
    activeMenu,
    allMenu,
    visibleTabs,
    headings: headings.slice(0, 8),
    tableCount: tables.length,
    tables,
    pageOverflow: {
      docScrollWidth: de.scrollWidth,
      docClientWidth: de.clientWidth,
      bodyScrollWidth: body.scrollWidth,
      horizontalOverflow: de.scrollWidth > de.clientWidth + 1,
      overflowPx: de.scrollWidth > de.clientWidth ? de.scrollWidth - de.clientWidth : 0
    },
    bodyClasses: String(body.className).slice(0, 200)
  };
})()

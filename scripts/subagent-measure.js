(() => {
  const out = {};
  const rectArr = (r) => r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null;
  const info = (el, label) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { label, rect: rectArr(r), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, overflowX: cs.overflowX, overflowY: cs.overflowY, whiteSpace: cs.whiteSpace, flexDir: cs.flexDirection, display: cs.display, position: cs.position };
  };
  out.viewport = { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, docSW: document.documentElement.scrollWidth, docCW: document.documentElement.clientWidth, bodySW: document.body.scrollWidth, horizOverflowDoc: document.documentElement.scrollWidth > document.documentElement.clientWidth };

  const sb = document.querySelector('.sidebar');
  out.sidebar = info(sb, 'sidebar');
  const nav = document.querySelector('#nav');
  out.nav = info(nav, 'nav');
  const navItems = [...document.querySelectorAll('.nav-item')];
  out.navCount = navItems.length;
  out.navItems = navItems.map((el, i) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { i, text: el.textContent.trim().slice(0, 24), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), display: cs.display, flexDir: cs.flexDirection }; });
  const ys = navItems.map(el => el.getBoundingClientRect().y);
  const xs = navItems.map(el => el.getBoundingClientRect().x);
  out.navStackedVertical = navItems.length > 0 && ys.every((y, i) => i === 0 || y > ys[i - 1] + 1);
  out.navSameColumn = navItems.length > 0 && xs.every(x => Math.abs(x - xs[0]) < 2);
  out.navHorizOverflow = nav.scrollWidth > nav.clientWidth;

  const cards = [...document.querySelectorAll('.sum-card')];
  out.cards = cards.map((el) => {
    const label = el.querySelector('.sum-label');
    const value = el.querySelector('.sum-value');
    const lr = label ? label.getBoundingClientRect() : null;
    const vr = value ? value.getBoundingClientRect() : null;
    const er = el.getBoundingClientRect();
    const lcs = label ? getComputedStyle(label) : null;
    const vcs = value ? getComputedStyle(value) : null;
    const overlap = lr && vr ? !(lr.right <= vr.left || vr.right <= lr.left || lr.bottom <= vr.top || vr.bottom <= lr.top) : null;
    return {
      text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60),
      label: label ? label.textContent.trim() : null,
      value: value ? value.textContent.trim() : null,
      card: rectArr(er),
      labelRect: rectArr(lr),
      valueRect: rectArr(vr),
      labelClipped: label ? label.scrollWidth > label.clientWidth + 1 : null,
      valueClipped: value ? value.scrollWidth > value.clientWidth + 1 : null,
      labelOverlapsValue: overlap,
      valueWhiteSpace: vcs ? vcs.whiteSpace : null,
      valueFont: vcs ? vcs.fontSize + '/' + vcs.lineHeight : null,
      cardOverflowVisible: el.scrollWidth > el.clientWidth + 1,
      valueOverflowsCard: value ? vr.right > er.right + 1 || vr.left < er.left - 1 : null
    };
  });

  const pdfIcon = document.querySelector('.pdf-icon svg');
  const sym = document.querySelector('#i-pdf');
  out.pdfIcon = pdfIcon ? {
    rect: rectArr(pdfIcon.getBoundingClientRect()),
    useHref: pdfIcon.querySelector('use') ? pdfIcon.querySelector('use').getAttribute('href') : null,
    color: getComputedStyle(pdfIcon).color,
    symbolDefined: !!sym,
    symbolHasText: sym ? !!sym.querySelector('text') : null,
    symbolText: sym && sym.querySelector('text') ? sym.querySelector('text').textContent : null,
    symbolPathCount: sym ? sym.querySelectorAll('path').length : null,
    symbolViewBox: sym ? sym.getAttribute('viewBox') : null
  } : null;

  const tw = document.querySelector('.table-wrap');
  out.tableWrap = info(tw, 'table-wrap');
  const table = document.querySelector('#data-table');
  out.table = table ? { sw: table.scrollWidth, cw: table.clientWidth } : null;
  const thead = document.querySelector('#table-head');
  out.thead = thead ? { ths: [...thead.querySelectorAll('th')].map(th => th.textContent.trim()), rect: rectArr(thead.getBoundingClientRect()), sw: thead.scrollWidth, cw: thead.clientWidth } : null;
  const tbody = document.querySelector('#table-body');
  out.tbodyRows = tbody ? tbody.querySelectorAll('tr').length : null;
  out.tbody = tbody ? { rect: rectArr(tbody.getBoundingClientRect()), sw: tbody.scrollWidth, cw: tbody.clientWidth } : null;

  const tb = document.querySelector('.topbar');
  out.topbar = info(tb, 'topbar');
  out.topbarClipped = tb ? tb.scrollWidth > tb.clientWidth + 1 : null;
  out.topbarChildren = tb ? [...tb.children].map(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { cls: (el.className && el.className.toString ? el.className.toString() : '').slice(0, 30), rect: rectArr(r), sw: el.scrollWidth, cw: el.clientWidth, visible: r.width > 0 && r.height > 0, overflowX: cs.overflowX }; }) : null;

  const hOverflow = [];
  document.querySelectorAll('*').forEach((el) => {
    if (el.scrollWidth > el.clientWidth + 1) {
      const cs = getComputedStyle(el);
      if (cs.overflowX === 'hidden' || cs.overflowX === 'scroll' || cs.overflowX === 'auto') {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) hOverflow.push({ tag: el.tagName, cls: (el.className && el.className.toString ? el.className.toString() : '').slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth, overflowX: cs.overflowX });
      }
    }
  });
  out.horizOverflowEls = hOverflow.slice(0, 20);
  out.horizOverflowCount = hOverflow.length;

  const main = document.querySelector('.content');
  out.content = info(main, 'content');
  const mainCol = document.querySelector('.main-col');
  out.mainCol = info(mainCol, 'main-col');
  const shell = document.querySelector('.app-shell');
  out.shell = info(shell, 'app-shell');

  return out;
})()

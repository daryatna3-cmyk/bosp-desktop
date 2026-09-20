(() => {
  window.__M = window.__M || [];
  const s = document.querySelector('.sidebar');
  const sc = getComputedStyle(s);
  const sr = s.getBoundingClientRect();
  const items = Array.from(document.querySelectorAll('.nav-item')).map(el => {
    const r = el.getBoundingClientRect();
    const u = el.querySelector('use');
    const tn = Array.from(el.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
    let labelW = 0, labelH = 0, labelLeft = null, labelRight = null;
    if (tn) {
      const rg = document.createRange();
      rg.selectNodeContents(tn);
      const b = rg.getBoundingClientRect();
      labelW = b.width; labelH = b.height; labelLeft = b.left; labelRight = b.right;
    }
    const vis = r.width > 0 && r.height > 0;
    const labelOverlapsEl = labelW > 0 && labelLeft !== null && labelRight > r.left && labelLeft < r.right;
    return {
      module: el.getAttribute('data-module'),
      visible: vis,
      inNav: !!el.closest('#nav'),
      inSettings: !!el.closest('.sidebar-settings'),
      box: { w: r.width, h: r.height, left: r.left, top: r.top, right: r.right, bottom: r.bottom },
      title: el.getAttribute('title'),
      ariaLabel: el.getAttribute('aria-label'),
      fontSize: getComputedStyle(el).fontSize,
      fontWeight: getComputedStyle(el).fontWeight,
      textIndent: getComputedStyle(el).textIndent,
      overflow: getComputedStyle(el).overflow,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      text: el.textContent.trim(),
      label: { w: labelW, h: labelH, left: labelLeft, right: labelRight, visible: labelOverlapsEl },
      iconHref: u ? (u.getAttribute('href') || u.getAttributeNS('http://www.w3.org/1999/xlink', 'href')) : null,
      iconBox: (() => { const sv = el.querySelector('svg'); if (!sv) return null; const b = sv.getBoundingClientRect(); return { w: b.width, h: b.height, left: b.left, top: b.top }; })()
    };
  });
  const searchSel = '.search-input, input[type="search"], input[placeholder*="ari"]';
  const searchInputs = Array.from(document.querySelectorAll(searchSel)).map(e => {
    const r = e.getBoundingClientRect();
    return { id: e.id || null, name: e.name || null, cls: e.className, ph: e.placeholder || null,
      display: getComputedStyle(e).display, visibility: getComputedStyle(e).visibility,
      w: r.width, h: r.height, left: r.left, top: r.top, visible: r.width > 0 && r.height > 0 };
  });
  const sp = document.querySelector('.search-pill');
  const rsel = document.getElementById('editor-regional-school-select');
  const rec = {
    width: window.innerWidth,
    height: window.innerHeight,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    sidebar: { w: sr.width, h: sr.height, left: sr.left, top: sr.top, right: sr.right, bottom: sr.bottom, cssWidth: sc.width, cssHeight: sc.height, flexDirection: sc.flexDirection, display: sc.display, position: sc.position, overflow: sc.overflow },
    searchPillInDom: !!sp,
    searchPill: sp ? { display: getComputedStyle(sp).display, w: sp.getBoundingClientRect().width } : null,
    searchInputs,
    regionalSchoolSelect: { present: !!rsel, display: rsel ? getComputedStyle(rsel).display : null, w: rsel ? rsel.getBoundingClientRect().width : null, visible: rsel ? (rsel.getBoundingClientRect().width > 0 && rsel.getBoundingClientRect().height > 0) : false },
    navItems: items
  };
  window.__M.push(rec);
  return {
    width: rec.width,
    overflowX: rec.overflowX,
    sidebar: rec.sidebar,
    searchPillInDom: rec.searchPillInDom,
    searchInputs: rec.searchInputs,
    regionalSchoolSelect: rec.regionalSchoolSelect,
    nav: items.map(i => [i.module, i.visible ? 1 : 0, (i.inNav ? 'NAV' : (i.inSettings ? 'SET' : 'other')), i.label.visible ? 'LABEL' : '-', Math.round(i.label.w), Math.round(i.box.w), Math.round(i.box.h), Math.round(i.box.left), i.fontSize, i.title, i.ariaLabel, i.iconHref])
  };
})()

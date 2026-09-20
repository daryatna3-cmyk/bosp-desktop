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
  const sp = document.querySelector('.search-pill');
  const rec = {
    width: window.innerWidth,
    height: window.innerHeight,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    sidebar: { w: sr.width, h: sr.height, left: sr.left, top: sr.top, right: sr.right, bottom: sr.bottom, cssWidth: sc.width, cssHeight: sc.height, flexDirection: sc.flexDirection, display: sc.display, position: sc.position },
    searchPill: sp ? { display: getComputedStyle(sp).display, w: sp.getBoundingClientRect().width } : null,
    searchInputs: Array.from(document.querySelectorAll('.search-input')).map(e => ({ cls: e.className, ph: e.placeholder || null, display: getComputedStyle(e).display, w: e.getBoundingClientRect().width })),
    navItems: items
  };
  window.__M.push(rec);
  return {
    width: rec.width,
    overflowX: rec.overflowX,
    sidebar: rec.sidebar,
    searchPill: rec.searchPill,
    searchInputs: rec.searchInputs,
    nav: items.map(i => [i.module, i.visible ? 1 : 0, i.label.visible ? 'L' : '-', Math.round(i.label.w), i.box.w, i.box.h, i.box.left, i.fontSize, i.title, i.ariaLabel, i.iconHref])
  };
})()
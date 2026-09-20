(() => {
  const R = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; };
  const textRects = (el) => {
    const out = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = n.textContent.replace(/\s+/g, ' ').trim();
      if (!t) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      out.push({ text: t, w: b.width, h: b.height, left: b.left, right: b.right });
    }
    return out;
  };
  const side = document.querySelector('.sidebar');
  const scs = side ? getComputedStyle(side) : null;
  const navItems = Array.from(document.querySelectorAll('.nav-item')).map((el) => {
    const cs = getComputedStyle(el);
    const box = R(el);
    const scope = el.closest('#nav') ? 'nav' : (el.closest('.sidebar-settings') ? 'sidebar-settings' : 'other');
    const tx = textRects(el);
    return {
      module: el.dataset.module || null,
      scope: scope,
      tag: el.tagName,
      w: box.w, h: box.h, x: box.x, y: box.y, right: box.right,
      title: el.getAttribute('title'),
      ariaLabel: el.getAttribute('aria-label'),
      fontSize: cs.fontSize,
      display: cs.display,
      overflow: cs.overflow,
      whiteSpace: cs.whiteSpace,
      fullText: el.textContent.replace(/\s+/g, ' ').trim(),
      textRects: tx,
      textW: tx.length ? Math.max.apply(null, tx.map((t) => t.w)) : 0,
      iconHref: (el.querySelector('use') || {}).getAttribute ? el.querySelector('use').getAttribute('href') : null,
      iconSvgW: (() => { const s = el.querySelector('svg'); return s ? R(s).w : null; })(),
      active: el.classList.contains('active')
    };
  });
  const navBox = document.querySelector('#nav') ? R(document.querySelector('#nav')) : null;
  const settingsBox = document.querySelector('.sidebar-settings') ? R(document.querySelector('.sidebar-settings')) : null;
  // rows for horizontal sidebar: group nav items by rounded top
  const rows = {};
  Array.from(document.querySelectorAll('.nav-item')).forEach((el) => {
    const b = el.getBoundingClientRect();
    if (b.width === 0 && b.height === 0) return;
    const k = Math.round(b.top);
    rows[k] = (rows[k] || 0) + 1;
  });
  const rowList = Object.keys(rows).sort((a, b) => a - b).map((k) => ({ top: Number(k), count: rows[k] }));
  const searchInputs = Array.from(document.querySelectorAll('input.search-input, input[type="search"], input[placeholder*="ari" i]')).map((el) => {
    const b = R(el);
    return { id: el.id || null, cls: el.className, type: el.type, placeholder: el.placeholder || null, w: b.w, h: b.h, x: b.x, right: b.right, display: getComputedStyle(el).display, visible: !!(el.offsetWidth || el.offsetHeight) };
  });
  const named = ['#regional-school-select', '#editor-regional-school-select', '#school-search', '.search-pill', '.search-wrap', '#view-search'].map((s) => {
    const el = document.querySelector(s);
    if (!el) return { sel: s, inDom: false };
    const b = R(el);
    return { sel: s, inDom: true, w: b.w, h: b.h, x: b.x, right: b.right, display: getComputedStyle(el).display, overflowViewport: b.right > window.innerWidth };
  });
  const d = {
    iw: window.innerWidth,
    ih: window.innerHeight,
    ovX: document.documentElement.scrollWidth - window.innerWidth,
    module: document.body.dataset.module || null,
    sidebar: side ? { cls: side.className, w: scs.width, cssW: side.getBoundingClientRect().width, h: side.getBoundingClientRect().height, x: side.getBoundingClientRect().x, right: side.getBoundingClientRect().right, flexDirection: scs.flexDirection, display: scs.display, overflow: scs.overflow, position: scs.position } : null,
    sidebarRows: rowList,
    navBox: navBox,
    settingsBox: settingsBox,
    navItems: navItems,
    searchInputs: searchInputs,
    named: named
  };
  window.__kabSide = window.__kabSide || [];
  window.__kabSide.push(d);
  return { iw: d.iw, ovX: d.ovX, rows: d.sidebarRows.length, items: navItems.filter((i) => i.w > 0 && i.h > 0).length, sidebarW: d.sidebar ? d.sidebar.cssW : null };
})()

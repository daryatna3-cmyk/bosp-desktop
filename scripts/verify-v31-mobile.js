(() => {
  const out = {};
  out.viewport = { w: innerWidth, h: innerHeight, dpr: devicePixelRatio };

  // ---------- horizontal page scroll ----------
  const de = document.documentElement;
  out.docScroll = {
    scrollWidth: de.scrollWidth,
    clientWidth: de.clientWidth,
    scrollHeight: de.scrollHeight,
    clientHeight: de.clientHeight,
    horizontalPageScroll: de.scrollWidth > de.clientWidth + 1,
    verticalPageScroll: de.scrollHeight > de.clientHeight + 1
  };
  const body = document.body;
  out.bodyScroll = { scrollWidth: body.scrollWidth, clientWidth: body.clientWidth, horizontalScrolls: body.scrollWidth > body.clientWidth + 1 };

  // ---------- topbar overlap ----------
  const rect = sel => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height), display: cs.display, visibility: cs.visibility, position: cs.position, overflow: cs.overflow }; };
  const topbar = rect('.topbar');
  const docBlock = rect('.doc-block');
  const search = rect('.search-pill');
  const actions = rect('.top-actions');
  const contentTop = rect('.content');
  const pageHead = rect('.page-head');
  const topActions = rect('.top-actions');
  out.topbar = { topbar, docBlock, search, actions, contentTop, pageHead };

  // overlap detection between action icons and other topbar content / page content
  const overlaps = [];
  function overlap(a, b, name) {
    if (!a || !b) return;
    const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (xOverlap > 0 && yOverlap > 0) overlaps.push({ pair: name, xOverlap: Math.round(xOverlap), yOverlap: Math.round(yOverlap) });
  }
  overlap(actions, docBlock, 'actions-vs-docBlock');
  overlap(actions, search, 'actions-vs-search');
  overlap(actions, contentTop, 'actions-vs-content');
  overlap(actions, pageHead, 'actions-vs-pageHead');
  out.topbarOverlaps = overlaps;

  // icon buttons bounding boxes
  const iconBtns = Array.from(document.querySelectorAll('.topbar .icon-btn')).map(b => { const r = b.getBoundingClientRect(); return { title: b.title, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  out.iconBtns = iconBtns;

  // ---------- cards readability ----------
  const sumCards = Array.from(document.querySelectorAll('.sum-card')).map(c => { const r = c.getBoundingClientRect(); return { id: c.id, label: c.querySelector('.sum-label') ? c.querySelector('.sum-label').textContent : '', value: c.querySelector('.sum-value') ? c.querySelector('.sum-value').textContent : '', w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right) }; });
  out.sumCards = sumCards;

  // ---------- table ----------
  const wrap = document.querySelector('.table-wrap');
  const wrapRect = wrap ? wrap.getBoundingClientRect() : null;
  const wrapCs = wrap ? getComputedStyle(wrap) : null;
  out.tableWrap = wrapRect ? { top: Math.round(wrapRect.top), bottom: Math.round(wrapRect.bottom), width: Math.round(wrapRect.width), height: Math.round(wrapRect.height), scrollW: wrap.scrollWidth, clientW: wrap.clientWidth, scrollH: wrap.scrollHeight, clientH: wrap.clientHeight, maxHeight: wrapCs.maxHeight, overflowX: wrapCs.overflowX, overflowY: wrapCs.overflowY, horizontalScrollsInside: wrap.scrollWidth > wrap.clientWidth + 1 } : null;

  const foot = document.querySelector('.table-footer');
  const footRect = foot ? foot.getBoundingClientRect() : null;
  out.footer = footRect ? { top: Math.round(footRect.top), bottom: Math.round(footRect.bottom), width: Math.round(footRect.width), visible: footRect.height > 0 } : null;

  // toolbar buttons — do they overflow the card width?
  const toolbar = document.querySelector('.table-toolbar');
  const toolbarRect = toolbar ? toolbar.getBoundingClientRect() : null;
  const toolbarRight = document.querySelector('.toolbar-right');
  const toolbarRightRect = toolbarRight ? toolbarRight.getBoundingClientRect() : null;
  out.toolbar = toolbarRect ? { left: Math.round(toolbarRect.left), right: Math.round(toolbarRect.right), width: Math.round(toolbarRect.width) } : null;
  out.toolbarRight = toolbarRightRect ? { left: Math.round(toolbarRightRect.left), right: Math.round(toolbarRightRect.right), width: Math.round(toolbarRightRect.width), exceedsCard: toolbarRect ? toolbarRightRect.right > toolbarRect.right + 1 : null } : null;

  // header/title of page
  out.pageHead = { title: document.getElementById('page-title') ? document.getElementById('page-title').textContent : null };

  // topbar height and whether content is pushed below it
  out.topbarHeight = topbar ? topbar.height : null;

  return out;
})()

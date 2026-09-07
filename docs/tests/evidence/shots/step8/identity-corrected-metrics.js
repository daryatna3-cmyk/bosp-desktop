(() => {
  const q = s => document.querySelector(s);
  const csOf = el => getComputedStyle(el);
  const rect = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  const si = q('#school-info');
  const valIds = { nama: '#si-nama', npsn: '#si-npsn', kecamatan: '#si-kecamatan', provinsi: '#si-provinsi', kabupaten: '#si-kabupaten', sumber: '#si-sumber' };
  const textInfo = {};
  Object.keys(valIds).forEach(k => {
    const el = q(valIds[k]);
    if (!el) { textInfo[k] = { found: false }; return; }
    const cs = csOf(el);
    textInfo[k] = {
      found: true,
      text: el.textContent.trim(),
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      fontFamily: cs.fontFamily.split(',')[0],
      display: cs.display,
      color: cs.color,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      hasInnerOverflow: el.scrollWidth > el.clientWidth + 1,
      rect: rect(el)
    };
  });
  // label elements
  const labels = {};
  Array.from(si.querySelectorAll('.si-label, .si-secondary-label')).forEach((el, i) => {
    const t = el.textContent.trim();
    const cs = csOf(el);
    labels['l' + i] = { text: t, cls: el.className, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, color: cs.color, rect: rect(el) };
  });
  // visible leaf text nodes inside #school-info in DOM order, then visual (y,x) order
  const leafTexts = () => Array.from(si.querySelectorAll('*')).filter(e => e.children.length === 0 && (e.textContent || '').trim()).map(e => {
    const cs = csOf(e);
    const r = e.getBoundingClientRect();
    return { tag: e.tagName, id: e.id || null, cls: (typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '') || null, text: e.textContent.trim(), fontSize: cs.fontSize, fontWeight: cs.fontWeight, visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden', x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  }).filter(o => o.visible);
  const domOrder = leafTexts().map(o => ({ text: o.text, id: o.id, cls: o.cls }));
  const visualOrder = leafTexts().sort((a, b) => (a.y - b.y) || (a.x - b.x)).map(o => ({ text: o.text, id: o.id, cls: o.cls, fontSize: o.fontSize, fontWeight: o.fontWeight }));
  const siCs = si ? csOf(si) : null;
  const topRow = si ? si.parentElement : null;
  const topCs = topRow ? csOf(topRow) : null;
  // main action buttons (data/download/review) inside main content
  const controls = Array.from(document.querySelectorAll('main button, .btn, [class*="btn"]')).filter(b => (b.textContent || '').trim()).map(b => {
    const r = b.getBoundingClientRect();
    if (r.width === 0) return null;
    const cs = csOf(b);
    return { tag: b.tagName, text: (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), title: b.title || b.getAttribute('aria-label') || null, cls: b.className && typeof b.className === 'string' ? b.className.slice(0, 80) : null, display: cs.display, fontSize: cs.fontSize, fontWeight: cs.fontWeight, rect: rect(b) };
  }).filter(Boolean);
  const topButtons = Array.from(document.querySelectorAll('header button, [class*="topbar"] button, button')).filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.y < 120 && (b.textContent || b.title || b.getAttribute('aria-label') || '').trim(); }).map(b => ({ title: b.title || b.getAttribute('aria-label') || null, text: (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), rect: rect(b) }));
  return {
    url: location.href,
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, dpr: window.devicePixelRatio },
    doc: {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
      bodyScrollWidth: document.body.scrollWidth,
      hasHOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    },
    roleText: (document.body.innerText.match(/ADMIN [A-Z]+/) || [])[0] || null,
    panelEditorClass: q('#panel-editor') ? q('#panel-editor').className : null,
    regionalCompactCount: document.querySelectorAll('.regional-editor-compact').length,
    schoolInfo: si ? {
      found: true,
      visible: siCs.display !== 'none' && siCs.visibility !== 'hidden' && si.getBoundingClientRect().width > 0,
      display: siCs.display,
      gridTemplateColumns: siCs.gridTemplateColumns,
      gridTemplateRows: siCs.gridTemplateRows,
      gap: siCs.gap,
      padding: siCs.padding,
      paddingTop: siCs.paddingTop, paddingRight: siCs.paddingRight, paddingBottom: siCs.paddingBottom, paddingLeft: siCs.paddingLeft,
      minHeight: siCs.minHeight,
      minWidth: siCs.minWidth,
      maxWidth: siCs.maxWidth,
      rect: rect(si),
      parentTopRow: (() => ({ cls: topRow.className, display: topCs.display, flexWrap: topCs.flexWrap, rect: rect(topRow) }))()
    } : { found: false },
    textInfo,
    labels,
    textDomOrder: domOrder,
    textVisualOrder: visualOrder,
    controls,
    topButtons
  };
})()

(async () => {
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise(r => setTimeout(r, 200));
  if (document.fonts && document.fonts.ready) { try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); } catch (e) {} }
  const R = n => Math.round(n * 10) / 10;
  const q = s => document.querySelector(s);
  const brect = el => {
    const r = el.getBoundingClientRect();
    return { x: R(r.x), y: R(r.y), w: R(r.width), h: R(r.height), right: R(r.right), bottom: R(r.bottom) };
  };
  const SELS = ['#school-info', '.si-school-image', '.si-content-block', '.si-meta-block', '.summary-col'];
  const out = {
    viewport: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
    band: window.innerWidth > 1100 ? 'desktop>1100' : window.innerWidth > 760 ? 'mid761-1100' : 'mobile<=760'
  };
  const de = document.documentElement, body = document.body;
  out.doc = {
    scrollW: de.scrollWidth, clientW: de.clientWidth,
    bodyScrollW: body ? body.scrollWidth : null,
    hOverflow: de.scrollWidth > de.clientWidth + 1
  };
  const clipFlags = el => {
    const s = getComputedStyle(el);
    const ovY = s.overflowY, ovX = s.overflowX;
    const sh = el.scrollHeight, ch = el.clientHeight, sw = el.scrollWidth, cw = el.clientWidth;
    const clipV = sh > ch + 2 && (ovY === 'hidden' || ovY === 'auto' || ovY === 'scroll' || ovX === 'hidden');
    const clipH = sw > cw + 2 && (ovX === 'hidden' || ovX === 'auto' || ovX === 'scroll');
    const leakV = sh > ch + 2 && (ovY === 'visible' || ovY === '');
    return { clientH: ch, scrollH: sh, clientW: cw, scrollW: sw, clipV, clipH, leakV };
  };
  const csSub = el => {
    const s = getComputedStyle(el);
    return { display: s.display, position: s.position, grid: s.display.includes('grid') ? { cols: s.gridTemplateColumns, rows: s.gridTemplateRows, areas: s.gridTemplateAreas } : null, flex: s.display.includes('flex') ? { dir: s.flexDirection, wrap: s.flexWrap } : null, w: s.width, h: s.height, maxW: s.maxWidth, minH: s.minHeight, objectFit: s.objectFit, overflowX: s.overflowX, overflowY: s.overflowY };
  };
  const els = {};
  const infoEl = q('#school-info');
  SELS.forEach(sel => {
    const el = q(sel);
    if (!el) { els[sel] = { exists: false }; return; }
    const r = brect(el);
    els[sel] = {
      exists: true, r, clip: clipFlags(el), textLen: (el.innerText || '').trim().length,
      imgs: Array.from(el.querySelectorAll('img')).slice(0, 2).map(im => { const ir = im.getBoundingClientRect(); return { nw: im.naturalWidth, nh: im.naturalHeight, w: R(ir.width), h: R(ir.height) }; })
    };
  });
  out.els = els;
  if (infoEl) {
    out.infoCs = csSub(infoEl);
    out.kids = Array.from(infoEl.children).slice(0, 12).map(k => {
      const r = brect(k);
      return { c: (typeof k.className === 'string' ? k.className : '').slice(0, 36), x: r.x, y: r.y, w: r.w, h: r.h, right: r.right, bottom: r.bottom };
    });
  }
  const nodes = [];
  SELS.forEach(sel => { const el = q(sel); if (el) nodes.push({ sel, el, r: brect(el) }); });
  out.overlaps = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const A = nodes[i], B = nodes[j];
      const ix = Math.max(0, Math.min(A.r.right, B.r.right) - Math.max(A.r.x, B.r.x));
      const iy = Math.max(0, Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.y, B.r.y));
      if (ix < 1 || iy < 1) continue;
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      out.overlaps.push({ a: A.sel, b: B.sel, ix: R(ix), iy: R(iy), area: R(ix * iy) });
    }
  }
  const base = infoEl ? brect(infoEl) : null;
  if (base) {
    out.rel = {};
    nodes.forEach(n => {
      if (n.sel === '#school-info') return;
      out.rel[n.sel] = { topOff: R(n.r.y - base.y), leftOff: R(n.r.x - base.x), rightGap: R(base.right - n.r.right), bottomGap: R(base.bottom - n.r.bottom) };
    });
    const img = nodes.find(n => n.sel === '.si-school-image');
    const content = nodes.find(n => n.sel === '.si-content-block');
    const meta = nodes.find(n => n.sel === '.si-meta-block');
    const sum = nodes.find(n => n.sel === '.summary-col');
    const fullW = n => n && Math.abs(n.r.x - base.x) <= 2 && Math.abs(base.right - n.r.right) <= 2;
    out.focus = {
      summaryBelowMeta: sum && (meta || content) ? sum.r.y >= ((meta && meta.r.bottom > 0 ? meta : content).r.bottom) - 1 : null,
      summaryBelowCard: sum ? sum.r.y >= base.bottom - 1 : null,
      summaryFullWidth: fullW(sum),
      contentFullWidth: fullW(content),
      metaFullWidth: fullW(meta),
      imageFullWidth: fullW(img),
      imgBottomGap: img ? R(base.bottom - img.r.bottom) : null,
      imgLeftGap: img ? R(img.r.x - base.x) : null
    };
  }
  return out;
})()

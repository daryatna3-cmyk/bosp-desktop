(async () => {
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise(r => setTimeout(r, 250));
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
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
  if (out.doc.hOverflow) {
    out.overflowEls = Array.from(document.querySelectorAll('body *'))
      .map(el => { const r = el.getBoundingClientRect(); return { t: el.tagName.toLowerCase(), c: (typeof el.className === 'string' ? el.className : '').slice(0, 40), id: el.id || '', right: R(r.right), w: R(r.width) }; })
      .filter(o => o.right > de.clientWidth + 1).slice(0, 6);
  }
  const clipFlags = el => {
    const s = getComputedStyle(el);
    const ovY = s.overflowY, ovX = s.overflowX;
    const sh = el.scrollHeight, ch = el.clientHeight, sw = el.scrollWidth, cw = el.clientWidth;
    const clipV = sh > ch + 2 && (ovY === 'hidden' || ovY === 'auto' || ovY === 'scroll' || ovX === 'hidden');
    const clipH = sw > cw + 2 && (ovX === 'hidden' || ovX === 'auto' || ovX === 'scroll');
    const leakV = sh > ch + 2 && (ovY === 'visible' || ovY === '');
    return { clientH: ch, scrollH: sh, clientW: cw, scrollW: sw, clipV, clipH, leakV, ellipsis: s.textOverflow === 'ellipsis' && s.whiteSpace.includes('nowrap') && sw > cw + 2 };
  };
  const csSub = el => {
    const s = getComputedStyle(el);
    return {
      display: s.display, position: s.position, float: s.float,
      grid: s.display.includes('grid') ? { cols: s.gridTemplateColumns, rows: s.gridTemplateRows, areas: s.gridTemplateAreas, gap: s.gap } : null,
      flex: s.display.includes('flex') ? { dir: s.flexDirection, wrap: s.flexWrap, jc: s.justifyContent, ai: s.alignItems } : null,
      w: s.width, h: s.height, maxW: s.maxWidth, minH: s.minHeight, aspect: s.aspectRatio, objectFit: s.objectFit,
      overflowY: s.overflowY, overflowX: s.overflowX, textAlign: s.textAlign
    };
  };
  const els = {};
  const infoEl = q('#school-info');
  SELS.forEach(sel => {
    const el = q(sel);
    if (!el) { els[sel] = { exists: false }; return; }
    const r = brect(el);
    const cf = clipFlags(el);
    const imgs = Array.from(el.querySelectorAll('img')).slice(0, 2).map(im => {
      const ir = im.getBoundingClientRect();
      return { nw: im.naturalWidth, nh: im.naturalHeight, w: R(ir.width), h: R(ir.height), fit: getComputedStyle(im).objectFit };
    });
    els[sel] = {
      exists: true, tag: el.tagName.toLowerCase(), cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60),
      r, cs: csSub(el), clip: cf, textLen: (el.innerText || '').trim().length, imgs
    };
  });
  out.els = els;
  // deep clipped-text probe within #school-info (cap scan)
  let clipped = [];
  const cap = 2500;
  if (infoEl) {
    const all = infoEl.querySelectorAll('*');
    const n = Math.min(all.length, cap);
    for (let i = 0; i < n; i++) {
      const el = all[i];
      const s = getComputedStyle(el);
      const ovY = s.overflowY, ovX = s.overflowX;
      const clip = (ovY === 'hidden' || ovY === 'auto' || ovX === 'hidden');
      if (!clip) continue;
      const sh = el.scrollHeight, ch = el.clientHeight, sw = el.scrollWidth, cw = el.clientWidth;
      const bad = (sh > ch + 2) || (sw > cw + 2);
      if (!bad) continue;
      clipped.push({ t: el.tagName.toLowerCase(), c: (typeof el.className === 'string' ? el.className : '').slice(0, 40), ch, sh, cw, sw, txt: (el.innerText || '').trim().slice(0, 36) });
      if (clipped.length >= 6) break;
    }
    // visible-leak: child text boxes extending beyond a clipped ancestor (5 max, sampled)
    let leaks = [];
    const all2 = infoEl.querySelectorAll('*');
    for (let i = 0; i < Math.min(all2.length, cap) && leaks.length < 5; i++) {
      const el = all2[i];
      if (el.children.length) continue;
      const s = getComputedStyle(el);
      const pr = el.parentElement ? getComputedStyle(el.parentElement) : null;
      if (!pr) continue;
      const prClip = pr.overflow === 'hidden' || pr.overflowX === 'hidden' || pr.overflowY === 'hidden';
      if (!prClip) continue;
      const r = el.getBoundingClientRect(), prr = el.parentElement.getBoundingClientRect();
      if (r.bottom > prr.bottom + 2 || r.right > prr.right + 2) {
        leaks.push({ t: el.tagName.toLowerCase(), c: (typeof el.className === 'string' ? el.className : '').slice(0, 30), txt: (el.innerText || '').slice(0, 30), overflowBottom: R(r.bottom - prr.bottom), overflowRight: R(r.right - prr.right) });
      }
    }
    out.clipped = clipped;
    out.leaks = leaks;
  }
  // direct children of #school-info (row structure)
  if (infoEl) {
    out.infoCs = csSub(infoEl);
    out.kids = Array.from(infoEl.children).slice(0, 12).map(k => {
      const r = brect(k);
      return { c: (typeof k.className === 'string' ? k.className : '').slice(0, 40), t: k.tagName.toLowerCase(), x: r.x, y: r.y, w: r.w, h: r.h, right: r.right, bottom: r.bottom };
    });
  }
  // pairwise relationships among the five
  const nodes = [];
  SELS.forEach(sel => { const el = q(sel); if (el) nodes.push({ sel, el, r: brect(el) }); });
  out.pairs = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const A = nodes[i], B = nodes[j];
      const ix = Math.max(0, Math.min(A.r.right, B.r.right) - Math.max(A.r.x, B.r.x));
      const iy = Math.max(0, Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.y, B.r.y));
      if (ix < 1 || iy < 1) { out.pairs.push({ a: A.sel, b: B.sel, rel: 'none' }); continue; }
      const area = ix * iy;
      if (A.el.contains(B.el)) { out.pairs.push({ a: A.sel, b: B.sel, rel: 'a-contains-b', ix: R(ix), iy: R(iy) }); continue; }
      if (B.el.contains(A.el)) { out.pairs.push({ a: A.sel, b: B.sel, rel: 'b-contains-a', ix: R(ix), iy: R(iy) }); continue; }
      const areaMin = Math.min(A.r.w * A.r.h, B.r.w * B.r.h);
      const fully = area >= areaMin - 1;
      out.pairs.push({ a: A.sel, b: B.sel, rel: fully ? 'fully-coincident' : 'PARTIAL-OVERLAP', ix: R(ix), iy: R(iy), area: R(area) });
    }
  }
  // offsets & gaps relative to #school-info
  const base = infoEl ? brect(infoEl) : null;
  if (base) {
    out.rel = {};
    nodes.forEach(n => {
      if (n.sel === '#school-info') return;
      out.rel[n.sel] = { topOff: R(n.r.y - base.y), leftOff: R(n.r.x - base.x), rightGap: R(base.right - n.r.right), bottomGap: R(base.bottom - n.r.bottom) };
    });
    // focus assertions
    const img = nodes.find(n => n.sel === '.si-school-image');
    const content = nodes.find(n => n.sel === '.si-content-block');
    const meta = nodes.find(n => n.sel === '.si-meta-block');
    const sum = nodes.find(n => n.sel === '.summary-col');
    const fullW = n => n && Math.abs(n.r.x - base.x) <= 2 && Math.abs(base.right - n.r.right) <= 2;
    const below = (n, ref) => n && ref && n.r.y >= ref.r.bottom - 1;
    out.focus = {
      infoFullWidthVs: out.infoCs && !out.infoCs.grid && !out.infoCs.flex ? null : null,
      summaryBelowMeta: below(sum, meta) || below(sum, content),
      summaryFullWidth: fullW(sum),
      contentFullWidth: fullW(content),
      metaFullWidth: fullW(meta),
      imageFullWidth: fullW(img),
      imgBottomGap: img ? R(base.bottom - img.r.bottom) : null,
      imgVsContentSideBySide: img && content ? Math.abs(img.r.y - content.r.y) <= 2 && (img.r.right <= content.r.x + 2 || content.r.right <= img.r.x + 2) : null,
      stackedOrder: img && content ? (img.r.y < content.r.y && img.r.bottom <= content.r.y + 1) : null
    };
  }
  return out;
})()

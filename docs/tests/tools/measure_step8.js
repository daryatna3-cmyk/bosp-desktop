(async () => {
  await new Promise(r => setTimeout(r, 350));
  const q = s => document.querySelector(s);
  const rect = el => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) };
  };
  const cs = el => {
    if (!el) return null;
    const s = getComputedStyle(el);
    return { display: s.display, float: s.float, width: s.width, height: s.height, maxWidth: s.maxWidth, objectFit: s.objectFit, position: s.position, grid: s.display.includes('grid') ? { cols: s.gridTemplateColumns, rows: s.gridTemplateRows } : null };
  };
  const ov = (a, b) => {
    if (!a || !b) return null;
    const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x));
    const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
    return { overlapX: +x.toFixed(1), overlapY: +y.toFixed(1), area: +(x * y).toFixed(1) };
  };
  const de = document.documentElement, body = document.body;
  const info = q('#school-info'), img = q('.si-school-image'), content = q('.si-content-block'), meta = q('.si-meta-block');
  const rInfo = rect(info), rImg = rect(img), rCont = rect(content), rMeta = rect(meta);
  // widest overflowing element diagnosis
  let overflowEls = [];
  if (de.scrollWidth > de.clientWidth) {
    overflowEls = Array.from(document.querySelectorAll('*')).map(el => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), cls: (el.className && typeof el.className === 'string') ? el.className.slice(0, 60) : '', id: el.id || '', w: +r.width.toFixed(1), right: +r.right.toFixed(1) };
    }).filter(o => o.right > de.clientWidth + 0.5).slice(0, 8);
  }
  const gapInfo = rInfo && rImg ? { imageLeftPad: +(rImg.x - rInfo.x).toFixed(1), imageTopPad: +(rImg.y - rInfo.y).toFixed(1) } : null;
  const gapContent = rImg && rCont ? { contentToImageRight: +(rCont.x - rImg.right).toFixed(1) } : null;
  return {
    viewport: { innerW: window.innerWidth, innerH: window.innerHeight, clientW: de.clientWidth, dpr: window.devicePixelRatio },
    schoolInfo: rInfo,
    schoolInfoStyle: cs(info),
    image: rImg,
    imageStyle: cs(img),
    content: rCont,
    contentStyle: cs(content),
    meta: rMeta,
    metaStyle: cs(meta),
    hScroll: { docScrollW: de.scrollWidth, docClientW: de.clientWidth, bodyScrollW: body ? body.scrollWidth : null, overflows: de.scrollWidth > de.clientWidth },
    overflowEls,
    overlaps: { imageVsContent: ov(rImg, rCont), contentVsMeta: ov(rCont, rMeta), imageVsMeta: ov(rImg, rMeta) },
    gaps: { ...(gapInfo || {}), ...(gapContent || {}) },
    singleColumn: rImg && rCont && rMeta ? {
      imageOnOwnRow: rCont.y >= rImg.bottom - 0.5 && rMeta.y >= rImg.bottom - 0.5,
      contentOnOwnRow: rMeta.y >= rCont.bottom - 0.5,
      fullWidth: [rImg, rCont, rMeta].every(a => a.x <= rInfo.x + 1 && Math.abs(a.right - rInfo.right) <= 1)
    } : null
  };
})()
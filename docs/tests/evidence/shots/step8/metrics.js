(() => {
  const q = s => document.querySelector(s);
  const csOf = el => getComputedStyle(el);
  const rect = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  const si = q('#school-info');
  const ids = { nama: '#si-nama', npsn: '#si-npsn', kecamatan: '#si-kecamatan', kabupaten: '#si-kabupaten', sumber: '#si-sumber' };
  const textInfo = {};
  Object.keys(ids).forEach(k => {
    const el = q(ids[k]);
    if (!el) { textInfo[k] = { found: false }; return; }
    const cs = csOf(el);
    const r = el.getBoundingClientRect();
    textInfo[k] = {
      found: true,
      text: el.textContent.trim(),
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      fontFamily: cs.fontFamily.split(',')[0],
      display: cs.display,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    };
  });
  const imgs = Array.from(document.images).filter(i => /Kabupaten\.png|Triwulan\.png/.test(i.src)).map(i => {
    const r = i.getBoundingClientRect();
    return {
      file: decodeURIComponent(i.src.split('/').pop()),
      src: i.src,
      alt: i.alt,
      complete: i.complete,
      naturalWidth: i.naturalWidth,
      naturalHeight: i.naturalHeight,
      loadedOk: i.complete && i.naturalWidth > 0,
      display: csOf(i).display,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    };
  });
  const siCs = si ? csOf(si) : null;
  return {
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
    url: location.href,
    panelEditorClass: q('#panel-editor') ? q('#panel-editor').className : null,
    regionalCompactCount: document.querySelectorAll('.regional-editor-compact').length,
    schoolInfo: si ? {
      found: true,
      visible: siCs.display !== 'none' && siCs.visibility !== 'hidden' && si.getBoundingClientRect().width > 0,
      display: siCs.display,
      gridTemplateColumns: siCs.gridTemplateColumns,
      gridTemplateRows: siCs.gridTemplateRows,
      gap: siCs.gap,
      rect: rect(si),
      parentTopRow: (() => { const p = si.parentElement; const cs = csOf(p); return { cls: p.className, display: cs.display, flexWrap: cs.flexWrap, rect: rect(p) }; })()
    } : { found: false },
    textInfo,
    imgs
  };
})()

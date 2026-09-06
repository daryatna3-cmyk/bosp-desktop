(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      selector: sel,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
      display: cs.display, flexDir: cs.flexDirection, justifyContent: cs.justifyContent,
      alignItems: cs.alignItems, gap: cs.gap, gridTemplateColumns: cs.gridTemplateColumns,
      padding: cs.padding, margin: cs.margin, width: cs.width, position: cs.position
    };
  };
  const out = { containers: {}, children: {}, siChildren: [], topRowChildren: [] };
  for (const sel of ["#school-info", "#school-info > .si-content-block", "#school-info .si-identity-block", "#school-info .si-meta-block", "#school-info .si-name-line", "#school-info .si-address-block", ".top-row", ".summary-col", ".cards-row", "#card-1", "#card-2", "#school-import-slot", "#panel-editor", ".panel.active", "main.content", ".page-head", "#import-box"]) {
    out.containers[sel] = pick(sel);
  }
  const si = document.querySelector("#school-info");
  if (si) {
    for (const c of si.children) {
      const r = c.getBoundingClientRect();
      out.siChildren.push({ tag: c.tagName, cls: (typeof c.className === "string" ? c.className : "").slice(0, 100), id: c.id,
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) } });
    }
    // parent chain of school-info
    const chain = [];
    let cur = si.parentElement;
    for (let i = 0; cur && i < 4; cur = cur.parentElement, i++) {
      const r = cur.getBoundingClientRect();
      chain.push({ tag: cur.tagName, id: cur.id, cls: (typeof cur.className === "string" ? cur.className : "").slice(0, 80), rect: { x: Math.round(r.x), w: Math.round(r.width) } });
    }
    out.siChain = chain;
  }
  const tr = document.querySelector(".top-row");
  if (tr) {
    for (const c of tr.children) {
      const r = c.getBoundingClientRect();
      out.topRowChildren.push({ tag: c.tagName, cls: (typeof c.className === "string" ? c.className : "").slice(0, 100), id: c.id,
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) } });
    }
  }
  // content-block inner structure
  const cb = document.querySelector(".si-content-block");
  if (cb) {
    const r = cb.getBoundingClientRect();
    out.siContentBlockChildren = [];
    for (const c of cb.children) {
      const cr = c.getBoundingClientRect();
      out.siContentBlockChildren.push({ tag: c.tagName, cls: (typeof c.className === "string" ? c.className : "").slice(0, 100), id: c.id,
        rect: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height), right: Math.round(cr.right), bottom: Math.round(cr.bottom) } });
    }
  }
  return out;
})()

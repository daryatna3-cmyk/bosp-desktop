(() => {
  const R = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x*10)/10, y: Math.round(r.y*10)/10, w: Math.round(r.width*10)/10, h: Math.round(r.height*10)/10, b: Math.round(r.bottom*10)/10, rgt: Math.round(r.right*10)/10 }; };
  const CS = (el, props) => { const s = getComputedStyle(el); const o = {}; props.forEach(p => o[p] = s[p]); return o; };
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0; };
  const panel = document.querySelector('.panel.active');
  const q = (sel, root) => (root||document).querySelector(sel);
  const qa = (sel, root) => [...(root||document).querySelectorAll(sel)];
  const box = { top: 0, b: 0, l: 0, r: 0, w: 0, h: 0, padT:0, padB:0, padL:0, padR:0, borT:0, borB:0, borL:0, borR:0, mT:0 };
  const computeBox = (el) => { const s = getComputedStyle(el); const p = ['marginTop','marginBottom','marginLeft','marginRight','paddingTop','paddingBottom','paddingLeft','paddingRight','borderTopWidth','borderBottomWidth','borderLeftWidth','borderRightWidth','borderTopStyle','borderRightStyle','borderBottomStyle','borderLeftStyle','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius','boxShadow','backgroundImage','backgroundColor','background','overflowX','overflowY','overflow','position','top','bottom','left','right','height','minHeight','maxHeight','zIndex','scrollbarWidth','backgroundClip','backdropFilter','filter','transform']; const o = {}; p.forEach(k => o[k] = s[k]); return { ...R(el), ...o }; };

  const out = { viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, docScrollW: document.documentElement.scrollWidth, docClientW: document.documentElement.clientWidth, docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight, bodyScrollW: document.body.scrollWidth, bodyScrollH: document.body.scrollHeight, winScrollY: window.scrollY, winScrollX: window.scrollX }, report: [] };

  // --- elements of interest inside active panel ---
  const panelEl = panel;
  const tableCard = q('.table-card', panel);
  const tableWrap = q('.table-wrap', panel);
  const shell = q('.school-chart-shell', panel);
  const dash = q('.school-rekap-dashboard', panel);
  const metricGrid = q('.school-metric-grid', panel);
  const metricCards = qa('.school-metric-card', panel).filter(vis);
  const chartGrid = q('.school-chart-panel-grid', panel);
  const chartPanels = qa('.school-chart-panel', panel).filter(vis);
  const iconImgs = qa('.school-rekap-dashboard img', document).filter(i => i.closest('.panel.active'));

  const targets = { tableCard, tableWrap, shell, dash, metricGrid, chartGrid };
  out.elements = {};
  for (const k in targets) { const el = targets[k]; out.elements[k] = el ? computeBox(el) : null; }
  out.elements.panelActive = computeBox(panelEl);
  out.elements.metricCards = metricCards.map(computeBox);
  out.elements.chartPanels = chartPanels.map(computeBox);

  // gap chain (visual containers)
  const g = {};
  if (tableCard && shell) { g.cardBottom_shellTop = Math.round((shell.getBoundingClientRect().top - tableCard.getBoundingClientRect().bottom)*10)/10; }
  if (tableCard && metricGrid) { g.cardBottom_metricTop = Math.round((metricGrid.getBoundingClientRect().top - tableCard.getBoundingClientRect().bottom)*10)/10; }
  if (shell && metricGrid) { g.shellTop_metricTop = Math.round((metricGrid.getBoundingClientRect().top - shell.getBoundingClientRect().top)*10)/10; }
  out.gaps = g;

  // --- heading check (3) ---
  const hScan = qa('h1,h2,h3,h4,h5,h6,.card-title,.panel-title', panel).filter(vis).map(e => (e.textContent||'').trim().replace(/\s+/g,' ')).filter(Boolean);
  out.headings = hScan;
  out.hasGrafikRekapHeading = hScan.some(t => /^GRAFIK REKAP SEMESTER/.test(t) || t.includes('GRAFIK REKAP SEMESTER'));

  // --- scrollbar checks (4) ---
  const scrollTargets = { page_doc: document.documentElement, page_body: document.body, panelActive: panelEl, tableCard, tableWrap, shell, dash, metricGrid, chartGrid };
  out.scroll = {};
  for (const k in scrollTargets) {
    const el = scrollTargets[k]; if (!el) continue;
    const s = getComputedStyle(el);
    out.scroll[k] = { clientH: el.clientHeight, scrollH: el.scrollHeight, clientW: el.clientWidth, scrollW: el.scrollWidth, overflowX: s.overflowX, overflowY: s.overflowY, scrollbarW: s.scrollbarWidth,
      vOverflow: el.scrollHeight > el.clientHeight + 1, hOverflow: el.scrollWidth > el.clientWidth + 1,
      classicScrollbarV: el.offsetHeight - el.clientHeight - (parseFloat(s.borderTopWidth)||0) - (parseFloat(s.borderBottomWidth)||0) > 1,
      classicScrollbarH: el.offsetWidth - el.clientWidth - (parseFloat(s.borderLeftWidth)||0) - (parseFloat(s.borderRightWidth)||0) > 1 };
  }
  // find real scroll container for vertical scroll of dashboard content
  let sc = null, node = shell && shell.firstElementChild;
  (function findScrollAncestor(){ let n = shell ? shell.parentElement : null; while (n && n !== document.body) { const s = getComputedStyle(n); if (n.scrollHeight > n.clientHeight + 1 && (s.overflowY === 'auto' || s.overflowY === 'scroll')) { sc = { cls: n.className, tag: n.tagName }; break; } n = n.parentElement; } })();
  out.vScrollContainer = sc;
  // check ::-webkit-scrollbar hidden rules in stylesheets
  const ss = []; try { for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch (e) { continue; } for (const r of rules) { if (r && r.cssText && /scrollbar/i.test(r.cssText)) ss.push(r.cssText.slice(0,160)); } } } catch (e) { ss.push('ERR ' + e.message); }
  out.scrollbarCSS = ss.slice(0, 30);

  // --- 3D styles (5) ---
  out.fx = {};
  const fxTargets = { dash, metricCard0: metricCards[0], chartPanel0: chartPanels[0], shell };
  for (const k in fxTargets) { const el = fxTargets[k]; if (!el) continue; const c = computeBox(el); out.fx[k] = { bgImage: c.backgroundImage, bgColor: c.backgroundColor, boxShadow: c.boxShadow, border: [c.borderTopStyle,c.borderTopWidth,c.borderTopColor].join(' '), radius: [c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomRightRadius,c.borderBottomLeftRadius].join(' '), overflow: c.overflowX + '/' + c.overflowY, pos: c.position, filter: c.filter, backdrop: c.backdropFilter }; }

  // --- icons (6) ---
  out.icons = iconImgs.map(im => ({ alt: im.alt, complete: im.complete, nW: im.naturalWidth, nH: im.naturalHeight, src: (im.currentSrc || im.src || '').split('/').pop().slice(0,60), rect: R(im), w: im.width, h: im.height, cs: { objectFit: getComputedStyle(im).objectFit } }));
  out.iconCount = iconImgs.length;

  // --- overflow / overlap (7) ---
  out.docHOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  out.winHScroll = window.scrollX;
  // bounding overlap between major sibling blocks
  const blocks = [{k:'tableCard', el: tableCard}, {k:'shell', el: shell}, {k:'metricGrid', el: metricGrid}, {k:'chartGrid', el: chartGrid}].filter(b => b.el && vis(b.el));
  const overlaps = [];
  for (let i=0;i<blocks.length;i++) for (let j=i+1;j<blocks.length;j++) {
    const a = blocks[i].el.getBoundingClientRect(), b = blocks[j].el.getBoundingClientRect();
    const ix = Math.min(a.right,b.right) - Math.max(a.left,b.left), iy = Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top);
    if (ix > 2 && iy > 2) overlaps.push({ a: blocks[i].k, b: blocks[j].k, ix: Math.round(ix), iy: Math.round(iy), aContainsB: a.contains ? 0 : 0 });
  }
  out.blockOverlaps = overlaps;
  // sibling overlap among chart panels
  const cpOv = [];
  for (let i=0;i<chartPanels.length;i++) for (let j=i+1;j<chartPanels.length;j++) { const a=chartPanels[i].getBoundingClientRect(), b=chartPanels[j].getBoundingClientRect(); const ix=Math.min(a.right,b.right)-Math.max(a.left,b.left), iy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if (ix>2&&iy>2) cpOv.push({i,j,ix:Math.round(ix),iy:Math.round(iy)}); }
  out.chartPanelOverlaps = cpOv;

  return out;
})()

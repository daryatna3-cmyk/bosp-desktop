(() => {
  const r1 = (v) => Math.round(v * 10) / 10;
  const R = (el) => { const r = el.getBoundingClientRect(); return { top: r1(r.top), bottom: r1(r.bottom), left: r1(r.left), right: r1(r.right), w: r1(r.width), h: r1(r.height) }; };
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0; };
  const CS = (el) => { const s = getComputedStyle(el); return { overflowY: s.overflowY, overflowX: s.overflowX, height: s.height, maxHeight: s.maxHeight, minHeight: s.minHeight, flex: s.flex, marginBottom: s.marginBottom, marginTop: s.marginTop, paddingBottom: s.paddingBottom, paddingTop: s.paddingTop }; };

  const panel = q('.panel.active') || q('#panel-view.active') || q('#panel-view');
  const dash = q('.school-rekap-dashboard');
  const shell = q('#view-chart');
  const card = q('.panel.active .table-card');
  const pageHead = q('.panel.active .page-head');
  const h2 = q('.panel.active .page-head h2');
  const panels = qa('.panel.active .school-chart-panel').filter(vis);
  const lastPanel = panels[panels.length - 1] || null;
  const metricGrid = q('.panel.active .school-metric-grid');

  const info = (el) => {
    if (!el) return null;
    return { ...R(el), ...CS(el), clientH: el.clientHeight, scrollH: el.scrollHeight, scrollTop: el.scrollTop, tag: el.tagName, id: el.id, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 90), text: (el.childElementCount === 0 && el.textContent ? el.textContent.trim().slice(0, 40) : '') };
  };

  const flowY = (el) => { // document-flow Y (offset chain), ignores ancestors' scroll
    let y = 0; let n = el;
    while (n && n !== document.body && n !== document.documentElement) { y += n.offsetTop || 0; n = n.offsetParent || n.parentElement; if (!n) break; if (n === document.body) { y += 0; break; } if (n === document.documentElement) break; }
    return r1(y);
  };

  const out = {
    viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, scrollY: window.scrollY },
    bodyCls: document.body.className,
    bodyOverflow: { y: getComputedStyle(document.body).overflowY },
    elements: { pageHead: info(pageHead), h2: info(h2), tableCard: info(card), chartShell: info(shell), dashboard: info(dash), metricGrid: info(metricGrid), panelActive: info(panel) },
    chartPanels: panels.map(info),
    lastChartPanel: info(lastPanel),
    gapsScroll0: {
      panelTop_vh: panel ? r1(panel.getBoundingClientRect().top) : null,
      tableCardBottom_vh: card ? r1(card.getBoundingClientRect().bottom) : null,
      shellTop_vh: shell ? r1(shell.getBoundingClientRect().top) : null,
      dashTop_vh: dash ? r1(dash.getBoundingClientRect().top) : null,
      dashBottom_vh: dash ? r1(dash.getBoundingClientRect().bottom) : null,
      lastPanelBottom_vh: lastPanel ? r1(lastPanel.getBoundingClientRect().bottom) : null,
      vh: innerHeight,
      vhMinusTableCardBottom: card ? r1(innerHeight - card.getBoundingClientRect().bottom) : null,
      vhMinusDashBottom: dash ? r1(innerHeight - dash.getBoundingClientRect().bottom) : null,
      vhMinusLastPanelBottom: lastPanel ? r1(innerHeight - lastPanel.getBoundingClientRect().bottom) : null,
      gapTableCardBottom_to_ShellTop: (card && shell) ? r1(shell.getBoundingClientRect().top - card.getBoundingClientRect().bottom) : null,
      gapShellTop_to_DashTop: (shell && dash) ? r1(dash.getBoundingClientRect().top - shell.getBoundingClientRect().top) : null
    }
  };

  // flow end offsets (offsetTop-based approximate; captures element tops incl. topbar? offsetParent chain -> body top 0)
  const ftop = (el) => { if (!el) return null; let y = el.offsetTop; let p = el.offsetParent; while (p && p !== document.body) { y += p.offsetTop; p = p.offsetParent; } return r1(y); };
  out.flowOffsets = { tableCardTop: ftop(card), dashTop: ftop(dash), lastPanelTop: ftop(lastPanel) };

  // scroll capability of key containers
  const scrollInfo = (el) => {
    if (!el) return null;
    return { id: el.id, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60), tag: el.tagName, clientH: el.clientHeight, scrollH: el.scrollHeight, overflowY: getComputedStyle(el).overflowY, overflowX: getComputedStyle(el).overflowX };
  };
  out.scroll = { doc: scrollInfo(document.documentElement), body: scrollInfo(document.body), content: scrollInfo(q('.content')), panel: scrollInfo(panel), viewChart: scrollInfo(shell), mainCol: scrollInfo(q('.main-col')) };

  // Probe end-scroll behavior of the scrollable region (if overflow auto/scroll) + content overflow hidden (programmatic)
  const probe = (el, name) => {
    if (!el || el.scrollHeight <= el.clientHeight + 1) return null;
    const before = el.scrollTop;
    el.scrollTop = el.scrollHeight;
    const st = el.scrollTop;
    const dr = dash ? dash.getBoundingClientRect().bottom : null;
    const lr = lastPanel ? lastPanel.getBoundingClientRect().bottom : null;
    el.scrollTop = before;
    return { name, maxScrollTop: st, scrollH: el.scrollHeight, clientH: el.clientHeight, dashBottomAtEnd: dr === null ? null : r1(dr), gapVhDashAtEnd: dr === null ? null : r1(innerHeight - dr), lastPanelBottomAtEnd: lr === null ? null : r1(lr), gapVhLastPanelAtEnd: lr === null ? null : r1(innerHeight - lr) };
  };
  out.endScrollProbes = [probe(q('.content'), '.content'), probe(panel, '#panel-view'), probe(document.documentElement, 'documentElement')].filter(Boolean);

  return out;
})()

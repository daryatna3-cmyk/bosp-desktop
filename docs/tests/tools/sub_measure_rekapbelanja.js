(() => {
  const r1 = (v) => Math.round(v * 10) / 10;
  const R = (el) => { const r = el.getBoundingClientRect(); return { top: r1(r.top), bottom: r1(r.bottom), left: r1(r.left), right: r1(r.right), w: r1(r.width), h: r1(r.height) }; };
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0; };
  const CS = (el) => { const s = getComputedStyle(el); return { overflowY: s.overflowY, overflowX: s.overflowX, height: s.height, maxHeight: s.maxHeight, minHeight: s.minHeight, flex: s.flex, marginBottom: s.marginBottom, paddingBottom: s.paddingBottom, position: s.position }; };

  const dash = q('.school-rekap-dashboard');
  const shell = q('#view-chart');
  const card = q('.table-card');
  const panel = q('#panel-view');
  const pageHead = q('.panel.active .page-head, #panel-view.active .page-head, .page-head');
  const headEl = q('h2') ? null : null;
  const panels = qa('.school-chart-panel').filter(vis);
  const lastPanel = panels[panels.length - 1] || null;

  const info = (el) => {
    if (!el) return null;
    return { ...R(el), ...CS(el), clientH: el.clientHeight, scrollH: el.scrollHeight, scrollTop: el.scrollTop, tag: el.tagName, id: el.id, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 90) };
  };

  const out = {
    viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, scrollY: window.scrollY, url: location.href },
    doc: { scrollH: document.documentElement.scrollHeight, clientH: document.documentElement.clientHeight, bodyOverflowY: getComputedStyle(document.body).overflowY, bodyScrollH: document.body.scrollHeight },
    bodyCls: document.body.className,
    elements: {
      pageHead: info(pageHead),
      tableCard: info(card),
      chartShell: info(shell),
      dashboard: info(dash),
      lastChartPanel: info(lastPanel),
      panelActive: info(panel)
    },
    chartPanels: panels.map(info),
    distancesScroll0: dash ? { vhMinusDashBottom: r1(innerHeight - dash.getBoundingClientRect().bottom), vhMinusShellBottom: shell ? r1(innerHeight - shell.getBoundingClientRect().bottom) : null } : null
  };

  // Ancestor chain of dashboard to find scroll containers
  const chain = [];
  let n = dash;
  while (n && n !== document.documentElement) {
    const s = getComputedStyle(n);
    chain.push({ tag: n.tagName, id: n.id, cls: (typeof n.className === 'string' ? n.className : '').slice(0, 70), ...R(n), overflowY: s.overflowY, clientH: n.clientHeight, scrollH: n.scrollHeight, canScrollV: n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(s.overflowY) });
    n = n.parentElement;
  }
  out.ancestors = chain;

  // Probe: put dashboard bottom edge at end-scroll of each potential container, then restore.
  const probe = (el) => {
    if (!el) return null;
    const before = el.scrollTop;
    el.scrollTop = el.scrollHeight;
    const st = el.scrollTop;
    const r = dash ? dash.getBoundingClientRect() : null;
    el.scrollTop = before;
    return { id: el.id, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 70), tag: el.tagName, maxScrollTop: st, scrollH: el.scrollHeight, clientH: el.clientHeight, dashBottomAtEnd: r ? r1(r.bottom) : null, gapVhAtEnd: r ? r1(innerHeight - r.bottom) : null, vh: innerHeight };
  };
  // window probe
  const wBefore = window.scrollY;
  window.scrollTo(0, document.documentElement.scrollHeight);
  const winST = window.scrollY;
  const winDash = dash ? dash.getBoundingClientRect().bottom : null;
  window.scrollTo(0, wBefore);
  out.windowEndScroll = { maxScrollTop: winST, scrollH: document.documentElement.scrollHeight, clientH: document.documentElement.clientHeight, dashBottomAtEnd: winDash === null ? null : r1(winDash), gapVhAtEnd: winDash === null ? null : r1(innerHeight - winDash), vh: innerHeight };

  out.probes = [];
  for (const sel of ['#view-chart', '#panel-view', '.content', '#view-wrap', '.main-col']) {
    const el = q(sel);
    if (el && el.scrollHeight > el.clientHeight + 1) out.probes.push(probe(el));
  }

  // If window cannot scroll and no inner container scrolls, dashboard bottom may be clipped:
  out.clippedCheck = {
    docScrollable: document.documentElement.scrollHeight > document.documentElement.clientHeight + 1,
    dashBottomBeyondViewport: dash ? dash.getBoundingClientRect().bottom > innerHeight : false,
    viewportBottomY: innerHeight
  };
  return out;
})()

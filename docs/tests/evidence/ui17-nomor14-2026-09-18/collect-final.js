(async () => {
  const nav0 = performance.getEntriesByType('navigation')[0] || {};
  const snap = function () {
    const main = document.querySelector('main');
    let vis = '';
    if (main) Array.prototype.slice.call(main.querySelectorAll('h1,h2')).forEach(function (h) { const r = h.getBoundingClientRect(); if (r.width > 0 && r.height > 0) vis += h.textContent.trim() + '|'; });
    const act = Array.prototype.slice.call(document.querySelectorAll('button.nav-item')).filter(function (x) { return (x.className || '').toString().indexOf('active') >= 0; }).map(function (x) { return (x.textContent || '').trim(); }).join(',');
    const p = document.querySelector('#page-title');
    let ptx = '', ptVis = null;
    if (p) { ptx = p.textContent.trim(); const r = p.getBoundingClientRect(); ptVis = !!(r.width > 0 && r.height > 0); }
    return { module: (document.body && document.body.dataset) ? document.body.dataset.module : null, activeNav: act, visibleTitle: vis, pageTitle: ptx, pageTitleVisible: ptVis };
  };

  const rec = [];
  const push = function () { const t = Math.round(performance.now()); const s = snap(); s.t = t; rec.push(s); };
  push();
  const iv = setInterval(push, 50);
  await new Promise(function (r) { setTimeout(r, 4200); });
  clearInterval(iv);
  push();

  const changes = [];
  let prev = null;
  rec.forEach(function (s) { const k = s.module + '//' + s.activeNav + '//' + s.visibleTitle; if (k !== prev) { changes.push({ t: s.t, module: s.module, activeNav: s.activeNav, visibleTitle: s.visibleTitle, pageTitle: s.pageTitle }); prev = k; } });
  const hist = {};
  rec.forEach(function (s) { hist[String(s.module)] = (hist[String(s.module)] || 0) + 1; });

  const res = performance.getEntriesByType('resource').map(function (e) { return { n: e.name.replace('http://localhost:3000', ''), s: Math.round(e.startTime), e: Math.round(e.responseEnd), ini: e.initiatorType }; }).sort(function (a, b) { return a.s - b.s; });

  const ls = {};
  Object.keys(localStorage).filter(function (k) { return k.indexOf('bosp-last-module') === 0; }).forEach(function (k) { ls[k] = localStorage.getItem(k); });

  return {
    timeOrigin: performance.timeOrigin,
    navTiming: { domContentLoadedEventEnd: nav0.domContentLoadedEventEnd, loadEventEnd: nav0.loadEventEnd },
    firstSampleT: rec[0].t,
    lastSampleT: rec[rec.length - 1].t,
    nSamples: rec.length,
    samplingStartedAtMsAfterTimeOrigin: rec[0].t,
    changes: changes,
    moduleHistogram: hist,
    moduleRequestsAfterBoot: res.filter(function (x) { return x.n.indexOf('/api/') === 0 && x.s > 600; }),
    allRequests: res,
    localStorageModules: ls,
    finalState: snap()
  };
})()

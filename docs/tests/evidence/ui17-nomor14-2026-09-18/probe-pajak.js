(async () => {
  const target = 'PAJAK';

  const btns = Array.prototype.slice.call(document.querySelectorAll('button.nav-item'));
  const el = btns.filter(function (b) { return (b.textContent || '').trim() === target; })[0];
  if (el) {
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new MouseEvent('mousedown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
    el.dispatchEvent(new MouseEvent('mouseup', o));
    el.click();
    await new Promise(function (r2) { setTimeout(r2, 900); });
  }

  const kEcam = Object.keys(localStorage).filter(function (k) { return k.indexOf('bosp-last-module') === 0 && k.indexOf('kecamatan:') >= 0; });
  const lsBefore = {};
  Object.keys(localStorage).filter(function (k) { return k.indexOf('bosp-last-module') === 0; }).forEach(function (k) { lsBefore[k] = localStorage.getItem(k); });
  const parentBefore = { datasetModule: document.body.dataset.module, ls: lsBefore, kEcam: kEcam };

  document.querySelectorAll('iframe[data-probe]').forEach(function (f) { f.remove(); });
  const f = document.createElement('iframe');
  f.setAttribute('data-probe', '1');
  f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;z-index:2147483647;background:#fff';
  document.body.appendChild(f);

  const rec = [];
  const ctoSeen = [];
  let lastCto = null;
  const sample = function () {
    const tParent = Math.round(performance.now());
    let ready = '', m = null, act = '', vis = '', pt = '', ct = null, cto = null;
    try {
      const d = f.contentDocument, w = f.contentWindow;
      if (w) {
        try { cto = w.performance.timeOrigin; ct = Math.round(w.performance.now()); } catch (e) { }
        if (cto !== lastCto) { ctoSeen.push({ tParent: tParent, childTimeOrigin: cto, childNow: ct }); lastCto = cto; }
      }
      if (d) {
        ready = d.readyState;
        if (d.body && d.body.dataset) m = d.body.dataset.module;
        act = Array.prototype.slice.call(d.querySelectorAll('button.nav-item')).filter(function (x) { return (x.className || '').toString().indexOf('active') >= 0; }).map(function (x) { return (x.textContent || '').trim(); }).join(',');
        const main = d.querySelector('main');
        if (main) Array.prototype.slice.call(main.querySelectorAll('h1,h2')).forEach(function (h) { const r = h.getBoundingClientRect(); if (r.width > 0 && r.height > 0) vis += h.textContent.trim() + '|'; });
        const p = d.querySelector('#page-title'); if (p) pt = p.textContent.trim();
      }
    } catch (e) { }
    rec.push({ tParent: tParent, ct: ct, ready: ready, module: m, activeNav: act, visibleTitle: vis, pageTitle: pt });
  };

  const iv = setInterval(sample, 25);
  f.src = 'http://localhost:3000/';
  await new Promise(function (r) { setTimeout(r, 7000); });
  clearInterval(iv);
  sample();

  const changes = [];
  let prev = null;
  rec.forEach(function (s) {
    const key = s.module + '//' + s.activeNav + '//' + s.visibleTitle;
    if (key !== prev) { changes.push({ tParent: s.tParent, ct: s.ct, module: s.module, activeNav: s.activeNav, visibleTitle: s.visibleTitle, pageTitle: s.pageTitle }); prev = key; }
  });
  const hist = {};
  rec.forEach(function (s) { hist[String(s.module)] = (hist[String(s.module)] || 0) + 1; });

  f.remove();
  const lsAfter = {};
  Object.keys(localStorage).filter(function (k) { return k.indexOf('bosp-last-module') === 0; }).forEach(function (k) { lsAfter[k] = localStorage.getItem(k); });

  return {
    target: target,
    parentBefore: parentBefore,
    lsAfterChildLoad: lsAfter,
    childTimeOrigins: ctoSeen,
    nSamples: rec.length,
    changes: changes,
    moduleHistogram: hist,
    firstSamples: rec.slice(0, 14)
  };
})()

(() => {
  const MODULES = ['arkas','bku','pajak','rekap','ro','belanja','barekon','lam','sptjm','bhp'];
  const content = document.querySelector('main.content');
  if (!content) return { error: 'no main.content' };
  if (window.__perfRunning) return { error: 'already running' };

  window.__perfRunning = true;
  window.__perfState = { startedAt: new Date().toISOString(), ua: navigator.userAgent, passes: [], resources: [], done: false };

  const res = window.__perfState.resources;
  let lastNet = performance.now();
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        res.push({
          name: e.name.replace(location.origin, ''),
          start: Math.round(e.startTime),
          dur: Math.round(e.duration),
          size: e.transferSize || 0,
          it: e.initiatorType
        });
      }
    }).observe({ type: 'resource', buffered: false });
  } catch (err) { /* ignore */ }

  const origPush = res.push.bind(res);
  res.push = (x) => { lastNet = performance.now(); return origPush(x); };

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const btn = m => document.querySelector('.nav-item[data-module="' + m + '"]');
  const activeAt = () => { const a = document.querySelector('.panel.active'); return a ? a.id : null; };

  async function measure(mod) {
    const b = btn(mod);
    if (!b) return { module: mod, error: 'no button' };
    const resBefore = res.length;
    const t0 = performance.now();
    let lastMut = t0;
    let firstChange = null;
    const mo = new MutationObserver(() => { lastMut = performance.now(); });
    mo.observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
    b.click();
    await new Promise(done => {
      const iv = setInterval(() => {
        const now = performance.now();
        if (firstChange === null && lastMut > t0) firstChange = lastMut - t0;
        const quietMut = now - lastMut;
        const quietNet = now - Math.max(lastNet, t0);
        if (quietMut > 250 && quietNet > 300) { clearInterval(iv); done(); }
      }, 40);
      setTimeout(() => { clearInterval(iv); done(); }, 9000);
    });
    const t1 = performance.now();
    mo.disconnect();
    const reqs = res.slice(resBefore);
    return {
      module: mod,
      activePanel: activeAt(),
      firstDomChangeMs: firstChange === null ? null : Math.round(firstChange),
      settleMs: Math.round(t1 - t0),
      requests: reqs.length,
      bytes: reqs.reduce((s, r) => s + r.size, 0),
      reqList: reqs.map(r => r.name)
    };
  }

  (async () => {
    for (let pass = 1; pass <= 2; pass++) {
      const p = { pass, passName: pass === 1 ? 'warmup' : 'measured', items: [] };
      window.__perfState.passes.push(p);
      for (const m of MODULES) {
        p.items.push(await measure(m));
        await sleep(120);
      }
      if (pass === 1) await sleep(400);
    }
    const b = btn('bku'); if (b) b.click();
    await sleep(500);
    window.__perfState.done = true;
    window.__perfRunning = false;
  })();

  return { ok: true, started: true, modules: MODULES };
})()

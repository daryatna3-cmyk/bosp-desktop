(async () => {
  const MODULES = ['arkas','bku','pajak','rekap','ro','belanja','barekon','lam','sptjm','bhp'];
  const content = document.querySelector('main.content');
  if (!content) return { error: 'no main.content' };
  if (window.__perfRunning) return { error: 'already running' };
  window.__perfRunning = true;

  const log = [];
  const origFetch = window.fetch;
  window.fetch = async function (...a) {
    const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
    const rec = { path: u.split('?')[0], q: (u.split('?')[1] || '').slice(0, 70), t0: performance.now() };
    log.push(rec);
    try {
      const r = await origFetch.apply(this, a);
      rec.status = r.status; rec.dur = Math.round(performance.now() - rec.t0);
      return r;
    } catch (e) { rec.status = 'ERR'; rec.dur = Math.round(performance.now() - rec.t0); throw e; }
  };

  const btn = m => document.querySelector('.nav-item[data-module="' + m + '"]');
  const rows = () => document.querySelectorAll('main table tbody tr').length;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

  const state = { startedAt: new Date().toISOString(), passes: [], done: false };
  window.__perfState2 = state;

  async function measure(mod) {
    const b = btn(mod);
    if (!b) return { module: mod, error: 'no button' };
    const logStart = log.length;
    await raf2();
    const t0 = performance.now();
    let lastMut = t0, firstMut = null;
    const mo = new MutationObserver(() => { if (firstMut === null) firstMut = performance.now(); lastMut = performance.now(); });
    mo.observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
    b.click();
    await new Promise(done => {
      const iv = setInterval(() => {
        const now = performance.now();
        if (now - lastMut > 120) { clearInterval(iv); done(); }
      }, 20);
      setTimeout(() => { clearInterval(iv); done(); }, 12000);
    });
    const tSettle = performance.now();
    mo.disconnect();
    await raf2();
    return {
      module: mod,
      panel: document.querySelector('.panel.active') ? document.querySelector('.panel.active').id : null,
      firstMutMs: firstMut === null ? null : Math.round(firstMut - t0),
      settleMs: Math.round(tSettle - t0),
      rows: rows(),
      reqs: log.slice(logStart).map(r => ({ path: r.path, status: r.status, dur: r.dur }))
    };
  }

  for (let pass = 1; pass <= 2; pass++) {
    const p = { passName: pass === 1 ? 'pass1_warm' : 'pass2_warm', items: [] };
    state.passes.push(p);
    for (const m of MODULES) { p.items.push(await measure(m)); await sleep(100); }
    if (pass === 1) await sleep(300);
  }
  const b = btn('bku'); if (b) b.click();
  await sleep(400);
  window.fetch = origFetch;
  state.allRequests = log;
  state.done = true;
  window.__perfRunning = false;
})();
({ ok: true, started: true });

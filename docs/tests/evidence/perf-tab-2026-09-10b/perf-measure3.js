(async () => {
  const MODULES = ['pajak', 'ro', 'bku', 'rekap'];
  const content = document.querySelector('main.content');
  if (!content) return { error: 'no main.content' };
  if (window.__perfRunning) return { error: 'already running' };
  window.__perfRunning = true;

  let inflight = 0;
  const calls = [];
  const origFetch = window.fetch;
  window.fetch = function (...a) {
    const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
    const rec = { path: u.split('?')[0], t0: performance.now(), inflightAtStart: inflight };
    calls.push(rec); inflight++;
    const pr = origFetch.apply(this, a);
    return pr.then(r => { rec.status = r.status; rec.dur = Math.round(performance.now() - rec.t0); inflight--; return r; },
                 e => { rec.status = 'ERR'; rec.dur = Math.round(performance.now() - rec.t0); inflight--; throw e; });
  };

  const btn = m => document.querySelector('.nav-item[data-module="' + m + '"]');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const activePanel = () => document.querySelector('.panel.active');
  const snapshot = () => {
    const p = activePanel();
    if (!p) return { rows: 0, txt: 0, tables: 0, html: 0 };
    return { rows: p.querySelectorAll('table tbody tr').length, txt: (p.innerText || '').length, tables: p.querySelectorAll('table').length, html: p.innerHTML.length };
  };

  const state = { startedAt: new Date().toISOString(), runs: [], done: false };
  window.__perfState3 = state;

  async function run(mod) {
    const b = btn(mod); if (!b) return { module: mod, error: 'no button' };
    const base = snapshot();
    const t0 = performance.now();
    b.click();
    let timeToData = null;
    let firstPaint = null;
    let last = base;
    let stableSince = null;
    while (performance.now() - t0 < 20000) {
      await sleep(25);
      const s = snapshot();
      if (firstPaint === null && (s.html !== base.html)) firstPaint = Math.round(performance.now() - t0);
      if (timeToData === null && s.rows > 1 && s.txt > (base.txt + 20)) timeToData = Math.round(performance.now() - t0);
      if (s.html === last.html) { if (stableSince === null) stableSince = performance.now(); } else { stableSince = null; }
      last = s;
      const netIdle = inflight === 0;
      if (stableSince && performance.now() - stableSince > 400 && netIdle && performance.now() - t0 > 300) break;
    }
    const total = Math.round(performance.now() - t0);
    const s = snapshot();
    return { module: mod, firstPaintMs: firstPaint, timeToDataMs: timeToData, timeToSettledMs: total, rowsAfter: s.rows, textLenAfter: s.txt, panel: activePanel() ? activePanel().id : null };
  }

  for (let rep = 1; rep <= 2; rep++) {
    const r = { rep, items: [] };
    state.runs.push(r);
    for (const m of MODULES) { r.items.push(await run(m)); await sleep(200); }
  }
  const b = btn('bku'); if (b) b.click();
  await sleep(500);
  window.fetch = origFetch;
  state.calls = calls;
  state.done = true;
  window.__perfRunning = false;
})();
({ ok: true, started: true });

(async () => {
  const tOrigin = performance.timeOrigin;
  const nav = (performance.getEntriesByType('navigation')[0] || {});
  const rec = [];

  const snap = () => {
    const b = document.body;
    const m = (b && b.dataset) ? b.dataset.module : null;
    let visTitles = [];
    const main = document.querySelector('main');
    if (main) {
      main.querySelectorAll('h1,h2').forEach(h => {
        const r = h.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) visTitles.push(h.textContent.trim());
      });
    }
    const act = Array.from(document.querySelectorAll('button.nav-item'))
      .filter(x => (x.className || '').toString().includes('active'))
      .map(x => (x.textContent || '').trim()).join(',');
    let pt = null, ptVis = false;
    const p = document.querySelector('#page-title');
    if (p) { pt = p.textContent.trim(); const r = p.getBoundingClientRect(); ptVis = !!(r.width > 0 && r.height > 0); }
    return { m: m, a: act, v: visTitles.slice(0, 2).join('|'), pt: pt, ptVis: ptVis };
  };

  const push = () => {
    const t = Math.round(performance.now());
    const s = snap();
    rec.push({ t: t, m: s.m, a: s.a, v: s.v, pt: s.pt, ptVis: s.ptVis });
  };

  push();
  const iv = setInterval(push, 50);
  await new Promise(r => setTimeout(r, 4200));
  clearInterval(iv);
  push();

  const changes = [];
  let prevKey = null;
  rec.forEach(s => {
    const key = s.m + '//' + s.a + '//' + s.v;
    if (key !== prevKey) { changes.push({ t: s.t, m: s.m, a: s.a, v: s.v }); prevKey = key; }
  });

  const dict = {};
  rec.forEach(s => { const k = String(s.m) + '|' + String(s.a); dict[k] = (dict[k] || 0) + 1; });

  return {
    timeOrigin: tOrigin,
    navTiming: { domContentLoadedEventEnd: nav.domContentLoadedEventEnd, loadEventEnd: nav.loadEventEnd },
    nSamples: rec.length,
    firstSample: rec[0],
    lastSample: rec[rec.length - 1],
    changes: changes,
    moduleHistogram: dict,
    evidenceSamples: rec.filter((s, i) => i < 12 || i > rec.length - 4)
  };
})()

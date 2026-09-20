(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const MODS = ['rekap', 'ro', 'belanja'];
  const out = {};
  for (const mod of MODS) {
    const btn = document.querySelector('.nav-item[data-module="' + mod + '"]');
    btn.click();
    const t0 = Date.now();
    let t = null;
    while (Date.now() - t0 < 9000) {
      await sleep(400);
      const cand = Array.from(document.querySelectorAll('table')).filter(x => x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().height > 0);
      if (cand.length) { t = cand.sort((a, b) => b.querySelectorAll('tbody tr').length - a.querySelectorAll('tbody tr').length)[0]; if (t.querySelector('tbody tr')) break; }
    }
    await sleep(800);
    if (!t) { out[mod] = null; continue; }
    const rows = Array.from(t.querySelectorAll('tr')).slice(0, 4).map(tr => Array.from(tr.children).map(c => ({ t: (c.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), cs: c.colSpan || 1, rs: c.rowSpan || 1, tag: c.tagName.toLowerCase(), pos: getComputedStyle(c).position, l: getComputedStyle(c).left })));
    out[mod] = { trTotal: t.querySelectorAll('tr').length, theadTr: t.querySelectorAll('thead tr').length, first4: rows };
  }
  return out;
})()

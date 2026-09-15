(async () => {
  const TABS = ["BA REKON", "SPTJM", "LAM BA REKON", "REKAP BELANJA"];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => { if (!el) return false; if (el.clientWidth === 0 && el.clientHeight === 0) return false;
    const cs = getComputedStyle(el); return !(cs.display === 'none' || cs.visibility === 'hidden'); };
  const clickTab = async (label) => {
    const btns = Array.from(document.querySelectorAll('button, a, [role="button"]'));
    const b = btns.find(x => (x.innerText || '').replace(/\s+/g, ' ').trim().toUpperCase() === label);
    if (!b) return 'NOT_FOUND'; b.click(); await sleep(1600); return 'clicked';
  };
  const out = { vw: window.innerWidth, tabs: {} };
  for (const t of TABS) {
    const st = await clickTab(t);
    const main = document.querySelector('main');
    out.tabs[t] = {
      click: st,
      mainText: main ? main.innerText.replace(/\s+/g, ' ').trim().slice(0, 700) : null,
      mainTextLen: main ? main.innerText.trim().length : 0,
      tablesTotal: document.querySelectorAll('main table').length,
      tablesVisible: Array.from(document.querySelectorAll('main table')).filter(vis).length,
      visibleButtonsInMain: Array.from(document.querySelectorAll('main button')).filter(vis)
        .map(b => b.innerText.replace(/\s+/g, ' ').trim()).slice(0, 15),
      selects: Array.from(document.querySelectorAll('main select')).filter(vis).length,
      emptyState: (() => { const els = Array.from(document.querySelectorAll('main *')).filter(vis)
        .filter(e => /tidak ada|belum ada|kosong|no data|pilih sekolah|silakan pilih/i.test(e.innerText || '') && e.children.length === 0);
        return els.slice(0, 3).map(e => e.innerText.trim().slice(0, 120)); })()
    };
  }
  await clickTab("BKU");
  out.ts = new Date().toISOString();
  return out;
})()

(() => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => { const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const labels = window.__saLabels || [];
  const results = [];
  const activeMenu = () => { const a = document.querySelector('aside .active, [class*=sidebar] .active, a.active'); return a ? norm(a.innerText).slice(0, 40) : ''; };
  const aside = document.querySelector('aside, [class*=sidebar]');
  const btnName = b => { const im = [...b.querySelectorAll('img')].map(i => i.getAttribute('alt') || '').join(' '); return norm(b.getAttribute('aria-label') || b.title || b.innerText || im); };
  function measure(label) {
    const m = document.querySelector('main') || document.body;
    const pText = norm(m.innerText);
    const iw = innerWidth;
    const de = document.documentElement;
    const head = [...m.querySelectorAll('h1,h2,h3')].filter(vis).map(h => norm(h.innerText)).filter(Boolean).slice(0, 4);
    const tables = [...m.querySelectorAll('table')].filter(vis).length;
    const canvases = [...m.querySelectorAll('canvas')].filter(vis).length;
    const svgs = [...m.querySelectorAll('svg')].filter(vis).length;
    const spinner = [...document.querySelectorAll('[class*=spinner]')].some(el => vis(el));
    const over = { x: de.scrollWidth - iw, y: de.scrollHeight - innerHeight };
    let straddle = 0, scanned = 0;
    const inScroll = el => { let n = el.parentElement; while (n && n !== document.body) { const s = getComputedStyle(n); if (['auto', 'scroll', 'hidden', 'clip'].includes(s.overflowX)) return true; if (n.scrollWidth > n.clientWidth + 1) return true; n = n.parentElement; } return false; };
    for (const el of m.querySelectorAll('*')) {
      if (++scanned > 2500) break;
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 5 || r.height < 5) continue;
      if ((r.right - iw > 2 || -r.left > 2) && !inScroll(el)) straddle++;
    }
    const btns = [];
    for (const b of document.querySelectorAll('main button, main a, header button')) {
      if (!vis(b)) continue;
      const t = btnName(b);
      if (t && t.length <= 30 && !btns.includes(t)) btns.push(t);
    }
    const emptyHits = pText.match(/(tidak ada data|belum ada data|no data|belum tersedia|masih kosong|belum ada file|tidak tersedia)/i);
    return { label, active: activeMenu(), head, textLen: pText.length, tables, canvases, svgs, spinner, empty: emptyHits ? emptyHits[0] : null, blank: !spinner && pText.length < 60 && tables === 0 && canvases === 0 && svgs === 0, overflowX: over.x, overflowY: over.y, straddle, btns: btns.slice(0, 22), bg: getComputedStyle(document.body).backgroundColor, ls: localStorage.getItem('bosp-theme'), url: location.href };
  }
  async function closeAccountMenu() {
    const acc = document.querySelector('.account-menu');
    if (acc && vis(acc)) {
      const b = [...document.querySelectorAll('header button')].find(x => btnName(x) === 'Akun pengguna');
      if (b) { b.click(); await wait(400); }
    }
  }
  return (async () => {
    await closeAccountMenu();
    for (const label of labels) {
      const btn = aside ? [...aside.querySelectorAll('button, a')].find(x => norm(x.innerText).toUpperCase() === label) : null;
      if (!btn) { results.push({ label, error: 'nav-not-found', active: activeMenu() }); continue; }
      try {
        if (activeMenu() !== label) btn.click();
        await wait(3400);
        let spins = 0;
        while (spins < 8 && [...document.querySelectorAll('[class*=spinner]')].some(el => vis(el))) { await wait(350); spins++; }
        await wait(600);
        results.push(measure(label));
      } catch (e) { results.push({ label, error: String(e) }); }
    }
    return { labels, theme: localStorage.getItem('bosp-theme'), bg: getComputedStyle(document.body).backgroundColor, results };
  })();
})()

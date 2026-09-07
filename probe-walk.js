(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => { const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const activeMenu = () => { const a = document.querySelector('aside .active'); return a ? norm(a.innerText) : ''; };
  const panel = () => { const m = document.querySelector('main'); let p = m.querySelector('section.panel.active'); return p || m; };
  const out = [];
  const labels = window.__auditLabels || [];
  const container = document.querySelector('aside, [class*=sidebar]');
  for (const label of labels) {
    const btn = container ? [...container.querySelectorAll('button, a')].find(x => norm(x.innerText).toUpperCase() === label) : null;
    if (!btn) { out.push({ label, err: 'no-nav' }); continue; }
    try {
      if (activeMenu() !== label) btn.click();
      await wait(1600);
      const p = panel();
      const inputs = [], fileInputs = [], ctrlBtns = [];
      p.querySelectorAll('input, select').forEach(i => { if (vis(i)) inputs.push((i.tagName === 'SELECT' ? 'select' : 'input:' + (i.type || 'text')) + (i.placeholder ? ' [' + i.placeholder + ']' : '')); });
      p.querySelectorAll('input[type=file]').forEach(f => { fileInputs.push((f.closest('label') ? 'label:' : 'plain:') + (f.closest('label') || {}).innerText ? '' : ''); });
      const h = (p.querySelector('h1,h2,h3') || {}).innerText || '';
      p.querySelectorAll('button').forEach(b => {
        if (!vis(b)) return;
        const t = norm(b.innerText || '');
        if (t && t.length < 40 && btnsOk(t)) ctrlBtns.push(t);
      });
      // table inner horizontal scroll check
      let scrollInfo = [];
      p.querySelectorAll('table').forEach(tb => {
        const r = tb.getBoundingClientRect();
        const wrap = tb.parentElement;
        if (wrap && wrap.scrollWidth > wrap.clientWidth + 2) scrollInfo.push('table-wrap-scroll:' + (wrap.className || '').toString().slice(0, 40));
      });
      out.push({ label, heading: norm(h).slice(0, 50), inputs: [...new Set(inputs)].slice(0, 12), fileInputCount: fileInputs.length, ctrlBtns: [...new Set(ctrlBtns)].slice(0, 20), scrollInfo: scrollInfo.slice(0, 4) });
    } catch (e) { out.push({ label, err: String(e) }); }
  }
  function btnsOk(t) { return !/^\d+$/.test(t) && !/^(1|2|3|4|5|6|7|8|9|0)+$/.test(t) && !/(riwayat data|sinkron|notifikasi)/i.test(t); }
  return { out };
})()
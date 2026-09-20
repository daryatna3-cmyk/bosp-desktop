(async () => {
  const names = ['RKAS', 'BHP', 'PAJAK', 'REKAP SEMESTER', 'RO', 'REKAP BELANJA', 'BA REKON', 'LAM BA REKON', 'SPTJM'];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const btns = Array.from(document.querySelectorAll('button'));
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const find = n => btns.find(b => { const t = norm(b.textContent); const imgs = b.querySelectorAll('img,svg'); return t === n && imgs.length <= 2; }) || btns.find(b => norm(b.textContent) === n);
  const out = [];
  for (const n of names) {
    const b = find(n);
    if (!b) { out.push({ module: n, error: 'button not found' }); continue; }
    b.click();
    await sleep(1000);
    let res;
    try {
      res = window.__SWEEP({ role: (window.__audit && window.__audit.role) || null, module: n, width_requested: window.innerWidth, direction: 'sweep' });
    } catch (e) { res = { error: String(e) }; }
    out.push({ module: n, tableCount: res.tableCount, headers: (res.summary || []).map(s => s.headers && s.headers.length), widths: (res.summary || []).map(s => s.widths), wrapCliW: (res.summary || []).map(s => s.wrapCliW), wrapScrW: (res.summary || []).map(s => s.wrapScrW), needsH: (res.summary || []).map(s => s.needsH), err: res.error });
  }
  return { innerWidth: window.innerWidth, audited: window.__audit2 && window.__audit2.role, results: out };
})()

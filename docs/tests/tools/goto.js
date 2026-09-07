(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => { const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const activeMenu = () => { const a = document.querySelector('aside .active, [class*=sidebar] .active, a.active'); return a ? norm(a.innerText) : ''; };
  const label = window.__gotoLabel || '';
  if (!label) return { error: 'set window.__gotoLabel' };
  const container = document.querySelector('aside, [class*=sidebar]');
  const candidates = [...container.querySelectorAll('button, a, [role=menuitem], li, span, div')].filter(el => vis(el) && norm(el.innerText) === label && el.innerText.trim().length <= 40);
  if (!candidates.length) return { error: 'nav-not-found:' + label, active: activeMenu() };
  const btn = candidates[candidates.length - 1];
  const before = activeMenu();
  btn.click();
  let ok = false;
  for (let i = 0; i < 14; i++) {
    await wait(500);
    if (activeMenu() === label) { ok = true; break; }
  }
  if (!ok) { for (let i = 0; i < 8; i++) { await wait(500); if (activeMenu() === label) { ok = true; break; } } }
  await wait(1200);
  return { label, before, after: activeMenu(), ok, matchCls: (btn.className || '').toString().slice(0, 60), matchTag: btn.tagName };
})()
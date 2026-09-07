(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => { const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const phase = window.__extraPhase || '';
  const out = { phase };
  const btnName = b => { const imgs = [...b.querySelectorAll('img')].map(i => i.getAttribute('alt') || '').join(' '); return norm(b.getAttribute('aria-label') || b.title || b.innerText || imgs || ''); };
  const activeMenu = () => { const a = document.querySelector('aside .active'); return a ? norm(a.innerText) : ''; };
  const panel = () => { const m = document.querySelector('main'); let p = m.querySelector('section.panel.active, .panel.active'); if (!p || !vis(p)) p = [...m.querySelectorAll('section')].find(c => vis(c)); return p || m; };
  const overlays = () => [...document.querySelectorAll('[role=dialog], [role=menu], [class*=modal], [class*=popover]')].filter(vis).map(el => ({ cls: (el.className || '').toString().slice(0, 45), text: norm(el.innerText).slice(0, 90) })).filter(o => o.text).slice(0, 8);
  const theme = () => { const b = getComputedStyle(document.body).backgroundColor; const m = b.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); if (!m) return '?'; const l = [m[1], m[2], m[3]].map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); return l < 0.3 ? 'DARK' : 'LIGHT'; };
  const closeBtnOf = (el) => [...el.querySelectorAll('button')].find(b => { const t = norm(b.getAttribute('aria-label') || b.title || ''); const tx = norm(b.innerText); return /^(tutup|close|cancel|batal)$/i.test(t) || tx.length <= 3 && /[×✕x]/.test(tx); });
  async function dismiss() {
    for (let i = 0; i < 6; i++) {
      const els = [...document.querySelectorAll('[role=dialog], [role=menu], [class*=modal], [class*=popover]')].filter(vis);
      if (!els.length) return true;
      const b = els.map(closeBtnOf).find(Boolean);
      if (b) { b.click(); await wait(450); continue; }
      const acc = [...document.querySelectorAll('header button')].find(x => btnName(x) === 'Akun pengguna');
      if (acc && els.some(e => (e.className || '').toString().includes('account-menu'))) { acc.click(); await wait(450); continue; }
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await wait(350);
    }
    return false;
  }

  if (phase === 'settings') {
    const acc = [...document.querySelectorAll('header button')].find(x => btnName(x) === 'Akun pengguna');
    if (acc) acc.click();
    await wait(700);
    const mi = [...document.querySelectorAll('button')].find(x => norm(x.innerText || '') === 'Pengaturan Akun' && vis(x));
    if (!mi) { out.error = 'menu-Pengaturan-Akun-not-found'; }
    else {
      mi.click();
      await wait(2200);
      const p = panel();
      out.activeMenu = activeMenu();
      out.heading = norm((p.querySelector('h1,h2,h3') || {}).innerText || '').slice(0, 60);
      out.theme = theme();
      out.bodyBg = getComputedStyle(document.body).backgroundColor;
      const btns = [];
      p.querySelectorAll('button').forEach(b => { if (vis(b)) { const t = norm(b.innerText || ''); if (t && t.length < 40) btns.push(t); } });
      out.buttons = [...new Set(btns)].slice(0, 15);
      const inputs = [];
      p.querySelectorAll('input').forEach(i => { if (vis(i)) inputs.push((i.type || 'text') + '[' + (i.placeholder || '') + ']'); });
      out.inputs = inputs.slice(0, 10);
      out.overflowX = document.documentElement.scrollWidth - innerWidth;
      out.panelTextLen = norm(p.innerText).length;
    }
  } else if (phase === 'riwayat') {
    await dismiss();
    const r = [...document.querySelectorAll('header button')].find(x => btnName(x).startsWith('Riwayat'));
    if (!r) { out.error = 'no riwayat button'; }
    else {
      r.click();
      await wait(3500);
      out.overlays = overlays();
      out.theme = theme();
      out.activeMenu = activeMenu();
    }
  } else if (phase === 'notifikasi') {
    await dismiss();
    const n = [...document.querySelectorAll('header button')].find(x => btnName(x).startsWith('Notifikasi'));
    if (!n) { out.error = 'no notifikasi button'; }
    else {
      n.click();
      await wait(1500);
      out.overlays = overlays();
      out.theme = theme();
    }
  } else if (phase === 'closepopups') {
    out.result = await dismiss();
    out.remaining = overlays();
  } else if (phase === 'state') {
    const p = panel();
    out.activeMenu = activeMenu();
    out.heading = norm((p.querySelector('h1,h2,h3') || {}).innerText || '').slice(0, 60);
    out.theme = theme();
    out.overlays = overlays();
  }
  return out;
})()
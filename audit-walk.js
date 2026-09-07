(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => { const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const rgb = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); return m ? [+m[1], +m[2], +m[3]] : null; };
  const lum = c => { const a = rgb(c); if (!a) return 1; return a.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
  const ratio = (fg, bg) => { const l1 = lum(fg), l2 = lum(bg); const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]; return (hi + 0.05) / (lo + 0.05); };
  function effBg(el) {
    let n = el;
    while (n && n !== document.documentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') return bg;
      n = n.parentElement;
    }
    const b = getComputedStyle(document.body).backgroundColor;
    return (b && b !== 'transparent' && b !== 'rgba(0, 0, 0, 0)') ? b : 'rgb(255,255,255)';
  }
  const btnName = b => { const imgs = [...b.querySelectorAll('img')].map(i => i.getAttribute('alt') || '').join(' '); return norm(b.getAttribute('aria-label') || b.title || b.innerText || imgs || ''); };
  const panelActive = () => {
    const main = document.querySelector('main');
    if (!main) return null;
    let p = main.querySelector('section.panel.active, .panel.active');
    if (!p || !vis(p)) p = [...main.querySelectorAll('section')].find(c => vis(c));
    return p || main;
  };
  const mainHeading = () => { const p = panelActive(); if (!p) return ''; const h = p.querySelector('h1,h2,h3'); return h ? norm(h.innerText).slice(0, 110) : ''; };
  const overlayEls = () => [...document.querySelectorAll('[role=dialog], [role=menu], [class*=modal], [class*=popover], [class*=drawer]')].filter(vis);
  const visibleOverlays = () => overlayEls().map(el => ({ cls: (el.className || '').toString().slice(0, 50), text: norm(el.innerText).slice(0, 120) })).filter(o => o.text);
  const isDark = () => { const b = effBg(document.body); return lum(b) < 0.3; };
  const accBtn = () => [...document.querySelectorAll('header button')].find(b => btnName(b) === 'Akun pengguna');
  const accountVisible = () => { const m = document.querySelector('.account-menu'); return !!m && vis(m); };
  const closeBtnOf = (el) => [...el.querySelectorAll('button')].find(b => { const t = norm(b.getAttribute('aria-label') || b.title || ''); const tx = norm(b.innerText); return /^(tutup|close|cancel|batal)$/i.test(t) || (/tutup|close|cancel/i.test(t)) || (tx.length <= 3 && /[×✕x]/.test(tx)); });
  async function dismissAll() {
    for (let i = 0; i < 8; i++) {
      const els = overlayEls();
      if (!els.length) return true;
      if (accountVisible()) { const a = accBtn(); if (a) { a.click(); await wait(450); continue; } }
      const anyBtn = els.map(closeBtnOf).find(Boolean);
      if (anyBtn) { anyBtn.click(); await wait(450); continue; }
      const backdrops = [...document.querySelectorAll('[class*=backdrop]')].filter(vis).reverse();
      if (backdrops.length) { backdrops[0].click(); await wait(450); continue; }
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await wait(350);
    }
    return overlayEls().length === 0;
  }
  async function clickTopbar(name) {
    const b = [...document.querySelectorAll('header button')].find(x => btnName(x) === name || btnName(x).startsWith(name));
    if (!b) return false;
    b.click(); await wait(750); return true;
  }
  const clickThemeToggle = async () => {
    const tb = [...document.querySelectorAll('button')].find(x => norm(x.innerText || '') === 'Tema' || norm(x.getAttribute('aria-label') || '') === 'Tema');
    if (!tb) return false;
    tb.click(); await wait(600); return true;
  };
  const clickText = async (txt) => { const b = [...document.querySelectorAll('button')].find(x => norm(x.innerText || '') === txt && vis(x)); if (!b) return false; b.click(); return true; };
  const activeMenu = () => { const a = document.querySelector('aside .active, [class*=sidebar] .active, a.active'); return a ? norm(a.innerText).slice(0, 40) : null; };
  window.__prog = window.__prog || [];
  const log = m => window.__prog.push(m);

  async function audit(phase, tab) {
    const iw = innerWidth, ih = innerHeight;
    const st = { phase, tab, url: location.href, title: document.title };
    st.viewport = [iw, ih];
    st.theme = isDark() ? 'DARK' : 'LIGHT';
    st.themeBodyBg = effBg(document.body);
    st.htmlBg = getComputedStyle(document.documentElement).backgroundColor;
    st.activeMenu = activeMenu();
    st.heading = mainHeading();
    const panel = panelActive();
    const pText = norm(panel.innerText);
    st.panelTextLen = pText.length;
    st.tableCount = panel.querySelectorAll('table').length;
    st.canvasCount = panel.querySelectorAll('canvas').length;
    st.svgCount = panel.querySelectorAll('svg').length;
    st.spinnerVisible = !!document.querySelector('[class*=spinner]:not([class*=hidden]), [class*=progress]:not([class*=hidden])');
    st.emptyState = pText.match(/(tidak ada data|belum ada data|no data|belum tersedia|masih kosong|not found)/i);
    st.emptyState = st.emptyState ? st.emptyState[0] : null;
    st.blankLikely = !st.spinnerVisible && pText.length < 60 && st.tableCount === 0 && st.canvasCount === 0 && st.svgCount === 0;
    const de = document.documentElement;
    st.docOverflowXpx = de.scrollWidth - iw;
    st.bodyScrollW = document.body.scrollWidth;
    const overflowAncestor = el => { let n = el.parentElement; while (n && n !== document.body) { const st2 = getComputedStyle(n); const ox = st2.overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return true; if (n.scrollWidth > n.clientWidth + 1) return true; n = n.parentElement; } return false; };
    const offenders = [];
    let scanned = 0;
    for (const el of panel.querySelectorAll('*')) {
      if (++scanned > 2200) break;
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 5 || r.height < 5) continue;
      const overR = r.right - iw, overL = -r.left;
      if ((overR > 2 || overL > 2) && !overflowAncestor(el)) {
        offenders.push({ cls: (el.className || el.tagName).toString().slice(0, 60), rightOver: Math.round(overR), leftOver: Math.round(overL), w: Math.round(r.width) });
      }
    }
    st.straddleCount = offenders.length;
    st.straddlers = offenders.slice(0, 6);
    const bigSurfaces = [];
    const walk = (el, depth) => {
      if (depth > 3 || !vis(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width * r.height >= iw * ih * 0.10 && !/^(BODY|HTML|TABLE|IMG|VIDEO|CANVAS|SVG|SECTION)$/.test(el.tagName)) {
        const bg = effBg(el);
        const lg = lum(bg);
        if ((isDark() && lg > 0.6) || (!isDark() && lg < 0.06)) {
          bigSurfaces.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), bg, areaPct: Math.round(r.width * r.height / (iw * ih) * 100) });
        }
      }
      for (const c of el.children) walk(c, depth + 1);
    };
    if (panel) walk(panel, 0);
    st.overlays = visibleOverlays();
    const btns = [];
    for (const b of document.querySelectorAll('main button, main a, header button')) {
      if (!vis(b)) continue;
      const t = norm(b.innerText || b.getAttribute('aria-label') || '');
      if (t && t.length <= 34 && btns.length < 25) btns.push(t);
    }
    st.visibleButtons = [...new Set(btns)];
    const ci = [];
    let scanned2 = 0;
    for (const el of panel.querySelectorAll('*')) {
      if (++scanned2 > 3000) break;
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 4) continue;
      const hasText = Array.from(el.childNodes).some(n => n.nodeType === 3 && norm(n.textContent).length >= 2);
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      const fg = cs.color;
      if (!fg || fg === 'transparent' || fg.includes('0, 0, 0, 0)')) continue;
      const fs = parseFloat(cs.fontSize) || 14, fw = parseInt(cs.fontWeight) || 400;
      const bg = effBg(el);
      const rat = ratio(fg, bg);
      const isLarge = fs >= 24 || (fs >= 18.66 && fw >= 700);
      if (rat < (isLarge ? 3 : 4.2)) {
        ci.push({ cls: (el.className || el.tagName).toString().slice(0, 46), s: norm(el.innerText).slice(0, 36), fg, bg, fs, r: +rat.toFixed(2) });
        if (ci.length >= 10) break;
      }
    }
    ci.sort((a, b) => a.r - b.r);
    st.contrastIssues = ci;
    st.bigSurfaces = bigSurfaces;
    return st;
  }

  const labels = (window.__auditLabels || []);
  const results = [];
  const doPopup = window.__auditPopupDone ? false : true;
  log('start:' + labels.join(','));
  if (doPopup) {
    await dismissAll();
    const ct = activeMenu() || '?';
    try {
      if (await clickTopbar('Akun pengguna')) {
        results.push(await audit('popup:menu-akun', ct));
        log('akun');
        if (await clickThemeToggle()) { results.push(await audit('popup:submenu-tema', ct)); log('tema'); }
      }
      await dismissAll(); log('akunClosed');
    } catch (e) { results.push({ phase: 'popup-akun', error: String(e) }); }
    try {
      if (await clickTopbar('Riwayat data')) { results.push(await audit('popup:riwayat', ct)); log('riwayat'); }
      await dismissAll(); log('riwayatClosed');
    } catch (e) { results.push({ phase: 'popup-riwayat', error: String(e) }); }
    window.__auditPopupDone = true;
  }

  const container = document.querySelector('aside, [class*=sidebar]');
  for (const label of labels) {
    const btn = container ? [...container.querySelectorAll('button, a')].find(x => norm(x.innerText).toUpperCase() === label) : null;
    if (!btn) { results.push({ phase: 'tab', tab: label, error: 'nav-not-found' }); continue; }
    try {
      await dismissAll();
      if (activeMenu() !== label) { btn.click(); }
      await wait(2600);
      let spins = 0;
      while (spins < 6 && document.querySelector('[class*=spinner]:not([class*=hidden])')) { await wait(350); spins++; }
      await wait(700);
      results.push(await audit('tab', label));
      log('tab:' + label);
    } catch (e) { results.push({ phase: 'tab', tab: label, error: String(e) }); }
  }
  return { labelsProcessed: labels, themeAtEnd: isDark() ? 'DARK' : 'LIGHT', results };
})()
(() => {
  const cs = el => getComputedStyle(el);
  const cap = (s, n) => (s === null || s === undefined ? '' : String(s)).replace(/\s+/g, ' ').slice(0, n || 400);
  const rect = el => { const r = el.getBoundingClientRect(); return {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)}; };

  const out = { url: location.href, title: document.title, ts: Date.now() };

  // headings
  out.headings = Array.from(document.querySelectorAll('h1,h2,h3')).slice(0, 6).map(h => ({tag: h.tagName, t: cap(h.textContent, 80)}));

  // body background / theme
  const b = cs(document.body);
  out.body = { bgColor: b.backgroundColor, bgImage: cap(b.backgroundImage, 300), color: b.color, font: b.fontFamily };
  out.html = { bgColor: cs(document.documentElement).backgroundColor, bgImage: cap(cs(document.documentElement).backgroundImage, 300) };

  // CSS variables hint
  const rs = cs(document.documentElement);
  const want = ['--bg','--bg2','--surface','--card','--glass','--accent','--primary','--glow','--radius','--border','--text','--muted'];
  const vars = {};
  for (const p of rs) { if (want.some(k => p.startsWith(k))) vars[p] = rs.getPropertyValue(p).trim().slice(0, 80); }
  out.cssVars = vars;

  // Light leak: large visible surfaces that are near-white
  const nearWhite = [];
  document.querySelectorAll('body *').forEach(el => {
    if (el.offsetWidth < 30 || el.offsetHeight < 30) return;
    if (el.offsetWidth > 300 && el.offsetHeight > 40) {
      const s = cs(el);
      const m = s.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) { if (+m[1] > 235 && +m[2] > 235 && +m[3] > 235) nearWhite.push({tag: el.tagName, cls: cap(el.className, 70), bg: s.backgroundColor}); }
    }
  });
  out.lightLeak_candidates = nearWhite.slice(0, 12);

  // Horizontal overflow
  const vw = document.documentElement.clientWidth;
  out.viewport = vw;
  out.docOverflow = { docScrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, overflowX: cs(document.body).overflowX };
  const offenders = [];
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > vw + 2 || r.left < -2)) {
      const s = cs(el);
      offenders.push({tag: el.tagName, cls: cap(el.className, 60), right: Math.round(r.right), w: Math.round(r.width), pos: s.position});
    }
  });
  out.overflowOffenders = offenders.slice(0, 15);

  // Glass surfaces
  const glass = [];
  document.querySelectorAll('aside, nav, header, main, section, div, form').forEach(el => {
    if (el.offsetWidth < 50) return;
    const s = cs(el);
    const bf = s.backdropFilter !== 'none' || s.webkitBackdropFilter !== 'none';
    const bg = s.backgroundColor;
    const alpha = bg.includes('rgba') ? parseFloat(bg.split(',')[3]) : (bg.includes('rgb') ? 1 : -1);
    const translucent = alpha > 0 && alpha < 0.96;
    if ((bf || translucent) && (el.offsetWidth > 150 || /card|panel|glass|surface|header|aside|nav|modal|menu/i.test(String(el.className)))) {
      glass.push({tag: el.tagName, cls: cap(el.className, 70), bg, alpha: +alpha.toFixed(2), backdrop: bf ? cap(bf, 120) : 'none', radius: s.borderRadius, shadow: cap(s.boxShadow, 140)});
    }
  });
  out.glass = glass.slice(0, 20);
  out.glassCount = glass.length;

  // Cards / depth
  const cards = [];
  document.querySelectorAll('[class*="card"],[class*="panel"],[class*="box"],[class*="surface"],[class*="widget"],[class*="stat"]').forEach(el => {
    if (el.offsetWidth < 80) return;
    const s = cs(el);
    cards.push({tag: el.tagName, cls: cap(el.className, 80), bg: s.backgroundColor, border: s.borderColor, radius: s.borderRadius, shadow: cap(s.boxShadow, 200), hasGlassBg: s.backdropFilter !== 'none'});
  });
  out.cards = cards.slice(0, 25);
  out.cardCount = cards.length;

  // Ambient glow
  const glows = [];
  document.querySelectorAll('body *').forEach(el => {
    if (el.offsetWidth < 40) return;
    const s = cs(el);
    const bi = s.backgroundImage;
    if (bi.includes('radial-gradient') && (el.offsetWidth > 120 || /glow|orb|blob|hero|bg/i.test(String(el.className)))) {
      glows.push({tag: el.tagName, cls: cap(el.className, 70), bg: cap(bi, 200)});
    }
  });
  out.ambientGlow = { radial: glows.slice(0, 12), radialCount: glows.length };

  // Tables
  const table = document.querySelector('table');
  if (table) {
    const th = table.querySelector('thead th');
    const td = table.querySelector('tbody td');
    const sTh = th ? cs(th) : null;
    const sTd = td ? cs(td) : null;
    out.table = {
      rows: table.querySelectorAll('tbody tr').length,
      thBg: sTh && sTh.backgroundColor, thColor: sTh && sTh.color, thBorder: sTh && sTh.borderBottomColor,
      tdBg: sTd && sTd.backgroundColor, tdColor: sTd && sTd.color, tdFont: sTd && sTd.fontSize,
      wrapper: cap((table.parentElement && table.parentElement.className), 60)
    };
  }

  // Buttons
  const btn = document.querySelector('main button, body button');
  if (btn) { const s = cs(btn); out.primaryButton = { t: cap(btn.textContent, 30), bg: s.backgroundImage !== 'none' ? cap(s.backgroundImage,150) : s.backgroundColor, color: s.color, radius: s.borderRadius, shadow: cap(s.boxShadow, 160), border: s.borderColor }; }

  // Inputs
  out.inputs = Array.from(document.querySelectorAll('input, select, textarea')).slice(0, 8).map(el => {
    const s = cs(el);
    return {tag: el.tagName, type: el.type || '', placeholder: !!el.placeholder, bg: s.backgroundColor, color: s.color, border: s.borderColor, radius: s.borderRadius};
  });

  // interaction selectors present in stylesheets
  let sheetSel = [];
  try {
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch(e) { continue; }
      for (const r of rules) {
        if (r.selectorText && /(:hover|:focus|autofill|::placeholder|focus-visible)/.test(r.selectorText)) sheetSel.push(r.selectorText);
      }
    }
  } catch (e) {}
  out.interactionSelectors = Array.from(new Set(sheetSel)).slice(0, 40);

  // nav items
  out.navItems = Array.from(document.querySelectorAll('aside button, nav button, aside a, nav a, [class*="menu"] button')).filter(el => el.offsetParent !== null && el.textContent.trim().length < 30).slice(0, 20).map(el => ({t: cap(el.textContent, 25), bg: cs(el).backgroundColor, color: cs(el).color, cls: cap(el.className, 60)}));

  return out;
})()

(() => {
  const vis = el => { try { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; } catch (e) { return false; } };
  const fmt = el => {
    if (!el) return null;
    const c = getComputedStyle(el);
    const bg = c.backgroundColor;
    const alphaMatch = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    let a = 1;
    if (alphaMatch && alphaMatch[4] !== undefined) a = parseFloat(alphaMatch[4]);
    return {
      tag: el.tagName, cls: (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString().slice(0, 36),
      bg: bg, bgA: Math.round(a * 100) / 100,
      bgImg: (c.backgroundImage || '').slice(0, 70),
      fg: c.color, border: c.borderTopWidth + ' ' + c.borderTopColor,
      radius: c.borderRadius, shadow: c.boxShadow === 'none' ? 'none' : c.boxShadow.slice(0, 90),
      glass: c.backdropFilter && c.backdropFilter !== 'none' ? c.backdropFilter.slice(0, 50) : 'none',
      opacity: c.opacity
    };
  };
  const first = sel => { const els = [...document.querySelectorAll(sel)]; return els.find(vis) || els[0] || null; };
  const out = { url: location.href, title: document.title };
  const body = document.body;
  const bc = getComputedStyle(body);
  out.global = {
    htmlBg: getComputedStyle(document.documentElement).backgroundColor,
    bodyBg: bc.backgroundColor, bodyFg: bc.color, bodyBgImg: bc.backgroundImage.slice(0, 140),
    darkCls: document.documentElement.className, metaTheme: (document.querySelector('meta[name=theme-color]') || {}).content || ''
  };
  const rv = {};
  const rootCS = getComputedStyle(document.documentElement);
  for (const s of rootCS) { if (s.indexOf('--') === 0) { const v = rootCS.getPropertyValue(s).trim(); if (/rgba?\(|#|gradient/i.test(v)) rv[s] = v; } }
  out.cssVars = rv;
  out.sidebar = fmt(first('aside.sidebar, aside, .sidebar, nav'));
  out.topbar = fmt(first('[role=banner], header, .header, .topbar'));
  out.main = fmt(first('main, [role=main]'));
  const cards = [...document.querySelectorAll('[class*=card],[class*=Card]')].filter(vis);
  const cds = []; let i = 0;
  for (const el of cards) { if (i >= 5) break; const f = fmt(el); if (!f || f.bg === 'rgba(0, 0, 0, 0)' || cds.some(x => x.bg === f.bg && x.shadow === f.shadow)) continue; cds.push(f); i++; }
  out.cards = cds;
  const tbl = first('table');
  if (tbl) { const tcs = getComputedStyle(tbl); out.table = { borderCollapse: tcs.borderCollapse, tableBg: tcs.backgroundColor, headCell: fmt(first('table th')), bodyCell: fmt(first('table td')), cellBorder: (getComputedStyle(document.querySelector('table td') || tbl).borderTopWidth) + ' ' + (getComputedStyle(document.querySelector('table td') || tbl).borderTopColor) }; }
  out.buttons = [...document.querySelectorAll('button')].filter(vis).slice(0, 6).map(b => { const img = b.querySelector('img'); const f = fmt(b); f.txt = ((b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 16) || (img && img.alt) || b.getAttribute('aria-label') || ''); return f; });
  out.controls = [...document.querySelectorAll('input, select, textarea')].filter(vis).slice(0, 4).map(fmt);
  const h = first('h1, h2, h3'); if (h) { out.heading = Object.assign(fmt(h), { text: (h.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 36) }); }
  const a = first('a'); if (a) out.link = fmt(a);
  const p = first('p'); if (p) out.paragraph = Object.assign(fmt(p), { text: (p.innerText || '').trim().slice(0, 28) });
  let shadow = 0, glass = 0, alphaLow = 0, grad = 0, checked = 0;
  const els = [...document.querySelectorAll('body *')];
  const step = Math.max(1, Math.floor(els.length / 500));
  for (let k = 0; k < els.length; k += step) { const el = els[k]; if (!vis(el)) continue; const c = getComputedStyle(el); checked++;
    if (c.boxShadow !== 'none') shadow++;
    if (c.backdropFilter && c.backdropFilter !== 'none') glass++;
    if (c.backgroundImage.indexOf('gradient') >= 0) grad++;
    const m = c.backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (m && m[4] !== undefined) { const av = parseFloat(m[4]); if (av > 0 && av < 0.99) alphaLow++; }
  }
  out.texture = { elementsChecked: checked, withShadow: shadow, withGlassFilter: glass, withGradientBg: grad, translucentBgCount: alphaLow };
  out.canvases = document.querySelectorAll('canvas').length;
  return out;
})()

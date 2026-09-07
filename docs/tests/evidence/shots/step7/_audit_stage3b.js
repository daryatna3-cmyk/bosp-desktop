(() => {
  const css = (el, p) => getComputedStyle(el, p);
  const res = { page: { href: location.href, vw: innerWidth, vh: innerHeight } };

  // 1) Glass/backdrop-filter count (elements + pseudos)
  let bfCount = 0; const bfSamples = [];
  const all = [...document.querySelectorAll('*')];
  for (const el of all) {
    for (const p of [null, '::before', '::after']) {
      const s = css(el, p);
      if (s.backdropFilter && s.backdropFilter !== 'none') { bfCount++; if (bfSamples.length < 6) bfSamples.push({ cls: (el.className || el.tagName).toString().slice(0, 70), p: p || '', bf: s.backdropFilter.slice(0, 70) }); }
    }
  }
  res.backdropBlur = { count: bfCount, samples: bfSamples };

  // 2) Translucent "glass" panels: rounded, sizable, bg alpha in (0.02,0.9)
  const panels = [];
  for (const el of all) {
    const s = css(el);
    if (s.position === 'absolute' || s.position === 'fixed') continue;
    const m = s.backgroundColor.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
    if (!m) continue;
    const a = parseFloat(m[4]);
    const r = el.getBoundingClientRect();
    if (a > 0.02 && a < 0.9 && r.width > 220 && r.height > 40 && r.top < innerHeight && +s.borderRadius.replace('px', '') >= 8) {
      panels.push({ cls: (el.className || el.tagName).toString().slice(0, 70), bg: s.backgroundColor, radius: s.borderRadius, area: Math.round(r.width * r.height) });
    }
  }
  res.translucentPanels = panels.slice(0, 14);

  // 3) Gradient color palette used anywhere (elements + pseudos), with owner classes
  const seen = {};
  const owners = {};
  const grab = (bg, owner) => {
    if (!bg) return;
    const re = /rgba?\([\d,\s.]+\)|#[0-9a-fA-F]{3,8}/g; let mt;
    while ((mt = re.exec(bg)) !== null) { const c = mt[0]; if (/rgb/.test(c) && /,\s*0(\.0+)?\)\s*$/.test(c) && !/rgba\([\d,.\s]+,\s*0\.0\d/.test(c)) continue; seen[c] = (seen[c] || 0) + 1; owners[c] = owners[c] || owner; }
  };
  for (const el of all) {
    const cls = (el.className || el.tagName).toString().slice(0, 60);
    grab(css(el).backgroundImage, cls);
    grab(css(el, '::before').backgroundImage, cls + '::before');
    grab(css(el, '::after').backgroundImage, cls + '::after');
  }
  res.gradientPalette = Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([c, n]) => ({ color: c, n, owner: owners[c] }));

  // 4) Big-region backgrounds (shell/content) incl. pseudos — ambient evidence
  const shells = [];
  for (const sel of ['body', '#root', '.app-shell', '.main-col', '.content', '.topbar', '.sidebar', 'aside']) {
    const el = document.querySelector(sel);
    if (!el) continue;
    shells.push({ sel, bg: css(el).backgroundColor, bi: (css(el).backgroundImage || '').slice(0, 260), before: (css(el, '::before').backgroundImage || '').slice(0, 200), after: (css(el, '::after').backgroundImage || '').slice(0, 200) });
  }
  res.shells = shells;

  // 5) any element whose bg is a radial with non-blue dominant hint (violet/teal/gold search)
  const hueHits = [];
  for (const el of all) {
    const bi = css(el).backgroundImage || '';
    if (!bi.includes('radial-gradient') && !bi.includes('linear-gradient')) continue;
    if (/teal|violet|purple|fuchsia|amber|gold|yellow/i.test(bi) === false && !/rgba\((139|168|124),\s*(9[0-9]|1[0-9]{2}|2[0-9]{2}),\s*2[0-9]{2}|rgba\(251,\s*1[89][0-9]|rgba\(45,\s*2[01][0-9]|rgba\(20,\s*18[0-9]|rgba\((2[01][0-9]|1[89][0-9]),\s*1[67][0-9],\s*5[0-9]\)/.test(bi)) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 30) hueHits.push({ cls: (el.className || el.tagName).toString().slice(0, 70), bg: bi.slice(0, 220), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) });
  }
  res.hueHits = hueHits.slice(0, 12);

  return res;
})()

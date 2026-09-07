(() => {
  const css = (el) => getComputedStyle(el);
  const res = { page: { href: location.href, title: document.title, vw: innerWidth, vh: innerHeight } };

  res.theme = {
    scheme: css(document.documentElement).colorScheme,
    mediaDark: matchMedia('(prefers-color-scheme: dark)').matches,
    htmlBg: css(document.documentElement).backgroundColor,
    bodyBg: css(document.body).backgroundColor,
    bodyBgImage: (css(document.body).backgroundImage || '').slice(0, 220),
  };

  const aside = document.querySelector('aside');
  if (aside) {
    res.nav = [...aside.querySelectorAll('a, button')].map((el) => ({
      t: (el.getAttribute('aria-label') || el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50),
      href: el.getAttribute('href') || '',
    })).filter((x) => x.t || x.href);
  }

  // topbar candidate: sticky/fixed near top, wide & short
  let topbar = null;
  const all = [...document.querySelectorAll('*')];
  for (const el of all) {
    const s = css(el);
    if ((s.position === 'sticky' || s.position === 'fixed') && parseFloat(s.top) <= 8) {
      const r = el.getBoundingClientRect();
      if (r.height > 20 && r.height < 160 && r.width > 400 && r.top >= -10) {
        topbar = { tag: el.tagName, cls: (el.className || '').toString().slice(0, 90), bg: s.backgroundColor, bgImage: (s.backgroundImage || '').slice(0, 120), backdrop: s.backdropFilter, shadow: s.boxShadow.slice(0, 80), h: Math.round(r.height) };
        break;
      }
    }
  }
  res.topbar = topbar;

  // single pass: glass, light leaks, wide els, ambient radial grads, card-ish surfaces
  let glassCount = 0; const glassSamples = [];
  const leaks = []; const wide = []; const radial = [];
  for (const el of all) {
    const s = css(el);
    if (s.backdropFilter && s.backdropFilter !== 'none') { glassCount++; if (glassSamples.length < 6) glassSamples.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 80), bf: s.backdropFilter.slice(0, 90), bg: s.backgroundColor }); }
    const m = s.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m && +m[1] >= 246 && +m[2] >= 246 && +m[3] >= 246) {
      const r = el.getBoundingClientRect();
      if (r.width > 90 && r.height > 18 && r.width * r.height < 4e8) {
        leaks.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), area: Math.round(r.width * r.height) });
      }
    }
    const r = el.getBoundingClientRect();
    if (r.width > innerWidth + 4 && r.left < innerWidth && r.left > -50) {
      wide.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), w: Math.round(r.width), l: Math.round(r.left) });
    }
    const bi = s.backgroundImage || '';
    if (bi.includes('radial-gradient')) radial.push({ cls: (el.className || '').toString().slice(0, 70), bg: bi.slice(0, 200) });
  }
  res.glass = { count: glassCount, samples: glassSamples };
  res.lightLeaks = leaks.slice(0, 12);
  res.wideEls = wide.slice(0, 8);
  res.ambientRadials = radial.slice(0, 8);
  res.overflow = { docScrollW: document.documentElement.scrollWidth, docClientW: document.documentElement.clientWidth, hasHScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };

  return res;
})()

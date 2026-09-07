(() => {
  const de = document.documentElement;
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const cssBg = (el) => {
    const c = cs(el);
    if (!c) return null;
    return { img: c.backgroundImage, col: c.backgroundColor, pos: c.position, display: c.display, visibility: c.visibility, top: c.top, bottom: c.bottom, left: c.left, transform: c.transform, w: c.width, h: c.height, oy: c.overflowY, ox: c.overflowX };
  };
  const out = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    dpr: window.devicePixelRatio,
    themeLS: (() => { try { return localStorage.getItem('bosp-theme'); } catch (e) { return 'err'; } })(),
    htmlClass: de.className,
    bodyClass: document.body.className,
    rootOverflow: { scrollW: de.scrollWidth, clientW: de.clientWidth, dx: de.scrollWidth - de.clientWidth, scrollH: de.scrollHeight, clientH: de.clientHeight },
    bodyOverflow: { scrollW: document.body.scrollWidth, clientW: document.body.clientWidth, dx: document.body.scrollWidth - document.body.clientWidth },
    aside: cssBg(document.querySelector('aside.sidebar, aside')),
    sidebarCls: document.querySelector('aside.sidebar, aside')?.className || null,
    header: cssBg(document.querySelector('header.topbar, header')),
    main: cssBg(document.querySelector('main')),
    layout: (() => {
      const cont = document.querySelector('main, .content, .main-content, [class*=content]');
      return cont ? { cls: String(cont.className).slice(0, 60), ...cssBg(cont) } : null;
    })(),
    mobileCandidates: (() => {
      const sels = ['.mobile-bar', '.mobilebar', '.bottom-nav', '.bottomnav', '.tabbar', '.mobile-nav', '.mobileNav', '.mobile-top', '.mobile-header', '.nav-mobile', '[class*=bottomBar]', '[class*=BottomBar]', '[class*=mobileBar]', '[class*=mobileNav]', '[class*=MobileNav]'];
      const hits = [];
      for (const s of sels) {
        const els = Array.from(document.querySelectorAll(s));
        for (const el of els.slice(0, 3)) {
          const st = cssBg(el);
          if (st && st.display !== 'none' && st.visibility !== 'hidden') hits.push({ s, cls: String(el.className).slice(0, 60), ...st });
        }
      }
      return hits;
    })(),
    wideOffenders: (() => {
      const cw = document.documentElement.clientWidth;
      const list = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        const st = cs(el);
        if (!st || st.display === 'none' || st.visibility === 'hidden') continue;
        if (r.right > cw + 2 || r.left < -2) {
          list.push({ tag: el.tagName, cls: String(el.className).slice(0, 60), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) });
          if (list.length >= 6) break;
        }
      }
      return list;
    })()
  };
  return out;
})()

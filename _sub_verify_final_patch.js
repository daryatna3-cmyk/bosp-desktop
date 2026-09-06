(() => {
  const cs = (el, p) => el ? getComputedStyle(el).getPropertyValue(p) : null;
  const out = { viewport: innerWidth + 'x' + innerHeight, items: {} };
  const grab = (name, selector, props) => {
    const el = document.querySelector(selector);
    if (!el) { out.items[name] = { missing: true }; return; }
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    const item = { tag: el.tagName, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    props.forEach(p => { item[p] = st.getPropertyValue(p); });
    if (st.backgroundImage && st.backgroundImage !== 'none') item.bgImage = st.backgroundImage.slice(0, 220);
    out.items[name] = item;
  };
  const P = ['backgroundColor', 'backgroundImage', 'color', 'borderColor', 'borderTopColor', 'borderBottomColor', 'borderRightColor', 'borderLeftColor', 'borderRadius', 'boxShadow', 'fontSize', 'fontWeight'];
  grab('body', 'body', P);
  grab('app-shell', '.app-shell', P);
  grab('content', '.content', P);
  grab('topbar', '.topbar', P);
  grab('sidebar', '.sidebar', P);
  grab('side-logo', '.side-logo', P);
  grab('nav-active', '.nav-item.active', P);
  grab('nav-item', '.nav-item:not(.active)', P);
  grab('school-info', '.school-info', P);
  grab('sum-card', '.sum-card', P);
  grab('table-card', '.table-card', P);
  grab('btn-blue', '.btn-blue', P);
  grab('btn-green', '.btn-green', P);
  grab('btn-green', '.btn-green', P);
  grab('btn-review', '.btn-review-pdf, .btn-review, [class*=review]', P);
  grab('btn-download', '.btn-viled-file, .btn-download, [class*=unduh]', P);
  grab('page-head', '.page-head', P);

  // Table
  const th = document.querySelector('thead th');
  if (th) {
    const st = getComputedStyle(th);
    out.items['th'] = { color: st.color, backgroundColor: st.backgroundColor, bgImage: st.backgroundImage && st.backgroundImage !== 'none' ? st.backgroundImage.slice(0, 220) : null, fontWeight: st.fontWeight };
  }
  const tbody = document.querySelector('tbody');
  if (tbody) {
    const rows = Array.from(tbody.querySelectorAll('tr'));
    const samples = {};
    rows.slice(0, 12).forEach((tr, i) => {
      const st = getComputedStyle(tr);
      const key = (st.backgroundColor) + '|' + (st.color);
      if (!samples[key]) samples[key] = { rowIdx: i, text: (tr.textContent || '').trim().slice(0, 60), bg: st.backgroundColor, color: st.color, bgImage: st.backgroundImage !== 'none' ? st.backgroundImage.slice(0,120) : null };
    });
    out.items['tbodyRows'] = { total: rows.length, samples: Object.values(samples).slice(0, 8), zebra: true };
    // hover row color
    const r0 = rows[0];
    out.items['rowFirst'] = { bg: cs(r0, 'background-color'), tdColor: cs(r0.querySelector('td'), 'color') };
    // check thead tr
  }
  // category styling markers: find rows whose first data cell has empty kode rekenig & text indentation
  const trs = tbody ? Array.from(tbody.querySelectorAll('tr')) : [];
  const cats = [];
  trs.forEach((tr, i) => {
    const tds = Array.from(tr.querySelectorAll('td'));
    if (tds.length > 4) {
      const code = (tds[1] ? tds[1].textContent : '').trim();
      const uraian = (tds[3] ? tds[3].textContent : '').trim();
      if (!code && uraian) {
        const st = getComputedStyle(tr);
        cats.push({ i, text: uraian.slice(0, 45), bg: st.backgroundColor, color: st.color, bgImage: st.backgroundImage !== 'none' ? st.backgroundImage.slice(0, 140) : null });
      }
    }
  });
  out.items['categoryRows'] = cats.slice(0, 6);

  // Overflow
  const de = document.documentElement;
  out.overflow = { scrollW: de.scrollWidth, clientW: de.clientWidth, innerW: innerWidth, hOverflow: de.scrollWidth > de.clientWidth };
  if (de.scrollWidth > innerWidth) {
    const wide = [];
    document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.right > innerWidth + 2 || r.left < -2) { const s = getComputedStyle(el); if (s.position !== 'fixed') wide.push({ tag: el.tagName, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60), right: Math.round(r.right), left: Math.round(r.left), w: Math.round(r.width) }); } });
    out.overflow.wideElements = wide.slice(0, 10);
  }
  // nav items
  out.nav = Array.from(document.querySelectorAll('.sidebar .nav-item, .sidebar nav button, aside button')).map(b => ({ txt: (b.textContent || '').trim().slice(0, 40), active: !!b.className.toString().includes('active') }));
  return out;
})()

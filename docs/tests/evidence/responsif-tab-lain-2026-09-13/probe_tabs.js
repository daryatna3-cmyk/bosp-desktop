(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (el) => { const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(2), y: +b.y.toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2), right: +b.right.toFixed(2), bottom: +b.bottom.toFixed(2) }; };
  const iw = window.innerWidth, ih = window.innerHeight;
  const mods = Array.from(document.querySelectorAll('#nav .nav-item')).filter((e) => !e.closest('.sidebar-settings')).filter((e) => e.offsetWidth || e.offsetHeight).map((e) => e.dataset.module);
  const res = [];
  for (let k = 0; k < mods.length; k++) {
    const m = mods[k];
    const el = document.querySelector('#nav .nav-item[data-module="' + m + '"]');
    el.click();
    await sleep(1100);
    const rec = { click: m, iw: iw, ih: ih, bodyModule: document.body.dataset.module || null, activeNav: (document.querySelector('.nav-item.active') || {}).dataset ? document.querySelector('.nav-item.active').dataset.module : null, pageTitle: (document.querySelector('#page-title') || {}).textContent ? document.querySelector('#page-title').textContent.trim() : null, ovX: document.documentElement.scrollWidth - window.innerWidth, docH: document.documentElement.scrollHeight };
    const tw = document.querySelector('.table-wrap');
    rec.tableWrap = tw ? Object.assign(R(tw), { scrollWidth: tw.scrollWidth, clientWidth: tw.clientWidth, maxHeight: getComputedStyle(tw).maxHeight, overflowX: getComputedStyle(tw).overflowX, overflowY: getComputedStyle(tw).overflowY, scrollH: tw.scrollHeight, clientH: tw.clientHeight }) : null;
    const tc = document.querySelector('.table-card');
    const tb = document.querySelector('.table-toolbar');
    const tr = document.querySelector('.toolbar-right');
    rec.tableCard = tc ? R(tc) : null;
    rec.tableToolbar = tb ? R(tb) : null;
    rec.toolbarRight = tr ? R(tr) : null;
    rec.toolbarRightBeyond = (tc && tr) ? (tr.getBoundingClientRect().right > tc.getBoundingClientRect().right) : null;
    rec.toolbarCount = document.querySelectorAll('.table-toolbar').length;
    rec.toolbarRightCount = document.querySelectorAll('.toolbar-right').length;
    const ds = document.querySelector('.doc-sheet');
    rec.docSheet = ds ? Object.assign(R(ds), { scrollWidth: ds.scrollWidth, clientWidth: ds.clientWidth, clipped: ds.scrollWidth > ds.clientWidth + 1, overflowX: getComputedStyle(ds).overflowX }) : null;
    rec.docSheetCount = document.querySelectorAll('.doc-sheet').length;
    rec.docSheetAll = Array.from(document.querySelectorAll('.doc-sheet')).slice(0, 4).map((d) => Object.assign(R(d), { sw: d.scrollWidth, cw: d.clientWidth, clipped: d.scrollWidth > d.clientWidth + 1 }));
    rec.sumCards = Array.from(document.querySelectorAll('.sum-card')).map((c) => Object.assign(R(c), { text: c.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) }));
    const top = document.querySelector('.topbar');
    rec.topbar = top ? R(top) : null;
    const content = document.querySelector('.content');
    rec.content = content ? R(content) : null;
    const ph = document.querySelector('.page-head');
    rec.pageHead = ph ? R(ph) : null;
    rec.topbarOverlapContent = (top && content) ? Math.max(0, +(top.getBoundingClientRect().bottom - content.getBoundingClientRect().top).toFixed(2)) : null;
    rec.topbarOverlapPageHead = (top && ph) ? Math.max(0, +(top.getBoundingClientRect().bottom - ph.getBoundingClientRect().top).toFixed(2)) : null;
    const nrs = document.querySelector('#regional-school-select');
    const ers = document.querySelector('#editor-regional-school-select');
    rec.regionalSelect = nrs ? Object.assign(R(nrs), { display: getComputedStyle(nrs).display, overflowViewport: nrs.getBoundingClientRect().right > window.innerWidth }) : null;
    rec.editorRegionalSelect = ers ? Object.assign(R(ers), { display: getComputedStyle(ers).display, overflowViewport: ers.getBoundingClientRect().right > window.innerWidth }) : null;
    const over = [];
    let inScrollerCount = 0;
    const all = document.querySelectorAll('body *');
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!(e.offsetWidth || e.offsetHeight)) continue;
      const b = e.getBoundingClientRect();
      if (b.width <= 0 || b.height <= 0) continue;
      if (b.right > window.innerWidth + 0.5) {
        const inScroll = !!(e.closest('.table-wrap') || e.closest('.doc-sheet') || e.closest('.sidebar'));
        if (inScroll) { inScrollerCount++; continue; }
        over.push({ tag: e.tagName, id: e.id || null, cls: (typeof e.className === 'string' ? e.className : '').slice(0, 60), w: +b.width.toFixed(2), right: +b.right.toFixed(2), overflowPx: +(b.right - window.innerWidth).toFixed(2) });
      }
    }
    over.sort((a, b) => b.right - a.right);
    rec.overflowing = over.slice(0, 20);
    rec.overflowingCount = over.length;
    rec.overflowingInsideScrollerCount = inScrollerCount;
    res.push(rec);
  }
  window.__kabTab = window.__kabTab || [];
  window.__kabTab.push({ iw: iw, rows: res });
  return { iw: iw, tabs: res.map((r) => r.click + '->' + r.bodyModule + ' ovX=' + r.ovX + ' overNoScroll=' + r.overflowingCount + ' overInScroll=' + r.overflowingInsideScrollerCount) };
})()

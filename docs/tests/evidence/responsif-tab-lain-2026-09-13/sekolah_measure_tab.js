(async () => {
  window.__T = window.__T || [];
  const MODS = ['arkas', 'bku', 'pajak', 'rekap', 'ro', 'belanja', 'barekon', 'lam', 'sptjm', 'bhp', 'unduh'];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rectOf = el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; };
  const inter = (a, b) => {
    if (!a || !b) return 0;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return (w > 0 && h > 0) ? (w * h) : 0;
  };
  const isVis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const out = [];
  for (const m of MODS) {
    const btn = document.querySelector('.nav-item[data-module="' + m + '"]');
    if (btn) btn.click();
    for (let i = 0; i < 25; i++) { await sleep(120); if (document.body.dataset.module === m) break; }
    await sleep(400);
    const panel = document.querySelector('.panel.active');
    const pid = panel ? panel.id : null;
    let titleEl = null, titleTxt = null;
    if (panel) {
      const cands = Array.from(panel.querySelectorAll('h2'));
      titleEl = cands.find(isVis) || null;
      titleTxt = titleEl ? titleEl.textContent.trim() : null;
    }
    const pt = document.querySelector('#page-title');
    const tw = panel ? panel.querySelector('.table-wrap') : null;
    const vw = panel ? panel.querySelector('#view-wrap') : null;
    const tb = panel ? panel.querySelector('.table-toolbar') : null;
    const tr = panel ? panel.querySelector('.toolbar-right') : null;
    const card = tw ? tw.closest('.table-card') : (vw ? vw.closest('.table-card') : null);
    const ds = panel ? panel.querySelector('.doc-sheet') : null;
    const tbc = document.querySelector('.topbar');
    const ct = document.querySelector('.content');
    const ph = document.querySelector('.page-head:not([style*="display: none"])');
    const sumAll = Array.from(document.querySelectorAll('.sum-card'));
    const sumVis = sumAll.filter(isVis);
    const wrapInfo = el => el ? {
      id: el.id || null, cls: el.className, rect: rectOf(el), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
      needsHScroll: el.scrollWidth > el.clientWidth + 1,
      maxHeight: getComputedStyle(el).maxHeight, overflowX: getComputedStyle(el).overflowX, overflowY: getComputedStyle(el).overflowY,
      cardRect: el.closest('.table-card') ? rectOf(el.closest('.table-card')) : null
    } : null;
    const searchVis = panel ? Array.from(panel.querySelectorAll('.search-input, input[type="search"], input[placeholder*="ari"]')).filter(isVis).map(e => ({ id: e.id || null, ph: e.placeholder || null, rect: rectOf(e) })) : [];
    const rec = {
      module: m, width: window.innerWidth,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      bodyModule: document.body.dataset.module || null,
      activeNav: (document.querySelector('.nav-item.active') || { dataset: {} }).dataset.module || null,
      activePanelId: pid,
      pageTitle: titleTxt,
      pageTitleSource: titleEl ? (titleEl.id || 'panel h2') : null,
      pageTitleRect: titleEl ? rectOf(titleEl) : null,
      globalPageTitle: pt ? { text: pt.textContent.trim(), rect: rectOf(pt) } : null,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      tableWrap: wrapInfo(tw),
      viewWrap: wrapInfo(vw),
      tableToolbar: tb ? { present: true, rect: rectOf(tb), scrollWidth: tb.scrollWidth, clientWidth: tb.clientWidth, cardRight: card ? rectOf(card).right : null } : { present: false },
      toolbarRight: tr ? { present: true, rect: rectOf(tr), cardRect: card ? rectOf(card) : null, overflowsCard: card ? (tr.getBoundingClientRect().right > card.getBoundingClientRect().right + 1) : null } : { present: false },
      docSheet: ds ? { present: true, rect: rectOf(ds), scrollWidth: ds.scrollWidth, clientWidth: ds.clientWidth, clippedH: ds.scrollWidth > ds.clientWidth + 1 } : { present: false, note: 'no .doc-sheet in DOM' },
      sumCardsTotal: sumAll.length,
      sumCardsVisible: sumVis.length,
      sumCards: sumVis.map(c => ({ rect: rectOf(c), text: c.textContent.trim().replace(/\s+/g, ' ').slice(0, 100) })),
      visibleSearchInputs: searchVis,
      topbar: tbc ? { present: true, rect: rectOf(tbc), height: getComputedStyle(tbc).height } : { present: false },
      content: ct ? { present: true, rect: rectOf(ct) } : { present: false },
      pageHead: ph ? { present: true, cls: ph.className, rect: rectOf(ph) } : { present: false },
      overlapTopbarContent: (tbc && ct) ? inter(rectOf(tbc), rectOf(ct)) : 0,
      overlapTopbarPageHead: (tbc && ph) ? inter(rectOf(tbc), rectOf(ph)) : 0
    };
    window.__T.push(rec);
    out.push([m, pid, titleTxt, rec.overflowX,
      rec.tableWrap ? rec.tableWrap.scrollWidth + '/' + rec.tableWrap.clientWidth : '-',
      rec.viewWrap ? rec.viewWrap.scrollWidth + '/' + rec.viewWrap.clientWidth : '-',
      rec.toolbarRight.present ? Math.round(rec.toolbarRight.rect.right) : '-',
      rec.toolbarRight.present && rec.toolbarRight.cardRect ? (rec.toolbarRight.overflowsCard ? 'OVER' : 'ok') : '-',
      rec.sumCardsVisible, rec.topbar.present ? Math.round(rec.topbar.rect.h) : '-', rec.overlapTopbarContent, rec.overlapTopbarPageHead]);
  }
  out.unshift(['module', 'panel', 'title', 'ovfX', 'tw(scroll/client)', 'view(scroll/client)', 'tr.right', 'trVsCard', 'sumVis', 'topbar.h', 'ovTBxContent', 'ovTBxHead']);
  return out;
})()

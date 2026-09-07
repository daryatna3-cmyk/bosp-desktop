(() => {
  const cs = (el, p) => { const s = getComputedStyle(el); return p ? s.getPropertyValue(p).trim() : s; };
  const cap = s => (s === null || s === undefined ? '' : String(s)).replace(/\s+/g, ' ').slice(0, 260);
  const out = { url: location.href };

  const one = (sel, label) => {
    const el = document.querySelector(sel);
    if (!el) { out[label] = null; return; }
    const s = cs(el);
    const p = s && cs(el, '::before') ? null : null;
    out[label] = {
      tag: el.tagName, cls: cap(el.className),
      bgImage: cap(s.backgroundImage), bgColor: s.backgroundColor,
      backdrop: cap(s.backdropFilter + ' ' + s.webkitBackdropFilter),
      shadow: cap(s.boxShadow), radius: s.borderRadius,
      border: s.borderColor, color: s.color
    };
    if (['.nav-item','.nav-item.active'].includes(sel)) {
      const before = getComputedStyle(el, '::before');
      const after = getComputedStyle(el, '::after');
      out[label + '-before'] = { bg: cap(before.backgroundImage), bgc: before.backgroundColor, shadow: cap(before.boxShadow) };
      out[label + '-after'] = { bg: cap(after.backgroundImage), bgc: after.backgroundColor, shadow: cap(after.boxShadow) };
    }
  };

  one('aside.sidebar', 'sidebar');
  one('header.topbar', 'topbar');
  one('main.content', 'mainContent');
  one('.nav-item.active', 'navActive');
  one('.nav-item:not(.active)', 'navNormal');
  one('.sum-card', 'sumCard');
  one('.table-card', 'tableCard');
  one('.import-box', 'importBox');
  one('.panel.active', 'activePanel');
  one('.doc-block', 'docBlock');
  one('.page-head', 'pageHead');
  one('.cards-row', 'cardsRow');

  // backdrop-filter summary on major surfaces
  out.backdropSummary = {};
  ['aside.sidebar','header.topbar','main.content','.sum-card','.table-card','.panel.active'].forEach(sel => {
    const el = document.querySelector(sel);
    if (el) out.backdropSummary[sel] = cap(getComputedStyle(el).backdropFilter);
  });

  // auto-fill rules anywhere in CSS
  let autoFill = [];
  try { for (const sh of document.styleSheets) { let r; try { r = sh.cssRules; } catch(e) { continue; }
    for (const x of r) if (x.selectorText && /autofill|:-webkit-autofill|selection/i.test(x.selectorText)) autoFill.push(x.selectorText);
  } } catch (e) {}
  out.autoFillSelectors = Array.from(new Set(autoFill));

  // visible inputs only
  out.visibleInputs = Array.from(document.querySelectorAll('input, select, textarea')).filter(el => el.offsetParent !== null).slice(0, 12).map(el => {
    const s = cs(el); const r = el.getBoundingClientRect();
    return { tag: el.tagName, type: el.type || '', bg: s.backgroundColor, color: s.color, border: s.borderColor, radius: s.borderRadius, boxShadow: cap(s.boxShadow), inModal: !!el.closest('[class*="modal"],[class*="dialog"],[class*="popup"],[class*="dropdown"],[class*="menu"]') };
  });

  // light-background visible inputs anywhere
  out.lightInputsVisible = Array.from(document.querySelectorAll('input, select, textarea')).filter(el => el.offsetParent !== null).map(el => {
    const s = cs(el);
    return /rgba?\((\d+),\s*(\d+),\s*(\d+)/.test(s.backgroundColor) && +s.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)[1] > 210 ? { tag: el.tagName, type: el.type, bg: s.backgroundColor, color: s.color, inModal: !!el.closest('[class*="modal"],[class*="dialog"]') } : null;
  }).filter(Boolean);

  // charts
  out.charts = {
    canvas: document.querySelectorAll('canvas').length,
    svg: document.querySelectorAll('main svg, .panel.active svg').length,
    recharts: !!document.querySelector('.recharts-wrapper'),
    chartjs: !!document.querySelector('.chartjs-size-monitor') || !![...document.querySelectorAll('script')].find(s => /chart/i.test(s.src))
  };

  // visible light panels (candidate light leak) inside the ACTIVE panel only
  const act = document.querySelector('.panel.active');
  out.activePanelLight = [];
  if (act) act.querySelectorAll('*').forEach(el => {
    const r = el.getBoundingClientRect();
    if (el.offsetWidth < 40 || r.width < 40) return;
    const s = cs(el); const m = s.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m && +m[1] > 235 && +m[2] > 235 && +m[3] > 235) out.activePanelLight.push({ tag: el.tagName, cls: cap(el.className), bg: s.backgroundColor });
  });

  return out;
})()

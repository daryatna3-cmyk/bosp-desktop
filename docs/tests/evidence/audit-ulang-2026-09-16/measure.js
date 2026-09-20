(() => {
  const now = new Date().toISOString();
  const W = window.innerWidth, H = window.innerHeight, dpr = window.devicePixelRatio;
  const vis = el => { if(!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width>0 && r.height>0 && cs.display!=='none' && cs.visibility!=='hidden'; };
  const txt = (el, n) => el ? (el.textContent||'').replace(/\s+/g,' ').trim().slice(0, n||40) : null;
  const sel = el => { if(!el) return null; let s = el.tagName.toLowerCase(); if(el.id) s += '#'+el.id; const c=(el.className&&el.className.toString().trim()); if(c) s += '.'+c.split(/\s+/).slice(0,3).join('.'); return s; };
  const metric = (el, label, extra) => {
    if(!el) return Object.assign({label, found:false, note:'TIDAK TERUKUR'}, extra||{});
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return Object.assign({label, found:true, tag:el.tagName, selector:sel(el), textSample:txt(el,55),
      fontSize:cs.fontSize, fontWeight:cs.fontWeight, lineHeight:cs.lineHeight,
      display:cs.display, position:cs.position, visible:vis(el),
      rect_w:+r.width.toFixed(2), rect_h:+r.height.toFixed(2)}, extra||{});
  };
  const iconMetric = el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return {tag:el.tagName, cls:(el.className&&el.className.toString()||'').slice(0,40)||null,
      rect_w:+r.width.toFixed(2), rect_h:+r.height.toFixed(2),
      css_w:cs.width, css_h:cs.height, visible:vis(el), parentText:txt(el.parentElement,24)};
  };
  const aggIcons = list => { const m={};
    list.forEach(i=>{const k=i.tag+'|'+i.rect_w+'x'+i.rect_h+'|'+i.css_w+'x'+i.css_h; if(!m[k])m[k]={tag:i.tag,rect_w:i.rect_w,rect_h:i.rect_h,css_w:i.css_w,css_h:i.css_h,count:0,examples:[]}; m[k].count++; if(m[k].examples.length<3)m[k].examples.push(i.cls||i.parentText||'-');});
    return Object.values(m); };
  const tables = Array.from(document.querySelectorAll('table'));
  let mainTable = null;
  for(const t of tables){ if(!vis(t)) continue;
    const th = t.querySelector('thead th') || t.querySelector('th') || Array.from(t.querySelectorAll('th')).find(Boolean);
    const td = Array.from(t.querySelectorAll('td')).find(c=>txt(c));
    if(th && td){ mainTable = t; break; } }
  const thEl = mainTable ? (mainTable.querySelector('thead th') || mainTable.querySelector('th')) : null;
  const tdEl = mainTable ? (Array.from(mainTable.querySelectorAll('tbody td')).find(c=>txt(c)) || Array.from(mainTable.querySelectorAll('td')).find(c=>txt(c))) : null;
  const stickyEls = Array.from(document.querySelectorAll('[class*="sticky"],[class*="Sticky"]')).filter(vis).map(e=>({selector:sel(e),position:getComputedStyle(e).position,fontSize:getComputedStyle(e).fontSize}));
  const titleEl = Array.from(document.querySelectorAll('#page-title,h1,h2,h3,.page-title,.module-title')).find(e=>{const t=txt(e);return t&&/BUKU KAS UMUM|LAM BA REKON|^BHP|REKON/i.test(t)&&vis(e);}) || null;
  const tbScopes = Array.from(document.querySelectorAll('.table-toolbar, #table-toolbar, .toolbar')).filter(vis);
  let tbScope = tbScopes.find(s=>Array.from(s.querySelectorAll('button, a.btn')).some(e=>vis(e)&&txt(e))) || tbScopes[0] || null;
  const btnCand = Array.from(document.querySelectorAll('button, a.btn')).filter(e=>vis(e)&&txt(e)&&/toolbar|btn-/i.test((e.className||'').toString()+' '+((e.parentElement&&e.parentElement.className)||'').toString()));
  let tbBtn = btnCand[0] || null, tbBtnNote = null;
  if(!tbBtn){ const hid = document.querySelector('.toolbar-right button'); tbBtn = hid || null; tbBtnNote = 'TIDAK ADA tombol toolbar terlihat; elemen diukur saat hidden (display:'+(hid?getComputedStyle(hid).display:'-')+')'; }
  const sbLabel = Array.from(document.querySelectorAll('aside .nav-item, .sidebar .nav-item, nav .nav-item')).find(vis) || null;
  const iconsOf = root => Array.from(root.querySelectorAll('svg, img')).filter(vis).map(iconMetric);
  const sideRoot = document.querySelector('aside, .sidebar') || document.createElement('div');
  const toolsRoot = tbScope || document.createElement('div');
  const bannerRoot = document.querySelector('header, .banner') || document.createElement('div');
  const mainVisibleButtons = Array.from(document.querySelectorAll('main button, #view-wrap button, .content button')).filter(e=>vis(e)&&txt(e)).map(e=>({selector:sel(e), text:txt(e,25), fontSize:getComputedStyle(e).fontSize, fontWeight:getComputedStyle(e).fontWeight})).slice(0,8);
  const target = /(\bth\b|\btd\b|\btable\b|\.table-wrap|\btr\b)/;
  const rules = [];
  const scan = (rs, stack) => { for(const rule of rs){
      if(rule.type === CSSRule.MEDIA_RULE){ const cond = rule.conditionText || rule.media.mediaText; let matches=false; try{matches=window.matchMedia(cond).matches;}catch(e){}
        scan(rule.cssRules, stack.concat([{cond,matches}])); }
      else if(rule.type === CSSRule.STYLE_RULE){ if(/font-size/.test(rule.cssText) && target.test(rule.selectorText||'')){
        rules.push({href:null, media: stack.length? stack.map(m=>m.cond).join(' AND ') : '(top-level)', matchesNow: stack.length? stack.every(m=>m.matches) : true, mediaIsWidth: stack.length? stack.some(m=>/width/.test(m.cond)) : false, selectorText: rule.selectorText, cssText: rule.cssText}); } } } };
  for(const ss of Array.from(document.styleSheets)){ let r; try{r=ss.cssRules;}catch(e){continue;} if(!r)continue;
    const b=rules.length; scan(r,[]); for(let i=b;i<rules.length;i++) rules[i].href = ss.href || '(inline <style>)'; }
  return {__result: {
    measuredAt: now, url: location.href, innerWidth: W, innerHeight: H, devicePixelRatio: dpr,
    viewportMetaContent: (document.querySelector('meta[name="viewport"]')||{content:'TIDAK ADA'}).content,
    activeNavText: txt(document.querySelector('aside .nav-item.active, .nav-item.active'), 30),
    elements: {
      tableHeaderCell_th: metric(thEl, 'table <th> header cell (thead th, position:sticky)', {otherStickyElements: stickyEls}),
      tableBodyCell_td: metric(tdEl, 'table <td> body cell'),
      moduleTitle: metric(titleEl, 'module title'),
      toolbarButton: metric(tbBtn, 'toolbar button', tbBtnNote?{note:tbBtnNote}:{}),
      sidebarMenuLabel: metric(sbLabel, 'sidebar menu label')
    },
    mainVisibleButtons,
    icons: {sidebar: aggIcons(iconsOf(sideRoot)), toolbar: aggIcons(iconsOf(toolsRoot)), banner: aggIcons(iconsOf(bannerRoot)),
            sidebarRawCount: iconsOf(sideRoot).length, toolbarRawCount: iconsOf(toolsRoot).length, bannerRawCount: iconsOf(bannerRoot).length},
    mediaFontRules_activeNow: rules.filter(r=>r.matchesNow),
    mediaFontRules_notActive: rules.filter(r=>!r.matchesNow).map(r=>({media:r.media, selectorText:r.selectorText, cssText:r.cssText}))
  }};
})()

(() => {
  const now = new Date().toISOString();
  const W = window.innerWidth, H = window.innerHeight, dpr = window.devicePixelRatio;
  const vis = el => { if(!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width>0 && r.height>0 && cs.display!=='none' && cs.visibility!=='hidden'; };
  const txt = (el, n) => el ? (el.textContent||'').replace(/\s+/g,' ').trim().slice(0, n||40) : null;
  const sel = el => { if(!el) return null; let s = el.tagName.toLowerCase(); if(el.id) s += '#'+el.id; const c=(el.className&&el.className.toString().trim()); if(c) s += '.'+c.split(/\s+/).slice(0,2).join('.'); return s; };
  const M = (el, label) => { if(!el) return {label, found:false, note:'TIDAK TERUKUR'};
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return {label, sel:sel(el), text:txt(el,30), found:true, fs:cs.fontSize, fw:cs.fontWeight, lh:cs.lineHeight, pos:cs.position, disp:cs.display, vis:vis(el), rw:+r.width.toFixed(2), rh:+r.height.toFixed(2)}; };
  const IM = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return {t:el.tagName, rw:+r.width.toFixed(2), rh:+r.height.toFixed(2), cw:cs.width, ch:cs.height, cls:(el.className&&el.className.toString()||'').slice(0,24), pt:txt(el.parentElement,18)}; };
  const agg = list => { const m={}; list.forEach(i=>{const k=i.t+'|'+i.rw+'x'+i.rh+'|'+i.cw+'x'+i.ch; if(!m[k])m[k]={t:i.t,rw:i.rw,rh:i.rh,cw:i.cw,ch:i.ch,n:0,ex:[]}; m[k].n++; if(m[k].ex.length<2)m[k].ex.push(i.cls||i.pt||'-');}); return Object.values(m); };
  let mainTable=null; for(const t of Array.from(document.querySelectorAll('table'))){ if(!vis(t)) continue;
    const th=t.querySelector('thead th')||t.querySelector('th'); const td=Array.from(t.querySelectorAll('td')).find(c=>txt(c));
    if(th&&td){ mainTable=t; break; } }
  const thEl = mainTable?(mainTable.querySelector('thead th')||mainTable.querySelector('th')):null;
  const tdEl = mainTable?(Array.from(mainTable.querySelectorAll('tbody td')).find(c=>txt(c))||Array.from(mainTable.querySelectorAll('td')).find(c=>txt(c))):null;
  const titleEl = Array.from(document.querySelectorAll('#view-title,#page-title,h1,h2,.page-title')).find(e=>{const t=txt(e);return t&&/BUKU KAS UMUM|LAM BA REKON|^BHP|REKON/i.test(t)&&vis(e);})||null;
  const btn = Array.from(document.querySelectorAll('button, a.btn')).filter(e=>vis(e)&&txt(e)&&/toolbar|btn-/i.test((e.className||'').toString()+' '+((e.parentElement&&e.parentElement.className)||'').toString()));
  let tbBtn = btn[0]||null, note=null;
  if(!tbBtn){ const hid=document.querySelector('.toolbar-right button'); tbBtn=hid||null; note='TIDAK ADA tombol toolbar terlihat; diukur saat hidden (display:'+(hid?getComputedStyle(hid).display:'-')+')'; }
  const sb = Array.from(document.querySelectorAll('aside .nav-item, .sidebar .nav-item, nav .nav-item')).find(vis)||null;
  const io = root => Array.from(root.querySelectorAll('svg, img')).filter(vis).map(IM);
  const sideRoot=document.querySelector('aside, .sidebar')||document.createElement('div');
  const tbRoot=Array.from(document.querySelectorAll('.table-toolbar, #table-toolbar, .toolbar')).filter(vis)[0]||document.createElement('div');
  const bnRoot=document.querySelector('header, .banner')||document.createElement('div');
  const target=/(\bth\b|\btd\b|\btable\b|\.table-wrap|\btr\b)/; const rules=[];
  const scan=(rs,st)=>{ for(const r of rs){ if(r.type===CSSRule.MEDIA_RULE){ const c=r.conditionText||r.media.mediaText; let m=false; try{m=window.matchMedia(c).matches;}catch(e){} scan(r.cssRules, st.concat([{c,m}])); }
    else if(r.type===CSSRule.STYLE_RULE && /font-size/.test(r.cssText) && target.test(r.selectorText||'')) rules.push({media:st.length?st.map(x=>x.c).join(' AND '):'(top-level)', now:st.length?st.every(x=>x.m):true, w:st.length?st.some(x=>/width/.test(x.c)):false, s:r.selectorText}); } };
  for(const ss of Array.from(document.styleSheets)){ let r; try{r=ss.cssRules;}catch(e){continue;} if(r) scan(r,[]); }
  const act=rules.filter(r=>r.now);
  return {__result:{at:now, w:W, h:H, dpr, vp:(document.querySelector('meta[name="viewport"]')||{content:'TIDAK ADA'}).content, nav:txt(document.querySelector('.nav-item.active'),25),
    tableFound: !!mainTable,
    th: M(thEl,'th'), td: M(tdEl,'td'), title: M(titleEl,'title'), toolbarBtn: Object.assign(M(tbBtn,'toolbarBtn'), note?{note}:{}), sidebar: M(sb,'sidebar'),
    icons:{sidebar:agg(io(sideRoot)), toolbar:agg(io(tbRoot)), banner:agg(io(bnRoot)), sidebarN:io(sideRoot).length, toolbarN:io(tbRoot).length},
    mediaActive: act.map(r=>r.s + ' @ ' + r.media), mediaActiveWidthRules: act.filter(r=>r.w).length, mediaInactiveCount: rules.length-act.length}};
})()

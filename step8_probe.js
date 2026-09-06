(() => {
  const q = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const st = getComputedStyle(el); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const cs = (el, p) => el ? getComputedStyle(el).getPropertyValue(p).trim() : null;
  const txt = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : null;
  const meta = el => el ? { tag: el.tagName.toLowerCase(), id: el.id || null, cls: (typeof el.className === 'string' ? el.className : '').split(/\s+/).filter(Boolean).slice(0,4).join('.') || null } : null;

  const res = {};

  // -- exact URL + viewport
  res.url = location.href;
  res.viewport = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, dpr: window.devicePixelRatio };
  res.docTitle = document.title;

  // -- active account / role: search body text + attributes for role tokens
  const bodyText = document.body ? document.body.innerText : '';
  const roleTokens = ['ADMIN_KABUPATEN','ADMIN_SEKOLAH','KABUPATEN','SEKOLAH','ADMIN','OPERATOR','KOTA','PROVINSI'];
  res.accountTokensFoundInBody = roleTokens.filter(t => bodyText.toUpperCase().includes(t)).slice(0, 12);
  const attrHits = [];
  all('[data-role],[role],[data-account],[data-user],*[data-jabatan]').forEach(el => {
    ['data-role','role','data-account','data-user','data-jabatan'].forEach(a => {
      const v = el.getAttribute(a);
      if (v && /ADMIN|SEKOLAH|KABUPATEN|OPERATOR|ROLE|USER/i.test(v)) { attrHits.push(a + '=' + v.slice(0,80)); }
    });
  });
  res.roleAttrHits = attrHits.slice(0, 12);
  // avatar / account button text
  const accBtn = all('button').find(b => /akun/i.test(b.innerText || '') || /pengguna/i.test(b.innerText || ''));
  res.accountButton = accBtn ? { text: txt(accBtn), cls: meta(accBtn) } : null;
  // storage scan for user/role
  let ls = null, ss = null;
  try { ls = Object.keys(localStorage); } catch (e) { ls = 'ERR:' + e.message; }
  try { ss = Object.keys(sessionStorage); } catch (e) { ss = 'ERR:' + e.message; }
  const interesting = (ls && ls.length ? ls : []).filter(k => /user|auth|sess|role|akun|login|account/i.test(k));
  const sInteresting = (ss && ss.length ? ss : []).filter(k => /user|auth|sess|role|akun|login|account/i.test(k));
  res.storageUserKeys = { local: interesting.slice(0,15), session: sInteresting.slice(0,15) };
  const roleVal = {};
  [...interesting, ...sInteresting].slice(0, 8).forEach(k => {
    try {
      const raw = (k in localStorage) ? localStorage.getItem(k) : sessionStorage.getItem(k);
      if (!raw) return;
      if (/ADMIN_KABUPATEN|ADMIN_SEKOLAH|KABUPATEN|SEKOLAH/.test(raw)) roleVal[k] = raw.slice(0, 200);
    } catch (e) {}
  });
  res.storageRoleEvidence = roleVal;

  // -- #school-info (and any element id containing 'school' or 'info')
  let si = q('#school-info');
  if (!si) si = all('[id]').find(el => /school/i.test(el.id));
  const info = {};
  if (si) {
    const r = si.getBoundingClientRect();
    const st = getComputedStyle(si);
    info.exists = true; info.id = si.id; info.cls = si.className;
    info.rect = { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom) };
    info.padding = { top: st.paddingTop, right: st.paddingRight, bottom: st.paddingBottom, left: st.paddingLeft };
    info.minHeight = st.minHeight;
    info.display = st.display;
    info.textPreview = txt(si).slice(0, 400);
  } else {
    info.exists = false;
    info.nearbySchoolIds = all('[id]').filter(el => /school|info|identitas|card/i.test(el.id)).slice(0,10).map(el => el.id);
  }
  res.schoolInfo = info;

  // -- visible text order (skip table subtree flood; capture structural order)
  const order = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => {
      if (!vis(n.parentElement)) return NodeFilter.FILTER_REJECT;
      if (n.parentElement.closest('table')) return NodeFilter.FILTER_REJECT;
      const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length < 2) return NodeFilter.FILTER_REJECT;
      if (/^\d+$/.test(t) && n.parentElement.closest('[class*=vol],[class*=row],[class*=bar]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n;
  const seen = new Set();
  while ((n = walker.nextNode()) && order.length < 80) {
    const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
    if (seen.has(t)) continue; seen.add(t);
    const p = n.parentElement;
    const role = (p.getAttribute && p.getAttribute('role')) || null;
    order.push({ text: t.slice(0, 90), node: p.tagName.toLowerCase() + (p.id ? '#' + p.id : ''), role });
  }
  res.visibleTextOrder = order;

  // -- font sizes of representative elements
  const selList = ['html','body','h1','main h1','header button','#school-info','#school-info *','th','td','#btn-excel','#btn-pdf','#btn-upload','aside','aside *'];
  const fonts = {};
  selList.forEach(s => { const el = q(s); if (el) fonts[s] = cs(el, 'font-size'); });
  // labeled stat texts (e.g. "NAMA SEKOLAH", "TOTAL RINCIAN")
  const labels = all('*').filter(el => /NAMA SEKOLAH|NPSN|TOTAL RINCIAN|JUMLAH DATA|TRIWULAN|KABUPATEN/.test(el.textContent||'') && el.children.length === 0);
  fonts.labelLeaf = labels.slice(0,8).map(el => ({ text: txt(el).slice(0,40), size: cs(el,'font-size'), weight: cs(el,'font-weight') }));
  res.fontSizes = fonts;

  // -- column layout of relevant containers
  const containers = ['#school-info', '.card', '.table-responsive', '.table-wrapper', 'main', '.content', '.container'];
  const layouts = [];
  all('#school-info, .card, .table-responsive, .table-wrapper, main, .content, .container').forEach(el => {
    if (!vis(el)) return;
    const st = getComputedStyle(el);
    layouts.push({
      el: (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/).slice(0,2).join('.') : el.tagName.toLowerCase()),
      display: st.display,
      direction: st.flexDirection || null,
      gridCols: st.gridTemplateColumns,
      gridAutoFlow: st.gridAutoFlow,
      flexWrap: st.flexWrap,
      cssColumns: st.columnCount + '/' + st.columnWidth,
      overflowX: st.overflowX,
      childCount: el.children.length
    });
  });
  res.columnLayout = layouts.slice(0, 15);

  // -- horizontal overflow
  const de = document.documentElement, bd = document.body;
  res.overflow = {
    html: { clientWidth: de.clientWidth, scrollWidth: de.scrollWidth, overflowX: de.scrollWidth > de.clientWidth + 1 },
    body: { clientWidth: bd ? bd.clientWidth : null, scrollWidth: bd ? bd.scrollWidth : null, overflowX: bd ? bd.scrollWidth > bd.clientWidth + 1 : null }
  };
  const offenders = [];
  all('*').forEach(el => { if (el.scrollWidth > el.clientWidth + 1 && vis(el)) offenders.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/).slice(0,2).join('.') : '')) + ' sw=' + el.scrollWidth + ' cw=' + el.clientWidth); });
  res.overflowEls = offenders.slice(0, 12);
  res.overflowElCount = offenders.length;

  // -- download controls
  const ctrlIds = ['#btn-excel','#btn-pdf','#btn-upload'];
  const ctrl = {};
  ctrlIds.forEach(s => {
    const el = q(s);
    ctrl[s] = el ? { present: true, tag: el.tagName.toLowerCase(), text: txt(el), cls: el.className, disabled: !!el.disabled, ariaLabel: el.getAttribute('aria-label'), btn: el.tagName.toLowerCase() === 'button' || !!el.closest('button') } : { present: false };
  });
  const byText = all('button,a').filter(b => /Unduh Excel|Unduh PDF|Review PDF|download|ekspor|export/i.test(b.textContent || '')).map(b => txt(b));
  res.downloadControls = ctrl;
  res.downloadControlsByText = byText.slice(0, 8);

  // -- global errors surfaced on page (if window has error banner)
  const errBanner = all('[class*=error],[class*=alert],[role=alert]').filter(vis).map(el => txt(el)).filter(Boolean);
  res.pageErrorBanners = errBanner.slice(0, 5);

  // -- quick interactive sanity (buttons enabled?)
  res.snapshotEvidence = {
    h1: txt(all('h1')[0]),
    schoolName: txt(q('aside')) || null
  };

  return res;
})()

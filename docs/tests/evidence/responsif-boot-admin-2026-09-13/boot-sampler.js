(() => {
  const q = (s, root) => (root || document).querySelector(s);
  const cs = (el, p) => { try { return el ? getComputedStyle(el).getPropertyValue(p) : null; } catch (e) { return 'ERR:' + e.message; } };
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x, y: +r.y, w: +r.width, h: +r.height }; };
  const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && (+s.opacity) > 0; };
  const txt = (el, n) => { try { return el ? ((el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, (n || 200))) : null; } catch (e) { return 'ERR:' + e.message; } };

  function sample() {
    const o = { tMs: performance.now(), wall: Date.now() };
    try { const shell = q('#app-shell'); o.appShellHidden = shell ? shell.classList.contains('hidden') : null; o.appShellClass = shell ? shell.className : null; } catch (e) { o.e1 = String(e); }
    try { const login = q('#login-screen'); o.loginHidden = login ? login.classList.contains('hidden') : null; o.loginClass = login ? login.className : null; } catch (e) { o.e2 = String(e); }
    const panel = q('#panel-editor');
    try { o.compact = panel ? panel.classList.contains('regional-editor-compact') : null; o.panelEditorClass = panel ? panel.className : null; } catch (e) { o.e3 = String(e); }
    o.topRowDisplay = cs(q('#panel-editor .top-row'), 'display');
    try { const c1 = q('#card-1'); o.card1 = c1 ? { rect: rect(c1), text: txt(c1, 160) } : null; } catch (e) { o.e4 = String(e); }
    try { const c2 = q('#card-2'); o.card2 = c2 ? { rect: rect(c2), text: txt(c2, 160) } : null; } catch (e) { o.e5 = String(e); }
    o.cardsRowDisplay = cs(q('#panel-editor .cards-row') || q('.cards-row'), 'display');
    const si = q('#panel-editor .school-info') || q('.school-info');
    o.schoolInfoDisplay = cs(si, 'display');
    o.schoolInfoRect = rect(si);
    o.importBoxDisplay = cs(q('#import-box'), 'display');
    o.importFileText = txt(q('#import-file'), 120);
    o.btnUploadText = txt(q('#btn-upload'), 60);
    try {
      const emptyNote = q('.regional-empty-note') || q('.empty-note') || q('#empty-note');
      o.emptyNoteFound = !!emptyNote;
      o.emptyNoteSelector = emptyNote ? (emptyNote.id || emptyNote.className) : null;
      o.emptyNoteVisible = vis(emptyNote);
      o.emptyNoteText = txt(emptyNote, 200);
    } catch (e) { o.e6 = String(e); }
    try { const rc = q('#row-count'); o.rowCountText = rc ? ((rc.innerText || rc.textContent || '').replace(/\s+/g, ' ').trim()) : null; } catch (e) { o.e7 = String(e); }
    try {
      const rows = panel ? panel.querySelectorAll('tbody tr') : [];
      o.tbodyRows = rows.length;
      o.tbodyRowTexts = Array.prototype.slice.call(rows, 0, 3).map(function (r) { return txt(r, 120); });
    } catch (e) { o.e8 = String(e); }
    o.pageTitle = txt(q('#page-title'), 80);
    o.tableTitle = txt(q('#table-title'), 80);
    try {
      const ss = q('#editor-regional-school-select');
      o.schoolSelectExists = !!ss;
      o.schoolSelectTag = ss ? ss.tagName : null;
      o.schoolSelectVisible = vis(ss);
      o.schoolSelectValue = ss ? ss.value : null;
      o.schoolSelectOptions = ss && ss.options ? ss.options.length : null;
    } catch (e) { o.e9 = String(e); }
    try { o.slotChildren = q('#editor-import-slot') ? q('#editor-import-slot').children.length : null; } catch (e) { o.e10 = String(e); }
    o.iw = window.innerWidth;
    o.activeModule = (document.body && document.body.dataset) ? (document.body.dataset.module || null) : null;
    return o;
  }

  window.__S = { data: [], timer: null, marks: [] };
  window.__S.sampleOnce = sample;
  window.__S.mark = function (label) { const m = { label: String(label), tMs: performance.now() }; window.__S.marks.push(m); window.__S.data.push({ tMs: m.tMs, wall: Date.now(), MARK: m.label }); return m; };
  window.__S.start = function () {
    if (window.__S.timer) return 'already-started';
    window.__S.data = []; window.__S.marks = []; window.__S.t0 = performance.now(); window.__S.wall0 = Date.now();
    window.__S.timer = setInterval(function () { try { window.__S.data.push(sample()); } catch (e) { window.__S.data.push({ tMs: performance.now(), fatal: String(e) }); } }, 50);
    return 'started@' + performance.now().toFixed(1);
  };
  window.__S.stop = function () { if (window.__S.timer) { clearInterval(window.__S.timer); window.__S.timer = null; } return window.__S.data.length; };
  window.__S.net = function () {
    const res = performance.getEntriesByType('resource').filter(function (r) { return r.name.indexOf('/api/') !== -1; }).map(function (r) { return { name: r.name, startTime: r.startTime, duration: r.duration, responseStatus: r.responseStatus, initiatorType: r.initiatorType, transferSize: r.transferSize }; });
    const paint = performance.getEntriesByType('paint').map(function (p) { return { name: p.name, startTime: p.startTime, duration: p.duration }; });
    const nav = performance.getEntriesByType('navigation')[0];
    const longtask = performance.getEntriesByType('longtask').map(function (l) { return { name: l.name, startTime: l.startTime, duration: l.duration }; });
    return {
      tMsNow: performance.now(),
      timeOrigin: performance.timeOrigin,
      resourcesApi: res,
      paint: paint,
      navigation: nav ? { domainLookupStart: nav.domainLookupStart, domainLookupEnd: nav.domainLookupEnd, connectStart: nav.connectStart, responseStart: nav.responseStart, responseEnd: nav.responseEnd, domInteractive: nav.domInteractive, domContentLoadedEventStart: nav.domContentLoadedEventStart, domContentLoadedEventEnd: nav.domContentLoadedEventEnd, loadEventStart: nav.loadEventStart, loadEventEnd: nav.loadEventEnd, duration: nav.duration, type: nav.type } : null,
      longtask: longtask
    };
  };
  window.__S.read = function () { return { count: window.__S.data.length, t0: window.__S.t0, wall0: window.__S.wall0, tMsNow: performance.now(), marks: window.__S.marks, data: window.__S.data }; };

  try {
    document.addEventListener('click', function (e) {
      let b = e.target;
      while (b && b !== document.body && b.tagName !== 'BUTTON' && b.tagName !== 'A') { b = b.parentElement; }
      const label = b ? ((b.id || '') + '|' + ((b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30))) : 'other';
      window.__S.mark('click:' + label);
    }, true);
  } catch (e) { }

  window.__S.start();
  return 'sampler-autostarted@' + performance.now().toFixed(1);
})()

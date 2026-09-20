(async () => {
  function __bootSampler() {
    var t0 = performance.now();
    var log = [];
    var NEW = 'Memuat data sekolah terpilih...';
    var OLD = 'Menyiapkan ruang admin';
    function chain(el) { var a = [], n = el; while (n && n.nodeType === 1 && a.length < 6) { a.push(n.tagName + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/).join('.') : '')); n = n.parentElement; } return a.join(' < '); }
    function vstate(el) {
      if (!el) return { present: false, state: 'absent' };
      var r = el.getBoundingClientRect();
      var cs = window.getComputedStyle(el);
      var dn = false, vh = false, op0 = false, n = el;
      while (n && n.nodeType === 1) { var c = window.getComputedStyle(n); if (c.display === 'none') dn = true; if (c.visibility === 'hidden' || c.visibility === 'collapse') vh = true; if (c.opacity === '0') op0 = true; n = n.parentElement; }
      var st = dn ? 'display-none' : (vh ? 'visibility-hidden' : (op0 ? 'opacity-0' : ((r.width === 0 && r.height === 0) ? 'zero-size' : ((r.width === 0 || r.height === 0) ? 'partial-size' : 'rendered'))));
      return { present: true, state: st, w: Math.round(r.width), h: Math.round(r.height), display: cs.display, visibility: cs.visibility, opacity: cs.opacity, position: cs.position, text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70) };
    }
    function findTextEl(needle) {
      try {
        if (!document.body) return null;
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); var n;
        while ((n = w.nextNode())) { var p = n.parentNode; if (!p) continue; var pn = p.nodeName; if (pn === 'SCRIPT' || pn === 'STYLE' || pn === 'TEMPLATE' || pn === 'NOSCRIPT') continue; if (n.nodeValue && n.nodeValue.indexOf(needle) !== -1) return p; }
      } catch (e) {}
      return null;
    }
    function visText() { try { return document.body ? document.body.innerText : ''; } catch (e) { return ''; } }
    function snap() {
      try {
        var d = document, b = d.body, vt = visText();
        var ne = findTextEl(NEW), oe = findTextEl(OLD);
        log.push({
          t: +(performance.now() - t0).toFixed(1),
          bodyClass: b ? b.className : null,
          readyState: d.readyState,
          schoolInfo: vstate(d.querySelector('#school-info')),
          cardsRow: vstate(d.querySelector('.cards-row')),
          importBox: vstate(d.querySelector('#import-box')),
          bootState: vstate(d.querySelector('#bosp-admin-boot-state')),
          bootTextEl: ne ? vstate(ne) : { present: false, state: 'absent' },
          bootTextElInfo: ne ? (ne.tagName + (ne.id ? '#' + ne.id : '') + (typeof ne.className === 'string' && ne.className.trim() ? '.' + ne.className.trim().split(/\s+/).join('.') : '')) : null,
          bootTextElChain: ne ? chain(ne) : null,
          bootText_visible: vt.indexOf(NEW) !== -1,
          oldTextEl: oe ? vstate(oe) : { present: false, state: 'absent' },
          oldText_visible: vt.indexOf(OLD) !== -1
        });
      } catch (e) { log.push({ t: +(performance.now() - t0).toFixed(1), err: String(e) }); }
    }
    snap();
    var iv = setInterval(snap, 4);
    setTimeout(function () {
      try { clearInterval(iv); } catch (e) {}
      snap();
      try {
        var s = JSON.stringify(log);
        localStorage.setItem('__bootR6', s); localStorage.setItem('__bootR6done', '1');
        sessionStorage.setItem('__bootR6', s); sessionStorage.setItem('__bootR6done', '1');
      } catch (e) {}
    }, 2800);
  }

  try {
    localStorage.removeItem('__bootR6'); localStorage.removeItem('__bootR6done');
    sessionStorage.removeItem('__bootR6'); sessionStorage.removeItem('__bootR6done');
  } catch (e) {}

  const html = await (await fetch('/', { credentials: 'include' })).text();
  const src = '(' + __bootSampler.toString() + ')();';
  const tag = '<scr' + 'ipt>' + src + '<\/scr' + 'ipt>';
  const m = html.match(/<head[^>]*>/i);
  const injected = m ? html.replace(/<head[^>]*>/i, m[0] + tag) : tag + html;
  document.open();
  document.write(injected);
  document.close();
  return 'written len=' + injected.length;
})()

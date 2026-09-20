(async () => {
  function __bootSampler() {
    var t0 = performance.now();
    var log = [];
    var NEW = 'Memuat data sekolah terpilih...';
    var OLD = 'Menyiapkan ruang admin';
    function info(sel) {
      var el = document.querySelector(sel);
      if (!el) return { present: false };
      var opn = null;
      try { opn = el.offsetParent === null; } catch (e) { opn = 'err'; }
      var r = el.getBoundingClientRect();
      var cs = window.getComputedStyle(el);
      return { present: true, offsetParentNull: opn, w: Math.round(r.width), h: Math.round(r.height), display: cs.display, visibility: cs.visibility, opacity: cs.opacity, text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) };
    }
    function domHas(needle) {
      try {
        if (!document.body) return false;
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var n;
        while ((n = w.nextNode())) {
          var p = n.parentNode && n.parentNode.nodeName;
          if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEMPLATE' || p === 'NOSCRIPT') continue;
          if (n.nodeValue && n.nodeValue.indexOf(needle) !== -1) return true;
        }
      } catch (e) { return 'err'; }
      return false;
    }
    function visibleText() { try { return document.body ? document.body.innerText : ''; } catch (e) { return ''; } }
    function snap() {
      try {
        var d = document, b = d.body, vt = visibleText();
        log.push({
          t: +(performance.now() - t0).toFixed(1),
          bodyClass: b ? b.className : null,
          readyState: d.readyState,
          schoolInfo: info('#school-info'),
          cardsRow: info('.cards-row'),
          importBox: info('#import-box'),
          bootState: info('#bosp-admin-boot-state'),
          bootText_dom: domHas(NEW),
          bootText_visible: vt.indexOf(NEW) !== -1,
          oldText_dom: domHas(OLD),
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
  let injected;
  const m = html.match(/<head[^>]*>/i);
  if (m) injected = html.replace(/<head[^>]*>/i, m[0] + tag);
  else injected = tag + html;

  document.open();
  document.write(injected);
  document.close();
  return 'written len=' + injected.length;
})()

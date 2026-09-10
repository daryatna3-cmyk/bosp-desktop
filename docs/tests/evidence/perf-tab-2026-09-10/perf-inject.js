(function () {
  try { performance.setResourceTimingBufferSize(3000); } catch (e) {}
  window.__perfErrors = window.__perfErrors || [];
  if (!window.__perfErrHooked) {
    window.__perfErrHooked = true;
    window.addEventListener('error', function (e) {
      try { window.__perfErrors.push({ t: Date.now(), kind: 'error', msg: String(e.message).slice(0, 200), src: String(e.filename || '').split('/').pop() }); } catch (_) {}
    });
    window.addEventListener('unhandledrejection', function (e) {
      try { window.__perfErrors.push({ t: Date.now(), kind: 'rejection', msg: ('unhandledrejection: ' + String((e.reason && e.reason.message) || e.reason)).slice(0, 200) }); } catch (_) {}
    });
  }
  var RX = /\/api\/(sheet|admin\/region\/editor-dataset|admin\/region\/editor-schools|admin\/periods|settings)/;
  window.__perf = {
    sleep: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    findNav: function (name) {
      return Array.from(document.querySelectorAll('button.nav-item')).find(function (b) {
        return b.textContent.trim().replace(/\s+/g, ' ').toUpperCase() === name.toUpperCase();
      }) || null;
    },
    panel: function () {
      return Array.from(document.querySelectorAll('main > section.panel')).find(function (s) { return s.offsetParent !== null; }) || null;
    },
    visTables: function (root) {
      return Array.from((root || document).querySelectorAll('table')).filter(function (t) { return t.offsetParent !== null; });
    },
    bigTable: function (root) {
      var t = null, best = 0;
      this.visTables(root).forEach(function (x) { if (x.rows.length > best) { best = x.rows.length; t = x; } });
      return t;
    },
    rowsOf: function (root) { var t = this.bigTable(root); return t ? t.rows.length : 0; },
    sigOf: function (root) {
      var t = this.bigTable(root);
      if (!t) return 'none';
      var a = t.rows[1] || t.rows[0];
      var z = t.rows[t.rows.length - 1];
      var f = function (r, n) { return r ? Array.from(r.cells).slice(0, n).map(function (c) { return (c.textContent || '').trim().slice(0, 18); }).join('|') : ''; };
      return t.rows.length + '::' + f(a, 3) + '::' + f(z, 2);
    },
    heading: function (root) { var el = (root || document).querySelector('h1,h2,h3'); return el ? (el.textContent || '').trim().slice(0, 60) : null; },
    modal: function () {
      var m = Array.from(document.querySelectorAll('[class*="modal"]')).find(function (e) {
        return e.offsetParent !== null && String(e.className).indexOf('hidden') === -1 && e.getBoundingClientRect().height > 40;
      });
      return m ? String(m.className).slice(0, 90) : null;
    },
    badge: function (root) {
      var out = null;
      (root || document).querySelectorAll('span,div,strong,b,p,small').forEach(function (el) {
        if (el.children.length === 0) {
          var t = (el.textContent || '').trim();
          if (/^\d[\d.,\s]*baris$/i.test(t)) out = t;
        }
      });
      return out;
    },
    selects: function (root) { return (root || document).querySelectorAll('select').length; },
    res: function () {
      return performance.getEntriesByType('resource').filter(function (e) { return RX.test(e.name); }).map(function (e) {
        var parts = e.name.split('?');
        return {
          url: parts[0], q: (parts[1] || '').slice(0, 90),
          duration: +e.duration.toFixed(1), server: +(e.responseStart - e.requestStart).toFixed(1),
          transfer: e.transferSize, encoded: e.encodedBodySize, decoded: e.decodedBodySize,
          start: +e.startTime.toFixed(1), initiator: e.initiatorType
        };
      });
    }
  };

  window.__perfSnap = function (label) {
    var P = window.__perf, p = P.panel();
    return {
      label: label,
      activeNav: (document.querySelector('button.nav-item.active') || {}).textContent || null,
      panelId: p ? p.id : null,
      heading: p ? P.heading(p) : null,
      rows: P.rowsOf(p),
      domNodes: p ? p.querySelectorAll('*').length : 0,
      viewWrapNodes: document.getElementById('view-wrap') ? document.getElementById('view-wrap').querySelectorAll('*').length : -1,
      panelEditorNodes: document.getElementById('panel-editor') ? document.getElementById('panel-editor').querySelectorAll('*').length : -1,
      badge: p ? P.badge(p) : null,
      selects: p ? P.selects(p) : 0,
      modal: P.modal(),
      sig: P.sigOf(p)
    };
  };

  window.__perfRun = async function (names) {
    var P = window.__perf, out = [];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      performance.clearResourceTimings();
      var btn = P.findNav(name);
      if (!btn) { out.push({ tab: name, status: 'NAV_NOT_FOUND' }); continue; }
      var wasActive = String(btn.className).indexOf('active') !== -1;
      var before = P.sigOf(P.panel());
      var t0 = performance.now();
      btn.click();
      var lastKey = null, stable = 0, tReady = null, modalSeen = null, changed = false;
      var rows = 0, nodes = 0, cur = before, maxRows = 0, firstChangeMs = null;
      var deadline = t0 + 20000;
      while (performance.now() < deadline) {
        await P.sleep(50);
        var p = P.panel();
        rows = P.rowsOf(p);
        if (rows > maxRows) maxRows = rows;
        nodes = p ? p.querySelectorAll('*').length : 0;
        cur = P.sigOf(p);
        if (cur !== before && cur !== 'none') { if (firstChangeMs === null) firstChangeMs = +(performance.now() - t0).toFixed(1); changed = true; }
        var m = P.modal(); if (m) modalSeen = m;
        var key = rows + ':' + nodes + ':' + cur;
        if (key === lastKey) stable++; else { stable = 0; lastKey = key; }
        var el = performance.now() - t0;
        if (stable >= 3 && changed) { tReady = +el.toFixed(1); break; }
        if (stable >= 3 && !changed && el > 3000) { tReady = +el.toFixed(1); break; }
        if (rows === 0 && modalSeen && el > 3000) break;
      }
      var p2 = P.panel();
      out.push({
        tab: name,
        status: tReady !== null ? 'ok' : (modalSeen && rows === 0 ? 'NEEDS_INTERACTION:' + modalSeen : 'TIMEOUT'),
        wasAlreadyActive: wasActive,
        elapsedMs: tReady,
        firstContentChangeMs: firstChangeMs,
        contentChanged: changed,
        maxRows: maxRows,
        rowsAtEnd: rows,
        domNodes: nodes,
        domNodesViewWrap: document.getElementById('view-wrap') ? document.getElementById('view-wrap').querySelectorAll('*').length : -1,
        domNodesPanelEditor: document.getElementById('panel-editor') ? document.getElementById('panel-editor').querySelectorAll('*').length : -1,
        panelId: p2 ? p2.id : null,
        heading: p2 ? P.heading(p2) : null,
        badge: p2 ? P.badge(p2) : null,
        selects: p2 ? P.selects(p2) : 0,
        modal: modalSeen,
        sig: cur,
        resources: P.res()
      });
    }
    return out;
  };
  return 'perf v3 injected ' + new Date().toISOString();
})()
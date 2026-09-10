(function () {
  window.__perfRun = async function (names) {
    var P = window.__perf, out = [];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      performance.clearResourceTimings();
      var btn = P.findNav(name);
      if (!btn) { out.push({ tab: name, status: 'NAV_NOT_FOUND' }); continue; }
      await P.sleep(1200);
      var before = P.sigOf(P.panel());
      var t0 = performance.now();
      btn.click();
      var clicks = 1, retried = false;
      var lastKey = null, stable = 0, tReady = null, modalSeen = null, changed = false, headingHit = false;
      var rows = 0, nodes = 0, cur = before, maxRows = 0, firstChange = null;
      var UP = name.toUpperCase();
      var deadline = t0 + 30000;
      while (performance.now() < deadline) {
        await P.sleep(50);
        var el = performance.now() - t0;
        var p = P.panel();
        var h = p ? (P.heading(p) || '') : '';
        if (h.toUpperCase().indexOf(UP) !== -1) headingHit = true;
        rows = P.rowsOf(p); if (rows > maxRows) maxRows = rows;
        nodes = p ? p.querySelectorAll('*').length : 0;
        cur = P.sigOf(p);
        if (cur !== before && cur !== 'none') { if (firstChange === null) firstChange = +el.toFixed(1); changed = true; }
        var m = P.modal(); if (m) modalSeen = m;
        if (!headingHit && !retried && el > 2500) { btn.click(); clicks++; retried = true; }
        var key = rows + ':' + nodes + ':' + cur;
        if (key === lastKey) stable++; else { stable = 0; lastKey = key; }
        if (stable >= 3 && headingHit && (changed || rows > 0)) { tReady = +el.toFixed(1); break; }
        if (stable >= 3 && headingHit && !changed && rows === 0 && el > 15000) { tReady = +el.toFixed(1); break; }
      }
      var p2 = P.panel();
      out.push({
        tab: name,
        status: tReady !== null ? 'ok' : (modalSeen ? 'NEEDS_INTERACTION:' + modalSeen : 'TIMEOUT'),
        clicksNeeded: clicks,
        headingHit: headingHit,
        elapsedMs: tReady,
        firstContentChangeMs: firstChange,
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
  return 'perfRun v6 ready ' + new Date().toISOString();
})()
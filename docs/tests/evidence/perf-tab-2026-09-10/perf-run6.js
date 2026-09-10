(function () {
  function sig2(root) {
    if (!root) return 'none';
    var t = root.textContent || '';
    var n = t.length, sum = 0, step = Math.max(1, Math.floor(n / 300));
    for (var i = 0; i < n; i += step) { sum = (sum * 31 + t.charCodeAt(i)) % 2147483647; }
    var tb = null, best = 0;
    Array.from(root.querySelectorAll('table')).forEach(function (x) { if (x.offsetParent !== null && x.rows.length > best) { best = x.rows.length; tb = x; } });
    return (tb ? tb.rows.length : 0) + ':' + n + ':' + sum;
  }
  function theadOf(root) {
    var tb = null, best = 0;
    if (!root) return '';
    Array.from(root.querySelectorAll('table')).forEach(function (x) { if (x.offsetParent !== null && x.rows.length > best) { best = x.rows.length; tb = x; } });
    if (!tb) return '';
    var heads = tb.querySelectorAll('thead tr');
    if (!heads.length) heads = [tb.rows[0]];
    return Array.from(heads).map(function (r) {
      return Array.from(r.cells).map(function (c) { return (c.textContent || '').trim().slice(0, 16); }).join('|');
    }).join(' // ').slice(0, 220);
  }
  window.__sig2 = sig2;
  window.__perfLog = window.__perfLog || {};
  window.__perfRun = async function (names, label) {
    label = label || 'run';
    var P = window.__perf;
    var arr = window.__perfLog[label] = window.__perfLog[label] || [];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      performance.clearResourceTimings();
      var btn = P.findNav(name);
      if (!btn) { arr.push({ tab: name, status: 'NAV_NOT_FOUND' }); continue; }
      await P.sleep(700);
      var before = sig2(P.panel());
      var t0 = performance.now();
      btn.click();
      var clicks = 1, retried = false;
      var lastKey = null, stable = 0, tReady = null, modalSeen = null, changed = false, headingHit = false;
      var cur = before, firstChange = null, maxRows = 0, rows = 0, nodes = 0;
      var UP = name.toUpperCase();
      var deadline = t0 + 26000;
      while (performance.now() < deadline) {
        await P.sleep(50);
        var el = performance.now() - t0;
        var p = P.panel();
        var h = p ? (P.heading(p) || '') : '';
        if (h.toUpperCase().indexOf(UP) !== -1) headingHit = true;
        rows = P.rowsOf(p); if (rows > maxRows) maxRows = rows;
        nodes = p ? p.querySelectorAll('*').length : 0;
        cur = sig2(p);
        if (cur !== before) { if (firstChange === null) firstChange = +el.toFixed(1); changed = true; }
        var m = P.modal(); if (m) modalSeen = m;
        if (!headingHit && !changed && !retried && el > 3000) { btn.click(); clicks++; retried = true; }
        var key = rows + ':' + nodes + ':' + cur;
        if (key === lastKey) stable++; else { stable = 0; lastKey = key; }
        if (stable >= 3 && changed && headingHit) { tReady = +el.toFixed(1); break; }
        if (stable >= 3 && changed && !headingHit && el > 12000) { tReady = +el.toFixed(1); break; }
      }
      var p2 = P.panel();
      var rec = {
        tab: name,
        status: tReady !== null ? 'ok' : (changed ? 'TIMEOUT' : 'NO_CONTENT_CHANGE'),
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
        thead: theadOf(p2),
        panelTextHead: p2 ? (p2.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 150) : null,
        resources: P.res()
      };
      arr.push(rec);
    }
    return { label: label, n: arr.length, summary: arr.map(function (r) { return r.tab + '=' + (r.elapsedMs === null ? r.status : r.elapsedMs) + 'ms/' + r.rowsAtEnd + 'r'; }) };
  };
  return 'perfRun v8 ready ' + new Date().toISOString();
})()
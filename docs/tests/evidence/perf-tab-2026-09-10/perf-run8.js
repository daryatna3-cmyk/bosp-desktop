(function () {
  function bigT(root) {
    if (!root) return null;
    var tb = null, best = 0;
    Array.from(root.querySelectorAll('table')).forEach(function (x) { if (x.offsetParent !== null && x.rows.length > best) { best = x.rows.length; tb = x; } });
    return tb;
  }
  function bodySig(tb) {
    if (!tb) return 'notable';
    var t = tb.textContent || '';
    var n = t.length, sum = 0, step = Math.max(1, Math.floor(n / 300));
    for (var i = 0; i < n; i += step) { sum = (sum * 31 + t.charCodeAt(i)) % 2147483647; }
    return tb.rows.length + ':' + n + ':' + sum;
  }
  function theadOf(tb) {
    if (!tb) return '';
    var heads = tb.querySelectorAll('thead tr');
    if (!heads.length) heads = [tb.rows[0]];
    return Array.from(heads).map(function (r) {
      return Array.from(r.cells).map(function (c) { return (c.textContent || '').trim().slice(0, 16); }).join('|');
    }).join(' // ').slice(0, 240);
  }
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
      await P.sleep(500);
      var bt0 = bigT(P.panel());
      var before = bodySig(bt0);
      var hadTableBefore = !!bt0;
      var t0 = performance.now();
      btn.click();
      var clicks = 1, retried = false;
      var lastKey = null, stable = 0, tReady = null, headingHit = false, tableChanged = false;
      var cur = before, firstTblChange = null, rows = 0, nodes = 0, tableSeen = hadTableBefore, modalSeen = null;
      var UP = name.toUpperCase();
      var deadline = t0 + 15000;
      while (performance.now() < deadline) {
        await P.sleep(50);
        var el = performance.now() - t0;
        var p = P.panel();
        var h = p ? (P.heading(p) || '') : '';
        if (h.toUpperCase().indexOf(UP) !== -1) headingHit = true;
        var tb = bigT(p);
        if (tb && tb.rows.length > 1) tableSeen = true;
        rows = tb ? tb.rows.length : 0;
        nodes = p ? p.querySelectorAll('*').length : 0;
        cur = bodySig(tb);
        if (cur !== before) { if (firstTblChange === null) firstTblChange = +el.toFixed(1); tableChanged = true; }
        var m = P.modal(); if (m) modalSeen = m;
        if (!headingHit && !tableChanged && !retried && el > 3500) { btn.click(); clicks++; retried = true; }
        var key = rows + ':' + nodes + ':' + cur;
        if (key === lastKey) stable++; else { stable = 0; lastKey = key; }
        if (stable >= 3 && tableChanged && headingHit) { tReady = +el.toFixed(1); break; }
        if (stable >= 3 && tableChanged && !headingHit && el > 9000) { tReady = +el.toFixed(1); break; }
        if (stable >= 3 && !tableSeen && headingHit && el > 2500) { tReady = +el.toFixed(1); break; }
      }
      var p2 = P.panel();
      var tb2 = bigT(p2);
      arr.push({
        tab: name,
        status: tReady === null ? 'TIMEOUT' : (!tableSeen ? 'SHELL_ONLY_NO_TABLE' : (!tableChanged ? 'TABLE_STALE_UNCHANGED' : 'ok')),
        clicksNeeded: clicks,
        headingHit: headingHit,
        elapsedMs: tReady,
        firstTableChangeMs: firstTblChange,
        tableChanged: tableChanged,
        tableSeen: tableSeen,
        rowsAtEnd: rows,
        domNodes: nodes,
        domNodesViewWrap: document.getElementById('view-wrap') ? document.getElementById('view-wrap').querySelectorAll('*').length : -1,
        domNodesPanelEditor: document.getElementById('panel-editor') ? document.getElementById('panel-editor').querySelectorAll('*').length : -1,
        panelId: p2 ? p2.id : null,
        heading: p2 ? P.heading(p2) : null,
        badge: p2 ? P.badge(p2) : null,
        selects: p2 ? P.selects(p2) : 0,
        modal: modalSeen,
        thead: theadOf(tb2),
        panelTextHead: p2 ? (p2.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) : null,
        resources: P.res()
      });
    }
    return { label: label, n: arr.length, summary: arr.map(function (r) { return r.tab + '=' + (r.elapsedMs === null ? r.status : r.elapsedMs + 'ms') + '/' + r.rowsAtEnd + 'r/' + r.status; }) };
  };
  return 'perfRun v10 ready ' + new Date().toISOString();
})()
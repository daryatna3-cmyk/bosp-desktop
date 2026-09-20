(() => {
  const cs = (el, p) => el ? getComputedStyle(el).getPropertyValue(p) : null;
  const r2 = v => (v == null || isNaN(v)) ? null : Math.round(v * 100) / 100;

  function headerCells(table) {
    let ths = Array.from(table.querySelectorAll('thead th'));
    if (!ths.length) {
      const r = table.rows && table.rows[0];
      if (r) ths = Array.from(r.cells);
    }
    return ths;
  }
  function bodyRows(table) {
    const tb = table.tBodies && table.tBodies[0];
    if (tb) return Array.from(tb.rows);
    return Array.from(table.querySelectorAll('tr')).slice(1);
  }

  function measureTable(table, wrap) {
    const rect = table.getBoundingClientRect();
    const ths = headerCells(table);
    const rows = bodyRows(table);
    const firstRow = rows[0];
    const tds = firstRow ? Array.from(firstRow.cells) : [];
    const headerTexts = ths.map(t => t.textContent.trim());
    const headerWidths = ths.map(t => r2(t.getBoundingClientRect().width));
    const bodyFirstRowWidths = tds.map(t => r2(t.getBoundingClientRect().width));
    const sumHeader = headerWidths.reduce((a, b) => a + (b || 0), 0);

    const saldoIdx = headerTexts.findIndex(t => /^SALDO/i.test(t));
    const gapAfterSaldo = saldoIdx >= 0 ? r2(rect.right - ths[saldoIdx].getBoundingClientRect().right) : null;

    const wrapRect = wrap ? wrap.getBoundingClientRect() : null;
    const gapTableVsWrapRight = wrapRect ? r2(wrapRect.right - rect.right) : null;

    const aksiTh = headerTexts.findIndex(t => /AKSI/i.test(t));
    const aksiInBody = tds.some(t => /AKSI/i.test(t.textContent));

    const emptyAfterSaldo = [];
    if (saldoIdx >= 0) {
      for (let i = saldoIdx + 1; i < headerTexts.length; i++) if (!headerTexts[i]) emptyAfterSaldo.push('head:' + i);
      for (let i = saldoIdx + 1; i < tds.length; i++) if (!tds[i].textContent.trim()) emptyAfterSaldo.push('body:' + i);
    }

    let firstVisible = null, lastVisible = null;
    if (wrapRect) {
      ths.forEach((t, i) => {
        const r = t.getBoundingClientRect();
        if (r.right > wrapRect.left + 0.5 && r.left < wrapRect.right - 0.5) {
          if (firstVisible === null) firstVisible = i;
          lastVisible = i;
        }
      });
    }

    const colgroup = table.querySelector('colgroup');
    const colgroupCols = colgroup ? Array.from(colgroup.children).map(c => ({ style: c.style.width || null })) : null;

    return {
      tableId: table.id || null,
      tableClass: (typeof table.className === 'string' ? table.className : '') || null,
      tableStyle: {
        tableLayout: cs(table, 'table-layout'),
        inlineWidth: table.style.width || null,
        inlineMinWidth: table.style.minWidth || null,
        inlineMaxWidth: table.style.maxWidth || null,
        computedWidth: cs(table, 'width'),
        computedMinWidth: cs(table, 'min-width'),
        computedMaxWidth: cs(table, 'max-width'),
        rectWidth: r2(rect.width),
        scrollWidth: table.scrollWidth,
        clientWidth: table.clientWidth,
        offsetWidth: table.offsetWidth
      },
      wrap: wrap ? {
        selector: wrap.id ? ('#' + wrap.id) : (wrap.className ? ('div.' + String(wrap.className).split(' ')[0]) : 'wrap'),
        clientWidth: wrap.clientWidth,
        scrollWidth: wrap.scrollWidth,
        needsHorizontalScroll: (wrap.scrollWidth - wrap.clientWidth) > 1,
        overflowX: cs(wrap, 'overflow-x'),
        rectWidth: r2(wrapRect ? wrapRect.width : null),
        rectRight: r2(wrapRect ? wrapRect.right : null)
      } : null,
      headerTexts,
      headerWidths,
      bodyFirstRowWidths,
      headerCount: ths.length,
      bodyColCountFirstRow: tds.length,
      gapAfterSaldoPx: gapAfterSaldo,
      gapTableVsWrapperRightPx: gapTableVsWrapRight,
      sumHeaderWidths: r2(sumHeader),
      extraVsSumPx: r2(rect.width - sumHeader),
      firstVisibleCol: firstVisible !== null ? { idx: firstVisible, text: headerTexts[firstVisible] } : null,
      lastVisibleCol: lastVisible !== null ? { idx: lastVisible, text: headerTexts[lastVisible] } : null,
      aksi: {
        inHeaderIndex: aksiTh,
        inBody: aksiInBody,
        headerDisplay: aksiTh >= 0 ? cs(ths[aksiTh], 'display') : null,
        headerOffsetWidth: aksiTh >= 0 ? ths[aksiTh].offsetWidth : null
      },
      hasColgroup: !!colgroup,
      colgroupCols,
      emptyCellsAfterSaldo: emptyAfterSaldo
    };
  }

  window.__pickTable = function () {
    let t = document.querySelector('#data-table');
    if (t && t.getBoundingClientRect().width > 50) return t;
    const all = Array.from(document.querySelectorAll('table')).filter(x => x.getBoundingClientRect().width > 50);
    all.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width);
    return t || all[0] || null;
  };

  window.__M = function (ctx) {
    ctx = ctx || {};
    const table = window.__pickTable();
    if (!table) return { error: 'no table rendered', ctx, innerWidth: window.innerWidth };
    const wrap = table.closest('.table-wrap') || table.parentElement;
    const data = measureTable(table, wrap);
    const rec = Object.assign({
      role: ctx.role || null,
      module: ctx.module || 'BKU',
      width_requested: ctx.width_requested || null,
      innerWidth: window.innerWidth,
      outerWidth: window.outerWidth,
      docClientWidth: document.documentElement.clientWidth,
      direction: ctx.direction || null,
      step_index: ctx.step_index != null ? ctx.step_index : null,
      status_note: ctx.status_note || null,
      ts: new Date().toISOString()
    }, data);
    window.__audit = window.__audit || { role: ctx.role || null, points: [] };
    if (ctx.role) window.__audit.role = ctx.role;
    window.__audit.points.push(rec);
    return { ok: true, pushed: window.__audit.points.length, innerWidth: rec.innerWidth, tableWidth: rec.tableStyle.rectWidth, wrapCliW: rec.wrap && rec.wrap.clientWidth, wrapScrW: rec.wrap && rec.wrap.scrollWidth, headerCount: rec.headerCount, headers: rec.headerTexts, headerWidths: rec.headerWidths };
  };

  window.__SWEEP = function (ctx) {
    ctx = ctx || {};
    const tables = Array.from(document.querySelectorAll('table')).filter(t => {
      const r = t.getBoundingClientRect();
      return r.width > 50 && r.height > 20;
    });
    const out = tables.map((t, i) => {
      const wrap = t.closest('.table-wrap') || t.parentElement;
      const m = measureTable(t, wrap);
      m.index = i;
      return m;
    });
    const rec = {
      role: ctx.role || null, module: ctx.module, width_requested: ctx.width_requested,
      innerWidth: window.innerWidth, direction: ctx.direction || null,
      step_index: ctx.step_index != null ? ctx.step_index : null,
      status_note: ctx.status_note || null,
      tableCount: out.length, tables: out, ts: new Date().toISOString()
    };
    window.__audit2 = window.__audit2 || { role: ctx.role || null, modules: {} };
    if (ctx.role) window.__audit2.role = ctx.role;
    window.__audit2.modules[ctx.module] = window.__audit2.modules[ctx.module] || [];
    window.__audit2.modules[ctx.module].push(rec);
    return { ok: true, module: ctx.module, tableCount: out.length, summary: out.map(t => ({ id: t.tableId, headers: t.headerTexts, widths: t.headerWidths, wrapCliW: t.wrap && t.wrap.clientWidth, wrapScrW: t.wrap && t.wrap.scrollWidth, needsH: t.wrap && t.wrap.needsHorizontalScroll })) };
  };

  return {
    installed: true,
    dataTablePresent: !!document.querySelector('#data-table'),
    tables: document.querySelectorAll('table').length,
    wraps: document.querySelectorAll('.table-wrap').length,
    innerWidth: window.innerWidth,
    title: document.title
  };
})()

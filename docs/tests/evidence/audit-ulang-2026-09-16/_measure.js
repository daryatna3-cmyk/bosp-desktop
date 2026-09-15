(function () {
  window.__audit = window.__audit || [];

  window.__measure = function () {
    const t = document.getElementById('data-table');
    if (!t) return { error: 'data-table NOT FOUND' };
    const ths = Array.from(t.querySelectorAll('th'));

    let wrap = document.querySelector('.table-wrap');
    if (!wrap) {
      let p = t.parentElement;
      while (p && p !== document.body) {
        if (p.classList && p.classList.contains('table-wrap')) { wrap = p; break; }
        p = p.parentElement;
      }
    }

    const sc = document.scrollingElement;
    const now = new Date();
    const roleEl = Array.from(document.querySelectorAll('body *')).find(function (e) {
      return e.children.length === 0 && /^(ADMIN KECAMATAN|ADMIN KABUPATEN|ADMIN SEKOLAH)$/.test((e.textContent || '').trim());
    });
    const scopeMatch = (document.body.innerText.match(/ADMIN (KECAMATAN|KABUPATEN|SEKOLAH)[^A-Za-z]*([A-Za-z ]+)/) || []);
    const tableW = +t.getBoundingClientRect().width.toFixed(2);

    return {
      ts_local: now.toString(),
      ts_iso: now.toISOString(),
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      dpr: window.devicePixelRatio,
      role_text: roleEl ? roleEl.textContent.trim() : null,
      role_scope_from_body: scopeMatch[2] ? scopeMatch[2].trim() : null,
      th_count: ths.length,
      th_texts: ths.map(function (th) { return th.innerText.trim(); }),
      th_widths_rect: ths.map(function (th) { return +th.getBoundingClientRect().width.toFixed(2); }),
      th_widths_computed: ths.map(function (th) { return getComputedStyle(th).width; }),
      th_display: ths.map(function (th) { return getComputedStyle(th).display; }),
      th_hidden_count: ths.filter(function (th) {
        const r = th.getBoundingClientRect();
        const s = getComputedStyle(th);
        return r.width === 0 || s.display === 'none' || s.visibility === 'hidden';
      }).length,
      table_layout: getComputedStyle(t).tableLayout,
      table_style_attr: t.getAttribute('style'),
      table_inline_width: t.style.width || null,
      table_computed_width: getComputedStyle(t).width,
      table_min_width_css: getComputedStyle(t).minWidth,
      table_rect_w: tableW,
      table_rect_h: +t.getBoundingClientRect().height.toFixed(2),
      colgroup_cols: Array.from(t.querySelectorAll('colgroup col')).map(function (c) {
        return { style: c.getAttribute('style'), w: +c.getBoundingClientRect().width.toFixed(2), computed: getComputedStyle(c).width };
      }),
      wrapper_found: !!wrap,
      wrapper_selector: wrap ? (wrap.id ? ('#' + wrap.id) : ('.' + String(wrap.className).trim().replace(/\s+/g, '.'))) : 'NOT_FOUND',
      wrapper_clientWidth: wrap ? wrap.clientWidth : null,
      wrapper_scrollWidth: wrap ? wrap.scrollWidth : null,
      wrapper_offsetWidth: wrap ? wrap.offsetWidth : null,
      wrapper_overflow_x: wrap ? getComputedStyle(wrap).overflowX : null,
      wrapper_has_h_scroll: wrap ? (wrap.scrollWidth > wrap.clientWidth) : null,
      wrapper_leftover_space_px: wrap ? +(wrap.clientWidth - tableW).toFixed(2) : null,
      doc_scrollWidth: sc.scrollWidth,
      doc_clientWidth: sc.clientWidth,
      thead_rows_cells: Array.from(t.querySelectorAll('thead tr')).map(function (tr) {
        return Array.from(tr.children).map(function (c) { return c.innerText.trim(); });
      }),
      tbody_row_count: t.querySelectorAll('tbody tr').length
    };
  };

  return 'measure-defined';
})()

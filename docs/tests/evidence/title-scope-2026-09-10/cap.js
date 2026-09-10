(() => {
  window.__cap = function () {
    const t = s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; };
    const rs = document.getElementById('regional-school-select');
    const es = document.getElementById('editor-regional-school-select');
    const vs = document.getElementById('view-search');
    const pe = document.getElementById('panel-editor');
    const pv = document.getElementById('panel-view');
    const panel = pe && pe.classList.contains('active') ? 'editor' : (pv && pv.classList.contains('active') ? 'view' : 'other');
    return {
      activeTab: (() => { const e = document.querySelector('.nav-item.active'); return e ? e.textContent.trim() : null; })(),
      panel,
      pageTitle: t('#page-title'),
      tableTitle: t('#table-title'),
      tableTitleScope: document.getElementById('table-title-scope') ? document.getElementById('table-title-scope').textContent : null,
      viewTitle: t('#view-title'),
      viewTitleScope: document.getElementById('view-title-scope') ? document.getElementById('view-title-scope').textContent : null,
      rowCount: t('#row-count'),
      tbodyRows: document.querySelectorAll('#panel-editor .table-card tbody tr').length,
      viewTbodyRows: document.querySelectorAll('#panel-view tbody tr').length,
      pageInfo: t('#page-info'),
      viewPageInfo: t('#view-page-info'),
      editorSearch: es ? { value: es.value, ph: es.placeholder, visible: es.offsetParent !== null } : null,
      viewSearch: vs ? { value: vs.value, ph: vs.placeholder, visible: vs.offsetParent !== null } : null,
      regionalSelect: rs ? { options: Array.from(rs.options).map(o => o.text), value: rs.value } : null,
      siNpsn: t('#si-npsn'),
      siNama: t('#si-nama'),
      scopeIds: Array.from(document.querySelectorAll('[id*="scope"]')).map(e => e.id),
      pagerHTML: (() => { const p = document.getElementById('pager'); return p ? p.outerHTML.replace(/\s+/g, ' ').slice(0, 300) : null; })(),
      lastReq: (window.__reqLog || []).slice(-6)
    };
  };
  return window.__cap();
})()

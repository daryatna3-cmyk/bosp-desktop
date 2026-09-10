(() => {
  const vis = el => !!(el && (el.offsetParent || el.getClientRects().length));
  const txt = el => el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : null;
  const activeNav = Array.from(document.querySelectorAll('.nav-item')).find(b => b.classList.contains('active'));
  const panels = Array.from(document.querySelectorAll('.panel')).map(p => ({ id: p.id, hasActive: p.classList.contains('active'), visible: vis(p) }));
  const pagerInfo = (id) => {
    const p = document.getElementById(id);
    if (!p) return null;
    const btns = Array.from(p.querySelectorAll('button')).map(b => ({ label: b.getAttribute('aria-label'), text: txt(b), disabled: b.disabled }));
    const marks = Array.from(p.querySelectorAll('span')).map(s => txt(s));
    return { id, visible: vis(p), hiddenClass: p.classList.contains('hidden'), buttons: btns, marks };
  };
  const footerInfo = (id) => {
    const f = document.getElementById(id);
    if (!f) return null;
    return { id, visible: vis(f), hiddenClass: f.classList.contains('hidden') };
  };
  const headings = Array.from(document.querySelectorAll('h1,h2,h3')).filter(vis).map(h => txt(h)).slice(0, 5);
  const schoolLabels = Array.from(document.querySelectorAll('#panel-editor *, #panel-view *'))
    .filter(e => e.children.length === 0 && vis(e) && e.textContent.trim().length < 70 && /NEGERI|SD |SMP |SDN |SDS |TK |KB /i.test(e.textContent))
    .map(e => e.textContent.trim()).slice(0, 6);
  return JSON.stringify({
    activeModule: activeNav ? activeNav.dataset.module : null,
    panels,
    pageEditorVisible: footerInfo('panel-editor'),
    pageViewVisible: footerInfo('panel-view'),
    schoolPageInfo: { text: txt(document.getElementById('school-page-info')), visible: vis(document.getElementById('school-page-info')) },
    rowPageInfo: { text: txt(document.getElementById('page-info')), visible: vis(document.getElementById('page-info')) },
    viewSchoolPageInfo: { text: txt(document.getElementById('view-school-page-info')), visible: vis(document.getElementById('view-school-page-info')) },
    viewRowPageInfo: { text: txt(document.getElementById('view-page-info')), visible: vis(document.getElementById('view-page-info')) },
    schoolPager: pagerInfo('school-pager'),
    rowPager: pagerInfo('pager'),
    viewSchoolPager: pagerInfo('view-school-pager'),
    viewRowPager: pagerInfo('view-pager'),
    headings,
    schoolLabels
  }, null, 1);
})()

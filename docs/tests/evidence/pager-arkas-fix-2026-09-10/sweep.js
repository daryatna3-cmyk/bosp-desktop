(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => !!(el && (el.offsetParent || el.getClientRects().length));
  const modules = Array.from(document.querySelectorAll('.nav-item')).map(b => ({ m: b.dataset.module, label: b.textContent.trim() }));
  const out = [];
  for (const { m, label } of modules) {
    document.querySelector('.nav-item[data-module="' + m + '"]').click();
    await sleep(1100);
    const activePanel = Array.from(document.querySelectorAll('.panel')).find(p => p.classList.contains('active'));
    const infoTexts = Array.from(document.querySelectorAll('*'))
      .filter(e => e.children.length === 0 && vis(e) && /Menampilkan/.test(e.textContent || ''))
      .map(e => e.textContent.trim());
    const visiblePagers = activePanel ? Array.from(activePanel.querySelectorAll('.pager')).filter(vis).map(p => ({
      id: p.id,
      isSchoolPager: /school-pager/.test(p.id),
      buttons: Array.from(p.querySelectorAll('button')).map(b => (b.getAttribute('aria-label') || 'mark:' + b.textContent.trim()) + (b.disabled ? '(disabled)' : ''))
    })) : [];
    const leftoverSchoolText = activePanel ? Array.from(activePanel.querySelectorAll('*')).filter(e => e.children.length === 0 && vis(e) && /dari 6 sekolah/i.test(e.textContent || '')).length : 0;
    out.push({ module: m, label, panel: activePanel ? activePanel.id : null, infoTexts, visiblePagers, leftoverSchoolTextCount: leftoverSchoolText });
  }
  // end on ARKAS
  document.querySelector('.nav-item[data-module="arkas"]').click();
  await sleep(1200);
  return JSON.stringify(out, null, 1);
})()

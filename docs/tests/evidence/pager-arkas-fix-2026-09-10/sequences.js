(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => !!(el && (el.offsetParent || el.getClientRects().length));
  const click = m => { const b = document.querySelector('.nav-item[data-module="' + m + '"]'); if (b) b.click(); return !!b; };
  const snap = () => {
    const activePanel = Array.from(document.querySelectorAll('.panel')).find(p => p.classList.contains('active'));
    const infoTexts = Array.from(document.querySelectorAll('*'))
      .filter(e => e.children.length === 0 && vis(e) && /Menampilkan/.test(e.textContent || ''))
      .map(e => (e.id ? ('#' + e.id + ' -> ') : '') + e.textContent.trim());
    const pagers = Array.from(document.querySelectorAll('.pager')).map(p => ({
      id: p.id,
      inPanel: p.closest('.panel') ? p.closest('.panel').id : null,
      visible: vis(p),
      hiddenClass: p.classList.contains('hidden'),
      buttons: Array.from(p.querySelectorAll('button')).map(b => b.getAttribute('aria-label') || ('"' + b.textContent.trim() + '"')),
      marks: Array.from(p.querySelectorAll('span')).map(s => s.textContent.trim())
    }));
    const activeNav = document.querySelector('.nav-item.active');
    return { module: activeNav ? activeNav.dataset.module : null, activePanel: activePanel ? activePanel.id : null, infoTexts, pagers };
  };
  const out = [];
  for (const m of ['bku', 'pajak', 'ro']) {
    click(m); await sleep(1300);
    const from = snap();
    click('arkas'); await sleep(1500);
    const to = snap();
    out.push({ sequence: m.toUpperCase() + ' -> ARKAS', from: from, to: to });
  }
  // leave app on ARKAS entered from BKU (for screenshot)
  click('bku'); await sleep(1300);
  const from2 = snap();
  click('arkas'); await sleep(1500);
  out.push({ sequence: 'BKU -> ARKAS (screenshot run)', from: from2, to: snap() });
  return JSON.stringify(out, null, 1);
})()

(() => {
  const g = (sel) => document.querySelector(sel);
  const info = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      exists: true,
      className: el.className,
      display: cs.display,
      visibility: cs.visibility,
      width: Math.round(r.width * 100) / 100,
      height: Math.round(r.height * 100) / 100,
    };
  };
  const ib = g('#import-box');
  const card1 = g('#card-1');
  const card2 = g('#card-2');
  const cardsRow = g('.cards-row');
  const btn = g('#btn-add-row');
  let tbodyRows = 0;
  const tb = g('main table tbody');
  if (tb) tbodyRows = tb.querySelectorAll('tr').length;
  const role = (() => {
    const b = document.querySelector('header, .banner, .topbar, header');
    return b ? b.innerText.replace(/\s+/g, ' ').trim() : null;
  })();
  return {
    url: location.href,
    heading: (g('main h1') || g('main h2')) ? (g('main h1') || g('main h2')).textContent.trim() : null,
    roleHeader: role,
    importBox: info(ib),
    card1: info(card1),
    card2: info(card2),
    cardsRowDisplay: cardsRow ? getComputedStyle(cardsRow).display : 'NO .cards-row',
    btnAddRow: btn ? { text: btn.textContent.trim(), action: btn.dataset.action, className: btn.className } : null,
    tbodyRowCount: tbodyRows,
    allButtons: Array.from(document.querySelectorAll('main button')).map(b => ({ t: b.textContent.trim().slice(0,30), a: b.dataset.action || null })),
  };
})()

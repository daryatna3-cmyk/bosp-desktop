(() => {
  const r = el => el ? +el.getBoundingClientRect().width.toFixed(2) : null;
  const t = document.querySelector('#data-table');
  if (!t) return {found:false, innerWidth: window.innerWidth};
  const head = t.querySelector('thead tr') || t.querySelector('tr');
  const body = t.querySelector('tbody tr') || (t.querySelectorAll('tr')[1] || null);
  const pick = row => row ? Array.from(row.children).map(c => r(c)) : null;
  const txt = row => row ? Array.from(row.children).map(c => c.textContent.trim()) : null;
  return {
    innerWidth: window.innerWidth,
    found: true,
    tableRect: r(t),
    tableOffset: t.offsetWidth,
    tableScrollWidth: t.scrollWidth,
    headTag: head ? head.parentElement.tagName : null,
    headCells: pick(head),
    headText: txt(head),
    headCount: head ? head.children.length : 0,
    bodyCells: pick(body),
    bodyText: txt(body),
    bodyCount: body ? body.children.length : 0
  };
})()

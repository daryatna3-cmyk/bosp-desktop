(() => {
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

  // ---- pager on the currently active tab/view ----
  // Find all .pager elements that are visible
  const pagers = [...document.querySelectorAll('.pager')].filter(p => {
    const r = p.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !p.classList.contains('hidden');
  });

  const pagerReports = pagers.map(p => {
    const kids = [...p.children].map(c => {
      const cs = getComputedStyle(c);
      return {
        tag: c.tagName,
        id: c.id || null,
        cls: c.className,
        text: norm(c.textContent),
        disabled: c.disabled === true ? true : (c.hasAttribute && c.hasAttribute('disabled') ? true : false),
        ariaLabel: c.getAttribute('aria-label'),
        title: c.getAttribute('title'),
        ariaCurrent: c.getAttribute('aria-current'),
        cursor: cs.cursor,
        role: c.getAttribute('role'),
        isButton: c.tagName === 'BUTTON'
      };
    });
    // count number markers (children that are not arrow buttons: text is a digit)
    const numberMarkers = kids.filter(k => /^\d+$/.test(k.text));
    const arrowBtns = kids.filter(k => k.ariaLabel && /sebelumnya|berikutnya|prev|next/i.test(k.ariaLabel));
    return {
      pagerId: p.id || null,
      pagerClass: p.className,
      children: kids,
      countChildren: kids.length,
      countNumberMarkers: numberMarkers.length,
      countArrowButtons: arrowBtns.length,
      rawHTML: p.outerHTML
    };
  });

  // ---- school page info text ----
  const infoEl = document.querySelector('#school-page-info');
  const infoText = infoEl ? norm(infoEl.textContent) : null;

  // ---- search box ----
  const search = document.querySelector('#search-school, input#search, input[type="search"], .searchbox input, input[placeholder*="Cari"]');
  const searchValue = search ? search.value : null;
  const searchPlaceholder = search ? search.placeholder : null;

  // ---- table title (e.g. "Data BKU SD NEGERI ... 383 baris") ----
  const titleCandidates = [...document.querySelectorAll('main h2, main h3, main .data-title, main .card-title, main strong, main b')]
    .map(e => norm(e.textContent))
    .filter(t => /baris|Data\s/i.test(t));
  // broad: any element whose text matches "Data <X> <N> baris"
  const titleMatch = [...document.querySelectorAll('main *')]
    .map(e => norm(e.textContent))
    .filter(t => /^Data\s.+\s\d+\sbaris$/i.test(t));

  // active school name in table header area
  const tableHeads = [...document.querySelectorAll('main')].map(m => norm(m.querySelector('h1,h2') ? m.querySelector('h1,h2').textContent : ''));
  const mainHeading = document.querySelector('main h1, main h2') ? norm(document.querySelector('main h1, main h2').textContent) : null;

  // ---- table stats ----
  const tables = [...document.querySelectorAll('main table')];
  const tableStats = tables.map(t => ({
    headers: [...t.querySelectorAll('thead th')].map(th => norm(th.textContent)),
    rowCount: t.querySelectorAll('tbody tr').length
  }));

  // ---- visible tab buttons ----
  const tabButtons = [...document.querySelectorAll('.tabs .tab, [role="tab"]')]
    .filter(b => b.getBoundingClientRect().width > 0)
    .map(b => ({ text: norm(b.textContent), active: b.classList.contains('active'), data: b.getAttribute('data-stab') || b.getAttribute('data-tab') }));

  return {
    url: location.href,
    mainHeading,
    tableTitle: titleMatch.slice(0, 5),
    titleCandidates: titleCandidates.slice(0, 8),
    schoolPageInfo: infoText,
    searchValue, searchPlaceholder,
    pagerCount: pagerReports.length,
    pagers: pagerReports,
    tableStats,
    tabButtons
  };
})()

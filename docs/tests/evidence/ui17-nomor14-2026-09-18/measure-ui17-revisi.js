(() => {
  const r2 = n => Math.round(n * 100) / 100;
  const rect = el => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r2(r.left), right: r2(r.right), top: r2(r.top), bottom: r2(r.bottom), width: r2(r.width), height: r2(r.height) };
  };
  const overlap = (a, b) => {
    if (!a || !b) return null;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return (w > 0 && h > 0) ? r2(w * h) : 0;
  };
  const edge = (a, b) => {
    if (!a || !b) return null;
    const dx = Math.max(a.left - b.right, b.left - a.right, 0);
    const dy = Math.max(a.top - b.bottom, b.top - a.bottom, 0);
    return r2(Math.sqrt(dx * dx + dy * dy));
  };

  const input = document.querySelector('#editor-regional-school-select');
  const headRow = document.querySelector('.editor-head-row');
  const content = document.querySelector('.content');
  const pageHead = document.querySelector('.page-head');
  const h2 = document.querySelector('#page-title');
  const regSel = document.querySelector('#regional-school-select');
  const vtr = document.querySelector('.viewer-title-row');

  const rIn = rect(input), rH = rect(headRow), rC = rect(content), rPH = rect(pageHead),
        rH2 = rect(h2), rReg = rect(regSel), rVtr = rect(vtr);
  const pageBox = rC || rPH;
  const pageBoxUsed = rC ? '.content' : (rPH ? '.page-head' : null);
  const activeNav = document.querySelector('.nav-item.active');
  const activePanel = document.querySelector('.panel.active');

  let ownRow = null;
  if (rIn && rH) {
    const dLeft = r2(Math.abs(rIn.left - rH.left));
    const dWidth = r2(Math.abs(rIn.width - rH.width));
    ownRow = { dLeft: dLeft, dWidth: dWidth, ownRow: (dLeft <= 1 && dWidth <= 1) };
  }

  let vertBelow = null;
  const cards = document.querySelector('#editor-import-slot');
  if (rIn && cards) {
    const rCards = rect(cards);
    vertBelow = { inputTop: rIn.top, cardsBottom: rCards.bottom, belowCards: rIn.top >= rCards.bottom - 1 };
  }

  return {
    measuredAt: new Date().toISOString(),
    url: location.href,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    module: activeNav ? activeNav.textContent.trim() : null,
    activePanel: activePanel ? activePanel.id : null,
    pageTitle: h2 ? h2.textContent.trim() : null,
    parentClass: input && input.parentElement ? input.parentElement.className : null,
    parentIsHeadRow: !!(input && input.parentElement && input.parentElement.classList.contains('editor-head-row')),
    isLastChildOfParent: input && input.parentElement ? input.parentElement.lastElementChild === input : null,
    previousSibling: input && input.previousElementSibling ? (input.previousElementSibling.id || input.previousElementSibling.className) : null,
    inputDisplayed: rIn ? (rIn.width > 0 && rIn.height > 0) : false,
    rects: { input: rIn, headRow: rH, content: rC, pageHead: rPH, pageTitle: rH2, regionalSelect: rReg, viewerTitleRow: rVtr },
    rightGapHead: (rIn && rH) ? r2(rH.right - rIn.right) : null,
    rightGapPage: (rIn && pageBox) ? r2(pageBox.right - rIn.right) : null,
    pageBoxUsed: pageBoxUsed,
    ownRow: ownRow,
    verticalPlacement: vertBelow,
    overlapAreaWithTitle: overlap(rIn, rH2),
    nearestEdgeDistanceToTitle: edge(rIn, rH2),
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    btnPrintDocument: document.querySelector('#btn-print-document') ? 'ADA' : null,
    btnPrintDocumentIsNull: document.querySelector('#btn-print-document') === null,
    viewerRightGapRegionalSelectVsTitleRow: (rReg && rVtr) ? r2(rVtr.right - rReg.right) : null
  };
})()

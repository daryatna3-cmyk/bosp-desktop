(() => {
  const r2 = n => Math.round(n * 100) / 100;
  const rect = el => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r2(r.left), right: r2(r.right), top: r2(r.top), bottom: r2(r.bottom), width: r2(r.width), height: r2(r.height) };
  };
  const visible = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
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

  const pageBoxEl = content || pageHead;
  const rIn = rect(input), rH = rect(headRow), rC = rect(content), rPH = rect(pageHead),
        rH2 = rect(h2), rReg = rect(regSel), rVtr = rect(vtr), rPB = rect(pageBoxEl);
  const pageBoxUsed = content ? '.content' : (pageHead ? '.page-head' : null);

  let padRight = null, borderRight = null, innerRight = null;
  if (pageBoxEl) {
    const cs = getComputedStyle(pageBoxEl);
    padRight = r2(parseFloat(cs.paddingRight) || 0);
    borderRight = r2(parseFloat(cs.borderRightWidth) || 0);
    innerRight = r2(pageBoxEl.getBoundingClientRect().right - padRight - borderRight);
  }

  let headPadRight = null;
  if (headRow) headPadRight = r2(parseFloat(getComputedStyle(headRow).paddingRight) || 0);

  let ownRow = null;
  if (rIn && rH && visible(input) && visible(headRow)) {
    const dLeft = r2(Math.abs(rIn.left - rH.left));
    const dWidth = r2(Math.abs(rIn.width - rH.width));
    ownRow = { dLeft: dLeft, dWidth: dWidth, ownRow: (dLeft <= 1 && dWidth <= 1) };
  }

  let vertBelow = null;
  const cards = document.querySelector('#editor-import-slot');
  if (rIn && cards && visible(input)) {
    const rCards = rect(cards);
    vertBelow = { inputTop: rIn.top, cardsBottom: rCards.bottom, inputBelowCards: rIn.top >= rCards.bottom - 1 };
  }

  const viewerBothVisible = visible(regSel) && visible(vtr);
  const activeNav = document.querySelector('.nav-item.active');
  const activePanel = document.querySelector('.panel.active');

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
    inputDisplayed: visible(input),
    rects: { input: rIn, headRow: rH, content: rC, pageHead: rPH, pageTitle: rH2, regionalSelect: rReg, viewerTitleRow: rVtr, pageBox: rPB },
    headRowPaddingRight: headPadRight,
    pageBoxPaddingRight: padRight,
    pageBoxBorderRightWidth: borderRight,
    pageBoxInnerRight: innerRight,
    rightGapHead: (rIn && rH && visible(input) && visible(headRow)) ? r2(rH.right - rIn.right) : null,
    rightGapHeadLeft: (rIn && rH && visible(input) && visible(headRow)) ? r2(rIn.left - rH.left) : null,
    rightGapPage: (rIn && rPB && visible(input)) ? r2(rPB.right - rIn.right) : null,
    rightGapPageInner: (rIn && innerRight !== null && visible(input)) ? r2(innerRight - rIn.right) : null,
    pageBoxUsed: pageBoxUsed,
    ownRow: ownRow,
    verticalPlacement: vertBelow,
    overlapAreaWithTitle: (visible(input) && visible(h2)) ? overlap(rIn, rH2) : null,
    nearestEdgeDistanceToTitle: (visible(input) && visible(h2)) ? edge(rIn, rH2) : null,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    btnPrintDocumentIsNull: document.querySelector('#btn-print-document') === null,
    viewerSelectVisible: visible(regSel),
    viewerTitleRowVisible: visible(vtr),
    viewerRightGapRegionalSelectVsTitleRow: viewerBothVisible ? r2(rVtr.right - rReg.right) : null
  };
})()

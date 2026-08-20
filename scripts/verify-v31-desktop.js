(() => {
  const out = {};

  // ---------- helpers ----------
  function parseMoney(v) {
    if (v === undefined || v === null) return 0;
    const raw = String(v).trim();
    const m = raw.match(/[-\d.,]+/);
    if (!m) return 0;
    const token = m[0];
    const separators = (token.match(/[.,]/g) || []).length;
    let normalized = token;
    if (separators > 1 || /[.,]\d{3}$/.test(token)) normalized = token.replace(/[.,]/g, '');
    else normalized = token.replace(',', '.');
    return parseFloat(normalized) || 0;
  }
  const fmt = n => n.toLocaleString('id-ID');

  // ---------- viewport ----------
  out.viewport = { w: innerWidth, h: innerHeight, dpr: devicePixelRatio };
  out.docScroll = {
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrolls: document.body.scrollHeight > document.body.clientHeight + 1,
    htmlScrolls: document.documentElement.scrollHeight > document.documentElement.clientHeight + 1
  };

  // ---------- sum card PENERIMAAN BBU-only ----------
  const rows = [];
  document.querySelectorAll('#table-body tr').forEach(tr => {
    const g = {};
    tr.querySelectorAll('td[data-field]').forEach(td => { g[td.dataset.field] = td.textContent; });
    rows.push(g);
  });
  out.rowCount = rows.length;
  let bbuSum = 0, bnuSum = 0, otherSum = 0, bbuCount = 0, bnuCount = 0;
  const badBukti = [];
  for (const r of rows) {
    const b = String(r.nomorBukti || '').trim();
    const amt = parseMoney(r.penerimaan);
    if (/^BBU\s*\d+/i.test(b)) { bbuSum += amt; bbuCount++; }
    else if (/^BNU\s*\d+/i.test(b)) { bnuSum += amt; bnuCount++; }
    else if (amt > 0) { otherSum += amt; badBukti.push({ bukti: b, uraian: r.uraian, penerimaan: r.penerimaan }); }
  }
  const displayed = document.getElementById('sum-2-value').textContent;
  out.penerimaanCard = {
    displayedValue: displayed,
    displayedParsed: parseMoney(displayed),
    bbuOnlySum: fmt(bbuSum),
    bnuSumExcluded: fmt(bnuSum),
    otherSumExcluded: fmt(otherSum),
    bbuRows: bbuCount,
    bnuRows: bnuCount,
    nonBBUNonBNUWithAmount: badBukti.slice(0, 10),
    cardIsBBUOnly: parseMoney(displayed) === bbuSum,
    saldoValue: document.getElementById('sum-1-value').textContent
  };

  // ---------- Terima/Setor PPN BNU pairing ----------
  const terima = [], setor = [];
  rows.forEach((r, i) => {
    const u = String(r.uraian || '').trim();
    if (/^Terima\s+(PPN|Pajak)\b/i.test(u)) terima.push({ idx: i, bukti: String(r.nomorBukti||'').trim(), amt: parseMoney(r.penerimaan || r.pengeluaran), uraian: u });
    if (/^Setor\s+(PPN|Pajak)\b/i.test(u)) setor.push({ idx: i, bukti: String(r.nomorBukti||'').trim(), amt: parseMoney(r.penerimaan || r.pengeluaran), uraian: u });
  });
  const terimaNotBNU = terima.filter(t => !/^BNU\s*\d+/i.test(t.bukti));
  const terimaBuktis = new Set(terima.map(t => t.bukti));
  const setorUnmatched = setor.filter(s => !terimaBuktis.has(s.bukti));
  // amount pairing: group by bukti
  const pairCheck = {};
  terima.forEach(t => { pairCheck[t.bukti] = { terima: t.amt, setor: [] }; });
  setor.forEach(s => { if (pairCheck[s.bukti]) pairCheck[s.bukti].setor.push(s.amt); });
  const amountMismatches = [];
  for (const [bukti, p] of Object.entries(pairCheck)) {
    for (const sAmt of p.setor) {
      if (sAmt !== 0 && p.terima !== 0 && sAmt !== p.terima) amountMismatches.push({ bukti, terima: p.terima, setor: sAmt });
    }
  }
  out.ppnPairing = {
    terimaCount: terima.length,
    setorCount: setor.length,
    terimaNotBNU: terimaNotBNU,
    setorWithoutTerimaBukti: setorUnmatched.slice(0, 10),
    setorUnmatchedCount: setorUnmatched.length,
    amountMismatches: amountMismatches.slice(0, 10),
    amountMismatchCount: amountMismatches.length,
    pairs: Object.entries(pairCheck).slice(0, 8)
  };

  // ---------- layout ----------
  const rect = sel => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height), scrollH: el.scrollHeight, clientH: el.clientHeight, scrollW: el.scrollWidth, clientW: el.clientWidth, offsetW: el.offsetWidth, overflow: cs.overflow, overflowY: cs.overflowY, maxHeight: cs.maxHeight, scrollbarWidth: cs.scrollbarWidth }; };
  const card = rect('.table-card');
  const wrap = rect('#panel-editor .table-wrap');
  const foot = rect('.table-footer');
  const panel = rect('#panel-editor');
  const content = rect('.content');
  const mainCol = rect('.main-col');
  const toolbar = rect('.table-toolbar');
  out.layout = { card, wrap, foot, panel, content, mainCol, toolbar,
    gapWrapToFooter: foot ? (foot.top - (wrap ? wrap.bottom : 0)) : null,
    gapFooterToViewportBottom: foot ? (innerHeight - foot.bottom) : null,
    gapPanelToViewportBottom: panel ? (innerHeight - panel.bottom) : null,
    footerBottom: foot ? foot.bottom : null,
    vh: innerHeight
  };

  // scroll containers: which elements actually scroll vertically
  const scrollers = [];
  ['.main-col', '.content', '#panel-editor', '.table-card', '#panel-editor .table-wrap'].forEach(sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    scrollers.push({ sel, scrollH: el.scrollHeight, clientH: el.clientHeight, scrollW: el.scrollWidth, clientW: el.clientWidth, overflowY: getComputedStyle(el).overflowY, overflowX: getComputedStyle(el).overflowX, vertScrolls: el.scrollHeight > el.clientHeight + 1, horizScrolls: el.scrollWidth > el.clientWidth + 1 });
  });
  out.scrollContainers = scrollers;

  // scrollbar visibility on table-wrap: difference between offsetWidth and clientWidth
  const tw = document.querySelector('#panel-editor .table-wrap');
  const sbar = document.createElement('div');
  sbar.style.cssText = 'width:50px;height:50px;overflow:scroll;visibility:hidden;position:absolute;';
  document.body.appendChild(sbar);
  const sbarW = sbar.offsetWidth - sbar.clientWidth;
  sbar.remove();
  out.scrollbarInfo = { nativeScrollbarWidth: sbarW, wrapOffsetMinusClient: tw ? (tw.offsetWidth - tw.clientWidth) : null, wrapStyleScrollbarWidth: tw ? getComputedStyle(tw).scrollbarWidth : null };

  // visible rows (rendered area)
  let visible = 0, hidden = 0;
  document.querySelectorAll('#table-body tr').forEach(tr => { const r = tr.getBoundingClientRect(); if (r.height > 0) visible++; else hidden++; });
  out.tableRows = { total: rows.length, visible, hidden };
  out.firstRow = rows[0] ? rows[0] : null;
  out.lastRow = rows[rows.length - 1] ? rows[rows.length - 1] : null;

  return out;
})()

(async () => {
  const q = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const perf = () => performance.now();

  window.__lt = window.__lt || [];
  if (!window.__ltObs) {
    try {
      new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push({start: e.startTime, dur: e.duration})))
        .observe({entryTypes: ['longtask']});
      window.__ltObs = true;
    } catch (e) {}
  }

  // PAJAK panel = #view-wrap; count its tbody tr
  const pajakTable = () => {
    const w = q('#view-wrap');
    if (!w) return null;
    return w.querySelector('table');
  };
  const countTr = () => { const t = pajakTable(); return t ? t.querySelectorAll('tbody tr').length : -1; };
  const tableVisible = () => { const t = pajakTable(); return !!t && !!(t.offsetParent || t.getClientRects().length); };

  const pajakBtn = Array.from(document.querySelectorAll('button.nav-item')).find(b => b.textContent.trim() === 'PAJAK');
  if (!pajakBtn) return {error: 'PAJAK tab not found'};

  const t0 = perf();
  pajakBtn.click();

  let lastCount = countTr();
  let stableSince = perf();
  let changes = 0;
  const samples = [];
  let tEnd = null;
  while (true) {
    await sleep(50);
    const c = countTr();
    const now = perf();
    if (c !== lastCount) {
      lastCount = c; stableSince = now; changes++;
      samples.push({t: Math.round(now - t0), c});
    } else if (c > 0 && tableVisible() && now - stableSince >= 400) {
      tEnd = now; break;
    }
    if (now - t0 > 25000) { tEnd = now; samples.push({timeout: true, t: Math.round(now - t0), c}); break; }
  }
  const elapsedMs = Math.round(tEnd - t0);

  const table = pajakTable();
  const out = {
    elapsedMs,
    changes,
    samples,
    activeTab: Array.from(document.querySelectorAll('button.nav-item')).filter(b => b.classList.contains('active')).map(b => b.textContent.trim()),
    viewTitle: (q('#view-title') || {}).textContent,
    headingNpsn: (q('#si-npsn') || {}).textContent,
    headingNama: (q('#si-nama') || {}).textContent,
    rowCountBadge: (q('#row-count') || {}).textContent,
    tableFound: !!table,
    longtasks: (window.__lt || []).filter(x => x.start >= t0 - 5 && x.start <= (tEnd + 50)).map(x => ({start: Math.round(x.start - t0), dur: Math.round(x.dur)}))
  };

  if (!table) { out.rowsNote = 'no pajak table'; return out; }

  const isHdr = tr => {
    const tds = Array.from(tr.querySelectorAll('td,th'));
    return tds.length > 0 && tds.every(td => td.tagName === 'TH' || td.classList.contains('vh'));
  };
  const trs = Array.from(table.querySelectorAll('tbody tr'));
  const matrix = trs.map(tr => Array.from(tr.querySelectorAll('td,th')).map(c => (c.textContent || '').replace(/\s+/g, ' ').trim()));

  out.totalTr = trs.length;
  out.headerRowCount = trs.filter(isHdr).length;
  out.dataRowCount = trs.filter(tr => !isHdr(tr)).length;

  // header cells (first header row)
  const hdrRowIdx = matrix.findIndex(row => row.some(c => /NPSN/i.test(c)));
  const hdr = hdrRowIdx >= 0 ? matrix[hdrRowIdx] : (matrix[0] || []);
  out.headerRow = hdr.slice(0, 12);
  const npsnIdx = hdr.findIndex(h => /^NPSN$/i.test(h) || /NPSN/i.test(h));
  const namaIdx = hdr.findIndex(h => /NAMA SEKOLAH|SEKOLAH/i.test(h));
  out.npsnColIdx = npsnIdx;
  out.namaColIdx = namaIdx;

  const dataRows = matrix.filter((row, i) => !isHdr(trs[i]));
  out.dataRowCount2 = dataRows.length;

  const npsnRe = /^\d{6,8}$/;
  let useCol = npsnIdx >= 0 ? npsnIdx : -1;
  if (useCol < 0) {
    const cols = hdr.length;
    for (let c = 0; c < cols; c++) {
      let hit = 0, tot = 0;
      for (const r of dataRows) { if (r[c]) { tot++; if (npsnRe.test(r[c])) hit++; } }
      if (tot > 0 && hit / tot > 0.5) { useCol = c; break; }
    }
  }
  out.usedNpsnCol = useCol;
  if (useCol >= 0) {
    const set = new Set();
    for (const r of dataRows) if (r[useCol] && npsnRe.test(r[useCol])) set.add(r[useCol]);
    out.distinctNpsn = Array.from(set);
    out.distinctNpsnCount = set.size;
  } else { out.distinctNpsn = null; out.distinctNpsnCount = null; }

  out.firstRows = dataRows.slice(0, 6).map(r => ({ npsn: r[npsnIdx], nama: r[namaIdx], all: r.slice(0, 8) }));
  return out;
})()

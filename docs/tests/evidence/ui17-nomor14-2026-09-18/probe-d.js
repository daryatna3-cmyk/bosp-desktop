(() => {
  const doc = document;
  const nowT = () => Math.round(Date.now() - performance.timeOrigin);
  const rect = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };

  const read = () => {
    const si = doc.querySelector('#school-info');
    const tr = doc.querySelector('.top-row');
    const pt = doc.querySelector('#page-title');
    const slot = doc.querySelector('#editor-import-slot');
    const siR = si ? rect(si) : null;
    const nome = doc.querySelector('#si-nama');
    const npsn = doc.querySelector('#si-npsn');
    let txt = null;
    try { txt = si ? (si.innerText || '').replace(/\s+/g, ' ').trim() : null; } catch (e) { txt = null; }
    let body = '';
    try { body = doc.body ? doc.body.innerText.replace(/\s+/g, ' ') : ''; } catch (e) {}
    const pe = doc.querySelector('#panel-editor');
    return {
      t: nowT(),
      rs: doc.readyState,
      topRow: tr ? getComputedStyle(tr).display : 'no-toprow',
      panelEd: pe ? (pe.className.indexOf('active') >= 0 ? 'ACTIVE' : 'idle') + (pe.className.indexOf('regional-editor-compact') >= 0 ? '/compact' : '/NOTCOMPACT') : 'no-panel',
      siTampil: !!(si && si.offsetParent !== null && siR && siR.h > 0),
      siNama: nome ? (nome.textContent || '').trim() : null,
      siNpsn: npsn ? (npsn.textContent || '').trim() : null,
      siText: txt ? txt.slice(0, 260) : null,
      title: pt ? (pt.textContent || '').trim() : null,
      titleRect: rect(pt),
      slotRect: rect(slot),
      loadingWord: body.indexOf('Menyiapkan ruang admin') >= 0 ? 'MENYIAPKAN' : null,
      bodyLen: body.length
    };
  };

  let st = window.__ps;
  if (!st) {
    st = window.__ps = { raw: [], t0: Date.now(), timeOrigin: performance.timeOrigin, started: nowT() };
    st.first = read();
    st.timer = setInterval(() => { try { st.raw.push(read()); } catch (e) {} }, 100);
    const ov = doc.createElement('div');
    ov.id = '__psOverlay';
    ov.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:rgba(0,0,0,.88);color:#0f0;font:12px/16px monospace;padding:3px 6px;white-space:nowrap;max-width:100%;overflow:hidden';
    const paint = () => {
      const cur = read();
      ov.textContent = 't=' + cur.t + 'ms rs=' + cur.rs + ' ' + cur.panelEd + ' topRow=' + cur.topRow + ' si=' + (cur.siTampil ? 'TAMPIL' : 'TIDAK') + ' [' + (cur.siNama || '-') + '|NPSN ' + (cur.siNpsn || '-') + '] title=' + cur.title + ' slotH=' + (cur.slotRect ? cur.slotRect.h : 'x');
    };
    paint();
    (doc.body || doc.documentElement).appendChild(ov);
    ov.__timer = setInterval(paint, 100);
    st.overlay = ov;
  }
  const dedupe = [];
  let prev = null;
  st.raw.forEach(s => {
    const key = [s.rs, s.topRow, s.panelEd, s.siTampil, s.siNama, s.siNpsn, s.title, s.slotRect && s.slotRect.h, s.loadingWord, s.bodyLen].join('|');
    if (key !== prev) { dedupe.push(s); prev = key; }
  });
  let api = [];
  try {
    api = performance.getEntriesByType('resource')
      .filter(r => r.initiatorType === 'fetch' || r.initiatorType === 'xmlhttprequest')
      .map(r => ({ n: r.name.replace(/^https?:\/\/[^/]+/, '').slice(0, 80), start: Math.round(r.startTime), end: Math.round(r.responseEnd), dur: Math.round(r.duration), size: r.transferSize }));
  } catch (e) {}
  const nt = performance.getEntriesByType('navigation')[0];
  return {
    timeOrigin: performance.timeOrigin,
    nowEpoch: Date.now(),
    now_t: nowT(),
    started_at_t: st.started,
    sampleCount: st.raw.length,
    nav: nt ? { start: Math.round(nt.startTime), dom: Math.round(nt.domContentLoadedEventEnd), load: Math.round(nt.loadEventEnd), ttfb: Math.round(nt.responseStart) } : null,
    apiCalls: api,
    first: st.first,
    transitions: dedupe,
    last: st.raw.length ? st.raw[st.raw.length - 1] : null
  };
})()

(async () => {
  const DOWN = [1920, 1680, 1440, 1280, 1100, 1024, 900, 768, 640, 480, 375];
  const UP = [480, 640, 768, 900, 1024, 1280, 1440, 1680, 1920];
  const MODULES = (window.__AUDIT_MODULES__ || ['BKU', 'BHP', 'REKAP SEMESTER']);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const px = (v) => Math.round(v * 100) / 100;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: px(r.x), width: px(r.width), right: px(r.right) }; };

  function measure(win, doc) {
    const main = doc.querySelector('main') || doc.body;
    const headings = [...main.querySelectorAll('h1,h2,h3')].filter(h => h.offsetParent !== null).map(h => (h.textContent || '').replace(/\s+/g, ' ').trim());
    const tables = [...doc.querySelectorAll('table')].map((t) => {
      const cs = win.getComputedStyle(t);
      const tr = t.getBoundingClientRect();
      const wrapEl = doc.querySelector('.table-wrap') || t.parentElement;
      const wcs = wrapEl ? win.getComputedStyle(wrapEl) : null;
      const wr = wrapEl ? wrapEl.getBoundingClientRect() : null;
      let cols = [...t.querySelectorAll('thead th, thead td')].map(th => (th.innerText || th.textContent || '').replace(/\s+/g, ' ').trim());
      if (!cols.length && t.querySelector('tr')) cols = [...t.querySelector('tr').children].map(th => (th.innerText || '').replace(/\s+/g, ' ').trim());
      return {
        colCount: cols.length,
        cols,
        tableLayout: cs.tableLayout,
        tableCssWidth: cs.width,
        tableInlineStyleWidth: t.style.width || '(none)',
        tableRect: rect(t),
        tableScrollWidth: t.scrollWidth,
        tableClientWidth: t.clientWidth,
        bodyRows: t.querySelectorAll('tbody tr').length,
        wrapper: wrapEl ? {
          tag: wrapEl.tagName,
          className: String(wrapEl.className).slice(0, 120),
          overflowX: wcs.overflowX,
          cssWidth: wcs.width,
          rect: rect(wrapEl),
          offsetX: wr ? px(wr.x) : null,
          clientWidth: wrapEl.clientWidth,
          scrollWidth: wrapEl.scrollWidth,
          horizontalOverflow: wrapEl.scrollWidth > wrapEl.clientWidth + 1,
          scrollbarSpace: wrapEl.scrollWidth > wrapEl.clientWidth ? px(wrapEl.scrollWidth - wrapEl.clientWidth) : 0,
          rightGap: wr ? px(wr.right - tr.right) : null,
          scrollLeft: wrapEl.scrollLeft
        } : null
      };
    });
    const de = doc.documentElement;
    return {
      innerWidth: win.innerWidth,
      innerHeight: win.innerHeight,
      docClientWidth: de.clientWidth,
      pageOverflowPx: de.scrollWidth > de.clientWidth ? de.scrollWidth - de.clientWidth : 0,
      pageHorizontalOverflow: de.scrollWidth > de.clientWidth + 1,
      headings: headings.slice(0, 4),
      tableCount: tables.length,
      tables
    };
  }

  async function newFrame() {
    const old = document.getElementById('audit-frame');
    if (old) old.remove();
    await sleep(120);
    const f = document.createElement('iframe');
    f.id = 'audit-frame';
    f.style.cssText = 'position:fixed;top:0;left:0;width:1920px;height:900px;border:0;z-index:2147483647;background:#fff;';
    f.src = 'http://localhost:3000/';
    document.body.appendChild(f);
    await new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; res(); } }; f.onload = fin; setTimeout(fin, 15000); });
    const fd = f.contentDocument;
    await sleep(800);
    for (let i = 0; i < 60; i++) { if (fd.querySelector('table')) break; await sleep(200); }
    await sleep(400);
    return f;
  }

  async function switchModule(f, moduleName) {
    if (!moduleName) return;
    const fd = f.contentDocument;
    const b = [...fd.querySelectorAll('button, a')].find(x => (x.textContent || '').trim() === moduleName);
    if (!b) return;
    b.click();
    await sleep(700);
    for (let i = 0; i < 40; i++) {
      const h = (fd.querySelector('main h1, main h2, main h3') || {}).textContent || '';
      if (h.trim().length) break;
      await sleep(200);
    }
    await sleep(900);
  }

  async function sweepWidths(f, list) {
    const fw = f.contentWindow, fd = f.contentDocument;
    const out = [];
    for (const w of list) {
      f.style.width = w + 'px';
      await sleep(160);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      await sleep(60);
      const m = measure(fw, fd);
      m.targetWidth = w;
      out.push(m);
    }
    return out;
  }

  const result = { generatedAt: new Date().toISOString(), method: 'iframe-viewport-simulation', outerViewport: { w: window.innerWidth, h: window.innerHeight }, modules: {} };

  for (const mod of MODULES) {
    const f = await newFrame();
    await switchModule(f, mod === 'BKU' ? null : mod);
    const heading = ((f.contentDocument.querySelector('main h1, main h2, main h3') || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const down = await sweepWidths(f, DOWN);
    const up = await sweepWidths(f, UP);
    result.modules[mod] = { heading, down, up };
    f.remove();
    await sleep(200);
  }

  return result;
})()

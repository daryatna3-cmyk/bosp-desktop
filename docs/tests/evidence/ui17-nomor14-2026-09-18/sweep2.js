(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), bottom: Math.round(b.bottom) }; };
  const inter = (a, b) => { if (!a || !b) return null; const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)); const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)); return { w, h, area: w * h }; };

  const pdfEls = () => [...document.querySelectorAll('button, a, div, span')]
    .filter(e => { const t = (e.textContent || '').trim(); return t.length > 0 && t.length < 45 && /Unggah file PDF|Ganti PDF|Review PDF|Unggah PDF/i.test(t); })
    .slice(0, 6)
    .map(e => ({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 40), text: (e.textContent || '').trim().slice(0, 30), inSlot: !!e.closest('#editor-import-slot'), rect: R(e), vis: e.offsetParent !== null }));

  const measure = () => {
    const q = s => document.querySelector(s);
    const row = q('.editor-head-row');
    const title = q('#page-title');
    const slot = q('#editor-import-slot');
    const panel = q('#panel-editor');
    const tr = R(title), sr = R(slot), rr = R(row);
    const cs = row ? getComputedStyle(row) : null;
    const scs = slot ? getComputedStyle(slot) : null;
    const sameRow = (tr && sr) ? !(tr.bottom <= sr.y || sr.bottom <= tr.y) : null;
    return {
      viewport: { w: innerWidth, h: innerHeight },
      module: document.body.getAttribute('data-module'),
      panelEdClass: panel ? panel.className : null,
      title: { text: title ? title.textContent.trim().slice(0, 40) : null, rect: tr, offsetW: title ? title.offsetWidth : null, offsetH: title ? title.offsetHeight : null, twoLine: tr ? (tr.h > 40) : null },
      slot: {
        exists: !!slot, visible: slot ? (slot.offsetParent !== null && sr && sr.h > 0) : false, rect: sr,
        offsetW: slot ? slot.offsetWidth : null, offsetH: slot ? slot.offsetHeight : null,
        childCount: slot ? slot.children.length : null,
        text: slot ? (slot.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 70) : null,
        cs: scs ? { display: scs.display, flex: scs.flex, flexBasis: scs.flexBasis, minWidth: scs.minWidth, width: scs.width, height: scs.height, flexDirection: scs.flexDirection, gap: scs.gap, alignItems: scs.alignItems } : null
      },
      headKids: row ? [...row.children].map(c => ({ tag: c.tagName.toLowerCase(), id: c.id, cls: (c.className || '').toString().slice(0, 30), rect: R(c), vis: c.offsetParent !== null })) : [],
      row: { rect: rr, height: rr ? rr.h : null, flexWrap: cs ? cs.flexWrap : null, flexDirection: cs ? cs.flexDirection : null, alignItems: cs ? cs.alignItems : null, gap: cs ? cs.gap : null, clientWidth: row ? row.clientWidth : null, scrollWidth: row ? row.scrollWidth : null, clientHeight: row ? row.clientHeight : null, scrollHeight: row ? row.scrollHeight : null, offsetH: row ? row.offsetHeight : null },
      docScrollW: document.documentElement.scrollWidth, docClientW: document.documentElement.clientWidth,
      panelScrollW: panel ? panel.scrollWidth : null, panelClientW: panel ? panel.clientWidth : null,
      sameRow: sameRow,
      titleSlotIntersect: inter(tr, sr),
      slotGapToRowRight: (rr && sr) ? (rr.right - sr.right) : null,
      slotDroppedBelowTitle: (tr && sr) ? sr.y >= tr.bottom : null,
      pdfEls: pdfEls(),
      dataRowText: row && row.nextElementSibling ? (row.nextElementSibling.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90) : null
    };
  };

  const clickModule = m => { const b = document.querySelector('button[data-module="' + m + '"]'); if (b) b.click(); return !!b; };
  await sleep(250);
  const out = {};
  for (const m of ['bku', 'bhp']) {
    clickModule(m);
    await sleep(600);
    out[m] = measure();
  }
  clickModule('bku');
  await sleep(600);
  out.finalModule = document.body.getAttribute('data-module');
  return out;
})()

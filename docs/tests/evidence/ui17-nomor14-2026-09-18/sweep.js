(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), bottom: Math.round(b.bottom) }; };
  const inter = (a, b) => { if (!a || !b) return null; const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)); const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)); return { w, h, area: w * h }; };

  const findUpload = (root) => {
    if (!root) return null;
    const cands = root.querySelectorAll('.upload-box, .import-box, .pdf-upload, [class*="upload"], [class*="drop"], input[type=file]');
    for (const c of cands) {
      const b = c.getBoundingClientRect();
      if (b.width > 40 && b.height > 20) return { sel: c.tagName.toLowerCase() + '.' + (c.className || '').toString().split(' ').slice(0, 3).join('.'), rect: R(c), visible: c.offsetParent !== null, text: (c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
    }
    return null;
  };

  const measure = () => {
    const q = s => document.querySelector(s);
    const row = q('.editor-head-row');
    const title = q('#page-title');
    const slot = q('#editor-import-slot');
    const panel = q('#panel-editor');
    const tr = R(title), sr = R(slot), rr = R(row);
    const cs = row ? getComputedStyle(row) : null;
    const sameRow = (tr && sr) ? !(tr.bottom <= sr.y || sr.bottom <= tr.y) : null;
    const slotKids = slot ? [...slot.children].map(c => ({ tag: c.tagName.toLowerCase(), id: c.id, cls: (c.className || '').toString().slice(0, 40), rect: R(c), vis: c.offsetParent !== null })) : [];
    return {
      viewport: { w: innerWidth, h: innerHeight },
      module: document.body.getAttribute('data-module'),
      panelEdClass: panel ? panel.className : null,
      title: { text: title ? title.textContent.trim().slice(0, 40) : null, rect: tr, offsetW: title ? title.offsetWidth : null, offsetH: title ? title.offsetHeight : null, lines: tr ? (tr.h > 40 ? 'DUA-BARIS (>40px)' : 'satu-baris') : null, cs: title ? { fontSize: getComputedStyle(title).fontSize, lineHeight: getComputedStyle(title).lineHeight, whiteSpace: getComputedStyle(title).whiteSpace, width: getComputedStyle(title).width } : null },
      slot: { exists: !!slot, visible: slot ? (slot.offsetParent !== null && sr && sr.h > 0) : false, rect: sr, offsetW: slot ? slot.offsetWidth : null, offsetH: slot ? slot.offsetHeight : null, childCount: slot ? slot.children.length : null, kids: slotKids, firstKidClass: slot && slot.children[0] ? (slot.children[0].className || '').toString().slice(0, 60) : null, text: slot ? (slot.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90) : null },
      uploadBoxInSlot: findUpload(slot),
      uploadBoxInPanel: findUpload(panel),
      row: { rect: rr, height: rr ? rr.h : null, flexWrap: cs ? cs.flexWrap : null, flexDirection: cs ? cs.flexDirection : null, alignItems: cs ? cs.alignItems : null, gap: cs ? cs.gap : null, clientWidth: row ? row.clientWidth : null, scrollWidth: row ? row.scrollWidth : null, clientHeight: row ? row.clientHeight : null, scrollHeight: row ? row.scrollHeight : null },
      docScrollW: document.documentElement.scrollWidth, docClientW: document.documentElement.clientWidth,
      panelScrollW: panel ? panel.scrollWidth : null, panelClientW: panel ? panel.clientWidth : null,
      sameRow: sameRow,
      titleSlotIntersect: inter(tr, sr),
      slotGapToRowRight: (rr && sr) ? (rr.right - sr.right) : null,
      rowGapToTitleTop: (rr && tr) ? (tr.y - rr.y) : null,
      slotTopVsTitleBottom: (tr && sr) ? (sr.y - tr.bottom) : null
    };
  };

  const clickModule = m => { const b = document.querySelector('button[data-module="' + m + '"]'); if (b) b.click(); return !!b; };
  await sleep(250);
  const out = {};
  for (const m of ['bku', 'bhp']) {
    out['clicked_' + m] = clickModule(m);
    await sleep(600);
    out[m] = measure();
  }
  clickModule('bku');
  await sleep(600);
  out.finalModule = document.body.getAttribute('data-module');
  return out;
})()

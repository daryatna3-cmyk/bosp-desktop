(() => {
  const out = { viewport: { w: innerWidth, h: innerHeight }, nodes: [] };
  const keywords = ["NPSN", "Kec.", "KABUPATEN / KOTA", "Subang", "TRIWULAN", "BOSP Reguler", "JUMLAH PDF", "REALISASI", "Barang Habis"];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  const seenEls = new Set();
  for (const tn of textNodes) {
    const t = (tn.textContent || "").trim();
    if (!t) continue;
    const hit = keywords.find(k => t.toUpperCase().includes(k.toUpperCase()) || (t.length < 60 && /NPSN|Kec|Kab|Subang|Triwulan|Reguler|PDF|REALISASI/i.test(t)));
    if (!hit) continue;
    let el = tn.parentElement;
    if (el && !seenEls.has(el)) {
      seenEls.add(el);
      const r = el.getBoundingClientRect();
      // find ancestor chain class names to identify the card container
      const chain = [];
      let cur = el;
      for (let i = 0; cur && i < 8; cur = cur.parentElement, i++) {
        chain.push({ tag: cur.tagName, cls: (typeof cur.className === "string" ? cur.className : "").slice(0, 120), id: cur.id });
        // stop if this looks like the card root (has multiple label blocks)
        const txt = (cur.textContent || "").replace(/\s+/g, " ");
        if (cur.querySelectorAll && i > 0 && /KABUPATEN \/ KOTA/.test(txt) && /TRIWULAN/.test(txt) && /NPSN/.test(txt)) break;
      }
      out.nodes.push({
        label: t.slice(0, 60),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
        chain: chain.map(c => c.id ? `#${c.id}.${c.cls.slice(0,80)}` : `${c.tag}.${c.cls.slice(0,80)}`)
      });
    }
  }
  return out;
})()

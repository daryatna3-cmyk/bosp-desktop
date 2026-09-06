(() => {
  const si = document.querySelector('#school-info');
  const out = { exists: !!si, structure: [] };
  if (!si) return out;
  const walk = (el, depth) => {
    if (depth > 6) return;
    const kids = Array.from(el.children);
    out.structure.push({
      d: depth,
      tag: el.tagName,
      cls: (typeof el.className === 'string' ? el.className : '').slice(0, 80),
      txt: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)
    });
    kids.slice(0, 14).forEach((k) => walk(k, depth + 1));
  };
  walk(si, 0);

  // rows whose x must align: find all leaf-ish text rows in identity area
  const rows = Array.from(si.querySelectorAll('p, div, span, h1,h2,h3,h4')).filter((el) => {
    const t = (el.innerText || '').trim();
    return t.length > 0 && el.querySelectorAll('div,p,span,h1,h2,h3,h4').length === 0 || (el.children.length === 0 && t.length > 0);
  }).map((el) => {
    const b = el.getBoundingClientRect();
    return { tag: el.tagName, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 50), text: (el.innerText || '').trim().slice(0, 50), x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10 };
  }).filter((o) => o.text.length > 0);
  out.rows = rows.slice(0, 30);

  // find element containing "identity"/"identitas" label and "address"/"alamat" label, plus row labels
  const findRow = (re) => {
    for (const el of rows) if (re.test(el.text)) return el;
    return null;
  };
  const identityRow = findRow(/^(identity|identitas|nama (sekolah|kepala)|npsn)/i);
  const addrRow = findRow(/^(address|alamat|kec\.|jl|jln|desa|ds\.)/i);
  out.identityRow = identityRow;
  out.addressRow = addrRow;
  if (identityRow && addrRow) out.leftAligned = Math.abs(identityRow.x - addrRow.x) < 1;

  // card: nearest ancestor of img with card-ish class
  const img = si.querySelector('.si-school-image');
  let anc = img ? img.parentElement : null;
  const chain = [];
  while (anc && anc !== document.body && chain.length < 6) {
    chain.push({ tag: anc.tagName, cls: (typeof anc.className === 'string' ? anc.className : '').slice(0, 80) });
    anc = anc.parentElement;
  }
  out.imgAncestors = chain;
  out.siRect = (() => { const b = si.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, top: b.top, left: b.left, right: b.right, bottom: b.bottom }; })();

  // download buttons anywhere in doc
  const all = Array.from(document.querySelectorAll('a, button')).filter((b) => /download|unduh|\.pdf|\.docx|cetak|print/i.test((b.getAttribute('href') || '') + ' ' + (b.innerText || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.className || ''))).map((b) => ({ tag: b.tagName, href: b.getAttribute('href'), text: (b.innerText || '').trim().slice(0, 40), cls: (typeof b.className === 'string' ? b.className : '').slice(0, 50) }));
  out.docDownloadButtons = all;
  return out;
})()

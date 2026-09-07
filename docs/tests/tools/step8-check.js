(() => {
  const r = (el) => {
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, w: Math.round(b.width * 100) / 100, h: Math.round(b.height * 100) / 100, top: Math.round(b.top), left: Math.round(b.left), right: Math.round(b.right), bottom: Math.round(b.bottom) };
  };
  const out = { viewport: { w: window.innerWidth, h: window.innerHeight }, schoolInfo: null };

  const si = document.querySelector('#school-info');
  if (!si) { out.schoolInfo = 'MISSING'; return out; }

  const img = si.querySelector('.si-school-image');
  out.schoolImage = img ? {
    present: true,
    renderedW: img.getBoundingClientRect().width,
    renderedH: img.getBoundingClientRect().height,
    naturalW: img.naturalWidth,
    naturalH: img.naturalHeight,
    src: img.getAttribute('src'),
    complete: img.complete,
    rect: r(img)
  } : { present: false };

  out.contentBlocks = Array.from(si.querySelectorAll('.si-content-block')).map((b, i) => ({ i, rect: r(b), text: (b.innerText || '').trim().slice(0, 80) }));

  // identity + address left alignment check: find text labels
  // Heuristic: identity label and address label elements
  const labelFinder = () => {
    const results = { identity: null, address: null };
    const txt = (el) => (el.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase();
    // walk elements, find ones whose text starts with known labels
    const candidates = si.querySelectorAll('p, span, div, h1,h2,h3,h4,h5,h6, td, li');
    for (const el of candidates) {
      const t = txt(el);
      if (!results.identity && /^(identitas|identity|nama|kepala sekolah|nama sekolah)/.test(t) && el.children.length <= 1) results.identity = el;
      if (!results.address && /^(alamat|address)/.test(t) && el.children.length <= 1) results.address = el;
      if (results.identity && results.address) break;
    }
    return results;
  };

  // Simpler robust heuristic: the meta block likely contains a header row and address row.
  // We detect any element whose text starts with "Identity"/"Identitas" & "Address"/"Alamat" separately.
  const meta = si.querySelector('.si-meta') || si.querySelector('[class*="meta"]');
  out.metaBlock = meta ? r(meta) : null;

  const card = si.querySelector('.si-card') || si.closest ? null : null;
  out.card = r(card);

  // left alignment: compare x of the identity label vs the address label if both exist
  const labels = labelFinder();
  if (labels.identity && labels.address) {
    const xa = labels.identity.getBoundingClientRect().x;
    const xb = labels.address.getBoundingClientRect().x;
    out.leftAlignment = { identityX: xa, addressX: xb, equal: Math.abs(xa - xb) < 1, identityLabel: labels.identity.innerText.trim().slice(0, 50), addressLabel: labels.address.innerText.trim().slice(0, 50) };
  } else {
    out.leftAlignment = { identityX: labels.identity ? labels.identity.getBoundingClientRect().x : null, addressX: labels.address ? labels.address.getBoundingClientRect().x : null, note: 'labels not matched by heuristic' };
  }

  out.scrollWidthVsClient = { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, equal: document.documentElement.scrollWidth === document.documentElement.clientWidth };
  out.scrollWidthBodyVsClient = { scrollWidth: document.body.scrollWidth, clientWidth: document.body.clientWidth, equal: document.body.scrollWidth === document.body.clientWidth };

  // download buttons
  const dl = Array.from(si.querySelectorAll('a, button')).filter((b) => /download|unduh|cetak|print/i.test((b.getAttribute('href') || '') + ' ' + (b.innerText || '') + ' ' + (b.className || '')));
  out.downloadButtons = dl.map((b) => ({ tag: b.tagName, href: b.getAttribute('href'), text: (b.innerText || '').trim().slice(0, 40), cls: (b.className || '').toString().slice(0, 60) }));
  out.schoolInfoTextHead = (si.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  return out;
})()

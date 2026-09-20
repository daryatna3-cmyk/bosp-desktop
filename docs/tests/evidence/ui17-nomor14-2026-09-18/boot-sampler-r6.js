(async () => {
  const OFFSETS = [60, 120, 250, 500, 1000, 2000];
  const out = { meta: {}, samples: [], offsetSamples: [], derived: {} };

  // ---------- BEFORE (current top-level page) ----------
  const roleRe = /^(ADMIN KECAMATAN|ADMIN KABUPATEN|ADMIN SEKOLAH|AKUN SEKOLAH|SUPER ADMIN|SEKOLAH|ADMIN)$/i;
  let roleEl = null;
  document.querySelectorAll('body *').forEach((el) => {
    const t = (el.textContent || '').trim();
    if (!t || t.length > 40) return;
    if (roleRe.test(t)) {
      if (!roleEl || el.contains(roleEl)) roleEl = el;
    }
  });
  out.meta.before = {
    url: location.href,
    bodyClass: document.body.className,
    roleLabelText: roleEl ? roleEl.textContent.trim() : null,
    roleLabelTag: roleEl ? roleEl.tagName : null,
    roleLabelClass: roleEl ? (typeof roleEl.className === 'string' ? roleEl.className : '') : null,
    topBarSnippet: (document.querySelector('.top-row') ? document.querySelector('.top-row').innerText : '').replace(/\s+/g, ' ').trim().slice(0, 200)
  };

  // ---------- iframe fresh load ----------
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:900px;border:0;';
  const initialDoc = document.createElement('i'); // sentinel, never used
  document.documentElement.appendChild(iframe);
  const sentinelDoc = iframe.contentDocument; // about:blank doc

  const readDoc = (d) => {
    const q = (s) => d.querySelector(s);
    const info = (el) => {
      if (!el) return { present: false };
      let opNull = null;
      try { opNull = el.offsetParent === null; } catch (e) { opNull = 'err'; }
      const r = el.getBoundingClientRect();
      const cs = d.defaultView.getComputedStyle(el);
      return {
        present: true,
        offsetParentNull: opNull,
        w: Math.round(r.width),
        h: Math.round(r.height),
        display: cs.display,
        visibility: cs.visibility,
        opacity: cs.opacity
      };
    };
    const html = d.documentElement ? d.documentElement.innerHTML : '';
    return {
      bodyClass: d.body ? d.body.className : null,
      readyState: d.readyState,
      schoolInfo: info(q('#school-info')),
      cardsRow: info(q('.cards-row')),
      importBox: info(q('#import-box')),
      hasNewText: html.indexOf('Memuat data sekolah terpilih...') !== -1,
      hasOldText: html.indexOf('Menyiapkan ruang admin') !== -1
    };
  };

  const t0 = performance.now();
  iframe.src = location.origin + '/';

  return await new Promise((resolve) => {
    let firstSeen = null;
    let done = false;
    const loop = () => {
      const t = performance.now() - t0;
      let d = null;
      try { d = iframe.contentDocument; } catch (e) { d = null; }
      if (d && d.body && d !== sentinelDoc) {
        if (firstSeen === null) firstSeen = +t.toFixed(1);
        const s = readDoc(d);
        s.tMs = +t.toFixed(1);
        out.samples.push(s);
      }
      if (t < 2300 && !done) {
        setTimeout(loop, 4);
      } else if (!done) {
        done = true;
        finish();
      }
    };
    const finish = () => {
      out.derived.firstObservedMs = firstSeen;
      out.derived.totalSamples = out.samples.length;
      // nearest-to-offset extraction (first sample with tMs >= offset)
      OFFSETS.forEach((off) => {
        const pick = out.samples.find((s) => s.tMs >= off) || out.samples[out.samples.length - 1] || null;
        out.offsetSamples.push({ targetMs: off, sample: pick });
      });
      // first time each element became non-null offsetParent (visible)
      const firstVisible = (key) => {
        const s = out.samples.find((x) => x[key] && x[key].present && x[key].offsetParentNull === false);
        return s ? s.tMs : null;
      };
      out.derived.firstVisibleMs = {
        schoolInfo: firstVisible('schoolInfo'),
        cardsRow: firstVisible('cardsRow'),
        importBox: firstVisible('importBox')
      };
      const firstPresent = (key) => {
        const s = out.samples.find((x) => x[key] && x[key].present);
        return s ? s.tMs : null;
      };
      out.derived.firstPresentMs = {
        schoolInfo: firstPresent('schoolInfo'),
        cardsRow: firstPresent('cardsRow'),
        importBox: firstPresent('importBox')
      };
      out.derived.newTextFirstMs = (out.samples.find((s) => s.hasNewText) || {}).tMs ?? null;
      out.derived.oldTextEverSeen = out.samples.some((s) => s.hasOldText);
      out.derived.rolePendingEverSeen = out.samples.some((s) => s.bodyClass && s.bodyClass.indexOf('role-pending') !== -1);
      out.derived.finalSample = out.samples[out.samples.length - 1] || null;
      try { iframe.remove(); } catch (e) {}
      resolve(out);
    };
    loop();
  });
})()

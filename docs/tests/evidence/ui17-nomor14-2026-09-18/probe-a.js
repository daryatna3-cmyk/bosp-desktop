(() => {
  const doc = document;
  const old = doc.getElementById('__probeWrap');
  if (old) old.remove();
  if (window.__probeState && window.__probeState.stopOverlay) { try { window.__probeState.stopOverlay(); } catch (e) {} }
  if (window.__probeState && window.__probeState.stop) { try { window.__probeState.stop(); } catch (e) {} }

  const wrap = doc.createElement('div');
  wrap.id = '__probeWrap';
  wrap.style.cssText = 'position:fixed;left:0;top:0;width:1920px;height:945px;z-index:2147483000;background:#fff;';
  const ifr = doc.createElement('iframe');
  ifr.id = '__probeFrame';
  ifr.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:900px;border:0;background:#fff;';
  wrap.appendChild(ifr);
  const ov = doc.createElement('div');
  ov.id = '__probeOverlay';
  ov.style.cssText = 'position:absolute;left:0;top:900px;width:1920px;height:45px;background:#000;color:#0f0;font:13px monospace;padding:3px 8px;box-sizing:border-box;white-space:nowrap;overflow:hidden;z-index:2';
  ov.textContent = 't=0ms';
  wrap.appendChild(ov);
  doc.body.appendChild(wrap);

  const T0 = Date.now();
  const state = { T0: T0, fine: [], marks: [] };
  window.__probeState = state;
  const nowT = () => Date.now() - T0;
  const rect = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };

  const read = (d, win) => {
    const si = d.querySelector('#school-info');
    const tr = d.querySelector('.top-row');
    const pt = d.querySelector('#page-title');
    const slot = d.querySelector('#editor-import-slot');
    const siR = si ? rect(si) : null;
    const nome = d.querySelector('#si-nama');
    const npsn = d.querySelector('#si-npsn');
    let txt = null;
    try { txt = si ? (si.innerText || '').replace(/\s+/g, ' ').trim() : null; } catch (e) { txt = null; }
    let menyiapkan = null;
    try { menyiapkan = d.body ? d.body.innerText.indexOf('Menyiapkan ruang admin') >= 0 : null; } catch (e) {}
    return {
      t: nowT(),
      rs: d.readyState,
      topRowDisp: tr ? getComputedStyle(tr).display : null,
      siTampil: !!(si && si.offsetParent !== null && siR && siR.h > 0),
      siNama: nome ? (nome.textContent || '').trim() : null,
      siNpsn: npsn ? (npsn.textContent || '').trim() : null,
      siText: txt ? txt.slice(0, 200) : null,
      title: pt ? (pt.textContent || '').trim() : null,
      titleRect: rect(pt),
      slotRect: rect(slot),
      slotKids: slot ? slot.children.length : null,
      menyiapkan: menyiapkan
    };
  };

  let injected = false;
  const boot = setInterval(() => {
    try {
      const win = ifr.contentWindow, d = ifr.contentDocument;
      if (!injected && d && d.documentElement && win.location.href.indexOf('localhost:3000') >= 0) {
        injected = true;
        clearInterval(boot);
        const rec = () => { try { state.fine.push(read(d, win)); } catch (e) { state.fine.push({ t: nowT(), err: String(e).slice(0, 50) }); } };
        rec();
        const h = setInterval(rec, 100);
        state.stop = () => clearInterval(h);
      }
    } catch (e) {}
  }, 4);

  const overlay = setInterval(() => {
    const f = state.fine && state.fine.length ? state.fine[state.fine.length - 1] : null;
    state.marks.push(nowT());
    ov.textContent = 't=' + nowT() + 'ms | rs=' + (f ? f.rs : '-') + ' | topRow=' + (f ? f.topRowDisp : '-') + ' | si=' + (f ? (f.siTampil ? 'TAMPIL' : 'TIDAK') : '-') + ' | title=' + (f ? f.title : '-') + ' || ' + (f && f.siText ? f.siText.slice(0, 130) : '-');
  }, 100);
  state.stopOverlay = () => clearInterval(overlay);

  ifr.src = 'http://localhost:3000/?probe=' + Date.now();

  state.promise = (async () => {
    await new Promise(r => setTimeout(r, 12000));
    if (state.stop) state.stop();
    if (state.stopOverlay) state.stopOverlay();
    const dedupe = [];
    let prev = null;
    (state.fine || []).forEach(s => {
      const key = [s.rs, s.topRowDisp, s.siTampil, s.siNama, s.siNpsn, s.title, s.slotRect && s.slotRect.h, s.menyiapkan].join('|');
      if (key !== prev) { dedupe.push(s); prev = key; }
    });
    state.transitions = dedupe;
    return { transitions: dedupe, sampleCount: (state.fine || []).length, lastSample: (state.fine || []).slice(-1)[0], firstSample: (state.fine || [])[0] };
  })();
  return 'started';
})()

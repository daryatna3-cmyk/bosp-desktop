(() => {
  const b = document.getElementById('__probeBtn');
  if (!b) return 'no-button';
  b.onclick = () => {
    const url = 'http://localhost:3000/?tabprobe=' + Date.now();
    const w = window.open(url, 'bootTab');
    window.__tw = w;
    if (!w) { b.textContent = 'TAB-BLOCKED'; return; }
    const rec2 = window.__rec2 = { t0: Date.now(), all: [], patch: 0, overlay: false, docId: null, patched: false };
    const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const read = (d) => {
      const q = s => d.querySelector(s);
      const si = q('#school-info'), tr = q('.top-row'), pt = q('#page-title'), slot = q('#editor-import-slot'), pe = q('#panel-editor');
      let txt = null, body = '';
      try { txt = si ? (si.innerText || '').replace(/\s+/g, ' ').trim() : null; } catch (e) {}
      try { body = d.body ? d.body.innerText.replace(/\s+/g, ' ') : ''; } catch (e) {}
      const nome = q('#si-nama'), npsn = q('#si-npsn');
      return {
        t: Math.round(Date.now() - rec2.t0), rs: d.readyState,
        topRow: tr ? getComputedStyle(tr).display : 'no-toprow',
        siTampil: !!(si && si.offsetParent !== null && si.getBoundingClientRect().height > 0),
        nama: nome ? (nome.textContent || '').trim() : null,
        npsn: npsn ? (npsn.textContent || '').trim() : null,
        siText: txt ? txt.slice(0, 150) : null,
        title: pt ? (pt.textContent || '').trim() : null,
        titleH: pt ? Math.round(pt.getBoundingClientRect().height) : null,
        slotW: slot ? slot.offsetWidth : null,
        bodyLen: body.length
      };
    };
    const paint = (d, s) => {
      let ov = d.getElementById('__recOverlay');
      if (!ov && d.body) {
        ov = d.createElement('div'); ov.id = '__recOverlay';
        ov.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:rgba(0,0,0,.88);color:#0f0;font:12px/16px monospace;padding:3px 6px;white-space:nowrap;max-width:100%;overflow:hidden';
        d.body.appendChild(ov); rec2.overlay = true;
      }
      if (ov && s) ov.textContent = 't=' + s.t + 'ms rs=' + s.rs + ' topRow=' + s.topRow + ' si=' + (s.siTampil ? 'TAMPIL' : 'TIDAK') + ' [' + (s.nama || '-') + '|NPSN ' + (s.npsn || '-') + ']';
    };
    const poll = () => {
      let d;
      try { d = w.document; } catch (e) { return; }
      if (!d || !d.documentElement) return;
      const id = (() => { try { return d.location.href; } catch (e) { return null; } })();
      if (id !== rec2.docId) { rec2.docId = id; rec2.patched = false; }
      if (rec2.patch > 0 && !rec2.patched) {
        try {
          const orig = w.fetch;
          w.fetch = function () {
            const a = arguments;
            const u = String(a[0] && a[0].url ? a[0].url : a[0]);
            if (u.indexOf('editor-dataset') >= 0) {
              return new Promise(res => setTimeout(() => res(orig.apply(w, a)), rec2.patch));
            }
            return orig.apply(w, a);
          };
          rec2.patched = true;
        } catch (e) { rec2.patchErr = String(e).slice(0, 60); }
      }
      let s;
      try { s = read(d); } catch (e) { return; }
      try { paint(d, s); } catch (e) {}
      rec2.all.push(s);
      if (rec2.all.length > 400) rec2.all.shift();
    };
    rec2.timer = setInterval(poll, 50);
    rec2.reload = (delayMs) => {
      rec2.t0 = Date.now(); rec2.all = []; rec2.overlay = false; rec2.docId = null; rec2.patched = false;
      rec2.patch = delayMs || 0;
      try { w.location.href = 'http://localhost:3000/?tabprobe=' + Date.now(); } catch (e) {}
      return 'reloading delay=' + (delayMs || 0);
    };
    rec2.apis = () => { try { return w.performance.getEntriesByType('resource').filter(r => r.initiatorType === 'fetch' || r.initiatorType === 'xmlhttprequest').map(r => ({ n: r.name.replace(/^https?:\/\/[^/]+/, '').slice(0, 60), start: Math.round(r.startTime), end: Math.round(r.responseEnd) })); } catch (e) { return null; } };
  };
  return 'tabhandlers-ready';
})()

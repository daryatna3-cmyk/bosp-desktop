(() => {
  const old = document.getElementById('__probeBtn');
  if (old) old.remove();
  const b = document.createElement('button');
  b.id = '__probeBtn';
  b.type = 'button';
  b.textContent = 'OPEN PROBE WINDOW';
  b.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;font:12px monospace;padding:6px 10px;background:#000;color:#0f0;border:1px solid #0f0';
  b.onclick = () => {
    const w = window.open('http://localhost:3000/?bootprobe=' + Date.now(), 'bootProbe', 'width=1500,height=950');
    window.__pw = w;
    if (!w) { b.textContent = 'POPUP-BLOCKED'; return; }
    const rec = window.__rec = { t0: Date.now(), samples: [], keys: 0, vals: 0, overlay: false, startedEpoch: Date.now() };
    const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const read = (d) => {
      const q = s => d.querySelector(s);
      const si = q('#school-info'), tr = q('.top-row'), pt = q('#page-title'), slot = q('#editor-import-slot'), pe = q('#panel-editor');
      let txt = null, body = '';
      try { txt = si ? (si.innerText || '').replace(/\s+/g, ' ').trim() : null; } catch (e) {}
      try { body = d.body ? d.body.innerText.replace(/\s+/g, ' ') : ''; } catch (e) {}
      const nome = q('#si-nama'), npsn = q('#si-npsn');
      return {
        t: Math.round(Date.now() - rec.t0), rs: d.readyState,
        topRow: tr ? getComputedStyle(tr).display : 'no-toprow',
        panelEd: pe ? (pe.className.indexOf('active') >= 0 ? 'ACTIVE' : 'idle') + (pe.className.indexOf('regional-editor-compact') >= 0 ? '/compact' : '/NOTCOMPACT') : 'no-panel',
        siTampil: !!(si && si.offsetParent !== null && si.getBoundingClientRect().height > 0),
        siNama: nome ? (nome.textContent || '').trim() : null,
        siNpsn: npsn ? (npsn.textContent || '').trim() : null,
        siText: txt ? txt.slice(0, 240) : null,
        title: pt ? (pt.textContent || '').trim() : null,
        titleRect: rect(pt), slotRect: rect(slot),
        bodyLen: body.length,
        loadingWord: body.indexOf('Menyiapkan ruang admin') >= 0,
        loginVisible: !!d.querySelector('input[type=password]')
      };
    };
    const paint = (d, s) => {
      let ov = d.getElementById('__recOverlay');
      if (!ov && d.body) {
        ov = d.createElement('div'); ov.id = '__recOverlay';
        ov.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:rgba(0,0,0,.88);color:#0f0;font:12px/16px monospace;padding:3px 6px;white-space:nowrap;max-width:100%;overflow:hidden';
        d.body.appendChild(ov);
        rec.overlay = true;
      }
      if (ov && s) ov.textContent = 't=' + s.t + 'ms rs=' + s.rs + ' ' + s.panelEd + ' topRow=' + s.topRow + ' si=' + (s.siTampil ? 'TAMPIL' : 'TIDAK') + ' [' + (s.siNama || '-') + '|NPSN ' + (s.siNpsn || '-') + '] title=' + s.title;
    };
    const key = s => [s.rs, s.topRow, s.panelEd, s.siTampil, s.siNama, s.siNpsn, s.title, s.slotRect && s.slotRect.h, s.loadingWord, s.loginVisible].join('|');
    const poll = () => {
      let d;
      try { d = w.document; } catch (e) { return; }
      if (!d || !d.documentElement) return;
      let s;
      try { s = read(d); } catch (e) { return; }
      try { paint(d, s); } catch (e) {}
      rec.vals++;
      const k = key(s);
      if (k !== rec.lastKey) { rec.lastKey = k; rec.samples.push(s); rec.keys++; }
    };
    rec.timer = setInterval(poll, 50);
    rec.poll = poll;
    rec.reload = () => { rec.t0 = Date.now(); rec.samples = []; rec.lastKey = null; rec.overlay = false; try { w.location.href = 'http://localhost:3000/?bootprobe=' + Date.now(); } catch (e) {} };
  };
  document.body.appendChild(b);
  return 'button-ready';
})()

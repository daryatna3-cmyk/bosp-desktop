(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const cssPath = (el) => { if (!el) return null; if (el.id) return '#' + el.id; let s = el.tagName.toLowerCase(); if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).join('.'); return s; };
  const snap = () => {
    const act = Array.from(document.querySelectorAll('.nav-item.active')).map(b => b.getAttribute('data-module'));
    const pan = Array.from(document.querySelectorAll('[id^="panel-"]')).filter(p => p.getBoundingClientRect().width > 0).map(p => p.id);
    const t = Array.from(document.querySelectorAll('table')).filter(x => x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().height > 0).map(x => ({ sel: cssPath(x), rows: x.querySelectorAll('tbody tr').length, w: Math.round(x.getBoundingClientRect().width) }));
    const modals = Array.from(document.querySelectorAll('.modal,[class*="modal"]')).filter(e => e.getBoundingClientRect().width > 100 && getComputedStyle(e).display !== 'none').map(e => cssPath(e) + ':' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 60));
    return { t: Date.now(), act, pan, t: undefined, tables: t, modals };
  };
  const trace = [];
  const btn = document.querySelector('.nav-item[data-module="pajak"]');
  btn.click();
  for (let i = 0; i < 8; i++) { await sleep(1000); trace.push(snap()); }
  return { trace, note: 'clicked pajak then sampled every 1s' };
})()

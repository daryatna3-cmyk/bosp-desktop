/* Performance harness for BKU/BHP/PAJAK/RO tab measurement (v2).
   - wraps window.fetch (request count / status)
   - reads Resource Timing for authoritative durations
   - measures click -> "table has data" using a before/after signature
   READ-ONLY: only queries the page; never writes app data. */
(function () {
  window.__H = (function () {
    if (!window.__perfInstalled) {
      const orig = window.fetch;
      window.__perf = [];
      window.__errs = window.__errs || [];
      window.fetch = async function (...args) {
        const u = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        const t0 = performance.now();
        let rec = { url: u, status: null, t: null };
        window.__perf.push(rec);
        try {
          const res = await orig.apply(this, args);
          rec.status = res.status; rec.t = +performance.now().toFixed(1);
          return res;
        } catch (e) { rec.status = 'ERR'; rec.t = +performance.now().toFixed(1); rec.err = String(e); throw e; }
      };
      window.__perfInstalled = true;
      const ce = console.error.bind(console);
      console.error = function (...a) { try { window.__errs.push({ t: Date.now(), msg: a.map(String).join(' ') }); } catch (e) {} return ce(...a); };
      window.addEventListener('error', e => window.__errs.push({ t: Date.now(), msg: 'window.error: ' + e.message }));
      window.addEventListener('unhandledrejection', e => window.__errs.push({ t: Date.now(), msg: 'unhandledrejection: ' + (e.reason && e.reason.message || e.reason) }));
    }
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const H = {
      perf: () => window.__perf,
      errs: () => window.__errs,
      reset() { window.__perf.length = 0; window.__errs.length = 0; },
      navButtons() { return [...document.querySelectorAll('button.nav-item')].map(b => b.textContent.trim()); },
      findBtn(t) { return [...document.querySelectorAll('button.nav-item')].find(b => b.textContent.trim() === t); },
      async click(t) { const b = H.findBtn(t); if (!b) throw new Error('nav btn not found: ' + t); b.click(); return true; },
      activeNav() { const a = document.querySelector('button.nav-item.active'); return a ? a.textContent.trim() : null; },
      dataRows() { const m = document.querySelector('main'); if (!m) return 0; let n = 0; m.querySelectorAll('tr').forEach(tr => { if (tr.innerText.trim().length > 3) n++; }); return n; },
      firstRow() { const m = document.querySelector('main'); const tr = m && m.querySelector('tr'); return tr ? tr.innerText.replace(/\s+/g, ' ').slice(0, 60) : ''; },
      resSince(t0) {
        return performance.getEntriesByType('resource').filter(r => r.startTime >= t0 && (r.name.includes('/api/') || r.name.includes('/sheet')))
          .map(r => ({ url: r.name.replace(location.origin, ''), dur: Math.round(r.duration), start: Math.round(r.startTime), end: Math.round(r.responseEnd), sz: r.transferSize }));
      },
      inflight() { return performance.getEntriesByType('resource').filter(r => r.responseEnd === 0 && (r.name.includes('/api/') || r.name.includes('/sheet'))).length; },
      async waitQuiet(ms) { const t = performance.now(); while (performance.now() < t + 4000) { if (H.inflight() === 0) return true; await sleep(50); } return false; },
      async measure(btnText, opts) {
        opts = opts || {};
        const timeout = opts.timeout == null ? 20000 : opts.timeout;
        await H.waitQuiet();
        H.reset();
        const baseRows = H.dataRows(), baseFirst = H.firstRow();
        const t0 = performance.now();
        await H.click(btnText);
        let readyAt = null, loadMs = null, res = [];
        while (performance.now() < t0 + timeout) {
          const now = performance.now();
          res = H.resSince(t0);
          const allDone = res.length > 0 && res.every(r => r.end > 0);
          const rows = H.dataRows(), first = H.firstRow();
          const changed = rows !== baseRows || first !== baseFirst;
          const maxEnd = res.length ? Math.max.apply(null, res.map(r => r.end)) : 0;
          if (allDone && changed && rows >= 2 && (now - maxEnd) > 120) { readyAt = Math.round(now - t0); loadMs = Math.round(maxEnd - t0); break; }
          await sleep(20);
        }
        if (loadMs == null) { res = H.resSince(t0); const maxEnd = res.length ? Math.max.apply(null, res.map(r => r.end)) : 0; loadMs = Math.round(maxEnd - t0); }
        return {
          btn: btnText, readyMs: readyAt, loadMs: loadMs,
          reqCount: res.length, rows: H.dataRows(),
          active: H.activeNav(),
          requests: res,
          errors: H.errs().slice()
        };
      },
      /* returns the request(s) a single menu click produces, after settling */
      async switchOnce(btnA, btnB) {
        await H.waitQuiet();
        H.reset();
        await H.click(btnA); await sleep(150 + 0); await H.waitQuiet();
        await sleep(200);
        const t0 = performance.now();
        await H.click(btnB); await H.waitQuiet();
        await sleep(250);
        return { btn: btnB, reqs: H.resSince(t0), perf: window.__perf.map(p => ({ url: p.url.replace(location.origin, ''), status: p.status })) };
      }
    };
    Object.assign(window.__H || {}, H);
    window.__H = Object.assign(window.__H || {}, H);
    return window.__H;
  })();
  return 'installed-v2';
})()

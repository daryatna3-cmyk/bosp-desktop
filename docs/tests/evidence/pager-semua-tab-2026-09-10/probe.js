(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const q = s => document.querySelector(s);
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.width > 0 && getComputedStyle(e).display !== 'none'; };

  function footerState() {
    const tf = q('#table-footer');
    const sp = q('#school-pager');
    const si = q('#school-page-info');
    const pi = q('#page-info');
    const vf = q('#view-table-footer');
    const vpi = q('#view-page-info');
    const pbs = sp ? Array.from(sp.querySelectorAll('.page-btn')) : [];
    const arrows = pbs.filter(b => b.tagName === 'BUTTON');
    const nums = pbs.filter(b => b.tagName !== 'BUTTON');
    const tfText = tf ? norm(tf.innerText) : '';
    return {
      tableFooterVisible: vis(tf),
      tableFooterText: tfText.slice(0, 200),
      schoolPagerPresent: !!sp,
      schoolPagerVisible: vis(sp),
      arrowCount: arrows.length,
      arrowLabels: arrows.map(b => b.getAttribute('aria-label')),
      arrowDisabled: arrows.map(b => !!b.disabled),
      numberCount: nums.length,
      numberTexts: nums.map(b => norm(b.textContent)),
      numberTitle: nums.map(b => b.getAttribute('title')),
      schoolPageInfo: si ? norm(si.textContent) : null,
      pageInfoVisible: vis(pi),
      pageInfoText: pi ? norm(pi.textContent) : null,
      viewFooterVisible: vis(vf),
      viewPageInfoText: vpi ? norm(vpi.textContent) : null,
      leftoverInFooter: /Menampilkan\s+0\s+dari\s+0\s+sekolah/i.test(tfText)
    };
  }

  function contentState() {
    const pe = q('#panel-editor');
    const pv = q('#panel-view');
    const target = (pe && vis(pe)) ? pe : pv;
    if (!target) return { error: 'no panel' };
    const t = norm(target.innerText);
    const tables = Array.from(target.querySelectorAll('table'));
    const rowCounts = tables.map(tb => tb.querySelectorAll('tbody tr').length);
    const h = target.querySelector('h1,h2,h3');
    const mi = t.search(/Memuat/i);
    return {
      panel: target.id,
      loading: mi >= 0,
      loadingSnippet: mi >= 0 ? t.slice(Math.max(0, mi - 30), mi + 70) : null,
      tableCount: tables.length,
      rowCounts,
      hasRows: rowCounts.some(c => c > 0),
      heading: h ? norm(h.textContent) : null,
      snippet: t.slice(0, 200)
    };
  }

  function netSince(t0) {
    return performance.getEntriesByType('resource')
      .filter(e => /editor-dataset|\/api\/sheet\//.test(e.name) && e.startTime >= t0 - 60)
      .map(e => ({ url: e.name.replace(location.origin, ''), dur: Math.round(e.duration) }));
  }

  function clickModule(m) {
    const b = document.querySelector(`button.nav-item[data-module="${m}"]`);
    if (!b) return false;
    b.click();
    return true;
  }

  async function runOnce(m) {
    const prev = contentState();
    const t0 = performance.now();
    clickModule(m);
    const marks = [500, 1500, 3000];
    const samples = [];
    // t=0 synchronous sample
    const s0 = contentState();
    samples.push({ t: 0, ...s0, footer: footerState() });
    let dataAt = null;
    const prevHeading = prev.heading;
    while (performance.now() - t0 < 10000) {
      const el = performance.now() - t0;
      const cs = contentState();
      if (dataAt === null && cs.hasRows && cs.heading && cs.heading !== prevHeading) dataAt = Math.round(el);
      if (marks.length && el >= marks[0]) {
        samples.push({ t: Math.round(el), ...cs, footer: footerState() });
        marks.shift();
      }
      if (!marks.length && dataAt !== null) break;
      await sleep(35);
    }
    const final = contentState();
    return {
      module: m,
      prevHeading,
      dataAtMs: dataAt,
      samples,
      final: { ...final, footer: footerState() },
      net: netSince(t0)
    };
  }

  window.__p = { sleep, q, norm, vis, footerState, contentState, netSince, clickModule, runOnce };
  return { ready: true, footer: footerState(), content: contentState() };
})()

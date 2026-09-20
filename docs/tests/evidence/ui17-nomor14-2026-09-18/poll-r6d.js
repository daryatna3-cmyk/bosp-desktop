(async () => {
  let s = null;
  for (let i = 0; i < 300; i++) { s = localStorage.getItem('__bootR6'); if (s) break; await new Promise((r) => setTimeout(r, 50)); }
  if (!s) return { got: false, url: location.href, bodyClass: document.body ? document.body.className : null };
  const log = JSON.parse(s);
  const L = [];
  L.push('url=' + location.href + ' totalSamples=' + log.length + ' t_first=' + log[0].t + ' t_last=' + log[log.length - 1].t);
  L.push('CLASS_TRANSITIONS:');
  let prev = null;
  log.forEach((x) => { if (x.bodyClass !== prev) { L.push('  t=' + x.t + 'ms class="' + x.bodyClass + '" readyState=' + x.readyState); prev = x.bodyClass; } });
  const rp = log.filter((x) => x.bodyClass && x.bodyClass.indexOf('role-pending') !== -1);
  L.push('ROLE_PENDING window: samples=' + rp.length + (rp.length ? ' t=' + rp[0].t + '..' + rp[rp.length - 1].t : ''));
  const RA = log.filter((x) => x.bodyClass && x.bodyClass.indexOf('role-admin') !== -1);
  L.push('ROLE_ADMIN window: samples=' + RA.length + (RA.length ? ' t=' + RA[0].t + '..' + RA[RA.length - 1].t : ''));
  const ELS = ['schoolInfo', 'cardsRow', 'importBox', 'bootState'];
  L.push('ELEMENT STATES (state counts across ' + log.length + ' samples):');
  ELS.forEach((k) => {
    const cnt = {}; log.forEach((x) => { const st = (x[k] && x[k].state) || 'absent'; cnt[st] = (cnt[st] || 0) + 1; });
    L.push('  ' + k + ': ' + JSON.stringify(cnt));
    const rr = log.filter((x) => x[k] && x[k].state === 'rendered');
    if (rr.length) L.push('    RENDERED t=' + rr[0].t + '..' + rr[rr.length - 1].t + ' count=' + rr.length + ' rect=' + rr[0].w + 'x' + rr[0].h);
  });
  L.push('TEXT:');
  const bv = log.filter((x) => x.bootText_visible);
  L.push('  bootText VISIBLE samples=' + bv.length + (bv.length ? ' t=' + bv[0].t + '..' + bv[bv.length - 1].t : ''));
  const bp = log.filter((x) => x.bootTextEl && x.bootTextEl.present);
  L.push('  bootTextEl present samples=' + bp.length + (bp.length ? ' t=' + bp[0].t + '..' + bp[bp.length - 1].t : ''));
  const bpc = {}; bp.forEach((x) => { const st = x.bootTextEl.state; bpc[st] = (bpc[st] || 0) + 1; });
  L.push('  bootTextEl state counts=' + JSON.stringify(bpc));
  const br = bp.filter((x) => x.bootTextEl.state === 'rendered');
  if (br.length) L.push('  bootTextEl RENDERED t=' + br[0].t + '..' + br[br.length - 1].t + ' rect=' + br[0].bootTextEl.w + 'x' + br[0].bootTextEl.h + ' info=' + br[0].bootTextElInfo + ' chain=' + br[0].bootTextElChain);
  L.push('  oldTextEl present samples=' + log.filter((x) => x.oldTextEl && x.oldTextEl.present).length + ' | oldText VISIBLE samples=' + log.filter((x) => x.oldText_visible).length);
  L.push('OFFSET TABLE:');
  [60, 120, 250, 500, 1000, 2000].forEach((o) => {
    const x = log.find((y) => y.t >= o); if (!x) return;
    const f = (e) => (!e ? 'n/a' : e.present ? (e.state + '[' + e.w + 'x' + e.h + ']') : 'ABSENT');
    L.push('  ' + o + 'ms -> t=' + x.t + ' class="' + x.bodyClass + '" rs=' + x.readyState + ' | schoolInfo=' + f(x.schoolInfo) + ' | cardsRow=' + f(x.cardsRow) + ' | importBox=' + f(x.importBox) + ' | bootState=' + f(x.bootState) + ' | bootTextEl=' + f(x.bootTextEl) + ' bootTextVis=' + x.bootText_visible + ' oldVis=' + x.oldText_visible);
  });
  L.push('ANY-OF-3 VISIBLE SAMPLES (rendered):');
  const any = log.filter((x) => ['schoolInfo', 'cardsRow', 'importBox'].some((k) => x[k] && x[k].state === 'rendered'));
  L.push('  count=' + any.length);
  any.slice(0, 30).forEach((x) => L.push('  t=' + x.t + ' class=' + x.bodyClass + ' si=' + x.schoolInfo.state + ' cr=' + x.cardsRow.state + ' ib=' + x.importBox.state + ' ibRect=' + x.importBox.w + 'x' + x.importBox.h));
  L.push('DUPLICATE-COUNT CHECK: elements present but zero-size throughout -> not measurable as "tampil".');
  L.push('FINAL SAMPLE: ' + JSON.stringify(log[log.length - 1]));
  return { got: true, summary: L.join('\n'), log: log };
})()

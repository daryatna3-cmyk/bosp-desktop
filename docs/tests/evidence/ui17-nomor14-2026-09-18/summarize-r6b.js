const fs = require('fs');
const p = process.argv[2];
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
const out = [];
out.push('META ' + JSON.stringify(j.meta));
out.push('ERROR ' + JSON.stringify(j.error));
out.push('DERIVED ' + JSON.stringify(j.derived, null, 1));
out.push('--- OFFSETS ---');
(j.offsetSamples || []).forEach((o) => {
  const s = o.sample;
  if (!s) { out.push(o.targetMs + 'ms: null'); return; }
  const st = (e) => e ? (e.present ? ('present/opNull=' + e.offsetParentNull + '/' + e.w + 'x' + e.h + '/disp=' + e.display + '/vis=' + e.visibility) : 'ABSENT') : 'n/a';
  out.push(`${o.targetMs}ms -> t=${s.t} class="${s.bodyClass}" readyState=${s.readyState} newText=${s.hasNewText} oldText=${s.hasOldText} | #school-info:${st(s.schoolInfo)} | .cards-row:${st(s.cardsRow)} | #import-box:${st(s.importBox)}`);
});
const log = (j.raw && j.raw.log) || [];
out.push('--- CLASS TIMELINE (transitions) ---');
let prev = null;
log.forEach((s) => {
  if (s.bodyClass !== prev) { out.push(`t=${s.t}ms class="${s.bodyClass}" readyState=${s.readyState}`); prev = s.bodyClass; }
});
out.push('--- TEXT PRESENCE RANGE ---');
const newOn = log.filter((s) => s.hasNewText);
out.push('hasNewText samples=' + newOn.length + (newOn.length ? ` first t=${newOn[0].t} last t=${newOn[newOn.length - 1].t}` : ''));
out.push('oldText ever=' + log.some((s) => s.hasOldText));
out.push('--- VISIBILITY per sample (any offsetParent===false) ---');
['schoolInfo', 'cardsRow', 'importBox'].forEach((k) => {
  const vis = log.filter((s) => s[k] && s[k].present && s[k].offsetParentNull === false);
  const pres = log.filter((s) => s[k] && s[k].present);
  out.push(`${k}: presentSamples=${pres.length}${pres.length ? ' (' + pres[0].t + '..' + pres[pres.length - 1].t + 'ms)' : ''} visibleSamples=${vis.length}${vis.length ? ' (' + vis[0].t + '..' + vis[vis.length - 1].t + 'ms)' : ''}`);
});
out.push('--- FIRST/LAST 6 SAMPLES ---');
log.slice(0, 6).forEach((s) => out.push(JSON.stringify({ t: s.t, c: s.bodyClass, rs: s.readyState, n: s.hasNewText, o: s.hasOldText, si: s.schoolInfo && s.schoolInfo.offsetParentNull, cr: s.cardsRow && s.cardsRow.offsetParentNull, ib: s.importBox && s.importBox.offsetParentNull })));
out.push('...');
log.slice(-6).forEach((s) => out.push(JSON.stringify({ t: s.t, c: s.bodyClass, rs: s.readyState, n: s.hasNewText, o: s.hasOldText, si: s.schoolInfo && s.schoolInfo.offsetParentNull, cr: s.cardsRow && s.cardsRow.offsetParentNull, ib: s.importBox && s.importBox.offsetParentNull })));
out.push('TOTAL_SAMPLES=' + log.length);
fs.writeFileSync(process.argv[3], out.join('\n'), 'utf8');
console.log('wrote ' + process.argv[3]);

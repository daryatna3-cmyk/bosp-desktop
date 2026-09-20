const fs = require('fs');
const path = process.argv[2];
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const d = j.data || [];
const out = [];
out.push('FILE: ' + path);
out.push('count=' + j.count + ' t0=' + (j.t0 && j.t0.toFixed ? j.t0.toFixed(1) : j.t0) + ' tMsNow=' + (j.tMsNow && j.tMsNow.toFixed ? j.tMsNow.toFixed(1) : j.tMsNow));
out.push('MARKS: ' + JSON.stringify(j.marks || []));
const firstWhere = (f) => { for (const s of d) { try { if (f(s)) return s.tMs; } catch (e) { } } return null; };
out.push('first sample tMs=' + (d.length ? d[0].tMs : null) + ' last=' + (d.length ? d[d.length - 1].tMs : null));
out.push('appShellHidden=false first tMs=' + firstWhere(s => s.appShellHidden === false));
out.push('compact=true first tMs=' + firstWhere(s => s.compact === true));
out.push('compact AND appShellVisible first tMs=' + firstWhere(s => s.compact === true && s.appShellHidden === false));
out.push('rowCount not startingWith0 first tMs=' + firstWhere(s => s.rowCountText && !/^0\b/.test(s.rowCountText)));
out.push('rowCountText not "0 baris" first tMs=' + firstWhere(s => s.rowCountText && s.rowCountText.indexOf('0 baris') === -1));
out.push('tbodyRows>0 first tMs=' + firstWhere(s => s.tbodyRows > 0));
out.push('schoolSelectValue nonempty first tMs=' + firstWhere(s => s.schoolSelectValue && s.schoolSelectValue.length > 0));
out.push('emptyNoteVisible true first tMs=' + firstWhere(s => s.emptyNoteVisible === true));
out.push('emptyNoteVisible false AFTER visible true=' + firstWhere(s => s.emptyNoteVisible === false && firstWhere(x => x.emptyNoteVisible === true) !== null && s.tMs > (firstWhere(x => x.emptyNoteVisible === true) || 0)));
out.push('');
// transitions on key fields
const keys = ['appShellHidden', 'loginHidden', 'compact', 'topRowDisplay', 'cardsRowDisplay', 'schoolInfoDisplay', 'importBoxDisplay', 'rowCountText', 'tbodyRows', 'emptyNoteVisible', 'activeModule', 'pageTitle', 'tableTitle', 'schoolSelectValue', 'slotChildren'];
for (const k of keys) {
  let prev; const tr = [];
  for (const s of d) { const v = s[k]; if (v !== prev) { tr.push(s.tMs + '=' + JSON.stringify(v)); prev = v; } }
  out.push('TRANS ' + k + ': ' + tr.join(' | '));
}
out.push('');
const distinct = (k) => Array.from(new Set(d.map(s => JSON.stringify(s[k])))).slice(0, 8);
out.push('DISTINCT panelEditorClass: ' + distinct('panelEditorClass').join(' || '));
out.push('DISTINCT emptyNoteSelector: ' + distinct('emptyNoteSelector').join(' || '));
out.push('DISTINCT emptyNoteText: ' + distinct('emptyNoteText').join(' || '));
out.push('DISTINCT card1Text: ' + distinct(s => (s.card1 && s.card1.text) || null).join(' || '));
out.push('DISTINCT card2Text: ' + distinct(s => (s.card2 && s.card2.text) || null).join(' || '));
out.push('DISTINCT importFileText: ' + distinct('importFileText').join(' || '));
out.push('DISTINCT btnUploadText: ' + distinct('btnUploadText').join(' || '));
out.push('DISTINCT rowCountText: ' + distinct('rowCountText').join(' || '));
out.push('DISTINCT pageTitle: ' + distinct('pageTitle').join(' || '));
out.push('DISTINCT tableTitle: ' + distinct('tableTitle').join(' || '));
out.push('DISTINCT iw: ' + distinct('iw').join(' || '));
out.push('DISTINCT activeModule: ' + distinct('activeModule').join(' || '));
out.push('');
out.push('--- SAMPLES AROUND compact TRANSITION ---');
const tc = firstWhere(s => s.compact === true);
if (tc !== null) { d.filter(s => s.tMs >= tc - 400 && s.tMs <= tc + 400).forEach(s => out.push(s.tMs + ' compact=' + s.compact + ' shellHidden=' + s.appShellHidden + ' topRow=' + s.topRowDisplay + ' importBox=' + s.importBoxDisplay + ' rows=' + s.tbodyRows + ' rowCount=' + JSON.stringify(s.rowCountText) + ' noteVis=' + s.emptyNoteVisible)); }
out.push('');
out.push('--- FIRST 8 SAMPLES ---');
d.slice(0, 8).forEach(s => out.push(JSON.stringify({ tMs: s.tMs, shellHidden: s.appShellHidden, loginHidden: s.loginHidden, compact: s.compact, topRow: s.topRowDisplay, rows: s.tbodyRows, rowCount: s.rowCountText, noteVis: s.emptyNoteVisible, card1: s.card1 && s.card1.text, module: s.activeModule })));
out.push('--- LAST 4 SAMPLES ---');
d.slice(-4).forEach(s => out.push(JSON.stringify({ tMs: s.tMs, shellHidden: s.appShellHidden, compact: s.compact, topRow: s.topRowDisplay, importBox: s.importBoxDisplay, rows: s.tbodyRows, rowCount: s.rowCountText, noteVis: s.emptyNoteVisible, note: s.emptyNoteText, card1: s.card1, card2: s.card2, pageTitle: s.pageTitle, tableTitle: s.tableTitle, slot: s.slotChildren, schoolSel: s.schoolSelectValue })));
console.log(out.join('\n'));

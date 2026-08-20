// Uji alur end-to-end: upload PDF → API sheet dependen sudah terisi engine
const fs = require('fs');
const path = require('path');

(async () => {
  const pdf = fs.readFileSync(path.join(__dirname, '..', 'sample', 'SAMPEL BKU SIDA.pdf'));
  const form = new FormData();
  form.append('pdf', new Blob([pdf], { type: 'application/pdf' }), 'SAMPEL BKU SIDA.pdf');
  const up = await fetch('http://localhost:3000/api/upload', { method: 'POST', body: form });
  const upj = await up.json();
  console.log('upload meta:', JSON.stringify(upj.meta));

  for (const [name, checks] of [
    ['RO', [['3:F', '69825000'], ['3:A', '20233250']]],
    ['BA REKON', [['7:E', 'SD NEGERI SIDAMEKAR'], ['8:E', '20233250'], ['16:I', '69825000'], ['22:I', '6903636'], ['2:A', 'TRIWULAN I TAHUN 2026']]],
    ['SPTJM', [['4:E', 'SD NEGERI SIDAMEKAR'], ['20:I', '6903636']]],
    ['LAM BA REKON', [['10:D', '69825000'], ['14:D', '38304364'], ['2:A', 'Triwulan I Tahun 2026']]]
  ]) {
    const res = await fetch('http://localhost:3000/api/sheet/' + encodeURIComponent(name) + '?max=400');
    const d = await res.json();
    let ok = true;
    for (const [rc, expect] of checks) {
      const [r, c] = rc.split(':');
      const row = (d.rows || []).find(x => x.r === +r);
      const cell = row && (row.cells || []).find(x => x.c === c);
      const v = cell ? String(cell.v) : '(kosong)';
      const pass = v === String(expect);
      if (!pass) ok = false;
      console.log((pass ? 'OK ' : 'FAIL ') + name + ' r' + r + c + ' = ' + v + ' (harus ' + expect + ')');
    }
    console.log(name + ' totalRows=' + d.totalRows + ' rows=' + (d.rows || []).length);
  }
})().catch(e => { console.error('ERR', e); process.exit(1); });

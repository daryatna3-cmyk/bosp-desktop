'use strict';
// Membandingkan isi pager sekolah SEBELUM vs SESUDAH perubahan, dibaca langsung
// dari git (tanpa perantara file sementara) supaya encodingnya benar.
const { spawnSync } = require('child_process');

function gitShow(rev, file) {
  let res = null;
  for (let i = 0; i < 8; i++) {
    res = spawnSync('git', ['show', rev + ':' + file], { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (!res.error && res.status === 0) return res.stdout;
    const until = Date.now() + 300;
    while (Date.now() < until) { /* jeda */ }
  }
  throw new Error('gagal membaca ' + rev + ':' + file);
}

const targets = ['Menampilkan', 'dari 0 sekolah', 'dari 0'];
const revs = ['e20edb9^', 'HEAD'];

for (const rev of revs) {
  const text = gitShow(rev, 'public/app.js');
  const lines = text.split(/\r?\n/);
  console.log('=== ' + rev + ' (' + lines.length + ' baris) ===');
  let found = 0;
  lines.forEach((line, index) => {
    if (targets.some(t => line.includes(t))) {
      console.log('  ' + (index + 1) + ': ' + line.trim().slice(0, 140));
      found++;
    }
  });
  console.log('  total baris cocok: ' + found);
  console.log('');
}

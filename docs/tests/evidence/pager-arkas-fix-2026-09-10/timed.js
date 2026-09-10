(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => !!(el && (el.offsetParent || el.getClientRects().length));
  const click = m => { const b = document.querySelector('.nav-item[data-module="' + m + '"]'); if (b) b.click(); };
  const snap = () => {
    const infos = Array.from(document.querySelectorAll('*')).filter(e => e.children.length === 0 && vis(e) && /Menampilkan/.test(e.textContent || '')).map(e => e.textContent.trim());
    const sp = document.getElementById('school-pager');
    const rp = document.getElementById('pager');
    return { infos, schoolPagerVisible: vis(sp), schoolPagerHiddenClass: sp ? sp.classList.contains('hidden') : null, rowPagerVisible: vis(rp), rowPagerHiddenClass: rp ? rp.classList.contains('hidden') : null };
  };
  const runs = [];
  for (let i = 0; i < 2; i++) {
    click('arkas'); await sleep(1400);
    const arkasState = snap();
    click('bku');
    const t0 = snap(); await sleep(600);
    const t600 = snap(); await sleep(900);
    const t1500 = snap(); await sleep(2000);
    const t3500 = snap();
    runs.push({ run: i + 1, arkasState, bku_t0: t0, bku_t600: t600, bku_t1500: t1500, bku_t3500: t3500 });
  }
  click('arkas'); await sleep(1200);
  return JSON.stringify(runs, null, 1);
})()

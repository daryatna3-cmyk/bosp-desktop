(async () => {
  const OFFSETS = [60, 120, 250, 500, 1000, 2000];

  // 1. Ambil HTML yang benar-benar disajikan server (byte-for-byte)
  const html = await (await fetch('/', { credentials: 'include' })).text();

  // 2. Sampler yang berjalan di document-start (script pertama di <head>)
  const sampler = "<script>(function(){var log=[];var t0=performance.now();" +
    "function info(d,sel){var el=d.querySelector(sel);if(!el)return {present:false};" +
    "var opn=null;try{opn=(el.offsetParent===null);}catch(e){opn='err';}" +
    "var r=el.getBoundingClientRect();var cs=window.getComputedStyle(el);" +
    "return {present:true,offsetParentNull:opn,w:Math.round(r.width),h:Math.round(r.height),display:cs.display,visibility:cs.visibility,opacity:cs.opacity};}" +
    "function snap(){try{var d=document;var b=d.body;" +
    "var h=d.documentElement?d.documentElement.innerHTML:'';" +
    "log.push({t:+(performance.now()-t0).toFixed(1),bodyClass:b?b.className:null,readyState:d.readyState," +
    "schoolInfo:info(d,'#school-info'),cardsRow:info(d,'.cards-row'),importBox:info(d,'#import-box')," +
    "hasNewText:h.indexOf('Memuat data sekolah terpilih...')!==-1," +
    "hasOldText:h.indexOf('Menyiapkan ruang admin')!==-1});}catch(e){log.push({t:+(performance.now()-t0).toFixed(1),err:String(e)});}}" +
    "var iv=setInterval(snap,4);setTimeout(function(){clearInterval(iv);snap();window.__sampDone=true;},2600);" +
    "window.__samp={log:log,t0:t0};})();<\/script>";

  // 3. Sisipkan sebagai script PERTAMA di <head>
  const injected = /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, (m) => m + sampler)
    : sampler + html;

  // 4. Muat via srcdoc (XFO tidak berlaku untuk srcdoc; base URL = dokumen induk)
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:900px;border:0;';
  document.documentElement.appendChild(f);
  const tStart = performance.now();
  f.srcdoc = injected;

  await new Promise((r) => setTimeout(r, 3200));

  let raw = null, err = null;
  try {
    const w = f.contentWindow;
    raw = w.__samp ? { log: w.__samp.log, done: !!w.__sampDone } : { note: 'no __samp (mungkin dinavigasi ulang)', url: w.location.href, title: w.document ? w.document.title : null };
  } catch (e) { err = String(e); }

  const out = { meta: { injectedAt: tStart.toFixed(1), htmlLen: html.length, hadHead: /<head[^>]*>/i.test(html) }, raw: raw, error: err };

  if (raw && raw.log) {
    const log = raw.log;
    out.offsetSamples = OFFSETS.map((off) => ({ targetMs: off, sample: log.find((s) => s.t >= off) || log[log.length - 1] || null }));
    const firstVis = (k) => { const s = log.find((x) => x[k] && x[k].present && x[k].offsetParentNull === false); return s ? s.t : null; };
    const firstPres = (k) => { const s = log.find((x) => x[k] && x[k].present); return s ? s.t : null; };
    out.derived = {
      totalSamples: log.length,
      firstSampleT: log.length ? log[0].t : null,
      lastSampleT: log.length ? log[log.length - 1].t : null,
      firstPresentMs: { schoolInfo: firstPres('schoolInfo'), cardsRow: firstPres('cardsRow'), importBox: firstPres('importBox') },
      firstVisibleMs_anySample: { schoolInfo: firstVis('schoolInfo'), cardsRow: firstVis('cardsRow'), importBox: firstVis('importBox') },
      newTextFirstMs: (log.find((s) => s.hasNewText) || {}).t ?? null,
      newTextLastMs: (log.slice().reverse().find((s) => s.hasNewText) || {}).t ?? null,
      oldTextEverSeen: log.some((s) => s.hasOldText),
      rolePendingEverSeen: log.some((s) => s.bodyClass && s.bodyClass.indexOf('role-pending') !== -1),
      rolePendingFirstMs: (log.find((s) => s.bodyClass && s.bodyClass.indexOf('role-pending') !== -1) || {}).t ?? null,
      rolePendingLastMs: (log.slice().reverse().find((s) => s.bodyClass && s.bodyClass.indexOf('role-pending') !== -1) || {}).t ?? null,
      finalSample: log[log.length - 1] || null
    };
  }

  try { f.remove(); } catch (e) {}
  return out;
})()

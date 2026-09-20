(async () => {
  const navItems = Array.from(document.querySelectorAll('.nav-item[data-module]')).map(e => ({ module: e.dataset.module, label: (e.textContent || '').replace(/\s+/g, ' ').trim() }));
  const txt = (document.body.innerText || '').replace(/\s+/g, ' ');
  const storage = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); storage[k] = String(localStorage.getItem(k) || '').slice(0, 300); } } catch (e) { storage.__err = String(e); }
  const ssess = {};
  try { for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); ssess[k] = String(sessionStorage.getItem(k) || '').slice(0, 300); } } catch (e) { ssess.__err = String(e); }
  const panes = Array.from(document.querySelectorAll('[id^="panel-"]')).map(p => ({ id: p.id, display: getComputedStyle(p).display, visible: p.offsetParent !== null || p.getBoundingClientRect().width > 0 }));
  const cookies = document.cookie;
  return { url: location.href, iw: window.innerWidth, ih: window.innerHeight, navItems, textHead: txt.slice(0, 1200), storage, ssess, panes, cookies: String(cookies).slice(0, 400) };
})()

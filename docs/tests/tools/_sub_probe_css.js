(() => {
  const q = s => document.querySelector(s);
  const out = { schoolInfoText: "", rows: [], css: [] };
  const si = q("#school-info");
  if (!si) return out;
  out.schoolInfoText = (si.innerText || "").replace(/\s+/g, " ").trim();

  // leaf text rows with rects inside #school-info
  const walker = document.createTreeWalker(si, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const tn = walker.currentNode;
    const t = (tn.textContent || "").replace(/\s+/g, " ").trim();
    if (!t) continue;
    const el = tn.parentElement;
    const r = el.getBoundingClientRect();
    out.rows.push({
      text: t.slice(0, 60),
      cls: (typeof el.className === "string" ? el.className : "").slice(0, 60),
      x: Math.round(r.x), y: Math.round(r.y), right: Math.round(r.right), bottom: Math.round(r.bottom)
    });
  }
  out.rows.sort((a, b) => a.y - b.y || a.x - b.x);

  // CSS rules that match the relevant selectors
  const want = ["school-info", "top-row", "si-content", "si-identity", "si-address", "si-meta", "si-name", "summary-col", "cards-row", "sum-card", "content-block", "meta-block"];
  const sheets = Array.from(document.styleSheets);
  for (const sheet of sheets) {
    let rules;
    try { rules = Array.from(sheet.cssRules); } catch (e) { continue; }
    for (const rule of rules) {
      if (rule.type !== 1) continue;
      const sel = rule.selectorText || "";
      if (!want.some(w => sel.includes(w))) continue;
      const owner = (() => { try { return sheet.href || "inline<style>"; } catch (e) { return "?"; } })();
      out.css.push({ selector: sel.slice(0, 120), decl: rule.style.cssText.slice(0, 300), owner: owner.slice(0, 90) });
    }
  }
  return out;
})()

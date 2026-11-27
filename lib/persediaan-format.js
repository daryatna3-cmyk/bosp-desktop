'use strict';

function block(xml, name) {
  const re = new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`);
  const match = re.exec(xml);
  return match ? { whole: match[0], attrs: match[1], inner: match[2] } : null;
}

function updateCount(attrs, count) {
  return /\bcount="\d+"/.test(attrs)
    ? attrs.replace(/\bcount="\d+"/, `count="${count}"`)
    : `${attrs} count="${count}"`;
}

function items(inner, tag) {
  return inner.match(new RegExp(`<${tag}\\b[^>]*/>|<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g')) || [];
}

function getAttr(xml, name, fallback = '0') {
  return (new RegExp(`\\b${name}="(\\d+)"`).exec(xml) || [])[1] || fallback;
}

function setAttr(xml, tag, name, value) {
  /* Stop BEFORE the optional slash in self-closing XML tags. If the slash is
   * swallowed into `open`, adding an attribute produces malformed `<xf .../ attr>`.
   */
  const re = new RegExp(`(<${tag}\\b[^>]*?)(\\s*/?>)`);
  return xml.replace(re, (whole, open, close) => {
    const attr = new RegExp(`\\b${name}="[^"]*"`);
    const next = attr.test(open) ? open.replace(attr, `${name}="${value}"`) : `${open} ${name}="${value}"`;
    return next + close;
  });
}

function setBold(font, enabled) {
  const hasBold = /<b\b/.test(font);
  if (enabled && hasBold) return font;
  if (!enabled && !hasBold) return font;
  if (enabled) return font.replace('</font>', '<b/></font>');
  return font.replace(/<b\b[^>]*\/>|<b\b[^>]*>\s*<\/b>/g, '');
}

/* Reaplikasikan penegasan visual di sheet Rincian Barang.
 * Bold untuk semua baris selain kode rekening 15 digit; warna kategori tetap sesuai template. */
async function warnaiRincian(zip, xml, rows) {
  const file = zip.file('xl/styles.xml');
  if (!file) return xml;
  let styles = await file.async('string');
  const fontsBlock = block(styles, 'fonts');
  const fillsBlock = block(styles, 'fills');
  const xfsBlock = block(styles, 'cellXfs');
  if (!fontsBlock || !fillsBlock || !xfsBlock) return xml;

  const fontItems = items(fontsBlock.inner, 'font');
  const fillItems = items(fillsBlock.inner, 'fill');
  const xfItems = items(xfsBlock.inner, 'xf');
  const palette = { orange: 'FFFCE4D6', green: 'FFD9EAD3', yellow: 'FFFFF2CC' };
  const fillIds = new Map();
  const newFills = [];
  for (const [key, rgb] of Object.entries(palette)) {
    const existing = fillItems.findIndex(fill => new RegExp(`rgb="${rgb}"`, 'i').test(fill));
    if (existing >= 0) fillIds.set(key, existing);
    else {
      fillIds.set(key, fillItems.length + newFills.length);
      newFills.push(`<fill><patternFill patternType="solid"><fgColor rgb="${rgb}"/><bgColor indexed="64"/></patternFill></fill>`);
    }
  }

  const boldFontIds = new Map();
  const newFonts = [];
  function ensureFont(baseId, bold) {
    const id = Number(baseId) || 0;
    const key = `${id}:${bold ? 'bold' : 'normal'}`;
    if (boldFontIds.has(key)) return boldFontIds.get(key);
    const source = fontItems[id] || fontItems[0] || '<font/>';
    const updated = setBold(source, bold);
    let resultId = id;
    if (updated !== source) {
      resultId = fontItems.length + newFonts.length;
      newFonts.push(updated);
    }
    boldFontIds.set(key, resultId);
    return resultId;
  }

  const styleIds = new Map();
  const newXfs = [];
  function styledId(baseId, colorKey, bold) {
    const id = Number(baseId) || 0;
    const key = `${id}:${colorKey || ''}:${bold ? 'bold' : 'normal'}`;
    if (styleIds.has(key)) return styleIds.get(key);
    const base = xfItems[id] || '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>';
    const fontId = ensureFont(getAttr(base, 'fontId'), bold);
    let next = setAttr(base, 'xf', 'fontId', fontId);
    /* Jangan menghapus fill bawaan pada baris tanpa kode warna — worksheet
     * template memang memberi fill lain pada beberapa item/baris. */
    if (colorKey) {
      next = setAttr(next, 'xf', 'fillId', fillIds.get(colorKey));
      next = setAttr(next, 'xf', 'applyFill', 1);
    }
    next = setAttr(next, 'xf', 'applyFont', 1);
    const newId = xfItems.length + newXfs.length;
    styleIds.set(key, newId);
    newXfs.push(next);
    return newId;
  }

  const targetRows = new Map();
  (rows || []).forEach((row, index) => {
    const digitsOnly = String(row.code || '').replace(/\D/g, '');
    const digitCount = digitsOnly.length;
    /* Sama dengan tabel aplikasi: semua baris diklasifikasikan dari panjang kode,
     * baik kategori maupun barang. Kode 15 digit tetap tanpa warna khusus. */
    const color = digitCount === 7 ? 'orange'
      : digitCount === 9 ? 'green'
      : digitCount === 12 ? 'yellow'
      : null;
    /* Sesuai permintaan: semua kode 15 digit tidak bold; baris berkode lain bold. */
    const applyBold = digitCount !== 15;
    /* Simpan juga baris 15 digit: bila dibiarkan tanpa target, style bold lama
     * dari template tidak pernah diubah. */
    targetRows.set(10 + index, { color, bold: applyBold });
  });

  const updatedXml = xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g, (whole, attrs, rowText, body) => {
    const target = targetRows.get(Number(rowText));
    if (!target) return whole;
    const nextBody = body.replace(/<c\b([^>]*\br="([A-Z]+\d+)"[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, (cell, cellAttrs) => {
      const baseId = getAttr(cellAttrs, 's');
      const styleId = styledId(baseId, target.color, target.bold);
      return setAttr(cell, 'c', 's', styleId);
    });
    return `<row${attrs}>${nextBody}</row>`;
  });

  const updatedFonts = `<fonts${updateCount(fontsBlock.attrs, fontItems.length + newFonts.length)}>${fontsBlock.inner}${newFonts.join('')}</fonts>`;
  const updatedFills = `<fills${updateCount(fillsBlock.attrs, fillItems.length + newFills.length)}>${fillsBlock.inner}${newFills.join('')}</fills>`;
  const updatedXfs = `<cellXfs${updateCount(xfsBlock.attrs, xfItems.length + newXfs.length)}>${xfsBlock.inner}${newXfs.join('')}</cellXfs>`;
  styles = styles.replace(fontsBlock.whole, updatedFonts).replace(fillsBlock.whole, updatedFills).replace(xfsBlock.whole, updatedXfs);
  zip.file('xl/styles.xml', styles);
  return updatedXml;
}

module.exports = { warnaiRincian };

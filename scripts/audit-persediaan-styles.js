'use strict';
const fs = require('fs');
const JSZip = require('jszip');
function block(xml, name) { const match = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(xml); return match ? match[1] : ''; }
function tags(xml, name) { return [...xml.matchAll(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, 'g'))].map(match => match[1]); }
(async () => {
  for (const file of process.argv.slice(2)) {
    const zip = await JSZip.loadAsync(fs.readFileSync(file));
    const styles = await zip.file('xl/styles.xml').async('string');
    const fonts = [...block(styles, 'fonts').matchAll(/<font>([\\s\\S]*?)<\\/font>/g)].map(match => ({ bold: /<b/.test(match[1]), size: (/<sz val="([^"]+)"/.exec(match[1]) || [])[1], name: (/<name val="([^"]+)"/.exec(match[1]) || [])[1] }));
    const fills = [...block(styles, 'fills').matchAll(/<fill>([\\s\\S]*?)<\\/fill>/g)].map(match => ({ pattern: (/patternType="([^"]+)"/.exec(match[1]) || [])[1], rgb: (/fgColor[^>]*rgb="([^"]+)"/.exec(match[1]) || [])[1], theme: (/fgColor[^>]*theme="([^"]+)"/.exec(match[1]) || [])[1], indexed: (/fgColor[^>]*indexed="([^"]+)"/.exec(match[1]) || [])[1] }));
    const xfBlock = block(styles, 'cellXfs');
    const xfMatches = xfBlock.match(/<xf\\b[^>]*\\/>|<xf\\b[^>]*>[\\s\\S]*?<\\/xf>/g) || [];
    const xfs = xfMatches.map(xf => ({ font: Number((/fontId="(\\d+)"/.exec(xf) || [])[1] || 0), fill: Number((/fillId="(\\d+)"/.exec(xf) || [])[1] || 0), border: Number((/borderId="(\\d+)"/.exec(xf) || [])[1] || 0) }));
    console.log('\nFILE', file, 'fonts', fonts.length, 'fills', fills.length, 'styles', xfs.length);
    for (let i = 0; i < xfs.length; i += 1) { const s = xfs[i]; if (s.fill > 0 || fonts[s.font]?.bold) console.log('STYLE', i, JSON.stringify(s), JSON.stringify(fonts[s.font]), JSON.stringify(fills[s.fill])); }
    const sheet = await zip.file('xl/worksheets/sheet3.xml').async('string');
    for (let r = 9; r <= 50; r += 1) {
      const row = new RegExp(`<row\\b[^>]*r="${r}"[^>]*>([\\s\\S]*?)</row>`).exec(sheet);
      if (!row) continue;
      const cells = [...row[1].matchAll(/<c\b([^>]*\br="([A-Z]+\d+)"[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(m => {
        const ref = m[2], style = Number((/\bs="(\d+)"/.exec(m[1]) || [])[1] || 0);
        let val = (/<t[^>]*>([\s\S]*?)<\/t>/.exec(m[3] || '') || /<v>([\s\S]*?)<\/v>/.exec(m[3] || '') || [])[1] || '';
        return `${ref}=${val.slice(0, 24)}[${style}${fonts[xfs[style]?.font]?.bold ? 'B' : ''},f${xfs[style]?.fill || 0}]`;
      });
      if (cells.length) console.log('ROW', r, cells.slice(0, 8).join(' | '));
    }
  }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });

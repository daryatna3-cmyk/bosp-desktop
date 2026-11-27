'use strict';
const fs=require('fs'),JSZip=require('jszip');
(async()=>{const z=await JSZip.loadAsync(fs.readFileSync('tmp-persediaan-verified.xlsx'));const x=await z.file('xl/worksheets/sheet3.xml').async('string'),s=await z.file('xl/styles.xml').async('string');for(const ref of ['A12','A13','A14']){const re=new RegExp('<c\\b[^>]*r="'+ref+'"[^>]*>');const m=re.exec(x);console.log(ref,m&&m[0]);if(m){const id=Number((/\bs="(\d+)"/.exec(m[0])||[])[1]||0);const b=/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(s)[1];const xf=b.match(/<xf\b[^>]*\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g)[id];console.log('XF',id,xf);}}
for(const q of ['FFFCE4D6','FFD9EAD3','FFFFF2CC'])console.log('FILL',q,s.indexOf(q));})();

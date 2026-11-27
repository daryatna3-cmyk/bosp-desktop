'use strict';
/* Template exporter for the three-sheet Persediaan workbook.
 * Edit worksheet XML in-place with JSZip to avoid ExcelJS heap expansion. */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const appPaths = require('./app-paths');
const { hitungPersediaan, muatKamus, keAngka } = require('./persediaan');
const { warnaiRincian } = require('./persediaan-format');

const SHEET_RINCIAN = 'Rincian Barang 108';
const SHEET_LAP = 'Lap. Persediaan 108';
const SHEET_BA = 'BA SO';
const FIRST_DATA_ROW = 10;
const LAST_DATA_ROW = 553;
const DEFAULT_TEMPLATE = appPaths.templatePath('Format Lap Persediaan.xlsx');

function esc(v) { return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;'); }
function decode(v) { return String(v).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'"); }
function cmpCode(a,b) {
  const x=String(a).split('.').map(Number), y=String(b).split('.').map(Number);
  for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;} return 0;
}
function detectPeriod(meta={}, period, bhp=[]) {
  const source=String(period||meta.periode||'');
  const allDates=bhp.map(x=>parseDate(x.tanggal)).filter(Boolean).sort((a,b)=>a-b);
  const year=Number((source.match(/20\d{2}/)||[])[0]) || (allDates.length?allDates[allDates.length-1].getFullYear():new Date().getFullYear());
  const dates=allDates.filter(d=>d.getFullYear()===year);
  let quarters=[...new Set(dates.map(d=>Math.floor(d.getMonth()/3)+1))].sort((a,b)=>a-b);
  const explicitQuarter=source.match(/(?:TW|TRIWULAN|T)(?:\s*)(IV|III|II|I|[1-4])\b/i);
  const roman={I:1,II:2,III:3,IV:4};
  let selectedQuarter=null;
  if(explicitQuarter){const token=explicitQuarter[1].toUpperCase();selectedQuarter=roman[token]||Number(token);}
  const explicitSemester=source.match(/(?:SEMESTER\s*|S)([12])\b/i);
  let semester=explicitSemester?Number(explicitSemester[1]):0;
  if(!selectedQuarter&&!semester){
    if(quarters.length&&quarters.every(q=>q<=2))semester=1;
    else if(quarters.length&&quarters.every(q=>q>=3))semester=2;
    else if(!quarters.length)semester=1;
  }
  if(selectedQuarter){quarters=[selectedQuarter];semester=selectedQuarter<=2?1:2;}
  else if(semester===1)quarters=[1,2];
  else if(semester===2)quarters=[3,4];
  const text=selectedQuarter?`TRIWULAN ${['','I','II','III','IV'][selectedQuarter]} ${year}`:semester===2?`SEMESTER II PERIODE JULI - DESEMBER ${year}`:semester===1?`SEMESTER I PERIODE JANUARI - JUNI ${year}`:`TAHUN ANGGARAN ${year}`;
  const startMonth=selectedQuarter?(selectedQuarter-1)*3:semester===2?6:0;
  const endMonth=selectedQuarter?startMonth+2:semester===2?11:5;
  const periodStart=new Date(year,startMonth,1);
  const periodEnd=new Date(year,endMonth+1,0);
  return {year,quarters,text,periodStart,periodEnd,selectedQuarter,semester};
}
function parseDate(v){
  if(v instanceof Date && Number.isFinite(v.getTime())) return v;
  if(typeof v==='number'&&v>20000&&v<80000) return new Date(Date.UTC(1899,11,30)+v*86400000);
  const s=String(v||'').trim(); if(!s)return null;
  let m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if(m){const d=new Date(+m[1],+m[2]-1,+m[3]);return Number.isFinite(d.getTime())?d:null;}
  m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/); if(m){const d=new Date(+m[3],+m[2]-1,+m[1]);return Number.isFinite(d.getTime())?d:null;}
  const d=new Date(s);return Number.isFinite(d.getTime())?d:null;
}
function twRoman(date){return ['I','II','III','IV'][Math.floor(date.getMonth()/3)]||'';}
async function sheetPaths(zip){
  const wb=await zip.file('xl/workbook.xml').async('string');
  const rel=await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const byId=new Map();
  for(const m of rel.matchAll(/<Relationship\b([^>]*)\/>/g)){
    const id=(/\bId="([^"]+)"/.exec(m[1])||[])[1], target=(/\bTarget="([^"]+)"/.exec(m[1])||[])[1];
    if(id&&target)byId.set(id,target.startsWith('/')?target.slice(1):path.posix.normalize('xl/'+target));
  }
  const out={};
  for(const m of wb.matchAll(/<sheet\b([^>]*)\/>/g)){
    const a=m[1], name=decode((/\bname="([^"]+)"/.exec(a)||[])[1]||''), rid=(/\br:id="([^"]+)"/.exec(a)||[])[1];
    if(name&&byId.has(rid))out[name]=byId.get(rid);
  }
  return out;
}
function inlineCell(ref, style, value){
  const st=style?` s="${style}"`:'';
  if(value===null||value===undefined||value==='')return `<c r="${ref}"${st}/>`;
  if(typeof value==='number'&&Number.isFinite(value))return `<c r="${ref}"${st}><v>${value}</v></c>`;
  return `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
}
function formulaCell(ref, style, formula, cached=0){
  const st=style?` s="${style}"`:'';
  const f=String(formula||'').replace(/^=/,'');
  return `<c r="${ref}"${st}><f>${esc(f)}</f><v>${Number.isFinite(Number(cached))?Number(cached):0}</v></c>`;
}
function updateCell(xml, ref, item){
  const re=new RegExp(`<c\\b([^>]*\\br="${ref}"[^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/c>)`);
  const m=re.exec(xml); if(!m)return xml;
  /* Preserve the template's style id: font weight, alignment, wrapping, borders.
   * Double escaping here used to search for a literal backslash, return an empty
   * style, and strip formatting from A2/A3/D9/D14/A18 during cell replacement. */
  const style=(/\bs="(\d+)"/.exec(m[1])||[])[1]||'';
  const cell=item&&Object.prototype.hasOwnProperty.call(item,'formula')?formulaCell(ref,style,item.formula,item.cached):inlineCell(ref,style,item?item.value:'');
  return xml.slice(0,m.index)+cell+xml.slice(m.index+m[0].length);
}
function rewriteRows(xml, changes){
  return xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g,(whole,attrs,n,body)=>{
    const byRef=changes.get(Number(n));if(!byRef||!byRef.size)return whole;
    const done=new Set();
    const newBody=body.replace(/<c\b([^>]*\br="([A-Z]+\d+)"[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(cell,ca,ref)=>{
      if(!byRef.has(ref))return cell;
      const style=(/\bs="(\d+)"/.exec(ca)||[])[1]||'';done.add(ref);
      const item=byRef.get(ref);
      return item&&Object.prototype.hasOwnProperty.call(item,'formula')?formulaCell(ref,style,item.formula,item.cached):inlineCell(ref,style,item?item.value:'');
    });
    let appended='';
    for(const [ref,item] of byRef)if(!done.has(ref))appended+=item&&Object.prototype.hasOwnProperty.call(item,'formula')?formulaCell(ref,'',item.formula,item.cached):inlineCell(ref,'',item?item.value:'');
    return `<row${attrs}>${newBody}${appended}</row>`;
  });
}
function clearDataRows(xml,startRow,endRow){
  return xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g,(whole,attrs,rowText,body)=>{
    const row=Number(rowText);if(row<startRow||row>endRow)return whole;
    const cleared=body.replace(/<c\b([^>]*\br="([A-Z]+\d+)"[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(cell,cellAttrs,ref)=>{
      if(!/^[A-C]/.test(ref))return cell;
      /* Preserve each template cell's style while clearing only its content.
       * Otherwise cleared A/B/C cells lose the bold/alignment styles before rewrite. */
      return `<c${cellAttrs}/>`;
    });
    return `<row${attrs}>${cleared}</row>`;
  });
}
function rewriteNamedCells(xml, values){for(const [ref,value]of Object.entries(values))xml=updateCell(xml,ref,typeof value==='object'&&value!==null?value:{value});return xml;}
/* Nama sekolah untuk kolom Keterangan: "SD NEGERI SIDAMEKAR" → "SDN SIDAMEKAR".
 * Sudah berbentuk singkatan ("SDN ...") dibiarkan, hanya dirapikan spasinya. */
function sekolahPendek(nama){
  const teks=String(nama||'').replace(/\s+/g,' ').trim();
  if(!teks)return '';
  const singkatan={SD:'SDN',SMP:'SMPN',SMA:'SMAN',SMK:'SMKN'};
  return teks.replace(/^(SD|SMP|SMA|SMK)\s+NEGERI\b/i,(m,jenjang)=>singkatan[jenjang.toUpperCase()]).toUpperCase();
}
function itemCodeRow(row, source, schoolName){
  const d=parseDate(source&&source.tanggal);
  const base=sekolahPendek(schoolName||source&&source.namaSekolah);
  const purchase=keAngka(row.realisasi)||keAngka(row.beli);
  return {kind:'item',code:row.kode+'.'+String(row.ordinal).padStart(3,'0'),description:row.uraian,quantity:keAngka(row.jumlah),unit:String(row.satuan||''),price:keAngka(row.harga),purchase,expenseQty:keAngka(row.jumlah),expense:keAngka(row.jumlah)*keAngka(row.harga),balanceQty:0,balance:0,date:d,remark:base};
}
function buildRows(bhp, overrides=[], schoolName=''){
  const {pohon}=muatKamus();
  const normalized=(bhp||[]).map((r,i)=>({...r,indeks:i,kodeBelanja:r.kodeRekening||r.kode_rekening||r.kodeBelanja||'',harga:r.hargaSatuan??r.harga_satuan??r.harga,realisasi:r.realisasi,sisa:0}));
  const computed=hitungPersediaan(normalized);
  const unmapped=computed.belumTerpetakan||[];
  const overrideMap=new Map((overrides||[]).map(x=>[String(x.kodePersediaan||''),x]));
  const nodes=new Map(), byCode=new Map();
  for(const x of computed.baris){
    if(x.induk||x.barang){
      if(!nodes.has(x.kode))nodes.set(x.kode,{code:x.kode,name:pohon[x.kode]||x.uraian||'',children:new Set(),direct:[]});
    }
    if(x.barang){const list=byCode.get(x.kode)||[];const source=normalized[x.indeks]||{};const ordinal=list.length+1;const b=itemCodeRow({...x,ordinal},source,schoolName);const ov=overrideMap.get(b.code);if(ov&&ov.jumlahBeban!==undefined)b.expenseQty=Math.min(b.quantity,Math.max(0,keAngka(ov.jumlahBeban)));b.expense=b.expenseQty*b.price;b.balanceQty=b.quantity-b.expenseQty;b.balance=b.balanceQty*b.price;list.push(b);byCode.set(x.kode,list);}
  }
  for(const code of nodes.keys()){const parent=code.split('.').slice(0,-1).join('.');if(nodes.has(parent))nodes.get(parent).children.add(code);}
  const rows=[];
  function visit(code){
    const n=nodes.get(code);if(!n)return {purchase:0,expense:0,balance:0};
    const row={kind:'category',code,description:n.name,depth:code.split('.').length,children:[]};
    const rowIndex=rows.length;rows.push(row);
    const aggregate={purchase:0,expense:0,balance:0};
    for(const child of [...n.children].sort(cmpCode)){
      const childIndex=rows.length;
      const subtotal=visit(child);
      /* For subtotal formula, include only direct child category row; its own formula
       * already sums its descendants. This avoids double-counting the whole subtree. */
      row.children.push(childIndex);
      aggregate.purchase+=subtotal.purchase;aggregate.expense+=subtotal.expense;aggregate.balance+=subtotal.balance;
    }
    for(const item of byCode.get(code)||[]){
      const itemIndex=rows.length;rows.push({...item,depth:row.depth+1});row.children.push(itemIndex);
      aggregate.purchase+=item.purchase;aggregate.expense+=item.expense;aggregate.balance+=item.balance;
    }
    row.childIndexes=row.children.slice();
    row.purchase=aggregate.purchase;row.expense=aggregate.expense;row.balance=aggregate.balance;
    return aggregate;
  }
  [...nodes.keys()].filter(c=>!nodes.has(c.split('.').slice(0,-1).join('.'))).sort(cmpCode).forEach(visit);
  return {rows,unmapped,normalized};
}
function formulaItem(rowNo, item){
  return {
    [`D${rowNo}`]:{value:0},[`F${rowNo}`]:{value:0},[`G${rowNo}`]:{formula:`D${rowNo}*F${rowNo}`,cached:0},
    [`H${rowNo}`]:{value:item.quantity},[`I${rowNo}`]:{value:item.unit},[`J${rowNo}`]:{value:item.price},[`K${rowNo}`]:{formula:`H${rowNo}*J${rowNo}`,cached:item.purchase},
    [`L${rowNo}`]:{formula:`D${rowNo}+H${rowNo}-P${rowNo}-T${rowNo}-X${rowNo}`,cached:item.balanceQty},[`M${rowNo}`]:{value:item.unit},[`N${rowNo}`]:{value:item.price},[`O${rowNo}`]:{formula:`L${rowNo}*N${rowNo}`,cached:item.balance},
    [`P${rowNo}`]:{value:0},[`Q${rowNo}`]:{value:item.unit},[`R${rowNo}`]:{value:item.price},[`S${rowNo}`]:{formula:`P${rowNo}*R${rowNo}`,cached:0},
    [`T${rowNo}`]:{value:item.expenseQty},[`U${rowNo}`]:{value:item.unit},[`V${rowNo}`]:{value:item.price},[`W${rowNo}`]:{formula:`T${rowNo}*V${rowNo}`,cached:item.expense},
    [`X${rowNo}`]:{value:0},[`Y${rowNo}`]:{value:item.unit},[`Z${rowNo}`]:{value:item.price},[`AA${rowNo}`]:{formula:`X${rowNo}*Z${rowNo}`,cached:0},
    [`AB${rowNo}`]:{value:item.date ? item.remark + ' TW ' + twRoman(item.date) : item.remark}
  };
}
function sumFormula(refs){return refs.length?`SUM(${refs.join(',')})`:'0';}
function sumFormulaTerms(terms){return terms.length?`SUM(${terms.join(',')})`:'0';}
/**
 * Perluas grid baris data pada sheet Rincian Barang.
 *
 * Template resmi hanya menyediakan baris 10..553 (544 baris). Sekolah besar bisa punya
 * lebih dari itu (kategori + item), dan dulu unduhannya GAGAL TOTAL dengan pesan
 * "Data (626 baris) melebihi kapasitas template." — termasuk saat admin mengunduh
 * semua sekolah sebagai ZIP. Sekarang grid-nya diperluas di tempat:
 *   1) baris terakhir dijadikan cetakan (style + lebar baris),
 *   2) blok total/ttd di bawahnya digeser ke bawah sebanyak tambahan,
 *   3) rentang autoFilter & dimension ikut disesuaikan.
 * Tidak ada baris data yang dihapus dan tidak ada formula total yang diubah isinya.
 */
function geserRujukanBaris(teks,batas,tambahan){
  /* Hanya rujukan sel pada sheet yang sama yang ikut bergeser. Rujukan lintas sheet
   * ('Lap. Persediaan 108'!E111) dan nomor baris di atas area data tidak disentuh. */
  return teks.replace(/(^|[^!A-Za-z0-9_$])(\$?)([A-Z]{1,3})(\$?)(\d+)/g,(utuh,awal,dolar1,kolom,dolar2,digit)=>{
    if(Number(digit)<=batas)return utuh;
    return awal+dolar1+kolom+dolar2+(Number(digit)+tambahan);
  });
}
function perluasBarisData(xml,barisTerakhir,tambahan){
  if(tambahan<=0)return {xml,barisTerakhir,tambahan:0};
  const pola=new RegExp('<row\\b[^>]*\\br="'+barisTerakhir+'"[^>]*>[\\s\\S]*?<\\/row>');
  const contoh=pola.exec(xml);
  if(!contoh)return {xml,barisTerakhir,tambahan:0};
  const barisBaru=barisTerakhir+tambahan;
  const nomorBaris=baris=>baris.replace(/(\br=")\d+(")/,'$1'+'\u0000'+'$2');
  let hasil=xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g,(whole,attrs,n,body)=>{
    const nomor=Number(n);if(nomor<=barisTerakhir)return whole;
    const tujuan=nomor+tambahan;
    const attrsBaru=nomorBaris(attrs).replace('\u0000',String(tujuan));
    const bodyBaru=body.replace(/(<c\b[^>]*\br="[A-Z]{1,3})\d+(")/g,'$1'+tujuan+'$2')
      .replace(/<f\b([^>]*)>([\s\S]*?)<\/f>/g,(seluruh,fAttrs,fBody)=>'<f'+fAttrs+'>'+geserRujukanBaris(fBody,barisTerakhir,tambahan)+'</f>');
    return '<row'+attrsBaru+'>'+bodyBaru+'</row>';
  });
  const cetak=[];
  const attrsContoh=contoh[0].match(/<row\b([^>]*)>/)[1];
  const bodyContoh=contoh[0].match(/>([\s\S]*)<\/row>/)[1];
  for(let i=1;i<=tambahan;i++){
    const nomor=barisTerakhir+i;
    const attrsBaru=nomorBaris(attrsContoh).replace('\u0000',String(nomor));
    const bodyBaru=bodyContoh.replace(/(<c\b[^>]*\br="[A-Z]+)\d+(")/g,'$1'+nomor+'$2');
    cetak.push('<row'+attrsBaru+'>'+bodyBaru+'</row>');
  }
  const akhir=hasil.indexOf(contoh[0])+contoh[0].length;
  hasil=hasil.slice(0,akhir)+cetak.join('')+hasil.slice(akhir);
  hasil=hasil.replace(/(<autoFilter ref="[A-Z]+\d+:[A-Z]+)\d+(")/,'$1'+barisBaru+'$2');
  const dimensi=/<dimension ref="([A-Z]+\d+):([A-Z]+)(\d+)"/.exec(hasil);
  if(dimensi)hasil=hasil.replace(dimensi[0],'<dimension ref="'+dimensi[1]+':'+dimensi[2]+(Number(dimensi[3])+tambahan)+'"');
  return {xml:hasil,barisTerakhir:barisBaru,tambahan};
}

function buildRincianChanges(rows,batasBaris){
  const batas=Number.isFinite(batasBaris)?batasBaris:LAST_DATA_ROW;
  const changes=new Map(),rowByIdx=new Map();
  rows.forEach((r,i)=>rowByIdx.set(i,FIRST_DATA_ROW+i));
  rows.forEach((r,i)=>{
    const n=FIRST_DATA_ROW+i;let cells;
    if(r.kind==='item'){
      cells=formulaItem(n,r);cells[`A${n}`]={value:r.code};cells[`B${n}`]={value:r.description};
    }else{
      const childRows=r.childIndexes.map(index=>rowByIdx.get(index)).filter(Boolean);
      const pFormula=sumFormulaTerms(childRows.map(child=>`K${child}`));
      const eFormula=sumFormulaTerms(childRows.map(child=>`W${child}`));
      const bFormula=sumFormulaTerms(childRows.map(child=>`O${child}`));
      cells={ [`A${n}`]:{value:r.code},[`B${n}`]:{value:r.description},[`K${n}`]:{formula:pFormula,cached:r.purchase||0},[`O${n}`]:{formula:bFormula,cached:r.balance||0},[`W${n}`]:{formula:eFormula,cached:r.expense||0} };
    }
    changes.set(n,new Map(Object.entries(cells)));
  });
   for(let n=FIRST_DATA_ROW+rows.length;n<=batas;n++)changes.set(n,new Map());
  return changes;
}
function updateLap(xml, rows){
  const changes=new Map();
  const categoryRows=rows.filter(x=>x.kind==='category');
  const lapRowCodes=new Map([[7,'1.1.7.01'],[17,'1.1.7.02'],[20,'1.1.7.03'],[24,'1.1.7.01'],[34,'1.1.7.02'],[37,'1.1.7.03'],[41,'1.1.7.01'],[51,'1.1.7.02'],[54,'1.1.7.03'],[58,'1.1.7.01'],[68,'1.1.7.02'],[71,'1.1.7.03'],[75,'1.1.7.01'],[85,'1.1.7.02'],[88,'1.1.7.03'],[92,'1.1.7.01'],[102,'1.1.7.02'],[105,'1.1.7.03']]);
  for(const [row,code] of lapRowCodes){
    const category=categoryRows.find(x=>x.code===code)||{};
    const value=row===41||row===51||row===54?category.purchase||0:row===75||row===85||row===88?category.expense||0:category.balance||0;
    const target=String.fromCharCode(65+row%26)+row;
    void target;
  }
  /* Rusak/hibah inputs come from no active source, and old external links are not portable. */
  for(const r of [61,95])changes.set(r,new Map([['E'+r,{value:0}]]));
  changes.set(6,new Map([['E6',{formula:'E7+E17+E20',cached:0}]]));
  changes.set(7,new Map([['E7',{formula:'SUM(E8:E16)',cached:0}]]));
  changes.set(17,new Map([['E17',{formula:'SUM(E18:E19)',cached:0}]]));
  changes.set(20,new Map([['E20',{formula:'SUM(E21)',cached:0}]]));
  changes.set(23,new Map([['E23',{formula:'E24+E34+E37',cached:rows.filter(x=>x.kind==='category'&&x.code==='1.1.7.01').reduce((s,x)=>s+x.purchase,0)}]]));
  changes.set(24,new Map([['E24',{formula:'SUM(E25:E33)',cached:rows.filter(x=>x.kind==='category'&&x.code==='1.1.7.01').reduce((s,x)=>s+x.purchase,0)}]]));
  changes.set(40,new Map([['E40',{formula:'E41+E51+E54',cached:0}]]));
  changes.set(41,new Map([['E41',{formula:'SUM(E42:E50)',cached:0}]]));
  changes.set(57,new Map([['E57',{formula:'E58+E68+E71',cached:0}]]));
  changes.set(58,new Map([['E58',{formula:'SUM(E59:E67)',cached:0}]]));
  changes.set(74,new Map([['E74',{formula:'E75+E85+E88',cached:rows.filter(x=>x.kind==='category'&&x.code==='1.1.7.01').reduce((s,x)=>s+x.expense,0)}]]));
  changes.set(75,new Map([['E75',{formula:'SUM(E76:E84)',cached:rows.filter(x=>x.kind==='category'&&x.code==='1.1.7.01').reduce((s,x)=>s+x.expense,0)}]]));
  changes.set(91,new Map([['E91',{formula:'E92+E102+E105',cached:0}]]));
  changes.set(92,new Map([['E92',{formula:'SUM(E93:E101)',cached:0}]]));
  return rewriteRows(xml,changes);
}

async function exportPersediaanTemplate({meta={},bhp=[],periode,templatePath,rincianOverrides=[]}={}){
  const template=templatePath||(fs.existsSync(DEFAULT_TEMPLATE)?DEFAULT_TEMPLATE:appPaths.resourcePath('template','Format Lap Persediaan.xlsx'));
  if(!fs.existsSync(template))throw new Error('Template Format Lap Persediaan.xlsx tidak ditemukan.');
  const {rows,unmapped}=buildRows(bhp,rincianOverrides,meta.namaSekolah);
  if(unmapped.length){const e=new Error('Ada '+unmapped.length+' baris BHP belum cocok dengan kamus persediaan.');e.code='PERSEDIAAN_UNMAPPED';e.unmapped=unmapped.slice(0,25);throw e;}
  if(!rows.length){const e=new Error('Belum ada baris BHP yang dapat dipetakan.');e.code='PERSEDIAAN_EMPTY';throw e;}
  /* Template resmi hanya menyediakan 544 baris data (10..553). Sekolah besar bisa
   * melewatinya; grid diperluas otomatis, bukan menolak unduhan (lihat perluasBarisData).
   * Batas keras hanya pengaman agar berkas tidak menjadi tidak masuk akal. */
  const tambahanBaris=Math.max(0,FIRST_DATA_ROW+rows.length-1-LAST_DATA_ROW);
  if(FIRST_DATA_ROW+rows.length-1>60000){const e=new Error('Data ('+rows.length+' baris) di luar batas aman ekspor.');e.code='PERSEDIAAN_CAPACITY';throw e;}
  const zip=await JSZip.loadAsync(fs.readFileSync(template));const paths=await sheetPaths(zip);
  for(const s of [SHEET_BA,SHEET_LAP,SHEET_RINCIAN])if(!paths[s])throw new Error('Sheet '+s+' tidak ditemukan pada template.');
  const p=detectPeriod(meta,periode,bhp);const school=String(meta.namaSekolah||'');
  let ba=await zip.file(paths[SHEET_BA]).async('string');
  const schoolStatement=String(school||'').toUpperCase();
  const namaKepala=String(meta.kepalaSekolah||meta.namaKepala||meta.nama_kepala||'');
  const namaBendahara=String(meta.bendahara||meta.namaBendahara||meta.nama_bendahara||'');
  const nipKepala=String(meta.nipKepala||meta.nip_kepala||'');
  const nipBendahara=String(meta.nipBendahara||meta.nip_bendahara||'');
  ba=rewriteNamedCells(ba,{
    A2:{value:school},A3:{value:p.text},
    D9:{value:namaKepala},D10:{value:nipKepala},
    D14:{value:namaBendahara},D15:{value:nipBendahara},
    A18:{value:`Yang dengan Surat Kepala Dinas Pendidikan dan Kebudayaan Kabupaten Subang Nomor: 400.3.5.5/Kep.    -Disdikbud/${p.year} Pada 02 Januari ${p.year} ditugaskan untuk melakukan pengurusan barang pada ${schoolStatement} Tahun Anggaran ${p.year}.`}
  });
  let lap=await zip.file(paths[SHEET_LAP]).async('string');
  lap=updateLap(lap,rows);
  let rincian=await zip.file(paths[SHEET_RINCIAN]).async('string');
  /* Perluas grid lebih dulu supaya blok tanda tangan ikut bergeser, lalu bersihkan
   * dan tulis baris data sampai batas baru. */
  const perluasan=perluasBarisData(rincian,LAST_DATA_ROW,tambahanBaris);
  rincian=perluasan.xml;
  const barisAkhir=perluasan.barisTerakhir;
  /* Sel tanggal tanda tangan ada di AA558 pada template; setelah pergeseran nomornya ikut naik.
   * Kalau sel itu sudah membawa formula yang sama (kasus template resmi), biarkan apa adanya:
   * menulis ulang hanya akan membuang nilai cache tanggalnya. */
  const selTanggal='AA'+(558+(perluasan.tambahan||0));
  const polaSelTanggal=new RegExp('<c\\b[^>]*\\br="'+selTanggal+'"[^>]*>(?:(?!</c>)[\\s\\S])*?<f[ >]');
  if(!polaSelTanggal.test(rincian))rincian=rewriteNamedCells(rincian,{[selTanggal]:{formula:"'Lap. Persediaan 108'!E111"}});
  rincian=clearDataRows(rincian,FIRST_DATA_ROW,barisAkhir);
  rincian=rewriteRows(rincian,buildRincianChanges(rows,barisAkhir));
  rincian=await warnaiRincian(zip,rincian,rows);
  /* Keep template formulas in identity/signature blocks intact and supply cached values to avoid zero flashes. */
  zip.file(paths[SHEET_BA],ba);zip.file(paths[SHEET_LAP],lap);zip.file(paths[SHEET_RINCIAN],rincian);
  const buffer=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:6}});
  return {buffer,sheetName:SHEET_RINCIAN,sheets:[SHEET_BA,SHEET_LAP,SHEET_RINCIAN],rows:rows.length,items:rows.filter(x=>x.kind==='item').length,purchases:rows.filter(x=>x.kind==='item').reduce((s,x)=>s+x.purchase,0),unmapped:[],quarters:p.quarters,periodYear:p.year,periodSemester:p.semester};
}
module.exports={exportPersediaanTemplate,buildRows,SHEET:SHEET_RINCIAN,DEFAULT_TEMPLATE};

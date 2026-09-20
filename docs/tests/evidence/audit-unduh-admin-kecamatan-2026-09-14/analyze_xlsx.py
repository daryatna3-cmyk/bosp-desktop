import zipfile, re, json
import xml.etree.ElementTree as ET

path = r'D:\tes\docs\tests\evidence\audit-unduh-admin-kecamatan-2026-09-14\rekap-kecamatan-purwadadi.xlsx'
OUT = r'D:\tes\docs\tests\evidence\audit-unduh-admin-kecamatan-2026-09-14\_analysis.txt'
z = zipfile.ZipFile(path)
names = z.namelist()
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
RNS = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'

shared = []
if 'xl/sharedStrings.xml' in names:
    root = ET.fromstring(z.read('xl/sharedStrings.xml'))
    for si in root.findall(NS+'si'):
        shared.append(''.join(t.text or '' for t in si.iter(NS+'t')))

wb = ET.fromstring(z.read('xl/workbook.xml'))
rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
relmap = {r.get('Id'): r.get('Target') for r in rels}
order = []
for s in wb.find(NS+'sheets'):
    rid = s.get(RNS+'id'); tgt = relmap.get(rid,'')
    if not tgt.startswith('xl/'): tgt = 'xl/'+tgt.lstrip('/')
    order.append((s.get('name'), tgt))

def col_idx(letter):
    n=0
    for c in letter: n=n*26+(ord(c)-64)
    return n
def col_letter(ref): return re.match(r'[A-Z]+', ref).group(0)

def read_all(target):
    root = ET.fromstring(z.read(target))
    rows=[]
    for row in root.iter(NS+'row'):
        rnum=int(row.get('r')); cells={}
        for c in row.findall(NS+'c'):
            ref=c.get('r')
            if not ref: continue
            ci=col_idx(col_letter(ref)); t=c.get('t')
            v=c.find(NS+'v'); isv=c.find(NS+'is'); val=None
            if t=='s' and v is not None: val=shared[int(v.text)]
            elif t=='inlineStr' and isv is not None: val=''.join(x.text or '' for x in isv.iter(NS+'t'))
            elif v is not None: val=v.text
            if val is not None and str(val).strip()!='': cells[ci]=str(val).strip()
        rows.append((rnum,cells))
    return rows

L=[]
L.append("FILE: %s" % path)
L.append("SHEET ORDER (workbook):")
for i,(nm,tgt) in enumerate(order):
    L.append("  %d. %s  (%s)" % (i+1, nm, tgt))

allrows={nm:read_all(tgt) for nm,tgt in order}

# --- DAFTAR SEKOLAH sheet ---
L.append("\n===== SHEET: DAFTAR SEKOLAH (full, first 60 rows) =====")
for rn,cells in allrows.get('DAFTAR SEKOLAH',[])[:60]:
    L.append("R%d: %s" % (rn, " | ".join("C%d=%s"%(c,v) for c,v in sorted(cells.items())[:8])))

# --- identify per-sheet school ordering ---
# Heuristic: find first column containing NPSN-like (8-digit) values, and the adjacent school-name column
def npsn_like(v): return bool(re.fullmatch(r'\d{8}', str(v)))

def analyze(sheet, label):
    L.append("\n===== SHEET: %s =====" % label)
    rows = allrows.get(sheet,[])
    # find header row: row where some cell == 'NPSN'
    hdr=None; npsn_col=None; name_col=None
    for rn,cells in rows:
        for c,v in cells.items():
            if v.strip().upper()=='NPSN':
                hdr=rn; npsn_col=c; break
        if hdr: break
    L.append("header row=%s npsn_col=%s" % (hdr,npsn_col))
    # name col: cell to the right of NPSN header that is not NPSN
    if hdr:
        hr = dict(rows[[r for r,_ in rows].index(hdr)][1])
        for c in sorted(hr):
            if c>npsn_col and 'NAMA' in hr[c].upper():
                name_col=c; break
        L.append("name_col=%s header=%s" % (name_col, hr.get(name_col)))
    seq=[]  # ordered unique list of (row, npsn, name)
    seen=[]
    if npsn_col:
        for rn,cells in rows:
            v=cells.get(npsn_col)
            if v and npsn_like(v):
                nm = cells.get(name_col,'') if name_col else ''
                seq.append((rn,v,nm))
    L.append("total school-rows detected = %d" % len(seq))
    # unique first-appearance order
    uniq=[]
    for rn,v,nm in seq:
        if v not in [u[0] for u in uniq]:
            uniq.append((v,nm,rn))
    L.append("unique NPSN first-appearance count = %d" % len(uniq))
    L.append("FIRST 20 school entries in row order:")
    for i,(v,nm,rn) in enumerate(uniq[:20]):
        L.append("  %2d. row=%s NPSN=%s  %s" % (i+1, rn, v, nm))
    # boundary detection: transitions in raw sequence
    boundaries=[]
    prev=None
    for rn,v,nm in seq:
        if prev is not None and v!=prev:
            boundaries.append((rn,prev,v,nm))
        prev=v
    L.append("row-to-row school transitions (boundaries) = %d" % len(boundaries))
    for b in boundaries[:40]:
        L.append("  boundary at row %s: %s -> %s (%s)" % b)
    # last 10 uniques
    L.append("LAST 10 school entries in row order:")
    for v,nm,rn in uniq[-10:]:
        L.append("  NPSN=%s %s (first row %s)" % (v,nm,rn))
    return uniq

uniq_bku = analyze('BKU','BKU')
uniq_pajak = analyze('PAJAK','PAJAK')
uniq_bhp = analyze('BHP','BHP')
# also rekap
if 'Rekap_Semester I' in allrows:
    analyze('Rekap_Semester I','Rekap_Semester I')

L.append("\n===== CROSS-SHEET COMPARISON =====")
firsts = {'BKU': uniq_bku[:1], 'PAJAK': uniq_pajak[:1], 'BHP': uniq_bhp[:1]}
for k,v in firsts.items():
    L.append("FIRST in %s: %s" % (k, v))
L.append("BKU first10: %s" % [u[0] for u in uniq_bku[:10]])
L.append("PAJAK first10: %s" % [u[0] for u in uniq_pajak[:10]])
L.append("BHP first10: %s" % [u[0] for u in uniq_bhp[:10]])
L.append("BKU last5: %s" % [u[0] for u in uniq_bku[-5:]])
L.append("PAJAK last5: %s" % [u[0] for u in uniq_pajak[-5:]])
L.append("BHP last5: %s" % [u[0] for u in uniq_bhp[-5:]])

open(OUT,'w',encoding='utf-8').write("\n".join(L))
print("written", OUT, "lines", len(L))

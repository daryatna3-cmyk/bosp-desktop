import zipfile, re, sys, json
import xml.etree.ElementTree as ET

path = r'D:\tes\docs\tests\evidence\audit-unduh-admin-kecamatan-2026-09-14\rekap-kecamatan-purwadadi.xlsx'
z = zipfile.ZipFile(path)
names = z.namelist()

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
RNS = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'

# shared strings
shared = []
if 'xl/sharedStrings.xml' in names:
    root = ET.fromstring(z.read('xl/sharedStrings.xml'))
    for si in root.findall(NS+'si'):
        txt = ''.join(t.text or '' for t in si.iter(NS+'t'))
        shared.append(txt)

# workbook sheets + rels
wb = ET.fromstring(z.read('xl/workbook.xml'))
rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
relmap = {r.get('Id'): r.get('Target') for r in rels}
sheets = []
for s in wb.find(NS+'sheets'):
    rid = s.get(RNS+'id')
    tgt = relmap.get(rid, '')
    if not tgt.startswith('xl/'):
        tgt = 'xl/' + tgt.lstrip('/')
    sheets.append((s.get('name'), tgt))

print("FILE:", path)
print("SHEETS:")
for nm, tgt in sheets:
    print("  -", nm, "=>", tgt)

def col_letter(ref):
    return re.match(r'[A-Z]+', ref).group(0)

def col_idx(letter):
    n = 0
    for c in letter:
        n = n*26 + (ord(c)-64)
    return n

def read_rows(target, maxrow=60):
    data = z.read(target)
    root = ET.fromstring(data)
    rows = []
    for row in root.iter(NS+'row'):
        rnum = int(row.get('r'))
        if rnum > maxrow:
            break
        cells = {}
        for c in row.findall(NS+'c'):
            ref = c.get('r')
            if not ref:
                continue
            ci = col_idx(col_letter(ref))
            t = c.get('t')
            v = c.find(NS+'v')
            isv = c.find(NS+'is')
            val = None
            if t == 's' and v is not None:
                val = shared[int(v.text)]
            elif t == 'inlineStr' and isv is not None:
                val = ''.join(x.text or '' for x in isv.iter(NS+'t'))
            elif v is not None:
                val = v.text
            if val is not None and str(val).strip() != '':
                cells[ci] = str(val).strip()
        rows.append((rnum, cells))
    return rows

out = {}
for nm, tgt in sheets:
    rows = read_rows(tgt, 60)
    out[nm] = rows

with open(r'D:\tes\docs\tests\evidence\audit-unduh-admin-kecamatan-2026-09-14\_sheets_dump.json','w',encoding='utf-8') as f:
    json.dump({k:[[r,{str(c):v for c,v in cells.items()}] for r,cells in v] for k,v in out.items()}, f, ensure_ascii=False, indent=1)

# print preview for first 3 sheets
for nm, tgt in sheets:
    print("\n==== SHEET:", nm, "====")
    for rnum, cells in out[nm][:25]:
        cols = sorted(cells.items())
        line = " | ".join(f"C{c}={v}" for c,v in cols[:8])
        print(f"R{rnum}: {line}")

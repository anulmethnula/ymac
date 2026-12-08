#!/usr/bin/env python3
"""Import a WooCommerce Products CSV export locally. Python 3, no dependencies.
Usage: python scripts/import_catalogue.py products.csv
Only whitelisted public catalogue fields are written, never descriptions/prices/costs.
"""
import csv, json, re, sys, pathlib, urllib.request, urllib.parse, hashlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'src/catalogue.ts'
MEDIA=ROOT/'public/media/catalogue'
MEDIA.mkdir(parents=True,exist_ok=True)
def photo(url):
    u=urllib.parse.urlparse(url)
    if u.scheme != 'https' or u.hostname not in ('ymacfootwear.com','www.ymacfootwear.com'):
        return ''
    suffix=pathlib.Path(u.path).suffix.lower()
    if suffix not in ('.jpg','.jpeg','.png','.webp','.avif'): return ''
    name=hashlib.sha256(url.encode()).hexdigest()[:20]+suffix
    dest=MEDIA/name
    if not dest.exists():
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'YMAC catalogue migration'})
            with urllib.request.urlopen(req,timeout=20) as response:
                if not response.headers.get('Content-Type','').startswith('image/'): return ''
                data=response.read(15*1024*1024+1)
                if len(data)>15*1024*1024: return ''
                dest.write_bytes(data)
        except Exception as e:
            print('Image unavailable:',url,e,file=sys.stderr); return url
    return '/media/catalogue/'+name
def find_attr(row,names):
    for k,v in row.items():
        m=re.fullmatch(r'Attribute (\d+) name',k)
        if m and (v or '').strip().lower() in names:
            return (row.get('Attribute '+m.group(1)+' value(s)') or '').strip()
    return ''
with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
    items=[]; seen=set()
    for r in csv.DictReader(f):
        if str(r.get('Published','1')).strip()!='1' or r.get('Type')=='variation': continue
        cats=re.split(r'[,>]',r.get('Categories',''))
        cats={c.strip().lower() for c in cats}
        category=next((x for x in ('Men','Women','Kids') if x.lower() in cats),None)
        kind=next((x for x in ('Shoes','Sandals','Slippers') if x.lower() in cats),None)
        if not category or not kind: continue
        code=(r.get('Name') or r.get('SKU') or '').strip()
        ident=(r.get('ID') or '').strip()
        if not code or not ident or ident in seen: continue
        seen.add(ident)
        url=(r.get('Images') or '').split(',')[0].strip()
        color=find_attr(r,{'color','colour','pa_color','pa_colour'})
        size=find_attr(r,{'size','sizes','pa_size'})
        material=find_attr(r,{'material','pa_material'})
        item={'id':ident,'code':code,'category':category,'kind':kind,'name':category+' '+kind.lower(),'image':photo(url)}
        for k,v in [('color',color),('size',size),('material',material)]:
            if v: item[k]=v
        items.append(item)
if not items: raise SystemExit('No matching published products. Existing catalogue was not changed.')
OUT.write_text('/* Imported from approved WooCommerce product export. */\nexport const catalogue = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('Imported',len(items),'catalogue entries. Review all photos and specs before deployment.')

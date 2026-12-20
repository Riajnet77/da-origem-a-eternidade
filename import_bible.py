import json,zipfile,re,collections,pathlib,hashlib
mapping={'1JO':'1JN','2JO':'2JN','3JO':'3JN','EZE':'EZK','JAM':'JAS','JOE':'JOL','JOH':'JHN','MAR':'MRK','NAH':'NAM','PHI':'PHP','SOL':'SNG'}
root=pathlib.Path('dist/bible-data')
for ident,short in [('poronbv','onbv'),('porbr2018','blivre')]:
 z=zipfile.ZipFile('/tmp/'+ident+'_vpl.zip')
 orig=z.read(ident+'_vpl.txt').decode('utf-8-sig')
 data=collections.defaultdict(lambda:collections.defaultdict(list))
 for line in orig.splitlines():
  m=re.fullmatch(r'(\w{3}) (\d+):(\d+) (.*)',line)
  if not m: raise ValueError(line)
  b,c,v,t=m.groups();b=mapping.get(b,b)
  data[b][c].append([int(v),t])
 assert len(data)==66
 assert sum(len(ch) for book in data.values() for ch in book.values())==len(orig.splitlines())
 assert all(len({v for v,t in ch})==len(ch) for b in data.values() for ch in b.values())
 for b,chapters in data.items():
  (root/(short+'-'+b+'.json')).write_text(json.dumps(chapters,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
 print(short, len(data),sum(len(ch) for ch in data.values()),len(orig.splitlines()),hashlib.sha256(orig.encode()).hexdigest())
 (root/(short+'-source.html')).write_bytes(z.read(ident+'_about.htm'))

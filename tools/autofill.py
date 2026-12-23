# fill empty wrong options with the most similar Turkish line from the same batch (shared word stems, similar length)
import json,sys,re
p=sys.argv[1];d=json.load(open(p));rows=d["rows"]
def st(t):return {w[:5] for w in re.findall(r'\w+',t.lower()) if len(w)>3}
for r in rows:
    if str(r[4]).strip(): continue
    s=st(r[3]);best=None;bs=-1e9
    for o in rows:
        if o is r or o[3]==r[3]:continue
        sc=len(s&st(o[3]))*3-abs(len(o[3])-len(r[3]))/15
        if sc>bs:bs=sc;best=o
    if best:r[4]=best[3]
json.dump(d,open(p,'w'),ensure_ascii=False)

# fill empty wrong options with the Turkish of another row of similar length
import json,sys,random
p=sys.argv[1];d=json.load(open(p));rows=d["rows"];random.seed(len(rows))
for r in rows:
    if str(r[4]).strip(): continue
    cand=[o for o in rows if o is not r and abs(len(o[3])-len(r[3]))<40]
    if not cand: cand=[o for o in rows if o is not r]
    r[4]=random.choice(cand)[3]
json.dump(d,open(p,'w'),ensure_ascii=False)

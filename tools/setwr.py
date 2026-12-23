# kullanım: python3 tools/setwr.py /tmp/auto.json OFFSET /tmp/wN.txt
import json,sys
auto=json.load(open(sys.argv[1]));off=int(sys.argv[2])
W=[l.rstrip('\n') for l in open(sys.argv[3]) if l.strip()]
m={(auto[off+i][0],auto[off+i][1]):w for i,w in enumerate(W)}
out=[];n=0
for l in open('clips.js'):
    s=l.lstrip()
    if s.startswith('{"v"'):
        end=',' if l.rstrip().endswith(',') else ''
        o=json.loads(l.rstrip().rstrip(','))
        k=(o['v'],o['s'])
        if k in m: o['wr']=m[k];n+=1;l=json.dumps(o,ensure_ascii=False)+end+'\n'
    out.append(l)
open('clips.js','w').writelines(out);print('set',n)

#!/usr/bin/env python3
"""Sahne ekleme yardımcısı.
stdin: {"v","lvl","cat","burned","name","title","rows":[[s,e,ru,tr,wr,note?,lvl?],...], "gloss":{word:tr,...}?}
- VIDEOS'a video yoksa ekler, CLIPS'in sonuna satırları ekler.
- Aynı v+s varsa atlar. 15 sn'den uzun sahneleri reddeder.
- gloss verilirse glossary.js'ye yeni kelimeleri ekler.
"""
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(sys.stdin)
p = os.path.join(ROOT, "clips.js")
s = open(p, encoding="utf-8").read()
v = d["v"]
if f'"{v}":' not in s.split("window.CLIPS")[0]:
    line = '  "%s": {lvl:"%s", cat:"%s", burned:%s, name:%s},\n' % (
        v, d["lvl"], d["cat"], "true" if d.get("burned") else "false", json.dumps(d["name"], ensure_ascii=False))
    i = s.index("};\nwindow.CLIPS")
    s = s[:i] + line + s[i:]
m_ = re.search(r'"%s": \{lvl:"(\w+)"' % re.escape(v), s)
vlvl = m_.group(1) if m_ else d["lvl"]
have = set(re.findall(r'"v": "([^"]+)", "title": [^\n]*?"s": ([\d.]+),', s))
out, skip, long_ = [], 0, 0
for r in d["rows"]:
    if not str(r[4]).strip(): raise SystemExit("EMPTY wr at s=%s"%r[0])
    st, en, ru, tr, wr = r[:5]
    note = r[5] if len(r) > 5 else ""
    lvl = r[6] if len(r) > 6 else ""
    if (v, str(st)) in have:
        skip += 1; continue
    if 15 < en - st <= 18: en = st + 15
    if en - st > 15 or en <= st:
        long_ += 1; continue
    o = {"v": v, "title": d.get("title", d["name"]), "s": st, "e": en, "ru": ru, "tr": tr, "wr": wr}
    lvl = lvl or d["lvl"]
    if lvl != vlvl: o["lvl"] = lvl
    if note: o["note"] = note
    out.append(json.dumps(o, ensure_ascii=False))
    have.add((v, str(st)))
i = s.rindex("];")
s = s[:i] + "".join(x + ",\n" for x in out) + s[i:]
open(p, "w", encoding="utf-8").write(s)
g = d.get("gloss") or {}
if g:
    gp = os.path.join(ROOT, "glossary.js")
    gs = open(gp, encoding="utf-8").read()
    existing = set(re.findall(r'"([^"]+)":"', gs))
    new = {k: v2 for k, v2 in g.items() if k not in existing}
    if new:
        add = ",\n" + ",".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v2, ensure_ascii=False) for k, v2 in new.items())
        j = gs.rindex("\n};")
        gs = gs[:j] + add + gs[j:]
        open(gp, "w", encoding="utf-8").write(gs)
    print("gloss +", len(new))
print("added", len(out), "skipped", skip, "too long", long_)

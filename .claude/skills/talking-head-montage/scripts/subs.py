#!/usr/bin/env python3
"""Turn aligned phrases into word-timed karaoke chunks (max 4 words / ~24 chars).
Usage: subs.py --phrases phrases.json --out src/subs.json [--keywords "word1 word2 ..."]"""
import json,re,argparse
ap=argparse.ArgumentParser(); ap.add_argument("--phrases",required=True); ap.add_argument("--out",required=True); ap.add_argument("--keywords",default="")
a=ap.parse_args(); ph=json.load(open(a.phrases)); KEY=set(a.keywords.split())
def ww(w): return len(w)*2.2+2 if re.search(r'\d',w) else len(re.sub(r'[ً-ْ]','',w))+1.5
chunks=[]
for p in ph:
    words=re.sub(r'[()"]','',p["text"]).split()
    groups=[];cur=[]
    for w in words:
        if cur and (len(cur)>=4 or len(" ".join(cur+[w]))>24): groups.append(cur);cur=[]
        cur.append(w)
    if cur: groups.append(cur)
    if len(groups)>1 and len(groups[-1])==1 and len(" ".join(groups[-2]+groups[-1]))<=28: last=groups.pop(); groups[-1]+=last
    tot=sum(ww(w) for w in words); dur=p["end"]-p["start"]; t=p["start"]
    for g in groups:
        ws=[]
        for w in g:
            d=dur*ww(w)/tot; clean=w.strip("،,.!؟?:")
            ws.append({"w":w,"s":round(t,3),"e":round(t+d,3),"k":bool(re.search(r'[\d%A-Za-z]',w)) or clean in KEY}); t+=d
        chunks.append({"s":ws[0]["s"],"e":ws[-1]["e"],"words":ws})
for x,y in zip(chunks,chunks[1:]):
    if y["s"]-x["e"]<0.6: x["e"]=y["s"]
json.dump(chunks,open(a.out,"w"),ensure_ascii=False); print(len(chunks),"chunks")

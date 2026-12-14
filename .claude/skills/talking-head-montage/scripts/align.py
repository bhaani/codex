#!/usr/bin/env python3
"""Align a known script to speech using pauses (no ASR model needed).
Usage: align.py --script script.txt --audio audio.wav --out phrases.json [--numbers numbers.json] [--noise -35]
numbers.json maps digit tokens (e.g. "1.25%") to how they are spoken, so their duration weight is right."""
import re, json, subprocess, argparse
ap=argparse.ArgumentParser(); ap.add_argument("--script",required=True); ap.add_argument("--audio",required=True)
ap.add_argument("--out",required=True); ap.add_argument("--numbers"); ap.add_argument("--noise",default="-35")
a=ap.parse_args()
txt=open(a.script).read(); spoken=json.load(open(a.numbers)) if a.numbers else {}
dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",a.audio],capture_output=True,text=True).stdout)
def weight(p):
    w=0
    for tok in p.split():
        t=tok.strip('"():،,.!؟?')
        if t in spoken: w+=len(spoken[t].replace(" ",""))+1.5; continue
        if re.search(r'\d',t): w+=len(t)*2.2+1.5; continue
        if re.search('[A-Za-z]',t): w+=len(t)*0.85+1; continue
        w+=len(re.sub(r'[ً-ْ"():،,.!؟?]','',t))+1.5
    return w
raw=re.split(r'(?<=[،,.!؟?:])\s+|\s+(?=\()|(?<=\))\s+|\n',txt)
phr=[p.strip() for p in raw if p.strip() and re.search(r'\w',p)]
W=[weight(p) for p in phr]
out=subprocess.run(f"ffmpeg -i {a.audio} -af silencedetect=noise={a.noise}dB:d=0.15 -f null -",shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',out)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',out)]
segs=[];prev=0.0
for s,e in zip(st,en):
    if s-prev>0.05: segs.append((prev,s))
    prev=e
if dur-prev>0.05: segs.append((prev,dur))
r=sum(b-x for x,b in segs)/sum(W); S,N=len(segs),len(phr); INF=1e18
dp=[[INF]*(N+1) for _ in range(S+1)]; bk={}; dp[0][0]=0
for i in range(S+1):
  for j in range(N+1):
    if dp[i][j]>=INF: continue
    for x in range(1,5):
      for y in range(1,5):
        if i+x>S or j+y>N: continue
        d=segs[i+x-1][1]-segs[i][0]; w=sum(W[j:j+y])*r
        c=(d-w)**2/max(w,0.3)+0.25*(x-1)+0.15*(y-1)
        if dp[i][j]+c<dp[i+x][j+y]: dp[i+x][j+y]=dp[i][j]+c; bk[(i+x,j+y)]=(i,j)
groups=[];k=(S,N)
while k!=(0,0): p=bk[k]; groups.append((p,k)); k=p
res=[]
for (i,j),(i2,j2) in reversed(groups):
    t0=segs[i][0]; t1=segs[i2-1][1]; tw=sum(W[j:j2]); t=t0
    for q in range(j,j2):
        d=(t1-t0)*W[q]/tw; res.append({"text":phr[q],"start":round(t,2),"end":round(t+d,2)}); t+=d
for x in res: print(f'{x["start"]:7.2f} {x["end"]:7.2f} {x["text"]}')
print("pauses (candidate freeze points):",[round((s+e)/2,2) for s,e in zip(st,en) if e-s>=0.3])
json.dump(res,open(a.out,"w"),ensure_ascii=False,indent=1)

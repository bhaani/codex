#!/usr/bin/env python3
"""Build the freeze-hold timeline. holds.json = [{"srcF": <source frame at a pause>, "q": "<question text>"}]
Hold length = clamp(1.6 + 0.3*words, 5, 7.5) s. Usage: timeline.py --holds holds.json --src-frames 4798 --out src/timeline.json [--fps 25]"""
import json,argparse
ap=argparse.ArgumentParser(); ap.add_argument("--holds",required=True); ap.add_argument("--src-frames",type=int,required=True)
ap.add_argument("--out",required=True); ap.add_argument("--fps",type=int,default=25); a=ap.parse_args()
holds=[];acc=0
for i,h in enumerate(sorted(json.load(open(a.holds)),key=lambda h:h["srcF"])):
    d=round(min(7.5,max(5.0,1.6+0.3*len(h["q"].split())))*a.fps)
    holds.append({"n":i+1,"q":h["q"],"srcF":h["srcF"],"outF":h["srcF"]+acc,"durF":d}); acc+=d
json.dump({"holds":holds,"totalF":a.src_frames+acc},open(a.out,"w"),ensure_ascii=False,indent=1)
for h in holds: print(h["n"],"src",h["srcF"]/a.fps,"out",h["outF"]/a.fps,"dur",h["durF"]/a.fps)
print("total",(a.src_frames+acc)/a.fps,"s")

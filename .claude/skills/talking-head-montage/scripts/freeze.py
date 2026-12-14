#!/usr/bin/env python3
"""Extract the freeze frame for each hold. Usage: freeze.py --timeline src/timeline.json --video public/video_hq.mp4 --outdir public/freeze"""
import json,subprocess,argparse,os
ap=argparse.ArgumentParser(); ap.add_argument("--timeline",required=True); ap.add_argument("--video",required=True); ap.add_argument("--outdir",required=True)
a=ap.parse_args(); os.makedirs(a.outdir,exist_ok=True)
for h in json.load(open(a.timeline))["holds"]:
    f=h["srcF"]-1
    subprocess.run(["ffmpeg","-v","error","-y","-i",a.video,"-vf",f"select=eq(n\\,{f})","-frames:v","1","-q:v","1",f"{a.outdir}/q{h['n']}.jpg"],check=True)
print("ok")

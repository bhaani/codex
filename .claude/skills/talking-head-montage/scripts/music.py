#!/usr/bin/env python3
"""Synthesize royalty-free lo-fi/corporate background music (A minor, 8-bar loop) already ducked under the voice
and lifted during freeze holds (drums drop out in holds). Needs numpy+scipy.
Usage: music.py --timeline src/timeline.json --voice audio16k.wav --out public/music.wav [--bpm 96] [--seed 3]"""
import numpy as np, json, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; rng=np.random.default_rng(3)
import argparse
ap=argparse.ArgumentParser(); ap.add_argument("--timeline",required=True); ap.add_argument("--voice",required=True); ap.add_argument("--out",required=True); ap.add_argument("--bpm",type=float,default=96); ap.add_argument("--seed",type=int,default=3)
A=ap.parse_args(); rng=np.random.default_rng(A.seed)
tl=json.load(open(A.timeline)); FPS=25
T=tl["totalF"]/FPS; N=int(T*SR)+SR
holds=[(h["outF"]/FPS,(h["outF"]+h["durF"])/FPS) for h in tl["holds"]]
BPM=A.bpm; beat=60/BPM; bar=4*beat
def mid(m): return 440*2**((m-69)/12)
# 8-bar progression (A minor): Am F C G | Am F Dm E
prog=[[57,60,64],[53,57,60],[48,55,60],[55,59,62],[57,60,64],[53,57,60],[50,53,57],[52,56,59]]
roots=[45,41,48,43,45,41,38,40]
L=np.zeros(N); R=np.zeros(N); rev_send=np.zeros(N); drums=np.zeros(N)
def add(buf,start,sig):
    i=int(start*SR); j=min(N,i+len(sig))
    if i<N: buf[i:j]+=sig[:j-i]
def saw(f,d,detune=0):
    t=np.arange(int(d*SR))/SR; s=np.zeros_like(t); f=f*2**(detune/1200)
    for k in range(1,12):
        if f*k>9000: break
        s+=np.sin(2*np.pi*f*k*t+rng.uniform(0,6.28))/k
    return s
def in_hold(t): return any(a<=t<b for a,b in holds)
nb=int(T/bar)+2
lp_pad=butter(2,1500,fs=SR,output='sos')
for b in range(nb):
    t0=b*bar; ch=prog[b%8]; rt=roots[b%8]
    # PAD
    d=bar+0.8; env=np.minimum(1,np.arange(int(d*SR))/SR/0.5)*np.clip((d-np.arange(int(d*SR))/SR)/0.8,0,1)
    for m in ch+[ch[0]+12]:
        add(L,t0,saw(mid(m),d,-7)*env*0.05); add(R,t0,saw(mid(m),d,7)*env*0.05)
    # BASS (skip in very intro)
    if t0>=bar*1:
        for off,ln in [(0,1.4),(1.5,0.5),(2,1.0),(3.5,0.5)]:
            dd=ln*beat; tt=np.arange(int(dd*SR))/SR; f=mid(rt)
            s=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*2.5)*np.minimum(1,tt/0.01)*np.clip((dd-tt)/0.03,0,1)
            add(L,t0+off*beat,s*0.32); add(R,t0+off*beat,s*0.32)
    # ARP plucks 8ths
    pat=[0,1,2,1,3,2,1,2]
    for k in range(8):
        m=(ch+[ch[0]+12])[pat[k]]+12; dd=0.9; tt=np.arange(int(dd*SR))/SR; f=mid(m)
        s=(np.sin(2*np.pi*f*tt)+0.35*np.sin(4*np.pi*f*tt)+0.12*np.sin(6*np.pi*f*tt))*np.exp(-tt*7)*np.minimum(1,tt/0.003)
        v=0.07 if k%2==0 else 0.05; pan=0.3 if k%2 else -0.3
        st=t0+k*beat/2
        add(L,st,s*v*(1-pan)); add(R,st,s*v*(1+pan)); add(rev_send,st,s*v*0.6)
    # DRUMS (from bar 2, not during holds -> breakdown)
    if t0>=bar*2:
        for q in range(8):
            st=t0+q*beat/2
            if in_hold(st) or st>T-5: continue
            if q in (0,4) or q==5:
                tt=np.arange(int(0.45*SR))/SR; f=np.geomspace(130,45,len(tt))
                add(drums,st,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)*(0.55 if q!=5 else 0.35))
            if q in (2,6):
                tt=np.arange(int(0.25*SR))/SR; n=rng.standard_normal(len(tt))
                add(drums,st,n*np.exp(-tt*22)*0.16); add(rev_send,st,n*np.exp(-tt*22)*0.1)
            tt=np.arange(int(0.05*SR))/SR
            add(drums,st,rng.standard_normal(len(tt))*np.exp(-tt*90)*(0.07 if q%2 else 0.045))
hp=butter(2,7000,'hp',fs=SR,output='sos')
# split hats would need separate bus; light overall lowpass on drums to keep it soft
drums=sosfilt(butter(2,9000,fs=SR,output='sos'),drums)
L=sosfilt(lp_pad,L)*0+L; # keep
# reverb
ir_t=np.arange(int(2.2*SR))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t*3)
ir=sosfilt(butter(2,3500,fs=SR,output='sos'),ir); ir/=np.sqrt(np.sum(ir**2))
rv=fftconvolve(rev_send,ir)[:N]*0.6
L=sosfilt(lp_pad,L)+drums+rv; R=sosfilt(lp_pad,R)+drums+rv
# intro fade + outro fade
t=np.arange(N)/SR
fade=np.clip(t/1.5,0,1)*np.clip((T-t)/4,0,1)
L*=fade; R*=fade
rms=np.sqrt(np.mean(np.concatenate([L,R])**2)); L/=rms*10**(18/20); R/=rms*10**(18/20)  # -18 dBFS RMS
# ---- ducking from voice
import subprocess
v=np.frombuffer(subprocess.run("ffmpeg -v error -i "+A.voice+" -f s16le -ac 1 -ar 16000 -",shell=True,capture_output=True).stdout,np.int16)/32768
hop=160; nfr=len(v)//hop; env=np.sqrt(np.mean(v[:nfr*hop].reshape(nfr,hop)**2,1))  # 10ms frames, source time
act=(20*np.log10(env+1e-9)>-38).astype(float)
def src_of(tout):
    acc=0
    for (a,b) in holds:
        if tout<a: break
        if tout<b: return None
        acc+=b-a
    return tout-acc
fr=np.arange(int(T*100))/100
va=np.array([0 if (s:=src_of(x)) is None or int(s*100)>=len(act) else act[int(s*100)] for x in fr])
holdmask=np.array([src_of(x) is None for x in fr]).astype(float)
# smooth: fast attack 80ms, release 400ms
g=np.zeros_like(va); s=0
for i,x in enumerate(va):
    c=0.12 if x>s else 0.025; s+=c*(x-s); g[i]=s
hm=np.convolve(holdmask,np.ones(30)/30,'same')
gain=(0.55*(1-g)+0.2*g)*(1-hm)+0.75*hm      # under voice ~0.2, gaps 0.55, holds 0.75
gain_s=np.interp(t,fr,gain)
L*=gain_s; R*=gain_s
out=np.tanh(np.stack([L,R],1)*1.1)/1.1
with wave.open(A.out,"wb") as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype(np.int16).tobytes())
print("ok",T)

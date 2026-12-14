#!/usr/bin/env python3
"""Synthesize SFX wavs (whoosh, pop, ding, impact, tick, riser, cash, alert). Usage: sfx.py <outdir>"""
import numpy as np, wave, sys
SR=48000; out=sys.argv[1]
rng=np.random.default_rng(7)
def save(name,x,gain=0.9):
    x=x/ (np.max(np.abs(x))+1e-9)*gain
    st=np.stack([x,x],1)
    with wave.open(f"{out}/{name}.wav","wb") as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
        w.writeframes((st*32767).astype(np.int16).tobytes())
def t(d): return np.arange(int(SR*d))/SR
def lp_sweep(x,f0,f1):  # time-varying one-pole lowpass + highpass => bandpass
    n=len(x); f=np.geomspace(f0,f1,n); a=np.exp(-2*np.pi*f/SR)
    y=np.zeros(n); s=0.0
    for i in range(n): s=(1-a[i])*x[i]+a[i]*s; y[i]=s
    hp=np.zeros(n); s2=0.0; b=np.exp(-2*np.pi*(f*0.35)/SR)
    for i in range(n): s2=(1-b[i])*y[i]+b[i]*s2; hp[i]=y[i]-s2
    return hp
# whoosh
d=0.7; tt=t(d); env=np.sin(np.pi*np.clip(tt/d,0,1))**2.2
n=rng.standard_normal(len(tt)); fsw=np.concatenate([np.geomspace(400,5000,len(tt)//2),np.geomspace(5000,700,len(tt)-len(tt)//2)])
a=np.exp(-2*np.pi*fsw/SR); y=np.zeros(len(n)); s=0
for i in range(len(n)): s=(1-a[i])*n[i]+a[i]*s; y[i]=s
save("whoosh",y*env,0.8)
# pop
tt=t(0.14); f=np.geomspace(500,1400,len(tt)); ph=2*np.pi*np.cumsum(f)/SR
save("pop",np.sin(ph)*np.exp(-tt*35)*(1-np.exp(-tt*900)),0.7)
# ding (bell)
tt=t(1.6); x=sum(a*np.sin(2*np.pi*fr*tt)*np.exp(-tt*dc) for fr,a,dc in [(1318,1,2.5),(2637,.5,4),(3951,.25,6),(1975,.3,3.5)])
save("ding",x*(1-np.exp(-tt*2000)),0.6)
# impact / boom
tt=t(1.2); f=np.geomspace(110,38,len(tt)); ph=2*np.pi*np.cumsum(f)/SR
x=np.sin(ph)*np.exp(-tt*3.2)+0.35*rng.standard_normal(len(tt))*np.exp(-tt*40)
save("impact",np.tanh(x*1.8),0.95)
# tick
tt=t(0.05); save("tick",np.sin(2*np.pi*2400*tt)*np.exp(-tt*120),0.45)
# riser
d=1.4; tt=t(d); n=rng.standard_normal(len(tt)); y=lp_sweep(n,300,7000)
tone=np.sin(2*np.pi*np.cumsum(np.geomspace(200,900,len(tt)))/SR)*0.25
save("riser",(y+tone)*(tt/d)**2,0.6)
# cash
tt=t(0.9); x=sum(np.sin(2*np.pi*fr*tt)*np.exp(-tt*6) for fr in (2093,2637,3136))
x2=np.concatenate([np.zeros(int(.09*SR)),x])[:len(x)]
save("cash",x+x2+0.5*rng.standard_normal(len(tt))*np.exp(-tt*60),0.55)
# alert (two-tone)
tt=t(0.6); f=np.where((tt*6).astype(int)%2==0,880,660); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3*np.exp(-tt*2)
save("alert",x,0.4)

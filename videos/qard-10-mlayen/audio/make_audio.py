"""Original instrumental bed + sound effects for the video (no voice, no samples)."""
import numpy as np, wave, os
SR=44100; D=109; N=SR*D; rng=np.random.default_rng(7)
mus=np.zeros((N+SR*3,2)); fx=np.zeros_like(mus)
def put(b,t,s,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N: return
    s=s[:len(b)-i]; b[i:i+len(s),0]+=s*g*(1-max(0,pan)); b[i:i+len(s),1]+=s*g*(1+min(0,pan))
def tt(d): return np.arange(int(d*SR))/SR
def smooth(x,k): return np.convolve(x,np.ones(k)/k,'same')
def pluck(fr,d=1.1,br=.5):               # Karplus-Strong, oud-like
    P=int(SR/fr); x=smooth(rng.uniform(-1,1,P),3); n=int(d*SR); out=np.empty(n); 
    for i in range(0,n,P):
        out[i:i+P]=x[:min(P,n-i)]; x=.996*(br*x+(1-br)*np.roll(x,1))
    return out*np.exp(-tt(d)*2.2)[:n]
def dum(): t=tt(.4); return np.sin(2*np.pi*(62*t+9*(1-np.exp(-t*30))))*np.exp(-t*11)
def tek(g=1): t=tt(.09); n=rng.uniform(-1,1,len(t)); return (n-smooth(n,6))*np.exp(-t*60)*.7+np.sin(2*np.pi*900*t)*np.exp(-t*70)*.4
def shk(): t=tt(.05); n=rng.uniform(-1,1,len(t)); return (n-smooth(n,3))*np.exp(-t*80)
def bass(fr,d): t=tt(d); return (np.sin(2*np.pi*fr*t)+.35*np.sin(4*np.pi*fr*t))*np.minimum(1,t*80)*np.exp(-t*3.2)
def pad(fs,d):
    t=tt(d); e=np.minimum(1,np.minimum(t/.5,(d-t)/.5)); return sum(np.sin(2*np.pi*f*t+k)+.4*np.sin(2*np.pi*f*1.004*t) for k,f in enumerate(fs))*e/len(fs)
hz=lambda m:440*2**((m-69)/12)
B=.6; BAR=2.4; F=lambda f:f/30
# Hijaz-coloured D loop: D | Eb | Gm | D
roots=[38,39,43,38]; chords=[[62,66,69],[63,67,70],[62,67,70],[62,66,69]]
mel=[[74,None,75,74,72,None,70,69],[70,None,72,70,69,67,None,70],[74,72,70,None,69,67,66,None],[62,66,69,None,70,69,66,62]]
bars=int(np.ceil(D/BAR))
def level(t):   # 0 sparse, 1 light, 2 full, 3 tension
    f=t*30
    if f<198: return 0
    if f<378: return 2
    if f<504: return 1
    if f<702: return 3
    if f<2322: return 2
    if f<2700: return 3
    return 2
cache={}
def pl(m): 
    if m not in cache: cache[m]=pluck(hz(m))
    return cache[m]
for b in range(bars):
    t0=b*BAR; c=b%4; L=level(t0+.01)
    put(mus,t0,pad([hz(m) for m in chords[c]],BAR+.4),.10 if L!=3 else .13)
    if L==3: chords_l=[hz(roots[c]),hz(roots[c]+7)]; put(mus,t0,pad(chords_l,BAR+.3),.16)
    if L in(1,2):
        for q,g in((0,1),(1.5,.6),(2,.9),(3.5,.5)): put(mus,t0+q*B,bass(hz(roots[c]),.6),.34*g)
    if L==2:                                    # maqsum rhythm
        for q in(0,2): put(mus,t0+q*B,dum(),.55)
        for q in(.5,1.5,3): put(mus,t0+q*B,tek(),.30,.2)
        for q in np.arange(0,4,.5): put(mus,t0+(q+.25)*B,shk(),.10,-.3)
        if c==3:
            for q in(3.25,3.5,3.75): put(mus,t0+q*B,tek(),.22,.3)
    if L in(1,3): put(mus,t0,dum(),.45); put(mus,t0+1.5*B,tek(),.14)
    for i,m in enumerate(mel[c]):
        if m is None or (L==0 and i%2) or (L==3 and i%4): continue
        put(mus,t0+i*B/2+rng.uniform(0,.008),pl(m-(12 if L in(0,3) else 0)),.42 if i%2==0 else .3,(-.25 if i%2 else .2))
# --- effects, timed to on-screen events (frames)
def whoosh(d=.6): 
    t=tt(d); n=rng.uniform(-1,1,len(t)); m=np.sin(np.pi*t/d)**2; lo=smooth(n,40)*4; return (lo*(1-t/d)+(n-smooth(n,8))*.5*t/d)*m
def pop(f0=500): t=tt(.12); return np.sin(2*np.pi*(f0*t+f0*3*t*t))*np.exp(-t*30)
def ding(f0=1800): t=tt(.7); return (np.sin(2*np.pi*f0*t)+.5*np.sin(2*np.pi*f0*2.76*t))*np.exp(-t*8)
def thud(): t=tt(.6); return np.sin(2*np.pi*(45*t+8*(1-np.exp(-t*25))))*np.exp(-t*7)+smooth(rng.uniform(-1,1,len(t)),25)*2*np.exp(-t*18)
def stamp(): x=thud()[:int(.35*SR)].copy(); k=tek(); x[:len(k)]+=k*.8; return x
def click(): t=tt(.03); return rng.uniform(-1,1,len(t))*np.exp(-t*200)
def e(f,s,g,pan=0): put(fx,F(f),s,g,pan)
for s in(198,378,864,1044,1206,1422,1674,1998,2322,2520,2700,3006): e(s-2,whoosh(),.30)
e(90,click(),.8); e(92,thud(),.35); e(98,click(),.5); e(212,pop(320),.5)
for i in range(22): e(198+30+i*2.6,ding(1500+rng.integers(0,900)),.055,rng.uniform(-.5,.5))
for f in(198+81,1044+109,2520+93): e(f,stamp(),.6)
for i in range(8): e(378+8+i*3,click(),.35,-.5)
e(504,thud(),.95); 
for i in range(9): e(378+178+i*3,stamp(),.22,-.4+i*.1)
e(660,thud(),.4); 
t=tt(1.3); e(696,np.sin(2*np.pi*(180*t+40*np.sin(9*t)))*smooth(rng.uniform(-1,1,len(t)),4)*np.sin(np.pi*t/1.3),.35)
for k,m in enumerate((74,78,81,86)): e(712+k*4,ding(hz(m+12)),.12)
e(776,whoosh(.9),.35)
for a in(48,74,100,106,112): e(864+a,pop(300+a*2),.35)
e(1044+54,whoosh(.9),.18); e(1044+88,pop(420),.4)
for i in range(6): e(1206+16+i*4,pop(300+i*50),.28)
for i in range(1,6): e(1206+143+i*9,pop(420+i*70),.4)
for i in range(30): e(1422+48+i*1.8,click(),.22,.4-(i%5)*.2)
e(1422+114,ding(1760),.22); e(1422+114,stamp(),.3)
e(1674+34,whoosh(.8),.15); e(1674+52,whoosh(.8),.15); e(1674+88,stamp(),.45); e(1674+146,ding(2093),.18)
e(1998+76,pop(300),.35); e(1998+110,pop(380),.35); e(1998+246,ding(1568),.15)
e(2322+6,stamp(),.7); e(2322+92,pop(200),.7); e(2322+96,thud(),.6)
for a in(40,50,60): e(2520+a,click(),.5)
for a in(96,144,192): e(2700+a,whoosh(.35),.25); e(2700+a+27,ding(1568+a*3),.18)
for i in range(10): e(3006+24+i*3,click(),.4)
for i in range(5): e(3006+54+i*18,pop(360+i*60),.35)
e(3006+152,pop(520),.5); e(3006+154,ding(2093),.16)
mus=mus[:N]; fx=fx[:N]
t=np.arange(N)/SR
mus*= (np.minimum(1,t/.15)*np.clip((D-t)/2.2,0,1))[:,None]
duck=1-.35*np.clip(smooth(np.abs(fx).max(1),4000)*8,0,1)
mix=np.tanh((mus*.9*duck[:,None]+fx)*1.1); mix*=.84/np.abs(mix).max()
mix*=np.clip((D-t)/.25,0,1)[:,None]
out=os.path.join(os.path.dirname(__file__),'../public/soundtrack.wav')
with wave.open(out,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('ok',len(mix)/SR)

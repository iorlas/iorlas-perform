# Paper-snap/flap + pitched blip stings. Run: uv run --with numpy python gen_sting.py
import numpy as np, wave, subprocess, os, re
SR=44100; rng=np.random.default_rng(7)
OUT=os.path.join(os.path.dirname(__file__),'..','sting')
def z(d): return np.zeros(int(SR*d))
def env(n,a,d):  # attack a s, exp decay const d s
    t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/d)
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.
    for i,v in enumerate(x): s=(1-a)*v+a*s; y[i]=s
    return y
def hp(x,fc): return x-lp(x,fc)
def bp(x,lo,hi): return lp(hp(x,lo),hi)
def snap(dur=0.07,bright=1.0):
    n=int(SR*dur); x=rng.standard_normal(n)
    x=bp(x,1800,9000*bright)*env(n,0.0008,0.010)
    th=np.sin(2*np.pi*170*np.arange(n)/SR)*env(n,0.001,0.012)*0.5   # paper body thump
    return x*1.6+th
def flap(dur=0.16,f0=1200,f1=5200):  # airy swish, rising band
    n=int(SR*dur); x=rng.standard_normal(n); t=np.arange(n)/SR
    out=np.zeros(n); k=8
    for i in range(k):
        s=slice(i*n//k,(i+1)*n//k); fc=f0+(f1-f0)*i/(k-1)
        out[s]=bp(x[s],fc*0.6,fc*1.4)
    w=np.sin(np.pi*np.arange(n)/n)**1.5
    return out*w*1.4
def blip(f,dur=0.12,dec=0.05,harm=0.35,glide=0.0):
    n=int(SR*dur); t=np.arange(n)/SR; fr=f*(1+glide*t/dur)
    ph=2*np.pi*np.cumsum(fr)/SR
    x=np.sin(ph)+harm*np.sin(2*ph)+0.12*np.sin(4.0*ph)*np.exp(-t/0.015)  # woody partial on attack
    return x*env(n,0.002,dec)*0.9
def mix(parts,total):
    y=np.zeros(int(SR*total))
    for t0,x in parts:
        i=int(SR*t0); x=x[:max(0,len(y)-i)]; y[i:i+len(x)]+=x
    return y
def tail(x,rt=0.25,wet=0.18):  # tiny echo-room: 3 decaying taps
    y=x.copy()
    for d,g in [(0.021,0.5),(0.037,0.35),(0.061,0.22)]:
        i=int(SR*d); y[i:]+=wet*g*x[:-i]
    return y
N={'C4':261.63,'E5':659.26,'G5':783.99,'A5':880.0,'C6':1046.5,'D6':1174.7,'E6':1318.5,'G4':392.0,'E4':329.63}
S={}
# A: snap, then blip up a fourth (G5->C6): "resolved", upbeat punchline
S['A_short']=mix([(0,snap()),(0.055,blip(N['G5'],.10,.04)),(0.135,blip(N['C6'],.30,.09))],0.46)
S['A_long']=mix([(0,flap(.20)),(0.20,snap()),(0.255,blip(N['G5'],.12,.05)),(0.34,blip(N['C6'],.2,.08)),(0.50,blip(N['E6'],.9,.22))],1.45)
# B: flap swoosh into one pitched blip with falling glide ("pa-doink"): comic deflate
S['B_short']=mix([(0,flap(.11,1500,4200)),(0.085,snap(.06)),(0.10,blip(N['A5'],.32,.09,harm=.5,glide=-.35))],0.45)
S['B_long']=mix([(0,flap(.28,900,5000)),(0.27,snap(.06)),(0.285,blip(N['A5'],.5,.14,harm=.5,glide=-.30)),(0.62,blip(N['E5'],.75,.20,harm=.4))],1.45)
# C: double snap (ta-tak) then warm low-mid blip: dry, "senior dev" deadpan
S['C_short']=mix([(0,snap(.05)),(0.075,snap(.05,.8)),(0.17,blip(N['E5'],.30,.10,harm=.2))],0.48)
S['C_long']=mix([(0,snap(.05)),(0.09,snap(.05,.8)),(0.2,flap(.15,1000,3500)),(0.40,blip(N['E5'],.2,.07,harm=.2)),(0.55,blip(N['G5'],.2,.07,harm=.2)),(0.72,blip(N['E6']/2*1.0 if False else N['C6'],.7,.2,harm=.25))],1.45)
def lufs(path,pad=1.0):
    r=subprocess.run(['ffmpeg','-nostats','-i',path,'-af','apad=whole_dur=%s,ebur128=peak=true'%pad,'-f','null','-'],capture_output=True,text=True).stderr
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]); tp=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1]); return I,tp
def save(x,path):
    x=np.int16(np.clip(x,-1,1)*32767)
    with wave.open(path,'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(x.tobytes())
res={}
for k,x in S.items():
    x=tail(x); n=len(x); fade=int(SR*.012); x[-fade:]*=np.linspace(1,0,fade)
    x=x/np.max(np.abs(x))
    p=os.path.join(OUT,f'sting_{k}.wav'); g=1.0
    for _ in range(14):  # iterate gain with soft limiter (tanh) to hit -16 LUFS
        y=np.tanh(x*g*2)/np.tanh(2)*0.80
        save(y,p); I,tp=lufs(p)
        if abs(I+16)<0.25 and tp<=-1.0: break
        g*=10**((-16-I)/20*0.8)
    if tp>-1.0:  # transient-heavy: trade loudness for true-peak headroom
        y=y*10**((-1.0-tp)/20); save(y,p); I,tp=lufs(p)
    res[k]=(len(x)/SR,I,tp)
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-b:a','192k',p[:-4]+'.mp3'])
    print(k,'dur %.2f'%res[k][0],'LUFS %.1f'%I,'peak %.1f'%tp)

# Audio for the five extra title concepts. Run: uv run --with numpy python gen_more_audio.py
import os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gen_sting.py')).read()
exec(src.split("S={}")[0])
exec('def lufs'+src.split('def lufs')[1].split('res={}')[0])
def thump(f=105,dur=.09):
    n=int(SR*dur);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t*(1-.3*t/dur))*env(n,.002,.025)*.9
def crinkle(dur=.25):
    n=int(SR*dur);x=hp(rng.standard_normal(n),2500)
    am=np.abs(lp(rng.standard_normal(n),60));am/=am.max()+1e-9
    return x*am**2*np.sin(np.pi*np.arange(n)/n)*1.2
def click(g=1.0,f=1.0):   # split-flap / ratchet tick
    n=int(SR*.03);x=bp(rng.standard_normal(n),1500*f,7000)*env(n,.0004,.005)*2.0
    return (x+np.sin(2*np.pi*190*f*np.arange(n)/SR)*env(n,.0005,.008)*.5)*g
def key(g=1.0):           # keyboard clack
    n=int(SR*.05);x=bp(rng.standard_normal(n),800,3800)*env(n,.0006,.011)*2.2
    return (x+np.sin(2*np.pi*125*np.arange(n)/SR)*env(n,.001,.016)*.7)*g
def finish(name,parts,total):
    x=tail(mix(parts,total)); x=x/np.max(np.abs(x))
    path=os.path.join(OUT,'..',name); g=1.0
    for _ in range(14):
        y=np.tanh(x*g*2)/np.tanh(2)*0.80; save(y,path); I,tp=lufs(path,3.0)
        if abs(I+16)<0.25 and tp<=-1.0:break
        g*=10**((-16-I)/20*0.8)
    if tp>-1.0:
        y=y*10**((-1.0-tp)/20); save(y,path); I,tp=lufs(path,3.0)
    print(name,'LUFS %.1f TP %.1f'%(I,tp))
# 1 split-flap (2.8 s)
p=[]
for i in range(5):
    t0=0.45+0.06*i
    for k in range(3): p.append((t0+0.11*k+0.045,click(.55,1+.05*k)))
p+= [(0.75+0.045,click(.55)),(1.5+0.045,click(1.1,.9)),(1.58,blip(N['C6'],.45,.14,harm=.3))]
finish('title_flap_169.wav',p,2.8)
# 2 slider (2.8 s)
p=[(0.5,crinkle(.5)*.35)]+[(t,click(.6,.9)) for t in (0.62,0.75,0.88,1.0)]
p+=[(1.3,flap(.14,1200,4800)*.5),(1.44,snap(.07)*1.2),(1.44,thump()),(1.46,blip(N['G5'],.10,.04)),(1.54,blip(N['C6'],.42,.12))]
finish('title_slider_169.wav',p,2.8)
# 3 diff (2.8 s)
p=[(0.45,snap(.07)*1.2),(0.45,thump(120)),(0.5,click(.5,1.4)),
   (1.2,flap(.22,4800,900)*.6),(1.42,snap(.05,.8)*.7),(1.3,crinkle(.35)*.3),(1.6,click(.5,1.2)),
   (1.7,blip(N['G5'],.10,.04)),(1.78,blip(N['C6'],.45,.14))]
finish('title_diff_169.wav',p,2.8)
# 4 typing (2.8 s)
p=[(0.5+0.075*i,key(.8)) for i in range(7)]+[(1.2+0.115*j,key(1.0)) for j in range(6)]+[(1.95,blip(N['E6'],.55,.22,harm=.2))]
finish('title_type_169.wav',p,2.8)
# 5 lift (2.8 s)
p=[]
for t,f in ((0.5,'G5'),(0.9,'C6'),(1.3,'E6')): p+=[(t,snap(.05,.9)*.9),(t,thump(130,.06)*.7),(t+.04,blip(N[f],.30,.10))]
p+=[(1.5,crinkle(.3)*.3),(1.75,thump(150,.05)*.5)]
finish('title_lift_169.wav',p,2.8)

# ---- round 4
# flap2 (3.0 s)
p=[]
for i in range(4): p.append((0.35+0.05*i+0.045,click(.6,1+.04*i)))
for i in range(5):
    t2=1.05+0.06*i; p+=[(t2+0.045,click(.55)),(t2+0.155,click(.55,1.1))]
p+=[(1.35+0.045,click(.5,.8))]+[(t,click(.25,.7)) for t in (1.47,1.58,1.74,1.86)]
p+=[(1.95,thump(90,.12)),(1.95,click(1.3,.85)),(2.0,blip(N['G5'],.10,.04)),(2.08,blip(N['C6'],.40,.12))]
for j in range(5): p+=[(2.35+0.07*j+0.045,click(.4,.95)),(2.35+0.07*j+0.155,click(.4,1.05))]
finish('title_flap2_169.wav',p,3.0)
# diff2 (2.8 s)
p=[(0.45,snap(.07)*1.2),(0.45,thump(120)),(0.76,click(.5,1.3)),(0.80,click(.5,1.1)),
   (1.3,flap(.22,4800,900)*.6),(1.4,crinkle(.3)*.3),(1.52,snap(.05,.8)*.7),(1.7,click(.5,1.2)),
   (1.9,blip(N['G5'],.10,.04)),(1.98,blip(N['C6'],.45,.14))]
finish('title_diff2_169.wav',p,2.8)
# conflict (2.8 s)
p=[]
for i in range(5): p+=[(0.1+0.12*i,snap(.05,.9)*.8),(0.1+0.12*i+0.02,click(.5,1+.05*i))]
p+=[(1.0,crinkle(.5)*.2),(1.5,key(1.2)),(1.65,flap(.2,4500,900)*.5),(1.77,flap(.2,4500,900)*.5),(1.95,snap(.05,.8)*.8),
    (2.0,blip(N['G5'],.10,.04)),(2.08,blip(N['C6'],.42,.12))]
finish('title_conflict_169.wav',p,2.8)

# ---- round 5
def ding(t,hi='E6',lo='C6'):
    return [(t,blip(N[hi],.9,.28,harm=.15)),(t+.34,blip(N[lo],1.0,.34,harm=.15))]
# diff3 (3.0 s)
p=[(0.5,click(.6,1.2)),(0.6,snap(.07)*1.2),(0.6,thump(120)),(0.65,click(.5,1.3)),
   (1.0,click(.5,1.3)),(1.04,click(.5,1.1)),
   (1.5,flap(.22,4800,900)*.6),(1.58,crinkle(.3)*.3),(1.72,snap(.05,.8)*.7),(1.85,click(.5,1.2)),
   (2.05,blip(N['G5'],.10,.04)),(2.13,blip(N['C6'],.45,.14))]
finish('title_diff3_169.wav',p,3.0)
# flap3 (2.8 s)
p=[]
for i in range(5):
    t2=0.5+0.06*i; p+=[(t2+0.045,click(.6,1+.03*i)),(t2+0.155,click(.6,1.1))]
p+=[(1.15+0.1,click(.3,.8)),(1.5+0.1,click(.3,.85)),(1.8+0.07,click(.25,.9))]
p+=[(2.0,thump(90,.12)),(2.0,click(1.3,.85))]+[(2.0+0.03*i+0.02,click(.2,.9+.03*i)) for i in range(6)]
p+=[(2.05,blip(N['G5'],.10,.04)),(2.13,blip(N['C6'],.42,.12))]
finish('title_flap3_169.wav',p,2.8)
# kanban (3.0 s)
p=[(0.62,key(1.0)),(0.7,crinkle(.9)*.2),(1.25,click(.4,.9)),(1.4,click(.4,.8)),
   (1.75,snap(.07)*1.2),(1.75,thump(120)),(1.78,blip(N['G5'],.10,.04)),
   (2.0,flap(.22,4500,900)*.5),(2.1,flap(.22,4500,900)*.5),(2.45,snap(.05,.8)*.8),(2.48,blip(N['C6'],.42,.12))]
finish('title_kanban_169.wav',p,3.0)
# elevator (2.8 s)
def rumble(dur=.6):
    n=int(SR*dur);x=lp(rng.standard_normal(n),180)*np.sin(np.pi*np.arange(n)/n);return x*4.0
p=[(0.6,rumble(.6)*.35),(1.2,click(.8,.7))]+ding(1.2)+[(1.28,click(.4,1.1)),(1.75,flap(.25,4500,900)*.5),(2.0,snap(.05,.8)*.8)]
finish('title_elevator_169.wav',p,2.8)
# autocorrect (2.8 s)
p=[(0.15+0.07*i,key(.8)) for i in range(7)]+[(0.75,crinkle(.25)*.35),(1.1,blip(1760.0,.08,.025)),(1.12,click(.5,1.4)),
   (1.5,key(1.2)),(1.6,snap(.06)*1.1),(1.62,blip(N['G5'],.10,.04)),(1.7,blip(N['C6'],.45,.14))]
finish('title_autocorrect_169.wav',p,2.8)

# ---- round 6
# stamp (2.8 s): block lands at 0.95
p=[(0.55,crinkle(.35)*.15),(0.95,thump(75,.14)*1.3),(0.95,snap(.07)*1.2),(0.97,click(1.0,.7)),
   (1.1,crinkle(.3)*.25),(1.6,blip(N['G5'],.10,.04)),(1.68,blip(N['C6'],.45,.14))]
finish('title_stamp_169.wav',p,2.8)
# search (2.8 s)
p=[(0.3+0.1*i,key(.8)) for i in range(8)]+[(0.95,crinkle(.25)*.3),(1.15,snap(.05,.8)*.9),(1.2,click(.6,1.3)),(1.5,click(.5,1.0)),
   (1.75,key(1.3)),(1.95,flap(.22,4500,900)*.5),(2.25,snap(.06)*1.1),(2.27,blip(N['G5'],.10,.04)),(2.35,blip(N['C6'],.42,.12))]
finish('title_search_169.wav',p,2.8)
# findreplace (2.8 s)
p=[(0.2+0.07*i,key(.8)) for i in range(7)]+[(0.8,blip(1760.0,.08,.025)),(0.82,click(.5,1.4))]+[(1.0+0.08*i,key(.8)) for i in range(6)]+[(1.7,click(1.0,1.3)),(1.8,snap(.06)*1.1),(1.82,blip(N['G5'],.10,.04)),(1.9,blip(N['C6'],.45,.14))]
finish('title_findreplace_169.wav',p,2.8)

# ---- round 7
def squeak(dur=.14,f0=2400,f1=3400):
    n=int(SR*dur);x=bp(rng.standard_normal(n),f0,f1)*env(n,.01,.05)*2.2
    return x+np.sin(2*np.pi*(f0*.6)*np.arange(n)/SR)*env(n,.01,.06)*.12
# scrawl (2.8 s)
p=[(0.4,flap(.12,3500,800)*.4)]+[(0.45+0.07*i,squeak(.07,2500,3600)) for i in range(5)]
for i in range(6): p+=[(1.0+0.15*i,squeak(.13,2200+120*i,3200+100*i)),(1.0+0.15*i,thump(160,.04)*.35)]
p+=[(1.97,squeak(.1,2600,3800)),(2.07,thump(130,.06)*.6),(2.3,blip(N['G5'],.10,.04)),(2.38,blip(N['C6'],.42,.12))]
finish('title_scrawl_169.wav',p,2.8)
# sticker (2.8 s)
p=[(0.45,flap(.3,4500,900)*.6),(0.75,thump(85,.12)*1.2),(0.75,snap(.07)*1.2),(0.9,click(.6,.8)),(1.05,click(.4,.7)),
   (1.3,crinkle(.3)*.5),(1.4,click(.5,1.4)),(1.75,snap(.06)*1.1),(1.77,thump(120,.06)*.7),
   (2.15,crinkle(.25)*.4),(2.2,blip(N['G5'],.10,.04)),(2.28,blip(N['C6'],.40,.12))]
finish('title_sticker_169.wav',p,2.8)
# pump (2.8 s)
p=[]
for k in range(6): p+=[(0.5+0.3*k+0.02,flap(.14,3200,700)*.7),(0.5+0.3*k+0.17,click(.6,.8)),(0.5+0.3*k+0.2,flap(.12,1800,500)*.3)]
p+=[(2.0,thump(90,.12)),(2.0,snap(.07)),(2.05,blip(N['G5'],.10,.04)),(2.13,blip(N['C6'],.42,.12))]
finish('title_pump_169.wav',p,2.8)

# ---- round 8: eralash-style (original bouncy jingle, not the show's tune)
p=[(0.4,flap(.12,3500,800)*.4)]+[(0.45+0.07*i,squeak(.07,2500,3600)) for i in range(5)]
mel=['E5','G5','C6','G5','C6','E6']
for i in range(6): p+=[(1.0+0.15*i,squeak(.10,2200+120*i,3200+100*i)*.7),(1.0+0.15*i+0.02,blip(N[mel[i]],.16,.05,harm=.3)*1.1),(1.0+0.15*i,thump(170,.04)*.4)]
p+=[(2.0,thump(120,.1)),(2.02,blip(N['G5'],.10,.04)),(2.08,blip(N['C6'],.14,.04,harm=.3)),(2.16,blip(N['E6'],.50,.14,harm=.3))]
finish('title_eralash_169.wav',p,2.8)

# ---- round 9: eralash IT
p=[(0.4,flap(.12,3500,800)*.4)]+[(0.45+0.07*i,squeak(.07,2500,3600)) for i in range(5)]
mel=['E5','G5','C6','G5','C6','E6']
for i in range(6): p+=[(1.0+0.15*i,squeak(.10,2200+120*i,3200+100*i)*.7),(1.0+0.15*i+0.02,blip(N[mel[i]],.16,.05,harm=.3)*1.1),(1.0+0.15*i,thump(170,.04)*.4)]
p+=[(2.0,thump(120,.1))]+[(2.05+0.08*k,key(1.1)) for k in range(4)]+[(2.4,blip(N['G5'],.10,.04)),(2.46,blip(N['C6'],.14,.04,harm=.3)),(2.54,blip(N['E6'],.30,.10,harm=.3))]
p=[(t*0.62,x) for t,x in p]
finish('title_eralash_it_169.wav',p,1.8)

# ---- round 10: IT variants (same audio, new names)
import shutil
for n in ('term','postit','lid','mug','badge'):
    shutil.copy(os.path.join(OUT,'..','title_eralash_it_169.wav'),os.path.join(OUT,'..','title_it_%s_169.wav'%n))

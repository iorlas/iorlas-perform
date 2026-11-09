# Audio for the "label" title (2.8 s). Run: uv run --with numpy python gen_label_audio.py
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
total=2.8
parts=[(0.0,snap(.05,.8)*.7),                        # card cut in
       (0.55,snap(.07)*1.3),(0.55,thump()),          # label slapped on
       (0.60,blip(N['G5'],.10,.04)),(0.68,blip(N['C6'],.40,.12)),   # "senior" achieved
       (1.40,crinkle(.25)*.55),                      # corner starts to peel
       (1.95,snap(.04,.7)*.8),(1.95,thump(130,.06)*.5)]   # pressed back down
x=tail(mix(parts,total)); x=x/np.max(np.abs(x))
path=os.path.join(OUT,'..','title_label_169.wav'); g=1.0
for _ in range(14):
    y=np.tanh(x*g*2)/np.tanh(2)*0.80; save(y,path); I,tp=lufs(path,3.0)
    if abs(I+16)<0.25 and tp<=-1.0:break
    g*=10**((-16-I)/20*0.8)
if tp>-1.0:
    y=y*10**((-1.0-tp)/20); save(y,path); I,tp=lufs(path,3.0)
print('label audio LUFS %.1f TP %.1f'%(I,tp))

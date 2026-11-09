# Audio for animated 16:9 title (3.0 s). Run: uv run --with numpy python gen_title_audio.py
import re,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gen_sting.py')).read()
exec(src.split("S={}")[0])   # reuse synth helpers + N notes
exec('def lufs'+src.split('def lufs')[1].split('res={}')[0])   # lufs() + save()
total=3.0
parts=[(0.0,snap(.07)*1.2),                      # plate slams in
       (0.20,flap(.28,900,4800)),                # Vadik rises behind it
       (0.55,snap(.04,.7)*0.7),(0.60,snap(.04,.6)*0.6),  # hands grab the rim: tk-tk
       # 0.95-1.85 free for the voice line
       (1.97,snap(.05,.6)*0.8),                  # grip slips
       (2.02,blip(N['A5'],.50,.15,harm=.5,glide=-.55)),  # falling blip
       (2.02,flap(.35,5000,900)*0.8),            # whoosh down
       (2.42,snap(.07)*1.0),                     # plate wobbles back
       (2.50,blip(N['C6'],.40,.12,harm=.3))]     # resolved button
x=tail(mix(parts,total)); x=x/np.max(np.abs(x))
path=os.path.join(OUT,'..','title_anim_169.wav'); g=1.0
for _ in range(14):
    y=np.tanh(x*g*2)/np.tanh(2)*0.80; save(y,path); I,tp=lufs(path,3.0)
    if abs(I+16)<0.25 and tp<=-1.0:break
    g*=10**((-16-I)/20*0.8)
if tp>-1.0:
    y=y*10**((-1.0-tp)/20); save(y,path); I,tp=lufs(path,3.0)
print('title audio LUFS %.1f TP %.1f'%(I,tp))

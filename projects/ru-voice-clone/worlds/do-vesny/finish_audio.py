"""Original procedural atmosphere, no recordings/music, same duration/timeline."""
from pathlib import Path
import sys,json,shutil
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt
P=Path(__file__).resolve().parent
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import master
p=P/'renders/01-do-vesny.wav';raw=P/'renders/01-do-vesny-dialogue.wav'
if not raw.exists():shutil.copyfile(p,raw)
x,sr=sf.read(raw,dtype='float32');n=len(x);t=np.arange(n)/sr;rng=np.random.default_rng(93)
entries=json.loads((P/'renders/01-do-vesny.timeline.json').read_text());scenes=[]
for e in entries:
 if e.get('scene') and e['scene'] not in [a[0] for a in scenes]:scenes.append((e['scene'],e['start']))
wind=sosfilt(butter(3,[90,1100],btype='bandpass',fs=sr,output='sos'),rng.normal(0,1,n));wind=wind/(np.std(wind)+1e-9)
# Hand-authored tension envelope: cold pressure rises; the refuge quiets it abruptly.
refuge=next(at for name,at in scenes if name=='Комната')
env=np.interp(t,[0,35,75,120,refuge-.3,refuge+.5,t[-1]],[.002,.003,.004,.006,.006,.0006,.0005])
bed=wind*env*(.72+.2*np.sin(t*.53)+.08*np.sin(t*1.39))
bed+=np.sin(2*np.pi*46*t+np.sin(t*.14)*.2)*env*.32
# The warm cell retains a tiny mechanical/air hum, not a reassuring musical resolution.
warm=np.clip((t-refuge)/1.2,0,1);bed+=warm*.0012*np.sin(2*np.pi*58*t)
# An anticipatory low pressure change precedes the exterior-wall knock.
knock=next(e['start'] for e in entries if e.get('sfx')=='door_knock');dt=t-(knock-1.1)
bed+=np.where((dt>=0)&(dt<1.1),.004*np.sin(2*np.pi*78*t)*np.clip(dt/1.1,0,1),0)
fade=np.minimum(1,t/1.0)*np.minimum(1,np.maximum(0,(t[-1]-t)/.5));bed*=fade
sf.write(P/'renders/atmosphere-original.wav',bed,sr,subtype='PCM_16')
y,before,after,peak=master.normalize(x+bed.astype(np.float32),sr,target=-14,ceiling_db=-1)
sf.write(p,y,sr,subtype='PCM_16')
report={'duration_s':n/sr,'LUFS_before':before,'LUFS_after':after,'true_peak_dbTP':peak,'atmosphere':'Original deterministic filtered noise, low oscillators and authored envelope. No borrowed music or recordings.','TTS':'Fish Drama3 with existing local character references; publishing/licence review is separate from this local test.'}
(P/'renders/audio-master.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))

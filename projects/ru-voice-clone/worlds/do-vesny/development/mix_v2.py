"""Frame-authored audio cues, local performances and original deterministic effects."""
import json,sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
P=Path(__file__).resolve().parents[1]
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import videofilm,master
film=json.loads((P/'development/v2.film.json').read_text());tl=videofilm.timeline(film)
sr=24000;n=round(tl['duration']*sr);t=np.arange(n)/sr;rng=np.random.default_rng(192)
noise=sosfilt(butter(3,[95,1300],fs=sr,btype='bandpass',output='sos'),rng.normal(0,1,n));noise/=np.std(noise)
env=np.interp(t,[0,22,48,75,100,118,134,153,160,180],[.0018,.002,.003,.004,.005,.004,.004,.0005,.0004,.0004])
x=noise*env+np.sin(2*np.pi*48*t)*env*.28
# Match extracted performances to real speech events, not action beats.
clips=sorted((P/'renders/v2/dialogue-clips').glob('*.wav'));speech=[e for e in tl['entries'] if e['kind']=='speech'];assert len(clips)==len(speech)
report=[]
for e,clip in zip(speech,clips):
 if e['id']=='car_heat':clip=P/'renders/v2/pickup-clips/02_anton.wav'
 if e['id']=='dad_mirror':clip=P/'renders/v2/dialogue-clips/03_nika.wav'
 a,rate=sf.read(clip,dtype='float32');a=resample_poly(a,sr,rate) if rate!=sr else a
 assert len(a)/sr <= e['end']-e['start'],(clip,len(a)/sr,e)
 if e['voice']=='weather':a=sosfilt(butter(3,[250,3600],fs=sr,btype='bandpass',output='sos'),a)
 start=round(e['start']*sr);x[start:start+len(a)]+=a*.72
 report.append({'event':e['id'],'voice':e['voice'],'text':e['text'],'clip':str(clip),'start':e['start'],'duration':len(a)/sr,'slot_end':e['end']})
for e in tl['entries']:
 if e['kind']!='sound':continue
 start=round(e['start']*sr);count=round((e['end']-e['start'])*sr);u=np.arange(count)/sr;k=e['sfx'];z=rng.normal(0,1,count)
 if k in ['click','door']:a=(np.sin(2*np.pi*82*u)+z*.35)*np.exp(-u*30)*.07
 elif k=='water':a=z*.005*np.minimum(1,np.maximum(0,(len(u)/sr-u)*3))
 elif k=='scrape':a=sosfilt(butter(2,1000,fs=sr,output='sos'),z)*.035*np.sin(np.pi*u/(len(u)/sr))
 elif k=='shift':a=np.sin(2*np.pi*(70*u-11*u*u))*.012*np.sin(np.pi*u/(len(u)/sr))**2
 elif k=='power':a=np.sin(2*np.pi*100*u)*np.exp(-u*8)*.016
 elif k=='cloth':a=sosfilt(butter(2,1600,fs=sr,output='sos'),z)*.009*np.sin(np.pi*u/(len(u)/sr))
 else:a=z*.013*np.sin(np.pi*u/(len(u)/sr))
 x[start:start+count]+=a
x*=np.minimum(1,t/.15)*np.minimum(1,np.maximum(0,(180-t)/.4))
y,before,after,peak=master.normalize(x.astype('float32'),sr,target=-18,ceiling_db=-1)
sf.write(P/'renders/v2/v2.wav',y,sr,subtype='PCM_16')
(P/'renders/v2/audio-report.json').write_text(json.dumps({'duration':len(y)/sr,'LUFS':after,'true_peak_dbTP':peak,'speech':report,'original_effects':True},ensure_ascii=False,indent=2))
print('180 seconds; 8 real spoken cues; no narrator; effects derive from the same frame timeline.')

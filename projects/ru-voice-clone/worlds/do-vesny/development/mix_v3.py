"""V3 mix: narration and conversation remain foreground; audible room/wind survives gaps."""
import json,math,sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
P=Path(__file__).resolve().parents[1];sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import videofilm,master,scenario
source=json.loads((P/'development/v3.film.json').read_text());tl=videofilm.timeline(source)
plan=json.loads((P/'development/v3-speech-plan.json').read_text())['speech']
render=[e for e in json.loads((P/'renders/v3/dialogue.timeline.json').read_text()) if 'turn' in e]
assert len(render)==len(plan)
sr=24000;n=180*sr;t=np.arange(n)/sr;rng=np.random.default_rng(310)
noise=sosfilt(butter(3,[95,1250],fs=sr,btype='bandpass',output='sos'),rng.normal(0,1,n));noise/=np.std(noise)
env=np.interp(t,[0,24,50,78,108,123,138,157,162,180],[.004,.006,.008,.012,.012,.008,.009,.002,.0018,.0015])
speech_track=np.zeros(n);duck=np.ones(n);rows=[]
for row,e in zip(plan,render):
 assert e['voice']==row['voice'] and scenario.spoken(e['text'])==row['text'],(row,e)
 clip=P/f"renders/v3/clips/{e['turn']:02d}_{e['voice']}.wav"
 a,rate=sf.read(clip,dtype='float32');a=resample_poly(a,sr,rate) if rate!=sr else a
 assert len(a)/sr<=row['slot_end']-row['start']+.02,(row,len(a)/sr)
 start=round(row['start']*sr);speech_track[start:start+len(a)]+=a*.8
 lo=max(0,start-sr//8);hi=min(n,start+len(a)+sr//5);duck[lo:hi]=.45
 rows.append({**row,'clip':str(clip),'duration':len(a)/sr})
# Smooth the duck envelope; no pumping at every syllable.
win=np.ones(sr//8)/(sr//8);duck=np.convolve(duck,win,mode='same')
bed=(noise*env+np.sin(2*np.pi*48*t)*env*.17)*duck
for e in tl['entries']:
 if e['kind']!='sound':continue
 at=round(e['start']*sr);count=round((e['end']-e['start'])*sr);u=np.arange(count)/sr;z=rng.normal(0,1,count);k=e['sfx']
 if k=='door':a=(np.sin(2*np.pi*85*u)+z*.2)*np.exp(-u*22)*.08
 elif k=='power':a=np.sin(2*np.pi*100*u)*np.exp(-u*8)*.025
 elif k=='shift':a=np.sin(2*np.pi*(70*u-11*u*u))*.018*np.sin(np.pi*u/(len(u)/sr))**2
 else:a=sosfilt(butter(2,1600,fs=sr,output='sos'),z)*.014*np.sin(np.pi*u/(len(u)/sr))
 bed[at:at+count]+=a
fade=np.minimum(1,t/.15)*np.minimum(1,np.maximum(0,(180-t)/.45));x=(speech_track+bed)*fade
y,before,after,peak=master.normalize(x.astype('float32'),sr,target=-16,ceiling_db=-1.3)
sf.write(P/'renders/v3/v3.wav',y,sr,subtype='PCM_16')
intervals=sorted((r['start'],r['start']+r['duration']) for r in rows);gaps=[];edge=0
for a,b in intervals:
 if a>edge:gaps.append({'start':edge,'end':a,'duration':a-edge})
 edge=max(edge,b)
if edge<180:gaps.append({'start':edge,'end':180,'duration':180-edge})
report={'duration':180,'speech_seconds':sum(r['duration'] for r in rows),'speech_cues':len(rows),'narrator_cues':sum(r['voice']=='narrator' for r in rows),'longest_no_speech_seconds':max(g['duration'] for g in gaps),'no_speech_intervals':gaps,'LUFS':after,'true_peak_dbTP':peak,'speech':rows,'sound':'Original procedural wind, room pressure, creaks and synchronous door/power/space/cloth cues; ducked under speech.'}
(P/'renders/v3/audio-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k not in ['speech','no_speech_intervals']},ensure_ascii=False,indent=2))

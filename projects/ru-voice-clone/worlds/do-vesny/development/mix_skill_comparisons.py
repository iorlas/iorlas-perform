# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "soundfile", "scipy", "pyloudnorm"]
# ///
"""Same picture/timing/performers; independent narrator edits, honest minimal-edit control."""
import json,sys,subprocess,math
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
WORLD=Path(__file__).resolve().parents[1]
ROOT=WORLD/'comparisons/2026-11-09'
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import master,videosubs
original=json.loads((WORLD/'development/v3-speech-plan.json').read_text())['speech']
render=[e for e in json.loads((WORLD/'renders/v3/dialogue.timeline.json').read_text()) if 'turn' in e]
def stamp(t):
    cs=round(t*100);return f'{cs//360000}:{cs//6000%60:02d}:{cs//100%60:02d}.{cs%100:02d}'
sr=24000;n=180*sr;t=np.arange(n)/sr
for name in ['writing-clearly','redaktura','humanizer-ru']:
    folder=ROOT/name;plan=json.loads((folder/'plan.json').read_text())['speech']
    speech=np.zeros(n);duck=np.ones(n);report=[];changed=0
    for row,base,old in zip(plan,original,render,strict=True):
        clip=WORLD/f'renders/v3/clips/{old["turn"]:02d}_{old["voice"]}.wav'
        if row['text']!=base['text']:
            changed+=1;clip=folder/f'clips/{changed:02d}_narrator.wav'
        a,rate=sf.read(clip,dtype='float32');a=resample_poly(a,sr,rate) if rate!=sr else a
        duration=len(a)/sr;limit=row['slot_end']-row['start']-.03;tempo=1
        if duration>limit:
            tempo=duration/limit
            if tempo>1.10:raise ValueError(f'{name} {row["id"]}: {duration:.2f}s > {limit:.2f}s; rephrase/re-record instead of squeezing it')
            fit=folder/(row['id']+'.fitted.wav')
            subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(clip),'-af',f'atempo={tempo}','-ar',str(sr),str(fit)],check=True)
            a,rate=sf.read(fit,dtype='float32');duration=len(a)/sr
        at=round(row['start']*sr);speech[at:at+len(a)]+=a*.8
        duck[max(0,at-sr//8):min(n,at+len(a)+sr//5)]=.45
        report.append({**row,'start':row['start'],'end':row['start']+duration,'duration':duration,'clip':str(clip),'tempo_fit':tempo})
    rng=np.random.default_rng(310)
    noise=sosfilt(butter(3,[95,1250],fs=sr,btype='bandpass',output='sos'),rng.normal(0,1,n));noise/=np.std(noise)
    env=np.interp(t,[0,24,50,78,108,123,138,157,162,180],[.004,.006,.008,.012,.012,.008,.009,.002,.0018,.0015])
    duck=np.convolve(duck,np.ones(sr//8)/(sr//8),mode='same')
    bed=(noise*env+np.sin(2*np.pi*48*t)*env*.17)*duck
    for when,kind,dur in [(24,'power',.8),(50,'door',.5),(69,'door',.5),(122,'shift',1.6),(155,'cloth',.5)]:
        at=round(when*sr);count=round(dur*sr);u=np.arange(count)/sr;z=rng.normal(0,1,count)
        if kind=='door':a=(np.sin(2*np.pi*85*u)+z*.2)*np.exp(-u*22)*.08
        elif kind=='power':a=np.sin(2*np.pi*100*u)*np.exp(-u*8)*.025
        elif kind=='shift':a=np.sin(2*np.pi*(70*u-11*u*u))*.018*np.sin(np.pi*u/dur)**2
        else:a=sosfilt(butter(2,1600,fs=sr,output='sos'),z)*.014*np.sin(np.pi*u/dur)
        bed[at:at+count]+=a
    fade=np.minimum(1,t/.15)*np.minimum(1,np.maximum(0,(180-t)/.45))
    y,before,after,peak=master.normalize(((speech+bed)*fade).astype('float32'),sr,target=-16,ceiling_db=-1.3)
    sf.write(folder/'mix.wav',y,sr,subtype='PCM_16')
    captions=videosubs.captions(report,report,0,25)
    header='[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Film,Arial,43,&H00E6F4FA,&H00E6F4FA,&H00352C1C,&H00000000,-1,0,0,0,100,100,0,0,1,2,0,2,180,180,605,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n'
    lines=[]
    for c in captions:
        text=' '.join(w['w'] for w in c['words']).replace('{','').replace('}','')
        lines.append(f'Dialogue: 0,{stamp(c["t0"])},{stamp(c["t1"])},Film,,0,0,0,,{text}')
    (folder/'captions.ass').write_text(header+'\n'.join(lines)+'\n')
    (folder/'audio-report.json').write_text(json.dumps({'duration':180,'changed_cues':changed,'speech_seconds':sum(x['duration'] for x in report),'LUFS':after,'true_peak':peak,'speech':report},ensure_ascii=False,indent=2)+'\n')
    print(name,changed,'changed cues',after,'LUFS',flush=True)

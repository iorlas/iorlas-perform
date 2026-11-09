"""Create a 30-second independent-world scenario, design and optional local scratch speech.

python build_substrate.py --out /tmp/substrate --speech
The macOS Milena voice is scratch audio, not a cloned performance.
"""
import argparse
import json
import math
import struct
import subprocess
import wave
from pathlib import Path

LINES=[('anna','Борис, чай уже готов.'),('boris','Спасибо. Только не открывай дверь.'),('anna','Это просто сквозняк.'),('boris','А часы опять спешат.'),('anna','Они стоят со вчера.'),('boris','Тогда почему погас свет?'),('anna','Сейчас зажгу свечу.'),('boris','Кружку я всё ещё держу.'),('anna','Поставь её на стол.'),('boris','Сначала убедимся, что дверь закрыта.')]


def build(out,speech=False):
    out.mkdir(parents=True,exist_ok=True);audio=[0]*480000;entries=[]
    script=['# Чай после работы','','## Cast','','| voice | who |','|---|---|','| anna | Анна, хозяйка кухни |','| boris | Борис, её коллега |','','## Кухня после работы','']
    for i,(voice,line) in enumerate(LINES):
        if i in [2,5]:script.append('- {sfx '+('door_slam' if i==2 else 'switch')+'}')
        script.append(f'- {voice}: {line}')
        entries.append({'turn':i+1,'voice':voice,'text':line,'scene':'Кухня после работы','start':i*3,'end':(i+1)*3})
        if speech:
            aiff=out/f'line_{i}.aiff';wav=out/f'line_{i}.wav'
            subprocess.run(['say','-v','Milena','-r','180' if voice=='anna' else '160','-o',str(aiff),line],check=True)
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(aiff),'-ar','16000','-ac','1','-c:a','pcm_s16le',str(wav)],check=True)
            with wave.open(str(wav),'rb') as w:data=list(struct.unpack('<'+'h'*w.getnframes(),w.readframes(w.getnframes())))
            if len(data)>40000:
                ratio=len(data)/40000;subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-af',f'atempo={ratio}','-ar','16000',str(out/'fit.wav')],check=True)
                with wave.open(str(out/'fit.wav'),'rb') as w:data=list(struct.unpack('<'+'h'*w.getnframes(),w.readframes(w.getnframes())))
            start=i*48000+3200
            for j,v in enumerate(data[:40000]):audio[start+j]+=v
        else:
            for j in range(3200,32000):audio[i*48000+j]=round(1800*math.sin(j*.09)*(.5+.5*math.sin(j*.001)))
    for t,name in [(6,'door_slam'),(15,'switch')]:
        entries.append({'sfx':name,'start':t,'end':t+.2})
        for j in range(3200):audio[t*16000+j]+=round(11000*math.sin(j*(.035 if name=='door_slam' else .24))*math.exp(-j/600))
    entries.sort(key=lambda e:(e['start'],0 if 'sfx' in e else 1));beats={e['turn']:i+1 for i,e in enumerate(entries) if 'turn' in e};fx={e['sfx']:i+1 for i,e in enumerate(entries) if 'sfx' in e}
    profile=json.loads((Path(__file__).resolve().parents[3]/'video/formats/shorts-1080x1920.json').read_text())
    profile['id']='substrate-portrait-30s';profile['gates']['total_target_s']=[30,35]
    (out/'portrait-30s.json').write_text(json.dumps(profile,indent=2))
    # Timeline turn numbers index every scenario item, including headings and effects.
    for entry in entries:
        if 'turn' in entry:
            n=entry['turn'];entry['turn']=n+1+int(n>=3)+int(n>=6)
    (out/'scenario.md').write_text('\n'.join(script)+'\n');(out/'timeline.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
    with wave.open(str(out/'proof.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(struct.pack('<'+'h'*len(audio),*[max(-32768,min(32767,v)) for v in audio]))
    design={'schema':'scene-design/2','world':{'world_id':'after-work','default_style':'real','worlds':{'after-work':{'default_style':'real'}}},'stage':{'H':500,'floor':620},
     'cast':{'anna':{'id':'anna','rig':'proto@0.1.0','char':{'look':'paper','body':'adult_f','hairStyle':'long','hair':'#594333','top':'#936e87','pants':'#394556','hands':'fingers'},'pose':'sit','expr':'neutral'},
             'boris':{'id':'boris','rig':'proto@0.1.0','char':{'look':'paper','body':'adult_m','height':.95,'glasses':'round','hair':'#4d3a28','top':'#4f7b78'},'pose':'stand','expr':'neutral'}},
     'sets':{'kitchen':{'shell':'corridor','palette':{'wall':'#e1d9c8','floor':'#b0ac9c'},'light':'day',
       'characters':{'anna':{'seated_on':'seat','pose':'sit'},'boris':{'slot':'right'}},
       'objects':[{'id':'seat','registry':'chair','place_m':{'x':2.1},'from':'invented'},
          {'id':'cup','registry':'mug','place_m':{'x':3.3,'on':'console'},'from':'invented'},
          {'id':'phone','registry':'phone','place_m':{'x':3.9,'on':'console'},'from':'invented'},
          {'id':'clock','registry':'clock','place_m':{'x':4.7},'clock':'18:40','from':'invented'}]}},
     'screens':{'message':{'kind':'bar','from':0,'to':1,'dur':18,'label':'Connecting'}},'scenes':{}}
    shots=[]
    for i,(voice,_) in enumerate(LINES):
        cast=[{'id':voice,'gaze':{'target':'boris' if voice=='anna' else 'anna'}}]
        if voice=='boris':cast[0]['pose_override']={'R':{'h':[.8,2.7 if i<7 else 1.9],'abs':0}}
        shot={'id':f'proof.{i+1}','beats':[beats[i+1]],'lead':0,'frame':'medium','focus':voice,'cast':cast}
        if i==0:shot.update(cast=['anna','boris'],subjects=['anna','boris'],frame='wide',move='push')
        if i==1:shot.update(move='push',prop_state={'cup':{'owner':'boris:R'},'phone':{'state':'lit','screen':'message'}})
        if i==2:shot.update(beats=[fx['door_slam'],beats[3]],frame='insert',focus='door',subjects=['door'],cast=[],prop_state={'door':'open'},move='snap')
        if i==3:shot.update(frame='medium_close')
        if i==4:shot.update(move='drift')
        if i==5:shot.update(beats=[fx['switch'],beats[6]],light='night')
        if i>=6:shot['light']={'state':'point_source','source':{'prop':'candle','anchor':'flame','radius_m':1.5}}
        if i==6:shot['prop_state']={'candle':'lit'}
        if i==7:shot.update(frame='insert',focus='cup',subjects=['cup'])
        if i==8:shot['prop_state']={'cup':{'owner':None,'state':'empty','location':{'on':'console','dx_m':-.5}},'clock':{'clock':'18:41'}}
        if i==9:shot.update(move='pull',prop_state={'door':'shut'})
        shots.append(shot)
    design['scenes']={'Кухня после работы':{'set':'kitchen','shots':shots,'cues':[
      {'beat':beats[4],'actor':'boris','expr':'worried'},{'beat':beats[7],'actor':'anna','expr':'glad'}],
      'sync':[{'beat':fx['door_slam'],'sfx':'door_slam','picture':{'type':'prop_state','prop':'door','state':'open'}},
              {'beat':fx['switch'],'sfx':'switch','picture':{'type':'cut','shot':'proof.6'}}]}}
    (out/'scenario.design.json').write_text(json.dumps(design,ensure_ascii=False,indent=2))
    return out

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);p.add_argument('--speech',action='store_true');a=p.parse_args();print(build(a.out,a.speech))

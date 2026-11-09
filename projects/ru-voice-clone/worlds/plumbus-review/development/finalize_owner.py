"""Assemble full owner video, using authored text and independently aligned word timings."""
import json,re,subprocess,difflib,sys
sys.path.insert(0,"/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts")
import videocaptionlayer,videosubs
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'renders/v2';VIDEO=OUT/'video'
data=json.loads((OUT/'aligned.json').read_text());manifest=json.loads((VIDEO/'manifest.json').read_text())
def norm(w):return re.sub(r'[^а-яa-z0-9]','',w.lower().replace('ё','е'))
def stamp(t):
    c=round(t*100);return f'{c//360000}:{c//6000%60:02d}:{c//100%60:02d}.{c%100:02d}'
header='[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Owner,Arial,32,&H00E6F4FA,&H00E6F4FA,&H00352C1C,&H00000000,-1,0,0,0,100,100,0,0,1,1.7,0,2,80,80,35,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n'
captions=[];lines=[]
for row in data['turns']:
    words=row['text'].split();heard=row['aligned_words'];mapping={}
    seq=difflib.SequenceMatcher(None,[norm(w) for w in words],[norm(w['word']) for w in heard],autojunk=False)
    for block in seq.get_matching_blocks():
        for j in range(block.size):mapping[block.a+j]=heard[block.b+j]
    at=row['start'];stamps=[]
    for i,w in enumerate(words):
        if i in mapping:a,b=mapping[i]['start'],mapping[i]['end']
        else:
            nxt=next((mapping[j]['start'] for j in range(i+1,len(words)) if j in mapping),row['end'])
            a=at;b=min(nxt,a+max(.06,(nxt-a)/max(1,next((j-i for j in range(i+1,len(words)) if j in mapping),len(words)-i))))
        a=max(at,min(a,row['end']));b=max(a,min(b,row['end']));stamps.append((w,a,b));at=b
    chunk=[]
    def save():
        if not chunk:return
        text=' '.join(w for w,a,b in chunk).replace('{','').replace('}','');start,end=chunk[0][1],max(chunk[-1][2],chunk[0][1]+.5)
        end=min(end,row['end']);captions.append({'text':text,'start':start,'end':end})
        lines.append(f'Dialogue: 0,{stamp(start)},{stamp(end)},Owner,,0,0,0,,{text}')
    pos=0
    for phrase in videosubs.chunks(row['text'],48):
        chunk=stamps[pos:pos+len(phrase)];save();pos+=len(phrase)
    assert pos==len(stamps)
(OUT/'captions.ass').write_text(header+'\n'.join(lines)+'\n')
(OUT/'captions.json').write_text(json.dumps(captions,ensure_ascii=False,indent=2)+'\n')
band=videocaptionlayer.render(captions,OUT/'caption-band.mov',1280,manifest['scenes'][-1]['f1'],font=32,height=90)
files=[]
for item in manifest['scenes']:
    r=json.loads((Path(item['scene'])/'render-result.json').read_text());files.append(r['file'])
(VIDEO/'concat.txt').write_text('\n'.join("file '"+f+"'" for f in files)+'\n')
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(VIDEO/'concat.txt'),'-c:v','copy','-an',str(VIDEO/'picture.mp4')],check=True)
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(VIDEO/'picture.mp4'),'-i',str(OUT/'owner.wav'),'-i',str(band),'-filter_complex','[0:v][2:v]overlay=0:630:format=yuv420[v]','-map','[v]','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','192k','-af','apad','-t',str(manifest['duration']),'-movflags','+faststart',str(OUT/'plumbus-owner.mp4')],check=True)
print(json.dumps({'file':str(OUT/'plumbus-owner.mp4'),'seconds':manifest['duration'],'captions':len(captions),'speech_problems':[r['turn'] for r in data['turns'] if r['problem']]}))

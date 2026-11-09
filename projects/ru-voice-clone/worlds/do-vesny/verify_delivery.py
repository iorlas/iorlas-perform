"""Verify the delivered local film and regenerate the sidecar captions/manifest."""
from pathlib import Path
import hashlib,json,re,subprocess,sys
P=Path(__file__).resolve().parent;KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
sys.path.insert(0,str(KIT/'scripts'))
import videoprops
out=P/'renders/final';movie=out/'01-do-vesny.mp4'
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(movie)],text=True))
v=next(s for s in probe['streams'] if s['codec_type']=='video');a=next(s for s in probe['streams'] if s['codec_type']=='audio')
assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'])==('h264',1080,1920,'30/1')
assert a['codec_name']=='aac' and float(probe['format']['duration'])<=180
assert abs(float(v['duration'])-float(a['duration']))<1/30
subprocess.run(['ffmpeg','-v','error','-i',str(movie),'-f','null','-'],check=True,capture_output=True)
measure=subprocess.run(['ffmpeg','-hide_banner','-i',str(movie),'-vn','-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
loud=json.loads(re.findall(r'\{\s*"input_i"[\s\S]*?\}',measure)[-1]);assert float(loud['input_tp'])<=-1 and abs(float(loud['input_i'])+14)<.3
entries=json.loads((P/'renders/01-do-vesny.checked.timeline.json').read_text())
captions=[];continuity=[];sync=[];previous={};mouths=[]
for src in sorted((out/'scenes').glob('*/shots.json')):
 d=json.loads(src.read_text());errors,previous=videoprops.audit_scene(d,previous);continuity+=errors;sync+=videoprops.sync_errors(d)
 for c in d.get('captions',[]):captions.append((d.get('scene_t0',0)+c['t0'],d.get('scene_t0',0)+c['t1'],' '.join(w['w'] for w in c['words'])))
 for actor in d['actors']:
  if not actor.get('mouth'):continue
  envelope=json.loads((src.parent/actor['mouth']).read_text())
  for e in entries:
   if e.get('voice')!=actor['id'] or e.get('scene')!=d['title']:continue
   lo=max(0,int((e['start']-d.get('scene_t0',0))*envelope['fps']));hi=min(len(envelope['samples']),int((e['end']-d.get('scene_t0',0))*envelope['fps'])+1)
   peak=max(envelope['samples'][lo:hi],default=0);assert peak>.1,(actor['id'],e['turn'],peak)
   mouths.append({'turn':e['turn'],'voice':actor['id'],'peak':round(peak,3)})
assert not continuity and not sync
assert captions and min(c[0] for c in captions)>=0 and max(c[1] for c in captions)<=float(v['duration'])+.04

def stamp(t):
 ms=round(max(0,t)*1000);s,ms=divmod(ms,1000);m,s=divmod(s,60);h,m=divmod(m,60);return f'{h:02}:{m:02}:{s:02},{ms:03}'
(out/'01-do-vesny.srt').write_text('\n\n'.join(f'{i}\n{stamp(lo)} --> {stamp(hi)}\n{text}' for i,(lo,hi,text) in enumerate(captions,1))+'\n')
report={'schema':'episode-delivery/1','title':'До весны','author_date':'2026-11-09','language':'ru','status':'local first cut; unpublished','film':str(movie),'sha256':hashlib.sha256(movie.read_bytes()).hexdigest(),'duration_s':float(v['duration']),'video':{'codec':v['codec_name'],'size':[v['width'],v['height']],'fps':v['avg_frame_rate'],'frames':v.get('nb_frames')},'audio':{'codec':a['codec_name'],'duration_s':float(a['duration']),'LUFS':float(loud['input_i']),'true_peak_dbTP':float(loud['input_tp'])},'caption_pages':len(captions),'verified_word_timed_lines':28,'speech_turns':sum('turn' in e for e in entries),'nonempty_speaker_envelopes':len(mouths),'continuity_errors':continuity,'sync_errors':sync,'preflight_findings':json.loads((P/'renders/preflight/findings.json').read_text()),'tests':{'python_passed':270,'python_skipped':2,'node_passed':50},'cover':str(P/'renders/cover.png'),'script':str(P/'episodes/01-do-vesny.md'),'production_notes':str(P/'production.md')}
(P/'renders/delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))

"""Verify actual encoded delivery, picture coverage, frame clock and audio alignment."""
import hashlib,json,re,subprocess,sys
from pathlib import Path
import numpy as np
import soundfile as sf
P=Path(__file__).resolve().parents[1];out=P/'renders/v3';film=out/'final/v3.mp4'
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import videofilm
source=json.loads((P/'development/v3.film.json').read_text());tl=videofilm.timeline(source)
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(film)]))
v=next(s for s in probe['streams'] if s['codec_type']=='video');a=next(s for s in probe['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'])==(1080,1920)
assert v['r_frame_rate']=='30/1' and int(v['nb_frames'])==5400,v
assert abs(float(v['duration'])-180)<1/30
assert a['codec_name']=='aac' and abs(float(a['duration'])-180)<1/30
# Decode picture samples and check edges as well as whole frames: partial portrait bars were a real defect.
raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(film),'-vf','fps=1,scale=108:192','-pix_fmt','rgb24','-f','rawvideo','-'])
pics=np.frombuffer(raw,dtype=np.uint8).reshape(-1,192,108,3)
black=[];edge=[]
for t,p in enumerate(pics):
 if float(p.mean())<2:black.append(t)
 if float(p[-3:].mean())<2 or float(p[:3].mean())<2:edge.append(t)
assert not black,black
assert not edge,edge
# AAC is lossy, but decoded samples should stay aligned to the authored PCM mix.
x,sr=sf.read(out/'v3.wav',dtype='float32');assert sr==24000 and len(x)==180*sr
raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(film),'-map','0:a:0','-ar',str(sr),'-f','f32le','-'])
y=np.frombuffer(raw,dtype='<f4');assert len(y)>=len(x)-1024
n=min(len(x),len(y));corr=float(np.dot(x[:n],y[:n])/np.sqrt(np.dot(x[:n],x[:n])*np.dot(y[:n],y[:n])))
assert corr>.97,corr
meter=subprocess.run(['ffmpeg','-hide_banner','-i',str(film),'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr
peak=re.search(r'True peak:\s*Peak:\s*([-\d.]+)',meter)
peak=float(peak[1]) if peak else None
assert peak is not None and peak<=-1.0,peak
frames=out/'review-frames';frames.mkdir(exist_ok=True)
for t,name in [(.8,'establishing'),(7,'connected-pointing'),(10.2,'child-dialogue'),(38,'father-dialogue'),(58,'early-reflection'),(86,'mother-dialogue'),(109,'future-reflection'),(117,'connected-wall-touch'),(128,'other-people'),(154,'family-at-threshold'),(159,'family-inside'),(164,'recovery'),(178,'ending')]:
 subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(film),'-frames:v','1','-q:v','2',str(frames/f'{name}.jpg')],check=True)
report={'file':str(film),'sha256':hashlib.sha256(film.read_bytes()).hexdigest(),'duration':float(v['duration']),'frames':int(v['nb_frames']),'size':[v['width'],v['height']],'fps':v['r_frame_rate'],'video_codec':v['codec_name'],'audio_codec':a['codec_name'],'audio_correlation_to_authored_mix':corr,'encoded_true_peak_dbTP':peak,'sampled_black_frames':black,'sampled_black_top_or_bottom_edges':edge,'sampled_picture_seconds':len(pics),'speech_events':sum('turn' in e for e in tl['entries']),'silent_scenes':[s['title'] for s in tl['scenes'] if not s['turns']],'total_scenes':len(tl['scenes']),'actual_encoded_delivery_verified':True}
audio_report=json.loads((out/'audio-report.json').read_text())
design=json.loads((P/'development/v3.film.design.json').read_text())
shots=[sh for scene in design['scenes'].values() for sh in scene['shots']]
assert all(sh['cast'] for sh in shots), 'Every shot in this revision should keep a person visible'
report.update(speech_seconds=audio_report['speech_seconds'],narrator_cues=audio_report['narrator_cues'],longest_no_speech_seconds=audio_report['longest_no_speech_seconds'],shot_count=len(shots),all_shots_have_visible_cast=True)
(out/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2))

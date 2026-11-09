"""Verify the actual encoded POC and the SVG corrections used to render it."""
from pathlib import Path
import array
import hashlib
import json
import math
import subprocess

ROOT=Path(__file__).resolve().parents[2]
project=ROOT/'worlds/do-vesny/godot-poc'
movie=project/'renders/godot-poc.mp4'
metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(movie)]))
video=next(s for s in metadata['streams'] if s['codec_type']=='video')
audio=next(s for s in metadata['streams'] if s['codec_type']=='audio')
assert (video['width'],video['height'],int(video['nb_frames']),float(metadata['format']['duration']))==(1280,720,360,12.0)
assert video['codec_name']=='h264' and audio['codec_name']=='aac'
samples=array.array('h',subprocess.check_output(['ffmpeg','-v','error','-i',str(movie),'-f','s16le','-ac','1','-ar','48000','-']))
rms=math.sqrt(sum(x*x for x in samples)/len(samples))/32768
peak=max(map(abs,samples))/32768
assert rms>0.0001 and peak<0.999
frames=[]
for t in [1,3,5.7,9]:
    frames.append(subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',str(movie),'-frames:v','1','-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo','-']))
differences=[sum(abs(a-b) for a,b in zip(x,y))/len(x) for x,y in zip(frames,frames[1:])]
assert min(differences)>1
black=subprocess.run(['ffmpeg','-hide_banner','-i',str(movie),'-vf','fps=1,blackdetect=d=0.1:pix_th=0.05','-an','-f','null','-'],capture_output=True,text=True,check=True)
assert 'black_start:' not in black.stderr
for file in (project/'assets/anton').glob('*.svg'):
    svg=file.read_text()
    assert '<use href=' not in svg and 'NaN' not in svg
    assert 'data-profile-thumb="forward"' in svg
for index in [0,171,359]:
    svg=(project/f'assets/anton/{index:03d}.svg').read_text()
    assert svg.count('data-profile-leg=')==1 and 'data-toe-direction="forward"' in svg
contacts=json.loads((project/'asset-check.json').read_text())
assert contacts['max_hand_contact_error_m']<1e-6
assert all(c['elbow'][1]>c['wrist'][1] and c['rotation']<-65 for c in contacts['armChecks'])
scene=json.loads((project/'objects.resolved.json').read_text())
report={'file':str(movie),'duration':12,'frames':360,'size':[1280,720],'video_codec':video['codec_name'],'audio_codec':audio['codec_name'],'pixel_format':video['pix_fmt'],'audio_rms_dbfs':20*math.log10(rms),'audio_peak_dbfs':20*math.log10(peak),'sample_frame_mean_absolute_differences':differences,'sampled_black_frames':False,'sha256':hashlib.sha256(movie.read_bytes()).hexdigest(),'set_object_count':len(scene['objects']),'private_model_instances':sum('private_glb' in s for s in scene['objects']),'hand_contact_error_m':contacts['max_hand_contact_error_m'],'profile_corrections':['elbow below wrist','thumb above/forward','both toes forward','overlapping rest feet occluded','baked 2D duplicate shadow removed'],'scope':'3D set with planar animated SVG actor; authored walk/contact and explicit catalog selection.'}
(project/'renders/verification.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

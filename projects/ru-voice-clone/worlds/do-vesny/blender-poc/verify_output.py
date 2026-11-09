"""Check the delivered encoding against actual native Blender frames."""
import array
import hashlib
import json
import math
from pathlib import Path
import struct
import subprocess

ROOT=Path(__file__).resolve().parent
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'
movie=ROOT/'renders/blender-proof.mp4'
metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(movie)]))
video=next(s for s in metadata['streams'] if s['codec_type']=='video')
audio=next(s for s in metadata['streams'] if s['codec_type']=='audio')
assert (video['width'],video['height'],int(video['nb_frames']),float(metadata['format']['duration']))==(1280,720,360,12.0)
assert video['codec_name']=='h264' and audio['codec_name']=='aac' and video['pix_fmt']=='yuv420p'
for frame in range(1,361):
    with (CACHE/f'release/{frame:04d}.png').open('rb') as stream:header=stream.read(24)
    assert struct.unpack('>II',header[16:24])==(1280,720)
differences=[]
for frame in [1,112,172,274,360]:
    source=subprocess.check_output(['ffmpeg','-v','error','-i',str(CACHE/f'release/{frame:04d}.png'),'-vf','crop=1280:540:0:0,scale=320:135','-pix_fmt','rgb24','-f','rawvideo','-'])
    encoded=subprocess.check_output(['ffmpeg','-v','error','-ss',str((frame-1)/30),'-i',str(movie),'-frames:v','1','-vf','crop=1280:540:0:0,scale=320:135','-pix_fmt','rgb24','-f','rawvideo','-'])
    mad=sum(abs(a-b) for a,b in zip(source,encoded))/len(source)
    assert mad<4,mad
    differences.append({'frame':frame,'native_encoding_mean_absolute_error':mad})
samples=array.array('h',subprocess.check_output(['ffmpeg','-v','error','-i',str(movie),'-ac','1','-ar','48000','-f','s16le','-']))
rms=math.sqrt(sum(v*v for v in samples)/len(samples))/32768
peak=max(map(abs,samples))/32768
assert rms>.0001 and peak<.999
black=subprocess.run(['ffmpeg','-hide_banner','-i',str(movie),'-vf','fps=1,blackdetect=d=0.1:pix_th=0.05','-an','-f','null','-'],capture_output=True,text=True,check=True)
assert 'black_start:' not in black.stderr
report={'pass':True,'renderer':'Blender Cycles / Metal GPU','duration':12,'frames':360,'size':[1280,720],'video_codec':video['codec_name'],'audio_codec':audio['codec_name'],'sha256':hashlib.sha256(movie.read_bytes()).hexdigest(),'native_frame_count':360,'encoded_frame_comparisons':differences,'audio_rms_dbfs':20*math.log10(rms),'audio_peak_dbfs':20*math.log10(peak),'sampled_black_frames':False}
(ROOT/'renders/verification.json').write_text(json.dumps(report,indent=2)+'\n')
print('BLENDER_OUTPUT_VERIFIED',json.dumps(report))

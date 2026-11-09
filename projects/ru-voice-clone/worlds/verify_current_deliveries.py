# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy"]
# ///
"""Check actual encoded media, audio identity and sampled picture delivery."""
from pathlib import Path
import json,subprocess,re,hashlib
import numpy as np
ROOT=Path(__file__).resolve().parent
COMP=ROOT/'do-vesny/comparisons/2026-11-09'
files=[(ROOT/'do-vesny/renders/v5-motion-proof/motion.mp4',ROOT/'do-vesny/renders/v5-motion-proof/audio.wav',16,480)]
files += [(COMP/name/'video.mp4',COMP/name/'mix.wav',180,5400) for name in ['writing-clearly','redaktura','humanizer-ru']]
files += [(ROOT/'plumbus-review/renders/v2/plumbus-owner.mp4',ROOT/'plumbus-review/renders/v2/owner.wav',11843/30,11843)]
rows=[]
def command(args):return subprocess.run(args,check=True,capture_output=True)
def pcm(p):return np.frombuffer(command(['ffmpeg','-hide_banner','-loglevel','error','-i',str(p),'-vn','-ac','1','-ar','16000','-f','f32le','pipe:1']).stdout,dtype='<f4')
for movie,source,seconds,frames in files:
    d=json.loads(command(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(movie)]).stdout)
    v=next(s for s in d['streams'] if s['codec_type']=='video');a=next(s for s in d['streams'] if s['codec_type']=='audio')
    assert abs(float(d['format']['duration'])-seconds)<.1,(movie,d['format']['duration'])
    assert int(v['nb_frames'])==frames and v['codec_name']=='h264' and '420' in v['pix_fmt'] and a['codec_name']=='aac'
    x,y=pcm(movie),pcm(source);n=min(len(x),len(y));corr=float(np.corrcoef(x[:n],y[:n])[0,1]);assert corr>.99,(movie,corr)
    black=command(['ffmpeg','-hide_banner','-i',str(movie),'-an','-vf','fps=1,blackdetect=d=0:pix_th=0.02:pic_th=0.99','-f','null','-']).stderr.decode()
    findings=re.findall(r'black_start:([\d.]+)',black);assert not findings,(movie,findings)
    levels=command(['ffmpeg','-hide_banner','-i',str(movie),'-vn','-af','ebur128=peak=true','-f','null','-']).stderr.decode()
    loud=re.findall(r'I:\s+(-?[\d.]+) LUFS',levels);peak=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',levels)
    row={'file':str(movie),'seconds':float(d['format']['duration']),'frames':frames,'size':[v['width'],v['height']],'fps':v['r_frame_rate'],'pixel_format':v['pix_fmt'],'video_codec':v['codec_name'],'audio_codec':a['codec_name'],'audio_correlation':corr,'black_frames_at_1fps':findings,'encoded_LUFS':float(loud[-1]) if loud else None,'encoded_true_peak':float(peak[-1]) if peak else None,'sha256':hashlib.sha256(movie.read_bytes()).hexdigest()}
    rows.append(row);print(movie.parent.name,seconds,corr,flush=True)
(COMP/'delivery-verification.json').write_text(json.dumps(rows,indent=2)+'\n')

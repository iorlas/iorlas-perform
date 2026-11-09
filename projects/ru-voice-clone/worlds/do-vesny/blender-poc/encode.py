"""Encode the native Blender frame sequence with declared captions and sound."""
import json
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT.parent/'scene'
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'
plan=json.loads((SOURCE/'performance.json').read_text())
style=plan['caption_style']
def ass_color(rgb):return '&H00'+rgb[4:6]+rgb[2:4]+rgb[:2]
def timestamp(frame):
    cs=round(frame/plan['fps']*100)
    return f'{cs//360000}:{cs//6000%60:02d}:{cs//100%60:02d}.{cs%100:02d}'
subtitle=f'''[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Film,Arial,{style['font_size']},{ass_color(style['color'])},&H000000FF,{ass_color(style['outline_color'])},&H00000000,0,0,0,0,100,100,0,0,1,{style['outline_size']/2},0,8,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
for cue in plan['captions']:
    text=cue['text'].replace('\\','\\\\').replace('{','\\{').replace('}','\\}').replace('\n','\\N')
    subtitle+=f"Dialogue: 0,{timestamp(cue['f0'])},{timestamp(cue['f1'])},Film,,0,0,0,,{{\\pos(640,{style['y_px']})}}{text}\n"
subtitles=ROOT/'renders/captions.ass';subtitles.write_text(subtitle)
movie=ROOT/'renders/blender-proof.mp4'
# This FFmpeg build has no libass. Raster captions remain vector-authored,
# centred by SVG text anchoring, then composited at the declared frame interval.
import html
inputs=['ffmpeg','-v','error','-y','-framerate',str(plan['fps']),'-start_number','1','-i',str(CACHE/'release/%04d.png'),'-i',str(SOURCE/'assets/room.wav')]
filters=['[0:v]scale=1280:720:flags=lanczos[v0]']
for index,cue in enumerate(plan['captions']):
    svg=ROOT/f'renders/caption-{index}.svg';png=svg.with_suffix('.png')
    svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><text x="640" y="{style["y_px"]+style["font_size"]}" text-anchor="middle" font-family="Arial" font-size="{style["font_size"]}" fill="#{style["color"]}" stroke="#{style["outline_color"]}" stroke-width="{style["outline_size"]}" paint-order="stroke fill">{html.escape(cue["text"])}</text></svg>')
    subprocess.run(['rsvg-convert','-o',str(png),str(svg)],check=True)
    inputs+=['-loop','1','-i',str(png)]
    filters.append(f"[v{index}][{index+2}:v]overlay=0:0:enable='gte(n,{cue['f0']})*lt(n,{cue['f1']})':shortest=1[v{index+1}]")
inputs+=['-filter_complex',';'.join(filters),'-map',f'[v{len(plan["captions"])}]','-map','1:a','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(plan['frames']/plan['fps']),'-movflags','+faststart',str(movie)]
subprocess.run(inputs,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-ss','9.1','-i',str(movie),'-frames:v','1',str(ROOT/'renders/preview.png')],check=True)
print('BLENDER_ENCODED',movie)

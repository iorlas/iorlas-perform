"""Deterministic SVG caption bands for ffmpeg builds without libass."""
import hashlib,html,json,subprocess
from pathlib import Path


def ass_captions(path):
    def seconds(s):
        h,m,s=s.split(':');return int(h)*3600+int(m)*60+float(s)
    rows=[]
    for line in Path(path).read_text().splitlines():
        if not line.startswith('Dialogue: '):continue
        p=line[10:].split(',',9)
        rows.append({'start':seconds(p[1]),'end':seconds(p[2]),'text':p[9]})
    return rows


def intervals(rows,fps,frames):
    cues=[(max(0,round(r['start']*fps)),min(frames,round(r['end']*fps)),r['text']) for r in rows]
    edges=sorted({0,frames,*[v for a,b,_ in cues for v in [a,b] if 0<=v<=frames]})
    spans=[]
    for a,b in zip(edges,edges[1:]):
        text=next((s for lo,hi,s in cues if lo<=a<hi),'')
        if spans and spans[-1][2]==text:spans[-1]=(spans[-1][0],b,text)
        else:spans.append((a,b,text))
    return spans


def render(rows,out,width,frames,fps=30,font=43,height=100):
    out=Path(out);out.parent.mkdir(parents=True,exist_ok=True);assets=out.parent/(out.stem+'-assets');assets.mkdir(exist_ok=True)
    cache={};spans=intervals(rows,fps,frames)
    for _,_,text in spans:
        if text in cache:continue
        key=hashlib.sha256(text.encode()).hexdigest()[:16];svg=assets/(key+'.svg');png=assets/(key+'.png')
        svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"><text x="{width/2}" y="{height-25}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="600" font-size="{font}" fill="#faf4e6" stroke="#1c2c35" stroke-width="{font*.05}" stroke-linejoin="round" paint-order="stroke">{html.escape(text)}</text></svg>')
        if not png.exists():subprocess.run(['rsvg-convert','-o',str(png),str(svg)],check=True,capture_output=True)
        cache[text]=png.read_bytes()
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0','-frames:v',str(frames),'-c:v','qtrle','-pix_fmt','argb',str(out)]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    try:
        for a,b,text in spans:
            count=b-a
            while count:
                n=min(count,64);p.stdin.write(cache[text]*n);count-=n
        p.stdin.close()
        if p.wait():raise RuntimeError('caption band encode failed')
    except Exception:
        p.kill();p.wait();raise
    (out.with_suffix('.json')).write_text(json.dumps({'frames':frames,'fps':fps,'width':width,'height':height,'baseline':height-25,'font':font,'cues':len(rows),'renderer':'SVG/rsvg, transparent PNG band, qtrle alpha'},indent=2)+'\n')
    return out

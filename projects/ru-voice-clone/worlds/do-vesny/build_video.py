"""Reproducible world-specific authoring; uses the shared scene-design compiler unchanged.
Run with the plugin's uv environment: python build_video.py [--estimate].
"""
import argparse,copy,json,math,sys
from pathlib import Path
P=Path(__file__).resolve().parent
KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
sys.path.insert(0,str(KIT/'scripts'))
import scenario,videoestimate,videodesign,videoplan,videopreprod,videogates,video
ART=P/'video/sets';ART.mkdir(parents=True,exist_ok=True)
CAST=json.loads((P/'video/cast.json').read_text())
MIRROR=json.loads((P/'video/mirror-states.json').read_text())


def svg(body):return '<svg xmlns="http://www.w3.org/2000/svg" overflow="visible" width="1280" height="720" viewBox="0 0 1280 720">'+body+'</svg>'
def window(cold=0):
    s='<rect x="570" y="140" width="280" height="310" fill="#525e64"/><rect x="582" y="152" width="256" height="286" fill="#aabac1"/>'
    s+='<path d="M582,290 V245 H620 V226 L648,210 L676,226 V246 H710 V264 H755 V240 L785,218 L813,240 V280 H838 V438 H582Z" fill="#6d7f8b"/><path d="M582,380 Q680,320 742,370 Q785,326 838,350 V438 H582Z" fill="#d9e3e3"/>'
    for x in [606,654,706,764,807]:s+=f'<rect x="{x}" y="277" width="13" height="24" fill="#485e6b"/>'
    s+='<path d="M582,152 H838 V438 H582Z M710,152 V438 M582,305 H838" fill="none" stroke="#e5e3d8" stroke-width="12"/>'
    s+='<path d="M582,438 V386 L606,410 L614,362 L640,395 L654,354 L674,402 L691,383 L710,423 L733,387 L757,405 L784,367 L805,405 L838,375 V438Z" fill="#dce8e7"/>'
    if cold:s+='<path d="M582,152 H838 V240 L818,215 L796,264 L767,211 L738,245 L716,190 L691,227 L668,198 L640,253 L619,216 L582,256Z" fill="#d4e2e3"/><path d="M582,410 L660,320 L680,350 L740,282 L766,312 L838,250 V438 H582Z" fill="#d9e7e7" opacity=".5"/>'
    return s+'<path d="M556,450 H862 V464 H556Z" fill="#b7bcb5"/>'
def radiator(cold=0):
    s='<path d="M548,510 H815 M548,554 H815" stroke="#8f9792" stroke-width="10"/>'
    for x in range(562,811,28):s+=f'<rect x="{x}" y="484" width="22" height="93" rx="8" fill="'+('#b8c9cd' if cold else '#c3c4b8')+'"/>'
    if cold:s+='<path d="M555,483 H816 V501 L802,515 L789,496 L772,523 L754,502 L738,517 L724,497 L708,520 L692,501 L672,519 L651,502 L630,515 L613,496 L589,512 L568,499Z" fill="#e3eded"/>'
    return s

def room_body(cold=0,night=False):
    wall='#75828a' if cold else '#9fa6a0';floor='#64727a' if cold else '#777c71'
    s=f'<rect x="-5000" y="-5000" width="10000" height="10000" fill="{wall}"/><rect x="-5000" y="620" width="10000" height="5000" fill="{floor}"/><path d="M-5000,620 H5000" stroke="#505e66" stroke-width="7"/>'
    s+=window(cold)+radiator(cold)
    # A crooked July calendar and old wallpaper seam carry local domestic character.
    s+='<path d="M460,295 L514,292 L518,369 L465,372Z" fill="#c2c2ae"/><text x="490" y="316" text-anchor="middle" fill="#7a8178" font-size="11" font-family="Arial">ИЮЛЬ</text><text x="491" y="350" text-anchor="middle" fill="#7a8178" font-size="27" font-family="Arial">17</text>'
    if cold:s+='<path d="M0,620 L170,590 L280,620 L400,604 L500,620 L590,590 L730,620 L850,602 L970,620 L1080,582 L1280,620 V720 H0Z" fill="#b8cbd0" opacity=".7"/>'
    return s

def hall_body(after=False):
    s='<rect x="-5000" y="-5000" width="10000" height="10000" fill="#748087"/><rect x="-5000" y="620" width="10000" height="5000" fill="#5a6871"/><path d="M-5000,620 H5000" stroke="#3c4b56" stroke-width="8"/>'
    s+='<rect x="298" y="170" width="204" height="450" fill="#263b49"/><path d="M310,610 L490,530 V620 H310Z M310,530 L490,450 V475 L310,555Z M310,450 L490,370 V395 L310,475Z" fill="#9ab6c3"/><path d="M308,590 L490,500 L490,620 H308Z" fill="#c4d6dc"/>'
    s+='<path d="M278,165 H514 V625 H496 V185 H296 V625 H278Z" fill="#b4b7ac"/>'
    s+='<g transform="translate(620 238) scale(.64)">'+MIRROR['after' if after else 'before']+'</g>'
    s+='<rect x="560" y="565" width="78" height="55" rx="9" fill="#52515c"/><path d="M570,565 Q600,529 628,565" stroke="#41444c" stroke-width="8" fill="none"/>'
    return s

def refuge_body():
    return '<rect x="-5000" y="-5000" width="10000" height="10000" fill="#a99372"/><rect x="-5000" y="620" width="10000" height="5000" fill="#71614e"/><path d="M-5000,620 H5000" stroke="#554a3d" stroke-width="7"/><rect x="560" y="175" width="18" height="280" fill="#c5aa7b" opacity=".35"/><path d="M1060,0 V620" stroke="#8a765d" stroke-width="5"/>'

def assets():
    data={'flat':room_body(),'dead':room_body(1),'hall':hall_body(),'hall_after':hall_body(True),'hall_open':hall_body(),'hall_open_after':hall_body(True),'kitchen':room_body(1),'wall':room_body(1)+'<path d="M940,287 V532" stroke="#d5b97c" stroke-width="3"/>','open':room_body(1)+'<path d="M925,205 L1114,205 L1114,620 L925,620Z" fill="#ccb47f"/><path d="M936,218 H1102 V608 H936Z" fill="#f2cf86"/><path d="M941,600 H1098 V608 H941Z" fill="#947853"/>','refuge':refuge_body(),
      'outside':'<rect x="-5000" y="-5000" width="10000" height="10000" fill="#14222d"/><path d="M0,0 L1280,720 M0,720 L1280,0" stroke="#283c49" stroke-width="3" opacity=".35"/><rect x="490" y="420" width="310" height="210" fill="#5b4c36"/><rect x="505" y="430" width="280" height="190" fill="#bd9d66"/><path d="M505,580 H785 V620 H505Z" fill="#8b7252"/>'}
    for name,body in data.items():(ART/f'{name}.svg').write_text(svg(body))


def build(estimate=False):
    src=P/'episodes/01-do-vesny.md';sc=scenario.load(src)
    timeline=P/'renders/01-do-vesny.checked.timeline.json'
    if not timeline.exists():timeline=P/'renders/01-do-vesny.timeline.json'
    entries=videoestimate.estimate(sc) if estimate else json.loads(timeline.read_text())
    duration=videoestimate.total(entries)
    breaks,cue_marks=video.scenario_marks(src)
    tl=videoplan.timeline_v2(entries,audio='01-do-vesny.wav',duration=duration,sr=24000,breaks=breaks,cues=cue_marks)
    assets()
    design={'schema':'scene-design/2','world':{'world_id':'do-vesny','default_style':'serious','worlds':{'do-vesny':{'default_style':'serious'}}},'stage':{'H':500,'floor':620,'m_px':200},'cast':{},'sets':{},'screens':{'weather':{'kind':'text','text':'+22°C'},'offline':{'kind':'text','text':'Нет сети'}},'scenes':{}}
    for id,ch in CAST.items():design['cast'][id]={'id':id,'rig':'proto@0.1.0','char':ch,'pose':'stand','expr':'worried'}
    regions={'frost_patch':[590,350,150,85],'frost':[585,315,245,120],'window':[570,140,280,310],'radiator':[548,483,270,95],'mirror':[620,238,141,243],'seam':[928,210,24,400],'opening':[925,205,189,415],'floor':[580,540,180,80],'rooms':[480,210,420,370]}
    places={'flat':{'nika':2.65,'lena':3.6,'anton':4.7},'dead':{'nika':2.65,'lena':3.6,'anton':4.7},'hall':{'anton':2.7,'lena':4.7,'nika':4.0},'hall_after':{'anton':2.7,'lena':4.7,'nika':4.0},'hall_open':{'anton':2.7,'lena':4.7,'nika':4.0},'hall_open_after':{'anton':2.7,'lena':4.7,'nika':4.0},'kitchen':{'anton':2.6,'lena':3.4,'nika':3.8},'wall':{'anton':3.6,'lena':3.0,'nika':3.3},'open':{'anton':3.6,'lena':3.0,'nika':3.3},'refuge':{'anton':4.0,'lena':3.1,'nika':3.6},'outside':{'anton':3.65,'lena':2.8,'nika':3.25}}
    for name,positions in places.items():
        chars={id:{'x_m':x,'pose':'stand'} for id,x in positions.items()}
        if name not in ['flat']:
            for id,spec in chars.items():spec['char']={**CAST[id],'outfit':'coat','lapel':0}
        if name=='outside':
            for id,spec in chars.items():spec.update(scale=.28)
        objs=[]
        if name in ['flat','dead','kitchen','refuge']:
            objs=[{'id':'table','registry':'table','place_m':{'x':4.7},'from':'invented'},
                  {'id':'cup','registry':'mug','place_m':{'x':4.5,'on':'table'},'from':'invented'},
                  {'id':'phone','registry':'phone','place_m':{'x':4.9,'on':'table'},'state':'lit','screen':'weather','from':'invented'}]
        if name.startswith('hall'):
            objs=[{'id':'door','registry':'door','place_m':{'x':2.0},'from':'invented'}]
        if name.startswith('hall_open'):
            objs+=[{'id':'frozen_steps','size_m':[.525,1.9],'place_m':{'x':2.1375},'from':'invented','svg':'<rect width="105" height="380" fill="#243d4d"/><path d="M0,340 L105,290 V380 H0Z M0,250 L105,200 V230 L0,280Z M0,160 L105,110 V140 L0,190Z M0,70 L105,20 V50 L0,100Z" fill="#88b4c6"/><path d="M0,350 L105,240 V380 H0Z" fill="#c5e1e9"/>'}]
        if name=='open':
            objs+=[{'id':'threshold_light','size_m':[.94,2.075],'place_m':{'x':5.1},'from':'invented','emissive':True,'svg':'<rect width="188" height="415" fill="#ae8951"/><rect x="8" y="10" width="172" height="397" fill="#f3cf87"/><path d="M8,330 H180 V407 H8Z" fill="#bc9557"/><path d="M35,315 V285 H155 V315 M45,315 V365 M145,315 V365" stroke="#8e7048" stroke-width="8" fill="none"/>'}]
        if name=='refuge':objs+=[{'id':'bed','registry':'bed','place_m':{'x':2.2},'from':'invented'}]
        design['sets'][name]={'svg_file':str(ART/name),'m_px':200,'characters':chars,'objects':objs,'regions':regions,'light':{'state':'day','palette':'neutral'}}
    # Every entry is an authored picture beat; longer speech gets an intentional reaction/insert cut.
    for si,scene in enumerate(tl['scenes']):
        base=['flat','dead','hall','kitchen','wall','refuge'][si]
        indexes=videodesign.beats(tl,scene);shotlist=[];cues=[];sync=[]
        for bi,index in enumerate(indexes,1):
            e=entries[index];line=scenario.spoken(e.get('text',''));speaker=e.get('voice');when=e['start'];end=entries[indexes[bi]]['start'] if bi<len(indexes) else max(e['end'],when+.9)
            focus=speaker if speaker in CAST else ['nika','phone','anton','lena','seam','nika'][si]
            cast=[focus] if focus in CAST else []
            frame='medium_close' if focus in CAST else 'insert';setname=base;change={};pose='stand';expr='worried'
            if e.get('sfx'):
                if e['sfx']=='error_beep':focus='phone';change={'phone':{'screen':'offline','state':'lit'}}
                elif e['sfx']=='door_open' and si==2:focus='door';change={'door':'open'}
                elif e['sfx']=='door_close':focus='door';change={'door':'shut'};setname='hall_after'
                elif e['sfx']=='door_knock':focus='seam'
                elif e['sfx']=='door_open' and si==4:focus='opening';setname='open'
                cast=[];frame='insert'
            if si==0:
                if 'нашей стороне' in line:pose='stand'
                if 'прогнозе' in line:focus='phone';cast=[];frame='insert';change={'phone':{'screen':'weather','state':'lit'}}
                if 'батарею' in line:focus='radiator';cast=[];frame='insert'
            if si==1 and 'Ни света' in line:focus='phone';cast=[];frame='insert';change={'phone':{'screen':'offline','state':'lit'}}
            if si==2:
                if bi>=2 and not (e.get('sfx')=='door_close' or bi>5):setname='hall_open'
                if 'В стекле' in line or 'зеркале' in line:focus='mirror';cast=[];frame='insert';setname='hall_after'
                elif 'Что ты видела' in line:pose='stand_side'
                elif 'не выходите' in line or 'стойте' in line:pose='point'
            if si==3:
                if 'обои' in line:focus='seam';cast=[];frame='insert';setname='wall'
                if 'обещаю' in line:frame='close';expr='sad'
            if si==4:
                if bi>=2:setname='open'
                if 'стол' in line:focus='opening';cast=[];frame='insert'
                if 'Держу' in line or 'Одну руку' in line:cast=['lena','nika','anton'];focus='nika';frame='medium';pose='stand'
            if si==5:
                expr='sad' if speaker=='anton' else 'worried'
                if 'порозовели' in line or 'тёплый' in line:expr='glad'
                if speaker=='nika' and 'домой' in line:frame='close';expr='sad'
                if bi==len(indexes):setname='outside';focus='rooms';cast=['lena','nika','anton'];frame='insert'
            if focus not in CAST and focus not in ['door','phone','cup','table','bed']:frame='insert'
            sh={'id':f'{si+1}.{bi}','beats':[bi],'lead':0,'frame':frame,'focus':focus,'subjects':[focus],'cast':[{'id':id,'pose':pose if id==speaker else 'stand','gaze':{'target':'lena' if id=='nika' else 'nika'},'expr':expr} for id in cast],'set':setname}
            if len(cast)>1:sh['subjects']=cast
            if si in [1,2,3,4]:sh['light']={'state':'night','palette':'fluorescent'}
            if si==4 and setname=='open':sh['light']={'state':'point_source','source':{'at_m':[5.1,1.05],'radius_m':2.0,'color':'#ffd597'}}
            if si==5:sh['light']='day'
            if si==3 and focus=='seam':sh['move']='drift'
            if si==1 and bi==1:
                sh['overlays']=[{'kind':'svg','rect':[.275,.205,.45,.335],'viewBox':[0,0,560,600],'svg':'<rect width="560" height="600" rx="28" fill="#061015"/><text x="280" y="120" font-family="Arial" font-size="72" font-weight="700" fill="#e9a7a2" text-anchor="middle">СРОЧНО</text><text x="280" y="280" font-family="Arial" font-size="104" font-weight="700" fill="#eef4ee" text-anchor="middle">ХОЛОД</text><text x="280" y="390" font-family="Arial" font-size="45" font-weight="700" fill="#eef4ee" text-anchor="middle">ПО ВСЕМУ МИРУ</text>','beat':1,'fade':False}]
            if change:sh['prop_state']=change
            if focus in CAST and (bi%2==0 or si>=3):sh['move']={'preset':'push','scale':.96}
            if e.get('sfx'):
                sync.append({'beat':bi,'sfx':e['sfx'],'picture':{'type':'cut','shot':sh['id']}})
            # Frame-per-beat gives sound a real picture event; short effects are held into the reply if needed.
            if end-when<.8 and shotlist:
                sh['offset']=0
            if si==2 and speaker=='lena' and 'под куртку' in line:
                sh.update(focus='mirror',subjects=['mirror'],view=[470,190,340,340*16/9],cast=[{'id':'anton','pose':'stand'}],set='hall_open')
            if si==0 and bi==1:
                sh.update(view=[490,330,250,250*16/9],focus='frost_patch',subjects=['frost_patch'],cast=[{'id':'nika','pose':'stand','pose_override':{'R':{'h':[1.3,-.5],'abs':180,'hand':'flat'}},'gaze':{'target':'window'}}])
                sh['overlays']=[{'kind':'svg','rect':[.3,.13,.52,.12],'viewBox':[0,0,720,160],'svg':'<text x="0" y="60" font-family="Arial" font-size="56" font-weight="700" fill="#eff6f4" stroke="#253d49" stroke-width="2" paint-order="stroke">ИЮЛЬ.</text><text x="0" y="125" font-family="Arial" font-size="56" font-weight="700" fill="#eff6f4" stroke="#253d49" stroke-width="2" paint-order="stroke">ЛЁД ИЗНУТРИ.</text>','beat':1,'until':{'beat':1,'offset':2.6},'fade':False}]
            if not (si==1 and 'Ни света' in line):shotlist.append(sh)
            if si==2 and speaker=='lena' and 'под куртку' in line:
                anticipate=copy.deepcopy(sh);anticipate.update(id=sh['id']+'a',offset=.9,set='hall_open_after');shotlist.append(anticipate)
            span=end-when
            if span>4.8:
                reaction=copy.deepcopy(sh);reaction['id']+='b';reaction['offset']=round(span/2,3);reaction.pop('prop_state',None);reaction.pop('move',None);reaction.pop('overlays',None)
                if focus in CAST and len(cast)==1:
                    reaction['frame']='close' if frame!='close' else 'medium_close';reaction['carry_zoom']=False
                elif focus=='seam':reaction['frame']='insert';reaction['move']='drift'
                else:reaction['move']={'preset':'push','scale':.94}
                if si==0 and bi==1:
                    reaction.update(focus='nika',subjects=['nika'],frame='medium_close');reaction.pop('view',None)
                shotlist.append(reaction)
        # The anomalous mirror turns before Anton, shown as a bounded physical set component.
        if si==2:
            for sh in shotlist:
                if sh['focus']=='mirror' and 'view' not in sh:sh['set']='hall_after'
        # End view: one occupied warm cell, another moving gently beside it. No creature is drawn.
        if si==5:
            for sh in shotlist:
                if sh['set']=='outside':
                    sh['view']=[450,100,420,420*16/9];sh.pop('subjects',None);sh.pop('move',None)
                    sh['move']={'preset':'pull','scale':1.08}
                    if sh['id'].endswith('b'):
                        sh['view']=[433.2,70.1333333333,453.6,453.6*16/9];sh.pop('move',None)
                    sh['overlays']=[{'kind':'svg','space':'set','rect':[650,210,150,140],'viewBox':[0,0,300,180],
                      'svg':'<g><rect x="70" y="10" width="210" height="160" fill="#705d3f"/><rect x="80" y="20" width="190" height="140" fill="#c3a367"/><path d="M80,130 H270 V160 H80Z" fill="#92754d"/><path d="M140,125 V85 Q155,73 170,85 V125Z M200,125 V102 Q208,96 216,102 V125Z" fill="#5b554e"/><circle cx="155" cy="65" r="15" fill="#5b554e"/><circle cx="208" cy="90" r="9" fill="#5b554e"/></g>',
                      'motion':{'from':[-50,30,1,0] if sh['id'].endswith('b') else [0,0,1,0],'to':[-50,30,1,0],'duration':4},'beat':sh['beats'][0],'offset':sh.get('offset',0),'fade':False}]
        design['scenes'][scene['title']]={'set':base,'shots':shotlist,'cues':cues,'sync':sync}
    dest=P/'episodes/01-do-vesny.design.json';dest.write_text(json.dumps(design,ensure_ascii=False,indent=2))
    out=P/'renders'/('preflight-estimate' if estimate else 'preflight')
    out.mkdir(parents=True,exist_ok=True)
    plan=videopreprod.prepare(src,out,fmt=videopreprod.load_format(str(P/'video/format.json')),entries=entries,captions=True)
    findings=videogates.run(plan)
    (out/'findings.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2))
    print(json.dumps({'fatal':plan['fatal'],'duration':duration,'shots':sum(len(s['shots']) for s in plan['shots'].values()),'findings':findings},ensure_ascii=False,indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--estimate',action='store_true');a=parser.parse_args();build(a.estimate)

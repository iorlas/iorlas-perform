"""V3: spoken family drama, selective narration, connected bodies and stable geography."""
import copy,json,math,sys
from pathlib import Path
P=Path(__file__).resolve().parents[1];KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
sys.path.insert(0,str(KIT/'scripts'))
import videofilm,videodesign,videopreprod,videogates
plan=json.loads((P/'development/v3-speech-plan.json').read_text())
cast=json.loads((P/'video/v2/cast.json').read_text());mirrors=json.loads((P/'video/v3/mirrors.json').read_text())
assets=P/'video/v3/sets';assets.mkdir(parents=True,exist_ok=True)
film={'schema':'film-timeline/1','fps':30,'frames':5400,'scenes':[]}
design={'schema':'scene-design/2','offscreen':['narrator'],'world':{'world_id':'do-vesny','default_style':'serious','worlds':{'do-vesny':{'default_style':'serious'}}},'stage':{'H':500,'floor':620,'m_px':200},'cast':{id:{'id':id,'rig':'proto@0.2.0','char':ch,'expr':'worried'} for id,ch in cast.items()},'sets':{},'scenes':{}}
regions={'window':[440,130,250,320],'radiator':[460,480,210,95],'mirror':[770,240,130,280],'stairs':[390,155,305,465],'seam':[950,160,20,460],'opening':[950,160,220,460],'phone':[790,482,18,36]}
def base(warm=False):
 wall,floor=('#aa9676','#7c6b57') if warm else ('#899398','#626f76')
 return f'<rect x="-5000" y="-5000" width="10000" height="10000" fill="{wall}"/><rect x="-5000" y="620" width="10000" height="5000" fill="{floor}"/><path d="M-5000,620 H5000" stroke="#536067" stroke-width="7"/>'
def set_(name,svg,front='',seated=False):
 f=assets/f'{name}.svg';f.write_text('<svg xmlns="http://www.w3.org/2000/svg" overflow="visible" width="1280" height="720" viewBox="0 0 1280 720">'+svg+'</svg>')
 design['sets'][name]={'svg_file':str(f.with_suffix('')),'m_px':200,'objects':[],'regions':regions,'characters':{id:{'x_m':x,'pose':'sit' if seated else 'stand'} for id,x in {'lena':3.08,'nika':3.35,'anton':3.55}.items()}}
 if front:design['sets'][name]['front_svg']=front
# Reuse recognizable scenery, but never the rejected floating hand/foot illustrations.
kitchen=(P/'video/v2/sets/kitchen.svg').read_text();kitchen=kitchen[kitchen.index('>')+1:kitchen.rindex('</svg>')]
radiator='<path d="M460,498 H670 M460,552 H670" stroke="#b0b9b7" stroke-width="9"/>'+''.join(f'<rect x="{x}" y="480" width="21" height="94" rx="7" fill="#b9c7c8"/>' for x in range(466,665,25))
calendar='<rect x="730" y="190" width="95" height="88" fill="#c6c6b5"/><text x="742" y="219" font-family="Arial" font-size="20" fill="#58646a">ИЮЛЬ</text><text x="756" y="257" font-family="Arial" font-size="32" fill="#58646a">12</text>'
counter='<path d="M775,520 H1020 V545 H775Z M790,545 V620 H808 V545 M988,545 V620 H1006 V545" fill="#6c6e63"/><rect x="790" y="482" width="18" height="36" rx="5" fill="#35414a"/><rect x="792" y="485" width="14" height="29" fill="#aebcb8"/>'
set_('kitchen',kitchen+radiator+calendar+counter)
closed=(P/'video/v2/sets/hall_closed.svg').read_text();closed=closed[closed.index('>')+1:closed.index('<rect x="758"')]
opened=(P/'video/v2/sets/hall_still.svg').read_text();opened=opened[opened.index('>')+1:opened.index('<rect x="758"')]
for name,state in [('hall_closed','still'),('hall_still','still'),('hall_turned','turned'),('hall_raised','raised')]:set_(name,(closed if name=='hall_closed' else opened)+mirrors[state])
blanket='<path d="M548,554 Q570,505 615,530 Q663,505 704,532 Q740,510 780,547 L805,620 H540Z" fill="#788d88"/><path d="M760,534 L780,547 L805,620 H776Z" fill="#5f7773"/>'
set_('huddle',closed+mirrors['still'],blanket,True)
set_('huddle_preview',closed+mirrors['touch'],blanket,True)
set_('wall',base()+'<path d="M958,160 V620" stroke="#dec58e" stroke-width="6"/>')
# The same opening remains in the same wall. The interior is shown as a real room, not an abstract cell.
opening=(P/'video/v2/sets/opening.svg').read_text();opening=opening[opening.index('>')+1:opening.rindex('</svg>')]
opening_far=(P/'video/v2/sets/opening_far.svg').read_text();opening_far=opening_far[opening_far.index('>')+1:opening_far.rindex('</svg>')]
opening_far=opening_far[:opening_far.index('<rect x="920"')]+mirrors['far_people']+'</g>'
set_('opening',opening)
set_('opening_far',opening_far)
refuge=base(True)+'<rect x="410" y="180" width="175" height="440" fill="#657b85"/><path d="M420,610 L575,470 V610Z" fill="#bdced2"/><path d="M400,175 H595 V625" stroke="#cfb27a" stroke-width="12" fill="none"/><path d="M780,545 H1040 V580 H780Z M795,580 V620 M1025,580 V620" stroke="#6c5d49" stroke-width="12" fill="#b1a28a"/>'
set_('refuge',refuge)
set_('warm_family',refuge,blanket.replace('#788d88','#b5aa8e').replace('#5f7773','#938b75'),True)
# Body-connected gestures: point toward the window, support the child's upper arms, or inspect one's own palm.
point= {'L':{'h':[-1.3,-.2],'hand':'point','abs':90}}
care={'lena':{'R':{'h':[.68,1.76],'hand':'open','abs':0}},'anton':{'L':{'h':[-.4,1.96],'hand':'open','abs':0}}}
def actor(id,pose='stand',expr='worried',**kw):
 return {'id':id,'pose':pose,'expr':expr,**kw}
def family(pose='stand',support=False,relief=False):
 return [actor(id,pose,expr='neutral' if relief else 'worried',**({'pose_override':care[id]} if support and id in care else {})) for id in ['anton','lena','nika']]
def single(id,pose='stand',expr='worried',**kw):return [actor(id,pose,expr,**kw)]
current=None;shots=None
sfx=[(24,'power','power',.8),(50,'door_open','door',.5),(69,'door_close','door',.5),(122,'space','shift',1.6),(155,'step','cloth',.5)]
def scene(title,place):
 global current,shots
 c=next(s for s in plan['scenes'] if s['title']==title);current={'title':title,'f0':round(c['start']*30),'f1':round(c['end']*30),'events':[]};film['scenes'].append(current);shots=[];design['scenes'][title]={'set':place,'shots':shots}
 for e in plan['speech']:
  if e['scene']==title:current['events'].append({'id':e['id'],'kind':'speech','frame':round((e['start']-c['start'])*30),'frames':max(1,round((e['slot_end']-e['start'])*30)),'voice':e['voice'],'text':e['text']})
 for t,id,kind,dur in sfx:
  if c['start']<=t<c['end']:current['events'].append({'id':id,'kind':'sound','frame':round((t-c['start'])*30),'frames':round(dur*30),'sfx':kind})
def shot(t,id,action,place,focus,actors=(),frame='medium_close',view=None,move=False,night=False):
 current['events'].append({'id':id,'kind':'action','frame':round(t*30)-current['f0'],'action':action})
 d={'id':id,'event':id,'frame':frame,'focus':focus,'subjects':[focus],'cast':list(actors),'set':place,'lead':0,'intent':action}
 if view:d['view']=[*view,view[2]*16/9]
 if move:d['move']={'preset':'push','scale':.98}
 if night:d['light']={'state':'night','palette':'fluorescent'}
 shots.append(d)
scene('Июль','kitchen')
shot(0,'establish','Ника и родители у настоящего окна. Видны комната, снег и календарь.','kitchen','window',family(),'medium',view=[430,120,395])
shot(4.5,'nika_window','Ника указывает на иней. Плечо, локоть и кисть остаются в кадре.','kitchen','nika',single('nika',pose_override=point),'medium',view=[570,365,190])
shot(9,'nika_speaks','Ника объясняет матери, что иней внутри квартиры.','kitchen','nika',single('nika',gaze={'target':'lena'}))
shot(12.6,'mother_window','Лена отводит взгляд от окна к дочери.','kitchen','lena',single('lena',gaze={'target':'nika'}))
shot(15.7,'father_forecast','Антон пытается понять, почему прогноз не совпал с реальностью.','kitchen','anton',single('anton'))
shot(19.8,'radiator_test','Лена проверяет батарею; кисть соединена с её телом.','kitchen','radiator',single('lena',pose_override={'L':{'h':[-1.2,2.1],'hand':'flat','abs':0}}),'medium',view=[445,290,240])
scene('Дом остывает','kitchen')
shot(24,'power_loss','Свет гаснет. Семья остаётся в той же кухне.','kitchen','nika',family(),'medium',view=[520,250,270],night=True)
shot(29.7,'boots_question','Ника прижимается к матери.','kitchen','nika',single('nika'),night=True)
shot(32,'boots_answer','Лена отвечает дочери и осознаёт, что они не готовы к холоду.','kitchen','lena',single('lena',gaze={'target':'nika'}),night=True)
shot(36.9,'car_plan','Антон предлагает согреться в машине.','kitchen','anton',single('anton'),night=True)
shot(41.8,'stay_together','Лена настаивает, чтобы семья пошла вместе.','kitchen','lena',single('lena',gaze={'target':'anton'}),night=True)
shot(45.7,'failed_phone','Антон переводит взгляд от телефона к семье.','kitchen','anton',single('anton'),night=True)
scene('Зеркало','hall_closed')
shot(50,'blocked_stairs','Дверь открылась. Во льду вся лестница; семья видна у входа.','hall_still','stairs',family(),'medium',view=[370,140,480],night=True)
shot(53.8,'gather_child','Лена собирает Нику рядом с собой.','hall_still','nika',family(support=True),'medium',view=[565,275,200],night=True)
shot(56.5,'early_turn','В зеркале Антон уже повернулся, настоящий ещё стоит боком.','hall_turned','mirror',single('anton','stand_side'),'medium',view=[655,230,250],night=True)
shot(60,'father_question','Антон поворачивается к дочери.','hall_turned','anton',single('anton'),night=True)
shot(62,'child_explains','Ника уточняет, что видела в зеркале.','hall_turned','nika',single('nika'),night=True)
shot(65.8,'test_reflection','Антон поднимает руку: теперь зеркало повторяет её правильно.','hall_raised','mirror',single('anton',pose_override={'R':{'h':[.9,-.4],'hand':'flat'}}),'medium',view=[655,230,250],night=True)
shot(67.7,'retreat','Лена уводит дочь от двери.','hall_raised','lena',family(support=True),'medium',view=[565,275,200],night=True)
shot(69,'door_shuts','Дверь закрылась с тем же звуком, семья отступила от неё.','hall_closed','lena',family(support=True),'medium',view=[565,275,200],night=True)
shot(72,'deny','Антон старается не смотреть на зеркало.','hall_closed','anton',single('anton',gaze={'target':'nika'}),night=True)
scene('Ночь','huddle')
shot(78,'night_family','Все трое сидят под одним одеялом. Видны лица и связанные с телами руки.','huddle','nika',family('sit'),'medium',view=[560,340,230],night=True)
shot(82,'cold_child_reaction','Ника слушает мать, сжав плечи от холода.','huddle','nika',single('nika','sit',expr='sad'),night=True)
shot(84.7,'mother_checks','Лена следит за ответом дочери, а не за абстрактной кистью.','huddle','lena',single('lena','sit',gaze={'target':'nika'}),night=True)
shot(89.2,'numb_child','Ника с трудом отвечает матери.','huddle','nika',single('nika','sit',expr='sad'),night=True)
shot(91.8,'fixer','Антон собирается снова заняться батареей.','huddle','anton',single('anton','sit'),night=True)
shot(95.8,'join_us','Лена зовёт его обратно к ним.','huddle','lena',single('lena','sit',gaze={'target':'anton'}),night=True)
shot(99.7,'second_reflection','Ника замечает, что отражение снова действует раньше человека.','huddle_preview','nika',single('nika','sit',expr='afraid'),night=True)
shot(103,'mirror_preview','Сидящий Антон и его стоящее отражение в одном пространстве.','huddle_preview','mirror',single('anton','sit'),'medium',view=[655,230,250],night=True)
scene('Тепло за стеной','huddle_preview')
shot(108,'mirror_comparison','Настоящий Антон остаётся сидеть; отражение указывает на стену.','huddle_preview','mirror',single('anton','sit'),'medium',view=[655,230,250],night=True)
shot(112.5,'decide_test','Антон следит за отражением, затем смотрит на настоящую стену.','wall','anton',single('anton','sit'),night=True)
shot(115.7,'touch_wall','Антон касается стены. Его голова, плечо и вся рука видны вместе.','wall','anton',single('anton',x_m=4.45,pose_override={'R':{'h':[1.4,-.45],'hand':'flat'}}),'medium',view=[835,230,225],night=True)
shot(119.7,'mother_doubt','Лена смотрит на наружную стену.','wall','lena',single('lena'),night=True)
shot(123.6,'warm_opening','За стеной обнаруживается обычная тёплая комната со стулом.','opening','opening',single('anton',x_m=4.45),'medium',view=[850,140,350])
shot(126.7,'nika_people','Ника замечает другого взрослого с ребёнком.','opening_far','opening',single('nika',x_m=4.45),'medium',view=[850,140,350])
shot(130.7,'parents_see','Лена подтверждает, что тоже видит комнату.','opening','lena',single('lena'))
shot(134,'offer_space','Семья и проход в одном кадре: ясно, куда можно войти.','opening','opening',[actor('anton',x_m=4.5),actor('lena',x_m=4.0),actor('nika',x_m=4.25)],'medium',view=[750,160,440])
scene('Порог','opening')
shot(138,'can_return','Лена боится неизвестного по другую сторону стены.','opening','lena',single('lena'))
shot(141.8,'survival_choice','Антон отвечает, глядя на дочь.','opening','anton',single('anton',gaze={'target':'nika'}))
shot(146.7,'dont_let_go','Ника просит родителей не отпускать её.','opening','nika',single('nika',expr='afraid'))
shot(149.7,'promise','Лена отвечает дочери.','opening','lena',single('lena',gaze={'target':'nika'}))
# Establish the family at the opening, then cut to the same left-to-right arrangement inside.
near=[actor('anton',x_m=5.45,pose_override=care['anton']),actor('lena',x_m=4.98,pose_override=care['lena']),actor('nika',x_m=5.25)]
shot(152.7,'cross_as_family','Семья у порога. Все три человека видны целиком, без оторванных ног или рук.','opening','nika',near,'medium',view=[955,235,230])
shot(157,'inside_together','Та же семья уже на тёплой стороне; холодный коридор остаётся за дверью.','refuge','nika',family(support=True),'medium',view=[560,265,240])
scene('До утра','warm_family')
shot(162,'warm_check','Лена разговаривает с Никой под тёплым одеялом.','warm_family','lena',single('lena','sit',expr='neutral',gaze={'target':'nika'}))
shot(163.2,'feel_fingers','Ника сама поднимает ладонь, оставаясь в кадре целиком по пояс.','warm_family','nika',single('nika','sit',expr='glad',pose_override={'R':{'h':[.85,.1],'hand':'flat','abs':180}}),'medium',view=[620,410,140])
shot(168.7,'mother_relief','Лена отвечает дочери.','warm_family','lena',single('lena','sit',expr='neutral',gaze={'target':'nika'}))
shot(172,'family_safe','Все трое рядом в тёплой комнате.','warm_family','nika',family('sit',relief=True),'medium',view=[560,345,240])
shot(176,'child_alive','Ника смотрит на родителей. Это живой ответ, а не непонятный рисунок пальцев.','warm_family','nika',single('nika','sit',expr='glad'),'close')
# Speech durations become actual clip lengths when recordings exist; slots are still enforced.
clips=P/'renders/v3/clips'
voice_tl=P/'renders/v3/dialogue.timeline.json'
if voice_tl.exists():
 import soundfile as sf
 entries=[e for e in json.loads(voice_tl.read_text()) if 'turn' in e]
 assert len(entries)==len(plan['speech'])
 for row,e in zip(plan['speech'],entries):
  wav=clips/f"{e['turn']:02d}_{e['voice']}.wav";info=sf.info(wav);dur=info.duration
  if dur>row['slot_end']-row['start']+.02:raise ValueError(f"{row['id']}: take {dur:.2f}s exceeds slot {row['slot_end']-row['start']:.2f}s")
  for s in film['scenes']:
   for ev in s['events']:
    if ev['id']==row['id']:ev['frames']=max(1,math.ceil(dur*30))
tl=videofilm.timeline(film)
for s in tl['scenes']:
 mapping={tl['entries'][i]['id']:n for n,i in enumerate(videodesign.beats(tl,s),1)}
 for sh in design['scenes'][s['title']]['shots']:
  sh['beats']=[mapping[sh.pop('event')]]
  # Acting uses real cue tracks, which take priority over static shot expression fields.
  for a in sh['cast']:design['scenes'][s['title']].setdefault('cues',[]).append({'beat':sh['beats'][0],'actor':a['id'],'expr':a.get('expr','worried')})
  if sh['id']=='touch_wall':sh['light']={'state':'point_source','source':{'at_m':[4.8,1.35],'radius_m':1.5,'color':'#ffd597'}}
used={sh['set'] for s in design['scenes'].values() for sh in s['shots']}
design['sets']={k:v for k,v in design['sets'].items() if k in used}
source=P/'development/v3.film.json';source.write_text(json.dumps(film,ensure_ascii=False,indent=2)+'\n');source.with_suffix('.design.json').write_text(json.dumps(design,ensure_ascii=False,indent=2)+'\n')
fmt=json.loads((P/'video/v2/final-format.json').read_text());fmt['id']='do-vesny-v3';(P/'video/v3/format.json').write_text(json.dumps(fmt,indent=2)+'\n')
p=videopreprod.prepare(source,P/'renders/v3/pre',fmt=fmt,captions=True)
findings=videogates.run(p);(P/'renders/v3/pre/findings.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fatal':p['fatal'],'shots':sum(len(s['shots']) for s in design['scenes'].values()),'findings':findings},ensure_ascii=False,indent=2))

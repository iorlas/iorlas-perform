"""Reproducible action-led v2 edit. Preserves every v1 source and render."""
import copy,json,sys
from pathlib import Path
P=Path(__file__).resolve().parents[1]
KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
sys.path.insert(0,str(KIT/'scripts'))
import videofilm,videodesign,videopreprod,videogates
A=P/'video/v2/sets';A.mkdir(parents=True,exist_ok=True)
CAST=json.loads((P/'video/v2/cast.json').read_text())
F=json.loads((P/'video/v2/fragments.json').read_text())
film={'schema':'film-timeline/1','fps':30,'frames':5400,'scenes':[]}
design={'schema':'scene-design/2','offscreen':['weather'],'world':{'world_id':'do-vesny','default_style':'serious','worlds':{'do-vesny':{'default_style':'serious'}}},'stage':{'H':500,'floor':620,'m_px':200},'cast':{id:{'id':id,'rig':'proto@0.2.0','char':ch,'expr':'worried'} for id,ch in CAST.items()},'sets':{},'scenes':{}}
regions={'crossing_feet':[545,300,300,320],'foot':[450,380,220,220],'window':[450,145,230,300],'phone':[580,430,100,160],'tap':[530,400,250,140],'kettle':[570,400,150,150],'boots':[570,440,230,160],'shoes':[570,440,230,160],'keys':[610,455,100,80],'stairs':[400,190,280,420],'mirror':[758,190,160,400],'hands':[530,260,300,300],'seam':[950,160,20,460],'opening':[950,160,220,460],'boundary':[940,160,240,460]}

def txt(x,y,t,size=24,c='#e8e7dd'):
 return f'<text x="{x}" y="{y}" font-family="Arial" font-size="{size}" fill="{c}">{t}</text>'
def shell(warm=False):
 wall,floor=('#ab9676','#7c6b57') if warm else ('#899398','#626f76')
 return f'<rect x="-5000" y="-5000" width="10000" height="10000" fill="{wall}"/><rect x="-5000" y="620" width="10000" height="5000" fill="{floor}"/><path d="M0,620 H1280" stroke="#536067" stroke-width="7"/>'
def window():
 return '<rect x="440" y="130" width="250" height="320" fill="#b9cdd4"/><path d="M450,355 H680 V440 H450Z M450,330 V230 H510 V210 H570 V230 H630 V250 H680 V350Z" fill="#6b8190"/><path d="M450,380 Q530,300 580,380 Q640,340 680,380 V440 H450Z" fill="#e0e8e5"/><path d="M480,335 L550,315 L610,335Z M547,315 V392" stroke="#7a7869" stroke-width="7" fill="#b3b39c"/><path d="M440,130 H690 V450 H440Z M565,135 V445 M445,290 H685" stroke="#d4d7cd" stroke-width="11" fill="none"/><path d="M450,440 L475,384 L500,417 L522,361 L550,416 L582,382 L605,423 L630,388 L655,416 L680,370 V440Z" fill="#d9e9ec"/>'
def stairs():
 return '<rect x="390" y="155" width="305" height="465" fill="#283d4b"/><path d="M405,570 L680,375 V620 H405Z M405,470 L680,275 V320 L405,515Z M405,370 L680,175 V220 L405,415Z" fill="#b9d4df"/><path d="M410,590 L680,420 M410,490 L680,320" stroke="#e3edf0" stroke-width="12"/><path d="M390,155 H695 V620 H680 V170 H405 V620 H390Z" fill="#b6b9ae"/>'
def opening(far=False):
 s='<rect x="800" y="160" width="220" height="460" fill="#d8b87b"/><rect x="815" y="176" width="190" height="444" fill="#b19a76"/><path d="M815,550 H1005 V620 H815Z" fill="#786951"/><path d="M855,480 V385 H940 V480 M855,425 H940 M860,480 V550 M935,480 V550" stroke="#7c674f" stroke-width="12" fill="none"/><path d="M855,420 Q890,400 940,425 V450 H855Z" fill="#ddd3b8"/>'
 if far:s+='<rect x="920" y="240" width="70" height="160" fill="#d4b57e"/><path d="M935,390 V300 Q950,277 964,300 V390Z" fill="#595d5a"/><ellipse cx="950" cy="275" rx="13" ry="16" fill="#595d5a"/><path d="M942,325 Q980,292 980,330 L968,350Z" fill="#8b8070"/><ellipse cx="974" cy="308" rx="7" ry="9" fill="#c9ac91"/>'
 return '<g transform="translate(150,0)">'+s+'</g>'
# Each drawing is a stage state; placement, speech/mouths and cameras remain shared-engine data.
def asset(name,body,chars=None):
 path=A/f'{name}.svg';path.write_text('<svg xmlns="http://www.w3.org/2000/svg" overflow="visible" width="1280" height="720" viewBox="0 0 1280 720">'+body+'</svg>')
 positions={'anton':3.55,'lena':3.08,'nika':3.35}
 design['sets'][name]={'svg_file':str(path.with_suffix('')),'m_px':200,'characters':{id:{'x_m':x,'pose':'stand'} for id,x in positions.items()},'objects':[],'regions':regions,'light':'day'}
 if chars:
  for id,s in chars.items():design['sets'][name]['characters'][id].update(s)
asset('kitchen',shell()+window())
asset('phone',shell()+f'<rect x="580" y="430" width="100" height="160" rx="9" fill="#35414a"/><rect x="586" y="438" width="88" height="143" fill="#bdc9c4"/>'+txt(593,466,'12 ИЮЛЯ',13,'#394b56')+txt(594,513,'+24°',29,'#394b56')+txt(592,551,'ПРОГНОЗ',12,'#52656a'))
asset('tap_live',shell()+'<path d="M540,490 V450 Q540,418 590,418 H640 V450" stroke="#b5c0ba" stroke-width="15" fill="none"/><path d="M640,450 V520" stroke="#d0e5e7" stroke-width="5"/><path d="M520,520 H780 V555 H520Z" fill="#465a64"/>')
asset('tap_dead',shell()+'<path d="M540,490 V450 Q540,418 590,418 H640 V450" stroke="#b5c0ba" stroke-width="15" fill="none"/><path d="M520,520 H780 V555 H520Z" fill="#465a64"/>')
for name,lit in [('kettle_on',True),('kettle_off',False)]:
 asset(name,shell()+'<path d="M590,535 L600,430 Q645,412 680,430 L700,535Z" fill="#b4b9ac"/><path d="M680,450 Q740,452 701,505" stroke="#b4b9ac" stroke-width="13" fill="none"/><rect x="580" y="537" width="130" height="10" fill="#414d52"/>'+f'<rect x="649" y="518" width="12" height="7" fill="{"#e1a174" if lit else "#414d52"}"/>')
asset('shoes_wet',shell()+'<path d="M575,565 Q580,520 620,530 L660,550 H704 Q726,554 724,580 H575Z" fill="#9a9b8c"/><path d="M578,580 H724" stroke="#5c6464" stroke-width="7"/><path d="M620,538 L656,551 M616,546 L650,559" stroke="#d4d2bf" stroke-width="5"/><path d="M560,590 Q630,576 740,590" stroke="#8bafb7" stroke-width="8" fill="none"/>')
asset('summer_box',shell()+'<path d="M560,480 H780 V600 H560Z" fill="#8b775f"/><path d="M582,550 Q600,510 630,550 V575 H580Z M670,550 Q696,510 730,550 V575 H670Z" fill="#b5ae96"/><path d="M591,539 L619,564 M680,539 L719,564" stroke="#675a4f" stroke-width="7"/>')
asset('keys',shell()+'<ellipse cx="636" cy="484" rx="15" ry="18" stroke="#b2b4a5" stroke-width="7" fill="none"/><path d="M640,500 V542 H654 M643,529 H658" stroke="#b2b4a5" stroke-width="8"/>')
for name,state in [('hall_still','still'),('hall_turned','turned'),('hall_raised','raised'),('hall_touch','touch')]:asset(name,shell()+stairs()+F['mirror_'+state])
blanket='<path d="M530,470 Q620,435 700,469 Q793,441 850,491 L885,620 H520Z" fill="#748583"/><path d="M800,477 L850,491 L885,620 H830Z" fill="#5b706f"/>'
asset('hall_closed',shell()+'<rect x="390" y="155" width="305" height="465" fill="#73756b"/><path d="M408,176 H677 V603 H408Z" stroke="#93978a" stroke-width="8" fill="none"/><rect x="650" y="360" width="25" height="9" rx="4" fill="#b0b2a1"/>'+F['mirror_still'])
asset('huddle',shell()+F['mirror_still']+blanket)
asset('huddle_preview',shell()+F['mirror_touch']+blanket+'<path d="M887,260 V400" stroke="#d6bc82" stroke-width="4"/>')
asset('seam',shell()+F['mirror_touch']+'<path d="M958,160 V620" stroke="#dcc38e" stroke-width="8"/>')
asset('opening',shell()+opening())
asset('opening_far',shell()+opening(True))
asset('refuge',shell(True)+'<path d="M450,620 V170 H650 V620" stroke="#857b65" stroke-width="12" fill="#65747d"/><path d="M455,620 L645,500 V620Z" fill="#c7dce3"/><path d="M730,620 V410 H845 V620 M730,480 H845" stroke="#6c5a48" stroke-width="14" fill="none"/>')
asset('shoes_dry',shell(True)+'<path d="M560,510 Q610,480 690,518 L730,582 Q650,603 570,575Z" fill="#d3cbb5"/><path d="M575,535 Q625,520 712,556" stroke="#aca58f" stroke-width="12" fill="none"/>')
asset('boundary',shell()+opening()+'<path d="M940,160 L915,228 L945,286 L920,352 L945,415 L922,482 L945,548 L920,620 H950 V160Z" fill="#dce9e9"/>')
for name in ['frost_hand','warm_hand','warm_hand_lena','weak_grip','supported_wrist','grip_open_warm','strong_grip','connected']:asset(name,shell(name in ['grip_open_warm','strong_grip','connected'])+F[name])
asset('adult_window',shell()+F['frost_hand'].replace('#ba957d','#4c5e67').replace('#e2bfa8','#d3b095'))
asset('slip_foot',shell()+stairs())
asset('crossing_feet',shell(True)+'<path d="M-5000,-5000 H670 V620 H-5000Z" fill="#74838b"/><path d="M670,0 V620" stroke="#d5bd87" stroke-width="12"/><g transform="translate(0,15)"><path d="M715,280 H755 L748,570 H712Z M783,265 H823 L818,575 H780Z" fill="#55565a"/><path d="M707,563 H747 L764,582 Q777,599 760,602 H698 Q689,586 707,563Z M779,568 H819 L839,585 Q850,602 833,605 H769 Q761,588 779,568Z" fill="#655a50"/><path d="M698,603 H760 M769,606 H833" stroke="#a9a28e" stroke-width="6"/></g>')
# Shot construction: actions are genuine timeline events, with optional separately timed sound/speech.
current=None;shots=[]
def seq(title,a,b,place):
 global current,shots
 current={'title':title,'f0':round(a*30),'f1':round(b*30),'events':[]};film['scenes'].append(current);shots=[];design['scenes'][title]={'set':place,'shots':shots}
def shot(t,id,action,place,focus,cast=(),frame='insert',view=None,over=None,expr='worried',move=False):
 event={'id':id,'kind':'action','frame':round(t*30)-current['f0'],'action':action};current['events'].append(event)
 sh={'id':id,'event':id,'frame':frame,'focus':focus,'subjects':[focus],'cast':[{'id':x,'pose':'stand','expr':expr} if isinstance(x,str) else x for x in cast],'set':place,'lead':0,'intent':action}
 if view:sh['view']=[*view,view[2]*16/9]
 if over:sh['overlays']=over
 if move:sh['move']={'preset':'push','scale':.97}
 shots.append(sh)
def speech(t,id,voice,text,length):current['events'].append({'id':id,'kind':'speech','frame':round(t*30)-current['f0'],'frames':round(length*30),'voice':voice,'text':text})
def sound(t,id,kind,length=.3):current['events'].append({'id':id,'kind':'sound','frame':round(t*30)-current['f0'],'frames':round(length*30),'sfx':kind})
def actor(id,pose='stand',**k):return {'id':id,'pose':pose,**k}
seq('Лёд в июле',0,22,'kitchen')
shot(0,'ice','Ника очищает ладонью иней изнутри.','frost_hand','hands',view=[520,240,330],move=True)
shot(4,'nika_window','Ника замечает снег за летним окном.','kitchen','nika',['nika'],'medium_close',move=True)
shot(8,'forecast','12 июля. Прогноз всё ещё обещает +24.','phone','phone')
speech(8.4,'weather_line','weather','Этот год обещает стать ещё теплее.',3.5)
sound(11.8,'tv_break','static',.5)
shot(12,'courtyard','Засыпанный снегом летний зонт во дворе.','kitchen','window',view=[435,120,270])
shot(16,'seal','Антон проверяет уплотнитель, замечает масштаб снегопада.','adult_window','hands',view=[530,245,310])
speech(17,'dad_call','nika','Пап?',1)
shot(19,'father_look','Он переводит взгляд с окна на дочь.','kitchen','anton',['anton'],'close')
seq('Дом перестаёт греть',22,48,'kitchen')
shot(22,'tap_live','Последняя струйка воды.','tap_live','tap');sound(22,'water','water',2)
shot(26,'tap_dead','Вода прекращается.','tap_dead','tap')
shot(29.4,'kettle_on','Красный огонёк чайника.','kettle_on','kettle');sound(29.4,'switch','click')
shot(32,'kettle_off','Погасли огонёк и свет.','kettle_off','kettle');sound(32,'power','power',.8)
shot(35,'wet_shoe','Лена снимает мокрый кед.','shoes_wet','shoes')
shot(39,'summer_shoes','В коробке только летняя обувь.','summer_box','boots');speech(40,'winter_boots','lena','Зимние на даче.',2)
shot(43,'lena_blanket','Лена закутывает Нику.','huddle','lena',['lena','nika'],'medium',view=[520,180,380])
shot(46,'car_keys','Антон берёт ключи.','keys','keys');speech(46,'car_heat','anton','В машине есть печка.',2)
seq('Лестница и зеркало',48,75,'hall_still')
shot(48,'at_door','Все трое у двери.','hall_closed','anton',['anton','lena','nika'],'medium',view=[490,150,430])
shot(52,'stairs','Лёд перекрыл лестницу.','hall_still','stairs',view=[380,150,330]);sound(52,'door_open','door',.5)
shot(56,'failed_step','Антон оступается и удерживается у перил.','slip_foot','foot',view=[390,300,300],over=[{'kind':'svg','space':'set','rect':[450,380,190,220],'viewBox':[0,0,220,220],'svg':'<path d="M85,0 H140 L132,100 L170,120 Q190,140 175,152 H70 Q60,135 74,116Z" fill="#42474c"/><path d="M70,117 Q99,105 132,111 L171,128 Q192,143 175,154 H68Z" fill="#55534c"/><path d="M68,154 H175" stroke="#999b8e" stroke-width="6"/>','motion':{'from':[0,0,1,0],'to':[28,24,1,8],'duration':.7},'fade':False}]);sound(56.2,'slip','scrape',.5)
shot(59,'early_reflection','Отражение уже повернулось; Антон ещё боком.','hall_turned','mirror',[actor('anton','stand_side')],view=[640,180,290])
shot(62,'actual_turn','Теперь настоящий Антон поворачивается.','hall_turned','mirror',['anton'],view=[640,180,290])
shot(65,'nika_mirror','Ника смотрит на зеркало, затем на отца.','hall_turned','nika',['nika'],'close');speech(65,'dad_mirror','nika','Пап?',1.2)
shot(68,'test_mirror','Он поднимает руку. Отражение синхронно.','hall_raised','mirror',[actor('anton',pose_override={'R':{'h':[.9,-.4],'hand':'flat'}})],view=[640,180,290])
shot(72,'retreat','Лена уводит Нику от двери.','hall_closed','lena',['lena','nika'],'medium',view=[520,180,380]);sound(72,'door_shut','door',.5)
seq('Холод и подсказка',75,105,'huddle')
shot(75,'cold_family','Семья сжалась под одним одеялом.','huddle','nika',[actor('anton','slump_sit'),actor('lena','slump_sit'),actor('nika','slump_sit')],'medium',view=[505,265,370])
shot(80,'lena_test','Лена просит ответить на прикосновение.','huddle','lena',[actor('lena','slump_sit')],'close');speech(80.3,'squeeze_request','lena','Сожми.',1.2)
shot(84,'failed_grip','Ника не может сомкнуть пальцы.','weak_grip','hands',view=[530,245,310])
shot(89,'anton_stops','Антон перестаёт снова проверять батарею.','huddle','anton',[actor('anton','slump_sit')],'medium_close')
shot(94,'preview_touch','В зеркале он уже стоит у стены. Настоящий ещё сидит.','huddle_preview','mirror',[actor('anton','slump_sit')],view=[640,180,290])
shot(100,'watch_seam','Антон замечает янтарную черту в отражении.','huddle_preview','mirror',view=[740,175,245],move=True)
seq('Тёплая стена',105,134,'seam')
shot(105,'test_spot','Антон встаёт и проверяет место из отражения.','seam','anton',[actor('anton',x_m=4.45,pose_override={'R':{'h':[1.4,-.45],'hand':'flat'}})],'medium_close');speech(107,'lena_call','anton','Лена.',1)
shot(110,'warm_palm','Он касается тёплого участка.','warm_hand','hands',view=[530,245,310])
shot(114,'second_witness','Лена сама проверяет тепло.','warm_hand_lena','hands',view=[530,245,310])
shot(118,'seam_opens','Тонкая линия становится проходом.','seam','seam',view=[875,130,285]);sound(118,'space_shift','shift',2)
shot(122,'warm_room','За наружной стеной стул и сухая ткань.','opening','opening',view=[915,135,285])
shot(127,'other_family','В дальнем проёме другой взрослый держит ребёнка.','opening_far','opening',view=[930,145,275])
shot(131,'nika_waits','Ника ждёт, опустив руки.','opening','nika',['nika'],'close')
seq('Вместе через порог',134,160,'opening')
shot(134,'offer','Антон протягивает открытую ладонь.','opening','anton',[actor('anton',pose_override={'L':{'h':[-1.1,1.25],'hand':'open'}})],'medium_close');speech(135,'together_line','anton','Вместе.',1.2)
shot(138,'supported_grip','Руки взрослых поддерживают детское запястье.','supported_wrist','hands',view=[530,245,310])
shot(142,'first_step','Антон проверяет пол и оборачивается к семье.','opening','anton',[actor('anton',x_m=4.9,pose_override={'L':{'h':[-1.2,1.3],'hand':'open'}})],'medium_close')
shot(147,'crossing','Ника переступает тёплую границу; рядом ноги взрослых.','crossing_feet','crossing_feet',view=[535,280,330],over=[{'kind':'svg','space':'set','rect':[575,347,145,290],'viewBox':[0,0,145,290],'svg':'<path d="M48,0 H81 L76,242 H40Z" fill="#5b7280"/><path d="M39,233 H76 L107,251 Q125,266 111,273 H29 Q20,257 39,233Z" fill="#9d9b8b"/><path d="M29,273 H111" stroke="#cfccb8" stroke-width="5"/><path d="M64,241 L86,251 M59,249 L81,259" stroke="#ddd9c7" stroke-width="3"/>','motion':{'from':[0,-14,1,-5],'to':[75,0,1,0],'duration':1.6},'fade':False}]);sound(147.8,'threshold_step','cloth',.7)
shot(150,'nika_inside','Ника на тёплой стороне. Родители рядом за кадром.','refuge','nika',['nika'],'close',expr='neutral')
shot(153,'inside','Все трое на тёплой стороне. Позади виден холодный коридор.','refuge','nika',['anton','lena','nika'],'medium',view=[520,180,380])
shot(157,'lena_checks','Лена приседает рядом с дочерью.','refuge','lena',['lena'],'close')
seq('Пальцы снова слушаются',160,180,'refuge')
shot(160,'dry_feet','Мокрые кеды сменились сухой тканью.','shoes_dry','shoes')
shot(164,'nika_reaches','Ника сама протягивает руку.','refuge','nika',['nika'],'close',expr='neutral')
shot(167,'grip_returns','Пальцы смыкаются вокруг папиного пальца.','grip_open_warm','hands',view=[530,245,310],over=[{'kind':'svg','space':'set','rect':[530,260,300,300],'viewBox':[530,260,300,300],'svg':F['grip_open_warm'],'states':[{'offset':1,'svg':F['strong_grip']}],'fade':False}]);sound(167,'cloth','cloth',.7)
shot(170,'parents_release','Антон ощущает сжатие; Лена выдыхает.','refuge','lena',['lena'],'close',expr='neutral')
shot(174,'frost_stops','Иней останавливается на тёплой границе.','boundary','boundary',view=[895,145,290])
shot(178,'last_hand','Дочь держится за руки обоих родителей.','connected','hands',view=[530,245,310])
# Physical blanket overlap in cold shots; no unexplained standing legs beneath it.
for name in ['huddle','huddle_preview']:
 design['sets'][name]['characters']['anton'].update(x_m=3.75)
for name in ['huddle','huddle_preview']:
 design['sets'][name]['front_svg']='<g transform="translate(0,45)"><path d="M510,500 Q560,418 615,477 Q666,428 720,477 Q795,422 864,485 L900,630 H500Z" fill="#748583"/><path d="M820,464 L864,485 L900,630 H840Z" fill="#5b706f"/></g>'
# Resolve stable event ids to legacy-compatible numeric beats at the seam only.
tl=videofilm.timeline(film)
for scene in tl['scenes']:
 indexes=videodesign.beats(tl,scene); mapping={tl['entries'][i]['id']:n for n,i in enumerate(indexes,1)}
 for sh in design['scenes'][scene['title']]['shots']:
  sh['beats']=[mapping[sh.pop('event')]]
  for ov in sh.get('overlays',[]):
   ov.setdefault('beat',sh['beats'][0])
   for state in ov.get('states',[]):state.setdefault('beat',sh['beats'][0])
source=P/'development/v2.film.json';source.write_text(json.dumps(film,ensure_ascii=False,indent=2)+'\n')
source.with_suffix('.design.json').write_text(json.dumps(design,ensure_ascii=False,indent=2)+'\n')
fmt=videopreprod.load_format(str(P/'video/format.json'));fmt.update(id='do-vesny-film-v2',size=[540,960],fps=30)
fmt['gates']['first_voice_by_s']=None
fmt['gates']['hook_s']=None
fmt['gates']['total_max_s']=180
fmt['gates']['total_target_s']=[170,180]
(P/'video/v2/format.json').write_text(json.dumps(fmt,indent=2)+'\n')
plan=videopreprod.prepare(source,P/'renders/v2/pre',fmt=fmt,captions=True)
findings=videogates.run(plan)
(P/'renders/v2/pre/findings.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fatal':plan['fatal'],'scenes':len(plan['groups']),'shots':sum(len(x['shots']) for x in plan['shots'].values()),'findings':findings},ensure_ascii=False,indent=2))

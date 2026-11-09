// Set A kitchen definition: objects with ids, layers, svg fragments.
const NOON=process.env.NOON==='1';
export const C={wall:NOON?'#f6dcc0':'#f2d3b4',wallS:'#e6bd98',glow:NOON?'#fdf0dc':'#f8e2c6',floor:'#d0a074',floorS:'#bc8a5e',cream:'#fbf0dc',creamS:'#e9d7b8',teal:'#8fc4bb',tealS:'#78ae a5'.replace(' ',''),wood:'#b7835a',woodS:'#9a6842',terra:'#e2845f',terraS:'#cb6c48',terraL:'#eca083',mint:'#cfe7dc',mintS:'#b0d1c2',red:'#d9533f',mus:'#ebb64e',musS:'#d29a33',brown:'#6b4630',green:'#7da46a',greenS:'#61894f',white:'#fffaf0',dark:'#5a4638',sky:NOON?'#d9f1fb':'#cfe6ee',blue:'#7fb2d6',blueS:'#689cc0',steel:'#aab8c0',steelS:'#8d9ca5'};
const R=(x,y,w,h,f,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const T=(x,y,s,t,f,x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="'Marker Felt','Marker Felt Wide',Helvetica,sans-serif" ${x2}>${t}</text>`;
const TH=(x,y,s,t,f,x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="bold" font-family="Helvetica,Arial,sans-serif" ${x2}>${t}</text>`;
const G=(tr,inner)=>`<g transform="${tr}">${inner}</g>`;
const MODE=+(process.env.LABELS||0);
const lab=(x,y,t,o)=>{if(!MODE)return '';const i=MODE-1,sz=o.s[i],c=o.c[i];
 if(MODE===3){const w=t.length*sz*0.64+8;return R(x-w/2,y-sz-1,w,sz+5,o.st||'#f6ecd8',2)+TH(x,y+1,sz,t,c);}
 return MODE===2?T(x,y,sz,t,c):TH(x,y,sz,t,c);};
export const objs=[];
const o=(id,layer,bbox,desc,svg,extra={})=>objs.push({id:'setA_kitchen_'+id,layer,bbox,desc,svg,...extra});
function leaf(bx,by,tx,ty,w,f,s){const mx=(bx+tx)/2,my=(by+ty)/2,dx=tx-bx,dy=ty-by,l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;
 return P(`M${bx} ${by} Q${mx+nx} ${my+ny} ${tx} ${ty} Q${mx-nx} ${my-ny} ${bx} ${by}Z`,f)+P(`M${bx} ${by} Q${mx} ${my} ${tx} ${ty} Q${mx-nx} ${my-ny} ${bx} ${by}Z`,s);}

// ---------- BG ----------
o('wall','bg',[0,0,1280,575],'back wall, warm peach + one corner shade',R(0,0,1280,575,C.wall)+R(0,0,1280,22,C.wallS));
o('floor','bg',[0,575,1280,145],'wood floor, flat + one band of shade',R(0,575,1280,145,C.floor)+R(0,690,1280,30,C.floorS));
o('rug','bg',[690,598,560,110],'sage rug under the table',R(690,598,560,110,C.teal,22)+R(704,610,532,86,C.tealS,16)+R(712,616,516,74,C.teal,12));
o('windowglow','bg',[520,40,420,340],'paler wall tone around the window = morning light halo',R(520,40,420,340,C.glow,46));
o('floorlight','bg',[600,575,420,145],'sun patch on floor from window (flat, translucent)',(NOON?P('M650 575 L850 575 L935 645 L735 645Z','#fff4cc','fill-opacity=".78"'):P('M640 575 L880 575 L1030 720 L690 720Z','#fdeab4','fill-opacity=".62"')));
o('shadow_table','bg',[760,630,490,60],'flat shadow of table on floor',P(NOON?'M776 636 L1234 636 L1242 656 L768 656Z':'M770 636 L1240 636 L1262 684 L744 684Z',C.floorS,'fill-opacity=".7"'));
o('shadow_island','bg',[240,630,340,60],'flat shadow of island on floor',P(NOON?'M256 636 L556 636 L564 656 L248 656Z':'M250 636 L560 636 L586 682 L226 682Z',C.floorS,'fill-opacity=".7"'));
o('backsplash','bg',[215,262,560,90],'teal backsplash behind stove area (background for the yellow jacket)',R(215,262,560,90,C.teal)+R(215,262,560,12,C.tealS));
// window
o('window','bg',[606,90,274,214],'window: white frame, sky, two panel blocks, cloud, sill',
 R(620,95,240,195,C.white,8)+R(634,109,212,167,C.sky)+
 R(640,172,100,104,'#b4c8d4')+R(745,206,95,70,'#9fb7c7')+
 [[652,184],[680,184],[708,184],[652,214],[680,214],[708,214],[758,218],[786,218],[814,218]].map(([x,y])=>R(x,y,14,18,'#e8f2f5')).join('')+
 R(700,122,92,22,C.white,11)+R(722,112,44,22,C.white,11)+
 R(736,109,8,167,C.white)+R(634,148,212,8,C.white)+
 R(606,290,268,13,C.white,4)+R(606,299,268,5,C.creamS,2),{light:'sun'});
o('curtains','bg',[596,86,290,224],'cream-peach drapes, tied smooth',
 P('M598 88 H652 Q640 180 650 246 Q632 262 636 308 H598Z','#f6cdb0')+P('M628 88 H652 Q640 180 650 246 Q632 262 636 308 H620Q632 250 616 200Z',  '#e8b394')+
 P('M880 88 H828 Q842 180 830 246 Q848 262 844 308 H884Z','#f6cdb0')+P('M862 88 H880 V308 H862Z','#e8b394'));
o('sill_plant','bg',[648,226,60,68],'aloe on the sill',
 leaf(676,262,650,224,9,C.green,C.greenS)+leaf(676,262,676,218,9,C.green,C.greenS)+leaf(676,262,702,226,9,C.green,C.greenS)+leaf(676,262,692,238,6,C.green,C.greenS)+
 P('M656 262 H696 L690 290 H662Z',C.terra)+P('M680 262 H696 L690 290 H680Z',C.terraS));
o('clock','bg',[138,28,70,70],'square wall clock showing 8:40 (late for work)',
 R(140,30,66,66,C.brown,10)+R(146,36,54,54,C.cream,6)+R(146,36,54,12,'#efe0c4',6)+R(170,40,6,8,C.dark)+R(170,78,6,8,C.dark)+R(150,60,8,6,C.dark)+R(188,60,8,6,C.dark)+
 `<path d="M173 63 L173 45 M173 63 L186 74" stroke="${C.dark}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`+R(170,60,7,7,C.red,2));
o('rail','bg',[546,186,66,70],'hook rail with oven mitt and tea towel',
 R(548,188,64,7,C.woodS,3)+R(556,193,5,8,C.dark)+R(590,193,5,8,C.dark)+
 P('M554 198 H578 V224 Q580 236 566 238 Q552 236 554 224Z',C.mus)+P('M568 198 H578 V224 Q580 236 568 238Z',C.musS)+
 R(584,198,24,50,C.cream,4)+R(584,198,24,50,'none')+R(584,238,24,10,C.red,3));
o('diploma','bg',[1076,50,66,76],'framed child diploma «Грамота» (2nd place, checkers)',
 R(1078,52,62,72,C.brown,5)+R(1084,58,50,60,C.cream,3)+TH(1109,76,8,'ГРАМОТА',C.red)+TH(1109,90,6,'Вадику, 3 «Б»',C.dark)+TH(1109,100,6,'II место',C.dark)+P('M1100 104 l9 -7 l9 7 v10 h-18Z',C.mus));
o('shelf_top','bg',[1050,150,226,16],'upper shelf board',R(1050,160,226,10,C.woodS,3)+R(1060,170,8,16,C.woodS)+R(1252,170,8,16,C.woodS));
// ---------- MID (behind cast) ----------
o('fridge','mid',[30,118,190,457],'mint fridge, freezer door split',
 P('M30 575 V130 Q30 118 42 118 H203 Q215 118 215 130 V575Z',C.mint)+P('M192 118 H203 Q215 118 215 130 V575 H192Z',C.mintS)+R(30,262,185,8,'#a4c8b8')+R(30,566,185,9,C.mintS),{light:'sun'});
o('fridge_handles','mid',[172,190,12,200],'handles',R(172,198,10,52,C.steelS,4)+R(172,296,10,86,C.steelS,4));
o('fridge_calendar','mid',[40,134,80,114],'tear-off calendar: 5 НОЯБРЯ, четверг',
 R(42,136,76,110,C.cream,4)+R(42,136,76,22,C.red,4)+R(42,148,76,10,C.red)+TH(80,153,12,'НОЯБРЬ',C.white)+T(80,208,58,'5',C.dark)+TH(80,230,11,'четверг','#8a6a58')+R(42,236,76,10,C.creamS,3));
o('fridge_note','mid',[122,138,52,56],'yellow sticky note from Mama',
 G('rotate(-4 148 166)',R(124,140,48,50,'#f7e27a',2)+R(124,180,48,10,'#e6cc55',2)+T(148,156,9.5,'Вадик!',C.dark)+T(148,167,8.5,'суп в синей',C.dark)+T(148,177,8.5,'кастрюле',C.dark)));
o('fridge_list','mid',[48,286,74,86],'shopping list, under star magnet',
 R(50,290,70,80,C.white,3)+R(50,358,70,12,'#ece3d0',3)+T(85,312,10,'хлеб',C.dark)+T(85,326,10,'сметана',C.dark)+T(85,340,10,'гречка',C.dark)+T(85,354,10,'НЕ ПИВО',C.red)+
 G('translate(0,-18)',P('M85 280 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1Z',C.mus)+P('M85 280 l5 11 l12 1 l-9 8 l3 12 l-11 -6Z',C.musS)));
o('fridge_dentist','mid',[126,290,50,50],'dentist reminder under a fish magnet',
 R(128,296,46,38,C.white,3)+T(151,311,8.5,'Стомат.',C.dark)+T(151,322,8.5,'ПТ 18:00',C.red)+
 P('M130 288 q14 -10 24 0 q-10 10 -24 0Z M152 288 l8 -6 v12Z',C.blue)+P('M130 288 q14 -10 24 0 q-6 4 -12 6Z',C.blueS));
o('fridge_letters','mid',[46,394,118,24],'letter magnets spelling ВАДИК (childhood)',
 [['В','#e2845f'],['А','#7fb2d6'],['Д','#ebb64e'],['И','#7da46a'],['К','#d9708a']].map(([ch,c],i)=>R(48+i*20,396,18.5,22,c,4)+TH(57.2+i*20,412,14,ch,C.white)).join(''));
o('fridge_bag','mid',[148,380,60,92],'bag of bags hanging on the handle',
 P('M172 384 Q150 400 152 436 Q152 468 180 470 Q208 468 206 436 Q206 400 186 384Z','#f3efe4')+P('M190 392 Q206 408 206 436 Q208 468 180 470 Q196 450 192 424Z','#ddd5c3')+R(170,380,20,10,'#ddd5c3',3)+T(180,436,10,'Пакет',C.red)+T(180,447,10,'с пакетами',C.red));
o('fridge_tin','mid',[40,76,84,44],'cookie tin on the fridge',R(42,82,80,36,C.red,6)+R(42,82,80,10,'#c04332',5)+R(52,96,60,16,C.cream,4)+lab(82,108,'печенье',{s:[8,9.5,7.5],c:['#dccaa4','#a07d5c','#8f7f6c']}));
o('fridge_cereal','mid',[128,70,42,48],'cereal box on the fridge',R(128,74,40,44,C.blue,3)+R(150,74,18,44,C.blueS,3)+R(134,84,22,16,C.mus,3));
// back counter run
o('backcounter','mid',[205,340,575,235],'back counter run with 4 cream doors and wood top',
 R(215,352,565,223,C.cream)+R(215,352,565,16,C.creamS)+R(205,339,585,14,C.wood,3)+R(205,348,585,5,C.woodS,2)+
 [372,520,668].map(x=>R(x,368,6,200,C.creamS)).join('')+
 [[360,372],[386,372],[508,372],[534,372],[656,372],[682,372]].map(([x,y])=>R(x-6,376,6,26,C.steelS,3)).join(''));
o('faucet','mid',[694,296,48,46],'gooseneck faucet',`<path d="M702 340 V316 Q702 300 718 300 Q734 300 734 314 V322" stroke="${C.steel}" stroke-width="9" fill="none" stroke-linecap="round"/>`+R(696,334,14,8,C.steelS,3));
o('kettle','mid',[236,302,50,40],'electric kettle',P('M240 340 L246 310 Q262 302 278 310 L284 340Z',C.blue)+P('M266 306 L278 310 L284 340 H264Z',C.blueS)+R(246,300,28,6,C.white,3)+P('M284 322 q14 -6 8 -16',C.blue,'fill="none" stroke="'+C.blueS+'" stroke-width="5" stroke-linecap="round"')+R(240,338,44,5,C.steelS,2));
o('breadbin','mid',[286,314,52,26],'bread bin «ХЛЕБ»',R(288,318,48,22,'#e5b97d',6)+R(288,328,48,12,'#d29f60',5)+lab(312,335,'ХЛЕБ',{s:[8,9.5,7],c:['#c4904c','#8f5f30','#8f7f6c'],st:'#f3dfb8'}));
o('dishrack','mid',[478,306,92,36],'dish rack: plates on edge, two mugs',
 R(480,330,88,10,C.steelS,3)+[0,1,2,3].map(i=>R(486+i*13,306,8,30,i%2?C.cream:C.white,3)).join('')+R(542,316,18,20,C.blue,4)+R(556,320,8,10,C.blue,4));
o('canisters','mid',[576,312,98,30],'three jars',[0,1,2].map(i=>R(578+i*32,320,26,22,C.cream,5)+R(578+i*32,314,26,8,[C.red,C.mus,C.green][i],3)).join(''));
o('cutting_board','mid',[606,284,0,0],'(reserved)','');
objs.pop();
// chairs
o('chair_left','mid',[798,382,88,92],'left chair back with Mama\'s apron',
 R(800,386,84,78,C.wood,10)+R(850,386,34,78,C.woodS,10)+P('M810 392 H872 L876 470 H806Z',C.terra)+P('M850 392 H872 L876 470 H850Z',C.terraS)+R(826,420,28,22,C.terraL,4)+R(826,392,6,18,C.terraS)+R(852,392,6,18,C.terraS));
o('chair_vadik','mid',[908,372,134,92],'Vadik\'s chair back',R(910,376,130,86,C.wood,12)+R(985,376,55,86,C.woodS,12));
o('lamp','mid',[956,0,70,214],'pendant lamp, terracotta shade',R(987,0,7,148,C.dark)+R(976,142,28,12,C.dark,3)+P('M958 206 L1024 206 L1006 154 L974 154Z',C.terra)+P('M996 206 L1024 206 L1006 154 L990 154Z',C.terraS)+R(960,203,62,8,C.cream,4));
o('shelf','mid',[1050,150,226,120],'two shelves: jars ГРЕЧКА/РИС/МАКАРОНЫ, router, cookbook; plant, teapot',
 R(1050,244,226,10,C.woodS,3)+R(1060,254,8,16,C.woodS)+R(1252,254,8,16,C.woodS)+
 [['ГРЕЧКА','#b07a4e'],['РИС','#f1e8cf'],['МАКАР.','#e9c66a']].map(([t,c],i)=>R(1062+i*40,206,34,38,'#e6eef0',5)+R(1066+i*40,216,26,28,c,3)+R(1064+i*40,200,30,8,C.red,3)+lab(1079+i*40,234,t,{s:[5.5,6.5,5],c:[['#9a6840','#dccfae','#cda94c'][i],'#6b4630','#8f7f6c']})).join('')+
 R(1186,200,28,44,C.cream,3)+R(1186,200,8,44,C.red,2)+R(1214,202,10,42,C.blue,2)+
 R(1226,222,40,22,C.white,4)+R(1226,238,40,6,C.steelS,3)+R(1232,194,5,28,C.white,2)+R(1254,194,5,28,C.white,2)+R(1248,229,12,6,C.mus,2)+
 // top shelf
 P('M1066 160 H1096 L1092 138 H1070Z',C.terra)+leaf(1081,140,1060,114,6,C.green,C.greenS)+leaf(1081,140,1082,106,6,C.green,C.greenS)+leaf(1081,140,1106,116,6,C.green,C.greenS)+
 P('M1160 160 H1200 Q1204 140 1180 138 Q1156 140 1160 160Z',C.cream)+P('M1182 138 Q1204 140 1200 160 H1186Z',C.creamS)+R(1172,128,16,10,C.cream,3)+P('M1200 148 q16 0 12 14',C.cream,'fill="none" stroke="'+C.cream+'" stroke-width="6" stroke-linecap="round"'));
o('socket','mid',[1236,296,20,28],'wall switch',R(1238,300,16,24,C.cream,3)+R(1243,306,6,12,C.creamS,2));
o('island_back','mid',[240,400,330,60],'(placeholder)','');objs.pop();
// ---------- MID FRONT (in front of cast) ----------
o('island','mid_front',[246,414,320,226],'peninsula/island front, covers the rig counter slab; pot sits on its top edge',
 R(250,417,312,17,'#f1e8d6',4)+R(250,428,312,6,'#d6c9ae',3)+R(256,434,300,206,C.cream)+R(256,434,300,24,C.creamS),{clip_note:'top edge y=417 must stay at rig counter slab y (neck_y+132)'});
o('table','mid_front',[770,446,466,198],'table: sun-lit cloth top + floor-length terracotta cloth (hides Vadik\'s legs)',
 R(772,446,462,18,C.terraL,6)+R(776,462,454,178,C.terra)+R(1100,462,130,178,C.terraS)+R(776,624,454,16,C.cream)+R(1100,624,130,16,C.creamS)+P('M936 464 H1056 V596 L996 618 L936 596Z',C.teal)+P('M1010 464 H1056 V596 L1010 612Z',C.tealS)+R(936,464,120,8,C.cream),{light:'sun'});
o('plate','mid_front',[902,420,96,30],'plate of cutlets: 3 cutlets + parsley',G('translate(-24,0)',
 P('M926 446 Q970 458 1014 446 Q1014 452 970 456 Q926 452 926 446Z',C.cream)+R(926,440,88,8,C.cream,4)+R(926,446,88,6,C.creamS,3)+
 P('M942 442 Q952 420 966 442Z','#b87440')+P('M974 442 Q986 420 998 442Z','#b87440')+P('M958 428 Q968 406 982 428Z','#b87440')+
 P('M960 442 Q966 426 966 442Z M992 442 Q998 428 998 442Z M974 428 Q982 412 982 428Z','#9a5e30')+
 leaf(1004,442,1014,432,3,C.green,C.greenS)+leaf(1004,442,1016,440,3,C.green,C.greenS)));
o('bread','mid_front',[832,424,58,26],'bread basket',R(834,436,54,14,'#d9a566',6)+R(834,444,54,6,'#c18d52',3)+P('M842 438 Q850 420 862 426 Q876 420 880 438Z','#e8c27a')+P('M862 426 Q876 420 880 438 H866Z','#d3a85e'));
o('pickles','mid_front',[786,396,42,56],'pickle jar',R(790,404,34,46,'#d4e8cc',7)+R(808,404,16,46,'#bfd8b6',7)+R(792,396,30,10,C.steel,3)+P('M796 412 h10 v32 h-10Z M810 420 h8 v24 h-8Z','#5f8a4c'));
o('mug','mid_front',[1036,420,40,30],'Vadik\'s mug',R(1040,424,26,26,C.mus,5)+R(1056,424,10,26,C.musS,5)+P('M1066 430 q12 0 8 12 q-3 4 -8 4','none','stroke="'+C.mus+'" stroke-width="5" fill="none"')+`<path d="M1052 418 q-6 -8 0 -14" stroke="#fff6e4" stroke-opacity=".8" stroke-width="6" fill="none" stroke-linecap="round"/>`);
o('lunchbox','mid_front',[1080,404,76,48],'lunch containers',
 R(1084,430,62,20,C.blue,5)+R(1084,414,62,18,'#e9f3f6',5)+R(1084,424,62,8,C.blue,3)+R(1124,414,22,36,C.blueS,5)+'');
o('salad','mid_front',[1156,406,72,46],'Olivier salad bowl (diced cubes, not dots)',
 P('M1160 428 H1224 L1214 450 H1170Z',C.white)+P('M1200 428 H1224 L1214 450 H1196Z','#e6eef0')+R(1158,424,68,8,C.blue,4)+
 P('M1166 426 Q1170 404 1192 404 Q1216 404 1220 426Z','#f5ecd0')+P('M1196 404 Q1216 404 1220 426 H1198Z','#e4d9b8')+
 [[1176,412,C.terra],[1190,408,C.green],[1202,414,C.terra],[1184,420,'#fff'],[1208,421,C.green],[1196,421,C.terra]].map(([x,y,c])=>R(x,y,5,5,c,1)).join(''));
// ---------- FG ----------
o('fg_plant','fg',[0,500,170,220],'foreground fern/palm in terracotta pot, bottom-left',
 leaf(60,670,6,520,22,C.green,C.greenS)+leaf(66,670,72,548,20,C.green,C.greenS)+leaf(70,670,150,540,22,C.green,C.greenS)+leaf(60,670,0,600,18,C.green,C.greenS)+leaf(74,670,164,610,18,C.green,C.greenS)+
 P('M14 662 H112 L100 726 H26Z',C.terra)+P('M72 662 H112 L100 726 H72Z',C.terraS)+R(10,656,106,14,C.terraS,4),{parallax:1.15});
o('fg_slippers','fg',[1120,668,120,40],'Vadik\'s felt slippers waiting by the table',
 P('M1126 700 Q1120 678 1146 676 Q1170 676 1174 690 Q1178 702 1160 704Z',C.blue)+P('M1146 676 Q1170 676 1174 690 Q1178 702 1160 704 H1146Z',C.blueS)+P('M1126 700 Q1124 692 1132 690 L1150 690 L1150 704 H1130Z',C.cream)+
 P('M1186 696 Q1180 674 1206 672 Q1230 672 1234 686 Q1238 698 1220 700Z',C.blue)+P('M1206 672 Q1230 672 1234 686 Q1238 698 1220 700 H1206Z',C.blueS)+P('M1186 696 Q1184 688 1192 686 L1210 686 L1210 700 H1190Z',C.cream),{parallax:1.15});
o('fg_bowl','fg',[610,668,64,34],'cat bowl (cat off-screen)',P('M614 676 H668 L660 698 H622Z',C.mus)+P('M648 676 H668 L660 698 H646Z',C.musS)+R(612,672,58,8,C.red,4),{parallax:1.15});

o('corkboard','mid',[1070,268,160,118],'wooden-frame cork pin-board: ЖКХ receipt and job ad «Senior Dev» pinned with pushpins',
 R(1070,268,160,116,'#b98558',8)+R(1070,374,160,10,'#9a6842',6)+R(1214,268,16,116,'#9a6842',6)+
 R(1082,280,132,92,'#d9ac76',3)+R(1082,280,132,9,'#c99863',3)+'<ellipse cx="1092" cy="300" rx="5" ry="3" fill="#c4955f" transform="rotate(-16 1092 300)"/><ellipse cx="1128" cy="296" rx="4" ry="3" fill="#c4955f" transform="rotate(-4 1128 296)"/><ellipse cx="1180" cy="298" rx="5" ry="3" fill="#c4955f" transform="rotate(0 1180 298)"/><ellipse cx="1210" cy="312" rx="4" ry="3" fill="#c4955f" transform="rotate(10 1210 312)"/><ellipse cx="1100" cy="356" rx="5" ry="3" fill="#c4955f" transform="rotate(0 1100 356)"/><ellipse cx="1150" cy="362" rx="6" ry="3" fill="#c4955f" transform="rotate(-10 1150 362)"/><ellipse cx="1196" cy="358" rx="5" ry="3" fill="#c4955f" transform="rotate(-8 1196 358)"/><ellipse cx="1088" cy="330" rx="4" ry="2.5" fill="#c4955f" transform="rotate(-4 1088 330)"/><ellipse cx="1140" cy="330" rx="4" ry="3" fill="#c4955f" transform="rotate(0 1140 330)"/><ellipse cx="1214" cy="340" rx="4" ry="3" fill="#c4955f" transform="rotate(-2 1214 340)"/><ellipse cx="1118" cy="370" rx="4" ry="2.5" fill="#c4955f" transform="rotate(6 1118 370)"/><ellipse cx="1170" cy="372" rx="4" ry="2.5" fill="#c4955f" transform="rotate(10 1170 372)"/><ellipse cx="1206" cy="288" rx="3" ry="2.5" fill="#c4955f" transform="rotate(-18 1206 288)"/><ellipse cx="1090" cy="285" rx="4" ry="2.5" fill="#c4955f" transform="rotate(10 1090 285)"/>'+
 R(1074,272,6,6,'#d9b48a',2)+R(1220,272,6,6,'#d9b48a',2)+
 G('rotate(-3 1112 320)',R(1092,296,42,54,C.white,2)+R(1092,342,42,8,'#ece3d0',2)+TH(1113,313,7,'ЖКХ',C.red)+TH(1113,326,8,'4 280 ₽',C.dark)+R(1108,291,10,10,C.red,5)+R(1108,298,10,3,'#a83a2b',1))+
 G('rotate(3 1176 322)',R(1146,290,62,72,C.white,2)+R(1146,352,62,10,'#ece3d0',2)+TH(1177,306,7,'ВАКАНСИЯ',C.red)+TH(1177,318,8,'Senior Dev',C.dark)+TH(1177,329,6,'от 250 000 ₽',C.dark)+TH(1177,342,6,'опыт 12 лет',C.blue)+R(1172,285,10,10,C.blue,5)+R(1172,292,10,3,C.blueS,1)));

o('island_top','mid_front',[250,404,312,14],'visible top face of the island: pot stands on it, Mama is behind it',
 P('M264 404 H548 L562 417 H250Z','#f7f0e2')+P('M264 404 H548 L552 408 H260Z','#e6dac1'));
o('oven','mid_front',[298,456,216,132],'oven door in the island front: graphite door, glass band, steel handle bar',
 R(300,458,212,128,'#6f7a86',10)+R(420,458,92,128,'#5d6874',10)+R(318,486,176,66,'#8d98a4',6)+R(420,486,74,66,'#78838f',6)+R(310,468,192,9,C.steel,4)+R(310,473,192,4,C.steelS,2));
o('oven_towel','mid_front',[330,466,46,80],'tea towel hung over the oven handle bar',
 R(332,466,44,12,C.white,3)+R(334,474,40,64,C.white,4)+R(356,474,18,64,'#ece3d0',4)+R(334,522,40,16,C.red,3)+R(356,522,18,16,'#c04332',3));
o('fridge_magnets','mid',[48,440,108,82],'magnet-covered fridge corner: pizza slice, fish, mountain, wave, star (no text)',G('translate(6,-8)',
 P('M52 452 L88 452 L70 490Z','#f2c96a')+P('M52 452 L70 452 L70 490Z','#d9a640')+R(54,454,34,7,'#d9533f',3)+
 P('M96 470 q16 -14 30 0 q-14 14 -30 0Z M124 470 l12 -9 v18Z',C.blue)+P('M96 470 q16 -14 30 0 q-8 6 -16 8Z',C.blueS)+
 R(52,498,32,28,C.green,6)+P('M52 526 L68 508 L84 526Z','#e8f1e0')+
 R(92,492,32,34,C.teal,6)+P('M92 512 q8 -10 16 0 q8 10 16 0 V526 H92Z','#e9f6f3')+
 P('M138 486 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1Z',C.terra)+P('M140 486 l3 11 l12 1 l-9 8 l3 12 l-9 -5Z',C.terraS)+
 ''));
o('loaf','mid',[290,306,44,16],'loaf peeking over the bread bin lid',P('M290 320 Q292 304 312 304 Q334 304 336 320Z','#dba867')+P('M312 304 Q334 304 336 320 H316Z','#c28e4f'));
o('sill_cactus','bg',[792,262,40,30],'small cactus in a pot on the sill',P('M798 290 H826 L822 270 H802Z',C.terra)+P('M812 270 H822 L826 290 H812Z',C.terraS)+R(806,246,12,26,C.green,6)+R(812,246,6,26,C.greenS,3)+R(796,254,10,6,C.green,3)+R(796,254,6,16,C.green,3)+R(820,258,10,6,C.green,3)+R(826,250,6,14,C.green,3));

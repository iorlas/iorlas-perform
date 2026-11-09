// node build.mjs -> writes set_b.html (all variants selected by ?mode=day|night&cast=0|1)
import fs from 'fs';
const RIG='/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs';
const FL=610; // floor line = where every actor's feet stand
const WB=500; // wall/floor junction

const DAY={
 wall:'#f2d9bc',wallS:'#e4c6a2',floor:'#d3a97c',floorS:'#bd8f63',carpet:'#9cc2b6',carpetS:'#84ab9f',
 glowwall:'#f8e6cb',lightfloor:'#e8c79d',
 sky:'#cfe6ee',skyS:'#bcd8e3',bld:'#aec4d3',bldS:'#9bb3c4',bld2:'#c3d3dc',tree:'#8fb27a',treeS:'#77996a',winlit:'#e4eef2',
 frame:'#fbf3e3',frameS:'#eadcc3',sill:'#f1e5cf',
 white:'#fff8ea',whiteS:'#eee1c6',paper:'#f7ebd2',paperS:'#e7d6b4',
 birch:'#e0b986',birchS:'#c99d6b',metal:'#a9a89f',metalS:'#908f86',
 dark:'#5a4e4a',darkS:'#443a38',charcoal:'#6d625d',
 yellow:'#f1cf62',yellowS:'#dcb74a',pink:'#eea8a3',pinkS:'#d98f8a',blue:'#7fb2d6',blueS:'#689cc0',
 red:'#d9533f',redS:'#bf4130',green:'#7da46a',greenS:'#61894f',exit:'#4f9d6b',exitS:'#3f8559',
 terra:'#e2845f',terraS:'#cb6c48',teal:'#8fc4bb',tealS:'#78aea5',door:'#9cc2b6',doorS:'#84ab9f',
 ink:'#7d6d62',inkL:'#b1a292',hand:'#3d4a73',handR:'#c2402e',
 cardi:'#c98a6c',cardiS:'#b3745a',plush:'#c9a27c',plushS:'#b08a66',
 printer:'#f4eee1',printerS:'#ddd3bf',cab:'#c9bba7',cabS:'#b3a48e',
 canA:'#4fa3d1',canAS:'#3d88b2',canB:'#7bc65a',canBS:'#62a746',canC:'#e0775a',canCS:'#c45f43',silver:'#d6dbde',
 food:'#d89a5a',foodS:'#bf8043',bin:'#7c8590',binS:'#68717b',
 board:'#fdf8ec',boardF:'#c9b79e',boardFS:'#b3a288',
 fg:'#78a06e',fgS:'#628858',fgL:'#8db37f',pot:'#d6805a',potS:'#bc6a46',
 veil:0,glow:0
};
const NIGHT={...DAY,
 wall:'#2c3552',wallS:'#262e49',floor:'#2e3148',floorS:'#262839',carpet:'#34405a',carpetS:'#2b364d',
 glowwall:'#2c3552',lightfloor:'#2e3148',
 sky:'#1b2442',skyS:'#161d37',bld:'#2a3658',bldS:'#242f4e',bld2:'#232d4c',tree:'#26405a',treeS:'#203649',winlit:'#f0cd72',
 frame:'#6b7288',frameS:'#5d6479',sill:'#5f667b',
 white:'#a3a6ae',whiteS:'#8e919b',paper:'#8f8d88',paperS:'#7d7b78',
 birch:'#8d7a62',birchS:'#776650',metal:'#5d6677',metalS:'#4e5767',
 dark:'#2f3340',darkS:'#252833',charcoal:'#3a3f4d',
 yellow:'#b79b48',yellowS:'#a08639',pink:'#9d7076',pinkS:'#ab777a',blue:'#5c85a8',blueS:'#4d7497',
 red:'#c24a3a',redS:'#a83b2d',green:'#5f8452',greenS:'#4c6c42',exit:'#58c486',exitS:'#46a870',
 terra:'#b1654a',terraS:'#975239',teal:'#5e8a86',tealS:'#4f7874',door:'#4b5a63',doorS:'#3f4d56',
 ink:'#9aa3b8',inkL:'#6d768e',hand:'#2b3560',handR:'#a83a2b',
 cardi:'#8f6753',cardiS:'#7a5645',plush:'#8d7561',plushS:'#77614f',
 printer:'#9a9aa0',printerS:'#84848b',cab:'#59626f',cabS:'#4b5461',
 canA:'#3e7ea3',canAS:'#326a8a',canB:'#5f9a47',canBS:'#4e823a',canC:'#b2634b',canCS:'#99523c',silver:'#8e969e',
 food:'#a9784a',foodS:'#92653b',bin:'#4c535f',binS:'#40464f',
 board:'#868b95',boardF:'#5d6677',boardFS:'#4e5767',
 fg:'#385a49',fgS:'#2e4c3d',fgL:'#436a56',pot:'#8a4f3a',potS:'#744230'
};

const HF='font-family="Trebuchet MS, Helvetica Neue, Arial, sans-serif"';
const HW='font-family="Marker Felt, Chalkboard SE, Comic Sans MS, cursive"';
const R=(x,y,w,h,f,rx=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const POLY=(pts,f,extra='')=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" ${extra}/>`;
const T=(x,y,s,t,f,extra='',fam=HF)=>`<text x="${x}" y="${y}" font-size="${s}" ${fam} fill="${f}" ${extra}>${t}</text>`;

// each object: id, layer, bbox, desc, story(text or null), svg(P)
const O=[];
const add=(id,layer,bbox,desc,svg,story=null,textKind=null,dy=0)=>O.push({id:'setB_office_'+id,layer,bbox,desc,svg,story,textKind,dy});

// ---------- BG ----------
add('wall','bg',[0,0,1280,WB],'back wall, pale sage + one top band of shade',P=>R(0,0,1280,WB,P.wall)+R(0,0,1280,22,P.wallS));
add('floor','bg',[0,WB,1280,220],'carpet-tile floor plane (one plane: wall junction y=500, actor feet y=610), flat + one band of shade',P=>R(0,WB,1280,220,P.floor)+R(0,WB,1280,14,P.floorS)+R(0,690,1280,30,P.floorS));
add('windowglow','bg',[40,30,320,300],'paler wall tone around window = daylight halo (night: same tone as wall)',P=>R(40,30,320,300,P.glowwall,40));
add('carpet','bg',[395,530,630,160],'sage office rug under the work desk and chair',P=>R(395,530,630,160,P.carpet,18)+R(409,542,602,136,P.carpetS,12)+R(417,548,586,124,P.carpet,8));
add('floorlight','bg',[20,600,320,115],'window light patch on the floor (day only, one flat parallelogram)',P=>P===DAY?POLY([[120,514],[330,514],[290,650],[60,650]],P.lightfloor,'opacity=".6"'):'');

// window with a day view
add('window','bg',[70,55,250,245],'window: frame, flat day view (flats, a tree, a tower block), thick mullions',P=>{
 let s=R(70,55,250,245,P.frame,6);
 s+=R(82,67,226,221,P.sky,3);
 s+=R(82,67,226,24,P.skyS,3);
 // buildings
 s+=R(96,176,64,112,P.bld,2)+R(136,176,24,112,P.bldS);
 s+=R(176,142,56,146,P.bld2,2)+R(212,142,20,146,P.bld);
 s+=R(246,196,62,92,P.bld,2)+R(286,196,22,92,P.bldS);
 // small windows on blocks
 const lit=P===NIGHT;
 for(const [bx,by,cols,rows,sx,sy] of [[106,190,2,4,24,22],[184,156,2,5,22,24],[256,208,2,3,24,24]]) for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const on=lit?((i*3+j*2+bx)%3!==0):false;
  s+=R(bx+i*sx,by+j*sy,10,12,on?P.winlit:(lit?P.bldS:P.winlit),1);
 }
 // tree
 s+=R(228,236,8,52,P.treeS)+`<ellipse cx="232" cy="226" rx="30" ry="24" fill="${P.tree}"/><ellipse cx="240" cy="234" rx="18" ry="14" fill="${P.treeS}"/>`;
 // mullions (thick)
 s+=R(190,67,12,221,P.frame)+R(82,176,226,12,P.frame);
 // sill
 s+=R(58,298,274,14,P.sill,3);
 return s;});

// clock
add('clock','bg',[826,34,56,56],'wall clock, square office clock, shows 14:40, thick hands, four tick blocks',P=>{
 const cx=854,cy=62;const hr=(14%12+40/60)*30,mn=240;
 const h=(a,l,w)=>`<line x1="${cx}" y1="${cy}" x2="${cx+Math.sin(a*Math.PI/180)*l}" y2="${cy-Math.cos(a*Math.PI/180)*l}" stroke="${P.darkS}" stroke-width="${w}" stroke-linecap="round"/>`;
 return R(826,34,56,56,P.frame,10)+R(832,40,44,44,P.white,6)+R(852,42,4,6,P.ink)+R(852,76,4,6,P.ink)+R(834,60,6,4,P.ink)+R(868,60,6,4,P.ink)+h(hr,12,4)+h(mn,18,3)+R(cx-3,cy-3,6,6,P.darkS,1);},
 '14:40',null);

// sprint board
add('sprintboard','bg',[505,92,300,172],'whiteboard in grey frame; magnets hold a printed sprint chart (Gantt) with an overdue task',P=>{
 let s=R(505,92,300,172,P.boardF,6)+R(512,99,286,158,P.board,3)+R(512,229,286,28,P.boardFS,0,'opacity="0"');
 // tray
 s+=R(515,257,120,8,P.boardFS,2);
 // printed sheet
 s+=R(528,106,254,142,P.white,2)+R(748,106,34,142,P.whiteS,0,'opacity="0"');
 s+=T(536,119,8,'СПРИНТ 23',P.inkL,'font-weight="700"');
 // day columns
 const days=['Пн','Вт','Ср','Чт','Пт'];const x0=616,cw=32;
 // today highlight (flat block, not a line)
 s+=R(x0+3*cw,124,cw,116,P.paperS,0,'opacity=".7"');
 days.forEach((d,i)=>{s+=T(x0+i*cw+9,133,7,d,P.inkL);});
 const rows=[['Вход',0,2,'ok'],['Отчёты',1,3,'ok'],['Платежи',2,3.6,'mid'],['Тесты',0.4,5,'late']];
 rows.forEach(([n,a,b,k],i)=>{
  const y=143+i*22;
  s+=T(536,y+8,7,n,P.inkL);
  const col=k==='ok'?P.green:k==='mid'?P.yellow:P.red;
  s+=R(x0+a*cw,y,(b-a)*cw,10,col,2);
 });
 // deadline marker (block) at end of Thursday for the late task, overshoot is red
 s+=R(x0+4*cw-3,139+3*22-2,6,18,P.darkS,1);
  s+=T(536,236,7,'Тесты (14 шт.): просрочено',P.handR,'font-weight="700"');
 // magnets
 for(const [mx,my,c] of [[532,110,P.red],[772,110,P.blue],[532,238,P.yellow],[772,238,P.green]]) s+=R(mx,my,8,6,c,1.5);
 return s;},
 'СПРИНТ 23 / Тесты (14 шт.): просрочено','story');

// conference joke poster
add('poster','bg',[884,100,108,138],'poster of an old developer-conference joke (talk title)',P=>{
 let s=R(884,100,108,138,P.paper,2)+R(970,100,22,138,P.paperS,0,'opacity=".0"')+R(891,107,94,124,P.white,1);
 s+=T(938,120,7,'РАЗРАБОТКА·КОНФ',P.inkL,'text-anchor="middle" font-weight="700"');
 s+=R(899,128,78,52,P.blue,4)+R(899,128,78,52,P.blueS,4,'opacity="0"')+R(950,128,27,52,P.blueS,0,'opacity=".0"');
 s+=T(938,147,9,'У МЕНЯ НА',P.white,'text-anchor="middle" font-weight="700"');
 s+=T(938,159,9,'МАШИНЕ',P.white,'text-anchor="middle" font-weight="700"');
 s+=T(938,171,9,'РАБОТАЕТ',P.white,'text-anchor="middle" font-weight="700"');
 s+=T(938,195,7,'Доклад, 25 мин',P.inkL,'text-anchor="middle"');
 s+=T(938,206,7,'Вопросов не будет',P.inkL,'text-anchor="middle"');
 s+=T(938,223,6,'Зал 2 · места есть',P.inkL,'text-anchor="middle"');
 return s;},
 'У МЕНЯ НА МАШИНЕ РАБОТАЕТ (доклад, вопросов не будет)','bg_quiet');

// stickies near the work desk (wall)
add('stickies','bg',[872,246,130,86],'yellow sticky with warning, two small stickers',P=>{
 let s=R(874,248,58,56,P.yellow,2)+R(874,296,58,8,P.yellowS,2)+POLY([[874,304],[886,304],[874,296]],P.yellowS);
 s+=T(878,264,9,'ПОКАЗ',P.handR,'font-weight="700"',HW)+T(878,277,9,'В 15:00!!!',P.handR,'font-weight="700"',HW)+T(878,292,8,'(Палыч)',P.hand,'',HW);
 // stickers: laptop-style rounded rects
 s+=R(940,252,34,18,P.dark,3)+T(957,265,8,'LGTM',P.white,'text-anchor="middle" font-weight="700"');
 s+=R(944,276,28,18,P.terra,3)+T(958,289,8,'404',P.white,'text-anchor="middle" font-weight="700"');
 s+=R(982,258,18,28,P.teal,3)+T(991,276,7,'sudo',P.white,'text-anchor="middle" font-weight="700"');
 return s;},
 'ПОКАЗ В 15:00!!! (Палыч)','story');

// exit door + fire-exit sign
add('door','bg',[1146,140,160,365],'fire-exit door with push bar (cropped by the frame edge)',P=>
 R(1146,140,160,365,P.frame,2)+R(1156,152,140,353,P.door,2)+R(1236,152,60,353,P.doorS,0)+R(1176,330,90,14,P.metal,3)+R(1176,196,52,60,P.doorS,2,'opacity=".7"'));
add('exitsign','bg',[1196,114,56,22],'small green fire-exit sign (word + arrow)',P=>R(1196,114,56,22,P.exit,3)+T(1224,130,11,'ВЫХОД',P.white,'text-anchor="middle" font-weight="700"')+POLY([[1236,119],[1246,119],[1246,114],[1252,121],[1246,128],[1246,123],[1236,123]],P.white,'opacity="0"'),
 'ВЫХОД','bg_quiet');

// colleague's empty desk (mid, behind cast)
add('colleague_chair','mid',[262,368,70,70],'colleague chair behind the desk: only the backrest shows, cardigan hung on it',P=>{
 let s=R(266,376,64,60,P.charcoal,10)+R(306,376,24,60,P.darkS,10);
 s+=`<path d="M262 382 Q296 366 332 382 L336 424 Q298 436 258 424 Z" fill="${P.cardi}"/><path d="M308 374 L336 424 Q322 430 308 430 Z" fill="${P.cardiS}"/>`;
 return s;});
add('colleague_desk','mid',[36,340,308,205],'empty colleague desk facing room: birch top, side panel, drawer unit, dark monitor, plant, cat photo',P=>{
 let s='';
 s+=R(44,452,10,133,P.birchS)+R(326,452,10,133,P.birchS);          // legs
 s+=R(54,476,90,109,P.birch,2)+R(116,476,28,109,P.birchS,0)          // drawer unit
   +R(66,490,66,40,P.birchS,3,'opacity=".0"')+R(70,490,58,36,P.birchS,3)+R(70,534,58,36,P.birchS,3)+R(90,505,18,5,P.birch,2)+R(90,549,18,5,P.birch,2);
 s+=R(36,430,308,22,P.birch,3)+R(36,444,308,8,P.birchS,0);          // top
 // monitor (off)
 s+=R(150,340,114,82,P.dark,5)+R(158,348,98,66,P.darkS,3)+R(206,348,50,66,P.dark,0,'opacity=".35"')+R(196,422,18,8,P.metal)+R(176,428,66,4,P.metalS,2);
 // keyboard
 s+=R(158,424,98,6,P.metalS,2,'opacity="0"');
 // plant (small cactus pot)
 s+=R(108,406,22,24,P.terra,2)+R(108,420,22,10,P.terraS)+R(112,382,14,26,P.green,5)+R(100,392,10,6,P.green,3)+R(128,396,8,6,P.green,3);
 // cat photo frame
 s+=R(66,396,34,34,P.white,2)+R(70,400,26,26,P.terra,1)+POLY([[74,420],[78,408],[82,414],[86,408],[90,420]],P.terraS)+R(66,430,34,0,P.white);
 // stickies on the monitor bezel (blank)
 s+=R(154,346,12,12,P.pink,1)+R(238,346,12,12,P.yellow,1);
 // vacation paper on monitor
 s+=R(166,356,40,52,P.white,1)+T(186,368,6,'Игорь',P.ink,'text-anchor="middle" font-weight="700"')+T(186,377,5,'в отпуске',P.inkL,'text-anchor="middle"')+T(186,385,5,'до 24.11',P.inkL,'text-anchor="middle"')+R(176,392,20,3,P.inkL,1,'opacity=".5"');
 return s;},
 'Игорь / в отпуске до 24.11','bg_quiet');

// Vadik's workstation extras
add('chair_back','mid',[418,388,108,124],'Vadik office chair, backrest behind him (seen from front)',P=>R(420,392,104,112,P.charcoal,12)+R(486,392,38,112,P.darkS,12));
add('chair_seat','mid_front',[408,494,128,116],'Vadik chair seat in front of his hips, post, star base with wheels on the floor line',P=>R(410,496,124,22,P.darkS,8)+R(462,518,20,72,P.darkS,2)+R(420,586,104,12,P.darkS,5)+R(410,596,22,14,P.dark,4)+R(512,596,22,14,P.dark,4)+R(462,598,20,12,P.dark,4));
add('cans_floor','mid_front',[524,528,64,57],'empty energy-drink cans on the floor beside the desk leg (three standing, one tipped)',P=>{
 const can=(x,y,c,cs)=>R(x,y,14,32,c,3)+R(x+8,y,6,32,cs,0)+R(x,y,14,5,P.silver,2)+R(x,y+27,14,5,P.silver,2)+R(x+3,y+11,8,9,P.white,1);
 return can(526,553,P.canA,P.canAS)+can(542,553,P.canB,P.canBS)+can(558,553,P.canC,P.canCS)+R(572,573,32,13,P.canA,3)+R(594,573,10,13,P.canAS,2)+R(572,573,5,13,P.silver,1);
});

// printer + cabinet
add('printer_cabinet','mid',[1000,468,138,117],'low grey cabinet under the printer',P=>R(1004,470,130,115,P.cab,3)+R(1086,470,48,115,P.cabS,0)+R(1016,486,50,34,P.cabS,3)+R(1072,486,50,34,P.cabS,3,'opacity=".0"')+R(1020,490,42,26,P.cab,2,'opacity=".0"')+R(1038,498,8,6,P.metal,1)+R(1092,498,8,6,P.metal,1)+R(1016,530,50,34,P.cabS,3,'opacity="0"')+R(1074,486,50,34,P.cabS,3));
add('printer','mid',[1000,396,138,76],'office printer: body, lid, tray; a jammed sheet hangs out of the front',P=>{
 let s=R(1006,420,126,52,P.printer,4)+R(1090,420,42,52,P.printerS,0)+R(1000,408,138,16,P.printerS,5)+R(1018,396,92,16,P.printer,3)+R(1066,396,44,16,P.printerS,3);
 s+=R(1022,436,30,12,P.dark,2)+R(1060,438,14,8,P.red,1)+R(1100,444,24,6,P.metal,1);
 // jammed sheet: crumpled polygon out of the front slot
 s+=R(1030,456,70,8,P.darkS,2)+POLY([[1036,458],[1060,458],[1074,472],[1068,484],[1056,478],[1046,486],[1034,474]],P.white)+POLY([[1060,458],[1074,472],[1068,484],[1056,478]],P.whiteS);
 return s;});
add('printer_note','mid',[1056,424,56,48],'sticky note on the printer: jam warning',P=>{
 return R(1074,422,52,50,P.yellow,2)+R(1074,464,52,8,P.yellowS,2)+T(1079,435,7,'ЗАЖЕВАЛО.',P.handR,'font-weight="700"',HW)+T(1079,445,7,'Не трогать!',P.handR,'font-weight="700"',HW)+T(1079,456,6,'мастер вызван',P.hand,'',HW)+T(1079,465,6,'(вчера)',P.hand,'',HW);},
 'ЗАЖЕВАЛО. Не трогать! мастер вызван (вчера)','story');
add('paper_ream','mid',[1006,456,0,0],'',P=>'');
O.pop();

// ---------- ZINAIDA rig (mid) ----------
O.push({id:'setB_office_zinaida_station',layer:'mid',bbox:[538,241,510,370],desc:'REAL zinaida@1.0.0 view q at scale 0.8: CRT, keyboard (burn), mouse, tower, desk used as Vadik\'s desk',svg:null,rig:'zinaida',story:null});

// junk on the rig tabletop (positions in screen px; tabletop plane from rig corners)
const TX=690,TY=132,S=1.0;
const rp=(rx,ry)=>[TX+S*rx,TY+S*ry];
const K=1.25,G=(x,y,svg)=>`<g transform="translate(${x},${y}) scale(${K}) translate(${-x},${-y})">${svg}</g>`;
add('desk_junk_left','mid',[560,360,90,50],'on desk, left corner: mug and two cans (one crushed), stickers on the mug-side',P=>{
 const [x,y]=rp(-108,262);
 const can=(cx,cy,c,cs)=>R(cx,cy-30,13,30,c,3)+R(cx+7,cy-30,6,30,cs)+R(cx,cy-30,13,5,P.silver,2)+R(cx+3,cy-20,7,8,P.white,1);
 let s=can(x+22,y+6,P.canA,P.canAS)+can(x+38,y+2,P.canC,P.canCS);
 // crushed can lying
 s+=R(x+54,y-8,26,10,P.canB,3)+R(x+70,y-8,10,10,P.canBS,2)+R(x+54,y-8,5,10,P.silver,1);
 // mug
 s+=R(x-8,y-18,20,20,P.white,3)+R(x+4,y-18,8,20,P.whiteS,0)+R(x+10,y-13,7,10,P.white,3)+R(x+13,y-10,3,4,P.paper,1)+R(x-6,y-16,16,5,P.dark,1,'opacity=".0"');
 return G(x,y,s);});
add('lunch','mid',[880,420,80,45],'half-eaten lunch on the desk: open plastic box, bitten cutlet, fork',P=>{
 const [x,y]=rp(212,268);
 return G(x,y,R(x,y-14,42,16,P.blue,3)+R(x+26,y-14,16,16,P.blueS,0)+R(x-3,y-18,48,6,P.blueS,2)+R(x+6,y-24,20,10,P.food,4)+R(x+16,y-24,10,10,P.foodS,3)+R(x+28,y-28,2,16,P.silver,1)+R(x+26,y-30,6,3,P.silver,1));
});
add('plush','mid',[895,386,36,36],'plush toy on the far right of the desk: small cut-paper bear',P=>{
 const [x,y]=rp(300,238);
 return G(x,y,R(x-4,y-26,22,26,P.plush,6)+R(x+8,y-26,10,26,P.plushS,4)+R(x-4,y-34,10,10,P.plush,3)+R(x+10,y-34,10,10,P.plush,3)+R(x-1,y-12,3,3,P.dark,1)+R(x+8,y-12,3,3,P.dark,1)+R(x+2,y-8,6,4,P.plushS,1));
});
add('desk_lamp','mid',[600,360,0,0],'',P=>'');O.pop();

// wires/cords on floor
add('cord','mid_front',[960,560,60,26],'power cord from desk leg toward the wall (floor)',P=>`<path d="M958 586 Q990 572 1004 586" fill="none" stroke="${P.darkS}" stroke-width="5" stroke-linecap="round"/>`);

// fg ficus
add('ficus','fg',[-30,300,170,420],'ficus in terracotta pot, foreground left, parallax 1.15',P=>{
 let s=R(8,620,92,100,P.pot,4)+R(66,620,34,100,P.potS,0)+R(0,612,108,16,P.pot,4);
 s+=R(46,420,10,200,P.fgS,3);
 const leaf=(cx,cy,rx,ry,rot,f)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${f}"/>`;
 const L=[[24,540,13,34,-40],[78,550,13,34,40],[18,480,14,38,-30],[86,490,14,38,32],[28,430,13,34,-24],[76,436,13,34,26],[52,396,13,36,0],[36,590,12,28,-60],[70,596,12,28,60]];
 L.forEach(([a,b,c,d,e],i)=>s+=leaf(a,b,c,d,e,i%2?P.fgS:P.fg));
 return s;});

// ---- polish details
add('monitor_stickies','mid_front',[920,262,16,46],'strip of three blank sticky notes on the right bezel of the CRT (yellow, pink, green), quiet',P=>{
 const n=(y,c,cs,r)=>`<g transform="rotate(${r} 928 ${y+6})">${R(921.5,y+1.5,13,13,cs,1)}${R(920,y,13,13,c,1)}</g>`;
 return n(262,P.yellow,P.yellowS,-3)+n(277,P.pink,P.pinkS,2)+n(292,P.green,P.greenS,-2);});
add('mug_ring','mid',[560,396,60,16],'coffee ring stain on the desktop in front of the mug (open ring, flat, one tone)',P=>`<ellipse cx="596" cy="404" rx="13" ry="3.6" fill="none" stroke="#6a5846" stroke-width="2.6" stroke-dasharray="52 8" opacity=".55"/>`);
add('cable_tangle','mid_front',[714,566,174,40],'tangle of dark cables on the floor under the desk, ending in a cream power strip with an amber LED',P=>{
 const path=(d,o)=>`<path d="${d}" fill="none" stroke="${P.darkS}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
 const d1='M650 594 C668 570 706 606 722 584 C738 566 760 604 784 590 C800 580 778 612 756 600 C736 590 712 612 690 602 C672 594 700 580 716 592';
 return `<g transform="translate(88,0)"><g transform="translate(2,3)" opacity=".28">${path(d1,'')}</g>`+path(d1,'')+path('M626 588 C634 594 642 594 650 594','')
  +R(630,596,40,10,P.printerS,2)+R(630,596,40,4,P.printer,2)+R(636,600,6,4,P.darkS,1)+R(647,600,6,4,P.darkS,1)+R(658,600,6,4,P.darkS,1)+R(664,597,4,2,'#f0a63c',1)+'</g>';});

const DY={colleague_chair:[0,-40],colleague_desk:[0,-40],printer_cabinet:[45,-35],printer:[45,-35],printer_note:[45,-35],cans_floor:[100,25],cord:[40,25],sprintboard:[0,-40],poster:[0,-20],stickies:[-200,0]};
for(const o of O){const k=o.id.replace('setB_office_','');if(DY[k]){o.dx=DY[k][0];o.dy=DY[k][1];o.bbox=[o.bbox[0]+o.dx,o.bbox[1]+o.dy,o.bbox[2],o.bbox[3]];}}
// ---------- compose ----------
const layers=['bg','mid','cast','mid_front','fg'];
const modes={day:DAY,night:NIGHT};
function svgOf(mode,withCast,opt={}){
 const P=modes[mode];
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="${opt.vb||'0 0 1280 720'}"><defs><clipPath id="vclip"><rect x="0" y="0" width="1280" height="512"/></clipPath></defs>`;
 for(const L of layers){
  out+=`<g id="L_${L}">`;
  for(const o of O.filter(o=>o.layer===L&&(withCast||!o.id.endsWith('vadik_hands')))){
   if(o.rig==='zinaida'){out+=`<g id="${o.id}" ${mode==='night'?'style="filter:brightness(.62) saturate(.85)"':''}><g transform="translate(${TX},${TY}) scale(${S})">%%ZIN%%</g></g>`;
     if(mode==='night')out+=nightGlow();
     continue;}
   const calm=opt.calm&&(L==='bg'||L==='mid')&&!(opt.keep||[]).includes(o.id.replace('setB_office_',''))?` style="filter:saturate(${opt.calm})"`:'';
   out+=`<g id="${o.id}"${calm}${(o.dx||o.dy)?` transform="translate(${o.dx||0},${o.dy||0})"`:''}>${o.svg(P)}</g>`;
  }
  if(L==='cast'&&withCast)out+=`<g clip-path="url(#vclip)"><g id="setB_office_slot_vadik" ${mode==='night'?'style="filter:brightness(.62) saturate(.85)"':''}><g transform="translate(470,322) scale(0.62)">%%VADIK%%</g></g></g>`;
  out+='</g>';
  if(L==='bg'&&opt.veil)out+=`<rect x="0" y="0" width="1280" height="720" fill="${P.wall}" opacity="${opt.veil}"/>`;
 }
 if(mode==='night')out+=nightLights();
 return out+'</svg>';
}
function nightGlow(){ // flat warm/blue glow shape of the CRT screen cast onto the table and wall (one flat polygon, low opacity)
 return `<g id="setB_office_light_screenglow">${POLY([[840,250],[960,250],[1030,400],[790,400]],'#9fd0e8','opacity=".14"')}</g>`;
}
function nightLights(){
 return `<g id="setB_office_light_night">`
  +POLY([[200,40],[330,40],[420,585],[100,585]],'#6c7ab0','opacity=".07"')+POLY([[560,255],[770,255],[832,405],[520,405]],'#f3b45c','opacity=".17"')   // faint city glow from the window
  +`</g>`;
}

const font='font-family="Marker Felt, Chalkboard SE, Comic Sans MS, cursive" font-weight="700"';
const tt=(x,y,sz,t,f,a='start')=>`<text x="${x}" y="${y}" font-size="${sz}" ${font} fill="${f}" text-anchor="${a}">${t}</text>`;
const tile=(x,y,c,cs,mark)=>`<rect x="${x}" y="${y}" width="14" height="12" rx="1.5" fill="${cs}"/><rect x="${x}" y="${y}" width="13" height="11" rx="1.5" fill="${c}"/>${mark?`<path d="M${x+3},${y+3} L${x+7},${y+7} M${x+7},${y+3} L${x+3},${y+7}" stroke="#2f3a52" stroke-width="1.4" stroke-linecap="round"/>`:`<path d="M${x+3},${y+6} L${x+5.5},${y+8.5} L${x+10},${y+3}" stroke="#2f3a52" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}`;
const tiles=(ok)=>{let o='<rect width="84" height="78" fill="#34425b"/>';
 o+=tt(5,20,17,ok?'0':'14',ok?'#9fd3a6':'#ef8f84')+tt(ok?19:30,19,7.5,'failed','#f6ead2')+tt(5,29,5.6,ok?'покрытие 100%':'tests/','#c9c0ad');
 const n=14;for(let i=0;i<n;i++){const c=i%5,r=Math.floor(i/5);o+=tile(4+c*15.6,34+r*14.6,ok?'#8fc99a':'#ef8f84',ok?'#6aa876':'#c0625a',!ok);}
 return o;};
const chat=()=>{let o='<rect width="84" height="78" fill="#6f98a4"/><rect x="3" y="4" width="78" height="70" rx="4" fill="#f4ead6"/><path d="M3,8 Q3,4 7,4 L77,4 Q81,4 81,8 L81,15 L3,15 Z" fill="#e8b966"/>'+tt(42,12.4,6.6,'Нейросеть','#3a4258','middle');
 o+='<rect x="8" y="55" width="14" height="14" rx="3" fill="#f2c14e"/><rect x="8" y="55" width="14" height="5" rx="2" fill="#2f3a6a"/><rect x="11.5" y="62" width="2" height="2.6" fill="#3a4258"/><rect x="16.5" y="62" width="2" height="2.6" fill="#3a4258"/><path d="M11,66 Q15,69 19,66" stroke="#3a4258" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
 o+='<rect x="16" y="19" width="62" height="26" rx="4" fill="#e88f82"/><path d="M70,45 L76,45 L78,50 Z" fill="#e88f82"/>'+tt(47,30,7.4,'Починим тесты.','#3a4258','middle')+tt(47,40,7.4,'Любой ценой.','#3a4258','middle');
 o+='<rect x="26" y="52" width="40" height="14" rx="4" fill="#dccfb2"/>'+tt(46,61.4,7,'…','#3a4258','middle');return o;};
const dialog=()=>{let o='<rect width="84" height="78" fill="#6f98a4"/><rect x="3" y="5" width="78" height="68" rx="4" fill="#f4ead6"/><path d="M3,9 Q3,5 7,5 L77,5 Q81,5 81,9 L81,16 L3,16 Z" fill="#e8b966"/>'+tt(42,13,6.2,'Нейросеть · вопрос','#3a4258','middle');
 o+='<path d="M7,26 L15,26 L17,29 L30,29 L30,46 L7,46 Z" fill="#ebc063"/><rect x="10" y="35" width="17" height="7" rx="1.5" fill="#f4ead6"/>'+tt(18.5,40.6,5,'tests','#3a4258','middle');
 o+=tt(55,29,7,'Удалить папку','#3a4258','middle')+tt(55,40,10,'tests?','#c9503e','middle')+tt(55,47,4.6,'Отменить нельзя','#8a7c62','middle');
 o+='<rect x="8" y="53" width="30" height="14" rx="3.5" fill="#e88f82"/>'+tt(23,63,8.6,'Да','#3a4258','middle')+'<rect x="44" y="53" width="30" height="14" rx="3.5" fill="#92c8a0"/>'+tt(59,63,8.6,'Нет','#3a4258','middle');
 o+='<path d="M36,56 L36,71 L40,67 L43,73 L45.5,72 L42.5,66 L48,66 Z" fill="#2f3a52"/>';return o;};
const SCR={tiles_red:tiles(false),tiles_green:tiles(true),chat:chat(),dialog:dialog()};
const zsrc=fs.readFileSync(RIG+'/zinaida/1.0.0/art/zinaida_cut.js','utf8');
const needle='P.screen_content=function(S){';
if(!zsrc.includes(needle))throw new Error('rig changed');
// runtime-only copy: frozen rig file stays untouched; custom screen art is injected through a global
fs.writeFileSync(process.argv[2]+'/zinaida_runtime.js',zsrc.replace(needle,needle+'if(window.ZSCR)return window.ZSCR;'));
const page=(mode,withCast,opt={})=>`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}</style></head><body><div id="c"></div>
<script src="/Users/iorlas/Workspaces/iorlas-perform-rig-freeze/video/rigs/vadik/1.3.0/golden/harness/hf.js"></script><script src="/Users/iorlas/Workspaces/iorlas-perform-rig-freeze/video/rigs/vadik/1.3.0/golden/harness/poses.js"></script><script src="/Users/iorlas/Workspaces/iorlas-perform-rig-freeze/video/rigs/vadik/1.3.0/golden/harness/puppet.js"></script><script src="/Users/iorlas/Workspaces/iorlas-perform-rig-freeze/video/rigs/vadik/1.3.0/art/vadik_cut.js"></script><script>window.ZSCR=${JSON.stringify(opt.screen?SCR[opt.screen]:null)};</script><script src="zinaida_runtime.js"></script>
<script>
var s=${JSON.stringify(svgOf(mode,withCast,opt))};
var J=function(x){return JSON.parse(JSON.stringify(x))};
var zin=HF.RIGS.zinaida({uid:"zb",pose:"q",state:${JSON.stringify(opt.zstate||"idle")},t:0.3,screen_text:" "});
var vad="";
if(${withCast}){var st={ch:"vadik_cut",uid:"vb",pose:J(HF.POSES.stand_still),expr:J(HF.EXPR.${opt.expr||'neutral_anxious'}),mouth:0,gaze:{x:0.7,y:0.1,cam:0},key:1,stand:true,t:0.3,shake:{x:0,y:0,r:0}};vad=HF.drawActor(st);}
document.getElementById('c').innerHTML=s.replace('%%ZIN%%',function(){return zin}).replace('%%VADIK%%',function(){return vad});
window.__ok=1;
</script></body></html>`;

const dir=process.argv[2];
const FR=[['f1_wide','240 30 1040 585',{keep:['zinaida_station','desk_junk_left','lunch','plush','clock','chair_back'],calm:.5,veil:.3,screen:'tiles_red'}],
 ['f2_medium','260 205 700 394',{keep:['zinaida_station','chair_back'],calm:.45,veil:.6,screen:'chat'}],
 ['f3_close_crt','838 236 240 135',{keep:['zinaida_station'],calm:.5,screen:'dialog'}],
 ['f4_tight_panic','391 213 240 135',{keep:[],calm:.45,expr:'panic',veil:.8}],
 ['f5_insert_screen','838 236 240 135',{keep:['zinaida_station'],calm:.5,screen:'tiles_green'}]];
for(const [n,vb,o] of FR) fs.writeFileSync(`${dir}/${n}.html`,page('day',true,{...o,vb}));
for(const [name,mode,wc] of [['empty','day',false],['with_cast','day',true],['night','night',false]]) fs.writeFileSync(`${dir}/${name}.html`,page(mode,wc));
fs.writeFileSync(`${dir}/objects.json`,JSON.stringify(O.map(o=>({id:o.id,layer:o.layer,bbox:o.bbox,desc:o.desc,story:o.story,textKind:o.textKind})),null,1));
console.log(O.length,'objects');

// Full owner monologue: sustained tabletop demonstrations, no Shorts duration/cut quota.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {plumbus} from '../video/product.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const KIT=process.env.PERFORM_CHECKOUT||'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale';
const {loadProto}=await import(path.join(KIT,'video/rigs/proto/0.4.0/golden/harness/load.mjs'));
const H=loadProto(path.join(KIT,'video/rigs/proto/0.4.0'));
const ch={look:'paper',body:'adult_m',skin:'#d2a383',hands:'fingers'};
const G=H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,'stand'));
const rows=JSON.parse(fs.readFileSync(path.join(ROOT,'renders/v2/owner.timeline.json'))).filter(e=>e.voice);
const OUT=path.join(ROOT,'renders/v2/video');fs.mkdirSync(OUT,{recursive:true});
const C={wall:'#d3d2c3',wood:'#af9c7d',edge:'#63766b',paper:'#eee5cf',ink:'#3d4a47',pink:'#cf7a90',tile:'#c9d1c7',dirt:'#807763'};
const rect=(x,y,w,h,c,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`;
const text=(s,x,y,size=26,anchor='middle',color=C.ink)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" text-anchor="${anchor}" fill="${color}">${s}</text>`;
const path_=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const line=(d,c=C.ink,w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const table=rect(-100,-100,1500,900,C.wall)+rect(-100,520,1500,250,C.wood)+rect(-100,520,1500,14,'#82765f')+line('M0,580 H1280 M0,660 H1280','#9d8d72',2);
const label=(s)=>text(s,55,65,28,'start')+text('Фанатский вымысел',1220,42,15,'end','#647268');
const product=(x=620,y=352,s=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${plumbus()}</g>`;
const cloth=(x=520,y=505)=>path_(`M${x},${y} l170,-8 24,31 -188,14Z`,'#7c9d9b')+path_(`M${x+14},${y+32} l180,-13 -7,14 -176,12Z`,'#5e8385');
const blob=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${path_('M-19,0 Q-34,-18 -11,-23 Q3,-37 16,-22 Q40,-21 25,-4 Q33,12 2,11 Q-27,15 -19,0Z',C.pink)}</g>`;
const tile=(dirty=true,paint=false)=>rect(730,130,370,390,paint?'#8a9b87':C.tile)+line('M730,260 H1100 M730,390 H1100 M915,130 V520','#e8e6d7',8)+(dirty?line('M735,270 V470',C.dirt,14):'');
const sink=rect(90,155,1080,37,C.paper)+rect(120,190,1020,360,'#7d8b7e')+rect(142,208,975,320,'#bec4ad')+line('M200,212 V422 Q200,465 250,465 H340 Q390,465 390,420 V278 H510','#67736c',31);
const foam=(x,y)=>Array.from({length:12},(_,i)=>rect(x+(i%4)*15,y+Math.floor(i/4)*15,11,11,'#ebe9df',2)).join('');
const ring=(x,y,flange=false)=>`<ellipse cx="${x}" cy="${y}" rx="95" ry="33" fill="none" stroke="#8ca58f" stroke-width="${flange?20:10}"/>`+(flange?line(`M${x-94},${y} v25 Q${x},${y+80} ${x+94},${y+25} v-25`,'#5d7c6d',13):'');
// The arm continues outside the lower frame. The shared hand wraps the drawn handle.
function heldLocal(){
  const x=-40,y=-43;
  const arm=path_(`M${x-9},${y} L${x+10},${y} L${x-160},850 H${x-230}Z`,ch.skin);
  const hand=`<g transform="translate(${x} ${y}) rotate(180) scale(1.5)">${H.LOOKS.paper.handKind(G,ch,'grip',1)}</g>`;
  return arm+plumbus()+hand;
}
function panel(i,state){
  let s='',active=false,held=false;
  const titles=['Плюмбус дома','Для чего я его брал','Обычный или набор','Первая попытка','Как держать','Инструкция','Сначала проба','Куда уходит отработка','При чём здесь сифон','Тряпка под ним','Упаковка','Где хранить','Кольцо после работы','Запасная деталь','Кому пригодится','Купил бы ещё раз?','Под раковиной'];
  s+=label(titles[i]);
  if(i===0)s+=state<2?product():sink+product(820,396.96,.78)+cloth(765,520);
  if([1,3,4,6,14].includes(i)){
    s+=tile(state===0,i===6);
    if(i===3&&state>0)s+=line('M735,280 V470',C.pink,19);
    if(i===6&&state>0)s+=rect(736,275,48,185,'#b9b49a');
    active=true;held=true;
    if(i===4)s+=line('M470,198 L552,264','#6b8274',3)+text('держать за скобу',455,174,23);
  }
  if(i===2){s+=product(395,352)+rect(760,295,310,225,'#bdac8c')+rect(785,315,260,75,C.paper)+text('НАБОР',915,363,28);for(let n=0;n<6;n++)s+=path_(`M${800+n%3*93},${430+Math.floor(n/3)*50} l27,-14 20,14 -13,18Z`,n<3?'#a7c1a1':C.pink);if(state>0)s+=text('3 одинаковые запасные',915,235,25);}
  if(i===5){s+=product(390,352,.9)+rect(790,160,300,355,C.paper)+text('ПЛЮМБУС',940,218,36)+product(935,395,.23)+line('M972,408 l33,-15 -5,14 -28,1','#798a7a',2);if(state>0)s+=text('стрелка на маленьком рисунке',920,565,22);}
  if(i===7){s+=product()+ (state>0?blob(620,516):'');if(state===2)s+=cloth();}
  if(i===8){s+=sink+product(820,396.96,.78);if(state>0)s+=line('M200,422 V480 H340 V425','#8e9a8b',31)+blob(875,520);}
  if(i===9){s+=product()+cloth();if(state>0)s+=blob(620,516);if(state===2)s+=rect(930,170,190,300,'#acbdb8')+line('M958,200 L1082,433',C.pink,12);}
  if(i===10){s+=rect(820,250,305,270,'#bda584')+rect(838,270,270,225,C.paper)+foam(877,332)+product(450,352);if(state>0)s+=foam(520,373);if(state===2)s+=text('коробка остаётся, мусор убираем',840,574,24);}
  if(i===11){s+=sink+product(825,state>0?376.96:396.96,.78);if(state>0)s+=path_('M740,528 L780,508 H820 V528Z','#a48458')+path_('M830,528 L850,508 H890 V528Z','#a48458');if(state===2)s+=text('два оставшихся клина',860,582,24);}
  if(i===12){s+=product(390,352)+ring(885,420);if(state>0)s+=line('M479,475 L780,420','#7a897b',3)+text('кольцо под чашкой',875,310,24);if(state===2)s+=blob(866,510);}
  if(i===13){s+=ring(420,385)+ring(900,385,true)+text('плоский край',420,480,28)+text('с бортиком',900,480,28);if(state>0)s+=text('Размер совпал. Артикул — нет.',640,250,30);}
  if(i===15){s+=sink+product(830,396.96,.78)+cloth(765,520);if(state>0)s+=path_('M510,485 l140,-22 24,50 -156,5Z','#c5bb7e');}
  if(i===16)s+=sink+product(830,376.96,.78)+cloth(765,520)+path_('M745,528 L785,508 H825 V528Z','#a48458')+path_('M835,528 L855,508 H895 V528Z','#a48458');
  return {svg:s,held,active};
}
const results=[];
for(let i=0;i<rows.length;i++){
  const e=rows[i],end=i+1<rows.length?rows[i+1].start:e.end+.8;
  const f0=Math.round(e.start*30),f1=Math.round(end*30),duration=(f1-f0)/30;
  const dir=path.join(OUT,'scenes','s'+String(i+1).padStart(2,'0'));fs.mkdirSync(dir,{recursive:true});
  const states=Array.from({length:3},(_,j)=>({t0:duration*j/3,...panel(i,j)}));
  const overlays=[{kind:'svg',rect:[0,0,1,1],viewBox:[0,0,1280,720],t0:0,t1:duration,fade:false,states:states.map(({t0,svg})=>({t0,svg}))}];
  if(states[0].active){
    // Two deliberate demonstration strokes; each attached forearm remains outside the crop.
    const phases=[0,duration*.36,duration*.65,duration];
    for(let j=0;j<3;j++)overlays.push({kind:'svg',rect:[0,0,1,1],viewBox:[0,0,1280,720],t0:phases[j],t1:phases[j+1],fade:false,svg:heldLocal(),motion:{from:[642.3,j%2?430:240,.9,0],to:[642.3,j%2?240:430,.9,0],duration:Math.min(3,phases[j+1]-phases[j]),delay:.3}});
  }
  const scene={schema:'shots/2',scene:'owner-'+String(i+1).padStart(2,'0'),title:'Плюмбус — опыт владельца',world:{default_style:'serious'},fps:30,size:[1280,720],duration,background:C.wall,actors:[],tracks:[],camera:{viewBox:[0,0,1280,720]},sets:{desk:{svg:table,props:[]}},shots:[{id:'owner-'+i,t0:0,set:'desk',camera:{viewBox:[0,0,1280,720]},cast:[],overlays}]};
  fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(scene));results.push({index:i+1,scene:dir,f0,f1,duration,voice_start:e.start,voice_end:e.end,text:e.text});
}
fs.writeFileSync(path.join(OUT,'manifest.json'),JSON.stringify({fps:30,size:[1280,720],duration:results.at(-1).f1/30,scenes:results,style:'Original fictional owner monologue; landscape tabletop demonstrations, shared hand art with attached cropped forearms.'},null,2));
console.log(JSON.stringify({scenes:results.length,duration:results.at(-1).f1/30,out:OUT}));

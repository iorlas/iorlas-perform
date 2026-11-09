import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {atProduct,plumbus} from '../video/product.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const prepared=path.join(root,'renders/v1/prepared.json');
const real=fs.existsSync(prepared),d=real?JSON.parse(fs.readFileSync(prepared)): {duration:120,turns:Array.from({length:12},(_,i)=>({start:i*10,end:i*10+9.6})),captions:[]};
const out=path.join(root,'renders/v1/scene');fs.mkdirSync(out,{recursive:true});
const ink='#34434a',paper='#e7dfcb',mint='#a9c6a5',red='#a84658';
const tx=(s,x,y,size=19,color=ink,anchor='middle',weight=600)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="${color}">${s}</text>`;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const line=(x,y,x2,y2,c=ink)=>`<path d="M${x},${y} L${x2},${y2}" stroke="${c}" stroke-width="2" fill="none"/>`;
const base=rect(-900,-900,2400,3000,'#d3d6cc')+rect(-900,640,2400,1700,'#b0b7ac')+rect(25,615,460,24,paper)+rect(37,639,21,275,'#77877b')+rect(446,639,21,275,'#77877b')+rect(52,647,395,35,'#899789');
const head=(a,b='')=>tx(a,270,170,28)+tx(b,270,204,15,'#64716b');
const box=(x=150,y=410,w=240,h=205)=>rect(x,y,w,h,'#ad987d')+rect(x+10,y+10,w-20,h-20,'#ccb79a')+line(x+w/2,y,x+w/2,y+h,'#a58d72')+rect(x+20,y+60,w-40,65,paper)+tx('ПЛЮМБУС',x+w/2,y+100,21);
const bubble=(text,from,y)=>rect(from?80:128,y,from?330:295,66,from?'#becdc1':paper)+tx(text,from?96:144,y+27,16,ink,'start');
function panel(i,state) {
  let s='';
  if(i===0)s=head('ПЛЮМБУС','ПО ЧЕСНОКУ')+tx('НЕОФИЦИАЛЬНЫЙ ФАНАТСКИЙ ОБЗОР',270,237,10,'#68766f')+atProduct()+ (state>0?tx('ЗАЧЕМ ОН МНЕ?',270,290,21,red):'');
  if(i===1){s=head('КАК СДЕЛАНО','и что из этого узнаёт покупатель?')+atProduct(255,490,.64);if(state>0)s+=tx('ПРОЦЕСС: ПОКАЗАЛИ',270,285,19);if(state>1)s+=tx('РЕЗУЛЬТАТ ПРИМЕНЕНИЯ: ?',270,320,18,red);}
  if(i===2)s=head('ПРИДУМЫВАЕМ РЕКЛАМУ','макет упаковки для этого обзора')+(state===0?atProduct():box())+(state>1?tx('УПАКОВКА ЕСТЬ. ЗАДАЧИ НЕТ.',270,295,18,red):'');
  if(i===3){s=head('ХАРАКТЕРИСТИКИ','наша вымышленная карточка товара')+atProduct(353,453,.6);const a=['Премиальный материал','Сложная технология','Узнаваемый дизайн'];a.slice(0,state+1).forEach((v,j)=>{s+=rect(46,300+j*68,255,51,paper)+tx(v,60,331+j*68,16,ink,'start')});if(state>1)s+=tx('А ЧТО ОН ДЕЛАЕТ?',270,570,23,red);}
  if(i===4){s=head('ВОТ ЭТА БАХРОМА','рабочая часть или украшение?')+atProduct(240,455,1.03);if(state>0)s+=line(310,500,410,350)+tx('?',417,340,37,red);}
  if(i===5){s=head('ХОТЯ БЫ ЛЕЖИТ','иллюстративный тест')+atProduct(state>1?180:255,527.45,.85,90);if(state>1)s+=`<path d="M314,615 L326,580 359,572 383,594 388,615Z" fill="#7d837b"/>`+tx('ТОЖЕ СПРАВЛЯЕТСЯ',270,302,20);}
  if(i===6){s=head('ОБСЛУЖИВАНИЕ')+atProduct(255,489,.74);const a=['Что чистить?','Что менять?','Как заметить поломку?'];a.slice(0,state+1).forEach((v,j)=>{s+=tx(v,270,275+j*35,19,j===2?red:ink)});}
  if(i===7){s=head('ЗВОНОК В ПОДДЕРЖКУ','воображаемый разговор');s+=bubble('«Плюмбус не работает»',true,290);if(state>0)s+=bubble('«Что происходит?»',false,375);if(state>1)s+=bubble('«То же, что и раньше»',true,460);}
  if(i===8){s=head('У ВСЕХ УЖЕ ЕСТЬ','попробуем ещё один аргумент');for(let j=0;j<Math.min(4,state+1);j++)s+=atProduct(90+j*105,542.76,.43);if(state>1)s+=tx('А МЕСТО НА ПОЛКЕ МОЁ',270,300,19,red);}
  if(i===9){s=head('НУЖНА ДЕМОНСТРАЦИЯ');s+=rect(45,310,185,205,paper)+rect(260,310,185,205,paper)+tx('ДО',137,350,22)+tx('ПОСЛЕ',352,350,22)+tx('?',137,455,65,red);if(state>0)s+=tx('?',352,455,65,red);if(state>1)s+=line(232,410,258,410)+tx('Что изменилось?',270,570,24);}
  if(i===10){s=head('КАК СУВЕНИР','назначение понятное');s+=rect(65,615,370,18,'#7c8a7b')+atProduct(245,454,.95);if(state>0)s+=tx('ЗНАКОМАЯ ШУТКА НА ПОЛКЕ',270,293,19);}
  if(i===11){s=head('КАК БЫТОВОЙ ПРИБОР','сначала покажите применение');s+=state<2?atProduct(255,495,.7):box();if(state>0)s+=rect(94,280,302,55,paper)+tx('ЗАКАЗ ОТЛОЖЕН',270,315,23,red);}
  return s;
}
const shots=[];
for(let i=0;i<12;i++){
  const turn=d.turns[i],end=i===11?d.duration:d.turns[i+1].start,span=end-turn.start;
  const ov={kind:'svg',t0:turn.start,t1:end,space:'set',rect:[0,0,540,960],viewBox:[0,0,540,960],fade:false,states:Array.from({length:3},(_,j)=>({t0:turn.start+span*j/3,svg:panel(i,j)}))};
  const camera={viewBox:[0,0,540,960],push_to:[5,10,530,942.222],move_duration:span,easing:'linear'};
  shots.push({id:'review_'+String(i+1).padStart(2,'0'),t0:turn.start,set:'bench',frame:'wide',camera,cast:[],overlays:[ov]});
}
// Offscreen product-review narration is intentional. No character or detached-hand stand-in.
const scene={schema:'shots/2',scene:'plumbus-review',title:'Плюмбус — по чесноку',fps:30,size:[1080,1920],duration:d.duration,world:{default_style:'serious'},background:'#d3d6cc',actors:[],tracks:[],camera:{viewBox:[0,0,540,960]},sets:{bench:{svg:base,props:[]}},shots,caption_style:{x:.5,y:.685,max_width:.64,theme:'paper'},captions:d.captions};
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(scene));
fs.writeFileSync(path.join(out,'product.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">${base}${panel(0,1)}</svg>`);
fs.writeFileSync(path.join(out,'build-report.json'),JSON.stringify({real_timing:real,duration:d.duration,voice_turns:d.turns.length,shots:shots.length,picture_states:36,offscreen_host:true},null,2));
console.log(JSON.stringify({out,duration:d.duration,real_timing:real}));

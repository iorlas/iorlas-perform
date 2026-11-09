import fs from 'fs';
const P = {sky:'#d3e0ea',far:'#bccbd8',farS:'#aebfce',haze:'#c9d6e0',cloud:'#eef3f7',cloudS:'#d9e3ea',near:'#8fa1b1',nearS:'#7f92a3',
 steel:'#7e8c99',steelS:'#6d7a87',wall:'#dfe4e8',wallS:'#cfd6dc',floor:'#5f6c79',floorP:'#76848f',floorS:'#4f5b67',
 top:'#e6d6b8',apron:'#cdb48b',legs:'#b79f78',tableShade:'#cdbb98',chair:'#b27a52',chairS:'#97623f',silh:'#232c38',silhS:'#1a222c',
 paper:'#fbf9f2',paperS:'#c9c3b4',ink:'#2b3340',inkQ:'#8a8f98',skin:'#d2a98a',navy:'#34414f',scr:'#3c4a5a',scrT:'#4b5b6d',scrL:'#5a6b7e',
 leaf:'#5f7f66',leafS:'#4a6a52',pot:'#c9a47c',potS:'#a8855f',glass:'#cfe3ee',glassS:'#b3cddc',cap:'#4b6f9a',accent:'#c8553d',collar:'#e8ecef',tie:'#7a2e2e',pin:'#d1ad52',sleeve:'#3b4959',sleeveS:'#2f3a48',skinS:'#b88d70',pen:'#2b3340',cup:'#f4f1e8',cupS:'#d6d0c0',coffee:'#5b3d2b',folder:'#5e4a38',folderS:'#4a392b',gold:'#c9a24a',plate:'#d9c9a6',plateT:'#b09d77',door:'#cbb792',doorS:'#b8a37d',doorF:'#a8946e',crys:'#d6e8f2',crysS:'#b4d0e0'};
const r=(x,y,w,h,f,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const poly=(pts,f)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}"/>`;
const FLOOR_Y=660, JUNC=490, TX0=260, TX1=1020, TF=568, TN=618;
const bld=(x,w,top,base,f,s)=>r(x,top,w,base-top,f)+r(x+w*0.68,top,w*0.32,base-top,s);
function build({owners,hand,penLying}){
 let o='';
 // bg: sky, skyline, haze, cloud, near roofs
 o+=`<g id="setF_moscow_bg">`+r(0,0,1280,JUNC,P.sky);
 const far=[[215,46,318],[262,38,350],[310,52,285],[470,50,332],[525,40,292],[575,60,352],[650,46,306],[705,70,372],[790,48,322],[845,40,357],[895,66,300],[975,50,342],[1040,60,382],[1110,44,315],[1160,70,352]];
 o+=`<g id="setF_moscow_skyline">`;
 far.forEach(([x,w,t])=>o+=bld(x,w,t,486,P.far,P.farS));
 // vysotka
 o+=bld(398,18,330,486,P.far,P.farS)+bld(450,18,330,486,P.far,P.farS)+bld(412,44,255,486,P.far,P.farS)+bld(420,28,228,486,P.far,P.farS)+poly([[426,228],[434,172],[442,228]],P.far)+poly([[436,228],[442,228],[434,172]],P.farS);
 o+=`</g>`;
 o+=r(200,456,1080,40,P.haze);
 o+=`<g id="setF_moscow_clouds">`;
 const cl=[[200,420,260,34],[360,402,300,42],[620,414,340,36],[900,404,300,44],[1130,418,160,34]];
 cl.forEach(([x,y,w,h])=>o+=r(x,y+9,w,h,P.cloudS,h/2)); cl.forEach(([x,y,w,h])=>o+=r(x,y,w,h,P.cloud,h/2));
 o+=`</g><g id="setF_moscow_roofs">`;
 [[200,90,466],[290,70,478],[360,100,462],[460,80,474],[540,110,466],[650,70,480],[720,100,464],[820,90,476],[910,110,462],[1020,80,474],[1100,100,466],[1200,80,478]].forEach(([x,w,t])=>o+=bld(x,w,t,JUNC,P.near,P.nearS));
 o+=`</g></g>`;
 // side wall pier + screen
 o+=`<g id="setF_moscow_pier">`+r(0,0,200,JUNC,P.wall)+r(150,0,50,JUNC,P.wallS)+r(0,JUNC-14,200,14,P.wallS);
 o+=`<g id="setF_moscow_door">`+r(20,292,92,198,P.doorF)+r(26,298,80,192,P.door)+r(88,298,18,192,P.doorS)+r(34,306,44,76,P.doorS,2)*0+r(33,382,6,6,P.doorS,1)*0+r(86,384,5,16,P.gold,2)+r(90,382,9,5,P.gold,2)*0+`</g>`+`<g id="setF_moscow_dash">`+r(24,168,150,92,P.navy,6)+r(30,174,138,80,P.scr,3);
 // tone-on-tone dashboard
 o+=r(38,184,10,64,P.scrT)*0;
 [[40,232,14,16],[60,222,14,26],[80,214,14,34],[100,206,14,42],[120,196,14,52]].forEach(([x,y,w,h])=>o+=r(x,y,w,h,P.scrT,1));
 o+=r(138,190,22,22,P.scrT,2)+r(138,218,22,10,P.scrT,2);
 o+=`<g transform="scale(0.1)" font-family="Arial, Helvetica, sans-serif" font-weight="bold" fill="${P.scrL}"><text x="380" y="1920" font-size="38">СРЕДНИЙ ОПЫТ</text><text x="1380" y="2060" font-size="48" fill="${P.scrL}">12,0 лет</text></g>`;
 o+=`</g></g>`;
 // glass frame: mullions, sill, ceiling
 o+=`<g id="setF_moscow_glass">`;
 [560,1070].forEach(x=>o+=r(x,0,16,JUNC,P.steel)+r(x+11,0,5,JUNC,P.steelS));
 o+=r(200,0,1080,26,P.steel)+r(200,20,1080,6,P.steelS)+r(200,JUNC,1080,16,P.steelS)+r(200,JUNC,1080,6,P.steel)+`</g>`;
 // floor
 o+=`<g id="setF_moscow_floor">`+r(0,JUNC,1280,720-JUNC,P.floor)+poly([[380,JUNC+16],[640,JUNC+16],[560,720],[160,720]],P.floorP)+r(0,JUNC+16,200,4,P.floorS)*0+`</g>`;
 // table shadow on floor (light from the glass, shadow toward camera)
 o+=r(TX0+10,FLOOR_Y,TX1-TX0+4,12,P.floorS);
 // chairs
 o+=`<g id="setF_moscow_chairs">`;
 [330,480,630,780,930].forEach(x=>o+=r(x-22,486,44,92,P.chair,10)+r(x+8,486,14,92,P.chairS,7));
 o+=`</g>`;
 if(owners){
  o+=`<g id="setF_moscow_owners">`;
  const body=(x)=>poly([[x-20,582],[x-20,526],[x-14,518],[x-6,513],[x+6,513],[x+14,518],[x+20,526],[x+20,582]],P.silh)+poly([[x+6,513],[x+14,518],[x+20,526],[x+20,582],[x+7,582]],P.silhS)
   +r(x-4.5,500,9,14,P.silhS,2)
   +poly([[x-6,513],[x+6,513],[x,526]],P.collar)+poly([[x-9,514],[x-5,512],[x,526],[x-4,520]],P.collar)+poly([[x+9,514],[x+5,512],[x,526],[x+4,520]],P.collar);
  // A: tie, B: bald + ears, C: swept hair + lapel pin
  const A=480,B=780,C=936;
  o+=body(A)+r(A-8.5,478,17,24,P.silh,8)+r(A-8.5,478,6,24,'#2c3745',8)*0+poly([[A-8.5,486],[A-3,479],[A+8.5,483],[A+8.5,487],[A-8.5,490]],'#3a4553')
   +poly([[A-2.2,526],[A+2.2,526],[A+3.4,544],[A,549],[A-3.4,544]],P.tie)+r(A-2.5,522,5,5,P.tie,1.5);
  o+=body(B)+r(B-8.5,478,17,24,P.silh,8)+r(B-11.5,488,3.5,8,P.silh,1.7)+r(B+8,488,3.5,8,P.silh,1.7)+r(B+2,478,6.5,24,P.silhS,5)*0;
  o+=body(C)+r(C-8.5,478,17,24,P.silh,8)+poly([[C-9,482],[C-4,474],[C+4,473],[C+9,479],[C+8.5,484],[C-3,479],[C-9,490]],'#3a4553')
   +r(C-14.5,533,4,4,P.pin,1.2);
  o+=`</g>`;
 }
 // table
 o+=`<g id="setF_moscow_table">`+r(TX0,TF,TX1-TX0,TN-TF,P.top)+r(TX0,TN,TX1-TX0,16,P.apron)+r(TX0+14,TN+16,18,FLOOR_Y-TN-16,P.legs)+r(TX1-32,TN+16,18,FLOOR_Y-TN-16,P.legs)+r(TX0+30,TF,TX1-TX0-30,5,P.tableShade)*0+`</g>`;
 // notebooks
 o+=`<g id="setF_moscow_notebooks">`;
 [480,780].forEach(x=>{o+=r(x-12,579,22,15,P.tableShade,1.5)+r(x-14,577,22,15,P.silh,1.5)+r(x-12,579,18,11,P.paper,1)*0+r(x-14,577,4,15,'#3a4658',1)});
 o+=`</g>`;
 // water sets
 const water=(x,id)=>`<g id="${id}">`+r(x+2,596,28,3,P.tableShade)+r(x,562,9,34,P.glass,2)+r(x+6,562,3,34,P.glassS,1)+r(x+2,556,5,8,P.glass,1)+r(x+1,553,7,4,P.cap,1)+poly([[x+14,584],[x+22,584],[x+21,596],[x+15,596]],P.glass)+poly([[x+20,584],[x+22,584],[x+21,596],[x+19.5,596]],P.glassS)+poly([[x+25,584],[x+33,584],[x+32,596],[x+26,596]],P.glass)+poly([[x+31,584],[x+33,584],[x+32,596],[x+30.5,596]],P.glassS)+`</g>`;
 o+=water(396,'setF_moscow_water_1')+water(700,'setF_moscow_water_2');
 // details: coffee, folder, name plates, crystal paperweight
 o+=`<g id="setF_moscow_coffee">`+r(803,589,22,5,P.tableShade,2.5)+r(800,587,20,4,P.cupS,2)+poly([[804,574],[816,574],[814.5,587],[805.5,587]],P.cup)+poly([[812,574],[816,574],[814.5,587],[811.5,587]],P.cupS)+r(804,574,12,2.4,P.coffee,1)+r(815.5,577,4,7,P.cup,2)+`</g>`;
 o+=`<g id="setF_moscow_folder">`+r(664,597,26,3,P.tableShade)+r(661,581,26,17,P.folderS,1.5)+r(661,581,22,17,P.folder,1.5)+r(676,588,5,4,P.gold,1)+`</g>`;
 o+=`<g id="setF_moscow_plates">`+[330,630,1000].map(x=>`<g>`+r(x-10,573,22,9,P.tableShade,1)+poly([[x-11,581],[x-8,572],[x+8,572],[x+11,581]],P.plate)+`<g transform="translate(${x} 579.2) scale(0.1)" font-family="Arial, Helvetica, sans-serif" font-weight="bold" fill="${P.plateT}" text-anchor="middle"><text x="0" y="0" font-size="38">ВЛАДЕЛЕЦ</text></g></g>`).join('')+`</g>`;
 o+=`<g id="setF_moscow_crystal">`+r(743,603,24,3,P.tableShade)+poly([[744,602],[746,592],[754,588],[762,592],[764,602]],P.crys)+poly([[754,588],[762,592],[764,602],[755,602]],P.crysS)+`</g>`;
 // the order
 o+=`<g id="setF_moscow_order">`+r(840,578,66,40,P.paperS)+r(837,574,66,40,P.paper);
 o+=`<g transform="translate(837,574) scale(0.1)" font-family="'Times New Roman', Times, serif" fill="${P.ink}">`+
  `<rect x="40" y="40" width="40" height="40" fill="${P.accent}"/>`+
  `<text x="110" y="82" font-size="50" font-weight="bold" letter-spacing="4">ПРИКАЗ</text>`+
  `<text x="40" y="150" font-size="26" fill="${P.inkQ}">Кодекс: правила проекта.</text>`+
  `<text x="40" y="215" font-size="31" font-weight="bold" fill="${P.ink}">п.1 Врать — только про опыт.</text>`+
  `<rect x="40" y="330" width="330" height="9" fill="${P.ink}"/>`+
  `<text x="40" y="372" font-size="20" fill="${P.inkQ}">подпись</text></g></g>`;
 // pen lying
 if(penLying) o+=`<g id="setF_moscow_pen"><g transform="rotate(-14 935 600)">`+r(922,600,5,26,P.tableShade)*0+r(918,597,26,4,'#2b3340',2)+r(938,597,8,4,P.cap,2)+r(936.5,596.6,1.8,4.8,'#c9d3dc',0.8)+r(939,595.6,6,1.6,'#c9d3dc',0.8)+`</g></g>`;
 if(hand){
  const E=[951,578],W=[897,601],dx=W[0]-E[0],dy=W[1]-E[1],L=Math.hypot(dx,dy),d=[dx/L,dy/L],n=[-d[1],d[0]];
  const pt=(t,h)=>[+(E[0]+d[0]*t*L+n[0]*h).toFixed(2),+(E[1]+d[1]*t*L+n[1]*h).toFixed(2)];
  const fore=poly([pt(0,-6.5),pt(0,6.5),pt(1,4.5),pt(1,-4.5)],P.sleeve);
  const foreS=poly([pt(0,0),pt(0,6.5),pt(1,4.5),pt(1,0)],P.sleeveS);
  const cuff=poly([pt(.86,-5.6),pt(.86,5.6),pt(.99,5.3),pt(.99,-5.3)],P.collar);
  const wp=pt(.72,0), ang=(Math.atan2(n[1],n[0])*180/Math.PI).toFixed(1), ang2=(Math.atan2(d[1],d[0])*180/Math.PI).toFixed(1);
  const ang3=(+ang2+0).toFixed(1);
  o+=`<g id="setF_moscow_hand">`
   +poly([[948,590],[962,590],[960,600],[950,600]],P.tableShade)*0
   +poly([pt(0,-6.5+2),pt(0,6.5+4),pt(1,4.5+4),pt(1,-4.5+2)].map(p=>[p[0]+3,p[1]+4]),P.tableShade)
   +poly([[938,530],[954,530],[958,548],[958,582],[945,584]],P.silh)+poly([[951,530],[954,530],[958,548],[958,582],[951,583]],P.silhS)+r(944,570,14,14,P.sleeve,5)
   +fore+foreS+cuff
   +`<g transform="translate(${wp[0]} ${wp[1]}) rotate(${ang}) rotate(0)">`+r(-3,-6,6,12,P.watchBand,1.5)*0+`</g>`;
  const wa=pt(.66,0);
  o+=`<g transform="translate(${wa[0]} ${wa[1]}) rotate(${ang3})">`+r(-2.5,-6.2,5,12.4,'#8a8f98',1.4)+r(-1.2,-3.4,2.4,6.8,P.paper,0.8)+`</g>`;
  const H=pt(1.0,0);
  // hand in local coords: x forward (toward paper), y toward screen-up
  o+=`<g transform="translate(${H[0]-1} ${H[1]}) rotate(${ang2})">`
   +r(3,-5.8,10,13.5,P.skinS,3)+r(0,-6.5,10,13,P.skin,3)
   +`<g transform="rotate(-8 4 1)">`+r(-2,-1.6,32,3.2,P.pen,1.6)+r(-2,-1.6,8,3.2,P.cap,1.6)+r(24,-1.1,5,2.2,'#c9d3dc',1.1)+`</g>`
   +[-5.2,-2.4,0.4,3.2].map((y,i)=>r(8,y-0.3,6.5-i*0.3,2.6,P.skin,1.3)+r(11.5,y+1.9,2.2,0.7,P.skinS,0.3)*0).join('')
   +r(9,-9.5,2,2,P.skin,0.5)*0+r(-0.5,4.4,11,3.4,P.skin,1.7)+r(-0.5,5.6,11,2.2,P.skinS,1.1)*0
   +`</g></g>`;
 }
 // plant, fg
 o+=`<g id="setF_moscow_plant">`+r(1158,FLOOR_Y,50,8,P.floorS)+[[1183,625,1150,560],[1183,625,1210,552],[1183,625,1176,520],[1183,625,1222,590],[1183,625,1142,596]].map(([bx,by,tx,ty])=>poly([[bx-9,by],[bx+9,by],[tx,ty]],P.leaf)+poly([[bx+2,by],[bx+9,by],[tx,ty]],P.leafS)).join('')+r(1160,625,46,35,P.pot,5)+r(1190,625,16,35,P.potS,5)+`</g>`;
 return o;
}
const modes={wide:{owners:1,hand:1,penLying:0},medium:{owners:1,hand:1,penLying:0},insert:{owners:0,hand:0,penLying:1},empty:{owners:0,hand:0,penLying:1}};
const views={wide:'0 0 1280 720',empty:'0 0 1280 720',medium:'630 459 360 202.5',insert:'827 570 160 90'};
const page=k=>`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000}svg{display:block;width:1280px;height:720px}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${views[k]}" shape-rendering="geometricPrecision">${build(modes[k])}</svg>`;
fs.mkdirSync('./pages',{recursive:true});
for(const k of Object.keys(modes)) fs.writeFileSync(`./pages/${k}.html`,page(k));
const labels={wide:'1  WIDE · focus: the skyline (the table is tiny, right third)',medium:'2  MEDIUM · focus: the order and the signing hand (right third)',insert:'3  INSERT · focus: «п.1 Врать — только про опыт.» (left third)'};
const img=k=>`<div class="c"><div class="l">${labels[k]}</div><img src="${k}.png"></div>`;
fs.writeFileSync('./pages/sheet.html',`<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1920px;background:#20262d;font:600 22px Arial}.g{display:grid;grid-template-columns:960px 960px}.c{height:590px}.l{color:#dfe4e8;height:50px;line-height:50px;padding-left:16px}img{width:960px;height:540px;display:block}</style><div class="g">${img('wide')}${img('medium')}${img('insert')}<div class="c"><div class="l">Set F · «Вырезка» · 1280×720 · light: cold daylight from the glass wall (behind)</div></div></div>`);

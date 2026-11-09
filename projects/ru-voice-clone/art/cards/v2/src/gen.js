const fs=require('fs');
const P={ink:'#231f3a',night:'#2d2a52',indigo:'#3b3768',mauve:'#6d5d92',rose:'#d9808a',roseD:'#a85a73',apr:'#f0a874',cream:'#f6e7cc',creamD:'#cdb592',teal:'#3f8089',tealD:'#2c5b66',red:'#c8443a',navy:'#2b3a67'};
const F="font-family:'Arial Black','Arial Rounded MT Bold',Arial;font-weight:900";
const sh=(fn,fill,sc,dx=14,dy=16)=>`<g transform="translate(${dx},${dy})">${fn(sc)}</g>${fn(fill)}`;
const T=(t,x,y,s,f)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" style="${F}">${t}</text>`;
const wrap=(b,bg)=>`<!doctype html><meta charset=utf-8><style>html,body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="${bg}"/>${b}</svg>`;
const rr=(x,y,w,h,r)=>f=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const rot=(a,cx,cy,b)=>`<g transform="rotate(${a} ${cx} ${cy})">${b}</g>`;
const tag=(x,y,w,h)=>f=>`<path d="M${x+70} ${y} L${x+w} ${y} L${x+w} ${y+h} L${x+70} ${y+h} L${x} ${y+h/2} Z" stroke="${f}" stroke-width="16" stroke-linejoin="round" fill="${f}"/>`;
const o={};
// GAG
o.gag_1=wrap(`${rot(-3,640,300,sh(rr(150,100,980,380,60),P.cream,P.ink)+T('ПОКРЫТИЕ',640,265,118,P.ink)+T('100 %*',640,425,150,P.roseD))}
${rot(3,640,555,sh(rr(400,490,480,130,40),P.apr,P.ink)+T('*от нуля',640,575,72,P.ink))}`,P.indigo);
o.gag_2=wrap(`${rot(-4,640,300,sh(rr(120,90,1040,400,70),P.rose,P.ink)+T('ПОКРЫТИЕ',640,265,126,P.cream)+T('100 %*',640,435,160,P.ink))}
${rot(3,640,555,sh(rr(380,500,520,130,40),P.cream,P.ink)+T('*от нуля',640,588,76,P.ink))}`,P.night);
o.gag_3=wrap(`${rr(70,60,1140,600,40)(P.navy)}${rr(100,90,1080,540,24)(P.cream)}
${T('ПОКРЫТИЕ',640,300,160,P.red)}${T('100 %*',640,470,180,P.navy)}
<rect x="100" y="540" width="1080" height="90" fill="${P.red}"/><path d="M100 590 Q100 630 124 630 L1156 630 Q1180 630 1180 590 Z" fill="${P.red}"/>${T('*от нуля',640,607,58,P.cream)}`,P.navy);
// TIME
o.time_1=wrap(`${rot(-5,330,300,sh(tag(100,200,440,200),P.creamD,P.ink)+T('14:40',350,335,84,P.mauve))}
<path d="M570 300 L650 300 L650 265 L725 330 L650 395 L650 360 L570 360 Z" fill="${P.apr}" stroke="${P.apr}" stroke-width="14" stroke-linejoin="round"/>
${rot(4,960,300,sh(tag(710,160,520,280),P.cream,P.ink)+T('15:00',985,350,128,P.ink))}`,P.indigo);
o.time_2=wrap(`${rot(-6,500,330,sh(tag(180,230,520,280),P.creamD,P.ink)+T('14:40',460,410,104,P.mauve))}
${rot(4,700,380,sh(tag(380,330,640,320),P.cream,P.ink)+T('15:00',740,520,150,P.ink))}`,P.indigo);
o.time_3=wrap(`${rot(-4,640,180,sh(tag(330,80,620,200),P.creamD,P.ink)+T('14:40',660,215,92,P.mauve))}
${rot(3,640,470,sh(tag(260,300,760,340),P.cream,P.ink)+T('15:00',660,520,170,P.ink))}`,P.night);
// END
o.end_1=wrap(`${rot(-3,640,360,sh(rr(120,200,1040,300,70),P.cream,P.ink)+T('Тесты зелёные',640,380,104,P.tealD))}`,P.teal);
const tick=f=>`<path d="M80 330 L130 280 L190 340 L330 160 L385 205 L190 440 Z" stroke="${f}" stroke-width="18" stroke-linejoin="round" fill="${f}"/>`;
o.end_2=wrap(`${rot(-6,250,320,`<g transform="translate(30,70)">${sh(tick,P.apr,P.ink)}</g>`)}
${rot(2,880,360,sh(rr(480,220,720,280,60),P.cream,P.ink)+T('Тесты',840,370,120,P.ink)+T('зелёные',840,470,120,P.tealD))}`,P.teal);
o.end_3=wrap(`<g transform="translate(18,20)">${rot(-3,640,360,T('Тесты зелёные',640,350,130,P.ink))}</g>${rot(-3,640,360,T('Тесты зелёные',640,350,130,P.cream))}
${rot(-3,640,430,rr(420,420,440,28,14)(P.apr))}`,P.tealD);
for(const k in o)fs.writeFileSync(`v2/src/${k}.html`,o[k]);
for(const n of['gag','time','end'])fs.writeFileSync(`v2/src/sheet_${n}.html`,`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#1a1730;display:flex;gap:20px;padding:20px;width:1960px;box-sizing:border-box}div{flex:1;color:#f6e7cc;font:bold 28px Arial}img{width:100%;display:block;margin-bottom:8px}</style>${[1,2,3].map(i=>`<div><img src="../${n}_${i}.png">${i}</div>`).join('')}`);

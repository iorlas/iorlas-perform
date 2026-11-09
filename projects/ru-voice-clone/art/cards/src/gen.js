const fs=require('fs');
const P={ink:'#231f3a',night:'#2d2a52',indigo:'#3b3768',mauve:'#6d5d92',plum:'#4a3f73',rose:'#d9808a',roseD:'#a85a73',apr:'#f0a874',aprD:'#c27c5c',cream:'#f6e7cc',creamD:'#cdb592',teal:'#3f8089',tealD:'#2c5b66',red:'#c8443a',navy:'#2b3a67'};
const F="font-family:'Arial Black','Arial Rounded MT Bold',Arial;font-weight:900";
// shape with flat shadow: sh(fn(fill),dx,dy,shadowColor,baseFill)
const sh=(fn,fill,sc,dx=10,dy=12)=>`<g transform="translate(${dx},${dy})">${fn(sc)}</g>${fn(fill)}`;
const T=(txt,x,y,size,fill,anchor='middle',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" style="${F}" ${extra}>${txt}</text>`;
const wrap=(body,bg)=>`<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:${bg}}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="${bg}"/>${body}</svg>`;
// layered hills
const hills=(cols,base=430)=>cols.map((c,i)=>{const y=base+i*85;const a=i%2?1:-1;
 const d=`M0 720 L0 ${y} C 260 ${y-70*a} 480 ${y+60*a} 700 ${y-20*a} S 1100 ${y-60*a} 1280 ${y+10*a} L1280 720 Z`;
 return `<path d="${d}" fill="${c[1]}" transform="translate(0,-16)"/><path d="${d}" fill="${c[0]}"/>`}).join('');
const rr=(x,y,w,h,r)=>fill=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const out={};

// ---------- GAG LABEL ----------
// A: matchbox label, 3 colours
out['gag_A']=wrap(`
${rr(70,60,1140,600,26)(P.navy)}
${rr(100,90,1080,540,16)(P.cream)}
<rect x="100" y="90" width="1080" height="110" rx="16" fill="${P.red}"/><rect x="100" y="150" width="1080" height="50" fill="${P.red}"/>
${T('СПИЧКИ  ТЕСТОВЫЕ',640,172,66,P.cream)}
<polygon points="100,200 1180,200 1180,222 100,222" fill="${P.navy}"/>
${T('ПОКРЫТИЕ',640,380,150,P.red)}
${T('100 %*',640,545,170,P.navy)}
${rr(100,572,1080,58,0)(P.red)}
<rect x="100" y="572" width="1080" height="58" fill="${P.red}"/>
${T('*от нуля',640,616,50,P.cream)}
`,P.navy);
// B: dusk paper plate
out['gag_B']=wrap(`
${hills([[P.mauve,P.plum],[P.plum,P.night],[P.night,P.ink]],470)}
${sh(rr(150,110,980,360,40),P.cream,P.ink,14,16)}
${T('ПОКРЫТИЕ',640,265,118,P.ink)}
${T('100 %*',640,420,150,P.roseD)}
${sh(rr(430,500,420,110,26),P.apr,P.ink,10,12)}
${T('*от нуля',640,580,66,P.ink)}
`,P.indigo);
// C: ribbon banner
const ribbon=fill=>`<path d="M60 90 L200 90 L200 110 L1080 110 L1080 90 L1220 90 L1170 215 L1220 340 L1080 340 L1080 320 L200 320 L200 340 L60 340 L110 215 Z" fill="${fill}"/>`;
out['gag_C']=wrap(`
${hills([[P.teal,P.tealD],[P.tealD,P.night]],520)}
${sh(ribbon,P.rose,P.ink,12,14)}
${T('ПОКРЫТИЕ',640,215,110,P.cream)}${T('100 %*',640,305,100,P.ink)}
${sh(rr(370,440,540,150,28),P.cream,P.ink,10,12)}
${T('*от нуля',640,540,92,P.ink)}
`,P.night);

// ---------- TIME ----------
const tag=(x,y,w,h)=>fill=>`<path d="M${x+60} ${y} L${x+w} ${y} L${x+w} ${y+h} L${x+60} ${y+h} L${x} ${y+h/2} Z" fill="${fill}"/>`;
out['time_A']=wrap(`
${hills([[P.mauve,P.plum],[P.plum,P.night]],520)}
<g transform="rotate(-5 330 300)">${sh(tag(100,200,440,200),P.creamD,P.ink,10,12)}${T('14:40',350,335,84,P.mauve)}</g>
<path d="M560 300 L640 300 L640 270 L710 330 L640 390 L640 360 L560 360 Z" fill="${P.apr}"/>
<g transform="rotate(4 920 300)">${sh(tag(700,160,520,280),P.cream,P.ink,14,16)}${T('15:00',980,350,128,P.ink)}
</g>
`,P.indigo);
const pg=(x,y,w,h,r)=>rr(x,y,w,h,r);
out['time_B']=wrap(`
${rr(0,0,1280,720,0)(P.teal)}
${hills([[P.tealD,P.night],[P.night,P.ink]],560)}
${sh(pg(240,170,800,470,30),P.creamD,P.ink,0,0)}
${T('14:40',640,232,64,P.mauve)}
${sh(pg(280,250,720,390,30),P.cream,P.ink,12,14)}
${rr(280,250,720,110,30)(P.rose)}<rect x="280" y="320" width="720" height="40" fill="${P.rose}"/>
${T('15:00',640,560,230,P.ink)}
`,P.teal);
const panel=(x,y,w,h)=>fill=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${fill}"/>`;
out['time_C']=wrap(`
${hills([[P.plum,P.night],[P.night,P.ink]],520)}
${sh(panel(60,190,460,330),P.mauve,P.ink,10,12)}${T('14:40',290,385,100,P.cream)}
<path d="M545 300 L640 300 L640 270 L700 355 L640 440 L640 410 L545 410 Z" fill="${P.apr}"/>
${sh(panel(760,160,460,390),P.cream,P.ink,14,16)}${T('15:00',990,385,100,P.ink)}
`,P.indigo);

// ---------- END ----------
out['end_A']=wrap(`
${hills([[P.rose,P.roseD],[P.mauve,P.plum],[P.plum,P.night],[P.night,P.ink]],380)}
${sh(rr(110,110,1060,260,44),P.cream,P.ink,14,16)}
${T('Тесты зелёные',640,275,100,P.teal)}
`,P.apr);
const tick=fill=>`<path d="M80 330 L130 280 L190 340 L330 160 L385 205 L190 440 Z" fill="${fill}"/>`;
out['end_B']=wrap(`
${hills([[P.tealD,P.night],[P.night,P.ink]],540)}
<g transform="translate(40,90) scale(1.1)">${sh(tick,P.apr,P.ink,10,12)}</g>
${sh(rr(520,230,700,260,36),P.cream,P.ink,14,16)}
${T('Тесты',870,375,125,P.ink)}
${T('зелёные',870,470,125,P.teal)}
`,P.teal);
const ban=fill=>`<path d="M80 230 L1200 230 L1200 490 L80 490 L120 360 Z" fill="${fill}"/>`;
out['end_C']=wrap(`
${hills([[P.mauve,P.plum],[P.plum,P.night]],560)}
${sh(ban,P.teal,P.ink,12,14)}
<path d="M80 230 L1200 230 L1200 262 L80 262 L120 246 Z" fill="${P.tealD}"/>
${T('Тесты зелёные',640,390,110,P.cream)}
<rect x="540" y="440" width="200" height="14" rx="7" fill="${P.apr}"/>
`,P.indigo);

for(const k in out)fs.writeFileSync(`src/${k}.html`,out[k]);
const sheet=(name,keys)=>fs.writeFileSync(`src/sheet_${name}.html`,`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#1a1730;display:flex;gap:20px;padding:20px;width:1960px;box-sizing:border-box}div{flex:1;color:#f6e7cc;font:bold 28px Arial}img{width:100%;display:block;margin-bottom:8px}</style>${keys.map((k,i)=>`<div><img src="../${k}.png">${'ABC'[i]}</div>`).join('')}`);
sheet('gag',['gag_A','gag_B','gag_C']);sheet('time',['time_A','time_B','time_C']);sheet('end',['end_A','end_B','end_C']);

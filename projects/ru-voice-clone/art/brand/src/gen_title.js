const fs=require('fs');
const P={ink:'#231f3a',night:'#2d2a52',indigo:'#3b3768',rose:'#d9808a',roseD:'#a85a73',apr:'#f0a874',cream:'#f6e7cc',creamD:'#cdb592',teal:'#3f8089',tealD:'#2c5b66'};
const F="font-family:'Arial Black','Arial Rounded MT Bold',Arial;font-weight:900";
const sh=(fn,fill,sc,dx=14,dy=16)=>`<g transform="translate(${dx},${dy})">${fn(sc)}</g>${fn(fill)}`;
const T=(t,x,y,s,f)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" style="${F}">${t}</text>`;
const rr=(x,y,w,h,r)=>f=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const rot=(a,cx,cy,b)=>`<g transform="rotate(${a} ${cx} ${cy})">${b}</g>`;
const wrap=(w,h,b,bg)=>`<!doctype html><meta charset=utf-8><style>html,body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${b}</svg>`;
const o={};
// A: one plate, two words, small tag under
o.title_A_169=wrap(1280,720,rot(-3,640,360,sh(rr(150,170,980,380,60),P.cream,P.ink)+T('СЕНЬОР',640,318,110,P.roseD)+T('ВАДИК',640,488,170,P.ink)),P.indigo);
o.title_A_916=wrap(720,1280,rot(-3,360,640,sh(rr(50,420,620,440,60),P.cream,P.ink)+T('СЕНЬОР',360,590,100,P.roseD)+T('ВАДИК',360,770,148,P.ink)),P.indigo);
// B: two pieces: apricot strip + big cream plate
o.title_B_169=wrap(1280,720,rot(3,640,200,sh(rr(330,120,620,150,40),P.apr,P.ink)+T('СЕНЬОР',640,232,104,P.ink))+rot(-3,640,430,sh(rr(150,290,980,300,60),P.cream,P.ink)+T('ВАДИК',640,514,200,P.ink)),P.night);
o.title_B_916=wrap(720,1280,rot(3,360,480,sh(rr(110,410,500,130,36),P.apr,P.ink)+T('СЕНЬОР',360,510,92,P.ink))+rot(-3,360,720,sh(rr(40,570,640,300,56),P.cream,P.ink)+T('ВАДИК',360,774,146,P.ink)),P.night);
// C: letter chips
const chips=(word,x0,y0,step,size,cols,angs,dy)=>[...word].map((c,i)=>{const x=x0+i*step,y=y0+dy[i%dy.length],a=angs[i%angs.length];const w=size*.9,h=size*1.15;
 return rot(a,x+w/2,y+h/2,sh(rr(x,y,w,h,size*.14),cols[i%cols.length],P.ink,10,12)+T(c,x+w/2,y+h*.74,size*.8,P.ink));}).join('');
o.title_C_169=wrap(1280,720,
 rot(-2,640,200,sh(rr(390,110,500,110,32),P.apr,P.ink)+T('СЕНЬОР',640,198,84,P.ink))+
 chips('ВАДИК',150,300,200,190,[P.cream,P.rose,P.cream,P.creamD,P.cream],[-6,4,-3,6,-4],[0,18,-8,14,0]),P.teal);
o.title_C_916=wrap(720,1280,
 rot(-2,360,470,sh(rr(150,420,420,100,30),P.apr,P.ink)+T('СЕНЬОР',360,500,76,P.ink))+
 chips('ВАДИК',45,590,126,120,[P.cream,P.rose,P.cream,P.creamD,P.cream],[-6,4,-3,6,-4],[0,14,-6,10,0]),P.teal);
for(const k in o)fs.writeFileSync(k+'.html',o[k]);

const fs=require('fs');
const P={ink:'#231f3a',rose:'#d9808a',roseD:'#a85a73',apr:'#f0a874',cream:'#f6e7cc'};
const F="font-family:'Arial Black','Arial Rounded MT Bold',Arial;font-weight:900";
const sh=(fn,fill,dx=6,dy=7)=>`<g transform="translate(${dx},${dy})">${fn(P.ink)}</g>${fn(fill)}`;
const T=(t,x,y,s,f)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" style="${F}">${t}</text>`;
const rr=(x,y,w,h,r)=>f=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const rot=(a,cx,cy,b)=>`<g transform="rotate(${a} ${cx} ${cy})">${b}</g>`;
// tight art, 300x170 box
const M={};
M.mark_1=rot(-4,150,85,sh(rr(14,18,272,120,26),P.cream)+T('СЕНЬОР',150,70,44,P.roseD)+T('ВАДИК',150,118,58,P.ink));
M.mark_2=rot(-5,60,85,sh(rr(10,22,100,116,20),P.cream)+T('С',60,106,76,P.ink))+rot(4,185,85,sh(rr(120,32,100,116,20),P.rose)+T('В',170,116,76,P.ink));
const doc=(w,h,b,vb)=>`<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${b}</svg>`;
for(const k in M){
  fs.writeFileSync(k+'_tight.html',doc(300,170,M[k],'0 0 300 170'));
  // 1080x1920 overlay: left margin 60px, top at 13% (250px), mark 300 wide
  fs.writeFileSync(k+'_overlay.html',doc(1080,1920,`<g transform="translate(60,250)">${M[k]}</g>`,'0 0 1080 1920'));
}

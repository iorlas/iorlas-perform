/* art/looks/mama.js - the "mama" look, rebuilt from parts: Mama's lob hair, glasses, face, zip knit jacket, trousers and sneakers
   (mama 1.1.1 drawing code, front/three-quarter/profile/rear views, vendored: no dependency on the legacy module) on the proto skeleton. Old units are scaled by KM so
   her head (88 x 1.18 old px) is one proto head. Expression presets are Mama's own (neutral, warm_default, soft_smile, worried_mom, ...). */
(function(){
var HF=window.HF=window.HF||{};HF.LOOKS=HF.LOOKS||{};
var U=HF.PROTO.util,paper=HF.LOOKS.paper,PIF=Math.PI,HSC=1.18;
var PF={};
function LIT(S,m){return m}
function f(n){return Math.round(n*10)/10}
var UID=0,UIDBASE='cc';function uid(){return UIDBASE+(++UID)}
function P(d,fill,x){return '<path d="'+d+'" fill="'+fill+'"'+(x||'')+'/>'}
function L(pts,w,col,x){return '<path d="M'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"'+(x||'')+'/>'}
function E(cx,cy,rx,ry,fill,x){return '<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"'+(x||'')+'/>'}
function cF(v,a,b){return v<a?a:v>b?b:v}
function nF(v,d){return v==null||v!==v?d:v}
function capF(Ln,w0,w1){var a=w0/2,b=w1/2;return 'M'+f(-a)+',0 L'+f(-b)+','+f(Ln)+' A'+f(b)+','+f(b)+' 0 0 0 '+f(b)+','+f(Ln)+' L'+f(a)+',0 A'+f(a)+','+f(a)+' 0 0 0 '+f(-a)+',0 Z'}
var EX0F={open:1,lo:0,shut:0,happy:0,pup:1,gx:0,gy:0,by:0,bdL:0,bdR:0,btL:0,btR:0,mc:0,mw:1,mo:0,ms:0,mp:1,mt:-1,mg:-1,blush:0,sweat:0,trap:0,lt:0,pale:0,irs:1};
function ex(o){var r={},k;for(k in EX0F)r[k]=EX0F[k];for(k in o)r[k]=o[k];return r}
function fp(d,col,op){return '<path d="'+d+'" fill="'+col+'"'+(op&&op<1?' opacity="'+op+'"':'')+'/>'}
EX0F.tear=0;EX0F.sq=0;EX0F.cr=0;
var XM={
 neutral:ex({mc:-.2}),
 warm_default:ex({mc:.3,blush:.15,sq:.1}),
 soft_smile:ex({mc:1,mw:1.06,sq:.25,cr:.4,by:.3,blush:.3}),
 worried_mom:ex({open:1.04,by:.6,btL:2.2,btR:2.2,mc:-.9,mw:.9,pup:.95,gy:.2}),
 proud_beam:ex({open:.92,sq:.5,cr:1,by:1.2,btL:-1.2,btR:-1.2,mc:1.5,mw:1.1,blush:.5}),
 scolding:ex({open:.9,by:-.8,btL:-2.6,btR:-2.6,bdL:.2,bdR:.2,mc:-.4,mw:.92,pup:.95,gy:.2}),
 suspicious:ex({open:.85,gx:1,bdL:2.6,bdR:-.8,btL:1,btR:-1.6,mc:.1,ms:.9,mw:.95,pup:.95}),
 tearful_happy:ex({open:.95,sq:.6,cr:1,by:1,btL:1.5,btR:1.5,mc:1.2,mw:1.08,mo:0,blush:.7,tear:1}),
 laugh:ex({shut:1,happy:1,by:1.5,btL:-.6,btR:-.6,mc:1.5,mw:1.15,mo:.8,cr:1,blush:.5}),
 panic:ex({open:1.5,lo:1.6,pup:.55,irs:.82,by:4.5,btL:5,btR:6,bdR:1,mc:-1.1,mw:.9,mo:.45,trap:1,sweat:2,pale:1,blush:0}),
 disappointed:ex({open:.86,by:-.4,btL:3.5,btR:3.5,mc:-1,mw:.88,gy:.9,gx:-.3,pup:.95})};
var KH=.68,MGL=1,MSH='sneaker';
var MC={sk:'#f0cfb4',sk2:'#d6b090',hair:'#8d6a4a',hair2:'#725339',hl:'#a98262',root:'#bdb7ae',brow:'#6d5240',iris:'#8a7040',lid:'#92705c',gl:'#b0893e',lip:'#ae766d',lip2:'#c4917f',gold:'#d9b04e',mouthIn:'#4a1c26',teeth:'#f7f0e6',tongue:'#d4666e'};
var MB={ir:1.3,up:1.6,lo:1.1,open:1.08,sp:2,tilt:3,dyb:-1.5,cr:.5,lw:1.3};/* base eye/brow treatment = eyes_mama.png cell 2 (hazel, x1.3 iris, kind crease) */
function m2c(c,a){var n=parseInt(c.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255,cl=function(x){return Math.max(0,Math.min(255,Math.round(x)))};return '#'+((1<<24)|(cl(r*a)<<16)|(cl(g*a)<<8)|cl(b*a)).toString(16).slice(1)}
function m2sp(pts){var n=pts.length,g=function(i){return pts[((i%n)+n)%n]},d='M'+f(pts[0][0])+','+f(pts[0][1]),i;
  for(i=0;i<n;i++){var p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);d+=' C'+f(p1[0]+(p2[0]-p0[0])/6)+','+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+','+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+','+f(p2[1])}
  return d+'Z'}
function m2sym(R){var top=R[0],bot=R[R.length-1],mid=R.slice(1,-1);return [top].concat(mid,[bot],mid.slice().reverse().map(function(p){return [-p[0],p[1]]}))}
var M2SK=m2sp(m2sym([[0,-60],[30,-55],[47,-38],[53,-12],[53,12],[50,30],[44,45],[34,58],[18,67],[0,70]]));
function m2frame(inner,extra){return '<g transform="translate(0,-45) scale('+KH+')"'+(extra||'')+'>'+inner+'</g>'}
/* ---- hair layers (wavy lob): hair_back (behind neck + shoulders), hair_side (hugs the skull, tucked behind both ears), fringe (swept) ---- */
var M2LOB=[[0,-71],[38,-66],[58,-42],[64,-8],[66,34],[71,56],[65,76],[70,94],[64,108],[0,110]];
function m2backMass(){return P(m2sp(m2sym(M2LOB)),MC.hair2)}
function m2sideFront(){var o='';
  [-1,1].forEach(function(s){o+='<g transform="scale('+s+',1)">'+P(m2sp([[3,-69],[30,-65],[51,-46],[56,-18],[55,-6],[50,-9],[47,-20],[38,-30],[26,-40],[10,-46]]),MC.hair)
    +P('M54,-32 C58,-24 58,-14 55,-6 C52,-14 50,-22 48,-32Z',MC.hair2,' opacity=".55"')+P('M26,-62 C38,-55 48,-44 52,-28 C44,-42 34,-50 20,-56Z',MC.hl,' opacity=".55"')+'</g>'});
  return o}
function m2fringe(){return '<g>'+P(m2sp([[-11,-69],[22,-67],[46,-54],[55,-34],[46,-32],[33,-39],[18,-46],[2,-52],[-8,-57]]),MC.hair)
  +P('M-9,-69 C6,-72 26,-68 40,-58 C26,-65 8,-67 -4,-65 C-8,-66 -10,-67 -9,-69Z',MC.root)+P('M26,-58 C38,-52 46,-44 49,-34 C42,-42 34,-48 22,-52Z',MC.hl,' opacity=".6"')+'</g>'}
PF.hair_back=function(S){if(false)return '';if(nF(S.p.back,0))return '';
  return '<g transform="scale('+f(.9+.1*S.ca)+',1)">'+m2frame(m2backMass())+'</g>'};
PF.hair_front=function(S){if(false)return '';
  return '<g transform="translate('+f(S.fx*.3)+',0) scale('+f(.9+.1*S.ca)+',1)">'+m2frame(m2sideFront()+m2fringe())+'</g>'};
PF.ear=function(S){if(false)return '';
  return '<g transform="translate('+f(S.fx*.3)+',0) scale('+f(.9+.1*S.ca)+',1)">'+m2frame('<circle cx="-58" cy="24" r="2.6" fill="'+MC.gold+'"/><circle cx="58" cy="24" r="2.6" fill="'+MC.gold+'"/>')+'</g>'};
/* ---- face parts (own units) ---- */
function m2eye(S,s){var X=S.X,sk=S.c.skin,wr=m2c(sk,.84),id=uid(),sht=cF(X.shut,0,1);
  var o_=MB.open*X.open*(1-.75*sht),lo=Math.max(.35,MB.lo+.22*X.lo-.5*X.sq),r=6.2*MB.ir*X.irs,up=MB.up,lc=MC.lid;
  var gx=cF(S.gxu*.45,-3,3)*s,gy=cF(S.gyu*.45,-2,2.2),ix=.8+gx,iy=.2+gy;
  var g='<g transform="translate('+f(s*(22+MB.sp))+',0) scale('+s+',1)">';
  if(X.shut>=.6){
    if(X.happy)return g+'<path d="M-11.5,2.6 Q0,-9.5 11.5,2.6" fill="none" stroke="#6b4a3a" stroke-width="2.6" stroke-linecap="round"/><path d="M-9,8 C-3,12 5,12 10,8 C5,10 -3,10 -9,8Z" fill="'+m2c(sk,.8)+'" opacity=".3"/></g>';
    return g+'<path d="M-11.5,0.6 Q0,7 11.5,0.6" fill="none" stroke="#6b4a3a" stroke-width="2.4" stroke-linecap="round"/></g>'}
  var shape='M-12.5,1 C-6,'+f(1-9.5*o_)+' 6,'+f(1-9.5*o_)+' 12.5,'+f(1-up)+' C6,'+f(1+5.4*lo)+' -6,'+f(1+5.4*lo)+' -12.5,1Z';
  var cl=E(ix-r*.34,iy-r*.38,r*.3,r*.3,'#fff')+E(ix+r*.4,iy+r*.42,r*.17,r*.17,'#fff',' opacity=".9"');
  var lw=1+5.4*lo;
  g+=P('M-14,-7 C-6,-14.5 6,-14.5 14,-7 C6,-10.5 -6,-10.5 -14,-7Z',wr,' opacity=".3"');
  g+=P('M-11,'+f(8+2*lo)+' C-5,'+f(12+2*lo)+' 5,'+f(12+2*lo)+' 11,'+f(8+2*lo)+' C5,'+f(10.4+2*lo)+' -5,'+f(10.4+2*lo)+' -11,'+f(8+2*lo)+'Z',wr,' opacity=".35"');
  var cr=cF(MB.cr+X.cr,0,1.4);if(cr>.05)g+=P('M-9,'+f(12.5+2*lo)+' C-3,'+f(16+2*lo)+' 5,'+f(16+2*lo)+' 11,'+f(12+2*lo)+' C5,'+f(14.4+2*lo)+' -3,'+f(14.4+2*lo)+' -9,'+f(12.5+2*lo)+'Z',m2c(sk,.8),' opacity="'+f(.18+.12*cr)+'"');
  g+='<defs><clipPath id="'+id+'"><path d="'+shape+'"/></clipPath></defs>'+P(shape,'#f6f2ea');
  g+='<g clip-path="url(#'+id+')">'+E(ix,iy,r,r,MC.iris)+E(ix,iy,r*.45*X.pup,r*.45*X.pup,'#1d1511')+cl
    +P('M-10.5,'+f(1+4.6*lo)+' C-5,'+f(1+7.4*lo)+' 5,'+f(1+7.4*lo)+' 10.5,'+f(1+4.6*lo)+' C5,'+f(1+5.4*lo)+' -5,'+f(1+5.4*lo)+' -10.5,'+f(1+4.6*lo)+'Z','#fff',' opacity=".4"')
    +P('M-14,-10 L14,-10 L14,'+f(-2-up*.4)+' C6,-5 -6,-5 -14,-2Z',m2c(sk,.95),' opacity=".35"')+'</g>';
  g+='<path d="M-13,1.4 C-6,'+f(1.4-9.5*o_)+' 6,'+f(1.4-9.5*o_)+' 13,'+f(1.4-up)+'" fill="none" stroke="'+lc+'" stroke-width="'+MB.lw+'" stroke-linecap="round"/>';
  return g+'</g>'}
function m2brow(S,s){var X=S.X,tl=MB.tilt+(s<0?X.btL:X.btR),dy=MB.dyb-(X.by+(s<0?X.bdL:X.bdR)),yi=-16+dy-tl,yo=-16+dy+tl*.4;
  return '<g transform="translate('+f(s*MB.sp)+',0) scale('+s+',1)">'+P('M8,'+f(yi)+' C16,'+f(yi-6)+' 28,'+f(yo-7)+' 38,'+f(yo)+' C29,'+f(yo-2.5)+' 18,'+f(yi-2)+' 8,'+f(yi+4.5),MC.brow)+'</g>'}
function m2nose(sk){var wr=m2c(sk,.86);
  return '<g>'+P('M-3.4,-1 C-4.4,9 -9.4,13.5 -9.8,19 C-9.8,24 -4.6,26.4 0,26 C4.6,26.4 9.8,24 9.8,19 C9.4,13.5 4.4,9 3.4,-1Z',m2c(sk,.975))+'</g>'+P('M1.8,0 C4,9 9.4,13.5 9.8,19 C9.8,24 5,26 0,26Z',wr,' opacity=".4"')+E(-4.6,22,2,1.1,'#b27a6a',' opacity=".6"')+E(4.6,22,2,1.1,'#b27a6a',' opacity=".6"')}
function m2mouth(S){var X=S.X,e=S.eOpen,mc=X.mc,w=14*X.mw+mc,cy=42-mc*2.2,cyR=cy-X.ms*2.2,ly=50+mc*1.5,lip=MC.lip,lip2=MC.lip2,o='';
  if(X.trap){var H=3+e*6.5,rx=7.2*X.mw,oy=cy+3;
    return E(0,oy,rx,H,MC.mouthIn)+'<ellipse cx="0" cy="'+f(oy)+'" rx="'+f(rx)+'" ry="'+f(H)+'" fill="none" stroke="'+lip+'" stroke-width="2.6"/><path d="M'+f(-rx-2)+','+f(oy-1)+' L'+f(-rx-4)+','+f(oy+3.4)+' M'+f(rx+2)+','+f(oy-1)+' L'+f(rx+4)+','+f(oy+3.4)+'" stroke="'+lip+'" stroke-width="2" stroke-linecap="round" fill="none"/>'}
  if(e<.06){
    return P('M'+f(-w)+','+f(cy)+' C-8,'+f(cy-2.2)+' -3,'+f(cy-1.6)+' 0,'+f(cy-1)+' C3,'+f(cy-1.6)+' 8,'+f(cyR-2.2)+' '+f(w)+','+f(cyR)+' C8,'+f(cyR+2.2)+' -8,'+f(cy+2.2)+' '+f(-w)+','+f(cy)+'Z',lip)
      +P('M'+f(-w+1)+','+f(cy+.8)+' C-7,'+f(ly)+' 7,'+f(ly)+' '+f(w-1)+','+f(cyR+.8)+' C7,'+f((cy+cyR)/2+3.4)+' -7,'+f((cy+cyR)/2+3.4)+' '+f(-w+1)+','+f(cy+.8)+'Z',lip2)}
  var Hh=e*17,u=uid(),b0=cy+.5,b1=cyR+.5,hb=Hh*1.3+1;
  var inner='M'+f(-w+1.5)+','+f(b0)+' C'+f(-w*.5)+','+f(cy-2.2)+' '+f(w*.5)+','+f(cyR-2.2)+' '+f(w-1.5)+','+f(b1)+' C'+f(w*.6)+','+f(cy+hb)+' '+f(-w*.6)+','+f(cy+hb)+' '+f(-w+1.5)+','+f(b0)+'Z';
  o+='<defs><clipPath id="'+u+'"><path d="'+inner+'"/></clipPath></defs>'+P(inner,MC.mouthIn)+'<g clip-path="url(#'+u+')">';
  var tt=X.mt>=0?X.mt:(e>=.35?cF((e-.3)*1.5,0,1):0),tg=X.mg>=0?X.mg:(e>=.5?cF((e-.45)*2,0,1):0);
  if(tt>0)o+='<rect x="'+f(-w)+'" y="'+f(cy-3)+'" width="'+f(2*w)+'" height="'+f(3+Math.min(7,Hh*.5*tt+2))+'" fill="'+MC.teeth+'"/>';
  if(tg>0)o+=E(0,cy+Hh*.9,w*.5,Hh*.35*tg+1,MC.tongue);
  o+='</g>';
  o+=P('M'+f(-w)+','+f(b0)+' C'+f(-w*.5)+','+f(cy-6.2)+' '+f(w*.5)+','+f(cyR-6.2)+' '+f(w)+','+f(b1)+' C'+f(w*.5)+','+f(cyR-2.2)+' '+f(-w*.5)+','+f(cy-2.2)+' '+f(-w)+','+f(b0)+'Z',lip);
  o+=P('M'+f(-w+.5)+','+f(cy+.8)+' C'+f(-w*.6)+','+f(cy+Hh*1.3+6)+' '+f(w*.6)+','+f(cy+Hh*1.3+6)+' '+f(w-.5)+','+f(cyR+.8)+' C'+f(w*.6)+','+f(cy+hb)+' '+f(-w*.6)+','+f(cy+hb)+' '+f(-w+.5)+','+f(cy+.8)+'Z',lip2);
  return o}
function m2glasses(S){var fr=MC.gl,o='',a=S?cF(Math.abs(S.fx/KH)/16,0,1):0,far=S&&S.fx>0?1:-1;
  [-1,1].forEach(function(s){var isF=s===far&&a>0,k=isF?1-.3*a:1,cx=s*22-(isF?s*3.5*a:0),rx=15.5*k;
    o+='<ellipse cx="'+f(cx)+'" cy="1" rx="'+f(rx)+'" ry="15.5" fill="rgba(200,222,240,.08)" stroke="'+fr+'" stroke-width="2"/><path d="M'+f(cx-10*k)+',-9 C'+f(cx-8*k)+',-11 '+f(cx-4*k)+',-13 '+f(cx-1*k)+',-13.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>'});
  var fcx=far*(22-3.5*a),fe=fcx-far*15.5*(1-.3*a),ne=-far*37;
  o+='<path d="M'+f(-far*(22-15.5)+0)+',-2 C'+f(-far*3)+',-5 '+f(far*1)+',-5 '+f(fe)+',-2" fill="none" stroke="'+fr+'" stroke-width="2"/>';
  /* near temple arm always; far arm only when almost frontal */
  o+='<path d="M'+ne+',0 L'+f(ne*(1+.45*a))+',-3" stroke="'+fr+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if(a<.25)o+='<path d="M'+f(far*37)+',0 L'+f(far*53)+',-3" stroke="'+fr+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  return o}
PF.glasses=function(S){if(false||!MGL)return '';return m2frame(m2glasses(S))};
function m2face(S){var X=S.X,sk=S.c.skin,wr2=m2c(sk,.8),o='',tb=X.blush*.3;
  o+='<ellipse cx="-30" cy="24" rx="13" ry="8" fill="#e2a193" opacity="'+f(.3+tb)+'"/><ellipse cx="30" cy="24" rx="13" ry="8" fill="#e2a193" opacity="'+f(.3+tb)+'"/>';
  if(X.pale>0)o+='<ellipse cx="-30" cy="22" rx="14" ry="10" fill="#c9bdb0" opacity="'+f(.3*X.pale)+'"/><ellipse cx="30" cy="22" rx="14" ry="10" fill="#c9bdb0" opacity="'+f(.3*X.pale)+'"/>';
  [-1,1].forEach(function(s){o+='<g transform="scale('+s+',1)"><path d="M16,28 C21,32 23,36 22,40 C20,37 18,34 14,31Z" fill="'+wr2+'" opacity=".3"/></g>'});
  [-1,1].forEach(function(s){o+=m2eye(S,s)});
  [-1,1].forEach(function(s){o+=m2brow(S,s)});
  o+=m2nose(sk)+m2mouth(S);
  if(X.tear>0)[-1,1].forEach(function(s){var x=s*(22+MB.sp+8);o+='<path d="M'+f(x)+',12 C'+f(x+4.6)+',19 '+f(x+4.8)+',24 '+f(x)+',26.4 C'+f(x-4.8)+',24 '+f(x-4.6)+',19 '+f(x)+',12Z" fill="#bfe3f4"/><path d="M'+f(x-1.4)+',17 C'+f(x-2.6)+',20 '+f(x-2.6)+',21.6 '+f(x-1.6)+',22.8" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/>'});
  if(X.sweat>0)o+='<g transform="translate(36,-40) scale(.9)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/><path d="M-1.5,-3 C-3,0 -3,2 -2,3" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/></g>';
  if(X.sweat>1)o+='<g transform="translate(-42,8) scale(.8)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/></g>';
  if(MGL)o+=m2glasses(S);
  return o}
/* skull (flat skin + one flat shadow shape), ears behind it, features clipped to it */
PF.skull=function(S){if(false)return '';var sk=S.c.skin,id=uid(),cs=Math.max(.6,S.ca),o='';
  [-1,1].forEach(function(s){o+='<path d="M'+s*52+',-12 C'+s*66+',-14 '+s*68+',8 '+s*60+',22 C'+s*56+',26 '+s*52+',24 '+s*52+',18Z" fill="'+m2c(sk,.95)+'"/><path d="M'+s*55+',-4 C'+s*61+',-4 '+s*62+',7 '+s*58+',14 C'+s*56+',10 '+s*55+',4 '+s*55+',-4Z" fill="'+m2c(sk,.82)+'" opacity=".7"/>'});
  o+=P(M2SK,sk)+'<defs><clipPath id="'+id+'"><path d="'+M2SK+'"/></clipPath></defs>';
  o+='<g clip-path="url(#'+id+')"><path d="M34,-90 L90,-90 L90,90 L18,90 C34,50 40,0 34,-90Z" fill="'+m2c(sk,.92)+'" opacity=".45"/><g transform="translate('+f(S.fx/KH)+','+f(S.pitch/KH)+') scale('+f(cs)+',1)">'+m2face(S)+'</g></g>';
  return '<g transform="scale('+f(.9+.1*S.ca)+',1)">'+m2frame(o)+'</g>'};
function torsoPath(S){var D=S.dim,sw=S.sw,tx=S.tx,sh_=S.shr,hy=D.hemY,wy=D.waistY,ww=D.ww*(.5+.5*S.tc),hw=D.hemW*(.5+.5*S.tc),k=D.tee?1:0;
  return 'M'+f(tx-14)+',-6 C'+f(tx-30)+',-3 '+f(tx-sw+8)+','+f(7-sh_)+' '+f(tx-sw)+','+f(23-sh_)+' C'+f(tx-sw-1)+',54 '+f(tx-ww-4)+','+(wy-40)+' '+f(tx-ww)+','+wy+' C'+f(tx-ww-1)+','+(wy+28)+' '+f(tx-hw-1)+','+(hy-28)+' '+f(tx-hw)+','+hy+' Q'+f(tx)+','+(hy+5)+' '+f(tx+hw)+','+hy+' C'+f(tx+hw+1)+','+(hy-28)+' '+f(tx+ww+1)+','+(wy+28)+' '+f(tx+ww)+','+wy+' C'+f(tx+ww+4)+','+(wy-40)+' '+f(tx+sw+1)+',54 '+f(tx+sw)+','+f(23-sh_)+' C'+f(tx+sw-8)+','+f(7-sh_)+' '+f(tx+30)+',-3 '+f(tx+14)+',-6 Q'+f(tx)+',8 '+f(tx-14)+',-6 Z'}
function torsoW(S,y){var D=S.dim,kw=S.sw/D.sw,tc=.5+.5*S.tc,K=[[30,S.sw],[54,D.rb*kw],[78,D.bw*kw],[D.waistY,D.ww*tc],[D.hemY,D.hemW*tc]],i;
  if(y<=K[0][0])return K[0][1];for(i=1;i<K.length;i++)if(y<=K[i][0]){var t=(y-K[i-1][0])/(K[i][0]-K[i-1][0]);t=t*t*(3-2*t);return K[i-1][1]+(K[i][1]-K[i-1][1])*t}return K[K.length-1][1]}
function crp(pts){var d='',n=pts.length,i;for(i=0;i<n-1;i++){var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||pts[i+1];
  d+=' C'+f(p1[0]+(p2[0]-p0[0])/6)+','+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+','+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+','+f(p2[1])}return d}
function strip(pf,y0,y1,lo,hi,col){var n=6,L=[],R=[],i,y;for(i=0;i<=n;i++){y=y0+(y1-y0)*i/n;L.push([lo*pf(y),y]);R.push([hi*pf(y),y])}
  return fp('M'+f(L[0][0])+','+f(L[0][1])+crp(L)+' L'+f(R[n][0])+','+f(R[n][1])+crp(R.slice().reverse())+'Z',col)}
PF.hand=function(S,sd,type){var c=S.c,sk=c.skin,sh=c.skinSh,s2=c.skin2,o='',i;
  if(type==='grip'){/* 1.x patch: slim palm + 4 separate fingers wrapped across + thumb; one flat shadow shape (back of the palm), no strokes */
    var gl=[11.8,13.4,12.8,10.4];
    o+='<path d="M-5.2,-3 L5.2,-3 C7,3 7.2,9 6.8,14 Q0,16.4 -6.8,14 C-7.2,9 -7,3 -5.2,-3Z" fill="'+sk+'"/>';
    o+='<path d="M-5.2,-3 L-1,-3 C-2.6,3 -2.6,9 -2.6,15 Q-4.6,15 -6.8,14 C-7.2,9 -7,3 -5.2,-3Z" fill="'+s2+'"/>';
    for(i=0;i<4;i++)o+='<rect x="'+f(-6.8+i*.4)+'" y="'+f(4.4+i*4.9)+'" width="'+gl[i]+'" height="4.1" rx="2.05" fill="'+sk+'"/>';
    o+='<g transform="scale('+sd+',1)"><path d="M3,.5 C9.4,1 13.4,5.6 12.4,10.6 Q9.8,12.4 7.4,9.6 C5.2,7.6 3.8,4.6 3,.5Z" fill="'+sk+'"/></g>';
    return o}
  /* smaller hand: palm + 4 slender grouped fingers + thumb, wrist pivot at the origin */
  o+='<g transform="scale('+sd+',1)"><path d="M4,3 C8.6,4 13.4,9.4 14.4,15.6 Q14.6,20.4 11.6,20.2 Q9,19.8 8.4,15.8 C7.6,11.8 6,8.6 3.8,6.6Z" fill="'+s2+'"/></g>';
  o+='<path d="M-5.6,-3 L5.6,-3 C7.4,2.6 8.2,8 8,13 L-8,13 C-8.2,8 -7.4,2.6 -5.6,-3Z" fill="'+sk+'"/>';
  var xs=[-5.6,-1.9,1.9,5.6],ls=[12.4,16.4,15.4,11.8],an=[5,1.5,-1.5,-5];
  for(i=0;i<4;i++){var x=xs[i],l=ls[i];o+='<g transform="rotate('+an[i]+' '+x+' 11)"><path d="M'+f(x-1.85)+',11 L'+f(x-1.75)+','+f(11+l-1.8)+' A1.8,1.8 0 0 0 '+f(x+1.75)+','+f(11+l-1.8)+' L'+f(x+1.85)+',11Z" fill="'+sk+'"/></g>'}
  for(i=0;i<3;i++){var xm=(xs[i]+xs[i+1])/2;o+='<path d="M'+f(xm)+',12 L'+f(xm-(an[i]+an[i+1])*.04)+','+f(10+ls[i+1]*.78)+'" stroke="'+sh+'" stroke-width=".8" stroke-linecap="round" opacity=".5"/>'}
  o+='<path d="M-5,3 Q0,5.2 5,3" fill="none" stroke="'+sh+'" stroke-width="1" opacity=".22"/>';
  return o};
PF.torso=function(S){
  var c=S.c,tx=S.tx,u=S.uid,d=torsoPath(S),D=S.dim,hy=D.hemY,back=nF(S.p.back,0),tn=nF(S.p.turn,0),x0=tx+tn*24,sw=S.sw;S.torsoPath=d;
  var o='<defs><clipPath id="'+u+'tc"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.top+'"/><g clip-path="url(#'+u+'tc)">';
  if(!back){
    /* tee V-neck under the open collar */
    o+='<path d="M'+f(x0-17)+',-16 L'+f(x0+17)+',-16 C'+f(x0+15)+',8 '+f(x0+7)+',22 '+f(x0)+',30 C'+f(x0-7)+',22 '+f(x0-15)+',8 '+f(x0-17)+',-16Z" fill="'+c.blouse+'"/>';
    /* zip: tape, teeth, pull */
    o+='<path d="M'+f(x0)+',30 L'+f(x0)+','+(hy+8)+'" stroke="'+c.top2+'" stroke-width="4.2"/><path d="M'+f(x0)+',30 L'+f(x0)+','+(hy+8)+'" stroke="#efe2b8" stroke-width="1.3" stroke-dasharray="1.8 1.8"/>'
      +'<rect x="'+f(x0-3.4)+'" y="31" width="6.8" height="11" rx="2" fill="#c2c8d0"/>';
    /* knit ribs: soft vertical bands on both halves, flat */
    [-1,1].forEach(function(sd){o+='<path d="M'+f(x0+sd*22)+',44 L'+f(x0+sd*22)+','+(hy-14)+'" stroke="'+c.top2+'" stroke-width="1.6" opacity=".28"/><path d="M'+f(x0+sd*38)+',70 L'+f(x0+sd*40)+','+(hy-14)+'" stroke="'+c.top2+'" stroke-width="1.6" opacity=".22"/>'});
    /* slanted pockets */
    [-1,1].forEach(function(sd){var px=tx+sd*(D.hemW*.55)+tn*8;o+='<path d="M'+f(px-sd*9)+','+(hy-58)+' L'+f(px+sd*9)+','+(hy-50)+' L'+f(px+sd*9)+','+(hy-27)+' Q'+f(px)+','+(hy-22)+' '+f(px-sd*9)+','+(hy-27)+'Z" fill="'+c.top2+'" opacity=".55"/>'})
  }else{
    o+='<path d="M'+f(tx)+',6 L'+f(tx)+','+(hy-8)+'" stroke="'+c.top2+'" stroke-width="1.6" opacity=".3" stroke-linecap="round"/>'}
  /* rib hem band + flat far-side shade */
  o+='<path d="M'+f(tx-100)+','+(hy-13)+' Q'+f(tx)+','+(hy-1)+' '+f(tx+100)+','+(hy-13)+' L'+f(tx+100)+','+(hy+14)+' L'+f(tx-100)+','+(hy+14)+'Z" fill="'+c.top2+'"/>';
  for(var k=-90;k<=90;k+=9)o+='<path d="M'+f(tx+k)+','+f(hy-9+(k*k)/2700)+' L'+f(tx+k)+','+(hy+14)+'" stroke="'+c.topSh+'" stroke-width="1.2" opacity=".4"/>';
  o+='<g transform="translate('+f(tx)+',0)">'+strip(function(y){return torsoW(S,y)},30,hy+2,.4,1.06,c.topSh)+'</g>';
  return o+'</g>'};
PF.collar=function(S){if(nF(S.p.back,0))return "";
  var c=S.c,tx=S.tx+nF(S.p.turn,0)*24,s='';
  /* flaps start outside the neck and run down the zip, never across the skin */
  [-1,1].forEach(function(sd){s+='<path d="M'+f(tx+sd*13)+',-2 L'+f(tx+sd*24)+',-5 Q'+f(tx+sd*27)+',-3 '+f(tx+sd*25)+',1 L'+f(tx+sd*5)+',32 L'+f(tx+sd*2.2)+',32 L'+f(tx+sd*13)+',6Z" fill="'+c.top2+'"/>'});
  return s};
PF.neck=function(S){var c=S.c,tx=S.tx;
  return '<path d="M'+f(tx-12)+',-52 L'+f(tx+12)+',-52 L'+f(tx+13)+',-4 Q'+f(tx)+',6 '+f(tx-13)+',-4 Z" fill="'+c.skin+'"/>'
   +'<path d="M'+f(tx-12)+',-30 L'+f(tx+12)+',-30 L'+f(tx+12.5)+',-20 C'+f(tx+7)+',-10 '+f(tx-7)+',-10 '+f(tx-12.5)+',-20Z" fill="'+c.skinSh+'" opacity=".5"/>'};
PF.upper_arm=function(S){var c=S.c,UA=S.dim.UA;
  return LIT(S,'<path d="'+capF(UA,26.4,21.6)+'" fill="'+c.top+'"/>','upper_arm',[S])};
PF.forearm=function(S){var c=S.c,FA=S.dim.FA;
  return LIT(S,'<path d="'+capF(FA,21.6,16.4)+'" fill="'+c.top+'"/>','forearm',[S])+'<path d="M-8.2,'+(FA-10)+' Q0,'+(FA-6)+' 8.2,'+(FA-10)+' L8,'+(FA+1)+' Q0,'+(FA+4)+' -8,'+(FA+1)+'Z" fill="'+c.top2+'"/>'};
PF.foot=function(S){var c=S.c,o='';
  if(MSH==='slipper'){
    o+='<path d="M-13,-14 L9,-14 C10,-6 12,0 17,4 L-17,6 C-15,0 -13,-6 -13,-14Z" fill="'+c.skin+'"/>';
    o+='<path d="M-24,12 C-26,17 -23,21 -16,21 L28,21 C40,21 46,16 44,11 L-22,11Z" fill="'+c.sole+'"/>';
    o+='<path d="M-24,13 C-27,6 -25,-1 -19,-3 L-12,-4 C-5,-5 4,-1 12,-1 C26,-2 40,0 44,9 C45,13 42,16 36,16 L-18,16 C-22,16 -24,15 -24,13Z" fill="'+c.shoe+'"/>';
    o+='<path d="M-24,13 C-27,6 -25,-1 -19,-3 L-12,-4 C-12,1 -13,8 -17,15 C-22,16 -24,15 -24,13Z" fill="'+c.shoe2+'"/>';
    o+='<path d="M-12,-4 C-5,-5 4,-1 12,-1 C8,2 -4,3 -12,-4Z" fill="'+c.shoeAcc+'"/>';
    return o+E(24,-2.5,5.6,4.2,c.shoeAcc)+E(24,-2.5,2.2,1.8,c.shoe2)}
  o+='<path d="M-12.5,-14 L10,-14 C11,-6 12,-2 14,0 L-16,3 C-15,-3 -13,-8 -12.5,-14Z" fill="'+c.shoe+'"/>';
  o+='<path d="M-24,13 C-26,19 -21,23 -14,23 L40,23 C47,23 50,18 48,13 L-22,12Z" fill="'+c.sole+'"/>';
  o+='<path d="M-23,14 C-25,6 -23,-2 -17,-4 L-12,-5 C-4,-6 6,-3 14,-3 C28,-4 42,0 47,11 C48,15 45,18 39,18 L-17,18 C-21,18 -23,16 -23,14Z" fill="'+c.shoe+'"/>';
  o+='<path d="M26,-1 C35,0 43,4 47,11 C41,15 30,15 22,13Z" fill="'+c.shoe2+'"/>';
  o+='<path d="M-23,2 C-25,8 -24,13 -23,14 L-16,14 L-16,1Z" fill="'+c.shoe2+'"/>';
  o+='<path d="M-1,-4 L5,2 M5,-4.4 L11,1.4 M11,-4.6 L17,0.6" stroke="#9aa1ad" stroke-width="1.8" stroke-linecap="round"/>';
  o+='<path d="M-20,15.6 L44,15.6" stroke="'+c.sole+'" stroke-width="1.2" opacity=".7"/>';
  return o};
// Compact profile A: continuous rear/jaw contour and frontal crown/chin levels.
var M2PRO='M-8,-60 C14,-60 40,-46 42,-27 C43,-14 44,-4 46,5 C48,12 54,15 54,20 Q54,25 46,24 C44,30 44,34 47,38 Q49,41 46,44 C46,53 42,61 34,66 C27,71 17,72 7,69 C-3,66 -28.499999999999996,56 -40.5,36 C-52.5,16 -54,-8 -50,-27 C-46,-46 -32.5,-60 -8,-60 Z';
function m2backS(){return P(m2sp([[6,-71],[-26,-73],[-57,-59],[-73,-33],[-78,-2],[-75,28],[-69,50],[-65,71],[-65,89],[-55,103],[-35,105],[-24,94],[-28,76],[-35,57],[-35,26],[-17,-25]]),MC.hair)
 +P('M-73,22 Q-67,49 -61,67 Q-66,95 -35,103 C-55,107 -68,94 -66,78 Q-67,54 -73,38Z',MC.hair2,' opacity=".42"')
 +P('M-65,-32 Q-74,-3 -66,23 Q-69,-8 -59,-29Z',MC.hl,' opacity=".22"')
 +P('M-67,55 Q-49,73 -31,68 Q-45,82 -64,67Z',MC.hair2,' opacity=".22"')}
function m2capS(){return '<g>'+P(m2sp([[6,-72],[29,-65],[41,-50],[43,-37],[36,-30],[23,-29],[10,-34],[-3,-29],[-13,-17],[-18,-1],[-22,21],[-25,41],[-32,51],[-49,42],[-66,22],[-73,-2],[-70,-28],[-55,-54],[-26,-70]]),MC.hair)
 +P('M-25,-70 Q0,-78 28,-65 Q8,-72 -14,-69Z',MC.root,' opacity=".65"')
 +P('M-65,-16 Q-65,16 -34,49 Q-54,19 -57,-15Z',MC.hair2,' opacity=".4"')
 +P('M4,-69 Q27,-67 38,-46 Q23,-57 6,-60Z',MC.hl,' opacity=".55"')+'</g>'}
// Fit only the posterior hair coordinates; these local paths use absolute M/L/Q/C commands.
function fitProfileHair(markup,hinge,factor){return markup.replace(/\bd="([^"]+)"/g,function(all,d){return 'd="'+d.replace(/([MCQL])([^MCQLZ]*)/g,function(seg,cmd,args){var ns=(args.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number);if(ns.length%2)throw Error('hair coordinates');return cmd+ns.map(function(n,i){return i%2===0&&n<hinge?Math.round((hinge+(n-hinge)*factor)*100)/100:n}).join(',')})+'"'})}
var back0=m2backS,cap0=m2capS;m2backS=function(){return fitProfileHair(back0(),-15,.72)};m2capS=function(){return fitProfileHair(cap0(),-15,.72)};var M2PX=8;
PF.head_profile=function(S){var X=S.X,sk=S.c.skin,wr=m2c(sk,.86),id=uid(),e=S.eOpen,o='';
  o+=P(M2PRO,sk)+'<defs><clipPath id="'+id+'"><path d="'+M2PRO+'"/></clipPath></defs>';
  o+='<g clip-path="url(#'+id+')"><path d="M-100,-90 L-40,-90 C-52,-20 -52,40 -44,90 L-100,90Z" fill="'+m2c(sk,.92)+'" opacity=".45"/></g>';
  o+=P('M30,20 C35,25 37,30 36,35 C34,31 31,27 27,23Z',wr,' opacity=".3"')+E(20,23,11,7,'#e2a193',' opacity="'+f(.16+X.blush*.25)+'"');
  var sht=cF(X.shut,0,1),o_=MB.open*X.open*(1-.75*sht),lo=Math.max(.35,MB.lo+.22*X.lo-.5*X.sq),r=4.4*X.irs,gx=S.gxu*.3,gy=S.gyu*.3;
  var tl=MB.tilt+X.btR,dy=MB.dyb-(X.by+X.bdR);
  o+='<g transform="translate(38,0) scale(.78,1) translate(-38,0)"><path d="M28,'+f(-13+dy*.6-tl*.3)+' C34,'+f(-19+dy*.6-tl*.5)+' 46,'+f(-19+dy*.6+tl*.1)+' 52,'+f(-13+dy*.6+tl*.2)+' C45,'+f(-15+dy*.6)+' 35,'+f(-15+dy*.6-tl*.3)+' 28,'+f(-10+dy*.6-tl*.4)+'Z" fill="'+MC.brow+'"/>';
  o+='</g><g transform="translate(37,0) scale(.72,.88) translate(-37,0)">';
  if(X.shut>=.6)o+=X.happy?'<path d="M26,1 Q36,-9 47,1" fill="none" stroke="#6b4a3a" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M26,0 Q36,6 47,0" fill="none" stroke="#6b4a3a" stroke-width="2.2" stroke-linecap="round"/>';
  else{var shp='M26,0 C31,'+f(-7*o_)+' 41,'+f(-7*o_)+' 47,0 C41,'+f(5.2*lo)+' 31,'+f(5.2*lo)+' 26,0Z',eid=uid();
    o+='<defs><clipPath id="'+eid+'"><path d="'+shp+'"/></clipPath></defs>'+P(shp,'#f6f2ea')+'<g clip-path="url(#'+eid+')">'+E(42+gx,.2+gy,r,r,MC.iris)+E(42.6+gx,.2+gy,r*.45*X.pup,r*.45*X.pup,'#1d1511')+E(41+gx,-1.4+gy,1.1,1.1,'#fff')+E(43.6+gx,1.6+gy,.6,.6,'#fff',' opacity=".8"')+'</g><path d="M25.5,0.6 C31,'+f(-7.2*o_)+' 41,'+f(-7.2*o_)+' 47.4,0.4" fill="none" stroke="'+MC.lid+'" stroke-width="1.5" stroke-linecap="round"/>'}
  o+='</g>';
  o+='<g>'+P('M44,-8 C45,2 47,10 51,14 C55,18 54,22 51,23 C48,25 45,24 43,22Z',m2c(sk,.975))+'</g>'+P('M49,15 Q55,21 50,23 Q46,24 45,21Z',wr,' opacity=".4"')+E(49,22,1.7,1,'#b27a6a',' opacity=".6"');
  // The profile mouth opens inside the cheek silhouette; lip paint follows the aperture.
  var cy=40-X.mc*1.8,w=8*X.mw,drop=10*e,idm=uid(),d='M'+f(45-w)+','+f(cy)+' Q42,'+f(cy+X.mc*2)+' 48,'+f(cy-1)+' C49,'+f(cy+drop)+' '+f(42-w*.3)+','+f(cy+drop+2)+' '+f(45-w)+','+f(cy)+'Z';
  o+='<g data-profile-mouth="mama" clip-path="url(#'+id+')">';
  if(drop>.3){o+='<clipPath id="'+idm+'"><path d="'+d+'"/></clipPath>'+P(d,MC.mouthIn)+'<g clip-path="url(#'+idm+')">';
    if(e>.35)o+='<path d="M28,'+f(cy-2)+' H52 V'+f(cy+2.4)+' H28Z" fill="'+MC.teeth+'"/>';
    if(e>.55)o+=E(42,cy+drop,4,3,MC.tongue);o+='</g>'}
  o+='<path d="M'+f(45-w)+','+f(cy)+' Q42,'+f(cy+X.mc*2)+' 48,'+f(cy-1)+'" fill="none" stroke="'+MC.lip+'" stroke-width="1.5" stroke-linecap="round"/>';
  o+='<path d="M38,'+f(cy+3+drop*.7)+' Q42,'+f(cy+5+drop*.7)+' 46,'+f(cy+3+drop*.7)+'" fill="none" stroke="'+MC.lip2+'" stroke-width="1" opacity=".6"/></g>';
  if(MGL)o+='<ellipse cx="38" cy="1" rx="7.8" ry="12" fill="rgba(200,222,240,.1)" stroke="'+MC.gl+'" stroke-width="1.8"/><path d="M30,-1 L-12,-3" stroke="'+MC.gl+'" stroke-width="1.8" stroke-linecap="round"/>';
  if(X.sweat>0)o+='<g transform="translate(30,-44) scale(.8)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/></g>';
  var ear='<g><path d="M-22,-14 C-8,-20 4,-6 4,8 C2,22 -10,26 -17,20 C-23,14 -26,-8 -22,-14Z" fill="'+m2c(sk,.96)+'"/><path d="M-15,-6 C-8,-8 -4,2 -4,9 C-6,15 -14,15 -16,8Z" fill="'+m2c(sk,.8)+'" opacity=".75"/></g><circle cx="-10" cy="26" r="2.6" fill="'+MC.gold+'"/>';
  o+=m2capS()+'<g transform="translate(-2,2) scale(.68)">'+ear+'</g>';
  return m2frame('<g transform="translate('+M2PX+',0)">'+o+'</g>')};
/* back of the head: lob hair hangs in front of the neck and shoulders (seen from behind), parting, soft wave */
PF.head_back=function(S){
  /* layers: dark back mass, two side curtains parted at the crown (V of back mass shows below), wave shadow, sheen, strand gaps */
  var side=function(m){var q=function(pts){return pts.map(function(p){return [m*p[0],p[1]]})};
    return P(m2sp(q([[-3,-70],[-34,-64],[-58,-40],[-65,-4],[-67,36],[-62,60],[-66,82],[-60,104],[-44,106],[-26,98],[-12,76],[-6,34],[-3,-10],[-2,-40]])),MC.hair)
     +P(m2sp(q([[-66,40],[-60,62],[-64,84],[-60,104],[-46,104],[-40,86],[-46,66],[-52,48]])),MC.hair2,' opacity=".5"')
     +'<path d="'+m2sp(q([[-30,-58],[-44,-40],[-54,-14],[-57,14]])).replace(/ Z$/,'')+'" fill="none" stroke="'+MC.hair2+'" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>'
     +'<path d="M'+m*-48+',50 C'+m*-40+',66 '+m*-44+',84 '+m*-40+',100" stroke="'+MC.hair2+'" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>'};
  var inner=P(m2sp(m2sym(M2LOB)),MC.hair2)+P('M-26,-30 C-12,10 -14,60 -22,100 L22,100 C14,60 12,10 26,-30Z','#5d4630',' opacity=".4"')+side(1)+side(-1)
    +'<path d="M0,-70 C1,-52 -1,-34 0,-18 C1,-8 -2,2 0,10" stroke="'+MC.root+'" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/><path d="M0,-70 C1,-52 -1,-34 0,-18" stroke="'+MC.hair2+'" stroke-width="1.2" fill="none" opacity=".6"/>'
    +'<path d="M-34,-52 C-22,-64 -4,-66 14,-62 C0,-60 -18,-54 -28,-40Z" fill="'+MC.hl+'" opacity=".55"/><path d="M-60,60 C-40,76 -20,78 -12,70 C-30,70 -48,64 -60,60Z" fill="'+MC.hair2+'" opacity=".45"/><path d="M60,60 C40,76 20,78 12,70 C30,70 48,64 60,60Z" fill="'+MC.hair2+'" opacity=".45"/>';
  return '<g transform="scale('+f(.9+.1*S.ca)+',1)">'+m2frame(inner)+'</g>'};


/* ================= BODY (0.2.0): zip knit jacket over a tee, straight trousers, sneakers (or house slippers), softly rounded ================= */

function crp(pts){var d='',n=pts.length,i;for(i=0;i<n-1;i++){var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||pts[i+1];
  d+=' C'+f(p1[0]+(p2[0]-p0[0])/6)+','+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+','+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+','+f(p2[1])}return d}
PF.torso_side=function(S){
  var c=S.c,D=S.dim,hy=D.hemY,wy=D.waistY,ap=32,u=S.uid;
  /* round profile: bust forward, soft belly under the jacket, full back, hem curved over the belly */
  var fo=[[11,-14],[16,6],[20,34],[24,50],[28,63],[ap-2,74],[ap,82],[ap-3,92],[ap-8,100],[ap-9,112],[ap-7,wy-6],[ap-6,wy+16],[ap-3,wy+44],[ap+1,hy-34],[ap+2,hy-12],[ap,hy]];
  var ba=[[-10,-14],[-17,0],[-22,24],[-24,44],[-22,76],[-20,wy-18],[-20,wy],[-23,wy+30],[-33,hy-34],[-36,hy-8],[-36,hy]];
  var lf=fo[fo.length-1],lb=ba[ba.length-1];
  var d='M'+f(fo[0][0])+','+f(fo[0][1])+crp(fo)+' Q'+f((lf[0]+lb[0])/2)+','+f(hy+5)+' '+f(lb[0])+','+f(lb[1])+crp(ba.slice().reverse())+' Q0,-6 '+f(fo[0][0])+','+f(fo[0][1])+'Z';
  var o='<defs><clipPath id="'+u+'ts"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.top+'"/><g clip-path="url(#'+u+'ts)">';
  o+='<path d="M-10,-6 C-18,0 -22,20 -24,44 C-23,70 -22,96 -20,'+wy+' L-8,'+wy+' C-9,90 -10,40 -10,-6Z" fill="'+c.top2+'" opacity=".34"/>';
  o+='<path d="M-34,'+(hy+14)+' L-34,'+(hy-14)+' Q0,'+(hy-2)+' 40,'+(hy-13)+' L40,'+(hy+14)+'Z" fill="'+c.top2+'"/>';
  /* zip edge along the front */
  o+='<path d="M'+(ap-8)+',26 C'+(ap-7)+',60 '+(ap-7)+','+(wy+10)+' '+(ap-3)+','+(hy-8)+'" fill="none" stroke="'+c.top2+'" stroke-width="2.2" opacity=".5"/>';
  return '<path d="M-25,-45 C-25,-26 -20,-18 -14,-10 L19,-10 L23,-47Z" fill="'+c.skin+'"/>'+o+'</g>'+'<path d="M'+f(fo[0][0])+','+f(fo[0][1])+'" stroke="none"/>'};

PF.foot_back=function(S){var c=S.c,fr=false,body=c.shoe,sole=c.sole,acc=fr?c.shoe2:c.shoeAcc;
  return '<path d="M-12.5,-16 L12.5,-16 C14.6,-2 15.8,10 15,17 Q15,21.4 11,21.4 L-11,21.4 Q-15,21.4 -15,17 C-15.8,10 -14.6,-2 -12.5,-16Z" fill="'+body+'"/><rect x="-15.6" y="16" width="31.2" height="5.8" rx="2.6" fill="'+sole+'"/><path d="M-6.4,-16 L6.4,-16 L5.4,3 Q0,5.4 -5.4,3Z" fill="'+acc+'"/><path d="M-9,8 Q0,11 9,8" fill="none" stroke="'+(fr?'#3a3744':c.shoe2)+'" stroke-width="1.6" opacity=".7"/>'};

var PAL={skin:'#f0cfb4',skin2:'#d6b090',skinSh:'#d2ab8e',hair:'#8d6a4a',hair2:'#725339',hair3:'#5a4230',silv:'#d9b04e',gold:'#d9b04e',
        top:'#d9ab3e',top2:'#b8862d',topHi:'#e8c46a',collarIn:'#b8862d',blouse:'#93a9bf',blouse2:'#7d93a9',pants:'#4a5873',pants2:'#3a465c',pantsHi:'#5f6e8c',
        shoe:'#f3f1ea',shoe2:'#d9d6cf',sole:'#c9c5bb',shoeAcc:'#e9e4da',mouthIn:'#4a1c26',teeth:'#f7f0e6',tongue:'#d4666e',shadow:'#0b1020',pantsHi2:'#566585',pantsSh:'#37425a',pantsSh2:'#2d3649',topHi2:'#ecc874',topSh:'#bb8c31'},DIM={sw:45,shY:27,UA:92,FA:82,UL:143,LL:139,hipY:246,hemY:258,waistY:148,ww:38,hemW:62,ankleY:528,floor:548,neckY:-17,        sitDy:99,hs:21,ank:28,boot:0,tee:0,hips:61,wTop:46,legA:44,legB:19.5,calfW:19.6,ankW:16.5,kneeW:19,bw:54,rb:48,ap:40};
var KM=U.HEAD/104,EXPR={};
for(var xk in XM)EXPR[xk]=XM[xk];
function nS(G,ex,st,tag){UID=0;UIDBASE='pr'+(st.uid||G.uid||0)+'M'+(tag||'')+'_';var X={},k,e=ex||{};for(k in EX0F)X[k]=nF(e[k],EX0F[k]);
  var hd=(G.pose&&G.pose.head)||{},yaw=G.pose.back?0:cF(nF(hd.yaw,0),-1,1),a=yaw*PIF/2,ca=Math.cos(a),sa=Math.sin(a);
  var S={c:PAL,dim:DIM,uid:"pr"+(st.uid||G.uid||0)+"M"+(tag||""),e:e,X:X,p:G.pose,yaw:yaw,ca:ca,sa:sa,sg:yaw<0?-1:1,as:Math.abs(sa),key:1,mouth:nF(st.mouth,0),t:nF(st.t,0)};
  S.fx=sa*40.5*.62;S.gxu=cF(X.gx*3.4,-4.6,4.6);S.gyu=cF(X.gy*2.4,-3,3.2);S.pitch=Math.round(S.gyu*.6*10)/10;
  S.eOpen=1-(1-cF(X.mo,0,1))*(1-cF(S.mouth,0,1));S.tc=Math.cos(nF(G.pose.turn,0)*PIF/2);S.sw=DIM.sw*S.tc;S.tx=0;S.shr=0;S.p=S.p||{};return S}
var Pt={};
function headTf(G){var hd=G.pose.head||{};return 'translate('+f(nF(hd.dx,0))+','+f(-25*KM+nF(hd.dy,0))+') rotate('+f(nF(hd.tilt,0))+' 0 17) scale('+f(HSC*KM)+')'}
Pt.hair_back=function(G,ch){var S=nS(G,{}, {uid:G.uid},"b");return '<g transform="'+headTf(G)+'">'+(G.pose.back?"":G.pose.view==="side"?m2frame('<g transform="translate(8,0)">'+m2backS()+'</g>'):PF.hair_back(S))+'</g>'};
Pt.head=function(G,ch,st){var S=nS(G,st.ex,st,"h");return '<g transform="'+headTf(G)+'">'+(G.pose.back?PF.head_back(S):G.pose.view==="side"?PF.head_profile(S):PF.skull(S)+PF.ear(S)+PF.hair_front(S))+'</g>'};
function body(G){return 'translate(0,'+f(G.A.sh_R[1]-27*KM)+') scale('+f(KM)+')'}
function bodyW(G){return 'translate(0,'+f(G.A.sh_R[1]-27*KM)+') scale('+f((G.shHalf+3)/45)+','+f(KM)+')'}
Pt.torso=function(G,ch){var S=nS(G,{},{uid:G.uid},"t");return '<g transform="'+bodyW(G)+'">'+(G.pose.view==="side"?PF.torso_side(S):PF.torso(S))+'</g>'};
Pt.neck=function(G,ch){if(G.pose.view==="side")return '<g transform="'+bodyW(G)+'"><path d="M-18,-45 C-20,-27 -16,-13 -11,-3 L17,-1 L21,-46Z" fill="'+PAL.skin+'"/><path d="M-14,-6 Q1,1 21,-5 L20,3 Q2,10 -14,3Z" fill="'+PAL.top2+'"/></g>';var S=nS(G,{},{uid:G.uid},"n");
  /* back of the collar stands up behind the neck; the neck is drawn at uniform scale, not stretched with the shoulders */
  var bc='<path d="M-24,-3 C-24,-14 -22,-28 -19,-36 L19,-36 C22,-28 24,-14 24,-3 Q0,8 -24,-3Z" fill="'+PAL.top2+'"/>';
  return '<g transform="'+body(G)+'">'+bc+PF.neck(S)+'</g><g transform="'+bodyW(G)+'">'+(G.pose.view==='side'?'':PF.collar(S))+'</g>'};
function ang(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])*180/PIF-90}
var HKIND={grip:"grip",phone:"grip"};
Pt.arms=function(G,ch,only){only=typeof only==="string"?only:null;var S=nS(G,{},{uid:G.uid},"a"),s="";
  ["L","R"].forEach(function(n){if(only&&only!==n)return;var sh=G.A["sh_"+n],el=G.A["el_"+n],wr=G.A["wr_"+n],sp=G.pose[n]||{},sd=n==="L"?-1:1,lu=Math.hypot(el[0]-sh[0],el[1]-sh[1])/KM,lf=Math.hypot(wr[0]-el[0],wr[1]-el[1])/KM;
    var S2=nS(G,{},{uid:G.uid},"a"+n);S2.dim=Object.assign({},DIM,{UA:lu,FA:lf});
    s+='<g transform="translate('+f(el[0])+','+f(el[1])+') rotate('+f(ang(el,wr))+') scale('+f(KM)+')">'+PF.forearm(S2)+'</g>';
    s+='<g transform="translate('+f(sh[0])+','+f(sh[1])+') rotate('+f(ang(sh,el))+') scale('+f(KM)+')">'+PF.upper_arm(S2)+'</g>';
    var rot=ang(el,wr);if(!sp.hand&&sp.abs==null)rot*=0.2; /* relaxed hand hangs, it does not follow the forearm */
    if(sp.abs!=null)rot=sp.abs;rot+=nF(sp.rot,0);
    s+='<g transform="translate('+f(wr[0])+','+f(wr[1])+') rotate('+f(rot)+') scale('+f(KM*1.15)+')">'+HF.PROTO.handPaint(PF.hand(S,sd>0?-1:1,HKIND[sp.hand]||"mitten"),G.handTint,S.c)+'</g>'});
  return s};
Pt.legs=function(G,ch){var A=G.A,H=U.HEAD,bk=G.bk,s="",pc=PAL.pants,wt=0.5*H*bk*G.S.lw,wk=0.38*H*bk*G.S.lw,wa=0.28*H*bk*G.S.lw,cp=paper.util.capsule,ss=paper.util.sideShade,S=nS(G,{},{uid:G.uid},"l");
  ["L","R"].forEach(function(n){var dir=n==="L"?-1:1,hp=A["hip_"+n],kn=A["kn_"+n],an=A["an_"+n];
    s+=cp(hp,kn,wt,wk,pc,0.012*H)+cp(kn,an,wk,wa,pc,0.03*H)+ss(hp,kn,wt,wk,pc)+ss(kn,an,wk,wa,pc);
    s+='<ellipse cx="'+f(an[0]+dir*0.05*H)+'" cy="'+f(an[1]+G.ankleH)+'" rx="'+f(0.55*H)+'" ry="'+f(0.07*H)+'" fill="#000" opacity="0.3"/>';
    s+='<g transform="translate('+f(an[0]+dir*3)+','+f(an[1]+G.ankleH-18*KM)+') rotate('+f(dir*4)+') scale('+f((G.pose.view==='side'||G.pose.back?1:dir)*KM*0.8)+','+f(KM*0.85)+')">'+(G.pose.back?PF.foot_back(S):PF.foot(S))+'</g>'});
  return s};

// Source-native seated/walk lower-body composition; shared standing and sit poses stay unchanged.
var sharedLegs=Pt.legs;
function bodyState(G,tag){var S=nS(G,{},{uid:G.uid},tag);S.ch={id:'mama'};S.dim=Object.assign({},DIM,{floor:nativeFloor(G)/KM});S.p=U.merge(G.pose,{sit:G.pose.source_seat?1:0});return S}
Pt.chair=function(G){if(!G.pose.source_seat||G.pose.chair===false)return '';var F=HF.PROTO.femaleBody,S=bodyState(G,'nativeChair'),hip=G.A.pelvis;
 return '<g data-native-chair="mama" transform="'+(G.pose.view==='side'?'scale('+KM+')':'translate('+f(hip[0])+','+f(hip[1])+') scale('+KM+')')+'">'+(G.pose.view==='side'?F.chairSide(S,hip[1]/KM):(G.pose.turn?F.chair34:F.chair)(S,(nativeFloor(G)-hip[1])/KM))+'</g>'};
Pt.legs=function(G,ch){
 if(!G.pose.source_seat&&G.pose.source_walk==null)return sharedLegs(G,ch);
 var F=HF.PROTO.femaleBody,A=G.A,side=G.pose.view==='side',seat=G.pose.source_seat,gt=G.pose.gait||{},ps=bodyState(G,'nativePelvis'),pelvis=side?F.pelvisSide(ps):F.pelvis(ps,DIM.hs);
 if(seat)pelvis='<clipPath id="'+ps.uid+'seat"><rect x="-100" y="-100" width="200" height="'+(side?130:84)+'"/></clipPath><g clip-path="url(#'+ps.uid+'seat)">'+pelvis+'</g>';
 pelvis='<g transform="translate('+f(A.pelvis[0])+','+f(A.pelvis[1])+') rotate('+f(side?nF(gt.hrot,0)-5:0)+') scale('+KM+')">'+pelvis+'</g>';
 function leg(n){var S=bodyState(G,'nativeLeg'+n),hp=A['hip_'+n],kn=A['kn_'+n],an=A['an_'+n],dir=n==='L'?-1:1,
  ul=Math.hypot(kn[0]-hp[0],kn[1]-hp[1])/KM,ll=Math.hypot(an[0]-kn[0],an[1]-kn[1])/KM,
  thigh=side?F.upperLegSide(S,ul):seat?F.thighSit(S,ul+4,dir,G.pose.turn?(n==='L'?1.05:.86):1,!!G.pose.turn):F.upperLeg(S,ul,dir),rot=side?nF(gt[n==='R'?'nrot':'frot'],0):dir*13;
  var m='<g transform="translate('+f(hp[0])+','+f(hp[1])+') rotate('+f(ang(hp,kn))+') scale('+KM+')">'+thigh+'</g>'
   +'<g transform="translate('+f(kn[0])+','+f(kn[1])+') rotate('+f(ang(kn,an))+') scale('+KM+')">'+F.lowerLeg(S,ll)+'</g>'
   +'<g data-native-sole="'+n+'" transform="translate('+f(an[0])+','+f(an[1]+G.ankleH-23*KM)+') rotate('+f(rot)+') scale('+(side?KM:dir*KM)+','+KM+')">'+PF.foot(S)+'</g>';
  return side&&n==='L'?'<g opacity=".8">'+m+'</g>':m;
 }
 return side?leg('L')+pelvis+leg('R'):pelvis+(G.pose.turn?leg('R')+leg('L'):leg('L')+leg('R'));
};
function nativeFloor(G){
 if(!G.pose.source_seat&&G.pose.source_walk==null)return Math.max(G.A.ft_L[1],G.A.ft_R[1]);
 var side=G.pose.view==='side',gt=G.pose.gait||{},points=[[-24,13],[-14,23],[40,23],[48,13],[-22,12]],curves=[[[-24,13],[-26,19],[-21,23],[-14,23]],[[40,23],[47,23],[50,18],[48,13]]];
 return Math.max.apply(null,['L','R'].map(function(n){var dir=n==='L'?-1:1,mirror=function(p){return [p[0]*(side?1:dir),p[1]]},rot=side?nF(gt[n==='R'?'nrot':'frot'],0):dir*13,
  bottom=HF.PROTO.projectedSole(rot,points.map(mirror),curves.map(function(c){return c.map(mirror)}));
  return G.A['an_'+n][1]+G.ankleH+(bottom-23)*KM;
 }));
}

function composeViews(G,ch,st){var Pt=HF.LOOKS.mama.parts;
  if(G.pose.view!=="side"&&!G.pose.back&&!G.pose.turn)return null;
  var face=G.pose.view==="side"?U.nz(G.pose.face,1):1;
  if(face<0){G=JSON.parse(JSON.stringify(G));for(var a in G.A)if(Array.isArray(G.A[a]))G.A[a][0]*=-1;G.pose.face=1}
  var upper='rotate('+f(G.lean)+' 0 '+f(G.torso)+')',up;
  if(G.pose.view==="side")up=Pt.arms(G,ch,"L")+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.arms(G,ch,"R")+Pt.head(G,ch,st);
  else if(G.pose.back)up=Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.arms(G,ch)+Pt.head(G,ch,st);
  else up=Pt.arms(G,ch,"R")+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.head(G,ch,st)+Pt.arms(G,ch,"L");
  var out=Pt.chair(G)+'<g transform="'+upper+'">'+Pt.hair_back(G,ch)+'</g>'+Pt.legs(G,ch)+'<g transform="'+upper+'">'+up+'</g>';
  return face<0?'<g transform="scale(-1,1)">'+out+'</g>':out;
}
function whole(G,ch,st){var Pt=HF.LOOKS.mama.parts,out=composeViews(G,ch,st);if(out!==null)return out;
 return Pt.chair(G)+'<g transform="rotate('+f(G.lean)+' 0 '+f(G.torso)+')">'+Pt.hair_back(G,ch)+'</g>'+Pt.legs(G,ch)+'<g transform="rotate('+f(G.lean)+' 0 '+f(G.torso)+')">'+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.head(G,ch,st)+Pt.arms(G,ch)+'</g>';
}
var POSES={stand_3q:U.merge(HF.POSES.stand,{turn:.33,head:{yaw:.34}}),
 stand_side:U.merge(HF.POSES.stand,{view:"side",head:{yaw:1},L:{h:null,bend:1,relaxed:true},R:{h:null,bend:1,relaxed:true}}),
 back_view:U.merge(HF.POSES.stand,{back:1,head:{yaw:0}})};

/* Mama 1.1.1 raw authored poses; the original adapter preserves her shorter, swayier gait. */
var SOURCE_POSES={"sit_front":{"turn":0,"lean":0.04,"hipx":0,"sh":2,"fid":0,"sit":1,"view":"front","face":1,"head":{"yaw":0,"tilt":2,"dx":0,"dy":0},"L":{"h":[-41,194],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[41,194],"bend":-1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":19,"ank":26,"kin":2,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":50,"ny":0,"nrot":-16,"fx":-44,"fy":-16,"frot":34}},"sit_3q":{"turn":0.36,"lean":0.05,"hipx":0,"sh":2,"fid":0,"sit":1,"view":"front","face":1,"head":{"yaw":0.4,"tilt":2,"dx":3,"dy":0},"L":{"h":[-26,196],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[40,190],"bend":-1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":19,"ank":26,"kin":2,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":50,"ny":0,"nrot":-16,"fx":-44,"fy":-16,"frot":34}},"sit_side":{"turn":0,"lean":0.2,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[56,176],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[62,176],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":148,"ny":0,"nrot":0,"fx":138,"fy":0,"frot":0,"hipdy":158,"hrot":0},"sitS":1},"sit_side_crossed":{"turn":0,"lean":0.22,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[66,176],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[92,160],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":194,"ny":-38,"nrot":28,"fx":146,"fy":0,"frot":0,"hipdy":158,"hrot":0},"sitS":1},"walk_f0":{"turn":0,"lean":0.22,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[50,170],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[-46,180],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":44,"ny":0,"nrot":-16,"fx":-40,"fy":-18,"frot":34,"hipdy":8,"hrot":3}},"walk_f1":{"turn":0,"lean":0.21851851851851853,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[32.74074074074074,178.74074074074073],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[-30.74074074074074,184.2962962962963],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":25.22222222222222,"ny":0,"nrot":0,"fx":-32.2962962962963,"fy":-34.51851851851852,"frot":38.666666666666664,"hipdy":14.11111111111111,"hrot":1.3888888888888888}},"walk_f2":{"turn":0,"lean":0.2,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[-8,188],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[10,188],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":3,"ny":0,"nrot":0,"fx":14,"fy":-66,"frot":22,"hipdy":3,"hrot":0}},"walk_f3":{"turn":0,"lean":0.21851851851851853,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[-32.074074074074076,184.2962962962963],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[35.925925925925924,178.74074074074073],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":-20.148148148148145,"ny":0,"nrot":9.259259259259258,"fx":28.814814814814813,"fy":-41.925925925925924,"frot":3.4814814814814845,"hipdy":-0.7037037037037033,"hrot":-1.3888888888888888}},"walk_f4":{"turn":0,"lean":0.22,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[-46,180],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[50,170],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":-40,"ny":-18,"nrot":34,"fx":44,"fy":0,"frot":-16,"hipdy":8,"hrot":-3}},"walk_f5":{"turn":0,"lean":0.21851851851851853,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[-30.74074074074074,184.2962962962963],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[32.74074074074074,178.74074074074073],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":-32.2962962962963,"ny":-34.51851851851852,"nrot":38.666666666666664,"fx":25.22222222222222,"fy":0,"frot":0,"hipdy":14.11111111111111,"hrot":-1.3888888888888888}},"walk_f6":{"turn":0,"lean":0.2,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[10,188],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[-8,188],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":14,"ny":-66,"nrot":22,"fx":3,"fy":0,"frot":0,"hipdy":3,"hrot":0}},"walk_f7":{"turn":0,"lean":0.21851851851851853,"hipx":0,"sh":2,"fid":0,"sit":0,"view":"side","face":1,"head":{"yaw":1,"tilt":1,"dx":0,"dy":0},"L":{"h":[35.925925925925924,178.74074074074073],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"R":{"h":[-32.074074074074076,184.2962962962963],"bend":1,"hand":"mitten","rot":0,"s":1,"z":1},"legs":{"spread":20,"ank":31,"kin":1,"k":0,"fl":-1,"fr":1,"fsh":1,"fs":1},"gait":{"nx":28.814814814814813,"ny":-41.925925925925924,"nrot":3.4814814814814845,"fx":-20.148148148148145,"fy":0,"frot":9.259259259259258,"hipdy":-0.7037037037037033,"hrot":1.3888888888888888}}};
function m3clone(o){return JSON.parse(JSON.stringify(o))}
function m3adapt(p0){var p=m3clone(p0);
  ['L','R'].forEach(function(k){var a=p[k];if(!a||!a.h)return;var y=a.h[1];if(p.sitS){if(y>100)a.h[1]=y+22}else if(p.sit){if(y>120)a.h[1]=y+32}else if(y>80)a.h[1]=y+Math.min(34,(y-80)*.31)});
  if(p.view==='side'&&p.gait&&!p.sitS&&p.gait.hipdy<60){var g=p.gait,k=.8;
    g.nx*=k;g.fx*=k;g.ny*=.85;g.fy*=.85;g.nrot*=.85;g.frot*=.85;
    /* sway: bigger hip bob, shoulders counter-rotate, arms swing less and opposite the near leg */
    g.hipdy=g.hipdy*1.25;g.hrot=g.hrot*1.5;p.shrot=-g.hrot*.7;
    ['L','R'].forEach(function(s){var a=p[s];if(a&&a.h){a.h[0]*=.8;a.h[1]+=Math.abs(a.h[0])<20?0:6}})}
  return p}
function nativePose(raw,name){var p=m3adapt(raw),gt=p.gait||{},side=p.view==='side',seat=!!(p.sit||p.sitS),head=p.head||{},bob=nF(gt.hipdy,0)*KM;
 var o=U.merge(seat?HF.POSES.sit:HF.POSES.stand,{source_seat:seat,source_walk:name.indexOf('walk_')===0?Number(name.slice(-1)):null,chair:seat,view:side?'side':'front',turn:nF(p.turn,0),lean:nF(p.lean,0)*12-nF(gt.hrot,0)*.7,
  sh:(DIM.shY-nF(p.sh,0))*KM-.17*U.HEAD,head:{yaw:nF(head.yaw,0),tilt:nF(head.tilt,0),dx:nF(head.dx,0)*KM,dy:nF(head.dy,0)*KM+bob},legs:{mode:seat?'sit':'stand',spread:.04}});
 if(side)o.gait={nx:nF(gt.nx,0)*KM/U.HEAD,fx:nF(gt.fx,0)*KM/U.HEAD,ny:nF(gt.ny,0)*KM/U.HEAD,fy:nF(gt.fy,0)*KM/U.HEAD,hipdy:bob/U.HEAD,nrot:nF(gt.nrot,0),frot:nF(gt.frot,0),hrot:nF(gt.hrot,0)};
 ['L','R'].forEach(function(n){var arm=p[n]||{},v=arm.h||[0,190],sx=side?-3:(n==='L'?-33:33),sy=DIM.shY-nF(p.sh,0);
  o[n]={h:[(sx+(v[0]-sx)*.92)*KM/U.HEAD,(sy+(v[1]-sy)*.92)*KM/U.HEAD],bend:nF(arm.bend,n==='L'?1:-1),rot:nF(arm.rot,0)};});
 return o;
}
Object.keys(SOURCE_POSES).forEach(function(name){POSES[name]=nativePose(SOURCE_POSES[name],name)});
HF.LOOKS.mama={handColor:function(G,ch){return PAL.skin},headFrame:function(G,ch){var k=HSC*KM;return {box:[-65*.68*k,-25*KM+(-45-80*.68)*k,130*.68*k,150*.68*k],pivot:[0,17]}},name:"mama",seatOffset:function(G){return G.pose.source_seat?29*KM:.125*U.HEAD},floor:nativeFloor,poses:POSES,whole:whole,expr:EXPR,parts:{chair:Pt.chair,hair_back:Pt.hair_back,legs:Pt.legs,torso:Pt.torso,neck:Pt.neck,head:Pt.head,arms:Pt.arms},handKind:paper.handKind,hand:paper.hand,
  fit:{faceWrist:.6,prop:{heads:{adult_m:5.6,adult_f:5.6,elder:5.4,child:4.4},sk:0.62,armHang:0.04}}};
})();

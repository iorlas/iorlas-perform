/* Kristina + friend look drawings, vendored from female_cut.js 1.0.2.
   Cast builders mk15/mk21/GEO are resolved into the original paths below;
   expression presets and garment parts retain their original drawing functions.
   Kristina mouth paint is intentionally refined; Friend retains the original mouth.
   Proto owns all skeletons, IK, poses and draw order. No legacy rig is loaded. */
(function(){
var HF=window.HF,U=HF.PROTO.util,paper=HF.LOOKS.paper,PIF=Math.PI,HSC=1.109;
var UID=0;function uid(){return 'fc'+(++UID)}
var PF={};
function f(n){return Math.round(n*10)/10}
function P(d,fill,x){return '<path d="'+d+'" fill="'+fill+'"'+(x||'')+'/>'}
function L(pts,w,col,x){return '<path d="M'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"'+(x||'')+'/>'}
function E(cx,cy,rx,ry,fill,x){return '<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"'+(x||'')+'/>'}
function cF(v,a,b){return v<a?a:v>b?b:v}
function nF(v,d){return v==null||v!==v?d:v}
function capF(Ln,w0,w1){var a=w0/2,b=w1/2;return 'M'+f(-a)+',0 L'+f(-b)+','+f(Ln)+' A'+f(b)+','+f(b)+' 0 0 0 '+f(b)+','+f(Ln)+' L'+f(a)+',0 A'+f(a)+','+f(a)+' 0 0 0 '+f(-a)+',0 Z'}
function eyeF(cx,ey,o,X){var m=cx<0?1:-1,u=uid(),d=(o.lid||0)+(1-X.open)*6,gx=cF(o.gx||0,-4.6,4.6)*m,gy=cF(o.gy||0,-3,3.2),ir=o.iris||'#8a5a34',up=o.up==null?0:o.up,lw=o.lw||1.9,lo=X.lo,pp=X.pup,oy=-1.8-up*.5,s='<g transform="translate('+f(cx)+','+f(ey)+') scale('+m+',1)">';
  if(X.shut>=.6){s+='<ellipse cx="0" cy="-3.5" rx="11" ry="5" fill="url(#gLidSh)"/>';
    if(X.happy)s+='<path d="M-10,.8 Q-.5,-9 9,.8" stroke="#2c1b1c" stroke-width="'+f(lw*1.5)+'" fill="none" stroke-linecap="round"/><path d="M-10,.8 L-13,-1" stroke="#2c1b1c" stroke-width="1.4" stroke-linecap="round"/>';
    else s+='<path d="M-9.5,-1.5 Q-.5,5.5 8.5,-.5" stroke="#2c1b1c" stroke-width="'+f(lw*1.4)+'" fill="none" stroke-linecap="round"/><path d="M-9.5,-1.5 L-12.6,-3.2" stroke="#2c1b1c" stroke-width="1.4" stroke-linecap="round"/>';
    return s+'</g>'}
  d+=X.shut*8;
  var top='M-9.5,'+f(oy)+' C-5.5,'+f(-8.2+d-up*.4)+' 3,'+f(-9+d)+' 8.5,1.2',shape='M-9.5,'+f(oy)+' C-5.5,'+f(-8.2+d-up*.4)+' 3,'+f(-9+d)+' 8.5,1.2 C4,'+f(5+lo)+' -4.5,'+f(4.4+lo)+' -9.5,'+f(oy)+'Z';
  s+='<ellipse cx="0" cy="-5.5" rx="11" ry="5" fill="url(#gLidSh)"/>';if(o.bag)s+='<ellipse cx="0" cy="8.5" rx="11" ry="3.6" fill="url(#gBag)"/>';
  var ir_r=5.3*(.92+.08*pp)*(X.irs==null?1:X.irs),pr=2.3*pp*(pp>1?1:1);
  s+='<defs><clipPath id="'+u+'"><path d="'+shape+'"/></clipPath></defs>'+P(shape,'#f6efea');
  s+='<g clip-path="url(#'+u+')">'+E(gx*.7,.4+gy,ir_r,ir_r,ir)+E(gx*.7,3.2+gy,4.2,2.6,'#fff',' opacity=".14"')+E(gx*.7,.5+gy,ir_r,ir_r,'none',' stroke="#2a1812" stroke-width=".9" opacity=".5"')+E(gx*.7,.5+gy,pr*1.0+(pp<1?0:0),pr,'#150d10')+E(gx*.7-1.7,-1.9+gy,(o.glint?1.8:1.3),(o.glint?1.8:1.3),'#fff',' opacity=".95"')+(o.glint?E(gx*.7+2,1.5+gy,.85,.85,'#fff',' opacity=".8"'):'')
   +'<path d="M-12,-14 L12,-14 L12,1.2 L8.5,1.2 C3,'+f(-9+d)+' -5.5,'+f(-8.2+d-up*.4)+' -9.5,'+f(oy)+' L-12,'+f(oy)+'Z" fill="'+(o.lidc||'#ead0bc')+'"/>'
   +'<path d="M-12,'+f(-3+d*.4)+' L12,'+f(-3+d*.4)+' L12,-1 L-12,-1Z" fill="#a87068" opacity="'+(d>0?.18:0)+'"/></g>';
  s+='<path d="'+top+'" stroke="#2c1b1c" stroke-width="'+lw+'" fill="none" stroke-linecap="round"/>';
  s+=L([[-9.5,oy],[-12.6,oy-1.8-up*.3]],1.3,'#2c1b1c');
  s+='<path d="M8,2.6 C3.5,'+f(4.8+lo)+' -4.5,'+f(4.2+lo)+' -8.6,'+f(oy+.8)+'" stroke="#9a6a60" stroke-width=".8" fill="none" opacity=".5"/>';
  s+='<path d="M-8.6,'+f(-5.3+d*.5)+' C-4.5,'+f(-10.8+d*.6)+' 3,'+f(-11.6+d*.6)+' 8,-4.4" stroke="#b88470" stroke-width="1" fill="none" opacity=".5"/>';
  return s+'</g>'}
function browF(cx,col,a,th,out,ti){var sg=cx<0?-1:1,x1=cx-sg*11,x2=cx+sg*15,t=th||2,yi=-59.5-a*.3-ti,yo=-57.5-(out||0)-a*.2+ti*.6,ct=-67-a-ti*.2,cb=-62.6-a-ti*.2;
  return P('M'+f(x1)+','+f(yi)+' Q'+f(cx+sg*1)+','+f(ct)+' '+f(x2)+','+f(yo)+' Q'+f(cx+sg*2)+','+f(cb)+' '+f(x1)+','+f(yi+t)+'Z',col)}
/* Kristina's revised mouth keeps soft lip colour and a continuous, centre-led jaw opening.
   Friend retains the original source mouth below. */
function kristinaMouth(CH,X,e){
  var m=CH.o.mouth,pal=CH.pal,w=m.mw*(CH.mwK||1)*X.mw*.9,
      sm=cF(m.sm+X.mc*3,-4,5),k=cF(m.smirk+X.ms,-1.5,2),
      ly=-13.5-sm*.45,ry=ly-k*.65,mid=-13.5+sm*.4-k*.32,
      top=mid-e*.75,bottom=mid+e*(X.happy&&X.shut>=.6?12:10.5),
      lip='#ad686d',edge='#96555d',u=uid();
  var upper='M'+f(-w)+','+f(ly)+' C'+f(-w*.68)+','+f(ly)+' '+f(-w*.35)+','+f(top)+' 0,'+f(top)
    +' C'+f(w*.35)+','+f(top)+' '+f(w*.68)+','+f(ry)+' '+f(w)+','+f(ry);
  var lower=' C'+f(w*.7)+','+f(ry+e*.8)+' '+f(w*.48)+','+f(bottom)+' 0,'+f(bottom)
    +' C'+f(-w*.48)+','+f(bottom)+' '+f(-w*.7)+','+f(ly+e*.8)+' '+f(-w)+','+f(ly);
  var s='<g data-slot="mouth" data-open="'+f(e)+'">';
  if(e>.025){
    var aperture=upper+lower+' Z',depth=bottom-top,teeth=Math.min(1.65,depth*.22);
    s+='<defs><clipPath id="'+u+'"><path d="'+aperture+'"/></clipPath></defs><path data-aperture="mouth" d="'+aperture+'" fill="'+pal.mouthIn+'"/>';
    s+='<g clip-path="url(#'+u+')">';
    if(X.mt!==0)s+=P(upper+' L'+f(w)+','+f(top+teeth)+' Q0,'+f(top+teeth*1.2)+' '+f(-w)+','+f(top+teeth)+' Z',pal.teeth);
    if(e>.55&&X.mg!==0)s+=E(0,bottom-depth*.17,w*.32,depth*.15,pal.tongue,' opacity=".75"');
    s+='</g><path d="M'+f(w)+','+f(ry)+lower+'" stroke="'+lip+'" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
  }else{
    s+=P('M'+f(-w*.83)+','+f(mid+.4)+' Q0,'+f(mid+2.2)+' '+f(w*.83)+','+f(mid+.4)+' Q0,'+f(mid+1)+' '+f(-w*.83)+','+f(mid+.4)+' Z',lip,' opacity=".45"');
  }
  s+='<path d="'+upper+'" stroke="'+edge+'" stroke-width="1.25" stroke-linecap="round" fill="none"/>';
  return s+'</g>';
}
function mouthF(CH,X,e,mouth){if(CH.id==='kristina')return kristinaMouth(CH,X,e);var m=CH.o.mouth,lcy=-13.5,bst=CH.mwK||1,lk=CH.lipK||1,w0=m.mw*bst*X.mw,sm=m.sm+X.mc*3,k=Math.max(0,m.smirk+X.ms),full=m.full,lc=m.lip,lc2=m.lip2,pal=CH.pal,lau=X.happy>0&&X.shut>=.6;
  var soft=(lk>1&&!lau)?cF((.95-e)/.5,0,1):0;sm+=soft*1.0;k+=soft*.4;var ly=lcy-sm,ry=lcy-sm-k*2.2,s='';
  if(X.trap>0&&e>=.06)return trapMouth(X,e,lcy,w0,pal,lc);
  if(e<.06){s=mouthX({sm:sm,smirk:k,lip:lc,lip2:lc2,mw:w0*(1+.06*(lk-1)),full:full+(lk-1)*2.4,part:X.mp*(m.part||0)});
    if(lk>1)s+=E(w0*.14,lcy+sm+1.8,w0*.3,.8,'#fff0e4',' opacity=".55"')+E(-w0*.2,lcy+sm-3.4,w0*.12+1,.6,'#fff0e4',' opacity=".4"');
    return s}
  if(lk>1&&!lau&&e<.45){s=mouthX({sm:m.sm+X.mc*3,smirk:Math.max(0,m.smirk+X.ms)*.5,lip:lc,lip2:lc2,mw:w0*(1+.06*(lk-1))*(.92+.1*e),full:full+(lk-1)*2.4,part:cF(.5+(e-.06)*.5,.5,.7)});
    return s+E(w0*.14,lcy+sm+2,w0*.3,.8,'#fff0e4',' opacity=".5"')}
  var w=w0*(.84+.3*e+(CH.wideK||0)*Math.max(0,e-.45)),Hh=e*(lau?15.5:13.5)*(1-.3*soft),cA=lcy+sm+1.6,cB=cA+2*Hh,th=(3.6+full*.5)*lk*(lau?1.1:1)*(1+.14*soft),xl=-w+1.6,xr=w-1.6,yl=ly+.6,yr=ry+.6,u=uid();
  var inner='M'+f(xl)+','+f(yl)+' Q0,'+f(cA)+' '+f(xr)+','+f(yr)+' Q0,'+f(cB)+' '+f(xl)+','+f(yl)+'Z';
  s+='<defs><clipPath id="'+u+'"><path d="'+inner+'"/></clipPath></defs>'+P(inner,pal.mouthIn);
  var yA=(yl+yr)/4+cA/2,yB=yA+Hh;
  /* teeth: a thin strip only (upper), lower strip only at wide; auto from the opening, X.mt overrides */
  var tauto=lau?1:(e>=.4?cF((e-.35)*1.6,0,1)*(1-.35*soft):0),tt=X.mt>=0?X.mt:tauto,tg=X.mg>=0?X.mg:(e>=.6?cF((e-.5)*1.8,0,1):0);
  var thS=(lau?2.8:Math.min(2.6,1.1+(e-.4)*3.4))*(1-.3*soft);tg*=(1-soft);
  s+='<g clip-path="url(#'+u+')">';
  if(tt>0)s+='<path d="M'+f(xl-2)+','+f(yl-1)+' Q0,'+f(cA-1)+' '+f(xr+2)+','+f(yr-1)+' L'+f(xr+2)+','+f(yr+thS*tt)+' Q0,'+f(cA+thS*tt*1.9)+' '+f(xl-2)+','+f(yl+thS*tt)+'Z" fill="'+pal.teeth+'"/>';
  if(e>=.85&&!lau&&X.mt!==0)s+='<path d="M'+f(xl)+','+f(yl)+' Q0,'+f(cB)+' '+f(xr)+','+f(yr)+' Q0,'+f(cB-3.4)+' '+f(xl)+','+f(yl)+'Z" fill="'+pal.teeth+'" opacity=".92"/>';
  if(tg>0)s+=E(0,yB-1.4,w*(lau?.46:.36),Hh*(lau?.34:.24)*tg+.8,pal.tongue)+E(0,yB-2.8,w*.16,.9,'#e8909a',' opacity=".55"');
  s+='</g>';
  s+=P('M'+f(xr)+','+f(yr)+' Q0,'+f(cB)+' '+f(xl)+','+f(yl)+' Q0,'+f(cB+2*th)+' '+f(xr)+','+f(yr)+'Z',lc,' opacity=".97"');
  /* upper lip with a cupid's bow */
  var pk=(3.2+1.2*lk)*(lk>1?1:.72),dp=2.2+.9*lk,cy0=lcy+sm,kr=k*1.1;
  s+=P('M'+f(-w)+','+f(ly)+' Q'+f(-w*.52)+','+f(ly-pk*.6)+' '+f(-w*.2)+','+f(cy0-pk-1.2)+' Q'+f(-w*.08)+','+f(cy0-dp-.4)+' 0,'+f(cy0-dp)+' Q'+f(w*.08)+','+f(cy0-dp-.4-kr*.3)+' '+f(w*.2)+','+f(cy0-pk-1.2-kr)+' Q'+f(w*.52)+','+f(ry-pk*.6)+' '+f(w)+','+f(ry)+' Q0,'+f(cA)+' '+f(-w)+','+f(ly)+'Z',lc2);
  /* warm gloss */
  s+=E(w*.16,yB+th*.55+.4,w*.3,.95,'#fff1e2',' opacity=".62"')+E(-w*.18,yB+th*.6,w*.1+1,.6,'#fff1e2',' opacity=".4"')+E(-w*.2,cy0-pk-.2,w*.14+.8,.7,'#fff1e2',' opacity=".5"');
  s+=L([[w,ry],[w+1.8,ry-2]],1.3,'#b0685e',' opacity=".75"')+L([[-w,ly],[-w-1.6,ly-1.2]],1.2,'#b0685e',' opacity=".55"');
  return s}
function trapMouth(X,e,lcy,w0,pal,lc){var w=w0*(.86+.22*e),Hh=3+Math.min(1,e)*9.5,yT=lcy-.2,cy0=yT+2.4+X.trap*.6,wB=w*.72,yb=yT+Hh,u=uid(),s='',i;
  var inner='M'+f(-w)+','+f(cy0)+' Q0,'+f(yT-1.2)+' '+f(w)+','+f(cy0)+' L'+f(wB)+','+f(yb)+' Q0,'+f(yb+2.6)+' '+f(-wB)+','+f(yb)+'Z';
  s+='<defs><clipPath id="'+u+'"><path d="'+inner+'"/></clipPath></defs>'+P(inner,pal.mouthIn);
  if(X.lt>0){s+='<g clip-path="url(#'+u+')"><path d="M'+f(-w)+','+f(yb-4.4)+' L'+f(w)+','+f(yb-4.4)+' L'+f(w)+','+f(yb+3)+' L'+f(-w)+','+f(yb+3)+'Z" fill="'+pal.teeth+'"/>';
    for(i=-3;i<=3;i++)s+=L([[i*wB*.28,yb-4.4],[i*wB*.28,yb-.4]],.7,'#b9aca2',' opacity=".8"');
    s+='<path d="M'+f(-w)+','+f(yb-4.4)+' L'+f(w)+','+f(yb-4.4)+'" stroke="#3a1830" stroke-width=".8" opacity=".6"/></g>'}
  s+='<path d="M'+f(-w)+','+f(cy0)+' Q0,'+f(yT-1.2)+' '+f(w)+','+f(cy0)+'" stroke="'+lc+'" stroke-width="2.9" stroke-linecap="round" fill="none"/>';
  s+=L([[-w,cy0],[-wB,yb]],1.6,lc,' opacity=".85"')+L([[w,cy0],[wB,yb]],1.6,lc,' opacity=".85"');
  s+='<path d="M'+f(-wB)+','+f(yb)+' Q0,'+f(yb+2.6)+' '+f(wB)+','+f(yb)+'" stroke="'+lc+'" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
  s+=E(0,yb+7.5,w*.65,2,'#b78478',' opacity=".28"');
  return s}
function mouthX(o){var lc=o.lip||'#c26e6c',w=o.mw||10,sm=o.sm==null?1.6:o.sm,k=o.smirk||0,lcy=-13.5,ly=lcy-sm,ry=lcy-sm-k*2.2,full=o.full||0;
  var s=P('M'+(-w+1.6)+','+f(ly+.6)+' Q0,'+f(lcy+sm+7+full)+' '+(w-1.6)+','+f(ry+.6)+' Q0,'+f(lcy+sm+1.6)+' '+(-w+1.6)+','+f(ly+.6)+'Z',lc,' opacity=".95"');
  s+=P('M'+(-w)+','+f(ly)+' Q'+f(-w*.5)+','+f(ly-3.6)+' 0,'+f(lcy+sm-3)+' Q'+f(w*.5)+','+f(ry-3.6)+' '+w+','+f(ry)+' Q0,'+f(lcy+sm+2.4)+' '+(-w)+','+f(ly)+'Z',o.lip2||'#b85c5e');
  if(o.part){var cs=lcy+sm+2.0,pts=[],pb=[],i,n=12;
   for(i=0;i<=n;i++){var t=.22+.56*i/n,u=1-t,x=u*u*(-w)+2*u*t*0+t*t*w,y=u*u*ly+2*u*t*cs+t*t*ry,g=o.part*Math.sin(Math.PI*i/n);pts.push([x,y-g*.3]);pb.push([x,y+g*.8])}
   var d='M'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+' L'+pb.reverse().map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+'Z';
   s+=P(d,'#7a3a42');
   var tp=[],tb=[];for(i=0;i<=n;i++){var t2=.3+.4*i/n,u2=1-t2,x2=u2*u2*(-w)+t2*t2*w,y2=u2*u2*ly+2*u2*t2*cs+t2*t2*ry,g2=o.part*Math.sin(Math.PI*i/n)*.55;tp.push([x2,y2-g2*.3]);tb.push([x2,y2+g2*.4])}
   s+=P('M'+tp.map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+' L'+tb.reverse().map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+'Z','#f4ece4',' opacity=".9"')}
  var yl=.5*(lcy+sm+7+full)+.25*(ly+ry),yt=.5*(lcy+sm+1.6)+.25*(ly+ry);
  s+=E(1.2,f((yt+yl)/2+.9),2.9,.8,'#fff',' opacity=".5"');
  s+=L([[w,ry],[w+1.8,ry-2]],1.3,'#b0685e',' opacity=".75"')+L([[-w,ly],[-w-1.6,ly-1.2]],1.2,'#b0685e',' opacity=".55"');
  return s}
function freckles(n){var s='';[[-26,-30],[-21,-26],[-15,-31],[-28,-24],[-12,-26],[-19,-35],[26,-30],[21,-26],[15,-31],[28,-24],[12,-26],[19,-35],[-4,-37],[4,-36],[0,-34]].slice(0,n).forEach(function(p,i){s+=E(p[0],p[1],1.1+(i%3)*.15,.9,'#b97a5c',' opacity=".55"')});return s}
function torsoPath(S){var D=S.dim,sw=S.sw,tx=S.tx,sh_=S.shr,hy=D.hemY,wy=D.waistY,tc=.5+.5*S.tc,kw=sw/D.sw,ww=D.ww*tc,hw=D.hemW*tc,fr=D.tee,rb=D.rb*kw,bw=D.bw*kw;
  var segs=[],P0=[-11.4,-14];
  segs.push([[-13,-7],[-22,-3],[-30,6-sh_*.5]]);
  segs.push([[-sw+9,11-sh_],[-sw+2,18-sh_],[-sw,30-sh_]]);
  segs.push([[-sw-.3,40],[-rb-.3,46],[-rb,54]]);
  segs.push([[-rb-1.2,62],[-bw-1,69],[-bw,78]]);
  segs.push([[-bw+.4,90],[-ww-5.5,wy-24],[-ww,wy]]);
  if(fr)segs.push([[-ww-2,wy+26],[-hw+1.5,hy-58],[-hw,hy]]);else segs.push([[-ww-.8,wy+12],[-hw-2,hy-16],[-hw,hy]]);
  function X(p){return f(tx+p[0])+','+f(p[1])}function M(p){return f(tx-p[0])+','+f(p[1])}
  var d='M'+X(P0),i;for(i=0;i<segs.length;i++)d+=' C'+X(segs[i][0])+' '+X(segs[i][1])+' '+X(segs[i][2]);
  d+=' Q'+f(tx)+','+f(hy+(fr?7:3))+' '+M(segs[segs.length-1][2]);
  for(i=segs.length-1;i>=0;i--){var st=i?segs[i-1][2]:P0;d+=' C'+M(segs[i][1])+' '+M(segs[i][0])+' '+M(st)}
  return d+' Q'+f(tx)+',8 '+X(P0)+' Z'}
function torsoW(S,y){var D=S.dim,kw=S.sw/D.sw,tc=.5+.5*S.tc,K=[[30,S.sw],[54,D.rb*kw],[78,D.bw*kw],[D.waistY,D.ww*tc],[D.hemY,D.hemW*tc]],i;
  if(y<=K[0][0])return K[0][1];for(i=1;i<K.length;i++)if(y<=K[i][0]){var t=(y-K[i-1][0])/(K[i][0]-K[i-1][0]);t=t*t*(3-2*t);return K[i-1][1]+(K[i][1]-K[i-1][1])*t}return K[K.length-1][1]}
function crp(pts){var d='',n=pts.length,i;for(i=0;i<n-1;i++){var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||pts[i+1];
  d+=' C'+f(p1[0]+(p2[0]-p0[0])/6)+','+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+','+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+','+f(p2[1])}return d}
function mixc(a,b,t){function h(x){x=x.replace('#','');if(x.length===3)x=x[0]+x[0]+x[1]+x[1]+x[2]+x[2];return [parseInt(x.substr(0,2),16),parseInt(x.substr(2,2),16),parseInt(x.substr(4,2),16)]}
  var A=h(a),B=h(b),r=[0,1,2].map(function(i){return Math.round(A[i]+(B[i]-A[i])*t)});return '#'+r.map(function(v){return (v<16?'0':'')+v.toString(16)}).join('')}
function sideV(S){return S.p&&S.p.view==='side'}
function fp(d,col,op){return '<path d="'+d+'" fill="'+col+'"'+(op&&op<1?' opacity="'+op+'"':'')+'/>'}
function el(cx,cy,rx,ry,col,rot){return '<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+col+'"'+(rot?' transform="rotate('+rot+' '+f(cx)+' '+f(cy)+')"':'')+'/>'}
function strip(pf,y0,y1,lo,hi,col){var n=6,L=[],R=[],i,y;for(i=0;i<=n;i++){y=y0+(y1-y0)*i/n;L.push([lo*pf(y),y]);R.push([hi*pf(y),y])}
  return fp('M'+f(L[0][0])+','+f(L[0][1])+crp(L)+' L'+f(R[n][0])+','+f(R[n][1])+crp(R.slice().reverse())+'Z',col)}
function wrapClip(S,m,ov,ix){var ds=m.replace(/<defs>[\s\S]*?<\/defs>/g,'').match(/<path d="([^"]+)"/g)||[],d=(ds[ix||0]||'').replace('<path d="','').replace(/"$/,'');if(!d||!ov)return m;
  var id=S.uid+'lc'+(S.n=(S.n||0)+1);return m+'<clipPath id="'+id+'"><path d="'+d+'"/></clipPath><g clip-path="url(#'+id+')">'+ov+'</g>'}
function bustOpt(){return 'D'}
function bustFront(S,cx0,bw,fr){var c=S.c,hiT=c.topHi2,shT=c.topSh,o=bustOpt(),ov='',sp=14.5,k=fr?1:1;
  if(o==='A'){[-1,1].forEach(function(sd){var cx=cx0+sd*sp;ov+=el(cx,77,12.8,12,shT)+el(cx,72,12.8,12,mixc(c.top,hiT,.5))})}
  else if(o==='B'){[-1,1].forEach(function(sd){var xo=cx0+sd*(bw-3),xi=cx0+sd*9;ov+=fp('M'+f(xo)+',60 Q'+f(cx0+sd*(bw*.55))+',72 '+f(xi)+',94 Q'+f(cx0+sd*(bw*.5))+',80 '+f(xo)+',71Z',shT)})}
  else if(o==='C'){ov+=fp('M'+f(cx0-bw+2)+',70 Q'+f(cx0)+',44 '+f(cx0+bw-2)+',70 L'+f(cx0+bw-2)+',80 Q'+f(cx0)+',57 '+f(cx0-bw+2)+',80Z',hiT)+fp('M'+f(cx0-bw+2)+',92 Q'+f(cx0)+',108 '+f(cx0+bw-2)+',92 L'+f(cx0+bw-2)+',102 Q'+f(cx0)+',118 '+f(cx0-bw+2)+',102Z',shT)}
  return ov}
function bustSide(S,ap,fr){var c=S.c,hiT=c.topHi2,shT=c.topSh,o=bustOpt(),k=fr?.8:1,sh=fp('M'+f(ap+1)+',88 C'+f(ap-1)+',99 '+f(ap-9*k)+',107 17,112 L13,101 C'+f(ap-12)+',97 '+f(ap-16)+',93 '+f(ap-12)+',85Z',shT);
  if(o==='A')return el(ap-12,89,9.5*k,12.5*k,shT,-18)+el(ap-12,84,9.5*k,12.5*k,mixc(c.top,hiT,.5),-18);
  if(o==='B')return fp('M6,60 Q'+f((6+ap)/2)+',74 '+f(ap-4)+',92 Q'+f(ap-12)+',80 6,70Z',shT);
  if(o==='C')return fp('M7,58 Q'+f(ap*.6)+',62 '+f(ap-1)+',76 L'+f(ap-3)+',86 Q'+f(ap*.55)+',72 7,70Z',hiT)+fp('M'+f(ap-2)+',92 Q'+f(ap-9)+',104 16,110 L14,102 Q'+f(ap-14)+',96 '+f(ap-5)+',86Z',shT);
  return sh}
function LIT(S,m,kind,args){var c=S.c,u=S.uid,fl=sideV(S),D=S.dim,ov='',fr=S.ch.id==='friend';
  m=m.replace(new RegExp('<(path|ellipse)[^>]*filter="url\\(#'+u+'bl\\)"[^>]*/>','g'),'').replace(/ filter="url\(#[^"]*bl\)"/g,'');
  if(kind!=='torso'&&kind!=='torso_side'&&kind!=='neck')m=m.replace(/<path [^>]*fill="none"[^>]*\/>/g,'');/* no crease/cuff/highlight strokes */
  var hiP=c.pantsHi2,shP=c.pantsSh,sh2=c.pantsSh2,hiT=c.topHi2,shT=c.topSh,shS=c.skinSh||'#b98a76';
  /* ONE flat shadow shape on the shadow-side 35% of a limb (right; in profile the back) */
  function half(pf,y0,y1,col){return fl?strip(pf,y0,y1,-1.04,-.3,col):strip(pf,y0,y1,.3,1.04,col)}
  if(kind==='upper_leg'){var Ln=args[1]||D.UL,a=D.legA,b=D.legB;function pf(y){return b+(a-b)*Math.pow(Math.max(0,1-(y+12)/(Ln+16)),1.5)}
    return wrapClip(S,m,half(pf,-4,Ln+4,shP))}
  if(kind==='lower_leg'){var Lq=args[1]||D.LL,kw=D.kneeW,cw=D.calfW,hw=D.ankW,cy=Lq*.27,hb=Lq-(D.tee?26:15);function pf(y){return y<cy?kw+(cw-kw)*(y/cy):cw+(hw-cw)*Math.min(1,(y-cy)/(hb-cy))}
    ov=half(pf,-6,hb+4,shP)+(fl?fp('M'+f(-kw-2)+',-6 Q'+f(-kw+4)+',6 '+f(-1)+',-6 L'+f(-1)+',14 Q'+f(-kw+3)+',14 '+f(-kw-2)+',2Z',sh2):'');return wrapClip(S,m,ov)}
  if(kind==='thigh_sit'){var Ln=args[1]||52,sc=args[3]||1,kr=(D.legB+3.8)*sc,a=(D.legA-1)*sc;function pf(y){return kr+(a-kr)*Math.pow(Math.max(0,1-y/Ln),1.2)}
    return wrapClip(S,m,half(pf,-30,Ln+kr,shP))}
  if(kind==='upper_leg_side'){var Ln=args[1]||D.UL,b=D.legB;function pf(y){return b+(33-b)*Math.pow(Math.max(0,1-(y+14)/(Ln+18)),1.4)}
    ov=half(pf,-14,Ln+4,shP)+fp('M-34,22 Q-28,48 -3,44 L-3,34 Q-22,36 -30,20Z',sh2)+fp('M-7,'+f(Ln-14)+' Q-3,'+f(Ln-2)+' 8,'+f(Ln-14)+' L8,'+f(Ln-2)+' Q-3,'+f(Ln+6)+' -7,'+f(Ln-2)+'Z',shP);return wrapClip(S,m,ov)}
  if(kind==='pelvis'){var HW=D.hips+((args[1]||D.hs)-D.hs),bk=nF(S.p.back,0);
    ov=fp('M'+f(HW*.3)+',-70 L'+f(HW+8)+',-70 L'+f(HW+8)+',70 L'+f(HW*.3)+',70 C'+f(HW*.5)+',30 '+f(HW*.5)+',-20 '+f(HW*.3)+',-70Z',shP)
      +fp('M'+f(-HW-2)+',-30 C'+f(-HW-4)+',-12 '+f(-HW-2)+',8 '+f(-HW+5)+',28 C'+f(-HW+14)+',10 '+f(-HW+16)+',-12 '+f(-HW+14)+',-30Z',hiP)
      +(bk?fp('M'+f(-HW+2)+',38 Q'+f(-HW*.5)+',58 0,38 L0,48 Q'+f(-HW*.5)+',66 '+f(-HW+2)+',48Z',sh2)+fp('M0,38 Q'+f(HW*.5)+',58 '+f(HW-2)+',38 L'+f(HW-2)+',48 Q'+f(HW*.5)+',66 0,48Z',sh2):'');return wrapClip(S,m,ov)}
  if(kind==='pelvis_side'){ov=fp('M-18,-70 L-56,-70 L-56,70 L-14,70 C-26,44 -8,-30 -18,-70Z',shP)+el(-31,-8,8,18,hiP)+fp('M-40,22 C-38,40 -26,50 -8,52 L-8,44 C-24,40 -30,34 -32,20Z',sh2);return wrapClip(S,m,ov)}
  if(kind==='upper_arm'||kind==='forearm'){var sh=fr&&kind==='forearm'?shS:shT,Lq=kind==='upper_arm'?D.UA:D.FA,w=kind==='upper_arm'?(fr?18:15):(fr?10:11);
    ov=half(function(){return w},0,Lq+2,sh);return wrapClip(S,m,ov,fr&&kind==='upper_arm'?1:0)}
  if(kind==='neck'){var tx=S.tx;ov=fp('M'+f(tx-12)+',-52 L'+f(tx+12)+',-52 L'+f(tx+12)+',-36 Q'+f(tx)+',-24 '+f(tx-12)+',-36Z',shS);return wrapClip(S,m,ov)}
  if(kind==='torso'){var tx=S.tx,kw=S.sw/D.sw,bw=D.bw*kw,ax=bw*.47,tc=.5+.5*S.tc,wy=D.waistY,hy=D.hemY,back=nF(S.p.back,0),cxo=nF(S.p.turn,0)*30,x,yy,pp,ex='';
    if(!fr){for(x=-38;x<=38;x+=6.5){pp=[];for(yy=36;yy<=hy-4;yy+=14)pp.push([tx+x/D.sw*torsoW(S,yy)+nF(S.p.turn,0)*30*(1-Math.pow(x/D.sw,2)),yy]);
        ex+='<path d="M'+f(pp[0][0])+','+f(pp[0][1])+crp(pp)+'" fill="none" stroke="'+c.top2+'" stroke-width="1.1" opacity=".16"/>'}}
    else if(!back){var px=tx+12,py=92;ex+=L([[px,py],[px+7,py+7]],2,c.print)+L([[px+7,py],[px,py+7]],2,c.print)+L([[px+11,py+1],[px+18,py+8]],2,c.print)+L([[px+18,py+1],[px+11,py+8]],2,c.print)}
    /* shadow side: one shape (right 38% of the garment, follows the waist), bust: one darker cut shape under the bust line + one lighter crest shape */
    ov='<g transform="translate('+f(tx)+',0)">'+strip(function(y){return torsoW(S,y)},30,hy+2,.4,1.06,shT)+'</g>';
    if(!back)ov+=bustFront(S,tx+cxo,bw,fr);
    var i=m.lastIndexOf('<g clip-path');m=m.slice(0,m.indexOf('>',i)+1)+ex+ov+'</g>';return m}
  if(kind==='torso_side'){var ap=D.ap,wy=D.waistY,hy=D.hemY,k=fr?.8:1,ex='';
    ov=fp('M-48,-10 L-9,-10 C-8,40 -9,'+wy+' -11,'+(wy+14)+' L-13,'+hy+' L-48,'+hy+'Z',shT)+bustSide(S,ap,fr);
    var i=m.lastIndexOf('<g clip-path');m=m.slice(0,m.indexOf('>',i)+1)+ov+'</g>';return m}
  return m}
function fstate(st,CH){var D=CH.dim,p=st.pose,e=st.expr,hd=p.head||{},yaw=cF(hd.yaw||0,-1,1),a=yaw*PIF/2,ca=Math.cos(a),sa=Math.sin(a),sg=yaw<0?-1:1,as=Math.abs(sa),gz=st.gaze||{x:0,y:0,cam:0};
  var X={},k;for(k in EX0F)X[k]=nF(e[k],EX0F[k]);
  var S={ch:CH,c:CH.pal,dim:D,uid:st.uid||'f',e:e,X:X,p:p,yaw:yaw,ca:ca,sa:sa,sg:sg,as:as,key:st.key||1,mouth:st.mouth||0,t:st.t||0};
  S.fx=sa*(CH.g14.ex)*.62;
  S.gxu=cF(((gz.cam?-sa*.85:gz.x)||0)*3.4+X.gx*3.4,-4.6,4.6);S.gyu=cF(((gz.cam?0:gz.y)||0)*2.4+X.gy*2.4,-3,3.2);S.pitch=f(S.gyu*.6);
  S.eOpen=1-(1-cF(X.mo,0,1))*(1-cF(S.mouth,0,1));
  S.tc=Math.cos((p.turn||0)*PIF/2);S.sw=D.sw*(.42+.58*S.tc);S.tx=(p.turn||0)*13;S.shr=nF(p.sh,0);
  return S}
var EX0F={"open":1,"lo":0,"shut":0,"happy":0,"pup":1,"gx":0,"gy":0,"by":0,"bdL":0,"bdR":0,"btL":0,"btR":0,"mc":0,"mw":1,"mo":0,"ms":0,"mp":1,"mt":-1,"mg":-1,"blush":0,"sweat":0,"trap":0,"lt":0,"pale":0,"irs":1};
var faceDefs=function(u){return '<defs>'
 +'<linearGradient id="fSkW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f9e8d8"/><stop offset=".55" stop-color="#f2d8c3"/><stop offset="1" stop-color="#e6c3aa"/></linearGradient>'
 +'<linearGradient id="fSkF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6e8df"/><stop offset=".55" stop-color="#eedbd0"/><stop offset="1" stop-color="#dfc5b8"/></linearGradient>'
 +'<radialGradient id="gLight"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gShade"><stop offset="0" stop-color="#8a5a48" stop-opacity=".35"/><stop offset="1" stop-color="#8a5a48" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gBlush2"><stop offset="0" stop-color="#e49a88" stop-opacity=".13"/><stop offset=".6" stop-color="#e49a88" stop-opacity=".04"/><stop offset="1" stop-color="#e49a88" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gBlushP"><stop offset="0" stop-color="#e4767e" stop-opacity=".3"/><stop offset=".6" stop-color="#e4767e" stop-opacity=".1"/><stop offset="1" stop-color="#e4767e" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="fBlH"><stop offset="0" stop-color="#e8606c" stop-opacity=".62"/><stop offset=".6" stop-color="#e8606c" stop-opacity=".28"/><stop offset="1" stop-color="#e8606c" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gSmudge"><stop offset="0" stop-color="#3a2a48" stop-opacity=".3"/><stop offset=".6" stop-color="#3a2a48" stop-opacity=".16"/><stop offset="1" stop-color="#3a2a48" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gLidSh"><stop offset="0" stop-color="#c88a84" stop-opacity=".4"/><stop offset="1" stop-color="#c88a84" stop-opacity="0"/></radialGradient>'
 +'<radialGradient id="gBag"><stop offset="0" stop-color="#a98aa6" stop-opacity=".22"/><stop offset="1" stop-color="#a98aa6" stop-opacity="0"/></radialGradient>'
 +'<filter id="'+u+'s1" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="2.5" dy="4" stdDeviation="3" flood-color="#0b1020" flood-opacity=".38"/></filter>'
 +'<filter id="'+u+'s2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#0b1020" flood-opacity=".34"/></filter>'
 +'<filter id="s1" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="2.5" dy="4" stdDeviation="3" flood-color="#0b1020" flood-opacity=".38"/></filter>'
 +'<filter id="s2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#0b1020" flood-opacity=".34"/></filter>'
 +'<filter id="'+u+'cb" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="4"/></filter><filter id="'+u+'cb2" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="1.6"/></filter>'
 +'<filter id="'+u+'bl" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>'
 +'<filter id="'+u+'dk"><feComponentTransfer><feFuncR type="linear" slope=".8"/><feFuncG type="linear" slope=".8"/><feFuncB type="linear" slope=".84"/></feComponentTransfer></filter>'
 +'</defs>'};
var CHW={
 "id": "kristina",
 "o": {
  "top": "#8fb09a",
  "top2": "#6f9380",
  "neck": "round",
  "rot": 9,
  "torso": "M-12.5,-8 C-24,-6 -42,2 -54,12 C-62,18 -65,28 -64,46 C-64,80 -62,120 -60,172 L60,172 C62,120 64,88 64,56 C65,40 62,32 54,26 C42,12 24,-2 12.5,-8Z",
  "skin": "#f6e0cc",
  "eye": {
   "lid": 1.5,
   "up": 1.8,
   "gx": 0,
   "lw": 1.9,
   "glint": 1.7,
   "iris": "#5f9ad6"
  },
  "brow": "#6a4632",
  "bt": 1.7,
  "bl": 2.1,
  "br": 3.2,
  "nsx": 0.86,
  "nsy": 0.9,
  "fr": 3,
  "mouth": {
   "sm": 1.6,
   "smirk": 0.8,
   "lip": "#c85c64",
   "lip2": "#b24c56",
   "mw": 9.2,
   "full": 3,
   "part": 0.9
  }
 },
 "g14": {
  "sk": "M0,-92.5 C22.3,-92.5 39.5,-78.7 40.5,-50 C41.5,-31.7 37.6,-15.2 26,-6.5 C19.1,-2 12.5,2.5 0,2.5 C-12.5,2.5 -19.1,-2 -26,-6.5 C-37.6,-15.2 -41.5,-31.7 -40.5,-50 C-39.5,-78.7 -22.3,-92.5 0,-92.5Z",
  "ex": 41.3,
  "ed": 19
 },
 "g15": {
  "es": 1.14,
  "cu": 0,
  "ang": 0
 },
 "skGrad": "fSkW",
 "pal": {
  "skin": "#f6e0cc",
  "skin2": "#e9c9b2",
  "skinSh": "#d5ab92",
  "hair": "#34242b",
  "hair2": "#5a444e",
  "hair3": "#241a20",
  "gold": "#d6b45a",
  "top": "#8fb09a",
  "top2": "#6f9380",
  "topHi": "#a8c4b3",
  "collarIn": "#5f8470",
  "pants": "#363a4a",
  "pants2": "#272a38",
  "pantsHi": "#474c60",
  "shoe": "#ecebe6",
  "shoe2": "#c6c5bf",
  "sole": "#f7f2e4",
  "shoeAcc": "#8fb09a",
  "mouthIn": "#4a1c2a",
  "teeth": "#f6efe6",
  "tongue": "#d4666e",
  "shadow": "#0b1020",
  "pantsHi2": "#434960",
  "pantsSh": "#2a2e3e",
  "pantsSh2": "#212434",
  "topHi2": "#a1c0ad",
  "topSh": "#79a08b"
 },
 "dim": {
  "sw": 42,
  "shY": 27,
  "UA": 83,
  "FA": 77,
  "UL": 158,
  "LL": 156,
  "hipY": 214,
  "hemY": 170,
  "waistY": 122,
  "ww": 31,
  "hemW": 40,
  "ankleY": 528,
  "floor": 548,
  "neckY": -33,
  "sitDy": 118,
  "hs": 19,
  "ank": 26,
  "boot": 0,
  "tee": 0,
  "hips": 55,
  "wTop": 36,
  "legA": 36.5,
  "legB": 14.4,
  "calfW": 15.8,
  "ankW": 9.2,
  "kneeW": 14.2,
  "bw": 47.9,
  "rb": 40.8,
  "ap": 37.5
 },
 "expr": {
  "neutral": {
   "open": 1,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0,
   "bdL": 0,
   "bdR": 0,
   "btL": 0,
   "btR": 0,
   "mc": 0,
   "mw": 1,
   "mo": 0,
   "ms": 0,
   "mp": 1,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "deadpan": {
   "open": 0.82,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0,
   "bdL": 0,
   "bdR": 0,
   "btL": 0,
   "btR": 0,
   "mc": -0.55,
   "mw": 1,
   "mo": 0,
   "ms": -0.8,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "smile": {
   "open": 0.9,
   "lo": 0.4,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0.8,
   "bdL": 0,
   "bdR": 0,
   "btL": 0.6,
   "btR": 0.6,
   "mc": 0.85,
   "mw": 1.1,
   "mo": 0.14,
   "ms": -0.3,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0.25,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "surprised": {
   "open": 1.7,
   "lo": 1.4,
   "shut": 0,
   "happy": 0,
   "pup": 0.85,
   "gx": 0,
   "gy": 0,
   "by": 5,
   "bdL": 0,
   "bdR": 0,
   "btL": 1.5,
   "btR": 1.5,
   "mc": -0.2,
   "mw": 0.62,
   "mo": 0.55,
   "ms": -0.8,
   "mp": 0,
   "mt": 0,
   "mg": 0.3,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "annoyed": {
   "open": 0.62,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 0.95,
   "gx": 0,
   "gy": 0,
   "by": -2.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -3.2,
   "btR": -3.2,
   "mc": -0.65,
   "mw": 0.9,
   "mo": 0,
   "ms": -0.8,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "hate_stare": {
   "open": 0.45,
   "lo": -0.8,
   "shut": 0,
   "happy": 0,
   "pup": 0.8,
   "gx": 0,
   "gy": 0,
   "by": -3.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -4.6,
   "btR": -4.6,
   "mc": -0.7,
   "mw": 0.8,
   "mo": 0,
   "ms": -0.8,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "embarrassed": {
   "open": 0.9,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0.7,
   "gy": 0.7,
   "by": 1,
   "bdL": 0,
   "bdR": 0,
   "btL": 2.6,
   "btR": 2.6,
   "mc": 0.3,
   "mw": 0.9,
   "mo": 0.06,
   "ms": -0.4,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 1,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "laughing": {
   "open": 1,
   "lo": 0,
   "shut": 1,
   "happy": 1,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 2.2,
   "bdL": 0,
   "bdR": 0,
   "btL": 0.8,
   "btR": 0.8,
   "mc": 1,
   "mw": 1.12,
   "mo": 0.88,
   "ms": -0.6,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0.35,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "sad": {
   "open": 0.78,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0.8,
   "by": 0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": 4.6,
   "btR": 4.6,
   "mc": -0.7,
   "mw": 0.8,
   "mo": 0,
   "ms": -0.8,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "panic": {
   "open": 2.6,
   "lo": 3,
   "shut": 0,
   "happy": 0,
   "pup": 0.4,
   "gx": 0,
   "gy": 0,
   "by": 9,
   "bdL": 0,
   "bdR": 0,
   "btL": 7,
   "btR": 7,
   "mc": -1.1,
   "mw": 1,
   "mo": 0.62,
   "ms": 0,
   "mp": 0,
   "mt": 0,
   "mg": 0,
   "blush": 0,
   "sweat": 1,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "sidelong": {
   "open": 0.78,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 1,
   "gy": 0,
   "by": -0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -1,
   "btR": -1,
   "mc": -0.2,
   "mw": 1,
   "mo": 0,
   "ms": -0.4,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "sidelong_l": {
   "open": 0.78,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": -1,
   "gy": 0,
   "by": -0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -1,
   "btR": -1,
   "mc": -0.2,
   "mw": 1,
   "mo": 0,
   "ms": -0.4,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  }
 },
 "lipK": 1.3,
 "mwK": 1.42,
 "wideK": 0,
 "hair": {
  "front": "<g transform=\"scale(.95,1)\"><path d=\"M-49,-58 C-54,-96 -28,-110 0,-110 C28,-110 54,-96 49,-58 C34,-76 14,-86 0,-87 C-14,-86 -34,-76 -49,-58Z\" fill=\"#34242b\"/><path d=\"M-49,-60 C-51,-40 -52,-20 -55,0 C-50,-6 -44,-20 -42,-36 C-41,-48 -42,-58 -44,-66Z\" fill=\"#34242b\"/><path d=\"M49,-60 C51,-40 52,-20 55,0 C50,-6 44,-20 42,-36 C41,-48 42,-58 44,-66Z\" fill=\"#34242b\"/><path d=\"M0,-108 L0,-89\" stroke=\"#8a7078\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\".6\"/><path d=\"M-40,-92 L-18,-100 L-4,-100\" stroke=\"#5a444e\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\"0.55\"/><path d=\"M40,-92 L18,-100 L4,-100\" stroke=\"#5a444e\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\"0.55\"/><g filter=\"url(#s1)\"><g transform=\"rotate(-26 -33 -92)\"><rect x=\"-46\" y=\"-97\" width=\"26\" height=\"8\" rx=\"4\" fill=\"#d6b45a\"/><rect x=\"-43\" y=\"-95.4\" width=\"20\" height=\"2\" rx=\"1\" fill=\"#f3dc92\" opacity=\".8\"/></g></g></g>",
  "back": "<g transform=\"scale(.95,1)\"><path d=\"M-52,-62 C-58,-108 -28,-112 0,-112 C28,-112 58,-108 52,-62 C58,-30 56,0 60,26 C62,44 56,56 62,66 C50,70 42,58 36,50 L-36,50 C-42,58 -50,70 -62,66 C-56,56 -62,44 -60,26 C-56,0 -58,-30 -52,-62Z\" fill=\"#241a20\"/></g>",
  "ear": "<ellipse cx=\"-42.7\" cy=\"-37\" rx=\"2.2\" ry=\"2.2\" fill=\"#d6b45a\"/><ellipse cx=\"42.7\" cy=\"-37\" rx=\"2.2\" ry=\"2.2\" fill=\"#d6b45a\"/>"
 }
};
var CHF={
 "id": "friend",
 "o": {
  "lift": 25,
  "top": "#25222c",
  "top2": "#1c1a22",
  "neck": "w21",
  "rot": -7,
  "torso": "M-12.5,-8 C-24,2 -44,22 -58,40 C-64,46 -66,54 -64,66 C-64,94 -62,124 -60,172 L60,172 C62,124 64,92 64,60 C66,46 64,36 58,30 C44,12 24,-2 12.5,-8Z",
  "skin": "#ecd9cf",
  "eye": {
   "lid": 4.5,
   "up": 0.3,
   "gx": 3,
   "iris": "#2b1b15",
   "lw": 2.8,
   "bag": 1,
   "glint": 0.4
  },
  "eye2": {
   "lid": 5.3,
   "up": 0.3,
   "gx": 3,
   "iris": "#2b1b15",
   "lw": 2.8,
   "bag": 1,
   "glint": 0.4
  },
  "brow": "#16111a",
  "bt": 3.5,
  "bl": -0.4,
  "br": 3.4,
  "bo": 0,
  "nsx": 1,
  "nsy": 1,
  "mouth": {
   "sm": -0.2,
   "smirk": 1.2,
   "lip": "#6e2a4a",
   "lip2": "#5a2040",
   "mw": 7.8,
   "full": 3.4,
   "part": 0
  }
 },
 "g14": {
  "sk": "M0,-91 C23.6,-91 38,-75.2 38,-56 C38,-21.2 14,4 0,4 C-14,4 -38,-21.2 -38,-56 C-38,-75.2 -23.6,-91 0,-91Z",
  "ex": 37.5,
  "ed": 18.5
 },
 "g15": {
  "es": 1.06,
  "cu": 0,
  "ang": 1.6
 },
 "skGrad": "fSkF",
 "pal": {
  "skin": "#ecd9cf",
  "skin2": "#dcc4b7",
  "skinSh": "#c6a89b",
  "hair": "#17141d",
  "hair2": "#34303f",
  "hair3": "#100d15",
  "silv": "#cfd3de",
  "top": "#585668",
  "top2": "#434250",
  "topHi": "#6f6d82",
  "print": "#7a748a",
  "collarIn": "#4a4756",
  "pants": "#2e2d37",
  "pants2": "#212029",
  "pantsHi": "#3d3c4a",
  "shoe": "#1a1820",
  "shoe2": "#2c2933",
  "sole": "#0e0d12",
  "shoeAcc": "#4a4656",
  "mouthIn": "#3a1830",
  "teeth": "#eee8e2",
  "tongue": "#b05a6c",
  "shadow": "#0b1020",
  "pantsHi2": "#3b3a49",
  "pantsSh": "#24232d",
  "pantsSh2": "#1b1a23",
  "topHi2": "#6a687e",
  "topSh": "#43414f"
 },
 "dim": {
  "sw": 43,
  "shY": 28,
  "UA": 83,
  "FA": 77,
  "UL": 158,
  "LL": 156,
  "hipY": 214,
  "hemY": 236,
  "waistY": 124,
  "ww": 31,
  "hemW": 47.5,
  "ankleY": 528,
  "floor": 548,
  "neckY": -33,
  "sitDy": 118,
  "hs": 19,
  "ank": 27,
  "boot": 1,
  "tee": 1,
  "hips": 54.5,
  "wTop": 37,
  "legA": 36,
  "legB": 15.6,
  "calfW": 16.6,
  "ankW": 14,
  "kneeW": 15.4,
  "bw": 47.7,
  "rb": 41.8,
  "ap": 30.5
 },
 "expr": {
  "neutral": {
   "open": 1,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0,
   "bdL": 0,
   "bdR": 0,
   "btL": 0,
   "btR": 0,
   "mc": 0,
   "mw": 1,
   "mo": 0,
   "ms": 0,
   "mp": 1,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "deadpan": {
   "open": 0.92,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0,
   "bdL": 0,
   "bdR": 0,
   "btL": 0,
   "btR": 0,
   "mc": -0.4,
   "mw": 0.95,
   "mo": 0,
   "ms": -1,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "smile": {
   "open": 0.9,
   "lo": 0.3,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": 0,
   "btR": 0.8,
   "mc": 0.35,
   "mw": 1.05,
   "mo": 0,
   "ms": 0.9,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0.15,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "surprised": {
   "open": 1.55,
   "lo": 1.1,
   "shut": 0,
   "happy": 0,
   "pup": 0.9,
   "gx": 0,
   "gy": 0,
   "by": 6,
   "bdL": 0,
   "bdR": 0,
   "btL": 1,
   "btR": 1,
   "mc": -0.2,
   "mw": 0.6,
   "mo": 0.5,
   "ms": -1,
   "mp": 0,
   "mt": 0,
   "mg": 0.3,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "annoyed": {
   "open": 0.78,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 0.95,
   "gx": 0,
   "gy": 0,
   "by": -2.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -3,
   "btR": -3.4,
   "mc": -0.55,
   "mw": 0.9,
   "mo": 0,
   "ms": -1,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "hate_stare": {
   "open": 0.62,
   "lo": -1,
   "shut": 0,
   "happy": 0,
   "pup": 0.85,
   "gx": -1,
   "gy": 0,
   "by": -4,
   "bdL": 0,
   "bdR": 0,
   "btL": -5,
   "btR": -5.4,
   "mc": -0.35,
   "mw": 0.95,
   "mo": 0,
   "ms": -1.1,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "embarrassed": {
   "open": 0.95,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 1.2,
   "gy": 0.8,
   "by": 1.4,
   "bdL": 0,
   "bdR": 0,
   "btL": 2.4,
   "btR": 1.4,
   "mc": 0.25,
   "mw": 0.9,
   "mo": 0.05,
   "ms": -0.2,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 1,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "laughing": {
   "open": 1,
   "lo": 0,
   "shut": 1,
   "happy": 1,
   "pup": 1,
   "gx": 0,
   "gy": 0,
   "by": 2.6,
   "bdL": 0,
   "bdR": 0,
   "btL": 1,
   "btR": 1,
   "mc": 0.9,
   "mw": 1.1,
   "mo": 0.85,
   "ms": -0.2,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0.3,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "sad": {
   "open": 0.9,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 0,
   "gy": 0.9,
   "by": 0.4,
   "bdL": 0,
   "bdR": 0,
   "btL": 5,
   "btR": 4.4,
   "mc": -0.7,
   "mw": 0.8,
   "mo": 0,
   "ms": -1,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "panic": {
   "open": 1.85,
   "lo": 3.7,
   "shut": 0,
   "happy": 0,
   "pup": 0.55,
   "gx": 0,
   "gy": 0,
   "by": 6.5,
   "bdL": -1.5,
   "bdR": 3.5,
   "btL": 8,
   "btR": 10.5,
   "mc": 0,
   "mw": 1.25,
   "mo": 0.7,
   "ms": 0,
   "mp": 0,
   "mt": 0,
   "mg": 0,
   "blush": 0,
   "sweat": 2,
   "trap": 1,
   "lt": 0,
   "pale": 1.2,
   "irs": 0.8
  },
  "panic_soft": {
   "open": 1.75,
   "lo": 3.4,
   "shut": 0,
   "happy": 0,
   "pup": 0.6,
   "gx": 0,
   "gy": 0,
   "by": 6.5,
   "bdL": 0,
   "bdR": 0,
   "btL": 9,
   "btR": 9,
   "mc": 0,
   "mw": 1.1,
   "mo": 0.45,
   "ms": 0,
   "mp": 0,
   "mt": 0,
   "mg": 0,
   "blush": 0,
   "sweat": 1,
   "trap": 1,
   "lt": 0,
   "pale": 1,
   "irs": 0.86
  },
  "panic_hard": {
   "open": 2.1,
   "lo": 4.2,
   "shut": 0,
   "happy": 0,
   "pup": 0.42,
   "gx": 0,
   "gy": 0,
   "by": 7,
   "bdL": 0,
   "bdR": 4,
   "btL": 10,
   "btR": 11,
   "mc": 0,
   "mw": 1.3,
   "mo": 0.8,
   "ms": 0,
   "mp": 0,
   "mt": 0,
   "mg": 0,
   "blush": 0,
   "sweat": 2,
   "trap": 1,
   "lt": 1,
   "pale": 1.4,
   "irs": 0.72
  },
  "sidelong": {
   "open": 0.85,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": 1,
   "gy": 0,
   "by": -0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -1,
   "btR": -1,
   "mc": -0.3,
   "mw": 1,
   "mo": 0,
   "ms": -0.3,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  },
  "sidelong_l": {
   "open": 0.85,
   "lo": 0,
   "shut": 0,
   "happy": 0,
   "pup": 1,
   "gx": -1,
   "gy": 0,
   "by": -0.5,
   "bdL": 0,
   "bdR": 0,
   "btL": -1,
   "btR": -1,
   "mc": -0.3,
   "mw": 1,
   "mo": 0,
   "ms": -0.3,
   "mp": 0,
   "mt": -1,
   "mg": -1,
   "blush": 0,
   "sweat": 0,
   "trap": 0,
   "lt": 0,
   "pale": 0,
   "irs": 1
  }
 },
 "lipK": 1,
 "mwK": 1,
 "wideK": 0.3,
 "hair": {
  "front": "<path d=\"M-39.3,-43 L-39.9,-47.2 L-40.3,-51.6 L-40.4,-56 L-40.3,-58.5 L-40.1,-61 L-39.7,-63.5 L-39.1,-65.9 L-38.4,-68.2 L-37.6,-70.5 L-36.6,-72.7 L-35.5,-74.8 L-34.2,-76.9 L-32.8,-78.8 L-31.2,-80.7 L-29.5,-82.4 L-27.7,-84.1 L-25.8,-85.6 L-23.7,-87 L-21.5,-88.3 L-19.2,-89.5 L-16.7,-90.5 L-14.2,-91.3 L-11.6,-92.1 L-8.8,-92.6 L-6,-93.1 L-3,-93.3 L0,-93.4 L3,-93.3 L6,-93.1 L8.8,-92.6 L11.6,-92.1 L14.2,-91.3 L16.7,-90.5 L19.2,-89.5 L21.5,-88.3 L23.7,-87 L25.8,-85.6 L27.7,-84.1 L29.5,-82.4 L31.2,-80.7 L32.8,-78.8 L34.2,-76.9 L35.5,-74.8 L36.6,-72.7 L37.6,-70.5 L38.4,-68.2 L39.1,-65.9 L39.7,-63.5 L40.1,-61 L40.3,-58.5 L40.4,-56 L40.3,-51.6 L39.9,-47.2 L39.3,-43 L38.5,-38.9 L37.5,-35 L36.3,-31.2 L34.9,-27.5 L33.4,-24 L31.8,-20.6 L30,-17.4 L28.2,-14.4 L26.2,-11.5 L24.1,-8.9 L22,-6.4 L28.3,-26.3 L28.3,-26.3 L29.7,-29.6 L31,-33 L32.1,-36.5 L33,-40.2 L33.8,-44 L34.3,-47.9 L34.7,-51.9 L34.8,-56 L34.7,-58.2 L34.5,-60.3 C33,-67 31.1,-70.5 25.9,-71 Q0,-67.2 -25.9,-71 C-31.1,-70.5 -33,-67 -34.5,-60.3 L-34.5,-60.3 L-34.7,-58.2 L-34.8,-56 L-34.7,-51.9Z\" fill=\"#17141d\"/><path d=\"M-20.7,-92 L-4,-95\" stroke=\"#34303f\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\"0.4\"/><path d=\"M-29.4,-80 L-4,-77 L25.9,-82\" stroke=\"#34303f\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\"0.4\"/><defs><clipPath id=\"cc1\"><path d=\"M0,-91 C23.6,-91 38,-75.2 38,-56 C38,-21.2 14,4 0,4 C-14,4 -38,-21.2 -38,-56 C-38,-75.2 -23.6,-91 0,-91Z\"/></clipPath></defs><g clip-path=\"url(#cc1)\"><ellipse cx=\"-29\" cy=\"-29\" rx=\"5.2\" ry=\"3.04\" fill=\"url(#gBlushP)\" opacity=\".9\"/><ellipse cx=\"29\" cy=\"-29\" rx=\"5.2\" ry=\"3.04\" fill=\"url(#gBlushP)\" opacity=\".9\"/><ellipse cx=\"0\" cy=\"-26.8\" rx=\"4.4\" ry=\"3\" fill=\"url(#gBlushP)\" opacity=\".8\"/></g><path d=\"M-28,-46.8 Q-31.2,-47.4 -33.8,-50.6 Q-31,-45.6 -27.4,-45Z\" fill=\"#14101a\"/><path d=\"M28,-46.8 Q31.2,-47.4 33.8,-50.6 Q31,-45.6 27.4,-45Z\" fill=\"#14101a\"/>",
  "back": "<path d=\"M-28.9,-9.6 L-30.6,-12.8 L-32.2,-16.1 L-33.7,-19.6 L-35.1,-23.2 L-36.3,-27 L-37.4,-30.8 L-38.4,-34.7 L-39.2,-38.8 L-39.8,-42.9 L-40.3,-47.2 L-40.7,-51.5 L-40.8,-56 L-40.7,-58.6 L-40.5,-61.1 L-40.1,-63.5 L-39.5,-66 L-38.8,-68.3 L-38,-70.6 L-37,-72.9 L-35.8,-75 L-34.5,-77.1 L-33.1,-79.1 L-31.5,-80.9 L-29.8,-82.7 L-28,-84.4 L-26,-85.9 L-23.9,-87.4 L-21.7,-88.7 L-19.3,-89.8 L-16.9,-90.8 L-14.3,-91.7 L-11.7,-92.5 L-8.9,-93 L-6,-93.5 L-3.1,-93.7 L0,-93.8 L3.1,-93.7 L6,-93.5 L8.9,-93 L11.7,-92.5 L14.3,-91.7 L16.9,-90.8 L19.3,-89.8 L21.7,-88.7 L23.9,-87.4 L26,-85.9 L28,-84.4 L29.8,-82.7 L31.5,-80.9 L33.1,-79.1 L34.5,-77.1 L35.8,-75 L37,-72.9 L38,-70.6 L38.8,-68.3 L39.5,-66 L40.1,-63.5 L40.5,-61.1 L40.7,-58.6 L40.8,-56 L40.7,-51.5 L40.3,-47.2 L39.8,-42.9 L39.2,-38.8 L38.4,-34.7 L37.4,-30.8 L36.3,-27 L35.1,-23.2 L33.7,-19.6 L32.2,-16.1 L30.6,-12.8 L28.9,-9.6 C29.5,-1.6 28.5,9 27.9,12 Q27.5,16 22.9,16 L-22.9,8 Q-27.5,8 -27.9,4 C-28.5,1 -29.5,-1.6 -28.9,-9.6Z\" fill=\"#100d15\"/>",
  "ear": "<ellipse cx=\"-38.9\" cy=\"-37\" rx=\"2.1\" ry=\"2.1\" fill=\"#cfd3de\"/><ellipse cx=\"38.9\" cy=\"-37\" rx=\"2.1\" ry=\"2.1\" fill=\"#cfd3de\"/>"
 }
};
PF.skull=function(S){var CH=S.ch,g=CH.g14,g5=CH.g15,ex_=g.ex,SK=g.sk,ed=g.ed,q=ex_/40.8,cu=g5.cu,es=g5.es,sk=CH.o.skin,u=uid(),X=S.X,o='',b=CH.o,ca=S.ca,fx=S.fx;
  var sx=.9+.1*ca;
  o+='<g transform="scale('+f(sx)+',1)">';
  o+=E(-ex_,-44,5.2,8,sk)+E(ex_,-44,5.2,8,sk)+E(-ex_+.5,-43,2.5,4.4,CH.pal.skin2)+E(ex_-.5,-43,2.5,4.4,CH.pal.skin2);
  o+='<defs><clipPath id="'+u+'"><path d="'+SK+'"/></clipPath></defs>'+P(SK,'url(#'+CH.skGrad+')');
  o+='<g clip-path="url(#'+u+')">'+E(-16*q,-40,18,14,'url(#gLight)',' opacity=".35"')+E(-4,-80,26,12,'url(#gLight)',' opacity=".4"')
   +E(-23*q,-22,9,4,'url(#gBlush2)')+E(23*q,-22,9,4,'url(#gBlush2)')
   +'<g transform="rotate(-14 '+f(-24*q)+' '+(-33-cu)+')">'+E(-24*q,-33-cu,11,5.5,'url(#gLight)',' opacity="1"')+'</g>'
   +'<g transform="rotate(14 '+f(24*q)+' '+(-33-cu)+')">'+E(24*q,-33-cu,10,4.8,'url(#gLight)',' opacity=".5"')+'</g>'
   +'<g transform="rotate(-34 '+f(-30*q)+' '+(-20-cu)+')">'+E(-30*q,-20-cu,6,13,'url(#gShade)',' opacity=".5"')+'</g>'
   +'<g transform="rotate(34 '+f(30*q)+' '+(-20-cu)+')">'+E(30*q,-20-cu,6,13,'url(#gShade)',' opacity=".6"')+'</g>'
   +E(0,2.6,6,3,'url(#gLight)',' opacity=".5"')+E(0,-3.5,10,4,'url(#gShade)',' opacity=".3"');
  /* features, shifted/narrowed by the head turn, clipped by the skull */
  var cs=Math.max(.6,ca);
  o+='<g transform="translate('+f(fx)+','+(S.pitch)+') scale('+f(cs)+',1)">';
  if(X.blush>0)o+=E(-23*q,-23,12,6.5,'url(#fBlH)',' opacity="'+f(X.blush)+'"')+E(23*q,-23,12,6.5,'url(#fBlH)',' opacity="'+f(X.blush)+'"');
  if(X.pale>0)o+=E(-22*q,-18,12,8,'url(#gShade)',' opacity="'+f(.3*X.pale)+'"')+E(22*q,-18,12,8,'url(#gShade)',' opacity="'+f(.3*X.pale)+'"');
  var eyeBase=b.eye,eye2=b.eye2||b.eye,exg=S.gxu,eyg=S.gyu;
  function eo(bs){var r={};for(var k in bs)r[k]=bs[k];r.gx=(bs.gx||0)*0+(bs.gx||0)+exg;r.gy=(bs.gy||0)+eyg;return r}
  function eS(cx,e2){return '<g transform="translate('+f(cx)+',-45) scale('+es+') translate('+f(-cx)+',45)">'+eyeF(cx,-45,e2,X)+'</g>'}
  var lead=S.as>.15?S.sg:0;
  o+='<g transform="translate('+f(-ed)+',0) scale('+f(lead===1?1:(lead===-1?1:1))+',1) translate('+f(ed)+',0)">'+eS(-ed,eo(eyeBase))+'</g>'+eS(ed,eo(eye2));
  var ang=g5.ang||0,col=b.brow||'#4a3028';
  o+=browF(-ed,col,(b.bl||0)+X.by+X.bdL,b.bt||2.2,ang,X.btL)+browF(ed,col,(b.br||0)+X.by+X.bdR,b.bt||2.2,ang,X.btR);
  o+='<g transform="translate(0,-28) scale('+(b.nsx||1)+','+(b.nsy||1)+') translate(0,28)"><path d="M3,-42 C5,-36 6,-31 5,-27" stroke="#c9967e" stroke-width="2.2" fill="none" opacity=".12" stroke-linecap="round"/>'+E(0,-28.8,3.2,2,'#fff',' opacity=".42"')+E(-3.2,-26,1.2,.8,'#a87464',' opacity=".75"')+E(3.2,-26,1.2,.8,'#a87464',' opacity=".75"')+'</g>';
  if(b.fr)o+=freckles(b.fr);
  o+=mouthF(CH,X,S.eOpen,S.mouth);
  if(X.sweat>1)o+='<g transform="translate('+f(-ex_*.9)+',-30) scale(.8)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/><path d="M-1.5,-3 C-3,0 -3,2 -2,3" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/></g>';
  if(X.sweat>0)o+='<g transform="translate('+f(ex_*.86)+',-60)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/><path d="M-1.5,-3 C-3,0 -3,2 -2,3" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/></g>';
  o+='</g></g></g>';
  return o};
PF.neck=function(S){var c=S.c,tx=S.tx;
  return '<path d="M'+f(tx-10.8)+',-52 L'+f(tx+10.8)+',-52 C'+f(tx+10.8)+',-24 '+f(tx+11.6)+',-8 '+f(tx+17)+',-2 L'+f(tx+13)+',4 Q'+f(tx)+',9 '+f(tx-13)+',4 L'+f(tx-17)+',-2 C'+f(tx-11.6)+',-8 '+f(tx-10.8)+',-24 '+f(tx-10.8)+',-52 Z" fill="'+c.skin+'"/><path d="M'+f(tx-11)+',-30 L'+f(tx+11)+',-30 L'+f(tx+11.6)+',-14 Q'+f(tx)+',-7 '+f(tx-11.6)+',-14 Z" fill="'+c.skinSh+'" opacity=".55"/>'};
PF.torso=function(S){var c=S.c,tx=S.tx,u=S.uid,d=torsoPath(S),D=S.dim,hy=D.hemY,fr=S.ch.id==='friend',kx=S.key<0?-1:1,sw=S.sw,back=nF(S.p.back,0),tc=.5+.5*S.tc,wy=D.waistY,ww=D.ww*tc;S.torsoPath=d;
  var o='<defs><clipPath id="'+u+'tc"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.top+'"/>';
  o+='<g clip-path="url(#'+u+'tc)"><path d="M'+f(tx+kx*sw*.2)+',-6 C'+f(tx+kx*sw*.5)+',60 '+f(tx+kx*sw*.42)+',160 '+f(tx+kx*sw*.45)+',250 L'+f(tx+kx*100)+',250 L'+f(tx+kx*100)+',-6 Z" fill="'+c.top2+'" opacity=".38" filter="url(#'+u+'bl)"/>';
  o+='<path d="M'+f(tx-70)+','+(wy-8)+' Q'+f(tx)+','+(wy+1)+' '+f(tx+70)+','+(wy-8)+' L'+f(tx+70)+','+(wy+14)+' Q'+f(tx)+','+(wy+22)+' '+f(tx-70)+','+(wy+14)+'Z" fill="'+c.top2+'" opacity=".2"/>';
  o+='<path d="M'+f(tx-100)+','+(hy-14)+' Q'+f(tx)+','+(hy-9)+' '+f(tx+100)+','+(hy-14)+' L'+f(tx+100)+','+(hy+12)+' L'+f(tx-100)+','+(hy+12)+' Z" fill="'+c.top2+'" opacity="'+(fr?.5:.42)+'"/>';
  if(!back){var kw=S.sw/D.sw,bw=D.bw*kw,ax=bw*.47,K_=fr?.7:1,bo=fr?.2:.3,tn_=nF(S.p.turn,0),cxo=tn_*30;
    /* bust: soft crescent shadow under each side, a gentle fold below it, 2-3 horizontal tension folds from the side seam toward the apex */
    [-1,1].forEach(function(sd){var cx=tx+cxo+sd*ax*(1+(sd*tn_>0?-.18:.14)*Math.abs(tn_)*3);
      o+='<path d="M'+f(cx-sd*ax*.52)+',90 Q'+f(cx)+','+f(103+K_*2)+' '+f(cx+sd*(bw-ax)*1.02)+',90 Q'+f(cx+sd*(bw-ax)*.7)+','+f(95+K_*7)+' '+f(cx)+','+f(96+K_*9)+' Q'+f(cx-sd*ax*.4)+',95 '+f(cx-sd*ax*.52)+',90Z" fill="'+c.top2+'" opacity="'+f(bo+.12)+'" filter="url(#'+u+'bl)"/>';
      o+='<path d="M'+f(cx-sd*ax*.46)+','+f(92+K_)+' Q'+f(cx)+','+f(99+K_*3)+' '+f(cx+sd*(bw-ax)*.92)+','+f(90+K_)+'" fill="none" stroke="'+c.top2+'" stroke-width="2" stroke-linecap="round" opacity="'+f(.2+(fr?0:.06))+'"/>';
      [[70,0],[77,1],[84,2]].forEach(function(r){if(fr&&r[1]>1)return;var y=r[0],x1=tx+sd*(bw-1.5),x2=tx+sd*(ax+3+r[1]*2.4);
        o+='<path d="M'+f(x1)+','+f(y-1)+' Q'+f((x1+x2)/2)+','+f(y+2.4)+' '+f(x2)+','+f(y+1.4)+'" fill="none" stroke="'+c.top2+'" stroke-width="1.7" stroke-linecap="round" opacity="'+f(fr?.14:.2)+'"/>'});
      if(!fr)o+='<path d="M'+f(cx+sd*ax*.2)+',68 Q'+f(cx+sd*ax*.5)+',76 '+f(cx+sd*ax*.32)+',86" fill="none" stroke="'+c.topHi+'" stroke-width="2.6" stroke-linecap="round" opacity=".16" filter="url(#'+u+'bl)"/>'})}
  if(!fr){var x,yy,pp;for(x=-38;x<=38;x+=6.5){pp=[];for(yy=36;yy<=hy-4;yy+=14)pp.push([tx+x/D.sw*torsoW(S,yy)+nF(S.p.turn,0)*30*(1-Math.pow(x/D.sw,2)),yy]);
      o+='<path d="M'+f(pp[0][0])+','+f(pp[0][1])+crp(pp)+'" fill="none" stroke="'+c.top2+'" stroke-width="1.1" opacity=".2"/>'}
    o+='<path d="M'+f(tx-44)+','+(hy-12)+' Q'+f(tx)+','+(hy-5)+' '+f(tx+44)+','+(hy-12)+'" fill="none" stroke="'+c.topHi+'" stroke-width="2" opacity=".35"/>';
    if(back)o+=L([[tx,10],[tx,hy-6]],1.4,c.top2,' opacity=".3"')}
  else{o+='<path d="M'+f(tx-sw*.6)+',80 C'+f(tx-sw*.5)+',112 '+f(tx-sw*.44)+',160 '+f(tx-sw*.5)+',226" stroke="'+c.topHi+'" stroke-width="2.4" fill="none" opacity=".24"/><path d="M'+f(tx+16)+',84 C'+f(tx+22)+',116 '+f(tx+26)+',170 '+f(tx+28)+',228" stroke="'+c.top2+'" stroke-width="2" fill="none" opacity=".4"/>';
    /* half tuck / knot gather pulling the tee in at the waist */
    o+='<path d="M'+f(tx-ww-2)+','+(wy+2)+' Q'+f(tx-ww+9)+','+(wy+9)+' '+f(tx-ww+18)+','+(wy+26)+'" stroke="'+c.top2+'" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/><path d="M'+f(tx-ww-1)+','+(wy+12)+' Q'+f(tx-ww+8)+','+(wy+16)+' '+f(tx-ww+14)+','+(wy+36)+'" stroke="'+c.top2+'" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".42"/><path d="M'+f(tx-ww+2)+','+(wy+4)+' Q'+f(tx-ww+12)+','+(wy+12)+' '+f(tx-ww+19)+','+(wy+22)+'" stroke="'+c.topHi+'" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>';
    o+='<path d="M'+f(tx-70)+','+(hy-12)+' Q'+f(tx)+','+(hy-6)+' '+f(tx+70)+','+(hy-12)+' L'+f(tx+70)+','+(hy+14)+' L'+f(tx-70)+','+(hy+14)+'Z" fill="'+c.top2+'" opacity=".5"/>';
    if(!back){var px=tx+12,py=92;o+=L([[px,py],[px+7,py+7]],2,c.print)+L([[px+7,py],[px,py+7]],2,c.print)+L([[px+11,py+1],[px+18,py+8]],2,c.print)+L([[px+18,py+1],[px+11,py+8]],2,c.print)}}
  if(back)o+=E(tx-12,52,10,24,'#000',' opacity=".05"')+E(tx+12,52,10,24,'#000',' opacity=".05"');
  o+='</g>';return o};
PF.collar=function(S){var c=S.c,tx=S.tx,u=S.uid,back=nF(S.p.back,0);
  if(back)return '<path d="M'+f(tx-15)+',-8 Q'+f(tx)+',6 '+f(tx+15)+',-8" fill="none" stroke="'+(S.ch.id==='friend'?c.collarIn:c.top2)+'" stroke-width="4.4" stroke-linecap="round"/>';
  if(S.ch.id==='friend'){/* closed crew neck with a rib band; skin only inside the neck hole */
    var nk='M'+f(tx-14)+',-8 C'+f(tx-14)+',4 '+f(tx-9)+',13 '+f(tx)+',14 C'+f(tx+9)+',13 '+f(tx+14)+',4 '+f(tx+14)+',-8Z';
    return '<path d="'+nk+'" fill="'+c.skin+'"/><path d="M'+f(tx-15.4)+',-8 C'+f(tx-15.6)+',5 '+f(tx-10)+',15.4 '+f(tx)+',16 C'+f(tx+10)+',15.4 '+f(tx+15.6)+',5 '+f(tx+15.4)+',-8" fill="none" stroke="'+c.collarIn+'" stroke-width="3.8" stroke-linecap="round"/>'}
  return '<path d="M'+f(tx-22)+',-3 C'+f(tx-19)+',9 '+f(tx+19)+',9 '+f(tx+22)+',-3" fill="none" stroke="'+c.top2+'" stroke-width="5.6" stroke-linecap="round"/><path d="M'+f(tx-22)+',-5 C'+f(tx-18)+',6 '+f(tx+18)+',6 '+f(tx+22)+',-5" fill="none" stroke="'+c.topHi+'" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>'};
PF.choker=function(S){var c=S.c,tx=S.tx;if(S.ch.id!=='friend')return '';
  return '<path d="M'+f(tx-12.6)+',-14 Q'+f(tx)+',-8.4 '+f(tx+12.6)+',-14 L'+f(tx+12.8)+',-9.6 Q'+f(tx)+',-3.4 '+f(tx-12.8)+',-9.6Z" fill="#14111a"/>'};
PF.pendant=function(S){var tx=S.tx;if(S.ch.id!=='friend')return '';
  return '<path d="M'+f(tx-12)+',-6 C'+f(tx-8)+',8 '+f(tx-3)+',12 '+f(tx)+',14 C'+f(tx+3)+',12 '+f(tx+8)+',8 '+f(tx+12)+',-6" fill="none" stroke="#8d8aa0" stroke-width=".9" opacity=".8"/>'+E(tx,-5.4,3.8,3.8,'#14111a')+E(tx,-5.4,2.5,2.5,'none',' stroke="#8d8aa0" stroke-width=".8"')};
PF.upper_arm=function(S){var c=S.c,D=S.dim,fr=S.ch.id==='friend',UA=D.UA;
  if(!fr)return '<path d="'+capF(UA,17,13.4)+'" fill="'+c.top+'"/><path d="M-6.6,'+(UA-4)+' Q0,'+(UA+2)+' 6.6,'+(UA-4)+'" fill="none" stroke="'+c.top2+'" stroke-width="2.6" opacity=".5"/><path d="M-5.2,8 L-5.2,'+(UA-10)+'" stroke="'+c.topHi+'" stroke-width="2.4" opacity=".3" stroke-linecap="round"/>';
  return '<path d="'+capF(UA,15.4,12.6)+'" fill="'+c.skin+'"/><path d="M-16.5,6 C-16.5,-5 -9,-8.4 0,-8.4 C9,-8.4 16.5,-5 16.5,6 L19.6,42 Q0,48 -19.6,42 Z" fill="'+c.top+'"/><path d="M-19.2,40.6 Q0,46.6 19.2,40.6" fill="none" stroke="'+c.top2+'" stroke-width="3" opacity=".7"/><path d="M-11,4 L-13,34" stroke="'+c.topHi+'" stroke-width="2" opacity=".3" stroke-linecap="round"/>'};
PF.forearm=function(S){var c=S.c,D=S.dim,fr=S.ch.id==='friend',FA=D.FA;
  if(!fr)return '<path d="'+capF(FA,13.4,9.6)+'" fill="'+c.top+'"/><path d="M-4.8,'+(FA-3)+' Q0,'+(FA+2)+' 4.8,'+(FA-3)+'" fill="none" stroke="'+c.top2+'" stroke-width="3.4" stroke-linecap="round"/>';
  return '<path d="'+capF(FA,13,9.6)+'" fill="'+c.skin+'"/><path d="M-4,6 L-3.4,'+(FA-10)+'" stroke="'+c.skinSh+'" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>'};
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
PF.pelvis=function(S,hs){var c=S.c,D=S.dim,HW=D.hips+(hs-D.hs),wT=D.wTop,fr=D.tee,by=D.hemY-D.hipY;
  var d='M'+f(-wT)+',-70 C'+f(-wT-.5)+',-46 '+f(-HW-2.6)+',-32 '+f(-HW)+',2 C'+f(-HW+.4)+',22 '+f(-HW+1)+',36 '+f(-HW+4.5)+',47 Q0,66 '+f(HW-4.5)+',47 C'+f(HW-1)+',36 '+f(HW-.4)+',22 '+f(HW)+',2 C'+f(HW+2.6)+',-32 '+f(wT+.5)+',-46 '+f(wT)+',-70Z';
  var o='<path d="'+d+'" fill="'+c.pants+'"/>';
  if(!fr)o+='<path d="M'+f(-wT-.4)+','+(by+1)+' L'+f(wT+.4)+','+(by+1)+' L'+f(wT+.8)+','+(by+9)+' L'+f(-wT-.8)+','+(by+9)+'Z" fill="'+c.pants2+'"/><rect x="-4" y="'+(by+1)+'" width="8" height="8" rx="1.4" fill="#b99a54" opacity=".85"/>';
  if(nF(S.p.back,0)){[-1,1].forEach(function(sd){var cx=sd*HW*.46;o+=E(cx,14,HW*.5,26,c.pantsHi,' opacity=".2" filter="url(#'+S.uid+'bl)"')+'<path d="M'+f(cx-sd*HW*.42)+',36 Q'+f(cx)+',52 '+f(cx+sd*HW*.46)+',38" fill="none" stroke="'+c.pants2+'" stroke-width="3.2" stroke-linecap="round" opacity=".45" filter="url(#'+S.uid+'bl)"/>'});o+='<path d="M0,-4 Q-2,24 0,52" stroke="'+c.pants2+'" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"/>'}
  o+='<path d="M-1,28 Q0,44 1,58" stroke="'+c.pants2+'" stroke-width="2" fill="none" opacity=".5"/>';
  o+='<path d="M'+f(-HW+7)+',-8 C'+f(-HW+6)+',10 '+f(-HW+9)+',26 '+f(-HW+15)+',38" stroke="'+c.pantsHi+'" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/>';
  return o};
PF.upper_leg=function(S,Ln,sd){sd=sd||-1;Ln=Ln||S.dim.UL;var c=S.c,D=S.dim,a=D.legA,b=D.legB,ai=a*.78;
  function X(v){return f(sd*v)}
  return '<path d="M'+X(a)+',-12 C'+X(a+3.6)+','+f(Ln*.12)+' '+X(b+8)+','+f(Ln*.56)+' '+X(b)+','+f(Ln+4)+' Q0,'+f(Ln+10)+' '+X(-b)+','+f(Ln+4)+' C'+X(-b-7.5)+','+f(Ln*.62)+' '+X(-ai-3)+','+f(Ln*.2)+' '+X(-ai)+',-12 Z" fill="'+c.pants+'"/><path d="M'+X(-4.4)+','+f(Ln-12)+' Q'+X(1)+','+f(Ln-5)+' '+X(7)+','+f(Ln-11)+'" fill="none" stroke="'+c.pants2+'" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><path d="M'+X(a-6)+',8 C'+X(a-6)+','+f(Ln*.4)+' '+X(b+1)+','+f(Ln*.7)+' '+X(b-3)+','+f(Ln-6)+'" fill="none" stroke="'+c.pantsHi+'" stroke-width="3.4" opacity=".42" stroke-linecap="round"/><path d="M'+X(-ai+3)+',6 C'+X(-ai+2)+','+f(Ln*.35)+' '+X(-b-3)+','+f(Ln*.62)+' '+X(-b+1)+','+f(Ln-4)+'" fill="none" stroke="'+c.pants2+'" stroke-width="2.4" opacity=".3" stroke-linecap="round"/>'};
PF.lower_leg=function(S,Ln){Ln=Ln||S.dim.LL;var c=S.c,D=S.dim,fr=D.tee,hb=Ln-(fr?26:15),kw=D.kneeW,cw=D.calfW,hw=D.ankW,cy=Ln*.27;
  return '<path d="M'+(-kw)+',-8 C'+f(-kw-.4)+','+f(cy*.4)+' '+f(-cw-.2)+','+f(cy*.7)+' '+f(-cw)+','+f(cy)+' C'+f(-cw+.4)+','+f(Ln*.46)+' '+f(-hw-1.4)+','+f(hb-30)+' '+f(-hw)+','+f(hb)+' Q0,'+f(hb+7)+' '+f(hw)+','+f(hb)+' C'+f(hw+1.4)+','+f(hb-30)+' '+f(cw-.4)+','+f(Ln*.46)+' '+f(cw)+','+f(cy)+' C'+f(cw+.2)+','+f(cy*.7)+' '+f(kw+.4)+','+f(cy*.4)+' '+kw+',-8 Z" fill="'+c.pants+'"/><path d="'+'M'+(-hw)+','+f(hb-3)+' Q0,'+f(hb+4)+' '+hw+','+f(hb-3)+'" fill="none" stroke="'+c.pants2+'" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-'+(kw-4)+',8 C-'+(kw-4)+','+f(cy)+' -'+(cw-3)+','+f(cy+10)+' -'+(hw-1)+','+f(hb-8)+'" fill="none" stroke="'+c.pantsHi+'" stroke-width="3" opacity=".4" stroke-linecap="round"/>'};
PF.foot=function(S){var c=S.c,o='';
  if(S.ch.id==='friend'){/* ankle boot, chunky sole; ankle pivot at origin, toe toward +x, sole bottom y=21 */
    o+='<path d="M-26,13 C-29,18 -27,22 -20,22 L38,22 C45,22 46,15 42,12 L-20,10Z" fill="'+c.sole+'"/>';
    o+='<path d="M-19,-34 L10,-34 C12,-26 12,-14 15,-9 C20,-6 36,-5 41,4 C44,9 42,13 36,14 L-23,14 C-27,14 -27,8 -26,2 C-25,-10 -20,-20 -19,-34Z" fill="'+c.shoe+'"/>';
    o+='<path d="M-19,-34 L10,-34 L10,-28 L-19,-28Z" fill="'+c.shoe2+'"/><path d="M-26,8 C-8,10 20,10 42,8 C43,11 41,14 36,14 L-23,14 C-27,14 -27,11 -26,8Z" fill="'+c.shoe2+'" opacity=".55"/>';
    o+='<path d="M22,-4 C31,-5 40,-1 42,5 C44,10 40,13 33,14 L25,14 C21,8 20,1 22,-4Z" fill="'+c.shoe2+'"/>';
    var k;for(k=0;k<4;k++)o+='<path d="M'+f(-5+k*3.6)+','+f(-26+k*5.6)+' L'+f(7+k*1.4)+','+f(-27+k*5.6)+'" stroke="'+c.shoeAcc+'" stroke-width="2.2" stroke-linecap="round"/>';
    o+='<path d="M-20,-30 C-21,-14 -26,0 -26,8" stroke="#3a3744" stroke-width="1.6" fill="none" opacity=".6"/>';
    return o}
  /* low sneaker (same construction as vadik, slimmer, sage accent) */
  o+='<path d="M-20,19 C-6,22 20,22 34,17 C38,15 41,12 42,9 L36,12 C24,17 0,18 -20,16 Z" fill="'+c.shoe2+'"/>';
  o+='<path d="M-25,11 C-27,17 -24,21 -17,21 L22,21 C31,21 38,17 43,8 L40,7 C34,13 26,15 18,15 L-20,15 C-23,15 -25,13 -25,11 Z" fill="'+c.sole+'"/>';
  o+='<path d="M-24,13 C-27,3 -26,-9 -19,-15 C-14,-18 -6,-18 -1,-16 L6,-12 C14,-7 21,-5 30,-5 C39,-4 44,3 42,9 C41,13 35,15 26,15 L-20,15 C-22,15 -24,14 -24,13 Z" fill="'+c.shoe+'"/>';
  o+='<path d="M-24,9 C-10,11 15,11 41,8 C41,11 37,14 30,15 L-20,15 C-23,15 -24,12 -24,9 Z" fill="'+c.shoe2+'" opacity=".45"/>';
  o+='<path d="M21,-4 C30,-5 39,-1 42,5 C44,10 40,14 32,15 L24,15 C20,9 19,2 21,-4 Z" fill="#f4f4ef"/><path d="M21,-4 C19,2 20,9 24,15" fill="none" stroke="'+c.shoe2+'" stroke-width="1.5" stroke-linecap="round"/>';
  o+='<path d="M-24,11 C-27,3 -26,-9 -19,-15 L-16,-16 C-19,-6 -19,3 -17,11 Z" fill="'+c.shoeAcc+'"/>';
  o+='<path d="M-18,-14 C-13,-19 -5,-19 1,-15 C-4,-12 -12,-11 -18,-14 Z" fill="#5d6a64"/>';
  o+='<path d="M4,-12 C6,-24 13,-28 19,-25 C21,-19 19,-12 16,-7 L6,-8 Z" fill="'+c.sole+'"/>';
  var k2;for(k2=0;k2<3;k2++){var x=2+k2*6.5,y=-9+k2*2.6;o+='<path d="M'+f(x-2.5)+','+f(y+4)+' L'+f(x+3)+','+f(y-2.5)+'" stroke="'+c.shoeAcc+'" stroke-width="2.2" stroke-linecap="round"/>'}
  return o};
['upper_arm','forearm','upper_leg','lower_leg','pelvis','torso','neck'].forEach(function(n){var raw=PF[n];PF[n]=function(S){return LIT(S,raw.apply(this,arguments),n,arguments)}});


/* Original profile, rear, seated and side-on garment art (female 1.0.2). */
var PRO_SK="M0,-93 C22,-93 38,-80 39,-60 C39.5,-54 40,-50 41.5,-46 C43,-42 45.5,-38 47,-32 C48,-29 48.5,-27 46,-25.5 C44,-24.5 41,-24 40,-23 C41,-21 41.2,-18.5 39,-17.5 C38,-16.5 37,-15.5 37.5,-14.5 C39,-13 39,-10 37,-8.5 C35,-6.5 36,-3 33,-.5 C30,2 22,3.5 14,2 C4,0 -4,-6 -10,-14 C-26,-24 -40,-42 -40,-62 C-40,-82 -22,-93 0,-93Z";
function sh(m,k){return '<g filter="url(#s'+(k||1)+')">'+m+'</g>'}
PF.head_profile=function(S){var CH=S.ch,X=S.X,pal=CH.pal,fr=CH.id==='friend',o='',u=uid();
  var skin=CH.o.skin,e0=CH.o.eye,lid=(e0.lid||0)+(1-X.open)*5,e=S.eOpen,b=CH.o.brow;
  if(CH.id==='kristina')o+=P('M-40,-70 C-52,-100 -10,-106 12,-104 C30,-102 40,-88 38,-66 L-6,-60 C-8,-30 -14,10 -20,40 C-22,56 -26,62 -34,68 C-48,64 -52,40 -50,10 C-48,-20 -52,-50 -40,-70Z',pal.hair3);
  else o+=P('M-41,-70 C-52,-100 -10,-106 12,-104 C30,-102 40,-88 38,-66 L-6,-60 L-10,12 Q-26,24 -34,19 C-42,18 -46,12 -45,2 C-46,-20 -52,-50 -41,-70Z',pal.hair3);
  o+='<defs><clipPath id="'+u+'"><path d="'+PRO_SK+'"/></clipPath></defs>'+P(PRO_SK,'url(#'+CH.skGrad+')');
  o+='<g clip-path="url(#'+u+')">'+E(14,-30,12,10,'url(#gLight)',' opacity=".4"')+E(26,-24,10,5,'url(#gBlush2)')+E(-12,-30,16,28,'url(#gShade)',' opacity=".5"')+(X.blush>0?E(24,-24,11,6,'url(#fBlH)',' opacity="'+f(X.blush)+'"'):'')+'</g>';
  o+=E(-9,-40,5.6,9,skin)+E(-9.5,-40,2.8,5,pal.skin2);
  /* eye */
  var up=Math.max(0,lid);
  if(X.shut>=.6)o+=X.happy?'<path d="M14,-43 Q21,-50 29,-43" stroke="#2c1b1c" stroke-width="2.4" fill="none" stroke-linecap="round"/>':'<path d="M14,-45 Q22,-39 29,-44" stroke="#2c1b1c" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  else{var eh=cF(4.2-lid*.8+X.lo*.6,1,6);o+='<path d="M14,-44 C17,'+f(-44-eh)+' 25,'+f(-44-eh)+' 29,-43 C25,-40.5 18,-40.5 14,-44Z" fill="#f6efea"/>'+E(25+S.gxu*.5,-43.8+S.gyu*.5,Math.min(3.6,eh*.95),Math.min(3.6,eh*.95),e0.iris||'#5f9ad6')+E(25+S.gxu*.5,-43.8+S.gyu*.5,1.5*X.pup,1.5*X.pup,'#150d10')+E(24,-45,1,1,'#fff')+'<path d="M13.5,-44 C17,'+f(-44-eh-.6)+' 25,'+f(-44-eh-.6)+' 29.5,-43" stroke="#2c1b1c" stroke-width="'+(e0.lw||2)+'" fill="none" stroke-linecap="round"/>'}
  o+='<path d="M12,'+f(-55-(b.bl||0)*.3-X.by-X.bdR*.5+X.btR*.4)+' Q22,'+f(-61-(b.bl||0)*.3-X.by-X.btR*.2)+' 31,'+f(-55-X.by+X.btR*-.5)+'" stroke="'+(b||'#4a3028')+'" stroke-width="'+(CH.o.bt||2.2)*1.35+'" fill="none" stroke-linecap="round"/>';
  /* lips in profile */
  if(CH.id==='kristina'){
    var jaw=e*8.5,profile='M37,-17 Q40,-17.5 39,-15 Q37.6,-13.5 36.5,'+f(-14+jaw)+' Q34.8,'+f(-14+jaw)+' 35.8,-15 Z';
    o+='<g data-slot="mouth" data-open="'+f(e)+'">';
    if(e>.035)o+=P(profile,pal.mouthIn);
    o+='<path d="M36.8,-18 Q39.7,-17.3 38.3,-15.2" stroke="#96555d" stroke-width="1.25" stroke-linecap="round" fill="none"/>';
    o+='<path d="M38.3,-15.2 Q38,'+f(-12.8+jaw)+' 35.5,'+f(-14+jaw)+'" stroke="#ad686d" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>';
  }else{
  var lp=CH.o.mouth.lip,lp2=CH.o.mouth.lip2,sm=CH.o.mouth.sm+X.mc*2.4,Hh=e*13;
  o+=P('M39.2,-20.4 C41.4,-19.4 41.4,-16.6 39,-15.6 C38,-15.2 37.4,-14.8 36.4,-14.4 C37,-16 37.4,-18.4 36.6,-20.4Z',lp2);
  if(Hh>1.5){o+=P('M36.2,-14.4 L38.6,-15.2 L39,-15.6 L35,'+f(-14.2+Hh)+'Z',pal.mouthIn);
    o+=P('M36.4,-14.4 C39,-13 39.8,'+f(-11.5+Hh)+' 37,'+f(-9+Hh)+' C35,'+f(-8.5+Hh)+' 34.6,'+f(-11+Hh)+' 35,'+f(-14+Hh)+'Z',lp)}
  else o+=P('M36.4,-14.6 C39,-13.6 39.6,-10.6 37.2,-8.6 C35.4,-9.4 35.4,-12 36.4,-14.6Z',lp);
  o+='<path d="M33,-17.5 Q35,-15.5 36.4,-14.6" stroke="#b0685e" stroke-width="1.1" fill="none" opacity=".6" stroke-linecap="round"/>';
  }
  /* hair front */
  if(CH.id==='kristina'){o+=P('M-38,-62 C-46,-98 -8,-104 14,-102 C30,-100 41,-86 39.5,-66 C36,-76 28,-82 18,-82 C6,-82 -6,-72 -10,-52 C-12,-40 -14,-26 -12,-14 C-20,-24 -34,-40 -38,-62Z',pal.hair)+L([[-30,-92],[-6,-98],[20,-94]],2.2,pal.hair2,' opacity=".5"')+sh('<g transform="rotate(8 14 -96)"><rect x="3" y="-101" width="24" height="7.6" rx="3.8" fill="#d6b45a"/><rect x="6" y="-99.6" width="18" height="1.8" rx=".9" fill="#f3dc92" opacity=".8"/></g>',1)+E(-8,-37,2.2,2.2,'#d6b45a')}
  else{o+=P('M-40,-64 C-48,-98 -8,-104 16,-102 C34,-100 45,-86 42.5,-66 L42,-68.5 C34,-70.5 24,-69.5 14,-67.5 C2,-65 -6,-66 -12,-60 C-14,-40 -14,-20 -12,-8 C-24,-18 -38,-40 -40,-64Z',pal.hair)+L([[-28,-93],[-4,-97],[22,-94]],2.2,pal.hair2,' opacity=".45"')+E(-8.5,-37,2.1,2.1,pal.silv)+sh(E(-8.5,-37,2.1,2.1,pal.silv),1)}
  if(S.X.sweat>0)o+='<g transform="translate(-6,-76)"><path d="M0,-8 C5,-1 6,4 0,7 C-6,4 -5,-1 0,-8Z" fill="#bfe3f4"/></g>';
  return o};
PF.torso_side=function(S){var c=S.c,D=S.dim,hy=D.hemY,fr=D.tee,wy=D.waistY,ap=D.ap,fo,ba,u=S.uid;
  /* ribs +18.5 at y34; bust apex ap is the most forward point (K 37.5 = +19, F 30.5 = +12); waist cinched; lumbar arch; rear projects */
  fo=[[11,-14],[15.5,6],[18.5,34],[fr?21.5:22,50],[fr?25.5:27.5,63],[ap-2.6,74],[ap,82.5],[ap-2.8,91],[ap-(fr?8:9),98],[ap-(fr?13.5:15),104],[fr?16:17,109],[fr?12.5:12.5,wy-5],[11.5,wy]];
  ba=[[-10,-14],[-17,0],[-21.5,24],[-22.5,44],[-19.5,76],[-15,wy-16],[-12.5,wy]];
  if(fr){fo.push([14.5,wy+22],[19.5,wy+60],[23,hy-18],[22.5,hy]);ba.push([-16.5,wy+22],[-27,wy+56],[-37,hy-26],[-37,hy])}
  else{fo.push([14.5,wy+16],[18.5,wy+34],[20.5,hy-4],[20,hy]);ba.push([-15.5,wy+14],[-22,wy+32],[-27,hy-6],[-27,hy])}
  var lf=fo[fo.length-1],lb=ba[ba.length-1],d='M'+f(fo[0][0])+','+f(fo[0][1])+crp(fo)+' Q'+f((lf[0]+lb[0])/2)+','+f(hy+(fr?6:3))+' '+f(lb[0])+','+f(lb[1])+crp(ba.slice().reverse())+' Q0,-6 '+f(fo[0][0])+','+f(fo[0][1])+'Z';
  var o='<defs><clipPath id="'+u+'ts"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.top+'"/><g clip-path="url(#'+u+'ts)">';
  o+='<path d="M-10,-6 C-18,0 -21,20 -22,44 C-21,70 -18,96 -14,'+wy+' L-6,'+wy+' C-8,90 -10,40 -10,-6Z" fill="'+c.top2+'" opacity=".34"/>';
  /* soft diffuse shadow under the bust + a gentle fold + 2-3 horizontal tension folds (stretched knit); no highlights on the bust */
  o+='<ellipse cx="'+(ap-11)+'" cy="99" rx="'+(fr?11:16)+'" ry="'+(fr?5:7)+'" transform="rotate(-24 '+(ap-11)+' 99)" fill="'+c.top2+'" opacity="'+(fr?.26:.34)+'" filter="url(#'+u+'bl)"/>';
  o+='<path d="M'+(ap-3)+',88 Q'+(ap-9)+',96 '+(ap-13.5)+',101" fill="none" stroke="'+c.top2+'" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>';
  [[60,0],[68,1],[76,2]].forEach(function(r){if(fr&&r[1]>1)return;var y=r[0];o+='<path d="M6,'+(y-4)+' Q'+f((6+ap-3)/2)+','+(y+3)+' '+(ap-3.5-r[1]*1.2)+','+(y+4+r[1]*2)+'" fill="none" stroke="'+c.top2+'" stroke-width="1.7" stroke-linecap="round" opacity="'+(fr?.15:.2)+'"/>'});
  if(!fr)o+='<path d="M-20,'+(hy-8)+' Q0,'+(hy-3)+' 19,'+(hy-8)+'" fill="none" stroke="'+c.topHi+'" stroke-width="2" opacity=".32"/>';
  else o+='<path d="M-32,'+(hy-12)+' Q0,'+(hy-6)+' 23,'+(hy-12)+' L23,'+hy+' L-32,'+hy+'Z" fill="'+c.top2+'" opacity=".42"/><path d="M13,'+(wy+4)+' Q4,'+(wy+10)+' -8,'+(wy+20)+'" stroke="'+c.top2+'" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/><path d="M12,'+(wy+14)+' Q3,'+(wy+18)+' -6,'+(wy+34)+'" stroke="'+c.top2+'" stroke-width="2" fill="none" stroke-linecap="round" opacity=".4"/>'+L([[11,102],[16,108]],2,c.print)+L([[16,102],[11,108]],2,c.print);
  return o+'</g>'};
PF.upper_leg_side=function(S,Ln){Ln=Ln||S.dim.UL;var c=S.c,D=S.dim,b=D.legB,ab=33,af=27;
  return '<path d="M'+(-ab)+',-14 C'+f(-ab-.8)+','+f(Ln*.26)+' '+f(-b-3.6)+','+f(Ln*.7)+' '+f(-b)+','+f(Ln+4)+' Q0,'+f(Ln+10)+' '+f(b)+','+f(Ln+4)+' C'+f(b+3.4)+','+f(Ln*.7)+' '+f(af+.8)+','+f(Ln*.26)+' '+af+',-14 Z" fill="'+c.pants+'"/><path d="M-4.4,'+f(Ln-12)+' Q1,'+f(Ln-5)+' 7,'+f(Ln-11)+'" fill="none" stroke="'+c.pants2+'" stroke-width="2.2" stroke-linecap="round" opacity=".5"/><path d="M'+(-ab+1)+',26 Q'+(-ab+9)+',46 -2,38" fill="none" stroke="'+c.pants2+'" stroke-width="3.4" stroke-linecap="round" opacity=".38" filter="url(#'+S.uid+'bl)"/>'};
PF.pelvis_side=function(S){var c=S.c,pts=[[-16,-66],[-21,-50],[-31,-32],[-39,-8],[-39,14],[-34,34],[-22,48],[-6,53],[10,50],[20,40],[25.5,22],[26.5,0],[23,-30],[17,-52],[16,-66]];
  return '<path d="M'+f(pts[0][0])+','+f(pts[0][1])+crp(pts)+'Z" fill="'+c.pants+'"/><path d="M-26,-12 C-28,6 -26,24 -19,38" stroke="'+c.pantsHi+'" stroke-width="3" fill="none" opacity=".3" stroke-linecap="round"/>'};
PF.foot_back=function(S){var c=S.c,fr=S.ch.id==='friend',body=c.shoe,sole=c.sole,acc=fr?c.shoe2:c.shoeAcc;
  return '<path d="M-12.5,-16 L12.5,-16 C14.6,-2 15.8,10 15,17 Q15,21.4 11,21.4 L-11,21.4 Q-15,21.4 -15,17 C-15.8,10 -14.6,-2 -12.5,-16Z" fill="'+body+'"/><rect x="-15.6" y="16" width="31.2" height="5.8" rx="2.6" fill="'+sole+'"/><path d="M-6.4,-16 L6.4,-16 L5.4,3 Q0,5.4 -5.4,3Z" fill="'+acc+'"/><path d="M-9,8 Q0,11 9,8" fill="none" stroke="'+(fr?'#3a3744':c.shoe2)+'" stroke-width="1.6" opacity=".7"/>'};
PF.chair=function(S,h){h=h||216;var w='#8a6a4c',w2='#6b5039',w3='#4f3b2a',w4='#a3825f',w5='#c4a27c',y0=28;
  return '<ellipse cx="0" cy="'+(h+3)+'" rx="86" ry="9" fill="#0b1020" opacity=".4"/>'
   +'<rect x="-58" y="'+(y0+8)+'" width="7" height="'+(h-y0-12)+'" rx="2" fill="'+w3+'"/><rect x="51" y="'+(y0+8)+'" width="7" height="'+(h-y0-12)+'" rx="2" fill="'+w3+'"/>'
   +'<rect x="-64" y="-176" width="8" height="'+(y0+190)+'" rx="2.6" fill="'+w2+'"/><rect x="56" y="-176" width="8" height="'+(y0+190)+'" rx="2.6" fill="'+w2+'"/>'
   +'<rect x="-66" y="-184" width="132" height="16" rx="7" fill="'+w+'"/><rect x="-61" y="-182" width="122" height="3" rx="1.5" fill="'+w5+'" opacity=".6"/>'
   +'<rect x="-58" y="-138" width="116" height="9" rx="3" fill="'+w2+'"/><rect x="-58" y="-106" width="116" height="9" rx="3" fill="'+w2+'"/>'
   +'<path d="M-56,'+y0+' L56,'+y0+' L74,'+(y0+36)+' L-74,'+(y0+36)+'Z" fill="'+w4+'"/><path d="M-60,'+(y0+4)+' L60,'+(y0+4)+'" stroke="'+w5+'" stroke-width="2" opacity=".55"/>'
   +'<path d="M-74,'+(y0+36)+' L74,'+(y0+36)+' L74,'+(y0+50)+' Q74,'+(y0+53)+' 70,'+(y0+53)+' L-70,'+(y0+53)+' Q-74,'+(y0+53)+' -74,'+(y0+50)+'Z" fill="'+w+'"/>'
   +'<rect x="-72" y="'+(y0+48)+'" width="9" height="'+(h-y0-48)+'" rx="2.4" fill="'+w+'"/><rect x="63" y="'+(y0+48)+'" width="9" height="'+(h-y0-48)+'" rx="2.4" fill="'+w+'"/>'
   +'<rect x="-66" y="'+(h-60)+'" width="132" height="6" rx="2.4" fill="'+w2+'"/>'};
PF.chair34=function(S,h){h=h||216;var w='#8a6a4c',w2='#6b5039',w3='#4f3b2a',w4='#a3825f',w5='#c4a27c',th=Math.max(.2,nF(S.p.turn,.31))*PIF/2,cT=Math.cos(th),sT=Math.sin(th),y0=28,e=.2,o='';
  function Q(x,z,y){return [x*cT+z*sT,y+e*(z*cT-x*sT)]}
  function pl(pts,fill,ex){return '<path d="M'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' L')+'Z" fill="'+fill+'"'+(ex||'')+'/>'}
  var BL=Q(-54,-40,y0),BR=Q(54,-40,y0),FR=Q(54,48,y0),FL=Q(-54,48,y0),T=12;
  function leg(x,z,wd,col,top){var p=Q(x,z,top),q=Q(x,z,h);return '<rect x="'+f(p[0]-wd/2)+'" y="'+f(p[1])+'" width="'+wd+'" height="'+f(q[1]-p[1])+'" rx="2.2" fill="'+col+'"/>'}
  o+='<ellipse cx="'+f(14)+'" cy="'+f(h+5)+'" rx="96" ry="10" fill="#0b1020" opacity=".4"/>';
  o+=leg(54,-40,8,w3,y0)+leg(-54,-40,8,w3,y0);
  var tl=Q(-54,-40,y0-196),tr=Q(54,-40,y0-196);
  o+=pl([[BR[0]-4,BR[1]],[BR[0]+4,BR[1]],[tr[0]+4,tr[1]],[tr[0]-4,tr[1]]],w2)+pl([[BL[0]-4,BL[1]],[BL[0]+4,BL[1]],[tl[0]+4,tl[1]],[tl[0]-4,tl[1]]],w2);
  [[-120,-130],[-92,-102]].forEach(function(r){var a=Q(-54,-40,y0+r[0]+8),b=Q(54,-40,y0+r[0]+8);o+=pl([[a[0],a[1]],[b[0],b[1]],[b[0],b[1]+9],[a[0],a[1]+9]],w2)});
  o+=pl([[tl[0]-8,tl[1]-6],[tr[0]+6,tr[1]-6],[tr[0]+6,tr[1]+10],[tl[0]-8,tl[1]+10]],w);
  o+=leg(54,48,9,w3,y0+T)+pl([BL,BR,FR,FL],w4)+pl([[BL[0],BL[1]],[FL[0],FL[1]],[FL[0],FL[1]+T],[BL[0],BL[1]+T]],w2)+pl([FL,FR,[FR[0],FR[1]+T],[FL[0],FL[1]+T]],w);
  o+=leg(-54,48,9,w,y0+T);
  var a=Q(-54,48,h-62),b=Q(54,48,h-62);o+=pl([[a[0],a[1]],[b[0],b[1]],[b[0],b[1]+6],[a[0],a[1]+6]],w2);
  return o};
PF.thigh_sit=function(S,Ln,sd,sc,q3){Ln=Ln||52;sc=sc||1;var c=S.c,D=S.dim,a=(D.legA-1)*sc,kr=(D.legB+3.8)*sc,hs=nF((S.p.legs||{}).spread,D.hs),s=sd||-1,ai=Math.min(hs+1,a*.9),yt=-26;
  function X(v){return f(s*v)}
  var d;
  if(q3)d='M'+f(-a)+',0 A'+f(a)+','+f(a*.55)+' 0 0 1 '+f(a)+',0 C'+f(a*1.03)+','+f(Ln*.3)+' '+f(kr+5)+','+f(Ln*.62)+' '+f(kr)+','+f(Ln)+' A'+f(kr)+','+f(kr)+' 0 0 1 '+f(-kr)+','+f(Ln)+' C'+f(-kr-5)+','+f(Ln*.62)+' '+f(-a*1.03)+','+f(Ln*.3)+' '+f(-a)+',0Z';
  else d='M'+X(a)+','+f(yt+12)+' Q'+X(a)+','+f(yt)+' '+X(a-12)+','+f(yt)+' L'+X(-ai)+','+f(yt)+' C'+X(-ai)+','+f(Ln*.3)+' '+X(-kr-4)+','+f(Ln*.62)+' '+X(-kr)+','+f(Ln)+' A'+f(kr)+','+f(kr)+' 0 0 '+(s<0?1:0)+' '+X(kr)+','+f(Ln)+' C'+X(kr+5)+','+f(Ln*.62)+' '+X(a*1.03)+','+f(Ln*.3)+' '+X(a)+','+f(yt+12)+'Z';
  return '<path d="'+d+'" fill="'+c.pants+'"/>'};
function chairSide(S,hy){var y=hy+29,fl=S.dim.floor,w='#8a6a4c',w2='#6b5039',w3='#4f3b2a',w4='#a3825f';
  return '<rect x="-52" y="'+(y+8)+'" width="9" height="'+(fl-y-8)+'" rx="2.4" fill="'+w3+'"/><rect x="104" y="'+(y+8)+'" width="9" height="'+(fl-y-8)+'" rx="2.4" fill="'+w3+'"/>'
   +'<path d="M-50,'+(y+4)+' L-38,'+(y+4)+' L-44,'+(y-196)+' L-57,'+(y-196)+'Z" fill="'+w2+'"/><rect x="-60" y="'+(y-204)+'" width="20" height="16" rx="6" transform="rotate(-2 -50 '+(y-196)+')" fill="'+w+'"/>'
   +'<rect x="-48" y="'+(y-120)+'" width="8" height="40" rx="3" fill="'+w2+'"/>'
   +'<rect x="-56" y="'+y+'" width="172" height="11" rx="4" fill="'+w4+'"/><rect x="-56" y="'+(y+7)+'" width="172" height="4" rx="2" fill="'+w+'"/>'
   +'<rect x="-48" y="'+(y+11)+'" width="9" height="'+(fl-y-11)+'" rx="2.4" fill="'+w+'"/><rect x="100" y="'+(y+11)+'" width="9" height="'+(fl-y-11)+'" rx="2.4" fill="'+w+'"/>'
   +'<rect x="-44" y="'+(fl-66)+'" width="148" height="6" rx="2.4" fill="'+w2+'"/>'}
['torso_side','upper_leg_side','pelvis_side','thigh_sit'].forEach(function(n){var raw=PF[n];PF[n]=function(S){return LIT(S,raw.apply(this,arguments),n,arguments)}});
CHW.hair.rear="<g transform=\"scale(1,1)\"><ellipse cx=\"-41.3\" cy=\"-44\" rx=\"5.2\" ry=\"8\" fill=\"#f6e0cc\"/><ellipse cx=\"41.3\" cy=\"-44\" rx=\"5.2\" ry=\"8\" fill=\"#f6e0cc\"/><g transform=\"scale(.95,1)\"><path d=\"M-52,-62 C-58,-108 -28,-112 0,-112 C28,-112 58,-108 52,-62 C58,-30 56,0 60,26 C62,44 56,56 62,66 C50,70 42,58 36,50 L-36,50 C-42,58 -50,70 -62,66 C-56,56 -62,44 -60,26 C-56,0 -58,-30 -52,-62Z\" fill=\"#241a20\"/></g><path d=\"M0,-92.5 C22.3,-92.5 39.5,-78.7 40.5,-50 C41.5,-31.7 37.6,-15.2 26,-6.5 C19.1,-2 12.5,2.5 0,2.5 C-12.5,2.5 -19.1,-2 -26,-6.5 C-37.6,-15.2 -41.5,-31.7 -40.5,-50 C-39.5,-78.7 -22.3,-92.5 0,-92.5Z\" fill=\"#241a20\"/><path d=\"M0,-92 L0,-60\" stroke=\"#241a20\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\".55\"/><path d=\"M-30,-78 C-20,-90 4,-92 24,-84\" stroke=\"#5a444e\" stroke-width=\"3.6\" fill=\"none\" stroke-linecap=\"round\" opacity=\".5\"/><path d=\"M-34,-56 C-30,-66 -22,-72 -12,-76\" stroke=\"#5a444e\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".4\"/><g filter=\"url(#s1)\"><g transform=\"rotate(8 26 -66)\"><rect x=\"14\" y=\"-71\" width=\"24\" height=\"7.6\" rx=\"3.8\" fill=\"#d6b45a\"/><rect x=\"17\" y=\"-69.6\" width=\"18\" height=\"1.8\" rx=\".9\" fill=\"#f3dc92\" opacity=\".8\"/></g></g></g>";
CHF.hair.rear="<g transform=\"scale(1,1)\"><ellipse cx=\"-37.5\" cy=\"-44\" rx=\"5.2\" ry=\"8\" fill=\"#ecd9cf\"/><ellipse cx=\"37.5\" cy=\"-44\" rx=\"5.2\" ry=\"8\" fill=\"#ecd9cf\"/><path d=\"M-28.9,-9.6 L-30.6,-12.8 L-32.2,-16.1 L-33.7,-19.6 L-35.1,-23.2 L-36.3,-27 L-37.4,-30.8 L-38.4,-34.7 L-39.2,-38.8 L-39.8,-42.9 L-40.3,-47.2 L-40.7,-51.5 L-40.8,-56 L-40.7,-58.6 L-40.5,-61.1 L-40.1,-63.5 L-39.5,-66 L-38.8,-68.3 L-38,-70.6 L-37,-72.9 L-35.8,-75 L-34.5,-77.1 L-33.1,-79.1 L-31.5,-80.9 L-29.8,-82.7 L-28,-84.4 L-26,-85.9 L-23.9,-87.4 L-21.7,-88.7 L-19.3,-89.8 L-16.9,-90.8 L-14.3,-91.7 L-11.7,-92.5 L-8.9,-93 L-6,-93.5 L-3.1,-93.7 L0,-93.8 L3.1,-93.7 L6,-93.5 L8.9,-93 L11.7,-92.5 L14.3,-91.7 L16.9,-90.8 L19.3,-89.8 L21.7,-88.7 L23.9,-87.4 L26,-85.9 L28,-84.4 L29.8,-82.7 L31.5,-80.9 L33.1,-79.1 L34.5,-77.1 L35.8,-75 L37,-72.9 L38,-70.6 L38.8,-68.3 L39.5,-66 L40.1,-63.5 L40.5,-61.1 L40.7,-58.6 L40.8,-56 L40.7,-51.5 L40.3,-47.2 L39.8,-42.9 L39.2,-38.8 L38.4,-34.7 L37.4,-30.8 L36.3,-27 L35.1,-23.2 L33.7,-19.6 L32.2,-16.1 L30.6,-12.8 L28.9,-9.6 C29.5,-1.6 28.5,9 27.9,12 Q27.5,16 22.9,16 L-22.9,8 Q-27.5,8 -27.9,4 C-28.5,1 -29.5,-1.6 -28.9,-9.6Z\" fill=\"#100d15\"/><path d=\"M0,-91 C23.6,-91 38,-75.2 38,-56 C38,-21.2 14,4 0,4 C-14,4 -38,-21.2 -38,-56 C-38,-75.2 -23.6,-91 0,-91Z\" fill=\"#17141d\"/><path d=\"M0,-92 L0,-60\" stroke=\"#100d15\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\".55\"/><path d=\"M-30,-78 C-20,-90 4,-92 24,-84\" stroke=\"#34303f\" stroke-width=\"3.6\" fill=\"none\" stroke-linecap=\"round\" opacity=\".5\"/><path d=\"M-34,-56 C-30,-66 -22,-72 -12,-76\" stroke=\"#34303f\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".4\"/></g>";
var VIEW_POSES={
 "stand_3q": {
  "view": "front",
  "turn": 0.36,
  "back": 0,
  "face": 1,
  "lean": 0,
  "sh": -1.8224099473209625,
  "head": {
   "yaw": 0.4,
   "tilt": 2,
   "dx": 1.8224099473209625,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.5884865454890608,
    1.8034265103697025
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.7213706041478809,
    1.7844430734184424
   ],
   "bend": -1,
   "rot": 0
  }
 },
 "stand_side": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 1.2000000000000002,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.018983436951260025,
    1.8034265103697025
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.13288405865882016,
    1.7654596364671824
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.04745859237815006,
   "ny": 0,
   "fx": -0.04745859237815006,
   "fy": 0,
   "hipdy": 0,
   "nrot": 0,
   "frot": 0,
   "hrot": 0
  }
 },
 "back_view": {
  "view": "front",
  "turn": 0,
  "back": 1,
  "face": 1,
  "lean": 0,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 0,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.6834037302453609,
    1.8034265103697025
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.6834037302453609,
    1.8034265103697025
   ],
   "bend": -1,
   "rot": 0
  }
 },
 "sit_front": {
  "view": "front",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 0.2,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 0,
   "tilt": 2,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "sit",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.3891604575008305,
    1.8413933842722223
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.3891604575008305,
    1.8413933842722223
   ],
   "bend": -1,
   "rot": 0
  },
  "chair": true
 },
 "sit_3q": {
  "view": "front",
  "turn": 0.36,
  "back": 0,
  "face": 1,
  "lean": 0.25,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 0.4,
   "tilt": 2,
   "dx": 1.8224099473209625,
   "dy": 0
  },
  "legs": {
   "mode": "sit",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.24678468036638032,
    1.8603768212234824
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.3796687390252005,
    1.8034265103697025
   ],
   "bend": -1,
   "rot": 0
  },
  "chair": true
 },
 "sit_side": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.4000000000000004,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "sit",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.5315362346352807,
    1.6705424517108822
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.5884865454890608,
    1.6705424517108822
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 1.404774334393242,
   "ny": 0,
   "fx": 1.3098571496369418,
   "fy": 0,
   "hipdy": 1.499691519149542,
   "nrot": 0,
   "frot": 0,
   "hrot": 0
  },
  "chair": true
 },
 "sit_side_crossed": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "sit",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.6264534193915808,
    1.6705424517108822
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.8732380997579612,
    1.518674956100802
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 1.8413933842722223,
   "ny": -0.36068530207394045,
   "fx": 1.385790897441982,
   "fy": 0,
   "hipdy": 1.499691519149542,
   "nrot": 28,
   "frot": 0,
   "hrot": 0
  },
  "chair": true
 },
 "walk_contact": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.4745859237815006,
    1.6135921408571021
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.4366190498789806,
    1.7085093256134023
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.41763561292772056,
   "ny": 0,
   "fx": -0.3796687390252005,
   "fy": -0.17085093256134024,
   "hipdy": 0.0759337478050401,
   "nrot": -16,
   "frot": 34,
   "hrot": 3
  }
 },
 "walk_down": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.34170186512268047,
    1.6895258886621423
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.32271842817142044,
    1.7464761995159224
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.2562763988420103,
   "ny": 0,
   "fx": -0.34170186512268047,
   "fy": -0.3037349912201604,
   "hipdy": 0.14237577713445018,
   "nrot": 0,
   "frot": 40,
   "hrot": 1.5
  }
 },
 "walk_contact_b": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.4366190498789806,
    1.7085093256134023
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.4745859237815006,
    1.6135921408571021
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": -0.3796687390252005,
   "ny": -0.17085093256134024,
   "fx": 0.41763561292772056,
   "fy": 0,
   "hipdy": 0.0759337478050401,
   "nrot": 34,
   "frot": -16,
   "hrot": -3
  }
 },
 "walk_passing": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.4000000000000004,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.0759337478050401,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.09491718475630012,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.018983436951260025,
   "ny": 0,
   "fx": 0.13288405865882016,
   "fy": -0.6264534193915808,
   "hipdy": 0,
   "nrot": 0,
   "frot": 22,
   "hrot": 0
  }
 },
 "walk_f0": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.4745859237815006,
    1.6135921408571021
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.4366190498789806,
    1.7085093256134023
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.41763561292772056,
   "ny": 0,
   "fx": -0.3796687390252005,
   "fy": -0.17085093256134024,
   "hipdy": 0.0759337478050401,
   "nrot": -16,
   "frot": 34,
   "hrot": 3
  }
 },
 "walk_f1": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.6222222222222222,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.31076589379470115,
    1.6965567912366828
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.2917824568434411,
    1.7492885605457387
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.23940223266311253,
   "ny": 0,
   "fx": -0.3065473522499767,
   "fy": -0.32764005997359896,
   "hipdy": 0.13393869404500128,
   "nrot": 0,
   "frot": 38.666666666666664,
   "hrot": 1.3888888888888888
  }
 },
 "walk_f2": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.4000000000000004,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.0759337478050401,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.09491718475630012,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.02847515542689004,
   "ny": 0,
   "fx": 0.13288405865882016,
   "fy": -0.6264534193915808,
   "hipdy": 0.02847515542689004,
   "nrot": 0,
   "frot": 22,
   "hrot": 0
  }
 },
 "walk_f3": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.6222222222222222,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.3044380814776145,
    1.7492885605457387
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.34099877486522634,
    1.6965567912366828
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": -0.19124055002750837,
   "ny": 0,
   "fx": 0.27350211014963516,
   "fy": -0.39794908571900645,
   "hipdy": -0.006679357445813708,
   "nrot": 9.259259259259258,
   "frot": 3.4814814814814845,
   "hrot": -1.3888888888888888
  }
 },
 "walk_f4": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.64,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.4366190498789806,
    1.7085093256134023
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.4745859237815006,
    1.6135921408571021
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": -0.3796687390252005,
   "ny": -0.17085093256134024,
   "fx": 0.41763561292772056,
   "fy": 0,
   "hipdy": 0.0759337478050401,
   "nrot": 34,
   "frot": -16,
   "hrot": -3
  }
 },
 "walk_f5": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.6222222222222222,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    -0.2917824568434411,
    1.7492885605457387
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    0.31076589379470115,
    1.6965567912366828
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": -0.3065473522499767,
   "ny": -0.32764005997359896,
   "fx": 0.23940223266311253,
   "fy": 0,
   "hipdy": 0.13393869404500128,
   "nrot": 38.666666666666664,
   "frot": 0,
   "hrot": -1.3888888888888888
  }
 },
 "walk_f6": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.4000000000000004,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.09491718475630012,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.0759337478050401,
    1.7844430734184424
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.13288405865882016,
   "ny": -0.6264534193915808,
   "fx": 0.02847515542689004,
   "fy": 0,
   "hipdy": 0.02847515542689004,
   "nrot": 22,
   "frot": 0,
   "hrot": 0
  }
 },
 "walk_f7": {
  "view": "side",
  "turn": 0,
  "back": 0,
  "face": 1,
  "lean": 2.6222222222222222,
  "sh": -1.2149399648806416,
  "head": {
   "yaw": 1,
   "tilt": 1,
   "dx": 0,
   "dy": 0
  },
  "legs": {
   "mode": "stand",
   "spread": 0.04
  },
  "L": {
   "h": [
    0.34099877486522634,
    1.6965567912366828
   ],
   "bend": 1,
   "rot": 0
  },
  "R": {
   "h": [
    -0.3044380814776145,
    1.7492885605457387
   ],
   "bend": 1,
   "rot": 0
  },
  "gait": {
   "nx": 0.27350211014963516,
   "ny": -0.39794908571900645,
   "fx": -0.19124055002750837,
   "fy": 0,
   "hipdy": -0.006679357445813708,
   "nrot": 3.4814814814814845,
   "frot": 9.259259259259258,
   "hrot": 1.3888888888888888
  }
 }
};

['stand_3q','stand_side','back_view'].forEach(function(n){VIEW_POSES[n].L.relaxed=true;VIEW_POSES[n].R.relaxed=true});

/* Adapt the original part frames to the shared proto anchors. */
var KM=U.HEAD/(95*HSC);
function scoped(markup,prefix){return markup.replace(/\bid="([^"]+)"/g,'id="'+prefix+'$1"').replace(/url\(#([^)]+)\)/g,'url(#'+prefix+'$1)')}
function partState(G,CH,tag,st){
  UID=0;st=st||{};
  var S=fstate({pose:G.pose,expr:st.ex||CH.expr.neutral,mouth:st.mouth,uid:'pr'+G.uid+CH.id+tag},CH);
  S.dim=Object.assign({},CH.dim);S.sw=CH.dim.sw;S.tx=0;S.shr=0;S.tc=1;
  if(G.pose.turn){S.tc=Math.cos(G.pose.turn*PIF/2);S.tx=G.pose.turn*13}
  if(G.pose.legs.mode==='sit'){S.p=U.merge(G.pose,{sit:1});if(CH.id==='friend'&&G.pose.view!=='side')S.dim.hemY-=24}
  return S;
}
function headTf(G,CH){var hd=G.pose.head||{};return 'translate('+f(G.A.neck[0]+nF(hd.dx,0))+','+f(G.A.neck[1]+CH.dim.neckY*KM+nF(hd.dy,0))+') rotate('+f(nF(hd.tilt,0))+') scale('+(HSC*KM)+')'}
function bodyTf(G,CH){return 'translate(0,'+f(G.A.sh_R[1]-CH.dim.shY*KM)+') scale('+(G.shHalf/CH.dim.sw)+','+KM+')'}
function angle(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])*180/PIF-90}
function frame(at,rot,sx,sy){return 'translate('+f(at[0])+','+f(at[1])+') rotate('+f(rot)+') scale('+sx+','+(sy==null?sx:sy)+')'}
function makeLook(CH){var Pt={};
  Pt.hair_back=function(G){var S=partState(G,CH,'b');return scoped('<g transform="'+headTf(G,CH)+'"><g transform="scale('+f(.9+.1*S.ca)+',1)">'+CH.hair.back+'</g></g>',S.uid)};
  Pt.head=function(G,ch,st){var S=partState(G,CH,'h',st),sx=f(.9+.1*S.ca);
    return scoped(faceDefs(S.uid)+'<g transform="'+headTf(G,CH)+'">'+PF.skull(S)+'<g transform="translate('+f(S.fx*.3)+',0) scale('+sx+',1)">'+CH.hair.ear+CH.hair.front+'</g></g>',S.uid)};
  Pt.torso=function(G){var S=partState(G,CH,'t');return scoped('<g transform="'+bodyTf(G,CH)+'">'+PF.torso(S)+'</g>',S.uid)};
  Pt.neck=function(G){var S=partState(G,CH,'n');return scoped('<g transform="'+bodyTf(G,CH)+'">'+PF.neck(S)+PF.collar(S)+PF.choker(S)+PF.pendant(S)+'</g>',S.uid)};
  Pt.arms=function(G){var out='';['L','R'].forEach(function(n){
    var S=partState(G,CH,'a'+n),sh=G.A['sh_'+n],el=G.A['el_'+n],wr=G.A['wr_'+n],sp=G.pose[n]||{},dir=n==='L'?-1:1;
    S.dim.UA=Math.hypot(el[0]-sh[0],el[1]-sh[1])/KM;S.dim.FA=Math.hypot(wr[0]-el[0],wr[1]-el[1])/KM;
    var rot=angle(el,wr);if(!sp.hand&&sp.abs==null)rot*=.2;if(sp.abs!=null)rot=sp.abs;rot+=nF(sp.rot,0);
    var hand=(sp.hand==='grip'||sp.hand==='phone')?'grip':'relaxed';
    var m='<g transform="'+frame(el,angle(el,wr),KM)+'">'+PF.forearm(S)+'</g>'
      +'<g transform="'+frame(sh,angle(sh,el),KM)+'">'+PF.upper_arm(S)+'</g>'
      +'<g transform="'+frame(wr,rot,KM)+'">'+HF.PROTO.handPaint(PF.hand(S,-dir,hand),G.handTint,S.c)+'</g>';
    out+=scoped(m,S.uid);
  });return out};
  Pt.legs=function(G){var S=partState(G,CH,'p'),A=G.A,out=scoped('<g transform="'+frame(A.pelvis,0,KM)+'">'+PF.pelvis(S,CH.dim.hs)+'</g>',S.uid);
    ['L','R'].forEach(function(n){var S=partState(G,CH,'l'+n),dir=n==='L'?-1:1,hp=A['hip_'+n],kn=A['kn_'+n],an=A['an_'+n];
      var ul=Math.hypot(kn[0]-hp[0],kn[1]-hp[1])/KM,ll=Math.hypot(an[0]-kn[0],an[1]-kn[1])/KM;
      var sole=CH.id==='friend'?22:21;
      var m='<g transform="'+frame(hp,angle(hp,kn),KM)+'">'+PF.upper_leg(S,ul,dir)+'</g>'
        +'<g transform="'+frame(kn,angle(kn,an),KM)+'">'+PF.lower_leg(S,ll)+'</g>'
        +'<g transform="'+frame([an[0],an[1]+G.ankleH-sole*KM],dir*4,dir*KM,KM)+'">'+PF.foot(S)+'</g>';
      out+=scoped(m,S.uid);
    });return out};
  Pt=viewParts(CH,Pt);
  return {name:CH.id,handColor:function(){return CH.pal.skin},seatOffset:function(G){return G.pose.chair?(G.pose.view==='side'?29:28)*KM:.125*U.HEAD},headFrame:function(G){var k=HSC*KM,y=G.A.neck[1]+CH.dim.neckY*KM,top=CH.id==="friend"?-98:-112;return {box:[G.A.neck[0]-55*k,y+top*k,110*k,(2.5-top)*k],pivot:[G.A.neck[0],y]}},expr:CH.expr,poses:VIEW_POSES,whole:composeViews(CH,Pt),floor:contactFloor(CH),parts:Pt,handKind:paper.handKind,hand:paper.hand,
    fit:{faceWrist:.7,prop:{heads:{adult_m:6.35,adult_f:6.35,elder:6.1,child:4.8},sk:.66,armHang:.02,armStraight:true}}};
}
/* View-dependent composition still uses the shared proto anchors and IK. */
function viewParts(CH,Pt){
  var oldHead=Pt.head,oldHair=Pt.hair_back,oldTorso=Pt.torso,oldNeck=Pt.neck,oldLegs=Pt.legs;
  function side(G){return G.pose.view==='side'}
  function rear(G){return !!G.pose.back}
  function seated(G){return G.pose.legs.mode==='sit'}
  function bodyFrame(G){return 'translate('+f(G.A.neck[0])+','+f(G.A.sh_R[1]-CH.dim.shY*KM)+') scale('+KM+')'}
  Pt.hair_back=function(G,ch){return side(G)||rear(G)?'':oldHair(G,ch)};
  Pt.head=function(G,ch,st){
    if(!side(G)&&!rear(G))return oldHead(G,ch,st);
    var S=partState(G,CH,'h',st),hd=G.pose.head||{},tf=headTf(G,CH),m;
    if(side(G)){
      tf='translate('+f(G.A.neck[0]+nF(hd.dx,0)+4*KM)+','+f(G.A.neck[1]+CH.dim.neckY*KM+nF(hd.dy,0))+') rotate('+f(nF(hd.tilt,0))+') scale('+(HSC*KM)+')';
      m=PF.head_profile(S);
    }else m=CH.hair.rear;
    return scoped(faceDefs(S.uid)+'<g transform="'+tf+'">'+m+'</g>',S.uid);
  };
  Pt.torso=function(G,ch){if(!side(G))return oldTorso(G,ch);var S=partState(G,CH,'t');return scoped('<g transform="'+bodyFrame(G)+'">'+PF.torso_side(S)+'</g>',S.uid)};
  Pt.neck=function(G,ch){if(!side(G))return oldNeck(G,ch);var S=partState(G,CH,'n'),c=CH.pal;
    var m='<path d="M-10.4,-52 L10.4,-52 L11.8,2 Q0,8 -11.8,2Z" fill="'+c.skin+'"/>';
    if(CH.id==='friend')m+='<path d="M-10,-14 Q0,-9 10,-14 L10.4,-9.6 Q0,-4.4 -10.4,-9.6Z" fill="#14111a"/>'+E(1,-2,3,3,'#14111a');
    return scoped('<g transform="'+bodyFrame(G)+'">'+m+'</g>',S.uid);
  };
  Pt.arm=function(G,ch,n){var S=partState(G,CH,'a'+n),sh=G.A['sh_'+n],el=G.A['el_'+n],wr=G.A['wr_'+n],sp=G.pose[n]||{},dir=n==='L'?-1:1;
    S.dim.UA=Math.hypot(el[0]-sh[0],el[1]-sh[1])/KM;S.dim.FA=Math.hypot(wr[0]-el[0],wr[1]-el[1])/KM;
    var rot=angle(el,wr);if(!sp.hand&&sp.abs==null)rot*=.2;if(sp.abs!=null)rot=sp.abs;rot+=nF(sp.rot,0);
    var m='<g transform="'+frame(el,angle(el,wr),KM)+'">'+PF.forearm(S)+'</g>'
      +'<g transform="'+frame(sh,angle(sh,el),KM)+'">'+PF.upper_arm(S)+'</g>'
      +'<g transform="'+frame(wr,rot,KM)+'">'+HF.PROTO.handPaint(PF.hand(S,-dir,sp.hand==='grip'||sp.hand==='phone'?'grip':'relaxed'),G.handTint,S.c)+'</g>';
    if(side(G)&&n==='L')m=darkPart(m);
    return scoped(m,S.uid);
  };
  Pt.arms=function(G,ch){return Pt.arm(G,ch,'L')+Pt.arm(G,ch,'R')};
  Pt.chair=function(G){if(!G.pose.chair||!seated(G))return '';var S=partState(G,CH,'c'),m;
    S.dim.floor=G.A.floor_y/KM;
    if(side(G))m='<g transform="scale('+KM+')">'+chairSide(S,G.A.pelvis[1]/KM)+'</g>';
    else m='<g transform="'+frame(G.A.pelvis,0,KM)+'">'+(G.pose.turn?PF.chair34:PF.chair)(S,(G.A.floor_y-G.A.pelvis[1])/KM)+'</g>';
    return scoped(m,S.uid);
  };
  Pt.legs=function(G,ch){
    if(!side(G)&&!rear(G)&&!seated(G)&&!G.pose.turn)return oldLegs(G,ch);
    var A=G.A,S=partState(G,CH,'p'),isSide=side(G),sit=seated(G),q3=sit&&!!G.pose.turn;
    var pelvis=isSide?PF.pelvis_side(S):PF.pelvis(S,CH.dim.hs);
    if(sit)pelvis='<clipPath id="'+S.uid+'seat"><rect x="-100" y="-100" width="200" height="'+(isSide?130:84)+'"/></clipPath><g clip-path="url(#'+S.uid+'seat)">'+pelvis+'</g>';
    pelvis=scoped('<g transform="'+frame(A.pelvis,0,KM)+'">'+pelvis+'</g>',S.uid);
    function leg(n){var S=partState(G,CH,'l'+n),dir=n==='L'?-1:1,hp=A['hip_'+n],kn=A['kn_'+n],an=A['an_'+n];
      var ul=Math.hypot(kn[0]-hp[0],kn[1]-hp[1])/KM,ll=Math.hypot(an[0]-kn[0],an[1]-kn[1])/KM;
      var thigh=isSide?PF.upper_leg_side(S,ul):sit?PF.thigh_sit(S,ul+4,dir,q3?(n==='L'?1.05:.86):1,q3):PF.upper_leg(S,ul,dir);
      var sole=CH.id==='friend'?22:21,foot=rear(G)?PF.foot_back(S):PF.foot(S),gt=G.pose.gait||{};
      var rot=isSide?nF(gt[n==='R'?'nrot':'frot'],0):dir*(sit?13:4),sx=isSide||rear(G)?KM:dir*KM;
      var m='<g transform="'+frame(hp,angle(hp,kn),KM)+'">'+thigh+'</g>'
        +'<g transform="'+frame(kn,angle(kn,an),KM)+'">'+PF.lower_leg(S,ll)+'</g>'
        +'<g transform="'+frame([an[0],an[1]+G.ankleH-sole*KM],rot,sx,KM)+'">'+foot+'</g>';
      if(isSide&&n==='L')m=darkPart(m);
      return scoped(m,S.uid);
    }
    if(isSide)return leg('L')+pelvis+leg('R');
    return pelvis+(q3?leg('R')+leg('L'):leg('L')+leg('R'));
  };
  return Pt;
}
function darkPart(m){return '<defs><filter id="far"><feComponentTransfer><feFuncR type="linear" slope=".8"/><feFuncG type="linear" slope=".8"/><feFuncB type="linear" slope=".84"/></feComponentTransfer></filter></defs><g filter="url(#far)">'+m+'</g>'}
function composeViews(CH,Pt){return function(G,ch,st){
  var face=G.pose.view==='side'?nF(G.pose.face,1):1;
  if(face<0){G=JSON.parse(JSON.stringify(G));for(var a in G.A)if(Array.isArray(G.A[a]))G.A[a][0]*=-1;G.pose.face=1}
  var upper='rotate('+f(G.lean)+' 0 '+f(G.A.pelvis[1])+')',out;
  if(G.pose.view==='side')out=Pt.chair(G)+Pt.legs(G,ch)+'<g transform="'+upper+'">'+Pt.arm(G,ch,'L')+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.arm(G,ch,'R')+Pt.head(G,ch,st)+'</g>';
  else if(G.pose.back)out=Pt.legs(G,ch)+'<g transform="'+upper+'">'+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.arms(G,ch)+Pt.head(G,ch,st)+'</g>';
  else out=Pt.chair(G)+'<g transform="'+upper+'">'+Pt.hair_back(G,ch)+'</g>'+Pt.legs(G,ch)+'<g transform="'+upper+'">'+Pt.torso(G,ch)+Pt.neck(G,ch)+Pt.head(G,ch,st)+Pt.arms(G,ch)+'</g>';
  return face<0?'<g transform="scale(-1,1)">'+out+'</g>':out;
}}

/* Contact uses the sole outline as the feet rotate in profile (the ankle alone is not the floor). */
function contactFloor(CH){return function(G){
  if(G.pose.view!=='side')return Math.max(G.A.ft_L[1],G.A.ft_R[1]);
  var sole=CH.id==='friend'?22:21,points=CH.id==='friend'?[[-27,18],[-20,22],[38,22],[45,18]]:[[-25,13],[-20,21],[22,21],[34,17],[43,8]],gt=G.pose.gait||{};
  return Math.max.apply(null,['L','R'].map(function(n){var rot=nF(gt[n==='R'?'nrot':'frot'],0)*PIF/180;
    var bottom=Math.max.apply(null,points.map(function(p){return p[0]*Math.sin(rot)+p[1]*Math.cos(rot)}));
    return G.A['an_'+n][1]+G.ankleH+(bottom-sole)*KM;
  }));
}}
// Shared source-body primitives used by Mama; head/identity renderers remain private.
HF.PROTO.femaleBody={upperLeg:PF.upper_leg,lowerLeg:PF.lower_leg,upperLegSide:PF.upper_leg_side,thighSit:PF.thigh_sit,pelvis:PF.pelvis,pelvisSide:PF.pelvis_side,chair:PF.chair,chair34:PF.chair34,chairSide:chairSide};
HF.LOOKS.kristina=makeLook(CHW);
HF.LOOKS.friend=makeLook(CHF);
})();

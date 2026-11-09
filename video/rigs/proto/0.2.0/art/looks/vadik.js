/* art/looks/vadik.js - the "vadik" look: the hand-drawn Vadik head, face, glasses and hair, mounted on the proto skeleton.
   Everything here is appearance. Head parts are the Vadik 1.3.0 drawing code (head frame: skull top -122, centre -58, half width 56)
   scaled onto the proto head; the body retains Vadik sleeves, torso, lanyard and sneakers on the shared skeleton.
   Look parameters (character data): pal{} palette overrides, v{} head variants (hw fh ch jw nx ny my es lid bl bw cheek earS th g{lw lh rx sw col}).
   Expression presets are the Vadik ones (neutral_anxious, wince, ...) and use the extra channels shut mt mg big sweat gl gr slide wob lk. */
(function(){
var HF=window.HF=window.HF||{};HF.LOOKS=HF.LOOKS||{};
var U=HF.PROTO.util,f=U.f,cl=U.cl,nz=U.nz,PI=U.PI,paper=HF.LOOKS.paper;
var PAL={skin:"#e2bd98",skin2:"#d4aa85",skinSh:"#c4977a",hair:"#a7774c",hair2:"#8c603a",hair3:"#b88a5a",
  tee:"#8d9299",tee2:"#737a83",lan:"#a5492f",badge:"#efe8d6",badge2:"#b4c3d1",frame:"#242a3a",lens:"#e8f3f8",brow:"#6d4b31",lid:"#4a3326",
  collarIn:"#5d636c",pants:"#5d5b66",pants2:"#4a4853",shoe:"#dfe0dc",shoe2:"#b9bcbc",sole:"#f1ead8",shoeAcc:"#c4673a",nose:"#d9a682",noseSh:"#c18b6a",noseHi:"#eccaa6",nostril:"#99614b",eyeW:"#f5f2ea",pupil:"#1e1c22",mouth:"#8c4b3e",mouthIn:"#5a2b2a",cheek:"#d9907a"};
var V0={hw:1,fh:0,ch:0,jw:1,nx:1,ny:1,my:0,es:1,lid:0,bw:6.5,bl:17,bdy:0,bags:0,stub:0,earS:1,th:1,fringe:0,cheek:0.28,st5:0,patch:0,hollow:0,burns:0,beard:0,goat:0,mous:0,shave:0,mess:0,
  g:{lw:41,lh:29,rx:9,sw:2.4,col:null}};
function mv(o){var r=JSON.parse(JSON.stringify(V0)),k;if(o)for(k in o){if(k==="g")for(var j in o.g)r.g[j]=o.g[j];else r[k]=o[k]}return r}
var DIM={hw:56,eyeY:-62},SEED=7;
var R={seed:SEED};
var P={};
function hash(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
var TUFTS=[];(function(){var n=6,i;for(i=0;i<n;i++){var u=(i+0.5)/n,x=-34+u*68+(hash(SEED*3.1+i)-0.5)*8,k=Math.abs(x)/34;
  TUFTS.push({x:x,y:-117+Math.pow(Math.abs(x)/56,2)*34+2,h:30+hash(SEED*5.3+i)*20-k*8,w:10.5+hash(SEED*7.7+i)*4.5,lean:(x/34)*13+(hash(SEED*9.1+i)-0.5)*9,alt:hash(SEED*2.3+i)>0.5,k:0.6+hash(SEED*4.4+i)*0.8})}})();
P.tuft=function(S,i){var T=S.tufts[i],th=S.v.th;T={w:T.w,h:T.h*th,lean:T.lean,alt:T.alt};
  return '<path d="M'+f(-T.w)+',3 C'+f(-T.w*0.9)+','+f(-T.h*0.5)+' '+f(T.lean-3)+','+f(-T.h*0.88)+' '+f(T.lean)+','+f(-T.h)+' C'+f(T.lean+T.w*0.55)+','+f(-T.h*0.72)+' '+f(T.w*0.95)+','+f(-T.h*0.3)+' '+f(T.w)+',3 Z" fill="'+(T.alt?S.c.hair3:S.c.hair)+'"/>'};
P.hair=function(S){var c=S.c,w=S.hwid+4,fh=S.v.fh;/* cap over the skull, fringe edge */
  if(S.v.fringe){var d0='M'+f(-w-1)+',-64 C'+f(-w-5)+',-104 '+f(-w*0.6)+',-121 0,-122 C'+f(w*0.6)+',-121 '+f(w+5)+',-104 '+f(w+1)+',-64 C'+f(w-2)+',-76 '+f(w*0.9)+',-86 '+f(w*0.62)+',-93 C'+f(w*0.3)+',-87 '+f(-w*0.1)+',-90 '+f(-w*0.42)+',-98 C'+f(-w*0.7)+',-92 '+f(-w+3)+',-80 '+f(-w-1)+',-64 Z';
    return '<g transform="translate(0,-64) scale(1,'+f(1+fh/60)+') translate(0,64)"><path d="'+d0+'" fill="'+c.hair+'"/><path d="M'+f(w*0.1)+',-121 C'+f(w*0.7)+',-118 '+f(w+3)+',-102 '+f(w+1)+',-64 C'+f(w-2)+',-76 '+f(w*0.9)+',-86 '+f(w*0.62)+',-93 C'+f(w*0.5)+',-106 '+f(w*0.35)+',-116 '+f(w*0.1)+',-121 Z" fill="'+c.hair2+'" opacity=".55"/><path d="M'+f(-w*0.42)+',-98 C'+f(-w*0.1)+',-90 '+f(w*0.3)+',-87 '+f(w*0.62)+',-93" fill="none" stroke="'+c.hair2+'" stroke-width="2.4" opacity=".5" stroke-linecap="round"/></g>'}
  return '<g transform="translate(0,-64) scale(1,'+f(1+fh/60)+') translate(0,64)">'+P.hair0(S)+'</g>'};
/* cap silhouette at rest (unshifted), used as the hair clip envelope together with the skull */
P.capD=function(S){var w=S.hwid+4;
  if(S.v.fringe)return 'M'+f(-w-1)+',-64 C'+f(-w-5)+',-104 '+f(-w*0.6)+',-121 0,-122 C'+f(w*0.6)+',-121 '+f(w+5)+',-104 '+f(w+1)+',-64 Z';
  return 'M'+f(-w-1)+',-64 C'+f(-w-5)+',-108 '+f(-w*0.6)+',-128 0,-129 C'+f(w*0.6)+',-128 '+f(w+5)+',-108 '+f(w+1)+',-64 Z'};
/* BACK view of the head (pose.back or pose.head.back): ears at the sides behind the skull, glasses temple hooks, skin skull,
   hair mass from crown to a pointed nape hairline. No face features. Tufts are drawn by the assembler behind it. */
P.head_back=function(S){var c=S.c,u=S.uid,w=S.hwid,hw=w+4,sk=P.skull(S),o='',fc=S.v.g.col||c.frame;
  [-1,1].forEach(function(sd){o+='<g transform="translate('+f(sd*(w+1))+',-58) scale('+S.v.earS+')"><path d="M0,-17 C'+f(sd*13)+',-18 '+f(sd*15)+',-4 '+f(sd*12)+',6 C'+f(sd*9)+',15 '+f(sd*3)+',18 0,15 Z" fill="'+c.skin2+'"/></g>';
    o+='<path d="M'+f(sd*(w-2))+',-66 Q'+f(sd*(w+11))+',-66 '+f(sd*(w+8))+',-50" fill="none" stroke="'+fc+'" stroke-width="'+f(S.v.g.sw*1.05)+'" stroke-linecap="round"/>'});
  o+='<defs><clipPath id="'+u+'hc"><path d="'+sk+'"/></clipPath></defs><path d="'+sk+'" fill="'+c.skin+'"/>';
  o+='<g clip-path="url(#'+u+'hc)"><path d="M-90,-30 L90,-30 L90,20 L-90,20 Z" fill="'+c.skinSh+'" opacity=".35"/></g>';
  var d='M'+f(-hw-1)+',-64 C'+f(-hw-5)+',-108 '+f(-hw*0.6)+',-128 0,-129 C'+f(hw*0.6)+',-128 '+f(hw+5)+',-108 '+f(hw+1)+',-64'+
    ' C'+f(w)+',-50 '+f(w-3)+',-40 '+f(w*0.8)+',-30 L'+f(w*0.55)+',-22 L'+f(w*0.42)+',-12 L'+f(w*0.26)+',-21 L'+f(w*0.12)+',-9 L0,-19 L'+f(-w*0.13)+',-10 L'+f(-w*0.28)+',-21 L'+f(-w*0.43)+',-13 L'+f(-w*0.56)+',-23 L'+f(-w*0.8)+',-30 C'+f(-w+3)+',-40 '+f(-w)+',-50 '+f(-hw-1)+',-64 Z';
  var kx=S.key<0?-1:1;
  o+='<g transform="translate(0,-64) scale(1,'+f(1+S.v.fh/60)+') translate(0,64)"><defs><clipPath id="'+u+'hbh"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.hair+'"/>'+
    '<g clip-path="url(#'+u+'hbh)"><path d="M'+f(kx*hw*0.25)+',-132 C'+f(kx*hw*0.7)+',-110 '+f(kx*hw*0.75)+',-60 '+f(kx*hw*0.5)+',0 L'+f(kx*90)+',0 L'+f(kx*90)+',-132 Z" fill="'+c.hair2+'" opacity=".55"/></g>'+
    '<path d="M'+f(w*0.08)+',-104 C'+f(w*0.2)+',-110 '+f(w*0.26)+',-98 '+f(w*0.12)+',-95 C'+f(-w*0.05)+',-93 '+f(-w*0.12)+',-108 '+f(w*0.05)+',-116 C'+f(w*0.25)+',-122 '+f(w*0.42)+',-108 '+f(w*0.36)+',-92" fill="none" stroke="'+c.hair2+'" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>'+
    '<path d="M'+f(-w*0.5)+',-78 C'+f(-w*0.42)+',-60 '+f(-w*0.44)+',-44 '+f(-w*0.5)+',-32 M'+f(-w*0.1)+',-70 C'+f(-w*0.06)+',-52 '+f(-w*0.08)+',-38 '+f(-w*0.12)+',-26" fill="none" stroke="'+c.hair3+'" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></g>';
  return o};
P.hair0=function(S){var c=S.c,w=S.hwid+4;
  return '<path d="M'+f(-w-1)+',-64 C'+f(-w-5)+',-108 '+f(-w*0.6)+',-128 0,-129 C'+f(w*0.6)+',-128 '+f(w+5)+',-108 '+f(w+1)+',-64 C'+f(w-4)+',-80 '+f(w*0.8)+',-95 '+f(w*0.5)+',-100 C'+f(w*0.2)+',-92 '+f(-w*0.3)+',-93 '+f(-w*0.52)+',-101 C'+f(-w*0.82)+',-94 '+f(-w+4)+',-80 '+f(-w-1)+',-64 Z" fill="'+c.hair+'"/>'+
         '<path d="M'+f(w*0.12)+',-127 C'+f(w*0.7)+',-124 '+f(w+3)+',-104 '+f(w+1)+',-64 C'+f(w-4)+',-80 '+f(w*0.8)+',-95 '+f(w*0.5)+',-100 C'+f(w*0.5)+',-112 '+f(w*0.35)+',-122 '+f(w*0.12)+',-127 Z" fill="'+c.hair2+'" opacity=".55"/>'};
P.skull=function(S){var w=S.hwid,v=S.v,T=-122-v.fh,ch=v.ch,jw=v.jw,cw=1+(jw-1)*2.2,a=w*jw;
  return 'M0,'+f(T)+' C'+f(w*0.62)+','+f(T)+' '+f(w)+','+f(-96-v.fh*0.5)+' '+f(w)+',-60 C'+f(a)+','+f(-30+ch*0.4)+' '+f(a*0.68)+','+f(-4+ch*0.8)+' '+f(w*0.22*cw)+','+f(6+ch)+' Q0,'+f(10+ch)+' '+f(-w*0.22*cw)+','+f(6+ch)+' C'+f(-a*0.68)+','+f(-4+ch*0.8)+' '+f(-a)+','+f(-30+ch*0.4)+' '+f(-w)+',-60 C'+f(-w)+','+f(-96-v.fh*0.5)+' '+f(-w*0.62)+','+f(T)+' 0,'+f(T)+' Z'};
P.head=function(S){var c=S.c,u=S.uid,sk=P.skull(S),o='';
  o+='<defs><clipPath id="'+u+'hc"><path d="'+sk+'"/></clipPath></defs>';
  o+='<path d="'+sk+'" fill="'+c.skin+'"/>';
  var kx=S.key<0?-1:1;
  o+='<g clip-path="url(#'+u+'hc)"><path d="M'+f(kx*S.hwid*0.15)+',-124 C'+f(kx*S.hwid*0.85)+',-100 '+f(kx*S.hwid*0.95)+',-50 '+f(kx*S.hwid*0.55)+',-12 L'+f(kx*S.hwid*0.2)+',12 L'+f(kx*80)+',12 L'+f(kx*80)+',-124 Z" fill="'+c.skin2+'" opacity=".8"/>';
  o+='<ellipse cx="'+f(S.fx-S.hwid*0.46)+'" cy="-34" rx="9" ry="6" fill="'+c.cheek+'" opacity="'+S.v.cheek+'"/><ellipse cx="'+f(S.fx+S.hwid*0.46)+'" cy="-34" rx="9" ry="6" fill="'+c.cheek+'" opacity="'+S.v.cheek+'"/>';
  if(S.v.stub>0){var w2=S.hwid,sd2='',q,H=function(n){var z=Math.sin(n*127.1+311.7)*43758.5453;return z-Math.floor(z)};
    o+='<path d="M-100,-46 Q'+f(-w2*0.6)+',-30 '+f(-w2*0.3)+',-25 Q0,-21 '+f(w2*0.3)+',-25 Q'+f(w2*0.6)+',-30 100,-46 L100,40 L-100,40 Z" fill="#5f5058" opacity="'+f(S.v.stub*0.3)+'"/>';
    for(q=0;q<110;q++){var px=(H(q*3.1)-0.5)*2*w2*0.95,py=-34+H(q*5.7)*46;if(py<-26-Math.abs(px)*0.12+Math.abs(px)*0.0)continue;sd2+='<circle cx="'+f(px)+'" cy="'+f(py)+'" r="'+f(0.8+H(q*9.3)*0.6)+'" fill="#4a3d42" opacity="'+f(S.v.stub*0.55)+'"/>'}
    o+=sd2}
  o+=P.worn(S,true);
  o+='</g>';
  o+=P.worn(S,false);
  return o};
/* worn / unshaven layers. inClip=true: drawn inside the skull clip; false: volume pieces that stick out past the jaw */
P.worn=function(S,inClip){var v=S.v,c=S.c,u=S.uid,w=S.hwid,fx=S.fx,o='',k;
  var STUB='#6f5a55',BRD=c.hair2;
  var blur=function(m,sd){return '<g filter="url(#'+u+'wb'+(sd||1)+')">'+m+'</g>'};
  if(inClip)o+='<defs><filter id="'+u+'wb1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="'+u+'wb2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>';
  /* jaw region below the cheek line, incl. upper lip; dy shifts the top edge */
  var reg=function(dy,side){dy=dy||0;return 'M'+f(-w-6)+','+f(-64+dy)+' C'+f(-w+2)+','+f(-46+dy)+' -42,'+f(-32+dy)+' -27,'+f(-29+dy)+' C-17,'+f(-28+dy)+' -12,'+f(-24+dy)+' 0,'+f(-24+dy)+' C12,'+f(-24+dy)+' 17,'+f(-28+dy)+' 27,'+f(-29+dy)+' C42,'+f(-32+dy)+' '+f(w-2)+','+f(-46+dy)+' '+f(w+6)+','+f(-64+dy)+' L'+f(w+6)+',40 L'+f(-w-6)+',40 Z'};
  var big=function(dc){var S2={hwid:w,v:{ch:v.ch+dc,jw:v.jw*1.03,fh:v.fh}};return P.skull(S2)};
  if(inClip){
    if(v.st5){var sm=blur('<path d="'+reg(0)+'" fill="'+STUB+'" opacity="'+f(0.34*v.st5)+'"/>');
      if(v.shave){/* only the left half still unshaven; the shaved half ends in a clean curved edge */
        o+='<defs><clipPath id="'+u+'shv"><path d="M-90,-70 L'+f(fx+3)+',-70 C'+f(fx+10)+',-40 '+f(fx-3)+',-18 '+f(fx+5)+',40 L-90,40 Z"/></clipPath></defs>';
        sm='<g clip-path="url(#'+u+'shv)">'+sm+'</g>'}
      o+=sm}
    if(v.patch){o+=blur('<ellipse cx="'+f(fx)+'" cy="2" rx="17" ry="10" fill="'+STUB+'" opacity=".42"/>'+
      '<ellipse cx="'+f(-w*0.7)+'" cy="-18" rx="11" ry="17" transform="rotate(-28 '+f(-w*0.7)+' -18)" fill="'+STUB+'" opacity=".38"/>'+
      '<ellipse cx="'+f(w*0.66)+'" cy="-24" rx="8" ry="12" transform="rotate(30 '+f(w*0.66)+' -24)" fill="'+STUB+'" opacity=".34"/>'+
      '<ellipse cx="'+f(fx-9)+'" cy="-21" rx="7" ry="3" fill="'+STUB+'" opacity=".3"/>')}
    if(v.hollow){var hk=v.hollow;
      o+=blur('<ellipse cx="'+f(-w*0.66)+'" cy="-30" rx="9" ry="17" transform="rotate(14 '+f(-w*0.66)+' -30)" fill="'+c.skinSh+'" opacity="'+f(0.55*hk)+'"/>'+
              '<ellipse cx="'+f(w*0.66)+'" cy="-30" rx="9" ry="17" transform="rotate(-14 '+f(w*0.66)+' -30)" fill="'+c.skinSh+'" opacity="'+f(0.7*hk)+'"/>',2);
      o+='<path d="M'+f(fx-15)+',-30 Q'+f(fx-22)+',-20 '+f(fx-19)+',-9 M'+f(fx+15)+',-30 Q'+f(fx+22)+',-20 '+f(fx+19)+',-9" fill="none" stroke="'+c.skinSh+'" stroke-width="2.6" stroke-linecap="round" opacity="'+f(0.6*hk)+'"/>'}
    if(v.burns){[-1,1].forEach(function(sd){o+='<path d="M'+f(sd*(w+2))+',-72 L'+f(sd*(w-11))+',-72 C'+f(sd*(w-12))+',-58 '+f(sd*(w-10))+',-46 '+f(sd*(w-5))+',-36 L'+f(sd*(w-1))+',-40 C'+f(sd*(w+2))+',-52 '+f(sd*(w+2))+',-62 '+f(sd*(w+2))+',-72 Z" fill="'+c.hair2+'"/>'})}
  } else {
    if(v.beard){/* neat short beard: expanded jaw clipped to the cheek line; clean edge, lip cut out */
      o+='<defs><clipPath id="'+u+'bdr"><path d="'+reg(-2)+'"/></clipPath></defs>';
      o+='<g clip-path="url(#'+u+'bdr)"><path d="'+big(6)+'" fill="'+BRD+'"/><path d="'+big(6)+'" fill="'+c.hair+'" opacity=".35" transform="translate('+f(-w*0.08)+',0) scale(.86,.97)"/></g>';
      o+='<path d="M'+f(fx-15)+',-14 Q'+f(fx)+',-18 '+f(fx+15)+',-14 Q'+f(fx)+',-3 '+f(fx-15)+',-14 Z" fill="'+c.skin2+'"/>'}
    if(v.goat){o+='<path d="M'+f(fx-16)+',-1 Q'+f(fx)+',5 '+f(fx+16)+',-1 C'+f(fx+17)+',9 '+f(fx+9)+',17 '+f(fx)+',18 C'+f(fx-9)+',17 '+f(fx-17)+',9 '+f(fx-16)+',-1 Z" fill="'+BRD+'"/>'+
      '<path d="M'+f(fx-5)+',-6 Q'+f(fx)+',-8 '+f(fx+5)+',-6 L'+f(fx+2.5)+',1 Q'+f(fx)+',3 '+f(fx-2.5)+',1 Z" fill="'+BRD+'"/>'}
    if(v.mous){o+='<path d="M'+f(fx-19)+',-11 C'+f(fx-16)+',-21 '+f(fx-6)+',-23 '+f(fx)+',-20 C'+f(fx+6)+',-23 '+f(fx+16)+',-21 '+f(fx+19)+',-11 C'+f(fx+14)+',-16 '+f(fx+7)+',-17 '+f(fx)+',-16 C'+f(fx-7)+',-17 '+f(fx-14)+',-16 '+f(fx-19)+',-11 Z" fill="'+BRD+'"/>'}
    if(v.shave){/* plaster on the shaved side of the chin */
      o+='<g transform="translate('+f(fx+21)+',-1) rotate(-24)"><rect x="-13" y="-5" width="26" height="10" rx="4.5" fill="#ecd0a8"/><rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#f6e6cc"/>'+
        '<circle cx="-9" cy="-1.5" r=".9" fill="#c9a77e"/><circle cx="-9" cy="1.8" r=".9" fill="#c9a77e"/><circle cx="9" cy="-1.5" r=".9" fill="#c9a77e"/><circle cx="9" cy="1.8" r=".9" fill="#c9a77e"/></g>'}
  }
  return o};
P.ear=function(S,side){var c=S.c;return '<path d="M0,-17 C'+f(side*13)+',-18 '+f(side*15)+',-4 '+f(side*12)+',6 C'+f(side*9)+',15 '+f(side*3)+',18 0,15 Z" fill="'+c.skin2+'"/><path d="M'+f(side*2)+',-10 C'+f(side*9)+',-11 '+f(side*10)+',-2 '+f(side*7)+',5 C'+f(side*5)+',9 '+f(side*3)+',9 '+f(side*2)+',6" fill="none" stroke="'+c.skinSh+'" stroke-width="3" stroke-linecap="round" opacity=".7"/>'};
P.nose=function(S){/* origin = (fx,-52) head frame. bridge top y=-17 (under glasses bridge), bulb, tip bottom y=27 (head -25), mouth at -12 */
  var c=S.c,u=S.uid,b=S.sg*S.as*12,nr=1-S.as*0.55,fr=1+S.as*0.25,L=S.sg>0?nr:fr,Rr=S.sg>0?fr:nr,kx=S.key<0?-1:1;
  var d='M-4,-17 C-5,-5 -6,3 '+f(-7*L+b*0.5)+',10 C'+f(-12.5*L+b)+',12 '+f(-13.5*L+b)+',23 '+f(-7*L+b)+',26 Q'+f(b)+',30 '+f(8*Rr+b)+',26 C'+f(13.5*Rr+b)+',23 '+f(12.5*Rr+b)+',12 '+f(7*Rr+b*0.5)+',10 C6,3 5,-5 4,-17 Z';
  var o='<defs><clipPath id="'+u+'nc"><path d="'+d+'"/></clipPath></defs>';
  o+='<path d="'+d+'" fill="'+c.nose+'"/>';
  o+='<g clip-path="url(#'+u+'nc)"><path d="M'+f(kx*1)+',-20 L'+f(kx*2.5+b*0.6)+',8 C'+f(kx*7+b)+',13 '+f(kx*7+b)+',21 '+f(kx*3+b)+',30 L'+f(kx*40)+',40 L'+f(kx*40)+',-20 Z" fill="'+c.noseSh+'" opacity=".75"/>'+
     '<path d="M'+f(-16+b)+',25 Q'+f(b)+',33 '+f(16+b)+',25 L'+f(16+b)+',34 L'+f(-16+b)+',34 Z" fill="'+c.noseSh+'" opacity=".6"/></g>';
  o+='<ellipse cx="'+f(b-4*kx)+'" cy="15" rx="3" ry="2.4" fill="'+c.noseHi+'" opacity=".55"/>';
  var nl=S.sg>0?1-S.as*1.2:1,nrr=S.sg<0?1-S.as*1.2:1;
  if(nl>0.15)o+='<ellipse cx="'+f(b-5*L)+'" cy="25" rx="'+f(2.2*nl)+'" ry="1.3" fill="'+c.nostril+'" opacity=".6"/>';
  if(nrr>0.15)o+='<ellipse cx="'+f(b+5*Rr)+'" cy="25" rx="'+f(2.2*nrr)+'" ry="1.3" fill="'+c.nostril+'" opacity=".6"/>';
  return o};
P.eye=function(S,side,k){/* side -1 = screen-left eye. Origin = eye centre. */
  var e=S.e,c=S.c,u=S.uid,o='',ow=cl(e.open,0,1.5)*(1-e.shut);
  var es=S.v.es,bg=nz(e.big,0),rx=12.6*es*(1+0.22*bg),ry=10*es*cl(ow,0.02,1.3)*(1+0.3*bg);
  if(ow<0.12||e.shut>0.6){
    var lw=e.shut>0.6;
    o+='<path d="M-11.5,-1 Q0,'+(lw?7:5)+' 11.5,-1" fill="none" stroke="'+c.lid+'" stroke-width="3" stroke-linecap="round"/>';
    if(lw)o+='<path d="M-8,3 L-10,8 M0,6 L0,11 M8,3 L10,8" stroke="'+c.lid+'" stroke-width="2" stroke-linecap="round"/>';
    return o}
  var gx=cl(S.gx,-1.3,1.3)*5.2,gy=cl(S.gy,-1.3,1.3)*3.6,pr=4.5*es*(1+0.12*bg)*e.pup*(1.05-0.1*Math.max(0,ow-1));
  o+='<defs><clipPath id="'+u+'e'+k+'"><ellipse cx="0" cy="0" rx="'+f(rx)+'" ry="'+f(ry)+'"/></clipPath></defs>';
  o+='<ellipse cx="0" cy="0" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+c.eyeW+'"/>';
  o+='<g clip-path="url(#'+u+'e'+k+')"><circle cx="'+f(gx)+'" cy="'+f(gy)+'" r="'+f(pr)+'" fill="'+c.pupil+'"/><circle cx="'+f(gx-1.4)+'" cy="'+f(gy-1.6)+'" r="1.3" fill="#fff" opacity=".9"/>';
  var lq=S.v.lid*(1-cl(nz(e.lk,0),0,1));if(lq>0){var ly=-ry+lq*2*ry;o+='<path d="M-16,'+f(-ry-4)+' L16,'+f(-ry-4)+' L16,'+f(ly)+' Q0,'+f(ly+3.5)+' -16,'+f(ly)+' Z" fill="'+c.skin2+'"/><path d="M-12.6,'+f(ly)+' Q0,'+f(ly+3.5)+' 12.6,'+f(ly)+'" fill="none" stroke="'+c.lid+'" stroke-width="2.4" stroke-linecap="round"/>'}
  o+='</g>';
  o+='<path d="M-12,-0.5 Q0,'+f(-ry*1.5-1)+' 12,-0.5" fill="none" stroke="'+c.lid+'" stroke-width="2.6" stroke-linecap="round"/>';
  return o};
P.brow=function(S,side,k){/* origin = brow centre; inner end up by tilt */
  var e=S.e,t=(side<0?e.btL:e.btR)*1.5*PI/180,Lh=S.v.bl,ix=-side*Lh*Math.cos(t),iy=-Lh*Math.sin(t),ox=side*Lh*Math.cos(t),oy=Lh*Math.sin(t);
  return '<path d="M'+f(ox)+','+f(oy)+' Q'+f((ix+ox)/2)+','+f((iy+oy)/2-2.5)+' '+f(ix)+','+f(iy)+'" fill="none" stroke="'+S.c.brow+'" stroke-width="'+S.v.bw+'" stroke-linecap="round"/>'};
/* ---- mouth system v2 (identical code in every rig; per-character styling = R.mouth). Expression channels: mw width, mc curve (+smile / -frown),
   ms lopsided (screen-right corner up), mo base open 0..1, mt upper-teeth strip 0..1, mg tongue 0..1, wob gritted-teeth grimace.
   State key st.mouth = mouth_open 0..1 (lip-sync amplitude) layered on the expression: eff = 1-(1-mo)*(1-mouth_open).
   Visemes: closed 0, small .3, mid .6, wide 1 (R.visemes). Opening height = eff * R.mouth.dk; jaw drops eff * R.mouth.jd. */
var M=R.mouth={y:-14,wk:17,dk:20,cu:5,bu:4.5,lw:3.4,jd:4,jc:12,chin:8,tmax:7,col:{teeth:"#f2ecdc",teethSh:"#cdc2aa",tongue:"#cf6a66",tongue2:"#a24a4b"}};
R.visemes={closed:0,small:0.3,mid:0.6,wide:1};
function effOf(S){return 1-(1-cl(nz(S.e.mo,0),0,1))*(1-cl(S.mouth,0,1))}
P.mouth=function(S){
  var e=S.e,c=S.c,K=M.col,mop=cl(S.mouth,0,1),eff=effOf(S),grit=nz(e.wob,0)>0.3,u=S.uid,
      W=M.wk*e.mw*(0.5+0.5*S.ca)*(1+0.1*eff),mc=cl(e.mc,-1,1),ms=nz(e.ms,0),
      yl=-mc*M.cu+ms*M.cu*0.5,yr=-mc*M.cu-ms*M.cu*1.5,ym=(yl+yr)/2,o='',lw=M.lw;
  if(grit)eff=Math.max(eff,0.22);
  if(eff<0.06)return '<path d="M'+f(-W)+','+f(yl)+' Q0,'+f(ym+2*mc*M.bu)+' '+f(W)+','+f(yr)+'" fill="none" stroke="'+c.mouth+'" stroke-width="'+lw+'" stroke-linecap="round"/>';
  var D=eff*M.dk,midU=ym+mc*M.bu*0.5*(1-eff),cU=2*midU-ym,jd=eff*M.jd,yb=M.chin+S.v.ch-M.y,
      tA=Math.max(grit?1:0,nz(e.mt,0),0.9*cl((mop-0.45)/0.3,0,1)),gA=Math.max(nz(e.mg,0),0.9*cl((mop-0.55)/0.35,0,1));
  /* jaw drop: skin patch under the chin */
  if(jd>0.5)o+='<path d="M'+f(-M.jc)+','+f(yb-8)+' C'+f(-M.jc*0.8)+','+f(yb-8+(jd+8)/0.75)+' '+f(M.jc*0.8)+','+f(yb-8+(jd+8)/0.75)+' '+f(M.jc)+','+f(yb-8)+' Z" fill="'+c.skin+'"/>';
  var up='M'+f(-W)+','+f(yl)+' Q0,'+f(cU)+' '+f(W)+','+f(yr),
      d=up+' C'+f(W*0.92)+','+f(yr+D*1.3)+' '+f(-W*0.92)+','+f(yl+D*1.3)+' '+f(-W)+','+f(yl)+' Z';
  o+='<defs><clipPath id="'+u+'mc"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.mouthIn+'" stroke="'+c.mouth+'" stroke-width="'+f(lw*0.85)+'" stroke-linejoin="round"/>';
  o+='<g clip-path="url(#'+u+'mc)">';
  if(gA>0.05&&D>6){o+='<ellipse cx="'+f(ms*-W*0.1)+'" cy="'+f(ym+D*0.95)+'" rx="'+f(W*0.52)+'" ry="'+f(D*0.42*gA)+'" fill="'+K.tongue+'"/><path d="M0,'+f(ym+D*0.95-D*0.3*gA)+' L0,'+f(ym+D*0.9)+'" stroke="'+K.tongue2+'" stroke-width="1.6" stroke-linecap="round"/>'}
  if(tA>0.05){var th=Math.min(D*0.95,M.tmax)*Math.min(1,tA)+(grit?D:0),i,x,t,yy;
    o+='<path d="M'+f(-W-3)+','+f(yl-4)+' Q0,'+f(cU-4)+' '+f(W+3)+','+f(yr-4)+' L'+f(W+3)+','+f(yr+th)+' Q0,'+f(cU+th)+' '+f(-W-3)+','+f(yl+th)+' Z" fill="'+K.teeth+'"/>';
    for(i=-2;i<=2;i++){x=i*W*0.3;t=(x+W)/(2*W);yy=(1-t)*(1-t)*yl+2*t*(1-t)*cU+t*t*yr;
      o+='<path d="M'+f(x)+','+f(yy)+' L'+f(x)+','+f(yy+th)+'" stroke="'+K.teethSh+'" stroke-width="1.3"/>'}
    if(grit)o+='<path d="M'+f(-W)+','+f(yl+D*0.5)+' Q0,'+f(cU+D*0.5)+' '+f(W)+','+f(yr+D*0.5)+'" fill="none" stroke="'+K.teethSh+'" stroke-width="1.6"/>';
    o+='<path d="M'+f(-W)+','+f(yl+th)+' Q0,'+f(cU+th)+' '+f(W)+','+f(yr+th)+'" fill="none" stroke="'+K.teethSh+'" stroke-width="1" opacity=".7"/>'}
  return o+'</g>'};
P.face=function(S,only){/* eyes + lids + brows + mouth layer; origin = head frame. only: 'eyes' (eyes+brows) | 'mouth' | undefined (both) */
  var e=S.e,o='',sep=S.sep,fx=S.fx,ey=S.eyeY+S.pitch,i,sd,cx,sxs,lead;
  for(i=0;i<2;i++){sd=i?1:-1;lead=(sd===S.sg&&S.as>0.15);
    sxs=lead?1:Math.max(0.05,S.ca*1.05-0.05);if(!lead&&S.as<0.15)sxs=1;
    if(!lead&&S.ca<0.22)continue;
    cx=fx+sd*sep*(lead?1:Math.max(0.5,S.ca));
    if(S.v.bags>0)o+='<g transform="translate('+f(cx)+','+f(ey+13)+') scale('+f(sxs)+',1)"><path d="M-14,-1 Q0,'+f(9+S.v.bags*4)+' 14,-1 Q0,'+f(4+S.v.bags*1.5)+' -14,-1 Z" fill="#a9786a" opacity="'+f(0.3+S.v.bags*0.22)+'"/></g>';
    o+='<g transform="translate('+f(cx)+','+f(ey)+') scale('+f(sxs)+',1)">'+P.eye(S,sd,i)+'</g>';
    var by=ey-24+S.v.bdy+e.by+(sd<0?e.bdL:e.bdR);
    o+='<g transform="translate('+f(cx)+','+f(by)+') scale('+f(Math.max(0.3,sxs))+',1)">'+P.brow(S,sd,i)+'</g>';
  }
  if(nz(e.sweat,0)!==0&&only!=='mouth'){var tx=S.hwid*(e.sweat<0?-0.8:0.86);o+='<g transform="translate('+f(fx+tx)+','+f(ey+(e.sweat<0?-3:-26))+') scale(1.15)"><path d="M0,-9 C6,-1 7,5 0,8 C-7,5 -6,-1 0,-9Z" fill="#bfe3f4"/><path d="M-1.6,-3 C-3.4,0 -3.4,3 -2.2,4" stroke="#fff" stroke-width="1.3" fill="none" opacity=".85" stroke-linecap="round"/></g>'}
  if(only==='mouth')o='';
  if(only!=='eyes')o+='<g transform="translate('+f(fx*1.02)+','+f(M.y+S.v.my+S.pitch)+')">'+P.mouth(S)+'</g>';
  return o};
P.glasses=function(S){/* origin = nose bridge */
  var e=S.e,c=S.c,u=S.uid,sep=S.sep,fx=S.fx,o='',i,sd,lead,sxs,cx,lw=S.v.g.lw,lh=S.v.g.lh,grx=S.v.g.rx,gsw=S.v.g.sw,fc=S.v.g.col||c.frame;
  var sl=e.slide;
  o+='<g transform="translate('+f(fx*0.0)+','+f(sl*13)+') rotate('+f(sl*-3.5)+' '+f(fx)+' 0)">';
  var lens=[];
  for(i=0;i<2;i++){sd=i?1:-1;lead=(sd===S.sg&&S.as>0.15);sxs=lead?1:Math.max(0.05,S.ca*1.05-0.05);if(!lead&&S.as<0.15)sxs=1;
    cx=fx+sd*sep*(lead?1:Math.max(0.5,S.ca));lens.push({cx:cx,sx:sxs,sd:sd,hide:(!lead&&S.ca<0.22)})}
  /* temples */
  var hw=S.hwid;
  lens.forEach(function(L){ if(L.hide)return; var ex2=S.earX?S.earX(L.sd)+L.sd*3:L.sd*(hw+3),x0=L.cx+L.sd*lw*0.5*L.sx;
    o+='<path d="M'+f(x0)+',-3 L'+f(ex2)+',-4" stroke="'+fc+'" stroke-width="'+f(gsw*1.05)+'" stroke-linecap="round" fill="none"/>'});
  lens.forEach(function(L,k2){ if(L.hide)return;
    var id=u+'gl'+k2;
    o+='<g transform="translate('+f(L.cx)+',0) scale('+f(L.sx)+',1)">';
    o+='<defs><clipPath id="'+id+'"><rect x="'+f(-lw/2)+'" y="'+f(-lh/2)+'" width="'+lw+'" height="'+lh+'" rx="'+grx+'"/></clipPath></defs>';
    o+='<rect x="'+f(-lw/2)+'" y="'+f(-lh/2)+'" width="'+lw+'" height="'+lh+'" rx="'+grx+'" fill="'+c.lens+'" fill-opacity="'+f(0.07+e.gl*0.88)+'"/>';
    o+='<g clip-path="url(#'+id+')"><path d="M-18,'+f(lh/2)+' L-4,'+f(-lh/2)+' L6,'+f(-lh/2)+' L-8,'+f(lh/2)+' Z" fill="#fff" opacity="'+f((0.2+e.gl*0.6)*nz(e.gr,1))+'"/><path d="M4,'+f(lh/2)+' L12,'+f(-lh/2)+' L16,'+f(-lh/2)+' L8,'+f(lh/2)+' Z" fill="#fff" opacity="'+f((0.14+e.gl*0.5)*nz(e.gr,1))+'"/></g>';
    o+='<rect x="'+f(-lw/2)+'" y="'+f(-lh/2)+'" width="'+lw+'" height="'+lh+'" rx="'+grx+'" fill="none" stroke="'+fc+'" stroke-width="'+gsw+'"/>';
    o+='</g>'});
  var l0=lens[0],l1=lens[1];
  if(!l0.hide&&!l1.hide)o+='<path d="M'+f(l0.cx+lw/2*l0.sx)+',-6 Q'+f((l0.cx+l1.cx)/2)+',-12 '+f(l1.cx-lw/2*l1.sx)+',-6" fill="none" stroke="'+fc+'" stroke-width="'+f(gsw*1.05)+'" stroke-linecap="round"/>';
  return o+'</g>'};
/* S: the state the old drawing code reads; built from the character, the head pose and the expression channels */
function state(G,ch,st){
  var ex=st.ex,c={},k,v=JSON.parse(JSON.stringify(V0)),hd=(G.pose&&G.pose.head)||{},yaw=(G.pose.back||hd.back)?0:cl(nz(hd.yaw,0),-1,1),a=yaw*PI/2,ca=Math.cos(a),sa=Math.sin(a);
  for(k in PAL)c[k]=PAL[k];if(ch.pal)for(k in ch.pal)c[k]=ch.pal[k];
  if(ch.v)for(k in ch.v){if(k==="g")for(var j in ch.v.g)v.g[j]=ch.v.g[j];else v[k]=ch.v[k]}
  var e={};for(k in ex)e[k]=ex[k];
  e.btL=nz(e.btL,8+nz(e.bl,0));e.btR=nz(e.btR,8+nz(e.br,0));
  e.shut=nz(e.shut,0);e.gl=nz(e.gl,0);e.slide=nz(e.slide,0);e.big=nz(e.big,0);e.lk=nz(e.lk,0);
  var S={v:v,c:c,uid:"pr"+(st.uid||0)+"v",e:e,ca:ca,sa:sa,sg:yaw<0?-1:1,as:Math.abs(sa),back:!!(G.pose.back||hd.back),key:1,mouth:nz(st.mouth,0),tufts:TUFTS,t:nz(st.t,0),eyeY:DIM.eyeY};
  S.hwid=DIM.hw*v.hw*(0.88+0.12*ca);S.sep=27*(0.45+0.55*ca);S.fx=sa*S.hwid*0.62;
  S.gx=cl(nz(e.gx,0),-1.4,1.4);S.gy=cl(nz(e.gy,0),-1.4,1.4);S.pitch=S.gy*2.2;
  return S}
function sh(S,m){return m}
function tr(x,y,r){return "translate("+f(x)+","+f(y)+")"+(r?" rotate("+f(r)+")":"")}
// Compact profile A: frontal landmark heights retained; +x is forward.
// Fit only the posterior hair coordinates; these local paths use absolute M/L/Q/C commands.
function fitProfileHair(markup,hinge,factor){return markup.replace(/\bd="([^"]+)"/g,function(all,d){return 'd="'+d.replace(/([MCQL])([^MCQLZ]*)/g,function(seg,cmd,args){var ns=(args.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number);if(ns.length%2)throw Error('hair coordinates');return cmd+ns.map(function(n,i){return i%2===0&&n<hinge?Math.round((hinge+(n-hinge)*factor)*100)/100:n}).join(',')})+'"'})}
function profileHead(S,t){var c=S.c,v=S.v,u=S.uid+'profile',o='',eyeY=-62+S.pitch,sk='M-8,-122 C14,-122 31,-110 33,-91 C34,-81 33,-71 35,-63 C36,-54 42,-45 48,-39 C54,-33 53,-28 46,-26 L39,-25 C37,-21 38,-18 40,-15 Q43,-12 40,-10 C40,-6 38,-1 34,3 C29,9 20,10 10,8 C0,6 -33.04,-7 -46.48,-24 C-59.92,-41 -61.040000000000006,-65 -56,-82 C-50.96,-99 -36.4,-122 -8,-122 Z';
 o+='<clipPath id="'+u+'skin"><path d="'+sk+'"/></clipPath><path d="'+sk+'" fill="'+c.skin+'"/><g clip-path="url(#'+u+'skin)"><path d="M-50,-99 C-57,-76 -52,-48 -36,-27 C-25,-10 -10,2 10,8 C-12,5 -36,-10 -48,-30 C-61,-51 -65,-83 -50,-99Z" fill="'+c.skin2+'" opacity=".6"/></g>';
 o+='<path d="M34,-61 C35,-52 42,-45 48,-40 C54,-35 54,-30 48,-28 Q44,-25 39,-26 C44,-31 42,-37 37,-42Z" fill="'+c.nose+'"/><path d="M45,-32 Q51,-27 44,-28" fill="none" stroke="'+c.noseSh+'" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="46" cy="-27" rx="1.8" ry="1.1" fill="'+c.nostril+'"/>';
 o+='<g transform="translate(24,'+f(eyeY)+') scale(.55,.76)">'+P.eye(S,1,'profile')+'</g><g transform="translate(22,'+f(-79+nz(S.e.by,0)+nz(S.e.bdR,0))+') scale(.55,1)">'+P.brow(S,-1,0)+'</g>';
 o+='<ellipse cx="20" cy="-35" rx="7" ry="5" fill="'+c.cheek+'" opacity="'+v.cheek+'"/>';
 var mo=effOf(S),w=9*nz(S.e.mw,1),y=-13-nz(S.e.mc,0)*2,md='M'+f(37-w)+','+f(y)+' Q34,'+f(y+nz(S.e.mc,0)*3)+' 40,'+f(y-1)+' C41,'+f(y+mo*13)+' 30,'+f(y+mo*15)+' '+f(37-w)+','+f(y)+'Z';
 o+='<g data-profile-mouth="vadik" clip-path="url(#'+u+'skin)">';if(mo>.03){o+='<clipPath id="'+u+'mouth"><path d="'+md+'"/></clipPath><path d="'+md+'" fill="'+c.mouthIn+'"/><g clip-path="url(#'+u+'mouth)">';if(mo>.35)o+='<rect x="26" y="'+f(y-2)+'" width="20" height="5" fill="'+M.col.teeth+'"/>';if(mo>.55)o+='<ellipse cx="35" cy="'+f(y+mo*12)+'" rx="5" ry="3" fill="'+M.col.tongue+'"/>';o+='</g>'}
 o+='<path d="M'+f(37-w)+','+f(y)+' Q34,'+f(y+nz(S.e.mc,0)*3)+' 40,'+f(y-1)+'" fill="none" stroke="'+c.mouth+'" stroke-width="2.5" stroke-linecap="round"/></g>';
 for(var i=0;i<TUFTS.length;i++){var T=TUFTS[i],x=T.x*.7-5,yy=-122+Math.pow((x+8)/32,2)*8,sway=2*Math.sin(PI*t+i*1.7+SEED);o+='<g transform="translate('+f(x)+','+f(yy)+') rotate('+f(sway)+') scale(.72,1)">'+P.tuft(S,i)+'</g>'}
 o+=fitProfileHair('<path d="M-74,-66 C-80,-95 -57,-122 -29,-128 C-5,-134 24,-123 33,-105 Q36,-97 34,-89 C29,-100 22,-107 12,-109 C4,-102 -8,-102 -20,-110 C-36,-103 -42,-84 -41,-65 C-38,-52 -31,-42 -27,-34 L-22,-19 L-29,-9 C-49,-16 -65,-32 -72,-51 Q-75,-58 -74,-66Z" fill="'+c.hair+'"/><path d="M-73,-68 C-78,-96 -57,-120 -30,-127 C-52,-111 -62,-90 -62,-68 Q-59,-35 -29,-9 L-40,-16 Q-73,-37 -73,-68Z" fill="'+c.hair2+'" opacity=".6"/>',-20,.75);
 // Short side hair continues from the fringe to the ear; the ear and temple arm sit above it.
 o+='<g data-profile-side-hair="vadik" clip-path="url(#'+u+'skin)"><path d="M-55,-119 C-25,-125 -3,-108 3,-91 C8,-77 2,-69 -6,-64 L-10,-44 Q-11,-36 -17,-37 L-23,-48 L-39,-40 C-51,-60 -62,-91 -55,-119Z" fill="'+c.hair+'"/><path d="M-26,-100 Q-25,-71 -14,-59 L-17,-39 L-23,-48 Q-36,-72 -26,-100Z" fill="'+c.hair2+'" opacity=".3"/></g>';
 // Ear behind the temple, one square lens with the original frame colour/weight.
 o+='<g transform="translate(-20,-54) scale(.92)">'+P.ear(S,1)+'</g>';
 var frame=v.g.col||c.frame;o+='<rect x="15" y="'+f(eyeY-v.g.lh/2)+'" width="22" height="'+v.g.lh+'" rx="'+Math.min(7,v.g.rx)+'" fill="'+c.lens+'" fill-opacity=".14" stroke="'+frame+'" stroke-width="'+v.g.sw+'"/><path d="M15,'+f(eyeY-4)+' L-14,-61 Q-20,-60 -20,-53 M37,'+f(eyeY-1)+' L41,'+f(eyeY+2)+'" fill="none" stroke="'+frame+'" stroke-width="'+v.g.sw+'" stroke-linecap="round"/>';
 if(S.e.sweat>0)o+='<path d="M-30,-86 C-24,-77 -24,-72 -30,-71 C-36,-72 -36,-77 -30,-86Z" fill="#bfe3f4"/>';
 return '<g data-view="vadik-profile">'+o+'</g>';
}
var Pt={};
Pt.head=function(G,ch,st){
  var S=state(G,ch,st),p=G.pose,u=S.uid,t=S.t,K=U.HEAD/130,o='',i;
  var hdx=nz(p.head.dx,0),hdy=nz(p.head.dy,0),tilt=nz(p.head.tilt,0),hp=[hdx/K,-28+hdy/K];
  if(p.view==='side')return '<g transform="scale('+K+')"><g transform="'+tr(hp[0]+8,hp[1],tilt)+'">'+profileHead(S,t)+'</g></g>';
  var hg='';
  /* tufts (behind hair cap), sway by tilt + idle. Roots anchored to the CURRENT skull: x foreshortened with the yawed head width,
     shifted with the cap (fx*0.3), clamped inside the crown; y re-evaluated on the crown curve. Yaw 0 = the seeded rest roots exactly. */
  var tk=S.hwid/(DIM.hw*S.v.hw)*(0.8+0.2*S.ca),tsh=S.fx*0.3,tlim=S.hwid*0.68;
  for(i=0;i<TUFTS.length;i++){var T=TUFTS[i],sway=-tilt*0.5*T.k+3*Math.sin(2*PI*0.5*t+i*1.7+R.seed)+0,
      txr=cl(T.x*tk,-tlim,tlim),tyr=T.y+34*(txr*txr-T.x*T.x)/(DIM.hw*DIM.hw);
    hg+='<g transform="'+tr(txr+tsh,tyr-S.v.fh,sway)+'">'+P.tuft(S,i)+'</g>'}
  if(S.v.mess){/* unkempt: tufts sticking out over the ears and one at the nape */
    [[-1,-84,-112,0],[-1,-70,-128,1],[1,-86,108,1],[1,-72,124,0],[1,-100,62,0]].forEach(function(m,j){
      var sw2=3*Math.sin(2*PI*0.5*t+j*2.3)-tilt*0.3;
      hg+='<g transform="'+tr(m[0]*(S.hwid-4)+S.fx*0.3,m[1],m[2]+sw2)+'"><path d="M-9,4 C-9,-12 -2,-24 3,-30 C5,-20 10,-10 9,4 Z" fill="'+(m[3]?S.c.hair3:S.c.hair)+'"/></g>'})}
  var hair=sh(S,hg,1);
  var earS='',earF='',turned=S.as>0.15;
  S.earX=function(sd){return turned?(sd===S.sg?sd*S.hwid:sd*S.hwid*Math.max(0.55,S.ca)*0.98):sd*(S.hwid+1)};
  [-1,1].forEach(function(sd){if(turned&&sd===S.sg&&S.as>0.3)return;
    var m='<g transform="translate('+f(S.earX(sd))+',-58) scale('+S.v.earS+')">'+P.ear(S,sd)+'</g>';
    if(turned&&sd!==S.sg)earF+=m;else earS+=m});
  if(S.back){o+='<g transform="'+tr(hp[0],hp[1],tilt)+'">'+hair+sh(S,P.head_back(S),1)+'</g>'}
  else{
  var headM=sh(S,earS,1)+sh(S,P.head(S),1)+(earF?sh(S,earF,1):'');
  var nose='<g transform="translate('+f(S.fx)+','+f(-52+S.pitch)+')"><g transform="translate(0,-17) scale('+S.v.nx+','+S.v.ny+') translate(0,17)">'+sh(S,P.nose(S),1)+'</g></g>';
  var face='<g clip-path="url(#'+u+'hc)">'+P.face(S,'eyes')+'</g>'+P.face(S,'mouth');/* eyes/brows clipped to the skull (yaw >= 45 pushed the lead brow out past the head); mouth unclipped, its jaw drop extends below the chin */
  var gl='<g transform="translate('+f(0)+','+f(S.eyeY+S.pitch)+')">'+sh(S,P.glasses(S),1)+'</g>';
  /* hair cap follows yaw by fx*0.3 but is clipped (unshifted wrapper, inside the shadow) to skull + rest cap silhouette, so it never overhangs the head */
  var hk='<defs><clipPath id="'+u+'hk"><path d="'+P.skull(S)+'"/><path d="'+P.capD(S)+'" transform="translate(0,-64) scale(1,'+f(1+S.v.fh/60)+') translate(0,64)"/></clipPath></defs>';
  var hc=sh(S,hk+'<g clip-path="url(#'+u+'hk)"><g transform="translate('+f(S.fx*0.3)+',0)">'+P.hair(S)+'</g></g>',1);
  o+='<g transform="'+tr(hp[0],hp[1],tilt)+'">'+hair+headM+nose+face+gl+hc+'</g>';}
  return '<g transform="scale('+K+')">'+o+'</g>';
};

/* ---- body: old Vadik torso, collar, lanyard, sleeves and sneakers, scaled onto the proto anchors ---- */
function cap(Ln,w0,w1){var a=w0/2,b=w1/2;return 'M'+f(-a)+',0 L'+f(-b)+','+f(Ln)+' A'+f(b)+','+f(b)+' 0 0 0 '+f(b)+','+f(Ln)+' L'+f(a)+',0 A'+f(a)+','+f(a)+' 0 0 0 '+f(-a)+',0 Z'}
function ang(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI-90}
var BDIM={UA:112,FA:104,hemY:274,lanY:78};
function bodyS(G,ch){var S=state(G,ch,{ex:{},uid:G.uid});S.sw=62;S.tx=0;S.shr=0;S.dim=BDIM;return S}
P.neck=function(S){var c=S.c,tx=S.tx;/* from inside the head (y-50) down into the collar (y8) */
  return '<path d="M'+f(tx-14)+',-50 L'+f(tx+14)+',-50 L'+f(tx+16)+',2 Q'+f(tx)+',9 '+f(tx-16)+',2 Z" fill="'+c.skin2+'"/><path d="M'+f(tx-15)+',-30 L'+f(tx+15)+',-30 L'+f(tx+15)+',-19 Q'+f(tx)+',-8 '+f(tx-15)+',-19 Z" fill="'+c.skinSh+'" opacity=".75"/>'};
P.collar=function(S){var tx=S.tx;return '<path d="M'+f(tx-26)+',1 A26,10 0 0 0 '+f(tx+26)+',1" fill="none" stroke="'+S.c.tee2+'" stroke-width="6" stroke-linecap="round"/>'};
P.torso=function(S){var c=S.c,sw=S.sw,tx=S.tx,u=S.uid,sh=S.shr,hy=S.dim.hemY;
  var d='M'+f(tx-24)+',-5 C'+f(tx-40)+',-3 '+f(tx-sw+10)+','+f(8-sh)+' '+f(tx-sw)+','+f(26-sh)+' C'+f(tx-sw-3)+',90 '+f(tx-sw+8)+',190 '+f(tx-sw+7)+','+hy+' Q'+f(tx)+','+(hy+5)+' '+f(tx+sw-7)+','+hy+' C'+f(tx+sw-8)+',190 '+f(tx+sw+3)+',90 '+f(tx+sw)+','+f(26-sh)+' C'+f(tx+sw-10)+','+f(8-sh)+' '+f(tx+40)+',-3 '+f(tx+24)+',-5 Q'+f(tx)+',9 '+f(tx-24)+',-5 Z';
  S.torsoPath=d;
  var kx=S.key<0?-1:1,o='<defs><clipPath id="'+u+'tc"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="'+c.tee+'"/>';
  o+='<g clip-path="url(#'+u+'tc)"><path d="M'+f(tx+kx*sw*0.18)+',-6 C'+f(tx+kx*sw*0.5)+',60 '+f(tx+kx*sw*0.3)+',200 '+f(tx+kx*sw*0.35)+',292 L'+f(tx+kx*90)+',292 L'+f(tx+kx*90)+',-6 Z" fill="'+c.tee2+'" opacity=".5"/>';
  o+='<path d="M'+f(tx-90)+','+(hy-17)+' Q'+f(tx)+','+(hy-12)+' '+f(tx+90)+','+(hy-17)+' L'+f(tx+90)+','+(hy+12)+' L'+f(tx-90)+','+(hy+12)+' Z" fill="'+c.tee2+'" opacity=".5"/></g>';
  /* crew collar: skin ellipse inside + ribbing ring */
  o+='<ellipse cx="'+f(tx)+'" cy="2" rx="26" ry="10" fill="'+c.collarIn+'"/><ellipse cx="'+f(tx)+'" cy="2" rx="26" ry="10" fill="none" stroke="'+c.tee2+'" stroke-width="6"/>';
  return o};
P.lanyard=function(S){var c=S.c,tx=S.tx,py=S.dim.lanY;
  return '<path d="M'+f(tx-24)+',-1 L'+f(tx+2)+','+f(py)+' M'+f(tx+24)+',-1 L'+f(tx+2)+','+f(py)+'" fill="none" stroke="'+c.lan+'" stroke-width="5.5" stroke-linecap="round"/>'};
P.badge=function(S){var c=S.c;/* origin = lanyard junction */
  return '<path d="M0,0 L0,16" stroke="'+c.lan+'" stroke-width="4"/><rect x="-5" y="12" width="10" height="7" rx="2" fill="'+c.frame+'"/>'+
    '<rect x="-20" y="17" width="40" height="56" rx="5" fill="'+c.badge+'"/><rect x="-13" y="25" width="26" height="22" rx="3" fill="'+c.badge2+'"/><path d="M-13,56 h26 M-13,63 h18" stroke="'+c.badge2+'" stroke-width="3" stroke-linecap="round"/>'};
P.sleeve=function(S,len){return 'M-17,6 Q-17,-13 0,-13 Q17,-13 17,6 L'+f(19.5)+','+f(len)+' Q0,'+f(len+7)+' '+f(-19.5)+','+f(len)+' Z'};
P.upper_arm=function(S){var c=S.c;return '<path d="'+cap(S.dim.UA,22,19)+'" fill="'+c.skin+'"/><path d="'+P.sleeve(S,58)+'" fill="'+c.tee+'"/><path d="M-16,52 Q0,59 16,52" fill="none" stroke="'+c.tee2+'" stroke-width="4" opacity=".6"/>'};
P.forearm=function(S){return '<path d="'+cap(S.dim.FA,19,15)+'" fill="'+S.c.skin+'"/>'};
P.foot=function(S){var c=S.c;/* sneaker, ankle pivot at origin; drawn toe toward +x; pose.legs.fl/fr flip it: fl:-1,fr:1 = toes OUT (default); sole bottom y=20. 61 wide, 37 tall */
  /* layered low sneaker in 3/4: heel counter, collar opening, tongue, vamp with laces, rounded toe cap, thin sole with toe spring */
  var o='';
  /* far-side sole sliver (3/4: we see a bit of the far edge) */
  o+='<path d="M-20,19 C-6,22 20,22 34,17 C38,15 41,12 42,9 L36,12 C24,17 0,18 -20,16 Z" fill="'+c.shoe2+'"/>';
  /* sole: thin, heel slightly thicker, toe springs up */
  o+='<path d="M-25,11 C-27,17 -24,21 -17,21 L22,21 C31,21 38,17 43,8 L40,7 C34,13 26,15 18,15 L-20,15 C-23,15 -25,13 -25,11 Z" fill="'+c.sole+'"/>';
  /* upper body */
  o+='<path d="M-24,13 C-27,3 -26,-9 -19,-15 C-14,-18 -6,-18 -1,-16 L6,-12 C14,-7 21,-5 30,-5 C39,-4 44,3 42,9 C41,13 35,15 26,15 L-20,15 C-22,15 -24,14 -24,13 Z" fill="'+c.shoe+'"/>';
  /* lower-side shade band */
  o+='<path d="M-24,9 C-10,11 15,11 41,8 C41,11 37,14 30,15 L-20,15 C-23,15 -24,12 -24,9 Z" fill="'+c.shoe2+'" opacity=".45"/>';
  /* toe cap: separate rounded piece, lighter top where it faces the viewer */
  o+='<path d="M21,-4 C30,-5 39,-1 42,5 C44,10 40,14 32,15 L24,15 C20,9 19,2 21,-4 Z" fill="#eceee9"/><path d="M21,-4 C19,2 20,9 24,15" fill="none" stroke="'+c.shoe2+'" stroke-width="1.5" stroke-linecap="round"/>';
  /* heel counter */
  o+='<path d="M-24,11 C-27,3 -26,-9 -19,-15 L-16,-16 C-19,-6 -19,3 -17,11 Z" fill="'+c.shoeAcc+'"/><path d="M-19,0 C-12,2 -6,4 2,4" fill="none" stroke="'+c.shoe2+'" stroke-width="1.5" stroke-linecap="round"/>';
  /* collar opening (inside of the shoe, seen from above in 3/4) */
  o+='<path d="M-18,-14 C-13,-19 -5,-19 1,-15 C-4,-12 -12,-11 -18,-14 Z" fill="#5d636c"/>';
  /* tongue: sticks up out of the collar, in front of the leg */
  o+='<path d="M4,-12 C6,-24 13,-28 19,-25 C21,-19 19,-12 16,-7 L6,-8 Z" fill="'+c.sole+'"/><path d="M7,-17 C10,-24 14,-26 18,-24" fill="none" stroke="'+c.shoe2+'" stroke-width="1.4" stroke-linecap="round"/>';
  /* lace panel + 3 laces across the instep */
  o+='<path d="M0,-11 C8,-8 14,-5 21,-2 L19,2 C12,0 5,-3 -2,-6 Z" fill="'+c.shoe2+'" opacity=".55"/>';
  var k;for(k=0;k<3;k++){var x=2+k*6.5,y=-9+k*2.6;o+='<path d="M'+f(x-2.5)+','+f(y+4)+' L'+f(x+3)+','+f(y-2.5)+'" stroke="'+c.shoeAcc+'" stroke-width="2.4" stroke-linecap="round"/>'}
  return o};
var KB=U.HEAD/130;
function torsoSx(G){return G.A.sh_R[0]/50}
function torsoSy(G){return (G.torso+5)/272}
Pt.torso=function(G,ch){if(G.pose.view==="side"){var c=bodyS(G,ch).c;return '<g transform="scale('+f(KB)+','+f(torsoSy(G))+')"><path d="M-18,-5 C-28,-4 -36,18 -34,46 L-30,274 Q0,280 34,274 L36,80 C38,30 28,6 12,-5 Q0,4 -18,-5Z" fill="'+c.tee+'"/><path d="M19,16 C32,70 22,200 28,274 L34,274 L36,80 Q36,26 19,16Z" fill="'+c.tee2+'" opacity=".5"/><path d="M-30,262 Q0,270 34,262 L34,274 Q0,280 -30,274Z" fill="'+c.tee2+'" opacity=".6"/></g>'}var S=bodyS(G,ch);return '<g transform="scale('+f(torsoSx(G))+','+f(torsoSy(G))+')">'+P.torso(S)+'</g>'};
Pt.neck=function(G,ch){if(G.pose.view==="side"){var S=bodyS(G,ch);return '<g transform="scale('+f(KB*1.3)+') translate(0,-4)">'+P.neck(S)+'</g><g transform="scale('+f(KB)+','+f(torsoSy(G))+')"><path d="M-17,-1 Q0,8 17,-1" fill="none" stroke="'+S.c.tee2+'" stroke-width="5"/><path d="M15,1 L37,78" fill="none" stroke="'+S.c.lan+'" stroke-width="4"/><g transform="translate(37,78) scale(.3,1)">'+P.badge(S)+'</g></g>'}var S=bodyS(G,ch),sx=torsoSx(G),sy=torsoSy(G),o='<g transform="scale('+f(KB*1.3)+','+f(KB*1.3)+') translate(0,'+f(-4)+')">'+P.neck(S)+'</g>';
  o+='<g transform="scale('+f(sx)+','+f(sy)+')">'+P.collar(S)+(G.pose.back?'<path d="M-23,1 Q0,-9 23,1" fill="none" stroke="'+S.c.lan+'" stroke-width="5.5" stroke-linecap="round"/>':P.lanyard(S)+'<g transform="translate(2,78)">'+P.badge(S)+'</g>')+'</g>';return o};
P.hand=function(S,sd,kind){/* 1.x patch: palm ~1.27x wrist + 4 separate fingers + thumb, one flat shadow. fingers toward +y; wrist at origin. sd=+1: thumb (and index) on +x. kind "point": index finger out */
  var c=S.c,pt=kind==="point",L=pt?[14,9,9,44]:[17,21,24,22],X=[-6.9,-2.3,2.3,6.9],A=[4,1.4,-1.4,-4],o='',i;
  for(i=0;i<4;i++)o+='<g transform="rotate('+A[i]+' '+X[i]+' 20)"><path d="M'+f(X[i]-2.4)+',20 L'+f(X[i]-2.2)+','+f(20+L[i]-2.2)+' A2.2,2.2 0 0 0 '+f(X[i]+2.2)+','+f(20+L[i]-2.2)+' L'+f(X[i]+2.4)+',20 Z" fill="'+c.skin+'"/></g>';
  o+='<path d="M-8,-3 L8,-3 C10.4,6 10.6,15 9.6,24 L-9.6,24 C-10.6,15 -10.4,6 -8,-3 Z" fill="'+c.skin+'"/>';
  return o+'<g transform="scale('+sd+',1)"><g transform="translate(7.5,6) rotate(-32)"><path d="M-2.9,-3 L-2.7,15.6 A2.8,2.8 0 0 0 2.9,15.6 L3.2,-3 Z" fill="'+c.skin+'"/></g><path d="M9.4,5 C5,7 3.6,14 4.6,24 L9.6,24 C10.4,16 10.4,10 9.4,5 Z" fill="'+c.skin2+'"/></g>'};

P.hand0=P.hand;
/* 1.3.0: hand kinds. default ("mitten" key) = the 1.2.1 open hand. "grip_v": fingers wrapped across a vertical rail, rail axis = hand-local y at x=0 (slot rail_axis).
   "phone": hand holding an upright phone, phone body/screen drawn in the hand (slot phone_screen). Both: wrist at origin, fingers toward +y, sd=+1 thumb on +x. */
P.hand=function(S,sd,kind){var c=S.c,o='',i,gl;
  if(kind==="grip_v"){gl=[14.6,17.6,17,14.6];
    o+='<g transform="scale('+sd+',1)"><g transform="translate(3,7) rotate(78)"><path d="M-2.7,0 L-2.7,13 A2.7,2.7 0 0 0 2.7,13 L2.7,0 Z" fill="'+c.skin+'"/></g></g>';
    o+='<path d="M-8,-3 L8,-3 C9.2,2 9.4,6 9,10 Q0,12.4 -9,10 C-9.4,6 -9.2,2 -8,-3 Z" fill="'+c.skin+'"/>';
    o+='<path d="M-8,-3 L-2.4,-3 C-3.4,2 -3.4,7 -3.2,11.2 Q-6,11 -9,10 C-9.4,6 -9.2,2 -8,-3 Z" fill="'+c.skin2+'"/>';
    for(i=0;i<4;i++)o+='<rect x="'+f(-8.6+i*.35)+'" y="'+f(6+i*5.9)+'" width="'+gl[i]+'" height="5.1" rx="2.55" fill="'+c.skin+'"/>';
    return o}
  if(kind==="phone"){
    o+='<path d="M-8,-3 L8,-3 C8.6,2 8.6,6 8.2,9 L-8.2,9 C-8.6,6 -8.6,2 -8,-3 Z" fill="'+c.skin+'"/>';
    o+='<rect x="-11.5" y="4" width="23" height="44" rx="5.5" fill="'+c.handset+'"/><rect x="-9" y="8" width="18" height="34" rx="2.6" fill="'+c.handset2+'"/>';
    for(i=0;i<3;i++)o+='<rect x="-14.6" y="'+f(14+i*7.6)+'" width="10" height="5.6" rx="2.8" fill="'+c.skin+'"/>';
    return o+'<g transform="scale('+sd+',1)"><path d="M6,12 C11,13.4 15.6,17.4 16.6,23 Q15.2,26.6 12,25.4 C9,22.4 6.4,19 4.4,16 Z" fill="'+c.skin+'"/></g>'}
  return P.hand0(S,sd)};
var KIND={point:"point",phone:"phone",grip:"grip_v"};
Pt.hand=function(G,ch,n,spec,lf){var wr=G.A["wr_"+n],el=G.A["el_"+n],S=bodyS(G,ch),rot=ang(el,wr);spec=spec||{};if(!spec.hand&&spec.abs==null)rot*=.2;if(spec.abs!=null)rot=spec.abs;rot+=nz(spec.rot,0);
  return '<g transform="translate('+f(wr[0])+','+f(wr[1])+') rotate('+f(rot)+') scale('+(U.HEAD/130)+')">'+HF.PROTO.handPaint(P.hand(S,n==="L"?1:-1,KIND[spec.hand]),G.handTint,S.c)+'</g>'};
Pt.arms=function(G,ch,only){only=typeof only==="string"?only:null;var S=bodyS(G,ch),s='';
  ["L","R"].forEach(function(n){if(only&&only!==n)return;var sh=G.A["sh_"+n],el=G.A["el_"+n],wr=G.A["wr_"+n],lu=Math.hypot(el[0]-sh[0],el[1]-sh[1]),lf=Math.hypot(wr[0]-el[0],wr[1]-el[1]);
    s+='<g transform="translate('+f(el[0])+','+f(el[1])+') rotate('+f(ang(el,wr))+') scale('+f(lf/104)+')">'+P.forearm(S)+'</g>';
    s+='<g transform="translate('+f(sh[0])+','+f(sh[1])+') rotate('+f(ang(sh,el))+') scale('+f(lu/112)+')">'+P.upper_arm(S)+'</g>';
    s+=Pt.hand(G,ch,n,G.pose[n],lf)});
  return s};
Pt.legs=function(G,ch){var A=G.A,H=U.HEAD,bk=G.bk,s="",pc=ch.pants,pc2=U.shade(pc,0.82),wt=0.52*H*bk*G.S.lw,wk=0.38*H*bk*G.S.lw,wa=0.27*H*bk*G.S.lw,cp=paper.util.capsule,ss=paper.util.sideShade,S=bodyS(G,ch);
  ["L","R"].forEach(function(n){var dir=n==="L"?-1:1,hp=A["hip_"+n],kn=A["kn_"+n],an=A["an_"+n];
    s+=cp(hp,kn,wt,wk,pc,0.012*H)+cp(kn,an,wk,wa,pc,0.03*H)+ss(hp,kn,wt,wk,pc)+ss(kn,an,wk,wa,pc);
    s+='<ellipse cx="'+f(an[0]+dir*0.05*H)+'" cy="'+f(an[1]+G.ankleH)+'" rx="'+f(0.55*H)+'" ry="'+f(0.07*H)+'" fill="#000" opacity="0.3"/>';
    s+='<g transform="translate('+f(an[0]+(G.pose.view==="side"?0:dir*5))+','+f(an[1]+G.ankleH-20*KB*0.85)+') rotate('+f(G.pose.view==="side"?0:dir*4)+') scale('+f((G.pose.view==="side"?1:dir)*KB*0.8)+','+f(KB*0.85)+')">'+P.foot(S)+'</g>';
    s+='<path d="M'+f(an[0]-wa/2-1)+','+f(an[1]-5)+' Q'+f(an[0])+','+f(an[1]-1)+' '+f(an[0]+wa/2+1)+','+f(an[1]-5)+'" stroke="'+pc2+'" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>'});
  return s};
var EX0={open:1,mt:0,mg:0,lk:0,by:0,bdL:0,bdR:0,btL:8,btR:8,shut:0,pup:1,gl:0,mc:-0.15,mw:1,mo:0,ms:0,wob:0,slide:0,gx:0,gy:0,big:0,sweat:0,gr:1};
function ex(o){var r={},k;for(k in EX0)r[k]=EX0[k];for(k in o)r[k]=o[k];return r}
var X={
  neutral_anxious:ex({open:0.92,by:-1,btL:14,btR:14,pup:0.9,mc:-0.3,mw:0.95,slide:0.12}),
  wince:ex({open:0.1,shut:1,by:4,btL:22,btR:22,pup:1,mc:-0.7,mw:0.95,wob:1,mt:1,slide:0.08}),
  side_glance:ex({open:0.9,by:-1,btL:10,btR:10,bdR:-2,pup:0.95,mc:-0.2,mw:0.95,gx:1,slide:0.12}),
  panic:ex({open:1.5,big:0.55,by:-12,btL:24,btR:24,pup:0.9,mc:-1,mw:0.52,mo:0.85,mt:0,mg:0,gr:0,sweat:1,slide:0}),
  pretend:ex({open:0.82,by:-3,btL:10,btR:10,bdR:-2,pup:0.95,mc:0.4,mw:1.2,ms:1,mo:0.16,mt:1,slide:0.1}),
  shame:ex({open:0.62,by:-4,btL:26,btR:26,pup:0.95,mc:-1,mw:0.95,gy:1,slide:0.38}),
  realize:ex({open:1.4,by:-3,bdL:-9,btL:4,btR:12,pup:1,mc:0,mw:0.65,mo:0.5,slide:0}),
  blank:ex({open:1,by:0,btL:6,btR:6,gl:1,mc:-0.1,mw:0.95,slide:0.05})
};
X.side_glance_l=ex({});for(var k0 in X.side_glance)X.side_glance_l[k0]=X.side_glance[k0];X.side_glance_l.gx=-1;
var EXPR=X;EXPR.neutral=U.merge(X.neutral_anxious,{});
var parts={};for(var pk in paper.parts)parts[pk]=paper.parts[pk];
parts.head=Pt.head;parts.hair_back=function(){return ""};parts.torso=Pt.torso;parts.neck=Pt.neck;parts.arms=Pt.arms;parts.legs=Pt.legs;
function whole(G,ch,st){var L=HF.LOOKS.vadik.parts,face=G.pose.view==="side"?nz(G.pose.face,1):1;
 if(face<0){G=JSON.parse(JSON.stringify(G));for(var a in G.A)if(Array.isArray(G.A[a]))G.A[a][0]*=-1;G.pose.face=1}
 var up=G.pose.view==="side"?L.arms(G,ch,"L")+L.torso(G,ch)+L.neck(G,ch)+L.arms(G,ch,"R")+L.head(G,ch,st):L.torso(G,ch)+L.neck(G,ch)+L.head(G,ch,st)+L.arms(G,ch,st);
 var tf='rotate('+f(G.lean)+' 0 '+f(G.torso)+')',out='<g transform="'+tf+'">'+L.hair_back(G,ch,st)+'</g>'+L.legs(G,ch,st)+'<g transform="'+tf+'">'+up+'</g>';
 return face<0?'<g transform="scale(-1,1)">'+out+'</g>':out;
}
// A raised gesture fitted to Vadik's arm span, with the palm continuing the forearm.
var POSES={stand_side:U.merge(HF.POSES.stand,{view:"side",head:{yaw:1},L:{h:null,relaxed:true,bend:1},R:{h:null,relaxed:true,bend:1}}),stand_3q:U.merge(HF.POSES.stand,{turn:.33,head:{yaw:.4}}),back_view:U.merge(HF.POSES.stand,{back:1,head:{yaw:0}}),arm_raised:U.merge(HF.POSES.arm_raised,{R:{h:null,at:"raised",bend:1,abs:null}})};
HF.LOOKS.vadik={handColor:function(G,ch){return bodyS(G,ch).c.skin},headFrame:function(G,ch){var k=U.HEAD/130;return {box:[-65*k,-157*k,130*k,139*k],pivot:[0,-28*k]}},name:"vadik",whole:whole,poses:POSES,parts:parts,handKind:paper.handKind,hand:Pt.hand,expr:EXPR,fit:{faceWrist:.6,prop:{sk:0.6,armHang:.02,armStraight:true}}};
})();

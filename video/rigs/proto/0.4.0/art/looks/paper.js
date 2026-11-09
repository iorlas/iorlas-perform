/* art/looks/paper.js - the default "paper" look: flat cut-paper renderers for every part of the proto rig.
   A look is a set of part renderers: parts.{hair_back,legs,torso,neck,head,arms} each take (G,ch[,st]) and return markup in
   actor-local space; G = geometry from the core (anchors G.A, bone lengths, style tier G.S). The core owns skeleton, poses, IK,
   expression channels and draw order; a look owns everything that is only appearance, and may ignore any character parameter.
   To add a look: write art/looks/<name>.js that registers HF.LOOKS.<name>={parts,handKind,params}; characters select it with look:"<name>". */
(function(){
var HF=window.HF=window.HF||{};HF.LOOKS=HF.LOOKS||{};
var U=HF.PROTO.util,f=U.f,cl=U.cl,nz=U.nz,shade=U.shade,hsl=U.hsl,lum=U.lum,HEAD=U.HEAD,PI=U.PI;
/* ---------------------------------------------------------------- parts: each returns markup in actor-local space */
var Pt={};
function capsule(a,b,w0,w1,col,bu){ /* tapered limb between two joints, round at both ends; bu = side bulge (calf, muscle) */
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy)||1,rot=Math.atan2(dy,dx)*180/PI-90,r0=w0/2,r1=w1/2,cx=(r0+r1)/2+2*nz(bu,0),m=f(L/2);
  return '<g transform="translate('+f(a[0])+','+f(a[1])+') rotate('+f(rot)+')"><path d="M'+f(-r0)+',0 Q'+f(-cx)+','+m+' '+f(-r1)+','+f(L)+' A'+f(r1)+','+f(r1)+' 0 0 0 '+f(r1)+','+f(L)+' Q'+f(cx)+','+m+' '+f(r0)+',0 A'+f(r0)+','+f(r0)+' 0 0 0 '+f(-r0)+',0 Z" fill="'+col+'"/></g>';
}
/* A shallow proximal curve joins the shoulder without a neck-spanning polygon.
   This stays local to the limb when the elbow crosses the chest or lifts to the face. */
function upperArm(a,b,w0,w1,col){
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,r=w0/2,e=w1/2;
  return '<g transform="translate('+f(a[0])+','+f(a[1])+') rotate('+f(Math.atan2(dy,dx)*180/PI-90)+')"><path d="M'+f(-r)+',0 Q0,'+f(-w0*.8)+' '+f(r)+',0 L'+f(e)+','+f(L)+' Q0,'+f(L+e*.5)+' '+f(-e)+','+f(L)+' Z" fill="'+col+'"/></g>';
}
function sideShade(a,b,w0,w1,col,k){ /* flat form-shadow strip on the right side of a limb (light from the top left) */
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy)||1,n=[-dy/L,dx/L];if(n[0]<0||(n[0]===0&&n[1]<0))n=[-n[0],-n[1]];
  return capsule([a[0]+n[0]*w0*0.28,a[1]+n[1]*w0*0.28],[b[0]+n[0]*w1*0.28,b[1]+n[1]*w1*0.28],w0*0.4,w1*0.4,shade(col,k||0.88));
}
Pt.legs=function(G,ch){
  var A=G.A,H=HEAD,bk=G.bk,s="",pc=ch.pants,sh=ch.shoe,lw=G.S.lw,wt=0.52*H*bk*lw,wk=0.38*H*bk*lw,wa=0.27*H*bk*lw,sole=lum(sh)>0.55?shade(sh,0.55):shade(sh,1.9),cap=shade(sh,lum(sh)>0.55?0.9:1.25);
  if(ch.outfit==="dress"||ch.outfit==="coat")pc=ch.outfit==="dress"?shade(ch.skin,0.975):ch.pants;
  ["L","R"].forEach(function(n){
    s+=capsule(A["hip_"+n],A["kn_"+n],wt,wk,pc,0.012*H)+capsule(A["kn_"+n],A["an_"+n],wk,wa,pc,0.03*H);
    if(ch.outfit!=="dress")s+=sideShade(A["hip_"+n],A["kn_"+n],wt,wk,pc)+sideShade(A["kn_"+n],A["an_"+n],wk,wa,pc);
    var an=A["an_"+n],dir=n==="L"?-1:1;
    s+='<ellipse cx="'+f(an[0]+dir*0.04*H)+'" cy="'+f(an[1]+G.ankleH)+'" rx="'+f(0.55*H)+'" ry="'+f(0.07*H)+'" fill="#000" opacity="0.3"/>';
    var th=G.ankleH,fx=an[0],fy=an[1],toe=0.42*H,heel=0.2*H;
    s+='<path d="M'+f(fx-wa/2-1)+','+f(fy-3)+' L'+f(fx+wa/2+1)+','+f(fy-3)+' L'+f(fx+wa/2+1)+','+f(fy+th*0.35)+' Q'+f(fx+dir*toe*0.9)+','+f(fy+th*0.3)+' '+f(fx+dir*toe)+','+f(fy+th*0.8)+' Q'+f(fx+dir*toe)+','+f(fy+th+1)+' '+f(fx+dir*toe*0.8)+','+f(fy+th+1)+' L'+f(fx-dir*heel)+','+f(fy+th+1)+' Q'+f(fx-dir*heel-3)+','+f(fy+th)+' '+f(fx-wa/2-1)+','+f(fy+th*0.5)+' Z" fill="'+sh+'"/>'
      +'<ellipse cx="'+f(fx+dir*toe*0.62)+'" cy="'+f(fy+th*0.55)+'" rx="'+f(toe*0.3)+'" ry="'+f(th*0.28)+'" fill="'+cap+'"/>'
      +'<rect x="'+f(Math.min(fx-dir*heel-1,fx+dir*toe))+'" y="'+f(fy+th-3)+'" width="'+f(toe+heel+1)+'" height="4" rx="2" fill="'+sole+'"/>';
  });
  return s;
};
Pt.torso=function(G,ch){
  var A=G.A,H=HEAD,sl=A.sh_L,sr=A.sh_R,hl=A.hip_L,hr=A.hip_R,top=ch.top,bk=G.bk,hem=ch.outfit==="coat"?0.95:(ch.outfit==="dress"?0.8:0.18),T=G.torso;
  var sy=sl[1],wy=T*0.55,wf=ch.body==="adult_f"?0.72:0.84,wr=G.shHalf*wf,hb=G.hipHalf+0.1*H*bk,nw=0.17*H,sx=G.shHalf+3,d1=wy-sy,d2=T-wy;
  /* shoulder slope from the neck, rounded shoulder, waist inset, hip flare, curved hem */
  var d='M'+f(-nw)+',-6 C'+f(-sx*0.55)+',-5 '+f(-sx+4)+','+f(sy-9)+' '+f(-sx)+','+f(sy+3)
    +' C'+f(-sx-0.5)+','+f(sy+0.22*d1)+' '+f(-wr-3)+','+f(wy-0.25*d1)+' '+f(-wr)+','+f(wy)
    +' C'+f(-wr)+','+f(wy+0.3*d2)+' '+f(-hb)+','+f(T-0.3*d2)+' '+f(-hb)+','+f(T)
    +' Q0,'+f(T+8)+' '+f(hb)+','+f(T)
    +' C'+f(hb)+','+f(T-0.3*d2)+' '+f(wr)+','+f(wy+0.3*d2)+' '+f(wr)+','+f(wy)
    +' C'+f(wr+3)+','+f(wy-0.25*d1)+' '+f(sx+0.5)+','+f(sy+0.22*d1)+' '+f(sx)+','+f(sy+3)
    +' C'+f(sx-4)+','+f(sy-9)+' '+f(sx*0.55)+',-5 '+f(nw)+',-6 Z';
  var out='<path d="'+d+'" fill="'+top+'"/>';
  /* flat second tone on the shadow side (light from the top left) */
  out+='<path d="M'+f(-sx+7)+','+f(sy+4)+' Q'+f(-wr*0.95)+','+f(wy*0.45)+' '+f(-wr*0.5)+','+f(wy)+' Q'+f(-wr*0.55)+','+f(wy*0.5)+' '+f(-sx+17)+','+f(sy+6)+' Z" fill="'+shade(top,1.14)+'" opacity="0.5"/>';
  out+='<path d="M'+f(wr*0.5)+','+f(sy+8)+' Q'+f(wr*0.7)+','+f(wy)+' '+f(hb*0.62)+','+f(T-6)+' L'+f(hb)+','+f(T)+' C'+f(hb)+','+f(T-0.3*d2)+' '+f(wr)+','+f(wy+0.3*d2)+' '+f(wr)+','+f(wy)+' C'+f(wr+3)+','+f(wy-0.25*d1)+' '+f(sx+0.5)+','+f(sy+0.22*d1)+' '+f(sx)+','+f(sy+3)+' L'+f(sx-4)+','+f(sy+6)+' Z" fill="'+shade(top,0.91)+'"/>';
  var y1=T+G.thigh*hem;
  if(hem>0.2&&ch.outfit!=="coat"){var ______=0,fl=ch.outfit==="coat"?hb+3:hb*1.28+4;
    out+='<path d="M'+f(-hb)+','+f(T-12)+' L'+f(hb)+','+f(T-12)+' L'+f(fl)+','+f(y1)+' Q0,'+f(y1+7)+' '+f(-fl)+','+f(y1)+' Z" fill="'+top+'"/><path d="M'+f(-fl)+','+f(y1-5)+' Q0,'+f(y1+2)+' '+f(fl)+','+f(y1-5)+' L'+f(fl)+','+f(y1)+' Q0,'+f(y1+7)+' '+f(-fl)+','+f(y1)+' Z" fill="'+shade(top,0.82)+'"/>'}
  else out+='<path d="M'+f(-hb)+','+f(T-7)+' Q0,'+f(T+1)+' '+f(hb)+','+f(T-7)+' L'+f(hb)+','+f(T)+' Q0,'+f(T+8)+' '+f(-hb)+','+f(T)+' Z" fill="'+shade(top,0.84)+'"/>';
  if(ch.outfit==="coat"){ /* body polygon with a ragged hem: 7 points, deeper and more uneven as tatter grows */
    var tt=nz(ch.tatter,0),hp="M"+f(-hb)+","+f(T-12)+" L"+f(hb)+","+f(T-12)+" L"+f(hb+3+nz(ch.flare,0)*0.55*H)+","+f(y1-6);
    for(var zi=0;zi<=6;zi++){var zx=(hb+3+nz(ch.flare,0)*0.55*H)*(1-2*zi/6),zd=(zi%2?0.2:0.05)*H*0.25+tt*H*(0.08+0.22*((zi*0.618)%1))*(zi%2?1:0.4);hp+=" L"+f(zx)+","+f(y1-6+zd)}
    out+='<path d="'+hp+' Z" fill="'+top+'"/>';
  }
  if(ch.outfit==="coat"){ /* folds: tapered darker wedges from the chest to the hem, one light wedge, and the front overlap seam */
    var f0=sy+0.2*(wy-sy),dk=shade(top,0.8),lt=shade(top,1.14);
    [[-0.62,0.1,dk],[-0.3,0.12,lt],[0.12,0.13,dk],[0.5,0.1,dk]].forEach(function(w){var x=w[0]*hb,wd=w[1]*hb;
      out+='<path d="M'+f(x)+','+f(f0)+' Q'+f(x+2)+','+f((f0+y1)/2)+' '+f(x+w[0]*7)+','+f(y1-3)+' L'+f(x+w[0]*7+wd)+','+f(y1-3)+' Q'+f(x+wd*0.4)+','+f((f0+y1)/2)+' '+f(x+1.4)+','+f(f0)+' Z" fill="'+w[2]+'" opacity="0.7"/>'});
    var by=wy+6;out+='<path d="M'+f(-wr-4)+','+f(by)+' L'+f(wr+4)+','+f(by)+' L'+f(wr+5)+','+f(by+7)+' L'+f(-wr-5)+','+f(by+7)+' Z" fill="'+shade(top,0.55)+'"/><rect x="'+f(0.1*hb-4)+'" y="'+f(by-1)+'" width="9" height="9" rx="1.5" fill="#b9a679"/>';
    out+='<path d="M'+f(0.1*hb)+',2 L'+f(0.16*hb)+','+f(y1-4)+'" stroke="'+shade(top,0.62)+'" stroke-width="2.2" stroke-linecap="round"/>';
    if(ch.lapel)[-1,1].forEach(function(q){out+='<path d="M'+f(q*6)+',-4 L'+f(q*(nw+12))+',-2 L'+f(q*10)+','+f(f0+0.5*(wy-f0))+' Z" fill="'+shade(top,0.9)+'"/>'});
    if(ch.pocket){var px=-wr*0.55,py=wy-0.1*(wy-f0);out+='<rect x="'+f(px-9)+'" y="'+f(py)+'" width="18" height="17" rx="1.5" fill="'+shade(top,0.9)+'"/>';
      if(ch.pocket==="tubes")[["#7fb8c9",-4],["#c97f7f",1],["#9ec97f",6]].forEach(function(t,i){out+='<rect x="'+f(px+t[1]-1.6)+'" y="'+f(py-7+i%2*2)+'" width="3.2" height="12" rx="1.4" fill="'+t[0]+'"/>'})}
    [0.2,0.45,0.7].forEach(function(k){out+='<circle cx="'+f(0.1*hb+k*0.06*hb-4)+'" cy="'+f(f0+k*(y1-f0))+'" r="2.4" fill="'+shade(top,0.55)+'"/>'});
  }
  return out;
};
/* hands. Local space: wrist at the origin, fingers toward +y; every kind fits in HAND = 0.75 head long; the spread thumb may extend beyond palm width.
   Kinds: open (relaxed; style from ch.hands), flat (palm shown, fingers together, thumb spread), fist, point (index out), grip (wrapped round a rod or cup), phone (holds a phone). */
function handKind(G,ch,kind,s){
  var H=HEAD,hd=G.hand,sk=ch.skin,sk2=shade(sk,0.86),sk3=shade(sk,0.975),pw=hd.palm,pl=hd.palm_len,hl=hd.len,fl=hl-pl,t=-s,out="";
  function thumb(x,y,w,l,rot){return '<g transform="translate('+f(x)+','+f(y)+') rotate('+f(rot)+')"><rect x="'+f(-w/2)+'" y="0" width="'+f(w)+'" height="'+f(l)+'" rx="'+f(w/2)+'" fill="'+sk+'"/></g>'}
  function finger(x,y0,w,l){
    return '<path d="M'+f(x)+','+f(y0)+' C'+f(x-w*.08)+','+f(y0+l*.4)+' '+f(x+w*.12)+','+f(y0+l*.72)+' '+f(x+w*.18)+','+f(y0+l-w*.35)+' Q'+f(x+w*.5)+','+f(y0+l+w*.12)+' '+f(x+w*.82)+','+f(y0+l-w*.35)+' C'+f(x+w*.88)+','+f(y0+l*.72)+' '+f(x+w*1.08)+','+f(y0+l*.4)+' '+f(x+w)+','+f(y0)+' Z" fill="'+sk+'"/>';
  }
  function spreadHand(flat){
    // Knuckles and tips form an anatomical arc: little, ring, middle, index.
    // Narrow gaps begin below the palm, so all digits remain visibly connected.
    var palm='<path d="M'+f(-pw*.34)+',0 L'+f(pw*.34)+',0 Q'+f(pw*.51)+','+f(pl*.4)+' '+f(pw*.48)+','+f(pl)+' L'+f(-pw*.48)+','+f(pl)+' Q'+f(-pw*.51)+','+f(pl*.4)+' '+f(-pw*.34)+',0 Z" fill="'+sk+'"/>',step=pw*.235,w=step*(flat?.94:.97),ratios=[.70,.94,1,.88];
    for(var j=0;j<4;j++){
      var x=-pw*.47+j*step,y=pl-4,tip=pl+fl*ratios[j];
      palm+=finger(x,y,w,tip-y);
    }
    // A broad web joins the thumb to the palm; its tip bends toward the fingers.
    palm+='<path d="M'+f(pw*.28)+','+f(pl*.24)+' Q'+f(pw*.66)+','+f(pl*.3)+' '+f(pw*(flat?1.02:.72))+','+f(pl*.71)+' Q'+f(pw*(flat?1.13:.83))+','+f(pl*.94)+' '+f(pw*(flat?.94:.64))+','+f(pl*1.02)+' Q'+f(pw*.50)+','+f(pl*.86)+' '+f(pw*.35)+','+f(pl*.72)+' Z" fill="'+sk+'"/>';
    return '<g transform="scale('+t+',1)">'+palm+'</g>';
  }
  if(kind==="fist"||kind==="grip"){
    var len=kind==="fist"?pl+fl*0.55:pl+fl*0.95,w=pw*(kind==="fist"?1.04:1.0);
    out='<rect x="'+f(-w/2)+'" y="0" width="'+f(w)+'" height="'+f(len)+'" rx="'+f(w*0.3)+'" fill="'+sk+'"/>';
    for(var i=1;i<4;i++)out+='<path d="M'+f(-w/2+3)+','+f(pl-2+i*(len-pl)/3.2)+' L'+f(w/2-3)+','+f(pl-2+i*(len-pl)/3.2)+'" stroke="'+sk2+'" stroke-width="1.5" stroke-linecap="round"/>';
    if(kind==="grip")for(var q=0;q<3;q++)out+='<rect x="'+f(s>0?w/2-4:-w/2-w*0.2+4)+'" y="'+f(pl*0.7+q*(len-pl*0.8)/3)+'" width="'+f(w*0.2)+'" height="'+f((len-pl*0.8)/3-1.5)+'" rx="3" fill="'+sk+'"/>';
    if(kind==='fist')out+='<rect x="'+f(-w*0.38)+'" y="'+f(pl*0.46)+'" width="'+f(w*0.76)+'" height="'+f(w*0.27)+'" rx="'+f(w*0.135)+'" fill="'+sk3+'"/>';else out+=thumb(t*w*0.18,pl*0.5,w*0.42,pl*0.95,t*-70);
  }else if(kind==="point"){ /* index finger out on the thumb side, the other three curled */
    var ix=t>0?pw/2-pw*0.3:-pw/2;
    out='<rect x="'+f(-pw/2)+'" y="0" width="'+f(pw)+'" height="'+f(pl+fl*0.3)+'" rx="'+f(pw*0.3)+'" fill="'+sk+'"/>'+finger(ix,pl*0.5,pw*0.3,hl-pl*0.5)
      +'<path d="M'+f(t>0?-pw/2+3:pw/2-3)+','+f(pl+fl*0.12)+' L'+f(t>0?ix-1:ix+pw*0.3+1)+','+f(pl+fl*0.12)+'" stroke="'+sk2+'" stroke-width="1.5" stroke-linecap="round"/>'+thumb(t*pw*0.42,4,pw*0.28,pl*0.7,t*-30);
  }else if(kind==="phone"){ /* upright phone gripped: thumb on the inner edge, fingertips on the outer edge */
    var pwid=0.28*H,plen=0.6*H;
    out='<rect x="'+f(-pw/2)+'" y="0" width="'+f(pw)+'" height="'+f(pl)+'" rx="'+f(pw*0.3)+'" fill="'+sk+'"/>'
      +'<rect x="'+f(-pwid/2)+'" y="'+f(pl*0.3)+'" width="'+f(pwid)+'" height="'+f(plen)+'" rx="3" fill="#232a36"/><rect x="'+f(-pwid/2+2)+'" y="'+f(pl*0.3+3)+'" width="'+f(pwid-4)+'" height="'+f(plen-9)+'" rx="2" fill="#3f4e63"/>'
      +finger(s>0?pwid/2-pw*0.12:-pwid/2-pw*0.16,pl*0.75,pw*0.28,pl*0.55)+thumb(t*pwid*0.5,pl*0.5,pw*0.26,pl*0.62,t*-10);
  }else if(kind==="flat"){
    out=spreadHand(true);
  }else if(ch.hands==="fingers"){
    out=spreadHand(false);
  }else{ /* open, mitten style */
    out='<path d="M'+f(-pw/2)+',0 L'+f(pw/2)+',0 L'+f(pw/2)+','+f(pl)+' Q'+f(pw/2)+','+f(hl)+' 0,'+f(hl)+' Q'+f(-pw/2)+','+f(hl)+' '+f(-pw/2)+','+f(pl)+' Z" fill="'+sk+'"/><path d="M0,'+f(pl+4)+' L0,'+f(hl-6)+'" stroke="'+sk2+'" stroke-width="1.5" stroke-linecap="round"/>'+thumb(t*pw*0.46,6,pw*0.27,pl*0.62,t*-26);
  }
  return out;
}
Pt.hand=function(G,ch,n,spec){
  var A=G.A,wr=A["wr_"+n],el=A["el_"+n],rot=Math.atan2(wr[1]-el[1],wr[0]-el[0])*180/PI-90,s=n==="L"?-1:1;spec=spec||{};
  if(!spec.hand&&spec.abs==null)rot*=.2; /* Vadik-world resting hand: nearly vertical, independent of forearm tilt. */
  if(spec.abs!=null)rot=spec.abs;rot+=nz(spec.rot,0);
  return '<g transform="translate('+f(wr[0])+','+f(wr[1])+') rotate('+f(rot)+')">'+handKind(G,ch,spec.hand||"open",s)+'</g>';
};
Pt.arms=function(G,ch,names){
  var A=G.A,H=HEAD,bk=G.bk*G.S.lw,out="",long=ch.outfit==="coat",tee=ch.outfit==="tee",dress=ch.outfit==="dress";
  (names||["L","R"]).forEach(function(n){
    var sh=A["sh_"+n],el=A["el_"+n],wr=A["wr_"+n],wu=.24*H*bk,we=.20*H*bk,wf=.20*H*bk,ww=.16*H*bk;
    // Thin overlapping shapes keep the elbow connected without doubled biceps or cuff discs.
    out+='<g data-arm="'+n+'">'+capsule(el,wr,wf,ww,long?ch.top:ch.skin);
    if(tee){
      var k=.50,m=[sh[0]+(el[0]-sh[0])*k,sh[1]+(el[1]-sh[1])*k];
      out+=upperArm(sh,el,wu,we,ch.skin)+upperArm(sh,m,.36*H*bk,.31*H*bk,ch.top);
    }else out+=upperArm(sh,el,dress?wu:.32*H*bk,dress?we:.25*H*bk,dress?ch.skin:ch.top);
    out+=Pt.hand(G,ch,n,G.pose[n])+'</g>';
  });
  return out;
};
/* neck + neckline slot (crew v collar turtle) + accent accessory slot (scarf lanyard) */
Pt.neck=function(G,ch){
  var H=HEAD,w=0.3*H,sk=ch.skin,top=ch.top,ac=ch.accent,nl=ch.neckline,out='<path d="M'+f(-w/2)+',-14 L'+f(w/2)+',-14 L'+f(w/2)+',6 L'+f(-w/2)+',6 Z" fill="'+shade(sk,0.975)+'"/><path d="M'+f(-w/2)+',-14 L'+f(w/2)+',-14 L'+f(w/2)+',-7 Q0,-1 '+f(-w/2)+',-7 Z" fill="'+shade(sk,0.8)+'"/>';
  if(ch.outfit==="dress"&&!nl)nl="scoop";
  if(nl==="v")out+='<path d="M'+f(-w/2-2)+',-3 L0,18 L'+f(w/2+2)+',-3 Z" fill="'+shade(sk,0.975)+'"/><path d="M'+f(-w/2-3)+',-4 L0,20 L'+f(w/2+3)+',-4" stroke="'+shade(top,0.78)+'" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
  else if(nl==="scoop")out+='<path d="M'+f(-w/2-4)+',-3 Q0,16 '+f(w/2+4)+',-3 Z" fill="'+shade(sk,0.975)+'"/><path d="M'+f(-w/2-5)+',-3 Q0,18 '+f(w/2+5)+',-3" stroke="'+shade(top,0.78)+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else if(nl==="collar"){var cw="#f1ede4";
    out+='<path d="M'+f(-w/2-1)+',-6 L'+f(w/2+1)+',-6 L0,12 Z" fill="'+shade(sk,0.975)+'"/><path d="M'+f(-w/2-2)+',-9 L-1,9 L'+f(-w/2-12)+',8 Z" fill="'+cw+'"/><path d="M'+f(w/2+2)+',-9 L1,9 L'+f(w/2+12)+',8 Z" fill="'+cw+'"/>'
      +'<path d="M0,7 L-4.5,12 L-3.5,36 L0,41 L3.5,36 L4.5,12 Z" fill="'+(ac||shade(top,0.7))+'"/>'}
  else if(nl==="turtle")out+='<rect x="'+f(-w/2-2)+'" y="-13" width="'+f(w+4)+'" height="17" rx="6" fill="'+shade(top,1.08)+'"/>';
  else out+='<path d="M'+f(-w/2-3)+',-3 Q0,10 '+f(w/2+3)+',-3" stroke="'+shade(top,0.78)+'" stroke-width="4" fill="none" stroke-linecap="round"/>';
  if(ch.acc==="scarf"&&ac)out+='<path d="M'+f(-w/2-7)+',-6 Q0,9 '+f(w/2+7)+',-6 L'+f(w/2+9)+',3 Q0,18 '+f(-w/2-9)+',3 Z" fill="'+ac+'"/><path d="M5,9 L21,11 L19,40 L3,35 Z" fill="'+shade(ac,0.84)+'"/>';
  if(ch.acc==="lanyard"&&ac)out+='<path d="M'+f(-w/2-1)+',-6 L0,30 L'+f(w/2+1)+',-6" stroke="'+ac+'" stroke-width="2.6" fill="none" stroke-linejoin="round"/><rect x="-7" y="29" width="14" height="18" rx="2.5" fill="#f1ede4"/><rect x="-7" y="29" width="14" height="5" rx="2" fill="'+ac+'"/>';
  return out;
};
/* hair back layer (behind head/neck) */
Pt.hair_back=function(G,ch){
  var H=HEAD,c=ch.hair,hs=ch.hairStyle,cy=-0.625*H,hb=shade(c,0.85);
  if(hs==="long")return '<path d="M'+f(-0.46*H)+','+f(cy-4)+' Q'+f(-0.52*H)+','+f(cy+0.9*H)+' '+f(-0.64*H)+','+f(0.55*H)+' Q0,'+f(0.66*H)+' '+f(0.64*H)+','+f(0.55*H)+' Q'+f(0.52*H)+','+f(cy+0.9*H)+' '+f(0.46*H)+','+f(cy-4)+' Z" fill="'+hb+'"/>';
  if(hs==="bob"){var w=0.5*H,by=cy+0.5*H;return '<path d="M'+f(-w+4)+','+f(cy-4)+' C'+f(-w-6)+','+f(cy+0.3*H)+' '+f(-w-4)+','+f(by-6)+' '+f(-w+2)+','+f(by)+' Q'+f(-w*0.6)+','+f(by+9)+' '+f(-w*0.25)+','+f(by-1)+' Q0,'+f(by+9)+' '+f(w*0.25)+','+f(by-1)+' Q'+f(w*0.6)+','+f(by+9)+' '+f(w-2)+','+f(by)+' C'+f(w+4)+','+f(by-6)+' '+f(w+6)+','+f(cy+0.3*H)+' '+f(w-4)+','+f(cy-4)+' Z" fill="'+hb+'"/>'}
  if(hs==="ponytail")return '<g transform="rotate(-8 '+f(0.4*H)+' '+f(cy)+')"><path d="M'+f(0.36*H)+','+f(cy-4)+' Q'+f(0.8*H)+','+f(cy+0.1*H)+' '+f(0.68*H)+','+f(cy+0.95*H)+' Q'+f(0.56*H)+','+f(cy+0.4*H)+' '+f(0.34*H)+','+f(cy+10)+' Z" fill="'+hb+'"/></g>';
  return "";
};
// Back hair shares both the head-local pose and the upper-body frame applied by the core.
var hairBack=Pt.hair_back;
Pt.hair_back=function(G,ch){
  var hd=G.pose.head||{};
  return '<g transform="translate('+f(nz(hd.dx,0))+','+f(nz(hd.dy,0))+') rotate('+f(nz(hd.tilt,0))+' 0 -8)">'+hairBack(G,ch)+'</g>';
};
Pt.head=function(G,ch,st){
  var H=HEAD,cy=-0.625*H,pose=G.pose,hd=pose.head||{},ex=st.ex,sk=ch.skin,S=G.S,rx=0.42*H*S.headW,ry=0.5*H,hs=ch.hairStyle,c=ch.hair,out="";
  var gx=cl(nz(ex.gx,0),-1.5,1.5),gy=cl(nz(ex.gy,0),-1.5,1.5),yaw=nz(hd.yaw,0),fx=yaw*0.12*H,fxn=fx*0.5,top=cy-ry,hy=cy-0.75*(ry+7);
  var bc=ch.beardC||shade(c==="#e8e8e8"?"#bdbdbd":c,0.75),woman=ch.body==="adult_f"||ch.body==="child";
  var JF={oval:[0.45,0.62],round:[0.64,0.76],square:[0.84,0.82]}[ch.face]||[0.45,0.62],jf=JF[0],jy=JF[1];
  var hc=ch.hoodC||"#1b1d26",hrx=rx*0.95,shy=G.A.sh_L[1],shx=G.shHalf;
  if(ch.hood){ /* lining behind the face, back-fall lump behind the neck, mantle over the shoulders */
    out+='<ellipse cx="'+f(-2)+'" cy="'+f(cy+0.58*H)+'" rx="'+f(rx*1.25)+'" ry="'+f(0.17*H)+'" fill="'+shade(hc,0.8)+'"/>'
      +'<path d="M'+f(-rx-10)+','+f(cy+0.55*H)+' Q'+f(-shx*1.05)+','+f(cy+0.7*H)+' '+f(-shx-12)+','+f(shy+14)+' Q0,'+f(shy+30)+' '+f(shx+12)+','+f(shy+14)+' Q'+f(shx*1.05)+','+f(cy+0.7*H)+' '+f(rx+10)+','+f(cy+0.55*H)+' Z" fill="'+hc+'"/>'
      +'<path d="M'+f(-hrx-6)+','+f(cy+0.55*H)+' C'+f(-hrx-8)+','+f(cy-ry*0.9)+' '+f(hrx+8)+','+f(cy-ry*0.9)+' '+f(hrx+6)+','+f(cy+0.55*H)+' Z" fill="'+shade(hc,0.5)+'"/>'}
  /* back mass of short hair, peeks out around the skull */
  if(hs==="short"||hs==="spiky")out+='<ellipse cx="0" cy="'+f(cy-0.04*H)+'" rx="'+f(rx+0.045*H)+'" ry="'+f(ry*0.98)+'" fill="'+shade(c,0.85)+'"/>';
  /* ears with an inner shape */
  if(!ch.hood)[-1,1].forEach(function(s){var eK=nz(ch.ears,1);out+='<ellipse cx="'+f(s*(rx-1+(eK-1)*0.05*H))+'" cy="'+f(cy+5)+'" rx="'+f(0.07*H*eK)+'" ry="'+f(0.1*H*eK)+'" fill="'+shade(sk,0.975)+'"/><ellipse cx="'+f(s*(rx+(eK-1)*0.05*H))+'" cy="'+f(cy+5)+'" rx="'+f(0.03*H*eK)+'" ry="'+f(0.055*H*eK)+'" fill="'+shade(sk,0.8)+'"/>'});
  if(ch.cig&&!ch.hood)out+='<g transform="rotate(-20 '+f(rx-6)+' '+f(cy-0.08*H)+')"><rect x="'+f(rx-9)+'" y="'+f(cy-0.08*H-1.6)+'" width="'+f(0.26*H)+'" height="3.2" rx="1.2" fill="#f1ede4"/><rect x="'+f(rx-9+0.26*H-4)+'" y="'+f(cy-0.08*H-1.6)+'" width="4" height="3.2" rx="1.2" fill="#d98a3d"/></g>';
  /* face: skull + jaw (oval / round / square) */
  var jaw=' C'+f(rx)+','+f(cy+ry*jy)+' '+f(rx*jf)+','+f(cy+ry*.96)+' '+f(rx*.22)+','+f(cy+ry)+' Q0,'+f(cy+ry*1.04)+' '+f(-rx*.22)+','+f(cy+ry)+' C'+f(-rx*jf)+','+f(cy+ry*.96)+' '+f(-rx)+','+f(cy+ry*jy)+' '+f(-rx)+','+f(cy);
  out+='<path d="M'+f(-rx)+','+f(cy)+' C'+f(-rx)+','+f(cy-ry*1.02)+' '+f(rx)+','+f(cy-ry*1.02)+' '+f(rx)+','+f(cy)+jaw+' Z" fill="'+sk+'"/>';
  if(ch.cheeks!=null?ch.cheeks:woman)[-1,1].forEach(function(s){out+='<ellipse cx="'+f(s*0.27*H+fx)+'" cy="'+f(cy+0.2*H)+'" rx="'+f(0.075*H)+'" ry="'+f(0.048*H)+'" fill="#e07a6a" opacity="0.3"/>'});
  /* eyes: white, iris, pupil, highlight, upper lid */
  var ey=cy+0.06*H,es=0.2*H,eo=cl(ex.open,0.05,1.35),erx=0.105*H*S.eyeK,ery=0.11*H*S.eyeK,ir=0.061*H*S.eyeK,hl=nz(ex.hl,1),pup=nz(ex.pup,1),lidc=sk;
  [-1,1].forEach(function(s){
    var x=s*es+fx;
    if(eo<0.25)out+='<path d="M'+f(x-erx)+','+f(ey)+' Q'+f(x)+','+f(ey+ery*0.95)+' '+f(x+erx)+','+f(ey)+'" stroke="'+ch.eye+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    else if(ch.eyes==="pits")out+='<ellipse cx="'+f(x)+'" cy="'+f(ey)+'" rx="'+f(erx*0.95)+'" ry="'+f(ery*0.9*Math.min(eo,1.1))+'" fill="#07080c"/>';
    else if(ch.eyes==="dots")out+='<ellipse cx="'+f(x)+'" cy="'+f(ey)+'" rx="'+f(erx*0.5)+'" ry="'+f(erx*0.5*Math.min(eo,1))+'" fill="'+ch.eye+'"/><circle cx="'+f(x+erx*0.16)+'" cy="'+f(ey-erx*0.18)+'" r="'+f(erx*0.17)+'" fill="#fff" opacity="'+f(hl)+'"/>';
    else{
      var ix=x+gx*(erx-ir)*0.8,iy=ey+gy*(ery-ir)*0.8+1,cover=cl(0.2+(1-eo)*0.9,0,0.9),yl=ey-ery+2*ery*cover,hw=erx*Math.sqrt(Math.max(0,1-Math.pow((yl-ey)/ery,2)));
      out+='<ellipse cx="'+f(x)+'" cy="'+f(ey)+'" rx="'+f(erx)+'" ry="'+f(ery)+'" fill="#f7f3ea"/>'
        +'<circle cx="'+f(ix)+'" cy="'+f(iy)+'" r="'+f(ir*(0.85+0.15*pup))+'" fill="'+shade(ch.eye,2)+'"/><circle cx="'+f(ix)+'" cy="'+f(iy)+'" r="'+f(ir*0.52*pup)+'" fill="'+shade(ch.eye,0.5)+'"/>'
        +'<circle cx="'+f(ix+0.03*H)+'" cy="'+f(iy-0.03*H)+'" r="'+f(0.025*H*S.eyeK)+'" fill="#fff" opacity="'+f(hl)+'"/>';
      if(cover>0.02)out+='<rect x="'+f(x-erx-1)+'" y="'+f(ey-ery-1)+'" width="'+f(2*erx+2)+'" height="'+f(yl-ey+ery+1)+'" fill="'+lidc+'"/>';
      out+=cover>0.02?'<path d="M'+f(x-hw-0.5)+','+f(yl)+' L'+f(x+hw+0.5)+','+f(yl)+'" stroke="'+shade(ch.eye,0.8)+'" stroke-width="'+(woman?2.2:1.8)+'" stroke-linecap="round"/>':'<path d="M'+f(x-erx)+','+f(ey)+' A'+f(erx)+','+f(ery)+' 0 0 1 '+f(x+erx)+','+f(ey)+'" stroke="'+shade(ch.eye,0.8)+'" stroke-width="'+(woman?2.2:1.8)+'" fill="none" stroke-linecap="round"/>';
    }
  });
  /* glasses: thin frames, small rounded-rect or oval lenses, a short bridge and temples to the ears */
  if(ch.glasses&&ch.glasses!=="none"){var gc=ch.glassC||"#2c2a33",gw=0.165*H,gh=(ch.glasses==="square"?0.125:0.14)*H,sun=ch.glasses==="sun",gsw=sun?0:1.9*nz(ch.glassT,1),gcr=ch.glasses==="round"?gh:0.05*H;
    [-1,1].forEach(function(s){var x=s*es+fx;
      out+=ch.glasses==="round"?'<ellipse cx="'+f(x)+'" cy="'+f(ey)+'" rx="'+f(gw)+'" ry="'+f(gh)+'" fill="'+(sun?gc:"#cfe3ee")+'" fill-opacity="'+(sun?0.92:0.2)+'" stroke="'+gc+'" stroke-width="'+gsw+'"/>'
       :'<rect x="'+f(x-gw)+'" y="'+f(ey-gh)+'" width="'+f(gw*2)+'" height="'+f(gh*2)+'" rx="'+f(gcr)+'" fill="'+(sun?gc:"#cfe3ee")+'" fill-opacity="'+(sun?0.92:0.2)+'" stroke="'+gc+'" stroke-width="'+gsw+'"/>';
      if(!sun)out+='<path d="M'+f(x-gw*0.55)+','+f(ey+gh*0.55)+' L'+f(x-gw*0.05)+','+f(ey-gh*0.6)+' L'+f(x+gw*0.2)+','+f(ey-gh*0.6)+' L'+f(x-gw*0.3)+','+f(ey+gh*0.55)+' Z" fill="#fff" opacity="0.4"/>';
      out+='<path d="M'+f(x+s*gw)+','+f(ey-gh*0.4)+' L'+f(s*(rx-1)+fx)+','+f(ey-gh*0.2)+'" stroke="'+gc+'" stroke-width="1.6" fill="none"/>'});
    out+='<path d="M'+f(-es+gw+fx)+','+f(ey-gh*0.3)+' Q'+f(fx)+','+f(ey-gh*0.9)+' '+f(es-gw+fx)+','+f(ey-gh*0.3)+'" stroke="'+gc+'" stroke-width="1.8" fill="none"/>'}
  /* brows: tapered wedges */
  var bs=ch.brows||"wedge";
  if(bs!=="none")[-1,1].forEach(function(s){
    var x=s*es+fx,tv=(s<0?ex.bl:ex.br),by=ey-0.21*H+ex.by*0.4-(s<0?nz(ex.bdL,0):nz(ex.bdR,0))*0.4,bw=(bs==="bushy"?0.1:0.085)*H,th=bs==="bushy"?7:3.6,ar=bs==="bushy"?2.4:1.6;
    out+='<g transform="translate('+f(x)+','+f(by)+') rotate('+f(s*tv)+')"><path d="M'+f(-s*bw)+','+f(-th/2)+' Q0,'+f(-th/2-ar)+' '+f(s*bw)+',-0.9 L'+f(s*bw)+',0.9 Q0,'+f(th/2-ar*0.5)+' '+f(-s*bw)+','+f(th/2)+' Z" fill="'+bc+'" stroke="'+bc+'" stroke-width="1.4" stroke-linejoin="round"/></g>'});
  /* Nose has a bridge and a rounded tip, plus one flat shadow plane. */
  var ns=ch.nose||"button",ny=cy+0.18*H;
  if(ns==="long")out+='<path d="M'+f(fxn-.025*H)+','+f(ny-.17*H)+' L'+f(fxn+.025*H)+','+f(ny-.17*H)+' L'+f(fxn+.065*H)+','+f(ny+.02*H)+' Q'+f(fxn)+','+f(ny+.085*H)+' '+f(fxn-.065*H)+','+f(ny+.02*H)+' Z" fill="'+shade(sk,.87)+'"/>';
  else if(ns==="ball")out+='<circle cx="'+f(fxn)+'" cy="'+f(ny)+'" r="'+f(.062*H)+'" fill="'+shade(sk,.85)+'"/>';
  else if(ns!=="none"){
    out+='<path d="M'+f(fxn-.022*H)+','+f(ny-.135*H)+' Q'+f(fxn-.034*H)+','+f(ny-.065*H)+' '+f(fxn-.035*H)+','+f(ny-.028*H)+' C'+f(fxn-.085*H)+','+f(ny-.018*H)+' '+f(fxn-.08*H)+','+f(ny+.065*H)+' '+f(fxn)+','+f(ny+.065*H)+' C'+f(fxn+.08*H)+','+f(ny+.065*H)+' '+f(fxn+.085*H)+','+f(ny-.018*H)+' '+f(fxn+.035*H)+','+f(ny-.028*H)+' Q'+f(fxn+.034*H)+','+f(ny-.065*H)+' '+f(fxn+.022*H)+','+f(ny-.135*H)+' Z" fill="'+shade(sk,.94)+'"/>';
    out+='<path d="M'+f(fxn+.012*H)+','+f(ny-.12*H)+' Q'+f(fxn+.01*H)+','+f(ny-.04*H)+' '+f(fxn+.045*H)+','+f(ny-.025*H)+' Q'+f(fxn+.085*H)+','+f(ny+.04*H)+' '+f(fxn+.005*H)+','+f(ny+.065*H)+' Q'+f(fxn+.035*H)+','+f(ny+.025*H)+' '+f(fxn+.012*H)+','+f(ny-.12*H)+' Z" fill="'+shade(sk,.81)+'"/>';
  }
  if(ns!=="none"){
    out+='<ellipse cx="'+f(fxn-.018*H)+'" cy="'+f(ny+.01*H)+'" rx="'+f(.024*H)+'" ry="'+f(.017*H)+'" fill="'+shade(sk,1.12)+'"/>';
    [-1,1].forEach(function(sd){out+='<ellipse cx="'+f(fxn+sd*.037*H)+'" cy="'+f(ny+.038*H)+'" rx="'+f(.01*H)+'" ry="'+f(.007*H)+'" fill="'+shade(sk,.68)+'"/>'});
  }
  /* mustache sits between nose and mouth */
  var ym=cy+0.285*H;
  if(ch.beard==="mustache"||ch.beard==="goatee")out+='<path d="M'+f(-0.21*H+fxn)+','+f(ym+2)+' Q'+f(-0.1*H+fxn)+','+f(ym-6)+' '+f(fxn)+','+f(ym-1.5)+' Q'+f(0.1*H+fxn)+','+f(ym-6)+' '+f(0.21*H+fxn)+','+f(ym+2)+' Q'+f(0.1*H+fxn)+','+f(ym+4)+' '+f(fxn)+','+f(ym+1)+' Q'+f(-0.1*H+fxn)+','+f(ym+4)+' '+f(-0.21*H+fxn)+','+f(ym+2)+' Z" fill="'+bc+'"/>';
  /* Speech opens in the centre; the corners stay on the expression's resting line. */
  var eff=1-(1-cl(nz(ex.mo,0),0,1))*(1-cl(nz(st.mouth,0),0,1)),
      my=cy+.35*H,mw=.15*H*ex.mw,mc=ex.mc*.06*H,
      mouthLeft=my,mouthRight=my-nz(ex.ms,0)*.025*H,mid=(mouthLeft+mouthRight)/2+mc*(1-eff*.65),
      topY=mid-eff*.018*H,bottomY=mid+eff*.11*H,mouthId='pr'+(G.uid||0)+'paperMouth';
  var upper='M'+f(fxn-mw)+','+f(mouthLeft)+' C'+f(fxn-mw*.7)+','+f(mouthLeft)+' '+f(fxn-mw*.4)+','+f(topY)+' '+f(fxn)+','+f(topY)
    +' C'+f(fxn+mw*.4)+','+f(topY)+' '+f(fxn+mw*.7)+','+f(mouthRight)+' '+f(fxn+mw)+','+f(mouthRight);
  var lower=' C'+f(fxn+mw*.7)+','+f(mouthRight+eff*.012*H)+' '+f(fxn+mw*.5)+','+f(bottomY)+' '+f(fxn)+','+f(bottomY)
    +' C'+f(fxn-mw*.5)+','+f(bottomY)+' '+f(fxn-mw*.7)+','+f(mouthLeft+eff*.012*H)+' '+f(fxn-mw)+','+f(mouthLeft);
  out+='<g data-slot="mouth" data-open="'+f(eff)+'">';
  if(eff>.035){
    var opening=upper+lower+' Z',depth=bottomY-topY,teeth=Math.min(.024*H,depth*.22);
    out+='<defs><clipPath id="'+mouthId+'"><path d="'+opening+'"/></clipPath></defs><path data-aperture="mouth" d="'+opening+'" fill="#512a2b"/>';
    out+='<g clip-path="url(#'+mouthId+')"><path d="'+upper+' L'+f(fxn+mw)+','+f(topY+teeth)+' Q'+f(fxn)+','+f(topY+teeth*1.25)+' '+f(fxn-mw)+','+f(topY+teeth)+' Z" fill="#f4efe6"/>';
    if(eff>.5)out+='<ellipse cx="'+f(fxn)+'" cy="'+f(bottomY-depth*.17)+'" rx="'+f(mw*.32)+'" mouthRight="'+f(depth*.15)+'" fill="#ad6266"/>';
    out+='</g><path d="M'+f(fxn+mw)+','+f(mouthRight)+lower+'" stroke="'+ch.lip+'" stroke-width="1.1" stroke-linecap="round" fill="none"/>';
  }else out+='<path d="'+upper+'" stroke="'+ch.lip+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  out+='</g>';
  if(ch.beard==="goatee")out+='<ellipse cx="'+f(fxn)+'" cy="'+f(cy+0.47*H)+'" rx="'+f(0.09*H)+'" ry="'+f(0.05*H)+'" fill="'+bc+'"/>';
  /* hair front: 3 shapes = back mass (above), cap with a scalloped fringe, highlight crescent */
  var crescent='<path d="M'+f(-rx*0.78)+','+f(cy-ry*0.45)+' Q'+f(-rx*0.5)+','+f(hy-0.5)+' '+f(rx*0.2)+','+f(hy+0.8)+' Q'+f(-rx*0.3)+','+f(hy+0.1*H)+' '+f(-rx*0.78)+','+f(cy-ry*0.45)+' Z" fill="'+shade(c,1.3)+'" opacity="0.85"/>';
  function hairline(drop,N,dip){var d='M'+f(-rx-2)+','+f(drop)+' C'+f(-rx-6)+','+f(top-3)+' '+f(rx*0.55)+','+f(top-16)+' '+f(rx+3)+','+f(drop)+' L'+f(rx-1)+','+f(cy-0.12*H);
    var yl=function(x){return cy-0.3*H+0.17*H*Math.pow(x/rx,2)},xa=rx*0.92;
    for(var i=0;i<N;i++){var x1=xa*(1-2*(i+1)/N),x0=xa*(1-2*i/N),xm=(x0+x1)/2;d+=' Q'+f(xm)+','+f(yl(xm)+dip*(1+0.4*Math.sin(i*2.1)))+' '+f(x1)+','+f(yl(x1))}
    return d+' L'+f(-rx+1)+','+f(cy-0.12*H)+' Z'}
  if(ch.hood){}
  else if(hs==="short"||hs==="spiky"){
    if(hs==="spiky")for(var sp=-2;sp<=2;sp++){var bx=sp*rx*0.4,yb=hy+Math.pow(bx/rx,2)*(cy-hy)*0.9+4;out+='<path d="M'+f(bx-rx*0.17)+','+f(yb)+' L'+f(bx+sp*3+1)+','+f(yb-0.2*H*nz(ch.spike,1)*(1-0.12*Math.abs(sp)))+' L'+f(bx+rx*0.17)+','+f(yb)+' Z" fill="'+c+'"/>';}
    out+='<path d="'+hairline(cy-2,hs==="spiky"?3:5,0.065*H)+'" fill="'+c+'"/>'+crescent}
  else if(hs==="sides")[-1,1].forEach(function(s){out+='<path d="M'+f(s*(rx+4))+','+f(cy+0.14*H)+' C'+f(s*(rx+8))+','+f(cy-0.08*H)+' '+f(s*(rx+1))+','+f(cy-0.2*H)+' '+f(s*rx*0.82)+','+f(cy-0.26*H)+' C'+f(s*rx*0.86)+','+f(cy-0.16*H)+' '+f(s*(rx-4))+','+f(cy-0.04*H)+' '+f(s*(rx-3))+','+f(cy+0.16*H)+' Z" fill="'+c+'"/>'});
  else if(hs==="long"||hs==="ponytail"||hs==="bob")out+='<path d="M'+f(-rx-2)+','+f(cy+6)+' C'+f(-rx-6)+','+f(top-7)+' '+f(rx+6)+','+f(top-7)+' '+f(rx+2)+','+f(cy+6)+' C'+f(rx-2)+','+f(cy-0.1*H)+' '+f(rx*0.2)+','+f(cy-0.34*H)+' '+f(-rx*0.45)+','+f(cy-0.3*H)+' C'+f(-rx+2)+','+f(cy-0.18*H)+' '+f(-rx-1)+','+f(cy-0.02*H)+' '+f(-rx-2)+','+f(cy+6)+' Z" fill="'+c+'"/>'+crescent;
  else if(hs==="buzz")out+='<path d="M'+f(-rx)+','+f(cy-4)+' C'+f(-rx-1)+','+f(top-2)+' '+f(rx+1)+','+f(top-2)+' '+f(rx)+','+f(cy-4)+' C'+f(rx-6)+','+f(cy-0.4*H)+' '+f(-rx+6)+','+f(cy-0.4*H)+' '+f(-rx)+','+f(cy-4)+' Z" fill="'+c+'" opacity="0.85"/>';
  else if(hs==="scarf"){ /* headscarf: wraps the whole head, face oval left open, knot under the chin */
    out+='<path d="M'+f(-rx-7)+','+f(cy+10)+' C'+f(-rx-12)+','+f(top-10)+' '+f(rx+12)+','+f(top-10)+' '+f(rx+7)+','+f(cy+10)+' C'+f(rx+4)+','+f(cy+0.58*H)+' '+f(rx*0.5)+','+f(cy+0.7*H)+' 0,'+f(cy+0.72*H)+' C'+f(-rx*0.5)+','+f(cy+0.7*H)+' '+f(-rx-4)+','+f(cy+0.58*H)+' '+f(-rx-7)+','+f(cy+10)+' Z M'+f(-rx*0.78)+','+f(cy+2)+' C'+f(-rx*0.8)+','+f(cy-0.36*H)+' '+f(rx*0.8)+','+f(cy-0.36*H)+' '+f(rx*0.78)+','+f(cy+2)+' C'+f(rx*0.8)+','+f(cy+0.5*H)+' '+f(rx*0.4)+','+f(cy+0.88*H)+' 0,'+f(cy+0.9*H)+' C'+f(-rx*0.4)+','+f(cy+0.88*H)+' '+f(-rx*0.8)+','+f(cy+0.5*H)+' '+f(-rx*0.78)+','+f(cy+2)+' Z" fill="'+c+'" fill-rule="evenodd"/>';
    out+='<ellipse cx="0" cy="'+f(cy+0.74*H)+'" rx="'+f(0.16*H)+'" ry="'+f(0.1*H)+'" fill="'+shade(c,0.82)+'"/>';
  }
  if(ch.hood){ /* hooded figure: reveal 1 = face lit, 0 = face lost in shadow, only two pale eyes */
    var rv=cl(nz(st.reveal,1),0,1);
    if(rv<1){out+='<ellipse cx="0" cy="'+f(cy+0.07*H)+'" rx="'+f(rx+5)+'" ry="'+f(ry*1.08)+'" fill="#030407" opacity="'+f((1-rv)*0.97)+'"/>';
      [-1,1].forEach(function(s){out+='<ellipse cx="'+f(s*es*1.12+fx)+'" cy="'+f(ey+(s>0?2:0))+'" rx="'+f(erx*(s<0?0.66:0.58))+'" ry="'+f(ery*0.3)+'" fill="#e9f2e4" opacity="'+f((1-rv)*0.9)+'"/>'})}
    var arch='M'+f(-hrx)+','+f(cy+0.5*H)+' C'+f(-hrx-4)+','+f(cy-ry*0.84)+' '+f(hrx+4)+','+f(cy-ry*0.84)+' '+f(hrx)+','+f(cy+0.5*H);
    if(rv>0)out+='<path d="'+arch+'" stroke="#04050a" stroke-width="12" fill="none" opacity="'+f(0.38*rv)+'"/><path d="M'+f(-rx+1)+','+f(cy+6)+' C'+f(-rx)+','+f(cy-ry*0.84)+' '+f(rx)+','+f(cy-ry*0.84)+' '+f(rx-1)+','+f(cy+6)+' Q0,'+f(cy-0.14*H)+' '+f(-rx+1)+','+f(cy+6)+' Z" fill="#04050a" opacity="'+f(0.34*rv)+'"/>';
    var lean=5,hpk=top-20;
    out+='<path d="M'+f(-rx-9)+','+f(cy+0.62*H)+' Q'+f(-rx-16)+','+f(cy-0.45*H)+' '+f(lean)+','+f(hpk-2)+' Q'+f(rx+16)+','+f(cy-0.45*H)+' '+f(rx+9)+','+f(cy+0.62*H)+' L'+f(hrx)+','+f(cy+0.5*H)+' C'+f(hrx+4)+','+f(cy-ry*0.84)+' '+f(-hrx-4)+','+f(cy-ry*0.84)+' '+f(-hrx)+','+f(cy+0.5*H)+' Z" fill="'+hc+'"/>';
    /* two fold wedges and a rim light on the hood fabric, a dark lining edge inside the opening */
    out+='<path d="M'+f(rx*0.45+lean)+','+f(hpk+5)+' Q'+f(rx*1.0+lean)+','+f(cy-0.6*H)+' '+f(rx+7)+','+f(cy+0.3*H)+' L'+f(rx-1)+','+f(cy+0.3*H)+' Q'+f(rx*0.75)+','+f(cy-0.3*H)+' '+f(rx*0.45+lean-5)+','+f(hpk+5)+' Z" fill="'+shade(hc,0.7)+'" opacity="0.8"/>'
      +'<path d="M'+f(-rx-1)+','+f(cy+0.3*H)+' Q'+f(-rx-3)+','+f(cy-0.5*H)+' '+f(lean*0.5-2)+','+f(hpk+7)+'" stroke="'+shade(hc,1.5)+'" stroke-width="2.2" fill="none" opacity="0.45" stroke-linecap="round"/>'
      +'<path d="'+arch+' L'+f(hrx-5)+','+f(cy+0.5*H)+' C'+f(hrx-2)+','+f(cy-ry*0.7)+' '+f(-hrx+2)+','+f(cy-ry*0.7)+' '+f(-hrx+5)+','+f(cy+0.5*H)+' Z" fill="'+shade(hc,0.5)+'"/>';
  }
  return '<g transform="translate('+f(nz(hd.dx,0))+','+f(nz(hd.dy,0))+') rotate('+f(nz(hd.tilt,0))+' 0 -8)">'+out+'</g>';
};


var originalHandKind=handKind;
handKind=function(G,ch,kind,side){return '<g transform="scale(.72)">'+HF.PROTO.handPaint(originalHandKind(G,ch,kind,side),G.handTint!==undefined?G.handTint:ch.handTint,{skin:ch.skin})+'</g>'};
HF.LOOKS.paper={name:"paper",parts:{hair_back:Pt.hair_back,legs:Pt.legs,torso:Pt.torso,neck:Pt.neck,head:Pt.head,arms:Pt.arms},handKind:handKind,hand:Pt.hand,util:{capsule:capsule,sideShade:sideShade,handScale:.72},fit:{prop:{armHang:.02,armStraight:true}}};
})();

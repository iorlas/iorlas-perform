/* art/proto_cut.js - parametric prototype rig "proto". One drawing module, any number of characters.
   Registers: HF.RIG.proto (data + geometry), HF.RIGS.proto (draw(st,ch) -> svg markup in actor-local space),
   HF.EXPR (3 expressions), HF.POSES (3 poses), HF.CHARS.<name> for every variant given to HF.PROTO.define().
   Local space: origin = neck base, +y down, units px, 1 head = HEAD px. Every length below is written in heads (HEAD * n) so that
   world.json (1 head = 0.25 m) turns px into metres. A character is DATA (ch), never new drawing code:
     ch = {body, build, hair, hairStyle, skin, top, pants, shoe, outfit, eyes, hands, height, eye, lip}
   Flat cut-paper look: filled shapes, no outlines, one offset flat shadow under the whole figure. Pure function of (st, ch). */
(function(){
var HF=window.HF=window.HF||{};
var HEAD=64,PI=Math.PI;
function f(n){return Math.round(n*10)/10}
function cl(v,a,b){return v<a?a:v>b?b:v}
function nz(v,d){return v==null||v!==v?d:v}
function merge(a,b){var o=JSON.parse(JSON.stringify(a));for(var k in b){if(b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k]))o[k]=merge(o[k]||{},b[k]);else o[k]=b[k]}return o}
function hsl(hex){var n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
  if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s,l]}
function rgbhex(h,s,l){function k(n){var a=s*Math.min(l,1-l),t=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(t-3,9-t,1))))}
  return "#"+((1<<24)+(k(0)<<16)+(k(8)<<8)+k(4)).toString(16).slice(1)}
/* shade(hex,k): k<1 darker, k>1 lighter; done in HSL, shadows gain a little saturation and drift warm, so shades stay colourful and never go grey */
function shade(hex,k){var c=hsl(hex),h=c[0],s=c[1],l=c[2];
  if(k<1){l=l*k;s=cl(s+(1-k)*0.18,0,1);h=h<180?h+(1-k)*4:h-(1-k)*3}else{l=cl(l*k+(k-1)*0.04,0,0.96)}
  return rgbhex((h+360)%360,s,l)}
function lum(hex){return hsl(hex)[2]}

/* ---------------------------------------------------------------- rig data */
var RIG=HF.RIG=HF.RIG||{};HF.RIGS=HF.RIGS||{};
var BODY={ /* heads = stature in head heights; sw = shoulder width in heads; hw = hip width in heads; stoop = degrees of lean */
  adult_m:{heads:7.0,sw:1.45,hw:1.3,stoop:0,head:1.0},
  adult_f:{heads:6.75,sw:1.2,hw:1.4,stoop:0,head:1.0},
  elder:{heads:6.5,sw:1.3,hw:1.25,stoop:5,head:1.0},
  child:{heads:5.0,sw:1.0,hw:1.0,stoop:0,head:1.0}};
/* style presets: the same rig drawn with different proportions. heads = stature in head heights per body; sk narrows shoulders/hips (they are fixed in metres, not in heads);
   lw limb thickness; handk hand size relative to the realistic 0.75 head; eyeK eye size; headW head width. Default realistic. world.json keeps the same table. */
var STYLES={},WORLD={},BASE_WORLD=null;
function configureWorld(config,id){
  if(!BASE_WORLD)BASE_WORLD=merge({},config);
  WORLD=merge(BASE_WORLD,config||{});var profile=(WORLD.worlds||{})[id||WORLD.world_id]||{};
  WORLD.default_style=profile.default_style||WORLD.default_style;
  if(!WORLD.styles||!WORLD.styles[WORLD.default_style])throw new Error("proto: unknown world default style: "+WORLD.default_style);
  for(var old in STYLES)delete STYLES[old];for(var name in WORLD.styles)STYLES[name]=WORLD.styles[name];
  return WORLD;
}
function character(ch){ch=merge(P0,ch||{});ch.style=ch.style||WORLD.default_style;
  if(!STYLES[ch.style])throw new Error("proto: unknown style: "+ch.style);return ch}
var BUILD={slim:0.88,average:1,broad:1.18};
var P0={style:null,body:"adult_m",build:"average",skin:"#e2bd98",hair:"#5a3d2a",hairStyle:"short",top:"#3e9097",pants:"#363f5c",shoe:"#6b4332",accent:"#f08a3c",outfit:"tee",eyes:"pupils",hands:"mitten",height:1,eye:"#3b2a22",lip:"#b8665a"};
RIG.proto={version:"0.1.0",head_px:HEAD,bodies:BODY,builds:BUILD,defaults:P0,
  /* neck-base-to-floor T = (heads - 1.125) heads; the crown is 1.125 heads above the neck base (head 1 + neck gap 0.125) */
  split:{torso:0.409,thigh:0.281,shin:0.26,ankle:0.05},arm:{upper:0.195,fore:0.165},hand:{len:0.75,palm:0.34,palm_len:0.4}};

/* ---------------------------------------------------------------- geometry: every anchor, from (ch, pose) */
function ik(S,H,u,l,bend,reach){
  var dx=H[0]-S[0],dy=H[1]-S[1],d=Math.sqrt(dx*dx+dy*dy)||1,maxd=reach?(u+l)*reach:u+l-0.5,mind=Math.abs(u-l)+2;
  if(d>maxd){H=[S[0]+dx/d*maxd,S[1]+dy/d*maxd];dx=H[0]-S[0];dy=H[1]-S[1];d=maxd}
  if(d<mind)d=mind;
  var a=(u*u-l*l+d*d)/(2*d),h=Math.sqrt(Math.max(0,u*u-a*a)),n=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/n,uy=dy/n;
  return {e:[S[0]+ux*a-uy*h*bend,S[1]+uy*a+ux*h*bend],h:H}
}
function geometry(ch,pose){
  ch=character(ch);pose=pose||HF.POSES.stand;var LF=(HF.LOOKS&&HF.LOOKS[ch.look||"paper"]||{}).fit||{},S=merge(merge(STYLES[ch.style]||STYLES.real,LF.prop||{}),ch.prop||{}),B0=BODY[ch.body]||BODY.adult_m,B={heads:(S.heads&&S.heads[ch.body])||B0.heads,sw:B0.sw*S.sk,hw:B0.hw*S.sk,stoop:B0.stoop,head:B0.head},bk=BUILD[ch.build]||1,H=HEAD,sp=merge(RIG.proto.split,S.split||{}),ar=merge(RIG.proto.arm,S.arm||{});
  var T=(B.heads-1.125)*H,torso=sp.torso*T,thigh=sp.thigh*T,shin=sp.shin*T,ank=sp.ank!=null?sp.ank:sp.ankle*T,ankleH=sp.ankle*T;
  var hipHalf=B.hw*H*0.5*bk*(ch.body==="adult_f"?0.8:0.72),shHalf=B.sw*H*0.5*bk,shY=0.17*H+nz(pose.sh,0);
  var legHalf=0.5*0.52*H*bk*S.lw*0.86;
  var side=pose.view==="side",gait=pose.gait||{},bob=side?nz(gait.hipdy,0)*H:0,hx=nz(pose.hipx,0)*H;
  var turn=nz(pose.turn,0),projection=Math.cos(turn*PI/2);shHalf*=projection;legHalf*=projection;shY+=bob;
  var A={head_top:[hx,-1.125*H+bob],neck:[hx,bob],pelvis:[hx,torso+bob],
    sh_L:[-shHalf,shY],sh_R:[shHalf,shY],hip_L:[-legHalf+hx,torso+bob],hip_R:[legHalf+hx,torso+bob]};
  if(side){A.sh_L=[hx-.04*H,shY];A.sh_R=[hx-.04*H,shY];A.hip_L=[hx,torso+bob];A.hip_R=[hx,torso+bob]}
  var lean=nz(pose.lean,0)+B.stoop+3*nz(ch.asym,0); /* degrees, torso about the pelvis */
  var legs=pose.legs||{},sit=legs.mode==="sit";
  [-1,1].forEach(function(s){
    var nm=s<0?"L":"R",hp=A["hip_"+nm],kn,an;
    if(side){var near=nm==="R",xx=nz(gait[near?"nx":"fx"],near?.04:-.04)*H,yy=nz(gait[near?"ny":"fy"],0)*H;
      an=[hx+xx,(legs.floor_h!=null?legs.floor_h*H-ankleH:torso+thigh+shin-.5)+yy];var sr=ik(hp,an,thigh,shin,-1);kn=sr.e;an=sr.h}
    else if(sit&&turn){kn=[hp[0]+thigh*.8*Math.sin(turn*PI/2)*(s<0?1.12:.95),hp[1]+thigh*(s<0?.29:.165)];an=[kn[0]-.075*H,hp[1]+.3*thigh+shin]}
    else if(sit){kn=[hp[0]+s*(0.04*H+nz(legs.spread,0.1)*0.4*H),hp[1]+0.3*thigh];an=[kn[0]+s*0.02*H,kn[1]+shin]}
    else{var sx=nz(legs.spread,0.3)*H*0.5*s*(1+nz(legs.asym,0)*s);an=[hp[0]+sx*0.8,hp[1]+thigh+shin-0.5];var r=ik(hp,an,thigh,shin,-s);kn=r.e;an=r.h;if(nz(legs.bow,0)===0){var q=thigh/(thigh+shin);kn=[hp[0]+(an[0]-hp[0])*q,hp[1]+(an[1]-hp[1])*q]}}
    if(sit&&!side&&legs.floor_h!=null){an[1]=legs.floor_h*H-ankleH;kn[1]=Math.min(kn[1],an[1]-shin)}
    A["kn_"+nm]=kn;A["an_"+nm]=an;A["ft_"+nm]=[an[0],an[1]+ankleH];
  });
  var arm={upper:ar.upper*T,fore:ar.fore*T,hand:RIG.proto.hand.len*H*S.handk};
  [-1,1].forEach(function(s){
    var nm=s<0?"L":"R",p=pose[nm]||{},sh=A["sh_"+nm],tgt=p.h?[p.h[0]*H,p.h[1]*H]:[s*1.0*H,2.6*H],r;
    if(!p.h&&p.at==="raised")tgt=[sh[0]+s*(arm.upper+arm.fore)*.4,sh[1]-(arm.upper+arm.fore)*.83];
    if(!p.h&&p.at==="lap")tgt=[A["hip_"+nm][0]+s*.08*H,A.pelvis[1]-.08*H];
    if(!p.h&&p.at==="crossed")tgt=[-s*shHalf*.18,sh[1]+arm.upper*(s<0?.95:.76)];
    if(!p.h&&p.at==="face")tgt=[s*.15*H+nz(pose.head&&pose.head.dx,0),-nz(LF.faceWrist,.48)*H+nz(pose.head&&pose.head.dy,0)];
    if(side){tgt=[tgt[0]+hx,tgt[1]+bob]}
    var upper=arm.upper*nz(p.upperProjection,1); /* upper arm foreshortens toward the viewer in face-covering poses */
    var relaxed=!sit&&!p.hand&&p.abs==null&&(!!p.relaxed||(p.relaxed!==false&&S.armStraight&&!side&&(!p.h||p.h[1]>=1.9))),reach=cl(nz(p.reach,relaxed?.999:.975),.1,.999);
    if(relaxed)tgt=[sh[0]+(side?1:s)*nz(S.armHang,0)*H,sh[1]+(arm.upper+arm.fore)*.999];
    if(!relaxed&&p.relaxed!==false&&!side&&!sit&&!p.hand&&p.abs==null&&S.armHang!=null&&p.h&&p.h[1]>=1.9)tgt=[sh[0]+s*S.armHang*H,sh[1]+(arm.upper+arm.fore)*0.99]; /* a look that wants relaxed arms: hang the wrist almost under the shoulder */
    if(p.bend){r=ik(sh,tgt,upper,arm.fore,p.bend,reach)} /* bend +1/-1 forces the elbow side; 0 or absent = the elbow that sits outward and low */
    else{var r1=ik(sh,tgt,upper,arm.fore,1,reach),r2=ik(sh,tgt,upper,arm.fore,-1,reach);
      r=(s*r1.e[0]+0.25*r1.e[1])>=(s*r2.e[0]+0.25*r2.e[1])?r1:r2}
    A["el_"+nm]=r.e;A["wr_"+nm]=r.h});
  if(side&&nz(pose.face,1)<0){for(var ak in A)A[ak][0]*=-1}
  A.floor_y=side?Math.max(A.ft_L[1],A.ft_R[1]):A.ft_L[1];
  return {A:A,arm:arm,T:T,torso:torso,thigh:thigh,shin:shin,ankleH:ankleH,hipHalf:hipHalf,shHalf:shHalf,bk:bk,B:B,lean:lean,
          view:side?"side":"front",projection:projection,bob:bob,
          handTint:ch.handTint,hand:{len:arm.hand,palm:RIG.proto.hand.palm*H*S.handk,palm_len:RIG.proto.hand.palm_len*H*S.handk},head:H*B.head,height:ch.height,S:S}
}

/* ---------------------------------------------------------------- expressions (numeric channels) */
var EX0={open:1,bl:0,br:0,by:0,bdL:0,bdR:0,mc:0.2,mw:1,mo:0,ms:0,pup:1,hl:1,gx:0,gy:0};
function ex(o){var r={},k;for(k in EX0)r[k]=EX0[k];for(k in o)r[k]=o[k];return r}
var X={
  neutral:ex({}),
  glad:ex({open:0.85,mc:1.0,mw:1.2,mo:0.55,by:-2}),
  worried:ex({open:1.1,bl:14,br:14,by:-5,mc:-0.7,mw:0.9,mo:0.1}),
  angry:ex({open:0.8,bl:-16,br:-16,by:3,mc:-0.9,mw:1.05,mo:0.05}),
  sad:ex({open:0.75,bl:18,br:18,by:-2,mc:-1,mw:0.85,gy:1}),
  surprised:ex({open:1.3,by:-9,mc:0,mw:0.7,mo:1}),
  afraid:ex({open:1.35,bl:10,br:10,by:-10,mc:-0.5,mw:1.0,mo:0.7,pup:0.55,hl:0.35}),
  wince:ex({open:0.05,bl:12,br:12,by:3,mc:-0.9,mw:1.1,mo:0.15})
};
HF.EXPR=HF.EXPR||{};for(var xn in X)HF.EXPR[xn]=X[xn];

/* ---------------------------------------------------------------- poses (data; hand targets h = wrist, in heads from the neck base) */
HF.POSES=HF.POSES||{};
var PB={lean:0,sh:0,head:{tilt:0,yaw:0,dx:0,dy:0},L:{h:null,bend:0},R:{h:null,bend:0},legs:{mode:"stand",spread:0.05,asym:0}};
var PS={ /* 12 poses. Wrist targets h are [x,y] in heads from the neck base; hand = kind, rot = extra degrees, abs = absolute angle (0 fingers down, 180 up) */
  stand:{L:{h:[-0.92,2.3]},R:{h:[0.92,2.3]},legs:{mode:"stand",spread:0.04,asym:0}},
  sit:{legs:{mode:"sit",spread:0.12},L:{at:"lap",abs:0},R:{at:"lap",abs:0},head:{tilt:2}},
  arm_raised:{R:{h:[1.45,-0.6],hand:"flat",abs:180},head:{tilt:-4},sh:-2},
  hands_on_hips:{L:{h:[-1.05,2.05],hand:"fist",abs:-70},R:{h:[1.05,2.05],hand:"fist",abs:70},sh:-1},
  arms_crossed:{L:{at:"crossed",hand:"fist",bend:1},R:{at:"crossed",hand:"fist",bend:-1},head:{tilt:2}},
  shrug:{sh:-9,L:{h:[-1.55,1.85],hand:"flat",abs:150},R:{h:[1.55,1.85],hand:"flat",abs:-150},head:{tilt:7}},
  point:{R:{h:[2.2,0.55],hand:"point",abs:-90},L:{h:[-1.0,2.6]},head:{tilt:-2,dx:2}},
  phone_ear:{R:{h:[0.72,-0.25],hand:"phone",abs:196},L:{h:[-0.5,1.45],hand:"fist",abs:100},head:{tilt:7,dx:-2},sh:-1},
  cover_face:{L:{at:"face",upperProjection:.45,hand:"flat",abs:180,bend:1},R:{at:"face",upperProjection:.45,hand:"flat",abs:180,bend:-1},head:{tilt:-5,dy:2},sh:-3},
  flinch:{lean:-8,sh:-7,L:{h:[-1.7,0.25],hand:"flat",abs:170},R:{h:[1.7,0.15],hand:"flat",abs:-170},head:{tilt:-9,dx:-3,dy:3}},
  reach_side:{L:{h:[-2.15,1.1],hand:"open"},R:{h:[1.0,2.6]},lean:-3,head:{tilt:-4,dx:-2}},
  slump_sit:{legs:{mode:"sit",spread:0.1},lean:9,sh:6,L:{h:[-0.45,2.1],hand:"open"},R:{h:[0.45,2.1],hand:"open"},head:{tilt:11,dy:3}}
};
for(var pn in PS){HF.POSES[pn]=merge(PB,PS[pn])}

/* ---------------------------------------------------------------- draw */
function lookOf(ch){var l=HF.LOOKS&&HF.LOOKS[ch.look||"paper"];if(!l)throw new Error("proto: look not loaded: "+(ch.look||"paper"));return l}
function resolvePose(ch,pose,override){
  var LK=lookOf(merge(P0,ch||{}));
  if(typeof pose==="string"){
    var name=pose;pose=(LK.poses&&LK.poses[name])||HF.POSES[name];
    if(!pose)throw new Error("proto: unknown pose: "+name);
  }
  var resolved=merge(merge(PB,pose||HF.POSES.stand),override||{});
  var caps=HF.PROTO&&HF.PROTO.capabilities?HF.PROTO.capabilities(ch):null;
  if(caps&&resolved.view==="side"&&!caps.views.profile)throw new Error("proto: look "+(ch.look||"paper")+" does not support profile view");
  if(caps&&resolved.back&&!caps.views.rear)throw new Error("proto: look "+(ch.look||"paper")+" does not support rear view");
  // An authored wrist override is a target, even when layered over a resting pose.
  ["L","R"].forEach(function(n){var o=override&&override[n];if(o&&o.h&&o.relaxed==null)resolved[n].relaxed=false});
  return resolved;
}
function draw(st,ch){
  ch=character(ch);st=st||{};
  var pose=resolvePose(ch,st.pose);
  var LK=lookOf(ch),ex=merge(EX0,typeof st.expr==="string"?((LK.expr&&LK.expr[st.expr])||HF.EXPR[st.expr]):(st.expr||{}));
  if(ch.asym){pose=merge(pose,{head:{tilt:nz(pose.head&&pose.head.tilt,0)-4*ch.asym,dx:nz(pose.head&&pose.head.dx,0)+2*ch.asym}})}
  // Fold draw-state gaze into expression channels once; source-look adapters consume ex.gx/gy.
  if(st.gaze){
    var gz=st.gaze,yaw=cl(nz(pose.head&&pose.head.yaw,0),-1,1),
        gx=gz.cam?-Math.sin(yaw*PI/2)*.85:nz(gz.x,0),gy=gz.cam?0:nz(gz.y,0);
    ex.gx=cl(nz(ex.gx,0)+(typeof gx==="number"&&isFinite(gx)?gx:0),-1.4,1.4);
    ex.gy=cl(nz(ex.gy,0)+(typeof gy==="number"&&isFinite(gy)?gy:0),-1.4,1.4);
  }
  var G=geometry(ch,pose);G.pose=pose;G.uid=st.uid||0;G.handTint=st.hand_tint!==undefined?st.hand_tint:ch.handTint;var L=LK.parts;
  var sc=ch.height||1,id="pr"+(st.uid||"0");
  var ds={ex:ex,reveal:st.reveal,mouth:st.mouth,t:st.t,uid:st.uid,pose:pose,expr:typeof st.expr==="string"?st.expr:null,prop:st.prop,tether:st.tether};
  /* a look may draw the whole figure itself (LK.whole) instead of the six parts: used by looks that wrap a legacy rig.
  order: hair back, legs, torso+neck, head, arms (a raised hand passes in front of the face) */
  // Rear hair is behind the lower body in depth, but moves in the upper-body frame.
  var fig=LK.whole?'<g id="'+id+'">'+LK.whole(G,ch,ds)+'</g>':'<g id="'+id+'">'+'<g transform="rotate('+f(G.lean)+' 0 '+f(G.torso)+')">'+L.hair_back(G,ch,ds)+'</g>'+L.legs(G,ch,ds)+'<g transform="rotate('+f(G.lean)+' 0 '+f(G.torso)+')">'+L.torso(G,ch,ds)+L.neck(G,ch,ds)+L.head(G,ch,ds)+L.arms(G,ch,ds)+'</g></g>';
  var shadow='<defs><filter id="'+id+'s" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.05  0 0 0 0 0.09  0 0 0 0.16 0"/></filter></defs><use href="#'+id+'" transform="translate(9,7)" filter="url(#'+id+'s)"/>';
  return '<g transform="scale('+sc+')">'+shadow+fig+'</g>';
}
/* Dimensions in rendered local pixels (including character height); consumed by scene placement. */
function measure(ch,pose,override){
  ch=character(ch);
  pose=resolvePose(ch,pose,override);
  var G=geometry(ch,pose),k=ch.height||1,A=G.A;G.pose=pose;
  var LK=lookOf(ch),floor=LK.floor?LK.floor(G,ch):Math.max(A.ft_L[1],A.ft_R[1]);
  var anchors={};Object.keys(A).forEach(function(n){if(Array.isArray(A[n]))anchors[n]=A[n].map(function(v){return v*k})});
  // Looks declare their source head frame; long hair tails and accessories are not head height.
  var mirrored=pose.view==="side"&&nz(pose.face,1)<0,frameG=G;
  if(mirrored){frameG=merge(G,{});Object.keys(frameG.A).forEach(function(n){if(Array.isArray(frameG.A[n]))frameG.A[n][0]*=-1});frameG.pose.face=1}
  var hd=pose.head||{},frame=LK.headFrame?LK.headFrame(frameG,ch):{box:[-.5*G.head*G.S.headW,-1.125*HEAD,G.head*G.S.headW,G.head],pivot:[0,-8]},
      box=frame.box,pivot=frame.pivot||[0,0],tilt=nz(hd.tilt,0)*PI/180,lean=G.lean*PI/180;
  var points=[[box[0],box[1]],[box[0]+box[2],box[1]],[box[0],box[1]+box[3]],[box[0]+box[2],box[1]+box[3]]].map(function(p){
    var x=p[0]-pivot[0],y=p[1]-pivot[1],tx=x*Math.cos(tilt)-y*Math.sin(tilt)+pivot[0]+nz(hd.dx,0),
        ty=x*Math.sin(tilt)+y*Math.cos(tilt)+pivot[1]+nz(hd.dy,0),dy=ty-G.torso;
    return [(tx*Math.cos(lean)-dy*Math.sin(lean))*k*(mirrored?-1:1),(tx*Math.sin(lean)+dy*Math.cos(lean)+G.torso)*k];
  });
  var xs=points.map(function(p){return p[0]}),ys=points.map(function(p){return p[1]}),xmin=Math.min.apply(null,xs),ymin=Math.min.apply(null,ys),
      hw=Math.max.apply(null,xs)-xmin,hh=Math.max.apply(null,ys)-ymin;
  anchors.head_top=[xmin+hw/2,ymin];
  function upperPoint(p){var dy=p[1]-G.torso;return [(p[0]*Math.cos(lean)-dy*Math.sin(lean))*k*(mirrored?-1:1),(p[0]*Math.sin(lean)+dy*Math.cos(lean)+G.torso)*k]}
  Object.keys(anchors).forEach(function(n){if(/^(neck|sh_|el_|wr_)/.test(n))anchors[n]=upperPoint(frameG.A[n])});
  var contacts={};["L","R"].forEach(function(n){var p=pose[n]||{},wrist=frameG.A["wr_"+n],elbow=frameG.A["el_"+n],angle=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])*180/PI-90;
    if(p.abs==null&&(ch.look==="mihalych"?p.relaxed&&!p.hand:!p.hand))angle*=.2;
    if(p.abs!=null)angle=p.abs;angle+=nz(p.rot,0);var a=angle*PI/180;
    contacts[n]={skin:LK.handColor?LK.handColor(G,ch):ch.skin,wrist:upperPoint(wrist),point:upperPoint([wrist[0]-.15*HEAD*Math.sin(a),wrist[1]+.15*HEAD*Math.cos(a)]),rotation:(angle+G.lean)*(mirrored?-1:1),mirror:mirrored?-1:1,unit:HEAD*k};
  });
  return {anchors:anchors,hand_contacts:contacts,head_box:[xmin,ymin,hw,hh],dim:{ankle_height:G.ankleH*k,seat_offset:(LK.seatOffset?LK.seatOffset(G):.125*HEAD)*k,head_px:hh,floor:floor*k,hipY:A.pelvis[1]*k,
    ankleY:Math.max(A.an_L[1],A.an_R[1])*k,sw:G.shHalf*k,shY:A.sh_R[1]*k,
    UA:G.arm.upper*k,FA:G.arm.fore*k,shoulder_inset:0,hand_unit:HEAD*k,
    shoulders:[A.sh_L.map(function(x){return x*k}),A.sh_R.map(function(x){return x*k})]},
    seated_pose:pose.legs.mode==="sit"};
}
HF.RIGS.proto=draw;
HF.PROTO={util:{f:f,cl:cl,nz:nz,merge:merge,hsl:hsl,rgbhex:rgbhex,shade:shade,lum:lum,HEAD:HEAD,PI:PI},STYLES:STYLES,configureWorld:configureWorld,character:character,handKind:function(ch,kind,side){ch=merge(P0,ch||{});var G=geometry(ch,HF.POSES.stand);return lookOf(ch).handKind(G,ch,kind,side==="L"?-1:1)},HAND_KINDS:["open","flat","fist","point","grip","phone"],geometry:geometry,resolvePose:resolvePose,measure:measure,draw:draw,BODY:BODY,BUILD:BUILD,HEAD:HEAD,defaults:P0,
  define:function(name,params){HF.CHARS=HF.CHARS||{};HF.CHARS[name]=merge(P0,params);return HF.CHARS[name]}};
})();

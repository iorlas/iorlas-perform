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
var STYLES={
  real:{heads:null,sk:1,lw:1,handk:1,eyeK:1,headW:1},
  stylized:{heads:{adult_m:4.6,adult_f:4.6,elder:4.4,child:3.8},sk:0.78,lw:0.95,handk:0.82,eyeK:1,headW:1.12},
  serious:{heads:{adult_m:6.2,adult_f:6.0,elder:5.8,child:4.6},sk:0.92,lw:1,handk:0.92,eyeK:0.8,headW:1.02},
  cute:{heads:{adult_m:4.0,adult_f:3.9,elder:3.8,child:3.2},sk:0.62,lw:0.9,handk:0.7,eyeK:1.1,headW:1.15}};
var BUILD={slim:0.88,average:1,broad:1.18};
var P0={style:"real",body:"adult_m",build:"average",skin:"#e2bd98",hair:"#5a3d2a",hairStyle:"short",top:"#3e9097",pants:"#363f5c",shoe:"#6b4332",accent:"#f08a3c",outfit:"tee",eyes:"pupils",hands:"mitten",height:1,eye:"#3b2a22",lip:"#b8665a"};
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
  ch=merge(P0,ch||{});pose=pose||HF.POSES.stand;var LF=(HF.LOOKS&&HF.LOOKS[ch.look||"paper"]||{}).fit||{},S=merge(merge(STYLES[ch.style]||STYLES.real,LF.prop||{}),ch.prop||{}),B0=BODY[ch.body]||BODY.adult_m,B={heads:(S.heads&&S.heads[ch.body])||B0.heads,sw:B0.sw*S.sk,hw:B0.hw*S.sk,stoop:B0.stoop,head:B0.head},bk=BUILD[ch.build]||1,H=HEAD,sp=RIG.proto.split,ar=RIG.proto.arm;
  var T=(B.heads-1.125)*H,torso=sp.torso*T,thigh=sp.thigh*T,shin=sp.shin*T,ank=sp.ank!=null?sp.ank:sp.ankle*T,ankleH=sp.ankle*T;
  var hipHalf=B.hw*H*0.5*bk*(ch.body==="adult_f"?0.8:0.72),shHalf=B.sw*H*0.5*bk,shY=0.17*H+nz(pose.sh,0);
  var legHalf=0.5*0.52*H*bk*S.lw*0.86;
  var A={head_top:[0,-1.125*H],neck:[0,0],pelvis:[0,torso],
    sh_L:[-shHalf,shY],sh_R:[shHalf,shY],hip_L:[-legHalf,torso],hip_R:[legHalf,torso]};
  var lean=nz(pose.lean,0)+B.stoop+3*nz(ch.asym,0); /* degrees, torso about the pelvis */
  var legs=pose.legs||{},sit=legs.mode==="sit";
  [-1,1].forEach(function(s){
    var nm=s<0?"L":"R",hp=A["hip_"+nm],kn,an;
    if(sit){kn=[hp[0]+s*(0.04*H+nz(legs.spread,0.1)*0.4*H),hp[1]+0.3*thigh];an=[kn[0]+s*0.02*H,kn[1]+shin]}
    else{var sx=nz(legs.spread,0.3)*H*0.5*s*(1+nz(legs.asym,0)*s);an=[hp[0]+sx*0.8,hp[1]+thigh+shin-0.5];var r=ik(hp,an,thigh,shin,-s);kn=r.e;an=r.h;if(nz(legs.bow,0)===0){var q=thigh/(thigh+shin);kn=[hp[0]+(an[0]-hp[0])*q,hp[1]+(an[1]-hp[1])*q]}}
    A["kn_"+nm]=kn;A["an_"+nm]=an;A["ft_"+nm]=[an[0],an[1]+ankleH];
  });
  var arm={upper:ar.upper*T,fore:ar.fore*T,hand:RIG.proto.hand.len*H*S.handk};
  [-1,1].forEach(function(s){
    var nm=s<0?"L":"R",p=pose[nm]||{},sh=A["sh_"+nm],tgt=p.h?[p.h[0]*H,p.h[1]*H]:[s*1.0*H,2.6*H],r;
    if(S.armHang!=null&&p.h&&p.h[1]>=1.9)tgt=[sh[0]+s*S.armHang*H,sh[1]+(arm.upper+arm.fore)*0.99]; /* a look that wants relaxed arms: hang the wrist almost under the shoulder */
    if(p.bend){r=ik(sh,tgt,arm.upper,arm.fore,p.bend,0.975)} /* bend +1/-1 forces the elbow side; 0 or absent = the elbow that sits outward and low */
    else{var r1=ik(sh,tgt,arm.upper,arm.fore,1,0.975),r2=ik(sh,tgt,arm.upper,arm.fore,-1,0.975);
      r=(s*r1.e[0]+0.25*r1.e[1])>=(s*r2.e[0]+0.25*r2.e[1])?r1:r2}
    A["el_"+nm]=r.e;A["wr_"+nm]=r.h});
  A.floor_y=A.ft_L[1];
  return {A:A,arm:arm,T:T,torso:torso,thigh:thigh,shin:shin,ankleH:ankleH,hipHalf:hipHalf,shHalf:shHalf,bk:bk,B:B,lean:lean,
          hand:{len:arm.hand,palm:RIG.proto.hand.palm*H*S.handk,palm_len:RIG.proto.hand.palm_len*H*S.handk},head:H*B.head,height:ch.height,S:S}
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
  sit:{legs:{mode:"sit",spread:0.12},L:{h:[-0.95,2.0]},R:{h:[0.95,2.0]},head:{tilt:2}},
  arm_raised:{R:{h:[1.45,-0.6],hand:"flat",abs:180},head:{tilt:-4},sh:-2},
  hands_on_hips:{L:{h:[-1.05,2.05],hand:"fist",abs:-70},R:{h:[1.05,2.05],hand:"fist",abs:70},sh:-1},
  arms_crossed:{L:{h:[1.05,1.25],hand:"fist",abs:100,bend:1},R:{h:[-1.05,1.1],hand:"fist",abs:-100,bend:-1},head:{tilt:2}},
  shrug:{sh:-9,L:{h:[-1.55,1.85],hand:"flat",abs:150},R:{h:[1.55,1.85],hand:"flat",abs:-150},head:{tilt:7}},
  point:{R:{h:[2.2,0.55],hand:"point",abs:90},L:{h:[-1.0,2.6]},head:{tilt:-2,dx:2}},
  phone_ear:{R:{h:[0.72,-0.25],hand:"phone",abs:196},L:{h:[-0.5,1.45],hand:"fist",abs:100},head:{tilt:7,dx:-2},sh:-1},
  cover_face:{L:{h:[-0.24,-0.12],hand:"flat",abs:176},R:{h:[0.24,-0.12],hand:"flat",abs:-176},head:{tilt:-5,dy:2},sh:-3},
  flinch:{lean:-8,sh:-7,L:{h:[-1.7,0.25],hand:"flat",abs:170},R:{h:[1.7,0.15],hand:"flat",abs:-170},head:{tilt:-9,dx:-3,dy:3}},
  reach_side:{L:{h:[-2.15,1.1],hand:"open"},R:{h:[1.0,2.6]},lean:-3,head:{tilt:-4,dx:-2}},
  slump_sit:{legs:{mode:"sit",spread:0.1},lean:9,sh:6,L:{h:[-0.45,2.1],hand:"open"},R:{h:[0.45,2.1],hand:"open"},head:{tilt:11,dy:3}}
};
for(var pn in PS){HF.POSES[pn]=merge(PB,PS[pn])}

/* ---------------------------------------------------------------- draw */
function lookOf(ch){var l=HF.LOOKS&&HF.LOOKS[ch.look||"paper"];if(!l)throw new Error("proto: look not loaded: "+(ch.look||"paper"));return l}
function draw(st,ch){
  ch=merge(P0,ch||{});st=st||{};
  var pose=typeof st.pose==="string"?HF.POSES[st.pose]:(st.pose||HF.POSES.stand);pose=merge(PB,pose);
  var LK=lookOf(ch),ex=merge(EX0,typeof st.expr==="string"?((LK.expr&&LK.expr[st.expr])||HF.EXPR[st.expr]):(st.expr||{}));
  if(ch.asym){pose=merge(pose,{head:{tilt:nz(pose.head&&pose.head.tilt,0)-4*ch.asym,dx:nz(pose.head&&pose.head.dx,0)+2*ch.asym}})}
  var G=geometry(ch,pose);G.pose=pose;G.uid=st.uid||0;var L=LK.parts;
  var sc=ch.height||1,id="pr"+(st.uid||"0");
  /* a look may draw the whole figure itself (LK.whole) instead of the six parts: used by looks that wrap a legacy rig.
  order: hair back, legs, torso+neck, head, arms (a raised hand passes in front of the face) */
  var fig=LK.whole?'<g id="'+id+'">'+LK.whole(G,ch,{ex:ex,reveal:st.reveal,mouth:st.mouth,t:st.t,uid:st.uid,pose:pose,expr:typeof st.expr==="string"?st.expr:null})+'</g>':'<g id="'+id+'">'+L.hair_back(G,ch)+L.legs(G,ch)+'<g transform="rotate('+f(G.lean)+' 0 '+f(G.torso)+')">'+L.torso(G,ch)+L.neck(G,ch)+L.head(G,ch,{ex:ex,reveal:st.reveal,mouth:st.mouth,t:st.t,uid:st.uid})+L.arms(G,ch)+'</g></g>';
  var shadow='<defs><filter id="'+id+'s" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.05  0 0 0 0 0.09  0 0 0 0.16 0"/></filter></defs><use href="#'+id+'" transform="translate(9,7)" filter="url(#'+id+'s)"/>';
  return '<g transform="scale('+sc+')">'+shadow+fig+'</g>';
}
HF.RIGS.proto=draw;
HF.PROTO={util:{f:f,cl:cl,nz:nz,merge:merge,hsl:hsl,rgbhex:rgbhex,shade:shade,lum:lum,HEAD:HEAD,PI:PI},STYLES:STYLES,handKind:function(ch,kind,side){ch=merge(P0,ch||{});var G=geometry(ch,HF.POSES.stand);return lookOf(ch).handKind(G,ch,kind,side==="L"?-1:1)},HAND_KINDS:["open","flat","fist","point","grip","phone"],geometry:geometry,draw:draw,BODY:BODY,BUILD:BUILD,HEAD:HEAD,defaults:P0,
  define:function(name,params){HF.CHARS=HF.CHARS||{};HF.CHARS[name]=merge(P0,params);return HF.CHARS[name]}};
})();

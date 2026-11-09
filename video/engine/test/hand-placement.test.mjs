import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0');
const H=loadProto(root);

test('paper-family and Vadik resting wrists sit beneath shoulders across bodies and style tiers',()=>{
 for(const look of ['paper','hooded','monster','vadik'])for(const body of ['adult_m','adult_f','elder','child'])for(const style of ['real','serious','stylized','cute']){
  const ch={look,body,style},pose=H.PROTO.resolvePose(ch,'stand'),G=H.PROTO.geometry(ch,pose);G.pose=pose;
  for(const n of ['L','R']){
   const sh=G.A['sh_'+n],wr=G.A['wr_'+n],el=G.A['el_'+n];
   assert.ok(Math.abs(wr[0]-sh[0])<2,`${look}/${body}/${style}: wrist held out`);
   assert.ok(Math.abs(el[0]-sh[0])<5,`${look}/${body}/${style}: elbow held out`);
   assert.ok(Math.abs(wr[1]-G.A.pelvis[1])<.3*64,`${look}: resting wrist far from hip level`);
   const svg=(look==='vadik'?H.LOOKS.vadik:H.LOOKS.paper).hand(G,H.PROTO.character(ch),n,{}),rot=Number(svg.match(/rotate\(([-.\d]+)\)/)[1]);
   assert.ok(Math.abs(rot)<3,`${look}: relaxed hand tilted ${rot}`);
  }
 }
});

test('explicit low gestures and seated targets retain their authored wrist placement',()=>{
 for(const look of ['paper','hooded','monster','vadik','mama','mihalych','kristina','palych','stas']){
  const ch={look},free={look,prop:{armHang:null,armStraight:false}};
  for(const spec of [...H.PROTO.HAND_KINDS.map(hand=>({hand})),{abs:35},{}]){
   const pose=H.PROTO.resolvePose(ch,'stand',{R:{h:[1.1,2.05],...spec}});
   const a=H.PROTO.geometry(ch,pose),b=H.PROTO.geometry(free,pose);a.pose=pose;b.pose=pose;
   assert.deepEqual(a.A.wr_R,b.A.wr_R,`${look}: low gesture target replaced`);
   const svg=(look==='vadik'?H.LOOKS.vadik:H.LOOKS.paper).hand(a,H.PROTO.character(ch),'R',{...spec,rot:7});
   const angle=Math.atan2(a.A.wr_R[1]-a.A.el_R[1],a.A.wr_R[0]-a.A.el_R[0])*180/Math.PI-90;
   assert.ok(Math.abs(Number(svg.match(/rotate\(([-.\d]+)\)/)[1])-((spec.abs??(spec.hand?angle:angle*.2))+7))<.051);
  }
  const pose=H.PROTO.resolvePose(ch,'sit'),a=H.PROTO.geometry(ch,pose),b=H.PROTO.geometry(free,pose);
  assert.deepEqual(a.A.wr_L,b.A.wr_L,`${look}: seated target replaced`);
 }
});

test('a gesture leaves its unspecified opposite arm at rest and explicit fit overrides still work',()=>{
 for(const look of ['paper','vadik']){
  const ch={look},pose=H.PROTO.resolvePose(ch,'arm_raised'),G=H.PROTO.geometry(ch,pose);G.pose=pose;
  assert.ok(Math.abs(G.A.wr_L[0]-G.A.sh_L[0])<2);
  assert.ok(G.A.wr_R[1]<G.A.sh_R[1]);
  const hand=(look==='vadik'?H.LOOKS.vadik:H.LOOKS.paper).hand(G,H.PROTO.character(ch),'L',pose.L);
  assert.ok(Math.abs(Number(hand.match(/rotate\(([-.\d]+)\)/)[1]))<3);
  const custom={look,prop:{armHang:null,armStraight:false}},g=H.PROTO.geometry(custom,H.PROTO.resolvePose(custom,'stand'));
  assert.ok(Math.abs(g.A.wr_L[0]-g.A.sh_L[0])>2);
 }
});


test('the pointing preset extends its index toward the target rather than back at the body',()=>{
 const ch={look:'paper'},pose=H.PROTO.resolvePose(ch,'point'),G=H.PROTO.geometry(ch,pose);
 assert.ok(G.A.wr_R[0]>G.A.el_R[0]);
 const svg=H.LOOKS.paper.hand(G,H.PROTO.character(ch),'R',pose.R),rotation=Number(svg.match(/rotate\(([-.\d]+)\)/)[1])*Math.PI/180;
 assert.ok(-Math.sin(rotation)>.99,'index points away from the target');
});

test('crossed arms scale to the torso, and face-covering arms use a projected upper segment',()=>{
 for(const look of ['paper','hooded','monster','vadik','mama','mihalych','kristina','friend','palych','stas']){
  const ch={look},p=H.PROTO.resolvePose(ch,'arms_crossed'),g=H.PROTO.geometry(ch,p);
  for(const n of ['L','R']){
   const sh=g.A['sh_'+n],el=g.A['el_'+n],wr=g.A['wr_'+n];
   assert.ok(el[1]>sh[1],`${look}: crossed elbow points up`);
   assert.ok(wr[1]>sh[1]&&wr[1]<g.A.pelvis[1],`${look}: crossed wrist off chest`);
   assert.ok(Math.abs(el[0])>=Math.abs(sh[0])*.8,`${look}: crossed elbow cuts through torso`);
  }
  const face=H.PROTO.resolvePose(ch,'cover_face'),G=H.PROTO.geometry(ch,face);
  for(const n of ['L','R']){
   const a=G.A['sh_'+n],b=G.A['el_'+n];
   assert.ok(Math.abs(b[0])<Math.abs(a[0])+4,`${look}: face elbow held sideways`);
   assert.ok(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-G.arm.upper*.45)<.01);
   assert.ok(G.A['wr_'+n][1]<-20,`${look}: face wrist too low`);
  }
  const override=H.PROTO.resolvePose(ch,'arms_crossed',{R:{h:[1.1,1.8]}}),overG=H.PROTO.geometry(ch,override);
  assert.notDeepEqual(overG.A.wr_R,g.A.wr_R,`${look}: explicit target ignored`);
 }
});

test('neutral sitting brings the hands onto the thighs without changing the slumped pose',()=>{
 for(const look of ['paper','hooded','monster','vadik','mama','mihalych','kristina','friend','palych','stas']){
  const ch={look},pose=H.PROTO.resolvePose(ch,'sit'),G=H.PROTO.geometry(ch,pose);
  for(const n of ['L','R']){
   assert.equal(pose[n].at,'lap');assert.equal(pose[n].abs,0);
   assert.ok(Math.abs(G.A['wr_'+n][0])<G.shHalf*.85,`${look}: seated hand outside lap`);
   assert.ok(G.A['wr_'+n][1]>G.A['sh_'+n][1],`${look}: seated hand raised`);
  }
  const slump=H.PROTO.resolvePose(ch,'slump_sit');
  assert.ok(slump.L.h&&slump.R.h);assert.notEqual(slump.L.at,'lap');
 }
 const ch={look:'paper'},a=H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,'sit')),
       b=H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,'sit',{R:{h:[1.1,1.4]}}));
 assert.notDeepEqual(a.A.wr_R,b.A.wr_R,'seated wrist override ignored');
});

test('Vadik raised arm uses an elevated elbow and an aligned wrist across proportions',()=>{
 for(const body of ['adult_m','adult_f','elder','child'])for(const style of ['real','serious','stylized','cute']){
  const ch={look:'vadik',body,style},pose=H.PROTO.resolvePose(ch,'arm_raised'),G=H.PROTO.geometry(ch,pose);G.pose=pose;
  const sh=G.A.sh_R,el=G.A.el_R,wr=G.A.wr_R;
  assert.ok(el[1]<sh[1]&&wr[1]<el[1],`${body}/${style}: elbow forms a low shelf`);
  assert.ok(el[0]>sh[0]&&Math.abs(wr[0]-el[0])<G.arm.fore*.08,'raised forearm is not upright');
  assert.ok(Math.abs(Math.hypot(el[0]-sh[0],el[1]-sh[1])-G.arm.upper)<.01);
  assert.ok(Math.abs(Math.hypot(wr[0]-el[0],wr[1]-el[1])-G.arm.fore)<.01);
  const rotation=Number(H.LOOKS.vadik.hand(G,H.PROTO.character(ch),'R',pose.R).match(/rotate\(([-.\d]+)\)/)[1]);
  const forearm=Math.atan2(wr[1]-el[1],wr[0]-el[0])*180/Math.PI-90;
  assert.ok(Math.abs(rotation-forearm)<.051,'raised hand kinks at wrist');
  assert.ok(Math.abs(G.A.wr_L[0]-G.A.sh_L[0])<2,'idle arm lost guarded stance');
 }
 const ch={look:'vadik'},pose=H.PROTO.resolvePose(ch,'arm_raised',{R:{h:[1.2,.2],abs:95}}),G=H.PROTO.geometry(ch,pose);G.pose=pose;
 const literal=H.PROTO.geometry(ch,H.PROTO.util.merge(pose,{R:{at:null}}));
 assert.deepEqual(G.A.wr_R,literal.A.wr_R,'raised placement overrides authored target');
 assert.match(H.LOOKS.vadik.hand(G,H.PROTO.character(ch),'R',pose.R),/rotate\(95\)/);
 const shared=H.PROTO.resolvePose({look:'paper'},'arm_raised');assert.equal(shared.R.h[0],1.45);assert.equal(shared.R.abs,180);
});

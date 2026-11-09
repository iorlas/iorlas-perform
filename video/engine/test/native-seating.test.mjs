import fs from 'node:fs';import crypto from 'node:crypto';import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0');

test('source-native seats/walks are deterministic and scoped across body/style tiers',()=>{
 const H=loadProto(root);
 for(const look of ['mama','mihalych'])for(const body of ['adult_m','adult_f','elder','child'])for(const style of ['real','serious','stylized','cute']){
  const names=['sit_front','sit_side',...Array.from({length:8},(_,i)=>'walk_f'+i),...(look==='mama'?['sit_3q','sit_side_crossed']:[])];
  for(const pose of names)for(const face of [1,-1]){
   const ch={look,body,style},p=H.PROTO.resolvePose(ch,pose,{face}),a=H.RIGS.proto({uid:'native',pose:p,expr:'neutral',mouth:.4,t:1},ch),m=H.PROTO.measure(ch,p);
   assert.doesNotMatch(a,/NaN|undefined|Infinity/);assert.ok(m.dim.floor>m.dim.hipY);
   assert.equal(a,H.RIGS.proto({uid:'native',pose:p,expr:'neutral',mouth:.4,t:1},ch));
   const ids=[...a.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,look+' '+pose);
   for(const match of a.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(match[1]),match[1]);
   if(p.source_seat)assert.ok(a.includes('data-native-chair="'+look+'"'));
  }
 }
});

test('Mama retains the native shorter stride/sway adapter, and chairs are optional',()=>{
 const H=loadProto(root),p=H.PROTO.resolvePose({look:'mama'},'walk_f0');
 assert.ok(Math.abs(p.gait.nx-(44*.8/104))<1e-9);
 assert.ok(Math.abs(p.gait.hipdy-(8*1.25/104))<1e-9);
 assert.ok(Math.abs(p.gait.hrot-4.5)<1e-9);
 for(const look of ['mama','mihalych']){
  const pose=H.PROTO.resolvePose({look},'sit_side',{chair:false}),svg=H.RIGS.proto({uid:'nochair',pose,expr:'neutral'},{look});
  assert.ok(!svg.includes('data-native-chair'));
  assert.equal(H.PROTO.capabilities({look}).walk.frames,8);assert.equal(H.PROTO.capabilities({look}).walk.native,true);
 }
});

test('sole projection finds interior cubic extrema rather than control-point bounds',()=>{
 const H=loadProto(root),project=H.PROTO.projectedSole;
 assert.equal(project(0,[],[[[0,0],[0,32],[10,32],[10,0]]]),24);
 assert.ok(Math.abs(project(90,[[1,2],[4,1]],[])-4)<1e-10);
});


test('all 120 approved shared-pose SVG goldens survive native ports',()=>{
 const H=loadProto(root),baseline=JSON.parse(fs.readFileSync(path.join(root,'golden/shared-pose.sha256.json'),'utf8'));H.PROTO.configureWorld(baseline.world);
 for(const [key,expected] of Object.entries(baseline.cases)){
  const [look,pose]=key.split('/'),svg=H.RIGS.proto({...baseline.state,pose},{look});
  assert.equal(crypto.createHash('sha256').update(svg).digest('hex'),expected,key);
 }
});

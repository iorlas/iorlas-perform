import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0');
test('capabilities describe actual poses and hand fallbacks without changing art',()=>{
 const H=loadProto(root);
 for(const look of Object.keys(H.LOOKS)){
  const c=H.PROTO.capabilities({look});assert.equal(Object.keys(c.hand_shapes).length,6);
  for(const pose of c.poses)assert.ok(H.PROTO.resolvePose({look},pose));
  assert.equal(c.walk.frames,c.poses.filter(p=>/^walk_f[0-7]$/.test(p)).length);
 }
 assert.equal(H.PROTO.capabilities({look:'paper'}).walk.native,false);
 assert.equal(H.PROTO.capabilities({look:'mihalych'}).hand_shapes.point,'relaxed');
 assert.throws(()=>H.PROTO.resolvePose({look:'palych'},{view:'side'}),/does not support profile/);
 assert.throws(()=>H.PROTO.capabilities({look:'unknown'}),/look not loaded/);
 const a=H.PROTO.capabilities({look:'paper'});a.poses.length=0;assert.ok(H.PROTO.capabilities({look:'paper'}).poses.length);
});


test('generic turns preserve colour identity, speech and finite sizing across body/style tiers',()=>{
 const H=loadProto(root);
 for(const look of ['paper','hooded','monster'])for(const body of ['adult_m','adult_f','elder','child'])for(const style of ['real','serious','stylized','cute'])for(const view of ['stand_3q','stand_side'])for(const face of [1,-1]){
  const ch={look,body,style,skin:'#93816f',hair:'#382a25',mon:{horns:.6,eyes:2,fangs:true,claws:true}},pose=H.PROTO.resolvePose(ch,view,{face,head:{tilt:8}}),
        a=H.RIGS.proto({uid:'turn',pose,expr:'worried',mouth:.8,gaze:{x:.4}},ch),b=H.RIGS.proto({uid:'turn',pose,expr:'worried',mouth:0,gaze:{x:.4}},ch),m=H.PROTO.measure(ch,pose);
  assert.doesNotMatch(a,/NaN|Infinity|undefined/);assert.ok(a.includes('#93816f'));assert.notEqual(a,b);
  assert.equal(Object.keys(m.anchors).length,17);assert.ok(m.head_box[2]>0&&m.head_box[3]>0);
  assert.ok(m.dim.floor>m.dim.hipY);
  if(view==='stand_side'&&face<0)assert.ok(a.includes('scale(-1,1)'));
 }
});

test('measured profile head boxes mirror after head tilt and upper-body lean',()=>{
 const H=loadProto(root);
 for(const look of ['paper','hooded','monster','vadik','mama','mihalych','kristina','friend']){
  const ch={look},a=H.PROTO.measure(ch,'stand_side',{face:1,lean:6,head:{tilt:11,dx:7}}),b=H.PROTO.measure(ch,'stand_side',{face:-1,lean:6,head:{tilt:11,dx:7}});
  assert.ok(Math.abs(b.head_box[0]+a.head_box[0]+a.head_box[2])<1e-8,look);
  assert.ok(Math.abs(b.head_box[1]-a.head_box[1])<1e-8,look);
 }
});

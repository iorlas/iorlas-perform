import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0'),core=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8');
const canonical=m=>m.replace(/id="[^"]+"|url\(#[^)]+\)/g,'clip');

test('draw-state gaze reaches every look once and preserves expression presets',()=>{
 const H=loadProto(root);
 for(const look of Object.keys(H.LOOKS)){
  const ch={look},source=H.LOOKS[look].expr?.neutral||H.EXPR.neutral,original=JSON.stringify(source),st={uid:look,pose:'stand',expr:'neutral',mouth:0},base=canonical(H.RIGS.proto(st,ch));
  const actual=canonical(H.RIGS.proto({...st,gaze:{x:.8,y:-.4}},ch));
  const expected=canonical(H.RIGS.proto({...st,expr:{...source,gx:(source.gx||0)+.8,gy:(source.gy||0)-.4}},ch));
  assert.equal(actual,expected,look+' gaze applied twice or lost');assert.notEqual(actual,base,look+' pupils did not move');assert.equal(JSON.stringify(source),original);
 }
});

test('camera gaze compensates for head yaw and invalid offsets cannot corrupt the frame',()=>{
 const H=loadProto(root),ch={look:'vadik'},pose=H.PROTO.resolvePose(ch,'stand',{head:{yaw:.4}}),st={uid:'camera',pose,expr:'neutral'};
 assert.equal(H.RIGS.proto({...st,gaze:{cam:1}},ch),H.RIGS.proto({...st,gaze:{x:-Math.sin(.4*Math.PI/2)*.85,y:0}},ch));
 assert.doesNotMatch(H.RIGS.proto({...st,gaze:{x:Infinity,y:NaN}},ch),/NaN|Infinity/);
});

test('paper-family mouths follow speech envelopes, return to closed and retain expression opening',()=>{
 const H=loadProto(root);
 for(const look of ['paper','hooded','monster']){
  const ch={look},st={uid:look,pose:'stand',expr:'neutral',mouth:0},closed=H.RIGS.proto(st,ch),open=H.RIGS.proto({...st,mouth:.85},ch);
  assert.notEqual(open,closed,look+' mouth does not follow speech');assert.equal(H.RIGS.proto(st,ch),closed);
  assert.equal(H.RIGS.proto({...st,mouth:1,expr:{...H.EXPR.neutral,mo:0}},ch),H.RIGS.proto({...st,mouth:0,expr:{...H.EXPR.neutral,mo:1}},ch));
 }
});

function engine(shots){
 const calls=[],window={__SHOTS:shots,__MOUTH:{talk:{fps:10,samples:[0,.8,0]}},HF:{RIGS:{probe:st=>{calls.push(st);return '<g/>'}},RIG:{probe:{poses:{stand:{head:{yaw:0}}},expr:{neutral:{mo:0}},default_expression:'neutral'}}}};
 vm.runInNewContext(core,{window});return {frame:t=>{window.SpikeCore.frame(t);return calls.at(-1)}};
}
function scene(actor,tracks=[]){return {actors:[{id:'talk',rig:'probe@1',pose:'stand',...actor}],tracks,duration:5,background:'#eee',camera:{viewBox:[0,0,800,600]},shots:[{t0:0,cast:['talk'],camera:{viewBox:[0,0,800,600]}}]}}

test('engine gaze keys ease from static actor gaze, support immediate changes and explicit clears',()=>{
 const shots=scene({gaze:{x:-.2,y:.1}},[{actor:'talk',channel:'gaze',blend:.4,keys:[{t:1,value:{x:1}},{t:2,value:null}]}]),E=engine(shots);
 assert.equal(E.frame(.5).gaze.x,-.2);assert.equal(E.frame(1).gaze.x,-.2);assert.ok(Math.abs(E.frame(1.2).gaze.x-.4)<1e-9);assert.equal(E.frame(1.5).gaze.y,.1);
 assert.deepEqual(JSON.parse(JSON.stringify(E.frame(2.5).gaze)),{x:0,y:0,cam:0});
 shots.tracks[0].blend=0;assert.equal(E.frame(1).gaze.x,1);assert.equal(E.frame(.1).mouth,.8);
});


test('camera-gaze mode changes ease from the previous eye direction',()=>{
 const E=engine(scene({gaze:{x:1},pose_override:{head:{yaw:.4}}},[{actor:'talk',channel:'gaze',blend:.4,keys:[{t:1,value:{cam:1}}]}]));
 const target=-Math.sin(.4*Math.PI/2)*.85;
 assert.equal(E.frame(1).gaze.x,1);
 assert.ok(Math.abs(E.frame(1.2).gaze.x-(1+target)/2)<1e-9);
 assert.equal(E.frame(1.5).gaze.x,target);
});

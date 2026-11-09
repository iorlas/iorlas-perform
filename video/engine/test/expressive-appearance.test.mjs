import test from 'node:test';import assert from 'node:assert/strict';
import {loadProto} from '../../rigs/proto/0.2.0/golden/harness/load.mjs';
const old=loadProto('./video/rigs/proto/0.2.0'),next=loadProto('./video/rigs/proto/0.3.0');
const appearance={faceFront:'M-35,-105 H35 V-20 H-35Z',hairFront:'M-35,-105 H35 V-90 H-35Z',front:{eye:[[-15,-65,7,4],[15,-65,7,4]],nose:'M0,-60 L5,-48 H0Z',mouth:[0,-35,8]},boxFront:[-35,-110,70,100]};
const draw=(H,ch,expr,mouth=0)=>H.RIGS.proto({uid:'same',pose:H.PROTO.resolvePose(ch,'stand'),expr,mouth,t:1},ch);
test('new custom expression controls are opt-in and preserve previous drawings',()=>{
 for(const body of ['adult_m','adult_f','child'])for(const expr of Object.keys(old.EXPR)){
  const ch={look:'paper',body,style:'serious',appearance};
  assert.equal(draw(old,ch,expr),draw(next,ch,expr));
 }
});
test('expressive faces change existing presets without moving body or measured contacts',()=>{
 const ch={look:'paper',style:'serious',appearance},enabled={...ch,appearance:{...appearance,expressive:true}};
 assert.notEqual(draw(next,ch,'afraid'),draw(next,enabled,'afraid'));
 assert.deepEqual(JSON.parse(JSON.stringify(next.PROTO.measure(ch,'stand'))),JSON.parse(JSON.stringify(next.PROTO.measure(enabled,'stand'))));
 const a=draw(next,enabled,'worried',0),b=draw(next,enabled,'worried',.8);
 assert.equal(a.replace(/<g data-slot="custom-mouth"[\s\S]*?<\/g>/,''),b.replace(/<g data-slot="custom-mouth"[\s\S]*?<\/g>/,''));
 for(const expr of Object.keys(next.EXPR))assert.ok(!/NaN|undefined/.test(draw(next,enabled,expr)));
});

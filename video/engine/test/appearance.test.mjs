import test from 'node:test';
import assert from 'node:assert/strict';
import {loadProto} from '../../rigs/proto/0.2.0/golden/harness/load.mjs';

test('optional appearance preserves every existing shared paper drawing',()=>{
 const before=loadProto('./video/rigs/proto/0.1.0'),after=loadProto('./video/rigs/proto/0.2.0');
 for(const body of ['adult_m','adult_f','child'])for(const pose of ['stand','stand_3q','stand_side','sit','arm_raised']){
  const ch={look:'paper',body,hands:'fingers',style:'serious'};
  const draw=H=>H.RIGS.proto({uid:'same',pose:H.PROTO.resolvePose(ch,pose),expr:'worried',mouth:.4,t:1},ch);
  assert.equal(draw(after),draw(before),`${body} ${pose}`);
 }
});

test('world artwork follows shared head controls and speech changes only the mouth slot',()=>{
 const H=loadProto('./video/rigs/proto/0.2.0');
 const appearance={faceFront:'M-30,-100 H30 V-20 H-30Z',hairFront:'M-30,-100 H30 V-85 H-30Z',
  front:{eye:[[-15,-65,7,4],[15,-65,7,4]],nose:'M0,-60 L5,-48 H0Z',mouth:[0,-35,8]},boxFront:[-35,-110,70,100]};
 const ch={look:'paper',style:'serious',hands:'fingers',appearance};
 const draw=mouth=>H.RIGS.proto({uid:'custom',pose:H.PROTO.resolvePose(ch,'stand',{head:{tilt:7,dx:3}}),expr:'worried',mouth,t:1},ch);
 const a=draw(0),b=draw(.8);
 assert.notEqual(a,b);
 assert.equal(a.replace(/<g data-slot="custom-mouth"[\s\S]*?<\/g>/,''),b.replace(/<g data-slot="custom-mouth"[\s\S]*?<\/g>/,''));
 assert.ok(a.includes('rotate(7 0 -8)'));
 assert.doesNotMatch(b,/NaN|undefined/);
});

import test from 'node:test';import assert from 'node:assert/strict';
import {loadProto} from '../../rigs/proto/0.4.0/golden/harness/load.mjs';
const H=loadProto('./video/rigs/proto/0.4.0');
const ch={look:'paper',style:'serious',hands:'fingers'};
const draw=ov=>H.RIGS.proto({uid:'profile',pose:H.PROTO.resolvePose(ch,'stand_side',ov),expr:'neutral',mouth:0,t:1},ch);
test('profile far arm is behind the body and strict occlusion retains one near arm',()=>{
 const both=draw({}),one=draw({occlude_far_arm:true});
 assert.ok(both.indexOf('data-arm="L"')<both.indexOf('data-view="profile"'));
 assert.ok(both.indexOf('data-view="profile"')<both.indexOf('data-arm="R"'));
 assert.equal((one.match(/data-arm=/g)||[]).length,1);
 assert.ok(one.includes('data-arm="R"'));
 assert.ok(!/NaN|undefined/.test(draw({occlude_far_arm:true,face:-1})));
});
test('occlusion changes no skeleton or contact coordinates',()=>{
 const a=H.PROTO.measure(ch,'stand_side'),b=H.PROTO.measure(ch,'stand_side',{occlude_far_arm:true});
 assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
});

import test from 'node:test';import assert from 'node:assert/strict';
import {object,room} from '../video/v4/object-kit.mjs';
test('object variants retain support and semantic contacts in metres',()=>{
  for(const type of ['cupboard','table','chair','window','radiator'])for(const palette of ['cold','warm']){
    const a=object(type,{palette,wear:true});
    assert.equal(a.anchors_m.floor[1],a.size_m[1]);
    assert.ok(!/NaN|undefined/.test(a.svg));
    for(const value of Object.values(a.anchors_m))assert.equal(value.length,2);
  }
  const closed=object('cupboard'),open=object('cupboard',{open:.5});
  assert.ok(open.anchors_m.handle[0]>closed.anchors_m.handle[0]);
  assert.deepEqual(open.anchors_m.hinge,closed.anchors_m.hinge);
  assert.equal(object('table',{w_m:1.15}).anchors_m.top[0],.575);
  assert.throws(()=>object('table',{w_m:0}),/dimensions/);
  assert.equal(room(),room()); // Fixed grain seed; random-access rendering does not shimmer.
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const core=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8');
function engine(shots,duration=10){const window={HF:{},__SHOTS:{actors:[],tracks:[],shots,duration}};vm.runInNewContext(core,{window});return window.SpikeCore;}
test('camera endpoints, random access, monotone push and hold after snap',()=>{
 const start=[0,0,1000,600],end=[50,30,900,540];
 for(const easing of ['smoothstep','linear','out_cubic']){
  const C=engine([{t0:0,camera:{viewBox:start,push_to:end,easing,move_duration:.22}}]);
  assert.deepEqual(Array.from(C.viewBox(0)),start);assert.deepEqual(Array.from(C.viewBox(1)),end);
  let last=1000;
  for(let i=0;i<=100;i++){const w=C.viewBox(i/100)[2];assert.ok(w<=last);last=w;}
  assert.deepEqual(Array.from(C.viewBox(.11)),Array.from(C.viewBox(.11)));
 }
});
test('move clamps to shot boundary and legacy push keeps smoothstep timing',()=>{
 const C=engine([{t0:0,camera:{viewBox:[0,0,100,100],push_to:[0,0,50,50]}},{t0:2,camera:{viewBox:[0,0,50,50]}}]);
 assert.equal(C.viewBox(1)[2],75);assert.equal(C.viewBox(2)[2],50);
 const D=engine([{t0:0,camera:{viewBox:[0,0,100,100],push_to:[0,0,50,50],move_duration:20}},{t0:2,camera:{viewBox:[0,0,50,50]}}]);
 assert.ok(D.viewBox(1.999)[2]<50.001);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const source=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8');
test('vector overlay state and bounded motion are deterministic at random access',()=>{
 const ov={kind:'svg',rect:[.2,.2,.3,.3],t0:1,t1:7,fade:false,viewBox:[0,0,100,100],svg:'<rect data-panel="first" width="10" height="10"/>',states:[{t0:3,svg:'<rect data-panel="turned" width="10" height="10"/>'}],motion:{from:[0,0,1,0],to:[40,20,.5,30],duration:4}};
 const window={HF:{},__SHOTS:{actors:[],tracks:[],duration:8,shots:[{t0:0,camera:{viewBox:[0,0,100,100]},cast:[],overlays:[ov]}]}};
 vm.runInNewContext(source,{window});const C=window.SpikeCore;
 assert.ok(!C.frame(0).includes('data-panel'));
 assert.ok(C.frame(1).includes('data-panel="first"'));
 assert.ok(C.frame(3).includes('translate(20 10) scale(0.75) rotate(15)'));
 assert.ok(C.frame(3).includes('data-panel="turned"'));
 assert.ok(C.frame(6).includes('translate(40 20) scale(0.5) rotate(30)'));
 assert.equal(C.frame(3),C.frame(3));assert.ok(!C.frame(7).includes('data-panel'));
});
test('an emissive vector prop retains source colour in a dark room',()=>{
 const window={HF:{},__SHOTS:{actors:[],tracks:[],duration:1,sets:{room:{svg:'<rect width="100" height="100"/>',props:[{id:'portal',svg:'<rect width="20" height="40" fill="#ffd597"/>',at:[20,20],w:20,h:40,emissive:true}]}},shots:[{t0:0,set:'room',cast:[],camera:{viewBox:[0,0,100,100]},light:{gains:{set:[.1,.1,.1],props:[.2,.2,.2],cast:[.7,.7,.7]}}}]}};
 vm.runInNewContext(source,{window});const svg=window.SpikeCore.frame(0),filter=svg.match(/id="substrate_light_main_back_portal"[\s\S]*?values="([^"]+)"/);
 assert.ok(filter);assert.equal(filter[1],'1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0');
});

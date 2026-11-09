import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const core=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8');
test('Cyrillic captions use one shaped run, safe-band positioning and escaped highlighted words',()=>{
 const window={HF:{},__SHOTS:{actors:[],tracks:[],duration:3,size:[1080,1920],caption_style:{x:.425,y:.685,max_width:.79},camera:{viewBox:[0,0,1080,1920]},captions:[{t0:0,t1:3,words:[{w:'не',t0:0,t1:1},{w:'открывай',t0:1,t1:2},{w:'<дверь>',t0:2,t1:3}]}]}};
 vm.runInNewContext(core,{window});const svg=window.SpikeCore.frame(1.5);
 assert.equal((svg.match(/<text /g)||[]).length,1);
 assert.ok(svg.includes('text-anchor="middle"'));
 assert.ok(svg.includes('x="459"'));
 assert.ok(svg.includes('<tspan fill="#ffd84a"> открывай</tspan>'));
 assert.ok(svg.includes(' &lt;дверь></tspan>'));
 assert.ok(!svg.includes('>undefined<'));
});


test('paper captions keep a phrase centered without moving word emphasis',()=>{
 const window={HF:{},__SHOTS:{actors:[],tracks:[],duration:3,size:[1080,1920],caption_style:{x:.5,y:.685,max_width:.64,theme:'paper'},camera:{viewBox:[120,200,540,960]},captions:[{t0:0,t1:3,words:[{w:'Лена.',t0:0,t1:1},{w:'Здесь тепло.',t0:1,t1:3}]}]}};
 vm.runInNewContext(core,{window});
 const a=window.SpikeCore.frame(.5),b=window.SpikeCore.frame(1.5);
 assert.equal(a,b);
 assert.ok(a.includes('x="390"'));
 assert.ok(a.includes('text-anchor="middle"'));
 assert.ok(a.includes('Лена. Здесь тепло.'));
 assert.ok(!a.includes('#ffd84a'));
});

test('root travel clamps, interpolates and rejects malformed motion',()=>{
 const window={HF:{},__SHOTS:{actors:[],tracks:[],duration:6,camera:{viewBox:[0,0,100,100]}}};
 vm.runInNewContext(core,{window});const move=window.SpikeCore.movingActor;
 const a={id:'person',motion:{from:[10,50],to:[110,60],t0:1,t1:5}};
 assert.deepEqual(Array.from(move(a,-1).offset),[10,50]);
 assert.deepEqual(Array.from(move(a,3).offset),[60,55]);
 assert.deepEqual(Array.from(move(a,6).offset),[110,60]);
 assert.throws(()=>move({id:'broken',motion:{from:[0,0],to:[1,1],t0:2,t1:2}},3),/t1 > t0/);
});

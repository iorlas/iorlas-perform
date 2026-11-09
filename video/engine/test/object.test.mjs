import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
import {verifyRigs,enrichActors,RIGS_ROOT,CORE} from '../src/stage.mjs';

test('office actors keep held props and object state, pose and static controls',()=>{
 const shots={duration:3,actors:[
   {id:'palych',rig:'proto@0.1.0',char:{look:'palych'},pose:'hold_prop',prop:{on:true,at:'side'}},
   {id:'stas',rig:'proto@0.1.0',char:{look:'stas'},pose:'hold_prop',prop:{on:true}},
   {id:'zinaida',rig:'zinaida@1.0.0',pose:'q',state:'idle',screen_text:'STATIC',led:'pink',shake:.1,cable:.2}],
  tracks:[{actor:'zinaida',channel:'state',keys:[{t:0,value:'idle'},{t:1,value:'error',screen_text:'ERROR',led:'red',shake:.8,cable:1.1}]},
          {actor:'zinaida',channel:'pose',blend:0,keys:[{t:0,value:'q'},{t:1,value:'side'}]}],
  set:'desk',sets:{desk:{svg:'<g/>',props:[]}},camera:{viewBox:[-300,-150,1500,900]},shots:[{t0:0,set:'desk',camera:{viewBox:[-300,-150,1500,900]},cast:['palych','stas','zinaida']}]};
 const facts=verifyRigs(shots.actors.map(a=>a.rig));enrichActors(shots,facts);
 const window={__SHOTS:shots,__MOUTH:{}},context=vm.createContext({window});
 for(const f of facts)for(const src of [f.manifest.module.file,...(f.manifest.module.also||[])])vm.runInContext(fs.readFileSync(path.join(RIGS_ROOT,f.id,f.version,src),'utf8'),context);
 const H=window.HF,human=[],objects=[],draw=H.RIGS.proto,objectDraw=H.RIG.zinaida.draw;
 H.RIGS.proto=(st,ch)=>{human.push({st,ch});return draw(st,ch)};
 H.RIG.zinaida.draw=st=>{objects.push(st);return objectDraw(st)};
 vm.runInContext(fs.readFileSync(CORE,'utf8'),context);window.SpikeCore.frame(0);
 assert.equal(human[0].st.prop.on,true);assert.equal(human[1].st.prop.on,true);
 assert.equal(objects[0].screen_text,'STATIC');assert.equal(objects[0].led,'pink');assert.equal(objects[0].expr.cable,.2);
 window.SpikeCore.frame(1.2);const last=objects.at(-1);
 assert.equal(last.state,'error');assert.equal(last.screen_text,'ERROR');assert.equal(last.led,'red');assert.equal(last.shake,.8);assert.equal(last.expr.cable,1.1);assert.equal(last.pose.yaw,90);
 // Two object instances must not share the original module's fixed "ds" filter ID.
 shots.actors.push({...shots.actors[2],id:'second'});shots.shots[0].cast.push('second');
 const svg=window.SpikeCore.frame(1.2),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);assert.doesNotMatch(svg,/NaN|undefined/);
});

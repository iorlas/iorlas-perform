import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0'),core=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8');

test('Vadik lifts and lowers on an outward arc without snapping semantic wrist targets',()=>{
 const shots={actors:[{id:'vadik',rig:'proto@0.1.0',char:{look:'vadik'},pose:'stand',expr:'neutral'}],tracks:[{actor:'vadik',channel:'pose',blend:1,keys:[{t:0,value:'stand'},{t:1,value:'arm_raised'},{t:3,value:'stand'}]}],duration:5,camera:{viewBox:[0,0,800,700]},background:'#eee',shots:[{t0:0,cast:['vadik'],camera:{viewBox:[0,0,800,700]}}]};
 const window={__SHOTS:shots,__MOUTH:{}},context=vm.createContext({window}),man=JSON.parse(fs.readFileSync(path.join(root,'rig.json')));
 for(const file of [man.module.file,...man.module.also])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
 const H=window.HF,draw=H.RIGS.proto;let G;
 H.RIGS.proto=(st,ch)=>{G=H.PROTO.geometry(ch,st.pose);return draw(st,ch)};vm.runInContext(core,context);
 function frame(t){assert.doesNotMatch(window.SpikeCore.frame(t),/NaN|undefined/);return structuredClone(G)}
 for(const start of [1,3]){
  let previous=frame(start-.001);
  for(let i=0;i<=101;i++){
   const current=frame(start+i*.01);
   assert.ok(current.A.wr_R[0]>current.A.sh_R[0]-1,'raised hand swept through torso');
   assert.ok(Math.hypot(current.A.wr_R[0]-previous.A.wr_R[0],current.A.wr_R[1]-previous.A.wr_R[1])<7,'raised wrist snaps');
   assert.ok(Math.hypot(current.A.el_R[0]-previous.A.el_R[0],current.A.el_R[1]-previous.A.el_R[1])<10,'elbow flips during lift');
   assert.ok(Math.abs(current.A.wr_L[0]-current.A.sh_L[0])<2,'guarded opposite arm moved away from body');
   previous=current;
  }
 }
});

// node video/engine/demo/build_vadik_gesture.mjs OUT_DIR
import fs from 'node:fs';import path from 'node:path';import {verifyRigs,enrichActors} from '../src/stage.mjs';import {measureActor} from '../src/measure.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_vadik_gesture.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const actor={id:'vadik',rig:'proto@0.1.0',char:{look:'vadik'},pose:'stand',expr:'neutral',scale:1.1};
const shots={schema:'shots/2',scene:'vadik_gesture',duration:5.5,fps:24,size:[960,720],actors:[actor],tracks:[{actor:'vadik',channel:'pose',blend:.8,keys:[{t:0,value:'stand'},{t:1,value:'arm_raised'},{t:3.5,value:'stand'}]}],camera:{viewBox:[0,0,960,720]},sets:{},shots:[]};
enrichActors(shots,verifyRigs(['proto@0.1.0']));actor.offset=[480,650-measureActor(actor).dim.floor*actor.scale];
for(const[i,[t,title]]of [[0,'Guarded neutral stance'],[1,'Raised gesture'],[3.5,'Return to guarded stance']].entries()){
 const id='stage'+i;shots.sets[id]={svg:`<rect width="960" height="720" fill="#e8e2d8"/><path d="M0,650 H960" stroke="#969e91"/><text x="480" y="44" text-anchor="middle" font-family="sans-serif" font-size="25" fill="#344452">${title}</text><text x="480" y="74" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#63716f">Vadik · fitted arm lift · silent pose test</text>`,props:[]};shots.shots.push({t0:t,set:id,cast:['vadik'],camera:{viewBox:[0,0,960,720]}});
}
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots,null,2));console.log(JSON.stringify({out,duration:shots.duration}));

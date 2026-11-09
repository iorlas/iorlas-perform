// node video/engine/demo/build_animation.mjs OUT_DIR
// Synthetic mouth envelopes demonstrate control timing; this preview has no speech audio.
import fs from 'node:fs';import path from 'node:path';
import {verifyRigs,enrichActors} from '../src/stage.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_animation.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const duration=8,fps=24,looks=['paper','vadik','kristina','palych'];
const actors=looks.map((look,i)=>({id:look,rig:'proto@0.1.0',pose:'stand',expr:'neutral',scale:2.3,offset:[160+i*320,410],char:{look,body:['paper','kristina'].includes(look)?'adult_f':'adult_m',hands:'fingers',skin:'#d9b49a',top:'#567586'},mouth:'mouth_'+look+'.json'}));
const phases=['Rest','Look left + mouth test','Look right + mouth test','Eyes toward camera','Look down + mouth test','Rest'];
const times=[0,1,2.5,4,5.5,7],values=[{x:0,y:0},{x:-.9,y:0},{x:.9,y:0},{cam:1},{x:0,y:.7},{x:0,y:0}];
const shots={schema:'shots/2',scene:'animation',duration,fps,size:[1280,720],actors,world:{default_style:'real'},tracks:[],camera:{viewBox:[0,0,1280,720]},sets:{},shots:[]};
for(let i=0;i<times.length;i++){
 const set='phase'+i;shots.sets[set]={svg:`<rect width="1280" height="720" fill="#e8e2d8"/><text x="640" y="48" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#344452">${phases[i]}</text><text x="640" y="80" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#63716f">Silent animation test · synthetic mouth envelope</text>${looks.map((look,j)=>`<text x="${160+j*320}" y="135" text-anchor="middle" font-family="sans-serif" font-size="21" fill="#344452">${look}</text>`).join('')}`,props:[]};
 shots.shots.push({t0:times[i],set,cast:looks,camera:{viewBox:[0,0,1280,720]}});
}
for(const [j,a]of actors.entries()){
 shots.tracks.push({actor:a.id,channel:'gaze',blend:.3,keys:times.map((t,i)=>({t,value:values[i]}))});
 shots.tracks.push({actor:a.id,channel:'pose',blend:.3,keys:[{t:0,value:'stand'},{t:4,value:'stand',override:{head:{yaw:.3}}},{t:5.5,value:'stand'}]});
 const samples=Array.from({length:duration*fps},(_,i)=>{const t=i/fps,active=t>=1.3&&t<6.8&&!(t>=4&&t<4.5);return active?Math.max(0,Math.sin((t-1.3)*Math.PI*5.1+j*.3))*.82:0});
 fs.writeFileSync(path.join(out,a.mouth),JSON.stringify({kind:'mouth_open',fps,samples}));
}
enrichActors(shots,verifyRigs(actors.map(a=>a.rig)));
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots,null,2));console.log(JSON.stringify({out,duration,fps,actors:looks}));
